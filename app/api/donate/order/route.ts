
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  amountPaise: z.number().int().min(1000).max(10000000),
  donorName: z.string().trim().max(100).optional(),
  donorEmail: z.string().trim().email().max(254).optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Payment gateway is not configured." },
        { status: 503 }
      );
    }

    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid donation amount between ₹10 and ₹1,00,000." },
        { status: 400 }
      );
    }

    const { amountPaise, donorName, donorEmail } = parsed.data;

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const razorpayResponse = await fetch(
      "https://api.razorpay.com/v1/orders",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: `don_${crypto.randomUUID()}`,
          notes: {
            purpose: "Outlier Academy donation",
          },
        }),
        cache: "no-store",
      }
    );

    const order = await razorpayResponse.json();

    if (!razorpayResponse.ok) {
      console.error("Razorpay order creation failed:", order);
      return NextResponse.json(
        { error: "Unable to create payment order." },
        { status: 502 }
      );
    }

    await db.donation.create({
      data: {
        orderId: order.id,
        amount: amountPaise,
        currency: "INR",
        donorName: donorName || null,
        donorEmail: donorEmail || null,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    console.error("Donation order error:", error);

    return NextResponse.json(
      { error: "Something went wrong while creating your donation." },
      { status: 500 }
    );
  }
}

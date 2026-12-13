
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/prisma";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().regex(/^[a-f0-9]{64}$/i),
});

export async function POST(request: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      return NextResponse.json(
        { error: "Payment verification is not configured." },
        { status: 503 }
      );
    }

    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification details." },
        { status: 400 }
      );
    }

    const { orderId, paymentId, signature } = parsed.data;

    // The order must exist in our own database.
    const donation = await db.donation.findUnique({
      where: { orderId },
    });

    if (!donation) {
      return NextResponse.json(
        { error: "Donation order not found." },
        { status: 404 }
      );
    }

    const expected = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest();

    const received = Buffer.from(signature, "hex");

    if (
      received.length !== expected.length ||
      !timingSafeEqual(expected, received)
    ) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID!;

    const auth = Buffer.from(`${keyId}:${secret}`).toString("base64");

    // Independently retrieve the payment from Razorpay.
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to verify payment status with Razorpay." },
        { status: 502 }
      );
    }

    const payment = await response.json();

    if (
      payment.order_id !== orderId ||
      payment.amount !== donation.amount ||
      payment.currency !== donation.currency
    ) {
      return NextResponse.json(
        { error: "Payment details do not match the donation order." },
        { status: 400 }
      );
    }

    if (payment.status === "captured") {
      await db.donation.update({
        where: { orderId },
        data: {
          paymentId,
          status: "CAPTURED",
        },
      });

      return NextResponse.json({
        success: true,
        status: "captured",
        amount: payment.amount,
        currency: payment.currency,
      });
    }

    if (payment.status === "authorized") {
      await db.donation.update({
        where: { orderId },
        data: {
          paymentId,
          status: "AUTHORIZED",
        },
      });

      return NextResponse.json({
        success: true,
        status: "authorized",
        message: "Payment authorized. Capture confirmation is pending.",
      });
    }

    return NextResponse.json({
      success: false,
      status: payment.status,
      message: "Payment has not been captured.",
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}

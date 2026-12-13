
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = request.headers.get("x-razorpay-signature");

    if (!webhookSecret || !signature) {
      return NextResponse.json(
        { error: "Invalid webhook configuration." },
        { status: 400 }
      );
    }

    // Verify the original raw request body before parsing JSON.
    const rawBody = await request.text();

    const expected = createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest();

    const received = Buffer.from(signature, "hex");

    if (
      received.length !== expected.length ||
      !timingSafeEqual(expected, received)
    ) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody);
    const payment = event.payload?.payment?.entity;
    const refund = event.payload?.refund?.entity;

    if (
      event.event === "payment.captured" &&
      payment?.order_id &&
      payment?.id
    ) {
      await db.donation.updateMany({
        where: {
          orderId: payment.order_id,
          amount: payment.amount,
          currency: payment.currency,
        },
        data: {
          paymentId: payment.id,
          status: "CAPTURED",
        },
      });
    }

    if (
      event.event === "payment.failed" &&
      payment?.order_id
    ) {
      await db.donation.updateMany({
        where: {
          orderId: payment.order_id,
          status: { not: "CAPTURED" },
        },
        data: {
          paymentId: payment.id,
          status: "FAILED",
        },
      });
    }

    if (
      event.event === "refund.processed" &&
      refund?.payment_id
    ) {
      await db.donation.updateMany({
        where: { paymentId: refund.payment_id },
        data: { status: "REFUNDED" },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}

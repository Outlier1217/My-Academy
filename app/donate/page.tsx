
"use client";

import { useState } from "react";
import Script from "next/script";
import Link from "next/link";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme: { color: string };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal: {
    ondismiss: () => void;
  };
}

export default function DonatePage() {
  const [amount, setAmount] = useState("500");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const startPayment = async () => {
    const rupees = Number(amount);

    if (!Number.isFinite(rupees) || rupees < 10 || rupees > 100000) {
      setMessage("Please enter an amount between ₹10 and ₹1,00,000.");
      return;
    }

    if (!scriptReady || !window.Razorpay) {
      setMessage("Payment gateway is still loading. Please try again.");
      return;
    }

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const orderResponse = await fetch("/api/donate/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountPaise: Math.round(rupees * 100),
          donorName: name.trim(),
          donorEmail: email.trim(),
        }),
      });

      const order = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(order.error || "Unable to create donation order.");
      }

      const checkout = new window.Razorpay!({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Outlier Academy",
        description: "Support independent learning",
        order_id: order.orderId,
        prefill: {
          name: name.trim(),
          email: email.trim(),
        },
        theme: {
          color: "#e8b94e",
        },
        handler: async (response) => {
          setMessage("Verifying your payment...");

          try {
            const verifyResponse = await fetch("/api/donate/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });

            const result = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(result.error || "Payment verification failed.");
            }

            if (result.status === "captured") {
              setSuccess(true);
              setMessage(
                `Thank you! Your donation of ₹${(result.amount / 100).toFixed(2)} has been received successfully.`
              );
            } else {
              setMessage(
                "Your payment is authorized. Final capture confirmation is pending. Please check again shortly."
              );
            }
          } catch (error) {
            console.error(error);
            setMessage(
              "We received the payment response but could not confirm its final status. Please contact support with your payment ID: " +
              response.razorpay_payment_id
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setMessage("Payment window closed. No confirmation was received.");
          },
        },
      });

      checkout.open();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to start payment."
      );
      setLoading(false);
    }
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() => setMessage("Unable to load the payment gateway.")}
      />

      <main className="donate-shell">
        <section className="donate-intro">
          <p className="eyebrow">SUPPORT INDEPENDENT LEARNING</p>

          <h1>
            Help knowledge
            <br />
            <em>stay accessible.</em>
          </h1>

          <p className="donate-description">
            Outlier Academy creates learning resources across mathematics,
            finance, programming, AI and emerging technology. If our work has
            helped you, support our mission with any amount you choose.
          </p>
        </section>

        <section className="donate-card">
          <div className="donate-card-copy">
            <p className="eyebrow">SECURE ONLINE CONTRIBUTION</p>
            <h2>Donate your way.</h2>

            <p>
              Choose your contribution and complete your payment using
              Razorpay's secure checkout.
            </p>

            <div className="donate-recipient">
              <span>Supporting</span>
              <strong>Outlier Academy</strong>
            </div>

            <div className="donation-form">
              <label htmlFor="donation-amount">Donation amount (INR)</label>

              <div className="donation-amount-field">
                <span>₹</span>
                <input
                  id="donation-amount"
                  type="number"
                  min="10"
                  max="100000"
                  step="1"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="donation-presets">
                {[100, 250, 500, 1000].map((value) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => setAmount(String(value))}
                    className={Number(amount) === value ? "active" : ""}
                    disabled={loading}
                  >
                    ₹{value}
                  </button>
                ))}
              </div>

              <label htmlFor="donor-name">Your name (optional)</label>
              <input
                id="donor-name"
                type="text"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
                disabled={loading}
              />

              <label htmlFor="donor-email">Email address (optional)</label>
              <input
                id="donor-email"
                type="email"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                disabled={loading}
              />

              <button
                type="button"
                className="button button-primary donate-upi-button"
                onClick={startPayment}
                disabled={loading || !scriptReady}
              >
                {loading ? "Processing..." : "Donate Now"}
                <span aria-hidden="true">↗</span>
              </button>

              <p className="donate-note">
                Minimum ₹10. Maximum ₹1,00,000 per contribution.
              </p>

              {message && (
                <p
                  className={success ? "donation-success" : "donation-message"}
                  role="status"
                >
                  {message}
                </p>
              )}
            </div>
          </div>

          <div className="donate-qr-panel">
            <div className="donation-payment-icon">₹</div>
            <h3>Secure payments</h3>
            <p>
              Pay using the payment methods available to your account
              through Razorpay Checkout.
            </p>

            <div className="donation-methods">
              <span>UPI</span>
              <span>Cards</span>
              <span>Netbanking</span>
              <span>Wallets</span>
            </div>

            <span className="donate-qr-caption">
              POWERED BY RAZORPAY
            </span>
          </div>
        </section>

        <p className="donate-disclaimer">
          Your contribution supports independent educational resources
          created by Outlier Academy. Payment confirmation is subject to
          successful verification and capture by Razorpay.
        </p>

        <Link href="/" className="back-link">
          ← Back to Outlier Academy
        </Link>
      </main>
    </>
  );
}

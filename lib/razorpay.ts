"use client";

/** Razorpay Checkout (https://checkout.razorpay.com). Loaded only when the player adds money. */

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (res: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (res: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

/** Thrown when the player closes the checkout without paying; callers should ignore it. */
export class PaymentCancelledError extends Error {}

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error("Couldn't load the payment window. Check your connection and try again."));
      };
      document.body.appendChild(s);
    });
  }
  return scriptPromise;
}

/** Opens Razorpay Checkout for an order; resolves with the signed payment details. */
export async function openCheckout(opts: Omit<RazorpayOptions, "handler" | "modal">): Promise<RazorpaySuccess> {
  await loadScript();
  if (!window.Razorpay) throw new Error("Payment window is unavailable.");
  const Razorpay = window.Razorpay;
  return new Promise((resolve, reject) => {
    let failedMessage: string | null = null;
    const rzp = new Razorpay({
      ...opts,
      handler: resolve,
      modal: { ondismiss: () => reject(failedMessage ? new Error(failedMessage) : new PaymentCancelledError()) },
    });
    // Razorpay lets the player retry inside the window after a failure, so only remember the reason.
    rzp.on("payment.failed", (res) => {
      failedMessage = res.error?.description || "Payment failed.";
    });
    rzp.open();
  });
}

import "server-only";
import type Stripe from "stripe";

/**
 * Checks a website donation with Stripe before anything is recorded or a
 * receipt goes out. The browser only tells us which payment to look up; the
 * amount and the receipt address always come from Stripe.
 */

export type DonationClaim = {
  stripePaymentId: string;
  subscriptionId: string | null;
};

export type VerifiedDonation = {
  stripePaymentId: string;
  subscriptionId: string | null;
  amount: number;
  recurring: boolean;
  email: string | null;
  /** Where the "receipt sent" mark lives, so a repeat post never sends a second receipt. */
  receiptMark: { on: "paymentIntent" | "subscription"; id: string };
  receiptAlreadySent: boolean;
};

export type VerifyResult =
  | { ok: true; donation: VerifiedDonation }
  /** retry: Stripe could not be reached, so the payment may well be real. */
  | { ok: false; error: string; retry: boolean };

export type StripeLike = {
  paymentIntents: {
    retrieve(id: string): Promise<Stripe.PaymentIntent>;
    update(id: string, params: { metadata: Record<string, string> }): Promise<unknown>;
  };
  subscriptions: {
    retrieve(id: string, params: { expand: string[] }): Promise<Stripe.Subscription>;
    update(id: string, params: { metadata: Record<string, string> }): Promise<unknown>;
  };
};

const NOT_VERIFIED = "We couldn't confirm this payment with Stripe.";
const STRIPE_UNAVAILABLE = "We couldn't reach Stripe to confirm this gift. Please try again in a minute.";
const fail = (): VerifyResult => ({ ok: false, error: NOT_VERIFIED, retry: false });

export const RECEIPT_MARK = "receipt_sent_at";

// Stripe error types that mean "ask again later", not "this payment is not real".
const TRANSIENT = new Set(["StripeConnectionError", "StripeAPIError", "StripeRateLimitError", "StripeAuthenticationError", "StripePermissionError"]);

const idOf = (v: string | { id: string } | null | undefined) =>
  v == null ? null : typeof v === "string" ? v : v.id;

const cleanEmail = (v: unknown) =>
  typeof v === "string" && v.includes("@") && v.length <= 200 ? v.trim() : null;

export async function verifyDonation(stripe: StripeLike, claim: DonationClaim): Promise<VerifyResult> {
  const { stripePaymentId, subscriptionId } = claim;
  if (!/^(pi|sub)_[A-Za-z0-9]+$/.test(stripePaymentId)) return fail();
  if (subscriptionId !== null && !/^sub_[A-Za-z0-9]+$/.test(subscriptionId)) return fail();

  try {
    if (subscriptionId) {
      // Monthly gift: the first payment must have gone through.
      const sub = await stripe.subscriptions.retrieve(subscriptionId, { expand: ["latest_invoice", "customer"] });
      // Only monthly gifts made through the donate form (create-payment-intent tags them).
      if (sub.metadata?.type !== "recurring") return fail();
      const invoice = sub.latest_invoice as Stripe.Invoice | string | null;
      if (!invoice || typeof invoice === "string") return fail();
      let amountCents: number;
      let receiptMark: VerifiedDonation["receiptMark"];
      let receiptAlreadySent: boolean;
      if (stripePaymentId.startsWith("pi_")) {
        // The browser confirmed this PaymentIntent for the subscription's first
        // invoice. It must have succeeded, belong to the same customer, match the
        // invoice amount, and be no older than the subscription. (The invoice can
        // take a moment to show "paid" after the card is confirmed.)
        const pi = await stripe.paymentIntents.retrieve(stripePaymentId);
        if (pi.status !== "succeeded" || !(pi.amount_received > 0) ||
            idOf(pi.customer) !== idOf(sub.customer) ||
            pi.amount_received !== invoice.amount_due ||
            pi.created < sub.created - 600) {
          return fail();
        }
        amountCents = pi.amount_received;
        receiptMark = { on: "paymentIntent", id: pi.id };
        receiptAlreadySent = Boolean(pi.metadata?.[RECEIPT_MARK]);
      } else {
        // No PaymentIntent id: the subscription's latest invoice must be paid.
        if (stripePaymentId !== subscriptionId || invoice.status !== "paid" || !(invoice.amount_paid > 0)) {
          return fail();
        }
        amountCents = invoice.amount_paid;
        receiptMark = { on: "subscription", id: sub.id };
        receiptAlreadySent = Boolean(sub.metadata?.[RECEIPT_MARK]);
      }

      const customer = typeof sub.customer === "string" ? null : sub.customer;
      const customerEmail = customer && !("deleted" in customer && customer.deleted) ? customer.email : null;
      return {
        ok: true,
        donation: {
          stripePaymentId,
          subscriptionId,
          amount: amountCents / 100,
          recurring: true,
          email: cleanEmail(customerEmail) ?? cleanEmail(sub.metadata?.email),
          receiptMark,
          receiptAlreadySent,
        },
      };
    }

    // One-time gift: the PaymentIntent must have succeeded.
    if (!stripePaymentId.startsWith("pi_")) return fail();
    const pi = await stripe.paymentIntents.retrieve(stripePaymentId);
    // Only one-time gifts made through the donate form (create-payment-intent
    // tags them), so another product's payment can't pass as a gift.
    if (pi.status !== "succeeded" || !(pi.amount_received > 0) || pi.metadata?.type !== "one-time") return fail();
    return {
      ok: true,
      donation: {
        stripePaymentId,
        subscriptionId: null,
        amount: pi.amount_received / 100,
        recurring: false,
        email: cleanEmail(pi.receipt_email) ?? cleanEmail(pi.metadata?.email),
        receiptMark: { on: "paymentIntent", id: pi.id },
        receiptAlreadySent: Boolean(pi.metadata?.[RECEIPT_MARK]),
      },
    };
  } catch (err) {
    // Unknown ids throw from Stripe (an invalid request: not a real payment).
    // An outage, rate limit or key problem is different: the gift may be real.
    // Log the kind of failure, never the body.
    const type = (err as { type?: unknown })?.type;
    const retry = typeof type === "string" && TRANSIENT.has(type);
    console.error("save-donation: Stripe lookup failed:", typeof type === "string" ? type : "unknown",
      err instanceof Error ? err.message : "");
    return { ok: false, error: retry ? STRIPE_UNAVAILABLE : NOT_VERIFIED, retry };
  }
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

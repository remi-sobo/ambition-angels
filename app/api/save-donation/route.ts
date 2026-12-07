import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { sendToBloomOS } from "@/lib/site/bloomos";
import { RECEIPT_MARK, verifyDonation } from "@/lib/site/donation";
import { sendDonationReceipt } from "@/lib/site/receipt";

export const runtime = "nodejs";

const getStripe = () =>
  new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-03-25.dahlia" });

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  // Public write path — throttle per IP to deter spam and card-testing.
  const rl = rateLimit(`save-donation:${getClientIp(req)}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const stripePaymentId = str(body.stripePaymentId, 120);
  const subscriptionId = str(body.subscriptionId, 120) || null;
  if (!stripePaymentId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Ask Stripe before anything is recorded. The amount and the receipt address
  // come from Stripe, never from this request.
  let stripe: Stripe;
  try {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
    stripe = getStripe();
  } catch (err) {
    console.error("save-donation: Stripe not configured:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "We couldn't confirm this gift right now." }, { status: 503 });
  }
  const checked = await verifyDonation(stripe, { stripePaymentId, subscriptionId });
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: checked.retry ? 503 : 400 });
  const d = checked.donation;

  // Names are the donor's own words; support the old single "name" field too.
  const name = str(body.name, 200);
  const firstName = str(body.firstName, 120) || (name ? name.split(" ")[0] : "") || null;
  const lastName = str(body.lastName, 120) || (name ? name.split(" ").slice(1).join(" ") : "") || null;

  // BloomOS records the gift (upsert by Stripe payment id) and emails Remi.
  const sent = await sendToBloomOS("donation", {
    firstName, lastName, email: d.email,
    amount: d.amount, recurring: d.recurring, stripePaymentId: d.stripePaymentId, subscriptionId: d.subscriptionId,
  });
  if (sent.outcome === "rejected") return NextResponse.json({ error: sent.error }, { status: 400 });
  if (sent.outcome === "failed") return NextResponse.json({ error: "Failed to save." }, { status: 500 });

  // The donor's receipt, to the address Stripe holds for this payment. Sent
  // once: the payment is marked in Stripe afterwards, so a repeat post or a
  // double submit does not send another.
  let receipt: "sent" | "already_sent" | "failed" | "no_email" = "no_email";
  if (d.receiptAlreadySent) {
    receipt = "already_sent";
  } else if (d.email) {
    const ok = await sendDonationReceipt({
      to: d.email,
      name: [firstName, lastName].filter(Boolean).join(" "),
      amount: d.amount,
      recurring: d.recurring,
    });
    receipt = ok ? "sent" : "failed";
    if (ok) {
      const metadata = { [RECEIPT_MARK]: new Date().toISOString() };
      try {
        if (d.receiptMark.on === "paymentIntent") await stripe.paymentIntents.update(d.receiptMark.id, { metadata });
        else await stripe.subscriptions.update(d.receiptMark.id, { metadata });
      } catch (err) {
        console.error("save-donation: could not mark receipt sent:", err instanceof Error ? err.message : "unknown");
      }
    } else {
      console.error("save-donation: receipt not sent for", d.stripePaymentId);
    }
  }
  return NextResponse.json({ ok: true, receipt });
}

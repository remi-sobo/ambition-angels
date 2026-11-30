import "server-only";
import Stripe from "stripe";
import { CAMPAIGN_SLUG } from "./ambitionEverywhere";

/**
 * Total donor dollars given to the campaign so far: one-time Stripe payments,
 * the first month of any monthly gift started from the page, and offline
 * gifts from the env var. Never throws: if Stripe can't be reached the page
 * shows the offline amount alone.
 */
export async function getCampaignRaisedDollars(): Promise<number> {
  const offline = Number(process.env.AMBITION_EVERYWHERE_OFFLINE_DOLLARS ?? 0) || 0;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return offline;

  const stripe = new Stripe(key, { apiVersion: "2026-03-25.dahlia" });
  let cents = 0;
  try {
    const query = `metadata['campaign']:'${CAMPAIGN_SLUG}'`;
    for await (const pi of stripe.paymentIntents.search({ query: `${query} AND status:'succeeded'`, limit: 100 })) {
      cents += pi.amount_received ?? 0;
    }
    for await (const sub of stripe.subscriptions.search({ query, limit: 100 })) {
      if (sub.status === "incomplete" || sub.status === "incomplete_expired") continue;
      cents += sub.items.data[0]?.price?.unit_amount ?? 0;
    }
  } catch (err) {
    console.error("Ambition Everywhere counter: Stripe search failed", err instanceof Error ? err.message : err);
  }
  return Math.round(cents / 100) + offline;
}

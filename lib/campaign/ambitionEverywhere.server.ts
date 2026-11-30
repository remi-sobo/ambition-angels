import "server-only";
import Stripe from "stripe";
import { fetchCampaignOfflineDollars } from "@/lib/site/bloomos";
import { BLOOMOS_CAMPAIGN_NAME, CAMPAIGN_SLUG } from "./ambitionEverywhere";

/**
 * Total donor dollars given to the campaign so far: one-time Stripe payments,
 * the first month of any monthly gift started from the page, and offline
 * gifts tagged to the campaign in BloomOS (the env var only if BloomOS can't
 * be reached). Never throws: whatever can't be reached counts as zero.
 */
export async function getCampaignRaisedDollars(): Promise<number> {
  const fromBloomOS = await fetchCampaignOfflineDollars(BLOOMOS_CAMPAIGN_NAME);
  const offline = fromBloomOS ?? (Number(process.env.AMBITION_EVERYWHERE_OFFLINE_DOLLARS ?? 0) || 0);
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

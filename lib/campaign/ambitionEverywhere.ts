/**
 * Ambition Everywhere, the 2026 end of year campaign (/ambitioneverywhere).
 *
 * The page's numbers all come from here. The counter adds up campaign gifts
 * in Stripe: every gift made from the campaign page carries
 * metadata.campaign = CAMPAIGN_SLUG (see /api/create-payment-intent). Gifts
 * that never touch Stripe (checks, DAF grants, wires) come from BloomOS: staff
 * tag them to the BLOOMOS_CAMPAIGN_NAME campaign when they enter them.
 * AMBITION_EVERYWHERE_OFFLINE_DOLLARS is only a fallback for when BloomOS
 * can't be reached. The Stripe count lives in
 * ambitionEverywhere.server.ts so client components can import these numbers.
 */
export const CAMPAIGN_SLUG = "ambition-everywhere";

/** The campaign's name in BloomOS. Offline gifts tagged to it count on the page. */
export const BLOOMOS_CAMPAIGN_NAME = "Ambition Everywhere";

/** Flip to false if the match is not committed. Every match line on the page,
 *  and the teens math, follows this one flag. */
export const MATCH_CONFIRMED = true;
export const MATCH_DOLLARS = 50_000;
export const MATCH_ENDS_LABEL = "December 31";
/** Midnight Pacific at the end of December 31: the homepage popup stops. */
export const CAMPAIGN_ENDS = Date.parse("2027-01-01T08:00:00Z");

/** One teen, a full year of Ambition (all 50 introships). */
export const DOLLARS_PER_TEEN = 50;
export const GOAL_TEENS = 2_000;

/** Donor dollars that fund one teen: the match doubles each gift. */
export function donorDollarsPerTeen(): number {
  return MATCH_CONFIRMED ? DOLLARS_PER_TEEN / 2 : DOLLARS_PER_TEEN;
}

export function teensFunded(raisedDollars: number): number {
  return Math.floor(raisedDollars / donorDollarsPerTeen());
}

/** Giving levels, before the match doubles them. */
export const GIVING_LEVELS = [
  { amount: 50, covers: "One teen, a full year of Ambition", matched: "two teens" },
  { amount: 250, covers: "Five teens", matched: "ten teens" },
  { amount: 1_250, covers: "A homeroom of 25", matched: "two homerooms" },
  { amount: 5_000, covers: "An after-school program of 100", matched: "200 teens" },
] as const;

export function isCampaignSlug(v: unknown): v is typeof CAMPAIGN_SLUG {
  return v === CAMPAIGN_SLUG;
}

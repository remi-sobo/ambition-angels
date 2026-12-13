import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/site/supabase", () => ({ getSiteSupabase: () => ({}), isSiteDbConfigured: () => false }));

import { fetchCampaignOfflineDollars } from "@/lib/site/bloomos";

// The /ambitioneverywhere counter adds offline gifts from BloomOS. A bad or
// missing answer must read as "unknown" (null) so the page falls back, never
// as a made-up number.

const ok = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("fetchCampaignOfflineDollars", () => {
  beforeEach(() => {
    process.env.BLOOMOS_INTAKE_URL = "https://bloomos.test/api/intake/v1/";
    process.env.BLOOMOS_INTAKE_KEY = "bk_test";
  });
  afterEach(() => {
    delete process.env.BLOOMOS_INTAKE_URL;
    delete process.env.BLOOMOS_INTAKE_KEY;
  });

  test("asks for the named campaign with the intake key", async () => {
    let seen: { url: string; auth: string | null } | null = null;
    const f = (async (url: string, init?: RequestInit) => {
      seen = { url, auth: new Headers(init?.headers).get("authorization") };
      return new Response(JSON.stringify({ offline_dollars: 5250 }));
    }) as unknown as typeof fetch;
    expect(await fetchCampaignOfflineDollars("Ambition Everywhere", f)).toBe(5250);
    expect(seen).toEqual({ url: "https://bloomos.test/api/intake/v1/campaign-total?name=Ambition%20Everywhere", auth: "Bearer bk_test" });
  });

  test("null when BloomOS has no such campaign or errors", async () => {
    expect(await fetchCampaignOfflineDollars("Ambition Everywhere", ok({ error: "No campaign" }, 404))).toBeNull();
    expect(await fetchCampaignOfflineDollars("Ambition Everywhere", ok({}, 500))).toBeNull();
  });

  test("null for a malformed answer", async () => {
    expect(await fetchCampaignOfflineDollars("Ambition Everywhere", ok({ offline_dollars: "lots" }))).toBeNull();
    expect(await fetchCampaignOfflineDollars("Ambition Everywhere", ok({ offline_dollars: -5 }))).toBeNull();
  });

  test("null without the intake settings", async () => {
    delete process.env.BLOOMOS_INTAKE_KEY;
    expect(await fetchCampaignOfflineDollars("Ambition Everywhere", ok({ offline_dollars: 10 }))).toBeNull();
  });
});

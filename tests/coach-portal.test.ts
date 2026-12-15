import { describe, expect, test, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

vi.mock("server-only", () => ({}));

import { CALLS, SIGN_IN_STATUSES, coachCleared, isMeetUrl, toPlan } from "@/lib/coach/program";
import { hashCode, hashToken, newCode } from "@/lib/coach/auth";
import { isSiteAdminPath } from "@/lib/site/adminRoutes";
import nextConfig from "../next.config.mjs";

// Ambition Coach portal, phase 1 (specs/ambition-coach-portal.md).

describe("call guides", () => {
  test("four calls, in order, each with prep for both sides and a full script", () => {
    expect(CALLS.map((c) => c.n)).toEqual([1, 2, 3, 4]);
    for (const c of CALLS) {
      expect(c.studentPrep.length).toBeGreaterThan(0);
      expect(c.coachPrep.length).toBeGreaterThan(0);
      expect(c.script.open.length).toBeGreaterThan(0);
      expect(c.script.middle.length).toBeGreaterThan(0);
      expect(c.script.close.length).toBeGreaterThan(0);
    }
  });

  test("the copy follows the house voice: no em dashes", () => {
    const text = readFileSync(join(process.cwd(), "lib", "coach", "program.ts"), "utf8");
    expect(text).not.toContain("—");
  });
});

describe("sign-in", () => {
  test("only people staff moved forward can sign in", () => {
    expect(SIGN_IN_STATUSES).toEqual(["ready", "matched", "done"]);
  });

  test("codes are six digits and hashed per person under the secret", () => {
    for (let i = 0; i < 50; i++) expect(newCode()).toMatch(/^\d{6}$/);
    const key = "k".repeat(32);
    expect(hashCode("123456", "a", key)).not.toBe(hashCode("123456", "b", key));
    expect(hashCode("123456", "a", key)).not.toBe(hashCode("123456", "a", "j".repeat(32)));
    expect(hashCode("123456", "a", key)).not.toContain("123456");
  });

  test("session tokens are stored hashed", () => {
    expect(hashToken("abc")).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("safety rules", () => {
  test("only Google Meet rooms are accepted as call links", () => {
    expect(isMeetUrl("https://meet.google.com/abc-defg-hij")).toBe(true);
    expect(isMeetUrl("https://zoom.us/j/123")).toBe(false);
    expect(isMeetUrl("https://meet.google.com.evil.com/abc")).toBe(false);
    expect(isMeetUrl("http://meet.google.com/abc-defg-hij")).toBe(false);
  });

  test("a coach can't be matched until screened and background checked", () => {
    expect(coachCleared({ screened_at: "2026-12-15", background_cleared_at: null })).toBe(false);
    expect(coachCleared({ screened_at: null, background_cleared_at: "2026-12-15" })).toBe(false);
    expect(coachCleared({ screened_at: "2026-12-15", background_cleared_at: "2026-12-16" })).toBe(true);
  });

  test("plans are cleaned to the five parts and three dated steps", () => {
    const plan = toPlan({ why: "x".repeat(5000), moves: [{ action: "Apply", due: "soon" }], extra: "drop me" });
    expect(plan.why).toHaveLength(2000);
    expect(plan.moves).toHaveLength(3);
    expect(plan.moves[0]).toEqual({ action: "Apply", due: "" });
    expect(plan).not.toHaveProperty("extra");
  });
});

describe("routes", () => {
  test("the staff page is a website admin path", () => {
    expect(isSiteAdminPath("/admin/coach")).toBe(true);
    expect(isSiteAdminPath("/admin/programs/coach")).toBe(false);
  });

  test("the new pages don't collide with the old BloomOS private links", async () => {
    const redirects = await nextConfig.redirects!();
    for (const path of ["/coach/signin", "/coach/home", "/coach/call/:n"]) {
      expect(redirects.find((r) => r.source === path)).toBeUndefined();
    }
    expect(redirects.find((r) => r.source === "/coach/me/:token")).toBeDefined();
  });
});

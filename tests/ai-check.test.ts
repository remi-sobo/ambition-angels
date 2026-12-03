import { afterEach, describe, expect, test, vi } from "vitest";
import { checkPlainText, countSentences, logCheckFailure } from "@/lib/ai/check";
import { BLOCKED_PHRASES, DEFICIT_WORDS } from "@/lib/ai/blocked";
import { escapeHtml } from "@/lib/site/escapeHtml";

describe("countSentences", () => {
  test("counts terminal punctuation followed by space, and a trailing fragment", () => {
    expect(countSentences("One. Two? Three!")).toBe(3);
    expect(countSentences("One. Two and no period")).toBe(2);
    expect(countSentences("   ")).toBe(0);
  });

  test("a decimal or a pay figure does not split a sentence", () => {
    expect(countSentences("They earn $52.5k a year. That is a lot.")).toBe(2);
  });
});

describe("checkPlainText", () => {
  const base = { maxLength: 100 };

  test("passes clean text and returns it trimmed", () => {
    expect(checkPlainText("  You like to build things.  ", base)).toEqual({
      ok: true,
      value: "You like to build things.",
    });
  });

  test("empty, null and whitespace fail as empty", () => {
    expect(checkPlainText("", base)).toEqual({ ok: false, rule: "empty" });
    expect(checkPlainText(null, base)).toEqual({ ok: false, rule: "empty" });
    expect(checkPlainText("   ", base)).toEqual({ ok: false, rule: "empty" });
  });

  test("too long fails", () => {
    expect(checkPlainText("x".repeat(101), base)).toEqual({ ok: false, rule: "too_long" });
  });

  test("exact sentence count and ranges", () => {
    expect(checkPlainText("A. B.", { ...base, sentences: 3 })).toEqual({ ok: false, rule: "sentence_count" });
    expect(checkPlainText("A. B. C.", { ...base, sentences: 3 }).ok).toBe(true);
    expect(checkPlainText("A. B.", { ...base, sentences: { min: 1, max: 2 } }).ok).toBe(true);
  });

  test("emoji fails when barred; digits and symbols do not count as emoji", () => {
    expect(checkPlainText("You light up a room 🔥.", { ...base, noEmoji: true })).toEqual({
      ok: false,
      rule: "emoji",
    });
    expect(checkPlainText("You scored 3 of 5 #1 * ok.", { ...base, noEmoji: true }).ok).toBe(true);
  });

  test("exclamation fails when barred", () => {
    expect(checkPlainText("You did it!", { ...base, noExclamation: true })).toEqual({
      ok: false,
      rule: "exclamation",
    });
  });

  test("blocked phrases fail", () => {
    expect(checkPlainText("You're not a numbers person.", { ...base, blocked: BLOCKED_PHRASES })).toEqual({
      ok: false,
      rule: "blocked_phrase",
    });
    expect(checkPlainText("Unlike other kids, you lead.", { ...base, blocked: BLOCKED_PHRASES }).ok).toBe(false);
  });

  test("reader-aimed phrases leave harmless job descriptions alone", () => {
    const job = "You help families who struggle with housing find a home.";
    expect(checkPlainText(job, { ...base, blocked: BLOCKED_PHRASES }).ok).toBe(true);
    // Strengths-only surfaces add the deficit words and refuse it.
    expect(checkPlainText(job, { ...base, blocked: [...BLOCKED_PHRASES, ...DEFICIT_WORDS] }).ok).toBe(false);
  });
});

describe("logCheckFailure", () => {
  afterEach(() => vi.restoreAllMocks());

  test("logs the surface and the rule only", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    logCheckFailure("ms-summary", "emoji");
    expect(warn).toHaveBeenCalledWith("ai-check: ms-summary failed rule=emoji");
  });
});

describe("escapeHtml", () => {
  test("escapes the five HTML-significant characters", () => {
    expect(escapeHtml(`<script>alert("x")</script> & 'y'`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;"
    );
  });

  test("null and undefined become empty; numbers become strings", () => {
    expect(escapeHtml(null)).toBe("");
    expect(escapeHtml(undefined)).toBe("");
    expect(escapeHtml(42)).toBe("42");
  });
});

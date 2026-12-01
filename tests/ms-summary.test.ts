import { describe, expect, test } from "vitest";

import { acceptSummary, buildSummaryPrompt, SUMMARY_SYSTEM_PROMPT } from "../lib/ms/summary";

describe("summary prompt — safety is structural", () => {
  test("the system prompt forbids deficit language explicitly", () => {
    expect(SUMMARY_SYSTEM_PROMPT).toMatch(/Strengths only/);
    expect(SUMMARY_SYSTEM_PROMPT).toMatch(/forbidden/);
    expect(SUMMARY_SYSTEM_PROMPT).toMatch(/Exactly three sentences/);
  });

  test("the user prompt is built from sums and titles only — no free text slot exists", () => {
    const prompt = buildSummaryPrompt(
      { build: 1, analyze: 2, create: 3, help: 19, lead: 5, organize: 6 },
      ["Registered Nurses", "Surgical Technologists"]
    );
    expect(prompt).toContain("help");
    expect(prompt).toContain("Registered Nurses");
    // The three strongest traits, strongest first.
    expect(prompt.indexOf("help")).toBeLessThan(prompt.indexOf("organize"));
  });

  test("empty title list still builds a valid prompt", () => {
    const prompt = buildSummaryPrompt(
      { build: 0, analyze: 0, create: 0, help: 0, lead: 0, organize: 0 },
      []
    );
    expect(prompt).toContain("Write the three sentences.");
    expect(prompt).not.toContain("Work that matches");
  });
});

describe("acceptSummary — the shared check on the summary (W3)", () => {
  const good =
    "You notice what people need before they say it. You stay steady when things get busy. Work where you care for others fits how you are wired.";

  test("a clean three-sentence summary passes unchanged", () => {
    expect(acceptSummary(`  ${good}  `)).toBe(good);
  });

  test("today's filter still holds: empty, too long, and deficit language are dropped", () => {
    expect(acceptSummary("")).toBeNull();
    expect(acceptSummary(`${good} ${"x".repeat(600)}`)).toBeNull();
    expect(acceptSummary("You lead well. You struggle with lists. You still get it done.")).toBeNull();
    expect(acceptSummary("You lead well. You're not a planner. You still get it done.")).toBeNull();
    expect(acceptSummary("You lead well. Your weakness is waiting. You still get it done.")).toBeNull();
  });

  test("new rules: four sentences, an emoji, or an exclamation mark are dropped", () => {
    expect(acceptSummary(`${good} One more sentence.`)).toBeNull();
    expect(acceptSummary(good.replace("busy.", "busy 🌟."))).toBeNull();
    expect(acceptSummary(good.replace("busy.", "busy!"))).toBeNull();
  });
});

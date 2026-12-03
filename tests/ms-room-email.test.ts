import { afterEach, describe, expect, test, vi } from "vitest";
import { buildRoomEmailHTML, parsePrompts, type StudentPacket } from "@/lib/ms/roomEmail";

afterEach(() => vi.restoreAllMocks());

const student = (handle: string, extra: Partial<StudentPacket> = {}): StudentPacket => ({
  handle,
  claimCode: "ABC123",
  traits: { help: 9, build: 3 },
  cards: [{ title: "Registered Nurses", cluesUsed: 2 }],
  topRanked: ["Registered Nurses"],
  ...extra,
});

describe("parsePrompts — each facilitator prompt passes the shared check (W4)", () => {
  test("keeps one clean sentence per known handle", () => {
    const out = parsePrompts(
      "BlueFox :: What part of caring for people feels most like you?\nRedOwl :: You fixed that bike fast, so what would you build next?",
      ["BlueFox", "RedOwl"]
    );
    expect(out.get("BlueFox")).toBe("What part of caring for people feels most like you?");
    expect(out.get("RedOwl")).toBe("You fixed that bike fast, so what would you build next?");
  });

  test("a prompt with a blocked phrase is left out; the others stay", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const out = parsePrompts(
      "BlueFox :: Unlike other kids, you notice who needs help.\nRedOwl :: What would you build if you had a week?",
      ["BlueFox", "RedOwl"]
    );
    expect(out.has("BlueFox")).toBe(false);
    expect(out.get("RedOwl")).toBe("What would you build if you had a week?");
  });

  test("two sentences, an emoji, too long, or a deficit word are each left out", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const handles = ["A", "B", "C", "D"];
    const out = parsePrompts(
      [
        "A :: You help people. What job fits that?",
        "B :: You light up the room 🔥",
        `C :: ${"Why ".repeat(60)}?`,
        "D :: Even when lists are a struggle, you lead well.",
      ].join("\n"),
      handles
    );
    expect(out.size).toBe(0);
  });

  test("lines for handles not in the room, and repeat lines, are ignored", () => {
    const out = parsePrompts(
      "Stranger :: What do you like to make?\nBlueFox :: What do you like to make?\nBlueFox :: Second try for the same handle?",
      ["BlueFox"]
    );
    expect(out.size).toBe(1);
    expect(out.get("BlueFox")).toBe("What do you like to make?");
  });

  test("a failed check logs the surface and rule, never the prompt text", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    parsePrompts("BlueFox :: You're not a planner, are you?", ["BlueFox"]);
    expect(warn).toHaveBeenCalledWith("ai-check: ms-room-prompt failed rule=blocked_phrase");
  });
});

describe("buildRoomEmailHTML — every value is escaped", () => {
  test("a prompt carrying markup arrives as text, not HTML", () => {
    const html = buildRoomEmailHTML(
      "ABCD",
      [student("BlueFox")],
      new Map([["BlueFox", `<script>alert("x")</script>`]])
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
  });

  test("handles, card titles and the room code are escaped too", () => {
    const html = buildRoomEmailHTML(
      "<b>RC</b>",
      [student("<i>H</i>", { cards: [{ title: "R&D <Lead>", cluesUsed: 1 }] })],
      new Map()
    );
    expect(html).toContain("&lt;i&gt;H&lt;/i&gt;");
    expect(html).toContain("R&amp;D &lt;Lead&gt;");
    expect(html).toContain("Room &lt;b&gt;RC&lt;/b&gt;");
    expect(html).not.toContain("<i>H</i>");
  });

  test("a student with no prompt still gets their line and deck link", () => {
    const html = buildRoomEmailHTML("ABCD", [student("BlueFox")], new Map());
    expect(html).toContain("BlueFox");
    expect(html).toContain("/teens/built-for/deck/ABC123");
    expect(html).not.toContain("&ldquo;");
  });
});

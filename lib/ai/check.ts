/**
 * Shared output check for model text that reaches someone with no human in
 * between (specs/ai-output-checks.md). A teen waiting on results can't wait for
 * review, so each output passes one written check instead, and the caller falls
 * back to safe behavior when it fails.
 *
 * The check never throws and never rewrites text: it returns the trimmed value
 * or the name of the first rule that failed. Callers decide the fallback.
 */

export type CheckRule =
  | "empty"
  | "too_long"
  | "sentence_count"
  | "emoji"
  | "exclamation"
  | "blocked_phrase";

export type CheckResult = { ok: true; value: string } | { ok: false; rule: CheckRule };

export type PlainTextRules = {
  maxLength: number;
  /** Exact sentence count, or an inclusive range. Omit to skip. */
  sentences?: number | { min: number; max: number };
  noEmoji?: boolean;
  noExclamation?: boolean;
  blocked?: readonly RegExp[];
};

// Built with the constructor: tsconfig sets no target, so tsc rejects the `u`
// flag in a regex literal. Node supports it at runtime.
const EMOJI_RE = new RegExp("\\p{Extended_Pictographic}", "u");

/**
 * Count sentences: split after terminal punctuation followed by whitespace. A
 * trailing fragment without punctuation still counts as one. Good enough for
 * the short, plain prose these prompts ask for; not a general tokenizer.
 */
export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0).length;
}

export function checkPlainText(text: string | null | undefined, rules: PlainTextRules): CheckResult {
  const value = (text ?? "").trim();
  if (!value) return { ok: false, rule: "empty" };
  if (value.length > rules.maxLength) return { ok: false, rule: "too_long" };

  if (rules.sentences !== undefined) {
    const n = countSentences(value);
    const { min, max } =
      typeof rules.sentences === "number" ? { min: rules.sentences, max: rules.sentences } : rules.sentences;
    if (n < min || n > max) return { ok: false, rule: "sentence_count" };
  }

  if (rules.noEmoji && EMOJI_RE.test(value)) return { ok: false, rule: "emoji" };
  if (rules.noExclamation && value.includes("!")) return { ok: false, rule: "exclamation" };
  if (rules.blocked?.some((re) => re.test(value))) return { ok: false, rule: "blocked_phrase" };

  return { ok: true, value };
}

/**
 * One log line per failed check: the surface and the rule, never the text, so
 * teen data stays out of logs.
 */
export function logCheckFailure(surface: string, rule: CheckRule): void {
  console.warn(`ai-check: ${surface} failed rule=${rule}`);
}

/**
 * Blocked phrases for model text that reaches a teen or an adult outside the
 * team (specs/ai-output-checks.md). One list, so every surface refuses the same
 * things instead of each call site carrying its own regex.
 *
 * Two tiers:
 * - `BLOCKED_PHRASES` are aimed at the reader ("you're not", "unlike other
 *   kids"). They are safe on any surface, including career descriptions,
 *   because a harmless sentence about a job never says them.
 * - `DEFICIT_WORDS` are single words ("weakness", "struggle") that are fine in
 *   a job description ("helping families who struggle with housing") but have
 *   no place in strengths-only text about the reader. Only strengths-only
 *   surfaces (the Built For summary, facilitator prompts) add them.
 */

export const BLOCKED_PHRASES: readonly RegExp[] = [
  /\byou['’]re not\b/i,
  /\byou are not\b/i,
  /\byou aren['’]t\b/i,
  /\byou should work on\b/i,
  /\byou should become\b/i,
  /\byou struggle\b/i,
  /\bunlike (?:other|most)\b/i,
  /\bcompared (?:to|with) other\b/i,
];

export const DEFICIT_WORDS: readonly RegExp[] = [
  /\bweakness(?:es)?\b/i,
  /\bstruggl(?:e|es|ed|ing)\b/i,
  /\bshould work on\b/i,
];

export const HYPE_WORDS: readonly RegExp[] = [/\bawesome\b/i, /\bamazing\b/i];

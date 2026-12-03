import { checkPlainText, logCheckFailure, type PlainTextRules } from "@/lib/ai/check";
import { BLOCKED_PHRASES, DEFICIT_WORDS } from "@/lib/ai/blocked";
import { escapeHtml } from "@/lib/site/escapeHtml";

// The room host email (specs/ai-output-checks.md, W4): the facilitator
// prompts are model text that reaches an adult outside the team with no human
// in between, so each one passes the shared check, and every value placed into
// the HTML is escaped. Kept out of the route file so it can be unit tested.

export type StudentPacket = {
  handle: string;
  claimCode: string;
  traits: Record<string, number>;
  cards: { title: string; cluesUsed: number }[];
  topRanked: string[];
};

export function promptsInput(students: StudentPacket[]): string {
  return students
    .map(
      (s) =>
        `${s.handle}: strongest traits ${topTraits(s.traits)}; explored ${
          s.cards.map((c) => c.title).join(", ") || "nothing yet"
        }; top matches ${s.topRanked.slice(0, 3).join(", ")}`
    )
    .join("\n");
}

function topTraits(traits: Record<string, number>): string {
  return Object.entries(traits)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k)
    .join(" + ");
}

export const PROMPT_SYSTEM = [
  "You write one conversation prompt per student for a facilitator who just ran a career discovery game with middle schoolers.",
  "Each prompt is ONE sentence the facilitator can say to that student, pointing at a genuine strength and one career from their list, phrased as curiosity, not verdict.",
  "Strengths only. Never a deficit, never 'you're not', never a comparison between students. No emoji.",
  "Return one line per student, formatted exactly as: HANDLE :: prompt",
].join("\n");

/** One sentence, short, strengths-only, no emoji. */
export const PROMPT_RULES: PlainTextRules = {
  maxLength: 200,
  sentences: 1,
  noEmoji: true,
  blocked: [...BLOCKED_PHRASES, ...DEFICIT_WORDS],
};

/**
 * Parse the model's `HANDLE :: prompt` lines. A line for a handle not in this
 * room is ignored; a prompt that fails the check is left out, and that student
 * simply gets no prompt in the email.
 */
export function parsePrompts(text: string, handles: Iterable<string>): Map<string, string> {
  const known = new Set(handles);
  const out = new Map<string, string>();
  for (const line of text.split("\n")) {
    const idx = line.indexOf("::");
    if (idx === -1) continue;
    const handle = line.slice(0, idx).trim();
    if (!known.has(handle) || out.has(handle)) continue;
    const result = checkPlainText(line.slice(idx + 2), PROMPT_RULES);
    if (!result.ok) {
      logCheckFailure("ms-room-prompt", result.rule);
      continue;
    }
    out.set(handle, result.value);
  }
  return out;
}

export function buildRoomEmailHTML(
  roomCode: string,
  students: StudentPacket[],
  prompts: Map<string, string>
): string {
  const blocks = students
    .map((s) => {
      const cards =
        s.cards.map((c) => `${escapeHtml(c.title)} (clue ${escapeHtml(c.cluesUsed)})`).join(" &middot; ") ||
        "Explored nothing yet — their ranked list is waiting in the deck.";
      const prompt = prompts.get(s.handle);
      return `
    <tr>
      <td style="padding:14px 20px;border-bottom:1px solid #f0eeea;">
        <div style="font-size:15px;font-weight:700;color:#0E0E0E;">${escapeHtml(s.handle)}
          <span style="font-weight:400;color:#6B6960;font-size:12px;">&middot; deck code
            <a href="https://www.ambitionangels.org/teens/built-for/deck/${encodeURIComponent(s.claimCode)}" style="color:#E8500A;text-decoration:none;font-weight:700;letter-spacing:0.08em;">${escapeHtml(s.claimCode)}</a>
          </span>
        </div>
        <div style="font-size:12px;color:#6B6960;margin-top:4px;">${cards}</div>
        ${prompt ? `<div style="font-size:12px;color:#0E0E0E;margin-top:6px;padding:8px 10px;background:#FFF0EA;border-radius:8px;">&ldquo;${escapeHtml(prompt)}&rdquo;</div>` : ""}
      </td>
    </tr>`;
    })
    .join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAFAF8;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAF8;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.07);">
        <tr>
          <td style="background:#0E0E0E;padding:32px;text-align:center;">
            <div style="font-size:22px;font-weight:900;color:#ffffff;">Ambition Angels</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.5);margin-top:4px;letter-spacing:0.1em;text-transform:uppercase;">Room ${escapeHtml(roomCode)} &middot; every deck, one file</div>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 32px 8px;">
            <div style="font-size:14px;color:#6B6960;line-height:1.6;">
              ${students.length} students played <strong>What Are You Built For</strong> in your room.
              Each line below is one student: what their table explored, how few clues it took, their
              permanent deck code, and a conversation starter written for that student. Students are
              listed by their in-room handle — we never collect a student's name or email.
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px 8px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0eeea;border-radius:12px;overflow:hidden;">
              ${blocks}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px 32px;text-align:center;">
            <div style="font-size:12px;color:#6B6960;line-height:1.6;">
              Deck codes are permanent — any device, no login. The next step for any of these
              students is a 30-day simulated internship in the
              <a href="https://www.ambitionangels.org/the-app" style="color:#E8500A;text-decoration:none;">Ambition app</a>.<br>
              Career data: U.S. Department of Labor O*NET&reg; and Bureau of Labor Statistics.
            </div>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}


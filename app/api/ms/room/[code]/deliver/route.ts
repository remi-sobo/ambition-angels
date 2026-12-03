import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { websiteDb } from "@/lib/site/websiteDb";
import { normalizeClaimCode, ROOM_CODE_LENGTH } from "@/lib/ms/claim";
import { generateText } from "@/lib/ai/gateway";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import {
  buildRoomEmailHTML,
  parsePrompts,
  promptsInput,
  PROMPT_SYSTEM,
  type StudentPacket,
} from "@/lib/ms/roomEmail";

export const maxDuration = 120; // one model call + one email

// Host-only: the one-file delivery (Phase 5). Every deck in the room, with
// claim codes and conversation prompts, in one email to the facilitator's
// inbox. This is the free sample of the Adult Guide dashboard.
//
// The AI conversation prompts are one of exactly two live model calls in
// the product (locked decision 8), they are facilitator-facing (an adult),
// strengths-only by construction, and the input is handles + career titles
// + trait sums — no free text from any child exists to send. If the call
// fails, the email still goes out without prompts.

async function generatePrompts(students: StudentPacket[]): Promise<Map<string, string>> {
  try {
    const { text } = await generateText({
      system: PROMPT_SYSTEM,
      prompt: promptsInput(students),
      tier: "fast",
      maxTokens: 1200,
    });
    return parsePrompts(text, students.map((s) => s.handle));
  } catch (err) {
    console.error("ms room deliver: prompts generation failed (email goes out without):", err);
    return new Map();
  }
}

export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const code = normalizeClaimCode(params.code);
  if (code.length !== ROOM_CODE_LENGTH) {
    return NextResponse.json({ error: "Invalid room code" }, { status: 400 });
  }
  // Each call spends a model call and sends an email: throttle per IP and per
  // room. In-memory (lib/rate-limit.ts), so a deterrent, not a wall.
  const ipLimit = rateLimit(`ms-room-deliver-ip:${getClientIp(req)}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  const roomLimit = rateLimit(`ms-room-deliver-room:${code}`, { limit: 3, windowMs: 60 * 60 * 1000 });
  if (!ipLimit.allowed || !roomLimit.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again in a little while." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const hostToken = typeof body.host_token === "string" ? body.host_token : "";

  const supabase = websiteDb();
  const { data: room } = await supabase
    .from("ms_rooms")
    .select("id, room_code, host_email, host_token")
    .eq("room_code", code)
    .maybeSingle();
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (room.host_token !== hostToken) {
    return NextResponse.json({ error: "Not the host" }, { status: 403 });
  }

  const { data: sessions } = await supabase
    .from("ms_sessions")
    .select("id, handle, claim_code, trait_scores, ranked_careers")
    .eq("room_id", room.id)
    .order("created_at", { ascending: true });
  if (!sessions || sessions.length === 0) {
    return NextResponse.json({ error: "Nobody joined this room" }, { status: 409 });
  }

  const socCodes = new Set<string>();
  for (const s of sessions) {
    for (const r of (s.ranked_careers ?? []) as { soc_code: string }[]) socCodes.add(r.soc_code);
  }
  const [{ data: occs }, { data: explored }] = await Promise.all([
    supabase.from("ms_occupations").select("soc_code, title").in("soc_code", Array.from(socCodes)),
    supabase
      .from("ms_explored")
      .select("session_id, soc_code, clues_used")
      .in("session_id", sessions.map((s) => s.id)),
  ]);
  const titleBySoc = new Map((occs ?? []).map((o) => [o.soc_code, o.title]));

  const students: StudentPacket[] = sessions.map((s) => ({
    handle: s.handle ?? "Player",
    claimCode: s.claim_code,
    traits: (s.trait_scores ?? {}) as Record<string, number>,
    cards: (explored ?? [])
      .filter((e) => e.session_id === s.id)
      .map((e) => ({ title: titleBySoc.get(e.soc_code) ?? e.soc_code, cluesUsed: e.clues_used })),
    topRanked: ((s.ranked_careers ?? []) as { soc_code: string }[])
      .slice(0, 3)
      .map((r) => titleBySoc.get(r.soc_code) ?? r.soc_code),
  }));

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.error("ms room deliver: RESEND_API_KEY not set");
    return NextResponse.json({ error: "Email is not configured" }, { status: 500 });
  }

  const prompts = await generatePrompts(students);

  try {
    await new Resend(resendKey).emails.send({
      from: "Ambition Angels <careers@mail.ambitionangels.org>",
      to: room.host_email,
      subject: `Room ${room.room_code}: ${students.length} career decks from today's session`,
      html: buildRoomEmailHTML(room.room_code, students, prompts),
    });
  } catch (err) {
    console.error("ms room deliver: send failed:", err);
    return NextResponse.json({ error: "Sending failed. Try again." }, { status: 502 });
  }

  // Record the handoff per session, same ledger as the solo path.
  const { error } = await supabase.from("ms_deliveries").insert(
    sessions.map((s) => ({ session_id: s.id, adult_email: room.host_email }))
  );
  if (error) console.error("ms room deliver: log insert failed:", error);

  return NextResponse.json({ ok: true, students: students.length });
}

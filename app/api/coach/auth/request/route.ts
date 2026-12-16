import { NextRequest, NextResponse } from "next/server";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { normalizeEmail, requestCode } from "@/lib/coach/auth";

// Ambition Coach sign-in, step 1: email a code. Same answer whether or not
// the email is enrolled, so this form never reveals who is in the program.

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const body = await req.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }
  const byIp = rateLimit(`coach-code-ip:${ip}`, { limit: 10, windowMs: 60 * 60 * 1000 });
  const byEmail = rateLimit(`coach-code-email:${email}`, { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!byIp.allowed || !byEmail.allowed) {
    return NextResponse.json({ error: "Too many codes asked for. Please wait a bit and try again." }, { status: 429 });
  }
  const ok = await requestCode(email);
  if (!ok) {
    return NextResponse.json(
      { error: "We couldn't send a code right now. Please try again, or email remi@ambitionangels.org." },
      { status: 500 },
    );
  }
  return NextResponse.json({ success: true });
}

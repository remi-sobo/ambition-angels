import { NextRequest, NextResponse } from "next/server";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { normalizeEmail, verifyCode } from "@/lib/coach/auth";

// Ambition Coach sign-in, step 2: check the code and set the session cookie.

export async function POST(req: NextRequest) {
  const rl = rateLimit(`coach-verify:${getClientIp(req)}`, { limit: 20, windowMs: 60 * 60 * 1000 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many tries. Please wait a bit and try again." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  const code = typeof body?.code === "string" ? body.code.replace(/\s/g, "") : "";
  const result = await verifyCode(email, code);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ success: true });
}

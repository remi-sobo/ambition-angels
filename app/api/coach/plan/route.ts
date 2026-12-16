import { NextRequest, NextResponse } from "next/server";
import { getCoachUser } from "@/lib/coach/auth";
import { saveMyPlan } from "@/lib/coach/server";
import { toPlan } from "@/lib/coach/program";

// A student saves their own Ambition Plan. Coaches read it; they never write it.

export async function POST(req: NextRequest) {
  const user = await getCoachUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (user.kind !== "student") return NextResponse.json({ error: "Only the student writes the plan." }, { status: 403 });
  const body = await req.json().catch(() => null);
  const matchId = typeof body?.matchId === "string" ? body.matchId : "";
  if (!matchId) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const ok = await saveMyPlan(user, matchId, toPlan(body?.plan));
  if (!ok) return NextResponse.json({ error: "We couldn't save that. Please try again." }, { status: 400 });
  return NextResponse.json({ success: true });
}

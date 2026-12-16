import { NextRequest, NextResponse } from "next/server";
import { requireSiteAdmin } from "@/lib/site/adminAuth";
import { websiteDb } from "@/lib/site/websiteDb";
import { revokeAllLogins } from "@/lib/coach/auth";
import { PERSON_STATUSES, VERDICTS, coachCleared, isMeetUrl, type PersonStatus } from "@/lib/coach/program";

// Staff actions for Ambition Coach (/admin/coach). One route, an `action`
// per change. Website admins only, checked here as in every /api/site-admin
// route. Staff never sign in as a coach or a student.

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const dateOrNull = (v: unknown) => {
  const s = str(v, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

// Pausing or parking someone signs them out everywhere.
const SIGN_OUT_STATUSES: PersonStatus[] = ["new", "talked", "not_now", "paused"];

export async function POST(req: NextRequest) {
  const auth = await requireSiteAdmin();
  if (!auth.ok) return auth.response;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return bad("Invalid request.");
  const db = websiteDb();

  switch (body.action) {
    case "add_person": {
      const kind = body.kind === "coach" || body.kind === "student" ? body.kind : null;
      const first_name = str(body.first_name, 80);
      const last_name = str(body.last_name, 80);
      const email = str(body.email).toLowerCase();
      const field = str(body.field, 120);
      if (!kind || !first_name || !last_name || !field || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return bad("Add kind, name, a valid email and field.");
      }
      const { error } = await db.from("ac_people").insert({
        kind, first_name, last_name, email, field,
        role: str(body.role, 160) || null,
        company: str(body.company, 120) || null,
        program: str(body.program, 160) || null,
        status: "talked",
      });
      if (error) return bad(error.code === "23505" ? "That email is already in the program." : error.message);
      return NextResponse.json({ success: true });
    }

    case "update_person": {
      const id = str(body.id, 40);
      if (!id) return bad("Missing person.");
      const patch: Record<string, unknown> = {};
      if (body.status !== undefined) {
        if (!PERSON_STATUSES.includes(body.status)) return bad("Unknown status.");
        patch.status = body.status;
      }
      for (const k of ["screened_at", "background_cleared_at", "conduct_signed_at", "trained_at"] as const) {
        if (body[k] !== undefined) patch[k] = dateOrNull(body[k]);
      }
      if (body.background_vendor !== undefined) patch.background_vendor = str(body.background_vendor, 120) || null;
      if (body.staff_note !== undefined) patch.staff_note = str(body.staff_note, 2000) || null;
      if (body.field !== undefined) {
        const field = str(body.field, 120);
        if (!field) return bad("Field can't be empty.");
        patch.field = field;
      }
      const { error } = await db.from("ac_people").update(patch).eq("id", id);
      if (error) return bad(error.message);
      if (patch.status && SIGN_OUT_STATUSES.includes(patch.status as PersonStatus)) await revokeAllLogins(id);
      return NextResponse.json({ success: true });
    }

    case "sign_out_person": {
      const id = str(body.id, 40);
      if (!id) return bad("Missing person.");
      await revokeAllLogins(id);
      return NextResponse.json({ success: true });
    }

    case "create_match": {
      const coach_id = str(body.coach_id, 40);
      const student_id = str(body.student_id, 40);
      const { data: people } = await db
        .from("ac_people")
        .select("id, kind, status, screened_at, background_cleared_at")
        .in("id", [coach_id, student_id]);
      const coach = people?.find((p) => p.id === coach_id && p.kind === "coach");
      const student = people?.find((p) => p.id === student_id && p.kind === "student");
      if (!coach || !student) return bad("Pick a coach and a student.");
      if (!coachCleared(coach)) return bad("Record the coach's screen call and background check first.");
      if (coach.status === "paused" || student.status === "paused") return bad("One of them is paused.");
      const { data: match, error } = await db
        .from("ac_matches")
        .insert({ coach_id, student_id })
        .select("id")
        .single();
      if (error || !match) return bad(error?.message ?? "Couldn't create the match.");
      await db.from("ac_calls").insert([1, 2, 3, 4].map((n) => ({ match_id: match.id, n })));
      await db.from("ac_people").update({ status: "matched" }).in("id", [coach_id, student_id]);
      return NextResponse.json({ success: true, id: match.id });
    }

    case "update_match": {
      const id = str(body.id, 40);
      const status = ["active", "done", "ended"].includes(body.status) ? body.status : null;
      if (!id || !status) return bad("Invalid match update.");
      const { error } = await db.from("ac_matches").update({ status }).eq("id", id);
      if (error) return bad(error.message);
      return NextResponse.json({ success: true });
    }

    case "update_call": {
      const match_id = str(body.match_id, 40);
      const n = Number(body.n);
      if (!match_id || ![1, 2, 3, 4].includes(n)) return bad("Invalid call.");
      const patch: Record<string, unknown> = {};
      if (body.scheduled_at !== undefined) {
        const t = str(body.scheduled_at, 40);
        if (t && Number.isNaN(Date.parse(t))) return bad("That time doesn't look right.");
        patch.scheduled_at = t ? new Date(t).toISOString() : null;
      }
      if (body.meet_url !== undefined) {
        const url = str(body.meet_url, 200);
        if (url && !isMeetUrl(url)) return bad("Use a Google Meet link from the coaching account (https://meet.google.com/…).");
        patch.meet_url = url || null;
      }
      if (body.done !== undefined) patch.done_at = body.done ? new Date().toISOString() : null;
      if (body.verdict !== undefined) {
        if (body.verdict !== null && !VERDICTS.includes(body.verdict)) return bad("Unknown verdict.");
        patch.verdict = body.verdict;
      }
      const { error } = await db.from("ac_calls").update(patch).eq("match_id", match_id).eq("n", n);
      if (error) return bad(error.message);
      return NextResponse.json({ success: true });
    }

    default:
      return bad("Unknown action.");
  }
}

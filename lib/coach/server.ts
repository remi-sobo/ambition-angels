import "server-only";
import { websiteDb } from "@/lib/site/websiteDb";
import { toPlan, type AmbitionPlan, type PersonKind, type Verdict } from "./program";
import type { CoachUser } from "./auth";

/**
 * What a signed-in coach or student can see. Every read is scoped to the
 * signed-in person's own matches, and the other person comes back with names
 * and role only: no email, no phone, no LinkedIn. All contact runs through
 * the site and the meeting room.
 */

export type CallView = {
  n: number;
  scheduledAt: string | null;
  meetUrl: string | null;
  doneAt: string | null;
  verdict: Verdict | null;
};

export type MatchView = {
  id: string;
  status: "active" | "done" | "ended";
  other: { kind: PersonKind; firstName: string; lastName: string; role: string | null; company: string | null; field: string };
  calls: CallView[];
  plan: AmbitionPlan;
  planUpdatedAt: string | null;
};

type Person = { id: string; kind: PersonKind; first_name: string; last_name: string; role: string | null; company: string | null; field: string };
type CallRow = { n: number; scheduled_at: string | null; meet_url: string | null; done_at: string | null; verdict: Verdict | null };
type MatchRow = {
  id: string;
  status: MatchView["status"];
  plan: unknown;
  plan_updated_at: string | null;
  coach: Person | Person[] | null;
  student: Person | Person[] | null;
  ac_calls: CallRow[] | null;
};

const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? v[0] ?? null : v);

/** The person's matches, newest first, never "ended" ones. */
export async function getMyMatches(user: CoachUser): Promise<MatchView[]> {
  const col = user.kind === "coach" ? "coach_id" : "student_id";
  const personCols = "id, kind, first_name, last_name, role, company, field";
  const { data, error } = await websiteDb()
    .from("ac_matches")
    .select(
      `id, status, plan, plan_updated_at,
       coach:ac_people!ac_matches_coach_id_fkey(${personCols}),
       student:ac_people!ac_matches_student_id_fkey(${personCols}),
       ac_calls(n, scheduled_at, meet_url, done_at, verdict)`,
    )
    .eq(col, user.personId)
    .neq("status", "ended")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("coach: match load failed", error.message);
    return [];
  }
  return ((data ?? []) as MatchRow[]).map((m) => {
    const other = one(user.kind === "coach" ? m.student : m.coach);
    const calls = [1, 2, 3, 4].map((n) => {
      const c = (m.ac_calls ?? []).find((x) => x.n === n);
      return {
        n,
        scheduledAt: c?.scheduled_at ?? null,
        meetUrl: c?.meet_url ?? null,
        doneAt: c?.done_at ?? null,
        verdict: c?.verdict ?? null,
      };
    });
    return {
      id: m.id,
      status: m.status,
      other: {
        kind: (other?.kind ?? (user.kind === "coach" ? "student" : "coach")) as PersonKind,
        firstName: other?.first_name ?? "",
        lastName: other?.last_name ?? "",
        // A student's role and company never go to the coach; they aren't asked for anyway.
        role: user.kind === "student" ? other?.role ?? null : null,
        company: user.kind === "student" ? other?.company ?? null : null,
        field: other?.field ?? "",
      },
      calls,
      plan: toPlan(m.plan),
      planUpdatedAt: m.plan_updated_at,
    };
  });
}

/** The next call that isn't done yet, or null when all four are. */
export function nextCall(m: MatchView): CallView | null {
  return m.calls.find((c) => !c.doneAt) ?? null;
}

/** Students write their own plan. Only on their own active match. */
export async function saveMyPlan(user: CoachUser, matchId: string, plan: AmbitionPlan): Promise<boolean> {
  if (user.kind !== "student") return false;
  const { data, error } = await websiteDb()
    .from("ac_matches")
    .update({ plan, plan_updated_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("student_id", user.personId)
    .eq("status", "active")
    .select("id");
  return !error && (data ?? []).length === 1;
}

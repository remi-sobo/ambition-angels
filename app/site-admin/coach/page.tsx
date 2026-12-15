import PageHeader from "@/app/site-admin/_ui/PageHeader";
import StatCard from "@/app/site-admin/_ui/StatCard";
import { getSiteAdmin } from "@/lib/site/adminAuth";
import { websiteDb } from "@/lib/site/websiteDb";
import CoachAdmin, { type AdminMatch, type AdminPerson } from "./CoachAdmin";

// Ambition Coach, staff side (specs/ambition-coach-portal.md): people,
// onboarding, matches and the four calls. Phase 1 schedules calls by hand
// with a Meet link from the coaching account; booking comes in phase 3.

export const dynamic = "force-dynamic";

export default async function CoachAdminPage() {
  // Every page checks sign-in itself (see app/site-admin/forms/page.tsx).
  if (!(await getSiteAdmin())) return null;
  const db = websiteDb();
  const [{ data: people }, { data: matches }] = await Promise.all([
    db
      .from("ac_people")
      .select(
        "id, kind, first_name, last_name, email, field, role, company, program, age, goal, status, staff_note, screened_at, background_cleared_at, background_vendor, conduct_signed_at, trained_at, last_seen_at, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(500),
    db
      .from("ac_matches")
      .select("id, coach_id, student_id, status, plan_updated_at, created_at, ac_calls(n, scheduled_at, meet_url, done_at, verdict)")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);
  const ppl = (people ?? []) as AdminPerson[];
  const ms = (matches ?? []) as AdminMatch[];
  const coaches = ppl.filter((p) => p.kind === "coach");
  const students = ppl.filter((p) => p.kind === "student");
  const plansDone = ms.filter((m) => m.status === "done").length;

  return (
    <div className="px-4 lg:px-8 py-6 lg:py-8">
      <PageHeader
        title="Ambition Coach"
        subtitle="Coaches, students, matches and the four calls. Coaches and students sign in at /coach/signin."
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard label="Coaches" value={coaches.length} />
        <StatCard label="Students" value={students.length} />
        <StatCard label="Active matches" value={ms.filter((m) => m.status === "active").length} />
        <StatCard label="Plans finished" value={plansDone} muted={!plansDone} />
      </div>
      <CoachAdmin people={ppl} matches={ms} />
    </div>
  );
}

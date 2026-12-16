import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCoachUser } from "@/lib/coach/auth";
import { getMyMatches, nextCall, type MatchView } from "@/lib/coach/server";
import { CALLS, CALL_MINUTES, VERDICT_LABELS, type AmbitionPlan } from "@/lib/coach/program";
import { formatCallTime } from "@/lib/coach/format";
import PlanEditor from "./PlanEditor";
import SignOutButton from "./SignOutButton";

// The signed-in home for a coach or a student (specs/ambition-coach-portal.md):
// the next call, what to do before it, the four calls, and the plan.

export const metadata: Metadata = {
  title: "Ambition Coach",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const card = "rounded-card border border-gray-light bg-white p-5 lg:p-7";
const eyebrow = "font-heading text-xs font-semibold uppercase tracking-[0.12em] text-orange";

export default async function CoachHome() {
  const user = await getCoachUser();
  if (!user) redirect("/coach/signin");
  const matches = await getMyMatches(user);
  const isCoach = user.kind === "coach";

  return (
    <div className="aa-page bg-cream min-h-screen">
      <div className="max-w-3xl mx-auto px-5 py-10 lg:py-16 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className={eyebrow}>Ambition Coach · {isCoach ? "Coach" : "Student"}</p>
            <h1 className="font-heading text-3xl font-semibold text-ink mt-1">Hi {user.firstName}</h1>
          </div>
          <SignOutButton />
        </div>

        {matches.length === 0 && (
          <div className={card}>
            <h2 className="font-heading text-lg font-semibold text-ink">
              {isCoach ? "You're on the bench" : "We're finding your coach"}
            </h2>
            <p className="font-body text-charcoal mt-2">
              {isCoach
                ? "Remi will introduce you as soon as there's a student who wants to get into your field. Your calls, scripts and their plan will show up here."
                : "Remi is matching you with someone who does the work you want to do. Your calls and your plan will show up here."}
            </p>
          </div>
        )}

        {matches.map((m) => (
          <MatchBlock key={m.id} match={m} isCoach={isCoach} />
        ))}

        <p className="font-body text-sm text-gray-warm">
          If anything in a call felt off, email{" "}
          <a href="mailto:remi@ambitionangels.org" className="text-orange underline underline-offset-2">remi@ambitionangels.org</a>.
          It goes only to Remi, never to the other person.
        </p>
      </div>
    </div>
  );
}

function MatchBlock({ match: m, isCoach }: { match: MatchView; isCoach: boolean }) {
  const next = nextCall(m);
  const guide = next ? CALLS[next.n - 1] : null;
  const other = `${m.other.firstName} ${m.other.lastName}`.trim();
  const otherLine = isCoach
    ? `Wants to get into ${m.other.field}`
    : [m.other.role, m.other.company].filter(Boolean).join(", ") || m.other.field;
  const verdict = m.calls[0].verdict;

  return (
    <>
      <div className={card}>
        <p className={eyebrow}>{isCoach ? "Your student" : "Your coach"}</p>
        <h2 className="font-heading text-xl font-semibold text-ink mt-1">{other}</h2>
        <p className="font-body text-charcoal">{otherLine}</p>
        {verdict && (
          <p className="font-body text-sm text-gray-warm mt-2">After call 1: {VERDICT_LABELS[verdict]}</p>
        )}
      </div>

      {next && guide ? (
        <div className={`${card} border-orange`}>
          <p className={eyebrow}>Next up · Call {next.n} of 4</p>
          <h2 className="font-heading text-xl font-semibold text-ink mt-1">{guide.name}</h2>
          <p className="font-body text-charcoal mt-1">{guide.goal}</p>
          <div className="mt-4 rounded-xl bg-orange-light px-4 py-3 font-body text-sm text-ink">
            {next.scheduledAt ? (
              <>
                <strong>{formatCallTime(next.scheduledAt)}</strong> · {CALL_MINUTES} minutes on Google Meet
              </>
            ) : (
              <>Not scheduled yet. Remi will send the time and the Meet link.</>
            )}
          </div>
          {next.meetUrl && (
            <a
              href={next.meetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 rounded-full bg-orange px-6 py-2.5 font-heading text-sm font-semibold text-white hover:bg-orange-dark"
            >
              Join the call
            </a>
          )}
          <h3 className="font-heading text-sm font-semibold text-ink mt-6">Before the call</h3>
          <ul className="mt-2 space-y-1.5 font-body text-sm text-charcoal list-disc pl-5">
            {(isCoach ? guide.coachPrep : guide.studentPrep).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Link href={`/coach/call/${next.n}`} className="inline-block mt-5 font-heading text-sm font-semibold text-orange">
            {isCoach ? "Open the script for this call →" : "See the whole call →"}
          </Link>
        </div>
      ) : (
        <div className={card}>
          <h2 className="font-heading text-lg font-semibold text-ink">All four calls are done</h2>
          <p className="font-body text-charcoal mt-1">
            {isCoach ? "Thank you. Your student's plan is below." : "Your plan is below. Keep it close and check off your steps."}
          </p>
        </div>
      )}

      <div className={card}>
        <p className={eyebrow}>The four calls</p>
        <ol className="mt-3 space-y-3">
          {m.calls.map((c) => {
            const g = CALLS[c.n - 1];
            return (
              <li key={c.n} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-heading text-xs font-semibold ${
                    c.doneAt ? "bg-orange text-white" : "border border-gray-mid text-charcoal"
                  }`}
                >
                  {c.doneAt ? "✓" : c.n}
                </span>
                <div>
                  <Link href={`/coach/call/${c.n}`} className="font-heading text-sm font-semibold text-ink hover:text-orange">
                    {g.name}
                  </Link>
                  <p className="font-body text-xs text-gray-warm">
                    {c.doneAt ? "Done" : c.scheduledAt ? formatCallTime(c.scheduledAt) : "Not scheduled yet"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={card}>
        <p className={eyebrow}>{isCoach ? `${m.other.firstName}'s Ambition Plan` : "Your Ambition Plan"}</p>
        <p className="font-body text-sm text-gray-warm mt-1 mb-5">
          {isCoach
            ? "Written by your student, in their words. Read it before each call."
            : "Write it in your own words. Your coach reads it before each call."}
        </p>
        {isCoach || m.status !== "active" ? <PlanView plan={m.plan} /> : <PlanEditor matchId={m.id} initial={m.plan} />}
      </div>
    </>
  );
}

function PlanView({ plan }: { plan: AmbitionPlan }) {
  const rows: [string, string][] = [
    ["The career", plan.career],
    ["Why this field", plan.why],
    ["What I learned", plan.learned],
    ["What I need", plan.needs],
    ["How the field is changing", plan.changing],
  ];
  const moves = plan.moves.filter((m) => m.action.trim());
  return (
    <div className="space-y-4">
      {rows.map(([label, text]) => (
        <div key={label}>
          <h3 className="font-heading text-sm font-semibold text-ink">{label}</h3>
          <p className="font-body text-sm text-charcoal whitespace-pre-wrap">{text.trim() || "Not written yet."}</p>
        </div>
      ))}
      <div>
        <h3 className="font-heading text-sm font-semibold text-ink">Next steps</h3>
        {moves.length ? (
          <ol className="font-body text-sm text-charcoal list-decimal pl-5">
            {moves.map((m, i) => (
              <li key={i}>
                {m.action}
                {m.due && <span className="text-gray-warm"> · by {m.due}</span>}
              </li>
            ))}
          </ol>
        ) : (
          <p className="font-body text-sm text-charcoal">Not written yet.</p>
        )}
      </div>
    </div>
  );
}

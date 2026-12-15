import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCoachUser } from "@/lib/coach/auth";
import { CALLS, CALL_MINUTES } from "@/lib/coach/program";

// One call's guide. Coaches get the prep and the full script; students get
// the goal and what to bring. Signed in only.

export const metadata: Metadata = {
  title: "Call guide · Ambition Coach",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const eyebrow = "font-heading text-xs font-semibold uppercase tracking-[0.12em] text-orange";

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 space-y-1.5 font-body text-sm text-charcoal list-disc pl-5">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export default async function CallGuidePage({ params }: { params: { n: string } }) {
  const user = await getCoachUser();
  if (!user) redirect("/coach/signin");
  const n = Number(params.n);
  const guide = CALLS.find((c) => c.n === n);
  if (!guide) notFound();
  const isCoach = user.kind === "coach";

  return (
    <div className="aa-page bg-cream min-h-screen">
      <div className="max-w-3xl mx-auto px-5 py-10 lg:py-16">
        <Link href="/coach/home" className="font-body text-sm text-gray-warm hover:text-orange">← Back to home</Link>
        <p className={`${eyebrow} mt-6`}>Call {guide.n} of 4 · {CALL_MINUTES} minutes</p>
        <h1 className="font-heading text-3xl font-semibold text-ink mt-1">{guide.name}</h1>
        <p className="font-body text-charcoal mt-2">{guide.goal}</p>

        <section className="rounded-card border border-gray-light bg-white p-5 lg:p-7 mt-6">
          <h2 className="font-heading text-lg font-semibold text-ink">Before the call</h2>
          <List items={isCoach ? guide.coachPrep : guide.studentPrep} />
        </section>

        {isCoach && (
          <section className="rounded-card border border-gray-light bg-white p-5 lg:p-7 mt-6">
            <h2 className="font-heading text-lg font-semibold text-ink">The script</h2>
            <h3 className="font-heading text-sm font-semibold text-ink mt-4">Open · 5 minutes</h3>
            <List items={guide.script.open} />
            <h3 className="font-heading text-sm font-semibold text-ink mt-4">The work · 30 minutes</h3>
            <List items={guide.script.middle} />
            <h3 className="font-heading text-sm font-semibold text-ink mt-4">Close · 10 minutes</h3>
            <List items={guide.script.close} />
          </section>
        )}

        <section className="rounded-card border border-gray-light bg-white p-5 lg:p-7 mt-6">
          <h2 className="font-heading text-lg font-semibold text-ink">After the call</h2>
          <p className="font-body text-sm text-charcoal mt-2">
            {isCoach
              ? `Your student fills in "${guide.planPart}" in their plan. You'll see it on your home page before the next call.`
              : `Fill in "${guide.planPart}" in your plan while it's fresh. Your coach reads it before the next call.`}
          </p>
        </section>

        <p className="font-body text-sm text-gray-warm mt-8">
          Every call runs on Google Meet from the Ambition Angels coaching account and is recorded with everyone&rsquo;s
          consent. Keep all contact on this site and in the call. If anything felt off, email{" "}
          <a href="mailto:remi@ambitionangels.org" className="text-orange underline underline-offset-2">remi@ambitionangels.org</a>.
        </p>
      </div>
    </div>
  );
}

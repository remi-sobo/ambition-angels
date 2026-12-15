"use client";

import { useState } from "react";
import { PLAN_LIMIT, type AmbitionPlan } from "@/lib/coach/program";

// The student writes the plan in their own words. Saved on the button, not
// on every keystroke, so nothing half-typed reaches the coach.

const area =
  "w-full rounded-xl border border-gray-mid bg-white px-4 py-3 font-body text-sm text-ink outline-none focus:border-orange";

const PARTS: { key: Exclude<keyof AmbitionPlan, "moves" | "career">; label: string; hint: string }[] = [
  { key: "why", label: "Why this field", hint: "Two or three sentences, before call 1." },
  { key: "learned", label: "What I learned", hint: "What the work is really like, after call 1 and 2." },
  { key: "needs", label: "What I need", hint: "Skills, training and experience, in order. After call 3." },
  { key: "changing", label: "How the field is changing", hint: "What your coach said about AI and new hires." },
];

export default function PlanEditor({ matchId, initial }: { matchId: string; initial: AmbitionPlan }) {
  const [plan, setPlan] = useState<AmbitionPlan>(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const set = (patch: Partial<AmbitionPlan>) => {
    setPlan((p) => ({ ...p, ...patch }));
    setState("idle");
  };
  const setMove = (i: number, patch: Partial<AmbitionPlan["moves"][number]>) =>
    set({ moves: plan.moves.map((m, j) => (j === i ? { ...m, ...patch } : m)) });

  async function save() {
    setState("saving");
    const res = await fetch("/api/coach/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId, plan }),
    }).catch(() => null);
    setState(res?.ok ? "saved" : "error");
  }

  return (
    <div className="space-y-5">
      <label className="block">
        <span className="block font-heading text-sm font-semibold text-ink">The career</span>
        <input value={plan.career} maxLength={200} onChange={(e) => set({ career: e.target.value })} className={`${area} mt-1.5`} />
      </label>
      {PARTS.map((p) => (
        <label key={p.key} className="block">
          <span className="block font-heading text-sm font-semibold text-ink">{p.label}</span>
          <span className="block font-body text-xs text-gray-warm">{p.hint}</span>
          <textarea
            rows={4}
            maxLength={PLAN_LIMIT}
            value={plan[p.key]}
            onChange={(e) => set({ [p.key]: e.target.value } as Partial<AmbitionPlan>)}
            className={`${area} mt-1.5`}
          />
        </label>
      ))}
      <div>
        <span className="block font-heading text-sm font-semibold text-ink">Next steps</span>
        <span className="block font-body text-xs text-gray-warm">Three, each with a date in the next 90 days. The first starts within two weeks.</span>
        <div className="mt-2 space-y-2">
          {plan.moves.map((m, i) => (
            <div key={i} className="flex flex-col sm:flex-row gap-2">
              <input
                placeholder={`Step ${i + 1}`}
                value={m.action}
                maxLength={300}
                onChange={(e) => setMove(i, { action: e.target.value })}
                className={`${area} sm:flex-1`}
              />
              <input type="date" value={m.due} onChange={(e) => setMove(i, { due: e.target.value })} className={`${area} sm:w-44`} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={save}
          disabled={state === "saving"}
          className="rounded-full bg-orange px-6 py-2.5 font-heading text-sm font-semibold text-white hover:bg-orange-dark disabled:opacity-60"
        >
          {state === "saving" ? "Saving…" : "Save my plan"}
        </button>
        {state === "saved" && <span className="font-body text-sm text-charcoal">Saved. Your coach can read it.</span>}
        {state === "error" && <span className="font-body text-sm text-orange-dark">That didn&rsquo;t save. Try again.</span>}
      </div>
    </div>
  );
}

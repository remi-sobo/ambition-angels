"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CALLS,
  COACH_FIELDS,
  PERSON_STATUSES,
  PERSON_STATUS_LABELS,
  VERDICTS,
  VERDICT_LABELS,
  coachCleared,
  fullName,
  type PersonStatus,
  type Verdict,
} from "@/lib/coach/program";
import { formatCallTime } from "@/lib/coach/format";

export type AdminPerson = {
  id: string;
  kind: "coach" | "student";
  first_name: string;
  last_name: string;
  email: string;
  field: string;
  role: string | null;
  company: string | null;
  program: string | null;
  age: number | null;
  goal: string | null;
  status: PersonStatus;
  staff_note: string | null;
  screened_at: string | null;
  background_cleared_at: string | null;
  background_vendor: string | null;
  conduct_signed_at: string | null;
  trained_at: string | null;
  last_seen_at: string | null;
  created_at: string;
};

export type AdminMatch = {
  id: string;
  coach_id: string;
  student_id: string;
  status: "active" | "done" | "ended";
  plan_updated_at: string | null;
  created_at: string;
  ac_calls: { n: number; scheduled_at: string | null; meet_url: string | null; done_at: string | null; verdict: Verdict | null }[];
};

const input = "rounded-lg border border-gray-mid bg-white px-2.5 py-1.5 text-sm text-ink outline-none focus:border-orange";
const btn = "bg-orange hover:bg-orange-dark text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50";
const quietBtn = "text-xs text-gray-warm underline underline-offset-2 hover:text-orange";
const section = "rounded-card border border-gray-light bg-white p-5 mb-6";
const h2 = "font-heading text-base font-semibold text-ink mb-3";

/** datetime-local value in the browser's zone, from an ISO string. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CoachAdmin({ people, matches }: { people: AdminPerson[]; matches: AdminMatch[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function act(payload: Record<string, unknown>): Promise<boolean> {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/site-admin/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    const j = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res?.ok) {
      setError(j.error ?? "That didn't save.");
      return false;
    }
    router.refresh();
    return true;
  }

  const byId = new Map(people.map((p) => [p.id, p]));
  const coaches = people.filter((p) => p.kind === "coach");
  const students = people.filter((p) => p.kind === "student");

  return (
    <div>
      {error && <div className="mb-4 rounded-lg bg-orange-light px-4 py-2 text-sm text-orange-dark">{error}</div>}

      <MatchesSection matches={matches} byId={byId} coaches={coaches} students={students} act={act} busy={busy} />
      <PeopleSection title="Coaches" people={coaches} act={act} />
      <PeopleSection title="Students" people={students} act={act} />
      <AddPerson act={act} busy={busy} />
    </div>
  );
}

type Act = (payload: Record<string, unknown>) => Promise<boolean>;

function MatchesSection({
  matches,
  byId,
  coaches,
  students,
  act,
  busy,
}: {
  matches: AdminMatch[];
  byId: Map<string, AdminPerson>;
  coaches: AdminPerson[];
  students: AdminPerson[];
  act: Act;
  busy: boolean;
}) {
  const [coachId, setCoachId] = useState("");
  const [studentId, setStudentId] = useState("");
  const cleared = coaches.filter((c) => coachCleared(c) && c.status !== "paused" && c.status !== "not_now");
  const open = students.filter((s) => ["talked", "ready"].includes(s.status));

  return (
    <div className={section}>
      <h2 className={h2}>Matches</h2>
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <select value={coachId} onChange={(e) => setCoachId(e.target.value)} className={input}>
          <option value="">Coach (screened and cleared)</option>
          {cleared.map((c) => (
            <option key={c.id} value={c.id}>{fullName(c)} · {c.field}</option>
          ))}
        </select>
        <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className={input}>
          <option value="">Student</option>
          {open.map((s) => (
            <option key={s.id} value={s.id}>{fullName(s)} · {s.field}</option>
          ))}
        </select>
        <button
          className={btn}
          disabled={busy || !coachId || !studentId}
          onClick={async () => {
            if (await act({ action: "create_match", coach_id: coachId, student_id: studentId })) {
              setCoachId("");
              setStudentId("");
            }
          }}
        >
          Match them
        </button>
      </div>

      {matches.length === 0 && <p className="text-sm text-gray-warm">No matches yet.</p>}
      <div className="space-y-5">
        {matches.map((m) => {
          const coach = byId.get(m.coach_id);
          const student = byId.get(m.student_id);
          return (
            <div key={m.id} className="rounded-xl border border-gray-light p-4">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="font-heading text-sm font-semibold text-ink">
                  {coach ? fullName(coach) : "?"} coaching {student ? fullName(student) : "?"}
                </span>
                <span className="text-xs text-gray-warm">
                  {student?.field} · plan {m.plan_updated_at ? `updated ${new Date(m.plan_updated_at).toLocaleDateString()}` : "not started"}
                </span>
                <select
                  className={`${input} ml-auto`}
                  value={m.status}
                  onChange={(e) => act({ action: "update_match", id: m.id, status: e.target.value })}
                >
                  <option value="active">Meeting</option>
                  <option value="done">Finished</option>
                  <option value="ended">Ended early</option>
                </select>
              </div>
              <div className="space-y-2">
                {[1, 2, 3, 4].map((n) => (
                  <CallRow key={n} matchId={m.id} n={n} call={m.ac_calls.find((c) => c.n === n)} act={act} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CallRow({
  matchId,
  n,
  call,
  act,
}: {
  matchId: string;
  n: number;
  call: AdminMatch["ac_calls"][number] | undefined;
  act: Act;
}) {
  const [when, setWhen] = useState(toLocalInput(call?.scheduled_at ?? null));
  const [url, setUrl] = useState(call?.meet_url ?? "");
  const dirty = when !== toLocalInput(call?.scheduled_at ?? null) || url !== (call?.meet_url ?? "");

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="w-40 shrink-0 text-ink">
        {n}. {CALLS[n - 1].name}
      </span>
      <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={input} />
      <input
        placeholder="https://meet.google.com/…"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className={`${input} w-64`}
      />
      {dirty && (
        <button
          className={quietBtn}
          onClick={() =>
            act({
              action: "update_call",
              match_id: matchId,
              n,
              scheduled_at: when ? new Date(when).toISOString() : "",
              meet_url: url.trim(),
            })
          }
        >
          Save
        </button>
      )}
      <label className="flex items-center gap-1.5 text-xs text-charcoal">
        <input
          type="checkbox"
          checked={!!call?.done_at}
          onChange={(e) => act({ action: "update_call", match_id: matchId, n, done: e.target.checked })}
        />
        Done
      </label>
      {n === 1 && (
        <select
          className={input}
          value={call?.verdict ?? ""}
          onChange={(e) => act({ action: "update_call", match_id: matchId, n, verdict: e.target.value || null })}
        >
          <option value="">Verdict</option>
          {VERDICTS.map((v) => (
            <option key={v} value={v}>{VERDICT_LABELS[v]}</option>
          ))}
        </select>
      )}
      {call?.scheduled_at && !dirty && <span className="text-xs text-gray-warm">{formatCallTime(call.scheduled_at)}</span>}
    </div>
  );
}

const ONBOARDING: { key: "screened_at" | "background_cleared_at" | "conduct_signed_at" | "trained_at"; label: string }[] = [
  { key: "screened_at", label: "Screen call" },
  { key: "background_cleared_at", label: "Background check" },
  { key: "conduct_signed_at", label: "Code of conduct" },
  { key: "trained_at", label: "Training" },
];

function PeopleSection({ title, people, act }: { title: string; people: AdminPerson[]; act: Act }) {
  return (
    <div className={section}>
      <h2 className={h2}>
        {title} <span className="text-gray-warm font-normal">({people.length})</span>
      </h2>
      {people.length === 0 && <p className="text-sm text-gray-warm">None yet.</p>}
      <div className="divide-y divide-gray-light">
        {people.map((p) => (
          <PersonRow key={p.id} p={p} act={act} />
        ))}
      </div>
    </div>
  );
}

function PersonRow({ p, act }: { p: AdminPerson; act: Act }) {
  const [vendor, setVendor] = useState(p.background_vendor ?? "");
  const today = new Date().toISOString().slice(0, 10);
  const detail =
    p.kind === "coach"
      ? [p.role, p.company].filter(Boolean).join(", ")
      : [p.age ? `${p.age}` : null, p.program].filter(Boolean).join(" · ");

  return (
    <div className="py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[14rem]">
          <div className="font-heading text-sm font-semibold text-ink">{fullName(p)}</div>
          <div className="text-xs text-gray-warm">
            {p.email} · {p.field}
            {detail ? ` · ${detail}` : ""}
          </div>
        </div>
        <select
          className={input}
          value={p.status}
          onChange={(e) => act({ action: "update_person", id: p.id, status: e.target.value })}
        >
          {PERSON_STATUSES.map((s) => (
            <option key={s} value={s}>{PERSON_STATUS_LABELS[s]}</option>
          ))}
        </select>
        <select
          className={input}
          value={COACH_FIELDS.includes(p.field as (typeof COACH_FIELDS)[number]) ? p.field : ""}
          onChange={(e) => e.target.value && act({ action: "update_person", id: p.id, field: e.target.value })}
        >
          <option value="">{p.field}</option>
          {COACH_FIELDS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <span className="text-xs text-gray-warm">
          {p.last_seen_at ? `Last signed in ${new Date(p.last_seen_at).toLocaleDateString()}` : "Never signed in"}
        </span>
        <button className={quietBtn} onClick={() => act({ action: "sign_out_person", id: p.id })}>
          Sign out everywhere
        </button>
      </div>
      {p.kind === "student" && p.goal && <p className="text-xs text-charcoal mt-1.5 max-w-3xl">{p.goal}</p>}
      {p.kind === "coach" && (
        <div className="flex flex-wrap items-center gap-3 mt-2">
          {ONBOARDING.map((o) => (
            <label key={o.key} className="flex items-center gap-1.5 text-xs text-charcoal">
              <input
                type="checkbox"
                checked={!!p[o.key]}
                onChange={(e) => act({ action: "update_person", id: p.id, [o.key]: e.target.checked ? today : null })}
              />
              {o.label}
              {p[o.key] && <span className="text-gray-warm">{p[o.key]}</span>}
            </label>
          ))}
          <input
            placeholder="Check vendor"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            onBlur={() => vendor !== (p.background_vendor ?? "") && act({ action: "update_person", id: p.id, background_vendor: vendor })}
            className={`${input} w-36 text-xs`}
          />
          {!coachCleared(p) && <span className="text-xs text-orange-dark">Can&rsquo;t be matched until screened and cleared</span>}
        </div>
      )}
    </div>
  );
}

function AddPerson({ act, busy }: { act: Act; busy: boolean }) {
  const empty = { kind: "student", first_name: "", last_name: "", email: "", field: "", role: "", company: "", program: "" };
  const [f, setF] = useState(empty);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  return (
    <div className={section}>
      <h2 className={h2}>Add someone by hand</h2>
      <p className="text-xs text-gray-warm mb-3">For people who signed up before the website ran the program, or never used the form.</p>
      <div className="flex flex-wrap gap-2">
        <select value={f.kind} onChange={set("kind")} className={input}>
          <option value="student">Student</option>
          <option value="coach">Coach</option>
        </select>
        <input placeholder="First name" value={f.first_name} onChange={set("first_name")} className={input} />
        <input placeholder="Last name" value={f.last_name} onChange={set("last_name")} className={input} />
        <input placeholder="Email" type="email" value={f.email} onChange={set("email")} className={input} />
        <select value={f.field} onChange={set("field")} className={input}>
          <option value="">Field</option>
          {COACH_FIELDS.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
        {f.kind === "coach" ? (
          <>
            <input placeholder="Role" value={f.role} onChange={set("role")} className={input} />
            <input placeholder="Company" value={f.company} onChange={set("company")} className={input} />
          </>
        ) : (
          <input placeholder="Program (e.g. EOYDC)" value={f.program} onChange={set("program")} className={input} />
        )}
        <button
          className={btn}
          disabled={busy}
          onClick={async () => {
            if (await act({ action: "add_person", ...f })) setF(empty);
          }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

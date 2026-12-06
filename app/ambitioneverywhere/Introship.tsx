"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { BEATS, DONE_LINES, FEEL, LABELS, VERDICTS, type Clip } from "./introshipCyber";

type Answer = { done?: boolean; pick?: number; sel?: number[]; seq?: number[]; guess?: number; text?: string; follow?: number };
type OptState = "idle" | "chosen" | "right" | "wrong" | "muted";

const LET = ["A", "B", "C", "D", "E", "F", "G"];
const money = (n: number) => `$${Math.round(n / 1000)}k`;

const OPT: Record<OptState, { border: string; bg: string; markBorder: string; markBg: string; markColor: string; weight: number }> = {
  idle: { border: "var(--gray-mid)", bg: "#fff", markBorder: "var(--gray-mid)", markBg: "#fff", markColor: "var(--charcoal)", weight: 500 },
  chosen: { border: "var(--ink)", bg: "var(--cream)", markBorder: "var(--ink)", markBg: "var(--ink)", markColor: "#fff", weight: 700 },
  right: { border: "var(--orange)", bg: "var(--orange-light)", markBorder: "var(--ink)", markBg: "var(--ink)", markColor: "#fff", weight: 700 },
  wrong: { border: "var(--muted)", bg: "var(--cream)", markBorder: "var(--muted)", markBg: "var(--muted)", markColor: "#fff", weight: 600 },
  muted: { border: "var(--rule)", bg: "#fff", markBorder: "var(--rule)", markBg: "#fff", markColor: "var(--muted)", weight: 500 },
};

const label: CSSProperties = { fontFamily: "var(--font-heading)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase" };
const pillBtn = (on: boolean): CSSProperties => ({
  border: "none", background: on ? "var(--orange)" : "var(--rule)", color: on ? "#fff" : "var(--muted)",
  fontFamily: "var(--font-heading)", fontSize: "15px", fontWeight: 600, padding: "12px 24px", minHeight: "48px",
  borderRadius: "999px", cursor: on ? "pointer" : "default",
});

function Option({ text, mark, state, onClick, note, tag, tagColor }: {
  text: string; mark: string; state: OptState; onClick?: () => void; note?: string; tag?: string; tagColor?: string;
}) {
  const s = OPT[state];
  return (
    <button type="button" onClick={onClick} disabled={!onClick} style={{
      textAlign: "left", border: `1.5px solid ${s.border}`, background: s.bg, color: "var(--ink)", padding: "14px 16px",
      borderRadius: "16px", minHeight: "52px", cursor: onClick ? "pointer" : "default", display: "flex", gap: "12px",
      alignItems: "flex-start", fontFamily: "var(--font-body)", width: "100%",
    }}>
      <span style={{ width: 26, height: 26, borderRadius: "50%", border: `1.5px solid ${s.markBorder}`, background: s.markBg, color: s.markColor, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-heading)", fontSize: "12px", fontWeight: 700, marginTop: 1 }}>{mark}</span>
      <span style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
        <span style={{ fontSize: "16px", lineHeight: 1.5, fontWeight: s.weight }}>{text}</span>
        {note && <span style={{ fontSize: "14px", color: "var(--charcoal)", lineHeight: 1.55 }}>{note}</span>}
      </span>
      {tag && <span style={{ fontFamily: "var(--font-heading)", fontSize: "12px", fontWeight: 700, color: tagColor ?? "var(--charcoal)", flexShrink: 0, marginTop: 4 }}>{tag}</span>}
    </button>
  );
}

function ClipCard({ clip }: { clip: Clip }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "18px 24px", alignItems: "center", background: "var(--ink)", color: "var(--cream)", borderRadius: "20px", padding: "18px", marginBottom: "18px" }}>
      <video
        key={clip.slug}
        src={`/ambition-everywhere/zaira-${clip.slug}.mp4`}
        poster={`/ambition-everywhere/zaira-${clip.slug}.jpg`}
        controls
        playsInline
        preload="none"
        aria-label={`${clip.title}, Zaira Delgado, Twilio`}
        style={{ width: "100%", maxWidth: 270, aspectRatio: "9 / 16", borderRadius: "14px", background: "var(--charcoal)", display: "block", flex: "0 1 270px" }}
      />
      <div style={{ minWidth: 0, flex: "1 1 200px", display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ ...label, color: "var(--orange-mid)" }}>Hear it from Zaira</span>
        <span style={{ fontFamily: "var(--font-heading)", fontSize: "20px", fontWeight: 700, lineHeight: 1.3 }}>{clip.title}</span>
        <span style={{ fontSize: "15px", lineHeight: 1.55, color: "var(--gray-mid)" }}>Zaira Delgado does this job at Twilio. Captions are on, so you can watch with the sound off.</span>
      </div>
    </div>
  );
}

/** `flush` drops the card's own border and corners, for a frame that already
 *  has them. `onProgress` reports the question on screen (-1 is the verdict
 *  card) and whether it has been answered. */
export default function Introship({ footer, flush = false, onProgress }: {
  footer?: ReactNode; flush?: boolean; onProgress?: (question: number, answered: boolean) => void;
}) {
  const [bi, setBi] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [verdict, setVerdict] = useState<number | null>(null);

  const b = BEATS[bi];
  const a = answers[bi] ?? {};
  const done = !!a.done;
  const set = (patch: Answer) => setAnswers((all) => ({ ...all, [bi]: { ...(all[bi] ?? {}), ...patch } }));
  const isDone = (i: number) => !!answers[i]?.done;
  const question = verdict === null ? bi : -1;
  useEffect(() => { onProgress?.(question, done); }, [question, done, onProgress]);
  const restart = () => { setBi(0); setAnswers({}); setVerdict(null); };

  if (verdict !== null) {
    return (
      <div style={{ backgroundColor: "var(--ink)", backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "22px 22px", color: "var(--cream)", borderRadius: flush ? 0 : "28px", minHeight: flush ? "100%" : undefined, padding: "44px 32px 36px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ ...label, color: "var(--orange-mid)" }}>Your verdict card</div>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", fontSize: "clamp(40px,7vw,68px)", lineHeight: 0.95 }}>I spent 8 minutes as a cybersecurity analyst.</div>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", fontSize: "clamp(40px,7vw,68px)", lineHeight: 0.95, color: "var(--orange)" }}>My verdict: {VERDICTS[verdict]}</div>
        <p style={{ margin: 0, fontSize: "17px", lineHeight: 1.6, color: "var(--gray-mid)", maxWidth: 560 }}>{DONE_LINES[verdict]} That&apos;s one career down. There are 49 more to try.</p>
        <div>
          <button type="button" onClick={restart} style={{ border: "1.5px solid rgba(250,250,248,0.4)", background: "rgba(250,250,248,0.06)", color: "var(--cream)", fontFamily: "var(--font-heading)", fontSize: "15px", fontWeight: 600, padding: "12px 24px", minHeight: 48, borderRadius: "999px", cursor: "pointer" }}>Run it back</button>
        </div>
        {footer}
      </div>
    );
  }

  let body: ReactNode = null;
  let action: ReactNode = null;
  let resultHead = "";
  let pay: ReactNode = null;

  if (b.t === "mc" || b.t === "mr") {
    const opts = b.t === "mr" ? ["Myth", "Facts"] : b.opts;
    body = opts.map((o, i) => {
      if (!done) return <Option key={i} text={o} mark={LET[i]} state="idle" onClick={() => set({ pick: i, done: true })} />;
      if (i === b.ans) return <Option key={i} text={o} mark={LET[i]} state="right" tag="The answer" tagColor="var(--orange-dark)" />;
      if (i === a.pick) return <Option key={i} text={o} mark={LET[i]} state="wrong" tag="Your pick" />;
      return <Option key={i} text={o} mark={LET[i]} state="muted" />;
    });
    resultHead = a.pick === b.ans ? "You called it." : "Not quite. Here's the real.";
  }

  if (b.t === "judge") {
    body = b.opts.map(([o, note], i) => done
      ? <Option key={i} text={o} mark={LET[i]} state={i === a.pick ? "chosen" : "idle"} note={note} tag={i === a.pick ? "Your pick" : undefined} />
      : <Option key={i} text={o} mark={LET[i]} state="idle" onClick={() => set({ pick: i, done: true })} />);
    resultHead = "Here's how each one plays out.";
  }

  if (b.t === "pick") {
    const sel = a.sel ?? [];
    body = b.opts.map((o, i) => {
      const on = sel.includes(i);
      if (!done) return <Option key={i} text={o} mark={LET[i]} state={on ? "chosen" : "idle"} onClick={() => {
        if (on) set({ sel: sel.filter((x) => x !== i) }); else if (sel.length < 3) set({ sel: [...sel, i] });
      }} />;
      if (b.correct.includes(i)) return <Option key={i} text={o} mark={LET[i]} state="right" tag={on ? "You got it" : "This one too"} tagColor="var(--orange-dark)" />;
      if (on) return <Option key={i} text={o} mark={LET[i]} state="wrong" tag="Your pick" />;
      return <Option key={i} text={o} mark={LET[i]} state="muted" />;
    });
    if (!done) action = <button type="button" onClick={() => sel.length === 3 && set({ done: true })} disabled={sel.length !== 3} style={pillBtn(sel.length === 3)}>Lock it in</button>;
    const n = sel.filter((x) => b.correct.includes(x)).length;
    resultHead = n === 3 ? "Three for three." : `You got ${n} of 3.`;
  }

  if (b.t === "order") {
    const seq = a.seq ?? [];
    body = b.steps.map((o, i) => {
      const pos = seq.indexOf(i);
      if (!done) return <Option key={i} text={o} mark={pos > -1 ? String(pos + 1) : ""} state={pos > -1 ? "chosen" : "idle"} onClick={pos === -1 ? () => set({ seq: [...seq, i] }) : undefined} />;
      const realPos = b.correct.indexOf(i);
      const ok = pos === realPos;
      return <Option key={i} text={o} mark={String(realPos + 1)} state={ok ? "right" : "wrong"} tag={ok ? "You had it" : `You said ${pos + 1}`} tagColor={ok ? "var(--orange-dark)" : undefined} />;
    });
    const full = seq.length === b.steps.length;
    if (!done) action = <button type="button" onClick={() => full && set({ done: true })} disabled={!full} style={pillBtn(full)}>Lock it in</button>;
    resultHead = b.correct.every((x, i) => seq[i] === x) ? "You ran it right." : "Close. The numbers show the real order.";
  }

  if (b.t === "hh") {
    body = (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 12 }}>
        {[b.a, b.b].map((o, i) => {
          const right = done && i === b.ans;
          const mine = done && i === a.pick;
          return (
            <button key={i} type="button" disabled={done} onClick={() => set({ pick: i, done: true })} style={{
              textAlign: "left", border: `1.5px solid ${right ? "var(--orange)" : mine ? "var(--muted)" : done ? "var(--rule)" : "var(--gray-mid)"}`,
              background: right ? "var(--orange-light)" : done ? "var(--cream)" : "#fff", color: "var(--ink)", padding: "24px 20px",
              borderRadius: "20px", minHeight: 96, cursor: done ? "default" : "pointer", display: "flex", flexDirection: "column", gap: 8,
            }}>
              <span style={{ fontFamily: "var(--font-heading)", fontSize: "19px", fontWeight: 700, lineHeight: 1.3 }}>{o}</span>
              {right && <span style={{ fontFamily: "var(--font-heading)", fontSize: "12px", fontWeight: 700, color: "var(--orange-dark)" }}>More school, usually</span>}
              {mine && !right && <span style={{ fontFamily: "var(--font-heading)", fontSize: "12px", fontWeight: 700, color: "var(--charcoal)" }}>Your pick</span>}
            </button>
          );
        })}
      </div>
    );
    resultHead = a.pick === b.ans ? "You called it." : "Not quite. Here's the real.";
  }

  if (b.t === "slider") {
    const g = a.guess ?? 90000;
    body = (
      <div style={{ background: "var(--cream)", border: "1px solid var(--rule)", borderRadius: "20px", padding: "26px 22px 20px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, marginBottom: 18 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "64px", fontWeight: 900, color: "var(--orange)", lineHeight: 1 }}>{money(g)}</div>
          <div style={{ fontSize: "15px", color: "var(--muted)" }}>a year</div>
        </div>
        <label htmlFor="ae-pay-guess" style={{ display: "block", fontSize: "14px", color: "var(--muted)", marginBottom: 8 }}>Slide to your guess</label>
        <input id="ae-pay-guess" type="range" min={30000} max={200000} step={1000} value={g} disabled={done}
          onChange={(e) => set({ guess: Number(e.target.value) })} style={{ width: "100%", height: 44, margin: "0 0 6px", accentColor: "var(--orange)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--muted)" }}><span>$30k</span><span>$200k</span></div>
      </div>
    );
    if (!done) action = <button type="button" onClick={() => set({ guess: g, done: true })} style={pillBtn(true)}>Lock in my guess</button>;
    resultHead = `You guessed ${money(g)}. Here's the real bag.`;
    pay = (
      <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10, margin: "6px 0 16px" }}>
          {b.stats.map(([l, v]) => (
            <div key={l} style={{ border: "1px solid rgba(250,250,248,0.16)", borderRadius: "14px", padding: "12px 14px" }}>
              <div style={{ ...label, fontSize: "11px", letterSpacing: "0.1em", color: "var(--gray-mid)", marginBottom: 4 }}>{l}</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "30px", fontWeight: 900, color: "var(--orange-mid)", lineHeight: 1.05 }}>{v}</div>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (b.t === "write") {
    const text = a.text ?? "";
    body = (
      <div>
        <label htmlFor="ae-your-words" style={{ ...label, display: "block", color: "var(--muted)", marginBottom: 9 }}>{b.label}</label>
        <textarea id="ae-your-words" value={text} onChange={(e) => set({ text: e.target.value })} placeholder={b.ph} readOnly={done}
          style={{ width: "100%", boxSizing: "border-box", minHeight: 130, border: "1.5px solid var(--gray-mid)", borderRadius: "16px", padding: "14px 16px", fontFamily: "var(--font-body)", fontSize: "16px", lineHeight: 1.6, color: "var(--ink)", background: "#fff", resize: "vertical" }} />
        <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: 8 }}>Nobody grades this, and nothing is saved. Write it how you talk.</div>
      </div>
    );
    const ok = text.trim().length > 0;
    if (!done) action = <button type="button" onClick={() => ok && set({ done: true })} disabled={!ok} style={pillBtn(ok)}>Save it</button>;
    resultHead = "Respect.";
  }

  if (b.t === "verdict") {
    body = (
      <>
        <p style={{ margin: "0 0 16px", fontSize: "16px", lineHeight: 1.6, color: "var(--charcoal)" }}>Both ends of this scale are a win. Ruling a job out is how you find the right one.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {VERDICTS.map((v, i) => (
            <button key={v} type="button" onClick={() => setVerdict(i)} style={{ minHeight: 48, padding: "12px 20px", fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "15px", color: "var(--ink)", background: "#fff", border: "1.5px solid var(--gray-mid)", borderRadius: "999px", cursor: "pointer" }}>{v}</button>
          ))}
        </div>
      </>
    );
  }

  const hint =
    b.t === "pick" && !done ? `${(a.sel ?? []).length} of 3 picked` :
    b.t === "order" && !done ? `${(a.seq ?? []).length} of ${b.steps.length} in order` :
    b.t === "judge" && !done ? "No wrong answer here. Pick what you'd really do." : "";
  const canReset = !done && ((b.t === "pick" && (a.sel ?? []).length > 0) || (b.t === "order" && (a.seq ?? []).length > 0));
  const follow = "follow" in b ? b.follow : undefined;
  const fopts = ("fopts" in b && b.fopts) || FEEL;
  const clip = "clip" in b ? b.clip : undefined;
  const left = Math.max(1, Math.round((BEATS.length - bi) * 0.6));
  const isLast = bi === BEATS.length - 1;

  return (
    <div style={{ background: "#fff", border: flush ? "none" : "1px solid var(--rule)", borderRadius: flush ? 0 : "28px", padding: "clamp(20px,4vw,28px)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, marginBottom: 12, flexWrap: "wrap" }}>
        <div style={{ ...label, color: "var(--muted)" }}>Question {bi + 1} of {BEATS.length} · {LABELS[bi]}</div>
        <div style={{ fontSize: "13px", color: "var(--muted)" }}>About {left} min left</div>
      </div>
      <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
        {BEATS.map((_, i) => (
          <button key={i} type="button" aria-label={`Question ${i + 1}: ${LABELS[i]}`}
            onClick={() => { if (i <= bi || isDone(i) || isDone(i - 1)) setBi(i); }}
            style={{ flex: 1, height: 8, border: "none", padding: 0, borderRadius: 4, cursor: "pointer", background: i === bi ? "var(--ink)" : isDone(i) ? "var(--orange)" : "var(--rule)" }} />
        ))}
      </div>

      <h3 style={{ margin: "0 0 18px", fontFamily: "var(--font-heading)", fontSize: "clamp(20px,2.4vw,23px)", fontWeight: 700, lineHeight: 1.35, letterSpacing: "-0.01em" }}>{b.q}</h3>

      {b.t === "mr" && (
        <div style={{ background: "var(--cream)", border: "1px solid var(--rule)", borderRadius: "16px", padding: "18px 20px", marginBottom: 16, fontSize: "18px", fontWeight: 600, lineHeight: 1.5 }}>&ldquo;{b.statement}&rdquo;</div>
      )}

      {(hint || canReset) && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
          <div style={{ fontSize: "14px", color: "var(--muted)" }}>{hint}</div>
          {canReset && <button type="button" onClick={() => set(b.t === "pick" ? { sel: [] } : { seq: [] })} style={{ border: "none", background: "none", color: "var(--orange-dark)", fontSize: "14px", fontWeight: 700, cursor: "pointer", padding: "10px 0", minHeight: 44 }}>Run it back</button>}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>{body}</div>
      {action && <div style={{ marginBottom: 18 }}>{action}</div>}

      {done && b.t !== "verdict" && "real" in b && (
        <div data-introship-result style={{ background: "var(--ink)", color: "var(--cream)", borderRadius: "20px", padding: "22px 22px 20px", marginBottom: 16 }}>
          <div style={{ ...label, color: "var(--orange-mid)", marginBottom: 8 }}>The real</div>
          <div style={{ fontFamily: "var(--font-heading)", fontSize: "20px", fontWeight: 700, lineHeight: 1.3, marginBottom: 10 }}>{resultHead}</div>
          {pay}
          <div style={{ fontSize: "16px", lineHeight: 1.65 }}>{b.real}</div>
          {b.t === "slider" && <div style={{ fontSize: "13px", color: "var(--gray-mid)", lineHeight: 1.55, marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(250,250,248,0.16)" }}>{b.source}</div>}
        </div>
      )}

      {done && clip && <ClipCard clip={clip} />}

      {done && follow && (
        <div style={{ borderTop: "1px solid var(--rule)", paddingTop: 18, marginBottom: 4 }}>
          <div style={{ fontFamily: "var(--font-heading)", fontSize: "16px", fontWeight: 600, marginBottom: 12 }}>{follow}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {fopts.map((f, i) => {
              const on = a.follow === i;
              return <button key={f} type="button" onClick={() => set({ follow: i })} style={{ border: `1.5px solid ${on ? "var(--ink)" : "var(--gray-mid)"}`, background: on ? "var(--ink)" : "#fff", color: on ? "#fff" : "var(--ink)", fontSize: "14px", fontWeight: 600, padding: "10px 16px", minHeight: 44, borderRadius: "999px", cursor: "pointer" }}>{f}</button>;
            })}
          </div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid var(--rule)", paddingTop: 18, marginTop: 18, ...(flush && { position: "sticky" as const, bottom: 0, background: "#fff", paddingBottom: 14, marginBottom: "calc(-1 * clamp(20px,4vw,28px))" }) }}>
        <button type="button" onClick={() => bi > 0 && setBi(bi - 1)} style={{ border: "1.5px solid var(--gray-mid)", background: "#fff", color: "var(--ink)", fontFamily: "var(--font-heading)", fontSize: "15px", fontWeight: 600, padding: "12px 22px", minHeight: 48, borderRadius: "999px", cursor: "pointer", visibility: bi > 0 ? "visible" : "hidden" }}>Back</button>
        {!isLast && (
          <button type="button" onClick={() => done && setBi(bi + 1)} disabled={!done} style={pillBtn(done)}>{bi === BEATS.length - 2 ? "Last question" : "Next question"}</button>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

const input =
  "w-full rounded-xl border border-gray-mid bg-white px-4 py-3 font-body text-base text-ink outline-none focus:border-orange";
const button =
  "w-full rounded-full bg-orange px-5 py-3 font-heading text-sm font-semibold text-white hover:bg-orange-dark disabled:opacity-60";

export default function SignInForm() {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function post(url: string, body: object): Promise<string | null> {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data.error ?? "Something went wrong. Please try again.";
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const err = await post("/api/coach/auth/request", { email });
    setBusy(false);
    if (err) setError(err);
    else setStep("code");
  }

  async function checkCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const err = await post("/api/coach/auth/verify", { email, code });
    if (err) {
      setBusy(false);
      setError(err);
      return;
    }
    window.location.href = "/coach/home";
  }

  if (step === "email") {
    return (
      <form onSubmit={sendCode} className="space-y-4">
        <label className="block">
          <span className="block font-heading text-xs font-semibold text-ink mb-1.5">Your email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        {error && <p className="font-body text-sm text-orange-dark">{error}</p>}
        <button type="submit" disabled={busy} className={button}>{busy ? "Sending…" : "Email me a code"}</button>
      </form>
    );
  }

  return (
    <form onSubmit={checkCode} className="space-y-4">
      <p className="font-body text-sm text-charcoal">
        If <strong>{email}</strong> is in the program, a code is on its way. It works for 10 minutes.
      </p>
      <label className="block">
        <span className="block font-heading text-xs font-semibold text-ink mb-1.5">Six-digit code</span>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className={`${input} tracking-[0.3em] text-xl`}
        />
      </label>
      {error && <p className="font-body text-sm text-orange-dark">{error}</p>}
      <button type="submit" disabled={busy} className={button}>{busy ? "Checking…" : "Sign in"}</button>
      <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); }} className="w-full font-body text-sm text-gray-warm underline underline-offset-2">
        Use a different email or send a new code
      </button>
    </form>
  );
}

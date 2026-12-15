import "server-only";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { Resend } from "resend";
import { websiteDb } from "@/lib/site/websiteDb";
import { escapeHtml } from "@/lib/site/escapeHtml";
import { SIGN_IN_STATUSES, type PersonKind, type PersonStatus } from "./program";

/**
 * Ambition Coach sign-in (specs/ambition-coach-portal.md, "Sign-in").
 *
 * Email and a six-digit code. No passwords. Only people staff have moved to
 * ready, matched or done can get a code; everyone else gets the same answer
 * and no email, so the form never tells a stranger who is in the program.
 *
 * Codes are stored as an HMAC under COACH_AUTH_SECRET (a six-digit code is
 * easy to brute force offline from a plain hash), live 10 minutes and allow
 * five tries. A signed-in browser holds an opaque random token in an
 * httpOnly cookie; the database keeps only its sha256, so staff can revoke it.
 * Fails closed: with no secret set, nobody gets a code.
 */

export const SESSION_COOKIE = "ac_session";
const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const SESSION_DAYS: Record<PersonKind, number> = { coach: 30, student: 14 };

export type CoachUser = {
  personId: string;
  loginId: string;
  kind: PersonKind;
  firstName: string;
  lastName: string;
  email: string;
  status: PersonStatus;
};

function secret(): string | null {
  const s = process.env.COACH_AUTH_SECRET;
  return s && s.length >= 32 ? s : null;
}

export function hashCode(code: string, personId: string, key: string): string {
  return createHmac("sha256", key).update(`${personId}:${code}`).digest("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function normalizeEmail(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().toLowerCase().slice(0, 200) : "";
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

type PersonRow = { id: string; kind: PersonKind; first_name: string; last_name: string; email: string; status: PersonStatus };

/** Everyone who may sign in with this email (a person can be both a coach and a student). */
async function signInPeople(email: string): Promise<PersonRow[]> {
  const { data } = await websiteDb()
    .from("ac_people")
    .select("id, kind, first_name, last_name, email, status")
    // Every write lowercases the address (sign-up and the staff page).
    .eq("email", email)
    .in("status", SIGN_IN_STATUSES);
  return (data ?? []) as PersonRow[];
}

/**
 * Send a code if this email belongs to someone who may sign in. Returns true
 * either way unless something broke, so the caller can't tell who's enrolled.
 */
export async function requestCode(email: string): Promise<boolean> {
  const key = secret();
  if (!key) {
    console.error("coach auth: COACH_AUTH_SECRET is not set (32+ characters)");
    return false;
  }
  const people = await signInPeople(email);
  // A coach row wins over a student row for the same address.
  const person = people.find((p) => p.kind === "coach") ?? people[0];
  if (!person) return true;

  const code = newCode();
  const { error } = await websiteDb().from("ac_login_codes").insert({
    person_id: person.id,
    code_hash: hashCode(code, person.id, key),
    expires_at: new Date(Date.now() + CODE_TTL_MS).toISOString(),
  });
  if (error) {
    console.error("coach auth: code insert failed", error.message);
    return false;
  }
  return sendCodeEmail(person, code);
}

async function sendCodeEmail(person: PersonRow, code: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.error("coach auth: RESEND_API_KEY not set");
    return false;
  }
  try {
    await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: "Ambition Coach <coach@mail.ambitionangels.org>",
      to: person.email,
      subject: `${code} is your Ambition Coach sign-in code`,
      html: `<div style="font-family:Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#0E0E0E">
<p style="font-size:15px">Hi ${escapeHtml(person.first_name)},</p>
<p style="font-size:15px">Here's your code to sign in to Ambition Coach:</p>
<p style="font-size:32px;font-weight:700;letter-spacing:6px;color:#E8500A;margin:24px 0">${code}</p>
<p style="font-size:13px;color:#6B6960">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p>
</div>`,
      text: `Hi ${person.first_name},\n\nYour Ambition Coach sign-in code is ${code}. It works for 10 minutes.\n\nIf you didn't ask for it, you can ignore this email.`,
    });
    return true;
  } catch (e) {
    console.error("coach auth: email failed", e);
    return false;
  }
}

/** Check a code. On success, creates a login and sets the cookie. */
export async function verifyCode(email: string, code: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const fail = { ok: false as const, error: "That code didn't work. Check it, or ask for a new one." };
  const key = secret();
  if (!key || !/^\d{6}$/.test(code)) return fail;

  const people = await signInPeople(email);
  if (!people.length) return fail;

  const db = websiteDb();
  const { data: codes } = await db
    .from("ac_login_codes")
    .select("id, person_id, code_hash, attempts")
    .in("person_id", people.map((p) => p.id))
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1);
  const row = codes?.[0] as { id: string; person_id: string; code_hash: string; attempts: number } | undefined;
  if (!row || row.attempts >= MAX_ATTEMPTS) return fail;

  if (!safeEqual(hashCode(code, row.person_id, key), row.code_hash)) {
    await db.from("ac_login_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
    return fail;
  }
  await db.from("ac_login_codes").update({ used_at: new Date().toISOString() }).eq("id", row.id);

  const person = people.find((p) => p.id === row.person_id)!;
  const token = randomBytes(32).toString("base64url");
  const days = SESSION_DAYS[person.kind];
  const expires = new Date(Date.now() + days * 86_400_000);
  const { error } = await db.from("ac_logins").insert({
    person_id: person.id,
    token_hash: hashToken(token),
    expires_at: expires.toISOString(),
  });
  if (error) return { ok: false, error: "We couldn't sign you in. Please try again." };

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
  return { ok: true };
}

/** The signed-in coach or student, or null. Never throws. */
export async function getCoachUser(): Promise<CoachUser | null> {
  try {
    const token = cookies().get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const db = websiteDb();
    const { data } = await db
      .from("ac_logins")
      .select("id, person_id, expires_at, revoked_at, ac_people(id, kind, first_name, last_name, email, status)")
      .eq("token_hash", hashToken(token))
      .maybeSingle();
    if (!data || data.revoked_at || new Date(data.expires_at as string) <= new Date()) return null;
    const p = (Array.isArray(data.ac_people) ? data.ac_people[0] : data.ac_people) as PersonRow | null;
    if (!p || !SIGN_IN_STATUSES.includes(p.status)) return null;
    // Best effort; a failed touch never blocks the page.
    void db.from("ac_people").update({ last_seen_at: new Date().toISOString() }).eq("id", p.id);
    return {
      personId: p.id,
      loginId: data.id as string,
      kind: p.kind,
      firstName: p.first_name,
      lastName: p.last_name,
      email: p.email,
      status: p.status,
    };
  } catch {
    return null;
  }
}

/** Revoke this browser's login and clear the cookie. */
export async function signOut(): Promise<void> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    await websiteDb()
      .from("ac_logins")
      .update({ revoked_at: new Date().toISOString() })
      .eq("token_hash", hashToken(token));
  }
  cookies().delete(SESSION_COOKIE);
}

/** Staff: sign a person out everywhere (pause, or a lost laptop). */
export async function revokeAllLogins(personId: string): Promise<void> {
  await websiteDb()
    .from("ac_logins")
    .update({ revoked_at: new Date().toISOString() })
    .eq("person_id", personId)
    .is("revoked_at", null);
}

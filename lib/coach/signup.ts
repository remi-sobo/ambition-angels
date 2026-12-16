import "server-only";
import { websiteDb } from "@/lib/site/websiteDb";
import type { PersonKind } from "./program";

/**
 * Record a /coach sign-up in the website's ac_people (specs/ambition-coach-portal.md).
 * A second sign-up with the same email and kind updates the details and keeps
 * the status staff set. Never throws: BloomOS already has the sign-up, so a
 * failure here is logged for staff, not shown to the visitor.
 */
export type SignupFields = {
  kind: PersonKind;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  field: string;
  role: string;
  company: string;
  linkedin: string;
  age: number | null;
  school: string;
  program: string;
  goal: string;
  timing: string;
  referral: string;
  note: string;
};

export async function recordSignup(f: SignupFields): Promise<boolean> {
  const row = {
    ...f,
    email: f.email.toLowerCase(),
    phone: f.phone || null,
    role: f.role || null,
    company: f.company || null,
    linkedin: f.linkedin || null,
    school: f.school || null,
    program: f.program || null,
    goal: f.goal || null,
    timing: f.timing || null,
    referral: f.referral || null,
    note: f.note || null,
  };
  try {
    const db = websiteDb();
    const { data: existing } = await db
      .from("ac_people")
      .select("id")
      .eq("kind", f.kind)
      .eq("email", row.email)
      .maybeSingle();
    const { error } = existing
      ? await db.from("ac_people").update(row).eq("id", existing.id)
      : await db.from("ac_people").insert(row);
    if (error) throw new Error(error.message);
    return true;
  } catch (e) {
    console.error("coach signup: website record failed", e);
    return false;
  }
}

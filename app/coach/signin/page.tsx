import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCoachUser } from "@/lib/coach/auth";
import SignInForm from "./SignInForm";

export const metadata: Metadata = {
  title: "Sign in · Ambition Coach",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function CoachSignInPage() {
  if (await getCoachUser()) redirect("/coach/home");
  return (
    <div className="aa-page bg-cream min-h-screen">
      <div className="max-w-md mx-auto px-5 py-16 lg:py-24">
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.12em] text-orange mb-2">Ambition Coach</p>
        <h1 className="font-heading text-3xl font-semibold text-ink mb-3">Sign in</h1>
        <p className="font-body text-charcoal mb-8">
          For coaches and students who&rsquo;ve been matched. We&rsquo;ll email you a six-digit code. No password.
        </p>
        <SignInForm />
        <p className="font-body text-sm text-gray-warm mt-8">
          Not signed up yet? <a href="/coach#signup" className="text-orange underline underline-offset-2">Start here</a>.
        </p>
      </div>
    </div>
  );
}

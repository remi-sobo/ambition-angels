"use client";

export default function SignOutButton() {
  async function signOut() {
    await fetch("/api/coach/auth/signout", { method: "POST" }).catch(() => null);
    window.location.href = "/coach/signin";
  }
  return (
    <button onClick={signOut} className="font-body text-sm text-gray-warm underline underline-offset-2 hover:text-orange">
      Sign out
    </button>
  );
}

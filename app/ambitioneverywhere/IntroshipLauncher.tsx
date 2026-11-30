"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDonateModal } from "@/components/DonateModalProvider";
import { pillClass } from "@/components/site/PillCTA";
import { trackEvent } from "@/lib/analytics";
import { CAMPAIGN_SLUG, MATCH_CONFIRMED } from "@/lib/campaign/ambitionEverywhere";
import Introship from "./Introship";

const eyebrow = { fontFamily: "var(--font-heading)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase" } as const;

/** The "start the introship" card, and the introship itself in a popout. */
export default function IntroshipLauncher() {
  const [open, setOpen] = useState(false);
  const { openModal } = useDonateModal();
  const startRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    startRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  const start = () => {
    trackEvent("introship_started", { campaign: CAMPAIGN_SLUG, career: "cybersecurity" });
    setOpen(true);
  };

  const give = () => {
    setOpen(false);
    openModal({ campaign: CAMPAIGN_SLUG });
  };

  const giveBar = (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px 20px", border: "1px solid rgba(250,250,248,0.16)", borderRadius: "20px", padding: "18px 20px", marginTop: 6 }}>
      <span style={{ fontSize: "16px", color: "var(--cream)" }}>
        {MATCH_CONFIRMED
          ? "$50 gives a teen a full year of Ambition, with 50 careers like this one. The match makes it two teens."
          : "$50 gives a teen a full year of Ambition, with 50 careers like this one."}
      </span>
      <button type="button" onClick={give} className={pillClass("primary")}>Give a teen a year of Ambition</button>
    </div>
  );

  return (
    <>
      <div style={{ background: "var(--cream)", border: "1px solid var(--rule)", borderRadius: "var(--radius-card-lg)", padding: "36px", display: "flex", flexDirection: "column", gap: 20 }}>
        <p style={{ ...eyebrow, color: "var(--muted)", margin: 0 }}>Introship: cybersecurity analyst</p>
        <h3 style={{ margin: 0, fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "26px", lineHeight: 1.25 }}>You&apos;re about to be introduced to a career.</h3>
        <p style={{ margin: 0, color: "var(--charcoal)", fontSize: "17px", lineHeight: 1.65 }}>13 questions, about 8 minutes. Guess first. Find out after. Nothing here is graded and nothing is locked in. At the end, you say whether this is for you. It&apos;s okay if it&apos;s not.</p>
        <div>
          <button ref={startRef} type="button" onClick={start} className={pillClass("primary", "lg")}>Start the introship</button>
        </div>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Cybersecurity analyst introship"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
          style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(14,14,14,0.97)", overflowY: "auto", padding: "20px 16px 40px" }}>
          <div style={{ maxWidth: 780, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <span style={{ ...eyebrow, color: "var(--orange-mid)" }}>Introship · Cybersecurity analyst · Made with Twilio</span>
              <button ref={closeRef} type="button" onClick={close} className={pillClass("ghostDark", "sm")}>Close</button>
            </div>
            <Introship />
            {giveBar}
          </div>
        </div>
      )}
    </>
  );
}

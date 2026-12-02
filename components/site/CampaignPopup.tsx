"use client";

import { useEffect, useRef } from "react";
import PillCTA from "@/components/site/PillCTA";
import { trackEvent } from "@/lib/analytics";
import { CAMPAIGN_ENDS, CAMPAIGN_SLUG, MATCH_CONFIRMED, MATCH_DOLLARS, MATCH_ENDS_LABEL } from "@/lib/campaign/ambitionEverywhere";

const SEEN_KEY = "aa_ambition_everywhere_popup";
const QUIET_MS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 1500;

/** Homepage teaser for /ambitioneverywhere. Shows once, then stays quiet for a
 *  week, and stops by itself when the campaign ends. */
export default function CampaignPopup() {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (Date.now() >= CAMPAIGN_ENDS) return;
    try {
      if (Date.now() - Number(localStorage.getItem(SEEN_KEY) ?? 0) < QUIET_MS) return;
    } catch {
      // Storage blocked: showing it again next visit is fine.
    }
    const timer = setTimeout(() => {
      const el = ref.current;
      if (!el || el.open) return;
      el.showModal();
      try {
        localStorage.setItem(SEEN_KEY, String(Date.now()));
      } catch {
        // Same as above.
      }
      trackEvent("campaign_popup_shown", { campaign: CAMPAIGN_SLUG });
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} className="aa-popup" aria-labelledby="aa-popup-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="aa-popup__body">
        <button type="button" className="aa-popup__x" aria-label="Close" onClick={close}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <p className="aa-popup__eyebrow">2026 end of year campaign</p>
        <h2 id="aa-popup-title" className="aa-popup__title">
          Ambition <span>everywhere</span>
        </h2>
        <p className="aa-popup__text">Career exposure for every teen, wherever they already are. $50 gives one teen a full year of Ambition, with 50 careers to try.</p>
        {MATCH_CONFIRMED && (
          <p className="aa-popup__match">{`Every gift is doubled through ${MATCH_ENDS_LABEL}, up to $${MATCH_DOLLARS.toLocaleString("en-US")}.`}</p>
        )}
        <div onClick={() => { trackEvent("campaign_popup_clicked", { campaign: CAMPAIGN_SLUG }); close(); }}>
          <PillCTA size="lg" href="/ambitioneverywhere">See Ambition Everywhere</PillCTA>
        </div>
      </div>
    </dialog>
  );
}

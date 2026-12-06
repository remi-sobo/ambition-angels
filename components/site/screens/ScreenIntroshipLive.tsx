/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useRef, type ReactNode } from "react";
import Introship from "@/app/ambitioneverywhere/Introship";
import PillCTA from "@/components/site/PillCTA";
import { trackEvent } from "@/lib/analytics";

/** The real cybersecurity introship, playable inside the laptop screen. The
 *  screen scrolls on its own from 640px up; on a phone it runs at full
 *  height so the page has one scroll (.aa-live in app/site.css).
 *  `source` tags the analytics event; `cta` replaces the end-of-introship button. */
export default function ScreenIntroshipLive({ source = "homepage", cta }: { source?: string; cta?: ReactNode } = {}) {
  const screenRef = useRef<HTMLDivElement>(null);
  const last = useRef({ question: 0, answered: false });
  const started = useRef(false);

  const onProgress = useCallback((question: number, answered: boolean) => {
    const prev = last.current;
    if (prev.question === question && prev.answered === answered) return;
    last.current = { question, answered };
    if (!started.current) {
      started.current = true;
      trackEvent("introship_started", { source, career: "cybersecurity" });
    }

    const screen = screenRef.current;
    if (!screen) return;
    // Instant scrolls on purpose: a smooth scroll gets cut off as the question re-renders.
    if (prev.question !== question) {
      screen.scrollTop = 0;
      // On a phone the page scrolls, not the screen: bring its top back.
      const top = screen.getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top: top - 96, behavior: "instant" });
      return;
    }
    const result = screen.querySelector("[data-introship-result]");
    if (answered && result && screen.scrollHeight > screen.clientHeight) {
      screen.scrollBy({ top: result.getBoundingClientRect().top - screen.getBoundingClientRect().top - 96, behavior: "instant" });
    }
  }, [source]);

  return (
    <div className="aa-live">
      <div className="aa-live__bar">
        <span className="aa-live__brand">
          <img src="/images/site/logo-mark-orange.png" alt="" style={{ height: "22px" }} />
          My Ambition
        </span>
        <span>Cybersecurity analyst · Made with Twilio</span>
      </div>
      <div ref={screenRef} className="aa-live__screen" role="region" aria-label="Cybersecurity analyst introship" tabIndex={0}>
        <Introship
          flush
          onProgress={onProgress}
          footer={
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 20px" }}>
              {cta ?? <PillCTA href="/schools#start">Bring Ambition to your students</PillCTA>}
            </div>
          }
        />
      </div>
    </div>
  );
}

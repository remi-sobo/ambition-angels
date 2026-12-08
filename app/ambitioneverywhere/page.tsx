import type { Metadata } from "next";
import type { CSSProperties } from "react";
import DonateButton from "@/components/DonateButton";
import PillCTA, { pillClass } from "@/components/site/PillCTA";
import {
  CAMPAIGN_SLUG,
  GIVING_LEVELS,
  GOAL_TEENS,
  MATCH_CONFIRMED,
  MATCH_DOLLARS,
  MATCH_ENDS_LABEL,
  teensFunded,
} from "@/lib/campaign/ambitionEverywhere";
import { getCampaignRaisedDollars } from "@/lib/campaign/ambitionEverywhere.server";
import IntroshipLauncher from "./IntroshipLauncher";

export const metadata: Metadata = {
  title: "Ambition Everywhere",
  description:
    "Career exposure for every teen, wherever they already are. Try an introship built with Twilio, then help bring Ambition to more teens.",
  alternates: { canonical: "/ambitioneverywhere" },
};

// The teens counter re-reads Stripe every five minutes.
export const revalidate = 300;

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const wrap: CSSProperties = { maxWidth: "1200px", margin: "0 auto", padding: "0 clamp(20px,4vw,32px)" };
const eyebrow = (color: string): CSSProperties => ({ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "12px", letterSpacing: "0.16em", textTransform: "uppercase", color, margin: 0 });
const h2: CSSProperties = { fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "clamp(32px,4vw,44px)", lineHeight: 1.15, letterSpacing: "-0.02em", margin: 0 };
const dots: CSSProperties = { backgroundColor: "var(--ink)", backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "22px 22px" };
const display: CSSProperties = { fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", lineHeight: 0.95 };

const vision = [
  { n: "01", t: "Go deeper", b: "A teen who likes what she sees can take a full simulated internship in that career." },
  { n: "02", t: "An adult who sees it", b: "Her teacher or program lead sees what she tried and gets conversation starters built from it. The app does the exposure work. The adult makes it stick." },
  { n: "03", t: "Students of the Season", b: "Starting in January, the ten most active students each season get named, celebrated, and a first career conversation at the sponsoring company. Twilio sponsors the first season." },
  { n: "04", t: "Ambition Coach", b: "Four sessions with a working professional. The student leaves with a written plan she keeps." },
];

const places = ["AVID classes", "Charter school homerooms", "After-school programs", "CTE programs", "Community college programs"];

const waysIn = [
  { t: "Give four conversations", b: "Become an Ambition Coach. You meet with one young adult, 18 to 24, for four sessions and help them write a plan for what comes next.", cta: "Coach a student", href: "/coach" },
  { t: "Sponsor a season", b: "Your company's name goes on a season, and your people have the first career conversation with its Students of the Season.", cta: "Talk to us", href: "/companies#start" },
  { t: "Bring it to your students", b: "Run an AVID class, a homeroom, or an after-school program? Ambition fits in 15 minutes you already have.", cta: "Bring Ambition in", href: "/schools#start" },
];

export default async function AmbitionEverywherePage() {
  const raised = await getCampaignRaisedDollars();
  const teens = Math.min(teensFunded(raised), GOAL_TEENS);
  const pct = Math.max(1, Math.min(100, (teens / GOAL_TEENS) * 100));

  const strip = MATCH_CONFIRMED
    ? [
        { v: `${usd(MATCH_DOLLARS)} match`, l: "Every gift is doubled until it runs out." },
        { v: MATCH_ENDS_LABEL, l: "The match closes at midnight." },
        { v: "$50 = one teen", l: "A full year of Ambition, with 50 careers to try." },
      ]
    : [
        { v: "50 careers", l: "Introships a teen can try in one sitting." },
        { v: "$50 = one teen", l: "A full year of Ambition, with 50 careers to try." },
      ];

  return (
    <div className="aa-page" style={{ fontFamily: "var(--font-body)", color: "var(--ink)", background: "var(--paper)", fontSize: "17px", lineHeight: 1.65, overflowX: "clip" }}>
      <section style={{ ...dots, color: "var(--cream)" }}>
        <div style={{ ...wrap, paddingTop: "clamp(64px,8vw,104px)", paddingBottom: "clamp(56px,7vw,80px)", display: "flex", flexDirection: "column", gap: 28 }}>
          <p style={eyebrow("var(--orange)")}>2026 end of year campaign</p>
          <h1 style={{ ...display, fontSize: "clamp(64px,11vw,152px)", lineHeight: 0.9, letterSpacing: "-0.01em", margin: 0 }}>
            Ambition <span style={{ color: "var(--orange)" }}>everywhere</span>
          </h1>
          <p style={{ margin: 0, maxWidth: 640, fontSize: "clamp(19px,1.8vw,22px)", lineHeight: 1.5 }}>
            Career exposure for every teen, wherever they already are. This is our end of year campaign to bring it to all of them. Try an introship, or give now.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
            <a href="#try" className={pillClass("primary", "lg")}>Try an introship</a>
            <DonateButton campaign={CAMPAIGN_SLUG} className={pillClass("ghostDark", "lg")}>Give now</DonateButton>
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(250,250,248,0.10)" }}>
          <div style={{ ...wrap, paddingTop: 28, paddingBottom: 28, display: "flex", flexWrap: "wrap", gap: "24px 56px" }}>
            {strip.map((s) => (
              <div key={s.v} style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ ...display, fontWeight: 800, fontSize: "40px", lineHeight: 1, color: "var(--orange)" }}>{s.v}</span>
                <span style={{ fontSize: "15px", color: "var(--gray-mid)" }}>{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Campaign progress" style={{ background: "var(--surface-tint)", borderBottom: "1px solid var(--rule)" }}>
        <div style={{ ...wrap, paddingTop: 56, paddingBottom: 56, display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "24px 56px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <p style={eyebrow("var(--muted)")}>Teens funded so far</p>
            <div style={{ ...display, fontSize: "clamp(64px,8vw,104px)" }}>
              <span style={{ color: "var(--orange)" }}>{teens.toLocaleString("en-US")}</span> of {GOAL_TEENS.toLocaleString("en-US")} teens
            </div>
          </div>
          <div style={{ flex: "999 1 360px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12, paddingBottom: 10 }}>
            <div role="progressbar" aria-label="Teens funded" aria-valuemin={0} aria-valuemax={GOAL_TEENS} aria-valuenow={teens}
              style={{ height: 14, borderRadius: 999, background: "var(--rule)", overflow: "hidden" }}>
              <div style={{ height: 14, borderRadius: 999, background: "var(--orange)", width: `${pct}%` }} />
            </div>
            <p style={{ margin: 0, fontSize: "15px", color: "var(--charcoal)" }}>
              {MATCH_CONFIRMED ? `${usd(raised)} given toward the ${usd(MATCH_DOLLARS)} match.` : `${usd(raised)} given so far.`}
            </p>
          </div>
        </div>
      </section>

      <section id="try" style={{ background: "var(--paper)", scrollMarginTop: 80 }}>
        <div style={{ ...wrap, paddingTop: "clamp(72px,8vw,96px)", paddingBottom: "clamp(72px,8vw,96px)", display: "flex", flexWrap: "wrap", gap: "48px 72px", alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 380px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
            <p style={eyebrow("var(--orange)")}>Try it before you give</p>
            <h2 style={h2}>Spend 8 minutes as a cybersecurity analyst.</h2>
            <p style={{ margin: 0, color: "var(--charcoal)" }}>This is an introship, the same one a ninth grader opens in homeroom. We built it with Twilio, and Zaira, who does this job there, shows up on video. You guess, you get a few wrong, and by the end you know whether the job is for you.</p>
            <p style={{ margin: 0, color: "var(--charcoal)" }}>A lot of the teens we serve can name only a handful of jobs, and have never met anyone who does most of them. So we built 50 of these.</p>
            <p style={{ margin: 0, fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "20px", lineHeight: 1.4 }}>The gap is not ambition. It is access.</p>
          </div>
          <div style={{ flex: "1 1 440px", minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            <IntroshipLauncher />
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>Made with Twilio. Featuring Zaira Delgado, Information Security Analyst.</p>
          </div>
        </div>
      </section>

      <section id="give" style={{ background: "var(--cream)", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)", scrollMarginTop: 80 }}>
        <div style={{ ...wrap, paddingTop: "clamp(72px,8vw,96px)", paddingBottom: "clamp(72px,8vw,96px)", display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 720 }}>
            <p style={eyebrow("var(--orange)")}>What your gift does</p>
            <h2 style={h2}>$50 gives one teen a full year of Ambition.</h2>
            <p style={{ margin: 0, color: "var(--charcoal)" }}>
              {MATCH_CONFIRMED
                ? `Through ${MATCH_ENDS_LABEL}, a donor is matching every gift up to ${usd(MATCH_DOLLARS)}. Pick a size. The match doubles it.`
                : "Pick a size. Every gift puts Ambition in front of more teens."}
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {GIVING_LEVELS.map((g, i) => (
              <DonateButton key={g.amount} campaign={CAMPAIGN_SLUG} amount={g.amount} style={{
                display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "8px 32px", padding: "24px 0", width: "100%",
                textAlign: "left", background: "none", border: "none", borderTop: "1px solid var(--rule)",
                borderBottom: i === GIVING_LEVELS.length - 1 ? "1px solid var(--rule)" : "none", color: "var(--ink)", cursor: "pointer",
              }}>
                <span style={{ ...display, flex: "0 0 200px", fontSize: "64px", lineHeight: 1, color: "var(--orange)" }}>{usd(g.amount)}</span>
                <span style={{ flex: "1 1 260px", fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "22px" }}>{g.covers}</span>
                {MATCH_CONFIRMED && <span style={{ flex: "0 1 240px", fontSize: "16px", color: "var(--charcoal)" }}>With the match: {g.matched}</span>}
              </DonateButton>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
            <DonateButton campaign={CAMPAIGN_SLUG} className={pillClass("primary", "lg")}>Give to Ambition Everywhere</DonateButton>
            <span style={{ fontSize: "15px", color: "var(--muted)" }}>Ambition Angels Inc. is a 501(c)(3). EIN 87-2513010.</span>
          </div>
          <p style={{ margin: 0, fontSize: "17px", color: "var(--charcoal)" }}>
            Want to give more, or give through a donor-advised fund (DAF)? Please reach out to{" "}
            <a href="mailto:shannon@ambitionangels.org?subject=Ambition%20Everywhere%20gift" style={{ fontWeight: 600 }}>shannon@ambitionangels.org</a>.
          </p>
        </div>
      </section>

      <section id="vision" style={{ ...dots, color: "var(--cream)" }}>
        <div style={{ ...wrap, paddingTop: "clamp(80px,9vw,104px)", paddingBottom: "clamp(80px,9vw,104px)", display: "flex", flexDirection: "column", gap: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 760 }}>
            <p style={eyebrow("var(--orange)")}>The vision</p>
            <h2 style={{ ...h2, color: "var(--cream)" }}>What happens after the first 8 minutes.</h2>
            <p style={{ margin: 0, color: "var(--gray-mid)" }}>The introship is the start. Here is what a teen can reach once Ambition is in their classroom or program.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: "40px 32px" }}>
            {vision.map((v) => (
              <div key={v.n} style={{ display: "flex", flexDirection: "column", gap: 12, borderTop: "1px solid rgba(250,250,248,0.10)", paddingTop: 24 }}>
                <span style={{ ...display, fontSize: "56px", lineHeight: 1, color: "var(--orange)" }}>{v.n}</span>
                <h3 style={{ margin: 0, fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "20px" }}>{v.t}</h3>
                <p style={{ margin: 0, fontSize: "16px", color: "var(--gray-mid)" }}>{v.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="where" style={{ background: "var(--paper)" }}>
        <div style={{ ...wrap, paddingTop: "clamp(80px,9vw,104px)", paddingBottom: "clamp(80px,9vw,104px)", display: "flex", flexDirection: "column", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 760 }}>
            <p style={eyebrow("var(--orange)")}>Where it goes</p>
            <h2 style={h2}>Your gift puts Ambition where teens already are.</h2>
            <p style={{ margin: 0, color: "var(--charcoal)" }}>Schools do not add a class for this. Ambition fits into time that already exists, with adults who already know these kids.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: "28px 24px" }}>
            {places.map((p) => (
              <div key={p} style={{ borderTop: "3px solid var(--orange)", paddingTop: 18, fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "21px", lineHeight: 1.3 }}>{p}</div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Other ways in" style={{ background: "var(--surface-tint)", borderTop: "1px solid var(--rule)" }}>
        <div style={{ ...wrap, paddingTop: "clamp(72px,8vw,96px)", paddingBottom: "clamp(72px,8vw,96px)", display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 720 }}>
            <p style={eyebrow("var(--orange)")}>More than one way in</p>
            <h2 style={h2}>Not everyone gives the same way.</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 24 }}>
            {waysIn.map((w) => (
              <div key={w.t} style={{ background: "#fff", border: "1px solid var(--rule)", borderRadius: "var(--radius-card)", padding: 32, display: "flex", flexDirection: "column", gap: 14 }}>
                <h3 style={{ margin: 0, fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "22px" }}>{w.t}</h3>
                <p style={{ margin: 0, flexGrow: 1, fontSize: "16px", color: "var(--charcoal)" }}>{w.b}</p>
                <div><PillCTA variant="secondary" href={w.href}>{w.cta}</PillCTA></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ ...dots, color: "var(--cream)" }}>
        <div style={{ ...wrap, paddingTop: "clamp(88px,10vw,112px)", paddingBottom: "clamp(88px,10vw,112px)", display: "flex", flexDirection: "column", gap: 28, alignItems: "flex-start" }}>
          <div style={{ ...display, fontSize: "clamp(56px,9vw,128px)", lineHeight: 0.92 }}>
            $50 gives a teen a year of Ambition.{" "}
            {MATCH_CONFIRMED && <span style={{ color: "var(--orange)" }}>Until {MATCH_ENDS_LABEL}, it covers two teens.</span>}
          </div>
          <DonateButton campaign={CAMPAIGN_SLUG} className={pillClass("primary", "lg")}>Give to Ambition Everywhere</DonateButton>
        </div>
      </section>
    </div>
  );
}

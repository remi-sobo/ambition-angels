# CURRENT.md

The live state of the Ambition Angels website repo. Read "Where we are right now" and "Open" at the start of every session. Update this file at the end of any session that ships a change: move the item to "Recently shipped" with its date and PR number, and keep "Where we are right now" to a few lines.

Seeded December 1, 2026 from git history, `TODO.md` and `specs/`. Nothing here is guessed; where something is unknown it says so.

## Where we are right now

- The repo split is done. Since November 25, 2026 (PR #634) this repo holds only the website, the teen games, the career library and the website admin. BloomOS lives in `remi-sobo/bloomos`. The line between them is `specs/bloomos-repo-split.md`.
- Split phase 4 (cleanup) is due 30 days after split day, so around December 25, 2026. It drops the website tables still sitting in the BloomOS database. See the phase 4 section of `specs/bloomos-repo-split.md`.
- The 2026 end of year campaign page is live at `/ambitioneverywhere` (PRs #642, #643).
- The partner guide is live at `/partner-guide` (#645): a self-contained page in `app/partner-guide/html.ts`, served by `route.ts`, linking to `public/partner-guide/staff-deck.pdf`.
- In flight: `specs/ai-output-checks.md`, the fix spec for AI text the website shows or sends without review (Part C1 of `specs/ai-surface-inventory.md`). Spec merged December 1 (PR #641). Build not started as far as git shows.

## Open

- [ ] Ambition Coach portal phases 2 to 6 (`specs/ambition-coach-portal.md`). Phase 1 needs the `ambition_coach_portal.sql` migration and `COACH_AUTH_SECRET` before it works.

- [ ] Build `specs/ai-output-checks.md`.
- [ ] Split phase 4 cleanup, around December 25, 2026.
- [ ] Fix Stripe eager-init in `/api/create-payment-intent` (from `TODO.md`).
- [ ] Move website admin auth to opaque session tokens when server-side revocation is needed (from `TODO.md`).

## Open decisions

- 2026-12-15, Remi: does Ambition Angels' Google Workspace plan include Meet recording and transcripts? Decides how phase 4 of the coach portal gets transcripts.
- 2026-12-15, Remi: background check vendor for coaches.

## Recently shipped

- 2026-12-15 Ambition Coach portal phase 1: email-code sign-in, coach and student home pages, the four call scripts, the student's plan, /admin/coach (PR pending)

- 2026-12-10 Home page gets "Where it fits" (advisory, AVID, CTE, youth programs) and the four-step path (Explore, Practice, Plan, Act, with the opportunity board marked coming next); /how-it-works "Going further" becomes the same path (#654, awaiting merge)
- 2026-12-06 /companies plays the Twilio cybersecurity introship under the hero (#651, awaiting merge)
- 2026-12-02 Homepage popup that teases Ambition Everywhere, through December 31 (#650)
- 2026-12-02 Homepage plays the cybersecurity introship in the laptop screen (#649)
- 2026-12-01 Partner guide linked from /schools and the site footer (#647)
- 2026-12-01 Partner guide at /partner-guide with the staff deck PDF (#645)
- 2026-12-01 Spec: AI output checks on the website (#641)
- 2026-11-30 Ambition Everywhere: DAF line and clearer $50 = one teen copy (#643)
- 2026-11-30 Ambition Everywhere: 2026 end of year campaign page (#642)
- 2026-11-27 Spec: AI surface inventory, read-only diagnostic (#557)
- 2026-11-25 Repo trimmed to the website (#634) and split day runbook (#633)
- 2026-11-24 Page views counted once in `site_daily_stats` (#631)
- 2026-11-23 Website numbers flow into BloomOS metrics (#630); website admin at ambitionangels.org/admin (#625); website forms go to BloomOS intake (#623)

# Spec: Ambition Coach portal

Status: phase 1 in build (December 15, 2026). The full design, written with Remi, is the doc "Ambition Coach portal: system design" (https://claude.ai/artifact/ULTZJToEZt19ZzA6SeYJkT). This file records the decisions and the build order so the repo carries them.

## Decisions

- **The program runs on the website.** Remi, December 15, 2026: "this is on the website repo. more ambition angels than bloomos." Coaches, students, matches, calls and plans live in the website database (`ac_*` tables). Sign-ups still copy to BloomOS through the intake API, so coaches stay on the people list and get Comms emails. This is the one exception to the split line in `specs/bloomos-repo-split.md`.
- **Real sign-in replaces private links.** Email plus a six-digit code, no passwords. This replaces the November 2026 choice of private links with no login. Only people staff set to ready, matched or done can get a code.
- **Google Meet, on our account.** Every call runs on a Meet room created by the Ambition Angels coaching account, never on a coach's own link. The account owns the recording and transcript. Remi, December 15, 2026: "google meet is a better option, lets do that."
- **Safety is enforced in software.** No contact details cross between coach and student. A coach can't be matched until the screen call and background check are recorded. Pausing someone signs them out everywhere. Every call is recorded with consent.

## Phases (one PR each)

1. **Sign-in and home pages.** `ac_*` tables, `/coach/signin`, `/coach/home`, `/coach/call/[n]` with the four scripts, the student's plan editor, `/admin/coach` for people, onboarding dates, matches and hand-scheduled calls with Meet links. Sign-ups recorded on the website too.
2. **Coach onboarding and directory.** Coach profile (photo, industry, years, three short answers), onboarding checklist in the coach's portal, code of conduct signature, staff approval, public directory at `/coach/directory` filtered by career family and industry, with bench depth per family.
3. **Availability and booking.** Weekly windows, the student picks a slot, reschedule and cancel, emails, calendar invites, reminders.
4. **The meeting room.** Meet room per booking via the Meet API with auto-transcription, from the coaching account; transcript pulled after each call. Needs a Workspace plan with Meet recording and transcripts.
5. **AI recaps and prep cards.** Claude drafts a student recap and a coach prep card from each transcript; Remi releases them (`specs/ai-output-checks.md`).
6. **The final plan.** Mark final, coach note, plan email and PDF, guide copy, check-ins on each step's date, the verdict split on the staff page.

## Phase 1 setup

1. Run `supabase/migrations/ambition_coach_portal.sql` in the website project's SQL editor.
2. Set `COACH_AUTH_SECRET` (32+ characters) in Vercel.
3. Add the EOYDC coaches and students at `/admin/coach` (they signed up into BloomOS before this), set coaches' screen and background dates, set students to Ready, match them, and add each call's time and Meet link.

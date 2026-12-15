// Ambition Coach content and shapes (specs/ambition-coach-portal.md), shared
// by the signed-in pages, the staff page and the tests. Client-safe: no
// server imports. Changing a script is an edit here.

export const COACH_FIELDS = [
  "Software engineering",
  "Hardware and computer engineering",
  "Cybersecurity",
  "Data and AI",
  "Product and project management",
  "Finance and banking",
  "Investing and wealth management",
  "Accounting",
  "Marketing and social media",
  "Sales and business development",
  "Entrepreneurship",
  "Design (UX, graphic, product)",
  "Healthcare and nursing",
  "Law",
  "Education",
  "Media and entertainment",
  "Trades and construction",
  "Other",
] as const;

export type CallGuide = {
  n: 1 | 2 | 3 | 4;
  name: string;
  goal: string;
  /** What the student brings and does before the call. */
  studentPrep: string[];
  /** What the coach looks at before the call. */
  coachPrep: string[];
  /** The coach's 45 minutes: open (5), middle (30), close (10). */
  script: { open: string[]; middle: string[]; close: string[] };
  /** The part of the Ambition Plan this call fills. */
  planPart: string;
};

export const CALLS: CallGuide[] = [
  {
    n: 1,
    name: "How you got here",
    goal: "What the job looks like on a normal day, how your coach got in, and whether this is still it.",
    studentPrep: [
      "Write two or three sentences on why you want this field. Put them in your plan under \"Why.\"",
      "Bring three questions about what the job is like day to day.",
      "Find a quiet spot with your camera on. The call is recorded so nothing you say gets lost.",
    ],
    coachPrep: [
      "Read their \"Why\" in the plan below.",
      "Think about a normal week for you, including the part people don't expect.",
      "Be ready to tell your real path, detours included.",
    ],
    script: {
      open: [
        "Say hi, and tell them this call is about them figuring out if this work fits. There's no wrong answer.",
        "Ask them to read you their \"Why\" out loud.",
      ],
      middle: [
        "Tell your real path into the field, including what didn't go to plan.",
        "Walk them through an actual week: the hours, the paperwork, who you answer to.",
        "Tell them about the part that made you think about quitting, and why you stayed.",
        "Take their three questions. Answer them straight.",
      ],
      close: [
        "Ask: \"Knowing all that, is this still it?\"",
        "Listen for one of three answers: yes, something next to it, or not it. All three count. Hearing \"not it\" at 19 is a win.",
        "Agree on the date for call 2 and tell them what to bring: two entry-level job postings.",
      ],
    },
    planPart: "The career and why",
  },
  {
    n: 2,
    name: "How people get in",
    goal: "The training that matters, the cheapest route that works, and the entry jobs most people miss.",
    studentPrep: [
      "Find two entry-level job postings in this field and save the links.",
      "Write down what they ask for that you don't have yet.",
      "Fill in \"What I learned\" in your plan from call 1.",
    ],
    coachPrep: [
      "Read \"What I learned\" in their plan.",
      "Which credential actually matters, and which ones don't?",
      "Think of the entry roles nobody talks about.",
    ],
    script: {
      open: [
        "Ask what stuck with them from call 1.",
        "Look at their two job postings together.",
      ],
      middle: [
        "Go through what the postings ask for. Say which parts are real and which are a wish list.",
        "Name the training or degree that matters, and the cheapest route that works: community college, certificates, apprenticeships.",
        "Name two or three entry jobs most people don't know exist.",
      ],
      close: [
        "Ask: \"If you started this week, what's the first step?\"",
        "Tell them what you'd do if you were starting at their age, with their resources.",
        "Agree on the date for call 3. They bring a resume, or a list of what they've done.",
      ],
    },
    planPart: "What I learned",
  },
  {
    n: 3,
    name: "What the work takes",
    goal: "The skills used every week, what hiring managers look for, and how the field is changing.",
    studentPrep: [
      "Bring your resume, or a list of what you've done if you don't have one yet.",
      "Fill in \"What I need\" in your plan.",
    ],
    coachPrep: [
      "Look over their resume or list with an honest eye.",
      "What did you do three years ago that you don't do now? What changed, AI included?",
      "What do new hires need that you didn't?",
    ],
    script: {
      open: [
        "Look at the resume together. Say one thing that's working before anything else.",
      ],
      middle: [
        "Show them how to put what they've already done into words a hiring manager reads.",
        "Tell them what you did three years ago that you don't do now, and what new hires need that you didn't.",
        "Name the skills you use every week.",
      ],
      close: [
        "Help them rank three to five skills, in order. The first one has to be something they can start in the next two weeks.",
        "Agree on the date for call 4. Ask them to finish the plan and mark it ready two days before.",
      ],
    },
    planPart: "What I need, and how the field is changing",
  },
  {
    n: 4,
    name: "Next steps",
    goal: "Three next steps, each with a date in the next 90 days, read out loud.",
    studentPrep: [
      "Finish your Ambition Plan, including three next steps with dates.",
      "Be ready to read it out loud. You read it, not your coach.",
    ],
    coachPrep: [
      "Read their whole plan before you meet.",
      "Think of one person or opportunity you could introduce them to. One is enough.",
    ],
    script: {
      open: [
        "Ask them to read the plan out loud, start to finish.",
      ],
      middle: [
        "Push on the three steps. Are they specific? Are the dates real? Does the first one start within two weeks?",
        "Help them cut anything vague. \"Network more\" becomes a name and a date.",
      ],
      close: [
        "Make one introduction if you can.",
        "If you both want to stay in touch, connect on LinkedIn now, on the call. That's the one connection outside this site, and it happens on the record.",
        "Tell them what you saw in them. Be specific.",
      ],
    },
    planPart: "Next steps",
  },
];

export const CALL_MINUTES = 45;

export type PersonKind = "coach" | "student";
export const PERSON_STATUSES = ["new", "talked", "ready", "matched", "done", "not_now", "paused"] as const;
export type PersonStatus = (typeof PERSON_STATUSES)[number];
export const PERSON_STATUS_LABELS: Record<PersonStatus, string> = {
  new: "New",
  talked: "Talked",
  ready: "Ready",
  matched: "Matched",
  done: "Finished",
  not_now: "Not now",
  paused: "Paused",
};
/** Who may sign in. Everyone else gets the same "check your email" answer and no code. */
export const SIGN_IN_STATUSES: PersonStatus[] = ["ready", "matched", "done"];

export const VERDICTS = ["yes", "adjacent", "not_it"] as const;
export type Verdict = (typeof VERDICTS)[number];
export const VERDICT_LABELS: Record<Verdict, string> = {
  yes: "Yes, this is it",
  adjacent: "Something next to it",
  not_it: "Not it",
};

export type PlanMove = { action: string; due: string };
export type AmbitionPlan = {
  career: string;
  why: string;
  learned: string;
  needs: string;
  changing: string;
  moves: PlanMove[];
};

export const PLAN_LIMIT = 2000;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** Normalize stored jsonb or a request body into a plan. */
export function toPlan(raw: unknown): AmbitionPlan {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const moves = Array.isArray(r.moves) ? r.moves : [];
  return {
    career: str(r.career, 200),
    why: str(r.why, PLAN_LIMIT),
    learned: str(r.learned, PLAN_LIMIT),
    needs: str(r.needs, PLAN_LIMIT),
    changing: str(r.changing, PLAN_LIMIT),
    moves: [0, 1, 2].map((i) => {
      const m = (moves[i] && typeof moves[i] === "object" ? moves[i] : {}) as Record<string, unknown>;
      const due = str(m.due, 10);
      return { action: str(m.action, 300), due: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : "" };
    }),
  };
}

/** Google Meet rooms only: every call runs on the Ambition Angels coaching account. */
export function isMeetUrl(url: string): boolean {
  return /^https:\/\/meet\.google\.com\/[a-z0-9-]+$/.test(url);
}

/** A coach is cleared to be matched once the screen and background check are recorded. */
export function coachCleared(p: { screened_at: string | null; background_cleared_at: string | null }): boolean {
  return !!p.screened_at && !!p.background_cleared_at;
}

export const fullName = (p: { first_name: string; last_name: string }) => `${p.first_name} ${p.last_name}`.trim();

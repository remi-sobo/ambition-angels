/**
 * The cybersecurity analyst introship, built with Twilio. Zaira Delgado,
 * Information Security Analyst at Twilio, appears in the five clips
 * (public/ambition-everywhere/, captions burned in).
 *
 * Pay and growth figures: U.S. Bureau of Labor Statistics, information
 * security analysts, May 2025, carried from the Twilio introships content.
 */

export type Beat =
  | { t: "mc"; q: string; opts: string[]; ans: number; real: string; follow?: string; fopts?: string[]; clip?: Clip }
  | { t: "mr"; q: string; statement: string; ans: number; real: string; follow?: string; fopts?: string[]; clip?: Clip }
  | { t: "pick"; q: string; opts: string[]; correct: number[]; real: string }
  | { t: "slider"; q: string; stats: [string, string][]; source: string; real: string; follow?: string }
  | { t: "hh"; q: string; a: string; b: string; ans: number; real: string }
  | { t: "write"; label: string; q: string; ph: string; real: string }
  | { t: "judge"; q: string; opts: [string, string][]; real: string }
  | { t: "order"; q: string; steps: string[]; correct: number[]; real: string; follow?: string; clip?: Clip }
  | { t: "verdict"; q: string };

export type Clip = { slug: "day" | "myth" | "best" | "ai" | "hardest"; title: string };

export const LABELS = [
  "The job, for real", "Myth or facts", "Who's in the room", "The skills", "The bag",
  "The way in", "The schedule", "Your words", "Your call", "Run the play",
  "Real talk", "The come up", "Your verdict",
];

export const FEEL = ["That works for me", "I could live with it", "That's a dealbreaker", "Not sure yet"];
export const VERDICTS = ["Not for me", "Probably not", "Curious", "Interested", "I want this"];
export const DONE_LINES = [
  "Good to know. Crossing one off is how you get closer.",
  "Good to know. Crossing one off is how you get closer.",
  "Curious is a real answer. Keep pulling on it.",
  "Okay, there's something here for you.",
  "Say less. Now you know what to chase.",
];

export const BEATS: Beat[] = [
  { t: "mc", q: "A cybersecurity analyst keeps a company's data safe. So what are they doing all day?",
    opts: ["Sitting in a dark room, hacking people", "Answering hard questions about how the company keeps data safe, then proving it", "Putting antivirus on everybody's laptop", "Staring at a wall of screens, waiting on an alarm"], ans: 1,
    real: "Most of the job is being the person who can explain how the company protects people's data, and then prove it. You're in the middle of it all: the tech team, the sales team, the lawyers, the customer. They bring you questions. You check that the protection is real, and you keep track of what needs fixing.",
    clip: { slug: "day", title: "A real day on the job" } },
  { t: "mr", q: "Myth or facts?", statement: "To work in cybersecurity, you have to know how to code.", ans: 0,
    real: "Myth. Zaira does this job at Twilio and she doesn't write code. Plenty of analysts don't. What you do need is to stay curious about new tech, and to understand what a piece of code is doing even if you didn't write it.",
    follow: "A tech job where you don't have to code. How's that sit with you?", fopts: ["That's a relief", "I could learn the tech side", "I actually want to code", "Not sure yet"],
    clip: { slug: "myth", title: "The biggest myth about my job" } },
  { t: "mc", q: "Where does a security analyst sit, and who do they deal with?",
    opts: ["Alone. Headphones on. Talking to nobody", "Right in the middle, connecting the tech team, sales, lawyers, and customers", "Only with other hackers", "On the phone with the police"], ans: 1,
    real: "You're the bridge. A customer wants to know how their data is protected and where it's kept. A teammate needs a policy checked. A lawyer needs a rule matched up against a new law. You move between all of them. Some of it is remote, with people in other time zones." },
  { t: "pick", q: "Seven things. Pick the three that really make somebody good at this job.",
    opts: ["Writing code fast", "Staying cool when everybody is on a deadline", "Reading closely and getting what you read", "Memorizing every hacking tool", "Being down to learn tech you don't know yet", "Being the smartest person in the room", "Being humble enough to say \"I don't know\""], correct: [2, 4, 6],
    real: "You read all day, so understanding beats speed. The tools keep changing, so you keep learning. And you stay humble. Nobody in security knows it all, and the ones who act like they do are the ones who miss stuff. Staying cool on a deadline helps too, so if you picked that one, you're not wrong." },
  { t: "slider", q: "Guess the bag. What does a cybersecurity analyst make in a year when they're just starting out?",
    stats: [["Lowest 10%", "under $75,090"], ["The middle", "$129,180"], ["Top 10%", "over $199,850"]],
    source: "Pay for information security analysts across the U.S. Source: U.S. Bureau of Labor Statistics, May 2025.",
    real: "Most people just starting out land near the low end of that range. That's still way more than $50,980, which is the middle pay for all jobs in the country. A lot of people think you start at six figures on day one. Zaira says that's a myth too. The pay starts solid and climbs as you get better.",
    follow: "A job that starts solid and climbs. How's that sit with you?" },
  { t: "hh", q: "Head to head. Which one usually takes more school before your first job?", a: "Cybersecurity Analyst", b: "Software Engineer", ans: 1,
    real: "Closer than it looks. The government lists a four-year degree as the usual way in for both. But security has more side doors. People come in from teaching, the military, and help desk jobs, often with a short certificate and no computer science degree. Zaira was a teacher first. Software engineering leans harder on the degree." },
  { t: "mc", q: "What's the schedule like?",
    opts: ["Same thing every single day", "Different every day. Some people love that, some people hate it", "Nights and weekends, always", "Nine to five, never changes"], ans: 1,
    real: "No two days look the same. For some people that's the best part. For others it's stress. Zaira works from home most days and says that changed her life. Her team has set hours when everybody is on, and outside of that she has some say in when she works.",
    follow: "No two days the same. How's that sit with you?", fopts: ["That's the appeal", "I could handle it", "I want a steady routine", "Not sure yet"],
    clip: { slug: "best", title: "The best part of my job" } },
  { t: "write", label: "On teaching yourself", q: "Zaira was a teacher. She got curious, took a free course, and asked people in security what their days were like. That's how she got in. Think of something you taught yourself that nobody made you learn. What was it, and how did you start?",
    ph: "A game, a skill, a language, a beat, a hobby. Anything you picked up on your own.",
    real: "That move right there, trying something just to see if it grabs you, is how a lot of people find this field. Nothing bad happens if you try. And you might like it." },
  { t: "judge", q: "A big customer asks you straight up: does your company sell our data? You know the answer is no. What's your move?",
    opts: [
      ["Say no, clear. Then show them the checks and audits that prove it", "That's the job. Saying no is easy. Proving it is what builds trust."],
      ["Just say no and keep it moving", "True, but a big customer wants proof, not just your word."],
      ["Tell them you'll check and get back to them", "Fine when you're not sure. But this is a basic. You should know it cold, and stalling can worry them more."],
      ["Get defensive about why they even asked", "We get it, and it's a mistake. They have to ask. It's their data and it's their job to check."],
    ],
    real: "Customers ask the hard questions because they have to. Don't take it personal. Answer plain, then let them see the proof with their own eyes. Some security teams bring customers in to check for exactly this reason." },
  { t: "order", q: "A new data privacy law just passed. Tap the steps in the order they happen.",
    steps: ["You change how your team works to match it", "The law changes somewhere in the world", "An AI tool flags the change and pings you", "You read it and figure out what it means for your customers"], correct: [1, 2, 3, 0],
    real: "Good security teams don't wait for a customer to ask if they're ready. They see the change coming and move first. And look who's in that lineup: AI. Zaira says AI helps her team do more in half the time. She also says it means more security jobs, because somebody has to keep those AI tools safe.",
    follow: "Rules that keep changing, and you have to stay ahead. How's that sit with you?",
    clip: { slug: "ai", title: "How AI is changing my job" } },
  { t: "mr", q: "Myth or facts?", statement: "Cybersecurity is mostly the exciting stuff: breaking into systems and stopping hackers live.", ans: 0,
    real: "Myth. Hacking in a hoodie at 3am is the movies. Zaira says the hardest part is the paperwork, and doing some of the same tasks over and over. When you put a protection in place, you have to keep checking that it still works. The real job has a lot of careful writing in it.",
    follow: "Real paperwork behind the exciting parts. How's that sit with you?", fopts: ["I can handle the paperwork", "Depends how much", "That's a dealbreaker", "Not sure yet"],
    clip: { slug: "hardest", title: "The hardest part of my job" } },
  { t: "mc", q: "How far can this career take you?",
    opts: ["Nowhere. It's a dead-end desk job", "All the way to the top security job, or you can keep growing without ever being a boss", "Only if you go back for a computer science degree", "You hit the ceiling in two years"], ans: 1,
    real: "This field is growing fast. The government expects security analyst jobs to grow 21 percent from 2025 to 2035. That's way faster than most jobs. The top spot is called the CISO, the chief information security officer. It pays big and it's intense. And you don't have to manage people to move up. You can keep getting better at the work itself." },
  { t: "verdict", q: "So. Is cybersecurity for you?" },
];

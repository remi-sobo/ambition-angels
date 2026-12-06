// The Ambition Partner Guide, served at /partner-guide by route.ts.
// A self-contained page (its own header, styles and script), so it skips the site chrome.
// The staff deck it links to is public/partner-guide/staff-deck.pdf.
export const PARTNER_GUIDE_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="How schools and youth programs bring Ambition to their students: models, roles, a launch plan, session plan, conversation prompts, templates and FAQ.">
<meta property="og:title" content="Ambition Partner Guide">
<meta property="og:description" content="Everything a school or program needs to bring Ambition to its students.">
<meta property="og:url" content="https://www.ambitionangels.org/partner-guide">
<meta property="og:image" content="https://www.ambitionangels.org/opengraph-image.png">
<link rel="canonical" href="https://www.ambitionangels.org/partner-guide">
<link rel="icon" href="/icon.png">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
<title>Ambition Partner Guide</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&family=Poppins:wght@500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;1,9..40,400&display=swap">
<style>
/* Layout: sticky search bar, orange-on-ink hero band, sticky table of contents beside one reading column. */
:root{
  --bg:#FFFFFF; --surface:#FAFAF8; --tint:#F5F4F0; --ink:#0E0E0E; --text:#0E0E0E; --text-2:#3D3D3D; --muted:#6B6960;
  --rule:#E4E2DC; --accent:#E8500A; --accent-text:#B83D06; --accent-tint:#FFF0EA; --band:#0E0E0E; --band-text:#FAFAF8; --band-muted:#C8C6BE;
  --bar:rgba(255,255,255,0.94); --mark:#FFD9C4;
  --f-display:'Big Shoulders Display',Impact,'Arial Narrow',sans-serif;
  --f-head:'Poppins',system-ui,-apple-system,'Segoe UI',sans-serif;
  --f-body:'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
}
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){
  --bg:#0E0E0E; --surface:#171716; --tint:#1C1C1A; --text:#FAFAF8; --text-2:#D9D7D0; --muted:#A9A69C;
  --rule:#2E2D2A; --accent:#E8500A; --accent-text:#F47840; --accent-tint:#2A1A10; --band:#1A1A1A; --band-text:#FAFAF8; --band-muted:#C8C6BE;
  --bar:rgba(14,14,14,0.94); --mark:#6B2A08; color-scheme:dark }
  :root:not([data-theme="light"]) .logo-l{display:none} :root:not([data-theme="light"]) .logo-d{display:block} }
:root[data-theme="dark"]{
  --bg:#0E0E0E; --surface:#171716; --tint:#1C1C1A; --text:#FAFAF8; --text-2:#D9D7D0; --muted:#A9A69C;
  --rule:#2E2D2A; --accent:#E8500A; --accent-text:#F47840; --accent-tint:#2A1A10; --band:#1A1A1A; --band-text:#FAFAF8; --band-muted:#C8C6BE;
  --bar:rgba(14,14,14,0.94); --mark:#6B2A08; color-scheme:dark }
:root[data-theme="dark"] .logo-l{display:none} :root[data-theme="dark"] .logo-d{display:block}

*{box-sizing:border-box}
html{scroll-padding-top:calc(env(safe-area-inset-top,0px) + 84px)}
body{background:var(--bg);color:var(--text);font-family:var(--f-body);font-size:17px;line-height:1.65;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--bar)}
a{color:var(--accent-text);text-underline-offset:3px}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:6px}
h1,h2,h3,h4{font-family:var(--f-head);color:var(--text);text-wrap:balance;letter-spacing:-0.02em;line-height:1.2;margin:0}
h2{font-size:clamp(28px,4vw,38px);font-weight:700}
h3{font-size:20px;font-weight:600;letter-spacing:-0.01em}
p{margin:0}
.wrap{max-width:1200px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.eyebrow{font-family:var(--f-head);font-weight:600;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:var(--accent-text)}

/* top bar */
.bar{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;background:var(--bar);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--rule)}
.bar .wrap{display:flex;align-items:center;gap:16px;padding-block:12px}
.logo{height:36px;width:auto;display:block}
.logo-d{display:none}
.bar .name{font-family:var(--f-head);font-weight:600;font-size:14px;color:var(--muted);white-space:nowrap}
.search{margin-left:auto;position:relative;flex:1;max-width:420px;min-width:0}
.search input{width:100%;font:inherit;font-size:15px;padding:10px 14px 10px 40px;border-radius:999px;border:1px solid var(--rule);background:var(--surface);color:var(--text);min-height:44px}
.search svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);width:18px;height:18px;stroke:var(--muted);fill:none}
.result{font-size:13px;color:var(--muted);white-space:nowrap}
@media (max-width:640px){.bar .name,.result{display:none}.logo{height:30px}}

/* hero */
.hero{background:var(--band);color:var(--band-text);background-image:radial-gradient(rgba(250,250,248,0.07) 1.2px,transparent 1.2px);background-size:22px 22px}
.hero .wrap{padding-block:64px 56px;display:grid;gap:20px}
.hero .eyebrow{color:#F47840}
.hero h1{font-family:var(--f-display);font-weight:800;text-transform:uppercase;font-size:clamp(52px,9vw,104px);line-height:0.92;letter-spacing:-0.01em;color:var(--band-text)}
.hero h1 span{color:var(--accent)}
.hero p.lead{font-size:clamp(18px,2.2vw,21px);color:var(--band-muted);max-width:62ch}
.hero .chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 20px;border-radius:999px;font-family:var(--f-head);font-weight:600;font-size:15px;text-decoration:none;border:1px solid transparent;cursor:pointer}
.btn.primary{background:var(--accent);color:#FFFFFF}
.btn.primary:hover{background:#B83D06}
.btn.ghost{border-color:rgba(250,250,248,0.25);color:var(--band-text);background:rgba(250,250,248,0.05)}
.btn.ghost:hover{background:rgba(250,250,248,0.10)}

/* layout */
.layout{display:grid;grid-template-columns:240px minmax(0,1fr);gap:56px;padding-block:48px 96px}
@media (max-width:960px){.layout{grid-template-columns:minmax(0,1fr);gap:24px;padding-block:24px 72px}}
.toc{position:sticky;top:calc(env(safe-area-inset-top,0px) + 88px);align-self:start;max-height:calc(100vh - 120px);overflow:auto}
.toc ol{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:2px}
.toc a{display:flex;gap:10px;padding:7px 10px;border-radius:10px;color:var(--text-2);text-decoration:none;font-family:var(--f-head);font-size:14px;font-weight:500;line-height:1.35}
.toc a .n{font-family:var(--f-display);font-weight:800;color:var(--muted);font-size:16px;min-width:20px}
.toc a:hover{background:var(--tint)}
.toc a.on{background:var(--accent-tint);color:var(--text)}
.toc a.on .n{color:var(--accent-text)}
.toc a.dim{opacity:0.35}
.toc-m{display:none}
@media (max-width:960px){.toc{display:none}.toc-m{display:block;border:1px solid var(--rule);border-radius:16px;background:var(--surface)}
  .toc-m summary{padding:14px 18px;font-family:var(--f-head);font-weight:600;cursor:pointer;min-height:44px}
  .toc-m ol{list-style:none;margin:0;padding:0 10px 12px;display:grid;gap:2px}
  .toc-m a{display:block;padding:8px 10px;border-radius:10px;color:var(--text-2);text-decoration:none;font-family:var(--f-head);font-size:15px}}

main{min-width:0;max-width:780px}
section.s{padding-block:40px;border-top:1px solid var(--rule);display:grid;gap:18px}
section.s:first-of-type{border-top:0;padding-top:8px}
.s-head{display:grid;gap:8px}
.s-head .eyebrow{display:flex;gap:10px;align-items:baseline}
.s-head .num{font-family:var(--f-display);font-size:22px;color:var(--accent-text);letter-spacing:0}
.s p,.s li{color:var(--text-2)}
.s p.lede{font-size:19px;color:var(--text)}
ul.plain,ol.steps{margin:0;padding-left:20px;display:grid;gap:8px}
.who{font-size:13px;font-family:var(--f-head);font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.1em}

.grid{display:grid;gap:14px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.g3{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:720px){.g2,.g3{grid-template-columns:minmax(0,1fr)}}
.card{background:var(--surface);border:1px solid var(--rule);border-radius:20px;padding:22px;display:grid;gap:8px;align-content:start;min-width:0}
.card.hi{border:2px solid var(--accent)}
.card .tag{font-family:var(--f-head);font-weight:600;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent-text)}
.card p{font-size:16px}
.big{font-family:var(--f-display);font-weight:800;font-size:44px;line-height:1;color:var(--accent-text);text-transform:uppercase}

.callout{border-left:3px solid var(--accent);background:var(--tint);padding:16px 20px;border-radius:0 14px 14px 0}
.callout p{color:var(--text)}
.callout b{font-family:var(--f-head)}

.tbl{overflow-x:auto;border:1px solid var(--rule);border-radius:16px}
table{border-collapse:collapse;width:100%;min-width:560px;font-size:15px}
th,td{text-align:left;padding:12px 16px;border-bottom:1px solid var(--rule);vertical-align:top}
th{font-family:var(--f-head);font-weight:600;font-size:13px;color:var(--muted);background:var(--surface)}
td:first-child{font-family:var(--f-head);font-weight:600;color:var(--text)}
tr:last-child td{border-bottom:0}
td{color:var(--text-2)}

/* checklist */
.phase{border:1px solid var(--rule);border-radius:20px;overflow:hidden}
.phase h3{padding:16px 20px;background:var(--surface);border-bottom:1px solid var(--rule);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.phase h3 small{font-family:var(--f-body);font-weight:400;font-size:14px;color:var(--muted)}
.check{list-style:none;margin:0;padding:8px 8px}
.check li{display:flex;gap:12px;align-items:flex-start;padding:8px 12px;border-radius:12px}
.check li:hover{background:var(--tint)}
.check input{width:20px;height:20px;margin-top:3px;accent-color:var(--accent);flex:none}
.check label{cursor:pointer;color:var(--text-2)}
.check input:checked + label{color:var(--muted);text-decoration:line-through}
.check .owner{font-family:var(--f-head);font-size:12px;font-weight:600;color:var(--accent-text);margin-left:6px;white-space:nowrap}
.progress{font-family:var(--f-head);font-size:13px;color:var(--muted)}

/* session timeline */
.timeline{display:grid;grid-template-columns:2fr 10fr 3fr;border-radius:16px;overflow:hidden;border:1px solid var(--rule)}
.timeline div{padding:16px;display:grid;gap:4px;background:var(--surface);min-width:0}
.timeline div + div{border-left:1px solid var(--rule)}
.timeline .mid{background:var(--accent-tint)}
.timeline b{font-family:var(--f-display);font-size:28px;color:var(--accent-text);line-height:1}
.timeline span{font-family:var(--f-head);font-weight:600;font-size:15px;color:var(--text)}
.timeline p{font-size:14px}
@media (max-width:620px){.timeline{grid-template-columns:minmax(0,1fr)}.timeline div + div{border-left:0;border-top:1px solid var(--rule)}}

/* prompts */
.quote{font-family:var(--f-head);font-weight:500;font-size:17px;color:var(--text);line-height:1.45}

/* templates */
.tpl{border:1px solid var(--rule);border-radius:20px;overflow:hidden}
.tpl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px 12px 20px;background:var(--surface);border-bottom:1px solid var(--rule);flex-wrap:wrap}
.tpl-head h3{font-size:16px}
.copy{font:600 13px var(--f-head);min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid var(--rule);background:var(--bg);color:var(--text);cursor:pointer}
.copy:hover{border-color:var(--accent)}
.tpl pre{margin:0;padding:18px 20px;white-space:pre-wrap;font-family:var(--f-body);font-size:15px;line-height:1.6;color:var(--text-2);user-select:all}

/* faq */
details.q{border-bottom:1px solid var(--rule)}
details.q summary{list-style:none;cursor:pointer;padding:16px 36px 16px 0;font-family:var(--f-head);font-weight:600;font-size:16px;color:var(--text);position:relative;min-height:44px}
details.q summary::-webkit-details-marker{display:none}
details.q summary::after{content:"+";position:absolute;right:4px;top:12px;font-size:24px;font-weight:500;color:var(--accent-text)}
details.q[open] summary::after{content:"−"}
details.q .a{padding:0 0 18px;display:grid;gap:10px}

.contact{background:var(--band);color:var(--band-text);border-radius:28px;padding:32px;display:grid;gap:14px;background-image:radial-gradient(rgba(250,250,248,0.07) 1.2px,transparent 1.2px);background-size:22px 22px}
.contact h2,.contact h3{color:var(--band-text)}
.contact p{color:var(--band-muted)}
.cbox{border:1px solid rgba(250,250,248,0.14);background:rgba(250,250,248,0.04);border-radius:20px;padding:20px;display:grid;gap:10px;align-content:start;min-width:0}
.contact .row{display:flex;flex-wrap:wrap;gap:10px}
.contact .pill{font-family:var(--f-head);font-weight:600;font-size:15px;padding:10px 16px;border-radius:999px;background:rgba(250,250,248,0.06);border:1px solid rgba(250,250,248,0.14);color:var(--band-text);user-select:all}

.empty{padding:40px 0;color:var(--muted)}
::highlight(find){background-color:var(--mark);color:var(--text)}
@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
</style>
</head>
<body>


<header class="bar">
  <div class="wrap">
    <a href="#start" aria-label="Ambition Angels partner guide, top"><img class="logo logo-l" src="/partner-guide/logo-color.png" alt="Ambition Angels"><img class="logo logo-d" src="/partner-guide/logo-white.png" alt="Ambition Angels"></a>
    <span class="name">Partner Guide</span>
    <label class="search" for="q">
      <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
      <input id="q" type="search" placeholder="Search the guide (try “AVID” or “incentive”)" autocomplete="off" aria-label="Search the guide">
    </label>
    <span class="result" id="result" aria-live="polite"></span>
  </div>
</header>

<div class="hero">
  <div class="wrap">
    <p class="eyebrow">For schools and youth programs</p>
    <h1>Ambition,<br>built into <span>your program.</span></h1>
    <p class="lead">Everything your team needs to bring Ambition to your students: how it works, the ways other schools and programs build it in, what each person does, and what Ambition handles for you. Read it once, then keep it open as a reference.</p>
    <div class="chips">
      <a class="btn primary" href="/partner-guide/staff-deck.pdf" target="_blank" rel="noopener">Staff deck (PDF)</a>
      <a class="btn ghost" href="#launch">Jump to the launch plan</a>
      <a class="btn ghost" href="#toolkit">Copy-ready templates</a>
    </div>
  </div>
</div>

<div class="wrap layout">
  <nav class="toc" aria-label="Guide sections">
    <p class="eyebrow">In this guide</p>
    <ol id="toc"></ol>
  </nav>

  <main id="main">
    <details class="toc-m"><summary>Jump to a section</summary><ol id="tocm"></ol></details>

    <section class="s" id="start" data-title="Start here">
      <div class="s-head"><p class="eyebrow"><span class="num">01</span>Start here</p><h2>What you’re signing up for</h2></div>
      <p class="lede">Ambition gives young people a first real look at careers through introships: short career experiences, built with real professionals, that students finish in 8 to 10 minutes. Your staff turn what students explore into real conversations about their future.</p>
      <p>Ambition works through schools and programs because the adult is what makes it work. Teens who change how they think about their future almost always have an adult paying attention. Your team already is that adult. Ambition gives you something concrete to start from.</p>
      <h3>Three things every strong partner does</h3>
      <div class="grid g3">
        <div class="card"><p class="tag">A place</p><h3>Protected time</h3><p>A set slot in your program, or a clear reason for students to do it on their own. Without one, it doesn’t happen.</p></div>
        <div class="card"><p class="tag">A person</p><h3>One point person</h3><p>Someone who checks the dashboard, nudges staff, and is Ambition’s contact.</p></div>
        <div class="card"><p class="tag">A goal</p><h3>A number and a date</h3><p>For example, eight introships per student by spring break. Goals keep it from fading.</p></div>
      </div>
      <div class="callout"><p><b>How to use this guide.</b> Program leads: read sections 02 to 07, then use the launch plan. Staff: read 02, 08 and 09 before your first session. Everything here is searchable from the bar at the top.</p></div>
    </section>

    <section class="s" id="how" data-title="How Ambition works">
      <div class="s-head"><p class="eyebrow"><span class="num">02</span>How Ambition works</p><h2>Three layers, one student experience</h2></div>
      <div class="grid g3">
        <div class="card hi"><p class="tag">Explore</p><h3>Introships</h3><p>One career in 8 to 10 minutes and about 13 quick questions. Students guess first, then see the real answer, often from a professional on video.</p></div>
        <div class="card"><p class="tag">Go further</p><h3>When something clicks</h3><p><b>Internships:</b> a month inside one career, about 15 minutes a day. <b>Life Lessons:</b> skills every job needs. <b>Ambition Coach:</b> four conversations with a professional.</p></div>
        <div class="card"><p class="tag">The adults</p><h3>Guide dashboard</h3><p>Staff see what each student explored and how they felt about it, with conversation prompts built from that student’s activity.</p></div>
      </div>
      <h3>Inside an introship</h3>
      <p>Every introship follows the same shape, so students learn it fast. Here is what a student sees in the cybersecurity analyst introship:</p>
      <div class="tbl"><table>
        <tr><th>Question type</th><th>Example</th><th>What students learn</th></tr>
        <tr><td>Pick one</td><td>What does a security analyst do all day?</td><td>What the work actually is</td></tr>
        <tr><td>Myth or fact</td><td>To work in cybersecurity, you have to know how to code.</td><td>What they assumed wrong</td></tr>
        <tr><td>Guess the pay</td><td>What does a security analyst make in a year?</td><td>Real pay, from U.S. Department of Labor data</td></tr>
        <tr><td>Head to head</td><td>Which usually takes more school before your first job?</td><td>Paths in, including side doors</td></tr>
        <tr><td>Scenario</td><td>A big customer asks if your company sells their data. Your move?</td><td>What a hard moment on the job feels like</td></tr>
        <tr><td>Reflection</td><td>Think of something you taught yourself. How did you start?</td><td>A connection to their own life</td></tr>
        <tr><td>Verdict</td><td>So, is cybersecurity for you?</td><td>Their own answer, saved for their guide</td></tr>
      </table></div>
      <p>Ambition has introships for 50 careers and adds more through the year, including careers partners ask for. It runs in a web browser on school or program computers and on students’ phones. There is no student-facing chatbot.</p>
    </section>

    <section class="s" id="roles" data-title="Roles">
      <div class="s-head"><p class="eyebrow"><span class="num">03</span>Roles</p><h2>Who does what</h2></div>
      <div class="tbl"><table>
        <tr><th>Role</th><th>Usually</th><th>What they do</th><th>Time</th></tr>
        <tr><td>Student</td><td>Middle school through college age, mostly teens</td><td>Joins with a class code, completes introships, goes further when a career clicks</td><td>About 10 minutes a session</td></tr>
        <tr><td>Guide</td><td>Advisors, teachers, program staff, mentors</td><td>Holds the time, checks the dashboard, uses prompts in career conversations</td><td>A few minutes a week outside sessions</td></tr>
        <tr><td>Admin</td><td>Principal, program director, coordinator</td><td>Sets goals, assigns introships, sees every class or site, is the point person</td><td>30 minutes a month</td></tr>
        <tr><td>Ambition team</td><td>Your Ambition partner contact</td><td>Setup, staff training, launch support, custom introships, coaching matches, check-ins</td><td>Ongoing</td></tr>
      </table></div>
      <p>Students can also invite any trusted adult in their life to be a guide, like a parent, coach or mentor. Those adults get their own view of what the student explores.</p>
    </section>

    <section class="s" id="models" data-title="Choose your model">
      <div class="s-head"><p class="eyebrow"><span class="num">04</span>Choose your model</p><h2>Three ways partners build it in</h2></div>
      <p>For years Ambition was shared with programs as an opportunity and teens were left to find it on their own. Few did. It took off once partners gave it a real place and an adult to guide it. Pick the model that fits how you run, and most partners combine two.</p>
      <div class="grid g3">
        <div class="card hi"><p class="tag">Recommended</p><h3>Built into program time</h3><p>“It’s time for Ambition.” Ten minutes, once or twice a week, at the same point in every session. Easiest to sustain because it doesn’t depend on student motivation.</p></div>
        <div class="card"><p class="tag">Tied to a goal</p><h3>A requirement for something students want</h3><p>Complete a set number of introships before a trip, college tour, event, certificate or program milestone. Example: eight introships before the February college tour.</p></div>
        <div class="card"><p class="tag">Recognition</p><h3>Celebrate the explorers</h3><p>Recognize top explorers each term. Ambition’s Student of the Season cohort, sponsored by a company partner, gets highlighted and gets swag.</p></div>
      </div>
      <div class="callout"><p><b>What doesn’t work:</b> sending students a link and hoping. They’re teenagers with a lot competing for their attention, and the app is one swipe from everything else on their phone.</p></div>
    </section>

    <section class="s" id="settings" data-title="Ideas by setting">
      <div class="s-head"><p class="eyebrow"><span class="num">05</span>Ideas by setting</p><h2>How different schools and programs use it</h2></div>
      <p>Find the setting closest to yours. If none fits, Ambition will design it with you.</p>
      <div class="grid g2">
        <div class="card"><p class="tag">School day</p><h3>Advisory or homeroom</h3><p><b>Rhythm:</b> 10 minutes, twice a week.<br><b>Tie it to:</b> advisory goals, grade-level career units, student-led conferences.<br><b>Tip:</b> same day and time every week. The advisor checks the dashboard before one-on-ones.</p></div>
        <div class="card"><p class="tag">School day</p><h3>AVID</h3><p><b>Rhythm:</b> 10 minutes, twice a week (“time for Ambition”).<br><b>Tie it to:</b> college tours and binder checks.<br><b>Tip:</b> the AVID coordinator is admin; AVID teachers are guides and get prompts for career conversations.</p></div>
        <div class="card"><p class="tag">School day</p><h3>CTE pathway</h3><p><b>Rhythm:</b> once a week, plus before industry visits and guest speakers.<br><b>Tie it to:</b> careers in your pathway, and the ones just next to it.<br><b>Tip:</b> ask Ambition for introships matched to your pathway.</p></div>
        <div class="card"><p class="tag">School day</p><h3>Flex periods and career days</h3><p><b>Rhythm:</b> 30 minutes, a few times a month, two or three introships each.<br><b>Tie it to:</b> career day, so students arrive with questions.<br><b>Tip:</b> assign a theme each time, like health careers.</p></div>
        <div class="card"><p class="tag">Out of school</p><h3>After-school and youth development</h3><p><b>Rhythm:</b> once a week at check-in or wrap-up.<br><b>Tie it to:</b> trips, outings and program awards.<br><b>Tip:</b> keep laptops or tablets ready so students without phones aren’t left out.</p></div>
        <div class="card"><p class="tag">Out of school</p><h3>Youth leadership and organizing</h3><p><b>Rhythm:</b> a 4-week sprint, or the reflection window at the end of a program year.<br><b>Tie it to:</b> careers in public service, policy, public health and organizing.<br><b>Tip:</b> use it to name the career paths your youth work already points toward.</p></div>
        <div class="card"><p class="tag">Out of school</p><h3>Summer and cohort programs</h3><p><b>Rhythm:</b> daily during kickoff week, then weekly.<br><b>Tie it to:</b> internship or placement decisions.<br><b>Tip:</b> students explore before choosing a placement, not after.</p></div>
        <div class="card"><p class="tag">One on one</p><h3>Mentoring and college access</h3><p><b>Rhythm:</b> one or two introships between mentor meetings.<br><b>Tie it to:</b> the next conversation.<br><b>Tip:</b> mentors open with the student’s latest verdict. Older students can request an Ambition Coach.</p></div>
      </div>
    </section>

    <section class="s" id="launch" data-title="Launch plan">
      <div class="s-head"><p class="eyebrow"><span class="num">06</span>Launch plan</p><h2>The first six weeks</h2></div>
      <p>Check items off as you go. Your progress saves in this browser only. <span class="progress" id="prog"></span></p>
      <div class="phase"><h3>Before launch <small>2 to 4 weeks out</small></h3><ul class="check">
        <li><input type="checkbox" id="c1"><label for="c1">Name a point person for Ambition <span class="owner">Admin</span></label></li>
        <li><input type="checkbox" id="c2"><label for="c2">Pick the model and the time slot (sections 04 and 05) <span class="owner">Admin</span></label></li>
        <li><input type="checkbox" id="c3"><label for="c3">Set a goal: introships per student, by a date <span class="owner">Admin</span></label></li>
        <li><input type="checkbox" id="c4"><label for="c4">Send Ambition your class or group list so logins and class codes are ready <span class="owner">Admin</span></label></li>
        <li><input type="checkbox" id="c5"><label for="c5">Share any student career-interest data so Ambition can fill gaps <span class="owner">Admin</span></label></li>
        <li><input type="checkbox" id="c6"><label for="c6">Hold the staff walkthrough with Ambition (use the staff deck) <span class="owner">Everyone</span></label></li>
        <li><input type="checkbox" id="c7"><label for="c7">Every guide completes one introship themselves <span class="owner">Guides</span></label></li>
        <li><input type="checkbox" id="c8"><label for="c8">Send the family note (section 12) <span class="owner">Admin</span></label></li>
      </ul></div>
      <div class="phase"><h3>Week 1 <small>Launch</small></h3><ul class="check">
        <li><input type="checkbox" id="c9"><label for="c9">Run the launch session, with Ambition there if you’d like <span class="owner">Guides</span></label></li>
        <li><input type="checkbox" id="c10"><label for="c10">Every student joins with the class code and finishes one introship <span class="owner">Students</span></label></li>
        <li><input type="checkbox" id="c11"><label for="c11">Point person confirms every group shows activity on the dashboard <span class="owner">Admin</span></label></li>
      </ul></div>
      <div class="phase"><h3>Weeks 2 to 5 <small>Build the habit</small></h3><ul class="check">
        <li><input type="checkbox" id="c12"><label for="c12">Run every scheduled session, even short ones <span class="owner">Guides</span></label></li>
        <li><input type="checkbox" id="c13"><label for="c13">Each guide uses one prompt a week with two or three students <span class="owner">Guides</span></label></li>
        <li><input type="checkbox" id="c14"><label for="c14">Mention it in your regular staff meeting: who’s active, who needs a nudge <span class="owner">Admin</span></label></li>
      </ul></div>
      <div class="phase"><h3>Week 6 <small>Check in and adjust</small></h3><ul class="check">
        <li><input type="checkbox" id="c15"><label for="c15">Check-in call with Ambition to review the numbers <span class="owner">Admin</span></label></li>
        <li><input type="checkbox" id="c16"><label for="c16">Ask five students what they’d change <span class="owner">Guides</span></label></li>
        <li><input type="checkbox" id="c17"><label for="c17">Adjust the time slot or the incentive if participation is low <span class="owner">Admin</span></label></li>
      </ul></div>
    </section>

    <section class="s" id="session" data-title="Running a session">
      <div class="s-head"><p class="eyebrow"><span class="num">07</span>Running a session</p><h2>A 15-minute session, start to finish</h2></div>
      <div class="timeline">
        <div><b>2 min</b><span>Open</span><p>Name a career of the day, or let students choose. Ask who knows someone who does it.</p></div>
        <div class="mid"><b>10 min</b><span>Explore</span><p>Each student completes one introship on a laptop or phone. Headphones help for the video answers. Early finishers start a second.</p></div>
        <div><b>3 min</b><span>Talk</span><p>Two students share a verdict: one surprise, one “not for me.”</p></div>
      </div>
      <h3>Tips from the field</h3>
      <ul class="plain">
        <li>Keep it at the same point in every session. Consistency matters more than length.</li>
        <li>Say this out loud: nothing here is graded and nothing is locked in.</li>
        <li>Treat “not for me” as progress. Ruling a career out is as useful as ruling one in.</li>
        <li>Have a few devices ready for students who don’t have a phone or forgot theirs.</li>
        <li>Let students pick their careers most days, and assign one now and then to stretch them.</li>
      </ul>
    </section>

    <section class="s" id="conversations" data-title="Career conversations">
      <div class="s-head"><p class="eyebrow"><span class="num">08</span>Career conversations</p><h2>The app does the exposure work. The adult makes it stick.</h2></div>
      <p>The guide dashboard shows each student’s introships and verdicts, and suggests prompts built from what that student actually did. You don’t need a new meeting. Use them in conversations you already have: check-ins, one-on-ones, car rides, the walk to the bus.</p>
      <div class="grid g2">
        <div class="card"><p class="tag">After a verdict</p><p class="quote">“You said yes to cybersecurity and no to nursing. What made the difference?”</p></div>
        <div class="card"><p class="tag">After a pay guess</p><p class="quote">“You guessed way under on the pay. Does that number change anything for you?”</p></div>
        <div class="card"><p class="tag">After a pattern</p><p class="quote">“That’s your fourth health career. Want to talk to someone who does this for real?”</p></div>
        <div class="card"><p class="tag">After a lot of “not for me”</p><p class="quote">“You’ve ruled out a lot. What did the ones you hated have in common?”</p></div>
        <div class="card"><p class="tag">Connecting to your program</p><p class="quote">“The work you did on our campaign this year, which of these careers does that look like?”</p></div>
        <div class="card"><p class="tag">Looking ahead</p><p class="quote">“If you could spend a month inside one of these, which one would it be?”</p></div>
      </div>
      <p>When a student keeps coming back to one career, point them to the internship for that career or ask Ambition about an Ambition Coach: four 45-minute conversations with a professional over six to eight weeks, ending in a written Ambition Plan.</p>
    </section>

    <section class="s" id="incentives" data-title="Incentives">
      <div class="s-head"><p class="eyebrow"><span class="num">09</span>Incentives</p><h2>Give students a reason</h2></div>
      <p>Most teens aren’t thinking about careers yet, and that’s normal. A clear reason, plus protected time, gets them started. When it was tied to an incentive, 86% of teens came back and started another one. The strongest results came when an adult already in their life was guiding them through it.</p>
      <div class="tbl"><table>
        <tr><th>Idea</th><th>How it works</th></tr>
        <tr><td>Ticket to go</td><td>Complete a set number before a trip, tour or event.</td></tr>
        <tr><td>Program milestone</td><td>Make introships part of moving up a level, earning a certificate or finishing the program year.</td></tr>
        <tr><td>Group challenge</td><td>Classes, cohorts or sites compete on participation. Post the standings.</td></tr>
        <tr><td>Shout-outs</td><td>Recognize the most careers explored, the boldest pick, and the best “not for me” story.</td></tr>
        <tr><td>Student of the Season</td><td>Ambition’s seasonal cohort of top explorers, sponsored by a company partner, recognized and sent swag.</td></tr>
        <tr><td>Meet the career</td><td>Students who explore a career most get first pick at a guest speaker or a coaching match.</td></tr>
      </table></div>
    </section>

    <section class="s" id="support" data-title="What Ambition provides">
      <div class="s-head"><p class="eyebrow"><span class="num">10</span>What Ambition provides</p><h2>Ambition carries the setup. You carry the relationship.</h2></div>
      <div class="tbl"><table>
        <tr><th>Support</th><th>What it includes</th><th>When</th></tr>
        <tr><td>Planning call</td><td>Pick your model, time slot and goal together</td><td>Before launch</td></tr>
        <tr><td>Setup</td><td>Admin and guide logins, class codes, introships assigned to your groups</td><td>Before launch</td></tr>
        <tr><td>Staff walkthrough</td><td>A session with your team: try an introship, see the dashboard, plan where it lives</td><td>Before launch</td></tr>
        <tr><td>Launch plan</td><td>A ready-made first session and student script so it lands from day one</td><td>Week 1</td></tr>
        <tr><td>Custom careers</td><td>Share your students’ interests and Ambition builds introships for careers that are missing</td><td>Any time</td></tr>
        <tr><td>Custom views</td><td>Reports or dashboard views shaped to what your team needs to see</td><td>On request</td></tr>
        <tr><td>Ambition Coach</td><td>Students who want more get matched with a professional in their field of interest</td><td>When ready</td></tr>
        <tr><td>Check-ins</td><td>Review participation and student feedback together, and adjust</td><td>Week 6, then monthly</td></tr>
      </table></div>
    </section>

    <section class="s" id="measure" data-title="Measuring progress">
      <div class="s-head"><p class="eyebrow"><span class="num">11</span>Measuring progress</p><h2>A few numbers, every month</h2></div>
      <div class="grid g2">
        <div class="card"><h3>Participation</h3><p>Share of students active each week, by class, cohort or site.</p></div>
        <div class="card"><h3>Introships completed</h3><p>Per student, against your goal.</p></div>
        <div class="card"><h3>Careers explored</h3><p>What students lean toward and what they rule out. Useful for planning speakers, trips and pathways.</p></div>
        <div class="card"><h3>Future orientation</h3><p>A short before-and-after survey: can students picture a future, do they believe they have choices, and are they taking steps toward a path?</p></div>
      </div>
      <h3>A 30-minute monthly check-in</h3>
      <ol class="steps">
        <li>Look at participation by group. Who’s strong, who stalled?</li>
        <li>Look at top careers explored. Anything to act on, like a speaker or a trip?</li>
        <li>Share one student story from a guide.</li>
        <li>Agree on one change for next month.</li>
      </ol>
      <p>These numbers can also support your own reporting to funders and boards on career readiness and youth development outcomes.</p>
    </section>

    <section class="s" id="toolkit" data-title="Toolkit and templates">
      <div class="s-head"><p class="eyebrow"><span class="num">12</span>Toolkit</p><h2>Copy-ready templates</h2></div>
      <p>Copy any of these, adjust the wording to your program, and send. For staff meetings, use the <a href="/partner-guide/staff-deck.pdf" target="_blank" rel="noopener">staff deck (PDF)</a>. It walks through what Ambition is and how schools and programs use it, and ends with discussion questions for your team.</p>
      <div class="tpl"><div class="tpl-head"><h3>Staff announcement</h3><button class="copy" type="button" data-copy="t1">Copy</button></div>
<pre id="t1">Subject: Bringing Ambition to our students

Team,

We're adding Ambition to our program. Ambition gives students short career experiences called introships. Each one takes 8 to 10 minutes and walks them through one career, built with people who actually do the job.

Here's how it will work. We'll set aside about ten minutes at the same point in our sessions each week, and we'll set a goal for how many introships each student completes this term. Our point person will share your login and the class code.

Before we launch, please complete one introship yourself so you know what students will see. We'll walk through it together at our next staff meeting.

Thank you</pre></div>
      <div class="tpl"><div class="tpl-head"><h3>Student launch script</h3><button class="copy" type="button" data-copy="t2">Copy</button></div>
<pre id="t2">Quick question: how many jobs can you name? Most people get to about ten. There are hundreds.

Starting today, we're going to spend about ten minutes each week exploring careers on Ambition. Each one is called an introship. You'll guess what the job is really like, find out what it pays, and hear from someone who does it.

Nothing here is graded, and nothing is locked in. Saying "not for me" counts. That's how you figure out what is for you.

Log in with the class code we're sharing now. Pick any career that sounds interesting and go.</pre></div>
      <div class="tpl"><div class="tpl-head"><h3>Family note</h3><button class="copy" type="button" data-copy="t3">Copy</button></div>
<pre id="t3">Dear families,

This term, our program is using Ambition to help your student explore careers. About ten minutes at a time, students try out a career: what the work is like, what it pays, and how people get there, told by people who do the job.

One easy way to support them at home: ask which career surprised them this week. Students can also invite you to follow along in the app.

If you have questions, reach out to your student's program staff any time.</pre></div>
      <div class="tpl"><div class="tpl-head"><h3>Requirement language</h3><button class="copy" type="button" data-copy="t4">Copy</button></div>
<pre id="t4">To join our upcoming trip, complete your introships on Ambition before the deadline. Your progress shows up for staff automatically, so there's nothing to turn in.</pre></div>
    </section>

    <section class="s" id="faq" data-title="FAQ">
      <div class="s-head"><p class="eyebrow"><span class="num">13</span>FAQ</p><h2>Questions partners ask</h2></div>
      <div>
        <details class="q"><summary>What does it cost?</summary><div class="a"><p>Right now, first-year pilots are sponsored by donors, so there’s no cost to your program in year one. After that, we’ll figure out together what fits. It’s very affordable, and we will never let cost be the reason a program can’t use Ambition.</p></div></details>
        <details class="q"><summary>What devices do students need?</summary><div class="a"><p>Any laptop or Chromebook with a web browser, or a phone. During program time, school or program computers work well. Outside of it, students use their phones.</p></div></details>
        <details class="q"><summary>What ages is it for?</summary><div class="a"><p>It’s built for teens. Classes and groups can be set up for middle school through college.</p></div></details>
        <details class="q"><summary>How many careers are there?</summary><div class="a"><p>Introships cover 50 careers and growing. Many also have a full internship for students who want to go deeper.</p></div></details>
        <details class="q"><summary>Can we request careers our students care about?</summary><div class="a"><p>Yes. Share your student interest survey or tell us what your program focuses on, and Ambition builds introships for careers that are missing. Pay and education data come from the U.S. Department of Labor. Video answers come from professionals who volunteer.</p></div></details>
        <details class="q"><summary>Does it replace our curriculum or advising?</summary><div class="a"><p>No. It’s ten minutes that sit alongside what you already do, and it gives your career conversations something specific to start from.</p></div></details>
        <details class="q"><summary>Do students talk to an AI chatbot?</summary><div class="a"><p>No. There is no student-facing chatbot. AI works on the adult side, turning what students do into prompts staff can use. Career suggestions come from how students answer and what they complete.</p></div></details>
        <details class="q"><summary>What can staff see?</summary><div class="a"><p>Guides see which introships each student completed, their verdicts, the careers they lean toward, and recent activity. Admins see the same across every class, cohort or site, plus which staff are active.</p></div></details>
        <details class="q"><summary>How is student data handled?</summary><div class="a"><p>Students join with a class code. Ask your Ambition contact for the privacy terms, and we’ll walk your team through what’s collected and who sees it.</p></div></details>
        <details class="q"><summary>What if students rush through?</summary><div class="a"><p>Some will at first. The talk at the end of each session slows them down, because they know they might share a verdict. Guides can also see who is finishing fast.</p></div></details>
        <details class="q"><summary>A student says “not for me” to everything. Is that a problem?</summary><div class="a"><p>No. Ruling careers out is progress. Use the prompt in section 08: what did the ones they disliked have in common?</p></div></details>
        <details class="q"><summary>Can students use it at home?</summary><div class="a"><p>Yes. Anything they start in a session they can keep going with on their phone.</p></div></details>
      </div>
    </section>

    <section class="s" id="contact" data-title="Contact">
      <div class="contact">
        <p class="eyebrow" style="color:#F47840">Talk to us</p>
        <h2>Two ways to reach us</h2>
        <div class="grid g2">
          <div class="cbox"><h3>Partnerships and setup</h3><p>Planning, launching, custom careers and coaching. Talk to Remi Sobomehin, Founder and CEO.</p><div class="row"><span class="pill">remi@ambitionangels.org</span></div></div>
          <div class="cbox"><h3>Questions about the app</h3><p>Logins, class codes, and anything not working the way it should.</p><div class="row"><span class="pill">info@theambitionapp.com</span><span class="pill">650.735.2277</span></div></div>
        </div>
        <p>Tap any address or number to select and copy it.</p>
      </div>
    </section>

    <p class="empty" id="empty" hidden>Nothing in the guide matches that search. Try a shorter word, or email remi@ambitionangels.org and we’ll answer it.</p>
  </main>
</div>

<script>
(function(){
  var sections=[].slice.call(document.querySelectorAll('section.s'));
  var toc=document.getElementById('toc'), tocm=document.getElementById('tocm');
  sections.forEach(function(s,i){
    var n=String(i+1).padStart(2,'0');
    var li=document.createElement('li');
    li.innerHTML='<a href="#'+s.id+'" data-id="'+s.id+'"><span class="n">'+n+'</span><span>'+s.dataset.title+'</span></a>';
    toc.appendChild(li);
    var lm=document.createElement('li');
    lm.innerHTML='<a href="#'+s.id+'">'+n+' · '+s.dataset.title+'</a>';
    tocm.appendChild(lm);
  });
  tocm.addEventListener('click',function(e){ if(e.target.closest('a')) tocm.parentElement.open=false; });

  // active section
  var links={}; [].forEach.call(toc.querySelectorAll('a'),function(a){links[a.dataset.id]=a;});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ Object.keys(links).forEach(function(k){links[k].classList.toggle('on',k===e.target.id);}); } });
    },{rootMargin:'-30% 0px -60% 0px'});
    sections.forEach(function(s){io.observe(s);});
  }

  // search
  var q=document.getElementById('q'), result=document.getElementById('result'), empty=document.getElementById('empty');
  var canHL=!!(window.CSS&&CSS.highlights&&window.Highlight);
  function run(){
    var term=q.value.trim().toLowerCase(), hits=0, ranges=[];
    sections.forEach(function(s){
      var match=!term||s.textContent.toLowerCase().indexOf(term)>-1;
      if(match&&term){
        [].forEach.call(s.querySelectorAll('details'),function(d){ if(d.textContent.toLowerCase().indexOf(term)>-1) d.open=true; });
      }
      s.hidden=!match; if(match) hits++;
      if(links[s.id]) links[s.id].classList.toggle('dim',!match);
      if(match&&term&&canHL){
        var w=document.createTreeWalker(s,NodeFilter.SHOW_TEXT), node;
        while((node=w.nextNode())){
          var t=node.nodeValue.toLowerCase(), i=t.indexOf(term);
          while(i>-1){ var r=new Range(); r.setStart(node,i); r.setEnd(node,i+term.length); ranges.push(r); i=t.indexOf(term,i+term.length); }
        }
      }
    });
    if(canHL){ CSS.highlights.delete('find'); if(ranges.length) CSS.highlights.set('find',new Highlight(...ranges)); }
    result.textContent=term?(hits+' section'+(hits===1?'':'s')):'';
    empty.hidden=!(term&&hits===0);
  }
  q.addEventListener('input',run);
  q.addEventListener('keydown',function(e){ if(e.key==='Enter'){ var f=sections.find(function(s){return !s.hidden;}); if(f) f.scrollIntoView(); } if(e.key==='Escape'){ q.value=''; run(); } });
  document.addEventListener('keydown',function(e){ if(e.key==='/'&&document.activeElement!==q&&!/input|textarea/i.test(document.activeElement.tagName)){ e.preventDefault(); q.focus(); } });

  // checklist
  var boxes=[].slice.call(document.querySelectorAll('.check input')), prog=document.getElementById('prog'), KEY='aa-guide-checks';
  var saved={}; try{ saved=JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){}
  boxes.forEach(function(b){ if(saved[b.id]) b.checked=true; b.addEventListener('change',function(){ saved[b.id]=b.checked; try{localStorage.setItem(KEY,JSON.stringify(saved));}catch(e){} count(); }); });
  function count(){ var d=boxes.filter(function(b){return b.checked;}).length; prog.textContent=d+' of '+boxes.length+' done.'; }
  count();

  // copy
  [].forEach.call(document.querySelectorAll('.copy'),function(btn){
    btn.addEventListener('click',function(){
      var el=document.getElementById(btn.dataset.copy);
      function sel(){ var r=document.createRange(); r.selectNodeContents(el); var s=getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent='Selected, press Ctrl+C'; }
      try{ navigator.clipboard.writeText(el.textContent).then(function(){ btn.textContent='Copied'; setTimeout(function(){btn.textContent='Copy';},1800); },sel); }catch(e){ sel(); }
    });
  });
})();
</script>

</body>
</html>
`;

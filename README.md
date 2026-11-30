# Talk Less, Learn More

A top-down pixel RPG about the **full 0–1 map**. Three acts train judgment across research, risk-matching, and company-building. The market still grades you in real life—this game is deliberate practice.

You play a new researcher-founder in Fieldtown. Every line you say changes what you learn.

- **Act 1** lessons come from [Nielsen Norman Group](https://www.nngroup.com) articles.
- **Acts 2–3** draw on classic 0–1 practice (*The Mom Test*, *Lean Startup*, *Zero to One*, *Running Lean*, *Traction*, Paul Graham, Horowitz, Blank, *Venture Deals*).

Unofficial study game—not affiliated with NN/g or those authors.

## How it plays

- **Explore Fieldtown.** Walk with arrow keys or WASD, or drag on a touchscreen. E / Space / tap to talk.
- **Run sessions.** Pick what to say with 1–4. Silence is often an option.
  - **Openness** drops when you lead, pitch, or interrupt. At zero, they leave.
  - **Insight** rises when you hear what really happens.
  - **Bias** rises when your words end up in their mouth (score loses half a point per bias point).
  - **Debrief:** tell the team or park each note after starred customer sessions.
- **Unlock the town.** One star per step opens the next. East after Len’s paper test; south after Theo; west garage after the paid pilot.
- **Sort the wall.** Five usability components + utility.
- **Collect moves** in the journal with source links.

### Act 1 · Research loop
Kickoff → Len → Rosa → Define → Ideate → Len paper → Theo → Priya → Insight wall → Next cycle

### Act 2 · Risk shapes
Beachhead → Oren (supplier) → Kit (organizer) → Bea (hobby stall) → Sam (buyer) → Paid pilot → Nova (deep tech) → Mira (networks) → Playbook

### Act 3 · Company-building
Ship → Dana (sell) → Riley (team) → Vesper (raise) → Economics → Rosa ops → Mastery map

### Real outreach (companion agent)
The **Outreach desk** east of the lab plaza shows which value-circle stage matches your current step. The sibling Agent SDK project `fieldtown-outreach/` drafts stage-aware messages, creates **Zoom** / **Google Meet** links, prepares questions, scores call transcripts, and runs a **mastery bridge**: weekly scored calls, commitments, kill/runway, ops, witness, ship gate, plus **PMF signal loops** (usage/retention, experiments, distribution CAC, live payments). Journal → **Mastery** mirrors the gates. Same 0–1 map—live stakes still grade you.

Progress auto-saves locally. Export/load a save code from the pause menu to move devices.

## Sources

### Act 1 · Nielsen Norman Group
Usability 101, User Interviews 101, Avoid Leading Questions, Open-Ended vs Closed, Talking with Participants, First Rule of Usability, Thinking Aloud, Interview Question Mistakes, Funnel Technique, Design Thinking 101, UX Research Cheat Sheet, Problem Statements.

### Act 2 · Risk shapes
[The Mom Test](https://www.momtestbook.com/) · [The Lean Startup](https://theleanstartup.com/principles) · [Zero to One](https://www.penguinrandomhouse.com/books/234226/zero-to-one-by-peter-thiel-with-blake-masters/) · [Running Lean](https://leanstack.com/running-lean-book) · [Traction](https://tractionbook.com/)

### Act 3 · Company-building
[Do Things That Don’t Scale](https://www.paulgraham.com/ds.html) · [The Hard Thing About Hard Things](https://a16z.com/books/the-hard-thing-about-hard-things/) · [Four Steps to the Epiphany](https://steveblank.com/books-for-startup-founders/) · [Venture Deals](https://www.venturedeals.com/)

## Development

```bash
npm install
npm run dev
npm run build
npm run preview
npm test
```

Built with Phaser 3, TypeScript, and Vite. Art and audio are generated in code (`src/art/draw.ts`, `src/audio.ts`, `src/voice.ts`).

| Path | What’s there |
|---|---|
| `src/data/sessions.ts` | Play order |
| `src/data/workshops.ts` | Act 1 Mae workshops |
| `src/data/startup.ts` | Act 2 |
| `src/data/customers.ts` | Extra customer types (supplier, organizer, hobby) |
| `src/data/company.ts` | Act 3 |
| `src/data/len.ts` | Len interview + paper test |
| `src/data/claims.ts` | Tell / park debrief |
| `src/data/steps.ts` | Lifecycle steps |
| `src/data/value-circle.ts` | Full map for outreach desk + agent |
| `src/data/mastery.ts` | Mastery bridge gates (weekly loop, ledger, witness…) |
| `fieldtown-outreach/` | Meet/Zoom outreach + mastery agent |
| `src/session/` | Runner + scoring |
| `src/world/map.ts` | Fieldtown |

`?debug` exposes `window.__game` for play tests.

## Deploying

Static site. Vercel builds with `npm run build` and serves `dist/`.

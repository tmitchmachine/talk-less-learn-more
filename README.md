# Talk Less, Learn More

A top-down pixel RPG about going from **0 to 1**. Act 1 teaches you to talk to customers well (Nielsen Norman Group research practice). Act 2 covers what UX discovery alone can’t: beachhead markets, buyers vs users, paid pilots, deep-tech feasibility, and network-effect products.

You play a new researcher in Fieldtown. Start with a problem statement, discover with market vendors, define, ideate, test on paper, run usability and design-review sessions, then leave the lab to prove a company can form. Every line you say changes what you learn.

Act 1 lessons come from [Nielsen Norman Group](https://www.nngroup.com) articles. Act 2 draws on classic 0–1 startup practice (*The Mom Test*, *The Lean Startup*, *Zero to One*, *Running Lean*, *Traction*). This is an unofficial study game and is not affiliated with or endorsed by NN/g or those authors.

## How it plays

- **Explore Fieldtown.** Walk with arrow keys or WASD, or drag anywhere on a touchscreen. Press E or Space (or tap the prompt) to talk.
- **Run sessions.** Each conversation is a series of turns. Pick what to say with 1–4 or a tap. Staying silent is often one of your options.
  - **Openness:** drops when you lead, pitch or interrupt. At zero, the customer leaves.
  - **Insight:** rises when the customer tells you what really happens. Strong moves record what you heard.
  - **Bias:** rises when your words end up in their mouth. Your score loses half a point for every point of bias.
  - **Debrief:** after a starred customer session, tell the team or park each note. Only a correct call pins it.
  - **Choice timer:** 25 seconds. When it runs out, you stay quiet. You can turn the timer off in Settings.
- **Unlock the town.** Earn at least one star on each step to open the next. The east road opens after Len’s paper test; the south road after Theo; the west garage after the paid pilot.
- **Sort the wall.** In the lab, sort falling observations into the five quality components of usability (learnability, efficiency, memorability, errors, satisfaction), plus utility.
- **Collect moves.** Strong techniques you use go into your journal, with links to the source material.

### Act 1 · Research loop
Kickoff → Len → Rosa → Define → Ideate → Len paper test → Theo → Priya → Insight wall → Next cycle

### Act 2 · Full 0–1
Beachhead market → Sam (buyer) → Paid pilot with Len → Nova (deep tech) → Mira (network effects) → Playbook workshop

- **Hear every line.** Characters speak their lines out loud, each with their own voice, and their portraits lip-sync. Press the speaker button (or L) to hear a line again. In Settings you can turn voices off, change their speed, or turn on “Read everything aloud” to also hear scene notes, your own lines, coaching tips and results.

Progress saves automatically in your browser’s local storage. Use **Continue** on the title screen to pick up where you left off on this device. To move to another browser, open the pause menu (Esc) and choose **Export save code**, then **Load save code** on the other device (also available from the title screen).

## Sources

### Act 1 · Nielsen Norman Group

| Article | Used for |
|---|---|
| [Usability 101: Introduction to Usability](https://www.nngroup.com/articles/usability-101-introduction-to-usability/) | The five quality components, utility, 5-user testing, the synthesis wall |
| [User Interviews 101](https://www.nngroup.com/articles/user-interviews/) | Starting easy, rapport, probing, limits of self-report |
| [Avoid Leading Questions](https://www.nngroup.com/articles/leading-questions/) | Leading-question traps and neutral rewrites |
| [Open-Ended vs. Closed Questions](https://www.nngroup.com/articles/open-ended-questions/) | Open vs. closed questions, “did/was/is” traps |
| [Talking with Participants During a Usability Test](https://www.nngroup.com/articles/talking-to-users/) | Echo, Boomerang, Columbo, counting to 10 |
| [First Rule of Usability? Don’t Listen to Users](https://www.nngroup.com/articles/first-rule-of-usability-dont-listen-to-users/) | Watching behavior, preference vs. performance, surveys |
| [Thinking Aloud: The #1 Usability Tool](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/) | Setting up and prompting think-aloud |
| [6 Mistakes When Crafting Interview Questions](https://www.nngroup.com/articles/interview-questions-mistakes/) | Hypotheticals, compound questions, “because” questions |
| [The Funnel Technique in Qualitative User Research](https://www.nngroup.com/articles/the-funnel-technique-in-qualitative-user-research/) | Broad-to-narrow tasks and follow-ups |
| [Design Thinking 101](https://www.nngroup.com/articles/design-thinking/) | Empathize, define, ideate, prototype, test, implement |
| [UX Research Cheat Sheet](https://www.nngroup.com/articles/ux-research-cheat-sheet/) | Discover, Explore, Test, Listen methods |
| [Problem Statements in UX Discovery](https://www.nngroup.com/articles/problem-statements/) | Who / what / where / when / why; no solution in the statement |

### Act 2 · 0–1 startup practice

| Source | Used for |
|---|---|
| [The Mom Test](https://www.momtestbook.com/) | Commitments over compliments; current spend; buyer chats |
| [The Lean Startup](https://theleanstartup.com/principles) | Paid pilots, success metrics, validated learning |
| [Zero to One](https://www.penguinrandomhouse.com/books/234226/zero-to-one-by-peter-thiel-with-blake-masters/) | Deep tech / novel capability; feasibility before polish |
| [Running Lean](https://leanstack.com/running-lean-book) | Beachhead markets; problem/solution fit sequencing |
| [Traction](https://tractionbook.com/) | Distribution channels; dense cohorts for network effects |

## Development

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm test           # unit tests for progress, scoring and debrief rules
```

Built with [Phaser 3](https://phaser.io), TypeScript and Vite. There are no image or audio files:

- Every sprite, tile, tree, building and portrait is drawn in code (`src/art/draw.ts`), along with the soft light, shadow and cloud textures.
- The sound effects and music are synthesized with the Web Audio API (`src/audio.ts`).
- Spoken dialogue uses the browser's built-in speech engine (`src/voice.ts`). Each character gets a voice from the ones the device offers, plus their own pitch and pace. The music dips while someone is talking.
- The dialogue and menus are an HTML layer over the canvas (`src/ui/`), so text stays sharp and every control works with keyboard, mouse, touch and screen readers. Text is set in [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/), a typeface designed for legibility, with headings in [Outfit](https://fonts.google.com/specimen/Outfit).

| Path | What’s there |
|---|---|
| `src/data/sessions.ts` | All sessions in play order (workshops and customers) |
| `src/data/workshops.ts` | Kickoff, Define, Ideate and Next workshops with Mae |
| `src/data/startup.ts` | Act 2: Beachhead, Sam, Pilot, Nova, Mira, Playbook |
| `src/data/len.ts` | Len’s discovery interview and paper prototype test |
| `src/data/claims.ts` | Debrief notes: tell the team or park it |
| `src/data/steps.ts` | Ordered lifecycle steps and objectives |
| `src/session/` | Session runner and pure scoring rules |
| `src/data/sort.ts` | Synthesis-wall cards |
| `src/data/townsfolk.ts` | Mae’s story lines and the townsfolk |
| `src/world/map.ts` | The Fieldtown map |
| `src/scenes/` | Boot, Town, Conversation and Synthesis scenes |

Add `?debug` to the URL to expose the game object as `window.__game` for automated play tests.

## Deploying

The game is a static site. On Vercel, the Vite preset builds it with `npm run build` and serves `dist/`.

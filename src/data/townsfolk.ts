import type { SrcKey } from './sources';
import type { StepId } from './steps';
import { state } from '../state';

export interface Line { name: string; who?: string; text: string }

/** Ambient townsfolk. Each one passes on a lesson from an NN/g article. */
export const TOWNSFOLK: Record<string, { lines: string[]; src: SrcKey }> = {
  gus: {
    src: 'firstrule',
    lines: [
      'I ran a survey once. Half my customers said they’d buy more if I sold 3-D bird feeders.',
      'So I built 3-D bird feeders. Sold two.',
      'What people predict they’ll do isn’t what they do. I should have watched what they actually bought.',
    ],
  },
  ivy: {
    src: 'firstrule',
    lines: [
      'My boss put two logos in front of people and asked which one they liked.',
      'Everybody picked the spinning one. Then nobody could find the menu.',
      'People judge surface features when they haven’t tried to use the thing.',
    ],
  },
  pete: {
    src: 'u101',
    lines: [
      'Five users. That’s my advice.',
      'Test with five, fix what’s broken, test again. Small rounds find a lot of the big problems.',
      'And start early. A paper sketch is enough to watch someone try it.',
    ],
  },
  nia: {
    src: 'talking',
    lines: [
      'My teacher says when you don’t know what to say, count to ten in your head.',
      'She says people fill the quiet with the good stuff.',
    ],
  },
};

export const NOTICEBOARD: string[] = [
  'USABILITY 101 · pinned to the board',
  'Usability is how easily people can successfully complete a task using an interface.',
  'It has five quality components: Learnability, Efficiency, Memorability, Errors, and Satisfaction.',
  'Utility is a separate question: does it have the features people need? Useful = usability + utility.',
  'OUTREACH DESK · east of the lab plaza. Stage-matched Zoom / Google Meet asks via the fieldtown-outreach agent.',
  'CUSTOMER TYPES · after Beachhead: Oren (supplier, loading lane), Kit (organizer, plaza), Bea (hobby stall, south hedge)—then Sam.',
];

const WORKSHOP_STEPS: StepId[] = ['kickoff', 'define', 'ideate', 'next', 'market', 'venture', 'ship', 'runway', 'mastery'];
export const isWorkshopStep = (step: StepId | 'done') => step !== 'done' && WORKSHOP_STEPS.includes(step);

/** Mae's lines keyed by the step she is briefing. */
export function maeLines(step: StepId | 'done', rank: string): string[] {
  const migrated = state.migrated
    ? ['The lab now starts every project with a problem statement. Your stars and notes are safe.']
    : [];

  switch (step) {
    case 'kickoff': return [
      ...migrated,
      'Welcome to Fieldtown! I’m Mae. I run the research lab.',
      'You walked in with a sticky that says “an app for small businesses.” That names a solution and too many people.',
      'Before anyone talks to customers, we write the problem: who, what, where, when, and why. No feature in the sentence.',
      'Come into the lab with me. Arrow keys or WASD to walk (or drag on a touchscreen). E or Space to talk. J opens your journal.',
    ];
    case 'len': return [
      'Good. One problem, one place you can visit Saturday.',
      'Len runs a coffee stall in the market, southwest of here. He’s never used StockPot. Learn last week. Do not pitch.',
      'Go where the users are, watch, ask, and listen.',
    ];
    case 'rosa': return [
      'Len told you how the morning count fails to reach Sam.',
      'Rosa is at the taco truck in the same market. Same who, where and when. There’s no design to test today.',
      'Ask about real moments. Before you brief anyone, separate what you can stand behind from what you should park.',
    ];
    case 'define': return [
      'You have notes from two people. Time to define.',
      'Combine what you told the team. Look for a common pain. Refine the statement. Still no solution.',
    ];
    case 'ideate': return [
      'Quantity first. No idea is too far-fetched yet.',
      'Jordan from product will sit in. Keep his favorite as one sketch among several, then pick a subset for paper.',
    ];
    case 'len-paper': return [
      'Take the shared count sheet back to Len. Rough is fine.',
      'Don’t ask if he likes it. Give him this morning’s count and watch where he stalls.',
    ];
    case 'theo': return [
      'Different client, different problem statement.',
      'PawPoint’s site is already live, and the question is whether new customers can book on their own.',
      'When you can do one thing to improve a live system, run a think-aloud test. The east road is open.',
    ];
    case 'priya': return [
      'Kite has two designs and one question: which one works.',
      'Watch the same task on both, then check what people did, not what they say. The south road is open.',
    ];
    case 'wall': return [
      'Your notebook is full from this cycle and the client visits.',
      'Come into the lab. Time to sort what we learned on the wall.',
    ];
    case 'next': return [
      'Teams often return to empathize and define after a prototype is tested.',
      'Plan the next research cycle with me. Then we leave the lab playbook and cover the rest of 0–1.',
    ];
    case 'market': return [
      'Act 2. UX discovery proved the handoff fails. It did not prove you have a company.',
      'Come into the lab. Beachhead, distribution, and economics—with Jordan interrupting.',
    ];
    case 'oren': return [
      'Before you lock the beachhead, meet people who are “inventory-adjacent” and wrong for the wedge.',
      'Oren is on the loading lane—wholesale supplier. Different job than Len. Don’t paste the stall script.',
    ];
    case 'kit': return [
      'Kit runs the market charter at the plaza. Vacancy and complaints, not morning counts.',
      'Ask whether she’s a user, a channel, or a distraction. Jordan wants a city logo. Ignore that.',
    ];
    case 'bea': return [
      'Bea’s jewelry stall at the south hedge is a hobby weekend. Low stakes. Easy compliments.',
      'Learn why she is not your beachhead—then go find Sam, who actually buys for Len.',
    ];
    case 'sam': return [
      'You’ve seen supplier, organizer, and hobby stall. Now the buyer in the real handoff.',
      'Len uses the stall. Sam buys the stock. Different jobs, different yes. Map who pays. Do not pitch.',
    ];
    case 'pilot': return [
      'You know the pain and the buyer. Now ask for something expensive: money, time, or reputation.',
      'Take a real paid-pilot ask back to Len. “Would you pay?” is still banned.',
    ];
    case 'nova': return [
      'Not every 0–1 is a workflow interview. Nova’s garage is west—the road is open.',
      'Her risk is physics. Don’t force a clipboard interview on a sensor.',
    ];
    case 'mira': return [
      'Mira’s NightMarket only works if several stalls and hoppers show up together.',
      'She’s at the plaza. One-on-one wishlists won’t fill an empty board.',
    ];
    case 'venture': return [
      'You’ve seen workflow, demand, deep tech, and network-effect risks.',
      'Come into the lab. Pin which playbook fits which risk—then Act 3 builds the company.',
    ];
    case 'ship': return [
      'Act 3. Judgment without shipping is still a book club.',
      'Come into the lab. What goes in Len’s hands Monday—and what waits?',
    ];
    case 'dana': return [
      'Len was warm. Dana got the intro and has eight minutes.',
      'Flower stall in the market. Sell: diagnose, handle “we already text,” close with terms.',
      'After this, the outreach desk can draft real sales calls—same rules, live calendars.',
    ];
    case 'riley': return [
      'You need someone who can ship and sit Friday failures.',
      'Riley is by the lab. Roles before titles. Tell the ugly truth.',
    ];
    case 'vesper': return [
      'Capital is optional. Bad capital isn’t.',
      'Vesper is at Kite Bank. Traction first, stage-matched ask, walk-away clarity.',
    ];
    case 'runway': return [
      'You can sell pilots and still die.',
      'Economics napkin with me: price, cost to serve, burn, kill criteria.',
    ];
    case 'ops': return [
      'Rosa is live—and the sheet blanked at 5:40.',
      'Back to the taco truck. Own the outage. Don’t bribe with roadmap toys.',
    ];
    case 'mastery': return [
      'Last workshop. We put the whole 0–1 map on the wall.',
      'Including legal hygiene, competitive wedges, and the humility that the market still grades you.',
    ];
    case 'done':
    default: return [
      `You did it. The team calls you: ${rank}.`,
      'Act 1: talk less in research. Act 2: match playbook to risk. Act 3: ship, sell, team, money, ops.',
      'The game trained judgment. Real Fridays still grade you.',
      'When you’re ready for real customers: the outreach desk by the lab maps your stage to Zoom or Google Meet asks—same value circle, live people.',
      'Mastery isn’t three stars. Journal → Mastery tracks weekly scored calls, paid asks, kill criteria, runway, ops incidents, and witness reviews. The agent enforces the gates; Fridays still grade you.',
      'Replay any session to earn more stars. Strong moves are in your journal.',
    ];
  }
}

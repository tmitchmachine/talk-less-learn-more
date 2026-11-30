/**
 * Full 0–1 value circle: the same map Acts 1–3 teach, shaped for real
 * customer outreach and meeting scheduling (fieldtown-outreach agent).
 */
export const VALUE_CIRCLE_STAGES = [
  {
    id: 'discover',
    act: 1,
    title: 'Discover',
    purpose: 'Learn last week’s real behavior—no pitch.',
    relatedSteps: ['kickoff', 'len', 'rosa', 'define', 'ideate', 'len-paper', 'theo', 'priya', 'wall', 'next'],
    outreachGoal: 'Book a short research call to hear a recent concrete story.',
    meetingMinutes: 25,
    meetingKind: 'research' as const,
    doAsk: [
      'What happened last time the job failed?',
      'Who else was involved?',
      'What did you try instead?',
    ],
    dontAsk: [
      'Would you use our product?',
      'How much would you pay?',
      'Do you like this idea?',
    ],
  },
  {
    id: 'beachhead',
    act: 2,
    title: 'Beachhead',
    purpose: 'Pick one reachable segment and a distribution path.',
    relatedSteps: ['market', 'oren', 'kit', 'bea'],
    outreachGoal: 'Talk to people in one beachhead—confirm density and how you reach them. Contrast wrong-fit customer types.',
    meetingMinutes: 25,
    meetingKind: 'research' as const,
    doAsk: [
      'How do peers in your segment find tools today?',
      'Who else has this exact job at the same time/place?',
    ],
    dontAsk: [
      'Would the whole industry buy this?',
      'Can you intro us to anyone with a budget?',
    ],
  },
  {
    id: 'buyer',
    act: 2,
    title: 'Buyer vs user',
    purpose: 'Map who feels pain vs who signs and pays.',
    relatedSteps: ['sam'],
    outreachGoal: 'Interview the economic buyer separately from the end user.',
    meetingMinutes: 30,
    meetingKind: 'research' as const,
    doAsk: [
      'What does a bad restock week cost you in money or time?',
      'Who has to approve a new vendor?',
    ],
    dontAsk: [
      'Would your team love our UI?',
      'Can we demo next week?',
    ],
  },
  {
    id: 'commit',
    act: 2,
    title: 'Paid commitment',
    purpose: 'Ask for money, time, or reputation—not a compliment.',
    relatedSteps: ['pilot'],
    outreachGoal: 'Schedule a call to propose a concrete paid pilot with terms.',
    meetingMinutes: 30,
    meetingKind: 'pilot' as const,
    doAsk: [
      'Can we run a paid pilot for N weeks at $X with a cancel date?',
      'What has to be true for you to start Monday?',
    ],
    dontAsk: [
      'Would you pay someday?',
      'Is this interesting?',
    ],
  },
  {
    id: 'feasibility',
    act: 2,
    title: 'Deep tech / network',
    purpose: 'When risk is physics or multi-party presence, don’t force a UX script.',
    relatedSteps: ['nova', 'mira', 'venture'],
    outreachGoal: 'Book the right expert or cohort—not a generic wishlist interview.',
    meetingMinutes: 30,
    meetingKind: 'research' as const,
    doAsk: [
      'What would prove the hard part works in the real environment?',
      'Who else must show up the same week for this to matter?',
    ],
    dontAsk: [
      'Which features should we build first?',
      'Would you join if we polished the landing page?',
    ],
  },
  {
    id: 'ship',
    act: 3,
    title: 'Ship',
    purpose: 'Put the smallest real thing in someone’s hands.',
    relatedSteps: ['ship'],
    outreachGoal: 'Book a setup/handoff call so they use it this week.',
    meetingMinutes: 20,
    meetingKind: 'onboarding' as const,
    doAsk: [
      'Can we set you up before Friday open?',
      'Who else needs access the same morning?',
    ],
    dontAsk: [
      'Want a roadmap walkthrough?',
      'Can we show you the backlog?',
    ],
  },
  {
    id: 'sell',
    act: 3,
    title: 'Sell',
    purpose: 'Diagnose, handle objections, close with terms—beyond friendly pilots.',
    relatedSteps: ['dana'],
    outreachGoal: 'Book a sales call with a cold or warm prospect who was not in discovery.',
    meetingMinutes: 20,
    meetingKind: 'sales' as const,
    doAsk: [
      'What happens if the count fails this Friday?',
      'If we agree on terms today, when do we start?',
    ],
    dontAsk: [
      'Can we circle back sometime?',
      'Want a free forever plan?',
    ],
  },
  {
    id: 'team',
    act: 3,
    title: 'Team',
    purpose: 'Roles and equity honesty before titles.',
    relatedSteps: ['riley'],
    outreachGoal: 'Schedule a cofounder/hire conversation with ugly-truth roles.',
    meetingMinutes: 45,
    meetingKind: 'team' as const,
    doAsk: [
      'What will you own on Fridays when it breaks?',
      'What equity and vesting match that ownership?',
    ],
    dontAsk: [
      'Want to be Head of Synergy?',
      'Can we figure titles later?',
    ],
  },
  {
    id: 'raise',
    act: 3,
    title: 'Raise',
    purpose: 'Traction-first, stage-matched ask, walk-away clarity.',
    relatedSteps: ['vesper'],
    outreachGoal: 'Book an investor meeting only when the ask matches proof.',
    meetingMinutes: 30,
    meetingKind: 'investor' as const,
    doAsk: [
      'Here is traction and the ask for this stage—does this fit your fund?',
      'What would make this a clear no?',
    ],
    dontAsk: [
      'Want monthly hockey-stick projections?',
      'Can we keep the meeting warm with vanity metrics?',
    ],
  },
  {
    id: 'economics',
    act: 3,
    title: 'Economics',
    purpose: 'Price, cost to serve, runway, kill criteria.',
    relatedSteps: ['runway'],
    outreachGoal: 'Rarely a customer call—use internal review; if customer, clarify willingness tied to a real invoice.',
    meetingMinutes: 25,
    meetingKind: 'internal' as const,
    doAsk: [
      'What invoice amount maps to the pain you described?',
      'What evidence would kill this beachhead?',
    ],
    dontAsk: [
      'What feels fair as a price?',
      'Would you pay a lot someday?',
    ],
  },
  {
    id: 'ops',
    act: 3,
    title: 'Ops',
    purpose: 'Own breakage, support promises, churn truth.',
    relatedSteps: ['ops'],
    outreachGoal: 'Schedule a post-incident check-in after the next real open.',
    meetingMinutes: 15,
    meetingKind: 'ops' as const,
    doAsk: [
      'Did Friday open work with the workaround?',
      'What still has to be true for you to stay?',
    ],
    dontAsk: [
      'Want dark mode as an apology?',
      'Can we bribe you with a free month for silence?',
    ],
  },
  {
    id: 'map',
    act: 3,
    title: 'Full map',
    purpose: 'Hold the whole circle—and know reality still grades you.',
    relatedSteps: ['mastery'],
    outreachGoal: 'Pick the stage that matches today’s risk, then book that call.',
    meetingMinutes: 25,
    meetingKind: 'research' as const,
    doAsk: [
      'Which risk is live this week: discovery, beachhead, pay, ship, sell, team, money, or ops?',
    ],
    dontAsk: [
      'Can we do a generic intro call about everything?',
    ],
  },
] as const;

export type ValueStageId = (typeof VALUE_CIRCLE_STAGES)[number]['id'];

export function stageById(id: string) {
  return VALUE_CIRCLE_STAGES.find((s) => s.id === id);
}

export function stageForStep(step: string) {
  return VALUE_CIRCLE_STAGES.find((s) => (s.relatedSteps as readonly string[]).includes(step));
}

/** Short lines for the in-game Outreach desk. */
export function outreachDeskLines(step: string): string[] {
  const stage = stageForStep(step) ?? VALUE_CIRCLE_STAGES[0];
  return [
    'OUTREACH DESK · Fieldtown value circle',
    `Current map position: ${stage.title} (Act ${stage.act}). ${stage.purpose}`,
    `Call goal: ${stage.outreachGoal}`,
    `Suggested length: ${stage.meetingMinutes} minutes · kind: ${stage.meetingKind}.`,
    `Ask about: ${stage.doAsk[0]}`,
    `Never ask: ${stage.dontAsk[0]}`,
    'Real Zoom / Google Meet scheduling lives in the fieldtown-outreach agent. Use the stage id when you draft outreach so the ask matches the circle.',
    'After calls: prepare questions → transcript → auto-notes → value score. Mastery bridge adds weekly call quotas, commitment ledger, kill criteria, runway, ops, witness—and post-ship PMF signals (usage/retention, experiments, distribution CAC, live payments).',
    'Open Journal → Mastery for the practice checklist. Stars train judgment; the bridge grades live stakes.',
  ];
}

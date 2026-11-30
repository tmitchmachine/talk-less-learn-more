export const STEPS = [
  // Act 1 · UX discovery & usability (NN/g)
  'kickoff',
  'len',
  'rosa',
  'define',
  'ideate',
  'len-paper',
  'theo',
  'priya',
  'wall',
  'next',
  // Act 2 · Risk shapes: market, customer types, buyer, pay, deep tech, network effects
  'market',
  'oren',
  'kit',
  'bea',
  'sam',
  'pilot',
  'nova',
  'mira',
  'venture',
  // Act 3 · Company-building: ship, sell, team, raise, economics, ops
  'ship',
  'dana',
  'riley',
  'vesper',
  'runway',
  'ops',
  'mastery',
] as const;

export type StepId = (typeof STEPS)[number];

export const OBJECTIVE: Record<StepId, string> = {
  kickoff: 'Write the problem statement with Mae.',
  len: "Visit Len's coffee stall at the market (southwest).",
  rosa: 'Interview Rosa at the taco truck, in the same market.',
  define: 'Define the problem with Mae.',
  ideate: 'Sketch ideas with Mae and Jordan.',
  'len-paper': 'Take the paper sheet back to Len.',
  theo: 'Test with Theo at the vet clinic (east).',
  priya: 'Meet Priya at Kite Bank (southeast).',
  wall: 'Sort the insight wall in the lab.',
  next: 'Plan the next research cycle with Mae.',
  market: 'Choose a beachhead market with Mae and Jordan.',
  oren: 'Interview Oren, the wholesale supplier (loading lane).',
  kit: 'Interview Kit, the market organizer (plaza).',
  bea: 'Interview Bea, the weekend hobby jewelry stall (south hedge).',
  sam: 'Interview Sam, who buys supplies for Len.',
  pilot: 'Ask Len for a real paid pilot, not a maybe.',
  nova: 'Meet Nova at the west garage (deep tech).',
  mira: 'Meet Mira at the plaza (network-effect product).',
  venture: 'Pick the right 0–1 playbook with Mae.',
  ship: 'Decide what to ship Monday with Mae.',
  dana: 'Sell to Dana at the flower stall (market).',
  riley: 'Talk team and equity with Riley in the lab.',
  vesper: 'Meet Vesper at Kite Bank about fundraising.',
  runway: 'Do the economics napkin with Mae.',
  ops: 'Handle Rosa’s live outage at the taco truck.',
  mastery: 'Assemble the full 0–1 map with Mae.',
};

export const KICKOFF_STATEMENT =
  'Stall and truck owners at the Saturday market run out of supplies or over-order, even though they count every morning before opening. Most who tried StockPot went back to paper. Each miss costs them a rush or a crate of stock. We don’t know why yet.';

export const DEFINED_STATEMENT =
  'Stall and truck owners at the Saturday market write down their morning count, but it doesn’t reach the person who restocks or closes in time. The count lives in one place, on a whiteboard, a clipboard, or one phone, and that person isn’t there when it’s written. Len lost a rush to an empty lid sleeve. Rosa went back to paper so her cousin can read it.';

/** Methods the cheat sheet lists that this cycle doesn’t play. */
export const OTHER_CYCLE_METHODS =
  'Methods for another cycle: diary studies (Discover), card sorting (Explore), benchmark testing (Test).';

/** Act 2 reminder shown in the journal. */
export const ACT2_METHODS =
  'Act 2 covers what UX discovery alone can’t: beachhead markets, contrasting customer types (supplier, organizer, hobby vs operator/buyer), distribution, paid commitments, deep-tech feasibility, and network-effect products that need a live cohort.';

/** Act 3 reminder shown in the journal. */
export const ACT3_METHODS =
  'Act 3 covers company-building: shipping the smallest real thing, selling beyond friendly pilots, hiring/cofounding honestly, fundraising without theater, unit economics and runway, live operations, plus legal hygiene and competitive wedges.';

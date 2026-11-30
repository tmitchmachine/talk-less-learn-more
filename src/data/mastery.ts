/**
 * Real-stakes mastery bridge: what the game teaches must be practiced with
 * live calls, commitments, kill criteria, ops, and external witnesses.
 * Mirrors fieldtown-outreach/bot/lib/mastery.ts
 */

export const MASTERY_DEFAULTS = {
  /** Scored real calls required per ISO week. */
  minScoredCallsPerWeek: 3,
  /** Discover/research scored calls before ship-gate forces a later stage. */
  researchCallsBeforeGate: 5,
  /** Peer/advisor reviews of call debriefs required. */
  witnessCallReviewsNeeded: 2,
  /** Peer/advisor reviews of a sales close attempt required. */
  witnessSalesReviewsNeeded: 1,
} as const;

export const STAGE_ORDER = [
  'discover',
  'beachhead',
  'buyer',
  'commit',
  'feasibility',
  'ship',
  'sell',
  'team',
  'raise',
  'economics',
  'ops',
  'map',
] as const;

export type MasteryStageId = (typeof STAGE_ORDER)[number];

export type CommitmentKind = 'money' | 'time' | 'reputation';

export interface Commitment {
  id: string;
  at: string;
  kind: CommitmentKind;
  status: 'asked' | 'won' | 'lost';
  contactName: string;
  detail: string;
  amount?: string;
}

export interface KillCriteria {
  beachhead: string;
  metric: string;
  deadline: string;
  writtenAt: string;
}

export interface RunwayNapkin {
  cash: number;
  monthlyBurn: number;
  updatedAt: string;
  note?: string;
}

export interface IncidentNote {
  id: string;
  at: string;
  severity: 'sev1' | 'sev2' | 'sev3';
  summary: string;
  workaround: string;
  fix: string;
  checkInAt: string;
}

export interface WitnessReview {
  id: string;
  at: string;
  kind: 'call_debrief' | 'sales_close';
  reviewer: string;
  subject: string;
  verdict: 'pass' | 'revise';
  notes: string;
}

export interface ScoredCallRef {
  id: string;
  at: string;
  stageId: string;
  contactName: string;
  valueScore: number;
  valueLabel: string;
}

export interface MasteryState {
  scoredCalls: ScoredCallRef[];
  commitments: Commitment[];
  killCriteria: KillCriteria | null;
  runway: RunwayNapkin | null;
  incidents: IncidentNote[];
  witnessReviews: WitnessReview[];
  liveCustomer: boolean;
  /** Paid-ask streak (consecutive weeks with ≥1 money ask). */
  paidAskWeeks: string[];
  /** Learned-Friday streak (weeks with ≥1 scored call + notes). */
  learnedFridayWeeks: string[];
}

export function blankMastery(): MasteryState {
  return {
    scoredCalls: [],
    commitments: [],
    killCriteria: null,
    runway: null,
    incidents: [],
    witnessReviews: [],
    liveCustomer: false,
    paidAskWeeks: [],
    learnedFridayWeeks: [],
  };
}

export function isoWeekKey(d = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function runwayMonths(r: RunwayNapkin | null): number | null {
  if (!r || r.monthlyBurn <= 0) return null;
  return Math.round((r.cash / r.monthlyBurn) * 10) / 10;
}

export function callsInWeek(m: MasteryState, week = isoWeekKey()): ScoredCallRef[] {
  return m.scoredCalls.filter((c) => isoWeekKey(new Date(c.at)) === week);
}

export function researchCallCount(m: MasteryState): number {
  return m.scoredCalls.filter((c) =>
    ['discover', 'beachhead', 'buyer'].includes(c.stageId),
  ).length;
}

export function witnessProgress(m: MasteryState) {
  const call = m.witnessReviews.filter((w) => w.kind === 'call_debrief' && w.verdict === 'pass').length;
  const sales = m.witnessReviews.filter((w) => w.kind === 'sales_close' && w.verdict === 'pass').length;
  return {
    callPasses: call,
    salesPasses: sales,
    callNeeded: MASTERY_DEFAULTS.witnessCallReviewsNeeded,
    salesNeeded: MASTERY_DEFAULTS.witnessSalesReviewsNeeded,
    complete:
      call >= MASTERY_DEFAULTS.witnessCallReviewsNeeded &&
      sales >= MASTERY_DEFAULTS.witnessSalesReviewsNeeded,
  };
}

export function killOverdue(m: MasteryState, now = new Date()): boolean {
  if (!m.killCriteria?.deadline) return false;
  return new Date(m.killCriteria.deadline).getTime() < now.getTime();
}

export type GateFinding = {
  id: string;
  severity: 'block' | 'warn' | 'ok';
  title: string;
  detail: string;
};

export function evaluateGates(
  m: MasteryState,
  currentStage: string,
  now = new Date(),
): GateFinding[] {
  const week = isoWeekKey(now);
  const weekly = callsInWeek(m, week);
  const findings: GateFinding[] = [];

  findings.push({
    id: 'weekly_calls',
    severity: weekly.length >= MASTERY_DEFAULTS.minScoredCallsPerWeek ? 'ok' : 'warn',
    title: 'Live cohort loop',
    detail: `${weekly.length}/${MASTERY_DEFAULTS.minScoredCallsPerWeek} scored calls this week (${week}). Only transcript + analyze_call counts.`,
  });

  const research = researchCallCount(m);
  const stageIdx = STAGE_ORDER.indexOf(currentStage as MasteryStageId);
  const stuckInResearch =
    research >= MASTERY_DEFAULTS.researchCallsBeforeGate &&
    (stageIdx < 0 || stageIdx <= STAGE_ORDER.indexOf('buyer'));
  findings.push({
    id: 'ship_gate',
    severity: stuckInResearch ? 'block' : 'ok',
    title: 'Ship gate',
    detail: stuckInResearch
      ? `${research} research-stage scored calls. Advance to commit/ship/sell—discover forever is not mastery.`
      : `Research scored calls: ${research}. Gate trips after ${MASTERY_DEFAULTS.researchCallsBeforeGate} while still in discover→buyer.`,
  });

  if (!m.killCriteria) {
    findings.push({
      id: 'kill_criteria',
      severity: 'warn',
      title: 'Kill criteria',
      detail: 'Write a beachhead kill line and deadline before raising or scaling outreach.',
    });
  } else if (killOverdue(m, now)) {
    findings.push({
      id: 'kill_overdue',
      severity: 'block',
      title: 'Kill criteria overdue',
      detail: `Deadline ${m.killCriteria.deadline} passed (“${m.killCriteria.metric}”). Stop vanity outreach—revisit beachhead or kill.`,
    });
  } else {
    findings.push({
      id: 'kill_criteria',
      severity: 'ok',
      title: 'Kill criteria',
      detail: `${m.killCriteria.metric} by ${m.killCriteria.deadline} · ${m.killCriteria.beachhead}`,
    });
  }

  const months = runwayMonths(m.runway);
  if (!m.runway) {
    findings.push({
      id: 'runway',
      severity: 'warn',
      title: 'Runway napkin',
      detail: 'Set cash + monthly burn. Vision does not pay rent.',
    });
  } else {
    findings.push({
      id: 'runway',
      severity: months != null && months < 3 ? 'warn' : 'ok',
      title: 'Runway napkin',
      detail: `~${months ?? '?'} months (${m.runway.cash} cash / ${m.runway.monthlyBurn} burn).`,
    });
  }

  if (m.liveCustomer && m.incidents.length === 0) {
    findings.push({
      id: 'ops_oncall',
      severity: 'block',
      title: 'Ops on-call',
      detail: 'You marked a live customer. Log at least one incident drill (severity → workaround → fix → check-in).',
    });
  } else if (m.incidents.length) {
    findings.push({
      id: 'ops_oncall',
      severity: 'ok',
      title: 'Ops on-call',
      detail: `${m.incidents.length} incident note(s) on file.`,
    });
  } else {
    findings.push({
      id: 'ops_oncall',
      severity: 'ok',
      title: 'Ops on-call',
      detail: 'No live customer yet—ops gate idle.',
    });
  }

  const w = witnessProgress(m);
  findings.push({
    id: 'witness',
    severity: w.complete ? 'ok' : 'warn',
    title: 'External witness',
    detail: `Call debriefs ${w.callPasses}/${w.callNeeded} pass · sales closes ${w.salesPasses}/${w.salesNeeded} pass.`,
  });

  const asks = m.commitments.filter((c) => c.kind === 'money').length;
  const won = m.commitments.filter((c) => c.kind === 'money' && c.status === 'won').length;
  findings.push({
    id: 'commitments',
    severity: asks === 0 ? 'warn' : 'ok',
    title: 'Commitment ledger',
    detail: `${asks} money asks · ${won} won · ${m.commitments.length} total (money/time/reputation).`,
  });

  findings.push({
    id: 'streaks',
    severity: 'ok',
    title: 'Streaks',
    detail: `Learned Fridays: ${m.learnedFridayWeeks.length} week(s) · Paid asks: ${m.paidAskWeeks.length} week(s).`,
  });

  return findings;
}

/** Short copy for the in-game Outreach / mastery desk. */
export function masteryDeskLines(m: MasteryState, stageId: string): string[] {
  const gates = evaluateGates(m, stageId);
  const blocks = gates.filter((g) => g.severity === 'block');
  const warns = gates.filter((g) => g.severity === 'warn');
  return [
    'MASTERY BRIDGE · real stakes, not stars',
    `This week: ${callsInWeek(m).length}/${MASTERY_DEFAULTS.minScoredCallsPerWeek} scored live calls (transcript + notes required).`,
    `Commitments: ${m.commitments.filter((c) => c.status === 'won').length} won · Kill criteria: ${m.killCriteria ? 'set' : 'missing'} · Runway: ${runwayMonths(m.runway) ?? 'unset'} mo.`,
    `Witness: ${witnessProgress(m).callPasses}/${MASTERY_DEFAULTS.witnessCallReviewsNeeded} call + ${witnessProgress(m).salesPasses}/${MASTERY_DEFAULTS.witnessSalesReviewsNeeded} sales passes.`,
    blocks.length
      ? `Blocked: ${blocks.map((b) => b.title).join('; ')}`
      : warns.length
        ? `Watch: ${warns.map((w) => w.title).join('; ')}`
        : 'No hard blocks—keep the weekly loop and ledger honest.',
    'The fieldtown-outreach agent owns the live ledger. The game trains judgment; these gates grade reality.',
  ];
}

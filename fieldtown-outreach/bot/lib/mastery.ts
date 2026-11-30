/**
 * Mirrors src/data/mastery.ts — keep in sync.
 * Durable mastery board for live 0–1 practice (not game stars).
 */


export const MASTERY_DEFAULTS = {
  minScoredCallsPerWeek: 3,
  researchCallsBeforeGate: 5,
  witnessCallReviewsNeeded: 2,
  witnessSalesReviewsNeeded: 1,
  /** Days without a usage snapshot after going live before warn/block. */
  usageStaleDays: 14,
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

export type Commitment = {
  id: string;
  at: string;
  kind: CommitmentKind;
  status: 'asked' | 'won' | 'lost';
  contactName: string;
  detail: string;
  amount?: string;
};

export type KillCriteria = {
  beachhead: string;
  metric: string;
  deadline: string;
  writtenAt: string;
};

export type RunwayNapkin = {
  cash: number;
  monthlyBurn: number;
  updatedAt: string;
  note?: string;
};

export type IncidentNote = {
  id: string;
  at: string;
  severity: 'sev1' | 'sev2' | 'sev3';
  summary: string;
  workaround: string;
  fix: string;
  checkInAt: string;
};

export type WitnessReview = {
  id: string;
  at: string;
  kind: 'call_debrief' | 'sales_close';
  reviewer: string;
  subject: string;
  verdict: 'pass' | 'revise';
  notes: string;
};

export type ScoredCallRef = {
  id: string;
  at: string;
  stageId: string;
  contactName: string;
  valueScore: number;
  valueLabel: string;
  callId?: string;
};

/** Behavior signal after ship — not interview opinions. */
export type UsageSnapshot = {
  id: string;
  at: string;
  cohortLabel: string;
  signedUp: number;
  activated: number;
  returnedWeek1: number;
  churned: number;
  churnReasons: string[];
  note?: string;
};

/** Hypothesis → metric → sample → keep/kill. */
export type Experiment = {
  id: string;
  at: string;
  hypothesis: string;
  metric: string;
  sampleSizeTarget: number;
  sampleSizeActual: number;
  status: 'running' | 'keep' | 'kill' | 'inconclusive';
  outcomeNote?: string;
  decidedAt?: string;
};

/** One channel at a time — spend, responses, customers → CAC. */
export type DistributionTest = {
  id: string;
  at: string;
  channel: string;
  spend: number;
  responses: number;
  customers: number;
  status: 'running' | 'done';
  note?: string;
};

/** Live pricing / payment outcomes tied to the ledger. */
export type PaymentEvent = {
  id: string;
  at: string;
  contactName: string;
  kind: 'invoice_sent' | 'checkout_started' | 'paid' | 'failed' | 'refunded';
  amount: number;
  currency: string;
  detail?: string;
};

export type MasteryState = {
  scoredCalls: ScoredCallRef[];
  commitments: Commitment[];
  killCriteria: KillCriteria | null;
  runway: RunwayNapkin | null;
  incidents: IncidentNote[];
  witnessReviews: WitnessReview[];
  liveCustomer: boolean;
  paidAskWeeks: string[];
  learnedFridayWeeks: string[];
  usageSnapshots: UsageSnapshot[];
  experiments: Experiment[];
  distributionTests: DistributionTest[];
  payments: PaymentEvent[];
};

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
    usageSnapshots: [],
    experiments: [],
    distributionTests: [],
    payments: [],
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

export function cac(d: DistributionTest): number | null {
  if (d.customers <= 0) return null;
  return Math.round((d.spend / d.customers) * 100) / 100;
}

export function activationRate(u: UsageSnapshot): number | null {
  if (u.signedUp <= 0) return null;
  return Math.round((u.activated / u.signedUp) * 1000) / 10;
}

export function week1ReturnRate(u: UsageSnapshot): number | null {
  if (u.activated <= 0) return null;
  return Math.round((u.returnedWeek1 / u.activated) * 1000) / 10;
}

function postShip(stage: string): boolean {
  const idx = STAGE_ORDER.indexOf(stage as MasteryStageId);
  return idx >= STAGE_ORDER.indexOf('ship') || stage === 'map';
}

export function latestUsage(m: MasteryState): UsageSnapshot | null {
  return m.usageSnapshots[0] ?? null;
}

export function usageStale(m: MasteryState, now = new Date()): boolean {
  const u = latestUsage(m);
  if (!u) return true;
  const age = now.getTime() - new Date(u.at).getTime();
  return age > MASTERY_DEFAULTS.usageStaleDays * 86400000;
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

  // --- Post-ship PMF signal loops ---
  const needUsage = m.liveCustomer || postShip(currentStage) || won > 0;
  if (!needUsage) {
    findings.push({
      id: 'usage',
      severity: 'ok',
      title: 'Usage / retention',
      detail: 'Idle until you ship or win a paying user—then log activation & week-1 return.',
    });
  } else if (!m.usageSnapshots.length) {
    findings.push({
      id: 'usage',
      severity: m.liveCustomer ? 'block' : 'warn',
      title: 'Usage / retention',
      detail: 'No usage snapshot. Log signed-up, activated, week-1 return, churn reasons—behavior beats interviews.',
    });
  } else if (usageStale(m, now)) {
    const u = latestUsage(m)!;
    findings.push({
      id: 'usage',
      severity: 'warn',
      title: 'Usage / retention',
      detail: `Latest snapshot ${u.at.slice(0, 10)} is stale (>${MASTERY_DEFAULTS.usageStaleDays}d). Act ${activationRate(u) ?? '?'}% · W1 ${week1ReturnRate(u) ?? '?'}%.`,
    });
  } else {
    const u = latestUsage(m)!;
    findings.push({
      id: 'usage',
      severity: 'ok',
      title: 'Usage / retention',
      detail: `${u.cohortLabel}: act ${activationRate(u) ?? '?'}% · W1 return ${week1ReturnRate(u) ?? '?'}% · churned ${u.churned}.`,
    });
  }

  const needExp = postShip(currentStage) || research >= 3 || m.liveCustomer;
  const decided = m.experiments.filter((e) => e.status !== 'running');
  if (!needExp) {
    findings.push({
      id: 'experiments',
      severity: 'ok',
      title: 'Experiment registry',
      detail: 'Idle early—after research depth or ship, run hypothesis → metric → keep/kill.',
    });
  } else if (!m.experiments.length) {
    findings.push({
      id: 'experiments',
      severity: 'warn',
      title: 'Experiment registry',
      detail: 'No experiments logged. Register one hypothesis with a leading metric and sample size.',
    });
  } else if (!decided.length) {
    findings.push({
      id: 'experiments',
      severity: 'warn',
      title: 'Experiment registry',
      detail: `${m.experiments.length} running, 0 decided. Kill or keep with evidence—don’t accumulate eternal tests.`,
    });
  } else {
    findings.push({
      id: 'experiments',
      severity: 'ok',
      title: 'Experiment registry',
      detail: `${m.experiments.length} total · ${decided.length} decided (keep/kill/inconclusive).`,
    });
  }

  const needDist =
    postShip(currentStage) ||
    stageIdx >= STAGE_ORDER.indexOf('beachhead') ||
    asks > 0;
  if (!needDist && stageIdx < STAGE_ORDER.indexOf('beachhead')) {
    findings.push({
      id: 'distribution',
      severity: 'ok',
      title: 'Distribution test',
      detail: 'Idle until beachhead—then one channel, spend, responses, customers.',
    });
  } else if (!m.distributionTests.length) {
    findings.push({
      id: 'distribution',
      severity: 'warn',
      title: 'Distribution test',
      detail: 'No channel test. Pick one channel; log spend, responses, customers (CAC).',
    });
  } else {
    const last = m.distributionTests[0]!;
    const c = cac(last);
    findings.push({
      id: 'distribution',
      severity: 'ok',
      title: 'Distribution test',
      detail: `${last.channel}: $${last.spend} → ${last.responses} responses → ${last.customers} customers${c != null ? ` · CAC $${c}` : ''}.`,
    });
  }

  const paid = m.payments.filter((p) => p.kind === 'paid').length;
  if (asks === 0 && paid === 0) {
    findings.push({
      id: 'pricing',
      severity: 'ok',
      title: 'Live pricing / payments',
      detail: 'Idle until money asks—then invoice/checkout outcomes on the ledger.',
    });
  } else if (asks > 0 && m.payments.length === 0) {
    findings.push({
      id: 'pricing',
      severity: 'warn',
      title: 'Live pricing / payments',
      detail: `${asks} money ask(s) but no invoice/checkout/paid events. Log payment outcomes.`,
    });
  } else {
    const revenue = m.payments
      .filter((p) => p.kind === 'paid')
      .reduce((s, p) => s + p.amount, 0);
    findings.push({
      id: 'pricing',
      severity: paid > 0 ? 'ok' : 'warn',
      title: 'Live pricing / payments',
      detail: `${m.payments.length} payment event(s) · ${paid} paid · ~${revenue} collected.`,
    });
  }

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
  const u = latestUsage(m);
  return [
    'MASTERY BRIDGE · real stakes, not stars',
    `This week: ${callsInWeek(m).length}/${MASTERY_DEFAULTS.minScoredCallsPerWeek} scored live calls (transcript + notes required).`,
    `Commitments: ${m.commitments.filter((c) => c.status === 'won').length} won · Kill: ${m.killCriteria ? 'set' : 'missing'} · Runway: ${runwayMonths(m.runway) ?? 'unset'} mo.`,
    `Signal loops: usage ${m.usageSnapshots.length} · experiments ${m.experiments.length} · channels ${m.distributionTests.length} · payments ${m.payments.length}${u ? ` · act ${activationRate(u) ?? '?'}%` : ''}.`,
    `Witness: ${witnessProgress(m).callPasses}/${MASTERY_DEFAULTS.witnessCallReviewsNeeded} call + ${witnessProgress(m).salesPasses}/${MASTERY_DEFAULTS.witnessSalesReviewsNeeded} sales.`,
    blocks.length
      ? `Blocked: ${blocks.map((b) => b.title).join('; ')}`
      : warns.length
        ? `Watch: ${warns.map((w) => w.title).join('; ')}`
        : 'No hard blocks—keep weekly calls and product signals honest.',
    'The fieldtown-outreach agent owns the live ledger. Conversations + usage + experiments + channels + payments.',
  ];
}

export const MASTERY_KEY = "founder:mastery";
export const MASTERY_FILE = "mastery/board.json";

export function canAdvanceToStage(
  m: MasteryState,
  fromStage: string,
  toStage: string,
): { ok: boolean; reason: string } {
  if (killOverdue(m)) {
    return {
      ok: false,
      reason:
        "Kill criteria overdue—resolve beachhead before changing stage for more outreach.",
    };
  }
  const toIdx = STAGE_ORDER.indexOf(toStage as MasteryStageId);
  const fromIdx = STAGE_ORDER.indexOf(fromStage as MasteryStageId);
  const research = researchCallCount(m);
  if (
    research >= MASTERY_DEFAULTS.researchCallsBeforeGate &&
    toIdx >= 0 &&
    toIdx <= STAGE_ORDER.indexOf('buyer') &&
    (fromIdx < 0 || fromIdx <= STAGE_ORDER.indexOf('buyer'))
  ) {
    return {
      ok: false,
      reason: `Ship gate: ${research} research scored calls already. Move to commit, ship, or sell—not another discover loop.`,
    };
  }
  return { ok: true, reason: "ok" };
}

export function recordScoredCall(
  m: MasteryState,
  entry: Omit<ScoredCallRef, "id" | "at"> & { id?: string; at?: string },
): MasteryState {
  const at = entry.at ?? new Date().toISOString();
  const week = isoWeekKey(new Date(at));
  const scoredCalls = [
    {
      id: entry.id ?? `sc-${Date.now()}`,
      at,
      stageId: entry.stageId,
      contactName: entry.contactName,
      valueScore: entry.valueScore,
      valueLabel: entry.valueLabel,
      callId: entry.callId,
    },
    ...m.scoredCalls,
  ].slice(0, 500);
  const learnedFridayWeeks = m.learnedFridayWeeks.includes(week)
    ? m.learnedFridayWeeks
    : [week, ...m.learnedFridayWeeks].slice(0, 104);
  return { ...m, scoredCalls, learnedFridayWeeks };
}

export function touchPaidAskWeek(m: MasteryState, at = new Date()): MasteryState {
  const week = isoWeekKey(at);
  if (m.paidAskWeeks.includes(week)) return m;
  return {
    ...m,
    paidAskWeeks: [week, ...m.paidAskWeeks].slice(0, 104),
  };
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

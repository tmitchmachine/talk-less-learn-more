import { stageById, VALUE_CIRCLE_STAGES } from "./value-circle.js";

export const CALLS_INDEX_KEY = "founder:callsIndex";
export const callKey = (id: string) => `founder:call:${id}`;
/** Durable file path (deployment-scoped) so call state survives new sessions. */
export const callFile = (id: string) => `calls/${id}/session.json`;
export const CALLS_INDEX_FILE = "calls/index.json";

export type CallSession = {
  id: string;
  createdAt: string;
  updatedAt: string;
  contactName: string;
  contactRole: string | null;
  companyOrPlace: string | null;
  stageId: string;
  meetingProvider: "google_meet" | "zoom" | "other" | null;
  joinUrl: string | null;
  meetingExternalId: string | null;
  preparedQuestions: string[];
  listeningGoals: string[];
  avoid: string[];
  transcript: string | null;
  transcriptSource: string | null;
  debrief: CallDebrief | null;
};

export type CallDebrief = {
  analyzedAt: string;
  valueScore: number;
  valueLabel: "high" | "medium" | "low";
  talkShareFounderPct: number | null;
  questionCoverage: {
    question: string;
    covered: boolean;
    evidence: string | null;
  }[];
  autoNotes: {
    summary: string;
    facts: string[];
    quotes: string[];
    commitments: string[];
    openLoops: string[];
  };
  feedback: string[];
  redFlags: string[];
  followUpQuestions: string[];
};

const PITCH_PATTERNS = [
  /would you (use|buy|pay)/i,
  /how much would you/i,
  /do you (like|love) (this|our|the idea)/i,
  /\bour (product|app|platform|solution)\b/i,
  /\blet me (show|demo|pitch)\b/i,
  /\bfeature(?:s)? (?:we|you'll|you will)\b/i,
  /\bcircle back\b/i,
];

const INSIGHT_PATTERNS = [
  /\blast (week|friday|saturday|month|time|night|morning)\b/i,
  /\b(?:\$|usd)\s?\d/i,
  /\b\d+\s?(minutes?|hours?|days?|weeks?|crates?|orders?)\b/i,
  /\b(?:we|i|they) (?:tried|failed|lost|switched|stopped|went back)\b/i,
  /\b(?:my|our) (?:cousin|buyer|boss|vendor|supplier)\b/i,
];

/** Strip VTT/SRT timestamps into plain dialogue lines. */
export function normalizeTranscript(raw: string): string {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (/^WEBVTT/i.test(t)) continue;
    if (/^\d+$/.test(t)) continue;
    if (/^\d{2}:\d{2}/.test(t)) continue;
    if (/^NOTE\b/i.test(t)) continue;
    out.push(t);
  }
  return out.join("\n");
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
}

function keywords(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !["what", "when", "where", "which", "would", "could", "about", "their", "your", "this", "that", "with", "from", "have", "does"].includes(w));
}

function evidenceFor(question: string, transcript: string): string | null {
  const keys = keywords(question);
  if (!keys.length) return null;
  const hits = sentences(transcript).filter((s) => {
    const low = s.toLowerCase();
    const matched = keys.filter((k) => low.includes(k)).length;
    return matched >= Math.min(2, keys.length);
  });
  return hits[0]?.slice(0, 220) ?? null;
}

function talkShare(transcript: string): number | null {
  const founder = (transcript.match(/^(?:you|founder|me|host|interviewer)\s*:/gim) ?? []).length;
  const other = (transcript.match(/^(?!you|founder|me|host|interviewer)[A-Za-z][\w.-]*\s*:/gim) ?? []).length;
  const total = founder + other;
  if (total < 4) return null;
  return Math.round((founder / total) * 100);
}

export function buildPreparedBrief(input: {
  stageId: string;
  contactName: string;
  contactRole?: string | null;
  companyOrPlace?: string | null;
  hook?: string | null;
}) {
  const stage = stageById(input.stageId) ?? VALUE_CIRCLE_STAGES[0];
  const preparedQuestions = [
    ...stage.doAsk,
    `What happened the most recent time this job failed for ${input.contactName}?`,
    "Who else was in the room or on the thread when it broke?",
  ].slice(0, 6);

  const listeningGoals = [
    stage.outreachGoal,
    "Prefer specific past stories over opinions.",
    "Capture cost in time, money, or reputation when they offer it.",
    `Stay inside ${stage.title}: ${stage.purpose}`,
  ];

  return {
    stage,
    preparedQuestions,
    listeningGoals,
    avoid: [...stage.dontAsk],
    opener: input.hook
      ? `Thanks for making time. I wanted to understand ${input.hook}—start wherever is easiest.`
      : `Thanks for making time. Walk me through the last time ${stage.meetingKind === "sales" ? "the count (or equivalent job) failed" : "this job went wrong"}.`,
  };
}

export function analyzeTranscript(opts: {
  transcript: string;
  stageId: string;
  preparedQuestions: string[];
  avoid: string[];
  contactName: string;
}): CallDebrief {
  const stage = stageById(opts.stageId) ?? VALUE_CIRCLE_STAGES[0];
  const text = normalizeTranscript(opts.transcript);
  const lower = text.toLowerCase();
  const bits = sentences(text);

  const questionCoverage = opts.preparedQuestions.map((question) => {
    const evidence = evidenceFor(question, text);
    return { question, covered: Boolean(evidence), evidence };
  });
  const coveredN = questionCoverage.filter((q) => q.covered).length;
  const coveragePct =
    questionCoverage.length === 0
      ? 0
      : Math.round((coveredN / questionCoverage.length) * 100);

  const redFlags: string[] = [];
  for (const p of PITCH_PATTERNS) {
    if (p.test(text)) redFlags.push(`Pitch/leading pattern detected: ${p.source}`);
  }
  for (const banned of opts.avoid) {
    const keys = keywords(banned);
    if (keys.length && keys.every((k) => lower.includes(k))) {
      redFlags.push(`Banned ask pattern may have appeared: “${banned}”`);
    }
  }

  const insightLines = bits.filter((s) => INSIGHT_PATTERNS.some((p) => p.test(s)));
  const quoteCandidates = bits
    .filter((s) => s.length < 180 && /(?:i|we|my)\b/i.test(s))
    .slice(0, 5);

  const commitments = bits.filter((s) =>
    /\b(?:i(?:'| a)?ll|we(?:'| wi)?ll|can (?:do|start|pay|sign)|let'?s (?:do|start)|next (?:friday|week|monday))\b/i.test(
      s,
    ),
  ).slice(0, 5);

  const openLoops = bits
    .filter((s) => /\b(?:not sure|don'?t know|need to check|maybe|might)\b/i.test(s))
    .slice(0, 4);

  const talkShareFounderPct = talkShare(text);
  if (talkShareFounderPct != null && talkShareFounderPct > 55) {
    redFlags.push(
      `Founder may have talked ~${talkShareFounderPct}% of labeled turns—aim to talk less on research calls.`,
    );
  }

  let valueScore = 35;
  valueScore += Math.round(coveragePct * 0.35);
  valueScore += Math.min(25, insightLines.length * 5);
  valueScore += Math.min(10, commitments.length * 4);
  valueScore -= Math.min(30, redFlags.length * 8);
  if (talkShareFounderPct != null && talkShareFounderPct <= 40) valueScore += 8;
  valueScore = Math.max(0, Math.min(100, valueScore));

  const valueLabel =
    valueScore >= 70 ? "high" : valueScore >= 45 ? "medium" : "low";

  const feedback: string[] = [];
  feedback.push(
    `Question coverage: ${coveredN}/${questionCoverage.length} prepared asks had evidence in the transcript (${coveragePct}%).`,
  );
  if (insightLines.length) {
    feedback.push(
      `Heard ${insightLines.length} concrete past-behavior / cost signal(s)—good ${stage.title} fuel.`,
    );
  } else {
    feedback.push(
      "Few concrete past-behavior signals. Next call: pin one recent Friday/week and stay there.",
    );
  }
  if (redFlags.length) {
    feedback.push(
      `Clean up ${redFlags.length} red flag(s) before the next ${stage.meetingKind} call.`,
    );
  } else {
    feedback.push("No strong pitch/leading red flags detected in the text.");
  }
  feedback.push(
    valueLabel === "high"
      ? "High value: enough specificity to change what you ship, sell, or ask next."
      : valueLabel === "medium"
        ? "Medium value: useful, but thin on cost, commitment, or covered asks—tighten the script."
        : "Low value: mostly opinions or pitch. Re-run with prepared questions only.",
  );

  const uncovered = questionCoverage.filter((q) => !q.covered).map((q) => q.question);
  const followUpQuestions = (
    uncovered.length
      ? uncovered
      : [
          `What happened after that for ${opts.contactName}?`,
          "Who else felt the cost?",
        ]
  ).slice(0, 4);

  const summary =
    valueLabel === "high"
      ? `${opts.contactName} gave specific stories aligned with ${stage.title}; treat as actionable.`
      : valueLabel === "medium"
        ? `${opts.contactName} shared some signal for ${stage.title}, but several prepared asks still open.`
        : `Call with ${opts.contactName} under-delivered for ${stage.title}—rebook with a tighter brief.`;

  return {
    analyzedAt: new Date().toISOString(),
    valueScore,
    valueLabel,
    talkShareFounderPct,
    questionCoverage,
    autoNotes: {
      summary,
      facts: insightLines.slice(0, 8),
      quotes: quoteCandidates,
      commitments,
      openLoops,
    },
    feedback,
    redFlags,
    followUpQuestions,
  };
}

export function newCallId(): string {
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

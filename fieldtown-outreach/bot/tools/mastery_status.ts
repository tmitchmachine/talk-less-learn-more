import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import {
  callsInWeek,
  evaluateGates,
  isoWeekKey,
  MASTERY_DEFAULTS,
  runwayMonths,
  witnessProgress,
} from "../lib/mastery.js";
import { loadMastery } from "../lib/mastery-store.js";
import { FOUNDER_STAGE_KEY } from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Show the founder’s mastery board: weekly scored-call loop, commitment
    ledger, kill criteria, runway, ops incidents, witness reviews, streaks,
    and gate findings (block/warn/ok).
  `,
  effect: "read",
  async execute(_input, ctx) {
    const m = await loadMastery(ctx.host);
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const stageId = saved?.stageId ?? "discover";
    const week = isoWeekKey();
    const gates = evaluateGates(m, stageId);
    return {
      stageId,
      week,
      defaults: MASTERY_DEFAULTS,
      weeklyScoredCalls: callsInWeek(m, week).length,
      scoredCallsTotal: m.scoredCalls.length,
      commitments: m.commitments.slice(0, 20),
      killCriteria: m.killCriteria,
      runway: m.runway
        ? { ...m.runway, months: runwayMonths(m.runway) }
        : null,
      liveCustomer: m.liveCustomer,
      incidents: m.incidents.slice(0, 10),
      witness: witnessProgress(m),
      streaks: {
        learnedFridayWeeks: m.learnedFridayWeeks.slice(0, 12),
        paidAskWeeks: m.paidAskWeeks.slice(0, 12),
      },
      gates,
      blocked: gates.filter((g) => g.severity === "block"),
    };
  },
});

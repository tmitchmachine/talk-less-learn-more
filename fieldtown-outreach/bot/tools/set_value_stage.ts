import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { canAdvanceToStage, evaluateGates } from "../lib/mastery.js";
import { loadMastery } from "../lib/mastery-store.js";
import {
  FOUNDER_STAGE_KEY,
  STAGE_IDS,
  stageById,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Set the founder’s current value-circle stage so later outreach and
    meeting tools default to the right call goal and script constraints.
    Honors ship gate and overdue kill criteria (force=true to override).
  `,
  effect: "write",
  inputSchema: z.object({
    stageId: z.enum(STAGE_IDS as unknown as [string, ...string[]]),
    note: z.string().optional().describe("Why this stage is live now."),
    force: z
      .boolean()
      .optional()
      .describe("Override ship/kill gates (discouraged; say why in note)."),
  }),
  async execute({ stageId, note, force }, ctx) {
    const stage = stageById(stageId)!;
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const from = saved?.stageId ?? "discover";
    const mastery = await loadMastery(ctx.host);
    const gate = canAdvanceToStage(mastery, from, stageId);
    if (!gate.ok && !force) {
      return {
        ok: false,
        blocked: true,
        reason: gate.reason,
        gates: evaluateGates(mastery, from).filter((g) => g.severity !== "ok"),
        hint: "Fix the gate, pick commit/ship/sell, or pass force=true with an honest note.",
      };
    }

    const record = {
      stageId,
      note: note ?? null,
      setAt: new Date().toISOString(),
      forced: Boolean(force && !gate.ok),
    };
    await ctx.host.kv.put(FOUNDER_STAGE_KEY, record);
    return {
      ok: true,
      blocked: false,
      stage: {
        id: stage.id,
        title: stage.title,
        act: stage.act,
        outreachGoal: stage.outreachGoal,
        meetingMinutes: stage.meetingMinutes,
        meetingKind: stage.meetingKind,
      },
      record,
      gates: evaluateGates(mastery, stageId).filter((g) => g.severity !== "ok"),
    };
  },
});

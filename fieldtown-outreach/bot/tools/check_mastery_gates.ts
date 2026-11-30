import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  canAdvanceToStage,
  evaluateGates,
  STAGE_ORDER,
} from "../lib/mastery.js";
import { loadMastery } from "../lib/mastery-store.js";
import { FOUNDER_STAGE_KEY, STAGE_IDS } from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Evaluate mastery gates (weekly loop, ship gate, kill criteria, runway,
    ops, witness, commitments). Optionally check whether advancing to a
    new value-circle stage is allowed.
  `,
  effect: "read",
  inputSchema: z.object({
    proposedStageId: z
      .enum(STAGE_ORDER as unknown as [string, ...string[]])
      .optional()
      .describe("If set, also return whether set_value_stage may move here."),
  }),
  async execute({ proposedStageId }, ctx) {
    const m = await loadMastery(ctx.host);
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const stageId =
      saved?.stageId && (STAGE_IDS as string[]).includes(saved.stageId)
        ? saved.stageId
        : "discover";
    const gates = evaluateGates(m, stageId);
    const blocked = gates.filter((g) => g.severity === "block");
    const advance = proposedStageId
      ? canAdvanceToStage(m, stageId, proposedStageId)
      : null;
    return {
      stageId,
      gates,
      blocked,
      mayOutreach: blocked.every((b) => b.id !== "kill_overdue"),
      advance,
      coaching:
        blocked.length > 0
          ? `Resolve blocks before more vanity outreach: ${blocked.map((b) => b.title).join(", ")}.`
          : "No hard blocks. Keep the weekly scored-call quota and ledger honest.",
    };
  },
});

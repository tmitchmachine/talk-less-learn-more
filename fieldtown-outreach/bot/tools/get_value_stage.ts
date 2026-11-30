import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import {
  FOUNDER_STAGE_KEY,
  stageById,
  VALUE_CIRCLE_STAGES,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Read the founder’s saved value-circle stage (from set_value_stage).
    If none is set, returns the default discover stage.
  `,
  effect: "read",
  async execute(_input, ctx) {
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string; note?: string | null; setAt?: string }
      | null;
    const stageId = saved?.stageId ?? "discover";
    const stage = stageById(stageId) ?? VALUE_CIRCLE_STAGES[0];
    return {
      stageId: stage.id,
      note: saved?.note ?? null,
      setAt: saved?.setAt ?? null,
      stage,
    };
  },
});

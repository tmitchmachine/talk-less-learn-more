import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  FOUNDER_STAGE_KEY,
  STAGE_IDS,
  stageById,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Set the founder’s current value-circle stage so later outreach and
    meeting tools default to the right call goal and script constraints.
  `,
  effect: "write",
  inputSchema: z.object({
    stageId: z.enum(STAGE_IDS as unknown as [string, ...string[]]),
    note: z.string().optional().describe("Why this stage is live now."),
  }),
  async execute({ stageId, note }, ctx) {
    const stage = stageById(stageId)!;
    const record = {
      stageId,
      note: note ?? null,
      setAt: new Date().toISOString(),
    };
    await ctx.host.kv.put(FOUNDER_STAGE_KEY, record);
    return {
      ok: true,
      stage: {
        id: stage.id,
        title: stage.title,
        act: stage.act,
        outreachGoal: stage.outreachGoal,
        meetingMinutes: stage.meetingMinutes,
        meetingKind: stage.meetingKind,
      },
      record,
    };
  },
});

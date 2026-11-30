import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { VALUE_CIRCLE_STAGES, stageById } from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    List the Fieldtown 0–1 value circle stages (Acts 1–3), or one stage by id.
    Call this before drafting outreach so the ask matches the founder’s risk.
  `,
  effect: "read",
  inputSchema: z.object({
    stageId: z
      .string()
      .optional()
      .describe("Optional stage id such as discover, sell, ops, map."),
  }),
  async execute({ stageId }) {
    if (stageId) {
      const stage = stageById(stageId);
      if (!stage) {
        return {
          error: `Unknown stageId "${stageId}"`,
          knownIds: VALUE_CIRCLE_STAGES.map((s) => s.id),
        };
      }
      return { stage };
    }
    return {
      stages: VALUE_CIRCLE_STAGES.map((s) => ({
        id: s.id,
        act: s.act,
        title: s.title,
        purpose: s.purpose,
        outreachGoal: s.outreachGoal,
        meetingMinutes: s.meetingMinutes,
        meetingKind: s.meetingKind,
      })),
    };
  },
});

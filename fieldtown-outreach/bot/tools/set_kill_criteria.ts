import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Write or replace beachhead kill criteria: what evidence kills this
    segment, and by when. Overdue kill lines block vanity outreach.
  `,
  effect: "write",
  inputSchema: z.object({
    beachhead: z.string().describe("Who/where the beachhead is."),
    metric: z
      .string()
      .describe('e.g. "10 stalls payback in one season" or "3 paid pilots".'),
    deadline: z
      .string()
      .describe("ISO date or datetime when we revisit/kill."),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const killCriteria = {
      beachhead: input.beachhead,
      metric: input.metric,
      deadline: input.deadline,
      writtenAt: new Date().toISOString(),
    };
    await saveMastery(ctx.host, { ...m, killCriteria });
    return { ok: true, killCriteria };
  },
});

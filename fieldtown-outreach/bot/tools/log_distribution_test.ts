import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { cac, newId, type DistributionTest } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Log a single-channel distribution test: spend, responses, customers.
    Returns CAC when customers > 0. One channel at a time beats spray-and-pray.
  `,
  effect: "write",
  inputSchema: z.object({
    channel: z
      .string()
      .describe('e.g. "Saturday market cold walk", "Len intros", "FB local ads".'),
    spend: z.number().nonnegative().describe("Cash or hours-as-dollars."),
    responses: z.number().int().nonnegative(),
    customers: z.number().int().nonnegative(),
    status: z.enum(["running", "done"]).default("done"),
    note: z.string().optional(),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const entry: DistributionTest = {
      id: newId("dist"),
      at: new Date().toISOString(),
      channel: input.channel,
      spend: input.spend,
      responses: input.responses,
      customers: input.customers,
      status: input.status,
      note: input.note,
    };
    const next = {
      ...m,
      distributionTests: [entry, ...m.distributionTests].slice(0, 200),
    };
    await saveMastery(ctx.host, next);
    return { ok: true, entry, cac: cac(entry) };
  },
});

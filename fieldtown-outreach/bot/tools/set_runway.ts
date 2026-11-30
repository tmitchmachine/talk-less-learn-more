import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { runwayMonths } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Update the economics napkin: cash on hand and monthly burn. Returns
    implied runway months.
  `,
  effect: "write",
  inputSchema: z.object({
    cash: z.number().nonnegative(),
    monthlyBurn: z.number().nonnegative(),
    note: z.string().optional(),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const runway = {
      cash: input.cash,
      monthlyBurn: input.monthlyBurn,
      note: input.note,
      updatedAt: new Date().toISOString(),
    };
    await saveMastery(ctx.host, { ...m, runway });
    return { ok: true, runway, months: runwayMonths(runway) };
  },
});

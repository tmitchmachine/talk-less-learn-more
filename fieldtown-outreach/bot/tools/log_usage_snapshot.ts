import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  activationRate,
  newId,
  week1ReturnRate,
  type UsageSnapshot,
} from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Log a usage/retention snapshot after ship: signed up, activated, week-1
    return, churned + reasons. Behavior signal—not interview opinions.
  `,
  effect: "write",
  inputSchema: z.object({
    cohortLabel: z
      .string()
      .describe('e.g. "2026-W49 stalls" or "Len cohort Friday".'),
    signedUp: z.number().int().nonnegative(),
    activated: z.number().int().nonnegative(),
    returnedWeek1: z.number().int().nonnegative(),
    churned: z.number().int().nonnegative(),
    churnReasons: z.array(z.string()).default([]),
    note: z.string().optional(),
    markLiveCustomer: z.boolean().optional(),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const entry: UsageSnapshot = {
      id: newId("use"),
      at: new Date().toISOString(),
      cohortLabel: input.cohortLabel,
      signedUp: input.signedUp,
      activated: input.activated,
      returnedWeek1: input.returnedWeek1,
      churned: input.churned,
      churnReasons: input.churnReasons,
      note: input.note,
    };
    const next = {
      ...m,
      liveCustomer: input.markLiveCustomer ? true : m.liveCustomer || input.activated > 0,
      usageSnapshots: [entry, ...m.usageSnapshots].slice(0, 200),
    };
    await saveMastery(ctx.host, next);
    return {
      ok: true,
      entry,
      activationPct: activationRate(entry),
      week1ReturnPct: week1ReturnRate(entry),
    };
  },
});

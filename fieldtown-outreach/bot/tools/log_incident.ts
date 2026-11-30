import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { newId, type IncidentNote } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Ops on-call: log a live incident with severity, workaround, fix, and
    check-in time. Required after the first live/paying customer.
  `,
  effect: "write",
  inputSchema: z.object({
    severity: z.enum(["sev1", "sev2", "sev3"]).default("sev1"),
    summary: z.string(),
    workaround: z.string(),
    fix: z.string(),
    checkInAt: z
      .string()
      .describe("When you will verify with the customer (ISO)."),
    markLiveCustomer: z
      .boolean()
      .optional()
      .describe("Set true if this is the first live user."),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const entry: IncidentNote = {
      id: newId("inc"),
      at: new Date().toISOString(),
      severity: input.severity,
      summary: input.summary,
      workaround: input.workaround,
      fix: input.fix,
      checkInAt: input.checkInAt,
    };
    const next = {
      ...m,
      liveCustomer: input.markLiveCustomer ? true : m.liveCustomer,
      incidents: [entry, ...m.incidents].slice(0, 200),
    };
    await saveMastery(ctx.host, next);
    return { ok: true, entry, liveCustomer: next.liveCustomer };
  },
});

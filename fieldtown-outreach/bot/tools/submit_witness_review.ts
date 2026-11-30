import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { newId, witnessProgress, type WitnessReview } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Record an external witness (advisor/peer) review of a call debrief or
    sales close attempt. Mastery needs 2 passing call reviews and 1 sales.
  `,
  effect: "write",
  inputSchema: z.object({
    kind: z.enum(["call_debrief", "sales_close"]),
    reviewer: z.string(),
    subject: z
      .string()
      .describe("callId, contact name, or short label for what was reviewed."),
    verdict: z.enum(["pass", "revise"]),
    notes: z.string(),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const entry: WitnessReview = {
      id: newId("wit"),
      at: new Date().toISOString(),
      kind: input.kind,
      reviewer: input.reviewer,
      subject: input.subject,
      verdict: input.verdict,
      notes: input.notes,
    };
    const next = {
      ...m,
      witnessReviews: [entry, ...m.witnessReviews].slice(0, 200),
    };
    await saveMastery(ctx.host, next);
    return { ok: true, entry, progress: witnessProgress(next) };
  },
});

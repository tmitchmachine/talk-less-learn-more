import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { newId, type Experiment } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Register or update a PMF experiment: hypothesis → leading metric → sample
    → keep/kill/inconclusive. Prefer deciding over eternal “running” tests.
  `,
  effect: "write",
  inputSchema: z.object({
    experimentId: z
      .string()
      .optional()
      .describe("If set, update that experiment; else create."),
    hypothesis: z.string(),
    metric: z.string().describe("Leading indicator you will measure."),
    sampleSizeTarget: z.number().int().positive(),
    sampleSizeActual: z.number().int().nonnegative().default(0),
    status: z
      .enum(["running", "keep", "kill", "inconclusive"])
      .default("running"),
    outcomeNote: z.string().optional(),
  }),
  async execute(input, ctx) {
    const m = await loadMastery(ctx.host);
    const now = new Date().toISOString();
    let experiments = [...m.experiments];
    let entry: Experiment;

    if (input.experimentId) {
      const idx = experiments.findIndex((e) => e.id === input.experimentId);
      if (idx < 0) {
        return { error: `Unknown experimentId ${input.experimentId}` };
      }
      const prev = experiments[idx]!;
      entry = {
        ...prev,
        hypothesis: input.hypothesis,
        metric: input.metric,
        sampleSizeTarget: input.sampleSizeTarget,
        sampleSizeActual: input.sampleSizeActual,
        status: input.status,
        outcomeNote: input.outcomeNote ?? prev.outcomeNote,
        decidedAt:
          input.status === "running" ? prev.decidedAt : now,
      };
      experiments[idx] = entry;
    } else {
      entry = {
        id: newId("exp"),
        at: now,
        hypothesis: input.hypothesis,
        metric: input.metric,
        sampleSizeTarget: input.sampleSizeTarget,
        sampleSizeActual: input.sampleSizeActual,
        status: input.status,
        outcomeNote: input.outcomeNote,
        decidedAt: input.status === "running" ? undefined : now,
      };
      experiments = [entry, ...experiments].slice(0, 200);
    }

    await saveMastery(ctx.host, { ...m, experiments });
    return {
      ok: true,
      entry,
      totals: {
        running: experiments.filter((e) => e.status === "running").length,
        decided: experiments.filter((e) => e.status !== "running").length,
      },
    };
  },
});

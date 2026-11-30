import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { newId, touchPaidAskWeek, type Commitment } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Append to the commitment ledger: money, time, or reputation asked for,
    won, or lost. Money asks update the paid-ask weekly streak.
  `,
  effect: "write",
  inputSchema: z.object({
    kind: z.enum(["money", "time", "reputation"]),
    status: z.enum(["asked", "won", "lost"]),
    contactName: z.string(),
    detail: z.string().describe("What was asked (pilot terms, hours, intro)."),
    amount: z.string().optional().describe("e.g. $200/mo, 2 hours, public case study."),
  }),
  async execute(input, ctx) {
    let m = await loadMastery(ctx.host);
    const entry: Commitment = {
      id: newId("cm"),
      at: new Date().toISOString(),
      kind: input.kind,
      status: input.status,
      contactName: input.contactName,
      detail: input.detail,
      amount: input.amount,
    };
    m = {
      ...m,
      commitments: [entry, ...m.commitments].slice(0, 500),
    };
    if (input.kind === "money" && input.status !== "lost") {
      m = touchPaidAskWeek(m);
    }
    if (input.status === "won" && input.kind === "money") {
      m = { ...m, liveCustomer: true };
    }
    await saveMastery(ctx.host, m);
    return {
      ok: true,
      entry,
      liveCustomer: m.liveCustomer,
      paidAskWeeks: m.paidAskWeeks.slice(0, 8),
      totals: {
        moneyAsked: m.commitments.filter((c) => c.kind === "money").length,
        moneyWon: m.commitments.filter(
          (c) => c.kind === "money" && c.status === "won",
        ).length,
      },
    };
  },
});

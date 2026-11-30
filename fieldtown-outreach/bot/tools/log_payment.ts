import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { newId, touchPaidAskWeek, type PaymentEvent } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";

export default defineTool({
  description: prompt`
    Log a live pricing/payment outcome: invoice sent, checkout started, paid,
    failed, or refunded. Ties money asks to real cash movement.
  `,
  effect: "write",
  inputSchema: z.object({
    contactName: z.string(),
    kind: z.enum([
      "invoice_sent",
      "checkout_started",
      "paid",
      "failed",
      "refunded",
    ]),
    amount: z.number().nonnegative(),
    currency: z.string().default("USD"),
    detail: z.string().optional(),
  }),
  async execute(input, ctx) {
    let m = await loadMastery(ctx.host);
    const entry: PaymentEvent = {
      id: newId("pay"),
      at: new Date().toISOString(),
      contactName: input.contactName,
      kind: input.kind,
      amount: input.amount,
      currency: input.currency,
      detail: input.detail,
    };
    m = {
      ...m,
      payments: [entry, ...m.payments].slice(0, 500),
      liveCustomer: input.kind === "paid" ? true : m.liveCustomer,
    };
    if (input.kind === "invoice_sent" || input.kind === "paid") {
      m = touchPaidAskWeek(m);
    }
    await saveMastery(ctx.host, m);
    const paidSum = m.payments
      .filter((p) => p.kind === "paid")
      .reduce((s, p) => s + p.amount, 0);
    return {
      ok: true,
      entry,
      liveCustomer: m.liveCustomer,
      paidTotal: paidSum,
      paymentEvents: m.payments.length,
    };
  },
});

import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  FOUNDER_STAGE_KEY,
  OUTREACH_LOG_KEY,
  STAGE_IDS,
} from "../lib/value-circle.js";

type LogEntry = {
  id: string;
  at: string;
  contactName: string;
  contactEmail: string | null;
  stageId: string;
  channel: string;
  status: string;
  meetingProvider: string | null;
  joinUrl: string | null;
  notes: string | null;
};

export default defineTool({
  description: prompt`
    Append a durable outreach / meeting log entry keyed to a value-circle stage.
    Call after sending a message or booking a Meet/Zoom.
  `,
  effect: "write",
  inputSchema: z.object({
    contactName: z.string(),
    contactEmail: z.string().email().optional(),
    stageId: z
      .enum(STAGE_IDS as unknown as [string, ...string[]])
      .optional(),
    channel: z.enum(["email", "linkedin", "sms", "other"]).default("email"),
    status: z
      .enum([
        "drafted",
        "sent",
        "replied",
        "scheduled",
        "completed",
        "declined",
      ])
      .default("sent"),
    meetingProvider: z.enum(["google_meet", "zoom"]).optional(),
    joinUrl: z.string().optional(),
    notes: z.string().optional(),
  }),
  async execute(input, ctx) {
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const stageId = input.stageId ?? saved?.stageId ?? "discover";
    const prev = ((await ctx.host.kv.get(OUTREACH_LOG_KEY)) as LogEntry[] | null) ?? [];
    const entry: LogEntry = {
      id: `o-${Date.now()}`,
      at: new Date().toISOString(),
      contactName: input.contactName,
      contactEmail: input.contactEmail ?? null,
      stageId,
      channel: input.channel,
      status: input.status,
      meetingProvider: input.meetingProvider ?? null,
      joinUrl: input.joinUrl ?? null,
      notes: input.notes ?? null,
    };
    const next = [...prev, entry].slice(-200);
    await ctx.host.kv.put(OUTREACH_LOG_KEY, next);
    return { ok: true, entry, total: next.length };
  },
});

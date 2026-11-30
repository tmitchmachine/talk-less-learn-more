import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { createZoomMeeting } from "../lib/meetings.js";
import {
  FOUNDER_STAGE_KEY,
  STAGE_IDS,
  stageById,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Create a Zoom meeting for a customer or investor call.
    Without Zoom secrets, returns a dry-run placeholder (safe).
    Prefer after the contact agrees to a time. Tag with value-circle stageId.
  `,
  effect: "write",
  needsApproval: true,
  inputSchema: z.object({
    title: z.string().min(3),
    startIso: z
      .string()
      .describe("Meeting start as ISO-8601 with timezone offset or Z."),
    endIso: z.string().describe("Meeting end as ISO-8601."),
    attendeeEmails: z
      .array(z.string().email())
      .default([])
      .describe("Logged for outreach; Zoom does not auto-email them."),
    description: z.string().optional(),
    timezone: z.string().optional(),
    stageId: z
      .enum(STAGE_IDS as unknown as [string, ...string[]])
      .optional(),
  }),
  dryRunResult: (input) => ({
    provider: "zoom",
    dryRun: true,
    title: input.title,
    startIso: input.startIso,
    endIso: input.endIso,
    joinUrl: null,
    htmlLink: null,
    meetingId: null,
    attendees: input.attendeeEmails,
    missingSecrets: ["(session dry-run)"],
    hint: "Stubbed write under dry-run session.",
    stageId: input.stageId ?? null,
  }),
  async execute(input, ctx) {
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const stageId = input.stageId ?? saved?.stageId ?? null;
    const stage = stageId ? stageById(stageId) : null;
    const description = [
      input.description?.trim() || "",
      stage
        ? `Value circle: ${stage.title} (${stage.id}). Goal: ${stage.outreachGoal}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const result = await createZoomMeeting({
      title: input.title,
      description,
      startIso: input.startIso,
      endIso: input.endIso,
      attendeeEmails: input.attendeeEmails,
      timezone: input.timezone,
    });

    return { ...result, stageId, stageTitle: stage?.title ?? null };
  },
});

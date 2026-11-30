import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  buildPreparedBrief,
  newCallId,
  type CallSession,
} from "../lib/call-debrief.js";
import { saveCall } from "../lib/call-store.js";
import {
  FOUNDER_STAGE_KEY,
  STAGE_IDS,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Before a Zoom/Meet call: create a stage-aware brief with prepared questions,
    listening goals, and things to avoid. Saves a call session id for later
    transcript ingest and value scoring.
  `,
  effect: "write",
  inputSchema: z.object({
    contactName: z.string(),
    contactRole: z.string().optional(),
    companyOrPlace: z.string().optional(),
    stageId: z
      .enum(STAGE_IDS as unknown as [string, ...string[]])
      .optional(),
    hook: z
      .string()
      .optional()
      .describe("Specific reason for the call (e.g. empty lid sleeve last Saturday)."),
    meetingProvider: z.enum(["google_meet", "zoom", "other"]).optional(),
    joinUrl: z.string().optional(),
    meetingExternalId: z
      .string()
      .optional()
      .describe("Zoom meeting id / Meet event id if known."),
  }),
  async execute(input, ctx) {
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const stageId = input.stageId ?? saved?.stageId ?? "discover";
    const brief = buildPreparedBrief({
      stageId,
      contactName: input.contactName,
      contactRole: input.contactRole,
      companyOrPlace: input.companyOrPlace,
      hook: input.hook,
    });

    const id = newCallId();
    const now = new Date().toISOString();
    const session: CallSession = {
      id,
      createdAt: now,
      updatedAt: now,
      contactName: input.contactName,
      contactRole: input.contactRole ?? null,
      companyOrPlace: input.companyOrPlace ?? null,
      stageId,
      meetingProvider: input.meetingProvider ?? null,
      joinUrl: input.joinUrl ?? null,
      meetingExternalId: input.meetingExternalId ?? null,
      preparedQuestions: brief.preparedQuestions,
      listeningGoals: brief.listeningGoals,
      avoid: brief.avoid,
      transcript: null,
      transcriptSource: null,
      debrief: null,
    };

    await saveCall(ctx.host, session);

    return {
      callId: id,
      stage: {
        id: brief.stage.id,
        title: brief.stage.title,
        act: brief.stage.act,
        meetingKind: brief.stage.meetingKind,
        meetingMinutes: brief.stage.meetingMinutes,
        outreachGoal: brief.stage.outreachGoal,
      },
      opener: brief.opener,
      preparedQuestions: brief.preparedQuestions,
      listeningGoals: brief.listeningGoals,
      avoid: brief.avoid,
      next: [
        "Bring preparedQuestions onto the call.",
        "Afterward: ingest_transcript or transcribe_recording, then analyze_call.",
      ],
    };
  },
});

import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  analyzeTranscript,
  buildPreparedBrief,
  newCallId,
  type CallSession,
} from "../lib/call-debrief.js";
import { loadCall, saveCall } from "../lib/call-store.js";
import { evaluateGates, recordScoredCall } from "../lib/mastery.js";
import { loadMastery, saveMastery } from "../lib/mastery-store.js";
import {
  FOUNDER_STAGE_KEY,
  STAGE_IDS,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Auto-take notes on a transcribed call and score how valuable it was for
    the value-circle stage: prepared-question coverage, insight signals,
    pitch red flags, follow-ups. Prefer callId from prepare_call_brief; or
    pass transcript + contactName for a one-shot debrief.
  `,
  effect: "write",
  inputSchema: z.object({
    callId: z.string().optional(),
    transcript: z
      .string()
      .optional()
      .describe("Transcript text; required for one-shot, optional if already ingested."),
    contactName: z.string().optional(),
    stageId: z
      .enum(STAGE_IDS as unknown as [string, ...string[]])
      .optional(),
  }),
  async execute(input, ctx) {
    let session = input.callId
      ? await loadCall(ctx.host, input.callId)
      : null;

    if (!session) {
      const text = input.transcript?.trim() ?? "";
      if (text.length < 40 || !input.contactName) {
        return {
          error: input.callId
            ? `Unknown callId ${input.callId}. Run prepare_call_brief, or pass transcript + contactName.`
            : "Pass callId, or transcript + contactName for a one-shot analyze.",
        };
      }
      const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
        | { stageId?: string }
        | null;
      const stageId = input.stageId ?? saved?.stageId ?? "discover";
      const brief = buildPreparedBrief({
        stageId,
        contactName: input.contactName,
      });
      const id = newCallId();
      const now = new Date().toISOString();
      session = {
        id,
        createdAt: now,
        updatedAt: now,
        contactName: input.contactName,
        contactRole: null,
        companyOrPlace: null,
        stageId,
        meetingProvider: null,
        joinUrl: null,
        meetingExternalId: null,
        preparedQuestions: brief.preparedQuestions,
        listeningGoals: brief.listeningGoals,
        avoid: brief.avoid,
        transcript: text,
        transcriptSource: "paste",
        debrief: null,
      };
    }

    const text = (input.transcript?.trim() || session.transcript || "").trim();
    if (text.length < 40) {
      return {
        error:
          "No transcript yet. Use ingest_transcript or transcribe_recording, or pass transcript here.",
      };
    }

    const debrief = analyzeTranscript({
      transcript: text,
      stageId: session.stageId,
      preparedQuestions: session.preparedQuestions,
      avoid: session.avoid,
      contactName: session.contactName,
    });

    const next: CallSession = {
      ...session,
      updatedAt: new Date().toISOString(),
      transcript: text,
      transcriptSource:
        session.transcriptSource ?? (input.transcript ? "paste" : session.transcriptSource),
      debrief,
    };
    await saveCall(ctx.host, next);
    await ctx.host.files.write(
      `calls/${next.id}/debrief.json`,
      JSON.stringify(debrief, null, 2),
      { scope: "deployment" },
    );

    let mastery = await loadMastery(ctx.host);
    mastery = recordScoredCall(mastery, {
      stageId: next.stageId,
      contactName: next.contactName,
      valueScore: debrief.valueScore,
      valueLabel: debrief.valueLabel,
      callId: next.id,
    });
    await saveMastery(ctx.host, mastery);
    const gates = evaluateGates(mastery, next.stageId);

    return {
      callId: next.id,
      contactName: next.contactName,
      stageId: next.stageId,
      valueScore: debrief.valueScore,
      valueLabel: debrief.valueLabel,
      talkShareFounderPct: debrief.talkShareFounderPct,
      autoNotes: debrief.autoNotes,
      questionCoverage: debrief.questionCoverage,
      feedback: debrief.feedback,
      redFlags: debrief.redFlags,
      followUpQuestions: debrief.followUpQuestions,
      preparedQuestions: next.preparedQuestions,
      mastery: {
        countedTowardWeeklyLoop: true,
        gates: gates.filter((g) => g.severity !== "ok"),
      },
    };
  },
});

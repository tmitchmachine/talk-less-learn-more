import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { normalizeTranscript } from "../lib/call-debrief.js";
import { loadCall, saveCall } from "../lib/call-store.js";
import {
  fetchZoomMeetingTranscript,
  transcribeAudioUrl,
} from "../lib/transcribe.js";

export default defineTool({
  description: prompt`
    Auto-transcribe a finished call: Whisper from audioUrl, or Zoom cloud
    transcript via meeting id. Saves onto callId. Dry-runs when secrets are
    missing—then paste into ingest_transcript instead.
  `,
  effect: "write",
  needsApproval: true,
  inputSchema: z.object({
    callId: z.string(),
    audioUrl: z
      .string()
      .url()
      .optional()
      .describe("Public or signed URL to an audio/video file for Whisper."),
    zoomMeetingId: z
      .string()
      .optional()
      .describe("Zoom meeting id/UUID with a cloud recording transcript."),
  }),
  dryRunResult: ({ callId }) => ({
    dryRun: true,
    callId,
    text: null,
    source: "stub",
    missingSecrets: ["(session dry-run)"],
    hint: "Stubbed under dry-run session.",
  }),
  async execute({ callId, audioUrl, zoomMeetingId }, ctx) {
    const session = await loadCall(ctx.host, callId);
    if (!session) {
      return { error: `Unknown callId ${callId}. Run prepare_call_brief first.` };
    }

    const meetingId = zoomMeetingId ?? session.meetingExternalId ?? undefined;
    let result;
    if (audioUrl) {
      result = await transcribeAudioUrl(audioUrl);
    } else if (meetingId) {
      result = await fetchZoomMeetingTranscript(meetingId);
    } else {
      return {
        dryRun: true,
        callId,
        text: null,
        source: "none",
        missingSecrets: [],
        hint: "Pass audioUrl (Whisper) or zoomMeetingId, or paste text via ingest_transcript.",
      };
    }

    if (result.dryRun || !result.text) {
      return { callId, ...result };
    }

    const normalized = normalizeTranscript(result.text);
    const next = {
      ...session,
      updatedAt: new Date().toISOString(),
      transcript: normalized,
      transcriptSource: result.source,
      meetingExternalId: meetingId ?? session.meetingExternalId,
      debrief: null,
    };
    await saveCall(ctx.host, next);
    await ctx.host.files.write(`calls/${callId}/transcript.txt`, normalized, {
      scope: "deployment",
    });

    return {
      callId,
      ...result,
      textPreview: normalized.slice(0, 400),
      chars: normalized.length,
      next: "Call analyze_call with this callId.",
    };
  },
});

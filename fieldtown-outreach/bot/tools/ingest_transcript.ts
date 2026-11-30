import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { normalizeTranscript } from "../lib/call-debrief.js";
import { loadCall, saveCall } from "../lib/call-store.js";

export default defineTool({
  description: prompt`
    Attach a call transcript (plain text, Zoom VTT, or Meet notes) to an
    existing callId from prepare_call_brief. Prefer this when Zoom/Meet already
    produced a transcript. Then call analyze_call.
  `,
  effect: "write",
  inputSchema: z.object({
    callId: z.string(),
    transcript: z
      .string()
      .min(40)
      .describe("Full transcript or VTT/SRT text from the call."),
    source: z
      .enum(["paste", "zoom_vtt", "meet_notes", "whisper", "other"])
      .default("paste"),
  }),
  async execute({ callId, transcript, source }, ctx) {
    const session = await loadCall(ctx.host, callId);
    if (!session) {
      return { error: `Unknown callId ${callId}. Run prepare_call_brief first.` };
    }
    const normalized = normalizeTranscript(transcript);
    const next = {
      ...session,
      updatedAt: new Date().toISOString(),
      transcript: normalized,
      transcriptSource: source,
      debrief: null,
    };
    await saveCall(ctx.host, next);
    await ctx.host.files.write(`calls/${callId}/transcript.txt`, normalized, {
      scope: "deployment",
    });
    return {
      ok: true,
      callId,
      chars: normalized.length,
      source,
      next: "Call analyze_call with this callId.",
    };
  },
});

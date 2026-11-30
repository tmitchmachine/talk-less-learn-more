import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { listCallIds, loadCall } from "../lib/call-store.js";

export default defineTool({
  description: prompt`
    Read a saved call brief/transcript/debrief by callId, or list recent calls
    when callId is omitted.
  `,
  effect: "read",
  inputSchema: z.object({
    callId: z.string().optional(),
  }),
  async execute({ callId }, ctx) {
    if (!callId) {
      const index = await listCallIds(ctx.host);
      const recent = [];
      for (const id of index.slice(0, 15)) {
        const s = await loadCall(ctx.host, id);
        if (!s) continue;
        recent.push({
          callId: s.id,
          contactName: s.contactName,
          stageId: s.stageId,
          hasTranscript: Boolean(s.transcript),
          valueScore: s.debrief?.valueScore ?? null,
          valueLabel: s.debrief?.valueLabel ?? null,
          updatedAt: s.updatedAt,
        });
      }
      return { recent };
    }

    const session = await loadCall(ctx.host, callId);
    if (!session) return { error: `Unknown callId ${callId}` };
    return {
      callId: session.id,
      contactName: session.contactName,
      stageId: session.stageId,
      preparedQuestions: session.preparedQuestions,
      listeningGoals: session.listeningGoals,
      avoid: session.avoid,
      hasTranscript: Boolean(session.transcript),
      transcriptSource: session.transcriptSource,
      transcriptChars: session.transcript?.length ?? 0,
      debrief: session.debrief,
    };
  },
});

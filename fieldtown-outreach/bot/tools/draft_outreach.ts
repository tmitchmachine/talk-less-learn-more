import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { evaluateGates, killOverdue } from "../lib/mastery.js";
import { loadMastery } from "../lib/mastery-store.js";
import {
  FOUNDER_STAGE_KEY,
  STAGE_IDS,
  stageById,
  VALUE_CIRCLE_STAGES,
} from "../lib/value-circle.js";

export default defineTool({
  description: prompt`
    Build a stage-aware outreach briefing for a customer, buyer, or investor.
    Returns constraints, subject/body skeletons, and banned asks.
    You still write the final wording from this briefing—keep it short and specific.
  `,
  effect: "read",
  inputSchema: z.object({
    contactName: z.string().describe("Person you are emailing or messaging."),
    contactRole: z.string().optional().describe("Their job or context."),
    companyOrPlace: z.string().optional(),
    channel: z
      .enum(["email", "linkedin", "sms", "other"])
      .default("email"),
    stageId: z
      .enum(STAGE_IDS as unknown as [string, ...string[]])
      .optional()
      .describe("Defaults to the saved founder stage, else discover."),
    provider: z
      .enum(["google_meet", "zoom", "either"])
      .default("either")
      .describe("Preferred meeting provider to mention."),
    specificHook: z
      .string()
      .optional()
      .describe("A real fact about them (last Friday miss, intro from Len, etc.)."),
  }),
  async execute(input, ctx) {
    const saved = (await ctx.host.kv.get(FOUNDER_STAGE_KEY)) as
      | { stageId?: string }
      | null;
    const stageId = input.stageId ?? saved?.stageId ?? "discover";
    const stage = stageById(stageId) ?? VALUE_CIRCLE_STAGES[0];
    const name = input.contactName.trim();
    const hook =
      input.specificHook?.trim() ||
      "a recent concrete moment in their work (fill from research)";
    const meetLabel =
      input.provider === "google_meet"
        ? "Google Meet"
        : input.provider === "zoom"
          ? "Zoom"
          : "Zoom or Google Meet";

    const subject = `[${stage.title}] ${stage.meetingMinutes} min · ${name}`;
    const bodySkeleton = [
      `Hi ${name},`,
      ``,
      `I'm reaching out because ${hook}.`,
      ``,
      `Goal for the call: ${stage.outreachGoal}`,
      ``,
      `Would ${stage.meetingMinutes} minutes on ${meetLabel} work this week? I can send a link once we pick a slot.`,
      ``,
      `One question I hope to cover: ${stage.doAsk[0]}`,
      ``,
      `Thanks,`,
      `[your name]`,
    ].join("\n");

    const mastery = await loadMastery(ctx.host);
    const gates = evaluateGates(mastery, stageId);
    const overdue = killOverdue(mastery);

    return {
      stage: {
        id: stage.id,
        title: stage.title,
        act: stage.act,
        meetingKind: stage.meetingKind,
        meetingMinutes: stage.meetingMinutes,
        outreachGoal: stage.outreachGoal,
      },
      channel: input.channel,
      contact: {
        name,
        role: input.contactRole ?? null,
        companyOrPlace: input.companyOrPlace ?? null,
      },
      constraints: {
        doAsk: [...stage.doAsk],
        dontAsk: [...stage.dontAsk],
        purpose: stage.purpose,
      },
      draft: {
        subject,
        bodySkeleton,
      },
      masteryWarning: overdue
        ? "Kill criteria overdue—do not send vanity outreach; revisit beachhead or kill first."
        : null,
      gates: gates.filter((g) => g.severity !== "ok"),
      nextTools: [
        "create_google_meet or create_zoom_meeting after they accept a time",
        "record_outreach after you send",
        "prepare_call_brief before the meeting",
      ],
    };
  },
});

import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Prepares a call brief with stage questions.",
  async test(t) {
    await t.send(
      'Use prepare_call_brief for contact Len on stage discover with hook "empty lid sleeve". List the prepared questions.',
    );
    t.succeeded();
    t.calledTool("prepare_call_brief");
  },
});

import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Lists value-circle stages via list_value_circle.",
  async test(t) {
    await t.send(
      'Call the list_value_circle tool with no stageId and summarize how many stages exist.',
    );
    t.succeeded();
    t.calledTool("list_value_circle");
  },
});

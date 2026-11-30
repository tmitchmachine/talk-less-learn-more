---
name: mom-test-outreach
description: >-
  Mom Test rules for discover/beachhead/buyer outreach: past behavior, no
  pitches, short messages, then schedule Meet or Zoom.
---

# Mom Test outreach

For `discover`, `beachhead`, and `buyer` stages.

## Rules

- Talk about their life, not your idea.
- Ask about the past (last week / last miss), not hypothetical futures.
- Compliments are not commitment. Push for specifics or a real next step.
- Keep messages under ~120 words. One ask: a short call of the stage’s length.
- Never: “Would you use…”, “How much would you pay…”, “Do you like…”.

## After they reply

1. Confirm a concrete slot (timezone explicit).
2. Create Meet or Zoom with that stage’s `meetingMinutes`.
3. `record_outreach` with status `scheduled` and the join URL.
4. On the call, follow `doAsk` from `list_value_circle` for the stage.

# fieldtown-outreach

Agent SDK companion for **Talk Less, Learn More**. Stage-aware outreach, Meet/Zoom, call notes + value scores, and a **mastery bridge** that grades live stakes—including post-ship **PMF signal loops**.

## Mastery defaults
- ≥ **3** scored calls / week (transcript + `analyze_call`)
- After **5** research scored calls → ship gate out of discover→buyer
- Witness: **2** call debrief passes + **1** sales close
- Overdue kill criteria → stop vanity outreach
- After live/ship: usage snapshots, experiments, channel tests, payments

## Key tools

| Area | Tools |
| --- | --- |
| Value circle | `list_value_circle`, `get_value_stage`, `set_value_stage` |
| Outreach | `draft_outreach`, `create_google_meet`, `create_zoom_meeting`, `record_outreach` |
| Call notes | `prepare_call_brief`, `ingest_transcript`, `transcribe_recording`, `analyze_call` |
| Board | `mastery_status`, `check_mastery_gates` |
| Stakes | `log_commitment`, `set_kill_criteria`, `set_runway`, `log_incident`, `submit_witness_review` |
| PMF signals | `log_usage_snapshot`, `log_experiment`, `log_distribution_test`, `log_payment` |

Skills: `value-circle`, `mom-test-outreach`, `schedule-call`, `call-notes`, `mastery-bridge`.

## Secrets (optional)
`GOOGLE_CALENDAR_ACCESS_TOKEN`, Zoom token/S2S, `OPENAI_API_KEY` (Whisper). Dry-run without them.

```bash
cd fieldtown-outreach
npx @grok/agent-sdk@0.7.4 validate --dir .
npx @grok/agent-sdk@0.7.4 tool call log_usage_snapshot --dir . --input '{"cohortLabel":"W49","signedUp":10,"activated":6,"returnedWeek1":4,"churned":1,"churnReasons":["sheet blanked"]}' --json
npm run check
```

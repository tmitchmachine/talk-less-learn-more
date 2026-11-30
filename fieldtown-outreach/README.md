# fieldtown-outreach

Agent SDK companion for **Talk Less, Learn More**. Stage-aware outreach, **Google Meet** / **Zoom**, call prep + transcripts + value scores, and a **mastery bridge** that grades live stakes (not game stars).

## What it does

| Tool | Role |
| --- | --- |
| `list_value_circle` / `get_value_stage` / `set_value_stage` | Full map + founder position (ship gate aware) |
| `draft_outreach` | Stage constraints + skeleton; warns if kill criteria overdue |
| `create_google_meet` / `create_zoom_meeting` | Calendar / Zoom (or dry-run) |
| `prepare_call_brief` | Prepared questions + listening goals |
| `ingest_transcript` / `transcribe_recording` | Paste VTT/notes or Whisper/Zoom cloud |
| `analyze_call` / `get_call_debrief` | Auto-notes + value score; **counts toward weekly loop** |
| `mastery_status` / `check_mastery_gates` | Board + blocks/warns |
| `log_commitment` | Money / time / reputation asked & won |
| `set_kill_criteria` / `set_runway` | Kill line + economics napkin |
| `log_incident` | Ops on-call after first live customer |
| `submit_witness_review` | External peer/advisor reviews |
| `record_outreach` | Durable outreach log |

Skills: `value-circle`, `mom-test-outreach`, `schedule-call`, `call-notes`, `mastery-bridge`.

### Mastery defaults
- ≥ **3** scored calls / ISO week (transcript + `analyze_call`)
- After **5** research-stage scored calls, ship gate blocks staying in discover→buyer
- Witness: **2** passing call debriefs + **1** sales close
- Overdue kill criteria → stop vanity outreach

## Secrets (optional)

| Variable | Use |
| --- | --- |
| `GOOGLE_CALENDAR_ACCESS_TOKEN` | Calendar + Meet |
| `ZOOM_ACCESS_TOKEN` or Zoom S2S trio | Zoom meetings / cloud transcript |
| `OPENAI_API_KEY` | Whisper from audio URL |

## Develop

```bash
cd fieldtown-outreach
npm install
npx @grok/agent-sdk@0.7.4 validate --dir .
npx @grok/agent-sdk@0.7.4 tool call mastery_status --dir . --input '{}' --json
npx @grok/agent-sdk@0.7.4 tool call set_kill_criteria --dir . --input '{"beachhead":"Saturday market stalls","metric":"10 stalls payback in one season","deadline":"2027-03-01"}' --json
npm run check
```

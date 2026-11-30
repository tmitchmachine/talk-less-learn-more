# fieldtown-outreach

Agent SDK companion for **Talk Less, Learn More**. Drafts stage-aware customer outreach, creates **Google Meet** or **Zoom** meetings, prepares call questions, and after the call **transcribes / ingests notes** then scores conversation value—all wired to the full 0–1 value circle (Acts 1–3).

## What it does

| Tool | Role |
| --- | --- |
| `list_value_circle` / `get_value_stage` / `set_value_stage` | Full map + founder position |
| `draft_outreach` | Stage constraints + email/message skeleton |
| `create_google_meet` | Calendar event + Meet link (or dry-run) |
| `create_zoom_meeting` | Zoom meeting (or dry-run) |
| `prepare_call_brief` | Prepared questions + listening goals for the stage |
| `ingest_transcript` / `transcribe_recording` | Paste VTT/notes or Whisper/Zoom cloud transcript |
| `analyze_call` / `get_call_debrief` | Auto-notes, value score, coverage, feedback |
| `record_outreach` | Durable log in host kv |

Skills: `value-circle`, `mom-test-outreach`, `schedule-call`, `call-notes`.

In the game, the **Outreach desk** by the lab shows the stage that matches your current step and points here.

## Secrets (optional)

Without these, meeting/transcribe tools return `dryRun: true` with placeholders—drafting, briefs, and pasted-transcript analysis still work.

| Variable | Use |
| --- | --- |
| `GOOGLE_CALENDAR_ACCESS_TOKEN` | OAuth token with Calendar events + Meet |
| `ZOOM_ACCESS_TOKEN` | Ready Zoom token, **or** |
| `ZOOM_ACCOUNT_ID` + `ZOOM_CLIENT_ID` + `ZOOM_CLIENT_SECRET` | Zoom Server-to-Server OAuth |
| `OPENAI_API_KEY` | Whisper transcription from an audio URL |

## Develop

```bash
cd fieldtown-outreach
npm install
npx @grok/agent-sdk@0.7.4 validate --dir .
npx @grok/agent-sdk@0.7.4 tool call list_value_circle --dir . --input '{}' --json
npx @grok/agent-sdk@0.7.4 tool call create_zoom_meeting --dir . --input '{"title":"Discover · test","startIso":"2026-12-02T15:00:00-05:00","endIso":"2026-12-02T15:25:00-05:00","attendeeEmails":["founder@example.com"]}' --json
npx @grok/agent-sdk@0.7.4 tool call prepare_call_brief --dir . --input '{"contactName":"Len","stageId":"discover","hook":"empty lid sleeve"}' --json
npm run check
```

Model turns need a Cursor credential locally (`npx @grok/agent-sdk login` or `CURSOR_API_KEY`). Deploy via Agent SDK hosting when ready.

---
name: schedule-call
description: >-
  Order of operations for creating Zoom or Google Meet after a contact accepts
  a time, including dry-run when calendar secrets are missing.
---

# Schedule Zoom or Google Meet

## Order

1. Know the stage (`get_value_stage` or ask the founder).
2. Draft outreach (`draft_outreach`) — do not invent Meet links yet.
3. When they accept a time, call **one** of:
   - `create_google_meet` — needs `GOOGLE_CALENDAR_ACCESS_TOKEN`
   - `create_zoom_meeting` — needs `ZOOM_ACCESS_TOKEN` or Zoom S2S credentials
4. If the tool returns `dryRun: true`, tell the founder which secrets are missing and give them the proposed title/times so they can create the meeting manually.
5. `record_outreach` with the join URL when real or when they confirm a manual link.
6. Before the call: `prepare_call_brief`. After: `ingest_transcript` or `transcribe_recording`, then `analyze_call` (see `call-notes`).

## Meeting hygiene

- ISO-8601 times with offset (e.g. `2026-12-02T15:00:00-05:00`).
- Title includes stage intent: “Discover · Len restock story”, not “Quick sync”.
- Description should cite the value-circle goal (tools append it when `stageId` is set).
- Meeting creates may require human approval (`needsApproval`).

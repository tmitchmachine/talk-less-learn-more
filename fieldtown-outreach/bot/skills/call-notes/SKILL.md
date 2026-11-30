---
name: call-notes
description: >-
  Prepare stage questions before a call, ingest or auto-transcribe afterward,
  then analyze for auto-notes, value score, and feedback.
---

# Call notes & value feedback

## Before the call

1. `prepare_call_brief` — saves `callId`, prepared questions, avoid list.
2. Put those questions in front of the founder (do not invent a different script).

## After the call

1. Prefer platform transcript: paste Zoom VTT / Meet notes via `ingest_transcript`.
2. Or `transcribe_recording` with `audioUrl` (needs `OPENAI_API_KEY`) or `zoomMeetingId` (Zoom cloud).
3. `analyze_call` — auto notes, prepared-question coverage, value score, red flags, follow-ups.
4. Show the founder: **valueLabel / valueScore**, feedback bullets, uncovered questions, then a short narrative summary.
5. Optional: `record_outreach` with status `completed` and the score in notes.

## Reading value

| Label | Meaning |
| --- | --- |
| high (70+) | Specific past stories / cost / commitments; asks covered |
| medium | Some signal; tighten script next time |
| low | Opinions, pitch, or unanswered prepared asks |

Talk less on research stages. Pitch patterns and banned asks lower the score.

/** Optional live transcription. Dry-runs when secrets / inputs are missing. */

export type TranscribeResult = {
  dryRun: boolean;
  text: string | null;
  source: string;
  missingSecrets: string[];
  hint: string;
};

function missing(names: string[]): string[] {
  return names.filter((n) => !process.env[n]?.trim());
}

/** OpenAI-compatible Whisper from a public/audio URL the host can fetch. */
export async function transcribeAudioUrl(
  audioUrl: string,
): Promise<TranscribeResult> {
  const miss = missing(["OPENAI_API_KEY"]);
  if (miss.length) {
    return {
      dryRun: true,
      text: null,
      source: "whisper",
      missingSecrets: miss,
      hint: "Set OPENAI_API_KEY to transcribe a recording URL, or paste a Zoom/Meet transcript into ingest_transcript.",
    };
  }

  const audioRes = await fetch(audioUrl);
  if (!audioRes.ok) {
    throw new Error(`Failed to fetch audio (${audioRes.status})`);
  }
  const buf = Buffer.from(await audioRes.arrayBuffer());
  const form = new FormData();
  form.append(
    "file",
    new Blob([buf], { type: audioRes.headers.get("content-type") ?? "audio/mpeg" }),
    "recording.mp3",
  );
  form.append("model", "whisper-1");
  form.append("response_format", "text");

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY!.trim()}` },
    body: form,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Whisper API ${res.status}: ${err.slice(0, 400)}`);
  }
  const text = (await res.text()).trim();
  return {
    dryRun: false,
    text,
    source: "whisper",
    missingSecrets: [],
    hint: "Transcript from OpenAI Whisper.",
  };
}

/** Zoom cloud recording transcript when meeting UUID/id is known. */
export async function fetchZoomMeetingTranscript(
  meetingId: string,
): Promise<TranscribeResult> {
  const token = process.env.ZOOM_ACCESS_TOKEN?.trim();
  if (!token) {
    const miss = missing([
      "ZOOM_ACCESS_TOKEN",
      "ZOOM_ACCOUNT_ID",
      "ZOOM_CLIENT_ID",
      "ZOOM_CLIENT_SECRET",
    ]);
    return {
      dryRun: true,
      text: null,
      source: "zoom_cloud",
      missingSecrets: miss.includes("ZOOM_ACCESS_TOKEN")
        ? ["ZOOM_ACCESS_TOKEN"]
        : miss,
      hint: "Paste the Zoom VTT/transcript into ingest_transcript, or set Zoom credentials to pull cloud recording transcripts.",
    };
  }

  const enc = encodeURIComponent(meetingId);
  const rec = await fetch(
    `https://api.zoom.us/v2/meetings/${enc}/recordings`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!rec.ok) {
    const err = await rec.text();
    throw new Error(`Zoom recordings ${rec.status}: ${err.slice(0, 400)}`);
  }
  const data = (await rec.json()) as {
    recording_files?: { file_type?: string; download_url?: string }[];
  };
  const transcriptFile = data.recording_files?.find(
    (f) => (f.file_type ?? "").toUpperCase() === "TRANSCRIPT",
  );
  if (!transcriptFile?.download_url) {
    return {
      dryRun: false,
      text: null,
      source: "zoom_cloud",
      missingSecrets: [],
      hint: "No TRANSCRIPT file on this Zoom recording yet. Wait for processing or paste VTT into ingest_transcript.",
    };
  }

  const dl = await fetch(transcriptFile.download_url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!dl.ok) {
    const err = await dl.text();
    throw new Error(`Zoom transcript download ${dl.status}: ${err.slice(0, 400)}`);
  }
  return {
    dryRun: false,
    text: await dl.text(),
    source: "zoom_cloud",
    missingSecrets: [],
    hint: "Transcript pulled from Zoom cloud recording.",
  };
}

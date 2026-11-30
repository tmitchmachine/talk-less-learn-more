/** Google Meet (Calendar API) and Zoom helpers. Dry-run when secrets are missing. */

export type MeetingProvider = "google_meet" | "zoom";

export type MeetingRequest = {
  title: string;
  description?: string;
  startIso: string;
  endIso: string;
  attendeeEmails: string[];
  timezone?: string;
};

export type MeetingResult = {
  provider: MeetingProvider;
  dryRun: boolean;
  title: string;
  startIso: string;
  endIso: string;
  joinUrl: string | null;
  htmlLink: string | null;
  meetingId: string | null;
  attendees: string[];
  missingSecrets: string[];
  hint: string;
};

function missing(names: string[]): string[] {
  return names.filter((n) => !process.env[n]?.trim());
}

export function googleSecretsMissing(): string[] {
  return missing(["GOOGLE_CALENDAR_ACCESS_TOKEN"]);
}

export function zoomSecretsMissing(): string[] {
  // Prefer a ready access token; otherwise account credentials for S2S OAuth.
  if (process.env.ZOOM_ACCESS_TOKEN?.trim()) return [];
  return missing([
    "ZOOM_ACCOUNT_ID",
    "ZOOM_CLIENT_ID",
    "ZOOM_CLIENT_SECRET",
  ]);
}

function dryResult(
  provider: MeetingProvider,
  req: MeetingRequest,
  missingSecrets: string[],
): MeetingResult {
  const slug = encodeURIComponent(req.title.slice(0, 40));
  return {
    provider,
    dryRun: true,
    title: req.title,
    startIso: req.startIso,
    endIso: req.endIso,
    joinUrl: `https://example.invalid/${provider}/${slug}`,
    htmlLink: null,
    meetingId: null,
    attendees: req.attendeeEmails,
    missingSecrets,
    hint:
      provider === "google_meet"
        ? "Set GOOGLE_CALENDAR_ACCESS_TOKEN (OAuth access token with calendar.events scope). Until then, tools return dry-run placeholders."
        : "Set ZOOM_ACCESS_TOKEN, or ZOOM_ACCOUNT_ID + ZOOM_CLIENT_ID + ZOOM_CLIENT_SECRET for server-to-server OAuth.",
  };
}

export async function createGoogleMeet(
  req: MeetingRequest,
): Promise<MeetingResult> {
  const miss = googleSecretsMissing();
  if (miss.length) return dryResult("google_meet", req, miss);

  const token = process.env.GOOGLE_CALENDAR_ACCESS_TOKEN!.trim();
  const body = {
    summary: req.title,
    description: req.description ?? "",
    start: {
      dateTime: req.startIso,
      timeZone: req.timezone ?? "UTC",
    },
    end: {
      dateTime: req.endIso,
      timeZone: req.timezone ?? "UTC",
    },
    attendees: req.attendeeEmails.map((email) => ({ email })),
    conferenceData: {
      createRequest: {
        requestId: `ft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    },
  };

  const res = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Calendar API ${res.status}: ${text.slice(0, 400)}`);
  }

  const data = (await res.json()) as {
    id?: string;
    htmlLink?: string;
    hangoutLink?: string;
    conferenceData?: { entryPoints?: { entryPointType?: string; uri?: string }[] };
  };

  const meetEntry = data.conferenceData?.entryPoints?.find(
    (e) => e.entryPointType === "video",
  );

  return {
    provider: "google_meet",
    dryRun: false,
    title: req.title,
    startIso: req.startIso,
    endIso: req.endIso,
    joinUrl: meetEntry?.uri ?? data.hangoutLink ?? null,
    htmlLink: data.htmlLink ?? null,
    meetingId: data.id ?? null,
    attendees: req.attendeeEmails,
    missingSecrets: [],
    hint: "Google Meet event created on primary calendar.",
  };
}

async function zoomAccessToken(): Promise<string> {
  if (process.env.ZOOM_ACCESS_TOKEN?.trim()) {
    return process.env.ZOOM_ACCESS_TOKEN.trim();
  }
  const accountId = process.env.ZOOM_ACCOUNT_ID!.trim();
  const clientId = process.env.ZOOM_CLIENT_ID!.trim();
  const clientSecret = process.env.ZOOM_CLIENT_SECRET!.trim();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(accountId)}`,
    {
      method: "POST",
      headers: { Authorization: `Basic ${basic}` },
    },
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Zoom OAuth ${res.status}: ${text.slice(0, 400)}`);
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Zoom OAuth response missing access_token");
  return data.access_token;
}

export async function createZoomMeeting(
  req: MeetingRequest,
): Promise<MeetingResult> {
  const miss = zoomSecretsMissing();
  if (miss.length) return dryResult("zoom", req, miss);

  const token = await zoomAccessToken();
  const start = new Date(req.startIso);
  const end = new Date(req.endIso);
  const durationMin = Math.max(
    15,
    Math.round((end.getTime() - start.getTime()) / 60000),
  );

  const body = {
    topic: req.title,
    type: 2,
    start_time: req.startIso,
    duration: durationMin,
    timezone: req.timezone ?? "UTC",
    agenda: req.description ?? "",
    settings: {
      join_before_host: true,
      waiting_room: false,
      meeting_authentication: false,
    },
  };

  const res = await fetch("https://api.zoom.us/v2/users/me/meetings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Zoom API ${res.status}: ${text.slice(0, 400)}`);
  }

  const data = (await res.json()) as {
    id?: number | string;
    join_url?: string;
    start_url?: string;
  };

  return {
    provider: "zoom",
    dryRun: false,
    title: req.title,
    startIso: req.startIso,
    endIso: req.endIso,
    joinUrl: data.join_url ?? null,
    htmlLink: data.start_url ?? null,
    meetingId: data.id != null ? String(data.id) : null,
    attendees: req.attendeeEmails,
    missingSecrets: [],
    hint: "Zoom meeting created. Invite attendees with the join URL (Zoom API does not email guests by default).",
  };
}

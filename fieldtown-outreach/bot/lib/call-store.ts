import {
  CALLS_INDEX_FILE,
  CALLS_INDEX_KEY,
  callFile,
  callKey,
  type CallSession,
} from "./call-debrief.js";

type Host = {
  kv: {
    get(key: string): Promise<unknown>;
    put(key: string, value: unknown): Promise<unknown>;
  };
  files: {
    read(
      path: string,
      options?: { scope?: "deployment" | "session"; encoding?: "utf8" },
    ): Promise<string | undefined>;
    write(
      path: string,
      data: string,
      options?: { scope?: "deployment" | "session" },
    ): Promise<void>;
  };
};

const dep = { scope: "deployment" as const };

async function readIndex(host: Host): Promise<string[]> {
  const fromKv = ((await host.kv.get(CALLS_INDEX_KEY)) as string[] | null) ?? [];
  const raw = await host.files.read(CALLS_INDEX_FILE, {
    ...dep,
    encoding: "utf8",
  });
  let fromFile: string[] = [];
  if (raw?.trim()) {
    try {
      fromFile = JSON.parse(raw) as string[];
    } catch {
      fromFile = [];
    }
  }
  return [...fromKv, ...fromFile]
    .filter((id, i, arr) => arr.indexOf(id) === i)
    .slice(0, 100);
}

export async function saveCall(host: Host, session: CallSession): Promise<void> {
  await host.kv.put(callKey(session.id), session);
  await host.files.write(callFile(session.id), JSON.stringify(session), dep);
  const index = [session.id, ...(await readIndex(host))]
    .filter((id, i, arr) => arr.indexOf(id) === i)
    .slice(0, 100);
  await host.kv.put(CALLS_INDEX_KEY, index);
  await host.files.write(CALLS_INDEX_FILE, JSON.stringify(index), dep);
}

export async function loadCall(
  host: Host,
  callId: string,
): Promise<CallSession | null> {
  const fromKv = (await host.kv.get(callKey(callId))) as CallSession | null;
  if (fromKv) return fromKv;
  const raw = await host.files.read(callFile(callId), {
    ...dep,
    encoding: "utf8",
  });
  if (!raw?.trim()) return null;
  try {
    return JSON.parse(raw) as CallSession;
  } catch {
    return null;
  }
}

export async function listCallIds(host: Host): Promise<string[]> {
  return readIndex(host);
}

import {
  blankMastery,
  MASTERY_FILE,
  MASTERY_KEY,
  type MasteryState,
} from "./mastery.js";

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

export async function loadMastery(host: Host): Promise<MasteryState> {
  const fromKv = (await host.kv.get(MASTERY_KEY)) as MasteryState | null;
  if (fromKv && typeof fromKv === "object") {
    return { ...blankMastery(), ...fromKv };
  }
  const raw = await host.files.read(MASTERY_FILE, { ...dep, encoding: "utf8" });
  if (raw?.trim()) {
    try {
      return { ...blankMastery(), ...(JSON.parse(raw) as MasteryState) };
    } catch {
      /* fall through */
    }
  }
  return blankMastery();
}

export async function saveMastery(
  host: Host,
  state: MasteryState,
): Promise<void> {
  await host.kv.put(MASTERY_KEY, state);
  await host.files.write(MASTERY_FILE, JSON.stringify(state, null, 2), dep);
}

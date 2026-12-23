import { app } from "electron";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_SYNC_SETTINGS, SyncSettings } from "./types";

function settingsPath(): string {
  return path.join(app.getPath("userData"), "neon-sync.json");
}

export async function loadSyncSettings(): Promise<SyncSettings> {
  try {
    const raw = await fs.readFile(settingsPath(), "utf8");
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SYNC_SETTINGS,
      ...parsed,
      enabled: Boolean(parsed.enabled),
    };
  } catch {
    return { ...DEFAULT_SYNC_SETTINGS };
  }
}

export async function saveSyncSettings(
  settings: SyncSettings
): Promise<SyncSettings> {
  const next = {
    ...DEFAULT_SYNC_SETTINGS,
    ...settings,
    enabled: Boolean(settings.enabled),
  };
  await fs.writeFile(settingsPath(), JSON.stringify(next, null, 2));
  return next;
}

export function isSyncActive(settings: SyncSettings): boolean {
  return Boolean(
    settings.enabled && settings.backendUrl.trim() && settings.syncKey.trim()
  );
}

export function assertSafeBackendUrl(backendUrl: string): URL {
  const url = new URL(backendUrl);
  const local =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1";
  if (url.protocol === "https:") return url;
  if (url.protocol === "http:" && local) return url;
  throw new Error("Backend URL must use HTTPS, except for localhost testing");
}

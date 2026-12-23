import { databaseManager } from "../database";
import { SyncClient, FetchLike } from "./client";
import {
  isSyncActive,
  loadSyncSettings,
  saveSyncSettings,
} from "./config";
import { DEFAULT_SYNC_SETTINGS, SyncSettings, SyncSnapshot } from "./types";

export class SyncManager {
  private settings: SyncSettings = { ...DEFAULT_SYNC_SETTINGS };
  private timer: NodeJS.Timeout | null = null;
  private applyingRemote = false;
  private fetchImpl: FetchLike;

  constructor(fetchImpl: FetchLike = fetch) {
    this.fetchImpl = fetchImpl;
  }

  async initialize(): Promise<void> {
    this.settings = await loadSyncSettings();
    databaseManager.onLocalChange(() => {
      this.schedulePush();
    });
  }

  getStatus(): SyncSettings & { active: boolean } {
    return { ...this.settings, active: isSyncActive(this.settings) };
  }

  async updateSettings(
    partial: Partial<SyncSettings>
  ): Promise<SyncSettings & { active: boolean }> {
    this.settings = await saveSyncSettings({
      ...this.settings,
      ...partial,
    });
    return this.getStatus();
  }

  schedulePush(): void {
    if (!isSyncActive(this.settings) || this.applyingRemote) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.syncNow().catch(() => undefined);
    }, 1500);
  }

  async registerAndEnable(backendUrl: string): Promise<SyncSettings & { active: boolean }> {
    const client = new SyncClient(backendUrl, "pending", this.fetchImpl);
    const created = await client.register();
    this.settings = await saveSyncSettings({
      ...this.settings,
      enabled: true,
      backendUrl,
      syncKey: created.syncKey,
      lastError: null,
    });
    await this.syncNow();
    return this.getStatus();
  }

  async loginAndEnable(
    backendUrl: string,
    syncKey: string
  ): Promise<SyncSettings & { active: boolean }> {
    const client = new SyncClient(backendUrl, syncKey, this.fetchImpl);
    await client.login();
    this.settings = await saveSyncSettings({
      ...this.settings,
      enabled: true,
      backendUrl,
      syncKey,
      lastError: null,
    });
    await this.restore();
    return this.getStatus();
  }

  async disable(): Promise<SyncSettings & { active: boolean }> {
    this.settings = await saveSyncSettings({
      ...this.settings,
      enabled: false,
      lastError: null,
    });
    return this.getStatus();
  }

  async syncNow(): Promise<SyncSettings & { active: boolean }> {
    if (!isSyncActive(this.settings)) {
      return this.getStatus();
    }

    try {
      const client = this.client();
      const local = await this.localSnapshot();
      const merged = await client.push(local);
      await this.applyRemote(merged);
      this.settings = await saveSyncSettings({
        ...this.settings,
        lastSyncAt: Date.now(),
        lastError: null,
      });
    } catch (error: any) {
      this.settings = await saveSyncSettings({
        ...this.settings,
        lastError: error.message || "Sync failed",
      });
    }
    return this.getStatus();
  }

  async restore(): Promise<SyncSettings & { active: boolean }> {
    if (!isSyncActive(this.settings)) {
      return this.getStatus();
    }

    try {
      const remote = await this.client().pull();
      await this.applyRemote(remote);
      this.settings = await saveSyncSettings({
        ...this.settings,
        lastSyncAt: Date.now(),
        lastError: null,
      });
    } catch (error: any) {
      this.settings = await saveSyncSettings({
        ...this.settings,
        lastError: error.message || "Restore failed",
      });
    }
    return this.getStatus();
  }

  private client(): SyncClient {
    return new SyncClient(
      this.settings.backendUrl,
      this.settings.syncKey,
      this.fetchImpl
    );
  }

  private async localSnapshot(): Promise<SyncSnapshot> {
    const [conversations, userProfiles, insights] = await Promise.all([
      databaseManager.getAllConversations(),
      databaseManager.getAllUserProfiles(),
      databaseManager.getAllDatingInsights(),
    ]);
    return { conversations, userProfiles, insights };
  }

  private async applyRemote(snapshot: SyncSnapshot): Promise<void> {
    this.applyingRemote = true;
    try {
      for (const conversation of snapshot.conversations || []) {
        await databaseManager.saveConversation(conversation, {
          fromSync: true,
        });
      }
      for (const profile of snapshot.userProfiles || []) {
        await databaseManager.saveUserProfile(profile, { fromSync: true });
      }
      for (const insight of snapshot.insights || []) {
        await databaseManager.saveDatingInsight(insight, { fromSync: true });
      }
    } finally {
      this.applyingRemote = false;
    }
  }
}

export const syncManager = new SyncManager();

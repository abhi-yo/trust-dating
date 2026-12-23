import { Conversation, DatingInsight, UserProfile } from "../database";

export interface SyncSettings {
  enabled: boolean;
  backendUrl: string;
  syncKey: string;
  lastSyncAt: number | null;
  lastError: string | null;
}

export interface SyncSnapshot {
  conversations: Array<Conversation & { updated_at?: number }>;
  userProfiles: Array<UserProfile & { updated_at?: number }>;
  insights: Array<DatingInsight & { updated_at?: number }>;
}

export const DEFAULT_SYNC_SETTINGS: SyncSettings = {
  enabled: false,
  backendUrl: "",
  syncKey: "",
  lastSyncAt: null,
  lastError: null,
};

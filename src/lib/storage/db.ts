import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import {
  DEFAULT_VOICE_PROFILE,
  type ApiSettings,
  type DraftRecord,
  type VoiceProfile,
} from "@/lib/types";
import { DEFAULT_API_SETTINGS } from "@/lib/llm/presets";

const DB_NAME = "beforepost_local_vault";
const DB_VERSION = 1;
const API_SETTINGS_KEY = "beforepost_api_settings_v1";

interface BeforePostDB extends DBSchema {
  drafts: {
    key: string;
    value: DraftRecord;
    indexes: { "by-updated": number };
  };
  kv: {
    key: string;
    value: {
      key: string;
      data: VoiceProfile;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<BeforePostDB>> | null = null;

function getDb(): Promise<IDBPDatabase<BeforePostDB>> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser."));
  }
  if (!dbPromise) {
    dbPromise = openDB<BeforePostDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("drafts")) {
          const store = db.createObjectStore("drafts", { keyPath: "id" });
          store.createIndex("by-updated", "updatedAt");
        }
        if (!db.objectStoreNames.contains("kv")) {
          db.createObjectStore("kv", { keyPath: "key" });
        }
      },
    });
  }
  return dbPromise;
}

export async function listDrafts(): Promise<DraftRecord[]> {
  try {
    const db = await getDb();
    const all = await db.getAllFromIndex("drafts", "by-updated");
    return all.reverse();
  } catch {
    return [];
  }
}

export async function saveDraft(record: DraftRecord): Promise<void> {
  const db = await getDb();
  await db.put("drafts", record);
}

export async function deleteDraft(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("drafts", id);
}

export async function loadVoiceProfile(): Promise<VoiceProfile> {
  try {
    const db = await getDb();
    const entry = await db.get("kv", "voice_profile");
    if (!entry?.data) return { ...DEFAULT_VOICE_PROFILE };
    return {
      ...DEFAULT_VOICE_PROFILE,
      ...entry.data,
      bannedWords: Array.isArray(entry.data.bannedWords)
        ? entry.data.bannedWords
        : [...DEFAULT_VOICE_PROFILE.bannedWords],
      samples: Array.isArray(entry.data.samples) ? entry.data.samples : [],
    };
  } catch {
    return { ...DEFAULT_VOICE_PROFILE };
  }
}

export async function saveVoiceProfile(profile: VoiceProfile): Promise<void> {
  const db = await getDb();
  await db.put("kv", {
    key: "voice_profile",
    data: { ...profile, updatedAt: Date.now() },
  });
}

export function loadApiSettings(): ApiSettings {
  if (typeof window === "undefined") return { ...DEFAULT_API_SETTINGS };
  try {
    const raw = window.localStorage.getItem(API_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_API_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ApiSettings>;
    return {
      ...DEFAULT_API_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_API_SETTINGS };
  }
}

export function saveApiSettings(settings: ApiSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(API_SETTINGS_KEY, JSON.stringify(settings));
}

export interface LocalBackupBundle {
  version: 1;
  exportedAt: number;
  voiceProfile: VoiceProfile;
  drafts: DraftRecord[];
  apiSettings?: Omit<ApiSettings, "apiKey">;
}

export async function exportLocalBackup(): Promise<LocalBackupBundle> {
  const [drafts, voiceProfile] = await Promise.all([
    listDrafts(),
    loadVoiceProfile(),
  ]);
  const settings = loadApiSettings();
  const { apiKey: _omittedKey, ...safeSettings } = settings;
  void _omittedKey;

  return {
    version: 1,
    exportedAt: Date.now(),
    voiceProfile,
    drafts,
    apiSettings: safeSettings,
  };
}

export async function importLocalBackup(
  bundle: unknown
): Promise<{ draftsCount: number }> {
  if (!bundle || typeof bundle !== "object") {
    throw new Error("备份文件格式无效。");
  }
  const obj = bundle as Partial<LocalBackupBundle>;
  if (obj.version !== 1 || !Array.isArray(obj.drafts)) {
    throw new Error("不支持的备份文件版本或内容已损坏。");
  }

  const db = await getDb();
  if (obj.voiceProfile && typeof obj.voiceProfile === "object") {
    await saveVoiceProfile({
      ...DEFAULT_VOICE_PROFILE,
      ...obj.voiceProfile,
    });
  }

  const tx = db.transaction("drafts", "readwrite");
  for (const draft of obj.drafts) {
    if (draft && typeof draft.id === "string") {
      await tx.store.put(draft);
    }
  }
  await tx.done;

  if (obj.apiSettings) {
    const current = loadApiSettings();
    saveApiSettings({
      ...current,
      ...obj.apiSettings,
      apiKey: current.apiKey, // Never overwrite user's key with empty
    });
  }

  return { draftsCount: obj.drafts.length };
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDb();
  await db.clear("drafts");
  await db.clear("kv");
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(API_SETTINGS_KEY);
  }
}

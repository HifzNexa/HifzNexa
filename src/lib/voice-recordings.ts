export type VoiceRecordingSummary = {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  durationSeconds: number;
  mimeType: string;
  createdAt: string;
};

type StoredVoiceRecording = VoiceRecordingSummary & { blob: Blob };

const DB_NAME = "hifznexa-private-media";
const STORE_NAME = "voice-recordings";
const DB_VERSION = 1;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Local recording storage is not supported in this browser."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open local recording storage."));
  });
}

export async function saveVoiceRecording(
  blob: Blob,
  details: { surahNumber: number; ayahNumber: number; durationSeconds: number },
): Promise<VoiceRecordingSummary> {
  const db = await openDatabase();
  const item: StoredVoiceRecording = {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : "recording-" + Date.now() + "-" + Math.random().toString(36).slice(2),
    surahNumber: details.surahNumber,
    ayahNumber: details.ayahNumber,
    durationSeconds: details.durationSeconds,
    mimeType: blob.type || "audio/webm",
    createdAt: new Date().toISOString(),
    blob,
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Could not save recording."));
    tx.onabort = () => reject(tx.error ?? new Error("Recording save was cancelled."));
  });
  db.close();
  const { blob: _blob, ...summary } = item;
  return summary;
}

export async function listVoiceRecordings(): Promise<VoiceRecordingSummary[]> {
  const db = await openDatabase();
  const items = await new Promise<StoredVoiceRecording[]>((resolve, reject) => {
    const request = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result as StoredVoiceRecording[]);
    request.onerror = () => reject(request.error ?? new Error("Could not load saved recordings."));
  });
  db.close();
  return items
    .map(({ blob: _blob, ...summary }) => summary)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getVoiceRecording(id: string): Promise<Blob | null> {
  const db = await openDatabase();
  const item = await new Promise<StoredVoiceRecording | undefined>((resolve, reject) => {
    const request = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result as StoredVoiceRecording | undefined);
    request.onerror = () => reject(request.error ?? new Error("Could not open saved recording."));
  });
  db.close();
  return item?.blob ?? null;
}

export async function deleteVoiceRecording(id: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Could not delete recording."));
  });
  db.close();
}

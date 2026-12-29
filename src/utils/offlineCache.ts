import { SCHEMES } from '../data/schemes';
import { SchemeItem } from '../types';

export const OFFLINE_DIRECTORY_KEY = 'rr_yojana_directory_cache_v1';
export const OFFLINE_CHECKLIST_KEY = 'rr_up_docs_v1';

const IDB_NAME = 'rr_digital_seva_db';
const IDB_STORE = 'offline_cache';
const IDB_VERSION = 1;
const CACHE_SCHEMA_VERSION = 3;

export interface CachedYojanaPayload {
  schemes: SchemeItem[];
  checkedDocs: Record<string, boolean>;
  cachedAt: number;
  schemaVersion?: number;
}

export function normalizeCachedSchemes(rawSchemes: unknown): SchemeItem[] {
  if (!Array.isArray(rawSchemes) || rawSchemes.length === 0) {
    return SCHEMES;
  }

  const bundledById = new Map(SCHEMES.map((s) => [s.id, s]));

  // Only keep active schemes present in the current bundled catalog so removed
  // legacy schemes can never resurface from stale localStorage or IndexedDB caches.
  const seen = new Set<string>();
  const normalized: SchemeItem[] = [];

  for (const entry of rawSchemes) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<SchemeItem>;
    if (typeof item.id !== 'string' || !item.id || seen.has(item.id)) continue;

    const bundled = bundledById.get(item.id);
    if (!bundled) continue;

    seen.add(item.id);
    normalized.push(bundled);
  }

  // Ensure any newly promoted or missing bundled schemes appear in canonical order.
  for (const scheme of SCHEMES) {
    if (!seen.has(scheme.id)) {
      normalized.push(scheme);
    }
  }

  // Always respect canonical catalog ordering so promoted schemes stay at the top.
  const orderIndex = new Map(SCHEMES.map((s, idx) => [s.id, idx]));
  normalized.sort((a, b) => (orderIndex.get(a.id) ?? 999) - (orderIndex.get(b.id) ?? 999));

  return normalized.length > 0 ? normalized : SCHEMES;
}

function openCacheDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(value, key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('IndexedDB write failed'));
    };
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openCacheDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as T | undefined) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('IndexedDB read failed'));
    };
  });
}

export function loadLocalStorageSnapshot(): CachedYojanaPayload {
  let schemes: SchemeItem[] = SCHEMES;
  let checkedDocs: Record<string, boolean> = {};
  let cachedAt = Date.now();

  if (typeof localStorage !== 'undefined') {
    try {
      const dirRaw = localStorage.getItem(OFFLINE_DIRECTORY_KEY);
      if (dirRaw) {
        const parsed = JSON.parse(dirRaw) as {
          schemes?: SchemeItem[];
          cachedAt?: number;
          schemaVersion?: number;
        };
        if (Array.isArray(parsed.schemes) && parsed.schemes.length > 0) {
          schemes = normalizeCachedSchemes(parsed.schemes);
        }
        if (typeof parsed.cachedAt === 'number') {
          cachedAt = parsed.cachedAt;
        }
      }
    } catch {
      // Fallback to bundled schemes
    }

    try {
      const docsRaw = localStorage.getItem(OFFLINE_CHECKLIST_KEY);
      if (docsRaw) {
        checkedDocs = JSON.parse(docsRaw) as Record<string, boolean>;
      }
    } catch {
      checkedDocs = {};
    }
  }

  return { schemes, checkedDocs, cachedAt, schemaVersion: CACHE_SCHEMA_VERSION };
}

export async function persistOfflineCache(payload: {
  schemes: SchemeItem[];
  checkedDocs: Record<string, boolean>;
}): Promise<number> {
  const cachedAt = Date.now();
  const normalizedSchemes = normalizeCachedSchemes(payload.schemes);

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(
        OFFLINE_DIRECTORY_KEY,
        JSON.stringify({
          schemes: normalizedSchemes,
          cachedAt,
          schemaVersion: CACHE_SCHEMA_VERSION,
        })
      );
      localStorage.setItem(OFFLINE_CHECKLIST_KEY, JSON.stringify(payload.checkedDocs));
    } catch {
      // Ignore storage quota errors
    }
  }

  try {
    await idbSet('yojana_state', {
      schemes: normalizedSchemes,
      checkedDocs: payload.checkedDocs,
      cachedAt,
      schemaVersion: CACHE_SCHEMA_VERSION,
    });
  } catch {
    // localStorage mirror already persisted
  }

  return cachedAt;
}

export async function hydrateOfflineCache(): Promise<CachedYojanaPayload> {
  const local = loadLocalStorageSnapshot();
  const hasLocalChecklistKey =
    typeof localStorage !== 'undefined' && localStorage.getItem(OFFLINE_CHECKLIST_KEY) !== null;

  try {
    const idbData = await idbGet<CachedYojanaPayload>('yojana_state');
    if (idbData && Array.isArray(idbData.schemes) && idbData.schemes.length > 0) {
      return {
        schemes: normalizeCachedSchemes(idbData.schemes),
        checkedDocs: hasLocalChecklistKey ? local.checkedDocs : idbData.checkedDocs || {},
        cachedAt: idbData.cachedAt || local.cachedAt,
        schemaVersion: CACHE_SCHEMA_VERSION,
      };
    }
  } catch {
    // Use localStorage snapshot seamlessly
  }
  return local;
}

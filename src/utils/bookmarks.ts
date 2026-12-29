import { SCHEMES } from '../data/schemes';
import { SchemeItem } from '../types';

export const BOOKMARKS_STORAGE_KEY = 'rr_yojana_bookmarks_v1';

const VALID_SCHEME_IDS = new Set(SCHEMES.map((s) => s.id));

/**
 * Normalizes a raw bookmark ID list: deduplicates, preserves order,
 * and drops any IDs no longer present in the canonical scheme catalog.
 */
export function normalizeBookmarkedIds(rawIds: unknown): string[] {
  if (!Array.isArray(rawIds)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of rawIds) {
    if (typeof id !== 'string' || !VALID_SCHEME_IDS.has(id) || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
  }
  return result;
}

export function toggleSchemeBookmark(currentIds: string[], schemeId: string): string[] {
  if (!VALID_SCHEME_IDS.has(schemeId)) {
    return normalizeBookmarkedIds(currentIds);
  }
  const normalized = normalizeBookmarkedIds(currentIds);
  if (normalized.includes(schemeId)) {
    return normalized.filter((id) => id !== schemeId);
  }
  // Prepend newest bookmarked scheme so it appears first in the pinned strip
  return [schemeId, ...normalized];
}

export function getBookmarkedSchemes(
  schemes: SchemeItem[],
  bookmarkedIds: string[]
): SchemeItem[] {
  const normalized = normalizeBookmarkedIds(bookmarkedIds);
  if (normalized.length === 0) return [];
  const byId = new Map(schemes.map((s) => [s.id, s]));
  const pinned: SchemeItem[] = [];
  for (const id of normalized) {
    const found = byId.get(id);
    if (found) pinned.push(found);
  }
  return pinned;
}

export function loadBookmarkedSchemeIds(
  storage?: Pick<Storage, 'getItem'>
): string[] {
  const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!target) return [];
  try {
    const raw = target.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    return normalizeBookmarkedIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveBookmarkedSchemeIds(
  ids: string[],
  storage?: Pick<Storage, 'setItem'>
): string[] {
  const normalized = normalizeBookmarkedIds(ids);
  const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (target) {
    try {
      target.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  return normalized;
}

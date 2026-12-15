import {
  ApplicationTrackerItem,
  AppPreferences,
  FormOrderLedgerEntry,
  TrackerStatus,
  WhatsAppReceiptStatus,
} from '../types';
import {
  DEFAULT_ELIGIBILITY,
  OFFLINE_CHECKLIST_KEY,
  persistOfflineCache,
} from './offlineCache';
import { SCHEMES } from '../data/schemes';

export const PREFERENCES_KEY = 'rr_app_preferences_v1';
export const APP_TRACKER_KEY = 'rr_application_tracker_v1';
export const FORM_ORDERS_KEY = 'rr_form_orders_ledger_v1';

export const DEFAULT_PREFERENCES: AppPreferences = {
  hapticFeedback: true,
  seniorLargeText: false,
};

export function loadPreferences(): AppPreferences {
  if (typeof localStorage === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      hapticFeedback:
        typeof parsed.hapticFeedback === 'boolean'
          ? parsed.hapticFeedback
          : DEFAULT_PREFERENCES.hapticFeedback,
      seniorLargeText:
        typeof parsed.seniorLargeText === 'boolean'
          ? parsed.seniorLargeText
          : DEFAULT_PREFERENCES.seniorLargeText,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function triggerHaptic(enabled: boolean, durationMs = 14): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // Vibration unsupported or blocked
    }
  }
}

export async function resetAllSavedChecklists(): Promise<void> {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(OFFLINE_CHECKLIST_KEY, JSON.stringify({}));
    } catch {
      // Ignore storage error
    }
  }
  await persistOfflineCache({
    schemes: SCHEMES,
    checkedDocs: {},
    eligibility: DEFAULT_ELIGIBILITY,
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rr-checklists-reset'));
  }
}

/* Application & ID Tracker (Local-Only) */
export function loadApplicationTracker(): ApplicationTrackerItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(APP_TRACKER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ApplicationTrackerItem =>
        Boolean(item && typeof item.id === 'string' && typeof item.referenceNo === 'string')
    );
  } catch {
    return [];
  }
}

export function saveApplicationTracker(items: ApplicationTrackerItem[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(APP_TRACKER_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage error
  }
}

export function addTrackerEntry(
  current: ApplicationTrackerItem[],
  label: string,
  referenceNo: string,
  status: TrackerStatus = 'submitted'
): ApplicationTrackerItem[] {
  const cleanRef = referenceNo.trim();
  const cleanLabel = label.trim() || 'Citizen Application';
  if (!cleanRef) return current;
  const entry: ApplicationTrackerItem = {
    id: `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: cleanLabel,
    referenceNo: cleanRef,
    status,
    savedAt: Date.now(),
  };
  const next = [entry, ...current].slice(0, 25);
  saveApplicationTracker(next);
  return next;
}

const TRACKER_STATUS_ORDER: TrackerStatus[] = ['submitted', 'in_review', 'approved'];

export function cycleTrackerStatus(
  current: ApplicationTrackerItem[],
  id: string
): ApplicationTrackerItem[] {
  const next = current.map((item) => {
    if (item.id !== id) return item;
    const idx = TRACKER_STATUS_ORDER.indexOf(item.status);
    const nextStatus = TRACKER_STATUS_ORDER[(idx + 1) % TRACKER_STATUS_ORDER.length];
    return { ...item, status: nextStatus };
  });
  saveApplicationTracker(next);
  return next;
}

export function removeTrackerEntry(
  current: ApplicationTrackerItem[],
  id: string
): ApplicationTrackerItem[] {
  const next = current.filter((item) => item.id !== id);
  saveApplicationTracker(next);
  return next;
}

/* Saved Form Requests Ledger */
export function loadFormOrderLedger(): FormOrderLedgerEntry[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FORM_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is FormOrderLedgerEntry =>
        Boolean(entry && typeof entry.id === 'string' && typeof entry.serviceLabel === 'string')
    );
  } catch {
    return [];
  }
}

export function saveFormOrderLedger(entries: FormOrderLedgerEntry[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(FORM_ORDERS_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage error
  }
}

export function appendFormOrderLedger(
  current: FormOrderLedgerEntry[],
  input: Omit<FormOrderLedgerEntry, 'id' | 'submittedAt'>
): FormOrderLedgerEntry[] {
  const entry: FormOrderLedgerEntry = {
    ...input,
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    submittedAt: Date.now(),
  };
  const next = [entry, ...current].slice(0, 25);
  saveFormOrderLedger(next);
  return next;
}

const RECEIPT_STATUS_ORDER: WhatsAppReceiptStatus[] = [
  'pending',
  'whatsapp_sent',
  'receipt_received',
];

export function cycleOrderReceiptStatus(
  current: FormOrderLedgerEntry[],
  id: string
): FormOrderLedgerEntry[] {
  const next = current.map((entry) => {
    if (entry.id !== id) return entry;
    const idx = RECEIPT_STATUS_ORDER.indexOf(entry.receiptStatus);
    const nextStatus = RECEIPT_STATUS_ORDER[(idx + 1) % RECEIPT_STATUS_ORDER.length];
    return { ...entry, receiptStatus: nextStatus };
  });
  saveFormOrderLedger(next);
  return next;
}

export function removeFormOrderEntry(
  current: FormOrderLedgerEntry[],
  id: string
): FormOrderLedgerEntry[] {
  const next = current.filter((entry) => entry.id !== id);
  saveFormOrderLedger(next);
  return next;
}

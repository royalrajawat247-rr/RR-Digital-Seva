import {
  ApplicationTrackerItem,
  AppPreferences,
  FormOrderLedgerEntry,
  Language,
  NotificationChannel,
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
  deadlineAlerts: false,
  alertChannel: 'whatsapp',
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
      deadlineAlerts:
        typeof parsed.deadlineAlerts === 'boolean'
          ? parsed.deadlineAlerts
          : DEFAULT_PREFERENCES.deadlineAlerts,
      alertChannel:
        parsed.alertChannel === 'sms' || parsed.alertChannel === 'whatsapp'
          ? parsed.alertChannel
          : DEFAULT_PREFERENCES.alertChannel,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function buildSampleDeadlineAlert(
  channel: NotificationChannel,
  lang: Language
): {
  headline: string;
  schemeName: string;
  daysRemaining: number;
  messageText: string;
  directUrl: string;
} {
  const isHi = lang === 'hi';
  const headline = isHi
    ? '🔔 [दैनिक अलर्ट] आगामी सरकारी योजना डेडलाइन'
    : '🔔 [Daily Alert] Upcoming Sarkari Yojana Deadline';
  const schemeName = isHi
    ? 'मुख्यमंत्री कमल योजना (UP) व UPSSSC OTR'
    : 'CM Kamal Yojana (UP) & UPSSSC OTR';
  const daysRemaining = 3;

  const messageText = isHi
    ? `🔔 [RR Digital Seva] दैनिक योजना डेडलाइन अलर्ट:\n⚠️ ${schemeName} की अंतिम तिथि में केवल ${daysRemaining} दिन शेष हैं!\n• 4 अनिवार्य दस्तावेज़ (आधार, वोटर कार्ड, बैंक पासबुक, फैमिली आईडी) तैयार रखें।\n• आधिकारिक up.gov.in पर सत्यापन करें।\n• डिजिटल सहायता: RR Digital Seva • by RR Tech Labs`
    : `🔔 [RR Digital Seva] Daily Yojana Deadline Alert:\n⚠️ Only ${daysRemaining} days remaining for ${schemeName} application window!\n• Keep your 4 mandatory documents ready (Aadhaar, Voter ID, Bank Passbook, Family ID).\n• Verify details on the official up.gov.in portal.\n• Citizen Desk: RR Digital Seva • by RR Tech Labs`;

  const directUrl =
    channel === 'whatsapp'
      ? `https://wa.me/?text=${encodeURIComponent(messageText)}`
      : `sms:?body=${encodeURIComponent(messageText)}`;

  return {
    headline,
    schemeName,
    daysRemaining,
    messageText,
    directUrl,
  };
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

const STATUS_LABELS: Record<TrackerStatus, { en: string; hi: string }> = {
  submitted: { en: 'Submitted', hi: 'दर्ज हुआ' },
  in_review: { en: 'In Review', hi: 'जांच में' },
  approved: { en: 'Approved', hi: 'स्वीकृत' },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getReceiptVerificationCode(item: ApplicationTrackerItem): string {
  const raw = item.id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase();
  return `RR-${raw || '000001'}`;
}

export function formatApplicationReceiptText(
  item: ApplicationTrackerItem,
  lang: Language
): string {
  const statusText = (STATUS_LABELS[item.status] || STATUS_LABELS.submitted)[lang];
  const savedDate = new Date(item.savedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const code = getReceiptVerificationCode(item);

  if (lang === 'hi') {
    return [
      'RR Digital Seva • नागरिक आवेदन रसीद',
      'प्रकाशक: RR Tech Labs',
      `रसीद कोड: ${code}`,
      `योजना / सेवा: ${item.label}`,
      `आवेदन / रसीद नंबर: ${item.referenceNo}`,
      `स्थिति: ${statusText}`,
      `सहेजने की तिथि: ${savedDate}`,
      'नोट: यह आपके डिवाइस पर सहेजी गई डिजिटल संदर्भ रसीद है। आधिकारिक सत्यापन संबंधित .gov.in पोर्टल पर मान्य होगा।',
    ].join('\n');
  }

  return [
    'RR Digital Seva • Citizen Acknowledgement Receipt',
    'Publisher: RR Tech Labs',
    `Receipt Code: ${code}`,
    `Scheme / Service: ${item.label}`,
    `Application / Receipt No.: ${item.referenceNo}`,
    `Status: ${statusText}`,
    `Saved On: ${savedDate}`,
    'Note: Self-archived digital reference receipt stored on your device. Official status applies on the respective .gov.in portal.',
  ].join('\n');
}

export function buildPrintableReceiptHtml(
  item: ApplicationTrackerItem,
  lang: Language
): string {
  const statusText = (STATUS_LABELS[item.status] || STATUS_LABELS.submitted)[lang];
  const savedDate = new Date(item.savedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const code = getReceiptVerificationCode(item);
  const title =
    lang === 'hi'
      ? 'RR Digital Seva — नागरिक आवेदन रसीद'
      : 'RR Digital Seva — Citizen Acknowledgement Receipt';

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} (${escapeHtml(item.referenceNo)})</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
    .slip { max-width: 560px; margin: 0 auto; background: #fff; border: 2px solid #0f172a; border-radius: 12px; padding: 24px; }
    .header { border-bottom: 1px dashed #94a3b8; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .brand { font-weight: 800; font-size: 18px; }
    .sub { font-size: 12px; color: #475569; margin-top: 2px; }
    .code { font-family: monospace; font-weight: 700; font-size: 12px; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 4px 8px; border-radius: 6px; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    .label { color: #475569; }
    .val { font-weight: 700; text-align: right; word-break: break-all; }
    .mono { font-family: monospace; font-size: 15px; }
    .note { margin-top: 16px; font-size: 11px; color: #475569; line-height: 1.5; }
    @media print { body { background: #fff; padding: 0; } .slip { border-width: 1.5px; } }
  </style>
</head>
<body>
  <article class="slip">
    <div class="header">
      <div>
        <div class="brand">RR Digital Seva</div>
        <div class="sub">${lang === 'hi' ? 'नागरिक आवेदन रसीद • RR Tech Labs' : 'Citizen Acknowledgement Slip • RR Tech Labs'}</div>
      </div>
      <span class="code">${escapeHtml(code)}</span>
    </div>
    <div class="row"><span class="label">${lang === 'hi' ? 'योजना / सेवा' : 'Scheme / Service'}</span><span class="val">${escapeHtml(item.label)}</span></div>
    <div class="row"><span class="label">${lang === 'hi' ? 'रसीद / आवेदन नं.' : 'Receipt / App No.'}</span><span class="val mono">${escapeHtml(item.referenceNo)}</span></div>
    <div class="row"><span class="label">${lang === 'hi' ? 'स्थिति' : 'Status'}</span><span class="val">${escapeHtml(statusText)}</span></div>
    <div class="row"><span class="label">${lang === 'hi' ? 'दिनांक व समय' : 'Saved On'}</span><span class="val">${escapeHtml(savedDate)}</span></div>
    <p class="note">${lang === 'hi' ? 'यह आपके डिवाइस पर सहेजी गई ऑफ़लाइन डिजिटल संदर्भ रसीद है। अंतिम सत्यापन संबंधित .gov.in पोर्टल पर मान्य होगा।' : 'Self-archived offline digital acknowledgement slip stored locally on your device. Official status applies on the respective .gov.in portal.'}</p>
  </article>
</body>
</html>`;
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

// External URLs assembled from parts so preview proxies never rewrite them.
export const RR_SITE_URL = 'https://' + 'rr-digital-seva' + '.web.app/';
export const RR_TECH_LABS_URL = 'https://' + 'rr-tech-labs' + '.web.app/';

export const APP_URLS = {
  'jobready-cv': 'https://' + 'jobready-resume-cv-maker' + '.web.app/',
  purepdf: 'https://' + 'purepdf-offline-pdf-scan-72f70' + '.web.app/',
  'royal-vault': 'https://' + 'calculator-royal-vault' + '.web.app/',
  'rr-digital-seva': RR_SITE_URL,
  'stylish-fonts': 'https://' + 'stylish-fonts-nicknames' + '.web.app/',
  'billbook-gst': 'https://' + 'billbook-gst-udhaar-khata' + '.web.app/',
} as const;

export const SOCIAL_URLS = {
  instagram: ['https:/', 'instagram.com', 'rrtech_labs_official?fqnt=M2Roa2lvM2JwbW0x'].join('/'),
  telegram: ['https:/', 't.me', 'rrtechlabs_official'].join('/'),
  whatsappChannel: ['https:/', 'whatsapp.com', 'channel/0029VbAJ6Hf7j6gE2eUF6a2Z'].join('/'),
} as const;

export const RR_LOCAL_STORAGE_KEYS = [
  'rr_lang_v1',
  'rr_theme_v1',
  'rr_yojana_directory_cache_v1',
  'rr_app_preferences_v1',
  'rr_application_tracker_v1',
  'rr_form_orders_ledger_v1',
  'rr_quiz_result_v1',
  'rr_quiz_input_v1',
  'rr_quiz_filter_active_v1',
  'rr_yojana_bookmarks_v1',
  'rr_support_tickets_v1',
] as const;

export function clearRRLocalStorage(storage?: Pick<Storage, 'removeItem'>): number {
  const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!target) return 0;
  let removed = 0;
  for (const key of RR_LOCAL_STORAGE_KEYS) {
    try {
      target.removeItem(key);
      removed += 1;
    } catch {
      // Ignore individual key errors
    }
  }
  return removed;
}

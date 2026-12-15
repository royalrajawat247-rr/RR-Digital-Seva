import { FormAssistValues, Language } from '../types';
import { normalizeWhatsAppDigits } from './logic';

export interface SharePayload {
  title: string;
  text: string;
  url?: string;
}

export type ShareOutcome = 'native' | 'whatsapp' | 'copied' | 'cancelled';

export function buildAppSharePayload(lang: Language, appUrl: string): SharePayload {
  if (lang === 'hi') {
    return {
      title: 'RR Digital Seva • सरकारी योजना व नागरिक हब',
      text: 'यूपी व केंद्रीय योजनाओं, आधार/पैन/ई-डिस्ट्रिक्ट पोर्टल और मुफ्त PDF/CV टूल्स के लिए RR Digital Seva (RR Tech Labs) देखें:',
      url: appUrl,
    };
  }
  return {
    title: 'RR Digital Seva • Sarkari Yojana & Citizen Hub',
    text: 'Check out RR Digital Seva by RR Tech Labs — verified UP & Central Sarkari Yojana guides, ID/RTO links, and free utility tools:',
    url: appUrl,
  };
}

export function buildAssistanceSharePayload(
  values: FormAssistValues,
  serviceLabel: string,
  lang: Language
): SharePayload {
  const digits = normalizeWhatsAppDigits(values.whatsapp);
  if (lang === 'hi') {
    return {
      title: `RR Digital Seva फॉर्म सहायता: ${serviceLabel}`,
      text: [
        `सेवा: ${serviceLabel}`,
        `नाम: ${values.fullName.trim()}`,
        `WhatsApp: +91 ${digits}`,
        `ईमेल: ${values.email.trim()}`,
        values.notes.trim() ? `विवरण: ${values.notes.trim()}` : '',
        'संपर्क: royalrajawat247@gmail.com (RR Tech Labs)',
      ]
        .filter(Boolean)
        .join('\n'),
    };
  }
  return {
    title: `RR Digital Seva Form Request: ${serviceLabel}`,
    text: [
      `Service: ${serviceLabel}`,
      `Name: ${values.fullName.trim()}`,
      `WhatsApp: +91 ${digits}`,
      `Email: ${values.email.trim()}`,
      values.notes.trim() ? `Notes: ${values.notes.trim()}` : '',
      'Desk: royalrajawat247@gmail.com (RR Tech Labs)',
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

export async function triggerWebShareWithFallback(payload: SharePayload): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share(payload);
      return 'native';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to WhatsApp/clipboard fallback
    }
  }

  const combinedText = payload.url ? `${payload.text} ${payload.url}` : payload.text;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(combinedText);
      return 'copied';
    } catch {
      // Fallback to WhatsApp link
    }
  }

  if (typeof document !== 'undefined') {
    const waAnchor = document.createElement('a');
    waAnchor.href = `https://wa.me/?text=${encodeURIComponent(combinedText)}`;
    waAnchor.target = '_blank';
    waAnchor.rel = 'noopener noreferrer';
    waAnchor.style.display = 'none';
    document.body.appendChild(waAnchor);
    waAnchor.click();
    document.body.removeChild(waAnchor);
    return 'whatsapp';
  }

  return 'cancelled';
}

export type Language = 'en' | 'hi';

export type ThemeId = 'cosmic' | 'leaves' | 'amoled';

export type TabId = 'yojana' | 'form' | 'tools' | 'support';

export type SchemeCategory = 'all' | 'up' | 'central' | 'id' | 'jobs';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface PortalLink {
  label: BilingualText;
  url: string;
}

export interface SchemeItem {
  id: string;
  category: Exclude<SchemeCategory, 'all'>;
  categoryLabel: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  benefitSummary: BilingualText;
  steps: {
    en: string[];
    hi: string[];
  };
  requiredDocs: {
    en: string[];
    hi: string[];
  };
  links: PortalLink[];
  keywords: string[];
  featuredKamal?: boolean;
}

export interface KamalEligibilityInput {
  isUPResident: boolean;
  age18Plus: boolean;
  annualIncomeWithinLimit: boolean;
}

export interface KamalEligibilityResult {
  eligible: boolean;
  headline: BilingualText;
  detail: BilingualText;
}

export interface FormAssistValues {
  serviceId: string;
  fullName: string;
  whatsapp: string;
  email: string;
  notes: string;
}

export type FormAssistErrors = Partial<Record<'serviceId' | 'fullName' | 'whatsapp' | 'email', string>>;

export interface FreeToolApp {
  id: string;
  name: string;
  category: BilingualText;
  description: BilingualText;
  url: string;
  accentClass: string;
}

export type OrderChannel = 'email' | 'whatsapp';
export type WhatsAppReceiptStatus = 'pending' | 'whatsapp_sent' | 'receipt_received';

export interface FormOrderLedgerEntry {
  id: string;
  serviceId: string;
  serviceLabel: string;
  serviceFee: string;
  fullName: string;
  whatsapp: string;
  email: string;
  notes: string;
  channel: OrderChannel;
  receiptStatus: WhatsAppReceiptStatus;
  submittedAt: number;
}

export type TrackerStatus = 'submitted' | 'in_review' | 'approved';

export interface ApplicationTrackerItem {
  id: string;
  label: string;
  referenceNo: string;
  status: TrackerStatus;
  savedAt: number;
}

export interface AppPreferences {
  hapticFeedback: boolean;
  seniorLargeText: boolean;
}

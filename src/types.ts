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

export type NotificationChannel = 'whatsapp' | 'sms';

export interface AppPreferences {
  hapticFeedback: boolean;
  seniorLargeText: boolean;
  deadlineAlerts: boolean;
  alertChannel: NotificationChannel;
}

export type AgeRange = '18-25' | '26-40' | '41-59' | '60+';
export type IncomeRange = 'under_1l' | '1l_2.5l' | '2.5l_5l' | 'above_5l';
export type OccupationType =
  | 'farmer'
  | 'student'
  | 'worker'
  | 'business'
  | 'salaried'
  | 'unemployed'
  | 'senior_homemaker';
export type StateResidency = 'up' | 'other';

export interface QuizInput {
  ageRange: AgeRange;
  incomeRange: IncomeRange;
  occupation: OccupationType;
  stateResidency: StateResidency;
  specialNeed?: string;
}

export interface SchemeMatchResult {
  schemeId: string;
  schemeTitle: BilingualText;
  categoryLabel: BilingualText;
  matchScore: number;
  highlightReason: BilingualText;
  keyBenefits: BilingualText;
  eligibilityStatus: 'eligible' | 'conditionally_eligible' | 'recommended';
}

export interface QuizEvaluationResult {
  timestamp: number;
  profileSummary: BilingualText;
  topMatches: SchemeMatchResult[];
  aiAdvice: BilingualText;
  estimatedAnnualBenefit: BilingualText;
  source: 'ai_engine' | 'offline_engine';
}


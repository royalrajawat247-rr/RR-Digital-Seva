import {
  FormAssistErrors,
  FormAssistValues,
  KamalEligibilityInput,
  KamalEligibilityResult,
  Language,
  QuizInput,
  SchemeCategory,
  SchemeItem,
  ThemeId,
} from '../types';

export const SUPPORT_EMAIL = 'royalrajawat247@gmail.com';

const THEME_ORDER: ThemeId[] = ['cosmic', 'leaves', 'amoled'];

export function cycleTheme(current: ThemeId): ThemeId {
  const index = THEME_ORDER.indexOf(current);
  if (index === -1) return 'cosmic';
  return THEME_ORDER[(index + 1) % THEME_ORDER.length];
}

export function doesSchemeMatchQuiz(item: SchemeItem, quiz: QuizInput): boolean {
  // 1. State residency filter: UP-only schemes require UP domicile
  if (quiz.stateResidency === 'other' && item.category === 'up') {
    return false;
  }

  // 2. Family income filter
  const isBPLorEWS = quiz.incomeRange === 'under_1l' || quiz.incomeRange === '1l_2.5l';
  if (item.id === 'cm-kamal-yojana' && !isBPLorEWS && quiz.specialNeed !== 'certs') {
    return false;
  }
  if (
    item.id === 'ayushman-pm-kisan' &&
    quiz.incomeRange === 'above_5l' &&
    quiz.ageRange !== '60+' &&
    quiz.occupation !== 'farmer' &&
    quiz.specialNeed !== 'health'
  ) {
    return false;
  }

  // 3. Age group & occupation relevance for Jobs / Exams
  if (
    item.id === 'sarkari-jobs-admit' &&
    (quiz.ageRange === '60+' || quiz.ageRange === '41-59') &&
    quiz.occupation !== 'student' &&
    quiz.occupation !== 'unemployed' &&
    quiz.specialNeed !== 'jobs'
  ) {
    return false;
  }

  return true;
}

export function filterSchemes(
  schemes: SchemeItem[],
  category: SchemeCategory,
  query: string,
  quizFilter?: QuizInput | null
): SchemeItem[] {
  const normalized = query.trim().toLowerCase();
  return schemes.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (quizFilter && !doesSchemeMatchQuiz(item, quizFilter)) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    const haystack = [
      item.title.en,
      item.title.hi,
      item.subtitle.en,
      item.subtitle.hi,
      item.benefitSummary.en,
      item.benefitSummary.hi,
      item.categoryLabel.en,
      item.categoryLabel.hi,
      ...item.keywords,
      ...item.links.map((l) => l.label.en),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}

export function evaluateKamalEligibility(input: KamalEligibilityInput): KamalEligibilityResult {
  const eligible = input.isUPResident && input.age18Plus && input.annualIncomeWithinLimit;
  if (eligible) {
    return {
      eligible: true,
      headline: {
        en: 'Eligible for Primary Review',
        hi: 'प्राथमिक पात्रता पूर्ण है',
      },
      detail: {
        en: 'You meet the residency, age (18+), and household income checks. Prepare all 4 documents below and verify official notices on up.gov.in.',
        hi: 'आप निवास, आयु (18+) और आय मानदंड पूरे करते हैं। नीचे दिए सभी 4 दस्तावेज़ तैयार रखें और up.gov.in पर आधिकारिक सूचना जांचें।',
      },
    };
  }

  const missing: { en: string[]; hi: string[] } = { en: [], hi: [] };
  if (!input.isUPResident) {
    missing.en.push('Uttar Pradesh residency');
    missing.hi.push('उत्तर प्रदेश का स्थायी निवास');
  }
  if (!input.age18Plus) {
    missing.en.push('minimum age 18+');
    missing.hi.push('न्यूनतम आयु 18+ वर्ष');
  }
  if (!input.annualIncomeWithinLimit) {
    missing.en.push('income within scheme limit');
    missing.hi.push('निर्धारित वार्षिक आय सीमा');
  }

  return {
    eligible: false,
    headline: {
      en: 'Criteria Not Fully Met',
      hi: 'सभी पात्रता शर्तें पूर्ण नहीं हैं',
    },
    detail: {
      en: `Requires: ${missing.en.join(', ')}. Check alternate central or state schemes in the directory.`,
      hi: `आवश्यक शर्तें: ${missing.hi.join(', ')}। अन्य पात्र योजनाओं के लिए निर्देशिका देखें।`,
    },
  };
}

export function normalizeWhatsAppDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function validateFormAssist(values: FormAssistValues, lang: Language): FormAssistErrors {
  const errors: FormAssistErrors = {};
  const isHi = lang === 'hi';

  if (!values.serviceId.trim()) {
    errors.serviceId = isHi ? 'कृपया एक सेवा चुनें।' : 'Please choose a service.';
  }

  const trimmedName = values.fullName.trim();
  if (trimmedName.length < 2) {
    errors.fullName = isHi
      ? 'कृपया कम से कम 2 अक्षरों का पूरा नाम लिखें।'
      : 'Please enter your full name (at least 2 characters).';
  }

  const digits = normalizeWhatsAppDigits(values.whatsapp);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    errors.whatsapp = isHi
      ? 'कृपया 10 अंकों का मान्य भारतीय WhatsApp नंबर दर्ज करें (6-9 से शुरू)।'
      : 'Enter a valid 10-digit WhatsApp mobile number (starting with 6–9).';
  }

  const emailTrimmed = values.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = isHi
      ? 'कृपया एक मान्य ईमेल पता दर्ज करें।'
      : 'Please enter a valid email address.';
  }

  return errors;
}

export function buildAssistanceMailto(
  values: FormAssistValues,
  serviceLabel: string,
  serviceFee?: string
): string {
  const digits = normalizeWhatsAppDigits(values.whatsapp);
  const subject = `[RR Digital Seva] Order (${serviceFee ?? 'Standard'}): ${serviceLabel} - ${values.fullName.trim()}`;
  const bodyLines = [
    'Hello RR Tech Labs Team,',
    '',
    'I would like to place an online form assistance order via RR Digital Seva:',
    `Service: ${serviceLabel}`,
    serviceFee
      ? `Transparent Service Charge: ${serviceFee} (Govt portal fees, if any, paid separately at actuals)`
      : '',
    `Full Name: ${values.fullName.trim()}`,
    `WhatsApp Number: +91 ${digits}`,
    `Email: ${values.email.trim()}`,
    `Notes: ${values.notes.trim() || 'N/A'}`,
    '',
    'Sent from RR Digital Seva • Sarkari Yojana & Citizen Hub',
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function buildAssistanceWhatsAppOrderUrl(
  values: FormAssistValues,
  serviceLabel: string,
  lang: Language,
  serviceFee?: string
): string {
  const digits = normalizeWhatsAppDigits(values.whatsapp);
  const lines =
    lang === 'hi'
      ? [
          '*RR Digital Seva — ऑनलाइन फॉर्म सहायता ऑर्डर*',
          `सेवा: ${serviceLabel}`,
          serviceFee ? `सेवा शुल्क: ${serviceFee} (सरकारी शुल्क, यदि लागू हो, अलग से)` : '',
          `नाम: ${values.fullName.trim()}`,
          `WhatsApp: +91 ${digits}`,
          `ईमेल: ${values.email.trim()}`,
          `विवरण: ${values.notes.trim() || 'N/A'}`,
          '',
          'RR Tech Labs सहायता डेस्क',
        ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      : [
          '*RR Digital Seva — Online Form Assistance Order*',
          `Service: ${serviceLabel}`,
          serviceFee
            ? `Service Charge: ${serviceFee} (Govt portal fees, if any, at actuals)`
            : '',
          `Full Name: ${values.fullName.trim()}`,
          `WhatsApp: +91 ${digits}`,
          `Email: ${values.email.trim()}`,
          `Notes: ${values.notes.trim() || 'N/A'}`,
          '',
          'Sent to RR Tech Labs Citizen Desk',
        ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppShareUrl(lang: Language): string {
  const message =
    lang === 'hi'
      ? 'RR Digital Seva • Sarkari Yojana & Citizen Hub (RR Tech Labs) — यूपी व केंद्रीय योजनाओं, आधार/पैन/ई-डिस्ट्रिक्ट लिंक और मुफ्त PDF टूल्स के लिए उपयोगी ऐप देखें!'
      : 'Check out RR Digital Seva • Sarkari Yojana & Citizen Hub by RR Tech Labs — verified UP & Central scheme guides, ID/RTO links, and free PDF/CV tools!';
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function formatDocsForWhatsApp(
  schemeTitle: string,
  docs: string[] = [],
  portalUrl: string,
  lang: Language
): string {
  const safeDocs = Array.isArray(docs) ? docs : [];
  const header =
    lang === 'hi'
      ? `*${schemeTitle} — आवश्यक दस्तावेज़ सूची:*`
      : `*${schemeTitle} — Required Documents Checklist:*`;
  const lines = safeDocs.map((doc, idx) => `${idx + 1}. ${doc}`);
  const footer =
    lang === 'hi'
      ? `आधिकारिक पोर्टल: ${portalUrl}\n(RR Digital Seva • RR Tech Labs)`
      : `Official Portal: ${portalUrl}\n(RR Digital Seva • RR Tech Labs)`;
  return [header, ...lines, '', footer].join('\n');
}

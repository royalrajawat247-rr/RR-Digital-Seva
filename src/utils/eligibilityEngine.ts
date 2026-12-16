import { SCHEMES } from '../data/schemes';
import {
  AgeRange,
  BilingualText,
  IncomeRange,
  OccupationType,
  QuizEvaluationResult,
  QuizInput,
  SchemeMatchResult,
  StateResidency,
} from '../types';

export const QUIZ_STORAGE_KEY = 'rr_quiz_result_v1';
export const QUIZ_INPUT_STORAGE_KEY = 'rr_quiz_input_v1';
export const QUIZ_FILTER_ACTIVE_KEY = 'rr_quiz_filter_active_v1';

export const DEFAULT_QUIZ_INPUT: QuizInput = {
  ageRange: '18-25',
  incomeRange: 'under_1l',
  occupation: 'student',
  stateResidency: 'up',
  specialNeed: '',
};

export const AGE_OPTIONS: Array<{ id: AgeRange; label: BilingualText }> = [
  { id: '18-25', label: { en: '18 - 25 Years (Youth / Student)', hi: '18 - 25 वर्ष (युवा / छात्र)' } },
  { id: '26-40', label: { en: '26 - 40 Years (Working Age)', hi: '26 - 40 वर्ष (कार्यशील आयु)' } },
  { id: '41-59', label: { en: '41 - 59 Years (Family Earner)', hi: '41 - 59 वर्ष (परिवार पालक)' } },
  { id: '60+', label: { en: '60+ Years (Senior Citizen)', hi: '60+ वर्ष (वरिष्ठ नागरिक)' } },
];

export const INCOME_OPTIONS: Array<{ id: IncomeRange; label: BilingualText }> = [
  { id: 'under_1l', label: { en: 'Below ₹1 Lakh / yr (BPL / Antyodaya)', hi: '₹1 लाख से कम (BPL / अंत्योदय)' } },
  { id: '1l_2.5l', label: { en: '₹1 Lakh - ₹2.5 Lakh / yr (Priority EWS)', hi: '₹1 लाख - ₹2.5 लाख (प्राथमिकता EWS)' } },
  { id: '2.5l_5l', label: { en: '₹2.5 Lakh - ₹5 Lakh / yr (Middle Class)', hi: '₹2.5 लाख - ₹5 लाख (मध्यम वर्ग)' } },
  { id: 'above_5l', label: { en: 'Above ₹5 Lakh / yr', hi: '₹5 लाख से अधिक वार्षिक' } },
];

export const OCCUPATION_OPTIONS: Array<{ id: OccupationType; label: BilingualText }> = [
  { id: 'farmer', label: { en: 'Farmer / Agriculture', hi: 'किसान / कृषि कार्य' } },
  { id: 'student', label: { en: 'Student / Exam Aspirant', hi: 'छात्र / प्रतियोगी परीक्षा' } },
  { id: 'worker', label: { en: 'Daily Wage / Artisan / Labor', hi: 'दैनिक श्रमिक / कारीगर / मजदूर' } },
  { id: 'business', label: { en: 'Small Business / Shopkeeper / MSME', hi: 'छोटा व्यापारी / दुकानदार / एमएसएमई' } },
  { id: 'salaried', label: { en: 'Private / Contract Employee', hi: 'प्राइवेट / संविदा कर्मचारी' } },
  { id: 'unemployed', label: { en: 'Unemployed / Job Seeker', hi: 'बेरोजगार / नौकरी तलाशकर्ता' } },
  { id: 'senior_homemaker', label: { en: 'Senior Citizen / Homemaker', hi: 'वरिष्ठ नागरिक / गृहिणी' } },
];

export const RESIDENCY_OPTIONS: Array<{ id: StateResidency; label: BilingualText }> = [
  { id: 'up', label: { en: 'Uttar Pradesh Resident (UP Domicile)', hi: 'उत्तर प्रदेश निवासी (UP निवास)' } },
  { id: 'other', label: { en: 'Other State / All India', hi: 'अन्य राज्य / अखिल भारतीय' } },
];

export const SPECIAL_NEEDS: Array<{ id: string; label: BilingualText }> = [
  { id: 'solar', label: { en: 'Rooftop Solar & Free Units', hi: 'सोलर पैनल व बिजली सब्सिडी' } },
  { id: 'loan', label: { en: 'Business Loan / Mudra Credit', hi: 'बिना गारंटी मुद्रा लोन' } },
  { id: 'health', label: { en: 'Free Hospital / Ayushman Card', hi: '₹5 लाख मुफ्त इलाज (आयुष्मान)' } },
  { id: 'jobs', label: { en: 'Govt Job Forms / OTR Portal', hi: 'सरकारी भर्ती व एडमिट कार्ड' } },
  { id: 'certs', label: { en: 'Caste / Income / Family ID', hi: 'जाति / आय / फैमिली आईडी' } },
];

export function evaluateSchemeEligibility(
  input: QuizInput,
  schemes = SCHEMES
): QuizEvaluationResult {
  const isUP = input.stateResidency === 'up';
  const isBPLorEWS = input.incomeRange === 'under_1l' || input.incomeRange === '1l_2.5l';

  const matches: SchemeMatchResult[] = schemes.map((scheme) => {
    let score = 50;
    let reasonEn = '';
    let reasonHi = '';
    let benefitEn = '';
    let benefitHi = '';
    let status: SchemeMatchResult['eligibilityStatus'] = 'recommended';

    switch (scheme.id) {
      case 'cm-kamal-yojana':
        if (isUP) {
          score += 25;
          if (isBPLorEWS) {
            score += 20;
            reasonEn = 'Qualifies for UP citizen priority support with household income under ₹2.5L.';
            reasonHi = 'यूपी निवासी एवं ₹2.5 लाख से कम पारिवारिक आय पर प्राथमिकता सहायता हेतु पात्र।';
            status = 'eligible';
          } else {
            score += 10;
            reasonEn = 'Eligible for UP state citizen digital empowerment and citizen guidance.';
            reasonHi = 'उत्तर प्रदेश नागरिक डिजिटल सशक्तिकरण व मार्गदर्शन के लिए पात्र।';
            status = 'conditionally_eligible';
          }
        } else {
          score -= 30;
          reasonEn = 'Requires Uttar Pradesh domicile proof (Aadhaar/Family ID).';
          reasonHi = 'इसके लिए उत्तर प्रदेश का निवास प्रमाण पत्र (आधार/फैमिली आईडी) आवश्यक है।';
          status = 'conditionally_eligible';
        }
        benefitEn = 'Direct portal access, document pre-validation, and state welfare assistance.';
        benefitHi = 'सीधा पोर्टल लिंक, दस्तावेज़ जांच और राज्य नागरिक कल्याण मार्गदर्शन।';
        break;

      case 'pm-surya-ghar-mudra':
        score += 20;
        if (input.occupation === 'business' || input.occupation === 'worker') {
          score += 25;
          reasonEn = 'Strong match for collateral-free business expansion under Mudra Shishu/Kishore credit.';
          reasonHi = 'मुद्रा योजना में बिना गारंटी ₹50,000 से ₹20 लाख तक व्यापार ऋण के लिए श्रेष्ठ पात्र।';
          status = 'eligible';
        } else if (input.specialNeed === 'solar') {
          score += 28;
          reasonEn = 'Full subsidy up to ₹78,000 for rooftop solar panels & 300 free units electricity.';
          reasonHi = 'रूफटॉप सोलर पैनल पर ₹78,000 तक की सीधी सरकारी सब्सिडी व मुफ्त बिजली हेतु पात्र।';
          status = 'eligible';
        } else {
          score += 10;
          reasonEn = 'Open for all electricity consumers & self-employed citizens nationwide.';
          reasonHi = 'सभी बिजली उपभोक्ताओं और स्व-रोजगार नागरिकों के लिए खुला केंद्रीय विकल्प।';
          status = 'eligible';
        }
        benefitEn = '₹78,000 Solar subsidy + Mudra collateral-free business loan up to ₹20 Lakh.';
        benefitHi = '₹78,000 तक सोलर सब्सिडी + ₹20 लाख तक बिना गारंटी मुद्रा व्यापार ऋण।';
        break;

      case 'ayushman-pm-kisan':
        if (input.occupation === 'farmer') {
          score += 48;
          reasonEn = '100% Eligible for ₹6,000/yr PM-Kisan DBT direct transfer plus Ayushman health cover.';
          reasonHi = 'पीएम-किसान सम्मान निधि में ₹6,000 वार्षिक नकद सहायता व आयुष्मान कार्ड हेतु 100% पात्र।';
          status = 'eligible';
        } else if (isBPLorEWS) {
          score += 38;
          reasonEn = 'Priority entitlement for ₹5 Lakh cashless annual hospital treatment (PM-JAY).';
          reasonHi = 'कम आय वर्ग के लिए प्रति वर्ष ₹5 लाख तक मुफ्त कैशलेस अस्पताल इलाज के लिए पात्र।';
          status = 'eligible';
        } else if (input.ageRange === '60+') {
          score += 35;
          reasonEn = 'Senior citizens eligible for expanded Ayushman Vay Vandana health coverage.';
          reasonHi = '60 वर्ष से अधिक वरिष्ठ नागरिकों के लिए विस्तारित आयुष्मान स्वास्थ्य सुरक्षा उपलब्ध।';
          status = 'eligible';
        } else {
          score += 5;
          reasonEn = 'Verify SECC / Ration Card list inclusion on the official NHA beneficiary portal.';
          reasonHi = 'आधिकारिक NHA पोर्टल पर राशन कार्ड या पारिवारिक सूची में पात्रता जांचें।';
          status = 'conditionally_eligible';
        }
        benefitEn = '₹5,00,000 Cashless Health Cover & ₹6,000 Annual Farmer Support.';
        benefitHi = '₹5,00,000 कैशलेस अस्पताल इलाज व ₹6,000 वार्षिक किसान सम्मान निधि।';
        break;

      case 'sarkari-jobs-admit':
        if (input.occupation === 'student' || input.occupation === 'unemployed' || input.ageRange === '18-25') {
          score += 46;
          reasonEn = 'Ideal match for upcoming UPPSC, UPSSSC PET, SSC CGL/CHSL recruitment and OTR.';
          reasonHi = 'UPPSC, UPSSSC पीईटी और एसएससी सरकारी भर्ती व वन-टाइम रजिस्ट्रेशन (OTR) हेतु उपयुक्त।';
          status = 'eligible';
        } else if (input.ageRange === '26-40') {
          score += 20;
          reasonEn = 'Eligible for executive posts, state PSC examinations, and technical recruitment.';
          reasonHi = 'राज्य सेवा परीक्षा व तकनीकी पदों में आयु सीमा अनुसार आवेदन हेतु पात्र।';
          status = 'eligible';
        } else {
          score -= 20;
          reasonEn = 'Recommended primarily for competitive examination candidates.';
          reasonHi = 'यह मुख्य रूप से प्रतियोगी परीक्षा व नौकरी आवेदनकर्ताओं के लिए प्रासंगिक है।';
          status = 'recommended';
        }
        benefitEn = 'Direct OTR links, latest PET/Mains notifications, and official admit card portals.';
        benefitHi = 'सीधे OTR लिंक, सरकारी परीक्षा सूचनाएं और आधिकारिक एडमिट कार्ड पोर्टल।';
        break;

      case 'up-edistrict-family-id':
        if (isUP) {
          score += 30;
          if (input.occupation === 'student' || isBPLorEWS) {
            score += 15;
            reasonEn = 'Essential for student scholarships, welfare verification, and caste/income certificates.';
            reasonHi = 'छात्रवृत्ति, सरकारी लाभ और आय/जाति/निवास प्रमाण पत्र बनवाने हेतु आवश्यक।';
            status = 'eligible';
          } else {
            reasonEn = 'Generate 12-digit Ek Parivar Ek Pehchan ID for all UP citizen services.';
            reasonHi = 'सभी यूपी नागरिक सेवाओं के लिए 12-अंकीय फैमिली आईडी तुरंत बनाएं।';
            status = 'eligible';
          }
        } else {
          score -= 25;
          reasonEn = 'UP state specific certification service.';
          reasonHi = 'यह केवल उत्तर प्रदेश के प्रमाण पत्रों के लिए लागू सेवा है।';
          status = 'conditionally_eligible';
        }
        benefitEn = 'Official Income, Caste, Domicile certificate verification and Family ID registration.';
        benefitHi = 'आय, जाति, निवास प्रमाण पत्र सत्यापन और यूपी फैमिली आईडी पंजीकरण।';
        break;

      case 'aadhaar-pan-voter-hub':
        score += 25;
        reasonEn = 'Universal mandatory citizen identity hub for all scheme subsidies & DBT seeding.';
        reasonHi = 'सभी सरकारी योजनाओं के लाभ और बैंक डीबीटी लिंकिंग हेतु अनिवार्य पहचान केंद्र।';
        benefitEn = 'PVC Aadhaar, PAN-Aadhaar linking verification, and Voter ID (Form 6).';
        benefitHi = 'पीवीसी आधार, पैन-आधार लिंकिंग और नया वोटर आईडी कार्ड (फॉर्म 6)।';
        status = 'eligible';
        break;

      case 'traffic-echallan-rto':
        score += 10;
        reasonEn = 'Useful for vehicle owners, RC checks, driving license slots, and traffic challan status.';
        reasonHi = 'वाहन स्वामियों, ड्राइविंग लाइसेंस और ऑनलाइन ई-चालान जांच के लिए उपयोगी।';
        benefitEn = 'Virtual RC download, Sarathi DL services, and pending challan verification.';
        benefitHi = 'वर्चुअल आरसी, सारथी डीएल सेवा और लंबित ट्रैफिक चालान जांच।';
        status = 'recommended';
        break;

      default:
        score += 10;
        reasonEn = 'General citizen entitlement guide.';
        reasonHi = 'सामान्य नागरिक योजना मार्गदर्शन।';
        benefitEn = 'Government portal links and step-by-step assistance.';
        benefitHi = 'सरकारी पोर्टल लिंक और चरणबद्ध प्रक्रिया।';
    }

    if (input.specialNeed) {
      if (input.specialNeed === 'solar' && scheme.id === 'pm-surya-ghar-mudra') score += 12;
      if (input.specialNeed === 'loan' && scheme.id === 'pm-surya-ghar-mudra') score += 12;
      if (input.specialNeed === 'health' && scheme.id === 'ayushman-pm-kisan') score += 12;
      if (input.specialNeed === 'jobs' && scheme.id === 'sarkari-jobs-admit') score += 12;
      if (input.specialNeed === 'certs' && scheme.id === 'up-edistrict-family-id') score += 12;
    }

    const clampedScore = Math.min(99, Math.max(35, score));

    return {
      schemeId: scheme.id,
      schemeTitle: scheme.title,
      categoryLabel: scheme.categoryLabel,
      matchScore: clampedScore,
      highlightReason: {
        en: reasonEn || scheme.subtitle.en,
        hi: reasonHi || scheme.subtitle.hi,
      },
      keyBenefits: {
        en: benefitEn || scheme.benefitSummary.en,
        hi: benefitHi || scheme.benefitSummary.hi,
      },
      eligibilityStatus: status,
    };
  });

  matches.sort((a, b) => b.matchScore - a.matchScore);
  const topMatches = matches.slice(0, 4);

  let estBenefitEn = 'Up to ₹84,000 / year';
  let estBenefitHi = '₹84,000 / वर्ष तक संभावित लाभ';

  if (input.occupation === 'farmer') {
    estBenefitEn = 'Up to ₹5,06,000 (₹5 Lakh Health Cover + ₹6,000 PM-Kisan DBT)';
    estBenefitHi = '₹5,06,000 तक (₹5 लाख आयुष्मान + ₹6,000 किसान सम्मान निधि)';
  } else if (input.occupation === 'business') {
    estBenefitEn = 'Up to ₹20,78,000 (Mudra Credit up to ₹20L + ₹78K Solar Subsidy)';
    estBenefitHi = '₹20,78,000 तक (₹20 लाख मुद्रा ऋण + ₹78 हजार सोलर सब्सिडी)';
  } else if (isBPLorEWS) {
    estBenefitEn = 'Up to ₹5,78,000 (₹5 Lakh Cashless Treatment + Solar & Welfare DBT)';
    estBenefitHi = '₹5,78,000 तक (₹5 लाख मुफ्त इलाज + सोलर व कल्याण डीबीटी)';
  }

  const ageLabel = AGE_OPTIONS.find((a) => a.id === input.ageRange)?.label.en ?? input.ageRange;
  const occLabel = OCCUPATION_OPTIONS.find((o) => o.id === input.occupation)?.label.en ?? input.occupation;
  const stateLabel = input.stateResidency === 'up' ? 'UP Domicile' : 'Other State';

  const adviceEn = isUP
    ? `As a resident of Uttar Pradesh (${ageLabel}, ${occLabel}), you qualify for key state welfare and central subsidies. We recommend ensuring your Aadhaar is linked with an active mobile number and your UP Family ID is generated for instant DBT processing.`
    : `As a citizen applicant (${ageLabel}, ${occLabel}), you qualify for major Central Government schemes including PM Surya Ghar, Mudra business finance, and Ayushman Bharat. Keep your Aadhaar seeded with your bank account for smooth disbursal.`;

  const adviceHi = isUP
    ? `उत्तर प्रदेश निवासी (${ageLabel}, ${occLabel}) के रूप में आप राज्य व केंद्रीय योजनाओं के लिए उच्च प्राथमिकता पर पात्र हैं। तुरंत लाभ के लिए अपने आधार को सक्रिय मोबाइल से लिंक रखें और 12-अंकीय यूपी फैमिली आईडी अवश्य तैयार रखें।`
    : `केंद्रीय योजनाओं के अंतर्गत (${ageLabel}, ${occLabel}) आप पीएम सूर्य घर, मुद्रा व्यापार ऋण और आयुष्मान भारत के लिए पात्र हैं। सरकारी लाभ सीधे पाने के लिए अपने बैंक खाते में आधार डीबीटी सक्रिय रखें।`;

  return {
    timestamp: Date.now(),
    profileSummary: {
      en: `${ageLabel} · ${occLabel} · ${stateLabel}`,
      hi: `${ageLabel} · ${occLabel} · ${stateLabel}`,
    },
    topMatches,
    aiAdvice: {
      en: adviceEn,
      hi: adviceHi,
    },
    estimatedAnnualBenefit: {
      en: estBenefitEn,
      hi: estBenefitHi,
    },
    source: 'offline_engine',
  };
}

export function saveQuizResult(result: QuizEvaluationResult): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // Ignore quota issues
  }
}

export function loadSavedQuizResult(): QuizEvaluationResult | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.topMatches) && parsed.topMatches.length > 0) {
      return parsed as QuizEvaluationResult;
    }
    return null;
  } catch {
    return null;
  }
}

const VALID_AGES: AgeRange[] = ['18-25', '26-40', '41-59', '60+'];
const VALID_INCOMES: IncomeRange[] = ['under_1l', '1l_2.5l', '2.5l_5l', 'above_5l'];
const VALID_OCCUPATIONS: OccupationType[] = [
  'farmer',
  'student',
  'worker',
  'business',
  'salaried',
  'unemployed',
  'senior_homemaker',
];
const VALID_STATES: StateResidency[] = ['up', 'other'];

export function saveQuizInput(input: QuizInput): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(QUIZ_INPUT_STORAGE_KEY, JSON.stringify(input));
  } catch {
    // Ignore quota issues
  }
}

export function loadSavedQuizInput(): QuizInput {
  if (typeof localStorage === 'undefined') return DEFAULT_QUIZ_INPUT;
  try {
    const raw = localStorage.getItem(QUIZ_INPUT_STORAGE_KEY);
    if (!raw) return DEFAULT_QUIZ_INPUT;
    const parsed = JSON.parse(raw) as Partial<QuizInput>;
    return {
      ageRange:
        parsed.ageRange && VALID_AGES.includes(parsed.ageRange)
          ? parsed.ageRange
          : DEFAULT_QUIZ_INPUT.ageRange,
      incomeRange:
        parsed.incomeRange && VALID_INCOMES.includes(parsed.incomeRange)
          ? parsed.incomeRange
          : DEFAULT_QUIZ_INPUT.incomeRange,
      occupation:
        parsed.occupation && VALID_OCCUPATIONS.includes(parsed.occupation)
          ? parsed.occupation
          : DEFAULT_QUIZ_INPUT.occupation,
      stateResidency:
        parsed.stateResidency && VALID_STATES.includes(parsed.stateResidency)
          ? parsed.stateResidency
          : DEFAULT_QUIZ_INPUT.stateResidency,
      specialNeed: typeof parsed.specialNeed === 'string' ? parsed.specialNeed : '',
    };
  } catch {
    return DEFAULT_QUIZ_INPUT;
  }
}

export function saveQuizFilterActive(filter: QuizInput | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (!filter) {
      localStorage.removeItem(QUIZ_FILTER_ACTIVE_KEY);
    } else {
      localStorage.setItem(QUIZ_FILTER_ACTIVE_KEY, JSON.stringify(filter));
    }
  } catch {
    // Ignore quota issues
  }
}

export function loadQuizFilterActive(): QuizInput | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(QUIZ_FILTER_ACTIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuizInput>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ageRange:
        parsed.ageRange && VALID_AGES.includes(parsed.ageRange)
          ? parsed.ageRange
          : DEFAULT_QUIZ_INPUT.ageRange,
      incomeRange:
        parsed.incomeRange && VALID_INCOMES.includes(parsed.incomeRange)
          ? parsed.incomeRange
          : DEFAULT_QUIZ_INPUT.incomeRange,
      occupation:
        parsed.occupation && VALID_OCCUPATIONS.includes(parsed.occupation)
          ? parsed.occupation
          : DEFAULT_QUIZ_INPUT.occupation,
      stateResidency:
        parsed.stateResidency && VALID_STATES.includes(parsed.stateResidency)
          ? parsed.stateResidency
          : DEFAULT_QUIZ_INPUT.stateResidency,
      specialNeed: typeof parsed.specialNeed === 'string' ? parsed.specialNeed : '',
    };
  } catch {
    return null;
  }
}

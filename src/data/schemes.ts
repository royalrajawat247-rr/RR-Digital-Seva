import { BilingualText, FreeToolApp, SchemeCategory, SchemeItem } from '../types';
import { APP_URLS } from '../utils/links';

export const THEME_META: Record<
  'cosmic' | 'leaves' | 'amoled',
  { index: 1 | 2 | 3; label: BilingualText; accentHex: string }
> = {
  cosmic: {
    index: 1,
    label: { en: 'Rotating Brahmand', hi: 'घूमता ब्रह्मांड' },
    accentHex: '#38BDF8',
  },
  leaves: {
    index: 2,
    label: { en: '3D Falling Leaves', hi: '3D झरती पत्तियाँ' },
    accentHex: '#34D399',
  },
  amoled: {
    index: 3,
    label: { en: '3D Emblem & Grid', hi: '3D चिह्न व ग्रिड' },
    accentHex: '#C084FC',
  },
};

export const CATEGORY_TABS: Array<{ id: SchemeCategory; label: BilingualText }> = [
  { id: 'all', label: { en: 'All', hi: 'सभी' } },
  { id: 'up', label: { en: 'UP Schemes', hi: 'यूपी योजनाएं' } },
  { id: 'central', label: { en: 'Central', hi: 'केंद्रीय' } },
  { id: 'id', label: { en: 'ID & Cards', hi: 'आईडी और कार्ड' } },
  { id: 'jobs', label: { en: 'Jobs', hi: 'भर्ती व जॉब्स' } },
];

export const UP_MANDATORY_DOCUMENTS: Array<{ id: string; label: BilingualText; hint: BilingualText }> = [
  {
    id: 'aadhaar',
    label: { en: 'Aadhaar Card', hi: 'आधार कार्ड' },
    hint: { en: 'Linked with active mobile number', hi: 'सक्रिय मोबाइल नंबर से लिंक' },
  },
  {
    id: 'voter',
    label: { en: 'Voter ID (EPIC)', hi: 'वोटर आईडी कार्ड' },
    hint: { en: 'UP electoral roll verification', hi: 'यूपी मतदाता पहचान प्रमाण' },
  },
  {
    id: 'bank',
    label: { en: 'Bank Passbook', hi: 'बैंक पासबुक' },
    hint: { en: 'DBT / Aadhaar-seeded account', hi: 'डीबीटी / आधार लिंक खाता' },
  },
  {
    id: 'family',
    label: { en: 'UP Family ID / Ration Card', hi: 'यूपी फैमिली आईडी / राशन कार्ड' },
    hint: { en: '12-digit Ek Parivar Ek Pahchan', hi: '12-अंकीय एक परिवार एक पहचान' },
  },
];

export const SCHEMES: SchemeItem[] = [
  {
    id: 'pm-surya-ghar-mudra',
    category: 'central',
    categoryLabel: { en: 'Solar & MSME Credit', hi: 'सोलर और मुद्रा ऋण' },
    title: {
      en: 'PM Surya Ghar & Mudra Loan',
      hi: 'पीएम सूर्य घर व मुद्रा लोन',
    },
    subtitle: {
      en: 'Up to 300 Units Free Solar Power & Collateral-Free Business Credit',
      hi: '300 यूनिट तक मुफ्त सौर बिजली व बिना गारंटी व्यापार ऋण',
    },
    benefitSummary: {
      en: 'Subsidy up to ₹78,000 for rooftop solar systems plus Shishu/Kishore/Tarun business loans up to ₹20 Lakh.',
      hi: 'रूफटॉप सोलर पर ₹78,000 तक सब्सिडी और शिशु/किशोर/तरुण श्रेणी में ₹20 लाख तक मुद्रा व्यापार ऋण।',
    },
    steps: {
      en: [
        'For PM Surya Ghar: Register with your State DISCOM electricity consumer number.',
        'Select a registered solar vendor, install rooftop panels, and apply for net metering.',
        'For Mudra Loan: Prepare Udyam registration + business plan and apply via JanSamarth or bank.',
      ],
      hi: [
        'पीएम सूर्य घर के लिए: अपने राज्य की बिजली कंपनी के कंज्यूमर नंबर से पंजीकरण करें।',
        'पंजीकृत सोलर वेंडर चुनें, पैनल लगवाएं और नेट मीटरिंग के बाद सब्सिडी प्राप्त करें।',
        'मुद्रा लोन के लिए: उद्यम रजिस्ट्रेशन और प्रोजेक्ट रिपोर्ट के साथ जनसमर्थ/बैंक में आवेदन करें।',
      ],
    },
    requiredDocs: {
      en: ['Aadhaar Card & PAN Card', 'Latest Electricity Bill (DISCOM Consumer No.)', 'Bank Passbook / Cancelled Cheque', 'Udyam Registration (for Mudra Loan)'],
      hi: ['आधार कार्ड व पैन कार्ड', 'नवीनतम बिजली बिल (कंज्यूमर नंबर)', 'बैंक पासबुक / कैंसिल चेक', 'उद्यम रजिस्ट्रेशन (मुद्रा लोन हेतु)'],
    },
    links: [
      { label: { en: 'PM Surya Ghar Portal', hi: 'पीएम सूर्य घर पोर्टल' }, url: 'https://pmsuryaghar.gov.in/' },
      { label: { en: 'Mudra Official Portal', hi: 'मुद्रा लोन पोर्टल' }, url: 'https://www.mudra.org.in/' },
    ],
    keywords: ['solar', 'surya ghar', 'bijli', 'mudra', 'loan', 'business', 'सूर्य', 'मुद्रा', 'लोन'],
  },
  {
    id: 'aadhaar-pan-voter-hub',
    category: 'id',
    categoryLabel: { en: 'Citizen Identity Hub', hi: 'नागरिक पहचान केंद्र' },
    title: {
      en: 'Aadhaar, PAN & Voter ID Hub',
      hi: 'आधार, पैन और वोटर आईडी हब',
    },
    subtitle: {
      en: 'Official UIDAI, Income Tax e-Filing & ECI Services',
      hi: 'UIDAI, आयकर विभाग और निर्वाचन आयोग की सीधी सेवाएं',
    },
    benefitSummary: {
      en: 'Download e-Aadhaar, check PAN-Aadhaar link status, apply for new Voter ID (Form 6), or download e-EPIC.',
      hi: 'ई-आधार डाउनलोड करें, पैन-आधार लिंकिंग जांचें, नया वोटर आईडी (फॉर्म 6) भरें या ई-ईपिक डाउनलोड करें।',
    },
    steps: {
      en: [
        'Use myAadhaar for PVC card order, address update, and biometric lock/unlock.',
        'Verify PAN-Aadhaar linking on the Income Tax e-Filing portal before financial filings.',
        'Track EPIC status or update constituency details directly on ECI Voters Portal.',
      ],
      hi: [
        'पीवीसी कार्ड, पता सुधार और बायोमेट्रिक लॉक के लिए myAadhaar पोर्टल उपयोग करें।',
        'आयकर ई-फाइलिंग पोर्टल पर पैन-आधार लिंक स्थिति की जांच करें।',
        'मतदाता सूची में नाम जोड़ने या सुधार के लिए ECI वोटर पोर्टल का उपयोग करें।',
      ],
    },
    requiredDocs: {
      en: ['Aadhaar Number & Registered Mobile (OTP)', 'PAN Card / Birth Certificate', 'Passport-size Photo & Address Proof'],
      hi: ['आधार नंबर व रजिस्टर्ड मोबाइल (OTP)', 'पैन कार्ड / जन्म प्रमाण पत्र', 'पासपोर्ट फोटो व पता प्रमाण'],
    },
    links: [
      { label: { en: 'UIDAI myAadhaar', hi: 'UIDAI आधार' }, url: 'https://myaadhaar.uidai.gov.in/' },
      { label: { en: 'Income Tax PAN', hi: 'आयकर पैन पोर्टल' }, url: 'https://www.incometax.gov.in/iec/foportal/' },
      { label: { en: 'ECI Voters Portal', hi: 'ECI वोटर पोर्टल' }, url: 'https://voters.eci.gov.in/' },
    ],
    keywords: ['aadhaar', 'uidai', 'pan', 'voter', 'epic', 'id', 'आधार', 'पैन', 'वोटर'],
  },
  {
    id: 'up-edistrict-family-id',
    category: 'up',
    categoryLabel: { en: 'UP Citizen Certificates', hi: 'यूपी प्रमाण पत्र सेवा' },
    title: {
      en: 'UP e-District & Family ID',
      hi: 'यूपी ई-डिस्ट्रिक्ट व फैमिली आईडी',
    },
    subtitle: {
      en: 'Income, Caste, Domicile Certificates & Ration Card Status',
      hi: 'आय, जाति, निवास प्रमाण पत्र और राशन कार्ड / फैमिली आईडी',
    },
    benefitSummary: {
      en: 'Verify certificate status on e-District UP, generate 12-digit Family ID, or check NFSA ration card beneficiary details.',
      hi: 'ई-डिस्ट्रिक्ट यूपी पर प्रमाण पत्र की स्थिति जांचें, 12-अंकीय फैमिली आईडी बनाएं और राशन कार्ड विवरण देखें।',
    },
    steps: {
      en: [
        'Keep application / registration number handy to verify Income, Caste, or Domicile certificate.',
        'Citizens without a ration card can register free for UP Family ID using Aadhaar OTP.',
        'Check NFSA public distribution details for unit verification and entitlement.',
      ],
      hi: [
        'आय, जाति या निवास प्रमाण पत्र जांचने के लिए आवेदन/पंजीकरण संख्या तैयार रखें।',
        'बिना राशन कार्ड वाले परिवार आधार ओटीपी से यूपी फैमिली आईडी निःशुल्क बना सकते हैं।',
        'राशन कार्ड यूनिट व पात्रता देखने के लिए NFSA पोर्टल पर जाएं।',
      ],
    },
    requiredDocs: {
      en: ['Aadhaar Card of Family Members', 'Self-Declaration (Swamanit Ghoshna Patra)', 'Ration Card / Electricity Bill & Photo'],
      hi: ['परिवार के सदस्यों का आधार कार्ड', 'स्वप्रमाणित घोषणा पत्र', 'राशन कार्ड / बिजली बिल व फोटो'],
    },
    links: [
      { label: { en: 'UP e-District', hi: 'यूपी ई-डिस्ट्रिक्ट' }, url: 'https://edistrict.up.gov.in/' },
      { label: { en: 'UP Family ID', hi: 'यूपी फैमिली आईडी' }, url: 'https://familyid.up.gov.in/' },
      { label: { en: 'NFSA Ration Card', hi: 'NFSA राशन कार्ड' }, url: 'https://nfsa.gov.in/' },
    ],
    keywords: ['edistrict', 'income', 'caste', 'domicile', 'ration', 'family id', 'आय', 'जाति', 'निवास', 'राशन'],
  },
  {
    id: 'traffic-echallan-rto',
    category: 'id',
    categoryLabel: { en: 'Transport & RTO', hi: 'परिवहन व आरटीओ' },
    title: {
      en: 'Traffic e-Challan & RTO',
      hi: 'ट्रैफिक ई-चालान व आरटीओ सेवा',
    },
    subtitle: {
      en: 'Parivahan RC, Driving Licence & Online Challan Check',
      hi: 'वाहन आरसी, ड्राइविंग लाइसेंस और ऑनलाइन चालान जांच',
    },
    benefitSummary: {
      en: 'Verify pending traffic e-Challans by vehicle or DL number, download virtual RC, and book RTO learner/driving slots.',
      hi: 'वाहन या लाइसेंस नंबर से लंबित ई-चालान जांचें, वर्चुअल आरसी देखें और आरटीओ सेवाएं प्राप्त करें।',
    },
    steps: {
      en: [
        'Enter Challan number, Vehicle registration number, or Driving Licence number on e-Challan.',
        'Use Parivahan Sewa for Sarathi (Driving Licence) and Vahan (RC transfer & fitness) services.',
      ],
      hi: [
        'ई-चालान पोर्टल पर चालान नंबर, गाड़ी नंबर या डीएल नंबर से पेंडिंग चालान जांचें।',
        'सारथी (ड्राइविंग लाइसेंस) और वाहन (RC सेवाएं) के लिए परिवहन पोर्टल खोलें।',
      ],
    },
    requiredDocs: {
      en: ['Vehicle Registration No. (RC) & Last 5 Digits of Chassis No.', 'Driving Licence (DL) Number', 'Aadhaar & Mobile Number for OTP'],
      hi: ['वाहन पंजीकरण संख्या (RC) व चेसिस के अंतिम 5 अंक', 'ड्राइविंग लाइसेंस (DL) नंबर', 'ओटीपी हेतु आधार व मोबाइल नंबर'],
    },
    links: [
      { label: { en: 'Check e-Challan', hi: 'ई-चालान जांचें' }, url: 'https://echallan.parivahan.gov.in/' },
      { label: { en: 'Parivahan RTO', hi: 'परिवहन आरटीओ' }, url: 'https://parivahan.gov.in/' },
    ],
    keywords: ['challan', 'rto', 'parivahan', 'rc', 'dl', 'driving', 'traffic', 'चालान', 'परिवहन'],
  },
  {
    id: 'ayushman-pm-kisan',
    category: 'central',
    categoryLabel: { en: 'Health & Agriculture', hi: 'स्वास्थ्य व किसान कल्याण' },
    title: {
      en: 'Ayushman Bharat & PM-Kisan',
      hi: 'आयुष्मान भारत व पीएम-किसान',
    },
    subtitle: {
      en: '₹5 Lakh Cashless Health Cover & ₹6,000 Annual Farmer Support',
      hi: '₹5 लाख कैशलेस इलाज व ₹6,000 वार्षिक किसान सम्मान निधि',
    },
    benefitSummary: {
      en: 'Check Ayushman card beneficiary eligibility (PM-JAY) and complete PM-Kisan e-KYC or installment status.',
      hi: 'आयुष्मान कार्ड पात्रता जांचें (PM-JAY) और पीएम-किसान ई-केवाईसी व किस्त की स्थिति देखें।',
    },
    steps: {
      en: [
        'On NHA Beneficiary Portal, login with mobile OTP to verify family members and download Ayushman Card.',
        'On PM-Kisan Portal, use "Know Your Status" and complete Aadhaar OTP e-KYC so installments are uninterrupted.',
      ],
      hi: [
        'NHA पोर्टल पर मोबाइल ओटीपी से लॉगिन कर परिवार की आयुष्मान पात्रता व कार्ड डाउनलोड करें।',
        'पीएम-किसान पोर्टल पर "Know Your Status" देखें और समय पर ई-केवाईसी पूरा करें।',
      ],
    },
    requiredDocs: {
      en: ['Aadhaar Card (e-KYC enabled)', 'Ration Card / Family ID (Ayushman)', 'Khatauni Land Record & DBT Bank Account (PM-Kisan)'],
      hi: ['आधार कार्ड (ई-केवाईसी हेतु)', 'राशन कार्ड / फैमिली आईडी (आयुष्मान)', 'खतौनी भूमि अभिलेख व डीबीटी बैंक खाता (पीएम-किसान)'],
    },
    links: [
      { label: { en: 'Ayushman NHA', hi: 'आयुष्मान पोर्टल' }, url: 'https://beneficiary.nha.gov.in/' },
      { label: { en: 'PM-Kisan Portal', hi: 'पीएम-किसान पोर्टल' }, url: 'https://pmkisan.gov.in/' },
    ],
    keywords: ['ayushman', 'pmjay', 'kisan', 'ekyc', 'health', 'farmer', 'आयुष्मान', 'किसान'],
  },
  {
    id: 'sarkari-jobs-admit',
    category: 'jobs',
    categoryLabel: { en: 'Exams & Recruitment', hi: 'सरकारी नौकरी व एडमिट कार्ड' },
    title: {
      en: 'Sarkari Jobs & Admit Cards',
      hi: 'सरकारी भर्ती व एडमिट कार्ड',
    },
    subtitle: {
      en: 'Official UPPSC, UPSSSC & SSC Recruitment Portals',
      hi: 'UPPSC, UPSSSC और SSC की आधिकारिक परीक्षा व भर्ती वेबसाइट',
    },
    benefitSummary: {
      en: 'Direct one-tap access to official OTR registration, PET/Mains notices, answer keys, and admit card downloads.',
      hi: 'ओटीआर पंजीकरण, पीईटी/मुख्य परीक्षा सूचना, उत्तर कुंजी और एडमिट कार्ड डाउनलोड के लिए सीधे आधिकारिक लिंक।',
    },
    steps: {
      en: [
        'Complete One-Time Registration (OTR) accurately before applying for UPPSC or SSC exams.',
        'Verify exam dates, syllabus PDFs, and admit cards only from official .gov.in / .nic.in portals.',
      ],
      hi: [
        'UPPSC या SSC परीक्षा में आवेदन से पहले सही विवरण के साथ OTR पंजीकरण पूरा करें।',
        'परीक्षा तिथि, सिलेबस और एडमिट कार्ड केवल आधिकारिक .gov.in / .nic.in पोर्टल से ही जांचें।',
      ],
    },
    requiredDocs: {
      en: ['10th / 12th / Graduation Marksheets', 'OTR Number / Registration ID', 'Passport Photo, Signature & Caste/EWS Certificate'],
      hi: ['10वीं / 12वीं / स्नातक अंकतालिका', 'OTR नंबर / रजिस्ट्रेशन आईडी', 'फोटो, हस्ताक्षर व जाति/EWS प्रमाण पत्र'],
    },
    links: [
      { label: { en: 'UPPSC Official', hi: 'UPPSC पोर्टल' }, url: 'https://uppsc.up.nic.in/' },
      { label: { en: 'UPSSSC Official', hi: 'UPSSSC पोर्टल' }, url: 'https://upsssc.gov.in/' },
      { label: { en: 'SSC Official', hi: 'SSC पोर्टल' }, url: 'https://ssc.gov.in/' },
    ],
    keywords: ['jobs', 'sarkari', 'admit', 'uppsc', 'upsssc', 'ssc', 'exam', 'भर्ती', 'नौकरी', 'एडमिट'],
  },
];

export const FORM_SERVICE_OPTIONS: Array<{
  id: string;
  fee: string;
  portalUrl: string;
  portalLabel: string;
  label: BilingualText;
}> = [
  {
    id: 'surya-mudra',
    fee: '₹49',
    portalUrl: ['https:/', 'pmsuryaghar.gov.in', ''].join('/'),
    portalLabel: 'pmsuryaghar.gov.in',
    label: { en: 'PM Surya Ghar / Mudra Loan Application', hi: 'पीएम सूर्य घर / मुद्रा लोन आवेदन' },
  },
  {
    id: 'sarkari-exam',
    fee: '₹49',
    portalUrl: ['https:/', 'upsssc.gov.in', ''].join('/'),
    portalLabel: 'upsssc.gov.in',
    label: { en: 'Sarkari Exam / OTR / Admit Card Form', hi: 'सरकारी परीक्षा / OTR / एडमिट कार्ड फॉर्म' },
  },
  {
    id: 'ayushman-kisan',
    fee: '₹49',
    portalUrl: ['https:/', 'beneficiary.nha.gov.in', ''].join('/'),
    portalLabel: 'beneficiary.nha.gov.in',
    label: { en: 'Ayushman Card / PM-Kisan e-KYC', hi: 'आयुष्मान कार्ड / पीएम-किसान ई-केवाईसी' },
  },
  {
    id: 'edistrict-family',
    fee: '₹79',
    portalUrl: ['https:/', 'edistrict.up.gov.in', ''].join('/'),
    portalLabel: 'edistrict.up.gov.in',
    label: { en: 'UP Income / Caste / Domicile Certificate', hi: 'यूपी आय / जाति / निवास प्रमाण पत्र' },
  },
  {
    id: 'rto-challan',
    fee: '₹79',
    portalUrl: ['https:/', 'parivahan.gov.in', ''].join('/'),
    portalLabel: 'parivahan.gov.in',
    label: { en: 'RTO Driving Licence / RC / Challan Help', hi: 'आरटीओ ड्राइविंग लाइसेंस / आरसी / चालान' },
  },
  {
    id: 'id-cards',
    fee: '₹99',
    portalUrl: ['https:/', 'voters.eci.gov.in', ''].join('/'),
    portalLabel: 'voters.eci.gov.in',
    label: { en: 'New PAN / Voter ID / Resume + PDF Pack', hi: 'नया पैन / वोटर आईडी / रिज्यूमे + PDF पैक' },
  },
];

export const FREE_TOOLS: FreeToolApp[] = [
  {
    id: 'jobready-cv',
    name: 'JobReady CV',
    category: { en: 'Resume & CV Maker', hi: 'रिज्यूमे व सीवी मेकर' },
    description: {
      en: 'Create clean, job-ready resumes and sarkari/private bio-data sheets in minutes with instant PDF export.',
      hi: 'सरकारी व प्राइवेट नौकरी के लिए प्रोफेशनल रिज्यूमे और बायोडाटा मिनटों में बनाएं।',
    },
    url: APP_URLS['jobready-cv'],
    accentClass: 'from-sky-400/20 to-indigo-500/10 border-sky-400/30',
  },
  {
    id: 'purepdf',
    name: 'PurePDF Scanner',
    category: { en: 'Offline PDF & Scan', hi: 'ऑफ़लाइन PDF व स्कैन' },
    description: {
      en: 'Scan Aadhaar, marksheets, and certificates cleanly into compressed PDF files right in your browser.',
      hi: 'आधार, मार्कशीट और प्रमाण पत्रों को सीधे ब्राउज़र में साफ और कम साइज की PDF में बदलें।',
    },
    url: APP_URLS.purepdf,
    accentClass: 'from-amber-400/20 to-orange-500/10 border-amber-400/30',
  },
  {
    id: 'royal-vault',
    name: 'Calculator Royal Vault',
    category: { en: 'Calculator & Vault', hi: 'कैलकुलेटर व वॉल्ट' },
    description: {
      en: 'Smart everyday calculator paired with a discreet personal vault for quick local privacy protection.',
      hi: 'रोज़मर्रा के हिसाब के साथ निजी नोट्स और दस्तावेज़ों की सुरक्षा के लिए स्मार्ट कैलकुलेटर वॉल्ट।',
    },
    url: APP_URLS['royal-vault'],
    accentClass: 'from-purple-400/20 to-fuchsia-500/10 border-purple-400/30',
  },
  {
    id: 'rr-digital-seva',
    name: 'RR Digital Seva',
    category: { en: 'Sarkari Yojana & Citizen Hub', hi: 'सरकारी योजना व नागरिक हब' },
    description: {
      en: 'Independent UP & Central scheme guide, eligibility checker, ID/RTO directory, and offline document hub.',
      hi: 'यूपी व केंद्रीय योजनाओं, पात्रता जांच, आईडी/आरटीओ लिंक और ऑफ़लाइन दस्तावेज़ हब।',
    },
    url: APP_URLS['rr-digital-seva'],
    accentClass: 'from-emerald-400/20 to-cyan-500/10 border-emerald-400/30',
  },
  {
    id: 'stylish-fonts',
    name: 'Stylish Fonts & Nicknames',
    category: { en: 'Fancy Text & Bio Studio', hi: 'फैंसी टेक्स्ट व बायो स्टूडियो' },
    description: {
      en: 'Generate cool gaming nicknames, Instagram bio styles, symbols, and copy-ready Unicode fonts instantly.',
      hi: 'कूल गेमिंग नाम, इंस्टाग्राम बायो स्टाइल, सिंबल और कॉपी-रेडी यूनिकोड फॉन्ट तुरंत बनाएं।',
    },
    url: APP_URLS['stylish-fonts'],
    accentClass: 'from-pink-400/20 to-violet-500/10 border-pink-400/30',
  },
  {
    id: 'billbook-gst',
    name: 'BillBook GST & Udhaar Khata',
    category: { en: 'Billing & Khata Ledger', hi: 'बिलिंग व उधार खाता लेजर' },
    description: {
      en: 'Fast GST invoice creator, customer udhaar khata ledger, and payment reminders built for small shops.',
      hi: 'छोटे व्यापारियों के लिए तेज़ GST बिलिंग, ग्राहक उधार खाता बही और पेमेंट रिमाइंडर ऐप।',
    },
    url: APP_URLS['billbook-gst'],
    accentClass: 'from-teal-400/20 to-emerald-500/10 border-teal-400/30',
  },
];

export const UI_COPY = {
  brandTitle: 'RR Digital Seva',
  brandSub: 'by RR Tech Labs',
  liveTicker: {
    en: 'LIVE: PM Surya Ghar Subsidy Open • UP e-District & Family ID Online • Ayushman & PM-Kisan e-KYC Active',
    hi: 'LIVE: पीएम सूर्य घर सब्सिडी चालू • यूपी ई-डिस्ट्रिक्ट व फैमिली आईडी ऑनलाइन • आयुष्मान व पीएम-किसान ई-केवाईसी सक्रिय',
  },
  disclaimer: {
    en: 'Independent Citizen Information & Digital Assistance Portal by RR Tech Labs (Not a government website).',
    hi: 'RR Tech Labs द्वारा स्वतंत्र नागरिक सूचना एवं डिजिटल सहायता पोर्टल (यह कोई सरकारी वेबसाइट नहीं है)।',
  },
  nav: {
    yojana: { en: 'Yojana Hub', hi: 'योजना हब' },
    form: { en: 'Form Assist', hi: 'फॉर्म सहायता' },
    tools: { en: 'My Apps', hi: 'मेरे ऐप्स' },
    support: { en: 'Support', hi: 'सपोर्ट' },
  },
  searchPlaceholder: {
    en: 'Search schemes, ID, RTO, jobs...',
    hi: 'योजना, आधार, आरटीओ या जॉब खोजें...',
  },
  formTitle: {
    en: 'Online Form Assistance',
    hi: 'घर बैठे फॉर्म भरवाएं (Online Form Assistance)',
  },
  formSubtitle: {
    en: 'Need guided help preparing documents or submitting an online citizen form? Send your request directly to RR Tech Labs.',
    hi: 'दस्तावेज़ तैयार करने या ऑनलाइन फॉर्म भरने में सहायता चाहिए? नीचे विवरण भरें और सीधे RR Tech Labs को भेजें।',
  },
  toolsTitle: {
    en: 'RR Tech Labs Apps',
    hi: 'RR Tech Labs ऐप्स',
  },
  toolsSubtitle: {
    en: '6 live web apps by RR Tech Labs for resumes, PDF scanning, secure vault, fonts, GST billing, and citizen services.',
    hi: 'रिज्यूमे, PDF स्कैन, सुरक्षित वॉल्ट, फैंसी फॉन्ट्स, GST बिलिंग और नागरिक सेवाओं के लिए RR Tech Labs के 6 लाइव ऐप्स।',
  },
  supportTitle: {
    en: 'Studio Support & Transparency',
    hi: 'स्टूडियो सपोर्ट एवं पारदर्शिता',
  },
};

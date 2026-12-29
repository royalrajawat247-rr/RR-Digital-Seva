import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Database,
  Download,
  ExternalLink,
  FileText,
  FolderCheck,
  Headphones,
  Info,
  Mail,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';
import { triggerHaptic } from '../utils/citizenHubStorage';
import {
  clearRRLocalStorage,
  RR_TECH_LABS_URL,
  SOCIAL_URLS,
} from '../utils/links';
import { SUPPORT_EMAIL } from '../utils/logic';

interface LegalTrustHubProps {
  lang: Language;
  hapticEnabled: boolean;
}

interface DisclosureItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
  iconColor: string;
  titleEn: string;
  titleHi: string;
  pill?: string;
}

const DISCLOSURE_ITEMS: DisclosureItem[] = [
  {
    id: 'privacy',
    icon: ShieldCheck,
    badgeBg:
      'from-emerald-400/35 via-emerald-600/25 to-emerald-950 border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.4)]',
    iconColor: 'text-emerald-200',
    titleEn: '100% On-Device Privacy Policy',
    titleHi: '100% ऑन-डिवाइस प्राइवेसी पॉलिसी',
  },
  {
    id: 'terms',
    icon: FileText,
    badgeBg:
      'from-blue-400/35 via-indigo-600/25 to-slate-950 border-blue-400/50 shadow-[0_0_16px_rgba(59,130,246,0.4)]',
    iconColor: 'text-blue-200',
    titleEn: 'Terms & Conditions',
    titleHi: 'नियम एवं शर्तें (Terms & Conditions)',
  },
  {
    id: 'disclaimer',
    icon: AlertTriangle,
    badgeBg:
      'from-amber-400/35 via-amber-600/25 to-amber-950 border-amber-400/55 shadow-[0_0_16px_rgba(245,158,11,0.42)]',
    iconColor: 'text-amber-200',
    titleEn: 'Disclaimer & Non-Government Notice',
    titleHi: 'अस्वीकरण व गैर-सरकारी सूचना',
  },
  {
    id: 'data-safety',
    icon: Database,
    badgeBg:
      'from-fuchsia-400/35 via-pink-600/25 to-slate-950 border-pink-400/50 shadow-[0_0_16px_rgba(236,72,153,0.42)]',
    iconColor: 'text-pink-200',
    titleEn: 'Data Safety & Clear Local Data',
    titleHi: 'डेटा सुरक्षा व लोकल डेटा साफ़ करें',
  },
  {
    id: 'about',
    icon: Building2,
    badgeBg:
      'from-violet-400/35 via-purple-600/25 to-slate-950 border-violet-400/50 shadow-[0_0_16px_rgba(139,92,246,0.42)]',
    iconColor: 'text-violet-200',
    titleEn: 'About RR Tech Labs',
    titleHi: 'RR Tech Labs के बारे में',
    pill: 'v3.0',
  },
  {
    id: 'support',
    icon: Headphones,
    badgeBg:
      'from-cyan-400/35 via-sky-600/25 to-slate-950 border-cyan-400/50 shadow-[0_0_16px_rgba(6,182,212,0.42)]',
    iconColor: 'text-cyan-200',
    titleEn: 'Direct Support & Bug Report',
    titleHi: 'सीधा सपोर्ट व बग रिपोर्ट',
  },
  {
    id: 'faq-docs',
    icon: FolderCheck,
    badgeBg:
      'from-teal-400/35 via-teal-600/25 to-slate-950 border-teal-400/50 shadow-[0_0_16px_rgba(20,184,166,0.42)]',
    iconColor: 'text-teal-200',
    titleEn: 'How do I verify my 4 mandatory documents for UP Sarkari Yojana?',
    titleHi: 'UP सरकारी योजना के 4 अनिवार्य दस्तावेज़ कैसे सत्यापित करें?',
  },
  {
    id: 'faq-storage',
    icon: Info,
    badgeBg:
      'from-purple-400/35 via-indigo-600/25 to-slate-950 border-purple-400/50 shadow-[0_0_16px_rgba(168,85,247,0.42)]',
    iconColor: 'text-purple-200',
    titleEn: 'Where are my application numbers and checklist items saved?',
    titleHi: 'मेरे आवेदन नंबर और चेकलिस्ट आइटम कहाँ सहेजे जाते हैं?',
  },
  {
    id: 'faq-install',
    icon: Download,
    badgeBg:
      'from-orange-400/35 via-amber-600/25 to-slate-950 border-orange-400/50 shadow-[0_0_16px_rgba(249,115,22,0.42)]',
    iconColor: 'text-orange-200',
    titleEn: 'How do I install RR Digital Seva on my Home Screen?',
    titleHi: 'RR Digital Seva को अपनी होम स्क्रीन पर कैसे इंस्टॉल करें?',
  },
];

export const LegalTrustHub: React.FC<LegalTrustHubProps> = ({ lang, hapticEnabled }) => {
  const shouldReduceMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>('privacy');
  const [clearToast, setClearToast] = useState<string | null>(null);

  const handleToggleRow = (id: string) => {
    triggerHaptic(hapticEnabled);
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleClearLocalData = () => {
    triggerHaptic(hapticEnabled);
    clearRRLocalStorage();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('rr-checklists-reset'));
      window.dispatchEvent(new Event('rr-local-data-cleared'));
    }
    setClearToast(
      lang === 'hi'
        ? 'RR Digital Seva का लोकल डेटा सफलतापूर्वक साफ़ कर दिया गया है।'
        : 'Local RR Digital Seva saved data cleared from this device.'
    );
    setTimeout(() => setClearToast(null), 4000);
  };

  const renderBody = (id: string) => {
    switch (id) {
      case 'privacy':
        return (
          <p className="text-[12px] text-slate-300 leading-relaxed">
            {lang === 'hi'
              ? `प्रभावी तिथि: 29 दिसंबर 2026। RR Digital Seva में किसी लॉगिन की आवश्यकता नहीं है और आपकी चेकलिस्ट, प्राथमिकताएं व सहेजे गए आवेदन/रसीद नंबर पूरी तरह आपके ब्राउज़र के लोकल स्टोरेज में आपके डिवाइस पर ही सुरक्षित रहते हैं। संपर्क: ${SUPPORT_EMAIL}।`
              : `Effective Date: December 29, 2026. RR Digital Seva requires zero login and stores your checklists, preferences, and saved application/receipt numbers strictly inside your browser's local storage on your device. Contact: ${SUPPORT_EMAIL}.`}
          </p>
        );
      case 'terms':
        return (
          <p className="text-[12px] text-slate-300 leading-relaxed">
            {lang === 'hi'
              ? 'RR Digital Seva, RR Tech Labs द्वारा संचालित एक निजी सूचना मार्गदर्शिका और फॉर्म-सहायता डेस्क है। यदि आधिकारिक सरकारी पोर्टल शुल्क लागू होता है, तो वह वास्तविक दर पर अलग से देय होता है।'
              : 'RR Digital Seva is a private informational guide and form-assistance desk operated by RR Tech Labs. Official government portal fees, if applicable, are paid separately at actuals.'}
          </p>
        );
      case 'disclaimer':
        return (
          <p className="text-[12px] text-amber-100/90 leading-relaxed">
            {lang === 'hi'
              ? 'RR Digital Seva कोई आधिकारिक सरकारी वेबसाइट या मंत्रालय पोर्टल नहीं है। अंतिम पात्रता नियम, अंतिम तिथियां और रसीदें हमेशा संबंधित आधिकारिक सरकारी पोर्टल पर ही सत्यापित करें।'
              : 'RR Digital Seva is NOT an official government website or ministry portal. Always verify final eligibility rules, deadlines, and receipts on the respective official government portal.'}
          </p>
        );
      case 'data-safety':
        return (
          <div className="space-y-2.5">
            <p className="text-[12px] text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'आपकी सभी प्राथमिकताएं, दस्तावेज़ चेकलिस्ट, क्विज़ फ़िल्टर, सहेजे गए आवेदन नंबर और ऑर्डर इतिहास केवल इसी डिवाइस के लोकल स्टोरेज में रहते हैं। आप नीचे क्लिक करके कभी भी केवल RR Digital Seva का डेटा साफ़ कर सकते हैं।'
                : 'All preferences, document checklists, quiz filters, saved application numbers, and order history stay exclusively in local storage on this device. You can clear only RR Digital Seva data anytime below.'}
            </p>
            <button
              type="button"
              data-testid="clear-local-data-btn"
              onClick={handleClearLocalData}
              className="h-[36px] px-3.5 rounded-xl bg-black border border-pink-400/45 hover:bg-pink-500/15 hover:border-pink-300/65 text-pink-200 font-semibold text-[12px] inline-flex items-center gap-2 transition-colors shadow-[0_0_16px_rgba(236,72,153,0.18)]"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'hi' ? 'लोकल सेव्ड डेटा साफ़ करें' : 'Clear Local Saved Data'}</span>
            </button>
          </div>
        );
      case 'about':
        return (
          <div className="space-y-2.5">
            <p className="text-[12px] text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? `RR Tech Labs द्वारा निर्मित। आधिकारिक सपोर्ट ईमेल: ${SUPPORT_EMAIL}`
                : `Built by RR Tech Labs. Official support email: ${SUPPORT_EMAIL}`}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href={RR_TECH_LABS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-[32px] px-2.5 rounded-lg bg-black/80 hover:bg-violet-500/20 border border-violet-400/40 text-[11px] font-semibold text-violet-200 inline-flex items-center gap-1 transition-colors"
              >
                <span>Website</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={SOCIAL_URLS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-[32px] px-2.5 rounded-lg bg-black/80 hover:bg-pink-500/20 border border-pink-400/40 text-[11px] font-semibold text-pink-200 inline-flex items-center gap-1 transition-colors"
              >
                <span>Instagram (@rrtech_labs_official)</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={SOCIAL_URLS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-[32px] px-2.5 rounded-lg bg-black/80 hover:bg-sky-500/20 border border-sky-400/40 text-[11px] font-semibold text-sky-200 inline-flex items-center gap-1 transition-colors"
              >
                <span>Telegram (@rrtechlabs_official)</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={SOCIAL_URLS.whatsappChannel}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-[32px] px-2.5 rounded-lg bg-black/80 hover:bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 inline-flex items-center gap-1 transition-colors"
              >
                <span>WhatsApp Channel</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        );
      case 'support':
        return (
          <div className="space-y-2.5">
            <p className="text-[12px] text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'किसी तकनीकी समस्या, टूटे लिंक की रिपोर्ट या फॉर्म सहायता के लिए नीचे सीधे ईमेल या हमारे आधिकारिक WhatsApp चैनल पर जुड़ें।'
                : 'Report a bug, outdated link, or request direct citizen assistance via email or our official WhatsApp Channel below.'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('[RR Digital Seva] Support / Bug Report')}`}
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-[34px] px-3 rounded-lg bg-black/80 hover:bg-cyan-500/20 border border-cyan-400/40 text-[11.5px] font-semibold text-cyan-200 inline-flex items-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{SUPPORT_EMAIL}</span>
              </a>
              <a
                href={SOCIAL_URLS.whatsappChannel}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-[34px] px-3 rounded-lg bg-black/80 hover:bg-emerald-500/20 border border-emerald-400/40 text-[11.5px] font-semibold text-emerald-200 inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{lang === 'hi' ? 'WhatsApp चैनल खोलें' : 'Open WhatsApp Channel'}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        );
      case 'faq-docs':
        return (
          <ol className="list-decimal list-inside space-y-1 text-[12px] text-slate-300 leading-relaxed">
            {lang === 'hi' ? (
              <>
                <li><strong className="text-slate-100">नाम व जन्मतिथि का मिलान:</strong> आधार, आय/जाति/निवास प्रमाण पत्र और बैंक पासबुक में एक जैसी स्पेलिंग व DOB रखें।</li>
                <li><strong className="text-slate-100">मोबाइल नंबर लिंकिंग:</strong> OTP सत्यापन और DBT सूचना के लिए आधार से सक्रिय मोबाइल नंबर लिंक रखें।</li>
                <li><strong className="text-slate-100">पासबुक व DBT सीडिंग:</strong> बैंक पासबुक में खाता संख्या, IFSC स्पष्ट दिखे और खाता आधार से सीडेड हो।</li>
                <li><strong className="text-slate-100">पासपोर्ट फोटो स्पष्टता:</strong> हल्के बैकग्राउंड वाली साफ़, हालिया पासपोर्ट साइज फोटो अपलोड करें।</li>
              </>
            ) : (
              <>
                <li><strong className="text-slate-100">Exact Name & DOB Match:</strong> Confirm spelling and date of birth match across Aadhaar, income/caste/domicile certificates, and bank passbook.</li>
                <li><strong className="text-slate-100">Active Mobile Link:</strong> Keep your mobile number linked to Aadhaar for OTP verification and scheme alerts.</li>
                <li><strong className="text-slate-100">Bank Passbook Readiness:</strong> Ensure account number/IFSC are legible and Aadhaar-seeded for DBT transfers.</li>
                <li><strong className="text-slate-100">Clear Passport Photo:</strong> Use a bright, recent passport-size photograph with zero blur or heavy glare.</li>
              </>
            )}
          </ol>
        );
      case 'faq-storage':
        return (
          <p className="text-[12px] text-slate-300 leading-relaxed">
            {lang === 'hi'
              ? 'आपके सभी सहेजे गए आवेदन नंबर, रसीद ट्रैकर प्रविष्टियां और चेकलिस्ट चयन इस फोन के ब्राउज़र के लोकल स्टोरेज में ऑफ़लाइन सहेजे जाते हैं। ब्राउज़र का साइट डेटा साफ़ करने या ऊपर "लोकल सेव्ड डेटा साफ़ करें" दबाने से ये हट जाएंगे।'
              : 'All saved application numbers, receipt tracker items, and checklist selections are stored offline inside your browser’s localStorage on this phone. Clearing site data (or tapping "Clear Local Saved Data" above) removes them permanently.'}
          </p>
        );
      case 'faq-install':
        return (
          <p className="text-[12px] text-slate-300 leading-relaxed">
            {lang === 'hi'
              ? 'Chrome में ऊपर दाईं ओर 3-डॉट मेनू खोलें और "Add to Home screen" चुनें, या इस पेज पर दिए गए "Install App" बटन पर टैप करें ताकि RR Digital Seva तुरंत ऑफ़लाइन खुल सके।'
              : 'Open Chrome’s 3-dot menu and tap "Add to Home screen", or use the in-app Install button above for instant home-screen launch and offline access.'}
          </p>
        );
      default:
        return null;
    }
  };

  return (
    <section
      data-testid="legal-trust-hub"
      className="rr-glass-card relative rounded-2xl bg-black/85 backdrop-blur-xl border border-white/15 p-3.5 sm:p-4 shadow-2xl space-y-3 overflow-hidden"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cyan-300/90">
          RR Tech Labs • Trust &amp; Disclosure
        </p>
        <h2 className="font-display text-[17px] sm:text-[19px] font-extrabold rr-gradient-text leading-snug">
          Legal, Trust &amp; Company Disclosure Hub
        </h2>
      </div>

      <div className="space-y-2">
        {DISCLOSURE_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              data-testid={`disclosure-row-${item.id}`}
              className={`rounded-xl border transition-colors overflow-hidden ${
                isOpen
                  ? 'bg-white/[0.06] border-white/25'
                  : 'bg-black/75 border-white/10 hover:border-white/20'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleToggleRow(item.id)}
                className="w-full px-3 py-2.5 flex items-center justify-between gap-2.5 text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${item.badgeBg} border flex items-center justify-center shrink-0 relative overflow-hidden`}
                    aria-hidden="true"
                  >
                    <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent pointer-events-none" />
                    <Icon className={`w-4 h-4 relative z-10 ${item.iconColor}`} />
                  </span>
                  <span className="text-[12.5px] sm:text-[13px] font-semibold text-slate-100 leading-snug">
                    {lang === 'hi' ? item.titleHi : item.titleEn}
                  </span>
                  {item.pill && (
                    <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400/25 to-yellow-500/20 border border-amber-300/55 text-amber-200 text-[10px] font-bold tracking-wide shrink-0 shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                      {item.pill}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-300 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-cyan-300' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 pt-1 border-t border-white/10">
                      {renderBody(item.id)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Pure AMOLED Dark Toast for Clear Local Data */}
      <AnimatePresence>
        {clearToast && (
          <motion.div
            role="status"
            data-testid="clear-local-data-toast"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] px-4 py-2.5 rounded-xl bg-black border border-emerald-400/50 text-emerald-200 text-[12px] font-semibold flex items-center gap-2 shadow-[0_12px_36px_rgba(0,0,0,0.9),0_0_24px_rgba(16,185,129,0.28)]"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>{clearToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

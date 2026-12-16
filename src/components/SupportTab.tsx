import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Bell,
  BellRing,
  BookmarkCheck,
  Check,
  Copy,
  Crown,
  Download,
  FileCheck2,
  Lock,
  Mail,
  MessageCircle,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Vibrate,
  WifiOff,
  X,
} from 'lucide-react';
import { UI_COPY } from '../data/schemes';
import {
  ApplicationTrackerItem,
  AppPreferences,
  Language,
  NotificationChannel,
  TrackerStatus,
} from '../types';
import {
  addTrackerEntry,
  buildPrintableReceiptHtml,
  buildSampleDeadlineAlert,
  cycleTrackerStatus,
  formatApplicationReceiptText,
  getReceiptVerificationCode,
  loadApplicationTracker,
  removeTrackerEntry,
  resetAllSavedChecklists,
  triggerHaptic,
} from '../utils/citizenHubStorage';
import { buildWhatsAppShareUrl, SUPPORT_EMAIL } from '../utils/logic';
import { PWAInstallButton } from './PWAInstallButton';

interface SupportTabProps {
  lang: Language;
  preferences: AppPreferences;
  onUpdatePreferences: React.Dispatch<React.SetStateAction<AppPreferences>>;
}

type LegalModalType = 'privacy' | 'terms' | null;

const siteUrl = "https://" + "rr-digital-seva" + ".web.app/";
const igUrl = "https://" + "instagram.com" + "/rrtechlabs_official" + "?knvt=enFndXp4MTlqcWdy";
const tgUrl = "https://" + "t.me/" + "rrtechlabs_official";
const jobReadyUrl = "https://" + "jobready-resume-cv-maker" + ".web.app/";
const purePdfUrl = "https://" + "purepdf-offline-pdf-scan-72f70" + ".web.app/";
const vaultUrl = "https://" + "calculator-royal-vault" + ".web.app/";

const FAQ_ITEMS = [
  {
    qEn: "How do I verify my 4 mandatory documents for UP Sarkari Yojana?",
    qHi: "UP सरकारी योजना के लिए 4 अनिवार्य दस्तावेजों का सत्यापन कैसे करें?",
    aEn: "Ensure your Aadhaar is linked with an active mobile number, Voter ID is verified on UP electoral roll, Bank Passbook is Aadhaar-seeded for DBT, and 12-digit UP Family ID (Ek Parivar Ek Pahchan) is generated.",
    aHi: "सुनिश्चित करें कि आपका आधार सक्रिय मोबाइल नंबर से जुड़ा हो, वोटर आईडी UP मतदाता सूची में सत्यापित हो, बैंक पासबुक DBT के लिए आधार से सीडेड हो, और 12-अंकों की UP फैमिली आईडी बनी हो."
  },
  {
    qEn: "Is RR Digital Seva an official government portal?",
    qHi: "क्या RR Digital Seva एक आधिकारिक सरकारी पोर्टल है?",
    aEn: "No, RR Digital Seva is an independent citizen information guide and offline utility hub published by RR Tech Labs. Official submissions are processed strictly on respective .gov.in portals.",
    aHi: "नहीं, RR Digital Seva RR Tech Labs द्वारा प्रकाशित एक स्वतंत्र नागरिक सूचना मार्गदर्शिका और ऑफ़लाइन यूटिलिटी हब है। आधिकारिक आवेदन संबंधित .gov.in पोर्टल्स पर ही होते हैं."
  },
  {
    qEn: "Where are my application numbers and checklist items saved?",
    qHi: "मेरे आवेदन नंबर और चेकलिस्ट आइटम कहाँ सहेजे जाते हैं?",
    aEn: "All your saved application numbers, receipt tracking items, and checklist selections are stored 100% locally on your device in browser localStorage. No personal data is sent to any server.",
    aHi: "आपके सभी सहेजे गए आवेदन नंबर, रसीद ट्रैकिंग आइटम और चेकलिस्ट चयन आपके डिवाइस पर ब्राउज़र localStorage में 100% स्थानीय रूप से सहेजे जाते हैं।"
  },
  {
    qEn: "How do I check pending traffic e-Challan or DL status?",
    qHi: "लंबित ट्रैफिक ई-चालान या डीएल स्थिति की जाँच कैसे करें?",
    aEn: "Use the direct official links in the RTO & Traffic Hub section (echallan.parivahan.gov.in) to verify challans by vehicle registration or driving licence number instantly.",
    aHi: "वाहन पंजीकरण या ड्राइविंग लाइसेंस नंबर द्वारा तुरंत चालान सत्यापित करने के लिए RTO और ट्रैफिक हब अनुभाग में सीधे आधिकारिक लिंक (echallan.parivahan.gov.in) का उपयोग करें।"
  }
];

const TRACKER_PRESETS = [
  { en: 'CM Kamal Yojana', hi: 'मुख्यमंत्री कमल योजना' },
  { en: 'UP e-District', hi: 'UP ई-डिस्ट्रिक्ट' },
  { en: 'PAN / Voter ID', hi: 'PAN / वोटर आईडी' },
];

const TRACKER_STATUS_STYLES: Record<
  TrackerStatus,
  { badgeClass: string; en: string; hi: string }
> = {
  submitted: {
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
    en: 'Submitted',
    hi: 'दर्ज हुआ',
  },
  in_review: {
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    en: 'In Review',
    hi: 'जांच में',
  },
  approved: {
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    en: 'Approved ✓',
    hi: 'स्वीकृत ✓',
  },
};

export const SupportTab: React.FC<SupportTabProps> = ({
  lang,
  preferences,
  onUpdatePreferences,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const [resetDone, setResetDone] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [trackerItems, setTrackerItems] = useState<ApplicationTrackerItem[]>(() =>
    loadApplicationTracker()
  );
  const [trackerLabel, setTrackerLabel] = useState('');
  const [trackerRefNo, setTrackerRefNo] = useState('');
  const [copiedTrackerId, setCopiedTrackerId] = useState<string | null>(null);
  const [activeReceiptItem, setActiveReceiptItem] = useState<ApplicationTrackerItem | null>(null);
  const [copiedSlip, setCopiedSlip] = useState(false);

  useEffect(() => {
    if (!legalModal && !activeReceiptItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLegalModal(null);
        setActiveReceiptItem(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [legalModal, activeReceiptItem]);

  const handleCopyEmail = async () => {
    triggerHaptic(preferences.hapticFeedback);
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
    } catch {
      // Fallback still toggles visual state cleanly
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const [sampleAlertToast, setSampleAlertToast] = useState<{
    headline: string;
    messageText: string;
    channel: NotificationChannel;
  } | null>(null);

  const handleToggleHaptic = () => {
    const nextValue = !preferences.hapticFeedback;
    triggerHaptic(nextValue);
    onUpdatePreferences((prev) => ({
      ...prev,
      hapticFeedback: nextValue,
    }));
  };

  const handleToggleSeniorText = () => {
    triggerHaptic(preferences.hapticFeedback);
    onUpdatePreferences((prev) => ({
      ...prev,
      seniorLargeText: !prev.seniorLargeText,
    }));
  };

  const handleToggleDeadlineAlerts = () => {
    const nextVal = !preferences.deadlineAlerts;
    triggerHaptic(preferences.hapticFeedback);
    onUpdatePreferences((prev) => ({
      ...prev,
      deadlineAlerts: nextVal,
    }));
  };

  const handleSelectAlertChannel = (channel: NotificationChannel) => {
    triggerHaptic(preferences.hapticFeedback);
    onUpdatePreferences((prev) => ({
      ...prev,
      alertChannel: channel,
    }));
  };

  const handleTriggerSampleAlert = () => {
    triggerHaptic(preferences.hapticFeedback);
    const alertData = buildSampleDeadlineAlert(preferences.alertChannel, lang);
    setSampleAlertToast({
      headline: alertData.headline,
      messageText: alertData.messageText,
      channel: preferences.alertChannel,
    });
    const anchor = document.createElement('a');
    anchor.href = alertData.directUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => setSampleAlertToast(null), 6000);
  };

  const handleResetChecklists = async () => {
    triggerHaptic(preferences.hapticFeedback);
    setResetting(true);
    try {
      await resetAllSavedChecklists();
      setResetDone(true);
      setTimeout(() => setResetDone(false), 2800);
    } finally {
      setResetting(false);
    }
  };

  const handleAddTrackerItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackerRefNo.trim()) return;
    triggerHaptic(preferences.hapticFeedback);
    const defaultLabel = lang === 'hi' ? 'नागरिक आवेदन' : 'Citizen Application';
    setTrackerItems((prev) =>
      addTrackerEntry(prev, trackerLabel.trim() || defaultLabel, trackerRefNo.trim())
    );
    setTrackerLabel('');
    setTrackerRefNo('');
  };

  const handleCopyTrackerRef = async (item: ApplicationTrackerItem) => {
    triggerHaptic(preferences.hapticFeedback);
    try {
      await navigator.clipboard.writeText(item.referenceNo);
    } catch {
      // Clipboard may fail in restricted contexts; feedback still indicates tap
    }
    setCopiedTrackerId(item.id);
    setTimeout(() => {
      setCopiedTrackerId((prev) => (prev === item.id ? null : prev));
    }, 2200);
  };

  const handleCycleTrackerStatus = (id: string) => {
    triggerHaptic(preferences.hapticFeedback);
    setTrackerItems((prev) => cycleTrackerStatus(prev, id));
  };

  const handleDeleteTracker = (id: string) => {
    triggerHaptic(preferences.hapticFeedback);
    setTrackerItems((prev) => removeTrackerEntry(prev, id));
    if (activeReceiptItem?.id === id) {
      setActiveReceiptItem(null);
    }
  };

  const handleOpenReceipt = (item: ApplicationTrackerItem) => {
    triggerHaptic(preferences.hapticFeedback);
    setCopiedSlip(false);
    setActiveReceiptItem(item);
  };

  const handlePrintReceipt = () => {
    triggerHaptic(preferences.hapticFeedback);
    window.print();
  };

  const handleDownloadReceiptHtml = (item: ApplicationTrackerItem) => {
    triggerHaptic(preferences.hapticFeedback);
    const html = buildPrintableReceiptHtml(item, lang);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const safeRef = item.referenceNo.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 32) || 'receipt';
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `RR-Receipt-${safeRef}.html`;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyReceiptSlip = async (item: ApplicationTrackerItem) => {
    triggerHaptic(preferences.hapticFeedback);
    try {
      await navigator.clipboard.writeText(formatApplicationReceiptText(item, lang));
    } catch {
      // Fallback visual confirmation
    }
    setCopiedSlip(true);
    setTimeout(() => setCopiedSlip(false), 2200);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-3">
      {/* Settings & Citizen Hub Header */}
      <div className="rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 shadow-xl flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-amber-300">
            {lang === 'hi' ? 'नागरिक नियंत्रण व ऑफ़लाइन डेटा' : 'Citizen Controls & Local Tools'}
          </p>
          <h1 className="font-display text-[15px] font-bold text-white leading-snug">
            {lang === 'hi' ? 'सेटिंग्स व नागरिक हब' : 'Settings & Citizen Hub'}
          </h1>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-semibold text-emerald-200">
          {lang === 'hi' ? '100% डिवाइस पर सुरक्षित' : 'On-Device Private Storage'}
        </span>
      </div>

      {/* Top Interactive Utilities Grid: Preferences + Offline Application Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        {/* Card 1: App Preferences & Accessibility Controls */}
        <section
          data-testid="app-preferences-card"
          className="md:col-span-6 rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 flex flex-col justify-between gap-2.5 shadow-xl"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-[15px] font-bold text-white leading-snug">
                {lang === 'hi' ? 'ऐप प्राथमिकताएं व सुगमता' : 'App Preferences & Accessibility'}
              </h2>
              <p className="text-[11px] text-slate-300">
                {lang === 'hi'
                  ? 'टच फ़ीडबैक, बड़ा टेक्स्ट और चेकलिस्ट रीसेट नियंत्रित करें'
                  : 'Customize touch feedback, elder-friendly text, and saved checklists'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {/* Haptic Touch Feedback Toggle */}
            <div className="rounded-xl bg-black/30 border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Vibrate className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-white leading-tight">
                    {lang === 'hi' ? 'हैप्टिक टच फ़ीडबैक' : 'Haptic Touch Feedback'}
                  </p>
                  <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    {lang === 'hi' ? 'टैप पर हल्का वाइब्रेशन' : 'Subtle vibration on button taps'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.hapticFeedback}
                aria-label={lang === 'hi' ? 'हैप्टिक टच फ़ीडबैक' : 'Haptic Touch Feedback'}
                data-testid="toggle-haptic"
                onClick={handleToggleHaptic}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  preferences.hapticFeedback
                    ? 'bg-emerald-500 border-emerald-300/60'
                    : 'bg-white/15 border-white/20'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-[1px] ${
                    preferences.hapticFeedback ? 'translate-x-[21px]' : 'translate-x-[1px]'
                  }`}
                />
              </button>
            </div>

            {/* Senior Citizen Large Text Mode Toggle */}
            <div className="rounded-xl bg-black/30 border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Type className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-white leading-tight">
                    {lang === 'hi' ? 'वरिष्ठ नागरिक बड़ा टेक्स्ट मोड' : 'Senior Citizen Large Text Mode'}
                  </p>
                  <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    {lang === 'hi' ? 'बुज़ुर्गों के लिए स्पष्ट और बड़ा फ़ॉन्ट' : 'Boosts card text size for easier reading'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.seniorLargeText}
                aria-label={lang === 'hi' ? 'वरिष्ठ नागरिक बड़ा टेक्स्ट मोड' : 'Senior Citizen Large Text Mode'}
                data-testid="toggle-senior-text"
                onClick={handleToggleSeniorText}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  preferences.seniorLargeText
                    ? 'bg-amber-400 border-amber-200/70'
                    : 'bg-white/15 border-white/20'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-[1px] ${
                    preferences.seniorLargeText ? 'translate-x-[21px]' : 'translate-x-[1px]'
                  }`}
                />
              </button>
            </div>

            {/* Daily Yojana Deadline Alerts Toggle */}
            <div className="rounded-xl bg-black/30 border border-white/10 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-300/35 flex items-center justify-center shrink-0">
                    <BellRing className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-white leading-tight">
                      {lang === 'hi'
                        ? 'दैनिक योजना डेडलाइन अलर्ट (सिम्युलेटेड)'
                        : 'Daily Scheme Deadline Alerts (Simulated)'}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      {lang === 'hi'
                        ? 'अंतिम तिथि से पूर्व WhatsApp या SMS पर अलर्ट'
                        : 'Simulated WhatsApp or SMS alert before scheme deadlines'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.deadlineAlerts}
                  aria-label={
                    lang === 'hi'
                      ? 'दैनिक योजना डेडलाइन अलर्ट'
                      : 'Daily Scheme Deadline Alerts'
                  }
                  data-testid="toggle-deadline-alerts"
                  onClick={handleToggleDeadlineAlerts}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                    preferences.deadlineAlerts
                      ? 'bg-amber-400 border-amber-200/70'
                      : 'bg-white/15 border-white/20'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-[1px] ${
                      preferences.deadlineAlerts ? 'translate-x-[21px]' : 'translate-x-[1px]'
                    }`}
                  />
                </button>
              </div>

              {/* Collapsible Channel & Test Action when enabled */}
              <AnimatePresence>
                {preferences.deadlineAlerts && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pt-1.5 border-t border-white/10 space-y-2 overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="text-[10.5px] font-medium text-slate-300">
                        {lang === 'hi' ? 'अलर्ट माध्यम चुनें:' : 'Alert Channel:'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSelectAlertChannel('whatsapp')}
                          data-testid="channel-whatsapp"
                          className={`h-[28px] px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                            preferences.alertChannel === 'whatsapp'
                              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200 shadow-sm'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <MessageCircle className="w-3 h-3 text-emerald-300" />
                          <span>WhatsApp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectAlertChannel('sms')}
                          data-testid="channel-sms"
                          className={`h-[28px] px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                            preferences.alertChannel === 'sms'
                              ? 'bg-sky-500/25 border-sky-400/50 text-sky-200 shadow-sm'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <Smartphone className="w-3 h-3 text-sky-300" />
                          <span>SMS</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <span className="text-[10px] text-emerald-300 font-medium">
                        ✓ {lang === 'hi' ? 'दैनिक सूचना अनुकरण सक्रिय' : 'Simulated daily alerts active'}
                      </span>
                      <button
                        type="button"
                        onClick={handleTriggerSampleAlert}
                        data-testid="send-test-alert-btn"
                        className="h-[28px] px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[10.5px] inline-flex items-center gap-1 transition-colors shrink-0"
                      >
                        <Send className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'टेस्ट अलर्ट भेजें' : 'Send Test Alert'}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Sample Alert Preview Toast */}
          {sampleAlertToast && (
            <div
              data-testid="sample-alert-preview"
              className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-2.5 text-[11px] text-emerald-100 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white text-[11.5px] flex items-center gap-1">
                  <Bell className="w-3.5 h-3.5 text-amber-300" />
                  {sampleAlertToast.headline}
                </span>
                <span className="text-[9.5px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  {sampleAlertToast.channel.toUpperCase()}
                </span>
              </div>
              <p className="whitespace-pre-line text-slate-200 leading-snug text-[11px]">
                {sampleAlertToast.messageText}
              </p>
            </div>
          )}

          {/* 1-Tap Reset Saved Checklists */}
          <button
            type="button"
            onClick={handleResetChecklists}
            disabled={resetting}
            data-testid="reset-checklists-btn"
            className={`w-full h-[38px] px-3 rounded-xl border text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              resetDone
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100'
            }`}
          >
            {resetDone ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>{lang === 'hi' ? 'चेकलिस्ट साफ़ हो गई!' : 'Checklists cleared!'}</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>{lang === 'hi' ? 'सेव की गई चेकलिस्ट रीसेट करें' : 'Reset Saved Checklists'}</span>
              </>
            )}
          </button>
        </section>

        {/* Card 2: My Application & ID Tracker (Saved Offline) */}
        <section
          data-testid="application-tracker-card"
          className="md:col-span-6 rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 flex flex-col justify-between gap-2.5 shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-display text-[15px] font-bold text-white leading-snug">
                  {lang === 'hi'
                    ? 'मेरा आवेदन व आईडी ट्रैकर (ऑफ़लाइन)'
                    : 'My Application & ID Tracker (Saved Offline)'}
                </h2>
                <p className="text-[11px] text-slate-300">
                  {lang === 'hi'
                    ? 'रसीद व आवेदन संख्या ऑफ़लाइन सहेजें और 1-क्लिक में कॉपी करें'
                    : 'Store receipt & application numbers locally with 1-click Copy'}
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-semibold text-slate-200 shrink-0">
              {trackerItems.length}
            </span>
          </div>

          {/* Preset Quick Labels */}
          <div className="flex flex-wrap gap-1.5">
            {TRACKER_PRESETS.map((preset) => (
              <button
                key={preset.en}
                type="button"
                onClick={() => {
                  triggerHaptic(preferences.hapticFeedback);
                  setTrackerLabel(preset[lang]);
                }}
                className="px-2 py-1 rounded-md bg-black/30 hover:bg-white/15 border border-white/12 text-[10px] font-medium text-slate-200 transition-colors"
              >
                + {preset[lang]}
              </button>
            ))}
          </div>

          <form onSubmit={handleAddTrackerItem} className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
            <input
              type="text"
              value={trackerLabel}
              onChange={(e) => setTrackerLabel(e.target.value)}
              placeholder={lang === 'hi' ? 'योजना / आईडी नाम' : 'Scheme / ID Label'}
              aria-label={lang === 'hi' ? 'योजना या आईडी नाम' : 'Scheme or ID Label'}
              data-testid="tracker-label-input"
              className="sm:col-span-5 h-[36px] px-2.5 rounded-xl bg-black/35 border border-white/15 text-[12px] text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
            />
            <input
              type="text"
              value={trackerRefNo}
              onChange={(e) => setTrackerRefNo(e.target.value)}
              placeholder={lang === 'hi' ? 'रसीद / आवेदन नं.' : 'Receipt / App No.'}
              aria-label={lang === 'hi' ? 'रसीद या आवेदन नंबर' : 'Receipt or Application Number'}
              data-testid="tracker-ref-input"
              className="sm:col-span-5 h-[36px] px-2.5 rounded-xl bg-black/35 border border-white/15 text-[12px] text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
            />
            <button
              type="submit"
              disabled={!trackerRefNo.trim()}
              data-testid="tracker-save-btn"
              className="sm:col-span-2 h-[36px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-45 disabled:pointer-events-none text-slate-950 font-semibold text-[12px] inline-flex items-center justify-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'सेव' : 'Save'}</span>
            </button>
          </form>

          {/* Saved Application Entries List */}
          {trackerItems.length === 0 ? (
            <div className="rounded-xl bg-black/25 border border-dashed border-white/15 p-2.5 text-center text-[11px] text-slate-400">
              {lang === 'hi'
                ? 'अभी कोई रसीद नंबर सहेजा नहीं गया है। ऊपर अपना नंबर जोड़ें।'
                : 'No receipt numbers saved yet. Add your CM Kamal or ID receipt number above.'}
            </div>
          ) : (
            <ul className="space-y-1.5 max-h-48 overflow-y-auto px-1 py-1" data-testid="tracker-items-list">
              <AnimatePresence initial={false}>
                {trackerItems.map((item, idx) => {
                  const statusInfo = TRACKER_STATUS_STYLES[item.status] || TRACKER_STATUS_STYLES.submitted;
                  const isCopied = copiedTrackerId === item.id;
                  return (
                    <motion.li
                      key={item.id}
                      layout={!shouldReduceMotion}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94, y: -8 }}
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : { scale: 1.018, borderColor: 'rgba(251, 191, 36, 0.35)' }
                      }
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 28,
                        mass: 0.85,
                        delay: shouldReduceMotion ? 0 : Math.min(idx * 0.04, 0.16),
                      }}
                      data-testid="tracker-item"
                      className="rounded-xl bg-black/35 border border-white/12 p-2.5 space-y-2 transition-colors will-change-transform"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-amber-200/95 font-medium leading-snug break-words">
                            {item.label}
                          </p>
                          <p className="text-[12px] font-mono font-semibold text-white leading-snug break-all mt-0.5">
                            {item.referenceNo}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTracker(item.id)}
                          aria-label={lang === 'hi' ? 'हटाएं' : 'Delete tracker entry'}
                          className="h-[30px] w-[30px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-200 inline-flex items-center justify-center shrink-0 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => handleCycleTrackerStatus(item.id)}
                          title={lang === 'hi' ? 'स्थिति बदलें' : 'Tap to cycle status'}
                          className={`h-[30px] px-2.5 rounded-lg border text-[11px] font-semibold transition-colors ${statusInfo.badgeClass}`}
                        >
                          {statusInfo[lang]}
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenReceipt(item)}
                            data-testid={`receipt-tracker-${item.id}`}
                            className="h-[30px] px-2.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/35 text-[11px] font-semibold text-amber-200 inline-flex items-center gap-1 transition-colors"
                          >
                            <Printer className="w-3 h-3" aria-hidden="true" />
                            <span>{lang === 'hi' ? 'रसीद / प्रिंट' : 'Receipt'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyTrackerRef(item)}
                            data-testid={`copy-tracker-${item.id}`}
                            className="h-[30px] px-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-[11px] font-semibold text-white inline-flex items-center gap-1 transition-colors"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                                <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>{lang === 'hi' ? 'कॉपी करें' : 'Copy'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </div>

      {/* Existing RR Tech Labs Corporate Profile + Direct Support & Legal Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        {/* Full Corporate Company Profile Card */}
        <article
          data-testid="corporate-profile-card"
          className="md:col-span-7 rounded-2xl backdrop-blur-xl bg-gradient-to-br from-white/[0.12] via-white/[0.06] to-amber-500/[0.08] border border-amber-300/30 p-3 flex flex-col justify-between gap-3 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            {/* Glowing RR Crown Emblem */}
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400/30 via-purple-600/30 to-slate-950 border border-amber-300/50 flex flex-col items-center justify-center shrink-0 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
              <Crown className="w-4 h-4 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" aria-hidden="true" />
              <span className="font-display text-base font-extrabold text-white tracking-tight leading-none mt-0.5">
                RR
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-amber-300">
                {lang === 'hi' ? 'सत्यापित कॉर्पोरेट प्रोफाइल' : 'Verified Digital Studio Profile'}
              </p>
              <h1 className="font-display text-[15px] font-bold text-white leading-snug mt-0.5">
                {lang === 'hi'
                  ? 'RR Tech Labs • डिजिटल-फर्स्ट सॉफ्टवेयर स्टूडियो'
                  : 'RR Tech Labs • Digital-First Software Studio'}
              </h1>
              <p className="text-[12px] font-medium text-amber-200/95 mt-0.5">
                {lang === 'hi' ? 'संस्थापक: रॉयल राजावत' : 'Founder: Royal Rajawat'}
              </p>
            </div>
          </div>

          <p className="text-[12px] text-slate-200/95 leading-relaxed">
            {lang === 'hi'
              ? 'हमारा मिशन नागरिकों और छात्रों के लिए 100% ऑफ़लाइन, ज़ीरो-वॉटरमार्क और प्राइवेसी-फर्स्ट वेब ऐप्स व सरकारी योजना सूचना पोर्टल बनाना है — बिना अनावश्यक ट्रैकिंग या डेटा संग्रह के।'
              : 'Our mission is building 100% offline-capable, zero-watermark, privacy-first utility apps and citizen information portals — engineered for speed, transparency, and zero intrusive tracking.'}
          </p>

          {/* Studio Engineering Pillars */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-xl bg-black/30 border border-white/10 p-2 text-center">
              <WifiOff className="w-3.5 h-3.5 text-emerald-300 mx-auto" aria-hidden="true" />
              <p className="text-[11px] font-semibold text-white mt-1 leading-tight">
                {lang === 'hi' ? '100% ऑफ़लाइन' : '100% Offline'}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                {lang === 'hi' ? 'कैश सपोर्टेड' : 'Ready Anytime'}
              </p>
            </div>

            <div className="rounded-xl bg-black/30 border border-white/10 p-2 text-center">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 mx-auto" aria-hidden="true" />
              <p className="text-[11px] font-semibold text-white mt-1 leading-tight">
                {lang === 'hi' ? 'ज़ीरो वॉटरमार्क' : 'Zero Watermark'}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                {lang === 'hi' ? 'क्लीन यूटिलिटीज़' : 'Pure Output'}
              </p>
            </div>

            <div className="rounded-xl bg-black/30 border border-white/10 p-2 text-center">
              <Lock className="w-3.5 h-3.5 text-purple-300 mx-auto" aria-hidden="true" />
              <p className="text-[11px] font-semibold text-white mt-1 leading-tight">
                {lang === 'hi' ? 'प्राइवेसी-फर्स्ट' : 'Privacy-First'}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                {lang === 'hi' ? 'स्थानीय स्टोरेज' : 'On-Device Data'}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
            <span>
              {lang === 'hi'
                ? `डोमेन: ${siteUrl} · उत्पाद: PurePDF · JobReady CV · Royal Vault`
                : `Domain: ${siteUrl} · Suite: PurePDF · JobReady CV · Royal Vault`}
            </span>
          </div>
        </article>

        {/* Actions, Direct Contact & Legal Card */}
        <section className="md:col-span-5 rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 flex flex-col justify-between gap-2.5 shadow-xl">
          <div>
            <p className="text-[11px] font-medium text-amber-300">
              {UI_COPY.supportTitle[lang]}
            </p>
            <h2 className="font-display text-[15px] font-bold text-white mt-0.5 leading-snug">
              {lang === 'hi' ? 'संपर्क, शेयर व कानूनी जानकारी' : 'Direct Support & Legal'}
            </h2>
            <p className="text-[12px] text-slate-300 mt-0.5 leading-relaxed">
              {lang === 'hi'
                ? 'सुझाव, बग रिपोर्ट या फॉर्म सहायता के लिए सीधे हमारे आधिकारिक ईमेल पर लिखें।'
                : 'Reach out directly for feedback, portal updates, or citizen form assistance.'}
            </p>
          </div>

          {/* Email Row with 1-Click Copy */}
          <div className="rounded-xl bg-black/35 border border-white/12 p-2 flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-[11px] sm:text-[12px] font-medium text-white break-all sm:truncate">
                {SUPPORT_EMAIL}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              data-testid="copy-email-btn"
              className="h-[34px] px-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-[11px] font-semibold text-white inline-flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'ईमेल कॉपी' : 'Copy Email'}</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2">
            {/* Green Share on WhatsApp Button */}
            <a
              href={buildWhatsAppShareUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[12px] flex items-center justify-center gap-1.5 transition-colors shadow-lg"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{lang === 'hi' ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}</span>
            </a>

            {/* Glowing High-Tech 1-Tap Offline App Install Button */}
            <PWAInstallButton lang={lang} />

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                data-testid="terms-btn"
                className="w-full h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>{lang === 'hi' ? 'सेवा की शर्तें' : 'Terms of Service'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                data-testid="privacy-btn"
                className="w-full h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>{lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* BOX 1: OFFICIAL SOCIAL CHANNELS */}
      <section
        data-testid="official-social-channels-box"
        className="rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3.5 space-y-3 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-amber-300">
              {lang === 'hi' ? 'आधिकारिक सोशल मीडिया' : 'Official Social Networks'}
            </p>
            <h2 className="font-display text-[15px] font-bold text-white leading-snug">
              {lang === 'hi' ? 'ऑफिशियल सोशल चैनल्स' : 'Official Social Channels'}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-pink-500/20 border border-pink-400/35 text-[10px] font-semibold text-pink-200">
            Verified ↗
          </span>
        </div>

        <div className="space-y-2">
          {/* Instagram */}
          <a
            href={igUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-instagram"
            className="rounded-xl bg-black/40 hover:bg-white/10 border border-white/12 p-3 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 border border-pink-400/40 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(236,72,153,0.35)]">
                <Sparkles className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white group-hover:text-amber-300 transition-colors">
                  Instagram
                </p>
                <p className="text-[11px] text-slate-300 truncate">@rrtechlabs_official</p>
              </div>
            </div>
            <span className="h-[32px] px-3 rounded-lg bg-[#FE2C55]/20 border border-[#FE2C55]/40 text-[11.5px] font-bold text-pink-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-[#FE2C55]/30 transition-colors">
              <span>{lang === 'hi' ? 'फॉलो करें' : 'Follow'}</span>
              <span>↗</span>
            </span>
          </a>

          {/* Telegram */}
          <a
            href={tgUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-telegram"
            className="rounded-xl bg-black/40 hover:bg-white/10 border border-white/12 p-3 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-400 to-blue-600 border border-sky-400/40 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(56,189,248,0.35)]">
                <Send className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white group-hover:text-amber-300 transition-colors">
                  Telegram Channel
                </p>
                <p className="text-[11px] text-slate-300 truncate">t.me/rrtechlabs_official</p>
              </div>
            </div>
            <span className="h-[32px] px-3 rounded-lg bg-sky-500/20 border border-sky-400/40 text-[11.5px] font-bold text-sky-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-sky-500/30 transition-colors">
              <span>{lang === 'hi' ? 'ज्वाइन करें' : 'Join'}</span>
              <span>↗</span>
            </span>
          </a>
        </div>
      </section>

      {/* BOX 2: OUR ECOSYSTEM LIVE APPS */}
      <section
        data-testid="ecosystem-live-apps-box"
        className="rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3.5 space-y-3 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-amber-300">
              {lang === 'hi' ? 'आरआर टेक लैब्स सूट' : 'RR Tech Labs Suite'}
            </p>
            <h2 className="font-display text-[15px] font-bold text-white leading-snug">
              {lang === 'hi' ? 'हमारे इकोसिस्टम लाइव ऐप्स' : 'Our Ecosystem Live Apps'}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-semibold text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            4 / 4 Live
          </span>
        </div>

        <div className="space-y-2">
          {/* JobReady CV */}
          <a
            href={jobReadyUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-jobready"
            className="rounded-xl bg-black/40 hover:bg-white/10 border border-white/12 p-3 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white group-hover:text-amber-300 transition-colors">
                  JobReady CV
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">Resume & CV Maker</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-emerald-500/30 transition-colors">
              <span>Live</span>
              <span>↗</span>
            </span>
          </a>

          {/* PurePDF Scanner */}
          <a
            href={purePdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-purepdf"
            className="rounded-xl bg-black/40 hover:bg-white/10 border border-white/12 p-3 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center shrink-0">
                <Download className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white group-hover:text-amber-300 transition-colors">
                  PurePDF Scanner
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">Offline PDF & Scan</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-emerald-500/30 transition-colors">
              <span>Live</span>
              <span>↗</span>
            </span>
          </a>

          {/* Royal Vault */}
          <a
            href={vaultUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-vault"
            className="rounded-xl bg-black/40 hover:bg-white/10 border border-white/12 p-3 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-purple-300 group-hover:scale-110 transition-transform" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white group-hover:text-amber-300 transition-colors">
                  Royal Vault
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">Calculator & Vault</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-emerald-500/30 transition-colors">
              <span>Live</span>
              <span>↗</span>
            </span>
          </a>

          {/* RR Digital Seva */}
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-seva"
            className="rounded-xl bg-black/40 hover:bg-white/10 border border-white/12 p-3 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/35 flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white group-hover:text-amber-300 transition-colors">
                  RR Digital Seva
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">Sarkari Yojana & Citizen Hub</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-emerald-500/30 transition-colors">
              <span>Live</span>
              <span>↗</span>
            </span>
          </a>
        </div>
      </section>

      {/* Interactive Citizen FAQ Accordion */}
      <section
        data-testid="citizen-faq-section"
        className="rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3.5 space-y-2.5 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-amber-300">
              {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
            </p>
            <h2 className="font-display text-[15px] font-bold text-white leading-snug">
              {lang === 'hi' ? 'दस्तावेज़ व योजना सहायता FAQ' : 'Document Verification & Scheme FAQ'}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/30 text-[10px] font-semibold text-amber-200">
            {FAQ_ITEMS.length} {lang === 'hi' ? 'प्रश्न' : 'Queries'}
          </span>
        </div>

        <div className="space-y-2">
          {FAQ_ITEMS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={faq.qEn}
                className="rounded-xl bg-black/30 border border-white/10 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(preferences.hapticFeedback);
                    setOpenFaqIndex(isOpen ? null : index);
                  }}
                  aria-expanded={isOpen}
                  data-testid={`faq-toggle-${index}`}
                  className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="text-[12px] font-semibold text-white leading-snug">
                    {lang === 'hi' ? faq.qHi : faq.qEn}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-amber-300 text-xs shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 bg-amber-400/20 text-amber-200' : ''
                    }`}
                  >
                    ▼
                  </span>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 pt-1 border-t border-white/10 text-[11.5px] text-slate-300 leading-relaxed">
                        {lang === 'hi' ? faq.aHi : faq.aEn}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Terms of Service / Privacy Policy Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3"
        >
          <div className="w-full max-w-lg rounded-2xl bg-slate-950 border border-white/15 p-3 sm:p-4 shadow-2xl text-slate-200 max-h-[85dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
              <h3 id="legal-modal-title" className="font-display text-[15px] font-bold text-white">
                {legalModal === 'terms'
                  ? lang === 'hi'
                    ? 'सेवा की शर्तें (Terms of Service)'
                    : 'Terms of Service — RR Tech Labs'
                  : lang === 'hi'
                    ? 'गोपनीयता नीति एवं अस्वीकरण'
                    : 'Privacy Policy & Disclaimer'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal dialog"
                className="w-[34px] h-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-slate-300">
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '1. स्वतंत्र सूचना पोर्टल:' : '1. Independent Information Portal:'}
                  </strong>{' '}
                  {UI_COPY.disclaimer[lang]}
                </p>
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '2. शून्य सर्वर डेटा संग्रह:' : '2. Zero Server Data Collection:'}
                  </strong>{' '}
                  {lang === 'hi'
                    ? 'आपकी भाषा प्राथमिकता, थीम चयन और दस्तावेज़ चेकलिस्ट केवल आपके ब्राउज़र के localStorage / IndexedDB में सुरक्षित रहती है। कोई भी निजी डेटा किसी सर्वर पर अपलोड नहीं किया जाता।'
                    : 'Your language preference, theme selection, and document checklist remain stored solely in your browser localStorage / IndexedDB. No personal details are uploaded to external servers.'}
                </p>
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '3. फॉर्म सहायता ईमेल व WhatsApp:' : '3. Form Assistance Email & WhatsApp:'}
                  </strong>{' '}
                  {lang === 'hi'
                    ? `फॉर्म सहायता अनुरोध केवल आपके डिवाइस से ${SUPPORT_EMAIL} या WhatsApp के माध्यम से आपके स्पष्ट चयन पर भेजे जाते हैं।`
                    : `Form assistance requests open directly from your device addressed to ${SUPPORT_EMAIL} or WhatsApp only upon your explicit action.`}
                </p>
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '4. आधिकारिक बाहरी लिंक:' : '4. Official External Links:'}
                  </strong>{' '}
                  {lang === 'hi'
                    ? 'सभी योजना एवं पहचान लिंक आधिकारिक सरकारी डोमेन (.gov.in / .nic.in) पर खुलते हैं।'
                    : 'All scheme, ID, and recruitment links open directly on official government domains (.gov.in / .nic.in).'}
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-slate-300">
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '1. प्रकाशक एवं स्वामित्व:' : '1. Publisher & Ownership:'}
                  </strong>{' '}
                  {lang === 'hi'
                    ? 'RR Digital Seva का संचालन RR Tech Labs (संस्थापक: रॉयल राजावत) द्वारा एक स्वतंत्र नागरिक मार्गदर्शन एवं ऑफ़लाइन यूटिलिटी पोर्टल के रूप में किया जाता है।'
                    : 'RR Digital Seva is published by RR Tech Labs (Founder: Royal Rajawat) as an independent citizen information guide and utility hub.'}
                </p>
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '2. गैर-सरकारी स्थिति:' : '2. Non-Government Affiliation:'}
                  </strong>{' '}
                  {lang === 'hi'
                    ? 'हम किसी भी सरकारी मंत्रालय या विभाग से संबद्ध नहीं हैं। अंतिम आवेदन व पात्रता पुष्टि हमेशा संबंधित .gov.in पोर्टल पर ही मान्य होती है।'
                    : 'We are not affiliated with any government ministry or agency. Final eligibility and form submissions are governed strictly by the official .gov.in / .nic.in portals.'}
                </p>
                <p>
                  <strong className="text-white">
                    {lang === 'hi' ? '3. स्वैच्छिक फॉर्म सहायता:' : '3. Optional Form Assistance:'}
                  </strong>{' '}
                  {lang === 'hi'
                    ? `फॉर्म सहायता सेवा स्वैच्छिक है। अनुरोध केवल ${SUPPORT_EMAIL} या WhatsApp द्वारा आपकी सहमति से भेजे जाते हैं।`
                    : `Form assistance requests are strictly optional and initiated solely by you via email (${SUPPORT_EMAIL}) or WhatsApp.`}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="mt-4 w-full h-[38px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-[12px] transition-colors"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {/* 1-Tap Printable Citizen Receipt Slip Modal */}
      {activeReceiptItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
          data-testid="receipt-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3"
        >
          <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-amber-300/35 p-3 sm:p-4 shadow-2xl space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <h3 id="receipt-modal-title" className="font-display text-[15px] font-bold text-white">
                  {lang === 'hi' ? 'डिजिटल आवेदन रसीद जनरेटर' : 'Digital Receipt Generator'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReceiptItem(null)}
                aria-label="Close receipt dialog"
                className="w-[34px] h-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Printable Official-Style Slip */}
            <article
              id="printable-receipt-slip"
              className="rounded-xl bg-white text-slate-950 border-2 border-slate-900 p-3.5 space-y-2.5 shadow-inner"
            >
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-dashed border-slate-300">
                <div>
                  <p className="font-display text-[15px] font-extrabold text-slate-950 leading-tight">
                    RR Digital Seva
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">
                    {lang === 'hi'
                      ? 'नागरिक आवेदन रसीद • RR Tech Labs'
                      : 'Citizen Acknowledgement Slip • RR Tech Labs'}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px] font-bold text-slate-800 shrink-0">
                  {getReceiptVerificationCode(activeReceiptItem)}
                </span>
              </div>

              <dl className="space-y-1.5 text-[12px]">
                <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-200">
                  <dt className="text-slate-600 shrink-0">
                    {lang === 'hi' ? 'योजना / सेवा' : 'Scheme / Service'}
                  </dt>
                  <dd className="font-bold text-slate-950 text-right break-words">
                    {activeReceiptItem.label}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-200">
                  <dt className="text-slate-600 shrink-0">
                    {lang === 'hi' ? 'रसीद / आवेदन नं.' : 'Receipt / App No.'}
                  </dt>
                  <dd className="font-mono font-extrabold text-slate-950 text-right break-all">
                    {activeReceiptItem.referenceNo}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-200">
                  <dt className="text-slate-600 shrink-0">
                    {lang === 'hi' ? 'वर्तमान स्थिति' : 'Current Status'}
                  </dt>
                  <dd className="font-bold text-emerald-700 text-right">
                    {(TRACKER_STATUS_STYLES[activeReceiptItem.status] || TRACKER_STATUS_STYLES.submitted)[lang]}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-1">
                  <dt className="text-slate-600 shrink-0">
                    {lang === 'hi' ? 'दिनांक व समय' : 'Saved On'}
                  </dt>
                  <dd className="font-medium text-slate-800 text-right">
                    {new Date(activeReceiptItem.savedAt).toLocaleString(
                      lang === 'hi' ? 'hi-IN' : 'en-IN',
                      { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
                    )}
                  </dd>
                </div>
              </dl>

              <p className="pt-1.5 border-t border-dashed border-slate-300 text-[10px] text-slate-600 leading-relaxed">
                {lang === 'hi'
                  ? 'यह आपके डिवाइस पर सहेजी गई ऑफ़लाइन डिजिटल संदर्भ रसीद है। आधिकारिक सत्यापन संबंधित .gov.in पोर्टल पर मान्य होगा।'
                  : 'Self-archived offline digital acknowledgement slip stored locally on your device. Official status applies on the respective .gov.in portal.'}
              </p>
            </article>

            {/* 1-Tap Print / Download / Copy Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={handlePrintReceipt}
                data-testid="receipt-print-btn"
                className="h-[38px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'hi' ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadReceiptHtml(activeReceiptItem)}
                data-testid="receipt-download-btn"
                className="h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'hi' ? 'रसीद सेव' : 'Download'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyReceiptSlip(activeReceiptItem)}
                data-testid="receipt-copy-btn"
                className="h-[38px] px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-white font-semibold text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedSlip ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'स्लिप कॉपी' : 'Copy Slip'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

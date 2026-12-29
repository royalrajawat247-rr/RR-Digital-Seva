import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Lock,
  Mail,
  MessageCircle,
  Plus,
  Printer,
  ReceiptText,
  Send,
  Share2,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { FREE_TOOLS } from '../data/schemes';
import {
  ApplicationTrackerItem,
  AppPreferences,
  Language,
  SupportTicketEntry,
  SupportTicketIssueType,
  TrackerStatus,
} from '../types';
import {
  addTrackerEntry,
  buildPrintableReceiptHtml,
  buildSupportTicketMailto,
  cycleTrackerStatus,
  formatApplicationReceiptText,
  getCertificateExpiryStatus,
  getExpiringCertificateAlerts,
  getReceiptVerificationCode,
  loadApplicationTracker,
  loadSupportTickets,
  removeTrackerEntry,
  saveSupportTicket,
  triggerHaptic,
} from '../utils/citizenHubStorage';
import { RR_SITE_URL, SOCIAL_URLS } from '../utils/links';
import { buildWhatsAppShareUrl, SUPPORT_EMAIL } from '../utils/logic';
import { AppLogo3D, AppLogoId } from './AppLogo3D';
import { LegalTrustHub } from './LegalTrustHub';
import { NavAndSupportEmblem3D } from './NavAndSupportEmblem3D';
import { PWAInstallButton } from './PWAInstallButton';
import { SocialNeonLogo } from './SocialNeonLogo';

interface SupportTabProps {
  lang: Language;
  preferences: AppPreferences;
  onUpdatePreferences: React.Dispatch<React.SetStateAction<AppPreferences>>;
}

const WA_CHANNEL_URL = ['https:/', 'whatsapp.com', 'channel/0029VbAJ6Hf7j6gE2eUF6a2Z'].join('/');

const TICKET_ISSUE_TYPES: SupportTicketIssueType[] = [
  'Bug Report',
  'Scheme Update',
  'Display / UI',
  'General Help',
];

const TRACKER_PRESETS = [
  { en: 'UP e-District', hi: 'UP ई-डिस्ट्रिक्ट' },
  { en: 'Income / Domicile Cert', hi: 'आय / निवास प्रमाण पत्र' },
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
  const [amoledToast, setAmoledToast] = useState<string | null>(null);

  const [trackerItems, setTrackerItems] = useState<ApplicationTrackerItem[]>(() =>
    loadApplicationTracker()
  );
  const [trackerLabel, setTrackerLabel] = useState('');
  const [trackerRefNo, setTrackerRefNo] = useState('');
  const [trackerExpiry, setTrackerExpiry] = useState('');
  const [copiedTrackerId, setCopiedTrackerId] = useState<string | null>(null);
  const [activeReceiptItem, setActiveReceiptItem] = useState<ApplicationTrackerItem | null>(null);
  const [copiedSlip, setCopiedSlip] = useState(false);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketIssueType, setTicketIssueType] = useState<SupportTicketIssueType>('Bug Report');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');
  const [savedTickets, setSavedTickets] = useState<SupportTicketEntry[]>(() =>
    loadSupportTickets()
  );
  const [ticketSavedNotice, setTicketSavedNotice] = useState<{
    mailtoUrl: string;
    count: number;
  } | null>(null);

  const expiringAlerts = getExpiringCertificateAlerts(trackerItems);

  const showToast = (message: string) => {
    setAmoledToast(message);
    setTimeout(() => {
      setAmoledToast((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  useEffect(() => {
    const handleClear = () => {
      setTrackerItems([]);
      setActiveReceiptItem(null);
      setSavedTickets([]);
      setTicketSavedNotice(null);
    };
    window.addEventListener('rr-local-data-cleared', handleClear);
    return () => window.removeEventListener('rr-local-data-cleared', handleClear);
  }, []);

  useEffect(() => {
    if (!ticketModalOpen && !activeReceiptItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTicketModalOpen(false);
        setActiveReceiptItem(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [ticketModalOpen, activeReceiptItem]);

  const handleCopyEmail = async () => {
    triggerHaptic(preferences.hapticFeedback);
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
    } catch {
      // Fallback still toggles visual state cleanly
    }
    setCopiedEmail(true);
    showToast(
      lang === 'hi'
        ? `सपोर्ट ईमेल कॉपी हुआ: ${SUPPORT_EMAIL}`
        : `Copied ${SUPPORT_EMAIL}`
    );
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleOpenTicketModal = () => {
    triggerHaptic(preferences.hapticFeedback);
    setTicketSavedNotice(null);
    setTicketModalOpen(true);
  };

  const handleSaveAndSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(preferences.hapticFeedback);

    const nextTickets = saveSupportTicket(savedTickets, {
      issueType: ticketIssueType,
      subject: ticketSubject,
      details: ticketDetails,
    });
    setSavedTickets(nextTickets);

    const mailtoUrl = buildSupportTicketMailto({
      email: SUPPORT_EMAIL,
      issueType: ticketIssueType,
      subject: ticketSubject,
      details: ticketDetails,
    });

    setTicketSavedNotice({
      mailtoUrl,
      count: nextTickets.length,
    });
    showToast(
      lang === 'hi'
        ? `टिकट डिवाइस पर सहेजा गया (${nextTickets.length} सेव)`
        : `Ticket saved locally (${nextTickets.length} saved)`
    );

    try {
      const anchor = document.createElement('a');
      anchor.href = mailtoUrl;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } catch {
      // Safe fallback: mailto handoff link remains visible inside modal confirmation
    }
  };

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

  const handleAddTrackerItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackerRefNo.trim()) return;
    triggerHaptic(preferences.hapticFeedback);
    const defaultLabel = lang === 'hi' ? 'नागरिक आवेदन' : 'Citizen Application';
    setTrackerItems((prev) =>
      addTrackerEntry(
        prev,
        trackerLabel.trim() || defaultLabel,
        trackerRefNo.trim(),
        'submitted',
        trackerExpiry || undefined
      )
    );
    setTrackerLabel('');
    setTrackerRefNo('');
    setTrackerExpiry('');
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
      <div className="rr-glass-card rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 shadow-xl flex flex-wrap items-center justify-between gap-2">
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
          className="rr-glass-card md:col-span-6 rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 flex flex-col justify-between gap-2.5 shadow-xl"
        >
          <div className="flex items-center gap-2.5">
            <NavAndSupportEmblem3D emblemId="support-prefs" size="sm" />
            <div>
              <h2 className="font-display text-[15px] font-bold text-white leading-snug">
                {lang === 'hi' ? 'ऐप प्राथमिकताएं व सुगमता' : 'App Preferences & Accessibility'}
              </h2>
              <p className="text-[11px] text-slate-300">
                {lang === 'hi'
                  ? 'टच फ़ीडबैक, बड़ा टेक्स्ट और आधिकारिक अपडेट नियंत्रित करें'
                  : 'Customize touch feedback, elder-friendly text, and official updates'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {/* Haptic Touch Feedback Toggle */}
            <div className="rounded-xl bg-black/30 border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <NavAndSupportEmblem3D emblemId="support-haptic" size="xs" />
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
              <div className="flex items-center gap-2.5 min-w-0">
                <NavAndSupportEmblem3D emblemId="support-senior" size="xs" />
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

            {/* Official Scheme Updates — Direct WhatsApp Channel */}
            <div className="rounded-xl bg-black/30 border border-emerald-400/25 p-2.5 space-y-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <NavAndSupportEmblem3D emblemId="support-whatsapp" size="xs" className="mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-white leading-tight">
                    {lang === 'hi' ? 'आधिकारिक योजना अपडेट' : 'Official Scheme Updates'}
                  </p>
                  <p className="text-[10.5px] text-slate-300 leading-snug mt-0.5">
                    {lang === 'hi'
                      ? 'RR Tech Labs WhatsApp चैनल पर सीधे असली अपडेट पाएं'
                      : 'Get real updates directly on RR Tech Labs WhatsApp Channel'}
                  </p>
                </div>
              </div>

              <a
                href={WA_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                }}
                data-testid="join-whatsapp-channel-btn"
                className="rr-btn-primary rr-btn-primary-emerald w-full h-[36px] px-3 rounded-xl text-white font-bold text-[12px] inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'hi' ? 'WhatsApp चैनल से जुड़ें' : 'Join WhatsApp Channel'}</span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Card 2: My Application & ID Tracker (Saved Offline) */}
        <section
          data-testid="application-tracker-card"
          className="rr-glass-card md:col-span-6 rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 flex flex-col justify-between gap-2.5 shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <NavAndSupportEmblem3D emblemId="support-tracker" size="sm" />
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
                className="rr-btn-glass px-2 py-1 rounded-md text-[10px] font-medium text-slate-200"
              >
                + {preset[lang]}
              </button>
            ))}
          </div>

          {/* Local Certificate Validity Expiry Reminder Banner */}
          {expiringAlerts.length > 0 && (
            <div
              role="status"
              data-testid="certificate-expiry-reminders"
              className="rounded-xl bg-black/75 border border-amber-400/45 p-2.5 space-y-1.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? `प्रमाण पत्र नवीनीकरण अनुस्मारक (${expiringAlerts.length})`
                    : `Certificate Renewal Reminder (${expiringAlerts.length})`}
                </span>
              </div>
              <ul className="space-y-1">
                {expiringAlerts.slice(0, 3).map(({ item, expiry }) => (
                  <li
                    key={`exp-${item.id}`}
                    className="flex items-center justify-between gap-2 text-[10.5px] text-slate-200"
                  >
                    <span className="truncate font-medium">{item.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                        expiry.state === 'expired'
                          ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                      }`}
                    >
                      {expiry.state === 'expired'
                        ? lang === 'hi'
                          ? `${Math.abs(expiry.daysRemaining)} दिन पहले समाप्त`
                          : `Expired ${Math.abs(expiry.daysRemaining)}d ago`
                        : expiry.daysRemaining === 0
                          ? lang === 'hi'
                            ? 'आज समाप्त'
                            : 'Expires today'
                          : lang === 'hi'
                            ? `${expiry.daysRemaining} दिन शेष`
                            : `${expiry.daysRemaining}d left`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleAddTrackerItem} className="space-y-1.5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
              <input
                type="text"
                value={trackerLabel}
                onChange={(e) => setTrackerLabel(e.target.value)}
                placeholder={lang === 'hi' ? 'योजना / प्रमाण पत्र नाम' : 'Scheme / Certificate Label'}
                aria-label={lang === 'hi' ? 'योजना या प्रमाण पत्र नाम' : 'Scheme or Certificate Label'}
                data-testid="tracker-label-input"
                className="sm:col-span-5 h-[36px] px-2.5 rounded-xl bg-black/45 border border-white/15 text-[12px] text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
              />
              <input
                type="text"
                value={trackerRefNo}
                onChange={(e) => setTrackerRefNo(e.target.value)}
                placeholder={lang === 'hi' ? 'रसीद / आवेदन नं.' : 'Receipt / App No.'}
                aria-label={lang === 'hi' ? 'रसीद या आवेदन नंबर' : 'Receipt or Application Number'}
                data-testid="tracker-ref-input"
                className="sm:col-span-5 h-[36px] px-2.5 rounded-xl bg-black/45 border border-white/15 text-[12px] text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/60"
              />
              <button
                type="submit"
                disabled={!trackerRefNo.trim()}
                data-testid="tracker-save-btn"
                className="rr-btn-primary rr-btn-primary-amber sm:col-span-2 h-[36px] px-2.5 rounded-xl disabled:opacity-45 disabled:pointer-events-none text-white font-semibold text-[12px] inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'सेव' : 'Save'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-black/35 border border-white/10 px-2.5 h-[34px]">
              <label
                htmlFor="tracker-expiry-input"
                className="text-[10.5px] font-medium text-slate-300 flex items-center gap-1.5 whitespace-nowrap"
              >
                <CalendarClock className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'hi' ? 'वैधता समाप्ति तिथि (वैकल्पिक):' : 'Cert Validity Expiry (Optional):'}
                </span>
              </label>
              <input
                id="tracker-expiry-input"
                type="date"
                value={trackerExpiry}
                onChange={(e) => setTrackerExpiry(e.target.value)}
                data-testid="tracker-expiry-input"
                className="bg-transparent text-[11px] font-medium text-white focus:outline-none [color-scheme:dark]"
              />
            </div>
          </form>

          {/* Saved Application Entries List */}
          {trackerItems.length === 0 ? (
            <div className="rounded-xl bg-black/25 border border-dashed border-white/15 p-2.5 text-center text-[11px] text-slate-400">
              {lang === 'hi'
                ? 'अभी कोई रसीद नंबर सहेजा नहीं गया है। ऊपर अपना योजना या आईडी रसीद नंबर जोड़ें।'
                : 'No receipt numbers saved yet. Add your scheme or certificate number above.'}
            </div>
          ) : (
            <ul className="space-y-1.5 max-h-48 overflow-y-auto px-1 py-1" data-testid="tracker-items-list">
              <AnimatePresence initial={false}>
                {trackerItems.map((item, idx) => {
                  const statusInfo = TRACKER_STATUS_STYLES[item.status] || TRACKER_STATUS_STYLES.submitted;
                  const isCopied = copiedTrackerId === item.id;
                  const expiryInfo = getCertificateExpiryStatus(item.expiresAt);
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
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-[11px] text-amber-200/95 font-medium leading-snug break-words">
                              {item.label}
                            </p>
                            {expiryInfo && (
                              <span
                                data-testid={`tracker-expiry-badge-${item.id}`}
                                className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                                  expiryInfo.state === 'expired'
                                    ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                                    : expiryInfo.state === 'expiring_soon'
                                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                                      : 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/30'
                                }`}
                              >
                                {expiryInfo.state === 'expired'
                                  ? lang === 'hi'
                                    ? 'समाप्त'
                                    : 'Expired'
                                  : expiryInfo.state === 'expiring_soon'
                                    ? lang === 'hi'
                                      ? `${expiryInfo.daysRemaining} दिन शेष`
                                      : `Expires in ${expiryInfo.daysRemaining}d`
                                    : `${lang === 'hi' ? 'वैध:' : 'Valid till'} ${expiryInfo.expiresAt}`}
                              </span>
                            )}
                          </div>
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
          className="rr-glass-card md:col-span-7 rounded-2xl backdrop-blur-xl bg-gradient-to-br from-white/[0.12] via-white/[0.06] to-amber-500/[0.08] border border-amber-300/30 p-3 flex flex-col justify-between gap-3 shadow-2xl"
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
                ? `डोमेन: ${RR_SITE_URL} · 5 अन्य लाइव ऐप्स`
                : `Domain: ${RR_SITE_URL} · 5 Other Live Ecosystem Apps`}
            </span>
          </div>
        </article>

        {/* Direct Support & Instant Ticket Card (Matches Image 3) */}
        <section
          data-testid="direct-support-card"
          className="rr-glass-card md:col-span-5 rounded-2xl backdrop-blur-xl bg-black/80 border border-white/15 p-3.5 flex flex-col justify-between gap-3 shadow-xl"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <NavAndSupportEmblem3D emblemId="support-mail-gold" size="sm" />
              <div className="min-w-0">
                <h2 className="font-display text-[14.5px] font-bold text-white leading-snug truncate">
                  RR Tech Labs • 24/7 Support
                </h2>
                <p className="text-[11.5px] text-slate-300 leading-snug truncate">
                  Help &amp; Complaint Desk
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/18 border border-emerald-400/40 text-[10.5px] font-bold text-emerald-200 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>Active</span>
            </span>
          </div>

          {/* Email Row on Dark Smoked Glass */}
          <div className="rounded-xl bg-black/75 border border-white/12 p-2.5 space-y-2">
            <div className="flex items-center gap-2 min-w-0 px-0.5">
              <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-[12.5px] font-medium text-white truncate select-all">
                {SUPPORT_EMAIL}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                data-testid="copy-email-btn"
                className="rr-btn-glass h-[36px] px-2.5 rounded-xl text-[12px] font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-200 shrink-0" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                onClick={(e) => {
                  e.stopPropagation();
                }}
                data-testid="send-email-btn"
                className="h-[36px] px-2.5 rounded-xl bg-gradient-to-r from-amber-500/32 via-orange-500/28 to-amber-500/24 hover:from-amber-500/42 hover:to-orange-500/38 border border-amber-400/55 text-amber-100 font-bold text-[12px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors shadow-[0_0_16px_-4px_rgba(251,146,60,0.4)]"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Send Email</span>
              </a>
            </div>
          </div>

          {/* Ticket Row inside Bottom of Same Card */}
          <div
            data-testid="instant-ticket-desk-row"
            className="rounded-xl bg-black/75 border border-white/12 p-2.5 flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <NavAndSupportEmblem3D emblemId="support-ticket-gold" size="xs" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-white leading-tight truncate">
                  Instant Ticket Desk
                </p>
                <p className="text-[10.5px] text-slate-300 leading-tight mt-0.5 truncate">
                  Save locally &amp; send via email
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenTicketModal}
              data-testid="report-issue-btn"
              className="rr-btn-primary rr-btn-primary-amber h-[34px] px-3 rounded-xl text-[11.5px] font-bold text-amber-100 inline-flex items-center justify-center shrink-0 whitespace-nowrap"
            >
              Report Issue
            </button>
          </div>

          {/* Share on WhatsApp & Offline Install Actions */}
          <div className="space-y-2">
            <a
              href={buildWhatsAppShareUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.stopPropagation();
              }}
              data-testid="share-whatsapp-btn"
              className="rr-btn-primary rr-btn-primary-emerald w-full h-[36px] px-3 rounded-xl text-white font-bold text-[12px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'hi' ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}</span>
            </a>

            <PWAInstallButton lang={lang} />
          </div>
        </section>
      </div>

      {/* BOX 1: OFFICIAL SOCIAL CHANNELS (3 CARDS) */}
      <section
        data-testid="official-social-channels-box"
        className="rr-glass-card rounded-2xl backdrop-blur-xl bg-black/80 border border-white/15 p-3.5 space-y-3 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <NavAndSupportEmblem3D emblemId="support-social" size="sm" />
            <div>
              <p className="text-[11px] font-medium text-amber-300">
                {lang === 'hi' ? 'आधिकारिक सोशल मीडिया' : 'Official Social Networks'}
              </p>
              <h2 className="font-display text-[15px] font-bold rr-gradient-text leading-snug">
                {lang === 'hi' ? 'ऑफिशियल सोशल चैनल्स' : 'Official Social Channels'}
              </h2>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-pink-500/20 border border-pink-400/35 text-[10px] font-semibold text-pink-200">
            Verified ↗
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {/* Instagram */}
          <a
            href={SOCIAL_URLS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-instagram"
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="rounded-xl bg-black/65 hover:bg-white/[0.08] border border-white/12 hover:border-pink-400/45 p-3 flex items-center justify-between gap-2.5 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <SocialNeonLogo network="instagram" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-white group-hover:text-pink-200 transition-colors">
                  Instagram
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">@rrtech_labs_official</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-[#FE2C55]/20 border border-[#FE2C55]/45 text-[11px] font-bold text-pink-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-[#FE2C55]/30 transition-colors whitespace-nowrap">
              <span>{lang === 'hi' ? 'फॉलो' : 'Follow'}</span>
              <span>↗</span>
            </span>
          </a>

          {/* Telegram */}
          <a
            href={SOCIAL_URLS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-telegram"
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="rounded-xl bg-black/65 hover:bg-white/[0.08] border border-white/12 hover:border-sky-400/45 p-3 flex items-center justify-between gap-2.5 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <SocialNeonLogo network="telegram" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-white group-hover:text-sky-200 transition-colors">
                  Telegram Channel
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">@rrtechlabs_official</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-sky-500/20 border border-sky-400/45 text-[11px] font-bold text-sky-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-sky-500/30 transition-colors whitespace-nowrap">
              <span>{lang === 'hi' ? 'ज्वाइन' : 'Join'}</span>
              <span>↗</span>
            </span>
          </a>

          {/* WhatsApp Channel */}
          <a
            href={SOCIAL_URLS.whatsappChannel}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-whatsapp-channel"
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="rounded-xl bg-black/65 hover:bg-white/[0.08] border border-white/12 hover:border-emerald-400/45 p-3 flex items-center justify-between gap-2.5 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <SocialNeonLogo network="whatsapp" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-white group-hover:text-emerald-200 transition-colors">
                  WhatsApp Channel
                </p>
                <p className="text-[10.5px] text-slate-300 truncate">RR Tech Labs Updates</p>
              </div>
            </div>
            <span className="h-[30px] px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/45 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-emerald-500/30 transition-colors whitespace-nowrap">
              <span>{lang === 'hi' ? 'ज्वाइन' : 'Join'}</span>
              <span>↗</span>
            </span>
          </a>
        </div>
      </section>

      {/* BOX 2: OUR ECOSYSTEM LIVE APPS (5 / 5 LIVE) */}
      <section
        data-testid="ecosystem-live-apps-box"
        className="rr-glass-card rounded-2xl backdrop-blur-xl bg-black/80 border border-white/15 p-3.5 space-y-3 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <NavAndSupportEmblem3D emblemId="support-ecosystem" size="sm" />
            <div>
              <p className="text-[11px] font-medium text-amber-300">
                {lang === 'hi' ? 'आरआर टेक लैब्स सूट' : 'RR Tech Labs Suite'}
              </p>
              <h2 className="font-display text-[15px] font-bold rr-gradient-text leading-snug">
                {lang === 'hi' ? 'हमारे इकोसिस्टम लाइव ऐप्स' : 'Our Ecosystem Live Apps'}
              </h2>
            </div>
          </div>
          <span
            data-testid="ecosystem-live-badge"
            className="rr-live-pulse px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-[10.5px] font-bold text-emerald-200 shrink-0"
          >
            5 / 5 Live
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {FREE_TOOLS.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`link-${app.id}`}
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="rounded-xl bg-black/65 hover:bg-white/[0.08] border border-white/12 hover:border-emerald-400/40 p-2.5 flex items-center justify-between gap-2.5 transition-colors group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <AppLogo3D appId={app.id as AppLogoId} size="sm" />
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                    {app.name}
                  </p>
                  <p className="text-[10.5px] text-slate-300 truncate">{app.category[lang]}</p>
                </div>
              </div>
              <span className="h-[30px] px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 shrink-0 group-hover:bg-emerald-500/30 transition-colors whitespace-nowrap">
                <span>Live</span>
                <span>↗</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Legal, Trust & Company Disclosure Hub (9-row glowing accordion) */}
      <LegalTrustHub lang={lang} hapticEnabled={preferences.hapticFeedback} />

      {/* In-App Instant Ticket Desk Modal (Pure AMOLED Black #000000) */}
      <AnimatePresence>
        {ticketModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="instant-ticket-modal-title"
            data-testid="instant-ticket-modal"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            onClick={() => setTicketModalOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md p-3.5"
          >
            <motion.form
              onSubmit={handleSaveAndSendTicket}
              onClick={(e) => e.stopPropagation()}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md rounded-2xl bg-black border border-white/15 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.95)] space-y-3.5 max-h-[90dvh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3
                    id="instant-ticket-modal-title"
                    className="font-display text-[18px] font-extrabold rr-gradient-text leading-tight"
                  >
                    Instant Ticket Desk
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Saved locally on device • Zero login required
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  data-testid="ticket-modal-close"
                  aria-label="Close Instant Ticket Desk modal"
                  className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/12 border border-white/12 text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* 2x2 Issue Type Pill Grid */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-200">
                  Issue Type
                </p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Issue Type">
                  {TICKET_ISSUE_TYPES.map((type) => {
                    const active = ticketIssueType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-testid={`ticket-type-${type.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        onClick={() => {
                          triggerHaptic(preferences.hapticFeedback);
                          setTicketIssueType(type);
                        }}
                        className={`h-[36px] px-3 rounded-xl text-[12px] font-semibold border transition-all text-center ${
                          active
                            ? 'bg-amber-500/18 border-amber-400/70 text-amber-100 shadow-[0_0_14px_-4px_rgba(251,191,36,0.48)]'
                            : 'bg-black/80 border-white/12 text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subject Dark Input */}
              <div className="space-y-1">
                <label htmlFor="ticket-subject-input" className="text-[11px] font-semibold text-slate-200 block">
                  Subject
                </label>
                <input
                  id="ticket-subject-input"
                  type="text"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  data-testid="ticket-subject-input"
                  placeholder="e.g. Scheme link or form issue"
                  className="w-full h-[38px] px-3 rounded-xl bg-black/80 border border-white/15 text-[12.5px] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                />
              </div>

              {/* Details Dark Textarea */}
              <div className="space-y-1">
                <label htmlFor="ticket-details-input" className="text-[11px] font-semibold text-slate-200 block">
                  Details
                </label>
                <textarea
                  id="ticket-details-input"
                  rows={3}
                  value={ticketDetails}
                  onChange={(e) => setTicketDetails(e.target.value)}
                  data-testid="ticket-details-input"
                  placeholder="Tell us your device/app and what happened..."
                  className="w-full px-3 py-2 rounded-xl bg-black/80 border border-white/15 text-[12.5px] text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60 resize-none"
                />
              </div>

              {/* Saved Confirmation + Ticket Count + Mailto Handoff */}
              {ticketSavedNotice && (
                <div
                  role="status"
                  data-testid="ticket-saved-confirmation"
                  className="rounded-xl bg-black border border-emerald-400/45 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span>Ticket saved on device</span>
                    </span>
                    <span
                      data-testid="saved-ticket-count-badge"
                      className="px-2 py-0.5 rounded-md bg-emerald-500/18 border border-emerald-400/35 text-[10.5px] font-bold text-emerald-200 tabular-nums"
                    >
                      {ticketSavedNotice.count} saved
                    </span>
                  </div>
                  <a
                    href={ticketSavedNotice.mailtoUrl}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    data-testid="ticket-mailto-handoff"
                    className="rr-btn-glass w-full h-[34px] px-3 rounded-xl text-[11.5px] font-semibold text-amber-100 inline-flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>Open Email App ({SUPPORT_EMAIL})</span>
                  </a>
                </div>
              )}

              {/* Bottom Action Bar */}
              <div className="pt-1 flex items-center justify-between gap-2">
                {savedTickets.length > 0 ? (
                  <span className="text-[10.5px] text-slate-400 tabular-nums">
                    {savedTickets.length} saved locally
                  </span>
                ) : (
                  <span className="text-[10.5px] text-slate-400">
                    Direct to {SUPPORT_EMAIL}
                  </span>
                )}
                <button
                  type="submit"
                  data-testid="save-send-ticket-btn"
                  className="rr-btn-primary rr-btn-primary-amber h-[38px] px-4 rounded-xl text-[12px] font-bold text-amber-100 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Save &amp; Send Ticket</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pure AMOLED Dark Toast */}
      <AnimatePresence>
        {amoledToast && (
          <motion.div
            role="status"
            data-testid="support-amoled-toast"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
            className="rr-toast-amoled fixed bottom-20 left-1/2 -translate-x-1/2 z-[95] max-w-[92vw] px-4 py-2.5 rounded-xl text-[12px] font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>{amoledToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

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

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  Copy,
  FileCheck,
  Lock,
  Mail,
  MessageCircle,
  Send,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { FORM_SERVICE_OPTIONS, UI_COPY } from '../data/schemes';
import {
  FormAssistErrors,
  FormAssistValues,
  FormOrderLedgerEntry,
  Language,
  WhatsAppReceiptStatus,
} from '../types';
import {
  appendFormOrderLedger,
  cycleOrderReceiptStatus,
  loadFormOrderLedger,
  removeFormOrderEntry,
  triggerHaptic,
} from '../utils/citizenHubStorage';
import {
  buildAssistanceMailto,
  buildAssistanceWhatsAppOrderUrl,
  normalizeWhatsAppDigits,
  SUPPORT_EMAIL,
  validateFormAssist,
} from '../utils/logic';
import {
  buildAssistanceSharePayload,
  triggerWebShareWithFallback,
} from '../utils/webShare';

interface FormAssistProps {
  lang: Language;
  initialServiceHint?: string;
  hapticEnabled?: boolean;
}

const FEE_TIERS = [
  {
    id: 'tier-49',
    price: '₹49',
    en: 'Scheme / Admit Card Form',
    hi: 'योजना / एडमिट कार्ड फॉर्म',
  },
  {
    id: 'tier-79',
    price: '₹79',
    en: 'Income / Caste / Domicile Certificate',
    hi: 'आय / जाति / निवास प्रमाण पत्र',
  },
  {
    id: 'tier-99',
    price: '₹99',
    en: 'New PAN Card / Voter ID / Resume + PDF Pack',
    hi: 'नया पैन / वोटर आईडी / रिज्यूमे + PDF पैक',
  },
];

const RECEIPT_BADGE_MAP: Record<
  WhatsAppReceiptStatus,
  { en: string; hi: string; cls: string }
> = {
  pending: {
    en: 'Docs Pending',
    hi: 'दस्तावेज़ प्रतीक्षित',
    cls: 'bg-amber-500/15 border-amber-400/35 text-amber-200',
  },
  whatsapp_sent: {
    en: 'Sent on WhatsApp',
    hi: 'WhatsApp पर भेजा गया',
    cls: 'bg-sky-500/15 border-sky-400/35 text-sky-200',
  },
  receipt_received: {
    en: 'Receipt Received ✓',
    hi: 'रसीद प्राप्त ✓',
    cls: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
  },
};

export const FormAssist: React.FC<FormAssistProps> = ({
  lang,
  initialServiceHint,
  hapticEnabled = true,
}) => {
  const [values, setValues] = useState<FormAssistValues>({
    serviceId: FORM_SERVICE_OPTIONS[0].id,
    fullName: '',
    whatsapp: '',
    email: '',
    notes: initialServiceHint ? `Regarding: ${initialServiceHint}` : '',
  });
  const [errors, setErrors] = useState<FormAssistErrors>({});
  const [submittedMailto, setSubmittedMailto] = useState<string | null>(null);
  const [submittedWhatsAppUrl, setSubmittedWhatsAppUrl] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [orderLedger, setOrderLedger] = useState<FormOrderLedgerEntry[]>(() =>
    loadFormOrderLedger()
  );
  const [serviceMenuOpen, setServiceMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!serviceMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServiceMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServiceMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [serviceMenuOpen]);

  const selectedService =
    FORM_SERVICE_OPTIONS.find((s) => s.id === values.serviceId) ?? FORM_SERVICE_OPTIONS[0];

  const handleFieldChange = (field: keyof FormAssistValues, nextValue: string) => {
    const updated = { ...values, [field]: nextValue };
    setValues(updated);
    if (Object.keys(errors).length > 0) {
      setErrors(validateFormAssist(updated, lang));
    }
  };

  const recordOrder = (
    channel: 'email' | 'whatsapp',
    receiptStatus: WhatsAppReceiptStatus
  ) => {
    setOrderLedger((prev) =>
      appendFormOrderLedger(prev, {
        serviceId: selectedService.id,
        serviceLabel: selectedService.label[lang],
        serviceFee: selectedService.fee,
        fullName: values.fullName.trim(),
        whatsapp: normalizeWhatsAppDigits(values.whatsapp),
        email: values.email.trim(),
        notes: values.notes.trim(),
        channel,
        receiptStatus,
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(hapticEnabled);
    const validationErrors = validateFormAssist(values, lang);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setSubmittedMailto(null);
      return;
    }

    const mailtoUrl = buildAssistanceMailto(
      values,
      selectedService.label[lang],
      selectedService.fee
    );
    const waUrl = buildAssistanceWhatsAppOrderUrl(
      values,
      selectedService.label[lang],
      lang,
      selectedService.fee
    );
    setSubmittedMailto(mailtoUrl);
    setSubmittedWhatsAppUrl(waUrl);
    recordOrder('email', 'pending');

    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleSendWhatsAppOrder = () => {
    triggerHaptic(hapticEnabled);
    const validationErrors = validateFormAssist(values, lang);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setSubmittedWhatsAppUrl(null);
      return;
    }

    const waUrl = buildAssistanceWhatsAppOrderUrl(
      values,
      selectedService.label[lang],
      lang,
      selectedService.fee
    );
    const mailtoUrl = buildAssistanceMailto(
      values,
      selectedService.label[lang],
      selectedService.fee
    );
    setSubmittedWhatsAppUrl(waUrl);
    setSubmittedMailto(mailtoUrl);
    recordOrder('whatsapp', 'whatsapp_sent');

    const anchor = document.createElement('a');
    anchor.href = waUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleCopySummary = async () => {
    const summary = [
      `To: ${SUPPORT_EMAIL}`,
      `Service: ${selectedService.label[lang]} (${selectedService.fee})`,
      `Name: ${values.fullName.trim()}`,
      `WhatsApp: +91 ${normalizeWhatsAppDigits(values.whatsapp)}`,
      `Email: ${values.email.trim()}`,
      `Notes: ${values.notes.trim() || 'N/A'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const handleNativeShareRequest = async () => {
    const validationErrors = validateFormAssist(values, lang);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    const payload = buildAssistanceSharePayload(values, selectedService.label[lang], lang);
    const outcome = await triggerWebShareWithFallback(payload);
    if (outcome === 'native') {
      setShareFeedback(lang === 'hi' ? 'अनुरोध शेयर किया गया।' : 'Request shared!');
    } else if (outcome === 'copied') {
      setShareFeedback(
        lang === 'hi'
          ? 'अनुरोध विवरण कॉपी हो गया — SMS या अन्य ऐप में पेस्ट करें।'
          : 'Request details copied — paste into SMS or any installed app.'
      );
    }
    if (outcome !== 'cancelled') {
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-2.5">
      {/* 1. How It Works & Transparent Service Charges Card */}
      <section
        data-testid="how-it-works-pricing-card"
        className="rr-glass-card rounded-2xl backdrop-blur-xl bg-gradient-to-br from-white/[0.09] via-white/[0.06] to-amber-500/[0.07] border border-amber-300/25 p-3 shadow-xl space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold text-amber-300">
              {lang === 'hi' ? 'प्रक्रिया व पारदर्शी शुल्क' : 'How It Works & Transparent Charges'}
            </p>
            <h2 className="font-display text-[15px] font-bold text-white leading-snug">
              {lang === 'hi' ? '3 आसान चरणों में घर बैठे फॉर्म सहायता' : '3-Step Fast Digital Form Desk'}
            </h2>
          </div>
          <BadgeCheck className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
        </div>

        {/* 3-Step Process Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {[
            {
              step: '1',
              en: 'Select Service & Submit',
              hi: 'सेवा चुनें व ऑर्डर भेजें',
            },
            {
              step: '2',
              en: 'Share Docs Safely on WhatsApp',
              hi: 'WhatsApp पर सुरक्षित दस्तावेज़ दें',
            },
            {
              step: '3',
              en: 'Get Official Receipt Fast',
              hi: 'आधिकारिक रसीद तुरंत पाएं',
            },
          ].map((item, idx) => (
            <div
              key={item.step}
              className="rounded-xl bg-black/30 border border-white/10 px-2.5 py-2 flex items-center gap-2"
            >
              <span className="w-5 h-5 rounded-md bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <span className="text-[11px] font-medium text-slate-100 leading-tight flex-1">
                {lang === 'hi' ? item.hi : item.en}
              </span>
              {idx < 2 && (
                <ArrowRight className="w-3 h-3 text-amber-300/70 hidden sm:block shrink-0" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>

        {/* Transparent Service Fee Badges */}
        <div className="space-y-1.5 pt-0.5">
          <p className="text-[11px] font-semibold text-slate-200">
            {lang === 'hi' ? 'पारदर्शी सेवा शुल्क (Transparent Service Charges):' : 'Transparent Service Charges:'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {FEE_TIERS.map((tier) => (
              <div
                key={tier.id}
                className="rounded-xl bg-white/[0.06] border border-white/12 px-2.5 py-2 flex sm:flex-col items-center sm:items-start justify-between gap-1.5"
              >
                <span className="text-[11px] text-slate-200 leading-snug">
                  {lang === 'hi' ? tier.hi : tier.en}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/35 text-amber-200 font-bold text-[12px] tabular-nums shrink-0">
                  {tier.price}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-300/80 italic">
            {lang === 'hi'
              ? '*नोट: सरकारी पोर्टल शुल्क, यदि लागू हो, अलग से वास्तविक दर पर देय होगा।'
              : '*Note: Government portal fees, if any, are paid separately at actuals.'}
          </p>
        </div>
      </section>

      {/* Main Executive Order Form Card */}
      <section className="rr-glass-card rounded-2xl backdrop-blur-xl bg-white/[0.08] border border-white/15 p-3 shadow-xl">
        <div className="mb-2.5">
          <p className="text-[11px] font-medium text-amber-300">
            {lang === 'hi' ? 'RR Tech Labs सहायता डेस्क' : 'RR Tech Labs Citizen Desk'}
          </p>
          <h1 className="font-display text-[15px] font-bold text-white mt-0.5 leading-snug">
            {UI_COPY.formTitle[lang]}
          </h1>
          <p className="text-[12px] text-slate-300 mt-0.5 leading-relaxed">
            {UI_COPY.formSubtitle[lang]}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
          <div ref={dropdownRef} className="relative">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label id="assist-service-label" className="block text-[11px] font-semibold text-slate-200">
                {lang === 'hi' ? 'सेवा चुनें *' : 'Choose Service *'}
              </label>
              <span
                data-testid="selected-service-fee"
                className="text-[11px] font-bold text-amber-300 tabular-nums"
              >
                {lang === 'hi' ? `सेवा शुल्क: ${selectedService.fee}` : `Service Fee: ${selectedService.fee}`}
              </span>
            </div>
            <button
              id="assist-service"
              type="button"
              data-testid="assist-service-trigger"
              aria-haspopup="listbox"
              aria-expanded={serviceMenuOpen}
              aria-labelledby="assist-service-label assist-service"
              onClick={() => setServiceMenuOpen((prev) => !prev)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-black border border-white/20 hover:border-amber-300/45 text-[12px] text-slate-100 flex items-center justify-between gap-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <span className="truncate font-medium">
                {selectedService.label[lang]} — {selectedService.fee}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-amber-300 shrink-0 transition-transform duration-200 ${
                  serviceMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {serviceMenuOpen && (
              <ul
                role="listbox"
                data-testid="assist-service-listbox"
                aria-labelledby="assist-service-label"
                className="absolute z-40 mt-1.5 w-full rounded-xl bg-black/95 backdrop-blur-2xl border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.95)] p-1.5 space-y-1 max-h-64 overflow-y-auto"
              >
                {FORM_SERVICE_OPTIONS.map((option) => {
                  const isSelected = option.id === selectedService.id;
                  return (
                    <li key={option.id} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        data-testid={`assist-option-${option.id}`}
                        onClick={() => {
                          triggerHaptic(hapticEnabled);
                          handleFieldChange('serviceId', option.id);
                          setServiceMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-lg text-left text-[12px] flex items-center justify-between gap-2 transition-colors ${
                          isSelected
                            ? 'bg-amber-400/20 border border-amber-300/45 text-amber-100 font-semibold'
                            : 'bg-black/60 hover:bg-white/10 border border-transparent text-slate-100'
                        }`}
                      >
                        <span className="min-w-0 leading-snug">
                          {option.label[lang]}{' '}
                          <span className="text-amber-300 font-semibold whitespace-nowrap">
                            — {option.fee}
                          </span>
                        </span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {errors.serviceId && (
              <p role="alert" className="mt-1 text-[11px] text-rose-300">
                {errors.serviceId}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="assist-name" className="block text-[11px] font-semibold text-slate-200 mb-1">
              {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
            </label>
            <input
              id="assist-name"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => handleFieldChange('fullName', e.target.value)}
              placeholder={lang === 'hi' ? 'जैसे: आरव शर्मा' : 'e.g. Aarav Sharma'}
              aria-invalid={!!errors.fullName}
              className="w-full h-[38px] px-3 rounded-xl bg-black/40 border border-white/15 text-[12px] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            {errors.fullName && (
              <p role="alert" className="mt-1 text-[11px] text-rose-300">
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="assist-whatsapp" className="block text-[11px] font-semibold text-slate-200 mb-1">
                {lang === 'hi' ? '10-अंकीय WhatsApp नंबर *' : '10-Digit WhatsApp Number *'}
              </label>
              <input
                id="assist-whatsapp"
                type="tel"
                inputMode="numeric"
                maxLength={14}
                value={values.whatsapp}
                onChange={(e) => handleFieldChange('whatsapp', e.target.value)}
                placeholder="9876543210"
                aria-invalid={!!errors.whatsapp}
                className="w-full h-[38px] px-3 rounded-xl bg-black/40 border border-white/15 text-[12px] text-white tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              {errors.whatsapp && (
                <p role="alert" className="mt-1 text-[11px] text-rose-300">
                  {errors.whatsapp}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="assist-email" className="block text-[11px] font-semibold text-slate-200 mb-1">
                {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
              </label>
              <input
                id="assist-email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                placeholder="name@example.com"
                aria-invalid={!!errors.email}
                className="w-full h-[38px] px-3 rounded-xl bg-black/40 border border-white/15 text-[12px] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-[11px] text-rose-300">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="assist-notes" className="block text-[11px] font-semibold text-slate-200 mb-1">
              {lang === 'hi' ? 'अतिरिक्त विवरण (वैकल्पिक)' : 'Additional Details (Optional)'}
            </label>
            <textarea
              id="assist-notes"
              rows={2}
              value={values.notes}
              onChange={(e) => handleFieldChange('notes', e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'जिला, दस्तावेज़ की स्थिति या कोई प्रश्न लिखें...'
                  : 'District, document readiness, or specific question...'
              }
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-[12px] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* 2. 100% Privacy & Fast Delivery Trust Bar */}
          <div
            data-testid="privacy-delivery-trust-bar"
            className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-2 space-y-1.5"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'hi' ? '100% गोपनीयता व तेज़ डिलीवरी भरोसा' : '100% Privacy & Fast Delivery Guarantee'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-lg bg-black/30 border border-white/10 px-2 py-1.5 flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-emerald-300 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium text-slate-100 leading-tight">
                  {lang === 'hi' ? 'दस्तावेज़ सुरक्षित' : 'No Document Misuse'}
                </span>
              </div>
              <div className="rounded-lg bg-black/30 border border-white/10 px-2 py-1.5 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-amber-300 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium text-slate-100 leading-tight">
                  {lang === 'hi' ? '30 मिनट में उत्तर' : '30-Min Fast Response'}
                </span>
              </div>
              <div className="rounded-lg bg-black/30 border border-white/10 px-2 py-1.5 flex items-center gap-1.5">
                <FileCheck className="w-3 h-3 text-purple-300 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium text-slate-100 leading-tight">
                  {lang === 'hi' ? 'पुष्टि बाद भुगतान' : 'Pay After Confirmation'}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Direct & Actionable Order Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
            <button
              type="submit"
              data-testid="email-order-btn"
              className="w-full h-[38px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-bold text-[12px] flex items-center justify-center gap-1.5 transition-all shadow-lg whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'hi' ? 'ईमेल से ऑर्डर सबमिट करें' : 'Submit Order via Email'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSendWhatsAppOrder}
              data-testid="whatsapp-order-btn"
              className="w-full h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-semibold text-[12px] flex items-center justify-center gap-1.5 transition-all shadow-lg whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'hi' ? 'सीधे WhatsApp पर ऑर्डर भेजें' : 'Send Order Directly on WhatsApp'}
              </span>
            </button>
          </div>
        </form>

        {shareFeedback && (
          <p role="status" className="mt-2.5 text-[11px] font-medium text-emerald-200">
            {shareFeedback}
          </p>
        )}

        {(submittedMailto || submittedWhatsAppUrl) && (
          <div
            data-testid="form-assist-confirmation"
            className="mt-3 rounded-xl bg-emerald-500/15 border border-emerald-400/35 p-3 text-[12px] text-emerald-100 space-y-2"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white text-[13px]">
                  {lang === 'hi'
                    ? `ऑर्डर तैयार है (${selectedService.fee})!`
                    : `Order Ready (${selectedService.fee})!`}
                </p>
                <p className="text-[11px] text-emerald-100/90 mt-0.5">
                  {lang === 'hi'
                    ? `आप सीधे ${SUPPORT_EMAIL} पर ईमेल या WhatsApp द्वारा ऑर्डर भेज सकते हैं।`
                    : `Send directly to ${SUPPORT_EMAIL} via email or launch WhatsApp below.`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {submittedMailto && (
                <a
                  href={submittedMailto}
                  className="h-[38px] px-3 rounded-lg bg-amber-400 text-slate-950 font-semibold text-[12px] inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'ईमेल खोलें' : 'Open Email App'}</span>
                </a>
              )}
              {submittedWhatsAppUrl && (
                <a
                  href={submittedWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[38px] px-3 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-[12px] inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'WhatsApp ऑर्डर खोलें' : 'Open WhatsApp'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleNativeShareRequest}
                data-testid="share-request-btn"
                className="h-[38px] px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-[12px] inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'अन्य ऐप से शेयर' : 'Share (SMS / Apps)'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="h-[38px] px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-[12px] inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {copiedSummary
                    ? lang === 'hi'
                      ? 'कॉपी हो गया'
                      : 'Copied!'
                    : lang === 'hi'
                      ? 'विवरण कॉपी करें'
                      : 'Copy Details'}
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Saved Form Requests Tracking Ledger */}
      <section
        data-testid="form-orders-ledger"
        className="rr-glass-card rounded-2xl backdrop-blur-xl bg-white/[0.07] border border-white/15 p-3 shadow-xl space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ClipboardList className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-bold text-white leading-snug">
                {lang === 'hi'
                  ? 'सहेजे गए फॉर्म ऑर्डर व रसीद स्थिति'
                  : 'Saved Form Requests Ledger'}
              </h2>
              <p className="text-[11px] text-slate-300 leading-snug">
                {lang === 'hi'
                  ? 'अपने जमा किए गए ऑर्डर और WhatsApp रसीद की स्थिति यहीं जांचें।'
                  : 'Review your submitted order history and tap status to update WhatsApp receipt state.'}
              </p>
            </div>
          </div>
          <span
            data-testid="ledger-count-badge"
            className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/30 text-amber-200 font-bold text-[11px] tabular-nums shrink-0"
          >
            {orderLedger.length}
          </span>
        </div>

        {orderLedger.length === 0 ? (
          <div className="rounded-xl bg-black/25 border border-white/10 p-3 text-center text-[12px] text-slate-300">
            {lang === 'hi'
              ? 'अभी कोई ऑर्डर सहेजा नहीं गया है। ऊपर फॉर्म सबमिट करते ही आपका ऑर्डर और रसीद ट्रैकर यहाँ दिखेगा।'
              : 'No saved orders yet. Submit an order via Email or WhatsApp above to track its receipt status offline.'}
          </div>
        ) : (
          <div className="space-y-2">
            {orderLedger.map((order) => {
              const statusMeta = RECEIPT_BADGE_MAP[order.receiptStatus];
              const dateLabel = new Date(order.submittedAt).toLocaleDateString(
                lang === 'hi' ? 'hi-IN' : 'en-IN',
                { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }
              );
              const resendUrl = buildAssistanceWhatsAppOrderUrl(
                {
                  serviceId: order.serviceId,
                  fullName: order.fullName,
                  whatsapp: order.whatsapp,
                  email: order.email,
                  notes: order.notes,
                },
                order.serviceLabel,
                lang,
                order.serviceFee
              );

              return (
                <article
                  key={order.id}
                  data-testid="ledger-entry-card"
                  className="rounded-xl bg-black/30 border border-white/12 p-2.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-white leading-snug">
                        {order.serviceLabel}{' '}
                        <span className="text-amber-300 font-bold">{order.serviceFee}</span>
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                        {order.fullName} · +91 {order.whatsapp}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {order.channel === 'whatsapp' ? 'WhatsApp' : 'Email'} · {dateLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(hapticEnabled);
                        setOrderLedger((prev) => removeFormOrderEntry(prev, order.id));
                      }}
                      aria-label={`${lang === 'hi' ? 'ऑर्डर हटाएं' : 'Delete order'} ${order.fullName}`}
                      className="w-[32px] h-[32px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(hapticEnabled);
                        setOrderLedger((prev) => cycleOrderReceiptStatus(prev, order.id));
                      }}
                      data-testid={`ledger-status-btn-${order.id}`}
                      className={`h-[30px] px-2.5 rounded-lg border text-[11px] font-semibold transition-colors ${statusMeta.cls}`}
                    >
                      {statusMeta[lang]}
                    </button>

                    <a
                      href={resendUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-[30px] px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-[11px] font-semibold text-emerald-200 inline-flex items-center gap-1 transition-colors"
                    >
                      <MessageCircle className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'WhatsApp रसीद चेक' : 'WhatsApp Follow-up'}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

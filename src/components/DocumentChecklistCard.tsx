import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  Printer,
  X,
} from 'lucide-react';
import { UP_MANDATORY_DOCUMENTS } from '../data/schemes';
import { Language } from '../types';
import {
  buildDocumentChecklistSummary,
  downloadDocumentChecklistSlip,
  formatDocumentChecklistSlipText,
} from '../utils/documentChecklistSlip';

const PUREPDF_SCANNER_URL = 'https://' + 'purepdf-offline-pdf-scan-72f70' + '.web.app/';

interface DocumentChecklistCardProps {
  lang: Language;
  checkedDocs: Record<string, boolean>;
  onToggleDoc: (docId: string) => void;
}

export const DocumentChecklistCard: React.FC<DocumentChecklistCardProps> = ({
  lang,
  checkedDocs,
  onToggleDoc,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [slipOpen, setSlipOpen] = useState(false);
  const [applicantName, setApplicantName] = useState('');
  const [copiedSlip, setCopiedSlip] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloading' | 'done'>('idle');
  const [slipTimestamp, setSlipTimestamp] = useState(() => Date.now());

  const tickedCount = useMemo(
    () => UP_MANDATORY_DOCUMENTS.filter((doc) => Boolean(checkedDocs[doc.id])).length,
    [checkedDocs]
  );
  const allReady = tickedCount === UP_MANDATORY_DOCUMENTS.length;

  const summary = useMemo(
    () => buildDocumentChecklistSummary(checkedDocs, lang, slipTimestamp),
    [checkedDocs, lang, slipTimestamp]
  );

  const openSlipModal = () => {
    setSlipTimestamp(Date.now());
    setCopiedSlip(false);
    setSlipOpen(true);
  };

  useEffect(() => {
    if (!slipOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSlipOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slipOpen]);

  const handlePrintPdf = () => {
    try {
      window.print();
    } catch {
      void handleDownloadSlip();
    }
  };

  const handleDownloadSlip = async () => {
    const ts = Date.now();
    setSlipTimestamp(ts);
    setDownloadStatus('downloading');
    try {
      await downloadDocumentChecklistSlip(checkedDocs, lang, ts, applicantName);
      setDownloadStatus('done');
      setTimeout(() => setDownloadStatus('idle'), 2600);
    } catch {
      setDownloadStatus('idle');
    }
  };

  const handleCopySlip = async () => {
    const text = formatDocumentChecklistSlipText(
      checkedDocs,
      lang,
      slipTimestamp,
      applicantName
    );
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Visual confirmation still applies when clipboard API is restricted
    }
    setCopiedSlip(true);
    setTimeout(() => setCopiedSlip(false), 2000);
  };

  return (
    <>
      <section
        data-testid="document-checklist-card"
        aria-label={lang === 'hi' ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट' : 'Personal 4-Document Checklist'}
        className="rr-glass-card rounded-2xl border border-white/15 p-3 sm:p-3.5 shadow-xl space-y-2.5"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-bold text-white leading-snug">
                {lang === 'hi' ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट' : 'Personal 4-Document Checklist'}
              </h2>
            </div>
            <p className="text-[11px] text-slate-300/85 mt-0.5 leading-snug">
              {lang === 'hi'
                ? 'स्व-जांची गई अनुस्मारक सूची (यह सरकारी सत्यापन या रसीद नहीं है)'
                : 'Self-checked reminder list (Not a govt verification or receipt)'}
            </p>
          </div>

          <span
            data-testid="document-checklist-counter"
            className="text-[11px] font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-black/70 border border-emerald-400/35 text-emerald-200 whitespace-nowrap"
          >
            {tickedCount}/4 {lang === 'hi' ? 'चिह्नित' : 'Ready'}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-purple-400 to-emerald-400 transition-all duration-200"
            style={{ width: `${(tickedCount / 4) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {UP_MANDATORY_DOCUMENTS.map((doc) => {
            const checked = Boolean(checkedDocs[doc.id]);
            return (
              <button
                key={doc.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                data-testid={`checklist-doc-${doc.id}`}
                onClick={() => onToggleDoc(doc.id)}
                className={`w-full min-h-[44px] px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 transition-all rr-chip-glass ${
                  checked ? 'rr-chip-active' : ''
                }`}
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                    checked
                      ? 'bg-emerald-400/90 border-emerald-200 text-slate-950'
                      : 'border-white/30 text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3 h-3" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold leading-tight text-white">
                    {doc.label[lang]}
                  </span>
                  <span className="block text-[10.5px] text-slate-300/80 leading-tight mt-0.5">
                    {doc.hint[lang]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Automatic 4/4 Completion Banner */}
        <AnimatePresence initial={false}>
          {allReady && (
            <motion.div
              data-testid="checklist-complete-banner"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl bg-black/75 border border-emerald-400/45 p-3 space-y-2.5 shadow-[0_0_24px_rgba(16,185,129,0.18)]"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold text-emerald-100 leading-tight">
                    {lang === 'hi'
                      ? 'सभी 4 दस्तावेज़ तैयार — स्लिप अनलॉक'
                      : 'All 4 documents ready — slip unlocked'}
                  </p>
                  <p className="text-[10.5px] text-slate-300 mt-0.5">
                    {lang === 'hi'
                      ? 'व्यक्तिगत चेकलिस्ट स्लिप डाउनलोड करें या PurePDF स्कैनर से PDF बनाएं।'
                      : 'Download your personal AMOLED reminder slip or scan PDFs with PurePDF Scanner.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleDownloadSlip()}
                  disabled={downloadStatus === 'downloading'}
                  data-testid="banner-download-slip-btn"
                  className="rr-btn-primary rr-btn-primary-emerald h-[38px] px-3 rounded-xl font-bold text-[12px] inline-flex items-center justify-center gap-1.5"
                >
                  {downloadStatus === 'done' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'स्लिप डाउनलोड हो गई!' : 'Slip Downloaded!'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'स्लिप डाउनलोड करें' : 'Download Slip'}</span>
                    </>
                  )}
                </button>

                <a
                  href={PUREPDF_SCANNER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  data-testid="open-purepdf-scanner-btn"
                  className="rr-btn-glass h-[38px] px-3 rounded-xl font-semibold text-[12px] inline-flex items-center justify-center gap-1.5"
                >
                  <span>{lang === 'hi' ? 'PurePDF स्कैनर खोलें' : 'Open PurePDF Scanner'}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10.5px] text-slate-400">
            {lang === 'hi'
              ? 'केवल डिवाइस पर सहेजी गई स्व-जांच अनुस्मारक सूची।'
              : 'Saved privately on your device for personal readiness reminders.'}
          </span>

          <button
            type="button"
            onClick={openSlipModal}
            data-testid="open-checklist-slip-btn"
            className="rr-btn-primary rr-btn-primary-amber h-[36px] px-3.5 rounded-xl text-[12px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{lang === 'hi' ? 'स्लिप प्रिंट / PDF सेव करें' : 'Print / Save PDF Slip'}</span>
          </button>
        </div>
      </section>

      <AnimatePresence>
        {slipOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSlipOpen(false)}
            className="fixed inset-0 z-[90] bg-black/88 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lang === 'hi' ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट' : 'Personal 4-Document Checklist'}
              data-testid="checklist-slip-modal"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-black border border-white/15 p-3.5 sm:p-4 shadow-2xl space-y-3 my-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-sky-300">
                    {lang === 'hi' ? 'स्व-जांच अनुस्मारक' : 'Self-Checked Reminder'}
                  </p>
                  <h3 className="font-display text-[15px] font-bold text-white">
                    {lang === 'hi' ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट' : 'Personal 4-Document Checklist'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSlipOpen(false)}
                  aria-label={lang === 'hi' ? 'बंद करें' : 'Close checklist preview'}
                  className="rr-btn-glass w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label
                  htmlFor="checklist-slip-applicant"
                  className="block text-[11px] font-medium text-slate-300 mb-1"
                >
                  {lang === 'hi'
                    ? 'आपका नाम (वैकल्पिक — सूची पर दिखेगा)'
                    : 'Your Name (optional — shown on checklist)'}
                </label>
                <input
                  id="checklist-slip-applicant"
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder={lang === 'hi' ? 'उदा. आरव शर्मा' : 'e.g. Aarav Sharma'}
                  className="w-full h-[36px] px-3 rounded-xl bg-black border border-white/15 text-[12px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                />
              </div>

              {/* Pure AMOLED Black (#000000) Smoked-Glass Checklist Preview */}
              <article
                id="printable-receipt-slip"
                className="rounded-xl bg-black border border-purple-400/40 overflow-hidden shadow-[0_0_24px_rgba(56,189,248,0.16)]"
              >
                <div
                  className="h-1.5 w-full"
                  style={{
                    background:
                      'linear-gradient(90deg, #38BDF8 0%, #C084FC 35%, #FB923C 68%, #34D399 100%)',
                  }}
                />
                <div className="p-4 space-y-3 bg-[#0a0c12]/90">
                  <div>
                    <p className="font-display text-[17px] font-extrabold rr-gradient-text leading-tight">
                      {lang === 'hi'
                        ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट'
                        : 'Personal 4-Document Checklist'}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-1">
                      {lang === 'hi'
                        ? 'स्व-जांची गई अनुस्मारक सूची (यह सरकारी सत्यापन या रसीद नहीं है)'
                        : 'Self-checked reminder list (Not a govt verification or receipt)'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11.5px] py-2.5 border-y border-dashed border-white/15">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                        {lang === 'hi' ? 'प्रगति' : 'Progress'}
                      </span>
                      <span className="font-bold text-emerald-300 tabular-nums">
                        {summary.tickedCount}/{summary.totalCount}{' '}
                        {lang === 'hi' ? 'चिह्नित' : 'Ticked'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                        {lang === 'hi' ? 'दिनांक व समय' : 'Date'}
                      </span>
                      <span className="font-semibold text-white">
                        {new Date(summary.generatedAt).toLocaleString(
                          lang === 'hi' ? 'hi-IN' : 'en-IN',
                          { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
                        )}
                      </span>
                    </div>
                    {applicantName.trim() && (
                      <div className="col-span-2">
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                          {lang === 'hi' ? 'नाम' : 'Name'}
                        </span>
                        <span className="font-semibold text-white break-words">
                          {applicantName.trim()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {summary.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-[12px] ${
                          item.checked
                            ? 'bg-emerald-500/10 border-emerald-400/35'
                            : 'bg-white/[0.03] border-white/10'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="text-[11px] font-bold text-slate-400 mt-0.5 tabular-nums">
                            {idx + 1}.
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-white leading-tight">{item.label}</p>
                            <p className="text-[10.5px] text-slate-400 leading-tight">{item.hint}</p>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold whitespace-nowrap shrink-0 border ${
                            item.checked
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45'
                              : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                          }`}
                        >
                          {item.checked
                            ? lang === 'hi'
                              ? 'चिह्नित ✓'
                              : 'Ticked ✓'
                            : lang === 'hi'
                              ? 'बाकी'
                              : 'Pending'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed pt-2 border-t border-dashed border-white/15">
                    RR Digital Seva • RR Tech Labs —{' '}
                    {lang === 'hi'
                      ? 'यह केवल आपकी व्यक्तिगत अनुस्मारक सूची है; सरकारी सत्यापन या रसीद नहीं है।'
                      : 'Personal self-checked reminder list only. Not a government verification or receipt.'}
                  </p>
                </div>
              </article>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  data-testid="checklist-slip-print-btn"
                  className="rr-btn-primary rr-btn-primary-amber h-[38px] px-2.5 rounded-xl text-[12px] font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'प्रिंट' : 'Print'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadSlip()}
                  disabled={downloadStatus === 'downloading'}
                  data-testid="checklist-slip-download-btn"
                  className="rr-btn-primary rr-btn-primary-emerald h-[38px] px-2.5 rounded-xl text-[12px] font-bold inline-flex items-center justify-center gap-1.5"
                >
                  {downloadStatus === 'done' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'सेव हुआ' : 'Saved!'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'डाउनलोड' : 'Download Slip'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopySlip}
                  data-testid="checklist-slip-copy-btn"
                  className="rr-btn-glass h-[38px] px-2.5 rounded-xl text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  {copiedSlip ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'कॉपी' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

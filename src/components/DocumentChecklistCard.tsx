import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Copy, Download, FileCheck2, Printer, X } from 'lucide-react';
import { UP_MANDATORY_DOCUMENTS } from '../data/schemes';
import { Language } from '../types';
import {
  buildDocumentChecklistSummary,
  buildPrintableDocumentChecklistHtml,
  formatDocumentChecklistSlipText,
} from '../utils/documentChecklistSlip';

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
  const [slipTimestamp, setSlipTimestamp] = useState(() => Date.now());

  const verifiedCount = useMemo(
    () => UP_MANDATORY_DOCUMENTS.filter((doc) => Boolean(checkedDocs[doc.id])).length,
    [checkedDocs]
  );

  const summary = useMemo(
    () => buildDocumentChecklistSummary(checkedDocs, lang, slipTimestamp, applicantName),
    [checkedDocs, lang, slipTimestamp, applicantName]
  );

  const openSlipModal = () => {
    setSlipTimestamp(Date.now());
    setCopiedSlip(false);
    setSlipOpen(true);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadSlip = () => {
    const html = buildPrintableDocumentChecklistHtml(
      checkedDocs,
      lang,
      slipTimestamp,
      applicantName
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `rr-4-document-slip-${summary.code.toLowerCase()}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
      // Fallback visual confirmation if clipboard API is restricted
    }
    setCopiedSlip(true);
    setTimeout(() => setCopiedSlip(false), 2000);
  };

  return (
    <>
      <section
        data-testid="document-checklist-card"
        aria-label={lang === 'hi' ? '4 आवश्यक दस्तावेज़ चेकलिस्ट' : '4-Document Readiness Checklist'}
        className="rr-glass-card rounded-2xl backdrop-blur-xl bg-white/[0.07] border border-white/15 p-3 sm:p-3.5 shadow-xl space-y-2.5"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-bold text-white leading-snug">
                {lang === 'hi' ? '4 आवश्यक दस्तावेज़ चेकलिस्ट' : '4-Document Readiness Checklist'}
              </h2>
            </div>
            <p className="text-[11px] text-slate-300/85 mt-0.5 leading-snug">
              {lang === 'hi'
                ? 'डिवाइस पर सुरक्षित रूप से सेव होता है — प्रिंट या PDF स्लिप तैयार करें।'
                : 'Saved locally on your device — tick ready documents and print or save a PDF summary slip.'}
            </p>
          </div>

          <span
            data-testid="document-checklist-counter"
            className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-lg bg-amber-400/15 border border-amber-300/30 text-amber-200 whitespace-nowrap"
          >
            {verifiedCount}/4 {lang === 'hi' ? 'तैयार' : 'Ready'}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-purple-400 to-emerald-400 transition-all duration-200"
            style={{ width: `${(verifiedCount / 4) * 100}%` }}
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
                className={`w-full min-h-[44px] px-2.5 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                  checked
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-white'
                    : 'bg-black/35 border-white/12 text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                    checked
                      ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                      : 'border-white/30 text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3 h-3" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold leading-tight">
                    {doc.label[lang]}
                  </span>
                  <span className="block text-[10.5px] text-slate-300/75 leading-tight mt-0.5">
                    {doc.hint[lang]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10.5px] text-slate-400">
            {lang === 'hi'
              ? 'आवेदन से पहले प्रिंट करने योग्य सत्यापन स्लिप बनाएं।'
              : 'Generate a clean printable checklist slip for cyber cafe or record keeping.'}
          </span>

          <button
            type="button"
            onClick={openSlipModal}
            data-testid="open-checklist-slip-btn"
            className="h-[36px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-[0_0_16px_rgba(251,191,36,0.25)]"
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
            className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lang === 'hi' ? '4-दस्तावेज़ सत्यापन स्लिप' : '4-Document Verification Slip'}
              data-testid="checklist-slip-modal"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-[#09090b] border border-white/15 p-3.5 sm:p-4 shadow-2xl space-y-3 my-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-amber-300">
                    {lang === 'hi' ? 'प्रिंट योग्य दस्तावेज़ सारांश' : 'Printable Document Summary'}
                  </p>
                  <h3 className="font-display text-[15px] font-bold text-white">
                    {lang === 'hi' ? '4-दस्तावेज़ सत्यापन स्लिप' : '4-Document Verification Slip'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSlipOpen(false)}
                  aria-label={lang === 'hi' ? 'बंद करें' : 'Close slip preview'}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 flex items-center justify-center shrink-0"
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
                    ? 'आवेदक का नाम (वैकल्पिक — स्लिप पर प्रिंट होगा)'
                    : 'Applicant Name (optional — shown on printed slip)'}
                </label>
                <input
                  id="checklist-slip-applicant"
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder={lang === 'hi' ? 'उदा. आरव शर्मा' : 'e.g. Aarav Sharma'}
                  className="w-full h-[36px] px-3 rounded-xl bg-black border border-white/15 text-[12px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                />
              </div>

              {/* Clean Official-Style Printable Slip */}
              <article
                id="printable-receipt-slip"
                className="rounded-xl bg-white text-slate-900 border-2 border-slate-900 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-dashed border-slate-400">
                  <div>
                    <p className="font-display text-[16px] font-extrabold text-slate-950 leading-tight">
                      RR Digital Seva
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {lang === 'hi'
                        ? '4-दस्तावेज़ सत्यापन स्लिप • RR Tech Labs'
                        : '4-Document Verification Slip • RR Tech Labs'}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2 py-1 rounded bg-slate-100 border border-slate-300 text-slate-900 whitespace-nowrap">
                    {summary.code}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                      {lang === 'hi' ? 'तैयारी स्थिति' : 'Readiness'}
                    </span>
                    <span className="font-bold text-slate-900">
                      {summary.verifiedCount}/{summary.totalCount}{' '}
                      {lang === 'hi' ? 'दस्तावेज़ तैयार' : 'Verified'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                      {lang === 'hi' ? 'दिनांक व समय' : 'Generated On'}
                    </span>
                    <span className="font-bold text-slate-900">
                      {new Date(summary.generatedAt).toLocaleString(
                        lang === 'hi' ? 'hi-IN' : 'en-IN',
                        { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
                      )}
                    </span>
                  </div>
                  {applicantName.trim() && (
                    <div className="col-span-2">
                      <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                        {lang === 'hi' ? 'आवेदक नाम' : 'Applicant Name'}
                      </span>
                      <span className="font-bold text-slate-900 break-words">
                        {applicantName.trim()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="divide-y divide-slate-200 border border-slate-300 rounded-lg overflow-hidden">
                  {summary.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 text-[12px]"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="text-[11px] font-bold text-slate-500 mt-0.5 tabular-nums">
                          {idx + 1}.
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 leading-tight">{item.label}</p>
                          <p className="text-[10.5px] text-slate-600 leading-tight">{item.hint}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold whitespace-nowrap shrink-0 border ${
                          item.verified
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.verified
                          ? lang === 'hi'
                            ? 'सत्यापित ✓'
                            : 'Verified ✓'
                          : lang === 'hi'
                            ? 'लंबित'
                            : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-[10px] text-slate-600 leading-relaxed pt-1 border-t border-dashed border-slate-300">
                  {lang === 'hi'
                    ? 'यह आपके डिवाइस पर तैयार की गई स्व-सत्यापन संदर्भ स्लिप है। यह कोई सरकारी रसीद नहीं है; आधिकारिक मानदंड संबंधित .gov.in पोर्टल पर मान्य होंगे।'
                    : 'Self-verified document readiness slip generated locally on your device. Not a government receipt; official criteria apply on respective .gov.in portals.'}
                </p>
              </article>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  data-testid="checklist-slip-print-btn"
                  className="h-[38px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSlip}
                  data-testid="checklist-slip-download-btn"
                  className="h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'सेव (.html)' : 'Save Slip'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySlip}
                  data-testid="checklist-slip-copy-btn"
                  className="h-[38px] px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedSlip ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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

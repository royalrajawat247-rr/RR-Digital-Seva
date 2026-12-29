import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Info,
  Search,
  X,
} from 'lucide-react';
import {
  CATEGORY_TABS,
  SCHEMES,
  UI_COPY,
} from '../data/schemes';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Language, QuizInput, SchemeCategory, SchemeItem } from '../types';
import { loadQuizFilterActive, saveQuizFilterActive } from '../utils/eligibilityEngine';
import {
  filterSchemes,
  formatDocsForWhatsApp,
} from '../utils/logic';
import {
  hydrateOfflineCache,
  loadLocalStorageSnapshot,
  persistOfflineCache,
} from '../utils/offlineCache';
import { DocumentChecklistCard } from './DocumentChecklistCard';
import { EligibilityQuizWidget } from './EligibilityQuizWidget';

interface YojanaHubProps {
  lang: Language;
  onRequestFormHelp: (schemeTitle: string) => void;
}

export const YojanaHub: React.FC<YojanaHubProps> = ({ lang, onRequestFormHelp }) => {
  const isOnline = useOnlineStatus();
  const shouldReduceMotion = useReducedMotion();
  const initialSnap = useMemo(() => loadLocalStorageSnapshot(), []);

  const [cachedSchemes, setCachedSchemes] = useState<SchemeItem[]>(initialSnap.schemes);
  const [category, setCategory] = useState<SchemeCategory>('all');
  const [query, setQuery] = useState('');
  const [activeQuizFilter, setActiveQuizFilter] = useState<QuizInput | null>(() =>
    loadQuizFilterActive()
  );
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [copiedDocSchemeId, setCopiedDocSchemeId] = useState<string | null>(null);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(
    initialSnap.checkedDocs
  );

  useEffect(() => {
    let active = true;
    hydrateOfflineCache().then((hydrated) => {
      if (!active) return;
      if (hydrated.schemes.length > 0) {
        setCachedSchemes(hydrated.schemes);
      }
      if (Object.keys(hydrated.checkedDocs).length > 0) {
        setCheckedDocs(hydrated.checkedDocs);
      }
    });

    const handleReset = () => {
      setCheckedDocs({});
    };
    const handleClearAll = () => {
      setCheckedDocs({});
      setActiveQuizFilter(null);
      setQuery('');
      setCategory('all');
    };
    window.addEventListener('rr-checklists-reset', handleReset);
    window.addEventListener('rr-local-data-cleared', handleClearAll);

    return () => {
      active = false;
      window.removeEventListener('rr-checklists-reset', handleReset);
      window.removeEventListener('rr-local-data-cleared', handleClearAll);
    };
  }, []);

  useEffect(() => {
    void persistOfflineCache({
      schemes: cachedSchemes.length > 0 ? cachedSchemes : SCHEMES,
      checkedDocs,
    });
  }, [cachedSchemes, checkedDocs]);

  const filteredSchemes = useMemo(
    () => filterSchemes(cachedSchemes, category, query, activeQuizFilter),
    [cachedSchemes, category, query, activeQuizFilter]
  );

  const hasActiveFilters = category !== 'all' || query.trim() !== '' || activeQuizFilter !== null;

  const handleApplyQuizFilter = (nextFilter: QuizInput | null) => {
    setActiveQuizFilter(nextFilter);
    saveQuizFilterActive(nextFilter);
  };

  const handleResetAllFilters = () => {
    setCategory('all');
    setQuery('');
    setActiveQuizFilter(null);
    saveQuizFilterActive(null);
  };

  const toggleChecklistDoc = (docId: string) => {
    setCheckedDocs((prev) => ({ ...prev, [docId]: !prev[docId] }));
  };

  const toggleSteps = (schemeId: string) => {
    setExpandedSteps((prev) => ({ ...prev, [schemeId]: !prev[schemeId] }));
  };

  const handleCopyDocsChecklist = async (scheme: SchemeItem) => {
    const fallbackScheme = SCHEMES.find((s) => s.id === scheme.id);
    const docsList =
      scheme.requiredDocs?.[lang] ??
      fallbackScheme?.requiredDocs?.[lang] ??
      [];
    const primaryUrl =
      scheme.links?.[0]?.url ??
      fallbackScheme?.links?.[0]?.url ??
      'https://pmsuryaghar.gov.in/';
    const schemeTitle =
      scheme.title?.[lang] ??
      fallbackScheme?.title?.[lang] ??
      scheme.id;

    const text = formatDocsForWhatsApp(
      schemeTitle,
      docsList,
      primaryUrl,
      lang
    );
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Visual state feedback still applies if clipboard API restricted
    }
    setCopiedDocSchemeId(scheme.id);
    setTimeout(() => {
      setCopiedDocSchemeId((curr) => (curr === scheme.id ? null : curr));
    }, 2200);
  };

  const renderStandardCard = (scheme: SchemeItem, index: number) => {
    const isExpanded = !!expandedSteps[scheme.id];
    const docsCopied = copiedDocSchemeId === scheme.id;
    const isPromotedTop = category === 'all' && !query.trim() && !activeQuizFilter && index === 0;
    return (
      <motion.article
        key={scheme.id}
        layout={!shouldReduceMotion}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.96 }}
        whileHover={
          shouldReduceMotion
            ? undefined
            : {
                y: -4,
                scale: 1.015,
                boxShadow:
                  '0 20px 36px -10px rgba(0, 0, 0, 0.6), 0 0 20px rgba(251, 191, 36, 0.14)',
                transition: { type: 'spring', stiffness: 380, damping: 24 },
              }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.992 }}
        transition={
          shouldReduceMotion
            ? { duration: 0.1 }
            : {
                type: 'spring',
                stiffness: 360,
                damping: 28,
                mass: 0.85,
                delay: Math.min(index * 0.045, 0.28),
                opacity: { duration: 0.22, delay: Math.min(index * 0.045, 0.28) },
              }
        }
        className={`rr-glass-glow rounded-2xl backdrop-blur-xl p-3 flex flex-col justify-between gap-2.5 shadow-lg transition-colors will-change-transform ${
          isPromotedTop
            ? 'lg:col-span-2 bg-white/[0.08] border border-amber-300/25 hover:border-amber-300/45 shadow-xl'
            : 'bg-white/[0.07] border border-white/12 hover:border-amber-300/35'
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[11px] font-medium text-amber-300/90">
                  {scheme.categoryLabel[lang]}
                </p>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-400/25 text-[9.5px] font-semibold text-emerald-200 shadow-[0_0_8px_rgba(16,185,129,0.18)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'सक्रिय' : 'Live'}</span>
                </span>
              </div>
              <h2 className="font-display text-[15px] font-bold text-white mt-0.5 text-balance leading-snug">
                {scheme.title[lang]}
              </h2>
              <p className="text-[11px] text-slate-300/90 mt-0.5 leading-snug">
                {scheme.subtitle[lang]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopyDocsChecklist(scheme)}
              data-testid={`copy-docs-${scheme.id}`}
              aria-label={`${lang === 'hi' ? 'दस्तावेज़ कॉपी करें' : 'Copy documents for'} ${scheme.title[lang]}`}
              className="h-[32px] px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/25 text-[11px] font-semibold text-emerald-200 inline-flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap"
            >
              {docsCopied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'दस्तावेज़' : 'Copy Docs'}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[12px] text-slate-200/90 mt-2 leading-relaxed">
            {scheme.benefitSummary[lang]}
          </p>

          <div className="mt-1.5">
            <button
              type="button"
              onClick={() => toggleSteps(scheme.id)}
              aria-expanded={isExpanded}
              className="h-[34px] inline-flex items-center gap-1 text-[12px] font-semibold text-amber-200 hover:text-amber-100"
            >
              <span>{lang === 'hi' ? 'आवेदन प्रक्रिया देखें' : 'Step-by-step guide'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-1 space-y-1.5 text-[12px] text-slate-300 bg-black/25 rounded-xl p-2.5 border border-white/10"
                >
                  <ol className="space-y-1 list-decimal list-inside">
                    {(scheme.steps?.[lang] ?? SCHEMES.find((s) => s.id === scheme.id)?.steps?.[lang] ?? []).map((step, idx) => (
                      <li key={idx} className="leading-snug">
                        {step}
                      </li>
                    ))}
                  </ol>
                  <div className="pt-1.5 border-t border-white/10 text-[11px] text-slate-300/90">
                    <span className="font-semibold text-amber-200">
                      {lang === 'hi' ? 'जरूरी दस्तावेज़: ' : 'Docs: '}
                    </span>
                    {(scheme.requiredDocs?.[lang] ?? SCHEMES.find((s) => s.id === scheme.id)?.requiredDocs?.[lang] ?? []).join(' · ')}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {scheme.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="h-[38px] px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-emerald-400/25 hover:border-amber-300/45 text-[12px] font-semibold text-white inline-flex items-center gap-1.5 transition-all whitespace-nowrap shadow-[0_0_12px_rgba(16,185,129,0.12)] hover:shadow-[0_0_16px_rgba(251,191,36,0.22)]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.9)] shrink-0" aria-hidden="true" />
                <span>{link.label[lang]}</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>

          {isPromotedTop && (
            <button
              type="button"
              onClick={() => onRequestFormHelp(scheme.title[lang])}
              className="h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-[12px] font-medium text-white transition-colors whitespace-nowrap"
            >
              {lang === 'hi' ? 'फॉर्म भरवाने में मदद लें →' : 'Request Form Assist →'}
            </button>
          )}
        </div>
      </motion.article>
    );
  };

  const handleViewSchemeInDirectory = (schemeId: string) => {
    setCategory('all');
    setActiveQuizFilter(null);
    saveQuizFilterActive(null);
    const matched = SCHEMES.find((s) => s.id === schemeId);
    if (matched) {
      const keyword = matched.title[lang].split(' ')[0];
      setQuery(keyword);
    }
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  return (
    <div className="space-y-2.5">
      {/* Compact Honest Disclaimer Banner */}
      <div
        role="note"
        className="rounded-xl backdrop-blur-xl bg-amber-500/10 border border-amber-300/25 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-100/95"
      >
        <Info className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="leading-snug">{UI_COPY.disclaimer[lang]}</p>
          {!isOnline && (
            <p className="text-[10px] font-medium text-emerald-200">
              {lang === 'hi'
                ? 'ऑफ़लाइन कैश सक्रिय: योजना निर्देशिका और आपकी सहेजी गई चेकलिस्ट उपलब्ध हैं।'
                : 'Offline Cache Active: Yojana directory and saved checklists remain accessible.'}
            </p>
          )}
        </div>
      </div>

      {/* AI-Powered Scheme Eligibility Quiz Widget */}
      <EligibilityQuizWidget
        lang={lang}
        onSelectSchemeForHelp={onRequestFormHelp}
        onViewSchemeInDirectory={handleViewSchemeInDirectory}
        onApplyQuizFilter={handleApplyQuizFilter}
      />

      {/* Clean Fast Text Search Bar */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="scheme-search" className="sr-only">
          {UI_COPY.searchPlaceholder[lang]}
        </label>
        <input
          id="scheme-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={UI_COPY.searchPlaceholder[lang]}
          className="w-full h-[38px] pl-9 pr-9 rounded-xl backdrop-blur-xl bg-white/10 border border-white/15 text-[12px] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={lang === 'hi' ? 'खोज साफ करें' : 'Clear search'}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-[32px] h-[32px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label={lang === 'hi' ? 'योजना श्रेणियाँ' : 'Scheme categories'}
        className="flex flex-wrap items-center gap-1.5"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(tab.id)}
              className={`h-[34px] px-2.5 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                active
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                  : 'backdrop-blur-md bg-white/[0.07] text-slate-200 border-white/12 hover:bg-white/15'
              }`}
            >
              {tab.label[lang]}
            </button>
          );
        })}
      </div>

      {hasActiveFilters && (
        <div className="flex items-center justify-between gap-2 px-0.5 text-[11px]">
          <span data-testid="active-filter-summary" className="text-amber-200/90 font-medium">
            {lang === 'hi'
              ? `${filteredSchemes.length} योजनाएं दिखाई जा रही हैं${activeQuizFilter ? ' · क्विज़ फ़िल्टर सक्रिय' : ''}`
              : `Showing ${filteredSchemes.length} scheme${filteredSchemes.length === 1 ? '' : 's'}${activeQuizFilter ? ' · Quiz filter active' : ''}`}
          </span>
          <button
            type="button"
            onClick={handleResetAllFilters}
            data-testid="reset-filters-btn"
            className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-semibold transition-colors whitespace-nowrap"
          >
            {lang === 'hi' ? 'फ़िल्टर रीसेट करें (Reset Filters)' : 'Reset Filters'}
          </button>
        </div>
      )}

      {/* Animated Scheme Results */}
      {filteredSchemes.length === 0 ? (
        <div className="rr-glass-card rounded-2xl backdrop-blur-xl bg-white/[0.07] border border-white/12 p-6 text-center">
          <p className="text-[13px] font-medium text-white">
            {lang === 'hi'
              ? 'आपकी खोज से मेल खाने वाली कोई योजना नहीं मिली।'
              : 'No matching schemes or portals found.'}
          </p>
          <button
            type="button"
            onClick={handleResetAllFilters}
            className="mt-2.5 h-[38px] px-4 rounded-xl bg-amber-400 text-slate-950 text-[12px] font-semibold"
          >
            {lang === 'hi' ? 'सभी योजनाएं देखें' : 'Show All Schemes'}
          </button>
        </div>
      ) : (
        <motion.div
          key={`${category}-${query}-${activeQuizFilter ? 'active' : 'none'}`}
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.05,
              },
            },
          }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-2.5"
        >
          <AnimatePresence mode="popLayout">
            {filteredSchemes.map((scheme, idx) => renderStandardCard(scheme, idx))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Compact 4-Document Checklist with Printable / Save PDF Slip Formatter */}
      <DocumentChecklistCard
        lang={lang}
        checkedDocs={checkedDocs}
        onToggleDoc={toggleChecklistDoc}
      />
    </div>
  );
};

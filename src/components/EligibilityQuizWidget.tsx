import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  FileText,
  RotateCcw,
  Sparkles,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  AGE_OPTIONS,
  evaluateSchemeEligibility,
  INCOME_OPTIONS,
  loadSavedQuizInput,
  loadSavedQuizResult,
  OCCUPATION_OPTIONS,
  RESIDENCY_OPTIONS,
  saveQuizInput,
  saveQuizResult,
  SPECIAL_NEEDS,
} from '../utils/eligibilityEngine';
import { triggerHaptic } from '../utils/citizenHubStorage';
import {
  AgeRange,
  IncomeRange,
  Language,
  OccupationType,
  QuizEvaluationResult,
  QuizInput,
  StateResidency,
} from '../types';

interface EligibilityQuizWidgetProps {
  lang: Language;
  onSelectSchemeForHelp?: (schemeTitle: string) => void;
  onViewSchemeInDirectory?: (schemeId: string) => void;
  onApplyQuizFilter?: (input: QuizInput | null) => void;
}

export const EligibilityQuizWidget: React.FC<EligibilityQuizWidgetProps> = ({
  lang,
  onSelectSchemeForHelp,
  onViewSchemeInDirectory,
  onApplyQuizFilter,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const [isExpanded, setIsExpanded] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuizEvaluationResult | null>(() => loadSavedQuizResult());

  // Form states initialized from localStorage
  const [savedInitial] = useState<QuizInput>(() => loadSavedQuizInput());
  const [ageRange, setAgeRange] = useState<AgeRange>(savedInitial.ageRange);
  const [incomeRange, setIncomeRange] = useState<IncomeRange>(savedInitial.incomeRange);
  const [occupation, setOccupation] = useState<OccupationType>(savedInitial.occupation);
  const [stateResidency, setStateResidency] = useState<StateResidency>(savedInitial.stateResidency);
  const [specialNeed, setSpecialNeed] = useState<string>(savedInitial.specialNeed ?? '');

  React.useEffect(() => {
    saveQuizInput({
      ageRange,
      incomeRange,
      occupation,
      stateResidency,
      specialNeed: specialNeed || undefined,
    });
  }, [ageRange, incomeRange, occupation, stateResidency, specialNeed]);

  const handleSubmitQuiz = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    triggerHaptic(true);
    setLoading(true);

    const input: QuizInput = {
      ageRange,
      incomeRange,
      occupation,
      stateResidency,
      specialNeed: specialNeed || undefined,
    };

    saveQuizInput(input);
    onApplyQuizFilter?.(input);

    // Fast, responsive AI matching analysis with smooth visual transition
    setTimeout(() => {
      const evalResult = evaluateSchemeEligibility(input);
      setResult(evalResult);
      saveQuizResult(evalResult);
      setLoading(false);
    }, 300);
  };

  const handleResetQuiz = () => {
    triggerHaptic(true);
    setResult(null);
  };

  return (
    <section
      data-testid="ai-eligibility-quiz-widget"
      className="rounded-2xl backdrop-blur-xl bg-gradient-to-br from-purple-950/40 via-black/50 to-amber-950/30 border border-amber-300/35 p-3 shadow-2xl relative overflow-hidden transition-all"
    >
      {/* Background ambient glow */}
      <div
        className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-amber-400/10 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-purple-500/10 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Widget Header & Toggle */}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(251,191,36,0.5)]">
            <Sparkles className="w-4 h-4 text-slate-950" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-[9.5px] font-bold text-amber-200 uppercase tracking-wider">
                {lang === 'hi' ? 'स्मार्ट एआई मैच' : 'AI Powered'}
              </span>
              <p className="text-[11px] font-semibold text-amber-300">
                {lang === 'hi' ? '30 सेकंड पात्रता क्विज़' : '30-Sec Scheme Finder'}
              </p>
            </div>
            <h2 className="font-display text-[15px] font-bold text-white leading-snug truncate">
              {lang === 'hi'
                ? 'सरकारी योजना पात्रता खोजक (AI Match)'
                : 'Sarkari Yojana Eligibility Quiz'}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(true);
            setIsExpanded((prev) => !prev);
          }}
          data-testid="toggle-quiz-widget-btn"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Collapse quiz widget' : 'Expand quiz widget'}
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 space-y-3 relative z-10"
          >
            {loading ? (
              /* Loading State */
              <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                <p className="text-[13px] font-semibold text-white">
                  {lang === 'hi'
                    ? 'आपकी उम्र, आय व व्यवसाय का एआई विश्लेषण चल रहा है...'
                    : 'Analyzing age, income, and occupation with AI engine...'}
                </p>
                <p className="text-[11px] text-amber-200/80">
                  {lang === 'hi'
                    ? 'यूपी व केंद्रीय योजनाओं के पात्रता नियमों की जांच की जा रही है'
                    : 'Matching against UP Welfare & Central Government Subsidies'}
                </p>
              </div>
            ) : result ? (
              /* Results View */
              <div className="space-y-3" data-testid="quiz-results-container">
                {/* Profile & Estimated Value Bar */}
                <div className="rounded-xl bg-black/40 border border-amber-300/30 p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        {lang === 'hi' ? 'नागरिक प्रोफाइल' : 'Matched Profile'}
                      </p>
                      <p className="text-[12px] font-semibold text-white leading-snug">
                        {result.profileSummary[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                    <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-[11px] font-bold text-amber-200 tabular-nums">
                      {result.estimatedAnnualBenefit[lang]}
                    </span>
                  </div>
                </div>

                {/* AI Advice Summary Card */}
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-2.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
                    <Zap className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'hi' ? 'एआई नागरिक सलाह (AI Recommendation)' : 'Personalized AI Guidance'}
                    </span>
                  </div>
                  <p className="text-[12px] text-slate-200 leading-relaxed">
                    {result.aiAdvice[lang]}
                  </p>
                </div>

                {/* Top Matched Scheme Cards */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold text-white flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                      <span>
                        {lang === 'hi'
                          ? `शीर्ष ${result.topMatches.length} अनुशंसित योजनाएं:`
                          : `Top ${result.topMatches.length} Matched Schemes:`}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      data-testid="retake-quiz-btn"
                      className="h-[28px] px-2 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-200 inline-flex items-center gap-1 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3 text-amber-300" />
                      <span>{lang === 'hi' ? 'पुनः जांचें' : 'Retake'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.topMatches.map((match, idx) => (
                      <motion.article
                        key={match.schemeId}
                        data-testid={`match-card-${match.schemeId}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : {
                                y: -3,
                                scale: 1.015,
                                boxShadow:
                                  '0 16px 32px -10px rgba(0, 0, 0, 0.55), 0 0 18px rgba(251, 191, 36, 0.14)',
                                transition: { type: 'spring', stiffness: 380, damping: 25 },
                              }
                        }
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                        transition={{
                          duration: 0.2,
                          delay: shouldReduceMotion ? 0 : idx * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="rounded-xl bg-black/45 border border-white/12 hover:border-amber-300/35 p-2.5 space-y-2 flex flex-col justify-between transition-colors will-change-transform"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-medium text-amber-300">
                              {match.categoryLabel[lang]}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10.5px] font-bold text-emerald-200 tabular-nums">
                              {match.matchScore}% {lang === 'hi' ? 'मैच' : 'Match'}
                            </span>
                          </div>

                          <h3 className="font-display text-[13px] font-bold text-white leading-snug mt-0.5">
                            {match.schemeTitle[lang]}
                          </h3>

                          <div className="mt-1.5 p-1.5 rounded-lg bg-white/[0.04] border border-white/8 text-[11px] text-slate-300 leading-snug space-y-1">
                            <p className="text-emerald-200 font-medium">
                              ✓ {match.highlightReason[lang]}
                            </p>
                            <p className="text-slate-400 text-[10px]">
                              {match.keyBenefits[lang]}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
                          {onViewSchemeInDirectory && (
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(true);
                                onViewSchemeInDirectory(match.schemeId);
                              }}
                              data-testid={`view-match-btn-${match.schemeId}`}
                              className="flex-1 h-[32px] px-2 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-slate-200 inline-flex items-center justify-center gap-1 transition-colors"
                            >
                              <span>{lang === 'hi' ? 'विवरण' : 'Details'}</span>
                              <ArrowRight className="w-3 h-3 text-amber-300" />
                            </button>
                          )}

                          {onSelectSchemeForHelp && (
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(true);
                                onSelectSchemeForHelp(match.schemeTitle[lang]);
                              }}
                              data-testid={`help-match-btn-${match.schemeId}`}
                              className="flex-1 h-[32px] px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                            >
                              <FileText className="w-3 h-3" />
                              <span>{lang === 'hi' ? 'फॉर्म सहायता' : 'Get Help'}</span>
                            </button>
                          )}
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Quiz Questionnaire Form */
              <form onSubmit={handleSubmitQuiz} className="space-y-3">
                {/* 1. Age Selection */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                    {lang === 'hi' ? '1. आयु वर्ग (Age Range):' : '1. Select Your Age Group:'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {AGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(true);
                          setAgeRange(opt.id);
                        }}
                        data-testid={`age-option-${opt.id}`}
                        className={`h-[34px] px-2 rounded-xl border text-[11px] font-medium transition-colors text-center leading-tight truncate ${
                          ageRange === opt.id
                            ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-md'
                            : 'bg-black/35 hover:bg-white/10 border-white/12 text-slate-300'
                        }`}
                      >
                        {opt.label[lang]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Occupation Selection */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                    {lang === 'hi' ? '2. आपका व्यवसाय / कार्य (Occupation):' : '2. Occupation / Primary Work:'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {OCCUPATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(true);
                          setOccupation(opt.id);
                        }}
                        data-testid={`occupation-option-${opt.id}`}
                        className={`h-[34px] px-2 rounded-xl border text-[11px] font-medium transition-colors text-left leading-tight truncate ${
                          occupation === opt.id
                            ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-md'
                            : 'bg-black/35 hover:bg-white/10 border-white/12 text-slate-300'
                        }`}
                      >
                        {opt.label[lang]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Income & Residency Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                      {lang === 'hi' ? '3. वार्षिक पारिवारिक आय (Annual Income):' : '3. Annual Family Income:'}
                    </label>
                    <select
                      value={incomeRange}
                      onChange={(e) => setIncomeRange(e.target.value as IncomeRange)}
                      data-testid="income-range-select"
                      className="w-full h-[36px] px-2.5 rounded-xl bg-black/45 border border-white/15 text-[12px] text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                      {INCOME_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id} className="bg-slate-950 text-white">
                          {opt.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-200 mb-1">
                      {lang === 'hi' ? '4. निवास राज्य (State Residency):' : '4. State Residency / Domicile:'}
                    </label>
                    <select
                      value={stateResidency}
                      onChange={(e) => setStateResidency(e.target.value as StateResidency)}
                      data-testid="residency-select"
                      className="w-full h-[36px] px-2.5 rounded-xl bg-black/45 border border-white/15 text-[12px] text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                      {RESIDENCY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id} className="bg-slate-950 text-white">
                          {opt.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Special Need (Optional quick pills) */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="text-[11px] font-semibold text-slate-200">
                      {lang === 'hi' ? '5. विशेष प्राथमिकता (वैकल्पिक):' : '5. Priority Interest (Optional):'}
                    </label>
                    {specialNeed && (
                      <button
                        type="button"
                        onClick={() => setSpecialNeed('')}
                        className="text-[10px] text-amber-300 hover:underline"
                      >
                        {lang === 'hi' ? 'हटाएं' : 'Clear'}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SPECIAL_NEEDS.map((need) => (
                      <button
                        key={need.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(true);
                          setSpecialNeed((prev) => (prev === need.id ? '' : need.id));
                        }}
                        data-testid={`need-pill-${need.id}`}
                        className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-medium transition-colors ${
                          specialNeed === need.id
                            ? 'bg-amber-400/25 border-amber-300 text-amber-200 font-semibold'
                            : 'bg-black/30 hover:bg-white/10 border-white/10 text-slate-300'
                        }`}
                      >
                        {need.label[lang]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  data-testid="submit-quiz-btn"
                  className="w-full h-[40px] px-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:brightness-105 active:scale-[0.99] text-slate-950 font-bold text-[12px] flex items-center justify-center gap-1.5 transition-all shadow-[0_0_16px_rgba(245,158,11,0.35)]"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'मेरी पात्र योजनाएं खोजें (एआई विश्लेषण)'
                      : 'Find My Eligible Schemes (AI Match)'}
                  </span>
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

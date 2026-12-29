import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Languages } from 'lucide-react';
import { THEME_META, UI_COPY } from '../data/schemes';
import { Language, ThemeId } from '../types';

interface TopHeaderProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeId;
  onCycleTheme: () => void;
}

const ORB_VISUALS: Record<
  ThemeId,
  { background: string; shadow: string; ring: string; dot: string }
> = {
  cosmic: {
    background:
      'radial-gradient(circle at 32% 28%, #E0F2FE 0%, #38BDF8 26%, #C084FC 58%, #FB923C 86%, #0B0D17 100%)',
    shadow:
      '0 0 14px rgba(56, 189, 248, 0.72), 0 0 24px rgba(192, 132, 252, 0.45), inset -4px -5px 9px rgba(0, 0, 0, 0.65)',
    ring: 'rgba(56, 189, 248, 0.55)',
    dot: '#38BDF8',
  },
  leaves: {
    background:
      'radial-gradient(circle at 32% 28%, #ECFDF5 0%, #34D399 28%, #10B981 52%, #FB923C 82%, #051B14 100%)',
    shadow:
      '0 0 14px rgba(52, 211, 153, 0.72), 0 0 24px rgba(251, 146, 60, 0.40), inset -4px -5px 9px rgba(0, 0, 0, 0.65)',
    ring: 'rgba(52, 211, 153, 0.55)',
    dot: '#34D399',
  },
  amoled: {
    background:
      'radial-gradient(circle at 32% 28%, #F3E8FF 0%, #C084FC 28%, #7C3AED 56%, #38BDF8 88%, #070510 100%)',
    shadow:
      '0 0 14px rgba(192, 132, 252, 0.75), 0 0 24px rgba(56, 189, 248, 0.42), inset -4px -5px 9px rgba(0, 0, 0, 0.72)',
    ring: 'rgba(192, 132, 252, 0.58)',
    dot: '#C084FC',
  },
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  lang,
  onToggleLang,
  theme,
  onCycleTheme,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [showScenePill, setShowScenePill] = useState(false);
  const pillTimerRef = useRef<number | null>(null);
  const meta = THEME_META[theme];
  const themeLabel = meta.label[lang];
  const orb = ORB_VISUALS[theme];

  useEffect(() => {
    return () => {
      if (pillTimerRef.current !== null) {
        window.clearTimeout(pillTimerRef.current);
      }
    };
  }, []);

  const handleOrbClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onCycleTheme();
    setShowScenePill(true);
    if (pillTimerRef.current !== null) {
      window.clearTimeout(pillTimerRef.current);
    }
    pillTimerRef.current = window.setTimeout(() => {
      setShowScenePill(false);
    }, 1800);
  };

  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-xl bg-black/55 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-12 flex items-center justify-between gap-2 relative">
        {/* Brand Badge */}
        <div className="min-w-0 flex items-center gap-2">
          <div
            className="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-amber-400/25 via-purple-500/25 to-indigo-950 border border-amber-300/35 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.22)]"
            aria-hidden="true"
          >
            <span className="font-display text-[11px] font-bold tracking-tight text-amber-200">
              RR
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-display text-[13px] sm:text-[15px] font-bold tracking-tight text-white truncate drop-shadow-[0_0_10px_rgba(251,191,36,0.25)]">
              {UI_COPY.brandTitle}{' '}
              <span className="font-normal text-[10px] sm:text-xs text-amber-200/85">
                • {UI_COPY.brandSub}
              </span>
            </p>
          </div>
        </div>

        {/* Right Controls: Language Toggle + Glowing 3D Scene Orb */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            data-testid="lang-toggle-btn"
            aria-label={lang === 'en' ? 'Switch language to Hindi' : 'भाषा बदलकर English करें'}
            className="h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/15 active:scale-95 border border-white/15 text-[11px] font-semibold text-white flex items-center gap-1 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <Languages className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={handleOrbClick}
            data-testid="cosmic-orb-btn"
            aria-label={`Active 3D scene ${meta.index}/3: ${themeLabel}. Tap to switch scene`}
            title={`${meta.index}/3 • ${themeLabel}`}
            className="w-[38px] h-[38px] flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-sky-400 active:scale-90 transition-transform"
          >
            <span className="relative flex items-center justify-center w-7 h-7">
              <span
                className="w-6 h-6 rounded-full animate-orb-slow block relative overflow-hidden border border-white/30"
                style={{
                  background: orb.background,
                  boxShadow: orb.shadow,
                }}
              >
                <span className="absolute top-[3px] left-[4px] w-2.5 h-1.5 rounded-full bg-white/85 blur-[0.4px] -rotate-12" />
                <span className="absolute bottom-[2px] right-[3px] w-2 h-1 rounded-full bg-white/25 blur-[0.8px]" />
              </span>
              <span
                className="absolute inset-0 rounded-full scale-[1.16] -rotate-12 pointer-events-none"
                style={{ border: `1px solid ${orb.ring}` }}
                aria-hidden="true"
              />
            </span>
          </button>
        </div>

        {/* Subtle Dark AMOLED Scene Pill Indicator (never a white toast) */}
        <AnimatePresence>
          {showScenePill && (
            <motion.div
              role="status"
              aria-live="polite"
              data-testid="scene-pill-indicator"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute right-3 sm:right-5 top-[calc(100%+6px)] z-50 px-2.5 py-1 rounded-full bg-black/92 backdrop-blur-xl border border-white/20 text-[11px] font-semibold text-slate-100 inline-flex items-center gap-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.9)]"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: orb.dot,
                  boxShadow: `0 0 8px ${orb.dot}`,
                }}
                aria-hidden="true"
              />
              <span className="tabular-nums text-slate-400">{meta.index}/3</span>
              <span>{themeLabel}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

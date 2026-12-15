import React from 'react';
import { Languages } from 'lucide-react';
import { THEME_META, UI_COPY } from '../data/schemes';
import { Language, ThemeId } from '../types';

interface TopHeaderProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeId;
  onCycleTheme: () => void;
}

const ORB_STYLES: Record<ThemeId, string> = {
  cosmic:
    'from-amber-300 via-purple-500 to-indigo-950 shadow-[0_0_16px_rgba(245,158,11,0.55)] ring-amber-300/50',
  leaves:
    'from-emerald-300 via-teal-500 to-amber-500 shadow-[0_0_16px_rgba(16,185,129,0.55)] ring-emerald-300/50',
  amoled:
    'from-fuchsia-400 via-purple-600 to-black shadow-[0_0_18px_rgba(168,85,247,0.65)] ring-purple-400/60',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  lang,
  onToggleLang,
  theme,
  onCycleTheme,
}) => {
  const themeLabel = THEME_META[theme].label[lang];

  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-xl bg-black/55 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-12 flex items-center justify-between gap-2">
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

        {/* Right Controls: Language Toggle + Single 3D Cosmic Orb */}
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
            onClick={onCycleTheme}
            data-testid="cosmic-orb-btn"
            aria-label={`Change background theme (current: ${themeLabel})`}
            title={themeLabel}
            className="w-[38px] h-[38px] flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-amber-400 active:scale-90 transition-transform"
          >
            <span className="relative flex items-center justify-center w-7 h-7">
              <span
                className={`w-6 h-6 rounded-full bg-gradient-to-tr ring-1 ${ORB_STYLES[theme]} animate-orb-slow block relative overflow-hidden`}
              >
                <span className="absolute top-1 left-1 w-2 h-1 rounded-full bg-white/70 blur-[0.5px] -rotate-12" />
                <span className="absolute inset-0 rounded-full border border-white/25" />
              </span>
              <span
                className="absolute inset-0 rounded-full border border-white/20 scale-110 -rotate-12 pointer-events-none"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

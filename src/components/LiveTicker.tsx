import React from 'react';
import { UI_COPY } from '../data/schemes';
import { Language } from '../types';

interface LiveTickerProps {
  lang: Language;
}

export const LiveTicker: React.FC<LiveTickerProps> = ({ lang }) => {
  const message = UI_COPY.liveTicker[lang];

  return (
    <div
      role="region"
      aria-label={lang === 'hi' ? 'लाइव योजना स्थिति' : 'Live Scheme Status'}
      data-testid="live-scheme-ticker"
      className="w-full bg-amber-400/12 border-b border-amber-300/20 backdrop-blur-md overflow-hidden h-7 flex items-center"
    >
      <div className="max-w-6xl mx-auto w-full px-3 flex items-center gap-2 overflow-hidden">
        <span
          className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wide text-emerald-300 shrink-0"
          aria-hidden="true"
        >
          ●
        </span>
        <div className="flex-1 overflow-hidden relative">
          <div className="animate-ticker text-[11px] font-medium text-amber-100/95">
            <span className="pr-10">{message}</span>
            <span className="pr-10" aria-hidden="true">
              {message}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

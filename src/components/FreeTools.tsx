import React from 'react';
import { ExternalLink, FileText, LockKeyhole, Sparkles } from 'lucide-react';
import { FREE_TOOLS, UI_COPY } from '../data/schemes';
import { Language } from '../types';

interface FreeToolsProps {
  lang: Language;
}

const TOOL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  purepdf: FileText,
  'jobready-cv': Sparkles,
  'royal-vault': LockKeyhole,
};

export const FreeTools: React.FC<FreeToolsProps> = ({ lang }) => {
  return (
    <div className="space-y-3">
      {/* Compact Header Card */}
      <section className="rounded-2xl backdrop-blur-xl bg-white/[0.07] border border-white/12 p-3">
        <p className="text-[11px] font-medium text-amber-300">
          {lang === 'hi' ? 'RR Tech Labs वेब ऐप्स' : 'RR Tech Labs Suite'}
        </p>
        <h1 className="font-display text-[15px] font-bold text-white mt-0.5 leading-snug">
          {UI_COPY.toolsTitle[lang]}
        </h1>
        <p className="text-[12px] text-slate-300 mt-0.5 leading-relaxed">
          {UI_COPY.toolsSubtitle[lang]}
        </p>
      </section>

      {/* 3 Live App Launch Cards First */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {FREE_TOOLS.map((tool) => {
          const Icon = TOOL_ICONS[tool.id] || FileText;
          return (
            <article
              key={tool.id}
              className={`rounded-2xl backdrop-blur-xl bg-gradient-to-br ${tool.accentClass} border p-3 flex flex-col justify-between gap-2.5 shadow-lg`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-slate-200/85">
                    {tool.category[lang]}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-black/35 border border-white/15 flex items-center justify-center text-amber-200 shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <h2 className="font-display text-[15px] font-bold text-white mt-1 leading-snug">
                  {tool.name}
                </h2>
                <p className="text-[12px] text-slate-200/90 mt-1 leading-relaxed">
                  {tool.description[lang]}
                </p>
              </div>

              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>{lang === 'hi' ? `${tool.name} खोलें` : `Launch ${tool.name}`}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </article>
          );
        })}
      </div>

      {/* Clean, Isolated, Empty Adsterra 300x250 Display Ad Container Below Apps */}
      <section aria-label="Advertisement" className="flex flex-col items-center pt-1">
        <span className="text-[10px] font-medium text-slate-400 tracking-wide mb-1">
          {lang === 'hi' ? 'विज्ञापन (Advertisement)' : 'Advertisement'}
        </span>
        <div
          id="adsterra-banner-300x250"
          data-testid="adsterra-banner-300x250"
          className="w-[300px] h-[250px] rounded-xl border border-white/12 bg-black/25 overflow-hidden shrink-0"
        />
      </section>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ExternalLink, FileText, LockKeyhole, Sparkles } from 'lucide-react';
import { FREE_TOOLS, UI_COPY } from '../data/schemes';
import { FreeToolApp, Language } from '../types';

interface FreeToolsProps {
  lang: Language;
}

const TOOL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  purepdf: FileText,
  'jobready-cv': Sparkles,
  'royal-vault': LockKeyhole,
};

interface TiltToolCardProps {
  tool: FreeToolApp;
  index: number;
  lang: Language;
  shouldReduceMotion: boolean;
}

const TiltToolCard: React.FC<TiltToolCardProps> = ({
  tool,
  index,
  lang,
  shouldReduceMotion,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const springX = useSpring(mouseX, { stiffness: 280, damping: 24, mass: 0.6 });
  const springY = useSpring(mouseY, { stiffness: 280, damping: 24, mass: 0.6 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-7, 7]);
  const spotlightBackground = useMotionTemplate`radial-gradient(220px circle at ${glowX}% ${glowY}%, rgba(251, 191, 36, 0.16), transparent 72%)`;

  const Icon = TOOL_ICONS[tool.id] || FileText;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, nx)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, ny)));
    glowX.set(((e.clientX - rect.left) / rect.width) * 100);
    glowY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      data-testid={`tool-card-${tool.id}`}
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={
        shouldReduceMotion
          ? undefined
          : {
              y: -5,
              scale: 1.022,
              boxShadow:
                '0 24px 40px -12px rgba(0, 0, 0, 0.65), 0 0 24px rgba(251, 191, 36, 0.18)',
              transition: { type: 'spring', stiffness: 380, damping: 24 },
            }
      }
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 24,
        mass: 0.9,
        delay: shouldReduceMotion ? 0 : index * 0.08,
      }}
      style={
        shouldReduceMotion
          ? undefined
          : {
              rotateX,
              rotateY,
            }
      }
      className={`relative overflow-hidden rounded-2xl backdrop-blur-xl bg-gradient-to-br ${tool.accentClass} border hover:border-amber-300/50 p-3 flex flex-col justify-between gap-2.5 shadow-lg transition-colors will-change-transform [transform-style:preserve-3d]`}
    >
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
          style={{
            background: spotlightBackground,
            opacity: isHovered ? 1 : 0,
          }}
        />
      )}

      <div className="relative z-10">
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
        className="relative z-10 w-full h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors"
      >
        <span>{lang === 'hi' ? `${tool.name} खोलें` : `Launch ${tool.name}`}</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </a>
    </motion.article>
  );
};

export const FreeTools: React.FC<FreeToolsProps> = ({ lang }) => {
  const shouldReduceMotion = !!useReducedMotion();

  return (
    <div className="space-y-3">
      {/* Compact Header Card */}
      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="rounded-2xl backdrop-blur-xl bg-white/[0.07] border border-white/12 p-3"
      >
        <p className="text-[11px] font-medium text-amber-300">
          {lang === 'hi' ? 'RR Tech Labs वेब ऐप्स' : 'RR Tech Labs Suite'}
        </p>
        <h1 className="font-display text-[15px] font-bold text-white mt-0.5 leading-snug">
          {UI_COPY.toolsTitle[lang]}
        </h1>
        <p className="text-[12px] text-slate-300 mt-0.5 leading-relaxed">
          {UI_COPY.toolsSubtitle[lang]}
        </p>
      </motion.section>

      {/* 3 Live App Launch Cards First */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 [perspective:1000px]">
        {FREE_TOOLS.map((tool, index) => (
          <TiltToolCard
            key={tool.id}
            tool={tool}
            index={index}
            lang={lang}
            shouldReduceMotion={shouldReduceMotion}
          />
        ))}
      </div>

      {/* Clean, Isolated, Empty Adsterra 300x250 Display Ad Container Below Apps */}
      <section aria-label="Sponsored" className="flex flex-col items-center pt-2 pb-2">
        <span className="text-[10px] font-medium text-slate-400 tracking-wide">
          {lang === 'hi' ? 'प्रायोजित · Sponsored' : 'Sponsored'}
        </span>
        <div
          id="adsterra-banner-300x250"
          data-testid="adsterra-banner-300x250"
          className="w-[300px] min-h-[250px] my-4 mx-auto rounded-xl border border-white/12 bg-black/25 overflow-hidden shrink-0"
        />
      </section>
    </div>
  );
};

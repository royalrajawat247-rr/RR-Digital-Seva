import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SplashScreenProps {
  onDone: () => void;
}

const SERVICE_SUMMARY_LINES = [
  'UP & Central Scheme Guides',
  'PAN • Voter ID • Certificate Checklist',
  'RTO • Challan • Form Assistance Desk',
  'Independent Citizen Guide (Not a Govt Portal)',
] as const;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const shouldReduceMotion = useReducedMotion();
  const dismissedRef = useRef(false);

  const dismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    onDone();
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dismiss();
    }, 1200);

    return () => {
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
      event.preventDefault();
      dismiss();
    }
  };

  return (
    <motion.div
      data-testid="splash-screen"
      role="button"
      tabIndex={0}
      aria-label="Skip intro"
      onClick={dismiss}
      onKeyDown={handleKeyDown}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
      transition={{ duration: shouldReduceMotion ? 0.12 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-between px-5 select-none cursor-pointer overflow-hidden focus:outline-none"
    >
      {/* Subtle GPU-light radial aura behind emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.12) 0%, rgba(192, 132, 252, 0.08) 28%, rgba(0, 0, 0, 0) 62%)',
        }}
      />

      {/* Top spacer to keep emblem visually centered */}
      <div className="h-4 shrink-0" aria-hidden="true" />

      {/* Center Emblem, Title & Smoked-Glass Summary Box */}
      <div className="relative z-10 flex flex-col items-center gap-4 w-full max-w-sm text-center">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.1 }
              : { type: 'spring', stiffness: 320, damping: 24, mass: 0.9 }
          }
          className="rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/15 p-3 shadow-[0_0_48px_rgba(56,189,248,0.14),0_0_64px_rgba(192,132,252,0.12),inset_0_1px_0_rgba(255,255,255,0.12)]"
        >
          <img
            src="/splash-emblem.png"
            alt="RR Digital Seva emblem"
            width={128}
            height={128}
            className="w-28 h-28 sm:w-32 sm:h-32 object-contain block"
            draggable={false}
          />
        </motion.div>

        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: shouldReduceMotion ? 0 : 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[26px] sm:text-[32px] font-extrabold tracking-tight leading-tight rr-gradient-text"
        >
          RR Digital Seva
        </motion.h1>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: shouldReduceMotion ? 0 : 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="w-full rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/12 px-4 py-3 space-y-1.5 text-center shadow-[0_16px_40px_rgba(0,0,0,0.85)]"
        >
          {SERVICE_SUMMARY_LINES.map((line, index) => (
            <p
              key={line}
              className={
                index === SERVICE_SUMMARY_LINES.length - 1
                  ? 'text-[11px] font-medium text-amber-200/85 pt-1 border-t border-white/10 leading-snug'
                  : 'text-[12.5px] font-medium text-slate-200/95 leading-snug'
              }
            >
              {line}
            </p>
          ))}
        </motion.div>

        <p className="text-[10.5px] text-slate-500 tracking-wide">
          Tap anywhere to skip
        </p>
      </div>

      {/* Bottom Brand Footer pinned above safe-area-inset-bottom */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, delay: shouldReduceMotion ? 0 : 0.18 }}
        className="relative z-10 shrink-0 text-center"
      >
        <p className="font-display text-[13px] font-bold tracking-[0.14em] uppercase rr-gradient-text">
          RR Tech Labs
        </p>
      </motion.div>
    </motion.div>
  );
};

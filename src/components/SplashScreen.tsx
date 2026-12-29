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
      role="presentation"
      onClick={dismiss}
      onKeyDown={handleKeyDown}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
      transition={{ duration: shouldReduceMotion ? 0.12 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-between px-5 select-none overflow-hidden focus:outline-none"
    >
      {/* Subtle GPU-light radial aura behind emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 41%, rgba(56, 189, 248, 0.12) 0%, rgba(251, 191, 36, 0.06) 24%, rgba(0, 0, 0, 0) 58%)',
        }}
      />

      {/* Top spacer to keep emblem visually centered */}
      <div className="h-4 shrink-0" aria-hidden="true" />

      {/* Center Emblem (seamlessly blended on AMOLED #000000, zero inner border box), Title & Summary */}
      <div className="relative z-10 flex flex-col items-center gap-3.5 w-full max-w-sm text-center">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.1 }
              : { type: 'spring', stiffness: 300, damping: 24, mass: 0.9 }
          }
          className="flex items-center justify-center"
        >
          <img
            src="/splash-emblem.png"
            alt="RR Digital Seva emblem"
            width={168}
            height={168}
            className="w-36 h-36 sm:w-44 sm:h-44 object-contain block mix-blend-lighten select-none"
            style={{
              filter: 'drop-shadow(0 0 28px rgba(56, 189, 248, 0.18)) drop-shadow(0 8px 24px rgba(245, 197, 66, 0.14))',
            }}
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

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ClipboardCheck, Compass, HeartHandshake, Wrench } from 'lucide-react';
import { UI_COPY } from '../data/schemes';
import { Language, TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  lang: Language;
}

const TABS: Array<{ id: TabId; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'yojana', icon: Compass },
  { id: 'form', icon: ClipboardCheck },
  { id: 'tools', icon: Wrench },
  { id: 'support', icon: HeartHandshake },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab, lang }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 h-[54px] backdrop-blur-xl bg-black/80 border-t border-white/10"
    >
      <div className="max-w-2xl mx-auto h-full grid grid-cols-4 items-center px-1">
        {TABS.map(({ id, icon: Icon }) => {
          const isActive = activeTab === id;
          const label = UI_COPY.nav[id][lang];
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative h-[42px] mx-0.5 rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isActive ? 'text-white' : 'text-slate-300/75 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : 'bottom-nav-indicator'}
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  aria-hidden="true"
                  className="rr-nav-pill-active absolute inset-0 rounded-xl pointer-events-none"
                />
              )}
              <Icon
                className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                  isActive ? '-translate-y-0.5 scale-105 text-sky-200' : ''
                }`}
              />
              <span
                className={`relative z-10 text-[10px] tracking-tight whitespace-nowrap truncate max-w-full ${
                  isActive ? 'font-bold text-white' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

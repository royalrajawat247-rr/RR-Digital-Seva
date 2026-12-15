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
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 px-1 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isActive ? 'text-amber-300' : 'text-slate-300/75 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : 'bottom-nav-indicator'}
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                />
              )}
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap truncate max-w-full">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

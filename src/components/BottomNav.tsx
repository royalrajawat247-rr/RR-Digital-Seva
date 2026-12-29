import React from 'react';
import { useReducedMotion } from 'motion/react';
import { UI_COPY } from '../data/schemes';
import { Language, TabId } from '../types';
import { Emblem3DId, NavAndSupportEmblem3D } from './NavAndSupportEmblem3D';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  lang: Language;
}

const TABS: Array<{ id: TabId; emblemId: Emblem3DId }> = [
  { id: 'yojana', emblemId: 'nav-yojana' },
  { id: 'form', emblemId: 'nav-form' },
  { id: 'tools', emblemId: 'nav-tools' },
  { id: 'support', emblemId: 'nav-support' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab, lang }) => {
  const shouldReduceMotion = useReducedMotion();
  const activeIndex = Math.max(
    0,
    TABS.findIndex((tab) => tab.id === activeTab)
  );

  return (
    <nav
      aria-label="Primary navigation"
      data-testid="bottom-nav"
      className="fixed bottom-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-xl border-t border-white/10"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="max-w-2xl mx-auto relative h-[64px] px-1">
        {/* Sliding minimal glowing dot + shallow SVG concave dip along top rim */}
        <div
          aria-hidden="true"
          data-testid="bottom-nav-notch"
          className="pointer-events-none absolute top-0 left-1 right-1 h-3 overflow-visible"
        >
          <div
            className="w-1/4 h-full flex flex-col items-center will-change-transform"
            style={{
              transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              transition: shouldReduceMotion
                ? 'none'
                : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Subtle shallow SVG dip + glowing multi-color dot notch */}
            <svg viewBox="0 0 88 10" className="w-[70px] h-[9px] block overflow-visible">
              <defs>
                <linearGradient id="rr-notch-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="35%" stopColor="#C084FC" />
                  <stop offset="68%" stopColor="#FB923C" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>
              <path
                d="M4,1 C22,1 28,5.5 44,5.5 C60,5.5 66,1 84,1"
                fill="none"
                stroke="url(#rr-notch-grad)"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.9"
              />
              <circle
                cx="44"
                cy="2.6"
                r="2.6"
                fill="url(#rr-notch-grad)"
              />
            </svg>
            <span
              className="-mt-[6px] w-6 h-1.5 rounded-full blur-[4px] opacity-80"
              style={{
                background:
                  'linear-gradient(90deg, #38BDF8 0%, #C084FC 35%, #FB923C 68%, #34D399 100%)',
              }}
            />
          </div>
        </div>

        <div className="h-full pt-1.5 grid grid-cols-4 items-center">
          {TABS.map(({ id, emblemId }) => {
            const isActive = activeTab === id;
            const label = UI_COPY.nav[id][lang];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`nav-tab-${id}`}
                className={`relative h-[52px] mx-0.5 rounded-xl flex flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isActive ? 'text-white' : 'text-slate-300/80 hover:text-white'
                }`}
              >
                <span
                  className={`transition-transform ${
                    shouldReduceMotion
                      ? 'duration-100'
                      : 'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  } ${isActive ? '-translate-y-0.5 scale-105' : 'opacity-85 hover:opacity-100'}`}
                >
                  <NavAndSupportEmblem3D emblemId={emblemId} size="nav" active={isActive} />
                </span>
                <span
                  className={`text-[10px] tracking-tight whitespace-nowrap truncate max-w-full leading-none ${
                    isActive ? 'font-bold text-white' : 'font-medium'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

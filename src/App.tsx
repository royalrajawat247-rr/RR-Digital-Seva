import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BottomNav } from './components/BottomNav';
import { FormAssist } from './components/FormAssist';
import { FreeTools } from './components/FreeTools';
import { LiveBackground } from './components/LiveBackground';
import { LiveTicker } from './components/LiveTicker';
import { MagicTapRipple } from './components/MagicTapRipple';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SplashScreen } from './components/SplashScreen';
import { SupportTab } from './components/SupportTab';
import { TopHeader } from './components/TopHeader';
import { YojanaHub } from './components/YojanaHub';
import { AppPreferences, Language, TabId, ThemeId } from './types';
import {
  loadPreferences,
  savePreferences,
  triggerHaptic,
} from './utils/citizenHubStorage';
import { cycleTheme } from './utils/logic';

const LANG_KEY = 'rr_lang_v1';
const THEME_KEY = 'rr_theme_v1';
const TAB_ORDER: TabId[] = ['yojana', 'form', 'tools', 'support'];

export default function App() {
  const shouldReduceMotion = useReducedMotion();

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'cosmic' || saved === 'leaves' || saved === 'amoled') return saved;
      return 'cosmic';
    } catch {
      return 'cosmic';
    }
  });

  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());

  const [{ activeTab, direction }, setTabState] = useState<{
    activeTab: TabId;
    direction: number;
  }>({ activeTab: 'yojana', direction: 1 });
  const [formHint, setFormHint] = useState<string | undefined>(undefined);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    savePreferences(preferences);
    document.documentElement.classList.toggle('senior-text-mode', preferences.seniorLargeText);
  }, [preferences]);

  const handleToggleLang = () => {
    triggerHaptic(preferences.hapticFeedback);
    setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const handleCycleTheme = () => {
    triggerHaptic(preferences.hapticFeedback);
    setTheme((prev) => cycleTheme(prev));
  };

  const navigateToTab = (nextTab: TabId) => {
    triggerHaptic(preferences.hapticFeedback);
    setTabState((prev) => {
      if (prev.activeTab === nextTab) return prev;
      const prevIdx = TAB_ORDER.indexOf(prev.activeTab);
      const nextIdx = TAB_ORDER.indexOf(nextTab);
      return {
        activeTab: nextTab,
        direction: nextIdx >= prevIdx ? 1 : -1,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestFormHelp = (schemeTitle: string) => {
    setFormHint(schemeTitle);
    navigateToTab('form');
  };

  const handleSelectTab = (tab: TabId) => {
    navigateToTab(tab);
  };

  return (
    <div
      data-testid="app-shell"
      className="min-h-dvh w-full flex flex-col relative overflow-x-hidden bg-transparent text-slate-100"
    >
      <LiveBackground theme={theme} />
      <MagicTapRipple />

      <div className="relative z-10 min-h-dvh w-full flex flex-col">
        <AnimatePresence>
          {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
        </AnimatePresence>

        <TopHeader
          lang={lang}
          onToggleLang={handleToggleLang}
          theme={theme}
          onCycleTheme={handleCycleTheme}
        />

        <LiveTicker lang={lang} />

        <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-5 lg:px-8 pt-2.5 pb-20 overflow-x-hidden">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={activeTab}
              custom={direction}
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, x: direction * 20 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, x: direction * -20 }
              }
              transition={{
                duration: shouldReduceMotion ? 0 : 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {activeTab === 'yojana' && (
                <YojanaHub lang={lang} onRequestFormHelp={handleRequestFormHelp} />
              )}
              {activeTab === 'form' && (
                <FormAssist
                  lang={lang}
                  initialServiceHint={formHint}
                  hapticEnabled={preferences.hapticFeedback}
                />
              )}
              {activeTab === 'tools' && <FreeTools lang={lang} />}
              {activeTab === 'support' && (
                <SupportTab
                  lang={lang}
                  preferences={preferences}
                  onUpdatePreferences={setPreferences}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <OfflineIndicator lang={lang} />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} lang={lang} />
      </div>
    </div>
  );
}

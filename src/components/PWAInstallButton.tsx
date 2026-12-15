import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, MoreVertical, Smartphone, Sparkles, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';

interface PWAInstallButtonProps {
  lang: Language;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  const handleInstallClick = async () => {
    if (isInstallable && !isInstalled) {
      const outcome = await install();
      if (outcome !== 'unavailable') {
        return;
      }
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        data-testid="pwa-install-btn"
        className="relative overflow-hidden w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-purple-400 hover:brightness-110 active:scale-[0.99] text-slate-950 font-bold text-[12px] flex items-center justify-center gap-1.5 transition-all shadow-[0_0_20px_rgba(251,191,36,0.45),0_0_28px_rgba(168,85,247,0.3)] border border-amber-200/80"
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">
          {lang === 'hi'
            ? 'RR Digital Seva ऐप इंस्टॉल करें (ऑफ़लाइन मोड)'
            : 'Install RR Digital Seva App (Offline Mode)'}
        </span>
        <Sparkles className="w-3.5 h-3.5 shrink-0 text-purple-900" aria-hidden="true" />
      </button>

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3"
        >
          <div className="w-full max-w-sm rounded-2xl bg-slate-950 border border-amber-300/30 p-3.5 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 id="install-guide-title" className="font-display text-[15px] font-bold text-white leading-snug">
                  {lang === 'hi'
                    ? 'RR Digital Seva ऐप इंस्टॉल करें'
                    : 'Install RR Digital Seva App'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="w-[34px] h-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInstalled && (
              <div className="mt-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-2 flex items-center gap-2 text-[11px] text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? 'यह ऐप आपके डिवाइस पर पहले से इंस्टॉल है — या नीचे दिए 2 चरण अपनाएं।'
                    : 'App already installed on your device — or follow these 2 steps below:'}
                </span>
              </div>
            )}

            <ol className="mt-3 space-y-2 text-[12px] text-slate-200">
              <li className="rounded-xl bg-white/[0.06] border border-white/10 p-2.5 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span className="leading-snug">
                  {isIOS
                    ? lang === 'hi'
                      ? 'Safari ब्राउज़र में नीचे Share बटन दबाएं।'
                      : 'Tap the Share icon in your browser toolbar.'
                    : lang === 'hi'
                      ? 'अपने ब्राउज़र का मेनू ⋮ (ऊपर दाईं ओर) दबाएं।'
                      : 'Tap browser menu ⋮ in the top-right corner.'}
                </span>
                {!isIOS && (
                  <MoreVertical className="w-4 h-4 text-amber-300 shrink-0 ml-auto mt-0.5" aria-hidden="true" />
                )}
              </li>

              <li className="rounded-xl bg-white/[0.06] border border-white/10 p-2.5 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span className="leading-snug">
                  {lang === 'hi'
                    ? '"Install App / Add to Home Screen" पर टैप करें।'
                    : 'Tap "Install App / Add to Home Screen".'}
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-3.5 w-full h-[38px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-[12px] transition-colors"
            >
              {lang === 'hi' ? 'ठीक है' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

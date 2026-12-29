import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Language } from '../types';

interface OfflineIndicatorProps {
  lang: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[70px] left-4 right-4 sm:left-auto sm:right-6 sm:w-auto z-40 flex items-center gap-2 rounded-xl bg-black/90 border border-amber-400/40 text-amber-200 px-3.5 py-2 text-xs font-semibold shadow-[0_12px_32px_rgba(0,0,0,0.9)] backdrop-blur-xl"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-300" aria-hidden="true" />
      <span>
        {lang === 'hi'
          ? 'ऑफ़लाइन मोड — सहेजी गई योजना जानकारी उपलब्ध है।'
          : 'Offline Mode — Cached scheme guides are available.'}
      </span>
    </div>
  );
};

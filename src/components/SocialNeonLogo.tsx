import React from 'react';

interface SocialNeonLogoProps {
  network: 'instagram' | 'telegram' | 'whatsapp';
  className?: string;
}

export const SocialNeonLogo: React.FC<SocialNeonLogoProps> = ({ network, className = '' }) => {
  if (network === 'instagram') {
    return (
      <div
        aria-hidden="true"
        className={`w-11 h-11 rounded-[13px] bg-gradient-to-tr from-[#f59e0b]/25 via-[#ec4899]/35 to-[#9333ea]/40 border border-pink-400/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(236,72,153,0.42),inset_0_1px_1px_rgba(255,255,255,0.28)] ${className}`}
      >
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none">
          <defs>
            <linearGradient id="ig-neon-grad" x1="0" y1="28" x2="28" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#fe2c55" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
          <rect x="3.5" y="3.5" width="21" height="21" rx="6" stroke="url(#ig-neon-grad)" strokeWidth="2.4" />
          <circle cx="14" cy="14" r="4.8" stroke="url(#ig-neon-grad)" strokeWidth="2.3" />
          <circle cx="19.6" cy="8.4" r="1.4" fill="#fde047" />
        </svg>
      </div>
    );
  }

  if (network === 'telegram') {
    return (
      <div
        aria-hidden="true"
        className={`w-11 h-11 rounded-[13px] bg-gradient-to-tr from-sky-600/35 via-cyan-500/25 to-blue-700/40 border border-sky-400/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(56,189,248,0.42),inset_0_1px_1px_rgba(255,255,255,0.28)] ${className}`}
      >
        <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none">
          <defs>
            <linearGradient id="tg-neon-grad" x1="4" y1="24" x2="24" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <path
            d="M24.2 5.4L3.8 13.3C2.7 13.7 2.7 15.2 3.8 15.6L9.1 17.3L20.5 9.8C21 9.5 21.4 10.1 21 10.5L11.8 19.1L11.5 23.6C12 23.6 12.2 23.4 12.5 23.1L15.1 20.6L20.4 24.5C21.4 25 22.1 24.8 22.3 23.6L25.6 7C25.9 5.7 25.1 5.1 24.2 5.4Z"
            fill="url(#tg-neon-grad)"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`w-11 h-11 rounded-[13px] bg-gradient-to-tr from-emerald-600/35 via-green-500/25 to-teal-500/40 border border-emerald-400/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(52,211,153,0.42),inset_0_1px_1px_rgba(255,255,255,0.28)] ${className}`}
    >
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none">
        <path
          d="M14 3.5C8.2 3.5 3.5 8.1 3.5 13.8C3.5 15.8 4.1 17.7 5.2 19.3L3.8 24.5L9.2 23.1C10.7 23.9 12.3 24.3 14 24.3C19.8 24.3 24.5 19.7 24.5 14C24.5 8.2 19.8 3.5 14 3.5Z"
          stroke="#6ee7b7"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M10.8 9.9C10.5 9.2 10.2 9.2 9.9 9.2H9.3C9 9.2 8.6 9.3 8.3 9.7C7.9 10.1 7.2 10.8 7.2 12.3C7.2 13.8 8.3 15.3 8.5 15.5C8.7 15.8 10.6 18.8 13.6 20C16 21 16.5 20.8 17 20.7C17.5 20.6 18.6 20 18.8 19.4C19.1 18.8 19.1 18.2 19 18.1C18.9 18 18.7 17.9 18.3 17.7C17.9 17.5 16.2 16.7 15.9 16.6C15.6 16.5 15.4 16.4 15.2 16.7C15 17 14.4 17.7 14.2 17.9C14 18.1 13.8 18.2 13.4 18C13 17.8 11.9 17.4 10.6 16.2C9.6 15.3 9 14.2 8.8 13.8C8.6 13.4 8.8 13.2 9 13C9.2 12.8 9.4 12.6 9.6 12.4C9.8 12.2 9.8 12 9.9 11.8C10 11.6 10 11.4 9.9 11.2L10.8 9.9Z"
          fill="#a7f3d0"
        />
      </svg>
    </div>
  );
};

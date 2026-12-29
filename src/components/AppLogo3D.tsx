import React from 'react';

export type AppLogoId =
  | 'jobready-cv'
  | 'purepdf'
  | 'royal-vault'
  | 'rr-digital-seva'
  | 'stylish-fonts'
  | 'billbook-gst';

interface AppLogo3DProps {
  appId: AppLogoId | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-11 h-11 rounded-[12px]',
  md: 'w-14 h-14 rounded-[15px]',
  lg: 'w-16 h-16 rounded-[18px]',
};

/**
 * Glossy, realistic 3D photo-style app logos rendered with layered SVG
 * lighting, bevelled glass reflections, and metallic depth on Pure AMOLED Black.
 */
export const AppLogo3D: React.FC<AppLogo3DProps> = ({
  appId,
  size = 'md',
  className = '',
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const boxClass = `${SIZE_MAP[size]} shrink-0 overflow-hidden relative bg-black border border-white/15 shadow-[0_10px_24px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.22)] ${className}`;

  if (appId === 'jobready-cv') {
    return (
      <div className={boxClass} aria-hidden="true">
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <defs>
            <radialGradient id={`jr-bg-${uid}`} cx="30%" cy="18%" r="90%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="55%" stopColor="#07090f" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <linearGradient id={`jr-sheet-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="45%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id={`jr-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="40%" stopColor="#f59e0b" />
              <stop offset="78%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
            <linearGradient id={`jr-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
              <stop offset="48%" stopColor="#ffffff" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id={`jr-shadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.85" />
            </filter>
          </defs>
          <rect width="80" height="80" rx="18" fill={`url(#jr-bg-${uid})`} />
          <ellipse cx="40" cy="68" rx="24" ry="6" fill="#f59e0b" opacity="0.24" />
          {/* Back shadowed sheet */}
          <rect
            x="22"
            y="16"
            width="36"
            height="48"
            rx="5"
            transform="rotate(-7 40 40)"
            fill="#334155"
            opacity="0.7"
            stroke="#94a3b8"
            strokeOpacity="0.35"
            strokeWidth="0.8"
          />
          {/* Main metallic CV document */}
          <g filter={`url(#jr-shadow-${uid})`}>
            <rect
              x="20"
              y="14"
              width="36"
              height="49"
              rx="5"
              fill={`url(#jr-sheet-${uid})`}
              stroke="#ffffff"
              strokeOpacity="0.65"
              strokeWidth="0.9"
            />
            {/* Top header bar */}
            <rect x="25" y="20" width="11" height="11" rx="3" fill="#0f172a" />
            <circle cx="30.5" cy="24" r="2.2" fill={`url(#jr-gold-${uid})`} />
            <path d="M27.3 29.3c.6-1.8 5.8-1.8 6.4 0" fill={`url(#jr-gold-${uid})`} />
            <rect x="39" y="22" width="12" height="2.4" rx="1.2" fill="#0f172a" />
            <rect x="39" y="26.8" width="9" height="1.9" rx="0.95" fill="#475569" />
            {/* Content lines */}
            <rect x="25" y="36" width="26" height="2.1" rx="1" fill="#1e293b" opacity="0.85" />
            <rect x="25" y="41" width="22" height="2" rx="1" fill="#334155" opacity="0.7" />
            <rect x="25" y="46" width="18" height="2" rx="1" fill="#334155" opacity="0.6" />
            <rect x="25" y="52.5" width="14" height="5" rx="2.5" fill="#0f172a" />
            <rect x="27.5" y="54.2" width="9" height="1.6" rx="0.8" fill="#fbbf24" />
          </g>
          {/* 3D Gold Fountain Nib Emblem */}
          <g transform="translate(46, 36) rotate(28)" filter={`url(#jr-shadow-${uid})`}>
            <rect x="-4.5" y="-14" width="9" height="13" rx="2" fill="#1e293b" stroke="#fbbf24" strokeWidth="0.9" />
            <rect x="-5.5" y="-2" width="11" height="3.2" rx="1" fill={`url(#jr-gold-${uid})`} />
            <path d="M-5.2 1 L5.2 1 L8.5 14 L0 26 L-8.5 14 Z" fill={`url(#jr-gold-${uid})`} stroke="#fef9c3" strokeWidth="0.7" />
            <line x1="0" y1="10" x2="0" y2="25" stroke="#451a03" strokeWidth="1.2" />
            <circle cx="0" cy="10" r="2" fill="#451a03" />
          </g>
          <path d="M0 0 H80 V34 Q40 46 0 30 Z" fill={`url(#jr-sheen-${uid})`} />
        </svg>
      </div>
    );
  }

  if (appId === 'purepdf') {
    return (
      <div className={boxClass} aria-hidden="true">
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <defs>
            <radialGradient id={`pp-bg-${uid}`} cx="50%" cy="22%" r="85%">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="52%" stopColor="#021410" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <linearGradient id={`pp-glass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#a7f3d0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#065f46" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id={`pp-laser-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
              <stop offset="20%" stopColor="#6ee7b7" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="80%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`pp-glow-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`pp-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="18" fill={`url(#pp-bg-${uid})`} />
          <ellipse cx="40" cy="64" rx="26" ry="7" fill="#10b981" opacity="0.3" />
          {/* Scanner corners */}
          <path d="M13 24 V15 H22 M58 15 H67 V24 M13 56 V65 H22 M58 65 H67 V56" fill="none" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* 3D Glass Sheet */}
          <path
            d="M23 16 H46 L57 27 V62 Q57 65 54 65 H23 Q20 65 20 62 V19 Q20 16 23 16 Z"
            fill={`url(#pp-glass-${uid})`}
            stroke="#a7f3d0"
            strokeOpacity="0.8"
            strokeWidth="1.1"
          />
          <path d="M46 16 V24 Q46 27 49 27 H57 Z" fill="#064e3b" opacity="0.5" />
          {/* Document lines */}
          <rect x="26" y="25" width="15" height="2.4" rx="1.2" fill="#064e3b" opacity="0.7" />
          <rect x="26" y="31" width="23" height="2" rx="1" fill="#064e3b" opacity="0.55" />
          <rect x="26" y="36" width="19" height="2" rx="1" fill="#064e3b" opacity="0.45" />
          <rect x="26" y="51" width="16" height="8" rx="2.5" fill="#022c22" stroke="#34d399" strokeWidth="0.9" />
          <text x="34" y="57.2" textAnchor="middle" fill="#a7f3d0" fontSize="6.2" fontWeight="800" fontFamily="system-ui, sans-serif">
            PDF
          </text>
          {/* Emerald Laser Beam Curtain */}
          <rect x="10" y="42" width="60" height="14" fill={`url(#pp-glow-${uid})`} />
          <rect x="8" y="40.5" width="64" height="3.2" rx="1.6" fill={`url(#pp-laser-${uid})`} />
          <rect x="14" y="41.4" width="52" height="1.2" rx="0.6" fill="#ffffff" opacity="0.95" />
          <path d="M0 0 H80 V30 Q40 42 0 26 Z" fill={`url(#pp-sheen-${uid})`} />
        </svg>
      </div>
    );
  }

  if (appId === 'royal-vault') {
    return (
      <div className={boxClass} aria-hidden="true">
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <defs>
            <radialGradient id={`rv-bg-${uid}`} cx="32%" cy="18%" r="88%">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="50%" stopColor="#0f0a1e" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <linearGradient id={`rv-metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="28%" stopColor="#64748b" />
              <stop offset="62%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id={`rv-dial-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="48%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#e9d5ff" />
            </linearGradient>
            <linearGradient id={`rv-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="48%" stopColor="#ffffff" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="18" fill={`url(#rv-bg-${uid})`} />
          {/* Brushed-titanium vault frame */}
          <rect x="11" y="11" width="58" height="58" rx="14" fill={`url(#rv-metal-${uid})`} stroke="#f8fafc" strokeOpacity="0.55" strokeWidth="1.2" />
          <rect x="16" y="16" width="48" height="48" rx="10" fill="#090910" stroke="#475569" strokeWidth="1.2" />
          {/* Vault Dial Ring */}
          <circle cx="34" cy="40" r="15" fill={`url(#rv-metal-${uid})`} stroke="#d8b4fe" strokeWidth="1.1" />
          <circle cx="34" cy="40" r="10.8" fill="#0f0a1d" stroke="#a855f7" strokeWidth="1.3" />
          <circle cx="34" cy="40" r="6" fill={`url(#rv-dial-${uid})`} />
          {/* Dial spokes */}
          <g stroke="#f3e8ff" strokeWidth="1.6" strokeLinecap="round">
            <line x1="34" y1="31" x2="34" y2="34" />
            <line x1="34" y1="46" x2="34" y2="49" />
            <line x1="25" y1="40" x2="28" y2="40" />
            <line x1="40" y1="40" x2="43" y2="40" />
          </g>
          {/* Glass keypad column */}
          <rect x="51" y="21" width="9" height="38" rx="3" fill="#1e1b4b" stroke="#c084fc" strokeOpacity="0.45" strokeWidth="0.8" />
          <rect x="53" y="24" width="5" height="4" rx="1" fill="#38bdf8" opacity="0.85" />
          <rect x="53" y="30" width="5" height="4" rx="1" fill="#e2e8f0" opacity="0.7" />
          <rect x="53" y="36" width="5" height="4" rx="1" fill="#e2e8f0" opacity="0.7" />
          <rect x="53" y="42" width="5" height="4" rx="1" fill="#e2e8f0" opacity="0.7" />
          <rect x="53" y="48" width="5" height="8" rx="1.2" fill="#c084fc" />
          {/* Hinge bolts */}
          <circle cx="15" cy="24" r="1.7" fill="#cbd5e1" />
          <circle cx="15" cy="56" r="1.7" fill="#cbd5e1" />
          <path d="M0 0 H80 V32 Q40 44 0 28 Z" fill={`url(#rv-sheen-${uid})`} />
        </svg>
      </div>
    );
  }

  if (appId === 'rr-digital-seva') {
    return (
      <div className={boxClass} aria-hidden="true">
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <defs>
            <radialGradient id={`seva-bg-${uid}`} cx="50%" cy="22%" r="88%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="50%" stopColor="#120902" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <linearGradient id={`seva-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="32%" stopColor="#fbbf24" />
              <stop offset="66%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
            <linearGradient id={`seva-shield-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1f2937" />
              <stop offset="55%" stopColor="#09090d" />
              <stop offset="100%" stopColor="#000000" />
            </linearGradient>
            <linearGradient id={`seva-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
              <stop offset="46%" stopColor="#ffffff" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="18" fill={`url(#seva-bg-${uid})`} />
          <ellipse cx="40" cy="64" rx="22" ry="6" fill="#f59e0b" opacity="0.36" />
          {/* 3D Brushed-Gold Shield */}
          <path
            d="M40 9 L64 19 V40 C64 55 52.5 64.5 40 70 C27.5 64.5 16 55 16 40 V19 Z"
            fill={`url(#seva-gold-${uid})`}
            stroke="#fef3c7"
            strokeWidth="1"
          />
          <path
            d="M40 13.5 L59.5 21.8 V39.5 C59.5 52 50 60.2 40 65 C30 60.2 20.5 52 20.5 39.5 V21.8 Z"
            fill={`url(#seva-shield-${uid})`}
            stroke="#f59e0b"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
          {/* Royal Crown */}
          <path
            d="M27 39 L29.5 25 L35.5 32 L40 22.5 L44.5 32 L50.5 25 L53 39 Z"
            fill={`url(#seva-gold-${uid})`}
            stroke="#fef9c3"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <rect x="27" y="40.5" width="26" height="4.2" rx="1.6" fill={`url(#seva-gold-${uid})`} />
          <circle cx="40" cy="22" r="2.2" fill="#fef08a" />
          <circle cx="29.5" cy="24.5" r="1.8" fill="#fef08a" />
          <circle cx="50.5" cy="24.5" r="1.8" fill="#fef08a" />
          {/* RR Monogram */}
          <text
            x="40"
            y="57.5"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="12.5"
            fontWeight="900"
            letterSpacing="0.8"
            fontFamily="system-ui, sans-serif"
          >
            RR
          </text>
          <path d="M0 0 H80 V30 Q40 42 0 26 Z" fill={`url(#seva-sheen-${uid})`} />
        </svg>
      </div>
    );
  }

  if (appId === 'stylish-fonts') {
    return (
      <div className={boxClass} aria-hidden="true">
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <defs>
            <radialGradient id={`sf-bg-${uid}`} cx="30%" cy="20%" r="90%">
              <stop offset="0%" stopColor="#3b0764" />
              <stop offset="50%" stopColor="#0e0521" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <linearGradient id={`sf-neon-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="40%" stopColor="#c084fc" />
              <stop offset="72%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
            <linearGradient id={`sf-chrome-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#c4b5fd" />
              <stop offset="52%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
            <linearGradient id={`sf-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="18" fill={`url(#sf-bg-${uid})`} />
          <circle cx="40" cy="40" r="24" fill="none" stroke={`url(#sf-neon-${uid})`} strokeWidth="2.5" opacity="0.85" />
          <circle cx="40" cy="40" r="20" fill="#090312" opacity="0.92" />
          {/* Neon-chrome Calligraphy "A" + Sparkle */}
          <text
            x="38"
            y="52"
            textAnchor="middle"
            fill={`url(#sf-chrome-${uid})`}
            fontSize="36"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            A
          </text>
          {/* Floating neon swoosh */}
          <path d="M18 57 Q40 48 62 55" fill="none" stroke={`url(#sf-neon-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
          {/* Sparkle stars */}
          <path d="M58 17 L59.8 22.2 L65 24 L59.8 25.8 L58 31 L56.2 25.8 L51 24 L56.2 22.2 Z" fill="#fef08a" />
          <circle cx="21" cy="24" r="2.2" fill="#38bdf8" />
          <path d="M0 0 H80 V30 Q40 42 0 26 Z" fill={`url(#sf-sheen-${uid})`} />
        </svg>
      </div>
    );
  }

  // billbook-gst: realistic 3D leather-and-gold ledger book emblem
  return (
    <div className={boxClass} aria-hidden="true">
      <svg viewBox="0 0 80 80" className="w-full h-full block">
        <defs>
          <radialGradient id={`bb-bg-${uid}`} cx="35%" cy="20%" r="88%">
            <stop offset="0%" stopColor="#431407" />
            <stop offset="52%" stopColor="#120603" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>
          <linearGradient id={`bb-leather-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9a3412" />
            <stop offset="48%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#431407" />
          </linearGradient>
          <linearGradient id={`bb-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="42%" stopColor="#f59e0b" />
            <stop offset="80%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
          <linearGradient id={`bb-sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="46%" stopColor="#ffffff" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="80" height="80" rx="18" fill={`url(#bb-bg-${uid})`} />
        <ellipse cx="40" cy="67" rx="24" ry="6" fill="#f59e0b" opacity="0.28" />
        {/* Ledger Pages Stack */}
        <rect x="20" y="15" width="42" height="52" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="0.9" />
        <rect x="19" y="14" width="41" height="51" rx="4" fill="#fffbeb" />
        {/* Leather Front Cover */}
        <rect x="16" y="13" width="41" height="51" rx="5" fill={`url(#bb-leather-${uid})`} stroke={`url(#bb-gold-${uid})`} strokeWidth="1.2" />
        {/* Stitched Spine */}
        <rect x="16" y="13" width="8.5" height="51" rx="3" fill="#431407" stroke="#fbbf24" strokeOpacity="0.55" strokeWidth="0.8" />
        <line x1="20.2" y1="18" x2="20.2" y2="59" stroke="#fde68a" strokeWidth="0.9" strokeDasharray="2.5 2.5" opacity="0.7" />
        {/* Gold Corner Protectors */}
        <path d="M50 13 H57 V20" fill="none" stroke={`url(#bb-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M50 64 H57 V57" fill="none" stroke={`url(#bb-gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
        {/* Gold Rupee Emblem & GST Plate */}
        <circle cx="41" cy="34" r="10.5" fill="#2a0d05" stroke={`url(#bb-gold-${uid})`} strokeWidth="1.4" />
        <text x="41" y="39" textAnchor="middle" fill="#fef08a" fontSize="14.5" fontWeight="900" fontFamily="system-ui, sans-serif">
          ₹
        </text>
        <rect x="30" y="49" width="22" height="7" rx="2.5" fill={`url(#bb-gold-${uid})`} />
        <text x="41" y="54.2" textAnchor="middle" fill="#451a03" fontSize="5.4" fontWeight="900" letterSpacing="0.5" fontFamily="system-ui, sans-serif">
          GST
        </text>
        {/* Ribbon bookmark */}
        <path d="M47 64 V71 L49.5 68.5 L52 71 V64 Z" fill="#10b981" />
        <path d="M0 0 H80 V30 Q40 42 0 26 Z" fill={`url(#bb-sheen-${uid})`} />
      </svg>
    </div>
  );
};

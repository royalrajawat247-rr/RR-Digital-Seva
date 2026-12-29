import React from 'react';

export type Emblem3DId =
  | 'nav-yojana'
  | 'nav-form'
  | 'nav-tools'
  | 'nav-support'
  | 'support-prefs'
  | 'support-haptic'
  | 'support-senior'
  | 'support-whatsapp'
  | 'support-tracker'
  | 'support-desk'
  | 'support-mail-gold'
  | 'support-ticket'
  | 'support-ticket-gold'
  | 'support-social'
  | 'support-ecosystem'
  | 'trust-hub'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'data-safety'
  | 'about'
  | 'support'
  | 'faq-docs'
  | 'faq-storage'
  | 'faq-install';

interface EmblemPalette {
  bgTop: string;
  bgBottom: string;
  rim: string;
  glow: string;
  primaryStart: string;
  primaryMid: string;
  primaryEnd: string;
  accentStart: string;
  accentEnd: string;
}

const PALETTES: Record<Emblem3DId, EmblemPalette> = {
  'nav-yojana': {
    bgTop: '#172536',
    bgBottom: '#04060c',
    rim: 'rgba(56, 189, 248, 0.55)',
    glow: '#38BDF8',
    primaryStart: '#FEF08A',
    primaryMid: '#F59E0B',
    primaryEnd: '#B45309',
    accentStart: '#7DD3FC',
    accentEnd: '#0284C7',
  },
  'nav-form': {
    bgTop: '#0d2621',
    bgBottom: '#030807',
    rim: 'rgba(52, 211, 153, 0.55)',
    glow: '#34D399',
    primaryStart: '#6EE7B7',
    primaryMid: '#10B981',
    primaryEnd: '#047857',
    accentStart: '#FDE68A',
    accentEnd: '#EA580C',
  },
  'nav-tools': {
    bgTop: '#23163b',
    bgBottom: '#06040d',
    rim: 'rgba(192, 132, 252, 0.55)',
    glow: '#C084FC',
    primaryStart: '#E9D5FF',
    primaryMid: '#A855F7',
    primaryEnd: '#6D28D9',
    accentStart: '#7DD3FC',
    accentEnd: '#2563EB',
  },
  'nav-support': {
    bgTop: '#2d1624',
    bgBottom: '#080408',
    rim: 'rgba(251, 146, 60, 0.55)',
    glow: '#FB923C',
    primaryStart: '#FDBA74',
    primaryMid: '#F97316',
    primaryEnd: '#BE185D',
    accentStart: '#6EE7B7',
    accentEnd: '#059669',
  },
  'support-prefs': {
    bgTop: '#281d14',
    bgBottom: '#070503',
    rim: 'rgba(251, 146, 60, 0.5)',
    glow: '#FB923C',
    primaryStart: '#FDE68A',
    primaryMid: '#FB923C',
    primaryEnd: '#C2410C',
    accentStart: '#7DD3FC',
    accentEnd: '#0284C7',
  },
  'support-haptic': {
    bgTop: '#231538',
    bgBottom: '#07040c',
    rim: 'rgba(192, 132, 252, 0.5)',
    glow: '#C084FC',
    primaryStart: '#F0ABFC',
    primaryMid: '#C084FC',
    primaryEnd: '#7E22CE',
    accentStart: '#38BDF8',
    accentEnd: '#0284C7',
  },
  'support-senior': {
    bgTop: '#162736',
    bgBottom: '#04080e',
    rim: 'rgba(56, 189, 248, 0.5)',
    glow: '#38BDF8',
    primaryStart: '#BAE6FD',
    primaryMid: '#38BDF8',
    primaryEnd: '#0369A1',
    accentStart: '#FDE68A',
    accentEnd: '#D97706',
  },
  'support-whatsapp': {
    bgTop: '#0b2920',
    bgBottom: '#020806',
    rim: 'rgba(52, 211, 153, 0.55)',
    glow: '#34D399',
    primaryStart: '#A7F3D0',
    primaryMid: '#34D399',
    primaryEnd: '#059669',
    accentStart: '#E0F2FE',
    accentEnd: '#38BDF8',
  },
  'support-tracker': {
    bgTop: '#0d2624',
    bgBottom: '#030808',
    rim: 'rgba(52, 211, 153, 0.5)',
    glow: '#34D399',
    primaryStart: '#6EE7B7',
    primaryMid: '#10B981',
    primaryEnd: '#047857',
    accentStart: '#FDBA74',
    accentEnd: '#EA580C',
  },
  'support-desk': {
    bgTop: '#17253a',
    bgBottom: '#04070e',
    rim: 'rgba(56, 189, 248, 0.55)',
    glow: '#38BDF8',
    primaryStart: '#E0F2FE',
    primaryMid: '#38BDF8',
    primaryEnd: '#1D4ED8',
    accentStart: '#FDE68A',
    accentEnd: '#F59E0B',
  },
  'support-mail-gold': {
    bgTop: '#452408',
    bgBottom: '#120802',
    rim: 'rgba(251, 191, 36, 0.72)',
    glow: '#F59E0B',
    primaryStart: '#FEF08A',
    primaryMid: '#F59E0B',
    primaryEnd: '#B45309',
    accentStart: '#FFFFFF',
    accentEnd: '#FDE68A',
  },
  'support-ticket': {
    bgTop: '#2a1a2e',
    bgBottom: '#08050b',
    rim: 'rgba(251, 146, 60, 0.55)',
    glow: '#FB923C',
    primaryStart: '#FDBA74',
    primaryMid: '#FB923C',
    primaryEnd: '#DB2777',
    accentStart: '#6EE7B7',
    accentEnd: '#10B981',
  },
  'support-ticket-gold': {
    bgTop: '#3d1f07',
    bgBottom: '#100702',
    rim: 'rgba(251, 191, 36, 0.68)',
    glow: '#FB923C',
    primaryStart: '#FDE68A',
    primaryMid: '#F59E0B',
    primaryEnd: '#C2410C',
    accentStart: '#FFFBEB',
    accentEnd: '#FBBF24',
  },
  'support-social': {
    bgTop: '#2b162a',
    bgBottom: '#080409',
    rim: 'rgba(244, 114, 182, 0.55)',
    glow: '#F472B6',
    primaryStart: '#FBCFE8',
    primaryMid: '#EC4899',
    primaryEnd: '#9333EA',
    accentStart: '#7DD3FC',
    accentEnd: '#0EA5E9',
  },
  'support-ecosystem': {
    bgTop: '#12272a',
    bgBottom: '#030809',
    rim: 'rgba(52, 211, 153, 0.5)',
    glow: '#34D399',
    primaryStart: '#A7F3D0',
    primaryMid: '#34D399',
    primaryEnd: '#0D9488',
    accentStart: '#DDD6FE',
    accentEnd: '#8B5CF6',
  },
  'trust-hub': {
    bgTop: '#132238',
    bgBottom: '#04060c',
    rim: 'rgba(56, 189, 248, 0.55)',
    glow: '#38BDF8',
    primaryStart: '#7DD3FC',
    primaryMid: '#38BDF8',
    primaryEnd: '#7C3AED',
    accentStart: '#6EE7B7',
    accentEnd: '#10B981',
  },
  privacy: {
    bgTop: '#0a2920',
    bgBottom: '#020806',
    rim: 'rgba(52, 211, 153, 0.55)',
    glow: '#34D399',
    primaryStart: '#A7F3D0',
    primaryMid: '#10B981',
    primaryEnd: '#065F46',
    accentStart: '#E0F2FE',
    accentEnd: '#38BDF8',
  },
  terms: {
    bgTop: '#12223d',
    bgBottom: '#030712',
    rim: 'rgba(96, 165, 250, 0.55)',
    glow: '#60A5FA',
    primaryStart: '#BFDBFE',
    primaryMid: '#3B82F6',
    primaryEnd: '#1D4ED8',
    accentStart: '#FDE68A',
    accentEnd: '#F59E0B',
  },
  disclaimer: {
    bgTop: '#2e1d0a',
    bgBottom: '#090602',
    rim: 'rgba(251, 191, 36, 0.55)',
    glow: '#FBBF24',
    primaryStart: '#FEF08A',
    primaryMid: '#F59E0B',
    primaryEnd: '#B45309',
    accentStart: '#FED7AA',
    accentEnd: '#EA580C',
  },
  'data-safety': {
    bgTop: '#2e1227',
    bgBottom: '#090308',
    rim: 'rgba(244, 114, 182, 0.55)',
    glow: '#F472B6',
    primaryStart: '#FBCFE8',
    primaryMid: '#EC4899',
    primaryEnd: '#BE185D',
    accentStart: '#A5F3FC',
    accentEnd: '#06B6D4',
  },
  about: {
    bgTop: '#22153d',
    bgBottom: '#06030d',
    rim: 'rgba(192, 132, 252, 0.55)',
    glow: '#C084FC',
    primaryStart: '#E9D5FF',
    primaryMid: '#A855F7',
    primaryEnd: '#6D28D9',
    accentStart: '#FDE68A',
    accentEnd: '#F59E0B',
  },
  support: {
    bgTop: '#0d2633',
    bgBottom: '#02070c',
    rim: 'rgba(56, 189, 248, 0.55)',
    glow: '#38BDF8',
    primaryStart: '#BAE6FD',
    primaryMid: '#06B6D4',
    primaryEnd: '#0369A1',
    accentStart: '#FDBA74',
    accentEnd: '#F97316',
  },
  'faq-docs': {
    bgTop: '#0b2928',
    bgBottom: '#020808',
    rim: 'rgba(45, 212, 191, 0.55)',
    glow: '#2DD4BF',
    primaryStart: '#99F6E4',
    primaryMid: '#14B8A6',
    primaryEnd: '#0F766E',
    accentStart: '#FEF08A',
    accentEnd: '#EAB308',
  },
  'faq-storage': {
    bgTop: '#1d183d',
    bgBottom: '#05040d',
    rim: 'rgba(167, 139, 250, 0.55)',
    glow: '#A78BFA',
    primaryStart: '#DDD6FE',
    primaryMid: '#8B5CF6',
    primaryEnd: '#4C1D95',
    accentStart: '#6EE7B7',
    accentEnd: '#10B981',
  },
  'faq-install': {
    bgTop: '#2e190d',
    bgBottom: '#080402',
    rim: 'rgba(251, 146, 60, 0.55)',
    glow: '#FB923C',
    primaryStart: '#FED7AA',
    primaryMid: '#FB923C',
    primaryEnd: '#C2410C',
    accentStart: '#6EE7B7',
    accentEnd: '#059669',
  },
};

interface NavAndSupportEmblem3DProps {
  emblemId: Emblem3DId;
  size?: 'xs' | 'nav' | 'sm' | 'md';
  active?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<NavAndSupportEmblem3DProps['size']>, string> = {
  xs: 'w-7 h-7 rounded-[9px]',
  nav: 'w-[28px] h-[28px] rounded-[9px]',
  sm: 'w-9 h-9 rounded-[11px]',
  md: 'w-10 h-10 rounded-[12px]',
};

/**
 * Colorful realistic 3D metallic-glass SVG emblems with layered lighting gradients,
 * bevel edges, specular glass sheen, and zero heavy filters on Pure AMOLED Black.
 */
export const NavAndSupportEmblem3D: React.FC<NavAndSupportEmblem3DProps> = ({
  emblemId,
  size = 'sm',
  active = false,
  className = '',
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const p = PALETTES[emblemId];

  const renderGlyph = () => {
    switch (emblemId) {
      case 'nav-yojana':
        return (
          <g>
            {/* Outer gold compass bezel */}
            <circle cx="32" cy="32" r="20" fill={`url(#p-${uid})`} stroke="#FEF9C3" strokeWidth="1.2" strokeOpacity="0.7" />
            <circle cx="32" cy="32" r="15.5" fill="#070b14" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.55" />
            {/* Cyan/gold 3D needle */}
            <polygon points="32,18 37.5,32 32,30 26.5,32" fill={`url(#a-${uid})`} />
            <polygon points="32,46 37.5,32 32,34 26.5,32" fill={`url(#p-${uid})`} />
            <circle cx="32" cy="32" r="3" fill="#FFFFFF" />
          </g>
        );
      case 'nav-form':
        return (
          <g>
            {/* Emerald 3D clipboard body */}
            <rect x="17" y="15" width="30" height="36" rx="5" fill={`url(#p-${uid})`} stroke="#A7F3D0" strokeWidth="1" strokeOpacity="0.65" />
            {/* Dark glass paper inset */}
            <rect x="21" y="21" width="22" height="26" rx="3" fill="#061412" />
            {/* Gold top clip */}
            <rect x="25" y="12" width="14" height="6" rx="2.5" fill={`url(#a-${uid})`} />
            {/* Form lines + amber rosette seal */}
            <rect x="24" y="26" width="13" height="2.4" rx="1.2" fill="#6EE7B7" />
            <rect x="24" y="31" width="10" height="2.4" rx="1.2" fill="#34D399" opacity="0.75" />
            <circle cx="39" cy="41" r="6.5" fill={`url(#a-${uid})`} stroke="#FFFBEB" strokeWidth="0.9" />
            <path d="M36.5 41l1.8 1.8 3.2-3.4" fill="none" stroke="#1E1B4B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'nav-tools':
        return (
          <g>
            {/* 3D Isometric app cube stack */}
            <polygon points="32,13 49,22 32,31 15,22" fill={`url(#a-${uid})`} stroke="#E0F2FE" strokeWidth="0.9" strokeOpacity="0.7" />
            <polygon points="15,22 32,31 32,50 15,41" fill={`url(#p-${uid})`} opacity="0.92" />
            <polygon points="49,22 32,31 32,50 49,41" fill="#4C1D95" />
            <polygon points="49,22 32,31 32,50 49,41" fill={`url(#a-${uid})`} opacity="0.35" />
            <circle cx="32" cy="22" r="4" fill="#FFFFFF" opacity="0.9" />
          </g>
        );
      case 'nav-support':
      case 'support':
        return (
          <g>
            {/* Rose-gold shield + emerald headset arc */}
            <path d="M32 14 L47 20 V33 C47 42.5 40 49 32 52 C24 49 17 42.5 17 33 V20 Z" fill={`url(#p-${uid})`} stroke="#FFE4E6" strokeWidth="1" strokeOpacity="0.65" />
            <path d="M23 32 A9 9 0 0 1 41 32" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="20.5" y="30" width="4.5" height="9" rx="2" fill={`url(#a-${uid})`} />
            <rect x="39" y="30" width="4.5" height="9" rx="2" fill={`url(#a-${uid})`} />
            <circle cx="32" cy="39" r="3" fill="#ECFDF5" />
          </g>
        );
      case 'support-prefs':
        return (
          <g>
            <rect x="16" y="21" width="32" height="5" rx="2.5" fill="#1E293B" />
            <rect x="16" y="38" width="32" height="5" rx="2.5" fill="#1E293B" />
            <circle cx="26" cy="23.5" r="6" fill={`url(#p-${uid})`} stroke="#FFF7ED" strokeWidth="1" />
            <circle cx="40" cy="40.5" r="6" fill={`url(#a-${uid})`} stroke="#F0F9FF" strokeWidth="1" />
          </g>
        );
      case 'support-haptic':
        return (
          <g>
            <rect x="22" y="15" width="20" height="34" rx="4.5" fill={`url(#p-${uid})`} stroke="#FAE8FF" strokeWidth="1" />
            <rect x="25.5" y="19" width="13" height="23" rx="2" fill="#0B0718" />
            <path d="M16 25 Q13 32 16 39" fill="none" stroke={`url(#a-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M48 25 Q51 32 48 39" fill="none" stroke={`url(#a-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'support-senior':
        return (
          <g>
            <rect x="15" y="16" width="34" height="32" rx="6" fill={`url(#p-${uid})`} opacity="0.22" stroke={`url(#p-${uid})`} strokeWidth="1.3" />
            <text x="19" y="40" fill="#E0F2FE" fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">A</text>
            <text x="34" y="36" fill="#FDE68A" fontSize="16" fontWeight="800" fontFamily="system-ui, sans-serif">+</text>
          </g>
        );
      case 'support-whatsapp':
        return (
          <g>
            <circle cx="32" cy="31" r="16" fill={`url(#p-${uid})`} stroke="#ECFDF5" strokeWidth="1" strokeOpacity="0.65" />
            <polygon points="20,42 23,50 30,45" fill={`url(#p-${uid})`} />
            <path d="M25.5 29.5c2 4.5 4.8 7 9.2 8.2l2.3-2.3 3.5 1.7-1.4 3.4c-6.8.5-15-7.4-14.5-14.4l3.5-1.4 1.6 3.5z" fill="#042F2E" />
          </g>
        );
      case 'support-tracker':
        return (
          <g>
            <path d="M20 15 H44 V49 L32 41 L20 49 Z" fill={`url(#p-${uid})`} stroke="#D1FAE5" strokeWidth="1" strokeOpacity="0.65" />
            <circle cx="32" cy="27" r="6" fill={`url(#a-${uid})`} />
            <path d="M29.5 27l1.8 1.8 3.3-3.5" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'support-desk':
        return (
          <g>
            <rect x="14" y="19" width="36" height="26" rx="5" fill={`url(#p-${uid})`} stroke="#E0F2FE" strokeWidth="1" />
            <path d="M16 21 L32 34 L48 21" fill="none" stroke="#082F49" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="46" cy="43" r="6" fill={`url(#a-${uid})`} stroke="#FFFFFF" strokeWidth="0.9" />
            <path d="M44 43h4M46 41v4" stroke="#1E1B4B" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );
      case 'support-mail-gold':
        return (
          <g>
            {/* Glossy amber-gold 3D mail envelope */}
            <rect x="13" y="18" width="38" height="28" rx="6" fill={`url(#p-${uid})`} stroke="#FEF9C3" strokeWidth="1.2" />
            <path d="M15 20 L32 34 L49 20" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 44 L25 34 M48 44 L39 34" fill="none" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
            <path d="M17 20 H47" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.6" strokeLinecap="round" />
          </g>
        );
      case 'support-ticket':
      case 'support-ticket-gold':
        return (
          <g>
            <path d="M14 23 h36 v6 a3 3 0 0 0 0 6 v6 H14 v-6 a3 3 0 0 0 0 -6 z" fill={`url(#p-${uid})`} stroke="#FFEDD5" strokeWidth="1" />
            <line x1="25" y1="24" x2="25" y2="40" stroke="#451A03" strokeWidth="1.8" strokeDasharray="2.5 2.5" />
            <circle cx="38" cy="32" r="5" fill={`url(#a-${uid})`} />
          </g>
        );
      case 'support-social':
        return (
          <g>
            <circle cx="24" cy="32" r="6" fill={`url(#a-${uid})`} />
            <circle cx="41" cy="21" r="6" fill={`url(#p-${uid})`} />
            <circle cx="41" cy="43" r="6" fill={`url(#p-${uid})`} />
            <path d="M29 29l7-5M29 35l7 5" stroke="#FCE7F3" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'support-ecosystem':
        return (
          <g>
            <rect x="16" y="16" width="14" height="14" rx="4" fill={`url(#p-${uid})`} />
            <rect x="34" y="16" width="14" height="14" rx="4" fill={`url(#a-${uid})`} />
            <rect x="16" y="34" width="14" height="14" rx="4" fill={`url(#a-${uid})`} />
            <rect x="34" y="34" width="14" height="14" rx="4" fill={`url(#p-${uid})`} />
          </g>
        );
      case 'trust-hub':
      case 'privacy':
        return (
          <g>
            <path d="M32 13 L48 20 V33 C48 43 40.5 49.5 32 52.5 C23.5 49.5 16 43 16 33 V20 Z" fill={`url(#p-${uid})`} stroke="#D1FAE5" strokeWidth="1" strokeOpacity="0.65" />
            <rect x="25.5" y="29" width="13" height="11" rx="2.5" fill="#042F2E" />
            <path d="M28.5 29v-3.5a3.5 3.5 0 0 1 7 0V29" fill="none" stroke={`url(#a-${uid})`} strokeWidth="2.2" />
            <circle cx="32" cy="34.5" r="1.8" fill="#6EE7B7" />
          </g>
        );
      case 'terms':
        return (
          <g>
            <rect x="18" y="14" width="28" height="36" rx="4.5" fill={`url(#p-${uid})`} stroke="#DBEAFE" strokeWidth="1" />
            <rect x="23" y="21" width="18" height="2.6" rx="1.3" fill="#0F172A" />
            <rect x="23" y="27" width="15" height="2.6" rx="1.3" fill="#0F172A" opacity="0.75" />
            <rect x="23" y="33" width="11" height="2.6" rx="1.3" fill="#0F172A" opacity="0.6" />
            <circle cx="41" cy="43" r="6" fill={`url(#a-${uid})`} stroke="#FFFBEB" strokeWidth="0.9" />
          </g>
        );
      case 'disclaimer':
        return (
          <g>
            <polygon points="32,14 50,47 14,47" fill={`url(#p-${uid})`} stroke="#FEF3C7" strokeWidth="1.2" strokeLinejoin="round" />
            <rect x="30.2" y="25" width="3.6" height="11" rx="1.8" fill="#1C1917" />
            <circle cx="32" cy="40.5" r="2.1" fill="#1C1917" />
          </g>
        );
      case 'data-safety':
        return (
          <g>
            <ellipse cx="32" cy="21" rx="15" ry="5.5" fill={`url(#a-${uid})`} />
            <path d="M17 21 v10 c0 3 6.7 5.5 15 5.5 s15-2.5 15-5.5 V21" fill={`url(#p-${uid})`} opacity="0.88" />
            <path d="M17 31 v11 c0 3 6.7 5.5 15 5.5 s15-2.5 15-5.5 V31" fill={`url(#p-${uid})`} />
            <ellipse cx="32" cy="21" rx="15" ry="5.5" fill={`url(#a-${uid})`} stroke="#FDF2F8" strokeWidth="0.8" />
          </g>
        );
      case 'about':
        return (
          <g>
            <polygon points="32,13 48,26 32,51 16,26" fill={`url(#p-${uid})`} stroke="#F3E8FF" strokeWidth="1" />
            <polygon points="32,13 48,26 32,30 16,26" fill={`url(#a-${uid})`} opacity="0.9" />
            <circle cx="32" cy="30" r="3.5" fill="#FFFFFF" />
          </g>
        );
      case 'faq-docs':
        return (
          <g>
            <path d="M14 21 h12 l4 4 h20 v22 H14 Z" fill={`url(#p-${uid})`} stroke="#CCFBF1" strokeWidth="1" />
            <circle cx="39" cy="36" r="7" fill={`url(#a-${uid})`} />
            <path d="M36 36l2 2 4-4" fill="none" stroke="#1E293B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'faq-storage':
        return (
          <g>
            <rect x="19" y="19" width="26" height="26" rx="5" fill={`url(#p-${uid})`} stroke="#EDE9FE" strokeWidth="1" />
            <rect x="25" y="25" width="14" height="14" rx="2.5" fill={`url(#a-${uid})`} />
            <path d="M26 14v5M32 14v5M38 14v5M26 45v5M32 45v5M38 45v5" stroke="#DDD6FE" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'faq-install':
        return (
          <g>
            <rect x="20" y="13" width="24" height="38" rx="5" fill={`url(#p-${uid})`} stroke="#FFEDD5" strokeWidth="1" />
            <rect x="23" y="17" width="18" height="27" rx="2.5" fill="#0F0905" />
            <path d="M32 22v12M27 30l5 5 5-5" fill="none" stroke={`url(#a-${uid})`} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
    }
  };

  return (
    <div
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} relative shrink-0 overflow-hidden bg-black transition-transform duration-300 ${className}`}
      style={{
        border: `1px solid ${active ? p.glow : p.rim}`,
        boxShadow: active
          ? `0 8px 18px rgba(0, 0, 0, 0.88), 0 0 14px ${p.glow}55, inset 0 1px 1px rgba(255, 255, 255, 0.28)`
          : `0 6px 14px rgba(0, 0, 0, 0.85), 0 0 8px ${p.glow}26, inset 0 1px 1px rgba(255, 255, 255, 0.2)`,
      }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full block">
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.bgTop} />
            <stop offset="100%" stopColor={p.bgBottom} />
          </linearGradient>
          <linearGradient id={`p-${uid}`} x1="15%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stopColor={p.primaryStart} />
            <stop offset="48%" stopColor={p.primaryMid} />
            <stop offset="100%" stopColor={p.primaryEnd} />
          </linearGradient>
          <linearGradient id={`a-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.accentStart} />
            <stop offset="100%" stopColor={p.accentEnd} />
          </linearGradient>
          <linearGradient id={`sheen-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill={`url(#bg-${uid})`} />
        <ellipse cx="32" cy="54" rx="18" ry="4.5" fill={p.glow} opacity="0.26" />
        {renderGlyph()}
        {/* Top glass specular highlight */}
        <path d="M4 12 C4 6 8 4 14 4 H50 C56 4 60 6 60 12 V24 C46 28 18 28 4 24 Z" fill={`url(#sheen-${uid})`} />
      </svg>
    </div>
  );
};

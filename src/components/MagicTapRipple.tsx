import { useEffect } from 'react';

const INTERACTIVE_SELECTOR =
  'button, a, [role="tab"], [role="checkbox"], [role="switch"]';

/**
 * Lightweight delegated pointerdown ripple + diagonal glass sheen burst.
 * Runs purely via GPU-composited transform/opacity DOM elements (zero React re-renders)
 * and automatically disables itself when prefers-reduced-motion matches or document.hidden is true.
 */
export function MagicTapRipple() {
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handlePointerDown = (e: PointerEvent) => {
      if (document.hidden || motionQuery.matches) return;
      const target = e.target as Element | null;
      const interactive = target?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!interactive || interactive.hasAttribute('disabled')) return;

      // 1. Radial multi-color burst at exact tap coordinates
      const burst = document.createElement('span');
      burst.className = 'rr-tap-burst';
      burst.setAttribute('aria-hidden', 'true');
      burst.style.left = `${e.clientX}px`;
      burst.style.top = `${e.clientY}px`;
      document.body.appendChild(burst);

      // 2. Diagonal glass sheen sweep across the pressed control
      const rect = interactive.getBoundingClientRect();
      let sheen: HTMLSpanElement | null = null;
      if (rect.width > 20 && rect.height > 16) {
        sheen = document.createElement('span');
        sheen.className = 'rr-tap-sheen';
        sheen.setAttribute('aria-hidden', 'true');
        sheen.style.left = `${rect.left}px`;
        sheen.style.top = `${rect.top}px`;
        sheen.style.width = `${rect.width}px`;
        sheen.style.height = `${rect.height}px`;
        sheen.style.borderRadius = getComputedStyle(interactive).borderRadius || '12px';
        document.body.appendChild(sheen);
      }

      window.setTimeout(() => {
        burst.remove();
        sheen?.remove();
      }, 440);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return null;
}

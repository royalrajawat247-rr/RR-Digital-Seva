import React, { useEffect, useRef } from 'react';
import { ThemeId } from '../types';

interface LiveBackgroundProps {
  theme: ThemeId;
}

interface StarParticle {
  angle: number;
  radius: number;
  arm: number;
  z: number;
  size: number;
  hue: 'purple' | 'gold' | 'white';
  twinkleOffset: number;
}

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  kind: 'emerald' | 'gold';
}

export const LiveBackground: React.FC<LiveBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeId>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Pre-generate deterministic star & galaxy particles
    const stars: StarParticle[] = Array.from({ length: 165 }, (_, i) => {
      const ratio = (i % 55) / 55;
      const hueChoice: StarParticle['hue'] =
        i % 5 === 0 ? 'gold' : i % 3 === 0 ? 'purple' : 'white';
      return {
        angle: ratio * Math.PI * 3.4 + (i % 3) * ((Math.PI * 2) / 3),
        radius: 0.06 + ratio * 0.65,
        arm: i % 3,
        z: ((i * 37) % 100) / 100,
        size: 0.9 + ((i * 13) % 10) * 0.16,
        hue: hueChoice,
        twinkleOffset: i * 0.7,
      };
    });

    // Pre-generate falling emerald & gold leaves
    const leaves: LeafParticle[] = Array.from({ length: 38 }, (_, i) => ({
      x: ((i * 97) % 100) * 0.01 * width,
      y: ((i * 53) % 100) * 0.01 * height,
      vx: -0.25 + ((i % 7) - 3) * 0.12,
      vy: 0.55 + (i % 5) * 0.22,
      size: 7 + (i % 5) * 2.4,
      rotation: (i * 0.9) % (Math.PI * 2),
      rotSpeed: ((i % 2 === 0 ? 1 : -1) * (0.008 + (i % 4) * 0.004)),
      flipPhase: i * 0.5,
      flipSpeed: 0.025 + (i % 3) * 0.01,
      kind: i % 3 === 0 ? 'gold' : 'emerald',
    }));

    let rafId = 0;
    let time = 0;

    const drawCosmic = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.44;
      const maxDim = Math.max(width, height);

      // Deep space base
      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxDim * 0.85);
      bg.addColorStop(0, '#1f1142');
      bg.addColorStop(0.42, '#100824');
      bg.addColorStop(1, '#05030c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Warm golden-purple galaxy core glow
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxDim * 0.28);
      coreGlow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
      coreGlow.addColorStop(0.45, 'rgba(168, 85, 247, 0.14)');
      coreGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      // Slow-rotating 3D galaxy stars
      const rot = t * 0.07;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const theta = s.angle + rot * (1.2 - s.radius * 0.5);
        const rx = Math.cos(theta) * s.radius * maxDim * 0.58;
        const ry = Math.sin(theta) * s.radius * maxDim * 0.34;
        // Subtle 3D tilt
        const px = cx + rx;
        const py = cy + ry + Math.sin(theta * 2 + rot) * 10;

        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const twinkle = 0.48 + 0.52 * Math.sin(t * 2.1 + s.twinkleOffset);
        ctx.beginPath();
        ctx.arc(px, py, s.size * (0.75 + s.z * 0.5), 0, Math.PI * 2);
        if (s.hue === 'gold') {
          ctx.fillStyle = `rgba(253, 224, 71, ${(0.45 + twinkle * 0.5).toFixed(2)})`;
        } else if (s.hue === 'purple') {
          ctx.fillStyle = `rgba(192, 132, 252, ${(0.4 + twinkle * 0.5).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(248, 250, 252, ${(0.3 + twinkle * 0.55).toFixed(2)})`;
        }
        ctx.fill();
      }
    };

    const drawLeaves = (t: number, animate: boolean) => {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#041410');
      bg.addColorStop(0.55, '#071f17');
      bg.addColorStop(1, '#020b08');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm canopy glow
      const canopy = ctx.createRadialGradient(width * 0.5, 0, 10, width * 0.5, 0, height * 0.7);
      canopy.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
      canopy.addColorStop(0.6, 'rgba(245, 158, 11, 0.05)');
      canopy.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = canopy;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        if (animate) {
          leaf.x += leaf.vx + Math.sin(t * 0.8 + i) * 0.28;
          leaf.y += leaf.vy;
          leaf.rotation += leaf.rotSpeed;
          leaf.flipPhase += leaf.flipSpeed;

          if (leaf.y > height + 30) {
            leaf.y = -24;
            leaf.x = ((i * 89 + t * 19) % Math.max(width, 320));
          }
          if (leaf.x < -30) leaf.x = width + 24;
          if (leaf.x > width + 30) leaf.x = -24;
        }

        const scaleX = 0.35 + 0.65 * Math.abs(Math.cos(leaf.flipPhase));
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        ctx.scale(scaleX, 1);

        ctx.beginPath();
        ctx.moveTo(0, -leaf.size);
        ctx.quadraticCurveTo(leaf.size * 0.95, -leaf.size * 0.2, 0, leaf.size);
        ctx.quadraticCurveTo(-leaf.size * 0.95, -leaf.size * 0.2, 0, -leaf.size);

        if (leaf.kind === 'gold') {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.68)';
          ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
        } else {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.62)';
          ctx.strokeStyle = 'rgba(167, 243, 208, 0.38)';
        }
        ctx.fill();
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Center vein
        ctx.beginPath();
        ctx.moveTo(0, -leaf.size * 0.72);
        ctx.lineTo(0, leaf.size * 0.72);
        ctx.stroke();

        ctx.restore();
      }
    };

    const drawAmoled = (t: number) => {
      // Pure pitch-black AMOLED background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Subtle glowing purple cyber waves
      const waveConfigs = [
        { amp: 28, freq: 0.0085, speed: 0.9, yRatio: 0.34, color: 'rgba(168, 85, 247, 0.48)', lw: 2.2 },
        { amp: 38, freq: 0.0062, speed: -0.65, yRatio: 0.52, color: 'rgba(192, 132, 252, 0.36)', lw: 1.7 },
        { amp: 22, freq: 0.011, speed: 1.15, yRatio: 0.68, color: 'rgba(147, 51, 234, 0.52)', lw: 2.4 },
      ];

      for (let w = 0; w < waveConfigs.length; w++) {
        const cfg = waveConfigs[w];
        const baseY = height * cfg.yRatio;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const y =
            baseY +
            Math.sin(x * cfg.freq + t * cfg.speed + w) * cfg.amp +
            Math.cos(x * cfg.freq * 0.5 - t * 0.4) * (cfg.amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = cfg.lw;
        ctx.shadowColor = 'rgba(168, 85, 247, 0.55)';
        ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    };

    const renderFrame = (animate: boolean) => {
      const currentTheme = themeRef.current;
      if (currentTheme === 'cosmic') {
        drawCosmic(time);
      } else if (currentTheme === 'leaves') {
        drawLeaves(time, animate);
      } else {
        drawAmoled(time);
      }
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = prefersReducedMotion;
    let last = performance.now();

    const loop = (now: number) => {
      if (document.hidden || isReduced) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      renderFrame(true);
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (isReduced || document.hidden) {
        renderFrame(false);
        return;
      }
      if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      if (isReduced) {
        stopLoop();
        renderFrame(false);
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener?.('change', handleMotionChange);
    startLoop();

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener?.('change', handleMotionChange);
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="live-background-canvas"
      data-theme={theme}
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none block w-full h-full"
    />
  );
};

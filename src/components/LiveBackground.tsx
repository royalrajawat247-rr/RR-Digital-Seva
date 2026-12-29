import React, { useEffect, useRef } from 'react';
import { ThemeId } from '../types';

interface LiveBackgroundProps {
  theme: ThemeId;
}

interface StarParticle {
  angle: number;
  radius: number;
  z: number;
  size: number;
  color: string;
  rgb: string;
  twinkleOffset: number;
  tilt: number;
}

interface NebulaPuff {
  angle: number;
  radius: number;
  size: number;
  rgb: string;
  alpha: number;
}

interface LeafParticle {
  x: number;
  y: number;
  depth: number; // 0.35 (far) to 1.15 (near)
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  swayOffset: number;
  kind: 'gold' | 'emerald' | 'purple';
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const COSMIC_COLORS = [
  { hex: '#38BDF8', rgb: '56, 189, 248' },
  { hex: '#C084FC', rgb: '192, 132, 252' },
  { hex: '#FB923C', rgb: '251, 146, 60' },
  { hex: '#34D399', rgb: '52, 211, 153' },
];

function rotateY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

function rotateX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

function project3D(
  v: Vec3,
  cx: number,
  cy: number,
  fov: number,
  cameraZ: number
): { x: number; y: number; scale: number } {
  const z = v.z + cameraZ;
  const scale = fov / Math.max(z, 0.4);
  return {
    x: cx + v.x * scale,
    y: cy + v.y * scale,
    scale,
  };
}

// 3D wireframe silhouette of a dignified citizen-service pillared archway + open ledger crest
function buildCitizenEmblemGeometry(): Array<{ a: Vec3; b: Vec3; color: string; width: number }> {
  const segs: Array<{ a: Vec3; b: Vec3; color: string; width: number }> = [];
  const cyan = 'rgba(56, 189, 248, 0.85)';
  const purple = 'rgba(192, 132, 252, 0.8)';
  const gold = 'rgba(251, 146, 60, 0.9)';
  const emerald = 'rgba(52, 211, 153, 0.78)';

  const pushBox = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    z0: number,
    z1: number,
    color: string,
    width = 1.5
  ) => {
    const corners: Vec3[] = [
      { x: x0, y: y0, z: z0 },
      { x: x1, y: y0, z: z0 },
      { x: x1, y: y1, z: z0 },
      { x: x0, y: y1, z: z0 },
      { x: x0, y: y0, z: z1 },
      { x: x1, y: y0, z: z1 },
      { x: x1, y: y1, z: z1 },
      { x: x0, y: y1, z: z1 },
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    for (const [i, j] of edges) {
      segs.push({ a: corners[i], b: corners[j], color, width });
    }
  };

  // Base stepped plinth
  pushBox(-1.15, 0.72, 1.15, 0.86, -0.22, 0.22, cyan, 1.6);
  pushBox(-0.98, 0.58, 0.98, 0.72, -0.18, 0.18, gold, 1.2);

  // 4 Classical pillars
  const pillarXs = [-0.76, -0.28, 0.28, 0.76];
  for (const px of pillarXs) {
    pushBox(px - 0.08, -0.34, px + 0.08, 0.58, -0.09, 0.09, cyan, 1.4);
  }

  // Entablature beam + pediment gable roof
  pushBox(-1.02, -0.5, 1.02, -0.34, -0.2, 0.2, gold, 1.5);
  const apexF: Vec3 = { x: 0, y: -1.04, z: 0.18 };
  const apexB: Vec3 = { x: 0, y: -1.04, z: -0.18 };
  const lf: Vec3 = { x: -1.06, y: -0.5, z: 0.18 };
  const rf: Vec3 = { x: 1.06, y: -0.5, z: 0.18 };
  const lb: Vec3 = { x: -1.06, y: -0.5, z: -0.18 };
  const rb: Vec3 = { x: 1.06, y: -0.5, z: -0.18 };
  segs.push(
    { a: lf, b: apexF, color: gold, width: 1.8 },
    { a: apexF, b: rf, color: gold, width: 1.8 },
    { a: lb, b: apexB, color: purple, width: 1.3 },
    { a: apexB, b: rb, color: purple, width: 1.3 },
    { a: apexF, b: apexB, color: gold, width: 1.4 },
    { a: lf, b: lb, color: purple, width: 1.1 },
    { a: rf, b: rb, color: purple, width: 1.1 }
  );

  // Open ledger / diamond seal hovering centrally in front of pillars
  const sealZ = 0.28;
  const sealTop: Vec3 = { x: 0, y: -0.12, z: sealZ };
  const sealRight: Vec3 = { x: 0.26, y: 0.14, z: sealZ };
  const sealBottom: Vec3 = { x: 0, y: 0.4, z: sealZ };
  const sealLeft: Vec3 = { x: -0.26, y: 0.14, z: sealZ };
  segs.push(
    { a: sealTop, b: sealRight, color: emerald, width: 1.8 },
    { a: sealRight, b: sealBottom, color: emerald, width: 1.8 },
    { a: sealBottom, b: sealLeft, color: emerald, width: 1.8 },
    { a: sealLeft, b: sealTop, color: emerald, width: 1.8 }
  );

  return segs;
}

const EMBLEM_SEGMENTS = buildCitizenEmblemGeometry();

export const LiveBackground: React.FC<LiveBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeId>(theme);
  const renderNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    // Immediately repaint so theme switches feel instantaneous even under reduced motion
    renderNowRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = motionQuery.matches;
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

    // Scene 1: Brahmand starfield + nebula puffs
    const stars: StarParticle[] = Array.from({ length: 180 }, (_, i) => {
      const ratio = ((i * 19) % 100) / 100;
      const arm = i % 4;
      const c = COSMIC_COLORS[arm];
      return {
        angle: ratio * Math.PI * 3.8 + arm * (Math.PI / 2),
        radius: 0.08 + ratio * 0.62,
        z: ((i * 37) % 100) / 100,
        size: 1.0 + ((i * 13) % 10) * 0.17,
        color: c.hex,
        rgb: c.rgb,
        twinkleOffset: i * 0.63,
        tilt: 0.34 + ((i % 3) - 1) * 0.08,
      };
    });

    const nebulae: NebulaPuff[] = Array.from({ length: 12 }, (_, i) => {
      const c = COSMIC_COLORS[i % COSMIC_COLORS.length];
      return {
        angle: (i / 12) * Math.PI * 2,
        radius: 0.14 + (i % 3) * 0.13,
        size: 0.16 + (i % 2) * 0.08,
        rgb: c.rgb,
        alpha: 0.075 + (i % 3) * 0.018,
      };
    });

    // Scene 2: 3D-tilted tumbling glowing leaves with depth parallax
    const leaves: LeafParticle[] = Array.from({ length: 44 }, (_, i) => {
      const depth = 0.38 + ((i * 29) % 78) / 100;
      const kind: LeafParticle['kind'] =
        i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'emerald' : 'purple';
      return {
        x: ((i * 97) % 100) * 0.01 * width,
        y: ((i * 53) % 100) * 0.01 * height,
        depth,
        vx: (-0.28 + ((i % 7) - 3) * 0.11) * depth,
        vy: (0.48 + (i % 5) * 0.2) * depth,
        size: (8 + (i % 5) * 2.5) * depth,
        rotation: (i * 0.85) % (Math.PI * 2),
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.008 + (i % 4) * 0.004),
        flipPhase: i * 0.6,
        flipSpeed: 0.022 + (i % 3) * 0.01,
        swayOffset: i * 0.9,
        kind,
      };
    });

    const drawCosmicBrahmand = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.44;
      const minDim = Math.min(width, height);
      const maxDim = Math.max(width, height);

      // Pure AMOLED Black (#000000) base
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Rotating multi-color nebula puffs
      for (let i = 0; i < nebulae.length; i++) {
        const n = nebulae[i];
        const a = n.angle + t * 0.08 * (i % 2 === 0 ? 1 : -0.7);
        const nx = cx + Math.cos(a) * n.radius * maxDim * 0.56;
        const ny = cy + Math.sin(a) * n.radius * minDim * 0.48;
        const nr = n.size * maxDim;
        const grad = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        grad.addColorStop(0, `rgba(${n.rgb}, ${n.alpha})`);
        grad.addColorStop(1, `rgba(${n.rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Luminous central Brahmand core glow
      const coreR = minDim * 0.34;
      const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR);
      coreGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      coreGrad.addColorStop(0.32, 'rgba(192, 132, 252, 0.14)');
      coreGrad.addColorStop(0.62, 'rgba(251, 146, 60, 0.07)');
      coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Multi-ring tilted glowing cosmic orbits
      const orbits = [
        { rx: minDim * 0.36, ry: minDim * 0.12, tilt: -0.28 + Math.sin(t * 0.15) * 0.05, speed: 0.42, color: 'rgba(56, 189, 248, 0.42)', nodeHex: '#38BDF8', nodeRgb: '56, 189, 248' },
        { rx: minDim * 0.48, ry: minDim * 0.17, tilt: 0.36 + Math.cos(t * 0.12) * 0.05, speed: -0.28, color: 'rgba(192, 132, 252, 0.38)', nodeHex: '#C084FC', nodeRgb: '192, 132, 252' },
        { rx: minDim * 0.58, ry: minDim * 0.22, tilt: -0.09, speed: 0.19, color: 'rgba(251, 146, 60, 0.30)', nodeHex: '#FB923C', nodeRgb: '251, 146, 60' },
        { rx: minDim * 0.27, ry: minDim * 0.09, tilt: 0.62, speed: 0.55, color: 'rgba(52, 211, 153, 0.38)', nodeHex: '#34D399', nodeRgb: '52, 211, 153' },
      ];

      for (let i = 0; i < orbits.length; i++) {
        const o = orbits[i];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(o.tilt);

        // Soft outer orbit glow pass
        ctx.beginPath();
        ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = o.color.replace(/0\.\d+\)$/, '0.16)');
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // Crisp orbit hairline
        ctx.beginPath();
        ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = o.color;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Orbiting glowing node + trailing arc halo
        const ang = t * o.speed + i * 1.65;
        const nx = Math.cos(ang) * o.rx;
        const ny = Math.sin(ang) * o.ry;
        const halo = ctx.createRadialGradient(nx, ny, 0, nx, ny, 14);
        halo.addColorStop(0, `rgba(${o.nodeRgb}, 0.9)`);
        halo.addColorStop(0.4, `rgba(${o.nodeRgb}, 0.32)`);
        halo.addColorStop(1, `rgba(${o.nodeRgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(nx, ny, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // 3D depth starfield swirling gently across all 4 colors
      const rot = t * 0.09;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const theta = s.angle + rot * (1.25 - s.radius * 0.55);
        const rx = Math.cos(theta) * s.radius * maxDim * 0.62;
        const ry = Math.sin(theta) * s.radius * maxDim * s.tilt;
        const px = cx + rx;
        const py = cy + ry + Math.sin(theta * 2 + rot) * 14;
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const twinkle = 0.45 + 0.55 * Math.sin(t * 2.2 + s.twinkleOffset);
        const r = s.size * (0.65 + s.z * 0.65);
        ctx.fillStyle = `rgba(${s.rgb}, ${(0.28 + twinkle * 0.62).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawFallingLeaves = (t: number, animate: boolean) => {
      // Pure AMOLED Black (#000000) base
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric rim glows (gold, emerald, purple)
      const gTop = ctx.createRadialGradient(width * 0.25, 0, 10, width * 0.25, 0, height * 0.65);
      gTop.addColorStop(0, 'rgba(52, 211, 153, 0.14)');
      gTop.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gTop;
      ctx.fillRect(0, 0, width, height);

      const gRight = ctx.createRadialGradient(width * 0.78, height * 0.18, 10, width * 0.78, height * 0.18, height * 0.65);
      gRight.addColorStop(0, 'rgba(251, 146, 60, 0.11)');
      gRight.addColorStop(0.55, 'rgba(192, 132, 252, 0.06)');
      gRight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gRight;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        if (animate) {
          leaf.x += leaf.vx + Math.sin(t * 0.85 + leaf.swayOffset) * 0.36 * leaf.depth;
          leaf.y += leaf.vy;
          leaf.rotation += leaf.rotSpeed;
          leaf.flipPhase += leaf.flipSpeed;

          if (leaf.y > height + 36) {
            leaf.y = -32;
            leaf.x = ((i * 89 + t * 23) % Math.max(width, 320));
          }
          if (leaf.x < -36) leaf.x = width + 30;
          if (leaf.x > width + 36) leaf.x = -30;
        }

        const scaleX = 0.28 + 0.72 * Math.abs(Math.cos(leaf.flipPhase));
        const tiltY = 0.85 + 0.15 * Math.sin(leaf.flipPhase * 0.7);
        const alpha = 0.42 + leaf.depth * 0.46;

        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        ctx.scale(scaleX, tiltY);

        // Soft glowing rim halo underneath leaf
        const glowColor =
          leaf.kind === 'gold'
            ? 'rgba(251, 146, 60, 0.22)'
            : leaf.kind === 'emerald'
              ? 'rgba(52, 211, 153, 0.22)'
              : 'rgba(192, 132, 252, 0.22)';
        ctx.fillStyle = glowColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size * 0.9, leaf.size * 1.28, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 3D-tilted leaf blade
        ctx.beginPath();
        ctx.moveTo(0, -leaf.size);
        ctx.bezierCurveTo(
          leaf.size * 0.95,
          -leaf.size * 0.45,
          leaf.size * 0.85,
          leaf.size * 0.52,
          0,
          leaf.size
        );
        ctx.bezierCurveTo(
          -leaf.size * 0.85,
          leaf.size * 0.52,
          -leaf.size * 0.95,
          -leaf.size * 0.45,
          0,
          -leaf.size
        );

        if (leaf.kind === 'gold') {
          ctx.fillStyle = `rgba(251, 146, 60, ${(alpha * 0.78).toFixed(2)})`;
          ctx.strokeStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
        } else if (leaf.kind === 'emerald') {
          ctx.fillStyle = `rgba(52, 211, 153, ${(alpha * 0.72).toFixed(2)})`;
          ctx.strokeStyle = `rgba(167, 243, 208, ${alpha.toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(192, 132, 252, ${(alpha * 0.68).toFixed(2)})`;
          ctx.strokeStyle = `rgba(233, 213, 255, ${alpha.toFixed(2)})`;
        }
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Midrib vein + delicate lateral veins
        ctx.beginPath();
        ctx.moveTo(0, -leaf.size * 0.76);
        ctx.lineTo(0, leaf.size * 0.8);
        ctx.moveTo(0, -leaf.size * 0.2);
        ctx.lineTo(leaf.size * 0.36, -leaf.size * 0.42);
        ctx.moveTo(0, -leaf.size * 0.2);
        ctx.lineTo(-leaf.size * 0.36, -leaf.size * 0.42);
        ctx.moveTo(0, leaf.size * 0.22);
        ctx.lineTo(leaf.size * 0.3, leaf.size * 0.02);
        ctx.moveTo(0, leaf.size * 0.22);
        ctx.lineTo(-leaf.size * 0.3, leaf.size * 0.02);
        ctx.lineWidth = 0.75;
        ctx.stroke();

        ctx.restore();
      }
    };

    const drawEmblemAndGrid = (t: number) => {
      const cx = width * 0.5;
      const horizonY = height * 0.58;
      const minDim = Math.min(width, height);

      // Pure AMOLED Black (#000000) base
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Ambient horizon aura behind emblem
      const aura = ctx.createRadialGradient(cx, horizonY - minDim * 0.14, 10, cx, horizonY - minDim * 0.08, minDim * 0.6);
      aura.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      aura.addColorStop(0.45, 'rgba(192, 132, 252, 0.12)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Receding glowing perspective grid below horizon
      const gridBottom = height + 40;
      const gridHeight = gridBottom - horizonY;
      const lineCountX = 16;
      const scroll = (t * 0.55) % 1;

      // Horizon glowing seam
      const seamGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      seamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      seamGrad.addColorStop(0.28, 'rgba(56, 189, 248, 0.65)');
      seamGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.85)');
      seamGrad.addColorStop(0.72, 'rgba(251, 146, 60, 0.55)');
      seamGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.strokeStyle = seamGrad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Radiating meridian lines
      ctx.lineWidth = 1;
      for (let i = -lineCountX; i <= lineCountX; i++) {
        const ratio = i / lineCountX;
        const bottomX = cx + ratio * width * 1.45;
        ctx.strokeStyle =
          Math.abs(i) % 2 === 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(192, 132, 252, 0.2)';
        ctx.beginPath();
        ctx.moveTo(cx, horizonY);
        ctx.lineTo(bottomX, gridBottom);
        ctx.stroke();
      }

      // Receding perspective horizontal bars
      const rowCount = 12;
      for (let r = 0; r < rowCount; r++) {
        const p = (r + scroll) / rowCount;
        const y = horizonY + Math.pow(p, 2.25) * gridHeight;
        const alpha = 0.08 + p * 0.42;
        ctx.strokeStyle =
          r % 2 === 0
            ? `rgba(192, 132, 252, ${alpha.toFixed(2)})`
            : `rgba(56, 189, 248, ${(alpha * 0.85).toFixed(2)})`;
        ctx.lineWidth = 0.8 + p * 1.1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Slowly rotating 3D geometric citizen-service emblem hovering above horizon
      const emblemCy = horizonY - minDim * 0.22 + Math.sin(t * 0.9) * 8;
      const fov = minDim * 0.48;
      const cameraZ = 3.2;
      const rotY = Math.sin(t * 0.38) * 0.72 + t * 0.22;
      const rotX = -0.14 + Math.cos(t * 0.32) * 0.08;

      // Rotating outer halo ring behind emblem
      const ringRadius = 1.48;
      const ringSteps = 44;
      ctx.beginPath();
      for (let i = 0; i <= ringSteps; i++) {
        const a = (i / ringSteps) * Math.PI * 2;
        const p3 = rotateX(
          rotateY({ x: Math.cos(a) * ringRadius, y: Math.sin(a) * ringRadius, z: 0 }, rotY * 0.5),
          0.35 + Math.sin(t * 0.4) * 0.12
        );
        const p2 = project3D(p3, cx, emblemCy, fov, cameraZ);
        if (i === 0) ctx.moveTo(p2.x, p2.y);
        else ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Secondary tilted ring
      ctx.beginPath();
      for (let i = 0; i <= ringSteps; i++) {
        const a = (i / ringSteps) * Math.PI * 2;
        const p3 = rotateX(
          rotateY({ x: Math.cos(a) * 1.62, y: 0, z: Math.sin(a) * 1.62 }, rotY),
          0.18
        );
        const p2 = project3D(p3, cx, emblemCy + 0.12 * fov * 0.2, fov, cameraZ);
        if (i === 0) ctx.moveTo(p2.x, p2.y);
        else ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.34)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Project & render emblem wireframe segments
      ctx.lineCap = 'round';
      for (let i = 0; i < EMBLEM_SEGMENTS.length; i++) {
        const seg = EMBLEM_SEGMENTS[i];
        const a3 = rotateX(rotateY(seg.a, rotY), rotX);
        const b3 = rotateX(rotateY(seg.b, rotY), rotX);
        const a2 = project3D(a3, cx, emblemCy, fov, cameraZ);
        const b2 = project3D(b3, cx, emblemCy, fov, cameraZ);

        // Soft glow pass
        ctx.strokeStyle = seg.color.replace(/0\.\d+\)$/, '0.18)');
        ctx.lineWidth = seg.width * 3.4;
        ctx.beginPath();
        ctx.moveTo(a2.x, a2.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.stroke();

        // Crisp core stroke
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = seg.width;
        ctx.beginPath();
        ctx.moveTo(a2.x, a2.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.stroke();
      }
    };

    let rafId = 0;
    let time = 0;

    const renderFrame = (animate: boolean) => {
      const currentTheme = themeRef.current;
      if (currentTheme === 'cosmic') {
        drawCosmicBrahmand(time);
      } else if (currentTheme === 'leaves') {
        drawFallingLeaves(time, animate);
      } else {
        drawEmblemAndGrid(time);
      }
    };

    renderNowRef.current = () => renderFrame(false);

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
      renderFrame(false);
      if (isReduced || document.hidden) return;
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

    const handleResize = () => {
      resize();
      renderFrame(false);
    };

    window.removeEventListener('resize', resize);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener?.('change', handleMotionChange);
    startLoop();

    return () => {
      renderNowRef.current = null;
      window.removeEventListener('resize', handleResize);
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
      className="fixed inset-0 w-screen h-screen pointer-events-none z-0 block"
    />
  );
};

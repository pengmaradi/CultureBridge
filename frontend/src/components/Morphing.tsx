import { useRef, useEffect, useState } from 'react';

// ── Constants ──────────────────────────────────────────────────────────────
const BLOB_COUNT = 10;

// ── Config (tweak here) ────────────────────────────────────────────────────
const CONFIG = {
  moveDuration: { min: 4, max: 8 },        // seconds per waypoint — smaller = faster
  phaseSpeed:   { min: 0.001, max: 0.028 }, // morph speed — larger = faster
  blur:         38,                          // px
  opacity:      { center: 0.9, mid: 0.06 },
  lightness:    { center: 55, mid: 15 },       // % — larger = brighter
  darkHueShift: 180,                           // hue offset in dark mode (0–360)
} as const;

// ── Types ──────────────────────────────────────────────────────────────────

interface BlobState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  size: number;
  hue: number;
  phase: number;
  phaseSpeed: number;
  t: number;
  duration: number;
}

// ── Utils ────────────────────────────────────────────────────────────────
const rand = (min: number, max: number) =>
  min + Math.random() * (max - min);

const smoothstep = (t: number) => t * t * (3 - 2 * t);

// ── Canvas Init ──────────────────────────────────────────
function initCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const offscreen = document.createElement('canvas');
  const offCtx = offscreen.getContext('2d')!;

  let width = 0;
  let height = 0;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    offscreen.width = width;
    offscreen.height = height;
  };

  resize();
  window.addEventListener('resize', resize);

  return {
    ctx,
    offscreen,
    offCtx,
    getSize: () => ({ width, height }),
    cleanup: () => window.removeEventListener('resize', resize),
  };
}

// ── Blob System ──────────────────────────────────────────
function createBlobSystem(width: number, height: number, baseHue = 0): BlobState[] {
  return Array.from({ length: BLOB_COUNT }).map((_, i) => {
    const x = rand(0, width);
    const y = rand(0, height);

    const hue = baseHue + i * 18 + Math.sin(i * 1.3) * 20;

    return {
      x,
      y,
      targetX: rand(0, width),
      targetY: rand(0, height),
      size: 100 + Math.sin(i) * 40,
      hue: hue, // ✅ 非线性颜色
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(CONFIG.phaseSpeed.min, CONFIG.phaseSpeed.max),
      t: 0,
      duration: rand(CONFIG.moveDuration.min, CONFIG.moveDuration.max),
    };
  });
}

// ── Draw Blob（平滑版） ───────────────────────────────────
function drawBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  phase: number,
) {
  const points = 16;
  const step = (Math.PI * 2) / points;
  const pts: { x: number; y: number }[] = [];

  for (let i = 0; i < points; i++) {
    const angle = i * step;
    const wobble =
      1 +
      0.25 * Math.sin(phase + i * 2.1) +
      0.1 * Math.cos(phase * 1.2 + i * 3.2);
    const r = radius * wobble;

    pts.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }

  ctx.beginPath();

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mx = (p.x + next.x) / 2;
    const my = (p.y + next.y) / 2;

    if (i === 0) ctx.moveTo(mx, my);
    else ctx.quadraticCurveTo(p.x, p.y, mx, my);
  }

  ctx.closePath();
}

// ── Animation Loop ───────────────────────────────────────
function startAnimationLoop(
  ctx: CanvasRenderingContext2D,
  offCtx: CanvasRenderingContext2D,
  getSize: () => { width: number; height: number },
  blobs: BlobState[],
) {
  let rafId: number;
  let last = performance.now();

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    const { width, height } = getSize();

    ctx.clearRect(0, 0, width, height);
    offCtx.clearRect(0, 0, width, height);

    for (const b of blobs) {
      // ── Update ──
      b.phase += b.phaseSpeed;
      b.t += dt / b.duration;

      if (b.t >= 1) {
        b.x = b.targetX;
        b.y = b.targetY;
        b.targetX = rand(0, width);
        b.targetY = rand(0, height);
        b.t = 0;
        b.duration = rand(CONFIG.moveDuration.min, CONFIG.moveDuration.max);
      }

      const ease = smoothstep(b.t);
      const cx = b.x + (b.targetX - b.x) * ease;
      const cy = b.y + (b.targetY - b.y) * ease;
      const r = b.size * 1.1;

      // ── Gradient ──
      const grad = offCtx.createRadialGradient(
        cx,
        cy,
        r * 0.2,
        cx,
        cy,
        r,
      );

      grad.addColorStop(0, `hsla(${b.hue}, 100%, 68%, 0.9)`);
      grad.addColorStop(0.6, `hsla(${b.hue + 20}, 100%, 55%, 0.35)`);
      grad.addColorStop(1, `hsla(${b.hue + 30}, 100%, 50%, 0)`);

      // ── Draw ──
      offCtx.save();
      offCtx.filter = `blur(${CONFIG.blur}px)`;
      offCtx.fillStyle = grad;

      drawBlob(offCtx, cx, cy, r, b.phase);
      offCtx.fill();
      offCtx.restore();
    }

    // ── Composite（关键：发光叠加）──
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(offCtx.canvas, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  return () => cancelAnimationFrame(rafId);
}

function useDarkMode() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(
        document.documentElement.classList.contains('dark'),
      );
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  return isDark;
}

// ── Component ──────────────────────────────────────────────────────────────
export default function Morphing() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDark = useDarkMode();
  
  useEffect(() => {
    let baseHue = 20;

    if (isDark) {
      baseHue = 260;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 1️⃣ init canvas
    const { ctx, offCtx, getSize, cleanup } = initCanvas(canvas);

    const { width, height } = getSize();

    // 2️⃣ init blob system
    const blobs = createBlobSystem(width, height, baseHue);

    // 3️⃣ start loop
    const stop = startAnimationLoop(ctx, offCtx, getSize, blobs);

    return () => {
      stop();
      cleanup();
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-1 pointer-events-none bg-gray-900/30 dark:bg-sky-400/10"
    />
  );
}

import { useLayoutEffect, useRef, useState, useMemo } from 'react';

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
interface BlobConfig {
  size: number;
  hue: number;
}

interface BlobState extends BlobConfig {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  phase: number;
  phaseSpeed: number;
  t: number;
  duration: number;
}

// ── Helpers ────────────────────────────────────────────────────────────────
const rand = (min: number, max: number) => min + Math.random() * (max - min);

const smoothstep = (t: number) => t * t * (3 - 2 * t);

function drawBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  phase: number,
) {
  const POINTS = 8;
  ctx.beginPath();
  for (let j = 0; j <= POINTS; j++) {
    const angle = (j / POINTS) * Math.PI * 2;
    const wobble =
      1 +
      0.30 * Math.sin(phase + j * 2.4) +
      0.15 * Math.cos(phase * 1.3 + j * 3.7);
    const x = cx + Math.cos(angle) * radius * wobble;
    const y = cy + Math.sin(angle) * radius * wobble;
    j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function createBlobState(
  config: BlobConfig,
  canvasW: number,
  canvasH: number,
): BlobState {
  return {
    ...config,
    x:          rand(0, canvasW),
    y:          rand(0, canvasH),
    targetX:    rand(0, canvasW),
    targetY:    rand(0, canvasH),
    phase:      rand(0, Math.PI * 2),
    phaseSpeed: rand(CONFIG.phaseSpeed.min, CONFIG.phaseSpeed.max),
    t:          0,
    duration:   rand(CONFIG.moveDuration.min, CONFIG.moveDuration.max),
  };
}

// ── Component ──────────────────────────────────────────────────────────────
export default function Morphing() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  const blobConfigs = useMemo<BlobConfig[]>(
    () =>
      Array.from({ length: BLOB_COUNT }, (_, i) => ({
        size: 100 + Math.sin(i) * 50,
        hue:  i * 36,
      })),
    [],
  );

  // Track dark mode via ref so the animation loop always reads the latest value
  const isDarkRef = useRef(
    document.documentElement.classList.contains('dark'),
  );

  useLayoutEffect(() => {
    const observer = new MutationObserver(() => {
      isDarkRef.current = document.documentElement.classList.contains('dark');
    });
    observer.observe(document.documentElement, {
      attributes:      true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize
    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Offscreen canvas for blur compositing
    const offscreen = document.createElement('canvas');
    const offCtx    = offscreen.getContext('2d')!;

    // Init blobs
    const blobs: BlobState[] = blobConfigs.map((cfg) =>
      createBlobState(cfg, canvas.width, canvas.height),
    );

    // Animation loop
    let rafId: number;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sync offscreen size
      if (
        offscreen.width  !== canvas.width ||
        offscreen.height !== canvas.height
      ) {
        offscreen.width  = canvas.width;
        offscreen.height = canvas.height;
      }
      offCtx.clearRect(0, 0, offscreen.width, offscreen.height);

      for (const b of blobs) {
        b.phase += b.phaseSpeed;
        b.t     += dt / b.duration;

        if (b.t >= 1) {
          b.x        = b.targetX;
          b.y        = b.targetY;
          b.targetX  = rand(0, canvas.width);
          b.targetY  = rand(0, canvas.height);
          b.t        = 0;
          b.duration = rand(CONFIG.moveDuration.min, CONFIG.moveDuration.max);
        }

        const ease = smoothstep(b.t);
        const cx   = b.x + (b.targetX - b.x) * ease;
        const cy   = b.y + (b.targetY - b.y) * ease;
        const r    = b.size * 1.2;

        const hue  = (b.hue + (isDarkRef.current ? CONFIG.darkHueShift : 0)) % 360;
        const lum  = CONFIG.lightness;
        const grad = offCtx.createRadialGradient(
          cx - r * 0.2, cy - r * 0.2, 0,
          cx, cy, r,
        );
        grad.addColorStop(0,   `hsla(${hue},      100%, ${lum.center}%, ${CONFIG.opacity.center})`);
        grad.addColorStop(0.6, `hsla(${hue + 40}, 100%, ${lum.mid}%,    ${CONFIG.opacity.mid})`);
        grad.addColorStop(1,   `hsla(${hue + 60}, 100%, 40%, 0)`);

        offCtx.save();
        offCtx.filter    = `blur(${CONFIG.blur}px)`;
        offCtx.fillStyle = grad;
        drawBlob(offCtx, cx, cy, r, b.phase);
        offCtx.fill();
        offCtx.restore();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(offscreen, 0, 0);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mounted, blobConfigs]);

  if (!mounted) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-1 pointer-events-none bg-sky-400/20 dark:bg-sky-400/10"
    />
  );
}
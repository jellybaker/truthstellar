interface FogPuff {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
}

export interface FogCanvasHandle {
  destroy: () => void;
}

const PASTEL_FOG_COLORS = [
  '162, 206, 255', // pastel blue
  '246, 178, 218', // pastel pink
  '198, 174, 255', // pastel lavender
];

function createPuffs(width: number, height: number, count: number): FogPuff[] {
  const puffs: FogPuff[] = [];
  for (let i = 0; i < count; i++) {
    const seed = (i + 1) * 0.61803398875;
    const fx = (seed * 1.7) % 1;
    const fy = (seed * 2.3) % 1;
    puffs.push({
      x: fx * width,
      y: fy * height,
      radius: Math.max(width, height) * (0.18 + (i % 4) * 0.06),
      vx: 6 + (i % 5) * 3.2,
      vy: ((i % 3) - 1) * 1.6,
      color: PASTEL_FOG_COLORS[i % PASTEL_FOG_COLORS.length],
      alpha: 0.08 + (i % 3) * 0.035,
    });
  }
  return puffs;
}

/**
 * Renders soft pastel fog particles on a lightweight hero canvas.
 * Renders a static frame when prefers-reduced-motion is active.
 */
export function mountFogCanvas(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
): FogCanvasHandle {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { destroy: () => undefined };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let puffs: FogPuff[] = [];
  let rafId = 0;
  let lastTime = performance.now();
  let destroyed = false;

  const resize = (): void => {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = width;
    canvas.height = height;
    if (puffs.length === 0) {
      puffs = createPuffs(width, height, 18);
    }
    drawFrame(0);
  };

  const drawFrame = (dtSeconds: number): void => {
    ctx.clearRect(0, 0, width, height);
    for (const puff of puffs) {
      if (dtSeconds > 0) {
        puff.x += puff.vx * dtSeconds;
        puff.y += puff.vy * dtSeconds;

        if (puff.x - puff.radius > width) {
          puff.x = -puff.radius;
        }
        if (puff.y - puff.radius > height) {
          puff.y = -puff.radius;
        } else if (puff.y + puff.radius < 0) {
          puff.y = height + puff.radius;
        }
      }

      const grad = ctx.createRadialGradient(
        puff.x,
        puff.y,
        0,
        puff.x,
        puff.y,
        puff.radius,
      );
      grad.addColorStop(0, `rgba(${puff.color}, ${puff.alpha})`);
      grad.addColorStop(0.55, `rgba(${puff.color}, ${puff.alpha * 0.45})`);
      grad.addColorStop(1, `rgba(${puff.color}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const tick = (now: number): void => {
    if (destroyed || reducedMotionQuery.matches) {
      return;
    }
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    drawFrame(dt);
    rafId = window.requestAnimationFrame(tick);
  };

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  if (!reducedMotionQuery.matches) {
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  const onMotionChange = (): void => {
    window.cancelAnimationFrame(rafId);
    if (reducedMotionQuery.matches) {
      drawFrame(0);
    } else if (!destroyed) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };
  reducedMotionQuery.addEventListener('change', onMotionChange);

  return {
    destroy: () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      reducedMotionQuery.removeEventListener('change', onMotionChange);
    },
  };
}

import { prefersReducedMotion } from '../core/world.ts';

/**
 * Mounts a small underglow and subtle sparkle particles below the cursor pointer.
 * Skips rendering on coarse/touch pointers and under prefers-reduced-motion.
 */
export function mountCursorGlow(): () => void {
  if (
    prefersReducedMotion() ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return () => undefined;
  }

  const layer = document.createElement('div');
  layer.className = 'cursor-fx';
  layer.setAttribute('aria-hidden', 'true');

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  layer.appendChild(glow);
  document.body.appendChild(layer);

  let lastSparkleTime = 0;
  let lastX = -999;
  let lastY = -999;
  let activeSparkles = 0;
  const maxSparkles = 14;

  const spawnSparkle = (x: number, y: number): void => {
    if (activeSparkles >= maxSparkles) {
      return;
    }
    activeSparkles += 1;

    const dot = document.createElement('span');
    dot.className = 'cursor-sparkle';
    const size = 2 + Math.random() * 1.8;
    dot.style.width = `${size.toFixed(1)}px`;
    dot.style.height = `${size.toFixed(1)}px`;

    const startX = x + (Math.random() - 0.5) * 14;
    const startY = y + 10 + Math.random() * 10;
    const driftX = (Math.random() - 0.5) * 10;
    const driftY = 6 + Math.random() * 10;

    layer.appendChild(dot);

    const anim = dot.animate(
      [
        {
          transform: `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0) scale(1)`,
          opacity: 0.9,
        },
        {
          transform: `translate3d(${(startX + driftX).toFixed(1)}px, ${(startY + driftY).toFixed(1)}px, 0) scale(0.2)`,
          opacity: 0,
        },
      ],
      {
        duration: 420 + Math.random() * 180,
        easing: 'ease-out',
        fill: 'forwards',
      },
    );

    anim.onfinish = () => {
      dot.remove();
      activeSparkles = Math.max(0, activeSparkles - 1);
    };
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
      return;
    }
    const gx = e.clientX + 6;
    const gy = e.clientY + 14;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    glow.classList.add('is-active');

    const now = performance.now();
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (now - lastSparkleTime > 36 && dist > 6) {
      lastSparkleTime = now;
      lastX = e.clientX;
      lastY = e.clientY;
      spawnSparkle(gx, e.clientY);
    }
  };

  const onPointerLeave = (): void => {
    glow.classList.remove('is-active');
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave);

  return () => {
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerleave', onPointerLeave);
    layer.remove();
  };
}

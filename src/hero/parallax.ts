export interface ParallaxHandle {
  destroy: () => void;
}

/**
 * Drives vertical scroll parallax on [data-parallax-speed] layers inside a hero container.
 * Resets offsets to 0px when prefers-reduced-motion is active.
 */
export function mountHeroParallax(container: HTMLElement): ParallaxHandle {
  const layers = Array.from(
    container.querySelectorAll<HTMLElement>('[data-parallax-speed]'),
  );
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafPending = false;
  let destroyed = false;

  const applyOffsets = (): void => {
    rafPending = false;
    if (destroyed) {
      return;
    }

    if (reducedMotionQuery.matches) {
      for (const layer of layers) {
        layer.style.setProperty('--parallax-y', '0px');
      }
      return;
    }

    const heroHeight = Math.max(1, container.offsetHeight);
    const clampedScroll = Math.min(window.scrollY, heroHeight * 1.25);

    for (const layer of layers) {
      const speed = Number(layer.dataset.parallaxSpeed ?? '0');
      const offset = Math.round(clampedScroll * speed * 10) / 10;
      layer.style.setProperty('--parallax-y', `${offset}px`);
    }
  };

  const scheduleUpdate = (): void => {
    if (!rafPending && !destroyed) {
      rafPending = true;
      window.requestAnimationFrame(applyOffsets);
    }
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  reducedMotionQuery.addEventListener('change', scheduleUpdate);
  applyOffsets();

  return {
    destroy: () => {
      destroyed = true;
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      reducedMotionQuery.removeEventListener('change', scheduleUpdate);
    },
  };
}

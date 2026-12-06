import { CONFIG, LOADER_REVEAL } from '../config.ts';
import { prefersReducedMotion } from '../core/world.ts';

const waitForImages = (urls: readonly string[]): Promise<void> => {
  const jobs = urls.map((url) => {
    const image = new Image();
    image.src = url;
    return image.decode().catch(() => undefined);
  });
  return Promise.allSettled(jobs).then(() => undefined);
};

type BankName = (typeof LOADER_REVEAL.order)[number];

export function mountCloudLoader(onReveal: () => void): void {
  const banks = CONFIG.assets.loader;
  const bankUrls = [banks.left, banks.right, banks.top, banks.bottom];
  const overlay = document.createElement('div');
  overlay.className = 'cloud-loader';
  overlay.setAttribute('aria-hidden', 'true');
  const glow = document.createElement('div');
  glow.className = 'cloud-loader__glow';
  glow.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;opacity:0;background:radial-gradient(circle,var(--loader-glow) 0%,transparent 65%)';
  overlay.append(glow);
  overlay.insertAdjacentHTML('beforeend', `
    <img class="cloud-loader__bank cloud-loader__bank--left" src="${banks.left}" alt="">
    <img class="cloud-loader__bank cloud-loader__bank--right" src="${banks.right}" alt="">
    <img class="cloud-loader__bank cloud-loader__bank--top" src="${banks.top}" alt="">
    <img class="cloud-loader__bank cloud-loader__bank--bottom" src="${banks.bottom}" alt="">
  `);
  document.body.append(overlay);

  const previousOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  const startedAt = performance.now();
  let finished = false;
  let hardCapTimer = 0;
  let readyTimer = 0;
  const idleAnimations: Animation[] = [];

  const removeOverlay = (): void => {
    if (!overlay.isConnected) return;
    overlay.remove();
    document.documentElement.style.overflow = previousOverflow;
  };

  const beginReveal = (): void => {
    if (finished) return;
    finished = true;
    window.clearTimeout(hardCapTimer);
    window.clearTimeout(readyTimer);
    const reduced = prefersReducedMotion();
    if (reduced) {
      onReveal();
      const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: CONFIG.loaderTiming.fadeMs,
        easing: 'ease-out',
      });
      void fade.finished.then(removeOverlay, removeOverlay);
      return;
    }

    for (const animation of idleAnimations) animation.cancel();
    const hero = document.querySelector<HTMLElement>('#hero');
    hero?.animate(
      [
        { transform: `scale(${LOADER_REVEAL.heroStartScale})`, opacity: LOADER_REVEAL.heroStartOpacity },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: LOADER_REVEAL.heroDurationMs, easing: 'ease-out' },
    );

    const directions: Record<BankName, { x: string; y: string; nudgeX: string; nudgeY: string }> = {
      top: { x: '0', y: `-${LOADER_REVEAL.outboundViewportPercent}vh`, nudgeX: '0', nudgeY: `${LOADER_REVEAL.anticipationPx}px` },
      left: { x: `-${LOADER_REVEAL.outboundViewportPercent}vw`, y: '0', nudgeX: `${LOADER_REVEAL.anticipationPx}px`, nudgeY: '0' },
      right: { x: `${LOADER_REVEAL.outboundViewportPercent}vw`, y: '0', nudgeX: `-${LOADER_REVEAL.anticipationPx}px`, nudgeY: '0' },
      bottom: { x: '0', y: `${LOADER_REVEAL.outboundViewportPercent}vh`, nudgeX: '0', nudgeY: `-${LOADER_REVEAL.anticipationPx}px` },
    };

    const animateBank = (name: BankName, index: number): Animation | null => {
      const bank = overlay.querySelector<HTMLElement>(`.cloud-loader__bank--${name}`);
      if (!bank) return null;
      bank.style.animation = 'none';
      bank.style.filter = 'drop-shadow(var(--loader-cloud-shadow))';
      const direction = directions[name];
      const rotation = LOADER_REVEAL.rotationDeg[index];
      return bank.animate(
        [
          { offset: 0, transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', opacity: 1 },
          { offset: 0.1, transform: `translate3d(${direction.nudgeX},${direction.nudgeY},0) rotate(${-rotation * 0.25}deg) scale(1)`, opacity: 1 },
          { offset: 0.75, transform: `translate3d(${direction.x},${direction.y},0) rotate(${rotation}deg) scale(${LOADER_REVEAL.scaleEnd})`, opacity: 1 },
          { offset: 1, transform: `translate3d(${direction.x},${direction.y},0) rotate(${rotation}deg) scale(${LOADER_REVEAL.scaleEnd})`, opacity: 0 },
        ],
        { duration: LOADER_REVEAL.bankDurationMs, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' },
      );
    };

    const order = LOADER_REVEAL.order;
    let lastAnimation: Animation | null = null;
    order.forEach((name, index) => {
      window.setTimeout(() => {
        const animation = animateBank(name, index);
        if (index === 1) {
          glow.animate(
            [
              { opacity: 0, offset: 0 },
              { opacity: LOADER_REVEAL.glowPeakOpacity, offset: LOADER_REVEAL.glowPeakAt },
              { opacity: 0, offset: 1 },
            ],
            { duration: LOADER_REVEAL.glowDurationMs, easing: 'ease-in-out' },
          );
        }
        if (index === order.length - 1) lastAnimation = animation;
      }, index * LOADER_REVEAL.bankStaggerMs);
    });
    window.setTimeout(() => {
      if (lastAnimation) {
        void lastAnimation.finished.then(() => {
          onReveal();
          removeOverlay();
        }, () => {
          onReveal();
          removeOverlay();
        });
      } else {
        onReveal();
        removeOverlay();
      }
    }, (order.length - 1) * LOADER_REVEAL.bankStaggerMs + LOADER_REVEAL.bankDurationMs);
  };

  const names = LOADER_REVEAL.order;
  if (!prefersReducedMotion()) names.forEach((name, index) => {
    const bank = overlay.querySelector<HTMLElement>(`.cloud-loader__bank--${name}`);
    if (!bank) return;
    bank.style.animation = 'none';
    bank.style.filter = 'drop-shadow(var(--loader-cloud-shadow))';
    const drift = LOADER_REVEAL.idleDriftPx[index];
    idleAnimations.push(bank.animate(
      [
        { transform: `translate3d(${-drift}px,${drift}px,0)` },
        { transform: `translate3d(${drift}px,${-drift}px,0)` },
      ],
      {
        duration: LOADER_REVEAL.idleDurationMs[index],
        delay: LOADER_REVEAL.idlePhaseMs[index],
        easing: 'ease-in-out',
        iterations: Infinity,
      },
    ));
  });

  hardCapTimer = window.setTimeout(beginReveal, CONFIG.loaderTiming.hardCapMs);
  void (async () => {
    await waitForImages(bankUrls);
    const heroUrls = [
      CONFIG.assets.scene.earth,
      CONFIG.assets.characters.stellaLight,
      CONFIG.assets.characters.milenaLight,
      CONFIG.assets.characters.andrejLight,
      CONFIG.assets.props.balloon,
      CONFIG.assets.brand.titleText,
      CONFIG.assets.brand.titleStar,
      ...CONFIG.assets.fx.fogs,
    ];
    await waitForImages(heroUrls);
    const remaining = Math.max(0, CONFIG.loaderTiming.minWaitMs - (performance.now() - startedAt));
    readyTimer = window.setTimeout(beginReveal, remaining);
  })();
}

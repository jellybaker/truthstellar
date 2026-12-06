import { CONFIG } from '../config.ts';
import { prefersReducedMotion } from '../core/world.ts';

const waitForImages = (urls: readonly string[]): Promise<void> => {
  const jobs = urls.map((url) => {
    const image = new Image();
    image.src = url;
    return image.decode().catch(() => undefined);
  });
  return Promise.allSettled(jobs).then(() => undefined);
};

export function mountCloudLoader(onReveal: () => void): void {
  const banks = CONFIG.assets.loader;
  const imageUrls = [banks.left, banks.right, banks.top, banks.bottom];
  const overlay = document.createElement('div');
  overlay.className = 'cloud-loader';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <img class="cloud-loader__bank cloud-loader__bank--left" src="${banks.left}" alt="">
    <img class="cloud-loader__bank cloud-loader__bank--right" src="${banks.right}" alt="">
    <img class="cloud-loader__bank cloud-loader__bank--top" src="${banks.top}" alt="">
    <img class="cloud-loader__bank cloud-loader__bank--bottom" src="${banks.bottom}" alt="">
  `;
  document.body.append(overlay);

  const previousOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  const startedAt = performance.now();
  let finished = false;
  let hardCapTimer = 0;

  const removeOverlay = (): void => {
    if (!overlay.isConnected) return;
    overlay.remove();
    document.documentElement.style.overflow = previousOverflow;
  };

  const reveal = (): void => {
    if (finished) return;
    finished = true;
    window.clearTimeout(hardCapTimer);
    onReveal();
    overlay.classList.add(prefersReducedMotion() ? 'cloud-loader--fade' : 'cloud-loader--reveal');
    window.setTimeout(
      removeOverlay,
      prefersReducedMotion() ? CONFIG.loaderTiming.fadeMs : CONFIG.loaderTiming.slideMs,
    );
  };

  hardCapTimer = window.setTimeout(reveal, CONFIG.loaderTiming.hardCapMs);
  void (async () => {
    await waitForImages(imageUrls);
    const heroUrls = [
      CONFIG.assets.scene.earth,
      CONFIG.assets.characters.stellaLight,
      CONFIG.assets.characters.milenaLight,
      CONFIG.assets.characters.andrejLight,
      CONFIG.assets.props.balloon,
      CONFIG.assets.brand.titleText,
      CONFIG.assets.brand.titleStar,
    ];
    await waitForImages(heroUrls);
    const remaining = Math.max(0, CONFIG.loaderTiming.minWaitMs - (performance.now() - startedAt));
    window.setTimeout(reveal, remaining);
  })();

}

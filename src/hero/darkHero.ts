import { CONFIG } from '../config.ts';
import { getTransparentCutoutUrl } from '../utils/cutout.ts';
import {
  buildBackCloudsHtml,
  buildForegroundCloudHtml,
  hydrateHeroClouds,
} from './cloudLayers.ts';
import { mountHeroParallax, type ParallaxHandle } from './parallax.ts';

export interface DarkHeroHandle {
  destroy: () => void;
}

function hydrateDarkCutout(
  img: HTMLImageElement | null,
  src: string,
  options: Parameters<typeof getTransparentCutoutUrl>[1],
  isDestroyed: () => boolean,
): void {
  if (!img) {
    return;
  }
  void getTransparentCutoutUrl(src, options).then((url) => {
    if (isDestroyed()) {
      return;
    }
    img.src = url;
    img.classList.add('is-ready');
  });
}

/**
 * Pre-warms dark-world assets in the background while in the light world
 * so the balloon -> missile and scene swap happen instantaneously on click.
 */
export function preloadDarkHeroAssets(): void {
  void getTransparentCutoutUrl(CONFIG.assets.characters.stellaDark, { mode: 'white' });
  void getTransparentCutoutUrl(CONFIG.assets.props.missile, { mode: 'white' });
  void getTransparentCutoutUrl(CONFIG.assets.earthDark, {
    mode: 'white',
    threshold: 245,
    topEdgeOnly: true,
    maxChroma: 18,
  });

  for (const src of [CONFIG.assets.galaxyDark, CONFIG.assets.characters.milenaDark]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }
}

/**
 * Mounts the Midnight Void hero:
 * - galaxy-dark backdrop + monochrome earth-bg horizon + drifting clouds
 * - Milena dark, Stella dark, and Andrej standing together
 * - Locked stationary missile that returns to the light world when clicked twice
 */
export function mountDarkHero(
  container: HTMLElement,
  onReturnToLight: () => void,
): DarkHeroHandle {
  let destroyed = false;
  let missileClicks = 0;

  container.innerHTML = `
    <section
      class="hero-dark"
      data-testid="dark-hero"
      aria-label="TruthStellar Midnight Void"
    >
      <div class="hero-dark-galaxy-wrap" aria-hidden="true">
        <img
          class="hero-dark-galaxy-img"
          src="${CONFIG.assets.galaxyDark}"
          alt=""
          decoding="async"
        />
      </div>

      <div class="hero-parallax-layer hero-earth" data-parallax-speed="0.16" aria-hidden="true">
        <div class="hero-earth-inner">
          <img class="hero-earth-img" data-dark-cutout="earthDark" data-testid="earth-dark" alt="" decoding="async" />
        </div>
      </div>

      ${buildBackCloudsHtml()}

      <div class="hero-dark-stage">
        <div class="hero-dark-layer hero-parallax-layer" data-parallax-speed="0.16">
          <img
            class="hero-dark-img"
            src="${CONFIG.assets.characters.milenaDark}"
            alt="Milena"
            data-testid="milena-dark"
            decoding="async"
          />
        </div>
        <div class="hero-dark-layer hero-parallax-layer" data-parallax-speed="0.16">
          <img
            class="hero-dark-img"
            src="${CONFIG.assets.characters.andrejLight}"
            alt="Andrej"
            data-testid="andrej-dark"
            decoding="async"
          />
        </div>
        <div class="hero-dark-layer hero-parallax-layer" data-parallax-speed="0.16">
          <img
            class="hero-dark-img hero-dark-img--cutout"
            data-dark-cutout="stellaDark"
            data-testid="stella-dark"
            alt="Stella"
            decoding="async"
          />
        </div>
        <div class="hero-dark-layer hero-dark-missile">
          <img
            class="hero-dark-img hero-dark-img--cutout"
            data-dark-cutout="missile"
            data-testid="missile-prop"
            alt="Missile locked in the sky"
            decoding="async"
          />
          <button
            type="button"
            class="hero-missile-hit"
            data-testid="missile-trigger"
            aria-label="Click the missile twice to return to the light world"
          ></button>
        </div>
      </div>

      ${buildForegroundCloudHtml()}
    </section>
  `;

  const heroEl = container.querySelector<HTMLElement>('.hero-dark');
  const missileBtn = container.querySelector<HTMLButtonElement>('[data-testid="missile-trigger"]');

  hydrateDarkCutout(
    container.querySelector('[data-dark-cutout="earthDark"]'),
    CONFIG.assets.earthDark,
    { mode: 'white', threshold: 245, topEdgeOnly: true, maxChroma: 18 },
    () => destroyed,
  );
  hydrateDarkCutout(
    container.querySelector('[data-dark-cutout="stellaDark"]'),
    CONFIG.assets.characters.stellaDark,
    { mode: 'white' },
    () => destroyed,
  );
  hydrateDarkCutout(
    container.querySelector('[data-dark-cutout="missile"]'),
    CONFIG.assets.props.missile,
    { mode: 'white' },
    () => destroyed,
  );
  hydrateHeroClouds(container, () => destroyed);

  const parallaxHandle: ParallaxHandle | null =
    heroEl ? mountHeroParallax(heroEl) : null;

  const handleMissileClick = (): void => {
    missileClicks += 1;
    if (missileBtn) {
      missileBtn.dataset.missileClicks = String(missileClicks);
    }
    if (missileClicks >= 2) {
      missileClicks = 0;
      onReturnToLight();
    }
  };
  missileBtn?.addEventListener('click', handleMissileClick);

  return {
    destroy: () => {
      destroyed = true;
      missileBtn?.removeEventListener('click', handleMissileClick);
      parallaxHandle?.destroy();
      container.innerHTML = '';
    },
  };
}

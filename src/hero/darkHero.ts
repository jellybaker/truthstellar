import { CONFIG } from '../config.ts';
import { getTransparentCutoutUrl } from '../utils/cutout.ts';

export interface DarkHeroHandle {
  destroy: () => void;
}

function hydrateDarkCutout(
  img: HTMLImageElement | null,
  src: string,
  isDestroyed: () => boolean,
): void {
  if (!img) {
    return;
  }
  void getTransparentCutoutUrl(src, { mode: 'white' }).then((url) => {
    if (isDestroyed()) {
      return;
    }
    img.src = url;
    img.classList.add('is-ready');
  });
}

/**
 * Pre-warms dark-world cutouts in the background while in the light world
 * so the balloon -> missile and character swap happen instantaneously on click.
 */
export function preloadDarkHeroAssets(): void {
  void getTransparentCutoutUrl(CONFIG.assets.characters.stellaDark, { mode: 'white' });
  void getTransparentCutoutUrl(CONFIG.assets.props.missile, { mode: 'white' });
  const milenaPreload = new Image();
  milenaPreload.decoding = 'async';
  milenaPreload.src = CONFIG.assets.characters.milenaDark;
}

/**
 * Mounts the Midnight Void hero:
 * - Strictly monochrome (#000, #fff, greys; zero hue)
 * - Swaps Stella and Milena to their dark cutouts while keeping Andrej's cutout
 * - Morphs the balloon into the missile and locks it stationary in the sky
 */
export function mountDarkHero(container: HTMLElement): DarkHeroHandle {
  let destroyed = false;

  container.innerHTML = `
    <section
      class="hero-dark"
      data-testid="dark-hero"
      aria-label="TruthStellar Midnight Void"
    >
      <div class="hero-dark-stage">
        <div class="hero-dark-layer">
          <img
            class="hero-dark-img"
            src="${CONFIG.assets.characters.milenaDark}"
            alt="Milena"
            data-testid="milena-dark"
            decoding="async"
          />
        </div>
        <div class="hero-dark-layer">
          <img
            class="hero-dark-img"
            src="${CONFIG.assets.characters.andrejLight}"
            alt="Andrej"
            data-testid="andrej-dark"
            decoding="async"
          />
        </div>
        <div class="hero-dark-layer">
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
        </div>
      </div>
    </section>
  `;

  hydrateDarkCutout(
    container.querySelector('[data-dark-cutout="stellaDark"]'),
    CONFIG.assets.characters.stellaDark,
    () => destroyed,
  );
  hydrateDarkCutout(
    container.querySelector('[data-dark-cutout="missile"]'),
    CONFIG.assets.props.missile,
    () => destroyed,
  );

  return {
    destroy: () => {
      destroyed = true;
      container.innerHTML = '';
    },
  };
}

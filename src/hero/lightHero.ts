import { CONFIG } from '../config.ts';
import { getTransparentCutoutUrl } from '../utils/cutout.ts';
import {
  buildBackCloudsHtml,
  buildForegroundCloudHtml,
  hydrateHeroClouds,
} from './cloudLayers.ts';
import { mountFogCanvas, type FogCanvasHandle } from './fogCanvas.ts';
import { mountHeroParallax, type ParallaxHandle } from './parallax.ts';

export interface LightHeroHandle {
  destroy: () => void;
}

function hydrateCutout(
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
 * Mounts the Light Hero (single galaxy backdrop, CSS + canvas fog, Earth horizon,
 * multi-speed cloud and character parallax, bobbing clickable balloon, and wordmark).
 */
export function mountLightHero(
  container: HTMLElement,
  onTriggerBalloon: () => void,
): LightHeroHandle {
  let destroyed = false;

  container.innerHTML = `
    <section class="hero-light" aria-label="TruthStellar Light World Hero">
      <div class="hero-galaxy-wrap">
        <img
          class="hero-galaxy-img"
          src="${CONFIG.assets.galaxyLight}"
          alt=""
          aria-hidden="true"
          decoding="async"
        />
        <div class="hero-galaxy-tint" aria-hidden="true"></div>
      </div>

      <div class="hero-fog-css" aria-hidden="true">
        <div class="hero-fog-band hero-fog-band--one"></div>
        <div class="hero-fog-band hero-fog-band--two"></div>
      </div>

      <canvas class="hero-fog-canvas" aria-hidden="true"></canvas>

      <div class="hero-parallax-layer hero-earth" data-parallax-speed="0.16" aria-hidden="true">
        <div class="hero-earth-inner">
          <img class="hero-earth-img" data-cutout="earthLight" data-testid="earth-light" alt="" decoding="async" />
        </div>
      </div>

      ${buildBackCloudsHtml()}

      <div class="hero-parallax-layer hero-wordmark" data-parallax-speed="0.10">
        <div class="hero-wordmark-inner">
          <h1 class="hero-wordmark-heading">
            <img
              class="hero-wordmark-img"
              src="${CONFIG.assets.wordmark}"
              alt="TruthStellar"
              decoding="async"
            />
          </h1>
        </div>
      </div>

      <div class="hero-stage-wrap">
        <div class="hero-stage-layer" data-parallax-speed="0.16">
          <img
            class="hero-stage-img"
            src="${CONFIG.assets.characters.milenaLight}"
            alt="Milena"
            decoding="async"
          />
        </div>
        <div class="hero-stage-layer" data-parallax-speed="0.16">
          <img
            class="hero-stage-img"
            src="${CONFIG.assets.characters.andrejLight}"
            alt="Andrej"
            decoding="async"
          />
        </div>
        <div class="hero-stage-layer" data-parallax-speed="0.16">
          <img
            class="hero-stage-img hero-stage-img--cutout"
            data-cutout="stellaLight"
            alt="Stella"
            decoding="async"
          />
        </div>
        <div class="hero-stage-layer" data-parallax-speed="0.22">
          <div class="hero-balloon-bob">
            <img
              class="hero-stage-img hero-stage-img--cutout"
              data-cutout="balloon"
              alt=""
              aria-hidden="true"
              decoding="async"
            />
            <button
              type="button"
              class="hero-balloon-hit"
              data-testid="balloon-trigger"
              aria-label="Click the red balloon"
            ></button>
          </div>
        </div>
      </div>

      ${buildForegroundCloudHtml()}
    </section>
  `;

  const heroEl = container.querySelector<HTMLElement>('.hero-light');
  const fogCanvas = container.querySelector<HTMLCanvasElement>('.hero-fog-canvas');
  const balloonBtn = container.querySelector<HTMLButtonElement>('[data-testid="balloon-trigger"]');

  hydrateCutout(
    container.querySelector('[data-cutout="earthLight"]'),
    CONFIG.assets.earthLight,
    { mode: 'white', threshold: 230, topEdgeOnly: true, maxChroma: 18 },
    () => destroyed,
  );
  hydrateCutout(
    container.querySelector('[data-cutout="stellaLight"]'),
    CONFIG.assets.characters.stellaLight,
    { mode: 'white' },
    () => destroyed,
  );
  hydrateCutout(
    container.querySelector('[data-cutout="balloon"]'),
    CONFIG.assets.props.balloon,
    { mode: 'white' },
    () => destroyed,
  );
  hydrateHeroClouds(container, () => destroyed);

  const fogHandle: FogCanvasHandle | null =
    heroEl && fogCanvas ? mountFogCanvas(fogCanvas, heroEl) : null;
  const parallaxHandle: ParallaxHandle | null =
    heroEl ? mountHeroParallax(heroEl) : null;

  const handleClick = (): void => {
    onTriggerBalloon();
  };
  balloonBtn?.addEventListener('click', handleClick);

  return {
    destroy: () => {
      destroyed = true;
      balloonBtn?.removeEventListener('click', handleClick);
      fogHandle?.destroy();
      parallaxHandle?.destroy();
    },
  };
}

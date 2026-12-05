import { CONFIG } from '../config.ts';
import { getTransparentCutoutUrl } from '../utils/cutout.ts';
import { mountFogCanvas, type FogCanvasHandle } from './fogCanvas.ts';
import { mountHeroParallax, type ParallaxHandle } from './parallax.ts';

export interface LightHeroHandle {
  destroy: () => void;
}

function hydrateCutout(img: HTMLImageElement | null, src: string): void {
  if (!img) {
    return;
  }
  void getTransparentCutoutUrl(src, { mode: 'white' }).then((url) => {
    img.src = url;
    img.classList.add('is-ready');
  });
}

/**
 * Mounts the Milestone 2 Light Hero (single galaxy backdrop, CSS + canvas fog,
 * multi-speed cloud and character parallax, bobbing clickable balloon, and wordmark).
 */
export function mountLightHero(
  container: HTMLElement,
  onTriggerBalloon: () => void,
): LightHeroHandle {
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

      <div class="hero-clouds-back" aria-hidden="true">
        <div class="hero-parallax-layer hero-cloud hero-cloud--trio" data-parallax-speed="0.08">
          <div class="hero-cloud-inner">
            <img class="hero-cloud-img" data-cutout="cloudsTrio" alt="" decoding="async" />
          </div>
        </div>
        <div class="hero-parallax-layer hero-cloud hero-cloud--1" data-parallax-speed="0.11">
          <div class="hero-cloud-inner">
            <img class="hero-cloud-img" data-cutout="cloud1" alt="" decoding="async" />
          </div>
        </div>
        <div class="hero-parallax-layer hero-cloud hero-cloud--2" data-parallax-speed="0.13">
          <div class="hero-cloud-inner">
            <img class="hero-cloud-img" data-cutout="cloud2" alt="" decoding="async" />
          </div>
        </div>
        <div class="hero-parallax-layer hero-cloud hero-cloud--better-1" data-parallax-speed="0.15">
          <div class="hero-cloud-inner">
            <img class="hero-cloud-img" data-cutout="cloudBetter1" alt="" decoding="async" />
          </div>
        </div>
        <div class="hero-parallax-layer hero-cloud hero-cloud--better-2" data-parallax-speed="0.17">
          <div class="hero-cloud-inner">
            <img class="hero-cloud-img" data-cutout="cloudBetter2" alt="" decoding="async" />
          </div>
        </div>
        <div class="hero-parallax-layer hero-cloud hero-cloud--better-3" data-parallax-speed="0.19">
          <div class="hero-cloud-inner">
            <img class="hero-cloud-img" data-cutout="cloudBetter3" alt="" decoding="async" />
          </div>
        </div>
      </div>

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
        <div class="hero-stage-layer" data-parallax-speed="0.18">
          <img
            class="hero-stage-img"
            src="${CONFIG.assets.characters.andrejLight}"
            alt="Andrej"
            decoding="async"
          />
        </div>
        <div class="hero-stage-layer" data-parallax-speed="0.22">
          <img
            class="hero-stage-img hero-stage-img--cutout"
            data-cutout="stellaLight"
            alt="Stella"
            decoding="async"
          />
        </div>
        <div class="hero-stage-layer" data-parallax-speed="0.26">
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

      <div class="hero-parallax-layer hero-cloud-foreground" data-parallax-speed="0.34" aria-hidden="true">
        <div class="hero-cloud-foreground-inner">
          <img class="hero-cloud-foreground-img" data-cutout="cloudForeground" alt="" decoding="async" />
        </div>
      </div>
    </section>
  `;

  const heroEl = container.querySelector<HTMLElement>('.hero-light');
  const fogCanvas = container.querySelector<HTMLCanvasElement>('.hero-fog-canvas');
  const balloonBtn = container.querySelector<HTMLButtonElement>('[data-testid="balloon-trigger"]');

  hydrateCutout(container.querySelector('[data-cutout="stellaLight"]'), CONFIG.assets.characters.stellaLight);
  hydrateCutout(container.querySelector('[data-cutout="balloon"]'), CONFIG.assets.props.balloon);
  hydrateCutout(container.querySelector('[data-cutout="cloudForeground"]'), CONFIG.assets.fx.cloudForeground);
  hydrateCutout(container.querySelector('[data-cutout="cloudsTrio"]'), CONFIG.assets.fx.cloudsTrio);
  hydrateCutout(container.querySelector('[data-cutout="cloud1"]'), CONFIG.assets.fx.cloud1);
  hydrateCutout(container.querySelector('[data-cutout="cloud2"]'), CONFIG.assets.fx.cloud2);
  hydrateCutout(container.querySelector('[data-cutout="cloudBetter1"]'), CONFIG.assets.fx.cloudBetter1);
  hydrateCutout(container.querySelector('[data-cutout="cloudBetter2"]'), CONFIG.assets.fx.cloudBetter2);
  hydrateCutout(container.querySelector('[data-cutout="cloudBetter3"]'), CONFIG.assets.fx.cloudBetter3);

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
      balloonBtn?.removeEventListener('click', handleClick);
      fogHandle?.destroy();
      parallaxHandle?.destroy();
    },
  };
}

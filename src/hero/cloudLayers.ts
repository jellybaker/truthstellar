import { CONFIG } from '../config.ts';
import { getTransparentCutoutUrl } from '../utils/cutout.ts';

interface CloudLayerSpec {
  readonly key: keyof typeof CONFIG.assets.fx;
  readonly className: string;
  readonly parallaxSpeed: string;
}

const BACK_CLOUD_LAYERS: readonly CloudLayerSpec[] = [
  { key: 'cloudsTrio', className: 'hero-cloud--trio', parallaxSpeed: '0.08' },
  { key: 'cloud1', className: 'hero-cloud--1', parallaxSpeed: '0.11' },
  { key: 'cloud2', className: 'hero-cloud--2', parallaxSpeed: '0.13' },
  { key: 'cloudBetter1', className: 'hero-cloud--better-1', parallaxSpeed: '0.15' },
  { key: 'cloudBetter2', className: 'hero-cloud--better-2', parallaxSpeed: '0.17' },
  { key: 'cloudBetter3', className: 'hero-cloud--better-3', parallaxSpeed: '0.19' },
];

export function buildBackCloudsHtml(): string {
  const items = BACK_CLOUD_LAYERS.map(
    (layer) => `
      <div class="hero-parallax-layer hero-cloud ${layer.className}" data-parallax-speed="${layer.parallaxSpeed}">
        <div class="hero-cloud-inner">
          <img class="hero-cloud-img" data-cutout="${layer.key}" alt="" decoding="async" />
        </div>
      </div>
    `,
  ).join('');

  return `<div class="hero-clouds-back" aria-hidden="true">${items}</div>`;
}

export function buildForegroundCloudHtml(): string {
  return `
    <div class="hero-parallax-layer hero-cloud-foreground" data-parallax-speed="0.34" aria-hidden="true">
      <div class="hero-cloud-foreground-inner">
        <img class="hero-cloud-foreground-img" data-cutout="cloudForeground" alt="" decoding="async" />
      </div>
    </div>
  `;
}

export function hydrateHeroClouds(
  container: HTMLElement,
  isDestroyed: () => boolean = () => false,
): void {
  const hydrate = (key: keyof typeof CONFIG.assets.fx): void => {
    const img = container.querySelector<HTMLImageElement>(`[data-cutout="${key}"]`);
    if (!img) {
      return;
    }
    void getTransparentCutoutUrl(CONFIG.assets.fx[key], { mode: 'white' }).then((url) => {
      if (isDestroyed()) {
        return;
      }
      img.src = url;
      img.classList.add('is-ready');
    });
  };

  for (const layer of BACK_CLOUD_LAYERS) {
    hydrate(layer.key);
  }
  hydrate('cloudForeground');
}

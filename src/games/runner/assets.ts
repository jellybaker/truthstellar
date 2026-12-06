import type { RunnerAssets } from './types';

const base = import.meta.env.BASE_URL;

export const assetPaths = {
  stella: `${base}assets/games/runner/stella-pixel.webp`,
  milena: `${base}assets/games/runner/milena-pixel.webp`,
  andrej: `${base}assets/games/runner/andrej-pixel.webp`,
  building: `${base}assets/games/runner/pixel-buildings.webp`,
  plane: `${base}assets/games/runner/plane-pixel.webp`,
  cloud: `${base}assets/fx/paper-cloud-1.webp`,
  star: `${base}assets/brand/title-star.webp`,
} as const;

export function preloadAssets(done: (assets: RunnerAssets) => void): () => void {
  const assets: RunnerAssets = {
    stella: null, milena: null, andrej: null,
    building: null, plane: null, cloud: null, star: null,
  };
  const keys = Object.keys(assetPaths) as Array<keyof typeof assetPaths>;
  const cleanups: Array<() => void> = [];
  let remaining = keys.length;
  const finish = () => {
    remaining -= 1;
    if (remaining === 0) done(assets);
  };

  for (const key of keys) {
    const img = new Image();
    assets[key] = img;
    const settle = (ok: boolean) => {
      if (!ok) assets[key] = null;
      img.onload = null;
      img.onerror = null;
      finish();
    };
    img.onload = () => settle(true);
    img.onerror = () => settle(false);
    cleanups.push(() => { img.onload = null; img.onerror = null; });
    img.src = assetPaths[key];
  }
  return () => { for (const cleanup of cleanups) cleanup(); };
}

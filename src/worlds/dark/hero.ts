import { CONFIG } from '../../config.ts';
import { prefersReducedMotion } from '../../core/world.ts';

export interface DarkHeroHandle {
  destroy: () => void;
}

/**
 * Preloads dark-world cutouts while idle in the light world for instant transitions.
 */
export function preloadDarkAssets(): void {
  for (const src of [
    CONFIG.assets.characters.milenaDark,
    CONFIG.assets.characters.stellaDark,
    CONFIG.assets.props.bomb,
  ]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }
}

/**
 * Mounts the dark-world diorama actors:
 * - Milena & Stella dark cutouts (monochrome)
 * - Andrej light cutout kept visible and NOT grayscale (per owner instruction)
 * - Fixed bomb prop replacing the balloon (click twice to return to light)
 * - One falling bomb spawned every 4 seconds (respecting prefers-reduced-motion)
 */
export function mountDarkActors(
  actorsMount: HTMLElement,
  rainMount: HTMLElement,
  onReturnToLight: () => void,
): DarkHeroHandle {
  const { characters, props } = CONFIG.assets;
  let destroyed = false;
  let bombClicks = 0;

  actorsMount.innerHTML = `
    <div class="px ch dk" id="milena-d" data-d="12">
      <div class="bob s" style="height:100%">
        <img src="${characters.milenaDark}" alt="Milena, crossed out" data-testid="milena-dark">
      </div>
    </div>
    <div class="px ch dk" id="andrej-dark" style="left:56%;height:31%" data-d="12">
      <div class="bob s" style="height:100%">
        <img src="${characters.andrejLight}" alt="Andrej" data-testid="andrej-dark">
      </div>
    </div>
    <div class="px ch dk" id="stella-d" data-d="14">
      <div class="bob" style="height:100%">
        <img src="${characters.stellaDark}" alt="Stella, crossed out" data-testid="stella-dark">
      </div>
    </div>
    <button
      class="px"
      id="bomb"
      type="button"
      data-d="20"
      data-testid="bomb-trigger"
      aria-label="Click the missile twice to return to the light world"
    >
      <img src="${props.bomb}" alt="Missile locked in the sky" data-testid="missile-prop">
    </button>
  `;

  rainMount.innerHTML = `<div class="rain" aria-hidden="true"></div>`;
  const rainLayer = rainMount.querySelector<HTMLElement>('.rain');

  const spawnSingleBomb = (): void => {
    if (destroyed || !rainLayer || document.hidden || prefersReducedMotion()) {
      return;
    }
    const img = new Image();
    img.src = props.bomb;
    img.alt = '';
    img.style.left = `${(10 + Math.random() * 80).toFixed(1)}%`;
    img.style.width = `${Math.round(28 + Math.random() * 20)}px`;
    img.addEventListener(
      'animationend',
      () => {
        img.remove();
      },
      { once: true },
    );
    rainLayer.appendChild(img);
  };

  const intervalId = window.setInterval(spawnSingleBomb, 4000);

  const bombBtn = actorsMount.querySelector<HTMLButtonElement>('#bomb');
  const handleBombClick = (): void => {
    bombClicks += 1;
    if (bombBtn) {
      bombBtn.dataset.bombClicks = String(bombClicks);
    }
    if (bombClicks >= 2) {
      bombClicks = 0;
      onReturnToLight();
    }
  };
  bombBtn?.addEventListener('click', handleBombClick);

  return {
    destroy: () => {
      destroyed = true;
      window.clearInterval(intervalId);
      bombBtn?.removeEventListener('click', handleBombClick);
      actorsMount.innerHTML = '';
      rainMount.innerHTML = '';
    },
  };
}

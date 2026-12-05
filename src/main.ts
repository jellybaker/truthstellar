import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/darkHero.css';
import './styles/hub.css';
import { CONFIG } from './config.ts';
import {
  mountDarkHero,
  preloadDarkHeroAssets,
  type DarkHeroHandle,
} from './hero/darkHero.ts';
import { mountLightHero, type LightHeroHandle } from './hero/lightHero.ts';
import { mountLightHub, type LightHubHandle } from './hub/lightHub.ts';
import { worldMachine, type WorldState } from './state/world.ts';

function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <main class="scaffold-shell" data-testid="scaffold-shell">
      <div data-hero-mount class="light-only-slot"></div>
      <div data-dark-hero-mount class="dark-only-slot"></div>
      <div data-hub-mount class="light-only-slot"></div>

      <section class="scaffold-band scaffold-hub dark-only-slot" aria-labelledby="narrative-heading">
        <div class="scaffold-inner">
          <p class="scaffold-label">M5 Slot Placeholder (Dark World Only)</p>
          <h1 id="narrative-heading" class="scaffold-title">The Midnight Void</h1>
          <p class="scaffold-copy">
            Monochrome void locked. Reserved for Andrej's letter and son's drawing.
          </p>
          <div>
            <span class="scaffold-status" data-testid="world-status" aria-live="polite"></span>
          </div>
        </div>
      </section>

      <footer class="scaffold-band scaffold-footer">
        <div class="scaffold-inner">
          <p class="scaffold-label">TruthStellar · Bottom Boundary</p>
          <p class="scaffold-copy">
            Assets base: ${CONFIG.assetBasePath} · Reduced motion respected.
          </p>
        </div>
      </footer>
    </main>
  `;

  const heroMount = root.querySelector<HTMLElement>('[data-hero-mount]');
  const darkHeroMount = root.querySelector<HTMLElement>('[data-dark-hero-mount]');
  const hubMount = root.querySelector<HTMLElement>('[data-hub-mount]');
  const statusEl = root.querySelector<HTMLElement>('[data-testid="world-status"]');

  let heroHandle: LightHeroHandle | null = null;
  let darkHeroHandle: DarkHeroHandle | null = null;
  let hubHandle: LightHubHandle | null = null;

  if (heroMount) {
    heroHandle = mountLightHero(heroMount, () => {
      worldMachine.trigger();
    });
  }

  if (hubMount) {
    hubHandle = mountLightHub(hubMount);
  }

  // Pre-warm dark-world cutouts after initial light-world frame settles.
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => preloadDarkHeroAssets());
  } else {
    globalThis.setTimeout(preloadDarkHeroAssets, 400);
  }

  const syncState = (state: WorldState): void => {
    if (statusEl) {
      statusEl.textContent = `world: ${state.world} | triggered: ${state.triggered}`;
    }
    if (state.triggered) {
      if (heroHandle) {
        heroHandle.destroy();
        heroHandle = null;
        if (heroMount) {
          heroMount.innerHTML = '';
        }
      }
      if (hubHandle) {
        hubHandle.unmount();
        hubHandle = null;
      }
      if (darkHeroMount && !darkHeroHandle) {
        darkHeroHandle = mountDarkHero(darkHeroMount);
        if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }
    }
  };

  worldMachine.bindRoot(document.documentElement);
  worldMachine.subscribe(syncState);
}

const appRoot = document.getElementById('app');
if (appRoot) {
  mountApp(appRoot);
}

import './styles/tokens.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/darkHero.css';
import './styles/darkNarrative.css';
import './styles/hub.css';
import { registerFonts } from './styles/fonts.ts';
import {
  mountDarkHero,
  preloadDarkHeroAssets,
  type DarkHeroHandle,
} from './hero/darkHero.ts';
import { mountLightHero, type LightHeroHandle } from './hero/lightHero.ts';
import { mountLightHub, type LightHubHandle } from './hub/lightHub.ts';
import {
  mountDarkNarrative,
  type DarkNarrativeHandle,
} from './narrative/darkNarrative.ts';
import { worldMachine, type WorldState } from './state/world.ts';

function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <main class="scaffold-shell" data-testid="scaffold-shell">
      <div data-hero-mount class="light-only-slot"></div>
      <div data-hub-mount class="light-only-slot"></div>
      <div data-dark-hero-mount class="dark-only-slot"></div>
      <div data-dark-narrative-mount class="dark-only-slot"></div>

      <footer class="scaffold-band scaffold-footer">
        <div class="scaffold-inner">
          <p class="scaffold-label">TruthStellar</p>
        </div>
      </footer>
    </main>
  `;

  const heroMount = root.querySelector<HTMLElement>('[data-hero-mount]');
  const hubMount = root.querySelector<HTMLElement>('[data-hub-mount]');
  const darkHeroMount = root.querySelector<HTMLElement>('[data-dark-hero-mount]');
  const darkNarrativeMount = root.querySelector<HTMLElement>('[data-dark-narrative-mount]');

  let heroHandle: LightHeroHandle | null = null;
  let hubHandle: LightHubHandle | null = null;
  let darkHeroHandle: DarkHeroHandle | null = null;
  let darkNarrativeHandle: DarkNarrativeHandle | null = null;

  // Pre-warm dark-world cutouts after initial light-world frame settles.
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => preloadDarkHeroAssets());
  } else {
    globalThis.setTimeout(preloadDarkHeroAssets, 400);
  }

  const syncState = (state: WorldState): void => {
    if (state.world === 'dark') {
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
        darkHeroHandle = mountDarkHero(darkHeroMount, () => {
          worldMachine.revert();
        });
      }
      if (darkNarrativeMount && !darkNarrativeHandle) {
        darkNarrativeHandle = mountDarkNarrative(darkNarrativeMount);
      }
    } else {
      if (darkHeroHandle) {
        darkHeroHandle.destroy();
        darkHeroHandle = null;
      }
      if (darkNarrativeHandle) {
        darkNarrativeHandle.destroy();
        darkNarrativeHandle = null;
      }
      if (heroMount && !heroHandle) {
        heroHandle = mountLightHero(heroMount, () => {
          worldMachine.trigger();
        });
      }
      if (hubMount && !hubHandle) {
        hubHandle = mountLightHub(hubMount);
      }
    }

    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  worldMachine.bindRoot(document.documentElement);
  worldMachine.subscribe(syncState);
}

const appRoot = document.getElementById('app');
if (appRoot) {
  registerFonts();
  mountApp(appRoot);
}

import './styles/tokens.css';
import './styles/base.css';
import './styles/cursor.css';
import './styles/window.css';
import './styles/light.css';
import './styles/dark.css';
import { mountCursorGlow } from './components/CursorGlow.ts';
import { prefersReducedMotion, worldMachine, type WorldState } from './core/world.ts';
import { CONFIG } from './config.ts';
import { registerFonts } from './styles/fonts.ts';
import { mountDarkActors, preloadDarkAssets, type DarkHeroHandle } from './worlds/dark/hero.ts';
import {
  mountDarkNarrative,
  type DarkNarrativeHandle,
} from './worlds/dark/narrative.ts';
import {
  buildSharedHeroShellHtml,
  mountLightActors,
  type LightHeroHandle,
} from './worlds/light/hero.ts';
import { mountLightHub, type LightHubHandle } from './worlds/light/hub.ts';
import { buildSkyHtml, mountSky } from './worlds/light/sky.ts';

function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div class="site-shell">
      ${buildSkyHtml()}
      ${buildSharedHeroShellHtml()}
      <main>
        <div data-light-hub></div>
        <div data-dark-narrative></div>
      </main>
      <footer class="site-footer">
        <img class="site-footer__cloud" src="${CONFIG.assets.fx.cloudForeground}" alt="" aria-hidden="true">
        <span>TruthStellar</span>
      </footer>
    </div>
  `;

  const skyEl = root.querySelector<HTMLElement>('#sky');
  const heroEl = root.querySelector<HTMLElement>('#hero');
  const actorsMount = root.querySelector<HTMLElement>('[data-world-actors]');
  const rainMount = root.querySelector<HTMLElement>('[data-dark-rain]');
  const hubMount = root.querySelector<HTMLElement>('[data-light-hub]');
  const narrativeMount = root.querySelector<HTMLElement>('[data-dark-narrative]');

  if (!skyEl || !heroEl || !actorsMount || !rainMount || !hubMount || !narrativeMount) {
    return;
  }

  const sky = mountSky(skyEl, heroEl);

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      heroEl.classList.add('go');
    });
  });

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => preloadDarkAssets());
  } else {
    globalThis.setTimeout(preloadDarkAssets, 400);
  }

  let lightActorsHandle: LightHeroHandle | null = null;
  let hubHandle: LightHubHandle | null = null;
  let darkHeroHandle: DarkHeroHandle | null = null;
  let darkNarrativeHandle: DarkNarrativeHandle | null = null;

  const syncWorld = (state: WorldState): void => {
    if (state.world === 'dark') {
      if (lightActorsHandle) {
        lightActorsHandle.destroy();
        lightActorsHandle = null;
      }
      if (hubHandle) {
        hubHandle.unmount();
        hubHandle = null;
      }
      sky.setDark(true);
      if (!darkHeroHandle) {
        darkHeroHandle = mountDarkActors(actorsMount, rainMount, () => {
          worldMachine.revert();
        });
      }
      if (!darkNarrativeHandle) {
        darkNarrativeHandle = mountDarkNarrative(narrativeMount);
      }
      sky.refreshLayers();
    } else {
      if (darkHeroHandle) {
        darkHeroHandle.destroy();
        darkHeroHandle = null;
      }
      if (darkNarrativeHandle) {
        darkNarrativeHandle.destroy();
        darkNarrativeHandle = null;
      }
      sky.setDark(false);
      if (!lightActorsHandle) {
        lightActorsHandle = mountLightActors(actorsMount, () => {
          worldMachine.trigger();
        });
      }
      if (!hubHandle) {
        hubHandle = mountLightHub(hubMount);
      }
      sky.refreshLayers();
      if (window.scrollY > 0) {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    }
  };

  worldMachine.bindRoot(document.documentElement);
  worldMachine.subscribe(syncWorld);
}

const appRoot = document.getElementById('app');
if (appRoot) {
  registerFonts();
  mountApp(appRoot);
  mountCursorGlow();
}

import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hero.css';
import { CONFIG } from './config.ts';
import { mountLightHero, type LightHeroHandle } from './hero/lightHero.ts';
import { worldMachine, type WorldState } from './state/world.ts';

function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <main class="scaffold-shell" data-testid="scaffold-shell">
      <div data-hero-mount class="light-only-slot"></div>

      <section class="scaffold-band scaffold-hub dark-only-slot" aria-labelledby="dark-hero-heading">
        <div class="scaffold-inner">
          <p class="scaffold-label">Dark World Active (M4/M5 Pending)</p>
          <h1 id="dark-hero-heading" class="scaffold-title">The Midnight Void</h1>
          <p class="scaffold-copy">
            Color drained. Light world hero and hub unmounted.
          </p>
          <div>
            <span class="scaffold-status" data-testid="world-status" aria-live="polite"></span>
          </div>
        </div>
      </section>

      <section class="scaffold-band scaffold-hub light-only-slot" aria-labelledby="hub-heading">
        <div class="scaffold-inner">
          <p class="scaffold-label">M3 Slot Placeholder (Light World Only)</p>
          <h2 id="hub-heading" class="scaffold-title">Hub Region</h2>
          <p class="scaffold-copy">
            Reserved for comics showcase (${CONFIG.comicsCount} pages) and lazy-loaded game mount slots.
          </p>
        </div>
      </section>

      <section class="scaffold-band scaffold-hub dark-only-slot" aria-labelledby="narrative-heading">
        <div class="scaffold-inner">
          <p class="scaffold-label">M5 Slot Placeholder (Dark World Only)</p>
          <h2 id="narrative-heading" class="scaffold-title">Narrative Scroll</h2>
          <p class="scaffold-copy">
            Monochrome void locked. Reserved for Andrej's letter and son's drawing.
          </p>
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
  const statusEl = root.querySelector<HTMLElement>('[data-testid="world-status"]');
  let heroHandle: LightHeroHandle | null = null;

  if (heroMount) {
    heroHandle = mountLightHero(heroMount, () => {
      worldMachine.trigger();
    });
  }

  const syncState = (state: WorldState): void => {
    if (statusEl) {
      statusEl.textContent = `world: ${state.world} | triggered: ${state.triggered}`;
    }
    if (state.triggered && heroHandle) {
      heroHandle.destroy();
      heroHandle = null;
      if (heroMount) {
        heroMount.innerHTML = '';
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

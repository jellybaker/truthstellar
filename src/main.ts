import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import { CONFIG } from './config.ts';
import { worldMachine, type WorldState } from './state/world.ts';

function renderScaffold(root: HTMLElement): void {
  root.innerHTML = `
    <main class="scaffold-shell" data-testid="scaffold-shell">
      <section class="scaffold-band scaffold-hero" aria-labelledby="hero-heading">
        <div class="scaffold-inner">
          <p class="scaffold-label">Milestone 1 Scaffold · Breakpoints ${CONFIG.breakpoints.mobile}px / ${CONFIG.breakpoints.desktop}px</p>
          <h1 id="hero-heading" class="scaffold-title">TruthStellar</h1>
          <p class="scaffold-copy" data-testid="world-copy">
            World state machine active. Initial state is light; triggering locks permanently to dark.
          </p>
          <div>
            <span class="scaffold-status" data-testid="world-status" aria-live="polite"></span>
          </div>
          <div>
            <button
              type="button"
              class="scaffold-trigger"
              data-testid="balloon-trigger"
            >
              Trigger World Shift (Balloon Stub)
            </button>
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
          <h2 id="narrative-heading" class="scaffold-title">Midnight Void</h2>
          <p class="scaffold-copy">
            Monochrome void locked. Reserved for Andrej's letter and son's drawing.
          </p>
        </div>
      </section>

      <footer class="scaffold-band scaffold-footer">
        <div class="scaffold-inner">
          <p class="scaffold-label">TruthStellar · M1 Bottom Boundary</p>
          <p class="scaffold-copy">
            Assets base: ${CONFIG.assetBasePath} · Reduced motion respected via CSS media query.
          </p>
        </div>
      </footer>
    </main>
  `;

  const statusEl = root.querySelector<HTMLElement>('[data-testid="world-status"]');
  const triggerBtn = root.querySelector<HTMLButtonElement>('[data-testid="balloon-trigger"]');

  const updateView = (state: WorldState): void => {
    if (statusEl) {
      statusEl.textContent = `world: ${state.world} | triggered: ${state.triggered}`;
    }
    if (triggerBtn) {
      triggerBtn.disabled = state.triggered;
      triggerBtn.textContent = state.triggered
        ? 'World Locked: Dark (Missile Fixed)'
        : 'Trigger World Shift (Balloon Stub)';
    }
  };

  triggerBtn?.addEventListener('click', () => {
    worldMachine.trigger();
  });

  worldMachine.bindRoot(document.documentElement);
  worldMachine.subscribe(updateView);
}

const appRoot = document.getElementById('app');
if (appRoot) {
  renderScaffold(appRoot);
}

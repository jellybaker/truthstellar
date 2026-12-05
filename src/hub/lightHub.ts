import { CONFIG } from '../config.ts';
import type { MiniGameModule } from '../games/types.ts';

export interface LightHubHandle {
  unmount: () => void;
}

interface GameSlotSpec {
  readonly id: string;
  readonly title: string;
  readonly load: () => Promise<MiniGameModule>;
}

const GAME_SLOTS: readonly GameSlotSpec[] = [
  {
    id: 'endless-runner',
    title: 'Endless Runner',
    load: () => import('../games/endlessRunner.ts'),
  },
  {
    id: 'constellation-snake',
    title: 'Constellation Snake',
    load: () => import('../games/constellationSnake.ts'),
  },
];

function comicPath(pageNumber: number): string {
  const padded = String(pageNumber).padStart(2, '0');
  return `${CONFIG.assetBasePath}/comics/comic-${padded}.webp`;
}

function buildComicsHtml(): string {
  const items: string[] = [];
  for (let i = 1; i <= CONFIG.comicsCount; i++) {
    const label = `Comic ${String(i).padStart(2, '0')}`;
    items.push(`
      <figure class="comic-card">
        <img
          class="comic-img"
          src="${comicPath(i)}"
          alt="TruthStellar ${label}"
          width="838"
          height="1190"
          loading="lazy"
          decoding="async"
        />
      </figure>
    `);
  }
  return items.join('');
}

function buildGameSlotsHtml(): string {
  return GAME_SLOTS.map(
    (slot) => `
      <article class="game-card" data-game-card="${slot.id}">
        <div class="game-card-header">
          <h3 class="game-card-title">${slot.title}</h3>
          <span class="game-card-badge">Coming soon</span>
        </div>
        <div
          class="game-slot"
          data-game-slot="${slot.id}"
          aria-label="${slot.title} — coming soon"
        ></div>
      </article>
    `,
  ).join('');
}

/**
 * Mounts the Milestone 3 Light Hub (lazy-loaded comics showcase and two empty
 * lazy-loaded mini-game slots). Unmounts cleanly when the dark world triggers.
 */
export function mountLightHub(container: HTMLElement): LightHubHandle {
  container.innerHTML = `
    <section class="hub-light" aria-label="TruthStellar Light Hub">
      <div class="hub-inner">
        <section aria-labelledby="comics-heading">
          <header class="hub-section-header">
            <p class="hub-eyebrow">Story Pages</p>
            <h2 id="comics-heading" class="hub-heading">Comics</h2>
          </header>
          <div class="comics-grid" data-testid="comics-grid">
            ${buildComicsHtml()}
          </div>
        </section>

        <section aria-labelledby="games-heading">
          <header class="hub-section-header">
            <p class="hub-eyebrow">Interactive</p>
            <h2 id="games-heading" class="hub-heading">Mini-Games</h2>
          </header>
          <div class="games-grid" data-testid="games-grid">
            ${buildGameSlotsHtml()}
          </div>
        </section>
      </div>
    </section>
  `;

  let unmounted = false;
  const loadedModules = new Map<string, MiniGameModule>();
  const loadingIds = new Set<string>();
  let observer: IntersectionObserver | null = null;

  const activateSlot = (spec: GameSlotSpec, slotEl: HTMLElement): void => {
    if (unmounted || loadingIds.has(spec.id) || loadedModules.has(spec.id)) {
      return;
    }
    loadingIds.add(spec.id);
    void spec
      .load()
      .then((mod) => {
        if (unmounted) {
          return;
        }
        mod.mount(slotEl);
        loadedModules.set(spec.id, mod);
        slotEl.dataset.gameMounted = 'true';
      })
      .catch(() => {
        loadingIds.delete(spec.id);
      });
  };

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const el = entry.target as HTMLElement;
          const id = el.dataset.gameSlot;
          const spec = GAME_SLOTS.find((item) => item.id === id);
          if (spec) {
            activateSlot(spec, el);
          }
          observer?.unobserve(el);
        }
      },
      { rootMargin: '200px 0px' },
    );

    for (const spec of GAME_SLOTS) {
      const slotEl = container.querySelector<HTMLElement>(`[data-game-slot="${spec.id}"]`);
      if (slotEl) {
        observer.observe(slotEl);
      }
    }
  } else {
    for (const spec of GAME_SLOTS) {
      const slotEl = container.querySelector<HTMLElement>(`[data-game-slot="${spec.id}"]`);
      if (slotEl) {
        activateSlot(spec, slotEl);
      }
    }
  }

  return {
    unmount: () => {
      if (unmounted) {
        return;
      }
      unmounted = true;
      observer?.disconnect();
      observer = null;
      for (const mod of loadedModules.values()) {
        mod.unmount();
      }
      loadedModules.clear();
      container.innerHTML = '';
    },
  };
}

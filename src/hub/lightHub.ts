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
        <button
          type="button"
          class="comic-trigger"
          data-comic-page="${i}"
          data-testid="comic-page-${i}"
          aria-label="Open TruthStellar ${label}"
        >
          <img
            class="comic-img"
            src="${comicPath(i)}"
            alt="TruthStellar ${label}"
            width="838"
            height="1190"
            loading="lazy"
            decoding="async"
          />
        </button>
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
 * Mounts the Light Hub (lazy-loaded comics showcase with click-to-open page reader
 * and two empty lazy-loaded mini-game slots). Unmounts cleanly when dark world triggers.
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

      <dialog class="comic-reader" data-testid="comic-reader" aria-label="Comic Page Reader">
        <div class="comic-reader-frame">
          <div class="comic-reader-bar">
            <span class="comic-reader-counter" data-testid="comic-reader-counter"></span>
            <button
              type="button"
              class="comic-reader-close"
              data-testid="comic-reader-close"
              aria-label="Close comic reader"
            >
              Close
            </button>
          </div>
          <div class="comic-reader-stage">
            <img
              class="comic-reader-img"
              data-testid="comic-reader-img"
              alt=""
              width="838"
              height="1190"
              decoding="async"
            />
          </div>
          <div class="comic-reader-nav">
            <button
              type="button"
              class="comic-reader-btn"
              data-testid="comic-reader-prev"
            >
              Previous
            </button>
            <button
              type="button"
              class="comic-reader-btn"
              data-testid="comic-reader-next"
            >
              Next
            </button>
          </div>
        </div>
      </dialog>
    </section>
  `;

  let unmounted = false;
  let currentPage = 1;
  let lastTrigger: HTMLElement | null = null;

  const comicsGrid = container.querySelector<HTMLElement>('[data-testid="comics-grid"]');
  const dialog = container.querySelector<HTMLDialogElement>('[data-testid="comic-reader"]');
  const readerImg = container.querySelector<HTMLImageElement>('[data-testid="comic-reader-img"]');
  const counterEl = container.querySelector<HTMLElement>('[data-testid="comic-reader-counter"]');
  const closeBtn = container.querySelector<HTMLButtonElement>('[data-testid="comic-reader-close"]');
  const prevBtn = container.querySelector<HTMLButtonElement>('[data-testid="comic-reader-prev"]');
  const nextBtn = container.querySelector<HTMLButtonElement>('[data-testid="comic-reader-next"]');

  const renderReaderPage = (page: number): void => {
    currentPage = Math.max(1, Math.min(CONFIG.comicsCount, page));
    const padded = String(currentPage).padStart(2, '0');
    if (readerImg) {
      readerImg.src = comicPath(currentPage);
      readerImg.alt = `TruthStellar Comic ${padded}`;
    }
    if (counterEl) {
      counterEl.textContent = `${padded} / ${String(CONFIG.comicsCount).padStart(2, '0')}`;
    }
    if (prevBtn) {
      prevBtn.disabled = currentPage <= 1;
    }
    if (nextBtn) {
      nextBtn.disabled = currentPage >= CONFIG.comicsCount;
    }
  };

  const openPage = (page: number, triggerEl: HTMLElement | null): void => {
    if (!dialog || unmounted) {
      return;
    }
    lastTrigger = triggerEl;
    renderReaderPage(page);
    if (!dialog.open) {
      dialog.showModal();
    }
  };

  const onGridClick = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>('[data-comic-page]');
    if (!btn) {
      return;
    }
    const page = Number(btn.dataset.comicPage);
    if (Number.isFinite(page)) {
      openPage(page, btn);
    }
  };

  const onDialogClick = (event: MouseEvent): void => {
    if (event.target === dialog) {
      dialog?.close();
    }
  };

  const onDialogClose = (): void => {
    lastTrigger?.focus();
    lastTrigger = null;
  };

  const onDialogKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft' && currentPage > 1) {
      event.preventDefault();
      renderReaderPage(currentPage - 1);
    } else if (event.key === 'ArrowRight' && currentPage < CONFIG.comicsCount) {
      event.preventDefault();
      renderReaderPage(currentPage + 1);
    }
  };

  const onCloseClick = (): void => dialog?.close();
  const onPrevClick = (): void => renderReaderPage(currentPage - 1);
  const onNextClick = (): void => renderReaderPage(currentPage + 1);

  comicsGrid?.addEventListener('click', onGridClick);
  dialog?.addEventListener('click', onDialogClick);
  dialog?.addEventListener('close', onDialogClose);
  dialog?.addEventListener('keydown', onDialogKeyDown);
  closeBtn?.addEventListener('click', onCloseClick);
  prevBtn?.addEventListener('click', onPrevClick);
  nextBtn?.addEventListener('click', onNextClick);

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
      if (dialog?.open) {
        dialog.close();
      }
      comicsGrid?.removeEventListener('click', onGridClick);
      dialog?.removeEventListener('click', onDialogClick);
      dialog?.removeEventListener('close', onDialogClose);
      dialog?.removeEventListener('keydown', onDialogKeyDown);
      closeBtn?.removeEventListener('click', onCloseClick);
      prevBtn?.removeEventListener('click', onPrevClick);
      nextBtn?.removeEventListener('click', onNextClick);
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

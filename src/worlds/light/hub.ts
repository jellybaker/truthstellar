import { buildWindowHtml, observeWindowEntrances } from '../../components/Window.ts';
import { CONFIG } from '../../config.ts';
import type { MiniGameModule } from '../../games/types.ts';

export interface LightHubHandle {
  unmount: () => void;
}

interface GameSlotSpec {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly load: () => Promise<MiniGameModule>;
}

const GAME_SLOTS: readonly GameSlotSpec[] = [
  {
    id: 'endless-runner',
    title: 'Endless Runner',
    description: 'Stella races across the rooftops, leaping over buildings and trees.',
    icon: CONFIG.assets.characters.stellaLight,
    load: () => import('../../games/endlessRunner.ts'),
  },
  {
    id: 'constellation-snake',
    title: 'Constellation Snake',
    description: 'A small star drifts through the night, gathering stars from every galaxy.',
    icon: CONFIG.assets.brand.titleStar,
    load: () => import('../../games/constellationSnake.ts'),
  },
];

function comicPath(pageNumber: number): string {
  const padded = String(pageNumber).padStart(2, '0');
  return `${CONFIG.assetBasePath}/comics/comic-${padded}.webp`;
}

function buildGameCardsHtml(): string {
  return GAME_SLOTS.map(
    (slot) => `
      <article class="card" data-game-card="${slot.id}">
        <img class="ico" src="${slot.icon}" alt="">
        <div>
          <h3>${slot.title}</h3>
          <p>${slot.description}</p>
        </div>
        <div
          class="game-slot"
          data-game-slot="${slot.id}"
          aria-label="${slot.title} — coming soon"
        ></div>
        <span class="badge">Coming soon</span>
      </article>
    `,
  ).join('');
}

/**
 * Mounts the M3 Light Hub matching the prototype front-page book-cover launcher
 * (opening the 10-page comic-01..10.webp modal reader) and two lazy-loaded
 * empty game slots ("Endless Runner", "Constellation Snake").
 */
export function mountLightHub(container: HTMLElement): LightHubHandle {
  const comicsHtml = `
    <div class="sec light-only" id="story">
      <p class="eyebrow">Story pages</p>
      <h2>Comics</h2>
      <p class="lede">
        A star hears the children wishing for the war to end, and spends her one wish turning time back. Read it page by page.
      </p>
      <div class="book">
        <button class="cover" id="openComic" type="button" data-testid="open-comic-cover" aria-label="Open the comic">
          <span class="skyc"></span>
          <img class="wm" src="${CONFIG.assets.brand.titleText}" alt="">
          <img src="${CONFIG.assets.scene.earth}" alt="">
        </button>
        <div>
          <p class="eyebrow">Chapter one</p>
          <p class="lede" style="margin-bottom:22px">
            Ten pages of paper, pencil and crayon. Turn them with the arrow keys or the buttons.
          </p>
          <button class="btn" id="openComic2" type="button" data-testid="open-comic-btn">Read the comic</button>
        </div>
      </div>
    </div>
  `;

  const gamesHtml = `
    <div class="sec light-only" id="games">
      <p class="eyebrow">Interactive</p>
      <h2>Mini-Games</h2>
      <div class="cards" data-testid="games-grid">
        ${buildGameCardsHtml()}
      </div>
    </div>
  `;

  container.innerHTML = `
    <div class="windows-stack">
      ${buildWindowHtml({
        world: 'light',
        title: 'COMICS',
        tilt: 'left',
        contentHtml: comicsHtml,
        ariaLabel: 'Comics',
      })}
      ${buildWindowHtml({
        world: 'light',
        title: 'MINI_GAMES',
        tilt: 'right',
        contentHtml: gamesHtml,
        ariaLabel: 'Mini-Games',
      })}
    </div>

    <div id="viewer" role="dialog" aria-modal="true" aria-label="Comic reader" data-testid="comic-reader">
      <div class="vbox">
        <button class="btn vclose" id="vclose" type="button" data-testid="comic-reader-close">Close</button>
        <div class="vpage" id="vpage"></div>
        <div class="vctl">
          <button class="btn" id="vprev" type="button" data-testid="comic-reader-prev">Previous</button>
          <span id="vlbl" data-testid="comic-reader-counter"></span>
          <button class="btn" id="vnext" type="button" data-testid="comic-reader-next">Next</button>
        </div>
      </div>
    </div>
  `;

  let unmounted = false;
  let currentPage = 1;
  let opener: HTMLElement | null = null;
  let sx0: number | null = null;

  const viewer = container.querySelector<HTMLElement>('#viewer');
  const vpage = container.querySelector<HTMLElement>('#vpage');
  const vprev = container.querySelector<HTMLButtonElement>('#vprev');
  const vnext = container.querySelector<HTMLButtonElement>('#vnext');
  const vlbl = container.querySelector<HTMLElement>('#vlbl');
  const vclose = container.querySelector<HTMLButtonElement>('#vclose');
  const openBtn1 = container.querySelector<HTMLButtonElement>('#openComic');
  const openBtn2 = container.querySelector<HTMLButtonElement>('#openComic2');

  const showPage = (page: number): void => {
    currentPage = Math.max(1, Math.min(CONFIG.comicsCount, page));
    if (vpage) {
      const img = document.createElement('img');
      img.alt = `TruthStellar comic page ${currentPage}`;
      img.src = comicPath(currentPage);
      img.dataset.testid = 'comic-reader-img';
      vpage.replaceChildren(img);
    }
    if (vlbl) {
      vlbl.textContent = `${currentPage} / ${CONFIG.comicsCount}`;
    }
    if (vprev) {
      vprev.disabled = currentPage <= 1;
    }
    if (vnext) {
      vnext.disabled = currentPage >= CONFIG.comicsCount;
    }
  };

  const openViewer = (): void => {
    if (unmounted || !viewer) {
      return;
    }
    opener = document.activeElement as HTMLElement | null;
    showPage(currentPage);
    viewer.classList.add('open');
    document.body.style.overflow = 'hidden';
    vnext?.focus();
  };

  const closeViewer = (): void => {
    if (!viewer) {
      return;
    }
    viewer.classList.remove('open');
    document.body.style.overflow = '';
    opener?.focus();
    opener = null;
  };

  const onViewerClick = (e: MouseEvent): void => {
    if (e.target === viewer) {
      closeViewer();
    }
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (!viewer?.classList.contains('open')) {
      return;
    }
    if (e.key === 'Escape') {
      closeViewer();
    } else if (e.key === 'ArrowRight') {
      showPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft') {
      showPage(currentPage - 1);
    }
  };

  const onPointerDown = (e: PointerEvent): void => {
    sx0 = e.clientX;
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (sx0 === null) {
      return;
    }
    const delta = e.clientX - sx0;
    sx0 = null;
    if (Math.abs(delta) > 50) {
      showPage(currentPage + (delta < 0 ? 1 : -1));
    }
  };

  const onPrevClick = (): void => showPage(currentPage - 1);
  const onNextClick = (): void => showPage(currentPage + 1);

  openBtn1?.addEventListener('click', openViewer);
  openBtn2?.addEventListener('click', openViewer);
  vclose?.addEventListener('click', closeViewer);
  vprev?.addEventListener('click', onPrevClick);
  vnext?.addEventListener('click', onNextClick);
  viewer?.addEventListener('click', onViewerClick);
  vpage?.addEventListener('pointerdown', onPointerDown);
  vpage?.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);

  const stopWindowObserver = observeWindowEntrances(container);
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
      closeViewer();
      openBtn1?.removeEventListener('click', openViewer);
      openBtn2?.removeEventListener('click', openViewer);
      vclose?.removeEventListener('click', closeViewer);
      vprev?.removeEventListener('click', onPrevClick);
      vnext?.removeEventListener('click', onNextClick);
      viewer?.removeEventListener('click', onViewerClick);
      vpage?.removeEventListener('pointerdown', onPointerDown);
      vpage?.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      stopWindowObserver();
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

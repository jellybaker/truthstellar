import { CONFIG } from '../config.ts';

export interface DarkNarrativeHandle {
  destroy: () => void;
}

function renderLetterParagraphs(target: HTMLElement, rawText: string): void {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const fragment = document.createDocumentFragment();
  for (const line of lines) {
    if (line.length === 0) {
      continue;
    }
    const p = document.createElement('p');
    p.className = 'letter-paragraph';
    p.textContent = line;
    fragment.appendChild(p);
  }
  target.replaceChildren(fragment);
}

/**
 * Mounts the Milestone 5 Dark Narrative Scroll:
 * - White A4 paper floating up with Andrej's verbatim letter in typewriter font
 * - Andrej's son's drawing acting as a clickable secret door to Arcweave
 */
export function mountDarkNarrative(container: HTMLElement): DarkNarrativeHandle {
  let destroyed = false;

  const arcweaveHref = CONFIG.arcweaveUrl ?? '#';

  container.innerHTML = `
    <section class="narrative-dark" data-testid="dark-narrative" aria-label="Andrej's Letter and Drawing">
      <div class="narrative-inner">
        <article class="letter-paper" data-testid="letter-paper" aria-label="Letter from Andrej to Milena">
          <div class="letter-body" data-testid="letter-body"></div>
        </article>

        <div class="son-drawing-stage" data-testid="son-drawing-stage">
          <a
            class="son-drawing-door"
            data-testid="son-drawing-link"
            href="${arcweaveHref}"
            aria-label="Andrej's son's drawing — enter the visual novel"
          >
            <img
              class="son-drawing-img"
              src="${CONFIG.assets.narrative.sonDrawing}"
              alt="Hand-drawn picture of Milena, Stella, and Andrej by Andrej's son"
              width="1509"
              height="1042"
              loading="lazy"
              decoding="async"
            />
          </a>
        </div>
      </div>
    </section>
  `;

  const letterPaper = container.querySelector<HTMLElement>('[data-testid="letter-paper"]');
  const letterBody = container.querySelector<HTMLElement>('[data-testid="letter-body"]');
  const drawingStage = container.querySelector<HTMLElement>('[data-testid="son-drawing-stage"]');

  void fetch(CONFIG.assets.narrative.letter)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch letter (${res.status})`);
      }
      return res.text();
    })
    .then((text) => {
      if (destroyed || !letterBody) {
        return;
      }
      renderLetterParagraphs(letterBody, text);
    })
    .catch(() => {
      // Keep empty rather than fabricating story text.
    });

  let observer: IntersectionObserver | null = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    letterPaper?.classList.add('is-visible');
    drawingStage?.classList.add('is-visible');
  } else {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px' },
    );

    if (letterPaper) observer.observe(letterPaper);
    if (drawingStage) observer.observe(drawingStage);
  }

  return {
    destroy: () => {
      destroyed = true;
      observer?.disconnect();
      observer = null;
      container.innerHTML = '';
    },
  };
}

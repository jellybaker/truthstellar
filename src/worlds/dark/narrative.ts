import { buildWindowHtml, observeWindowEntrances } from '../../components/Window.ts';
import { CONFIG } from '../../config.ts';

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
 * Mounts the dark-world narrative chapter:
 * - White CSS A4 paper floating up with Andrej's verbatim letter in self-hosted typewriter font
 * - Andrej's son's drawing (original colored-pencil hue) as a secret door to Arcweave
 */
export function mountDarkNarrative(container: HTMLElement): DarkNarrativeHandle {
  let destroyed = false;

  const letterHtml = `
    <article class="letter-paper" data-testid="letter-paper" aria-label="Letter from Andrej to Milena">
      <div class="letter-body" data-testid="letter-body"></div>
    </article>
  `;

  const drawingHtml = `
    <div class="son-drawing-stage" data-testid="son-drawing-stage">
      <a
        class="son-drawing-door"
        data-testid="son-drawing-link"
        href="${CONFIG.arcweaveUrl}"
        aria-label="Andrej's son's drawing — continue in the visual novel"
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
  `;

  container.innerHTML = `
    <div id="dark" data-testid="dark-narrative" aria-label="Another timeline">
      <a class="dark-continue" href="https://truthstellar9.wordpress.com/">Continue</a>
      <div class="windows-stack windows-stack--dark">
        ${buildWindowHtml({
          world: 'dark',
          title: 'LETTER.TXT',
          tilt: 'left',
          contentHtml: letterHtml,
          ariaLabel: 'Letter from Andrej to Milena',
        })}
        ${buildWindowHtml({
          world: 'dark',
          title: 'DRAWING',
          tilt: 'right',
          contentHtml: drawingHtml,
          ariaLabel: "Andrej's son's drawing",
        })}
      </div>
    </div>
  `;

  const letterBody = container.querySelector<HTMLElement>('[data-testid="letter-body"]');

  void fetch(CONFIG.assets.narrative.letter)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load letter (${res.status})`);
      }
      return res.text();
    })
    .then((text) => {
      if (!destroyed && letterBody) {
        renderLetterParagraphs(letterBody, text);
      }
    })
    .catch(() => {
      // Never invent fallback story text.
    });

  const stopWindowObserver = observeWindowEntrances(container);

  return {
    destroy: () => {
      destroyed = true;
      stopWindowObserver();
      container.innerHTML = '';
    },
  };
}

import { CONFIG, type World } from '../config.ts';
import { prefersReducedMotion } from '../core/world.ts';

export type WindowTilt = 'left' | 'right' | 'none';

export interface WindowProps {
  readonly world: World;
  readonly title: string;
  readonly tilt?: WindowTilt;
  readonly contentHtml: string;
  readonly id?: string;
  readonly testId?: string;
  readonly ariaLabel?: string;
  readonly tapeIndex?: number;
}

/** Renders a paper-like panel with world-specific styling via tokens.css. */
export function buildWindowHtml({
  world,
  tilt = 'none',
  contentHtml,
  id,
  testId,
  ariaLabel,
  tapeIndex = 0,
}: WindowProps): string {
  const idAttr = id ? ` id="${id}"` : '';
  const testIdAttr = testId ? ` data-testid="${testId}"` : '';
  const ariaAttr = ariaLabel ? ` aria-label="${ariaLabel}"` : '';
  const tapes = world === 'light'
    ? CONFIG.assets.fx.tapes
    : [];
  const tapeMarkup = tapes.length > 0
    ? [0, 1].map((side) => {
        const index = (tapeIndex + side) % tapes.length;
        const angle = ((tapeIndex * 7 + side * 11) % 17) - 8;
        return `<img class="tape tape--${side === 0 ? 'left' : 'right'}" src="${tapes[index]}" alt="" aria-hidden="true" loading="lazy" decoding="async" style="--tape-angle:${angle}deg">`;
      }).join('')
    : world === 'light'
      ? '<span class="tape tape--left" aria-hidden="true"></span><span class="tape tape--right" aria-hidden="true"></span>'
      : '';

  return `
    <section
      class="ts-window ts-window--${world} ts-window--tilt-${tilt}"
      data-window
      data-world="${world}"${idAttr}${testIdAttr}${ariaAttr}
    >
      ${tapeMarkup}
      <div class="ts-window__body">
        ${contentHtml}
      </div>
    </section>
  `;
}

/**
 * Observes [data-window] elements inside container and reveals them with a 24px fade-and-rise
 * entrance, skipping animation when prefers-reduced-motion is enabled.
 */
export function observeWindowEntrances(container: HTMLElement): () => void {
  const windows = Array.from(container.querySelectorAll<HTMLElement>('[data-window]'));
  if (windows.length === 0) {
    return () => undefined;
  }

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    for (const win of windows) {
      win.classList.add('is-visible');
    }
    return () => undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.05 },
  );

  for (const win of windows) {
    observer.observe(win);
  }

  return () => {
    observer.disconnect();
  };
}

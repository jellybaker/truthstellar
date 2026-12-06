import type { World } from '../config.ts';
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
}

/**
 * Renders a retro OS-style Window panel with world-specific styling via tokens.css.
 */
export function buildWindowHtml({
  world,
  title,
  tilt = 'none',
  contentHtml,
  id,
  testId,
  ariaLabel,
}: WindowProps): string {
  const idAttr = id ? ` id="${id}"` : '';
  const testIdAttr = testId ? ` data-testid="${testId}"` : '';
  const ariaAttr = ariaLabel ? ` aria-label="${ariaLabel}"` : '';

  return `
    <section
      class="ts-window ts-window--${world} ts-window--tilt-${tilt}"
      data-window
      data-world="${world}"${idAttr}${testIdAttr}${ariaAttr}
    >
      <div class="ts-window__titlebar">
        <div class="ts-window__dots" aria-hidden="true">
          <span class="ts-window__dot ts-window__dot--first"></span>
          <span class="ts-window__dot"></span>
          <span class="ts-window__dot"></span>
        </div>
        <span class="ts-window__title">${title}</span>
      </div>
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

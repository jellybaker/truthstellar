import { CONFIG, TAPE_CORNERS, TAPE_LAYOUT, type World } from '../config.ts';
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
  const tapeWidth = window.innerWidth <= TAPE_LAYOUT.mobileBreakpointPx
    ? TAPE_LAYOUT.mobileWidthPx
    : TAPE_LAYOUT.desktopWidthPx;
  const tapeHeight = tapeWidth / 1.8;
  const cornerStyles = (corner: (typeof TAPE_CORNERS)[number], layer: number, angle: number): string => {
    const horizontal = corner.endsWith('l') ? 'left' : 'right';
    const vertical = corner.startsWith('t') ? 'top' : 'bottom';
    const offset = layer * TAPE_LAYOUT.overlapOffsetPx;
    const horizontalOffset = TAPE_LAYOUT.horizontalInsetPx + offset;
    const verticalOffset = vertical === 'top'
      ? -tapeHeight * 0.6 - offset
      : tapeHeight * 0.6 + offset;
    return `position:absolute;width:${tapeWidth}px;height:${tapeHeight}px;${vertical}:${verticalOffset}px;${horizontal}:${horizontalOffset}px;z-index:${3 + layer};opacity:0;filter:drop-shadow(var(--tape-shadow));transform:rotate(${angle}deg);transition:none;`;
  };
  const tapeMarkup = world === 'light'
    ? TAPE_CORNERS.map((corner, cornerIndex) => {
        const windowOffset = ((tapeIndex * TAPE_LAYOUT.windowAngleStepDeg) % (TAPE_LAYOUT.windowAngleMaxDeg * 2 + 1)) - TAPE_LAYOUT.windowAngleMaxDeg;
        const baseAngle = corner === 'tl'
          ? TAPE_LAYOUT.topLeftAngleDeg
          : corner === 'tr'
            ? TAPE_LAYOUT.topRightAngleDeg
            : corner === 'bl'
              ? TAPE_LAYOUT.bottomLeftAngleDeg
              : TAPE_LAYOUT.bottomRightAngleDeg;
        const secondAngle = corner === 'tl'
          ? TAPE_LAYOUT.secondTopLeftAngleDeg
          : TAPE_LAYOUT.secondTopRightAngleDeg;
        const layers = corner.startsWith('t') ? 2 : 1;
        return Array.from({ length: layers }, (_, layer) => {
          const angle = (layer === 0 ? baseAngle : secondAngle) + windowOffset;
          const imageIndex = (tapeIndex + cornerIndex + layer) % Math.max(1, tapes.length);
          const attrs = `class="tape" aria-hidden="true" data-tape-angle="${angle}" style="${cornerStyles(corner, layer, angle - TAPE_LAYOUT.settleDeg)}"`;
          return tapes.length > 0
            ? `<img ${attrs} src="${tapes[imageIndex]}" alt="" loading="lazy" decoding="async">`
            : `<span ${attrs}></span>`;
        }).join('');
      }).join('')
    : '';

  return `
    <div class="ts-window-clip" style="display:block;width:100%;min-width:0;overflow-x:visible">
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
    </div>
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

  const tapeTimers = new Set<number>();
  const revealTapes = (win: HTMLElement): void => {
    const strips = win.querySelectorAll<HTMLElement>('.tape');
    const reveal = (): void => {
      for (const strip of strips) {
        const angle = Number(strip.dataset.tapeAngle ?? 0);
        strip.style.transition = prefersReducedMotion()
          ? 'none'
          : `opacity ${TAPE_LAYOUT.fadeDurationMs}ms ease-out, transform ${TAPE_LAYOUT.settleDurationMs}ms ease-out`;
        strip.style.opacity = '0.92';
        strip.style.transform = `rotate(${angle}deg)`;
      }
    };
    if (prefersReducedMotion()) {
      reveal();
      return;
    }
    const timer = window.setTimeout(() => {
      tapeTimers.delete(timer);
      reveal();
    }, TAPE_LAYOUT.fadeDelayMs);
    tapeTimers.add(timer);
  };

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    for (const win of windows) {
      win.classList.add('is-visible');
      revealTapes(win);
    }
    return () => undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealTapes(entry.target as HTMLElement);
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
    for (const timer of tapeTimers) window.clearTimeout(timer);
    tapeTimers.clear();
  };
}

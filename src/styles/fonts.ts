import { CONFIG } from '../config.ts';

/**
 * Registers self-hosted @font-face declarations using BASE_URL-aware paths
 * so fonts load cleanly under subpath deployments (e.g., GitHub Pages).
 */
export function registerFonts(): void {
  if (document.querySelector('style[data-truthstellar-fonts]')) {
    return;
  }
  const style = document.createElement('style');
  style.dataset.truthstellarFonts = 'true';
  style.textContent = `
    @font-face {
      font-family: 'EB Garamond';
      src: url('${CONFIG.assets.fonts.headingRegular}') format('truetype');
      font-weight: 400 800;
      font-style: normal;
      font-display: swap;
    }

    @font-face {
      font-family: 'EB Garamond';
      src: url('${CONFIG.assets.fonts.headingItalic}') format('truetype');
      font-weight: 400 800;
      font-style: italic;
      font-display: swap;
    }

    @font-face {
      font-family: 'TruthStellar Typewriter';
      src: url('${CONFIG.assets.fonts.typewriter}') format('truetype');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }
  `;
  document.head.appendChild(style);
}

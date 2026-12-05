export type CutoutBackground = 'white' | 'black';

export interface CutoutOptions {
  mode?: CutoutBackground;
  threshold?: number;
  maxDimension?: number;
  topEdgeOnly?: boolean;
  maxChroma?: number;
}

const cutoutCache = new Map<string, Promise<string>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function removeOuterBackgroundToBlobUrl(
  img: HTMLImageElement,
  mode: CutoutBackground,
  threshold: number,
  maxDimension: number,
  topEdgeOnly: boolean,
  maxChroma: number,
): Promise<string> {
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return Promise.resolve(img.src);
  }

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const matchesBg = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    if (mode === 'white') {
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      return r >= threshold && g >= threshold && b >= threshold && chroma <= maxChroma;
    }
    return r <= threshold && g <= threshold && b <= threshold;
  };

  const enqueueIfBg = (x: number, y: number): void => {
    const idx = y * width + x;
    if (visited[idx] === 0 && matchesBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueueIfBg(x, 0);
    if (!topEdgeOnly) {
      enqueueIfBg(x, height - 1);
    }
  }
  if (!topEdgeOnly) {
    for (let y = 0; y < height; y++) {
      enqueueIfBg(0, y);
      enqueueIfBg(width - 1, y);
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x + 1 < width) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y + 1 < height) enqueueIfBg(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (visited[i] === 1) {
      data[i * 4 + 3] = 0;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(img.src);
          return;
        }
        resolve(URL.createObjectURL(blob));
      },
      'image/webp',
      0.92,
    );
  });
}

/**
 * Extracts a transparent cutout URL from an opaque-background paper cutout asset
 * via edge-connected flood-fill, preserving interior paper fill and color.
 */
export function getTransparentCutoutUrl(
  src: string,
  options: CutoutOptions = {},
): Promise<string> {
  const mode = options.mode ?? 'white';
  const threshold = options.threshold ?? (mode === 'white' ? 247 : 18);
  const maxDimension = options.maxDimension ?? 1200;
  const topEdgeOnly = options.topEdgeOnly ?? false;
  const maxChroma = options.maxChroma ?? 255;
  const cacheKey = `${src}|${mode}|${threshold}|${maxDimension}|${topEdgeOnly}|${maxChroma}`;

  const existing = cutoutCache.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = loadImage(src)
    .then((img) =>
      removeOuterBackgroundToBlobUrl(
        img,
        mode,
        threshold,
        maxDimension,
        topEdgeOnly,
        maxChroma,
      ),
    )
    .catch(() => src);

  cutoutCache.set(cacheKey, promise);
  return promise;
}

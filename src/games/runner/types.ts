export type Screen = 'loading' | 'start' | 'select' | 'playing' | 'over';

export type CharacterId = 'stella' | 'milena' | 'andrej';

export interface RunnerAssets {
  stella: HTMLImageElement | null;
  milena: HTMLImageElement | null;
  andrej: HTMLImageElement | null;
  building: HTMLImageElement | null;
  plane: HTMLImageElement | null;
  cloud: HTMLImageElement | null;
  star: HTMLImageElement | null;
}

export interface Obstacle {
  type: 'building' | 'plane';
  x: number;
  width: number;
  height: number;
  rotation: number;
  passed: boolean;
}

export interface ThreadPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface RunnerState {
  el: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  instruction: HTMLDivElement;
  fontFamily: string;
  observer: ResizeObserver;
  assets: RunnerAssets;
  listeners: Array<() => void>;
  frames: number;
  raf: number;
  screen: Screen;
  width: number;
  height: number;
  dpr: number;
  lastTime: number;
  accumulator: number;
  selected: number;
  character: CharacterId;
  playerY: number;
  playerVY: number;
  obstacles: Obstacle[];
  spawnIn: number;
  score: number;
  best: number;
  speed: number;
  worldTime: number;
  cloudOffsets: number[];
  starOffsets: number[];
  threads: ThreadPoint[];
  reducedMotion: boolean;
  loading: boolean;
}

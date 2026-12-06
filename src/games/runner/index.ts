import { preloadAssets } from './assets';
import { changeSelection, chooseAt, confirmSelection, createThreads, draw, jump, readBest, returnToSelection, startSelection, step } from './game';
import type { RunnerAssets, RunnerState } from './types';

export const meta = {
  id: 'runner',
  title: 'Endless Runner',
  description: 'A retro paper-cutout endless runner set in a translucent galaxy.',
};

let active: RunnerState | null = null;

export function mount(el: HTMLElement): void {
  if (active) unmount();
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', 'Endless Runner game. At game over, press C or tap the right side to choose another character.');
  canvas.tabIndex = 0;
  canvas.style.display = 'block'; canvas.style.width = '100%'; canvas.style.height = 'auto';
  canvas.style.aspectRatio = '16 / 9'; canvas.style.outline = 'none';
  const instruction = document.createElement('div');
  instruction.textContent = 'Tap: start / jump · Swipe: choose · Space / Arrows: keyboard';
  instruction.style.cssText = 'margin-top:8px;text-align:center;font:14px var(--font-typewriter),"Courier Prime","Courier New",monospace;color:#f6f3ec;';
  el.append(canvas, instruction);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); instruction.remove(); return; }

  const state: RunnerState = {
    el, canvas, ctx, instruction,
    fontFamily: getComputedStyle(el).getPropertyValue('--font-typewriter').trim() || '"Courier Prime", "Courier New", monospace',
    observer: new ResizeObserver(() => resize(state)),
    assets: { stella: null, milena: null, andrej: null, building: null, plane: null, cloud: null, star: null },
    listeners: [], frames: 0, raf: 0, screen: 'loading', width: 960, height: 540, dpr: 1,
    lastTime: 0, accumulator: 0, selected: 0, character: 'stella', playerY: 0, playerVY: 0,
    obstacles: [], spawnIn: 1.15, score: 0, best: readBest(), speed: 1, worldTime: 0,
    cloudOffsets: [0, 280, 560, 840], starOffsets: [0, 340, 680], threads: createThreads(),
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, loading: true,
  };
  active = state;
  state.observer.observe(el);
  resize(state);
  const listen = (target: EventTarget, type: string, handler: EventListener) => {
    target.addEventListener(type, handler);
    state.listeners.push(() => target.removeEventListener(type, handler));
  };

  const onKey = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.repeat) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.screen === 'start') startSelection(state);
      else if (state.screen === 'select' || state.screen === 'over') confirmSelection(state);
      else jump(state);
    } else if (state.screen === 'over' && e.code === 'KeyC') {
      e.preventDefault(); returnToSelection(state);
    } else if (state.screen === 'select' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      e.preventDefault(); changeSelection(state, e.code === 'ArrowLeft' ? -1 : 1);
    } else return;
    paint(state);
  };
  listen(canvas, 'keydown', onKey);

  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerDown = false;
  const onPointerDown = (event: Event) => {
    const e = event as PointerEvent;
    canvas.focus();
    const rect = canvas.getBoundingClientRect();
    pointerStartX = (e.clientX - rect.left) / rect.width * 960;
    pointerStartY = (e.clientY - rect.top) / rect.height * 540;
    pointerDown = true;
    canvas.setPointerCapture(e.pointerId);
    if (state.screen === 'start') startSelection(state);
    else if (state.screen === 'over') {
      if (pointerStartX >= 480) returnToSelection(state);
      else confirmSelection(state);
    }
    else if (state.screen === 'select') { /* resolve tap or swipe on pointerup */ }
    else if (state.screen === 'playing') jump(state);
    paint(state);
  };
  const onPointerUp = (event: Event) => {
    if (!pointerDown) return;
    pointerDown = false;
    if (state.screen === 'select') {
      const e = event as PointerEvent;
      const rect = canvas.getBoundingClientRect();
      const endX = (e.clientX - rect.left) / rect.width * 960;
      const dx = endX - pointerStartX;
      if (Math.abs(dx) > 55) changeSelection(state, dx < 0 ? 1 : -1);
      else if (pointerStartY > 390) confirmSelection(state);
      else chooseAt(state, pointerStartX);
      paint(state);
    }
  };
  listen(canvas, 'pointerdown', onPointerDown);
  listen(canvas, 'pointerup', onPointerUp);
  listen(canvas, 'pointercancel', onPointerUp);

  const onVisibility = () => {
    if (document.hidden) {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0; state.lastTime = 0;
    } else if (!state.raf && active === state) {
      state.lastTime = 0; state.raf = requestAnimationFrame((t) => tick(state, t));
    }
  };
  listen(document, 'visibilitychange', onVisibility);

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const onMotionChange = () => { state.reducedMotion = motionQuery.matches; };
  motionQuery.addEventListener?.('change', onMotionChange);
  state.listeners.push(() => motionQuery.removeEventListener?.('change', onMotionChange));

  const disposePreload = preloadAssets((assets: RunnerAssets) => {
    if (active !== state) return;
    state.assets = assets; state.loading = false; state.screen = 'start';
    paint(state);
    state.raf = requestAnimationFrame((t) => tick(state, t));
  });
  state.listeners.push(disposePreload);
}

export function unmount(): void {
  const state = active;
  if (!state) return;
  active = null;
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = 0;
  state.observer.disconnect();
  for (const remove of state.listeners.splice(0)) remove();
  state.canvas.remove(); state.instruction.remove();
  state.obstacles.length = 0; state.threads.length = 0;
  state.assets = { stella: null, milena: null, andrej: null, building: null, plane: null, cloud: null, star: null };
}

function resize(s: RunnerState): void {
  if (active !== s) return;
  const width = Math.max(1, s.el.clientWidth);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  s.width = width; s.height = width * 9 / 16; s.dpr = dpr;
  s.canvas.width = Math.round(width * dpr); s.canvas.height = Math.round(s.height * dpr);
  s.ctx.setTransform(s.canvas.width / 960, 0, 0, s.canvas.height / 540, 0, 0);
  paint(s);
}

function paint(s: RunnerState): void {
  s.ctx.save(); draw(s); s.ctx.restore();
}

function tick(s: RunnerState, now: number): void {
  if (active !== s || document.hidden) { s.raf = 0; return; }
  if (!s.lastTime) s.lastTime = now;
  const elapsed = Math.min(0.1, (now - s.lastTime) / 1000);
  s.lastTime = now; s.accumulator += elapsed;
  while (s.accumulator >= 1 / 60) { step(s, 1 / 60); s.accumulator -= 1 / 60; }
  paint(s);
  s.raf = requestAnimationFrame((t) => tick(s, t));
}

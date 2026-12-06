import { CONFIG, type World } from '../config.ts';

export interface WorldState {
  readonly world: World;
  readonly triggered: boolean;
}

export type WorldListener = (state: WorldState) => void;

export interface WorldStateMachine {
  getState: () => WorldState;
  trigger: () => boolean;
  revert: () => boolean;
  subscribe: (listener: WorldListener) => () => void;
  bindRoot: (root?: HTMLElement) => () => void;
}

/**
 * Creates a deterministic two-state world machine ('light' <-> 'dark').
 * Clicking the balloon triggers 'light' -> 'dark'; clicking the bomb twice reverts 'dark' -> 'light'.
 */
export function createWorldStateMachine(
  initialWorld: World = CONFIG.initialWorld,
): WorldStateMachine {
  let state: WorldState = {
    world: initialWorld,
    triggered: initialWorld === 'dark',
  };

  const listeners = new Set<WorldListener>();

  const notify = (): void => {
    for (const listener of listeners) {
      listener(state);
    }
  };

  const getState = (): WorldState => state;

  const trigger = (): boolean => {
    if (state.world === 'dark') {
      return false;
    }
    state = { world: 'dark', triggered: true };
    notify();
    return true;
  };

  const revert = (): boolean => {
    if (state.world === 'light') {
      return false;
    }
    state = { world: 'light', triggered: false };
    notify();
    return true;
  };

  const subscribe = (listener: WorldListener): (() => void) => {
    listeners.add(listener);
    listener(state);
    return () => {
      listeners.delete(listener);
    };
  };

  const bindRoot = (root: HTMLElement = document.documentElement): (() => void) => {
    return subscribe((next) => {
      root.dataset.world = next.world;
      root.dataset.triggered = String(next.triggered);
    });
  };

  return {
    getState,
    trigger,
    revert,
    subscribe,
    bindRoot,
  };
}

export const worldMachine = createWorldStateMachine();

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function onReducedMotionChange(callback: (reduced: boolean) => void): () => void {
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handler = (): void => callback(mql.matches);
  mql.addEventListener('change', handler);
  return () => mql.removeEventListener('change', handler);
}

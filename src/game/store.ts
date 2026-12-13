import { applyOffline, createGame, step } from "./sim";
import type { GameState } from "./types";

const KEY = "droid-tycoon";
let state: GameState = createGame(1);
const listeners = new Set<() => void>();

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getGame() {
  return state;
}

export function commit(next: GameState) {
  state = next;
  listeners.forEach((fn) => fn());
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export function bootGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const loaded = JSON.parse(raw);
      if (loaded && loaded.version === 3) {
        // fill missing fields from new features
        if (!loaded.builds) loaded.builds = [];
        if (!loaded.jobs) loaded.jobs = [];
        if (!loaded.goals) loaded.goals = [];
        if (!loaded.daily) loaded.daily = { day: "", done: false, streak: 0 };
        if (loaded.daily && loaded.daily.streak === undefined) loaded.daily.streak = 0;
        if (!loaded.upgrades) loaded.upgrades = { tap: 0, money: 0, shop: 0, slots: 1 };
        if (loaded.upgrades && loaded.upgrades.slots === undefined) loaded.upgrades.slots = 1;
        if (!loaded.seen) loaded.seen = [];
        const away = Math.max(0, (Date.now() - (loaded.lastWall || Date.now())) / 1000);
        state = applyOffline(loaded, away);
      }
    }
  } catch {}
  listeners.forEach((fn) => fn());
}

export function startLoop() {
  let last = performance.now();
  let id = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (state.speed > 0) commit(step(state, dt * state.speed));
    id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

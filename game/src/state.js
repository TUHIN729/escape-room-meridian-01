// state.js — owns the single live game state and the stall clock.
// All rules live in puzzles.js; this file only holds and ticks state.

import { createGame, tick } from "./puzzles.js";

export const state = createGame();

export function startClock(onTick) {
  let last = performance.now();
  const timer = setInterval(() => {
    const now = performance.now();
    tick(state, (now - last) / 1000);
    last = now;
    onTick(state);
  }, 500);
  return () => clearInterval(timer);
}

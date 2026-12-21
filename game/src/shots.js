// shots.js — deterministic ?shot= scenes for the entry screenshots.
// Each scene drives the real act() chain to a mid-game state, so every
// screenshot is the actual game, never a mock-up.

import { act } from "./puzzles.js";

function play(state, steps) {
  act(state, "start");
  for (const [action, arg] of steps) act(state, action, arg);
  return state;
}

const TO_CABINET = [
  ["searchCoat"], ["openDrawer"], ["openCabinet"], ["readChart"],
];
const TO_CRANK = [
  ...TO_CABINET,
  ["goto", "alcove"], ["oilValve"], ["turnValve"], ["takeIronKey"],
  ["turnDial", 0], ["turnDial", 1], ["turnDial", 1], ["openStrongbox"],
];

export const SHOTS = {
  // Cover: the whole chart room mid-game — chart clue in plain sight,
  // door with three locks + keypad, inventory of found items.
  cover(state) {
    play(state, [...TO_CABINET, ["goto", "alcove"], ["oilValve"], ["turnValve"],
      ["takeIronKey"], ["goto", "room"]]);
    state.seconds = 214;
    state.message = "Iron key in hand. The door's three locks are next — keypad and meridian both want the honest hour.";
    return state;
  },
  // Keypad close-up: door view, two digits in, iron lock already open.
  keypad(state) {
    play(state, [...TO_CRANK, ["goto", "door"], ["unlockKeyLock"],
      ["keypadDigit", "0"], ["keypadDigit", "4"]]);
    state.seconds = 342;
    state.message = "Keypad: 0-4-… low water, keeper style. Two digits to go.";
    return state;
  },
  // Second area: pump alcove, valve oiled, grate drained, dials set.
  alcove(state) {
    play(state, [...TO_CABINET, ["goto", "alcove"], ["oilValve"], ["turnValve"],
      ["takeIronKey"], ["turnDial", 0], ["turnDial", 1], ["turnDial", 1]]);
    state.seconds = 268;
    state.message = "Buoy · bell · gull — the torn chart's order, set on the strongbox dials.";
    return state;
  },
  // Final door: all three locks open at 4:17, dawn coming through.
  final(state) {
    play(state, [...TO_CRANK, ["goto", "door"], ["unlockKeyLock"],
      ["keypadDigit", "0"], ["keypadDigit", "4"], ["keypadDigit", "1"], ["keypadDigit", "7"]]);
    state.clock = { hour: 4, minute: 17 };
    act(state, "windMeridian");
    state.seconds = 431;
    state.message = "4:17 — iron, keypad and meridian all open. Dawn is on the other side.";
    return state;
  },
};

export function applyShot(state, name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  shot(state);
  state.lastProgressAt = state.seconds; // mid-flow: the hint has not woken
  return true;
}

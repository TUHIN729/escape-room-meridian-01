// main.js — boots The Salt Meridian: mounts the UI, starts the clock,
// and honours ?shot=cover|keypad|alcove|final for screenshots.

import { state, startClock } from "./state.js";
import { mountUi } from "./ui.js";
import { applyShot } from "./shots.js";

const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(state, shot);

const ui = mountUi(document.getElementById("app"), state);
if (!shot) startClock(() => ui.renderMeters());

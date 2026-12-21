// ui.js — DOM shell around the SVG scenes: hotspots, inventory bar,
// journal of clues, timer/score, contextual controls, title & escape cards.
// All rules are delegated to puzzles.js via act().

import { ITEMS, act, formatTime, hintReady, takeHint } from "./puzzles.js";
import { renderScene } from "./render.js";
import { playSound } from "./audio.js";

const HOTSPOTS = {
  room: [
    { label: "Search coat", action: "searchCoat", x: 25.5, y: 24, w: 10, h: 42 },
    { label: "Tide chart", action: "readChart", x: 37, y: 10, w: 20.5, h: 45 },
    { label: "Desk drawer", action: "openDrawer", x: 39.5, y: 72, w: 15, h: 14 },
    { label: "Cabinet", action: "openCabinet", x: 9.5, y: 67, w: 16.5, h: 23 },
    { label: "Pump alcove", action: "goto", arg: "alcove", x: 60, y: 25, w: 14.5, h: 60 },
    { label: "The door · 3 locks", action: "goto", arg: "door", x: 77.5, y: 9, w: 19, h: 82 },
  ],
  alcove: [
    { label: "Valve wheel", action: "turnValve", x: 21, y: 42, w: 20, h: 38 },
    { label: "Drain grate", action: "takeIronKey", x: 46.5, y: 78, w: 25, h: 16 },
    { label: "Strongbox dials", action: "goto", arg: "strongbox", x: 74, y: 43, w: 23.5, h: 38 },
  ],
  door: [
    { label: "Iron keyhole", action: "unlockKeyLock", x: 43, y: 24, w: 14, h: 16 },
    { label: "Keypad", action: "goto", arg: "keypad", x: 42.5, y: 48, w: 15, h: 24 },
    { label: "Meridian clock", action: "windMeridian", x: 41.5, y: 74, w: 17, h: 20 },
  ],
  chart: [{ label: "Read small print", action: "readChart", x: 28, y: 6, w: 44, h: 88 }],
  keypad: [{ label: "Iron keyhole", action: "unlockKeyLock", x: 43, y: 24, w: 14, h: 16 }],
  strongbox: [{ label: "Valve wheel", action: "turnValve", x: 21, y: 42, w: 20, h: 38 }],
};

function controlsFor(state) {
  const f = state.flags;
  if (state.view === "alcove" || state.view === "strongbox") {
    return [
      { label: "← Chart room", action: "goto", arg: "room" },
      { label: f.valveOiled ? "Valve oiled ✓" : "Oil the valve", action: "oilValve" },
      { label: f.drained ? "Grate drained ✓" : "Turn valve wheel", action: "turnValve" },
      { label: "Search grate", action: "takeIronKey" },
      { label: `Dial 1: ${state.dials[0]} ↻`, action: "turnDial", arg: 0 },
      { label: `Dial 2: ${state.dials[1]} ↻`, action: "turnDial", arg: 1 },
      { label: `Dial 3: ${state.dials[2]} ↻`, action: "turnDial", arg: 2 },
      { label: f.strongboxOpen ? "Strongbox open ✓" : "Open strongbox", action: "openStrongbox" },
    ];
  }
  if (state.view === "door" || state.view === "keypad") {
    const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map(d => ({
      label: d, action: "keypadDigit", arg: d, cls: "key",
    }));
    return [
      { label: "← Chart room", action: "goto", arg: "room" },
      { label: f.keyLockOpen ? "Iron lock open ✓" : "Use iron key", action: "unlockKeyLock" },
      ...digits,
      { label: "Clear", action: "keypadClear", cls: "key" },
      { label: "Hour +", action: "clockHour" },
      { label: "Min +", action: "clockMinute" },
      { label: "Min −", action: "clockMinuteBack" },
      { label: f.meridianOpen ? "Meridian open ✓" : "Wind crank", action: "windMeridian" },
      { label: "🚪 ESCAPE", action: "escape", cls: "escape-btn" },
    ];
  }
  if (state.view === "chart") {
    return [
      { label: "← Chart room", action: "goto", arg: "room" },
      { label: "Read with lens", action: "readChart" },
    ];
  }
  return [
    { label: "Search coat", action: "searchCoat" },
    { label: "Open desk drawer", action: "openDrawer" },
    { label: "Open cabinet", action: "openCabinet" },
    { label: "Read tide chart", action: "readChart" },
    { label: "Pump alcove →", action: "goto", arg: "alcove" },
    { label: "The door →", action: "goto", arg: "door" },
  ];
}

export function mountUi(root, state) {
  root.innerHTML = `
    <header class="topbar">
      <div class="brand">⚓ THE SALT MERIDIAN <span>· a tide-observatory escape</span></div>
      <div class="meters">
        <span id="timer" title="Time locked in">⏱ 00:00</span>
        <span id="score" title="Score">★ 0</span>
        <span id="locks" title="Door locks open">🔒 0/3</span>
        <button id="hintBtn" type="button">💡 Hint</button>
      </div>
    </header>
    <main class="layout">
      <section class="stage-wrap">
        <div id="stage" class="stage"></div>
        <div id="controls" class="controls"></div>
        <div class="inventory-bar">
          <span class="inv-label">INVENTORY</span>
          <div id="inventory" class="inventory"></div>
        </div>
        <p id="message" class="message" aria-live="polite"></p>
      </section>
      <aside class="side">
        <h2>📓 Keeper's journal</h2>
        <ul id="journal" class="journal"></ul>
        <h2>How to play</h2>
        <p class="rules">Click the room to search and use what you find. Three locks
        hold the door: an <b>iron key</b>, a <b>keypad</b>, and the <b>meridian
        clock-bolt</b>. Clues chain — each part of the room answers another.
        The tide returns at dawn; escape first.</p>
        <p class="rules keys">Keys: <b>R</b> room · <b>A</b> alcove · <b>D</b> door ·
        <b>C</b> chart · <b>0–9</b> keypad · <b>H</b> hint · <b>Esc</b> back</p>
        <p class="rules dim">A hint wakes only once the room has stalled
        (75 quiet seconds, or three wrong tries). Hints cost 25★.</p>
      </aside>
    </main>
    <div id="overlay" class="overlay"></div>`;

  const stage = root.querySelector("#stage");
  const controls = root.querySelector("#controls");
  const inventory = root.querySelector("#inventory");
  const journal = root.querySelector("#journal");
  const message = root.querySelector("#message");
  const overlay = root.querySelector("#overlay");
  let flash = "";

  function doAction(action, arg) {
    const before = state.inventory.length;
    const result = act(state, action, arg);
    playSound(result.sound || "click");
    flash = state.inventory.length > before ? state.inventory[state.inventory.length - 1] : "";
    render();
    if (flash) setTimeout(() => { flash = ""; render(); }, 900);
    return result;
  }

  function render() {
    stage.innerHTML = renderScene(state) +
      (HOTSPOTS[state.view] || []).map((h, i) =>
        `<button type="button" class="hotspot" data-i="${i}"
           style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%"
           aria-label="${h.label}"><span>${h.label}</span></button>`).join("");
    stage.querySelectorAll(".hotspot").forEach(btn => {
      btn.addEventListener("click", () => {
        const h = HOTSPOTS[state.view][Number(btn.dataset.i)];
        doAction(h.action, h.arg);
      });
    });

    controls.innerHTML = controlsFor(state).map((c, i) =>
      `<button type="button" class="ctl ${c.cls || ""}" data-i="${i}">${c.label}</button>`).join("");
    controls.querySelectorAll(".ctl").forEach(btn => {
      btn.addEventListener("click", () => {
        const c = controlsFor(state)[Number(btn.dataset.i)];
        doAction(c.action, c.arg);
      });
    });

    inventory.innerHTML = state.inventory.length
      ? state.inventory.map(id => {
          const item = ITEMS[id];
          return `<button type="button" class="item ${id === flash ? "flash" : ""} ${state.selected === id ? "selected" : ""}"
                    data-id="${id}" title="${item.blurb}">
                    <span class="glyph">${item.glyph}</span><span>${item.name}</span></button>`;
        }).join("")
      : `<span class="inv-empty">empty pockets — search the room</span>`;
    inventory.querySelectorAll(".item").forEach(btn => {
      btn.addEventListener("click", () => {
        state.selected = btn.dataset.id;
        doAction("examine", btn.dataset.id);
      });
    });

    journal.innerHTML = state.journal.length
      ? state.journal.map(j => `<li>${j}</li>`).join("")
      : `<li class="dim">Nothing noted yet. The chart on the wall is a start.</li>`;
    message.textContent = state.message;
    renderMeters();
    renderOverlay();
  }

  function renderMeters() {
    const f = state.flags;
    const open = [f.keyLockOpen, f.keypadOpen, f.meridianOpen].filter(Boolean).length;
    root.querySelector("#timer").textContent = "⏱ " + formatTime(state.seconds);
    root.querySelector("#score").textContent = "★ " + state.score;
    root.querySelector("#locks").textContent = (open === 3 ? "🔓 " : "🔒 ") + open + "/3 locks";
    const hintBtn = root.querySelector("#hintBtn");
    const ready = hintReady(state);
    hintBtn.disabled = !ready;
    hintBtn.textContent = ready ? "💡 Hint ready" : "💡 Hint (room not stalled)";
    hintBtn.title = ready ? "Take a hint (−25★)" : "A hint wakes after 75 quiet seconds or 3 wrong tries";
  }

  function renderOverlay() {
    if (!state.started) {
      overlay.className = "overlay show";
      overlay.innerHTML = `
        <div class="card">
          <div class="card-anchor">⚓</div>
          <h1>THE SALT MERIDIAN</h1>
          <p class="tag">Locked in a tide observatory at dawn, with the water rising.</p>
          <p>Three locks hold the chart-room door — an <b>iron key</b>, a
          <b>keypad</b>, and the <b>meridian clock-bolt</b>. Search the room,
          chain the clues, and walk out before the tide takes the floor.</p>
          <p class="dim">Mouse + keyboard · sound on for clicks with weight ·
          a hint only once the room has stalled.</p>
          <button type="button" id="startBtn" class="big">Begin the escape →</button>
        </div>`;
      overlay.querySelector("#startBtn").addEventListener("click", () => doAction("start"));
    } else if (state.escaped) {
      overlay.className = "overlay show";
      overlay.innerHTML = `
        <div class="card dawn">
          <div class="card-anchor">🌅</div>
          <h1>YOU ARE OUT</h1>
          <p class="tag">Salt air. Grey dawn. Gulls over a falling tide.</p>
          <p class="final-stats">⏱ ${formatTime(state.seconds)} &nbsp;·&nbsp; ★ ${state.score}
          &nbsp;·&nbsp; 💡 ${state.hintsUsed} hint(s) &nbsp;·&nbsp; ✗ ${state.mistakes} wrong tries</p>
          <button type="button" id="againBtn" class="big">Play again</button>
        </div>`;
      overlay.querySelector("#againBtn").addEventListener("click", () => location.reload());
    } else {
      overlay.className = "overlay";
      overlay.innerHTML = "";
    }
  }

  root.querySelector("#hintBtn").addEventListener("click", () => {
    const result = takeHint(state);
    playSound(result.sound || "chime");
    render();
  });

  window.addEventListener("keydown", (e) => {
    if (!state.started && (e.key === "Enter" || e.key === " ")) { doAction("start"); return; }
    const k = e.key.toLowerCase();
    if (k === "r") doAction("goto", "room");
    else if (k === "a") doAction("goto", "alcove");
    else if (k === "d") doAction("goto", "door");
    else if (k === "c") doAction("readChart");
    else if (k === "escape") doAction("goto", "room");
    else if (k === "h") { const r = takeHint(state); playSound(r.sound); render(); }
    else if (/^[0-9]$/.test(k) && (state.view === "door" || state.view === "keypad"))
      doAction("keypadDigit", k);
  });

  render();
  return { render, renderMeters, doAction };
}

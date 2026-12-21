// puzzles.js — the whole escape-room logic of The Salt Meridian.
// Pure state transitions, no DOM: the browser UI and the node test
// both drive the same functions, so a solved chain here is a solved game.

export const KEYPAD_CODE = "0417"; // low water on the tide chart, keeper style
export const DIAL_SYMBOLS = ["gull", "buoy", "bell", "wave"];
export const DIAL_SOLUTION = ["buoy", "bell", "gull"]; // order on the torn chart
export const MERIDIAN_TIME = { hour: 4, minute: 17 }; // low water again, as a clock

export const ITEMS = {
  paperclip: { name: "Bent paperclip", glyph: "⌒", blurb: "Straightened at one end. A poor key, but a key." },
  brassKey: { name: "Brass key", glyph: "⚷", blurb: "Small, green at the teeth. Smells of lamp oil." },
  lens: { name: "Reading lens", glyph: "◎", blurb: "A brass-rimmed lens. Small print fears it." },
  oilCan: { name: "Oil can", glyph: "🛢", blurb: "Half full. The spout still drips." },
  tornChart: { name: "Torn chart", glyph: "▤", blurb: "“First the buoy, then the bell, last the gull.”" },
  ironKey: { name: "Iron key", glyph: "⚿", blurb: "Heavy, black, cold from the drain water." },
  crank: { name: "Crank handle", glyph: "⟳", blurb: "Square socket. Made to wind something stubborn." },
};

export function createGame() {
  return {
    started: false,
    escaped: false,
    view: "room", // room | alcove | door | chart | keypad | strongbox
    inventory: [],
    selected: null,
    flags: {
      coatSearched: false,
      drawerOpen: false,
      cabinetOpen: false,
      chartRead: false, // lens used on the tide chart
      valveOiled: false,
      drained: false,
      ironKeyTaken: false,
      strongboxOpen: false,
      keyLockOpen: false, // door lock 1: iron key
      keypadOpen: false, // door lock 2: code
      meridianOpen: false, // door lock 3: clock + crank
    },
    keypadEntry: "",
    dials: ["gull", "gull", "gull"],
    clock: { hour: 12, minute: 0 },
    journal: [],
    message: "The tide is coming back. The chart-room door has three locks and no mercy.",
    seconds: 0,
    mistakes: 0,
    hintsUsed: 0,
    lastProgressAt: 0, // seconds stamp of last real progress (hint gate)
    score: 0,
  };
}

function note(state, text) {
  if (!state.journal.includes(text)) state.journal.push(text);
}
function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}
function progress(state, message, sound = "pickup") {
  state.message = message;
  state.lastProgressAt = state.seconds;
  state.score += 100;
  return { ok: true, sound, message };
}
function refuse(state, message, sound = "thud") {
  state.message = message;
  state.mistakes += 1;
  return { ok: false, sound, message };
}
function say(state, message, sound = "click") {
  state.message = message;
  return { ok: true, sound, message };
}

// The hint only wakes once the room has stalled: 75 quiet seconds
// since the last progress, or three fresh mistakes in a row of trying.
export function hintReady(state) {
  return !state.escaped && state.started &&
    (state.seconds - state.lastProgressAt >= 75 || state.mistakes >= 3);
}

export function nextHint(state) {
  const f = state.flags;
  if (!f.coatSearched) return "Start with what a keeper leaves behind — search the oilskin coat.";
  if (!f.drawerOpen) return "The desk drawer lock is cheap. Something thin and bent could worry it open.";
  if (!f.cabinetOpen) return "A small brass key wants a small brass lock. Try the cabinet.";
  if (!f.chartRead) return "The tide chart's small print needs the reading lens. Low water matters here.";
  if (!f.valveOiled) return "In the pump alcove, something rusted is thirsty for oil.";
  if (!f.drained) return "An oiled valve wheel should turn now. Drain the grate.";
  if (!f.ironKeyTaken) return "Look in the drained grate — the water was hiding something heavy.";
  if (!f.strongboxOpen) return "The torn chart names an order: buoy, bell, gull. Set the strongbox dials so.";
  if (!f.keyLockOpen) return "The iron key belongs in the door's black keyhole.";
  if (!f.keypadOpen) return "The keypad takes low water, keeper style: four digits, no colon.";
  if (!f.meridianOpen) return "Wind the meridian clock to low water — 4:17 — with the crank fitted.";
  return "All three locks are open. Walk out into the dawn.";
}

export function takeHint(state) {
  if (!hintReady(state)) {
    return refuse(state, "The room has not stalled yet. Keep looking — a hint will come when it has.", "click");
  }
  state.hintsUsed += 1;
  state.mistakes = 0;
  state.lastProgressAt = state.seconds; // next hint must be earned again
  state.score = Math.max(0, state.score - 25);
  const text = nextHint(state);
  note(state, "Hint: " + text);
  return say(state, text, "chime");
}

export function act(state, action, arg) {
  const f = state.flags;
  switch (action) {
    case "start":
      state.started = true;
      return say(state, "Locked in the tide observatory. Three locks, one rising tide. Click to look; click again to use.", "chime");

    case "goto":
      state.view = arg;
      return say(state, {
        room: "The chart room. Chart, desk, cabinet, coat — and the door.",
        alcove: "The pump alcove. Pipes, a valve wheel, a flooded grate, a strongbox.",
        door: "The door, close. Iron keyhole, keypad, and the meridian clock-bolt.",
        chart: "The tide chart, pinned where everyone can see it.",
        keypad: "The keypad lock. Four digits.",
        strongbox: "The strongbox. Three symbol dials.",
      }[arg] || state.message);

    case "searchCoat": {
      if (f.coatSearched) return say(state, "The coat pockets are empty now. Salt, lint, nothing else.");
      f.coatSearched = true;
      give(state, "paperclip");
      note(state, "Coat pocket note: “Count nothing twice. Low water is the only honest hour.”");
      return progress(state, "In the oilskin coat: a bent paperclip, and a note — “Low water is the only honest hour.”");
    }

    case "openDrawer": {
      if (f.drawerOpen) return say(state, "The drawer hangs open: charts, twine, a dead moth.");
      if (!state.inventory.includes("paperclip"))
        return refuse(state, "The desk drawer is locked. The lock is cheap, but it is a lock.");
      f.drawerOpen = true;
      give(state, "brassKey");
      give(state, "lens");
      note(state, "Desk drawer: brass key + reading lens, picked open with the paperclip.");
      return progress(state, "The paperclip worries the cheap lock open. Inside: a brass key and a reading lens.", "unlock");
    }

    case "openCabinet": {
      if (f.cabinetOpen) return say(state, "The cabinet holds empty jars and a smell of paraffin.");
      if (!state.inventory.includes("brassKey"))
        return refuse(state, "The cabinet is locked with a small brass lock.");
      f.cabinetOpen = true;
      give(state, "oilCan");
      give(state, "tornChart");
      note(state, "Torn chart: “First the buoy, then the bell, last the gull.”");
      return progress(state, "Brass key, brass lock. Inside: an oil can and a torn chart — “First the buoy, then the bell, last the gull.”", "unlock");
    }

    case "readChart": {
      state.view = "chart";
      if (!state.inventory.includes("lens"))
        return say(state, "LOW WATER 04:17, in letters a child could read. The small print under it is a grey blur without a lens.");
      if (!f.chartRead) {
        f.chartRead = true;
        note(state, "Through the lens: “Keypad takes low water, keeper style. The meridian bolt wakes at the same hour.”");
        return progress(state, "Through the lens the small print resolves: “Keypad takes low water, keeper style. The meridian bolt wakes at the same hour.”", "chime");
      }
      return say(state, "LOW WATER 04:17. “Keypad takes low water, keeper style. The meridian bolt wakes at the same hour.”");
    }

    case "oilValve": {
      if (f.valveOiled) return say(state, "The valve wheel glistens. It will turn now.");
      if (!state.inventory.includes("oilCan"))
        return refuse(state, "The valve wheel is rusted solid. It wants oil before muscle.");
      f.valveOiled = true;
      return progress(state, "Oil sighs into the rust. The wheel shudders, ready.", "squeak");
    }

    case "turnValve": {
      if (f.drained) return say(state, "The grate is drained. The pipes tick as they cool.");
      if (!f.valveOiled)
        return refuse(state, "You heave. The rusted wheel does not move a degree. Oil first.", "thud");
      f.drained = true;
      note(state, "Valve turned: the flooded grate drained, something iron glinting in it.");
      return progress(state, "The wheel turns with a groan. Black water spirals away — and something iron glints in the grate.", "water");
    }

    case "takeIronKey": {
      if (f.ironKeyTaken) return say(state, "Only wet grit left in the grate.");
      if (!f.drained) return refuse(state, "Under black water, something glints. You are not putting a hand in that. Drain it first.");
      f.ironKeyTaken = true;
      give(state, "ironKey");
      return progress(state, "An iron key, heavy and cold. This is a door key if anything is.");
    }

    case "turnDial": {
      const i = Number(arg);
      const at = DIAL_SYMBOLS.indexOf(state.dials[i]);
      state.dials[i] = DIAL_SYMBOLS[(at + 1) % DIAL_SYMBOLS.length];
      return say(state, `Dial ${i + 1} clicks to ${state.dials[i]}.`, "dial");
    }

    case "openStrongbox": {
      if (f.strongboxOpen) return say(state, "The strongbox is open and empty. The crank was the treasure.");
      if (state.dials.join() !== DIAL_SOLUTION.join())
        return refuse(state, "The dials read " + state.dials.join(" · ") + ". The lid does not move. The torn chart knew an order.", "thud");
      f.strongboxOpen = true;
      give(state, "crank");
      note(state, "Strongbox (buoy · bell · gull): crank handle inside.");
      return progress(state, "Buoy, bell, gull — the lid springs. Inside, a crank handle with a square socket.", "unlock");
    }

    case "keypadDigit": {
      if (f.keypadOpen) return say(state, "The keypad lock is already open, its lamp green.");
      if (state.keypadEntry.length >= 4) state.keypadEntry = "";
      state.keypadEntry += String(arg);
      if (state.keypadEntry.length < 4) return say(state, "Keypad: " + "•".repeat(state.keypadEntry.length), "beep");
      if (state.keypadEntry === KEYPAD_CODE) {
        f.keypadOpen = true;
        state.keypadEntry = "";
        note(state, "Keypad lock open: 0417, low water keeper style.");
        return progress(state, "0-4-1-7. A bolt slides back with a satisfied clunk. Lock two, open.", "unlock");
      }
      state.keypadEntry = "";
      return refuse(state, "Four digits, a red lamp, a flat buzz. Not that hour.", "buzz");
    }

    case "keypadClear":
      state.keypadEntry = "";
      return say(state, "Keypad cleared.", "beep");

    case "unlockKeyLock": {
      if (f.keyLockOpen) return say(state, "The iron keyhole stands open.");
      if (!state.inventory.includes("ironKey"))
        return refuse(state, "A black iron keyhole. It wants a black iron key.");
      f.keyLockOpen = true;
      note(state, "Door lock one open: the iron key turned.");
      return progress(state, "The iron key turns like it remembers the way. Lock one, open.", "unlock");
    }

    case "clockHour":
      state.clock.hour = (state.clock.hour % 12) + 1;
      return say(state, `Meridian clock: ${state.clock.hour}:${String(state.clock.minute).padStart(2, "0")}.`, "dial");
    case "clockMinute":
      state.clock.minute = (state.clock.minute + 1) % 60;
      return say(state, `Meridian clock: ${state.clock.hour}:${String(state.clock.minute).padStart(2, "0")}.`, "dial");
    case "clockMinuteBack":
      state.clock.minute = (state.clock.minute + 59) % 60;
      return say(state, `Meridian clock: ${state.clock.hour}:${String(state.clock.minute).padStart(2, "0")}.`, "dial");

    case "windMeridian": {
      if (f.meridianOpen) return say(state, "The meridian bolt is drawn. Dawn is on the other side.");
      if (!state.inventory.includes("crank"))
        return refuse(state, "The meridian bolt has a square socket and no handle. It wants a crank.");
      if (!f.keyLockOpen || !f.keypadOpen)
        return refuse(state, "The crank fits, but the bolt is chained by the other locks. Iron key and keypad first.", "thud");
      if (state.clock.hour !== MERIDIAN_TIME.hour || state.clock.minute !== MERIDIAN_TIME.minute)
        return refuse(state, `You wind. The bolt strains at ${state.clock.hour}:${String(state.clock.minute).padStart(2, "0")} and refuses. It wakes at one hour only — the honest one.`, "thud");
      f.meridianOpen = true;
      note(state, "Meridian bolt open: clock wound to 4:17, low water.");
      return progress(state, "4:17. The crank turns, bells tick somewhere in the wall, and the meridian bolt draws back. Lock three, open.", "unlock");
    }

    case "escape": {
      if (!(f.keyLockOpen && f.keypadOpen && f.meridianOpen))
        return refuse(state, "The door gives a centimetre and stops. " +
          [!f.keyLockOpen && "iron lock", !f.keypadOpen && "keypad lock", !f.meridianOpen && "meridian bolt"]
            .filter(Boolean).join(", ") + " still hold(s) it.", "thud");
      state.escaped = true;
      const timeBonus = Math.max(0, 600 - state.seconds);
      state.score += 300 + timeBonus;
      return progress(state, "Salt air. Grey dawn. Gulls over a falling tide. You are out — and the observatory keeps its secrets.", "fanfare");
    }

    case "examine": {
      const item = ITEMS[arg];
      if (item) return say(state, item.name + " — " + item.blurb);
      return say(state, state.message);
    }

    default:
      return say(state, state.message);
  }
}

export function tick(state, dtSeconds) {
  if (state.started && !state.escaped) state.seconds += dtSeconds;
  return state;
}

export function formatTime(seconds) {
  const s = Math.floor(seconds);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

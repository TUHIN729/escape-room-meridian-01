// render.js — draws every scene of The Salt Meridian as inline SVG.
// One room in a single frame, plus the pump alcove and close-ups.
// Hotspot buttons are laid over these drawings by ui.js.

const INK = "#0d1b1e";
const PAPER = "#e8dcc0";
const BRASS = "#c9973f";
const TEAL = "#173f42";
const RUST = "#9a4a2f";

function lockLamp(open, x, y) {
  return `<circle cx="${x}" cy="${y}" r="7" fill="${open ? "#57d977" : "#e5484d"}" stroke="${INK}" stroke-width="2"/>
          <circle cx="${x - 2}" cy="${y - 2}" r="2.4" fill="#ffffff" opacity="0.75"/>`;
}

function symbolGlyph(symbol, x, y, s = 1, color = PAPER) {
  if (symbol === "gull")
    return `<path d="M ${x - 16 * s} ${y} Q ${x - 6 * s} ${y - 12 * s} ${x} ${y - 2 * s} Q ${x + 6 * s} ${y - 12 * s} ${x + 16 * s} ${y}" fill="none" stroke="${color}" stroke-width="${3 * s}" stroke-linecap="round"/>
            <circle cx="${x}" cy="${y + 3 * s}" r="${2.6 * s}" fill="${color}"/>`;
  if (symbol === "buoy")
    return `<path d="M ${x} ${y - 16 * s} L ${x + 11 * s} ${y + 8 * s} L ${x - 11 * s} ${y + 8 * s} Z" fill="${RUST}" stroke="${color}" stroke-width="${2 * s}"/>
            <path d="M ${x - 14 * s} ${y + 13 * s} q ${7 * s} ${-5 * s} ${14 * s} 0 q ${7 * s} ${5 * s} ${14 * s} 0" fill="none" stroke="${color}" stroke-width="${2.4 * s}"/>`;
  if (symbol === "bell")
    return `<path d="M ${x - 11 * s} ${y + 10 * s} Q ${x - 11 * s} ${y - 12 * s} ${x} ${y - 13 * s} Q ${x + 11 * s} ${y - 12 * s} ${x + 11 * s} ${y + 10 * s} Z" fill="${BRASS}" stroke="${color}" stroke-width="${2 * s}"/>
            <circle cx="${x}" cy="${y + 14 * s}" r="${3.4 * s}" fill="${color}"/>`;
  return `<path d="M ${x - 16 * s} ${y - 4 * s} q ${8 * s} ${-9 * s} ${16 * s} 0 q ${8 * s} ${9 * s} ${16 * s} 0 M ${x - 16 * s} ${y + 8 * s} q ${8 * s} ${-9 * s} ${16 * s} 0 q ${8 * s} ${9 * s} ${16 * s} 0" fill="none" stroke="${color}" stroke-width="${3 * s}" stroke-linecap="round"/>`;
}

function tideChart(x, y, w, h, big = false) {
  const fs = big ? 30 : 17;
  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${PAPER}" stroke="#8a7648" stroke-width="3"/>
    <rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" fill="none" stroke="#8a7648" stroke-width="1.4"/>
    <text x="${x + w / 2}" y="${y + fs + 8}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="${fs}" fill="#274b4e">TIDE TABLE</text>
    <text x="${x + w / 2}" y="${y + fs * 2 + 14}" text-anchor="middle" font-family="Georgia,serif" font-size="${fs * 0.82}" fill="${RUST}" font-weight="bold">LOW WATER 04:17</text>
    ${[0, 1, 2].map(i => `<path d="M ${x + 18} ${y + h * 0.52 + i * h * 0.11} q ${w * 0.14} ${-h * 0.07} ${w * 0.28} 0 q ${w * 0.14} ${h * 0.07} ${w * 0.28} 0 q ${w * 0.14} ${-h * 0.07} ${w * 0.26} 0" fill="none" stroke="#3d7a80" stroke-width="${big ? 4 : 2.6}"/>`).join("")}
    ${symbolGlyph("buoy", x + w * 0.24, y + h * 0.88, big ? 1.1 : 0.62, "#274b4e")}
    ${symbolGlyph("bell", x + w * 0.5, y + h * 0.88, big ? 1.1 : 0.62, "#274b4e")}
    ${symbolGlyph("gull", x + w * 0.76, y + h * 0.88, big ? 1.1 : 0.62, "#274b4e")}
    <text x="${x + w / 2}" y="${y + h - 8}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="${big ? 17 : 10.5}" fill="#6b5a33">small print for keepers only…</text>
  </g>`;
}

function doorUnit(state, x, y, w, h, close = false) {
  const f = state.flags;
  const kx = x + w * 0.5;
  return `
  <g>
    <rect x="${x - 10}" y="${y - 12}" width="${w + 20}" height="${h + 12}" rx="8" fill="#0a1416"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${state.escaped ? "#2c5a52" : "#24484c"}" stroke="${BRASS}" stroke-width="3"/>
    ${[0.16, 0.42, 0.68].map(p => `<rect x="${x + 14}" y="${y + h * p}" width="${w - 28}" height="${h * 0.19}" rx="4" fill="none" stroke="#122e31" stroke-width="4"/>`).join("")}
    ${state.escaped ? `<path d="M ${x + w * 0.18} ${y + h} L ${x + w * 0.18} ${y + 10} L ${x + w * 0.95} ${y + h * 0.2} L ${x + w * 0.95} ${y + h} Z" fill="#f4c95d" opacity="0.9"/>` : ""}
    <!-- lock 1: iron keyhole -->
    <g>
      <rect x="${kx - 34}" y="${y + h * 0.2}" width="68" height="58" rx="8" fill="#1b1f22" stroke="${BRASS}" stroke-width="2.4"/>
      <circle cx="${kx}" cy="${y + h * 0.2 + 22}" r="9" fill="#05090a" stroke="${BRASS}" stroke-width="2"/>
      <path d="M ${kx - 5} ${y + h * 0.2 + 26} L ${kx + 5} ${y + h * 0.2 + 26} L ${kx + 8} ${y + h * 0.2 + 44} L ${kx - 8} ${y + h * 0.2 + 44} Z" fill="#05090a"/>
      ${lockLamp(f.keyLockOpen, kx + 24, y + h * 0.2 + 12)}
      <text x="${kx}" y="${y + h * 0.2 - 8}" text-anchor="middle" font-size="${close ? 15 : 12}" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">LOCK 1 · IRON KEY</text>
    </g>
    <!-- lock 2: keypad -->
    <g>
      <rect x="${kx - 40}" y="${y + h * 0.47}" width="80" height="${close ? 94 : 88}" rx="8" fill="#14181b" stroke="${BRASS}" stroke-width="2.4"/>
      <rect x="${kx - 30}" y="${y + h * 0.47 + 8}" width="60" height="18" rx="3" fill="#0d2b22"/>
      <text x="${kx}" y="${y + h * 0.47 + 22}" text-anchor="middle" font-family="monospace" font-size="14" fill="#7dffb0">${f.keypadOpen ? "OPEN" : "•".repeat(state.keypadEntry.length).padEnd(4, "–")}</text>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
        const cx = kx - 24 + (i % 3) * 24, cy = y + h * 0.47 + 42 + Math.floor(i / 3) * 20;
        return `<circle cx="${cx}" cy="${cy}" r="8" fill="#2b3338" stroke="#5b6a70"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10" fill="${PAPER}" font-family="monospace">${i + 1}</text>`;
      }).join("")}
      ${lockLamp(f.keypadOpen, kx + 30, y + h * 0.47 + 12)}
      <text x="${kx}" y="${y + h * 0.47 - 8}" text-anchor="middle" font-size="${close ? 15 : 12}" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">LOCK 2 · KEYPAD</text>
    </g>
    <!-- lock 3: meridian clock-bolt -->
    <g>
      <circle cx="${kx}" cy="${y + h * 0.83}" r="${close ? 46 : 38}" fill="${PAPER}" stroke="${BRASS}" stroke-width="5"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, r1 = close ? 36 : 29, r2 = close ? 42 : 34;
        const cy = y + h * 0.83;
        return `<line x1="${kx + Math.sin(a) * r1}" y1="${cy - Math.cos(a) * r1}" x2="${kx + Math.sin(a) * r2}" y2="${cy - Math.cos(a) * r2}" stroke="${INK}" stroke-width="2.4"/>`;
      }).join("")}
      ${(() => {
        const cy = y + h * 0.83, r = close ? 46 : 38;
        const ha = ((state.clock.hour % 12) + state.clock.minute / 60) / 12 * Math.PI * 2;
        const ma = state.clock.minute / 60 * Math.PI * 2;
        return `<line x1="${kx}" y1="${cy}" x2="${kx + Math.sin(ha) * r * 0.52}" y2="${cy - Math.cos(ha) * r * 0.52}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="${kx}" y1="${cy}" x2="${kx + Math.sin(ma) * r * 0.78}" y2="${cy - Math.cos(ma) * r * 0.78}" stroke="${RUST}" stroke-width="3.4" stroke-linecap="round"/>
                <circle cx="${kx}" cy="${cy}" r="5" fill="${BRASS}" stroke="${INK}" stroke-width="1.6"/>`;
      })()}
      ${lockLamp(f.meridianOpen, kx + (close ? 44 : 36), y + h * 0.83 - (close ? 40 : 32))}
      <text x="${kx}" y="${y + h * 0.83 - (close ? 58 : 48)}" text-anchor="middle" font-size="${close ? 15 : 12}" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">LOCK 3 · MERIDIAN ${state.clock.hour}:${String(state.clock.minute).padStart(2, "0")}</text>
    </g>
  </g>`;
}

function roomScene(state) {
  const f = state.flags;
  return `
  <svg viewBox="0 0 960 540" class="scene" role="img" aria-label="The tide observatory chart room">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1d4a4c"/><stop offset="0.62" stop-color="#143638"/><stop offset="1" stop-color="#0d272a"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f2b879"/><stop offset="0.45" stop-color="#c97e5a"/><stop offset="0.52" stop-color="#2e6b72"/><stop offset="1" stop-color="#17424a"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffd98a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="960" height="400" fill="url(#wall)"/>
    <rect y="392" width="960" height="148" fill="#2a2019"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 120 - 60}" y1="540" x2="${i * 90 + 60}" y2="394" stroke="#171008" stroke-width="4"/>`).join("")}
    <rect y="386" width="960" height="10" fill="#0a1a1c"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 82 + 8}" y="18" width="62" height="356" fill="none" stroke="#0f2c2f" stroke-width="3"/>`).join("")}
    <ellipse cx="470" cy="150" rx="330" ry="190" fill="url(#lampGlow)"/>
    <!-- arched window: dawn sea, buoy, gulls -->
    <g>
      <path d="M 66 330 L 66 130 Q 66 44 152 44 Q 238 44 238 130 L 238 330 Z" fill="url(#sea)" stroke="#0a1a1c" stroke-width="10"/>
      <circle cx="152" cy="196" r="30" fill="#ffe3a3"/>
      ${symbolGlyph("gull", 108, 104, 0.9, "#3a2c22")}${symbolGlyph("gull", 186, 82, 0.7, "#3a2c22")}
      ${symbolGlyph("buoy", 196, 268, 1.15, "#ffe3a3")}
      <path d="M 66 252 q 30 -10 58 0 q 30 10 58 0 q 28 -9 56 0" fill="none" stroke="#bfe3e0" stroke-width="3.4"/>
      <path d="M 66 292 q 30 -10 58 0 q 30 10 58 0 q 28 -9 56 0" fill="none" stroke="#8fc6c2" stroke-width="3"/>
      <line x1="152" y1="48" x2="152" y2="330" stroke="#0a1a1c" stroke-width="7"/>
      <line x1="66" y1="196" x2="238" y2="196" stroke="#0a1a1c" stroke-width="7"/>
      <text x="152" y="356" text-anchor="middle" font-size="13" fill="#9fc6c2" font-family="Georgia,serif" font-style="italic">the tide is coming back</text>
    </g>
    <!-- coat stand -->
    <g>
      <line x1="292" y1="120" x2="292" y2="452" stroke="#3a2a18" stroke-width="9" stroke-linecap="round"/>
      <path d="M 292 128 q -34 -16 -44 8 M 292 128 q 34 -16 44 8" fill="none" stroke="#3a2a18" stroke-width="7" stroke-linecap="round"/>
      <path d="M 258 140 Q 292 122 326 140 L 338 330 Q 292 348 246 330 Z" fill="${f.coatSearched ? "#5d5326" : "#77682c"}" stroke="#2e2812" stroke-width="3"/>
      <rect x="262" y="252" width="24" height="30" rx="3" fill="#4c421e" stroke="#2e2812"/>
      <rect x="300" y="252" width="24" height="30" rx="3" fill="#4c421e" stroke="#2e2812"/>
      <text x="300" y="364" text-anchor="middle" font-size="13" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">OILSKIN COAT</text>
    </g>
    <!-- tide chart: the clue in plain sight -->
    ${tideChart(356, 58, 196, 238)}
    <!-- hanging lamp -->
    <line x1="640" y1="0" x2="640" y2="38" stroke="#0a1a1c" stroke-width="5"/>
    <path d="M 608 74 L 640 36 L 672 74 Z" fill="${BRASS}" stroke="#6e4f16" stroke-width="3"/>
    <circle cx="640" cy="82" r="12" fill="#ffd98a"/>
    <!-- alcove arch -->
    <g>
      <path d="M 580 452 L 580 210 Q 580 140 646 140 Q 712 140 712 210 L 712 452 Z" fill="#08161a" stroke="#0a1a1c" stroke-width="8"/>
      <path d="M 596 452 L 596 222 Q 596 160 646 160 Q 696 160 696 222 L 696 452 Z" fill="#0e2429"/>
      <circle cx="646" cy="262" r="34" fill="none" stroke="${RUST}" stroke-width="9"/>
      ${[0, 60, 120].map(a => `<line x1="${646 - 32 * Math.cos(a * Math.PI / 180)}" y1="${262 - 32 * Math.sin(a * Math.PI / 180)}" x2="${646 + 32 * Math.cos(a * Math.PI / 180)}" y2="${262 + 32 * Math.sin(a * Math.PI / 180)}" stroke="${RUST}" stroke-width="6"/>`).join("")}
      <rect x="606" y="352" width="80" height="18" fill="${f.drained ? "#223" : "#1d5b66"}"/>
      <text x="646" y="126" text-anchor="middle" font-size="14" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">PUMP ALCOVE →</text>
    </g>
    <!-- desk -->
    <g>
      <rect x="330" y="392" width="238" height="18" rx="3" fill="#4a341e"/>
      <rect x="344" y="410" width="20" height="72" fill="#382712"/><rect x="534" y="410" width="20" height="72" fill="#382712"/>
      <rect x="386" y="${f.drawerOpen ? 414 : 410}" width="128" height="42" rx="4" fill="${f.drawerOpen ? "#6b4c28" : "#543b1f"}" stroke="#241708" stroke-width="3"/>
      <circle cx="450" cy="431" r="7" fill="${BRASS}" stroke="#241708" stroke-width="2"/>
      ${f.drawerOpen ? `<rect x="398" y="402" width="104" height="14" fill="${PAPER}"/>` : ""}
      <rect x="356" y="366" width="66" height="26" rx="2" fill="${PAPER}" transform="rotate(-5 389 379)"/>
      <circle cx="512" cy="376" r="17" fill="none" stroke="${BRASS}" stroke-width="5"/>
      <line x1="524" y1="388" x2="540" y2="404" stroke="${BRASS}" stroke-width="6" stroke-linecap="round"/>
      <text x="450" y="478" text-anchor="middle" font-size="13" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">DESK DRAWER</text>
    </g>
    <!-- cabinet -->
    <g>
      <rect x="96" y="368" width="150" height="116" rx="5" fill="#3d2c17" stroke="#1d1206" stroke-width="4"/>
      ${f.cabinetOpen
        ? `<rect x="108" y="380" width="126" height="92" fill="#120c05"/>
           ${[0, 1, 2].map(i => `<rect x="${122 + i * 40}" y="398" width="26" height="44" rx="5" fill="#7fa8a0" opacity="0.75"/>`).join("")}`
        : `<line x1="171" y1="368" x2="171" y2="484" stroke="#1d1206" stroke-width="4"/>
           <circle cx="158" cy="428" r="6" fill="${BRASS}"/><circle cx="184" cy="428" r="6" fill="${BRASS}"/>`}
      <text x="171" y="504" text-anchor="middle" font-size="13" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">CABINET</text>
    </g>
    <!-- rug -->
    <ellipse cx="470" cy="508" rx="210" ry="26" fill="#5d2f2b"/>
    <ellipse cx="470" cy="508" rx="168" ry="18" fill="none" stroke="${BRASS}" stroke-width="2.4"/>
    <!-- the door with its three locks -->
    ${doorUnit(state, 748, 52, 178, 432)}
    <text x="837" y="510" text-anchor="middle" font-size="14" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">THE DOOR · 3 LOCKS</text>
  </svg>`;
}

function alcoveScene(state) {
  const f = state.flags;
  return `
  <svg viewBox="0 0 960 540" class="scene" role="img" aria-label="The pump alcove">
    <defs>
      <linearGradient id="awall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#17383b"/><stop offset="1" stop-color="#0a2023"/>
      </linearGradient>
    </defs>
    <rect width="960" height="410" fill="url(#awall)"/>
    <rect y="402" width="960" height="138" fill="#241a12"/>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 124 + 10}" y="26" width="104" height="72" fill="none" stroke="#0d2a2d" stroke-width="3"/><rect x="${i * 124 + 10}" y="112" width="104" height="72" fill="none" stroke="#0d2a2d" stroke-width="3"/>`).join("")}
    <!-- pipes -->
    <path d="M 0 92 H 960 M 0 140 H 700" stroke="#31555a" stroke-width="26"/>
    <path d="M 0 92 H 960" stroke="#4d7a80" stroke-width="7"/>
    <path d="M 300 92 V 300 M 660 140 V 330" stroke="#31555a" stroke-width="24"/>
    ${[150, 470, 800].map(x => `<rect x="${x}" y="72" width="26" height="42" rx="4" fill="${BRASS}"/>`).join("")}
    <!-- valve wheel -->
    <g class="${f.valveOiled && !f.drained ? "wheel-ready" : ""}">
      <circle cx="300" cy="330" r="86" fill="none" stroke="${RUST}" stroke-width="17"/>
      ${[0, 45, 90, 135].map(a => `<line x1="${300 - 80 * Math.cos(a * Math.PI / 180)}" y1="${330 - 80 * Math.sin(a * Math.PI / 180)}" x2="${300 + 80 * Math.cos(a * Math.PI / 180)}" y2="${330 + 80 * Math.sin(a * Math.PI / 180)}" stroke="${RUST}" stroke-width="11"/>`).join("")}
      <circle cx="300" cy="330" r="24" fill="${f.valveOiled ? BRASS : "#5c3a26"}" stroke="${INK}" stroke-width="3"/>
      ${f.valveOiled ? `<path d="M 258 268 q 6 26 -4 44 M 344 262 q 8 30 -2 52" stroke="#e8c766" stroke-width="5" fill="none" stroke-linecap="round"/>` : ""}
      <text x="300" y="452" text-anchor="middle" font-size="16" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">VALVE WHEEL ${f.drained ? "· DRAINED" : f.valveOiled ? "· OILED" : "· RUSTED"}</text>
    </g>
    <!-- flooded grate -->
    <g>
      <rect x="452" y="428" width="230" height="76" rx="8" fill="#0b1416" stroke="#43565c" stroke-width="5"/>
      ${Array.from({ length: 7 }, (_, i) => `<line x1="${478 + i * 30}" y1="434" x2="${478 + i * 30}" y2="498" stroke="#5b737a" stroke-width="8"/>`).join("")}
      ${f.drained
        ? (f.ironKeyTaken ? "" : `<g transform="rotate(24 566 466)"><circle cx="540" cy="466" r="14" fill="none" stroke="#c8d2d6" stroke-width="7"/><rect x="552" y="461" width="52" height="10" fill="#c8d2d6"/><rect x="588" y="471" width="10" height="16" fill="#c8d2d6"/></g>`)
        : `<rect x="458" y="436" width="218" height="62" fill="#1d5b66" opacity="0.88"/>
           <path d="M 466 458 q 26 -10 52 0 q 26 10 52 0 q 26 -10 52 0 q 24 9 46 0" fill="none" stroke="#bfe3e0" stroke-width="4"/>
           <circle cx="566" cy="482" r="9" fill="#d8e6e8" opacity="0.8"/>`}
      <text x="567" y="524" text-anchor="middle" font-size="15" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">DRAIN GRATE ${f.drained ? "· SOMETHING IRON" : "· FLOODED"}</text>
    </g>
    <!-- strongbox with symbol dials -->
    <g>
      <rect x="716" y="238" width="216" height="196" rx="12" fill="#22282c" stroke="${BRASS}" stroke-width="4"/>
      <rect x="716" y="238" width="216" height="40" rx="12" fill="#161b1e"/>
      <text x="824" y="265" text-anchor="middle" font-size="17" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">STRONGBOX</text>
      ${state.dials.map((d, i) => {
        const cx = 762 + i * 62;
        return `<circle cx="${cx}" cy="336" r="27" fill="#0f2e33" stroke="${BRASS}" stroke-width="3.4"/>
                ${symbolGlyph(d, cx, 336, 0.95)}
                <text x="${cx}" y="386" text-anchor="middle" font-size="13" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">${d.toUpperCase()}</text>`;
      }).join("")}
      ${lockLamp(f.strongboxOpen, 904, 258)}
      <text x="824" y="418" text-anchor="middle" font-size="13.5" fill="#9fc6c2" font-family="Georgia,serif" font-style="italic">${f.strongboxOpen ? "open — the crank was inside" : "three dials, one remembered order"}</text>
    </g>
    <!-- shelf of jars -->
    <g>
      <rect x="56" y="216" width="150" height="12" fill="#3a2a18"/>
      ${[0, 1, 2].map(i => `<rect x="${70 + i * 48}" y="164" width="34" height="52" rx="7" fill="${["#7fa8a0", "#a88a5a", "#6a8a9a"][i]}" opacity="0.8"/><rect x="${78 + i * 48}" y="152" width="18" height="14" fill="#2c2114"/>`).join("")}
      <text x="131" y="252" text-anchor="middle" font-size="12.5" fill="#9fc6c2" font-family="Georgia,serif" font-style="italic">pickled nothing, labelled twice</text>
    </g>
    <text x="480" y="52" text-anchor="middle" font-size="22" font-weight="bold" fill="${PAPER}" font-family="Georgia,serif">THE PUMP ALCOVE</text>
  </svg>`;
}

function doorScene(state) {
  const f = state.flags;
  const open = [f.keyLockOpen, f.keypadOpen, f.meridianOpen].filter(Boolean).length;
  return `
  <svg viewBox="0 0 960 540" class="scene" role="img" aria-label="The door and its three locks, close">
    <rect width="960" height="540" fill="#0d272a"/>
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 100 + 8}" y="16" width="84" height="508" fill="none" stroke="#0a1e20" stroke-width="3"/>`).join("")}
    <rect y="492" width="960" height="48" fill="#2a2019"/>
    ${doorUnit(state, 356, 36, 248, 462, true)}
    <g font-family="Georgia,serif">
      <text x="150" y="150" text-anchor="middle" font-size="21" font-weight="bold" fill="${PAPER}">THREE LOCKS,</text>
      <text x="150" y="180" text-anchor="middle" font-size="21" font-weight="bold" fill="${PAPER}">ONE HONEST HOUR</text>
      <text x="150" y="222" text-anchor="middle" font-size="15.5" fill="#9fc6c2">iron key · keypad ·</text>
      <text x="150" y="246" text-anchor="middle" font-size="15.5" fill="#9fc6c2">meridian clock-bolt</text>
      <text x="150" y="300" text-anchor="middle" font-size="17" font-weight="bold" fill="${open === 3 ? "#57d977" : "#f2b879"}">${open} / 3 OPEN</text>
      <text x="810" y="150" text-anchor="middle" font-size="16" fill="#9fc6c2">the keypad takes</text>
      <text x="810" y="176" text-anchor="middle" font-size="16" fill="#9fc6c2">low water,</text>
      <text x="810" y="202" text-anchor="middle" font-size="16" font-weight="bold" fill="${PAPER}">keeper style</text>
      <text x="810" y="262" text-anchor="middle" font-size="16" fill="#9fc6c2">the bolt wakes</text>
      <text x="810" y="288" text-anchor="middle" font-size="16" fill="#9fc6c2">at the same hour</text>
      ${state.escaped ? `<text x="810" y="360" text-anchor="middle" font-size="22" font-weight="bold" fill="#57d977">DAWN. OUT.</text>` : ""}
    </g>
  </svg>`;
}

function chartScene(state) {
  return `
  <svg viewBox="0 0 960 540" class="scene" role="img" aria-label="The tide chart, close">
    <rect width="960" height="540" fill="#102e31"/>
    ${tideChart(268, 36, 424, 468, true)}
    <g font-family="Georgia,serif">
      <text x="138" y="210" text-anchor="middle" font-size="17" fill="#9fc6c2">pinned where</text>
      <text x="138" y="236" text-anchor="middle" font-size="17" fill="#9fc6c2">everyone can</text>
      <text x="138" y="262" text-anchor="middle" font-size="17" font-weight="bold" fill="${PAPER}">see it</text>
      <text x="822" y="210" text-anchor="middle" font-size="17" fill="#9fc6c2">${state.flags.chartRead ? "small print:" : "the small print"}</text>
      <text x="822" y="238" text-anchor="middle" font-size="16" fill="${PAPER}">${state.flags.chartRead ? "keypad + bolt," : "wants a lens"}</text>
      <text x="822" y="264" text-anchor="middle" font-size="16" fill="${PAPER}">${state.flags.chartRead ? "same hour" : ""}</text>
    </g>
  </svg>`;
}

export function renderScene(state) {
  if (state.view === "alcove" || state.view === "strongbox") return alcoveScene(state);
  if (state.view === "door" || state.view === "keypad") return doorScene(state);
  if (state.view === "chart") return chartScene(state);
  return roomScene(state);
}

export { symbolGlyph };

// audio.js — every sound is synthesised with WebAudio. No files,
// no network: clicks with weight, a keypad beep, water, a small fanfare.

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slideTo = null) {
  const ac = audio();
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, when = 0, lowpass = 900) {
  const ac = audio();
  const t = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export function playSound(name) {
  try {
    switch (name) {
      case "click": tone(620, 0.06, "triangle", 0.07); noise(0.03, 0.03); break;
      case "dial": tone(340, 0.05, "square", 0.045); tone(510, 0.05, "square", 0.04, 0.045); break;
      case "beep": tone(880, 0.09, "sine", 0.09); break;
      case "buzz": tone(140, 0.28, "sawtooth", 0.08); tone(147, 0.28, "sawtooth", 0.06); break;
      case "thud": tone(82, 0.22, "sine", 0.22, 0, 48); noise(0.12, 0.06, 0, 300); break;
      case "pickup": tone(740, 0.09, "triangle", 0.1); tone(1108, 0.12, "triangle", 0.09, 0.07); break;
      case "unlock":
        noise(0.08, 0.1, 0, 1600); tone(196, 0.16, "square", 0.07, 0.05);
        tone(392, 0.22, "triangle", 0.12, 0.14); tone(587, 0.3, "triangle", 0.1, 0.24);
        break;
      case "squeak": tone(900, 0.3, "sine", 0.05, 0, 1500); tone(1200, 0.24, "sine", 0.04, 0.18, 700); break;
      case "water": noise(1.1, 0.14, 0, 700); tone(220, 0.9, "sine", 0.04, 0, 90); break;
      case "chime": tone(1046, 0.35, "sine", 0.08); tone(1568, 0.45, "sine", 0.06, 0.12); break;
      case "fanfare":
        [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "triangle", 0.12, i * 0.13));
        noise(1.4, 0.03, 0.2, 2400);
        break;
      default: tone(520, 0.07, "triangle", 0.06);
    }
  } catch (e) { /* audio is decoration; never break the game for it */ }
}

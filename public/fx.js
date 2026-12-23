// Sound and motion. Every sound is synthesized here, so there are no audio files.
const MUTE = 'last-torch-muted';
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Sound ---------- */
let audio = null, out = null, noiseBuffer = null;
export let muted = localStorage.getItem(MUTE) === '1';
export function setMuted(value) {
  muted = value;
  localStorage.setItem(MUTE, value ? '1' : '0');
}

// Browsers only allow sound after the player has touched the page.
function wake() {
  if (!audio) {
    audio = new AudioContext();
    out = audio.createDynamicsCompressor();
    const volume = audio.createGain();
    volume.gain.value = 0.5;
    out.connect(volume).connect(audio.destination);
    noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (audio.state !== 'running') audio.resume(); // iPhones also pause it, as 'interrupted', after a call or another app
}
for (const touch of ['pointerdown', 'pointerup', 'click']) addEventListener(touch, wake, true); // some phones only allow sound once the finger lifts
addEventListener('keydown', wake, true);

function fade(gain, at, length) {
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.02, length / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  g.connect(out);
  return g;
}
function tone(from, to, length, { type = 'sine', gain = 0.3, wait = 0 } = {}) {
  const at = audio.currentTime + wait, o = audio.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + length);
  o.connect(fade(gain, at, length));
  o.start(at);
  o.stop(at + length);
}
function hiss(from, to, length, { type = 'bandpass', gain = 0.3, wait = 0, q = 1 } = {}) {
  const at = audio.currentTime + wait, n = audio.createBufferSource(), f = audio.createBiquadFilter();
  n.buffer = noiseBuffer;
  n.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + length);
  n.connect(f).connect(fade(gain, at, length));
  n.start(at, Math.random());
  n.stop(at + length);
}

const SOUNDS = {
  deal() { hiss(3500, 5500, 0.07, { gain: 0.16 }); },
  card() { hiss(900, 3200, 0.2, { gain: 0.35 }); },
  hit() { hiss(1400, 160, 0.2, { type: 'lowpass', gain: 0.8 }); tone(170, 45, 0.24, { type: 'triangle', gain: 0.7 }); },
  block() { for (const f of [1180, 1790, 2630]) tone(f, f * 0.98, 0.32, { type: 'triangle', gain: 0.14 }); hiss(5000, 3000, 0.05, { gain: 0.3 }); },
  ward() { tone(260, 390, 0.25, { type: 'triangle', gain: 0.25 }); tone(520, 780, 0.25, { gain: 0.1, wait: 0.05 }); },
  mend() { [523, 698, 880].forEach((f, i) => tone(f, f, 0.38, { gain: 0.18, wait: i * 0.08 })); },
  smoke() { hiss(400, 1500, 0.45, { gain: 0.4, q: 0.6 }); },
  turn() { tone(392, 392, 0.4, { gain: 0.2 }); tone(587, 587, 0.55, { gain: 0.18, wait: 0.12 }); },
  fall() { tone(120, 32, 0.9, { type: 'triangle', gain: 0.8 }); hiss(500, 80, 0.7, { type: 'lowpass', gain: 0.6 }); },
  major() { tone(50, 140, 0.8, { type: 'sawtooth', gain: 0.22 }); hiss(200, 4500, 0.75, { gain: 0.4 }); tone(160, 38, 0.8, { type: 'triangle', gain: 0.9, wait: 0.7 }); hiss(2500, 120, 0.7, { type: 'lowpass', gain: 0.7, wait: 0.7 }); },
  earn() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.5, { type: 'triangle', gain: 0.2, wait: i * 0.07 })); hiss(5000, 9000, 0.6, { gain: 0.08, wait: 0.2 }); },
  slap() { hiss(2600, 700, 0.09, { gain: 0.9 }); tone(420, 130, 0.12, { type: 'square', gain: 0.18 }); tone(880, 620, 0.18, { gain: 0.15, wait: 0.12 }); },
  pick() { tone(620, 760, 0.06, { gain: 0.15 }); },
  pop() { tone(420, 940, 0.09, { gain: 0.25 }); },
  heart() { for (const wait of [0, 0.22, 0.9, 1.12]) tone(72, 44, 0.18, { type: 'triangle', gain: 0.8, wait }); },
  // One sound per kind of power
  fire() { hiss(500, 2600, 0.5, { gain: 0.5, q: 0.7 }); tone(95, 48, 0.5, { type: 'sawtooth', gain: 0.16 }); },
  ice() { [2093, 2637, 3136, 3951].forEach((f, i) => tone(f, f * 0.97, 0.35, { type: 'triangle', gain: 0.1, wait: i * 0.05 })); hiss(7000, 3000, 0.3, { gain: 0.2 }); },
  storm() { hiss(7000, 300, 0.16, { gain: 0.9, q: 0.4 }); tone(85, 32, 0.9, { type: 'triangle', gain: 0.8, wait: 0.08 }); hiss(400, 80, 0.8, { type: 'lowpass', gain: 0.6, wait: 0.1 }); },
  shadow() { tone(140, 62, 0.6, { type: 'sawtooth', gain: 0.14 }); tone(148, 66, 0.6, { type: 'sawtooth', gain: 0.14 }); hiss(300, 1300, 0.55, { gain: 0.3 }); },
  nature() { [196, 294, 392].forEach((f, i) => tone(f, f * 0.96, 0.22, { type: 'triangle', gain: 0.35, wait: i * 0.07 })); hiss(900, 1800, 0.3, { gain: 0.15 }); },
  steel() { for (const f of [620, 930, 1487, 2210]) tone(f, f * 0.99, 0.6, { type: 'triangle', gain: 0.13 }); hiss(4200, 2200, 0.06, { gain: 0.5 }); },
  wind() { hiss(400, 3200, 0.35, { gain: 0.45, q: 2 }); hiss(3200, 500, 0.4, { gain: 0.35, q: 2, wait: 0.3 }); },
  odd() { [440, 587, 494, 740].forEach((f, i) => tone(f, f * 1.12, 0.12, { type: 'square', gain: 0.1, wait: i * 0.09 })); },
  dark() { hiss(3000, 90, 1.3, { type: 'lowpass', gain: 0.6 }); tone(220, 55, 1.4, { gain: 0.35 }); },
  win() { [[294, 0], [440, 0.16], [392, 0.32], [587, 0.48], [740, 0.48], [880, 0.72]].forEach(([f, wait]) => tone(f, f, 0.7, { type: 'triangle', gain: 0.22, wait })); },
  lose() { [[294, 0], [247, 0.28], [185, 0.56]].forEach(([f, wait]) => tone(f, f * 0.97, 0.8, { type: 'triangle', gain: 0.28, wait })); },
};

/* Building blocks for the powers and the reactions below. wait is seconds from now. */
const A = [750, 1200], O = [450, 800], E = [420, 2000], U = [320, 700]; // where a mouth puts its weight for each vowel
function voice(from, to, length, vowel = A, { gain = 1.4, wait = 0 } = {}) {
  const at = audio.currentTime + wait, o = audio.createOscillator(), g = fade(gain, at, length);
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + length);
  for (const f of vowel) { const mouth = audio.createBiquadFilter(); mouth.type = 'bandpass'; mouth.Q.value = 5; mouth.frequency.value = f; o.connect(mouth).connect(g); }
  o.start(at);
  o.stop(at + length);
}
const times = (n, gap, play) => { for (let i = 0; i < n; i++) play(i * gap, i); };
const notes = (list, gap, length = 0.3, o = {}) => list.forEach((f, i) => tone(f, f, length, { type: 'triangle', gain: 0.22, ...o, wait: (o.wait ?? 0) + i * gap }));
const thud = (wait = 0, gain = 0.7) => { tone(150, 42, 0.22, { type: 'triangle', gain, wait }); hiss(900, 120, 0.15, { type: 'lowpass', gain, wait }); };
const boom = (wait = 0, gain = 0.9) => { tone(110, 28, 0.7, { type: 'triangle', gain, wait }); hiss(1800, 70, 0.6, { type: 'lowpass', gain, wait }); };
const clang = (f, wait = 0, gain = 0.13) => { for (const k of [1, 1.5, 2.4, 3.56]) tone(f * k, f * k * 0.99, 0.5, { type: 'triangle', gain, wait }); };
const bell = (f, wait = 0, gain = 0.22) => [1, 2, 2.76, 5.4].forEach((k, i) => tone(f * k, f * k, 1.2 / (i + 1), { gain: gain / (i + 1), wait }));
const swish = (wait = 0, gain = 0.5) => hiss(900, 4200, 0.16, { gain, wait });
const flame = (wait = 0, gain = 0.6) => { hiss(500, 2600, 0.5, { gain, q: 0.7, wait }); tone(95, 48, 0.5, { type: 'sawtooth', gain: 0.16, wait }); };
const zap = (wait = 0, gain = 0.7) => { hiss(7000, 300, 0.16, { gain, q: 0.4, wait }); tone(1800, 90, 0.14, { type: 'square', gain: 0.12, wait }); };
const ice = (wait = 0) => { notes([2093, 2637, 3136, 3951], 0.04, 0.3, { gain: 0.11, wait }); hiss(7000, 3000, 0.25, { gain: 0.25, wait }); };
const gulp = (wait = 0) => tone(420, 130, 0.13, { gain: 0.5, wait });
const bubble = (wait = 0, f = 260) => tone(f, f * 2.4, 0.08, { gain: 0.35, wait });
const coin = (wait = 0) => { tone(1976, 1976, 0.07, { type: 'square', gain: 0.09, wait }); tone(2637, 2637, 0.25, { type: 'square', gain: 0.09, wait: wait + 0.07 }); };
const shuffle = (wait = 0, n = 6) => times(n, 0.05, t => hiss(3500, 5500, 0.05, { gain: 0.6, wait: wait + t }));
const bone = (f, wait = 0) => { tone(f, f * 0.97, 0.11, { type: 'triangle', gain: 0.4, wait }); hiss(f * 3, f * 2, 0.03, { gain: 0.4, wait }); };
const splash = (wait = 0, gain = 0.6) => { hiss(600, 3200, 0.2, { gain, wait }); hiss(3000, 350, 0.55, { gain: gain * 0.8, wait: wait + 0.15 }); };
const tick = (f, wait = 0) => tone(f, f * 0.8, 0.04, { type: 'square', gain: 0.22, wait });

/** One sound for every power and major power in game.js, by its id. */
export const POWER_SOUNDS = {
  // Abu Jamra
  bloodPrice() { voice(170, 95, 0.3, O); thud(0.05); flame(0.25); },
  lastStand() { times(3, 0.16, (t, i) => thud(t, 0.4 + i * 0.2)); voice(130, 260, 0.5, A, { wait: 0.35 }); },
  boilingPoint() { times(9, 0.06, (t, i) => bubble(t, 180 + i * 45)); tone(900, 2300, 0.5, { gain: 0.14, wait: 0.35 }); flame(0.45, 0.4); },
  cinders() { flame(); flame(0.25, 0.8); boom(0.35); times(10, 0.08, t => hiss(3000 + t * 2000, 1500, 0.03, { gain: 0.5, wait: 0.5 + t })); },
  // Sir Saleeg
  ironVow() { clang(392); clang(294, 0.18); },
  dawnBell() { bell(523); bell(784, 0.3); },
  royalOrder() { notes([392, 392, 523], 0.13, 0.22, { type: 'sawtooth', gain: 0.25 }); notes([330, 330, 392], 0.13, 0.22, { type: 'sawtooth', gain: 0.19 }); },
  oath() { notes([392, 523, 659, 784], 0.16, 0.6, { type: 'sawtooth', gain: 0.12 }); clang(523, 0.64); bell(523, 0.64); },
  // Latoosh
  cutpurse() { swish(0, 0.8); coin(0.14); coin(0.26); },
  smokeStep() { SOUNDS.smoke(); hiss(400, 1500, 0.45, { gain: 0.5, q: 0.6 }); hiss(2500, 500, 0.35, { gain: 0.9, q: 2, wait: 0.2 }); },
  findersKeepers() { shuffle(0, 4); notes([784, 988, 1175], 0.08, 0.18, { wait: 0.2 }); },
  bigScore() { times(7, 0.1, coin); shuffle(0.1, 10); notes([523, 659, 784, 1047], 0.09, 0.35, { wait: 0.7 }); },
  // Khala Raadiya
  forkedSpark() { zap(); zap(0.14, 0.5); zap(0.24, 0.4); },
  echo() { [0.35, 0.2, 0.11, 0.05].forEach((gain, i) => tone(880, 660, 0.18, { gain, wait: i * 0.17 })); },
  eyeOfStorm() { hiss(300, 900, 0.9, { gain: 0.5, q: 3 }); tone(330, 330, 0.8, { gain: 0.2, wait: 0.15 }); tone(495, 495, 0.7, { gain: 0.14, wait: 0.25 }); },
  stormfall() { SOUNDS.storm(); times(4, 0.22, t => zap(0.2 + t)); boom(0.95); },
  // Abu Wajhain
  wolfShape() { voice(260, 620, 0.35, O); voice(620, 430, 0.6, O, { wait: 0.33 }); },
  stagShape() { voice(110, 170, 0.5, O, { gain: 1.7 }); thud(0.35, 0.5); thud(0.5, 0.6); },
  twoFaces() { voice(140, 90, 0.25, A); voice(420, 560, 0.25, E, { wait: 0.27 }); },
  wildHeart() { times(4, 0.14, t => thud(t, 0.6)); voice(240, 660, 0.4, O, { wait: 0.4 }); voice(660, 420, 0.7, O, { wait: 0.78 }); voice(120, 180, 0.8, O, { wait: 0.6 }); },
  // Um Nishan
  marked() { tick(1200); tick(1200, 0.12); tone(1600, 1600, 0.25, { gain: 0.2, wait: 0.24 }); },
  snare() { tone(200, 700, 0.12, { type: 'sawtooth', gain: 0.15 }); clang(700, 0.14, 0.17); thud(0.14); },
  clearShot() { hiss(300, 900, 0.3, { gain: 0.78, q: 4 }); tone(300, 90, 0.25, { type: 'triangle', gain: 1.56, wait: 0.32 }); swish(0.32); },
  arrow() { tone(110, 330, 0.55, { type: 'sawtooth', gain: 0.12 }); tone(300, 80, 0.3, { type: 'triangle', gain: 0.7, wait: 0.6 }); hiss(1500, 6000, 0.3, { gain: 0.6, q: 2, wait: 0.6 }); thud(0.9, 1); },
  // Abu Kubri
  regrow() { notes([262, 330, 392, 523], 0.11, 0.3); hiss(500, 1500, 0.5, { gain: 0.2 }); },
  toll() { thud(0, 0.9); coin(0.18); coin(0.3); coin(0.42); },
  chewTheWall() { times(4, 0.13, t => { hiss(1600, 500, 0.08, { gain: 0.9, wait: t }); tone(120, 70, 0.08, { type: 'square', gain: 0.2, wait: t }); }); gulp(0.58); },
  bridgeBreaker() { voice(120, 70, 0.5, O, { gain: 1.7 }); boom(0.35); times(8, 0.09, (t, i) => thud(0.5 + t, 0.7 - i * 0.07)); },
  // Sitt Namoosa
  longSip() { hiss(500, 2600, 0.5, { gain: 0.45, q: 6 }); gulp(0.52); gulp(0.68); },
  nightSwarm() { times(9, 0.06, (t, i) => tone(2600 + (i % 3) * 500, 1900 + (i % 2) * 400, 0.05, { gain: 0.2, wait: t })); times(6, 0.09, t => hiss(500, 1100, 0.06, { gain: 0.5, wait: t })); },
  bloodTrade() { times(2, 0.3, t => { tone(72, 44, 0.16, { type: 'triangle', gain: 0.9, wait: t }); tone(90, 50, 0.16, { type: 'triangle', gain: 0.6, wait: t + 0.12 }); }); gulp(0.6); },
  crimson() { tone(110, 55, 1.3, { type: 'sawtooth', gain: 0.2 }); tone(117, 58, 1.3, { type: 'sawtooth', gain: 0.2 }); bell(220, 0.1, 0.3); times(12, 0.07, (t, i) => tone(2500 + (i % 3) * 500, 1900, 0.05, { gain: 0.16, wait: 0.4 + t })); gulp(1.25); },
  // Khala Tuhluba
  hex() { notes([415, 392, 370, 311], 0.1, 0.25, { type: 'square', gain: 0.16 }); hiss(300, 1300, 0.5, { gain: 0.54 }); },
  bitterBrew() { times(6, 0.08, (t, i) => bubble(t, 200 + (i % 3) * 90)); gulp(0.52); voice(230, 170, 0.2, E, { wait: 0.68, gain: 0.6 }); },
  swampFever() { times(3, 0.2, t => voice(95, 70, 0.14, O, { wait: t, gain: 1.7 })); times(6, 0.11, (t, i) => bubble(0.05 + t, 170 + (i % 2) * 120)); },
  bog() { tone(70, 48, 1.4, { type: 'sawtooth', gain: 0.25 }); times(14, 0.09, (t, i) => bubble(t, 130 + (i % 4) * 70)); voice(90, 60, 0.7, U, { wait: 0.6, gain: 1.7 }); },
  // Amm Adma
  unfinishedTune() { notes([587, 698, 880, 784], 0.15, 0.2, { type: 'sine', gain: 0.28 }); hiss(2500, 2500, 0.6, { gain: 0.06 }); },
  graveSong() { notes([294, 349, 277], 0.22, 0.4, { type: 'sine', gain: 0.3 }); hiss(200, 700, 0.7, { gain: 0.35 }); },
  oldBones() { [700, 540, 820, 610, 930].forEach((f, i) => bone(f, i * 0.08)); },
  encore() { [523, 659, 587, 784, 698, 1047].forEach((f, i) => bone(f, i * 0.12)); notes([294, 440, 587], 0.12, 0.7, { type: 'sine', wait: 0.72 }); },
  // Samoola
  overwind() { times(10, 0.05, (t, i) => tick(500 + i * 70, t)); bell(1568, 0.55, 0.15); },
  ram() { hiss(2500, 5000, 0.25, { gain: 0.4 }); thud(0.25, 1); clang(220, 0.25, 0.2); },
  countTheBolts() { [0, 0.09, 0.18, 0.27, 0.36].forEach((t, i) => clang(900 + i * 120, t, 0.06)); },
  fullSteam() { times(6, 0.15, (t, i) => hiss(2500, 900, 0.1, { gain: 0.5 + i * 0.05, wait: t })); for (const f of [660, 830]) tone(f, f, 0.7, { type: 'triangle', gain: 0.25, wait: 0.75 }); hiss(5000, 3000, 0.7, { gain: 0.3, wait: 0.75 }); boom(1.2); },
  // Taffi Annoor
  snuff() { hiss(2500, 250, 0.3, { gain: 0.8 }); tone(300, 60, 0.45, { gain: 0.35, wait: 0.15 }); },
  tradePlaces() { tone(300, 900, 0.3, { gain: 0.25 }); tone(900, 300, 0.3, { gain: 0.25 }); swish(0.25, 0.4); },
  wrongPockets() { shuffle(0, 5); voice(200, 330, 0.18, U, { wait: 0.3 }); voice(330, 200, 0.18, U, { wait: 0.48 }); },
  lightsOut() { tick(300); tick(200, 0.06); SOUNDS.dark(); times(3, 0.2, t => voice(100, 75, 0.17, A, { wait: 0.55 + t })); },
  // Sitt Taratee
  shortFuse() { hiss(4500, 7500, 0.6, { gain: 0.7, q: 2 }); times(4, 0.14, t => tick(1000, t)); },
  scatterShot() { [0, 0.08, 0.19, 0.27].forEach(t => { hiss(3000, 400, 0.1, { gain: 0.8, wait: t }); tone(200, 70, 0.1, { type: 'triangle', gain: 0.5, wait: t }); }); },
  everythingGoes() { shuffle(0, 4); boom(0.2, 0.7); swish(0.3); },
  chainReaction() { hiss(4500, 8000, 0.3, { gain: 0.35, q: 2 }); [0.3, 0.52, 0.7, 0.85, 1.0].forEach((t, i) => boom(t, 0.5 + i * 0.1)); },
  // Um Ghubar
  falconDive() { tone(2600, 1500, 0.35, { type: 'sawtooth', gain: 0.1 }); hiss(4500, 700, 0.4, { gain: 0.5, q: 2, wait: 0.12 }); thud(0.48); },
  mirage() { notes([659, 698, 831, 988], 0.09, 0.5, { type: 'sine', gain: 0.18 }); hiss(1500, 4000, 0.6, { gain: 0.12 }); },
  whirlwind() { times(3, 0.24, (t, i) => hiss(500 + i * 200, 2600 + i * 500, 0.26, { gain: 1.02, q: 2, wait: t })); shuffle(0.2, 6); },
  sandstorm() { hiss(400, 2600, 0.8, { gain: 0.7, q: 1.5 }); hiss(2600, 400, 0.8, { gain: 0.7, q: 1.5, wait: 0.6 }); times(14, 0.08, t => hiss(6000, 4500, 0.04, { gain: 0.3, wait: 0.2 + t })); },
  // Amm Mutabbag
  secondHelping() { clang(1100, 0, 0.07); times(3, 0.12, t => hiss(1500, 700, 0.07, { gain: 0.6, wait: 0.12 + t })); gulp(0.5); },
  fullBelly() { gulp(); voice(150, 80, 0.45, A, { wait: 0.18, gain: 1.7 }); },
  freeRefills() { times(8, 0.05, (t, i) => bubble(t, 240 + i * 60)); bell(1319, 0.45, 0.16); },
  grandFeast() { times(4, 0.13, (t, i) => clang(880 + i * 130, t, 0.08)); hiss(3500, 5500, 0.8, { gain: 0.3, wait: 0.3 }); notes([523, 659, 784, 1047], 0.1, 0.5, { wait: 0.6 }); },
  // Um Mukayyif
  shatter() { hiss(6000, 2500, 0.15, { gain: 0.9 }); [2300, 3400, 2800, 4100, 3100].forEach((f, i) => tone(f, f * 0.9, 0.2, { type: 'triangle', gain: 0.13, wait: 0.03 + i * 0.05 })); },
  coldSnap() { tick(1800); ice(0.05); },
  fullBlast() { hiss(700, 1300, 0.8, { gain: 0.8, q: 0.8 }); tone(110, 118, 0.8, { type: 'sawtooth', gain: 0.1 }); ice(0.35); },
  longWinter() { hiss(500, 1500, 1.4, { gain: 0.7, q: 4 }); hiss(900, 600, 1.4, { gain: 0.5, q: 5 }); ice(0.3); ice(0.7); bell(1047, 0.95, 0.16); },
  // Captain Najil
  undertow() { splash(); tone(300, 70, 0.6, { gain: 0.35, wait: 0.1 }); },
  risingTide() { hiss(250, 1700, 0.65, { gain: 0.7 }); splash(0.5, 0.5); },
  allCannons() { boom(0, 0.7); boom(0.22, 0.7); boom(0.44, 0.8); },
  downWithTheShip() { for (const f of [82, 110]) tone(f, f, 0.8, { type: 'sawtooth', gain: 0.22 }); boom(0.55); splash(0.8, 0.9); times(8, 0.08, (t, i) => bubble(1.05 + t, 300 - i * 20)); },
  // Fasoon and Nitfa
  bothHitIt() { [0, 0.24].forEach((t, i) => { voice(520 + i * 160, 760 + i * 160, 0.1, E, { wait: t }); thud(t + 0.09); }); },
  swapSeats() { shuffle(0, 5); voice(500, 850, 0.12, E, { wait: 0.25 }); voice(850, 500, 0.12, E, { wait: 0.4 }); },
  copycat() { notes([660, 880], 0.1, 0.1, { type: 'square', gain: 0.12 }); notes([660, 880], 0.1, 0.1, { type: 'square', gain: 0.06, wait: 0.28 }); voice(700, 450, 0.25, E, { wait: 0.5 }); },
  outOfTheCoat() { hiss(700, 5000, 0.22, { gain: 0.8 }); times(6, 0.12, (t, i) => voice(i % 2 ? 780 : 560, i % 2 ? 600 : 720, 0.1, E, { wait: 0.2 + t })); thud(0.95, 0.9); notes([523, 659, 784], 0.07, 0.25, { type: 'square', gain: 0.1, wait: 0.95 }); },
};

/** One sound for every line in SAY, in the same order. p is how high the hero's voice is. */
export const SAY_SOUNDS = [
  p => times(5, 0.13, (t, i) => { voice(270 * p * (1 - i * 0.05), 200 * p * (1 - i * 0.05), 0.1, A, { wait: t }); hiss(1500, 900, 0.04, { gain: 0.15, wait: t }); }), // Hahaha!
  p => { voice(190 * p, 290 * p, 0.45, A); notes([784, 988, 1175, 1568], 0.07, 0.35, { gain: 0.14, wait: 0.2 }); }, // Ya salam!
  p => { thud(0, 0.6); voice(380 * p, 150 * p, 0.4, A, { wait: 0.04, gain: 1.7 }); }, // Ouch, that hurt!
  p => times(3, 0.24, (t, i) => { voice(300 * p * (1 - i * 0.12), 330 * p * (1 - i * 0.12), 0.1, U, { wait: t }); voice(330 * p * (1 - i * 0.12), 230 * p * (1 - i * 0.12), 0.13, U, { wait: t + 0.09 }); }), // Have mercy!
  p => { times(6, 0.1, (t, i) => tick(i % 2 ? 900 : 1200, t)); voice(180 * p, 300 * p, 0.25, E, { wait: 0.55 }); }, // Come on, hurry up!
  p => { voice(340 * p, 340 * p, 0.1, E); voice(420 * p, 330 * p, 0.16, E, { wait: 0.15 }); times(6, 0.06, t => hiss(1200, 700, 0.03, { gain: 0.6, wait: 0.36 + t })); }, // Not me! Hit someone else!
  p => { voice(120 * p, 75 * p, 0.6, O, { gain: 1.7 }); thud(0.3); thud(0.55, 0.9); }, // You will pay for that!
  () => times(11, 0.085, (t, i) => hiss(1300 + (i % 3) * 350, 1000, 0.05, { gain: 1, q: 0.7, wait: t + (i % 2) * 0.02 })), // Well played!
];
const PITCH = { brakka: 0.7, grusk: 0.55, ferrum: 0.75, gloam: 0.65, clatter: 0.9, pike: 0.75, maelis: 1.4, ilka: 1.4, sorrel: 1.6, mossback: 1.2, juniper: 1.7, zahra: 1.4, hild: 1.5, nub: 2 };

const play = make => { if (!muted && audio?.state === 'running') make(); };
export const sound = name => play(SOUNDS[name]);
export const powerSound = id => play(POWER_SOUNDS[id]);
export const saySound = (x, hero) => play(() => SAY_SOUNDS[x](PITCH[hero] ?? 1));

/* ---------- Sparks: one canvas over the page ---------- */
const canvas = document.createElement('canvas');
canvas.id = 'sparks';
canvas.setAttribute('aria-hidden', 'true');
document.body.append(canvas);
const pen = canvas.getContext('2d');
let sparks = [], bolts = [], last = 0;

const middle = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

export function burst(el, color, { count = 26, speed = 230, rise = 0, size = 3 } = {}) {
  if (!el || still.matches) return;
  const [x, y] = middle(el);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
    sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - rise, pull: rise ? -40 : 380, age: 0, life: 0.5 + Math.random() * 0.6, size: size * (0.5 + Math.random()), color });
  }
}

/** What each hero's powers are made of: it picks their sound, their particles and the pattern on their cards. */
export const THEME = { brakka: 'fire', juniper: 'fire', hob: 'fire', hild: 'ice', pike: 'ice', maelis: 'storm', gloam: 'shadow', wren: 'shadow', sorrel: 'shadow',
  mossback: 'nature', tobin: 'nature', grusk: 'nature', oswin: 'steel', ferrum: 'steel', zahra: 'wind', ilka: 'wind', clatter: 'odd', nub: 'odd' };
const PULL = { fire: -160, ice: 120, shadow: -30, nature: 200, steel: 420, wind: 0, odd: 300 };

/** Power flows from one panel to another: lightning for storms, a stream of particles for everything else. */
export function beam(from, to, color, theme) {
  if (!from || !to || from === to || still.matches) return;
  const [x, y] = middle(from), [tx, ty] = middle(to);
  if (theme === 'storm') {
    const points = Array.from({ length: 11 }, (_, i) => { const k = i / 10, off = i % 10 ? 46 : 0; return [x + (tx - x) * k + (Math.random() - 0.5) * off, y + (ty - y) * k + (Math.random() - 0.5) * off]; });
    bolts.push({ points, color, age: 0, life: 0.4 });
    return burst(to, '#eaf0ff', { count: 24, speed: 260 });
  }
  for (let i = 0; i < 46; i++) {
    const k = i / 46, side = Math.sin(k * 9) * (theme === 'wind' ? 26 : 8);
    sparks.push({ x: x + (tx - x) * k * 0.4 + side, y: y + (ty - y) * k * 0.4 + side, vx: (tx - x) * 1.5 + (Math.random() - 0.5) * 70, vy: (ty - y) * 1.5 + (Math.random() - 0.5) * 70,
      pull: PULL[theme], age: 0, life: 0.35 + Math.random() * 0.35, size: theme === 'ice' ? 3 : 2 + Math.random() * 3, color: i % 4 ? color : '#fff4d8' });
  }
}

/** Confetti for the winner. */
export function confetti(colors) {
  if (still.matches) return;
  for (let i = 0; i < 160; i++) sparks.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.6, vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 120, pull: 40, age: 0, life: 3 + Math.random() * 1.5, size: 2.5 + Math.random() * 3, color: colors[i % colors.length] });
}

/** A coloured flash over the whole page, for the heaviest hits. */
export function flash(color) {
  if (still.matches) return;
  const el = overlay('flash', 0, 0, 380);
  el.style.background = color;
  el.animate([{ opacity: 0.38 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // embers drift up from whichever torch is burning
  const torch = !still.matches && Math.random() < dt * 9 && document.querySelector('.torch:not(.out) svg, .mark svg');
  if (torch) {
    const r = torch.getBoundingClientRect();
    sparks.push({ x: r.left + r.width * (0.3 + Math.random() * 0.4), y: r.top + r.height * 0.35, vx: (Math.random() - 0.5) * 26, vy: -35 - Math.random() * 45, pull: -12, age: 0, life: 1.2 + Math.random() * 1.4, size: 1 + Math.random() * 1.6, color: '#ffb14d' });
  }
  const scale = devicePixelRatio, w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale);
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  pen.clearRect(0, 0, innerWidth, innerHeight);
  pen.globalCompositeOperation = 'lighter';
  sparks = sparks.filter(s => (s.age += dt) < s.life);
  for (const s of sparks) {
    s.vy += s.pull * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    pen.globalAlpha = 1 - s.age / s.life;
    pen.fillStyle = s.color;
    pen.beginPath();
    pen.arc(s.x, s.y, s.size, 0, 7);
    pen.fill();
  }
  bolts = bolts.filter(b => (b.age += dt) < b.life);
  for (const b of bolts) {
    pen.globalAlpha = Math.random() * 0.5 + 0.5 * (1 - b.age / b.life);
    for (const [width, color] of [[9, b.color], [3, '#fff']]) {
      pen.lineWidth = width;
      pen.strokeStyle = color;
      pen.beginPath();
      b.points.forEach(([px, py]) => pen.lineTo(px, py));
      pen.stroke();
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- Moving pieces ---------- */
/** Put a short-lived element on the page; it removes itself. */
function overlay(cls, x, y, ms, content = '') {
  const el = document.createElement('div');
  el.className = cls;
  el.setAttribute('aria-hidden', 'true');
  el.append(content);
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.append(el);
  setTimeout(() => el.remove(), ms);
  return el;
}

export function number(panel, text, color, big = 1) {
  const face = panel?.querySelector('.face');
  if (!face) return;
  const [x, y] = middle(face);
  const el = overlay('float', x + (Math.random() - 0.5) * 30, y, 1300, text);
  el.style.color = color;
  el.style.fontSize = 2 + big * 0.3 + 'rem';
}

export function shake(el, size = 7) {
  if (still.matches) return;
  el?.animate([0, -1, 0.8, -0.6, 0.4, 0].map(k => ({ transform: `translate(${k * size}px, ${k * size * -0.3}px)` })), { duration: 320, easing: 'ease-out' });
}

export function slash(panel, color) {
  const face = panel?.querySelector('.face');
  if (!face || still.matches) return;
  const el = overlay('slash', ...middle(face), 380);
  el.style.setProperty('--hero', color);
  el.style.width = face.getBoundingClientRect().height * 1.5 + 'px';
}

export function glow(panel, color) {
  if (still.matches) return;
  panel?.animate([{ boxShadow: `0 0 0 0 ${color}` }, { boxShadow: `0 0 34px 5px ${color}`, offset: 0.3 }, { boxShadow: `0 0 0 0 transparent` }], { duration: 800 });
}

/** Drop icons onto a panel, so everyone sees what landed on whom. */
export function stamp(panel, html) {
  if (!panel) return;
  const el = overlay('stamp does', ...middle(panel), 1500);
  el.innerHTML = html; // only ever our own SVG
  if (!still.matches) el.animate([{ transform: 'translate(-50%, -50%) scale(2.4)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.15 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%, -50%) scale(.8)', opacity: 0 }], { duration: 1500, fill: 'forwards' });
}

/** A card flies from one panel to another, or lifts off its own panel. */
export function fly(from, to, content, color) {
  if (!from || still.matches) return;
  const [x, y] = middle(from), [tx, ty] = to ? middle(to) : [x, y - 40];
  const el = overlay('ghost', x, y, 1000, content);
  el.style.setProperty('--hero', color);
  el.animate([
    { transform: 'translate(-50%, -50%) scale(.5) rotate(-8deg)', opacity: 0 },
    { transform: 'translate(-50%, -50%) scale(1.05)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%, -50%) scale(1.05)', opacity: 1, offset: 0.6 },
    { transform: `translate(calc(-50% + ${tx - x}px), calc(-50% + ${ty - y}px)) scale(${to ? 0.55 : 0.9}) rotate(${to ? 10 : 0}deg)`, opacity: to ? 0.9 : 0 },
  ], { duration: 980, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
}

/* ---------- Heroes that act ---------- */
/** The page redraws often: pin the idle loops to the clock, so a redraw never makes a hero jump. */
export const keepIdle = () => { for (const a of document.getAnimations()) if (a.animationName?.startsWith('idle')) a.startTime = 0; };

// Poses for the parts of a portrait, in its own 120 x 120 units: [head, body, prop], each a list of [when, x, y, turn, size].
const POSES = {
  attack: [560, [[0], [0.3, -5, 4, -9], [0.48, 9, -3, 11, 1.1], [0.62, 9, -3, 11, 1.1], [1]], [[0], [0.3, -3, 3, -4, 0.97], [0.48, 6, -2, 6, 1.06], [0.62, 6, -2, 6, 1.06], [1]], [[0], [0.3, -7, 5, -24], [0.46, 9, -9, 30, 1.2], [0.62, 9, -9, 30, 1.2], [1]]],
  cast: [780, [[0], [0.3, 0, 5, -3, 0.96], [0.55, 0, -7, 2, 1.08], [0.75, 0, -7, -2, 1.08], [1]], [[0], [0.3, 0, 4, 0, 0.97], [0.55, 0, -3, 0, 1.05], [1]], [[0], [0.3, 0, 6, -10], [0.55, 0, -14, 14, 1.3], [0.75, 0, -14, -8, 1.3], [1]]],
  hurt: [520, [[0], [0.12, -11, 3, -19, 0.95], [0.3, -11, 3, -19, 0.95], [0.6, 4, 0, 6], [1]], [[0], [0.12, -6, 3, -7, 0.96], [0.3, -6, 3, -7, 0.96], [1]], [[0], [0.12, -9, 4, -32], [0.3, -9, 4, -32], [0.65, 4, 0, 14], [1]]],
  block: [420, [[0], [0.2, 0, 8, 5, 0.94], [0.6, 0, 8, 5, 0.94], [1]], [[0], [0.2, 0, -5, 0, 1.08], [0.6, 0, -5, 0, 1.08], [1]], [[0], [0.2, 0, -8, 9, 1.1], [0.6, 0, -8, 9, 1.1], [1]]],
  mend: [760, [[0], [0.4, 0, -6, 4, 1.05], [0.7, 0, -5, -4, 1.05], [1]], [[0], [0.45, 0, -3, 0, 1.05], [1]], [[0], [0.45, 0, -7, 10, 1.1], [1]]],
  fall: [900, [[0], [0.15, -8, 0, -14], [0.55, 6, 27, 36], [0.75, 4, 17, 20], [1, 5, 20, 24]], [[0], [0.2, 0, 3], [0.6, 0, 16, 6], [1, 0, 12, 4]], [[0], [0.3, 6, -12, 50], [0.75, 9, 28, 84], [1, 8, 24, 70]]],
  win: [640, [[0], [0.25, 0, 5, -5, 0.96], [0.5, 0, -11, 7, 1.08], [0.75, 0, 0, -5], [1]], [[0], [0.25, 0, 3, 0, 0.96], [0.5, 0, -6, 0, 1.05], [1]], [[0], [0.5, 0, -14, 28, 1.2], [1]]],
};
const pose = ([offset, x = 0, y = 0, turn = 0, size = 1]) => ({ offset, transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size})`, easing: 'cubic-bezier(.3, .1, .3, 1)' });

/** A hero acts: wind-up, a strike that holds for a blink, and recovery. With `toward`, the whole panel lunges at that enemy. */
export function act(el, move, { toward, times: again = 1 } = {}) {
  if (!el || still.matches) return;
  const [length, ...parts] = POSES[move];
  ['.head', '.body', '.prop'].forEach((name, i) => el.querySelectorAll('.hero-art ' + name).forEach(g => g.animate(parts[i].map(pose), { duration: length, iterations: again })));
  if (move === 'hurt') el.querySelector('.hero-art')?.animate([{ filter: 'brightness(3.2) saturate(.2)' }, { filter: 'brightness(3.2) saturate(.2)', offset: 0.14 }, { filter: 'none', offset: 0.3 }, { filter: 'none' }], { duration: length });
  if (!toward || toward === el) return;
  const [x, y] = middle(el), [tx, ty] = middle(toward), far = Math.hypot(tx - x, ty - y) || 1, go = k => `translate(${(tx - x) / far * k}px, ${(ty - y) / far * k}px)`;
  const reach = Math.min(46, far * 0.3);
  el.animate([{ transform: 'none', easing: 'ease-out' }, { transform: go(-12), offset: 0.3, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { transform: go(reach), offset: 0.48 }, { transform: go(reach), offset: 0.62, easing: 'ease-in-out' }, { transform: 'none' }], { duration: length, composite: 'add' });
}

/** A ring that jumps out of the place that was hit. */
export function ring(panel, color, size = 1) {
  const face = panel?.querySelector('.face');
  if (!face || still.matches) return;
  const el = overlay('ring', ...middle(face), 420);
  el.style.setProperty('--hero', color);
  el.animate([{ transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%, -50%) scale(${0.9 + size * 0.25})`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'forwards' });
}

const any = (a, b) => a + Math.random() * (b - a);
// How each kind of power fills the screen: where a particle starts (x, y as parts of the screen) and how it moves.
const WEATHER = {
  fire: () => ({ x: any(0, 1), y: 1.03, vx: any(-50, 50), vy: any(-620, -240), pull: -120, size: any(2, 6), tint: ['#ffd257', '#ff7a2e', '#ff4d2e'] }),
  ice: () => ({ x: any(-0.2, 1), y: -0.03, vx: any(60, 260), vy: any(180, 460), pull: 40, size: any(1.5, 4.5), tint: ['#ffffff', '#c9f1ff', '#7fd0f2'] }),
  storm: () => ({ x: any(0, 1.2), y: -0.03, vx: any(-240, -160), vy: any(900, 1300), pull: 0, size: any(1, 2), tint: ['#dfe7ff', '#8fa8ff'] }),
  shadow: () => { const a = any(0, 7); return { x: 0.5 + Math.cos(a) * 0.62, y: 0.5 + Math.sin(a) * 0.62, vx: -Math.cos(a) * 330, vy: -Math.sin(a) * 330, pull: 0, size: any(3, 8), tint: ['#6a4d9c', '#3d2c63', '#a98be0'] }; },
  nature: () => ({ x: any(0, 1), y: 1.03, vx: any(-160, 160), vy: any(-760, -420), pull: 520, size: any(2.5, 5.5), tint: ['#b9e07a', '#6f9c3f', '#e6d98a'] }),
  steel: () => { const left = Math.random() < 0.5; return { x: left ? 0 : 1, y: any(0.5, 1), vx: (left ? 1 : -1) * any(260, 760), vy: any(-520, -160), pull: 620, size: any(1.5, 3), tint: ['#fff4d8', '#ffc65a', '#d8dde4'] }; },
  wind: () => ({ x: -0.03, y: any(0, 1), vx: any(900, 1500), vy: any(-70, 70), pull: 0, size: any(1.5, 3.5), tint: ['#f2deac', '#d9b978', '#fff6dc'] }),
  odd: () => ({ x: any(0.1, 0.9), y: any(0.9, 1.03), vx: any(-260, 260), vy: any(-900, -500), pull: 820, size: any(3, 6), tint: ['#ff8fd0', '#8ff0dc', '#ffe37a'] }),
};
/** The weather of a major power, for as long as its hero fills the screen. */
export function scene(theme, ms = 1900) {
  if (still.matches) return;
  const end = performance.now() + ms, each = Math.min(9, Math.max(4, innerWidth / 130));
  const storm = setInterval(() => {
    if (performance.now() > end) return clearInterval(storm);
    for (let i = 0; i < each; i++) { const { x, y, tint, ...p } = WEATHER[theme](); sparks.push({ ...p, x: x * innerWidth, y: y * innerHeight, age: 0, life: any(0.7, 1.5), color: tint[Math.floor(any(0, tint.length))] }); }
    if (theme === 'storm' && Math.random() < 0.2) {
      let x = any(0.1, 0.9) * innerWidth;
      bolts.push({ points: Array.from({ length: 9 }, (_, i) => [x += any(-45, 45), innerHeight * i / 8]), color: '#8fa8ff', age: 0, life: 0.3 });
    }
  }, 33);
}

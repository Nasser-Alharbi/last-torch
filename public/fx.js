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
  if (audio.state === 'suspended') audio.resume();
}
addEventListener('pointerdown', wake, true);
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
  dark() { hiss(3000, 90, 1.3, { type: 'lowpass', gain: 0.6 }); tone(220, 55, 1.4, { gain: 0.35 }); },
  win() { [[294, 0], [440, 0.16], [392, 0.32], [587, 0.48], [740, 0.48], [880, 0.72]].forEach(([f, wait]) => tone(f, f, 0.7, { type: 'triangle', gain: 0.22, wait })); },
  lose() { [[294, 0], [247, 0.28], [185, 0.56]].forEach(([f, wait]) => tone(f, f * 0.97, 0.8, { type: 'triangle', gain: 0.28, wait })); },
};
export function sound(name) {
  if (!muted && audio?.state === 'running') SOUNDS[name]();
}

/* ---------- Sparks: one canvas over the page ---------- */
const canvas = document.createElement('canvas');
canvas.id = 'sparks';
canvas.setAttribute('aria-hidden', 'true');
document.body.append(canvas);
const pen = canvas.getContext('2d');
let sparks = [], last = 0;

const middle = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

export function burst(el, color, { count = 26, speed = 230, rise = 0, size = 3 } = {}) {
  if (!el || still.matches) return;
  const [x, y] = middle(el);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
    sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - rise, pull: rise ? -40 : 380, age: 0, life: 0.5 + Math.random() * 0.6, size: size * (0.5 + Math.random()), color });
  }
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

export function number(panel, text, color) {
  const face = panel?.querySelector('.face');
  if (!face) return;
  const [x, y] = middle(face);
  overlay('float', x + (Math.random() - 0.5) * 30, y, 1300, text).style.color = color;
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

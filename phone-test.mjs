// Plays Last Torch like a person on a phone. d = { go(url), js(code), tap(expression), type(text), shot(name) }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const btn = k => `document.querySelector('[data-k="${k}"]')`;
const PROBE = `(() => {
  const seen = s => { const e = document.querySelector(s); if (!e) return 'missing'; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (y < 0 || y > innerHeight) return 'off screen'; const t = document.elementFromPoint(x, y); return t && (e.contains(t) || t.contains(e)) ? 'visible' : 'covered'; };
  return { screen: innerWidth + 'x' + innerHeight, zoom: visualViewport.scale, sideScroll: document.documentElement.scrollWidth - innerWidth, enemies: document.querySelectorAll('.foe').length,
    enemyNumbersCut: [...document.querySelectorAll('.foe .nums')].filter(e => e.scrollWidth > e.clientWidth + 1).length, myLife: seen('.me .nums'), whoseTurn: seen('.status'), hand: seen('.dock > .hand'), endTurn: seen('[data-k="end"]') };
})()`;
const SAY = `document.querySelector('[data-k="say"]')`, MUTE = `document.querySelector('[data-k="sound"]')`;
async function play(d, { url, lang = 'en', bots = 1, teams = 0, tag, seconds = 60 }) {
  const out = { tag, taps: 0, problems: [] }, t0 = Date.now();
  const until = async (code, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await d.js(code)) return true; await sleep(200); } out.problems.push('waited too long for ' + code); return false; };
  const tap = async (e, ms = 8000) => { await until(`!!(${e})`, ms); for (let i = 0; i < 3; i++) try { await d.tap(e); out.taps++; return; } catch (err) { if (i === 2) out.problems.push(`could not tap ${e}: ${String(err.message).split('\\n')[0].slice(0, 140)}`); await sleep(300); } };
  await d.go(url); await until(`!!document.querySelector('input')`, 60000);
  await d.js(`(localStorage.setItem('last-torch-language', '${lang}'), 1)`); await d.go(url); await until(`!!document.querySelector('input')`); await sleep(800);
  await d.wake?.();
  await d.shot(tag + '-1-start');
  await tap(`document.querySelector('input')`); await d.type('Test'); await sleep(900);
  out.typing = await d.js(`({ zoom: visualViewport.scale, seenHeight: Math.round(visualViewport.height), name: document.querySelector('input').value })`);
  await d.shot(tag + '-2-typing'); await d.hideKeys?.();
  await tap(`document.querySelector('.btn.go')`); await until(`!!${btn('add')}`);
  for (let i = 1; i <= bots; i++) { await tap(btn('add')); await until(`document.querySelectorAll('.seat').length > ${i}`); }
  if (teams) { await tap(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === '${teams}')`); await sleep(600); }
  if (await d.js(`document.querySelectorAll('.seat').length`) <= bots) throw new Error('could not fill the room: ' + out.problems.join(' | '));
  await tap(`document.querySelectorAll('.hero')[3]`); await sleep(500); await d.js(`(scrollTo(0, 0), 1)`); await sleep(300); await d.shot(tag + '-3-room');
  const say = async n => { const t = Date.now(); await tap(SAY); await until(`document.querySelector('#say').matches(':popover-open')`, 6000); (out.sayMenuMs ??= []).push(Date.now() - t); await sleep(400); await d.js('heard()'); await tap(`document.querySelectorAll('#say .btn')[${n}]`); await sleep(3500); return d.js('heard()'); };
  out.sound = { afterSaying: await say(0) };
  await tap(MUTE); await sleep(1500); out.sound.muted = await say(1); await tap(MUTE); await sleep(1000); out.sound.unmuted = await say(2);
  await d.js(`(scrollTo(0, 0), 1)`); await sleep(1500); await d.js('heard()'); // the message covers the start button for 4 seconds
  await tap(btn('start')); await until(`!!document.querySelector('.table')`);
  const st = () => d.js(`({ over: !!document.querySelector('.awards') || !!document.querySelector('.mid .btn.go'), mine: !!${btn('end')} && !document.querySelector('.moment'), cards: document.querySelectorAll('.dock > .hand button:not(:disabled)').length, aim: document.querySelectorAll('.aim').length, fallen: !!document.querySelector('.me.dead') })`);
  let turn = 0;
  for (;;) {
    const s = await st();
    if (s.over) { out.finished = true; await sleep(1500); await d.shot(tag + '-6-end'); break; }
    if (Date.now() - t0 > seconds * 1000) { await d.shot(tag + '-6-stopped'); break; }
    if (!s.mine || !s.cards) { await sleep(250); continue; }
    if (!turn++) { await sleep(1500); await d.js(`(scrollTo(0, 0), 1)`); await sleep(300); out.myTurn = await d.js(PROBE); await d.shot(tag + '-4-turn'); }
    await tap(`document.querySelectorAll('.dock > .hand button:not(:disabled)')[0]`, 2000); await sleep(350);
    if (await d.js(`document.querySelectorAll('.aim').length`)) { if (!out.aimed) { out.aimed = true; await d.shot(tag + '-5-aim'); } await tap(`[...document.querySelectorAll('.aim')].at(-1)`, 2000); }
    if (await d.js(`document.getElementById('grave').open`)) await tap(`document.querySelector('#grave .hand button')`, 2000);
    await sleep(500);
  }
  out.sound.match = await d.js('heard()');
  if (d.away) try { await d.away(); out.sound.back = await d.js('ctx.state'); await d.wake?.(); out.sound.backAfterTap = await say(3); out.sound.stateAfterTap = await d.js('ctx.state'); await d.shot(tag + '-7-back'); } catch (e) { out.problems.push('other app: ' + e.message); }
  Object.assign(out, { cardsPlayed: turn, seconds: Math.round((Date.now() - t0) / 1000) });
  await d.js(`(window.confirm = () => true, [...document.querySelectorAll('.top .btn')].at(-1).click(), 1)`); await sleep(500);
  return out;
}

// usage: node phone-test.mjs ios <simulator id> | android | local, GAMES=en-5p,ar-12p
// Passes the live site (or SITE) through, adds a small remote control and a sound meter to the page, and lets the phone's own browser play.
import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
const [kind, udid] = process.argv.slice(2), base = 'http://localhost:4000';
const log = (...x) => console.log(new Date().toISOString().slice(14, 19), ...x), run = (c, ...a) => execFileSync(c, a, { timeout: 100000, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 5e7 });
mkdirSync('shots', { recursive: true });
const SITE = new URL(process.env.SITE ?? 'https://last-torch.onrender.com');

let page = 0, waiting = null, calls = 0; const answers = new Map();
const METER = `<script>(() => { const A = window.AudioContext; if (!A) return; let meter, peak = 0, loud = 0, looks = 0, since = performance.now(), clock = 0; window.voices = [];
  window.AudioContext = class extends A { constructor(...x) { super(...x); window.ctx = this; meter = this.createAnalyser(); const d = new Float32Array(meter.fftSize);
    setInterval(() => { meter.getFloatTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); peak = Math.max(peak, m); looks++; if (m > 0.01) loud++; }, 40); } };
  const connect = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...x) { if (to === this.context.destination) connect.call(this, meter); return connect.call(this, to, ...x); };
  const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...x) { if (!this.loop) voices.push(+this.buffer.duration.toFixed(2)); return start.apply(this, x); };
  const get = window.fetch; window.fetch = async (...x) => { const r = await get(...x); if (String(x[0]).startsWith('/voice/') && !r.ok) errors.push(x[0] + ' ' + r.status); return r; };
  window.heard = () => { const now = performance.now(), r = { state: window.ctx?.state ?? 'no sound yet', peak: +peak.toFixed(3), heardPercent: looks ? Math.round(100 * loud / looks) : 0, clockSpeed: window.ctx ? +((ctx.currentTime - clock) / (now - since) * 1000).toFixed(2) : 0, voices: voices.splice(0) }; peak = loud = looks = 0; since = now; clock = window.ctx?.currentTime ?? 0; return r; }; })()</script>`;
const REMOTE = METER + `<script>(async () => { const t = new URLSearchParams(location.search).get('t'); addEventListener('pointerdown', e => { window.lastTap = [e.clientX, e.clientY]; }, true); window.errors = []; addEventListener('error', e => errors.push(e.message)); addEventListener('unhandledrejection', e => errors.push(String(e.reason)));
  for (;;) try { const r = await (await fetch('/remote?t=' + t)).json(); if (r.stop) return; if (!r.code) continue; let v; try { v = { ok: await (0, eval)(r.code) }; } catch (e) { v = { bad: String(e) }; } await fetch('/answer?n=' + r.n, { method: 'POST', body: JSON.stringify(v) }); } catch { await new Promise(r => setTimeout(r, 300)); } })()</script>`;
http.createServer((req, res) => {
  const u = new URL(req.url, base);
  if (u.pathname === '/remote') {
    if (+u.searchParams.get('t') !== page) return res.end('{"stop":1}');
    waiting = res; const idle = setTimeout(() => { if (waiting === res) waiting = null; res.end('{}'); }, 8000);
    return res.on('close', () => { clearTimeout(idle); if (waiting === res) waiting = null; });
  }
  if (u.pathname === '/answer') { let b = ''; req.on('data', c => b += c).on('end', () => { answers.get(+u.searchParams.get('n'))?.(JSON.parse(b)); res.end('{}'); }); return; }
  const { 'accept-encoding': _z, 'if-none-match': _n, ...ask } = req.headers;
  const up = (SITE.protocol === 'https:' ? https : http).request(SITE.origin + u.pathname + (u.pathname === '/' ? '' : u.search), { method: req.method, headers: { ...ask, host: SITE.host } }, r => {
    const { 'content-security-policy': _, 'content-length': _l, 'transfer-encoding': _t, connection: _c, 'alt-svc': _a, ...headers } = r.headers; res.writeHead(r.statusCode, headers);
    if (u.pathname === '/') r.setEncoding('utf8').on('data', c => res.write(c.replace('<head>', '<head>' + REMOTE))).on('end', () => res.end()); else r.pipe(res);
  });
  res.on('close', () => up.destroy()); up.on('error', () => res.destroy()); req.pipe(up);
}).listen(4000);
async function js(code) {
  for (const t = Date.now(); !waiting; await sleep(20)) if (Date.now() - t > 100000) throw new Error('the phone stopped answering');
  const n = ++calls, res = waiting; waiting = null;
  const v = await new Promise((ok, no) => { const late = setTimeout(() => no(new Error('no answer to ' + code.slice(0, 60))), 100000); answers.set(n, x => { clearTimeout(late); ok(x); }); res.end(JSON.stringify({ n, code })); });
  answers.delete(n); if (v.bad) throw new Error(v.bad); return v.ok;
}
const FIND = e => `(() => { const e = ${e}; if (!e) throw 'gone'; let x, y, t; const clear = () => { const r = e.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; t = document.elementFromPoint(x, y); return t && (e.contains(t) || t.contains(e)); };
  if (!clear()) { e.scrollIntoView({ block: 'center', inline: 'center' }); if (!clear()) throw 'covered by ' + (t?.className || t?.tagName || 'the edge of the screen'); }`;
let started = false, open, d = { js, go: async () => { page++; const u = `${base}/?t=${page}`; if (started) { const old = page - 1; page = old; await js(`(setTimeout(() => location.replace('${u}'), 50), 1)`); page = old + 1; waiting = null; } else { await open(u); started = kind !== 'android' || !!waiting; } },
  tap: e => js(FIND(e) + ' e.click(); return 1; })()'), type: t => js(`(() => { const e = document.querySelector('input'); e.value = '${t}'; e.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`) };
if (kind === 'ios') {
  open = u => run('xcrun', 'simctl', 'openurl', udid, u);
  d.wake = async () => {
    for (const y of ['0.45', '0.55', '0.35']) { await js('(window.lastTap = null, 1)'); try { log('finger', String(run('./finger', '0.5', y)).trim()); } catch (e) { log('finger failed', e.message.slice(0, 200)); } await sleep(2500);
      const hit = await js('({ tap: window.lastTap, state: window.ctx?.state })'); log('felt', JSON.stringify(hit)); if (hit.tap) return; }
    try { run('screencapture', '-x', 'shots/desk.png'); } catch {} };
  d.away = async () => { run('xcrun', 'simctl', 'launch', udid, 'com.apple.Preferences'); await sleep(8000); run('xcrun', 'simctl', 'launch', udid, 'com.apple.mobilesafari'); await sleep(8000); };
  d.shot = n => /start|typing|aim/.test(n) ? 0 : new Promise(ok => { log(n); execFile('xcrun', ['simctl', 'io', udid, 'screenshot', `shots/${n}.png`], { timeout: 45000, killSignal: 'SIGKILL' }, e => { if (e) log('no picture of', n); ok(); }); }); // the free Macs sometimes hang here
} else if (kind === 'android') {
  const { writeFileSync } = await import('node:fs'), adb = (...a) => run('adb', ...a);
  adb('reverse', 'tcp:4000', 'tcp:4000');
  open = async u => { // a Chrome that has just started can drop the link and show its home page
    for (let i = 1; i <= 6 && !waiting; i++) { log('opening, try', i); adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `'${u}'`, 'com.android.chrome'); for (let t = 0; t < 75 && !waiting; t++) await sleep(200); }
  };
  d.shot = async n => { log(n); writeFileSync(`shots/${n}.png`, adb('exec-out', 'screencap', '-p')); };
  let top = null; // where the page starts on the glass, learned from one harmless tap on the background
  const size = () => js('[innerWidth, innerHeight, devicePixelRatio]');
  d.tap = async e => {
    if (!top) { await js('(window.lastTap = null, 1)'); adb('shell', 'input', 'tap', '900', '700'); await sleep(700); const hit = await js('window.lastTap'), [, h, k] = await size(); if (!hit) throw new Error('the screen did not feel a tap'); top = [700 - hit[1] * k, h]; log('page starts at', Math.round(top[0])); }
    const [x, y] = await js(FIND(e) + ' return [x, y]; })()'), [, h, k] = await size();
    adb('shell', 'input', 'tap', String(Math.round(x * k)), String(Math.round(y * k + top[0] - (h - top[1]) * k)));
  };
  d.type = async t => { adb('shell', 'input', 'text', t); await sleep(600); };
  d.hideKeys = async () => { if (String(adb('shell', 'dumpsys', 'input_method')).includes('mInputShown=true')) adb('shell', 'input', 'keyevent', '4'); await sleep(1200); };
  d.away = async () => { adb('shell', 'input', 'keyevent', '3'); await sleep(6000); adb('shell', 'am', 'start', '-n', 'com.android.chrome/com.google.android.apps.chrome.Main'); await sleep(4000); };
  d.side = async on => { adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0'); adb('shell', 'settings', 'put', 'system', 'user_rotation', on ? '1' : '0'); top = null; await sleep(3000); };
} else {
  const { chromium, devices } = await import('playwright'), p = await (await (await chromium.launch({ channel: 'chrome' })).newContext({ ...devices['Pixel 7'] })).newPage();
  d.tap = async e => { const [x, y] = await js(FIND(e) + ' return [x, y]; })()'); await p.touchscreen.tap(x, y); };
  open = u => p.goto(u); d.shot = n => p.screenshot({ path: `shots/${n}.png`, scale: 'css' });
}
const slow = kind === 'ios' ? 4 : 1; // Apple's simulator crawls on the free computers
const games = [{ tag: kind + '-en-5p', bots: 4, seconds: 70 }, { tag: kind + '-ar-12p', lang: 'ar', bots: 11, seconds: 70 }, { tag: kind + '-ar-teams', lang: 'ar', bots: 3, teams: 2, seconds: 60 }, { tag: kind + '-en-2p', bots: 1, seconds: 180 }].filter(g => !process.env.GAMES || process.env.GAMES.split(',').some(x => g.tag.endsWith(x)));
let bad = 0;
for (const { seconds, ...game } of games) {
  const r = await play(d, { url: base, seconds: seconds * slow, ...game }).catch(e => ({ tag: game.tag, crashed: String(e.stack).slice(0, 500) }));
  r.has = await js(`({ sound: typeof AudioContext, vibrate: typeof navigator.vibrate, popover: 'popover' in HTMLElement.prototype, errors, browser: navigator.userAgent })`).catch(e => e.message);
  if (r.crashed) { bad++; try { await d.shot(game.tag + '-crash'); } catch {} }
  console.log(JSON.stringify(r, null, 1));
}
if (d.side && (!process.env.GAMES || process.env.GAMES.includes('side'))) try { await d.side(true); await d.shot(kind + '-sideways-start'); console.log(JSON.stringify(await play(d, { url: base, tag: kind + '-side-en-4p', bots: 3, seconds: 60 }), null, 1)); } catch (e) { log('sideways:', e.message); }
process.exit(bad ? 1 : 0);

// Plays Last Torch like a person on a phone. d = { go(url), js(code), tap(expression), type(text), shot(name) }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const btn = k => `document.querySelector('[data-k="${k}"]')`;
const PROBE = `(() => {
  const seen = s => { const e = document.querySelector(s); if (!e) return 'missing'; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (y < 0 || y > innerHeight) return 'off screen'; const t = document.elementFromPoint(x, y); return t && (e.contains(t) || t.contains(e)) ? 'visible' : 'covered'; };
  return { screen: innerWidth + 'x' + innerHeight, zoom: visualViewport.scale, sideScroll: document.documentElement.scrollWidth - innerWidth, enemies: document.querySelectorAll('.foe').length,
    enemyNumbersCut: [...document.querySelectorAll('.foe .nums')].filter(e => e.scrollWidth > e.clientWidth + 1).length, myLife: seen('.me .nums'), whoseTurn: seen('.status'), hand: seen('.play > .hand'), endTurn: seen('[data-k="end"]') };
})()`;
async function play(d, { url, lang = 'en', bots = 1, teams = 0, tag, seconds = 60 }) {
  const out = { tag, taps: 0, problems: [] }, t0 = Date.now();
  const until = async (code, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await d.js(code)) return true; await sleep(200); } out.problems.push('waited too long for ' + code); return false; };
  const tap = async (e, ms = 8000) => { await until(`!!(${e})`, ms); for (let i = 0; i < 3; i++) try { await d.tap(e); out.taps++; return; } catch (err) { if (i === 2) out.problems.push(`could not tap ${e}: ${String(err.message).split('\\n')[0].slice(0, 140)}`); await sleep(300); } };
  await d.go(url); await until(`!!document.querySelector('input')`, 60000);
  await d.js(`(localStorage.setItem('last-torch-language', '${lang}'), 1)`); await d.go(url); await until(`!!document.querySelector('input')`); await sleep(800);
  await d.shot(tag + '-1-start');
  await tap(`document.querySelector('input')`); await d.type('Test'); await sleep(900);
  out.typing = await d.js(`({ zoom: visualViewport.scale, seenHeight: Math.round(visualViewport.height), name: document.querySelector('input').value })`);
  await d.shot(tag + '-2-typing');
  await tap(`document.querySelector('.btn.go')`); await until(`!!${btn('add')}`);
  for (let i = 1; i <= bots; i++) { await tap(btn('add')); await until(`document.querySelectorAll('.seat').length > ${i}`); }
  if (teams) { await tap(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === '${teams}')`); await sleep(600); }
  if (await d.js(`document.querySelectorAll('.seat').length`) <= bots) throw new Error('could not fill the room: ' + out.problems.join(' | '));
  await tap(`document.querySelectorAll('.hero')[3]`); await sleep(500); await d.js(`(scrollTo(0, 0), 1)`); await sleep(300); await d.shot(tag + '-3-room');
  await tap(btn('start')); await until(`!!document.querySelector('.table')`);
  const st = () => d.js(`({ over: !!document.querySelector('.awards') || !!document.querySelector('.mid .btn.go'), mine: !!${btn('end')} && !document.querySelector('.moment'), cards: document.querySelectorAll('.play > .hand button:not(:disabled)').length, aim: document.querySelectorAll('.aim').length, fallen: !!document.querySelector('.me.dead') })`);
  let turn = 0;
  for (;;) {
    const s = await st();
    if (s.over) { out.finished = true; await sleep(1500); await d.shot(tag + '-6-end'); break; }
    if (Date.now() - t0 > seconds * 1000) { await d.shot(tag + '-6-stopped'); break; }
    if (!s.mine || !s.cards) { await sleep(250); continue; }
    if (!turn++) { await sleep(1500); await d.js(`(scrollTo(0, 0), 1)`); await sleep(300); out.myTurn = await d.js(PROBE); await d.shot(tag + '-4-turn'); }
    await tap(`document.querySelectorAll('.play > .hand button:not(:disabled)')[0]`, 2000); await sleep(350);
    if (await d.js(`document.querySelectorAll('.aim').length`)) { if (!out.aimed) { out.aimed = true; await d.shot(tag + '-5-aim'); } await tap(`[...document.querySelectorAll('.aim')].at(-1)`, 2000); }
    if (await d.js(`document.getElementById('grave').open`)) await tap(`document.querySelector('#grave .hand button')`, 2000);
    await sleep(500);
  }
  Object.assign(out, { cardsPlayed: turn, seconds: Math.round((Date.now() - t0) / 1000) });
  await d.js(`(window.confirm = () => true, [...document.querySelectorAll('.top .btn')].at(-1).click(), 1)`); await sleep(500);
  return out;
}

// usage: node phone-test.mjs ios <simulator id>   or   node phone-test.mjs android
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const [kind, udid] = process.argv.slice(2), url = 'https://last-torch.onrender.com';
mkdirSync('shots', { recursive: true });
let d, close, turnPhone, fresh = async () => {};
const log = (...x) => console.log(new Date().toISOString().slice(14, 19), ...x);
if (kind === 'ios') { // Apple's safaridriver speaks plain WebDriver
  const call = async (method, path, body) => { const r = await (await fetch('http://localhost:4444' + path, { signal: AbortSignal.timeout(path === '/session' ? 100000 : 30000), method, body: body && JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })).json(); if (r.value?.error) throw new Error(r.value.error + ': ' + r.value.message); return r.value; };
  const open = () => call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'Safari', platformName: 'iOS', 'safari:useSimulator': true, 'safari:deviceUDID': udid } } });
  let s;
  for (let i = 1; !s; i++) try { s = await open(); } catch (e) { // Safari can be slow to answer right after the phone starts
    execFileSync('xcrun', ['simctl', 'io', udid, 'screenshot', `shots/ios-0-try${i}.png`], { stdio: 'ignore' });
    if (i === 4) throw e; log('try', i, e.message.slice(0, 120)); execFileSync('xcrun', ['simctl', 'launch', udid, 'com.apple.mobilesafari']); await sleep(5000);
  }
  console.log(JSON.stringify(s.capabilities));
  const p = '/session/' + s.sessionId, js = code => call('POST', p + '/execute/sync', { script: 'return ' + code, args: [] }), id = e => Object.values(e)[0];
  d = { go: async u => { await call('POST', p + '/url', { url: 'about:blank' }); await call('POST', p + '/url', { url: u }); }, js,
    tap: async e => { const el = await js(e); if (!el) throw new Error('gone'); await call('POST', `${p}/element/${id(el)}/click`, {}); },
    type: async t => call('POST', `${p}/element/${id(await js(`document.querySelector('input')`))}/value`, { text: t }),
    shot: async n => { log(n); execFileSync('xcrun', ['simctl', 'io', udid, 'screenshot', `shots/${n}.png`], { stdio: 'ignore', timeout: 30000 }); execFileSync('sips', ['-Z', '1100', `shots/${n}.png`], { stdio: 'ignore' }); } };
  close = () => call('DELETE', p);
} else {
  const { _android } = await import('playwright');
  let device, context, page;
  fresh = async () => { // a new Chrome for every game
    await context?.close().catch(() => {}); await device?.close().catch(() => {});
    [device] = await _android.devices(); context = await device.launchBrowser({ viewport: null, hasTouch: true }); page = await context.newPage();
    page.on('pageerror', e => log('PAGE ERROR', e.message)); page.on('crash', () => log('PAGE CRASHED'));
  };
  await fresh();
  d = { go: async u => { await page.goto('about:blank'); await page.goto(u); }, js: c => page.evaluate(c), tap: async e => (await page.evaluateHandle(e)).asElement().tap({ timeout: 2500 }), type: t => page.keyboard.type(t), shot: n => log(n) ?? device.screenshot({ path: `shots/${n}.png` }) };
  turnPhone = async side => { await device.shell(`settings put system accelerometer_rotation 0; settings put system user_rotation ${side ? 1 : 0}`); await sleep(2500); };
  close = async () => { await context.close(); await device.close(); };
}
await (await fetch(url)).text(); // wake the free server
const games = [{ tag: kind + '-en-5p', bots: 4, seconds: 50 }, { tag: kind + '-ar-12p', lang: 'ar', bots: 11, seconds: 60 }, { tag: kind + '-ar-teams', lang: 'ar', bots: 3, teams: 2, seconds: 50 }, { tag: kind + '-en-2p', bots: 1, seconds: 180 }];
if (turnPhone) games.push({ tag: kind + '-side-en-4p', bots: 3, seconds: 50, side: true });
let bad = 0;
for (const { side, ...game } of games) {
  await fresh().catch(e => log('could not reopen', e.message)); if (side) await turnPhone(true);
  const r = await play(d, { url, ...game }).catch(e => ({ tag: game.tag, crashed: String(e.stack).slice(0, 600) }));
  r.has = await d.js(`({ sound: typeof AudioContext, vibrate: typeof navigator.vibrate, popover: 'popover' in HTMLElement.prototype, browser: navigator.userAgent })`).catch(() => null);
  if (r.crashed) { bad++; await d.shot(game.tag + '-crash').catch(() => {}); }
  console.log(JSON.stringify(r, null, 1));
}
await close().catch(() => {});
process.exit(bad ? 1 : 0);

import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hasPicture } from './public/pictures.js';
import { AR, WORDS, FX, HELP, SAY, LINES, TEAMS } from './public/text.js';
import { HEROES, CARDS, MAJOR_CARD, POWERS, MAJORS, MAX_LIFE, FURY, newGame, targets, apply, view, bot, actor, Illegal, hurry } from './game.js';

test('every power and major power has its own sound, and every card name and spoken line a recording', async () => {
  let started = 0;
  const param = { setValueAtTime: v => assert.ok(v > 0), exponentialRampToValueAtTime: v => assert.ok(v > 0) }; // Web Audio throws on 0
  const node = () => ({ gain: { ...param }, frequency: { ...param }, Q: {}, connect: to => to, start: at => { assert.ok(at >= 0); started++; }, stop() {} });
  const wakers = [], el = { setAttribute() {}, getContext: () => ({}), append() {} };
  Object.assign(globalThis, { matchMedia: () => ({}), localStorage: { getItem: () => null }, addEventListener: (_, wake) => wakers.push(wake), document: { createElement: () => el, body: el }, requestAnimationFrame() {},
    AudioContext: class { state = 'running'; currentTime = 0; sampleRate = 8; createBuffer = () => ({ getChannelData: () => [] }); createGain = node; createOscillator = node; createBufferSource = node; createBiquadFilter = node; createDynamicsCompressor = node; } });
  const { POWER_SOUNDS, powerSound } = await import('./public/fx.js');
  wakers[0]();
  assert.deepEqual(Object.keys(POWER_SOUNDS).sort(), [...Object.keys(POWERS), ...Object.keys(MAJORS)].sort());
  const heard = play => { const before = started; play(); assert.ok(started > before); };
  for (const power in POWER_SOUNDS) heard(() => powerSound(power));
  for (const name of [...SAY.keys()].map(x => 'say' + x).concat(Object.keys({ ...HEROES, ...POWERS, ...MAJORS }))) assert.ok(readFileSync(new URL(`public/voice/${name}.mp3`, import.meta.url)).length > 5000, name);
});

const id = (hero, name) => { const i = CARDS.findIndex(c => c.hero === hero && c.name === name); assert.ok(i >= 0, name); return i; };

/** A game where seat 0 is about to act, holding only the named cards. */
function table(heroes, ...names) {
  const g = newGame(heroes);
  Object.assign(g, { turn: 0, plays: 1, torch: 10, only: null });
  for (const p of g.players) Object.assign(p, { life: 10, ward: 0, fury: 0, fx: {} });
  for (const p of g.players) p.deck.push(...p.hand.splice(3)); // whoever started has already drawn
  const me = g.players[0];
  me.deck.push(...me.hand);
  me.hand = names.map(n => id(me.hero, n));
  me.deck = me.deck.filter(c => !me.hand.includes(c));
  return g;
}
const play = (g, name, more = {}) => apply(g, 0, { type: 'play', card: id(g.players[0].hero, name), ...more });
const major = (g, more = {}) => { const me = g.players[0]; me.earned = true; me.hand.push(MAJOR_CARD[me.hero]); apply(g, 0, { type: 'play', card: MAJOR_CARD[me.hero], ...more }); };
const lives = g => g.players.map(p => p.life);

test('each hero has 24 cards and one major power', () => {
  for (const hero in HEROES) assert.deepEqual([24, 1], [CARDS.filter(c => c.hero === hero && !c.major).length, CARDS.filter(c => c.hero === hero && c.major).length], hero);
});

test('every card and power has its own name and a picture', () => {
  const names = [...new Set(CARDS.map(c => c.name))];
  assert.equal(new Set(names).size, names.length);
  assert.equal(names.length, 18 * 9);
  for (const name of [...names, 'Slipper']) assert.ok(hasPicture(name), name);
});

test('every piece of text has Arabic, with the same values', () => {
  const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
  const quoted = (source, call) => [...source.matchAll(new RegExp(call + `(?:'([^']*)'|"([^"]*)")`, 'g'))].map(m => m[1] ?? m[2]);
  const rules = read('game.js'), server = read('server.js'), page = read('public/index.html');
  const texts = [
    ...Object.values(HEROES).flatMap(h => [h.name, h.role]), ...CARDS.map(c => c.name),
    ...[...Object.values(POWERS), ...Object.values(MAJORS)].flatMap(p => [p.name, p.text]),
    ...Object.values(WORDS), ...Object.values(FX), ...HELP.flat(), ...SAY, ...TEAMS, ...Object.values(LINES),
    ...quoted(rules, 'say\\(g, (?:t \\? )?'), '{h} plays {c}.',
    ...[rules, server].flatMap(s => quoted(s, '(?:need\\([^;]*?, |new Illegal\\()')), ...quoted(page, '\\b(?:tr|toast)\\('), 'Something went wrong on the server.',
  ];
  assert.ok(texts.length > 300);
  const values = text => [...text.matchAll(/\{\w+\}/g)].map(m => m[0]).sort().join();
  for (const text of texts) {
    assert.ok(AR[text], `no Arabic for: ${text}`);
    assert.equal(values(AR[text]), values(text), text);
  }
  for (const key of Object.keys(AR)) assert.ok(texts.includes(key) || /major|New match|Computer/i.test(key), `unused Arabic: ${key}`);
});

test('ward blocks, the rest hurts, and both sides gain fury', () => {
  const g = table(['brakka', 'oswin'], 'Pit Swing');
  g.players[1].ward = 1;
  play(g, 'Pit Swing');
  assert.deepEqual([g.players[1].ward, g.players[1].life, g.players[0].fury, g.players[1].fury], [0, 8, 3, 2]);
  assert.equal(g.turn, 1);
});

test('illegal moves throw and change nothing', () => {
  const g = table(['brakka', 'oswin', 'wren'], 'Pit Swing');
  const before = JSON.stringify(g);
  const bad = (seat, move) => assert.throws(() => apply(g, seat, move), Illegal);
  bad(1, { type: 'end' });
  bad(0, { type: 'play', card: id('brakka', 'Skull Knock'), target: 1 });
  bad(0, { type: 'play', card: id('brakka', 'Pit Swing') });
  bad(0, { type: 'play', card: id('brakka', 'Pit Swing'), target: 0 });
  bad(0, { type: 'play', card: MAJOR_CARD.brakka });
  bad(0, { type: 'slipper', target: 1 });
  bad(0, { type: 'nonsense' });
  assert.equal(JSON.stringify(g), before);
});

test('a view hides other hands and every deck', () => {
  const g = table(['brakka', 'oswin'], 'Pit Swing');
  const v = view(g, 0);
  assert.deepEqual(v.players[0].hand, g.players[0].hand);
  assert.equal(v.players[1].hand, null);
  assert.ok(v.players.every(p => !('deck' in p)));
});

test('an empty deck reshuffles the discard pile', () => {
  const g = table(['wren', 'oswin'], 'Case the Room');
  const me = g.players[0];
  me.discard = me.deck.splice(0);
  play(g, 'Case the Room');
  assert.equal(me.hand.length, 2);
});

test('the torch burns down each round, then costs life', () => {
  const g = table(['brakka', 'oswin'], 'Scarred Hide');
  g.torch = 1;
  play(g, 'Scarred Hide');
  apply(g, 1, { type: 'end' });
  assert.equal(g.torch, 0);
  assert.equal(g.players[0].life, 9);
});

test('hero powers', () => {
  let g = table(['brakka', 'oswin'], 'Blood Price', 'Last Stand');
  g.plays = 2;
  play(g, 'Blood Price');
  assert.deepEqual(lives(g), [8, 5]);
  play(g, 'Last Stand');
  assert.deepEqual(lives(g), [8, 3]);

  g = table(['oswin', 'brakka'], 'Iron Vow');
  play(g, 'Iron Vow');
  g.players[1].hand = [id('brakka', 'Pit Swing')];
  apply(g, 1, { type: 'play', card: id('brakka', 'Pit Swing') });
  assert.deepEqual(lives(g), [8, 8]);
  assert.equal(g.players[0].fx.vow, undefined);

  g = table(['oswin', 'brakka'], 'Dawn Bell');
  play(g, 'Dawn Bell');
  assert.deepEqual([g.players[0].life, g.torch], [MAX_LIFE, 12]);

  g = table(['wren', 'brakka'], 'Cutpurse', 'Smoke Step');
  play(g, 'Cutpurse');
  assert.deepEqual([g.players[0].hand.length, g.players[1].hand.length, g.turn], [2, g.players[1].hand.length, 0]);
  assert.ok(g.players[0].hand.some(c => CARDS[c].hero === 'brakka'));
  play(g, 'Smoke Step');
  apply(g, 0, { type: 'end' });
  g.players[1].hand = [id('brakka', 'Pit Swing')];
  apply(g, 1, { type: 'play', card: id('brakka', 'Pit Swing') });
  assert.equal(g.players[0].life, 10);

  g = table(['maelis', 'brakka', 'oswin'], 'Forked Spark', 'Thunderclap', 'Echo');
  g.plays = 3;
  play(g, 'Forked Spark', { target: 2 });
  assert.deepEqual(lives(g), [10, 9, 8]);
  play(g, 'Thunderclap', { target: 1 });
  play(g, 'Echo', { target: 1 });
  assert.equal(g.players[1].life, 5);

  g = table(['tobin', 'brakka'], 'Wolf Shape', 'Claw', 'Stag Shape');
  g.plays = 3;
  play(g, 'Wolf Shape');
  play(g, 'Claw');
  assert.equal(g.players[1].life, 5);
  play(g, 'Stag Shape');
  assert.deepEqual(g.players[0].fx, { stag: 1 });
  apply(g, 1, { type: 'end' });
  assert.equal(g.players[0].ward, 4);

  g = table(['ilka', 'brakka', 'oswin'], 'Marked', 'Loose', 'Snare');
  g.plays = 2;
  play(g, 'Marked', { target: 1 });
  play(g, 'Loose', { target: 1 });
  assert.equal(g.players[1].life, 6);
  const cards = g.players[1].hand.length;
  play(g, 'Snare', { target: 1 });
  assert.deepEqual([g.turn, g.players[1].hand.length, g.players[1].life], [1, cards, 3]);

  g = table(['grusk', 'brakka', 'oswin'], 'Regrow', 'Pay the Toll');
  g.plays = 2;
  play(g, 'Regrow');
  play(g, 'Pay the Toll');
  assert.deepEqual(g.players.slice(1).map(p => p.hand.length), [2, 2]);
  for (const seat of [0, 1, 2]) if (actor(g) === seat) apply(g, seat, { type: 'end' });
  assert.equal(g.players[0].life, 11);

  g = table(['sorrel', 'brakka', 'oswin'], 'Long Sip', 'Night Swarm');
  g.plays = 2;
  play(g, 'Long Sip', { target: 1 });
  play(g, 'Night Swarm');
  assert.deepEqual(lives(g), [12, 7, 9]);

  g = table(['mossback', 'brakka'], 'Hex', 'Bitter Brew');
  play(g, 'Hex');
  play(g, 'Bitter Brew');
  assert.deepEqual(lives(g), [12, 8]);
  g.players[1].hand = [id('brakka', 'Pit Swing')];
  apply(g, 1, { type: 'play', card: id('brakka', 'Pit Swing') });
  assert.deepEqual([g.players[0].life, g.players[1].fx.hex], [12, undefined]);

  g = table(['clatter', 'brakka'], 'Unfinished Tune');
  play(g, 'Unfinished Tune');
  g.players[0].life = 2;
  g.players[1].hand = [id('brakka', 'Pit Swing')];
  apply(g, 1, { type: 'play', card: id('brakka', 'Pit Swing') });
  assert.equal(g.players[0].life, 1);

  g = table(['clatter', 'brakka'], 'Grave Song');
  const dug = id('brakka', 'Pit Swing');
  g.players[1].discard = [dug];
  assert.throws(() => play(g, 'Grave Song'), Illegal);
  play(g, 'Grave Song', { pick: dug });
  assert.equal(g.players[1].life, 7);
  assert.ok(g.players[0].discard.includes(dug) && !g.players[1].discard.includes(dug));

  g = table(['ferrum', 'brakka'], 'Overwind', 'Plate Up', 'Ram');
  play(g, 'Overwind');
  play(g, 'Plate Up');
  play(g, 'Ram');
  assert.deepEqual([g.players[1].life, g.players[0].ward, g.players[0].fx.noDraw], [6, 4, 1]);

  g = table(['gloam', 'brakka'], 'Snuff', 'Trade Places');
  g.players[1].ward = 3;
  play(g, 'Trade Places');
  assert.deepEqual([g.players[0].ward, g.players[1].ward], [3, 0]);
  g.torch = 2;
  play(g, 'Snuff');
  assert.equal(g.torch, 0);
  assert.equal(g.players[1].life, 5); // 4 from Snuff, 1 from the dark
});

test('major powers', () => {
  let g = table(['brakka', 'oswin', 'wren'], 'Pit Swing', 'Skull Knock');
  major(g);
  assert.deepEqual(lives(g), [11, 7, 7]);

  g = table(['oswin', 'brakka'], 'Rally');
  g.players[0].life = 5;
  major(g);
  assert.deepEqual([g.players[0].life, g.players[0].ward], [7, 3]);

  g = table(['wren', 'brakka', 'oswin'], 'Quick Knife');
  major(g);
  assert.equal(g.players[0].hand.length, 3);
  assert.throws(() => play(g, 'Quick Knife', { target: 1 }), Illegal);
  assert.equal(view(g, 1).only, null);
  apply(g, 0, { type: 'play', card: g.only[0], target: 1 });

  g = table(['maelis', 'brakka', 'oswin'], 'Echo');
  g.players[1].ward = g.players[2].ward = 5;
  major(g);
  assert.deepEqual([...lives(g), g.players[0].ward], [10, 7, 7, 1]);

  g = table(['tobin', 'brakka'], 'Wolf Shape');
  major(g);
  play(g, 'Wolf Shape');
  assert.deepEqual([g.players[0].fx.wolf, g.players[0].fx.stag, g.players[1].life], [1, 1, 8]);

  g = table(['ilka', 'brakka', 'oswin'], 'Loose');
  g.players[2].ward = 9;
  major(g, { target: 2 });
  assert.deepEqual(lives(g), [10, 10, 5]);

  g = table(['grusk', 'brakka', 'oswin'], 'Big Fist');
  g.players[1].ward = 9;
  major(g);
  assert.deepEqual(lives(g), [10, 8, 8]);

  g = table(['sorrel', 'brakka', 'oswin'], 'Fine Rapier');
  g.players[1].ward = 9;
  g.players[0].life = 5;
  major(g);
  assert.deepEqual(lives(g), [6, 10, 8]);

  g = table(['mossback', 'brakka'], 'Hex');
  major(g);
  for (let i = 0; i < 4; i++) { apply(g, 1, { type: 'end' }); if (actor(g) === 0) apply(g, 0, { type: 'end' }); }
  assert.equal(g.players[1].life, 7);

  g = table(['brakka', 'clatter'], 'Pit Swing'); // the blow that fills the Fury also earns the card that saves them
  Object.assign(g.players[1], { life: 1, fury: 7 });
  play(g, 'Pit Swing');
  assert.deepEqual([g.players[1].life, g.players[1].earned, g.over], [4, false, false]);
  g = table(['brakka', 'clatter'], 'Pit Swing'); // whoever stole it is saved instead
  g.players[1].earned = true;
  g.players[0].hand.push(MAJOR_CARD.clatter);
  g.players[0].life = 2;
  play(g, 'Pit Swing');
  g.players[1].hand = [id('clatter', 'Shrill Note')];
  apply(g, 1, { type: 'play', card: g.players[1].hand[0] });
  assert.deepEqual([g.players[0].life, g.players[1].earned, g.over], [4, false, false]);

  g = table(['ferrum', 'brakka'], 'Ram');
  g.players[0].ward = 1;
  major(g);
  assert.equal(g.players[1].life, 6);
  g = table(['ferrum', 'brakka', 'oswin'], 'Ram');
  major(g, { target: 1 });
  assert.deepEqual(lives(g), [10, 7, 8]);

  g = table(['gloam', 'brakka', 'oswin'], 'Flicker');
  major(g);
  assert.deepEqual([g.torch, ...lives(g)], [0, 10, 7, 8]); // the next player also pays the dark
});

test('powers and majors of the six newer heroes', () => {
  let g = table(['juniper', 'brakka', 'oswin'], 'Short Fuse', 'Scatter Shot');
  play(g, 'Short Fuse', { target: 1 });
  play(g, 'Scatter Shot');
  assert.deepEqual([...lives(g), g.players[1].fx.bomb], [10, 5, 8, undefined]);
  g = table(['juniper', 'brakka', 'oswin'], 'Lit Match');
  g.players[2].fx.bomb = 3;
  major(g);
  assert.deepEqual([...lives(g), g.players[0].ward], [10, 7, 5, 2]);

  g = table(['zahra', 'brakka', 'oswin'], 'Falcon Dive', 'Mirage');
  g.players[1].ward = 4;
  play(g, 'Falcon Dive', { target: 1 });
  play(g, 'Mirage');
  assert.deepEqual([g.players[1].life, g.players[1].ward, g.players[0].ward, g.players[0].hand.length], [8, 4, 3, 1]);
  g = table(['zahra', 'brakka', 'oswin'], 'Curved Blade');
  major(g);
  assert.deepEqual([...lives(g), g.players[1].hand.length, g.players[2].hand.length, g.players[0].ward], [10, 8, 8, 3, 2, 2]); // the next player has drawn for their turn

  g = table(['hob', 'brakka'], 'Second Helping', 'Full Belly', 'Hot Soup');
  g.plays = 2;
  g.players[0].life = 5;
  play(g, 'Second Helping');
  play(g, 'Full Belly');
  assert.deepEqual(lives(g), [7, 7]);
  g = table(['hob', 'brakka'], 'Hot Soup');
  g.players[0].life = 4;
  major(g);
  assert.deepEqual([g.players[0].life, g.players[0].hand.length], [7, 4]);

  g = table(['hild', 'brakka'], 'Shatter');
  g.players[1].ward = 5;
  play(g, 'Shatter');
  assert.deepEqual([g.players[1].ward, g.players[1].life], [0, 6]);
  g = table(['hild', 'wren'], 'Cold Snap');
  play(g, 'Cold Snap');
  const knife = id('wren', 'Quick Knife');
  g.players[1].hand = [knife, knife + 1];
  apply(g, 1, { type: 'play', card: knife }); // "play again" is frozen
  assert.deepEqual([g.turn, g.players[1].life, g.players[1].fx.frozen], [0, 8, undefined]);
  g = table(['hild', 'brakka', 'oswin'], 'Icicle');
  major(g);
  assert.deepEqual([...lives(g), g.players[0].ward, g.players[2].fx.frozen], [10, 8, 8, 2, 1]);

  g = table(['pike', 'brakka', 'oswin'], 'Undertow', 'Rising Tide');
  g.plays = 2;
  g.players[0].discard = g.players[0].deck.splice(0, 7);
  play(g, 'Undertow', { target: 2 });
  assert.deepEqual([g.players[2].life, g.players[2].hand.length], [8, 2]);
  play(g, 'Rising Tide', { target: 1 });
  assert.equal(g.players[1].life, 6);
  g = table(['pike', 'brakka', 'oswin'], 'Boat Hook');
  g.players[1].ward = 5;
  major(g);
  assert.deepEqual(lives(g), [12, 7, 7]);

  g = table(['nub', 'brakka'], 'Swap Seats', 'Both Hit It', 'Ankle Bite');
  g.plays = 2;
  g.players[1].ward = 1;
  play(g, 'Both Hit It');
  assert.equal(g.players[1].life, 7);
  play(g, 'Swap Seats');
  assert.deepEqual([g.players[0].hand.length, g.turn], [2, 0]);
  g = table(['nub', 'brakka'], 'Ankle Bite');
  major(g);
  assert.deepEqual([g.players[0].hand.length, g.plays], [3, 1]);
});

test('the last hero standing wins', () => {
  const g = table(['brakka', 'oswin'], 'Pit Swing');
  g.players[1].life = 2;
  play(g, 'Pit Swing');
  assert.deepEqual([g.over, g.winner, actor(g)], [true, 0, -1]);
});

test('a card is drawn before every turn, and 5 after your last card', () => {
  const start = newGame(['brakka', 'oswin', 'wren']);
  assert.ok(start.players.every(p => p.hand.length === (p.seat === start.turn ? 6 : 5)));
  assert.ok(start.players.every(p => p.ward === (p.seat === start.turn ? 0 : 1)));
  const g = table(['brakka', 'oswin'], 'Scarred Hide');
  play(g, 'Scarred Hide');
  assert.equal(g.players[0].hand.length, 5);
  assert.deepEqual([g.turn, g.players[1].hand.length], [1, 4]);
});

test('the third power of every hero', () => {
  const run = (heroes, name, set = () => {}, more = {}) => { const g = table(heroes, name, name); set(g, ...g.players); play(g, name, more); return g; };
  let g = run(['brakka', 'oswin'], 'Boiling Point');
  assert.equal(g.plays, 2);
  g.players[0].hand.push(id('brakka', 'Pit Swing'));
  play(g, 'Pit Swing');
  assert.equal(g.players[1].life, 6);
  g = run(['oswin', 'brakka'], 'By Royal Order', (g, me, t) => { t.ward = 3; });
  assert.deepEqual([g.players[0].ward, g.players[1].ward, g.players[1].life], [3, 0, 9]);
  g = run(['wren', 'brakka', 'oswin'], 'Finders Keepers', (g, me, a, b) => { a.discard.push(a.deck.pop()); });
  assert.deepEqual([g.players[0].hand.length, g.plays], [2, 1]);
  g = run(['maelis', 'brakka'], 'Eye of the Storm');
  g.players[1].hand = [id('brakka', 'Pit Swing'), id('brakka', 'Spit Coals')];
  apply(g, 1, { type: 'play', card: g.players[1].hand[0] });
  assert.equal(g.players[0].life, 10);
  assert.equal(g.players[0].fx.calm, undefined);
  g = run(['tobin', 'brakka'], 'Two Faces', (g, me) => { me.fx.stag = 1; });
  assert.deepEqual(lives(g), [12, 8]);
  g = run(['ilka', 'brakka'], 'Clear Shot', (g, me, t) => { t.ward = 5; me.hand.push(id('ilka', 'Loose')); });
  play(g, 'Loose');
  assert.deepEqual([g.players[1].ward, g.players[1].life], [5, 7]);
  g = run(['grusk', 'brakka'], 'Chew the Wall', (g, me, t) => { t.ward = 5; me.life = 5; });
  assert.deepEqual([g.players[0].life, g.players[1].ward], [8, 0]);
  g = run(['sorrel', 'brakka'], 'Blood Trade', (g, me) => { me.life = 3; });
  assert.deepEqual(lives(g), [7, 6]);
  g = run(['sorrel', 'brakka'], 'Blood Trade', (g, me, t) => { t.life = 2; });
  assert.deepEqual(lives(g), [10, 2]);
  g = run(['mossback', 'brakka', 'oswin'], 'Swamp Fever', (g, me, a, b) => { b.ward = 4; });
  assert.deepEqual([...lives(g), g.players[2].ward], [10, 8, 10, 0]);
  g = run(['clatter', 'brakka'], 'Old Bones', (g, me) => { me.discard.push(me.deck.pop(), me.deck.pop(), me.deck.pop()); });
  assert.deepEqual([g.players[0].hand.length, g.players[0].discard.length], [3, 2]);
  g = run(['ferrum', 'brakka'], 'Count the Bolts');
  assert.deepEqual([g.players[1].life, g.players[0].ward], [7, 1]);
  g = run(['gloam', 'brakka'], 'Wrong Pockets');
  assert.deepEqual(g.players.map(p => p.hand.length), [3, 1]);
  g = run(['juniper', 'brakka'], 'Everything Goes');
  assert.deepEqual([g.players[1].life, g.players[0].hand.length], [9, 5]);
  g = run(['hob', 'brakka'], 'Free Refills');
  assert.deepEqual(g.players.map(p => p.hand.length), [4, 4]);
  g = run(['zahra', 'brakka'], 'Whirlwind', (g, me, t) => { t.hand.length = 1; });
  assert.deepEqual(g.players.map(p => p.hand.length), [3, 3]);
  g = run(['hild', 'brakka', 'oswin', 'wren'], 'Full Blast', (g, me) => { me.life = 5; });
  assert.deepEqual(lives(g), [8, 9, 9, 9]);
  g = run(['pike', 'brakka', 'oswin', 'wren'], 'All Cannons', (g, me) => { me.hand.push(id('pike', 'Broadside')); });
  play(g, 'Broadside', { target: 2 });
  assert.deepEqual(lives(g), [10, 7, 7, 7]);
  g = run(['nub', 'brakka'], 'Copycat', g => { g.lastPower = 'longSip'; });
  assert.deepEqual(lives(g), [12, 8]);
});

test('a turn cannot go on forever', () => {
  const g = table(['wren', 'brakka'], 'Quick Knife');
  const me = g.players[0], again = CARDS.flatMap((c, i) => c.name === 'Quick Knife' || c.name === 'Smoke Step' || c.name === 'Cutpurse' ? i : []);
  g.players[1].life = 1000;
  me.hand = again;
  let played = 0;
  while (g.turn === 0) { apply(g, 0, { type: 'play', card: me.hand[0] }); played++; }
  assert.equal(played, 8);
});

test('the final hit pays, and ward stops at 5', () => {
  const g = table(['brakka', 'oswin', 'wren'], 'Pit Swing', 'Scarred Hide');
  g.plays = 2;
  g.players[1].life = 1;
  g.players[0].life = 5;
  g.players[0].ward = 4;
  play(g, 'Pit Swing', { target: 1 });
  assert.deepEqual([g.players[0].life, g.players[0].hand.length], [9, 3]);
  play(g, 'Scarred Hide');
  assert.equal(g.players[0].ward, 5);
});

test('Fury earns the major power card, playing it lets you earn it again', () => {
  const g = table(['brakka', 'oswin', 'wren'], 'Pit Swing', 'Skull Knock');
  const me = g.players[0], card = MAJOR_CARD.brakka;
  Object.assign(me, { fury: 6 });
  g.plays = 4;
  play(g, 'Pit Swing', { target: 1 });
  assert.ok(me.earned && me.hand.includes(card) && me.fury === 0);
  play(g, 'Skull Knock', { target: 1 });
  assert.equal(me.fury, 0); // no charging while the card is out
  apply(g, 0, { type: 'play', card });
  assert.deepEqual([me.earned, me.fury, me.discard.includes(card)], [false, 0, false]);
});

test('every enemy means the whole table, and one card charges at most 4 Fury', () => {
  const g = table(Object.keys(HEROES).slice(0, 12), 'Pit Swing');
  major(g);
  assert.equal(g.players.filter(p => p.life === 7).length, 11);
  const swarm = table(['sorrel', 'brakka', 'oswin', 'wren', 'maelis', 'tobin', 'ilka'], 'Night Swarm');
  play(swarm, 'Night Swarm');
  assert.equal(swarm.players[0].fury, 4);
});

test('the fallen throw one slipper a round, and it never takes the last life', () => {
  const g = table(['brakka', 'oswin', 'wren', 'tobin'], 'Pit Swing');
  g.players[3].life = 1;
  play(g, 'Pit Swing', { target: 3 });
  const slap = target => apply(g, 3, { type: 'slipper', target });
  assert.throws(() => slap(3), Illegal);
  assert.throws(() => apply(g, 1, { type: 'slipper', target: 0 }), Illegal);
  slap(1);
  assert.equal(g.players[1].life, 9);
  assert.throws(() => slap(1), Illegal);
  g.players[3].slipper = true;
  g.players[2].life = 1;
  slap(2);
  assert.equal(g.players[2].life, 1);
});

test('left and right only', () => {
  const g = table(['brakka', 'oswin', 'wren', 'tobin', 'ilka'], 'Pit Swing');
  g.reach = 'sides';
  assert.deepEqual(targets(g, g.players[0]).map(p => p.seat), [1, 4]);
  assert.throws(() => play(g, 'Pit Swing', { target: 2 }), Illegal);
  g.players[1].alive = false;
  assert.deepEqual(targets(g, g.players[0]).map(p => p.seat), [2, 4]);
  play(g, 'Pit Swing', { target: 2 });
  assert.equal(g.players[2].life, 7);
});

test('teams: no hitting your own side, and the last team standing wins', () => {
  const g = newGame(['brakka', 'oswin', 'wren'], { teams: [0, 1, 0] });
  assert.deepEqual(g.players.map(p => p.life), [12, 40, 12]);
  Object.assign(g, { turn: 0, plays: 1 });
  g.players[0].hand = [id('brakka', 'Pit Swing'), id('brakka', 'Skull Knock')];
  assert.deepEqual(targets(g, g.players[0]).map(p => p.seat), [1]);
  Object.assign(g.players[1], { life: 1, ward: 0 });
  play(g, 'Pit Swing');
  assert.deepEqual([g.over, g.winner, g.players[2].life], [true, 0, 12]);
  g.over = false;
  assert.throws(() => apply(newGame(['brakka', 'oswin', 'wren'], { teams: [0, 1, 0] }), 0, { type: 'slipper', target: 1 }), Illegal);
});

test('matches with teams and side attacks finish, whatever the size', () => {
  const names = Object.keys(HEROES);
  for (let i = 0; i < 300; i++) {
    const size = 3 + i % 10, sides = 2 + i % 3, heroes = names.toSorted(() => Math.random() - 0.5).slice(0, size);
    const teams = i % 4 ? heroes.map((_, s) => s % Math.min(sides, size)) : null, g = newGame(heroes, { reach: i % 2 ? 'sides' : 'any', teams });
    for (let steps = 0; !g.over; steps++) { assert.ok(steps < 2000, 'stuck'); apply(g, actor(g), bot(g, actor(g))); }
    if (teams) assert.ok(g.players.every(p => !p.alive || p.team === g.players[g.winner].team));
  }
});

// A fair hero scores 1.0 at any table size. Short runs are noisy, so this only catches heroes that are badly off.
for (const [size, matches] of [[2, 3000], [3, 3000], [4, 4000], [5, 400], [6, 400], [7, 250], [8, 250], [9, 150], [10, 150], [11, 120], [12, 120]]) {
  test(`${size} players: ${matches} computer matches finish`, t => {
    const names = Object.keys(HEROES), score = Object.fromEntries(names.map(n => [n, [0, 0]]));
    for (let i = 0; i < matches; i++) {
      const heroes = names.map(n => [Math.random(), n]).sort((a, b) => a[0] - b[0]).slice(0, size).map(x => x[1]);
      const g = newGame(heroes);
      let steps = 0;
      while (!g.over) {
        assert.ok(++steps < 2000, `stuck: ${heroes}`);
        apply(g, actor(g), bot(g, actor(g)));
      }
      const all = g.players.flatMap(p => [...p.hand, ...p.deck, ...p.discard]);
      assert.equal(new Set(all).size, size * 24 + g.players.filter(p => p.earned).length, 'cards lost or duplicated');
      for (const h of heroes) score[h][0]++;
      score[heroes[g.winner]][1] += size;
    }
    const table = names.map(n => [n, score[n][1] / score[n][0]]).sort((a, b) => b[1] - a[1]);
    t.diagnostic(table.map(([n, r]) => `${n} ${r.toFixed(2)}`).join('  '));
    if (size <= 4) for (const [n, r] of table) assert.ok(r > 0.5 && r < 1.6, `${n} wins ${r.toFixed(2)}x a fair share`);
  });
}

test('when time runs out, a random allowed card is played', () => {
  const played = new Set();
  for (let i = 0; i < 150; i++) {
    const n = 2 + i % 11, g = newGame(Object.keys(HEROES).slice(i % 6, i % 6 + n), { reach: i % 2 ? 'sides' : 'any', teams: n > 3 && i % 3 ? Array.from({ length: n }, (_, s) => s % 2) : null });
    for (let turns = 0; !g.over; turns++) {
      assert.ok(turns < 2000, 'the match never ends');
      const me = g.players[g.turn], before = me.cards, logN = g.logN;
      hurry(g, g.turn);
      assert.equal(me.cards, before + 1);
      const line = g.log.find(l => l.n === logN + 1);
      if (line) assert.equal(line.text, '{h} ran out of time.');
      const card = g.log.find(l => l.n === logN + 2)?.c;
      if (card) played.add(card);
    }
  }
  assert.ok(played.size > 100, `only ${played.size} different cards`);
});

test('online rooms: join, seat secrets and host-only actions', async () => {
  process.env.PORT = '0';
  const { server } = await import('./server.js');
  if (!server.listening) await new Promise(r => server.once('listening', r));
  const base = `http://localhost:${server.address().port}`;
  const post = async (path, body) => {
    const res = await fetch(base + path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
    return { status: res.status, ...await res.json() };
  };
  const stop = new AbortController();
  const listen = async ({ code, token }) => {
    const res = await fetch(`${base}/api/events?code=${code}&token=${token}`, { signal: stop.signal });
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let text = '';
    return async want => {
      for (;;) {
        for (const line of text.split('\n\n').slice(0, -1)) {
          const state = line.startsWith('data: ') && JSON.parse(line.slice(6));
          if (state && want(state)) return { state, line };
        }
        text += (await reader.read()).value;
      }
    };
  };

  const a = await post('/api/create', { name: '  <b>Ana</b>  ' });
  const b = await post('/api/join', { code: a.code.toLowerCase(), name: 'Bo' });
  const act = (who, type, more) => post('/api/act', { code: a.code, token: who.token, type, ...more });
  const next = await listen(b);

  assert.equal((await post('/api/join', { code: 'NOPE', name: 'x' })).status, 400);
  assert.equal((await post('/api/create', { name: ' ' })).status, 400);
  assert.equal((await post('/api/create', 'null')).status, 400);
  assert.equal((await post('/api/create', 'x'.repeat(5000))).status, 400);
  assert.equal((await act({ token: null }, 'start')).status, 400);
  assert.equal((await act(b, 'start')).error, 'Only the host can do that.');
  assert.equal((await act(a, 'hero', { hero: 'constructor' })).status, 400);
  assert.equal((await act(a, 'hero', { hero: 'gloam' })).status, 200);
  assert.equal((await act(b, 'hero', { hero: 'gloam' })).status, 400);
  assert.equal((await act(b, 'hero', { hero: 'grusk' })).status, 200);
  assert.equal((await act(b, 'rules', { reach: 'sides', teams: 2 })).status, 400);
  assert.equal((await act(a, 'rules', { reach: 'sides', teams: 9 })).status, 400);
  assert.equal((await act(a, 'rules', { reach: 'sides', teams: 2 })).status, 200);
  assert.deepEqual((await next(s => s.teams)).state.seats.map(s => s.team), [0, 1]);
  assert.equal((await act(b, 'mix')).status, 400);
  assert.equal((await act(a, 'mix')).status, 200);
  await next(s => s.seats[0].team === 1 && s.seats[1].team === 0); // two players always swap
  assert.equal((await act(a, 'mix')).status, 200);
  assert.equal((await act(a, 'rules', { reach: 'sides', teams: 2, clock: 7 })).status, 400);
  assert.equal((await act(a, 'rules', { reach: 'sides', teams: 2, clock: 15 })).status, 200);
  assert.equal((await act(a, 'team', { seat: 1, team: 0 })).status, 200);
  assert.equal((await act(a, 'start')).error, 'Put players on at least 2 teams.');
  assert.equal((await act(a, 'team', { seat: 1, team: 1 })).status, 200);
  assert.equal((await act(b, 'say', { x: 99 })).status, 400);
  assert.equal((await act(b, 'say', { x: 2 })).status, 200);
  assert.equal((await act(b, 'say', { x: 2 })).error, 'One reaction at a time.');
  assert.equal((await act(a, 'start')).status, 200);
  assert.equal((await post('/api/join', { code: a.code, name: 'Late' })).status, 400);
  const big = await post('/api/create', { name: 'Host' });
  for (let i = 2; i <= 12; i++) assert.ok((await post('/api/join', { code: big.code, name: `P${i}` })).token, `seat ${i}`);
  assert.equal((await post('/api/join', { code: big.code, name: 'P13' })).error, 'That room is full.');
  const all = await listen(big);
  assert.equal((await post('/api/act', { code: big.code, token: big.token, type: 'mix' })).status, 200);
  const sides = (await all(s => s.teams === 2)).state.seats.map(s => s.team);
  assert.equal(sides.filter(t => t === 0).length, 6);

  const { state, line } = await next(s => s.g);
  assert.deepEqual([state.g.reach, state.g.players.map(p => p.team)], ['sides', [0, 1]]);
  assert.equal(state.you, 1);
  assert.equal(state.g.players[0].hand, null);
  assert.ok(state.g.players[1].hand.length >= 3);
  assert.ok(!line.includes(a.token) && !line.includes(b.token), 'seat secrets must stay private');
  assert.equal((await act(a, 'hello')).status, 200);
  assert.equal((await act({ token: 'gone' }, 'hello')).status, 400);
  const waiting = state.g.actor === 0 ? b : a;
  assert.equal((await act(waiting, 'end')).error, 'It is not your turn.');

  // nobody plays: 15 seconds later the server plays a random card
  assert.ok(state.left > 13_000 && state.left <= 15_000);
  assert.ok(!state.g.log.some(l => l.text === '{h} ran out of time.'));
  mock.timers.enable({ apis: ['Date'], now: Date.now() + 15_100 });
  const late = (await next(s => s.g?.log.some(l => l.text === '{h} ran out of time.'))).state;
  mock.timers.reset();
  assert.equal(late.g.players[state.g.actor].cards, 1);
  assert.equal(late.left, 15_000);

  stop.abort();
  server.close();
  server.closeAllConnections();
});

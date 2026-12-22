// Last Torch rules. No network or page code: the server runs this, and the page imports the card data.
export const MAX_LIFE = 12, HAND = 3, TORCH = 10, FURY = 8;

// Basic cards: [name, effects, copies]. s = strike, w = ward, m = mend, d = draw, a = play again.
export const HEROES = {
  brakka: { name: 'Brakka Emberjaw', role: 'Pit fighter', color: '#e2622b', powers: ['bloodPrice', 'lastStand'], major: 'cinders',
    basics: [['Pit Swing', 's3', 6], ['Skull Knock', 's3', 4], ['Hot Temper', 's2a1', 4], ['Scarred Hide', 'w3', 3], ['Spit Coals', 's2d1', 3]] },
  oswin: { name: 'Ser Oswin Vale', role: 'Oathkeeper', color: '#d9b64a', powers: ['ironVow', 'dawnBell'], major: 'oath',
    basics: [['Measured Cut', 's2', 5], ['Shield Rush', 's1w1', 5], ['Hold the Door', 'w2', 3], ['Quiet Prayer', 'm1a1', 3], ['Rally', 's1a1', 4]] },
  wren: { name: 'Wren Latchkey', role: 'Thief', color: '#5fa88f', powers: ['cutpurse', 'smokeStep'], major: 'bigScore',
    basics: [['Quick Knife', 's2a1', 6], ['Back Alley', 's3', 5], ['Case the Room', 'd2', 3], ['Duck Under', 'w1a1', 3], ['Rusty Hook', 's2w1', 3]] },
  maelis: { name: 'Maelis Thorne', role: 'Stormcaller', color: '#6f8df0', powers: ['forkedSpark', 'echo'], major: 'stormfall',
    basics: [['Static Lash', 's2', 5], ['Thunderclap', 's3', 5], ['Read the Sky', 'd2', 3], ['Tailwind', 's1a1', 4], ['Wall of Rain', 'w3', 3]] },
  tobin: { name: 'Tobin Ashgrove', role: 'Shapeshifter', color: '#8aa653', powers: ['wolfShape', 'stagShape'], major: 'wildHeart',
    basics: [['Claw', 's2', 6], ['Snap and Circle', 's1a1', 4], ['Bark Skin', 'w2', 4], ['Chew the Root', 'm1', 3], ['Pounce', 's2', 3]] },
  ilka: { name: 'Ilka Farshot', role: 'Hunter', color: '#c98a4b', powers: ['marked', 'snare'], major: 'arrow',
    basics: [['Loose', 's2', 6], ['Heavy Draw', 's3', 5], ['Nock Again', 's1a1', 4], ['Take Cover', 'w3', 3], ['Track', 's2d1', 2]] },
  grusk: { name: 'Grusk', role: 'Bridge troll', color: '#7f9a8c', powers: ['regrow', 'toll'], major: 'bridgeBreaker',
    basics: [['Big Fist', 's3', 6], ['Throw Rock', 's2', 5], ['Stone Belly', 'w2', 4], ['Eat Something', 'm2', 2], ['Stomp Stomp', 's1a1', 3]] },
  sorrel: { name: 'Lady Sorrel', role: 'Vampire', color: '#c33a55', powers: ['longSip', 'nightSwarm'], major: 'crimson',
    basics: [['Fine Rapier', 's2w1', 6], ['Cold Hands', 's1m1', 5], ['Velvet Step', 'w1a1', 3], ['Ruinous Waltz', 's3', 4], ['Old Letters', 'd2', 2]] },
  mossback: { name: 'Mother Mossback', role: 'Swamp witch', color: '#9bb04a', powers: ['hex', 'bitterBrew'], major: 'bog',
    basics: [['Thrown Toad', 's2m1', 6], ['Crooked Stick', 's2', 4], ['Mud Bath', 'w2m1', 4], ['Stir the Pot', 's1a1', 4], ['Dried Herbs', 'm1d1', 2]] },
  clatter: { name: 'Clatter', role: 'Bone piper', color: '#d8d0b0', powers: ['unfinishedTune', 'graveSong'], major: 'encore',
    basics: [['Rib Jab', 's2', 6], ['Shrill Note', 's3', 4], ['Double Time', 's1a1', 5], ['Rattle Guard', 'w2', 3], ['Hum a Bar', 's1d1', 2]] },
  ferrum: { name: 'Ferrum', role: 'Clockwork guard', color: '#c07a45', powers: ['overwind', 'ram'], major: 'fullSteam',
    basics: [['Piston Punch', 's2', 6], ['Plate Up', 'w2', 4], ['Gear Bash', 's2w1', 4], ['Hammer Arm', 's3', 3], ['Fresh Oil', 'd2', 3]] },
  gloam: { name: 'Gloam', role: 'Living shadow', color: '#9a7bd0', powers: ['snuff', 'tradePlaces'], major: 'lightsOut',
    basics: [['Cold Touch', 's2', 6], ['Long Reach', 's3', 4], ['Flicker', 's1a1', 5], ['Thin Out', 'w3', 3], ['Listen', 'd2', 2]] },
  juniper: { name: 'Juniper Fuse', role: 'Bomb maker', color: '#ee7fa6', powers: ['shortFuse', 'scatterShot'], major: 'chainReaction',
    basics: [['Lit Match', 's2', 6], ['Loud Bang', 's3', 5], ['Spare Sparks', 's2a1', 4], ['Blast Apron', 'w3', 3], ['Rummage', 'd2', 2]] },
  zahra: { name: 'Zahra Sunsand', role: 'Falconer', color: '#3fc4b4', powers: ['falconDive', 'mirage'], major: 'sandstorm',
    basics: [['Curved Blade', 's2', 6], ['Noon Sun', 's3', 5], ['Swift Wing', 's1a1', 4], ['Dune Wall', 'w3', 3], ['Sharp Eyes', 's1d1', 2]] },
  hob: { name: 'Hob Kettleblack', role: 'Dungeon cook', color: '#63b365', powers: ['secondHelping', 'fullBelly'], major: 'grandFeast',
    basics: [['Rolling Pin', 's2', 6], ['Cast Iron Pan', 's2w1', 5], ['Chop Chop', 's1a1', 4], ['Hot Soup', 'm2', 3], ['Pantry Raid', 'd2', 2]] },
  hild: { name: 'Hild Rimewarden', role: 'Frost keeper', color: '#9fd8ee', powers: ['shatter', 'coldSnap'], major: 'longWinter',
    basics: [['Icicle', 's2', 6], ['Glacier Fist', 's3', 5], ['Snow Drift', 'w2', 4], ['Sleet', 's2a1', 3], ['Still Water', 'm1d1', 2]] },
  pike: { name: 'Captain Pike', role: 'Drowned captain', color: '#4f86b4', powers: ['undertow', 'risingTide'], major: 'downWithTheShip',
    basics: [['Boat Hook', 's2w1', 6], ['Broadside', 's3', 5], ['Hoist and Haul', 's1a1', 4], ['Barnacle Coat', 'w2', 3], ['Old Charts', 'd2', 2]] },
  nub: { name: 'Nub and Nettle', role: 'Two goblins, one coat', color: '#cf6fc4', powers: ['bothHitIt', 'swapSeats'], major: 'outOfTheCoat',
    basics: [['Ankle Bite', 's2w1', 6], ['Borrowed Sword', 's3', 4], ['Your Turn, My Turn', 's1a1', 5], ['Thick Coat', 'w3', 3], ['Deep Pockets', 'd2', 2]] },
};

// Log lines are a template plus values (h and t are hero ids, c a card name, x a number), so each page can show its own language.
const say = (g, text, values) => { g.log.push({ n: ++g.logN, text, ...values }); if (g.log.length > 40) g.log.shift(); };
const pickOne = list => list[Math.floor(Math.random() * list.length)];
export const enemies = (g, me) => g.players.map((_, i) => g.players[(me.seat + i) % g.players.length]).filter(p => p !== me && p.alive);
export const majorReady = p => p.alive && !p.majorUsed && p.fury >= FURY && !MAJORS[HEROES[p.hero].major].auto;
/** Whose decision the game is waiting for. */
export const actor = g => g.over ? -1 : g.pending.length ? g.pending[0] : g.turn;

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function draw(g, p, n) {
  while (n-- > 0 && p.alive) {
    if (!p.deck.length) p.deck = shuffle(p.discard.splice(0));
    if (!p.deck.length) return;
    p.hand.push(p.deck.pop());
  }
}

const mend = (p, n) => { if (p.alive) p.life = Math.min(MAX_LIFE, p.life + n); };
const gainFury = (p, n) => { if (!p.majorUsed) p.fury = Math.min(FURY, p.fury + n); };
const clearMarksBy = (g, p) => g.players.forEach(q => { if (q.fx.mark === p.seat) delete q.fx.mark; });

function announceMajor(g, p) {
  p.majorUsed = true;
  p.fury = 0;
  g.major = { n: (g.major?.n ?? 0) + 1, hero: p.hero };
  say(g, '{h} unleashes {c}!', { h: p.hero, c: MAJORS[HEROES[p.hero].major].name });
}

/** Life loss that ignores ward. Returns the life actually lost. */
function lose(g, p, n) {
  if (g.over || !p.alive || n <= 0) return 0;
  n = Math.min(n, p.fx.tune ? p.life - 1 : p.life);
  if (!n) return 0;
  p.life -= n;
  gainFury(p, n);
  say(g, '{h} loses {x} life.', { h: p.hero, x: n });
  if (p.life > 0) return n;
  if (p.hero === 'clatter' && !p.majorUsed && p.fury >= FURY) {
    announceMajor(g, p);
    p.life = 4;
    return n;
  }
  p.alive = false;
  p.ward = 0;
  p.fx = {};
  p.discard.push(...p.hand.splice(0));
  clearMarksBy(g, p);
  say(g, '{h} falls.', { h: p.hero });
  const left = g.players.filter(q => q.alive);
  if (left.length === 1) {
    g.over = true;
    g.winner = left[0].seat;
    g.pending = [];
    say(g, '{h} is the last one standing.', { h: left[0].hero });
  }
  return n;
}

function discardRandom(g, p) {
  if (!p.hand.length) return;
  const [card] = p.hand.splice(Math.floor(Math.random() * p.hand.length), 1);
  p.discard.push(card);
  say(g, '{h} discards {c}.', { h: p.hero, c: CARDS[card].name });
}

/** One hit. Returns the life the target lost. */
function strike(g, me, t, n, pierce = false) {
  if (g.over || !me.alive || !t.alive || n <= 0) return 0;
  g.struck = true;
  if (g.hexed) { say(g, "The hex swallows {h}'s strike.", { h: me.hero }); return 0; }
  if (t.fx.smoke) { delete t.fx.smoke; say(g, "The strike passes through {h}'s smoke.", { h: t.hero }); return 0; }
  n += (me.fx.wolf ? 1 : 0) + (t.fx.mark === undefined ? 0 : 1);
  const blocked = pierce ? 0 : Math.min(t.ward, n);
  t.ward -= blocked;
  if (blocked) say(g, "{h}'s ward blocks {x}.", { h: t.hero, x: blocked });
  gainFury(me, n);
  const lost = lose(g, t, n - blocked);
  if (t.fx.vow) lose(g, me, 1);
  return lost;
}

const strikeAll = (g, me, n) => enemies(g, me).map(e => strike(g, me, e, n));

export const POWERS = {
  bloodPrice: { name: 'Blood Price', text: 'Lose 2 life, then strike 5.', target: true,
    run(g, me, t) { lose(g, me, 2); strike(g, me, t, 5); } },
  lastStand: { name: 'Last Stand', text: 'Strike for half your missing life, rounded up.', target: true,
    run(g, me, t) { strike(g, me, t, Math.ceil((MAX_LIFE - me.life) / 2)); } },
  ironVow: { name: 'Iron Vow', text: 'Gain 1 ward. Until your next turn, anyone who hits you loses 1 life.',
    run(g, me) { me.ward += 1; me.fx.vow = 1; } },
  dawnBell: { name: 'Dawn Bell', text: 'Mend 2. The torch gains 2.',
    run(g, me) { mend(me, 2); g.torch += 2; } },
  cutpurse: { name: 'Cutpurse', text: "Steal a random card from an enemy's hand. Play again.", target: true,
    run(g, me, t) { if (t.hand.length) me.hand.push(...t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)); g.plays++; } },
  smokeStep: { name: 'Smoke Step', text: 'The next hit on you misses. Play again.',
    run(g, me) { me.fx.smoke = 1; g.plays++; } },
  forkedSpark: { name: 'Forked Spark', text: 'Strike 2 on one enemy and 1 on each other enemy.', target: true,
    run(g, me, t) { for (const e of enemies(g, me)) strike(g, me, e, e === t ? 2 : 1); } },
  echo: { name: 'Echo', text: 'Repeat the last basic card you played. If there is none, draw 2.',
    run(g, me, t) { me.last === null ? draw(g, me, 2) : basic(g, me, t, CARDS[me.last]); } },
  wolfShape: { name: 'Wolf Shape', text: 'Strike 1. Until you take Stag Shape, your strikes deal 1 more.', target: true,
    run(g, me, t) { me.fx.wolf = 1; if (!me.majorUsed) delete me.fx.stag; strike(g, me, t, 1); } },
  stagShape: { name: 'Stag Shape', text: 'Gain 2 ward. Until you take Wolf Shape, gain 1 ward at the start of each turn.',
    run(g, me) { me.fx.stag = 1; if (!me.majorUsed) delete me.fx.wolf; me.ward += 2; } },
  marked: { name: 'Marked', text: 'Until your next turn, every hit on the target deals 1 more. Play again.', target: true,
    run(g, me, t) { t.fx.mark = me.seat; g.plays++; } },
  snare: { name: 'Snare', text: 'Strike 2. The target does not draw next turn.', target: true,
    run(g, me, t) { strike(g, me, t, 2); if (t.alive) t.fx.noDraw = 1; } },
  regrow: { name: 'Regrow', text: 'Gain 1 ward. Mend 1 at the start of your next 3 turns.',
    run(g, me) { me.ward += 1; me.fx.regrow = 3; } },
  toll: { name: 'Pay the Toll', text: 'Each enemy discards a card or loses 1 life. Play again.',
    run(g, me) { g.plays++; for (const e of enemies(g, me)) e.hand.length ? g.pending.push(e.seat) : lose(g, e, 1); } },
  longSip: { name: 'Long Sip', text: 'Strike 2. Mend 2.', target: true,
    run(g, me, t) { strike(g, me, t, 2); mend(me, 2); } },
  nightSwarm: { name: 'Night Swarm', text: 'Strike every enemy for 1. Draw 1.',
    run(g, me) { strikeAll(g, me, 1); draw(g, me, 1); } },
  hex: { name: 'Hex', text: "The target's next strike card does no damage. Play again.", target: true,
    run(g, me, t) { t.fx.hex = 1; g.plays++; } },
  bitterBrew: { name: 'Bitter Brew', text: 'Move 2 life from the healthiest enemy to you.',
    run(g, me) { const t = enemies(g, me).reduce((a, b) => b.life > a.life ? b : a); mend(me, lose(g, t, 2)); } },
  unfinishedTune: { name: 'Unfinished Tune', text: 'You cannot drop below 1 life until your next turn. Draw 1.',
    run(g, me) { me.fx.tune = 1; draw(g, me, 1); } },
  graveSong: { name: 'Grave Song', text: 'Play a basic card from any discard pile. If there is none, draw 2.', pick: true,
    run(g, me, t, pick) {
      if (pick === undefined) return draw(g, me, 2);
      const pile = g.players.find(p => p.discard.includes(pick)).discard;
      pile.splice(pile.indexOf(pick), 1);
      say(g, 'The song calls up {c}.', { c: CARDS[pick].name });
      basic(g, me, t, CARDS[pick]);
      me.discard.push(pick);
    } },
  overwind: { name: 'Overwind', text: 'Play 2 more cards. Skip your next draw.',
    run(g, me) { g.plays += 2; me.fx.noDraw = 1; } },
  ram: { name: 'Ram', text: 'Gain 1 ward, then strike for your ward total.', target: true,
    run(g, me, t) { me.ward++; strike(g, me, t, me.ward); } },
  snuff: { name: 'Snuff', text: 'The torch loses 2. Strike 2, or 4 if the torch is out.', target: true,
    run(g, me, t) { g.torch = Math.max(0, g.torch - 2); strike(g, me, t, g.torch ? 2 : 4); } },
  tradePlaces: { name: 'Trade Places', text: 'Swap ward with an enemy. Play again.', target: true,
    run(g, me, t) { [me.ward, t.ward] = [t.ward, me.ward]; g.plays++; } },
  shortFuse: { name: 'Short Fuse', text: 'Stick a bomb on an enemy. They lose 3 life at the start of their next turn. Play again.', target: true,
    run(g, me, t) { t.fx.bomb = 3; g.plays++; } },
  scatterShot: { name: 'Scatter Shot', text: 'Strike every enemy for 2.',
    run(g, me) { strikeAll(g, me, 2); } },
  falconDive: { name: 'Falcon Dive', text: 'Strike 2, ignoring ward. Play again.', target: true,
    run(g, me, t) { strike(g, me, t, 2, true); g.plays++; } },
  mirage: { name: 'Mirage', text: 'Gain 1 ward, plus 1 for each enemy. Draw 1.',
    run(g, me) { me.ward += 1 + enemies(g, me).length; draw(g, me, 1); } },
  secondHelping: { name: 'Second Helping', text: 'Mend 1 for each card left in your hand, up to 4.',
    run(g, me) { mend(me, Math.min(4, me.hand.length)); } },
  fullBelly: { name: 'Full Belly', text: 'Strike for a third of your life, rounded up.', target: true,
    run(g, me, t) { strike(g, me, t, Math.ceil(me.life / 3)); } },
  shatter: { name: 'Shatter', text: "Destroy an enemy's ward. Strike 2, plus 1 for every 2 ward destroyed.", target: true,
    run(g, me, t) { const broken = t.ward; t.ward = 0; strike(g, me, t, 2 + Math.floor(broken / 2)); } },
  coldSnap: { name: 'Cold Snap', text: 'Strike 2. The target can play only one card on their next turn.', target: true,
    run(g, me, t) { strike(g, me, t, 2); if (t.alive) t.fx.frozen = 1; } },
  undertow: { name: 'Undertow', text: 'Strike 2. The target discards a random card.', target: true,
    run(g, me, t) { strike(g, me, t, 2); discardRandom(g, t); } },
  risingTide: { name: 'Rising Tide', text: 'Strike 2, plus 1 for every 4 cards in your discard pile, up to 5.', target: true,
    run(g, me, t) { strike(g, me, t, Math.min(5, 2 + Math.floor(me.discard.length / 4))); } },
  bothHitIt: { name: 'Both Hit It', text: 'Strike 2, twice.', target: true,
    run(g, me, t) { strike(g, me, t, 2); strike(g, me, t, 2); } },
  swapSeats: { name: 'Swap Seats', text: 'Discard your hand, then draw that many cards plus 1. Play again.',
    run(g, me) { const n = me.hand.length; me.discard.push(...me.hand.splice(0)); draw(g, me, n + 1); g.plays++; } },
};

export const MAJORS = {
  cinders: { name: 'Pit of Cinders', text: 'Strike every enemy for 3. Lose 1 life for each enemy.',
    run(g, me) { lose(g, me, strikeAll(g, me, 3).length); } },
  oath: { name: 'Oath Unbroken', text: 'Mend 4. Gain 4 ward.',
    run(g, me) { mend(me, 4); me.ward += 4; } },
  bigScore: { name: 'The Big Score', text: "Take a random card from every enemy's hand, then play one of them.",
    run(g, me) {
      const loot = enemies(g, me).filter(e => e.hand.length).map(e => e.hand.splice(Math.floor(Math.random() * e.hand.length), 1)[0]);
      if (!loot.length) return;
      me.hand.push(...loot);
      g.only = loot;
      g.plays++;
    } },
  stormfall: { name: 'Stormfall', text: 'Six sparks of 1 damage hit random enemies and ignore ward.',
    run(g, me) { for (let i = 0; i < 6 && !g.over && me.alive; i++) strike(g, me, pickOne(enemies(g, me)), 1, true); } },
  wildHeart: { name: 'Heart of the Wild', text: 'Wolf Shape and Stag Shape are both active for the rest of the match. Play again.',
    run(g, me) { me.fx.wolf = me.fx.stag = 1; g.plays++; } },
  arrow: { name: 'One Perfect Arrow', text: 'Strike one enemy for 5, ignoring ward.', target: true,
    run(g, me, t) { strike(g, me, t, 5, true); } },
  bridgeBreaker: { name: 'Bridge Breaker', text: 'Destroy all enemy ward, then strike every enemy for 2.',
    run(g, me) { for (const e of enemies(g, me)) e.ward = 0; strikeAll(g, me, 2); } },
  crimson: { name: 'Crimson Hour', text: 'Strike every enemy for 2. Mend 1 for each one hurt.',
    run(g, me) { mend(me, strikeAll(g, me, 2).filter(Boolean).length); } },
  bog: { name: 'The Bog Remembers', text: 'Every enemy loses 1 life at the start of their next 3 turns.',
    run(g, me) { for (const e of enemies(g, me)) e.fx.bog = 3; } },
  encore: { name: 'Encore of the Dead', text: 'When your Fury is full and you would fall, return at 4 life instead. This happens by itself.', auto: true },
  fullSteam: { name: 'Full Steam', text: 'Gain 3 ward, then strike one enemy for your ward total.', target: true,
    run(g, me, t) { me.ward += 3; strike(g, me, t, me.ward); } },
  lightsOut: { name: 'Lights Out', text: 'Put out the torch. Strike every enemy for 2.',
    run(g, me) { g.torch = 0; strikeAll(g, me, 2); } },
  chainReaction: { name: 'Chain Reaction', text: 'Every enemy loses 2 life, or 4 if they carry a bomb. The bombs are used up.',
    run(g, me) { for (const e of enemies(g, me)) { const n = e.fx.bomb ? 4 : 2; delete e.fx.bomb; lose(g, e, n); } } },
  sandstorm: { name: 'Sandstorm', text: 'Strike every enemy for 1. Each discards a random card and skips their next draw.',
    run(g, me) { for (const e of enemies(g, me)) { strike(g, me, e, 1); if (e.alive) { discardRandom(g, e); e.fx.noDraw = 1; } } } },
  grandFeast: { name: 'The Grand Feast', text: 'Mend 5. Draw 3.',
    run(g, me) { mend(me, 5); draw(g, me, 3); } },
  longWinter: { name: 'The Long Winter', text: 'Gain 2 ward. Strike every enemy for 2. They can play only one card on their next turn.',
    run(g, me) { me.ward += 2; strikeAll(g, me, 2); for (const e of enemies(g, me)) e.fx.frozen = 1; } },
  downWithTheShip: { name: 'Down With the Ship', text: 'Every enemy loses 3 life. Then you lose 2 life.',
    run(g, me) { for (const e of enemies(g, me)) lose(g, e, 3); lose(g, me, 2); } },
  outOfTheCoat: { name: 'Out of the Coat', text: 'Draw 2. Play 3 more cards.',
    run(g, me) { draw(g, me, 2); g.plays += 3; } },
};

/** Every physical card, indexed by its id. */
export const CARDS = Object.entries(HEROES).flatMap(([hero, h]) => [
  ...h.basics.flatMap(([name, code, copies]) => {
    const card = { hero, name };
    for (const [, key, n] of code.matchAll(/([swmda])(\d)/g)) card[key] = +n;
    return Array(copies).fill(card);
  }),
  ...h.powers.flatMap(power => Array(2).fill({ hero, name: POWERS[power].name, power })),
]);

function basic(g, me, t, c) {
  if (c.s) strike(g, me, t, c.s);
  if (!me.alive) return;
  if (c.w) me.ward += c.w;
  if (c.m) mend(me, c.m);
  if (c.d) draw(g, me, c.d);
  if (c.a) g.plays += c.a;
}

/** Basic cards that Grave Song can call up. */
export const graveCards = g => g.players.flatMap(p => p.discard).filter(id => !CARDS[id].power);

export function needsTarget(me, id, pick) {
  const c = CARDS[id];
  if (c.power === 'echo') return me.last !== null && !!CARDS[me.last].s;
  if (c.power === 'graveSong') return pick !== undefined && !!CARDS[pick].s;
  return c.power ? !!POWERS[c.power].target : !!c.s;
}

export function newGame(heroes) {
  const g = { players: [], turn: 0, plays: 0, torch: TORCH, round: 1, pending: [], only: null, over: false, winner: null, major: null, log: [], logN: 0 };
  g.players = heroes.map((hero, seat) => ({
    seat, hero, life: MAX_LIFE, ward: 0, fury: 0, majorUsed: false, alive: true, fx: {}, last: null, hand: [], discard: [],
    deck: shuffle(CARDS.flatMap((c, id) => c.hero === hero ? id : [])),
  }));
  for (const p of g.players) draw(g, p, HAND);
  g.turn = Math.floor(Math.random() * heroes.length);
  startTurn(g);
  return g;
}

function startTurn(g) {
  const p = g.players[g.turn];
  g.plays = 1;
  g.only = null;
  delete p.fx.vow;
  delete p.fx.tune;
  clearMarksBy(g, p);
  if (p.fx.regrow) { mend(p, 1); if (!--p.fx.regrow) delete p.fx.regrow; }
  if (p.fx.stag) p.ward++;
  if (p.fx.bomb) { const n = p.fx.bomb; delete p.fx.bomb; lose(g, p, n); }
  if (p.fx.bog) { if (!--p.fx.bog) delete p.fx.bog; lose(g, p, 1); }
  if (!g.torch) lose(g, p, 1);
  if (p.fx.noDraw) delete p.fx.noDraw; else draw(g, p, 1);
  settle(g);
}

function settle(g) {
  const p = g.players[g.turn];
  if (g.over || g.pending.length) return;
  if (p.alive && g.plays > 0 && (p.hand.length || majorReady(p))) return;
  delete p.fx.frozen;
  const next = enemies(g, p)[0].seat;
  if (next < g.turn) {
    g.round++;
    if (g.torch && !--g.torch) say(g, 'The torch goes out. The dark takes 1 life each turn.');
  }
  g.turn = next;
  startTurn(g);
}

export class Illegal extends Error {}
const need = (ok, why) => { if (!ok) throw new Illegal(why); };

function aim(g, me, needed, target) {
  if (!needed) return undefined;
  const foes = enemies(g, me);
  if (foes.length === 1) return foes[0];
  const t = foes.find(e => e.seat === target);
  need(t, 'Choose an enemy.');
  return t;
}

/** The only way to change a game. Throws Illegal, with nothing changed, if the move is not allowed. */
export function apply(g, seat, move) {
  need(!g.over, 'The match is over.');
  need(actor(g) === seat, 'It is not your turn.');
  const me = g.players[seat];

  if (g.pending.length) {
    need(move.type === 'toll', 'Pay the toll first.');
    const at = me.hand.indexOf(move.card);
    need(move.card === null || at >= 0, 'That card is not in your hand.');
    g.pending.shift();
    if (move.card === null) lose(g, me, 1);
    else { me.discard.push(...me.hand.splice(at, 1)); say(g, '{h} discards {c}.', { h: me.hero, c: CARDS[move.card].name }); }
    return settle(g);
  }
  if (move.type === 'end') { g.plays = 0; return settle(g); }

  let run;
  if (move.type === 'play') {
    const at = me.hand.indexOf(move.card);
    need(at >= 0, 'That card is not in your hand.');
    need(!g.only || g.only.includes(move.card), 'Play one of the stolen cards.');
    const c = CARDS[move.card];
    let pick;
    if (c.power === 'graveSong' && graveCards(g).length) {
      need(graveCards(g).includes(move.pick), 'Choose a card from a discard pile.');
      pick = move.pick;
    }
    const t = aim(g, me, needsTarget(me, move.card, pick), move.target);
    run = () => {
      me.hand.splice(at, 1);
      say(g, t ? '{h} plays {c} on {t}.' : '{h} plays {c}.', { h: me.hero, c: c.name, t: t?.hero });
      c.power ? POWERS[c.power].run(g, me, t, pick) : basic(g, me, t, c);
      if (!c.power) me.last = move.card;
      me.discard.push(move.card);
    };
  } else {
    need(move.type === 'major', 'Unknown move.');
    need(majorReady(me), 'Your major power is not ready.');
    const major = MAJORS[HEROES[me.hero].major];
    const t = aim(g, me, major.target, move.target);
    run = () => { announceMajor(g, me); major.run(g, me, t); };
  }
  g.plays--;
  g.only = null;
  g.hexed = !!me.fx.hex;
  g.struck = false;
  run();
  if (g.struck) delete me.fx.hex;
  if (me.fx.frozen) g.plays = 0;
  settle(g);
}

/** What one seat may see: everyone's piles, but only their own hand. */
export function view(g, seat) {
  const { players, hexed, struck, only, ...open } = g;
  return { ...open, only: seat === g.turn ? only : null, actor: actor(g),
    players: players.map(({ hand, deck, ...p }) => ({ ...p, handN: hand.length, deckN: deck.length, hand: p.seat === seat ? hand : null })) };
}

/* Computer player: try each legal move on a copy and keep the one that leaves the best position. */
function moves(g, seat) {
  const me = g.players[seat];
  const unique = ids => [...new Map(ids.map(id => [CARDS[id], id])).values()];
  if (g.pending.length) return [null, ...unique(me.hand)].map(card => ({ type: 'toll', card }));
  const targets = needed => needed ? enemies(g, me).map(e => e.seat) : [undefined];
  const list = [{ type: 'end' }];
  for (const card of unique(g.only ?? me.hand))
    for (const pick of CARDS[card].power === 'graveSong' && graveCards(g).length ? unique(graveCards(g)) : [undefined])
      for (const target of targets(needsTarget(me, card, pick))) list.push({ type: 'play', card, pick, target });
  if (majorReady(me)) for (const target of targets(MAJORS[HEROES[me.hero].major].target)) list.push({ type: 'major', target });
  return list;
}

function worth(p) {
  if (!p.alive) return -5;
  const { wolf, stag, smoke, vow, tune, regrow, hex, mark, noDraw, bog, bomb, frozen } = p.fx;
  return p.life - Math.max(0, 4 - p.life) * 0.7 + p.ward * 0.8 + p.hand.length * 0.7 + p.fury * 0.15 - (p.majorUsed ? 2.5 : 0)
    + (wolf ? 2.5 : 0) + (stag ? 2 : 0) + (smoke ? 1.7 : 0) + (vow ? 1 : 0) + (tune ? (p.life < 5 ? 3 : 0.3) : 0) + (regrow ?? 0) * 0.8
    - (hex ? 1.8 : 0) - (mark === undefined ? 0 : 1.3) - (noDraw ? 0.7 : 0) - (bog ?? 0) - (bomb ?? 0) * 0.9 - (frozen ? 0.8 : 0);
}

export function bot(g, seat) {
  let best, bestScore = -Infinity;
  for (const move of moves(g, seat)) {
    const c = structuredClone({ ...g, log: [] });
    apply(c, seat, move);
    const foes = c.players.filter(p => p.seat !== seat);
    let score = worth(c.players[seat]) - foes.reduce((sum, p) => sum + worth(p), 0) / Math.sqrt(foes.length) + Math.random() * 0.3;
    if (c.over) score += c.winner === seat ? 1000 : -1000;
    else if (c.turn === seat) score += 1.5;
    if (score > bestScore) [best, bestScore] = [move, score];
  }
  return best;
}

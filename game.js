// Last Torch rules. No network or page code: the server runs this, and the page imports the card data.
export const MAX_LIFE = 12, HAND = 3, REFILL = 5, FURY = 8, SEATS = 12, MAX_WARD = 5, MAX_PLAYS = 8;
/** Bigger tables start with a shorter torch, so nobody waits all evening. */
export const torchFor = players => players <= 4 ? 10 : Math.max(5, 14 - players);

// Basic cards: [name, effects, copies]. s = strike, w = ward, m = mend, d = draw, a = play again.
export const HEROES = {
  brakka: { name: 'Abu Jamra', role: 'Pit fighter', color: '#e2622b', powers: ['bloodPrice', 'lastStand', 'boilingPoint'], major: 'cinders',
    basics: [['Pit Swing', 's3', 2], ['Skull Knock', 's2w1', 4], ['Hot Temper', 's1a1', 4], ['Scarred Hide', 'w3', 5], ['Spit Coals', 's1d1', 3]] },
  oswin: { name: 'Sir Saleeg', role: 'Oathkeeper', color: '#d9b64a', powers: ['ironVow', 'dawnBell', 'royalOrder'], major: 'oath',
    basics: [['Measured Cut', 's3', 4], ['Shield Rush', 's2', 5], ['Hold the Door', 'w2', 2], ['Quiet Prayer', 's1d1', 3], ['Rally', 's2a1', 4]] },
  wren: { name: 'Latoosh', role: 'Thief', color: '#5fa88f', powers: ['cutpurse', 'smokeStep', 'findersKeepers'], major: 'bigScore',
    basics: [['Quick Knife', 's2a1', 5], ['Back Alley', 's3', 5], ['Case the Room', 'd2', 3], ['Duck Under', 'w2a1', 2], ['Rusty Hook', 's2w1', 3]] },
  maelis: { name: 'Khala Raadiya', role: 'Stormcaller', color: '#6f8df0', powers: ['forkedSpark', 'echo', 'eyeOfStorm'], major: 'stormfall',
    basics: [['Static Lash', 's3', 4], ['Thunderclap', 's2w1', 4], ['Read the Sky', 'm1d1', 3], ['Tailwind', 's1a1', 4], ['Wall of Rain', 'w3', 3]] },
  tobin: { name: 'Abu Wajhain', role: 'Shapeshifter', color: '#8aa653', powers: ['wolfShape', 'stagShape', 'twoFaces'], major: 'wildHeart',
    basics: [['Claw', 's2w1', 4], ['Snap and Circle', 's1a1', 4], ['Bark Skin', 'w2', 2], ['Chew the Root', 'm1', 3], ['Pounce', 's3', 5]] },
  ilka: { name: 'Um Nishan', role: 'Hunter', color: '#c98a4b', powers: ['marked', 'snare', 'clearShot'], major: 'arrow',
    basics: [['Loose', 's2', 4], ['Heavy Draw', 's2w1', 4], ['Nock Again', 's1a1', 4], ['Take Cover', 'w3', 4], ['Track', 's1d1', 2]] },
  grusk: { name: 'Abu Kubri', role: 'Bridge troll', color: '#7f9a8c', powers: ['regrow', 'toll', 'chewTheWall'], major: 'bridgeBreaker',
    basics: [['Big Fist', 's3', 5], ['Throw Rock', 's3', 5], ['Stone Belly', 'w2', 3], ['Eat Something', 'w1m2', 2], ['Stomp Stomp', 's1a1', 3]] },
  sorrel: { name: 'Sitt Namoosa', role: 'Vampire', color: '#c33a55', powers: ['longSip', 'nightSwarm', 'bloodTrade'], major: 'crimson',
    basics: [['Fine Rapier', 's2w1', 4], ['Cold Hands', 's2m1', 5], ['Velvet Step', 'w2a1', 3], ['Ruinous Waltz', 's3', 4], ['Old Letters', 'm1d2', 2]] },
  mossback: { name: 'Khala Tuhluba', role: 'Swamp witch', color: '#9bb04a', powers: ['hex', 'bitterBrew', 'swampFever'], major: 'bog',
    basics: [['Thrown Toad', 's2m1', 6], ['Crooked Stick', 's3', 4], ['Mud Bath', 'w2m1', 4], ['Stir the Pot', 's2a1', 2], ['Dried Herbs', 'm2d1', 2]] },
  clatter: { name: 'Amm Adma', role: 'Bone piper', color: '#d8d0b0', powers: ['unfinishedTune', 'graveSong', 'oldBones'], major: 'encore',
    basics: [['Rib Jab', 's2', 7], ['Shrill Note', 's3', 4], ['Double Time', 's2a1', 3], ['Rattle Guard', 'w3', 2], ['Hum a Bar', 'm1d1', 2]] },
  ferrum: { name: 'Samoola', role: 'Clockwork guard', color: '#c07a45', powers: ['overwind', 'ram', 'countTheBolts'], major: 'fullSteam',
    basics: [['Piston Punch', 's3', 5], ['Plate Up', 'w3', 3], ['Gear Bash', 's2w2', 3], ['Hammer Arm', 's3', 4], ['Fresh Oil', 'w1d2', 3]] },
  gloam: { name: 'Taffi Annoor', role: 'Living shadow', color: '#9a7bd0', powers: ['snuff', 'tradePlaces', 'wrongPockets'], major: 'lightsOut',
    basics: [['Cold Touch', 's3', 4], ['Long Reach', 's3', 4], ['Flicker', 's1a1', 5], ['Thin Out', 'w2m1', 3], ['Listen', 'm1d2', 2]] },
  juniper: { name: 'Sitt Taratee', role: 'Bomb maker', color: '#ee7fa6', powers: ['shortFuse', 'scatterShot', 'everythingGoes'], major: 'chainReaction',
    basics: [['Lit Match', 's2', 4], ['Loud Bang', 's3', 4], ['Spare Sparks', 's2a1', 4], ['Blast Apron', 'w3', 4], ['Rummage', 'w1d2', 2]] },
  zahra: { name: 'Um Ghubar', role: 'Falconer', color: '#3fc4b4', powers: ['falconDive', 'mirage', 'whirlwind'], major: 'sandstorm',
    basics: [['Curved Blade', 's3', 3], ['Noon Sun', 's3', 5], ['Swift Wing', 's2a1', 4], ['Dune Wall', 'w3', 4], ['Sharp Eyes', 's1d1', 2]] },
  hob: { name: 'Amm Mutabbag', role: 'Dungeon cook', color: '#63b365', powers: ['secondHelping', 'fullBelly', 'freeRefills'], major: 'grandFeast',
    basics: [['Rolling Pin', 's2', 4], ['Cast Iron Pan', 's1w2', 5], ['Chop Chop', 's2a1', 4], ['Hot Soup', 'm1', 3], ['Pantry Raid', 'd2', 2]] },
  hild: { name: 'Um Mukayyif', role: 'Frost keeper', color: '#9fd8ee', powers: ['shatter', 'coldSnap', 'fullBlast'], major: 'longWinter',
    basics: [['Icicle', 's2', 4], ['Glacier Fist', 's3', 5], ['Snow Drift', 'w3', 4], ['Sleet', 's2a1', 3], ['Still Water', 'm2d1', 2]] },
  pike: { name: 'Captain Najil', role: 'Drowned captain', color: '#4f86b4', powers: ['undertow', 'risingTide', 'allCannons'], major: 'downWithTheShip',
    basics: [['Boat Hook', 's2w1', 5], ['Broadside', 's3', 4], ['Hoist and Haul', 's2a1', 3], ['Barnacle Coat', 'w3', 4], ['Old Charts', 'd2', 2]] },
  nub: { name: 'Fasoon and Nitfa', role: 'Two goblins, one coat', color: '#cf6fc4', powers: ['bothHitIt', 'swapSeats', 'copycat'], major: 'outOfTheCoat',
    basics: [['Ankle Bite', 's2w1', 4], ['Borrowed Sword', 's2w2', 4], ['Your Turn, My Turn', 's1a1', 5], ['Thick Coat', 'w3', 3], ['Deep Pockets', 'd2', 2]] },
};

/** Life the dark takes at the start of each turn once the torch is out. */
export const darkCost = g => 1 + Math.floor(g.dark / 3);
// Log lines are a template plus values (h and t are hero ids, c a card name, x a number), so each page can show its own language.
const say = (g, text, values) => { g.log.push({ n: ++g.logN, text, ...values }); if (g.log.length > 120) g.log.shift(); };
const pickOne = list => list[Math.floor(Math.random() * list.length)];
export const enemies = (g, me) => g.players.map((_, i) => g.players[(me.seat + i) % g.players.length]).filter(p => p !== me && p.alive);
export const majorReady = p => p.alive && !p.majorUsed && p.fury >= FURY && !MAJORS[HEROES[p.hero].major].auto;
/** Group powers reach the next 3 enemies in turn order, however big the table is. */
const near = (g, me) => enemies(g, me).slice(0, 3);
/** Whose decision the game is waiting for. */
export const actor = g => g.over ? -1 : g.pending.length ? g.pending[0] : g.turn;

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function draw(g, p, n, quiet = false) {
  let got = 0;
  for (; got < n && p.alive; got++) {
    if (!p.deck.length) p.deck = shuffle(p.discard.splice(0));
    if (!p.deck.length) break;
    p.hand.push(p.deck.pop());
  }
  if (got && !quiet) say(g, '{h} draws {x}.', { h: p.hero, x: got });
}

function mend(g, p, n) {
  const healed = Math.min(MAX_LIFE - p.life, n);
  if (!p.alive || healed <= 0) return;
  p.life += healed;
  say(g, '{h} mends {x}.', { h: p.hero, x: healed });
}
function guard(g, p, n) {
  n = Math.min(n, MAX_WARD - p.ward);
  if (n <= 0) return;
  p.ward += n;
  say(g, '{h} gains {x} ward.', { h: p.hero, x: n });
}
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
  if (t.fx.calm) { say(g, '{h} stands in the calm. The strike does nothing.', { h: t.hero }); return 0; }
  n += (me.fx.wolf ? 1 : 0) + (me.fx.rage ? 1 : 0) + (t.fx.mark === undefined ? 0 : 1);
  const blocked = pierce || me.fx.pierce ? 0 : Math.min(t.ward, n);
  t.ward -= blocked;
  if (blocked) say(g, "{h}'s ward blocks {x}.", { h: t.hero, x: blocked });
  gainFury(me, n);
  const lost = lose(g, t, n - blocked);
  if (t.fx.vow) { delete t.fx.vow; lose(g, me, 2); }
  if (!t.alive && me.alive && !g.over) { // spoils for the final hit, so attacking pays at big tables
    mend(g, me, 4);
    draw(g, me, 2);
  }
  return lost;
}

/** Strike the next 3 enemies. When only one is left, the blow is not spread out, so it lands 1 harder. */
function strikeAll(g, me, n) {
  const foes = near(g, me);
  return foes.map(e => strike(g, me, e, foes.length === 1 ? n + 1 : n));
}

export const POWERS = {
  bloodPrice: { name: 'Blood Price', text: 'Lose 2 life, then strike 5.', target: true,
    run(g, me, t) { lose(g, me, 2); strike(g, me, t, 5); } },
  lastStand: { name: 'Last Stand', text: 'Strike for half your missing life, rounded up.', target: true,
    run(g, me, t) { strike(g, me, t, Math.ceil((MAX_LIFE - me.life) / 2)); } },
  ironVow: { name: 'Iron Vow', text: 'Gain 1 ward. The next enemy to hit you before your next turn loses 2 life.',
    run(g, me) { guard(g, me, 1); me.fx.vow = 1; } },
  dawnBell: { name: 'Dawn Bell', text: 'Mend 2. The torch gains 2.',
    run(g, me) { mend(g, me, 2); g.torch += 2; } },
  cutpurse: { name: 'Cutpurse', text: "Steal a random card from an enemy's hand. Play again.", target: true,
    run(g, me, t) { if (t.hand.length) me.hand.push(...t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)); g.plays++; } },
  smokeStep: { name: 'Smoke Step', text: 'The next hit on you misses. Play again.',
    run(g, me) { me.fx.smoke = 1; g.plays++; } },
  forkedSpark: { name: 'Forked Spark', text: 'Strike 2 on one enemy and 1 on the next 2 others.', target: true,
    run(g, me, t) { for (const e of [t, ...enemies(g, me).filter(e => e !== t).slice(0, 2)]) strike(g, me, e, e === t ? 2 : 1); } },
  echo: { name: 'Echo', text: 'Repeat the last basic card you played. If there is none, draw 2.',
    run(g, me, t) { me.last === null ? draw(g, me, 2) : basic(g, me, t, CARDS[me.last]); } },
  wolfShape: { name: 'Wolf Shape', text: 'Strike 1. Until you take Stag Shape, your strikes deal 1 more.', target: true,
    run(g, me, t) { me.fx.wolf = 1; if (!me.majorUsed) delete me.fx.stag; strike(g, me, t, 1); } },
  stagShape: { name: 'Stag Shape', text: 'Gain 2 ward. Until you take Wolf Shape, gain 1 ward at the start of each turn.',
    run(g, me) { me.fx.stag = 1; if (!me.majorUsed) delete me.fx.wolf; guard(g, me, 2); } },
  marked: { name: 'Marked', text: 'Until your next turn, every hit on the target deals 1 more. Play again.', target: true,
    run(g, me, t) { t.fx.mark = me.seat; g.plays++; } },
  snare: { name: 'Snare', text: 'Strike 2. The target does not draw next turn.', target: true,
    run(g, me, t) { strike(g, me, t, 2); if (t.alive) t.fx.noDraw = 1; } },
  regrow: { name: 'Regrow', text: 'Gain 1 ward. Mend 1 at the start of your next 3 turns.',
    run(g, me) { guard(g, me, 1); me.fx.regrow = 3; } },
  toll: { name: 'Pay the Toll', text: 'The next 3 enemies each discard a card or lose 1 life. Play again.',
    run(g, me) { g.plays++; for (const e of near(g, me)) e.hand.length ? g.pending.push(e.seat) : lose(g, e, 1); } },
  longSip: { name: 'Long Sip', text: 'Strike 2. Mend 2.', target: true,
    run(g, me, t) { strike(g, me, t, 2); mend(g, me, 2); } },
  nightSwarm: { name: 'Night Swarm', text: 'Strike the next 3 enemies for 1. Draw 1.',
    run(g, me) { strikeAll(g, me, 1); draw(g, me, 1); } },
  hex: { name: 'Hex', text: "The target's next strike card does no damage. Play again.", target: true,
    run(g, me, t) { t.fx.hex = 1; g.plays++; } },
  bitterBrew: { name: 'Bitter Brew', text: 'Move 2 life from the healthiest enemy to you.',
    run(g, me) { const t = enemies(g, me).reduce((a, b) => b.life > a.life ? b : a); mend(g, me, lose(g, t, 2)); } },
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
    run(g, me, t) { guard(g, me, 1); strike(g, me, t, me.ward); } },
  snuff: { name: 'Snuff', text: 'The torch loses 2. Strike 2, or 4 if the torch is out.', target: true,
    run(g, me, t) { g.torch = Math.max(0, g.torch - 2); strike(g, me, t, g.torch ? 2 : 4); } },
  tradePlaces: { name: 'Trade Places', text: 'Swap ward with an enemy. Play again.', target: true,
    run(g, me, t) { [me.ward, t.ward] = [t.ward, me.ward]; g.plays++; } },
  shortFuse: { name: 'Short Fuse', text: 'Stick a bomb on an enemy. They lose 3 life at the start of their next turn. Play again.', target: true,
    run(g, me, t) { t.fx.bomb = 3; g.plays++; } },
  scatterShot: { name: 'Scatter Shot', text: 'Strike the next 3 enemies for 2.',
    run(g, me) { strikeAll(g, me, 2); } },
  falconDive: { name: 'Falcon Dive', text: 'Strike 2, ignoring ward. Play again.', target: true,
    run(g, me, t) { strike(g, me, t, 2, true); g.plays++; } },
  mirage: { name: 'Mirage', text: 'Gain 1 ward, plus 1 for each enemy, up to 3. Draw 1.',
    run(g, me) { guard(g, me, 1 + near(g, me).length); draw(g, me, 1); } },
  secondHelping: { name: 'Second Helping', text: 'Mend 1 for each card left in your hand, up to 3.',
    run(g, me) { mend(g, me, Math.min(3, me.hand.length)); } },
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
  boilingPoint: { name: 'Boiling Point', text: 'Your strikes deal 1 more this turn. Play 2 more cards.',
    run(g, me) { me.fx.rage = 1; g.plays += 2; } },
  royalOrder: { name: 'By Royal Order', text: 'Take all the ward an enemy has. Strike 1.', target: true,
    run(g, me, t) { const n = t.ward; t.ward = 0; guard(g, me, n); strike(g, me, t, 1); } },
  findersKeepers: { name: 'Finders Keepers', text: 'Take the last card discarded by each of the next 3 enemies. Play again.',
    run(g, me) { for (const e of near(g, me)) if (e.discard.length) me.hand.push(e.discard.pop()); g.plays++; } },
  eyeOfStorm: { name: 'Eye of the Storm', text: 'No strike can hurt you until your next turn.',
    run(g, me) { me.fx.calm = 1; } },
  twoFaces: { name: 'Two Faces', text: 'Strike 2. In Stag Shape, also mend 2.', target: true,
    run(g, me, t) { strike(g, me, t, 2); if (me.fx.stag) mend(g, me, 2); } },
  clearShot: { name: 'Clear Shot', text: 'Your strikes ignore ward this turn. Play 2 more cards.',
    run(g, me) { me.fx.pierce = 1; g.plays += 2; } },
  chewTheWall: { name: 'Chew the Wall', text: "Destroy an enemy's ward. Mend 1 for each ward destroyed, up to 3. Draw 1.", target: true,
    run(g, me, t) { const n = t.ward; t.ward = 0; mend(g, me, Math.min(3, n)); draw(g, me, 1); } },
  bloodTrade: { name: 'Blood Trade', text: 'Swap life with a healthier enemy. At most 4 life changes hands.', target: true,
    run(g, me, t) { mend(g, me, lose(g, t, Math.min(4, t.life - me.life))); } },
  swampFever: { name: 'Swamp Fever', text: 'Each of the next 3 enemies loses 2 life if they have no ward. If they have ward, destroy it.',
    run(g, me) { for (const e of near(g, me)) e.ward ? e.ward = 0 : lose(g, e, 2); } },
  oldBones: { name: 'Old Bones', text: 'Take back the last 2 cards you discarded. Play again.',
    run(g, me) { me.hand.push(...me.discard.splice(-2)); g.plays++; } },
  countTheBolts: { name: 'Count the Bolts', text: 'Strike 1 for each card the target holds, up to 5. Gain 1 ward.', target: true,
    run(g, me, t) { strike(g, me, t, Math.min(5, t.hand.length)); if (me.alive) guard(g, me, 1); } },
  wrongPockets: { name: 'Wrong Pockets', text: 'Swap hands with an enemy. Play again.', target: true,
    run(g, me, t) { [me.hand, t.hand] = [t.hand, me.hand]; g.plays++; } },
  everythingGoes: { name: 'Everything Goes', text: 'Discard your hand. Strike 1 for each card, up to 3.', target: true,
    run(g, me, t) { const n = me.hand.length; me.discard.push(...me.hand.splice(0)); strike(g, me, t, Math.min(3, n)); } },
  freeRefills: { name: 'Free Refills', text: 'Draw 3. The next 3 enemies draw 1 each. Play again.',
    run(g, me) { draw(g, me, 3); for (const e of near(g, me)) draw(g, e, 1); g.plays++; } },
  whirlwind: { name: 'Whirlwind', text: 'You and the next 3 enemies discard your hands, then draw 3 each. Play again.',
    run(g, me) { for (const p of [me, ...near(g, me)]) { p.discard.push(...p.hand.splice(0)); draw(g, p, 3); } g.plays++; } },
  fullBlast: { name: 'Full Blast', text: 'Strike the next 3 enemies for 1. Mend 1 for each of them.',
    run(g, me) { mend(g, me, strikeAll(g, me, 1).length); } },
  allCannons: { name: 'All Cannons', text: 'This turn, your basic strikes also hit the next 2 other enemies. Play 2 more cards.',
    run(g, me) { me.fx.volley = 1; g.plays += 2; } },
  copycat: { name: 'Copycat', text: 'Copy the last power card anyone played. If there is none, draw 2.',
    run(g, me, t) { g.lastPower ? POWERS[g.lastPower].run(g, me, t) : draw(g, me, 2); } },
};

export const MAJORS = {
  cinders: { name: 'Pit of Cinders', text: 'Strike the next 3 enemies for 3. Lose 1 life for each.',
    run(g, me) { lose(g, me, strikeAll(g, me, 3).length); } },
  oath: { name: 'Oath Unbroken', text: 'Mend 4. Gain 4 ward.',
    run(g, me) { mend(g, me, 4); guard(g, me, 4); } },
  bigScore: { name: 'The Big Score', text: "Take a random card from each of the next 3 enemies, then play one of them.",
    run(g, me) {
      const loot = near(g, me).filter(e => e.hand.length).map(e => e.hand.splice(Math.floor(Math.random() * e.hand.length), 1)[0]);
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
  bridgeBreaker: { name: 'Bridge Breaker', text: 'Destroy the ward of the next 3 enemies, then strike each for 2.',
    run(g, me) { for (const e of near(g, me)) e.ward = 0; strikeAll(g, me, 2); } },
  crimson: { name: 'Crimson Hour', text: 'Strike the next 3 enemies for 2. Mend 1 for each one hurt.',
    run(g, me) { mend(g, me, strikeAll(g, me, 2).filter(Boolean).length); } },
  bog: { name: 'The Bog Remembers', text: 'The next 3 enemies lose 1 life at the start of their next 3 turns.',
    run(g, me) { for (const e of near(g, me)) e.fx.bog = 3; } },
  encore: { name: 'Encore of the Dead', text: 'When your Fury is full and you would fall, return at 4 life instead. This happens by itself.', auto: true },
  fullSteam: { name: 'Full Steam', text: 'Gain 3 ward, then strike one enemy for your ward total.', target: true,
    run(g, me, t) { guard(g, me, 3); strike(g, me, t, me.ward); } },
  lightsOut: { name: 'Lights Out', text: 'Put out the torch. Strike the next 3 enemies for 2.',
    run(g, me) { g.torch = 0; strikeAll(g, me, 2); } },
  chainReaction: { name: 'Chain Reaction', text: 'The next 3 enemies lose 2 life each, or 4 if they carry a bomb. The bombs are used up.',
    run(g, me) { for (const e of near(g, me)) { const n = e.fx.bomb ? 4 : 2; delete e.fx.bomb; lose(g, e, n); } } },
  sandstorm: { name: 'Sandstorm', text: 'Strike the next 3 enemies for 1. Each discards a random card and skips their next draw.',
    run(g, me) { for (const e of near(g, me)) { strike(g, me, e, 1); if (e.alive) { discardRandom(g, e); e.fx.noDraw = 1; } } } },
  grandFeast: { name: 'The Grand Feast', text: 'Mend 5. Draw 3.',
    run(g, me) { mend(g, me, 5); draw(g, me, 3); } },
  longWinter: { name: 'The Long Winter', text: 'Gain 2 ward. Strike the next 3 enemies for 2. They can play only one card on their next turn.',
    run(g, me) { guard(g, me, 2); strikeAll(g, me, 2); for (const e of near(g, me)) e.fx.frozen = 1; } },
  downWithTheShip: { name: 'Down With the Ship', text: 'The next 3 enemies lose 3 life. Then you lose 1 life.',
    run(g, me) { for (const e of near(g, me)) lose(g, e, 3); lose(g, me, 1); } },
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
  if (c.s) for (const e of me.fx.volley ? [t, ...enemies(g, me).filter(e => e !== t).slice(0, 2)] : [t]) strike(g, me, e, c.s);
  if (!me.alive) return;
  if (c.w) guard(g, me, c.w);
  if (c.m) mend(g, me, c.m);
  if (c.d) draw(g, me, c.d);
  if (c.a) g.plays += c.a;
}

/** Basic cards that Grave Song can call up. */
export const graveCards = g => g.players.flatMap(p => p.discard).filter(id => !CARDS[id].power);

export function needsTarget(g, me, id, pick) {
  const c = CARDS[id];
  if (c.power === 'copycat') return !!POWERS[g.lastPower]?.target;
  if (c.power === 'echo') return me.last !== null && !!CARDS[me.last].s;
  if (c.power === 'graveSong') return pick !== undefined && !!CARDS[pick].s;
  return c.power ? !!POWERS[c.power].target : !!c.s;
}

export function newGame(heroes) {
  const g = { players: [], turn: 0, plays: 0, torch: torchFor(heroes.length), light: torchFor(heroes.length), dark: 0, played: 0, round: 1, lastPower: null, pending: [], only: null, over: false, winner: null, major: null, log: [], logN: 0 };
  g.players = heroes.map((hero, seat) => ({
    seat, hero, life: MAX_LIFE, ward: 0, fury: 0, majorUsed: false, alive: true, fx: {}, last: null, hand: [], discard: [],
    deck: shuffle(CARDS.flatMap((c, id) => c.hero === hero ? id : [])),
  }));
  g.turn = Math.floor(Math.random() * heroes.length);
  for (const p of g.players) draw(g, p, p.seat === g.turn ? HAND - 1 : HAND, true); // going first is worth a card
  say(g, 'Round {x}', { x: 1 });
  startTurn(g);
  return g;
}

function startTurn(g) {
  const p = g.players[g.turn];
  say(g, "{h}'s turn.", { h: p.hero });
  g.plays = 1;
  g.played = 0;
  g.only = null;
  delete p.fx.vow;
  delete p.fx.tune;
  delete p.fx.calm;
  clearMarksBy(g, p);
  if (p.fx.regrow) { mend(g, p, 1); if (!--p.fx.regrow) delete p.fx.regrow; }
  if (p.fx.stag) guard(g, p, 1);
  if (p.fx.bomb) { const n = p.fx.bomb; delete p.fx.bomb; lose(g, p, n); }
  if (p.fx.bog) { if (!--p.fx.bog) delete p.fx.bog; lose(g, p, 1); }
  if (!g.torch) lose(g, p, darkCost(g)); // the dark grows, so every match ends
  if (p.fx.noDraw) delete p.fx.noDraw; else draw(g, p, 1);
  settle(g);
}

function settle(g) {
  const p = g.players[g.turn];
  if (g.over || g.pending.length) return;
  if (p.alive && g.plays > 0 && (p.hand.length || majorReady(p))) return;
  for (const k of ['frozen', 'rage', 'pierce', 'volley']) delete p.fx[k];
  const next = enemies(g, p)[0].seat;
  if (next < g.turn) {
    g.round++;
    say(g, 'Round {x}', { x: g.round });
    g.dark = g.torch ? 0 : g.dark + 1;
    if (g.torch && !--g.torch) say(g, 'The torch goes out. The dark now takes life every turn.');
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
    const t = aim(g, me, needsTarget(g, me, move.card, pick), move.target);
    run = () => {
      me.hand.splice(at, 1);
      say(g, t ? '{h} plays {c} on {t}.' : '{h} plays {c}.', { h: me.hero, c: c.name, t: t?.hero });
      c.power ? POWERS[c.power].run(g, me, t, pick) : basic(g, me, t, c);
      if (!c.power) me.last = move.card;
      else if (!['copycat', 'echo', 'graveSong'].includes(c.power)) g.lastPower = c.power;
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
  if (!me.hand.length && !g.over) draw(g, me, REFILL); // played your last card
  if (g.struck) delete me.fx.hex;
  if (me.fx.frozen || ++g.played >= MAX_PLAYS) g.plays = 0; // without a limit, drawing cards could loop forever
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
      for (const target of targets(needsTarget(g, me, card, pick))) list.push({ type: 'play', card, pick, target });
  if (majorReady(me)) for (const target of targets(MAJORS[HEROES[me.hero].major].target)) list.push({ type: 'major', target });
  return list;
}

function worth(p) {
  if (!p.alive) return -5;
  const { wolf, stag, smoke, calm, vow, tune, regrow, hex, mark, noDraw, bog, bomb, frozen } = p.fx;
  return p.life - Math.max(0, 4 - p.life) * 0.7 + p.ward * 0.8 + p.hand.length * 0.7 + p.fury * 0.15 - (p.majorUsed ? 2.5 : 0)
    + (wolf ? 2.5 : 0) + (stag ? 2 : 0) + (smoke ? 1.7 : 0) + (calm ? 2.5 : 0) + (vow ? 1 : 0) + (tune ? (p.life < 5 ? 3 : 0.3) : 0) + (regrow ?? 0) * 0.8
    - (hex ? 1.8 : 0) - (mark === undefined ? 0 : 1.3) - (noDraw ? 0.7 : 0) - (bog ?? 0) - (bomb ?? 0) * 0.9 - (frozen ? 0.8 : 0);
}

export function bot(g, seat) {
  let best, bestScore = -Infinity;
  for (const move of moves(g, seat)) {
    const c = { ...g, log: [], pending: [...g.pending], players: g.players.map(p => ({ ...p, fx: { ...p.fx }, hand: [...p.hand], deck: [...p.deck], discard: [...p.discard] })) };
    apply(c, seat, move);
    const foes = c.players.filter(p => p.seat !== seat);
    let score = worth(c.players[seat]) - foes.reduce((sum, p) => sum + worth(p), 0) / Math.sqrt(foes.length) + Math.random() * 0.3;
    if (c.over) score += c.winner === seat ? 1000 : -1000;
    else if (c.turn === seat) score += 1.5;
    if (score > bestScore) [best, bestScore] = [move, score];
  }
  return best;
}

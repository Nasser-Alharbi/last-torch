// Rooms and networking for Last Torch: moves arrive by POST, state goes out over Server-Sent Events.
import http from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { randomInt, randomUUID } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { SAY } from './public/text.js';
import { HEROES, SEATS, newGame, apply, view, bot, actor, hurry, shuffle, Illegal } from './game.js';

const MAX_ROOMS = 500, MAX_BODY = 2048;
const AWAY_MS = 30_000, IDLE_TURN_MS = 120_000, EMPTY_ROOM_MS = 600_000;
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';

const file = (path, type) => ({ body: readFileSync(new URL(path, import.meta.url)), type: `${type}; charset=utf-8` });
const FILES = {
  '/': file('public/index.html', 'text/html'),
  '/art.js': file('public/art.js', 'text/javascript'),
  '/fx.js': file('public/fx.js', 'text/javascript'),
  '/pictures.js': file('public/pictures.js', 'text/javascript'),
  '/text.js': file('public/text.js', 'text/javascript'),
  '/game.js': file('game.js', 'text/javascript'),
  ...Object.fromEntries(readdirSync(new URL('public/voice', import.meta.url)).map(name => [`/voice/${name}`, file(`public/voice/${name}`, 'audio/mpeg')])),
};

// shortcut: rooms live in memory, so a restart ends every match; store them if you ever run more than one server.
const rooms = new Map();

const lanAddress = () => {
  const all = Object.values(networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal).map(a => a.address);
  return all.find(a => a.startsWith('192.168.')) ?? all.find(a => a.startsWith('10.')) ?? all[0];
};

const need = (ok, why) => { if (!ok) throw new Illegal(why); };
const cleanName = name => {
  const clean = String(name ?? '').replace(/[\p{C}\s]+/gu, ' ').trim();
  need(clean, 'Enter your name.');
  return [...clean].slice(0, 16).join('');
};
const human = name => ({ token: randomUUID(), name, hero: null, bot: false, streams: new Set(), seen: Date.now() });
const away = seat => seat.bot || (!seat.streams.size && Date.now() - seat.seen > AWAY_MS);
const hostOf = room => room.seats.findIndex(s => !s.bot);

/** Milliseconds the player has left for this card, or null when nobody is being timed. */
const timeLeft = room => room.g && !room.g.over && room.clock && !away(room.seats[actor(room.g)]) ? Math.max(0, room.since + room.clock * 1000 - Date.now()) : null;

function push(room) {
  const lan = process.env.NODE_ENV === 'production' ? undefined : lanAddress(); // only useful when hosting from home
  const seats = room.seats.map(s => ({ name: s.name, hero: s.hero, bot: s.bot, away: !s.bot && !s.streams.size, wins: s.wins ?? 0, team: s.team ?? null }));
  room.seats.forEach((seat, you) => {
    if (!seat.streams.size) return;
    const data = JSON.stringify({ code: room.code, you, host: hostOf(room), seats, reach: room.reach, teams: room.teams, clock: room.clock, left: timeLeft(room), lan: lan && `http://${lan}:${server.address().port}`,
      g: room.g && view(room.g, you) });
    for (const res of seat.streams) res.write(`data: ${data}\n\n`);
  });
}

/** With teams on, everyone belongs to one: newcomers go to the smallest. */
function sortTeams(room) {
  for (const s of room.seats) if (!(s.team < room.teams)) s.team = null;
  if (room.teams) for (const s of room.seats) if (s.team === null) {
    const size = t => room.seats.filter(o => o.team === t).length;
    s.team = Array.from({ length: room.teams }, (_, t) => t).reduce((a, b) => size(b) < size(a) ? b : a);
  }
}

function changed(room) {
  room.moved = Date.now();
  if (!room.g) sortTeams(room);
  // the clock starts again for each card, but not when someone else throws a slipper
  const card = room.g && [room.g.round, room.g.turn, room.g.played].join();
  if (card !== room.card) Object.assign(room, { card, since: room.moved });
  if (room.g?.over && !room.g.counted) { room.g.counted = true; const { players, winner } = room.g; room.seats.forEach((s, i) => { if (i === winner || (players[i].team !== null && players[i].team === players[winner].team)) s.wins = (s.wins ?? 0) + 1; }); }
  push(room);
}

/** A quick reaction: everyone in the room sees phrase number x over that player. */
function shout(room, seat, x) {
  for (const s of room.seats) for (const res of s.streams) res.write(`event: say\ndata: ${JSON.stringify({ seat, x })}\n\n`);
}

function create(body) {
  need(rooms.size < MAX_ROOMS, 'The server is full. Try again later.');
  const seat = human(cleanName(body.name));
  let code;
  do code = Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(code));
  rooms.set(code, { code, reach: 'any', teams: 0, clock: 30, seats: [seat], g: null, moved: Date.now(), used: Date.now() });
  return { code, token: seat.token };
}

function roomFor(code) {
  const room = rooms.get(String(code ?? '').trim().toUpperCase());
  need(room, 'That room does not exist. Check the code.');
  return room;
}

function join(body) {
  const room = roomFor(body.code);
  const name = cleanName(body.name);
  need(!room.g, 'That match has already started.');
  need(room.seats.length < SEATS, 'That room is full.');
  const seat = human(name);
  room.seats.push(seat);
  changed(room);
  return { code: room.code, token: seat.token };
}

const seatIndex = (room, token) => {
  const i = room.seats.findIndex(s => s.token && s.token === token);
  need(i >= 0, 'You are not in this room.');
  return i;
};

function act(body) {
  const room = roomFor(body.code);
  const you = seatIndex(room, body.token);
  const seat = room.seats[you];
  const lobby = () => need(!room.g, 'The match has already started.');
  const host = () => need(you === hostOf(room), 'Only the host can do that.');

  switch (body.type) {
    case 'hello': return { ok: true }; // a page asking whether its seat still exists
    case 'say':
      need(Number.isInteger(body.x) && body.x >= 0 && body.x < SAY.length, 'Unknown reaction.');
      need(Date.now() - (seat.said ?? 0) > 1000, 'One reaction at a time.');
      seat.said = Date.now();
      shout(room, you, body.x);
      return { ok: true };
    case 'hero':
      lobby();
      need(typeof body.hero === 'string' && Object.hasOwn(HEROES, body.hero), 'Unknown hero.');
      need(!room.seats.some(s => s !== seat && s.hero === body.hero), 'Someone already took that hero.');
      seat.hero = body.hero;
      break;
    case 'rules': {
      lobby(); host();
      const { reach, teams, clock = room.clock } = body;
      if (!['any', 'sides'].includes(reach) || ![0, 2, 3, 4].includes(teams) || ![0, 15, 30, 60].includes(clock)) throw new Illegal('Unknown setting.');
      Object.assign(room, { reach, teams, clock });
      break;
    }
    case 'mix': {
      lobby(); host();
      need(room.seats.length > 1, 'You need at least 2 players.');
      room.teams ||= 2;
      const before = room.seats.map(s => s.team).join();
      do shuffle([...room.seats]).forEach((s, i) => { s.team = i % room.teams; }); while (room.seats.map(s => s.team).join() === before); // a press always changes something
      break;
    }
    case 'team':
      lobby(); host();
      need(Number.isInteger(body.seat) && room.seats[body.seat] && Number.isInteger(body.team) && body.team >= 0 && body.team < room.teams, 'Unknown setting.');
      room.seats[body.seat].team = body.team;
      break;
    case 'addBot':
      lobby(); host();
      need(room.seats.length < SEATS, 'The room is full.');
      room.seats.push({ token: null, name: 'Computer', hero: null, bot: true, streams: new Set() });
      break;
    case 'removeBot': {
      lobby(); host();
      const at = room.seats.findLastIndex(s => s.bot);
      need(at >= 0, 'There is no computer player to remove.');
      room.seats.splice(at, 1);
      break;
    }
    case 'start': {
      lobby(); host();
      need(room.seats.length > 1, 'You need at least 2 players.');
      need(room.seats.every(s => s.bot || s.hero), 'Everyone needs to choose a hero first.');
      if (room.teams) {
        need(new Set(room.seats.map(s => s.team)).size > 1, 'Put players on at least 2 teams.');
        // take turns between the teams, so one side does not play all at once
        const turn = s => room.seats.filter(o => o.team === s.team).indexOf(s);
        room.seats = room.seats.map(s => [turn(s), s.team, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
      }
      for (const s of room.seats.filter(s => s.bot)) {
        const free = Object.keys(HEROES).filter(h => !room.seats.some(o => o.hero === h));
        s.hero = free[randomInt(free.length)];
      }
      room.g = newGame(room.seats.map(s => s.hero), { reach: room.reach, teams: room.teams ? room.seats.map(s => s.team) : null });
      break;
    }
    case 'again':
      host();
      need(room.g?.over, 'The match is not over yet.');
      room.g = null;
      room.seats = room.seats.filter(s => !s.left);
      for (const s of room.seats) if (s.bot) s.hero = null;
      break;
    case 'leave':
      for (const res of seat.streams) res.end();
      seat.streams.clear();
      if (room.g) Object.assign(seat, { bot: true, left: true, token: null }); // the computer finishes their match
      else room.seats.splice(you, 1);
      if (hostOf(room) < 0) rooms.delete(room.code);
      break;
    default:
      need(room.g, 'The match has not started.');
      apply(room.g, you, { type: body.type, card: body.card, target: body.target, pick: body.pick });
  }
  changed(room);
  return { ok: true };
}

function events(url, req, res) {
  const room = roomFor(url.searchParams.get('code'));
  const seat = room.seats[seatIndex(room, url.searchParams.get('token'))];
  need(seat.streams.size < 5, 'Too many open tabs for this seat.');
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  seat.streams.add(res);
  room.used = Date.now();
  push(room);
  req.on('close', () => {
    seat.streams.delete(res);
    seat.seen = Date.now();
    push(room);
  });
}

async function readBody(req) {
  let text = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    text += chunk;
    need(text.length <= MAX_BODY, 'That request is too large.');
  }
  let body;
  try { body = JSON.parse(text); } catch { /* handled below */ }
  need(body && typeof body === 'object', 'That request is not valid.');
  return body;
}

const POSTS = { '/api/create': create, '/api/join': join, '/api/act': act };

export const server = http.createServer(async (req, res) => {
  const reply = (status, body, type = 'application/json') => res.writeHead(status, {
    'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
  }).end(body);
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'POST' && Object.hasOwn(POSTS, url.pathname)) return reply(200, JSON.stringify(POSTS[url.pathname](await readBody(req))));
    if (req.method === 'GET' && url.pathname === '/api/events') return events(url, req, res);
    if (req.method === 'GET' && Object.hasOwn(FILES, url.pathname)) return reply(200, FILES[url.pathname].body, FILES[url.pathname].type);
    reply(404, JSON.stringify({ error: 'Not found.' }));
  } catch (err) {
    if (!(err instanceof Illegal)) console.error(err);
    if (!res.headersSent) reply(err instanceof Illegal ? 400 : 500, JSON.stringify({ error: err instanceof Illegal ? err.message : 'Something went wrong on the server.' }));
  }
});

/** Computer turns are slow enough to follow, quicker at big tables, and quickest once no person is left in the match. */
const botDelay = room => (room.g.big ? 1_500 : 0) + (!room.seats.some((s, i) => !away(s) && room.g.players[i].alive) ? 500 : room.seats.length > 6 ? 1_300 : 2_300);

function tick() {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.seats.some(s => s.streams.size)) room.used = now;
    else if (now - room.used > EMPTY_ROOM_MS) { rooms.delete(room.code); continue; }

    if (!room.g) {
      const here = room.seats.filter(s => s.bot || !away(s));
      if (here.length < room.seats.length && here.some(s => !s.bot)) { room.seats = here; changed(room); }
    } else if (!room.g.over) {
      const seat = actor(room.g), waited = now - room.moved;
      if (timeLeft(room) === 0) { hurry(room.g, seat); changed(room); }
      else if (waited > (away(room.seats[seat]) ? botDelay(room) : IDLE_TURN_MS)) {
        const standing = () => room.g.players.filter(p => p.alive).length, before = standing();
        apply(room.g, seat, bot(room.g, seat));
        changed(room);
        if (room.seats[seat].bot && standing() < before && room.g.players[seat].alive) shout(room, seat, randomInt(2)); // computers gloat
      }
    }
  }
}
setInterval(tick, 500).unref();
// Comment lines keep idle connections open through hosting proxies.
setInterval(() => { for (const r of rooms.values()) for (const s of r.seats) for (const res of s.streams) res.write(':\n\n'); }, 20_000).unref();

server.listen(process.env.PORT ?? 3000, () => {
  const { port } = server.address();
  console.log(`Last Torch is running.\n  On this computer: http://localhost:${port}\n  On the same Wi-Fi: http://${lanAddress() ?? 'no network found'}:${port}`);
});

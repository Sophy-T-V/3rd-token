const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.get('/', (_, res) => res.send('Bird game server is running'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } }); // later: set to your Netlify URL

// ---- Game config (change these later for 4/5 players, categories) ----
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 3;
const HAND_SIZE = 3;
const CATEGORIES = {
  birds: ['parrot', 'maina', 'dove'],
};
const CATEGORY = 'birds';

const rooms = {};

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const makeCode = () => String(Math.floor(1000 + Math.random() * 9000)); // 4-digit number

const activePlayers = (room) => room.players.filter((p) => !p.place);

// index of the next player (after `from`) who has not finished yet
function nextActiveIndex(room, from) {
  const n = room.players.length;
  for (let step = 1; step <= n; step++) {
    const idx = (from + step) % n;
    if (!room.players[idx].place) return idx;
  }
  return from;
}

function publicState(room, viewerId) {
  const me = room.players.find((p) => p.id === viewerId);
  let turnId = null;
  if (room.phase === 'drafting') turnId = room.players[room.picks % room.players.length].id;
  if (room.phase === 'passing') turnId = room.players[room.turn].id;
  return {
    code: room.code,
    phase: room.phase,
    hostId: room.hostId,
    you: viewerId,
    minPlayers: MIN_PLAYERS,
    maxPlayers: MAX_PLAYERS,
    round: room.round,
    passes: room.passes,
    passesNeeded: room.players.length, // one full rotation
    doneUnlocked: room.passes >= room.players.length,
    turnId,
    pool: room.pool.map((t) => t !== null), // true = still available (token hidden)
    myHand: me ? me.hand : [],
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      place: p.place,
      count: p.hand.length,
    })),
  };
}

function broadcast(room) {
  room.players.forEach((p) => io.to(p.id).emit('state', publicState(room, p.id)));
}

function startGame(room) {
  const types = CATEGORIES[CATEGORY];
  const tokens = [];
  types.forEach((t) => { for (let i = 0; i < HAND_SIZE; i++) tokens.push(t); });
  room.pool = shuffle(tokens);
  room.picks = 0;
  room.turn = 0;
  room.passes = 0;
  room.round = (room.round || 0) + 1;
  room.players.forEach((p) => { p.hand = []; p.place = 0; });
  room.phase = 'drafting';
}

io.on('connection', (socket) => {
  const getRoom = () => Object.values(rooms).find((r) => r.players.some((p) => p.id === socket.id));
  const clean = (n) => String(n || 'Player').trim().slice(0, 12) || 'Player';

  socket.on('createRoom', (name, cb) => {
    let code;
    do { code = makeCode(); } while (rooms[code]);
    rooms[code] = {
      code, hostId: socket.id, phase: 'lobby',
      players: [{ id: socket.id, name: clean(name), hand: [], place: 0 }],
      pool: [], picks: 0, turn: 0, passes: 0, round: 0,
    };
    socket.join(code);
    cb({ ok: true });
    broadcast(rooms[code]);
  });

  socket.on('joinRoom', ({ code, name }, cb) => {
    const room = rooms[String(code || '').toUpperCase()];
    if (!room) return cb({ ok: false, error: 'Room not found' });
    if (room.phase !== 'lobby') return cb({ ok: false, error: 'Game already started' });
    if (room.players.length >= MAX_PLAYERS) return cb({ ok: false, error: 'Room is full' });
    room.players.push({ id: socket.id, name: clean(name), hand: [], place: 0 });
    socket.join(room.code);
    cb({ ok: true });
    broadcast(room);
  });

  socket.on('startGame', () => {
    const room = getRoom();
    if (!room || room.hostId !== socket.id) return;
    if (room.phase !== 'lobby' && room.phase !== 'finished') return;
    if (room.players.length < MIN_PLAYERS) return;
    startGame(room);
    broadcast(room);
  });

  // Drafting: pick one face-down token, in turn order (creator first)
  socket.on('pickToken', (index) => {
    const room = getRoom();
    if (!room || room.phase !== 'drafting') return;
    const turn = room.players[room.picks % room.players.length];
    if (turn.id !== socket.id) return;
    if (!room.pool[index]) return;
    turn.hand.push(room.pool[index]);
    room.pool[index] = null;
    room.picks++;
    if (room.picks === room.players.length * HAND_SIZE) {
      room.phase = 'passing';
      room.turn = 0; // room creator starts
    }
    broadcast(room);
  });

  // Passing: only the player whose turn it is, any token they choose
  socket.on('passToken', (handIndex) => {
    const room = getRoom();
    if (!room || room.phase !== 'passing') return;
    const current = room.players[room.turn];
    if (current.id !== socket.id || current.place) return;
    if (!Number.isInteger(handIndex) || handIndex < 0 || handIndex >= current.hand.length) return;

    const nextIdx = nextActiveIndex(room, room.turn);
    const token = current.hand.splice(handIndex, 1)[0];
    room.players[nextIdx].hand.push(token);
    room.turn = nextIdx;
    room.passes++;
    broadcast(room);
  });

  // Done: anyone (any time) holding exactly 3 identical tokens
  socket.on('pressDone', () => {
    const room = getRoom();
    if (!room || room.phase !== 'passing') return;
    const me = room.players.find((p) => p.id === socket.id);
    if (!me || me.place) return;
    if (room.passes < room.players.length) {
      return socket.emit('notice', 'Done unlocks after one full round of passing!');
    }
    const ok = me.hand.length === HAND_SIZE && me.hand.every((t) => t === me.hand[0]);
    if (!ok) return socket.emit('notice', 'You need exactly 3 matching tokens!');

    me.place = room.players.filter((p) => p.place).length + 1;

    // if the finisher was holding the turn, move it on
    if (room.players[room.turn].id === me.id) room.turn = nextActiveIndex(room, room.turn);

    const left = activePlayers(room);
    if (left.length === 1) {
      left[0].place = room.players.length; // last = loss
      room.phase = 'finished';
    }
    broadcast(room);
  });

  socket.on('disconnect', () => {
    const room = getRoom();
    if (!room) return;
    if (room.phase === 'lobby') {
      room.players = room.players.filter((p) => p.id !== socket.id);
      if (room.players.length === 0) { delete rooms[room.code]; return; }
      if (room.hostId === socket.id) room.hostId = room.players[0].id;
      broadcast(room);
    } else {
      io.to(room.code).emit('roomClosed');
      delete rooms[room.code];
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server on port ' + PORT));

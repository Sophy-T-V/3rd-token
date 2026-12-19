const socket = io(SERVER_URL);
const $ = (id) => document.getElementById(id);

const PALETTE = [
  ['#ff7eb3', '#ff4d6d'], ['#4facfe', '#00c6fb'], ['#a78bfa', '#7c3aed'],
  ['#43e97b', '#10b981'], ['#fbbf24', '#f97316'],
];
const BIRD_NAMES = { parrot: 'Parrot', maina: 'Maina', dove: 'Dove' };

let state = null;
let selected = null;
let lastRoundShown = 0; // for confetti once per game

/* ===================== Theme ===================== */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('themeBtn').textContent = t === 'dark' ? '☀️' : '🌙';
  try { localStorage.setItem('theme', t); } catch (e) {}
}
(function initTheme() {
  let t = null;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  if (!t) t = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(t);
})();
$('themeBtn').onclick = () =>
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

/* ===================== Helpers ===================== */
function showPage(id) {
  document.querySelectorAll('.page').forEach((p) => p.classList.add('hidden'));
  $(id).classList.remove('hidden');
}
function toast(msg, bad) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.toggle('bad', !!bad);
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}
const ordinal = (n) => ['', '1st', '2nd', '3rd'][n] || n + 'th';
function placeLabel(place) { return place === state.players.length ? 'Loss' : ordinal(place); }
function medalOf(place) {
  if (place === state.players.length) return '💔';
  return ['', '🥇', '🥈', '🥉'][place] || '🏅';
}
function tokenHtml(type, extra = '') {
  return `<div class="token t-${type} ${extra}">${BIRDS[type]}<span class="tname">${BIRD_NAMES[type]}</span></div>`;
}
function nextActiveAfter(id) {
  const ps = state.players;
  const i = ps.findIndex((p) => p.id === id);
  for (let s = 1; s <= ps.length; s++) {
    const p = ps[(i + s) % ps.length];
    if (!p.place) return p;
  }
  return null;
}

/* ===================== Loading screen ===================== */
['parrot', 'maina', 'dove'].forEach((t, i) => { $('lb' + (i + 1)).innerHTML = BIRDS[t]; });
let connected = false, minTime = false, entered = false;
requestAnimationFrame(() => setTimeout(() => ($('barFill').style.width = '92%'), 50));
setTimeout(() => { minTime = true; tryEnter(); }, 2300);
setTimeout(() => { if (!entered) $('loadMsg').textContent = 'Waking up the game server… this can take a few seconds ☕'; }, 5000);
socket.on('connect', () => { connected = true; tryEnter(); });
socket.on('connect_error', () => {
  if (!entered) $('loadMsg').textContent = "Can't reach the server. Is it running? Check SERVER_URL in config.js";
});
function tryEnter() {
  if (entered || !connected || !minTime) return;
  entered = true;
  $('barFill').style.width = '100%';
  setTimeout(() => showPage('home'), 350);
}

/* ===================== Home ===================== */
$('codeInput').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
$('createBtn').onclick = () => {
  socket.emit('createRoom', $('nameInput').value, (res) => {
    if (!res.ok) $('homeError').textContent = res.error;
  });
};
$('joinBtn').onclick = () => {
  const code = $('codeInput').value;
  if (code.length !== 4) { $('homeError').textContent = 'Enter the 4-digit room code'; return; }
  socket.emit('joinRoom', { code, name: $('nameInput').value }, (res) => {
    $('homeError').textContent = res.ok ? '' : '⚠️ ' + res.error;
  });
};
$('codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('joinBtn').click(); });

/* ===================== Actions ===================== */
$('copyBtn').onclick = () => {
  if (!state) return;
  (navigator.clipboard ? navigator.clipboard.writeText(state.code) : Promise.reject()).then(
    () => toast('Code copied! 📋'), () => toast('Code: ' + state.code));
};
$('startBtn').onclick = () => socket.emit('startGame');
$('againBtn').onclick = () => socket.emit('startGame');
$('leaveBtn').onclick = () => location.reload();
$('passBtn').onclick = () => {
  if (selected === null) return;
  socket.emit('passToken', selected);
  selected = null;
};
$('doneBtn').onclick = () => socket.emit('pressDone');

socket.on('state', (s) => { state = s; selected = null; render(); });
socket.on('notice', (msg) => toast('⚠️ ' + msg, true));
socket.on('roomClosed', () => {
  alert('A player left, so the room was closed.');
  location.reload();
});

/* ===================== Rendering ===================== */
function playerCard(p, i, showPips) {
  const [c1, c2] = PALETTE[i % PALETTE.length];
  const classes = ['pcard'];
  if (p.id === state.turnId) classes.push('turn');
  const pips = showPips && !p.place ? '<i></i>'.repeat(p.count) : '';
  const tag = p.place ? `${medalOf(p.place)} ${placeLabel(p.place)}` : (showPips ? `${p.count} tokens` : '');
  return `<div class="${classes.join(' ')}">
    ${p.id === state.hostId ? '<span class="crown">👑</span>' : ''}
    ${p.place ? `<span class="medal">${medalOf(p.place)}</span>` : ''}
    <div class="avatar ${p.place ? 'out' : ''}" style="background:linear-gradient(145deg,${c1},${c2})">${p.name[0].toUpperCase()}</div>
    <span class="pname">${escapeHtml(p.name)}${p.id === state.you ? ' (you)' : ''}</span>
    <div class="pips">${pips}</div>
    <span class="ptag">${tag}</span>
  </div>`;
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function render() {
  if (!state) return;
  if (state.phase === 'lobby') return renderLobby();
  if (state.phase === 'finished') return renderResult();
  renderGame();
}

function renderLobby() {
  showPage('lobby');
  $('codeBoxes').innerHTML = state.code.split('').map((d) => `<b>${d}</b>`).join('');
  let html = state.players.map((p, i) => playerCard(p, i, false)).join('');
  for (let k = state.players.length; k < state.maxPlayers; k++) {
    html += `<div class="pcard empty"><div class="avatar" style="background:#94a3b8">?</div><span class="pname">Waiting…</span></div>`;
  }
  $('lobbyPlayers').innerHTML = html;
  const isHost = state.you === state.hostId;
  const enough = state.players.length >= state.minPlayers;
  $('startBtn').classList.toggle('hidden', !isHost);
  $('startBtn').disabled = !enough;
  $('lobbyMsg').textContent = enough
    ? (isHost ? '🎉 Everyone is here — start when ready!' : '⏳ Waiting for the host to start…')
    : `👥 Waiting for players… (${state.players.length}/${state.minPlayers})`;
}

function renderGame() {
  showPage('game');
  const me = state.players.find((p) => p.id === state.you);
  const drafting = state.phase === 'drafting';
  const passing = state.phase === 'passing';
  const myTurn = state.turnId === state.you;
  const turnPlayer = state.players.find((p) => p.id === state.turnId);

  $('gamePlayers').innerHTML = state.players.map((p, i) => playerCard(p, i, true)).join('');

  // status message
  const st = $('status');
  st.classList.toggle('mine', myTurn && !me.place);
  if (drafting) {
    st.textContent = myTurn ? '🎯 Your turn! Pick a mystery token' : `⏳ ${turnPlayer.name} is picking a token…`;
  } else if (me.place) {
    st.textContent = `${medalOf(me.place)} You finished ${placeLabel(me.place)}! Waiting for the others…`;
  } else if (myTurn) {
    const nx = nextActiveAfter(state.you);
    st.textContent = `🔁 Your turn! Choose a token to pass to ${nx ? nx.name : 'next'}`;
  } else {
    st.textContent = `👀 ${turnPlayer.name} is choosing a token to pass…`;
  }

  // mystery pool
  $('poolWrap').classList.toggle('hidden', !drafting);
  $('pool').innerHTML = '';
  state.pool.forEach((available, i) => {
    const d = document.createElement('div');
    d.className = 'token back' + (available ? (myTurn ? ' pickable' : ' off') : ' gone');
    d.innerHTML = `?<small>3th</small>`;
    d.onclick = () => { if (available && myTurn) socket.emit('pickToken', i); };
    $('pool').appendChild(d);
  });

  // my hand
  $('handTitle').textContent = state.myHand.length === 4 ? '✋ You hold 4 tokens — pass one!' : 'Your tokens';
  $('hand').innerHTML = '';
  state.myHand.forEach((t, i) => {
    const wrap = document.createElement('div');
    wrap.innerHTML = tokenHtml(t, passing && myTurn && !me.place ? 'mine' : 'locked');
    const el = wrap.firstChild;
    el.onclick = () => selectToken(i);
    $('hand').appendChild(el);
  });

  // buttons
  $('passBtn').classList.toggle('hidden', !passing || !!me.place);
  $('doneZone').classList.toggle('hidden', !passing || !!me.place);
  updateButtons();
}

function selectToken(i) {
  const me = state.players.find((p) => p.id === state.you);
  if (state.phase !== 'passing' || state.turnId !== state.you || me.place) return;
  selected = selected === i ? null : i;
  document.querySelectorAll('#hand .token').forEach((el, idx) => el.classList.toggle('selected', idx === selected));
  updateButtons();
}

function updateButtons() {
  if (!state || state.phase !== 'passing') return;
  const me = state.players.find((p) => p.id === state.you);
  const myTurn = state.turnId === state.you;
  const nx = nextActiveAfter(state.you);
  $('passBtn').disabled = !(myTurn && !me.place && selected !== null);
  $('passBtn').textContent = myTurn
    ? (selected === null ? 'Select a token to pass' : `Pass ${BIRD_NAMES[state.myHand[selected]]} ➜ ${nx ? nx.name : ''}`)
    : 'Wait for your turn…';

  // rotation progress + DONE
  const done = Math.min(state.passes, state.passesNeeded);
  $('rotBar').firstElementChild.style.width = (done / state.passesNeeded) * 100 + '%';
  $('rotText').textContent = state.doneUnlocked
    ? '🔓 DONE is unlocked — match 3 birds and smash it!'
    : `🔒 Done unlocks after one full round of passing (${done}/${state.passesNeeded})`;

  const hasThree = state.myHand.length === 3 && state.myHand.every((t) => t === state.myHand[0]);
  $('doneBtn').disabled = !(state.doneUnlocked && hasThree && !me.place);
  $('doneSub').textContent = hasThree
    ? (state.doneUnlocked ? 'You have 3 matching birds — go go go!' : 'Locked until one full round is played')
    : 'Collect 3 matching birds to unlock';
}

function renderResult() {
  showPage('result');
  const me = state.players.find((p) => p.id === state.you);
  const n = state.players.length;
  const titles = {
    win1: ['🏆 You won!', 'First to finish — what a shout!'],
    win2: ['🎉 Nicely done!', 'You finished in the winning spots.'],
    lose: ['💔 You lost this round', 'Better luck next time — rematch?'],
  };
  const t = me.place === 1 ? titles.win1 : me.place === n ? titles.lose : titles.win2;
  $('resTitle').textContent = t[0];
  $('resSub').textContent = t[1];

  // podium: 2nd | 1st | 3rd (centre = winner)
  const sorted = [...state.players].sort((a, b) => a.place - b.place);
  const order = n === 3 ? [1, 0, 2] : sorted.map((_, i) => i);
  $('podium').innerHTML = order.map((idx, k) => {
    const p = sorted[idx];
    const orig = state.players.findIndex((x) => x.id === p.id);
    const [c1, c2] = PALETTE[orig % PALETTE.length];
    const cls = p.place === 1 ? 'p1' : p.place === n ? 'p3' : 'p2';
    return `<div class="pod ${cls} ${p.id === state.you ? 'me' : ''}" style="animation-delay:${k * 0.15}s">
      <span class="big-medal">${medalOf(p.place)}</span>
      <div class="avatar" style="background:linear-gradient(145deg,${c1},${c2})">${p.name[0].toUpperCase()}</div>
      <span class="pname">${escapeHtml(p.name)}${p.id === state.you ? ' (you)' : ''}</span>
      <div class="step">${p.place}<small>${placeLabel(p.place)}</small></div>
    </div>`;
  }).join('');

  const isHost = state.you === state.hostId;
  $('againBtn').classList.toggle('hidden', !isHost);
  $('againMsg').textContent = isHost ? '' : '⏳ Waiting for the host to start the next game…';

  if (lastRoundShown !== state.round) {
    lastRoundShown = state.round;
    if (me.place !== n) confetti();
  }
}

function confetti() {
  const colors = ['#f43f5e', '#f59e0b', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
    c.style.animationDelay = Math.random() * 0.8 + 's';
    c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6500);
  }
}

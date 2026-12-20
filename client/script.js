const socket = io(SERVER_URL);
const $ = (id) => document.getElementById(id);

// [background, text] per seat — earthy, readable
const PALETTE = [['#c4472b', '#fff7e6'], ['#d9a032', '#2a2119'], ['#3b7a8c', '#fff7e6'], ['#4f7a3b', '#fff7e6'], ['#7a4a6b', '#fff7e6']];
const BIRD_NAMES = { parrot: 'Parrot', maina: 'Maina', dove: 'Dove' };
const LOGO = '<span class="mk"><b>3</b><sup>rd</sup></span><span>Token</span>';

let state = null;
let selected = null;
let lastRoundShown = 0;
let prevHand = [];
let shownIds = new Set();

document.querySelectorAll('[data-logo]').forEach((e) => (e.innerHTML = LOGO));
const fan = ['parrot', 'maina', 'dove'].map((t) => `<div class="token t-${t}">${BIRDS[t]}<span>${BIRD_NAMES[t]}</span></div>`).join('');
$('loadFan').innerHTML = fan;
$('homeFan').innerHTML = fan;
$('copyBtn').innerHTML = ICONS.copy + ' Copy code';
$('linkBtn').innerHTML = ICONS.link + ' Copy invite link';
$('leaveBtn').innerHTML = ICONS.door + ' Leave room';
$('againBtn').innerHTML = ICONS.redo + ' Play again';

/* ===================== Theme ===================== */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('themeBtn').innerHTML = t === 'dark' ? ICONS.sun : ICONS.moon;
  document.querySelector('meta[name="theme-color"]').content = t === 'dark' ? '#1d1a15' : '#f3ead7';
  try { localStorage.setItem('theme', t); } catch (e) {}
}
(function initTheme() {
  let t = null;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  if (!t) t = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(t);
})();
$('themeBtn').onclick = () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

/* ===================== Helpers ===================== */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function showPage(id) {
  document.querySelectorAll('.page').forEach((p) => p.classList.add('hidden'));
  const el = $(id);
  if (el.classList.contains('hidden')) window.scrollTo(0, 0);
  el.classList.remove('hidden');
}
function toast(msg, bad) {
  const t = $('toast');
  t.innerHTML = (bad ? ICONS.warn : ICONS.check) + '<span>' + esc(msg) + '</span>';
  t.classList.toggle('bad', !!bad);
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}
function overlay(title, msg) {
  $('ovTitle').textContent = title;
  $('ovMsg').textContent = msg;
  $('overlay').classList.remove('hidden');
  $('ovBtn').focus();
}
$('ovBtn').onclick = () => location.reload();
const setBusy = (btn, on) => { btn.classList.toggle('busy', on); };
const ordinal = (n) => ['', '1st', '2nd', '3rd'][n] || n + 'th';
const placeLabel = (place) => (place === state.players.length ? 'Loss' : ordinal(place));
const badge = (place) => place === state.players.length
  ? `<span class="bdg bL">${ICONS.x}</span>` : `<span class="bdg b${place}">${place}</span>`;
function nextActiveAfter(id) {
  const ps = state.players;
  const i = ps.findIndex((p) => p.id === id);
  for (let s = 1; s <= ps.length; s++) {
    const p = ps[(i + s) % ps.length];
    if (!p.place) return p;
  }
  return null;
}
function avatar(p, i) {
  const [bg, fg] = PALETTE[i % PALETTE.length];
  const initial = esc(([...p.name][0] || '?').toUpperCase());
  return `<div class="av${p.place ? ' out' : ''}" style="--pc:${bg};--pf:${fg}">${initial}${p.id === state.hostId ? `<span class="crown" title="Host">${ICONS.crown}</span>` : ''}</div>`;
}

/* ===================== Loading screen ===================== */
let connected = false, minTime = false, entered = false;
requestAnimationFrame(() => setTimeout(() => ($('barFill').style.width = '92%'), 50));
setTimeout(() => { minTime = true; tryEnter(); }, 1800);
setTimeout(() => { if (!entered) $('loadMsg').textContent = 'Waking the game server. Free hosting naps when idle, so this can take a minute.'; }, 5000);
socket.on('connect', () => { connected = true; $('retryBtn').classList.add('hidden'); tryEnter(); });
socket.on('connect_error', () => {
  if (entered) return;
  $('loadMsg').textContent = "Can't reach the game server yet. Still trying…";
  $('retryBtn').classList.remove('hidden');
});
$('retryBtn').onclick = () => location.reload();
socket.on('disconnect', () => { if (entered) overlay('Connection lost', 'You were disconnected from the game server, so this room has ended.'); });
function tryEnter() {
  if (entered || !connected || !minTime) return;
  entered = true;
  $('barFill').style.width = '100%';
  setTimeout(() => { showPage('home'); if (!$('nameInput').value) $('nameInput').focus({ preventScroll: true }); }, 300);
}

/* ===================== Home ===================== */
const slots = $('slots');
slots.insertAdjacentHTML('afterbegin', '<i></i>'.repeat(4));
function paintSlots() {
  const v = $('codeInput').value;
  slots.querySelectorAll('i').forEach((el, i) => {
    el.textContent = v[i] || '';
    el.classList.toggle('cur', i === Math.min(v.length, 3));
  });
}
$('codeInput').addEventListener('focus', () => { slots.classList.add('on'); paintSlots(); });
$('codeInput').addEventListener('blur', () => slots.classList.remove('on'));
$('codeInput').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); clearErr(); paintSlots(); });
$('codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('joinBtn').click(); });
$('nameInput').addEventListener('input', clearErr);
const invite = new URLSearchParams(location.search).get('room');
if (invite) { $('codeInput').value = invite.replace(/\D/g, '').slice(0, 4); paintSlots(); }

function clearErr() { $('homeError').innerHTML = ''; }
function showErr(msg) {
  $('homeError').innerHTML = ICONS.warn + '<span>' + esc(msg) + '</span>';
  const s = $('sheet');
  s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
}
$('createBtn').onclick = () => {
  setBusy($('createBtn'), true);
  socket.emit('createRoom', $('nameInput').value, (res) => {
    setBusy($('createBtn'), false);
    if (!res.ok) showErr(res.error); else clearErr();
  });
};
$('joinBtn').onclick = () => {
  const code = $('codeInput').value;
  if (code.length !== 4) { showErr('Enter the 4-digit room code'); return; }
  setBusy($('joinBtn'), true);
  socket.emit('joinRoom', { code, name: $('nameInput').value }, (res) => {
    setBusy($('joinBtn'), false);
    if (!res.ok) showErr(res.error); else clearErr();
  });
};

/* ===================== Actions ===================== */
function copy(text, okMsg) {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(okMsg), () => toast(text, true));
}
$('copyBtn').onclick = () => state && copy(state.code, 'Room code copied');
$('linkBtn').onclick = () => state && copy(location.origin + location.pathname + '?room=' + state.code, 'Invite link copied');
$('startBtn').onclick = () => socket.emit('startGame');
$('againBtn').onclick = () => socket.emit('startGame');
$('leaveBtn').onclick = () => location.reload();
$('passBtn').onclick = () => {
  if (selected === null) return;
  socket.emit('passToken', selected);
  selected = null;
};
$('doneBtn').onclick = () => socket.emit('pressDone');
$('pool').onclick = (e) => {
  const b = e.target.closest('button[data-i]');
  if (b && state && state.turnId === state.you) socket.emit('pickToken', +b.dataset.i);
};
$('hand').onclick = (e) => {
  const b = e.target.closest('button[data-i]');
  if (b) selectToken(+b.dataset.i);
};

socket.on('state', (s) => { state = s; selected = null; render(); });
socket.on('notice', (msg) => toast(msg, true));
socket.on('roomClosed', () => overlay('Room closed', 'A player left, so the room was closed.'));

/* ===================== Rendering ===================== */
function render() {
  if (!state) return;
  if (state.phase === 'lobby') return renderLobby();
  if (state.phase === 'finished') return renderResult();
  renderGame();
}

function renderLobby() {
  showPage('lobby');
  prevHand = [];
  $('codeBoxes').innerHTML = state.code.split('').map((d) => `<i>${d}</i>`).join('');
  const host = state.players.find((p) => p.id === state.hostId);
  let html = state.players.map((p, i) => `<li class="${shownIds.has(p.id) ? '' : 'enter'}">${avatar(p, i)}<div><span class="nm">${esc(p.name)}${p.id === state.you ? ' (you)' : ''}</span><span class="sub">${p.id === state.hostId ? 'Host · ' : ''}Seat ${i + 1}</span></div></li>`).join('');
  for (let k = state.players.length; k < state.maxPlayers; k++) {
    html += `<li class="empty"><div class="av ghost"></div><div><span class="nm">Open seat</span><span class="sub dots">Waiting for a player</span></div></li>`;
  }
  shownIds = new Set(state.players.map((p) => p.id));
  $('lobbyPlayers').innerHTML = html;
  $('seatCount').textContent = `${state.players.length}/${state.maxPlayers}`;
  const isHost = state.you === state.hostId;
  const enough = state.players.length >= state.minPlayers;
  const missing = state.minPlayers - state.players.length;
  $('startBtn').classList.toggle('hidden', !isHost);
  $('startBtn').disabled = !enough;
  $('lobbyMsg').textContent = !enough
    ? `Waiting for ${missing} more player${missing > 1 ? 's' : ''}. Share the code above.`
    : isHost ? 'Everyone is here. Start when you are ready.' : `Waiting for ${host.name} to start the game.`;
}

function renderGame() {
  showPage('game');
  shownIds.clear();
  const me = state.players.find((p) => p.id === state.you);
  const n = state.players.length;
  const drafting = state.phase === 'drafting';
  const passing = state.phase === 'passing';
  const myTurn = state.turnId === state.you;
  const turnPlayer = state.players.find((p) => p.id === state.turnId);
  $('roomTag').textContent = 'Room ' + state.code;

  // players, in passing order
  $('gamePlayers').innerHTML = state.players.map((p, i) => {
    const turn = p.id === state.turnId && !p.place;
    const sub = p.place ? `${badge(p.place)}${placeLabel(p.place)}` : turn ? (p.id === state.you ? 'Your turn' : 'Their turn') : `${p.count} tokens`;
    return `<div class="pl${turn ? ' turn' : ''}">${avatar(p, i)}<span class="nm">${esc(p.name)}${p.id === state.you ? ' (you)' : ''}</span>
      <div class="pips">${p.place ? '' : '<i></i>'.repeat(p.count)}</div><span class="sub">${sub}</span></div>${i < n - 1 ? `<span class="arr">${ICONS.arrow}</span>` : ''}`;
  }).join('');

  // status sentence
  let msg;
  if (drafting) msg = myTurn ? 'Your turn. Pick a mystery token.' : `${esc(turnPlayer.name)} is picking a token…`;
  else if (me.place) msg = `You finished ${placeLabel(me.place)}. Waiting for the others…`;
  else if (myTurn) { const nx = nextActiveAfter(state.you); msg = `Your turn. Choose a token to pass to ${esc(nx ? nx.name : 'the next player')}.`; }
  else msg = `${esc(turnPlayer.name)} is choosing a token to pass…`;
  $('status').classList.toggle('mine', myTurn && !me.place);
  $('status').innerHTML = `<span>${msg}</span>`;

  // mystery pool: taken tokens leave an empty slot
  $('poolWrap').classList.toggle('hidden', !drafting);
  const pool = $('pool');
  pool.style.setProperty('--m', Math.ceil(state.pool.length / 2));
  pool.style.setProperty('--d', state.pool.length);
  pool.innerHTML = state.pool.map((open, i) => open
    ? `<button class="token back${myTurn ? ' go' : ''}" data-i="${i}" ${myTurn ? '' : 'disabled'} aria-label="Mystery token ${i + 1}"><b>3</b></button>`
    : '<div class="token slot"></div>').join('');

  // hand (new arrivals animate in; empty seats show placeholders while drafting)
  const canSelect = passing && myTurn && !me.place;
  $('handTitle').textContent = state.myHand.length === 4 ? 'You hold four. Pass one.' : 'Your hand';
  const left = {};
  prevHand.forEach((t) => (left[t] = (left[t] || 0) + 1));
  let hh = state.myHand.map((t, i) => {
    const isNew = !left[t]; if (!isNew) left[t]--;
    return `<button class="token t-${t}${canSelect ? ' go' : ''}${isNew && prevHand.length ? ' arrive' : ''}" data-i="${i}" ${canSelect ? '' : 'disabled'} aria-label="${BIRD_NAMES[t]}">${BIRDS[t]}<span>${BIRD_NAMES[t]}</span></button>`;
  }).join('');
  if (drafting) for (let k = state.myHand.length; k < 3; k++) hh += '<div class="token slot"></div>';
  $('hand').innerHTML = hh;
  prevHand = state.myHand.slice();

  const showActions = passing && !me.place;
  $('passBtn').classList.toggle('hidden', !showActions);
  $('doneZone').classList.toggle('hidden', !showActions);
  $('board').classList.toggle('solo', !showActions);
  updateButtons();
}

function selectToken(i) {
  const me = state.players.find((p) => p.id === state.you);
  if (state.phase !== 'passing' || state.turnId !== state.you || me.place) return;
  selected = selected === i ? null : i;
  document.querySelectorAll('#hand .token').forEach((el, idx) => el.classList.toggle('sel', idx === selected));
  updateButtons();
}

function updateButtons() {
  if (!state || state.phase !== 'passing') return;
  const me = state.players.find((p) => p.id === state.you);
  const myTurn = state.turnId === state.you;
  const nx = nextActiveAfter(state.you);
  $('passBtn').disabled = !(myTurn && !me.place && selected !== null);
  $('passBtn').innerHTML = myTurn
    ? (selected === null ? 'Select a token to pass' : `Pass ${BIRD_NAMES[state.myHand[selected]]} ${ICONS.arrow} ${esc(nx ? nx.name : '')}`)
    : 'Waiting for your turn…';

  const need = state.passesNeeded;
  const done = Math.min(state.passes, need);
  $('ticks').innerHTML = Array.from({ length: need }, (_, i) => `<i class="${i < done ? 'f' : ''}"></i>`).join('');
  $('rotText').innerHTML = state.doneUnlocked
    ? ICONS.unlock + 'Done is unlocked'
    : ICONS.lock + `Done unlocks after one full round (${done}/${need})`;

  const hasThree = state.myHand.length === 3 && state.myHand.every((t) => t === state.myHand[0]);
  $('doneBtn').disabled = !(state.doneUnlocked && hasThree && !me.place);
  $('doneSub').textContent = hasThree
    ? (state.doneUnlocked ? 'Three matching birds. Go!' : 'Locked until one full round is played')
    : 'Collect three matching birds';
}

function renderResult() {
  showPage('result');
  prevHand = [];
  const me = state.players.find((p) => p.id === state.you);
  const n = state.players.length;
  const titles = {
    win1: ['You won.', 'First to shout Done. Nicely played.'],
    win2: ['Nicely done.', 'You finished in the winning spots.'],
    lose: ['You lost this round.', 'It happens to the best of us. Rematch?'],
  };
  const t = me.place === 1 ? titles.win1 : me.place === n ? titles.lose : titles.win2;
  $('resTitle').textContent = t[0];
  $('resSub').textContent = t[1];

  // podium: 2nd | 1st | last (centre = winner)
  const sorted = [...state.players].sort((a, b) => a.place - b.place);
  const order = n === 3 ? [1, 0, 2] : sorted.map((_, i) => i);
  $('podium').innerHTML = order.map((idx, k) => {
    const p = sorted[idx];
    const orig = state.players.findIndex((x) => x.id === p.id);
    const cls = p.place === 1 ? 'p1' : p.place === n ? 'p3' : 'p2';
    return `<div class="pod ${cls}${p.id === state.you ? ' me' : ''}" style="animation-delay:${k * 0.12}s">
      ${avatar(p, orig)}<span class="nm">${esc(p.name)}${p.id === state.you ? ' (you)' : ''}</span>
      <div class="step">${p.place === n ? ICONS.x : p.place}<small>${placeLabel(p.place)}</small></div></div>`;
  }).join('');

  const isHost = state.you === state.hostId;
  $('againBtn').classList.toggle('hidden', !isHost);
  $('againMsg').textContent = isHost ? '' : 'Waiting for the host to start the next game…';

  if (lastRoundShown !== state.round) {
    lastRoundShown = state.round;
    if (me.place !== n) confetti();
  }
}

function confetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#c4472b', '#d9a032', '#4f7a3b', '#3b7a8c', '#7a4a6b'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2.5 + Math.random() * 2 + 's';
    c.style.animationDelay = Math.random() * 0.8 + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}

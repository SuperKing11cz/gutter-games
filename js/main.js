// Screens and flow: lobby, camera check, game picker, instructions, countdown, game, scores, ceremony.
{
const $ = id => document.getElementById(id), cv = $('stage'), g = cv.getContext('2d');
const NAMES = ['Cardboard Carl', 'Twitchy Vince', 'Bag Lady Bev', 'Dizzy Liz'], PTS = [10, 7, 4, 2];
add(class { static id = 'kart'; static title = 'Gutter Grand Prix'; static icon = 'trolley'; static kart = true; static song = '';
  static how = 'Three laps by shopping trolley. Hold an imaginary wheel and turn it. Raise a hand to throw things!'; static keyHelp = 'left and right steer, up throws';
  static demo(b, t) { const a = Math.sin(t * 2) * .6; b.t.l = [-.75 * Math.cos(a), .35 - .75 * Math.sin(a)]; b.t.r = [.75 * Math.cos(a), .35 + .75 * Math.sin(a)]; } });
let cfg = { n: 2, ctrl: ['cam', 'cam', 'cam', 'cam'], names: [...NAMES], len: 5, pick: 0, lvl: 1, face: true };
try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem('gutter-games') || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem('gutter-games', JSON.stringify(cfg)); } catch (e) {} };

let sideways = false, state = 'lobby', st = 0, ps = [], game = null, cup = null, party = null, res = null, busy = false, frameEl = null, demoB = new Body('bot'), extras = LOOKS.map(() => new Body('bot'));
const turned = () => sideways && innerWidth < innerHeight, SW = () => turned() ? innerHeight : innerWidth, SH = () => turned() ? innerWidth : innerHeight;
function fit() {
  const t = turned(), b = document.body, r = Math.min(devicePixelRatio || 1, 2, 2200 / SW()); Cam.turned = t; b.classList.toggle('turned', t); b.classList.toggle('small', SW() <= 760 || SH() <= 500);
  b.style.width = t ? SW() + 'px' : ''; b.style.height = t ? SH() + 'px' : ''; b.style.setProperty('--tx', innerWidth + 'px'); cv.width = Math.round(SW() * r); cv.height = Math.round(SH() * r);
}
// Android can lock the screen to landscape in full screen. iPhones cannot, so there the page is turned by hand.
async function goSideways(on) {
  if (on) { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) { console.info('no orientation lock, turning the page', e.name); } }
  else { try { screen.orientation.unlock(); } catch (e) {} if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); }
  sideways = on; $('turn').textContent = on ? 'Play upright' : 'Play sideways'; $('turn').setAttribute('aria-pressed', on); fit();
}

function show(s) {
  state = s; st = 0; $('lobby').hidden = s !== 'lobby'; $('quit').hidden = s === 'lobby'; ps.forEach(p => { p.low = false; p.ready = false; });
  const label = { check: 'Start now', how: 'Start now', result: cup && cup.list.length > 1 ? cup.k < cup.list.length - 1 ? 'Next game' : 'Crown the champion' : 'Play again', cup: 'New party' }[s]; $('go').hidden = !label; $('go').textContent = label || ''; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
const fail = t => { $('err').textContent = t; $('err').hidden = !t; };
const humans = () => ps.filter(p => p.b.kind !== 'bot'), cams = () => ps.filter(p => p.b.kind === 'cam');
// Hands must have been down on this screen before raising one counts
function hands() { let fresh = false; for (const p of humans()) { const up = p.b.raised() && !p.b.lost(); if (!up) p.low = true; else if (p.low && !p.ready) { p.ready = true; fresh = true; Snd.pick(); } } return fresh; }

function seat() { ps = NAMES.map((n, i) => { const kind = i < cfg.n ? cfg.ctrl[i] : 'bot'; return { i, b: new Body(kind), name: (i < cfg.n && cfg.names[i].trim()) || n, look: LOOKS[i], skill: SKILL[cfg.lvl], face: null }; }); }
async function begin() {
  if (busy) return; busy = true; Snd.init(); fail(''); seat(); const c = cams();
  try {
    if (c.length) { $('start').textContent = 'Allow the camera'; await Cam.open(c.map(p => p.b), t => { $('start').textContent = t; }); if (!c.every(p => p.b.kind === 'cam')) return; show('check'); }
    else newCup();
  } catch (e) {
    console.warn(e); Cam.stop(); show('lobby');
    fail(e.name === 'NotAllowedError' ? 'The camera is blocked. Allow it for this page and try again, or set players to keys.' : e.name === 'NotFoundError' ? 'No camera found. Plug one in, or set players to keys.' : e.name === 'NotReadableError' ? 'Another app is using the camera. Close it and try again.' : 'Motion tracking could not start (' + e.message + '). Set players to keys to play without it.');
  } finally { busy = false; label(); }
}
const shuffle = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
function newCup() { const list = cfg.len ? shuffle(GAMES).slice(0, cfg.len) : [GAMES[cfg.pick]]; cup = { list, k: 0, pts: [0, 0, 0, 0], last: [0, 0, 0, 0] }; party = null; turn(); }
function turn() { if (cup.list.length > 1) { show('spin'); lit = -1; } else how(); }
function how() { game = null; demoB = new Body('bot'); show('how'); if (cup.k === 0) { const i = Math.floor(rnd(4)); Voice.speak(i, Voice.pick('start')); } }
function count() { const G = cup.list[cup.k]; Voice.hush(); if (G.kart) return kart(); ps.forEach(p => { strike(p.b, ''); p.b.t.lean = p.b.t.x = p.b.t.bob = 0; p.b.settle(); }); game = new G(ps); lastN = 4; show('count'); }
function finish(marks, labels) {
  const order = ps.map(p => p.i).sort((a, b) => marks[b] - marks[a]), final = cup.list.length > 1 && cup.k === cup.list.length - 1, got = [0, 0, 0, 0], place = [0, 0, 0, 0];
  order.forEach((i, j) => { place[i] = j && Math.abs(marks[i] - marks[order[j - 1]]) < 1e-6 ? place[order[j - 1]] : j; got[i] = PTS[place[i]] * (final ? 2 : 1); cup.pts[i] += got[i]; }); cup.last = place;
  res = { order, place, got, labels, final, title: cup.list[cup.k].title }; Snd.tune(''); Snd.win(); Snd.crowd(); show('result'); Voice.speak(order[0], Voice.pick('win'));
}
function next() {
  if (state === 'check') return newCup(); if (state === 'how') return count(); if (state === 'cup') return newCup();
  if (state === 'result') { if (cup.list.length === 1) { cup.pts = [0, 0, 0, 0]; return how(); } if (++cup.k < cup.list.length) return turn(); const o = ps.map(p => p.i).sort((a, b) => cup.pts[b] - cup.pts[a] || cup.last[a] - cup.last[b]); party = new Ceremony(ps, o, cup.pts); Snd.tune('romp'); show('cup'); }
}
function lobby() { endKart(); Cam.stop(); Cam.bodies = []; Voice.hush(); Snd.tune(''); game = party = cup = null; ps = []; show('lobby'); }

// The kart race is the original game in a frame. It listens to our camera instead of opening its own.
function kart() {
  show('kart'); const f = frameEl = document.createElement('iframe'); f.src = 'kart/index.html'; f.id = 'kart'; f.title = 'Kart race'; f.allow = 'autoplay'; document.body.append(f); const t0 = performance.now();
  const wait = setInterval(() => {
    if (frameEl !== f) return clearInterval(wait); const w = f.contentWindow;
    if (w && w.partyRace && w.partyRace.ready()) { clearInterval(wait); w.focus(); w.partyRace({ names: ps.map(p => p.name), colors: PCOL, ctrls: humans().map(p => p.b.kind), lvl: cfg.lvl, trk: Math.floor(rnd(4)), sound: Snd.on, cam: Cam, done(order) { if (frameEl !== f) return; endKart(); const m = [0, 0, 0, 0]; order.forEach((i, j) => { m[i] = 4 - j; }); finish(m, m.map(v => ['1st', '2nd', '3rd', '4th'][4 - v])); } }); }
    else if (performance.now() - t0 > 40000) { clearInterval(wait); endKart(); console.warn('kart race did not load'); finish([0, 0, 0, 0], ['Broke down', 'Broke down', 'Broke down', 'Broke down']); }
  }, 200);
}
function endKart() { Cam.tap = null; if (frameEl) { frameEl.remove(); frameEl = null; focus(); } }

let lit = -1, lastN = 0, prev = 0;
function frame(dt) {
  Clock.ms += dt * 1000; st += dt; const G = cup && cup.list[cup.k];
  if (state === 'lobby') extras.forEach((b, i) => { GAMES[(Math.floor(Clock.ms / 5000) + i * 3) % GAMES.length].demo(b, Clock.ms / 1000 + i); b.drive(dt); });
  else if (state === 'play' || state === 'count') { if (state === 'play') game.control(dt); for (const p of ps) if (p.b.kind !== 'cam') p.b.drive(dt); }
  else if (state !== 'kart') for (const p of ps) if (p.b.kind !== 'cam') { if (p.b.kind !== 'bot') strike(p.b, keyPose(keysOf(p.b.kind))); else if (state === 'how') G.demo(p.b, st + p.i * .4); else strike(p.b, state === 'result' && res.place[p.i] === 0 && Math.sin(st * 6) > 0 ? 'UP' : ''); p.b.t.bob = 0; p.b.drive(dt); }
  if (state === 'spin') { const at0 = GAMES.indexOf(G), n = GAMES.length, k = Math.min(1, st / 2.6), i = ((at0 - Math.floor(22 * (1 - k) ** 2)) % n + n * 3) % n; if (i !== lit) { lit = i; Snd.note(500 + i * 40, .05, 'square', .1); if (k === 1) Snd.ding(); } if (st > 3.9) how(); }
  if (state === 'how') { G.demo(demoB, st); demoB.drive(dt); hands(); const h = humans(); if (st > 1.5 && (h.every(p => p.ready) || (st > 25 && h.some(p => p.ready)))) count(); }
  if (state === 'check') { hands(); if (st > 1 && cams().every(p => p.ready)) newCup(); }
  if (state === 'count') { const n = Math.ceil(3 - st); if (n !== lastN) { lastN = n; Snd.beep(n <= 0); } if (st >= 3) { ps.forEach(p => p.b.settle()); show('play'); Snd.tune(G.song); if (G.song) Snd.music(0); } }
  if (state === 'play') { game.tick(dt); if (G.song) Snd.music(game.t); if (game.over) { const s = game; show('hold'); Snd.ding(); game = s; } }
  if (state === 'hold') { game.fx.step(dt); if (st > 1.6) finish(game.marks(), ps.map(p => game.label(p.i))); }
  if (state === 'result' && st > 3 && (hands() || st > 40 && cup.list.length > 1)) next();
  if (state === 'cup') { party.step(dt); Snd.music(party.t); if (st > 12 && hands()) next(); }
}

const title = (s, y = 80, size = 84) => txt(g, s, 800, y, size, { c: '#ffd23f', max: 1500 });
function paint() {
  const k = Math.min(cv.width / W, cv.height / H); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#15181d'; g.fillRect(0, 0, cv.width, cv.height); if (state === 'kart') { g.setTransform(k, 0, 0, k, (cv.width - W * k) / 2, (cv.height - H * k) / 2); title('Fetching the trolleys...', 450); return; }
  const sh = game && (state === 'play' || state === 'hold') ? game.shake * 14 : 0; g.setTransform(k, 0, 0, k, (cv.width - W * k) / 2 + rnd(sh, -sh) * k, (cv.height - H * k) / 2 + rnd(sh, -sh) * k);
  for (const p of ps) p.face = cfg.face && p.b.kind === 'cam' && !['check', 'cup', 'spin'].includes(state) ? Cam.face(p.b) : null;
  const G = cup && cup.list[cup.k];
  if (state === 'lobby') { backdrop(g, 'street'); extras.forEach((b, i) => guy(g, b.p, 840 + i * 205, 560 + (i % 2) * 40, 66, LOOKS[i], { mood: 'happy' })); }
  else if (state === 'check') check();
  else if (state === 'spin') {
    backdrop(g, 'stage'); title(cup.k === cup.list.length - 1 ? 'Final game: double points!' : `Game ${cup.k + 1} of ${cup.list.length}`);
    GAMES.forEach((q, i) => { const x = 175 + (i % 6) * 250, y = 330 + Math.floor(i / 6) * 270, on = i === lit, s = on ? 1.08 + (st > 2.6 ? Math.sin(st * 9) * .04 : 0) : 1; g.globalAlpha = st > 2.6 && !on ? .35 : 1; at(g, x, y, 0, s, () => { rr(g, -112, -118, 224, 236, 16, on ? '#ffb52e' : '#efe6cc', 8); item(g, q.icon, 0, -24, 1.7); txt(g, q.title, 0, 84, 28, { c: INK, out: 0, max: 200 }); }); g.globalAlpha = 1; });
  } else if (state === 'how') {
    backdrop(g, 'wall'); title(G.title, 78, 92); rr(g, 60, 150, 560, 460, 18, '#1c1a17b8'); guy(g, demoB.p, 340, 310, 82, { ...LOOKS[1], coat: '#c9803a', trim: '#8f5722', hat: '#7fc24a' }, { mood: 'happy', run: G.id === 'sneak' && st % 4 < 2.6 ? st * 15 : null });
    g.font = '46px "Permanent Marker",sans-serif'; const L = wrap(g, G.how, 850); L.forEach((l, i) => txt(g, l, 670, 240 + i * 62, 46, { al: 'left' })); if (humans().some(p => p.b.kind !== 'cam')) { g.font = '28px "Permanent Marker",sans-serif'; wrap(g, 'Keys: ' + G.keyHelp, 850).forEach((l, i) => txt(g, l, 670, 270 + L.length * 62 + i * 38, 28, { al: 'left', c: '#ffd23f' })); }
    txt(g, humans().some(p => p.b.kind !== 'cam') ? 'Ready? Raise a hand, or press up!' : 'Ready? Raise a hand!', 670, 560, 44, { al: 'left', c: '#7fe08a' });
    ps.forEach((p, i) => { const x = 200 + i * 400, ok = p.b.kind === 'bot' || p.ready; rr(g, x - 170, 640, 340, 240, 16, ok ? '#3f8f5acc' : '#1c1a17b8', 5); g.save(); g.beginPath(); g.rect(x - 166, 600, 332, 222); g.clip(); guy(g, p.b.p, x, 745, 44, p.look, { face: p.face, legs: false }); g.restore(); txt(g, p.name, x, 850, 28, { c: PCOL[i], max: 320 }); txt(g, p.b.kind === 'bot' ? 'RIVAL' : ok ? 'READY' : p.b.lost() ? 'Where are you?' : '', x, 668, 26, { c: p.b.lost() ? '#ffb52e' : '#fff' }); });
  } else if (game && ['count', 'play', 'hold'].includes(state)) {
    game.draw(g); game.fx.draw(g); const l = state === 'play' ? game.left() : ''; if (l !== '') { disc(g, 800, 46, 40, l <= 5 ? '#e2503f' : '#1c1a17', 5); txt(g, String(l), 800, 48, 40, { out: 0 }); }
    if (state === 'count') { g.fillStyle = '#0006'; g.fillRect(-500, 0, W + 1000, H); const n = Math.max(1, Math.ceil(3 - st)); txt(g, String(n), 800, 440, 330 + (st % 1) * 60, { c: '#ffb52e', out: .06 }); } else if (state === 'play' && game.t < .8) txt(g, 'GO!', 800, 440, 300, { c: '#7fe08a', out: .06 }); if (state === 'hold') txt(g, "TIME'S UP!", 800, 430, 170, { c: '#ffd23f', out: .1 });
  } else if (state === 'result') result(); else if (state === 'cup') party.draw(g);
  if (SW() < SH() && state !== 'lobby') { g.setTransform(1, 0, 0, 1, 0, 0); txt(g, 'Turn your phone sideways', cv.width / 2, cv.height * .16, cv.width * .055, { c: '#ffb52e' }); }
}
function check() {
  backdrop(g, 'alley'); title('Get everyone in the picture', 60, 60); const v = Cam.vid, c = cams(); if (v && v.readyState >= 2) {
    const [src, vw, vh] = Cam.frame(), q = Math.min(1180 / vw, 640 / vh), w = vw * q, h = vh * q, ox = 800 - w / 2, oy = 110; rr(g, ox - 10, oy - 10, w + 20, h + 20, 12, INK); g.save(); g.translate(ox + w, oy); g.scale(-1, 1); g.drawImage(src, 0, 0, w, h); g.restore();
    g.save(); g.beginPath(); g.rect(ox, oy, w, h); g.clip(); c.forEach(p => { const b = p.b; if (b.lost() || !b.hist.length) return; const P = b.hist[b.hist.length - 1].P.map(a => [ox + a[0] * h, oy + a[1] * h]); path(g, [5, 3, 1, 2, 4, 6].map(i => P[i]), INK, 18); path(g, [5, 3, 1, 2, 4, 6].map(i => P[i]), PCOL[p.i], 11); txt(g, p.name, P[0][0], Math.max(oy + 26, P[0][1] - b.u * h * 1.1), 32, { c: PCOL[p.i] }); if (p.ready) txt(g, 'READY', P[0][0], (P[1][1] + P[2][1]) / 2 + 40, 40, { c: '#7fe08a' }); }); g.restore();
  }
  c.forEach((p, j) => { const x = 800 + (j - (c.length - 1) / 2) * 300, y = 775; rr(g, x - 138, y - 22, 276, 44, 8, p.ready ? '#3f8f5a' : PCOL[p.i], 4); txt(g, p.ready ? 'Ready' : p.b.lost() ? p.name + '?' : 'Raise a hand', x, y, 24, { max: 260 }); });
}
function result() {
  backdrop(g, 'stage'); const top = ps.filter(p => !res.place[p.i]).map(p => p.name); txt(g, top.length > 2 ? 'Dead heat!' : top.length > 1 ? `${top[0]} and ${top[1]} tie!` : `${top[0]} wins!`, 750, 70, 60, { c: '#ffd23f', max: 860 }); if (res.final) txt(g, 'Double points', 750, 124, 32, { c: '#ff7fae' }); const party = cup.list.length > 1;
  res.order.forEach((i, j) => { const x = 200 + j * 400, place = res.place[i], rise = 1 - Math.pow(1 - clamp((st - .15 * (3 - j)) / .7, 0, 1), 3), h = (250 - place * 55) * rise, y = 800 - h; rr(g, x - 130, y, 260, h + 140, 8, PCOL[i], 7); guy(g, ps[i].b.p, x, y - 3 * 56 - (place ? 0 : Math.abs(Math.sin(st * 6)) * 24), 56, LOOKS[i], { face: ps[i].face, mood: place ? (place > 2 ? 'ouch' : 'ok') : 'happy' });
    txt(g, ['1st', '2nd', '3rd', '4th'][place], x, y + 38, 50); txt(g, ps[i].name, x, 806, 28, { max: 240 }); txt(g, res.labels[i], x, 842, 26, { c: '#efe6cc', max: 240 }); if (party) { rr(g, x - 125, 154, 250, 84, 10, '#1c1a17cc'); txt(g, '+' + res.got[i], x - 62, 196, 44, { c: '#7fe08a' }); txt(g, String(cup.pts[i] - Math.round(res.got[i] * (1 - clamp((st - 1) / 1.2, 0, 1)))), x + 56, 196, 54, { c: '#ffd23f' }); } });
  if (st > 3 && cams().length) txt(g, 'Raise a hand to go on', 800, 272, 30, { c: '#7fe08a' });
}

// Lobby controls
const seg = (id, items, get, set) => { const e = $(id), draw = () => { e.innerHTML = items.map((t, i) => `<button id="${id}${i}" aria-pressed="${get() === i}">${t}</button>`).join(''); }; draw(); e.onclick = v => { const b = v.target.closest('button'); if (!b) return; const i = +b.id.slice(id.length); set(i); save(); draw(); $(id + i).focus(); }; };
const label = () => { $('start').textContent = cfg.ctrl.slice(0, cfg.n).includes('cam') ? 'Turn on camera' : 'Start'; };
function who() {
  $('who').innerHTML = cfg.ctrl.slice(0, cfg.n).map((c, i) => `<div><i style="background:${PCOL[i]}"></i><input id="name${i}" aria-label="Name of player ${i + 1}" maxlength="16" placeholder="${NAMES[i]}"><select id="ctrl${i}" aria-label="Controls for player ${i + 1}">${[['cam', 'Webcam'], ['arrows', 'Arrows'], ['wasd', 'WASD']].map(([v, t]) => `<option value="${v}"${v === c ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('');
  for (let i = 0; i < cfg.n; i++) $('name' + i).value = cfg.names[i] === NAMES[i] ? '' : cfg.names[i]; label();
}
const lens = [5, 8, GAMES.length, 0], picks = () => { $('picks').hidden = !!cfg.len; };
seg('num', ['1', '2', '3', '4'], () => cfg.n - 1, i => { cfg.n = i + 1; who(); }); seg('len', ['5 games', '8 games', 'All ' + GAMES.length, 'Just one'], () => lens.indexOf(cfg.len), i => { cfg.len = lens[i]; picks(); }); seg('picks', GAMES.map(q => q.title), () => cfg.pick, i => { cfg.pick = i; });
seg('lvl', ['Sleepy', 'Normal', 'Mean'], () => cfg.lvl, i => { cfg.lvl = i; }); seg('face', ['Your real face', 'Cartoon'], () => cfg.face ? 0 : 1, i => { cfg.face = !i; }); picks(); who();
$('who').oninput = e => { if (e.target.id.startsWith('name')) { cfg.names[+e.target.id.slice(4)] = e.target.value; save(); } };
$('who').onchange = e => { if (!e.target.id.startsWith('ctrl')) return; const i = +e.target.id.slice(4), v = e.target.value; if (v !== 'cam') cfg.ctrl = cfg.ctrl.map((c, j) => j !== i && c === v ? 'cam' : c); cfg.ctrl[i] = v; save(); who(); };
$('start').onclick = begin; $('quit').onclick = lobby; $('go').onclick = next;
$('sound').onclick = e => { const on = !Snd.on; Snd.set(on); if (!on) Voice.hush(); if (frameEl && frameEl.contentWindow.partyRace) frameEl.contentWindow.partyRace.sound(on); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', on); e.target.blur(); };
if (!document.fullscreenEnabled) $('full').hidden = true; $('full').onclick = e => { e.target.blur(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { $('full').hidden = true; }); };
$('turn').hidden = !matchMedia('(pointer:coarse)').matches; $('turn').onclick = () => goSideways(!sideways); addEventListener('resize', fit); fit();
const loop = ms => { requestAnimationFrame(loop); const dt = Math.min(.05, (ms - prev) / 1000 || 0); prev = ms; frame(dt); paint(); };
document.fonts.load('40px "Permanent Marker"').catch(() => {}).then(() => { $('start').disabled = false; show('lobby'); requestAnimationFrame(loop); });
window.PARTY = { frame, paint, next, get state() { return state; }, get game() { return game; }, get ps() { return ps; }, get cup() { return cup; }, get res() { return res; }, get party() { return party; }, get frameEl() { return frameEl; }, cfg, count, GAMES }; // for tests
}

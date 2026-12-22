// Drawing. The stage is 1600 x 900; backgrounds reach 500 further on both sides for wide screens.
const W = 1600, H = 900, TAU = Math.PI * 2, INK = '#1c1a17', rnd = (a = 1, b = 0) => b + Math.random() * (a - b), pickOne = l => l[Math.floor(Math.random() * l.length)];
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function txt(g, s, x, y, size, { c = '#fff', al = 'center', out = .16, max } = {}) { g.font = `${size}px "Permanent Marker",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (out) { g.strokeStyle = INK; g.lineWidth = size * out * 1.6; g.strokeText(s, x, y, max); } g.fillStyle = c; g.fillText(s, x, y, max); }
function rr(g, x, y, w, h, r, c, line = 0) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } }
function disc(g, x, y, r, c, line = 0) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } }
function oval(g, x, y, a, b, c, rot = 0) { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fillStyle = c; g.fill(); }
function poly(g, pts, c, line = 0) { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); if (line) { g.lineWidth = line; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); } }
function path(g, pts, c, w) { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
const at = (g, x, y, rot, s, f) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (s !== 1) g.scale(s, s); f(g); g.restore(); };
function wrap(g, s, max) { const out = []; let l = ''; for (const w of s.split(' ')) { if (l && g.measureText(l + ' ' + w).width > max) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } out.push(l); return out; }
// Speech bubble with its tail pointing at (tx, ty)
function bubble(g, s, x, y, size, tx, ty, c = '#efe6cc', max = 520) {
  g.font = `${size}px "Permanent Marker",sans-serif`; const L = wrap(g, s, max), w = Math.max(...L.map(l => g.measureText(l).width)) + size * 1.4, h = L.length * size * 1.2 + size * .9, a = Math.atan2(ty - y, tx - x);
  poly(g, [[x + Math.cos(a + 1.57) * 24, y + Math.sin(a + 1.57) * 24], [tx, ty], [x + Math.cos(a - 1.57) * 24, y + Math.sin(a - 1.57) * 24]], c, 5); rr(g, x - w / 2, y - h / 2, w, h, 26, c, 5);
  poly(g, [[x + Math.cos(a + 1.57) * 20, y + Math.sin(a + 1.57) * 20], [lerp(x, tx, .9), lerp(y, ty, .9)], [x + Math.cos(a - 1.57) * 20, y + Math.sin(a - 1.57) * 20]], c); L.forEach((l, i) => txt(g, l, x, y + (i - (L.length - 1) / 2) * size * 1.2, size, { c: INK, out: 0 }));
}

// Night city, painted once per look. kind: street, wall, alley, sky, stage
const scenes = {};
function backdrop(g, kind) {
  if (!scenes[kind]) {
    const cv = scenes[kind] = document.createElement('canvas'); cv.width = W + 1000; cv.height = H; const c = cv.getContext('2d'), R = seeded(kind.length * 977 + kind.charCodeAt(0) * 31), w = cv.width;
    const [a, b, d] = { street: ['#1a2036', '#5a4166', '#c9774f'], sky: ['#27406b', '#7d86a8', '#e8a878'], alley: ['#12161f', '#232b38', '#3a3f48'], stage: ['#1b1330', '#4b2458', '#a13d5c'], wall: ['#141a24', '#2c3442', '#4d4a52'] }[kind];
    const f = c.createLinearGradient(0, 0, 0, 640); f.addColorStop(0, a); f.addColorStop(.6, b); f.addColorStop(1, d); c.fillStyle = f; c.fillRect(0, 0, w, H);
    if (kind !== 'alley') { for (let i = 0; i < 90; i++) { c.globalAlpha = R() * .7; disc(c, R() * w, R() * 330, 1 + R() * 1.6, '#fff'); } c.globalAlpha = 1; disc(c, 2010, 120, 52, '#f4e7c4'); disc(c, 1990, 108, 46, a); }
    for (const [base, lo, hi, col, lit] of [[660, 170, 380, '#2a2d44', .25], [690, 90, 260, '#1c1f2e', .35]]) for (let x = -20; x < w;) { const bw = 80 + R() * 130, bh = lo + R() * (hi - lo); c.fillStyle = col; c.fillRect(x, base - bh, bw + 2, bh + 60); if (R() < .4) c.fillRect(x + bw * .4, base - bh - 40, 5, 40); if (R() < .3) c.fillRect(x + bw * .2, base - bh - 22, 34, 22); for (let wy = base - bh + 16; wy < base - 20; wy += 27) for (let wx = x + 12; wx < x + bw - 16; wx += 23) if (R() < lit) { c.fillStyle = R() < .8 ? '#e8b85a' : '#8fc4d8'; c.globalAlpha = .4 + R() * .5; c.fillRect(wx, wy, 11, 15); c.globalAlpha = 1; } x += bw; }
    if (kind === 'alley' || kind === 'wall') { c.fillStyle = kind === 'alley' ? '#5b3d35' : '#4a3a3c'; c.fillRect(0, 0, w, 690); for (let y = 0; y < 690; y += 26) for (let x = (y / 26) % 2 * 32 - 32; x < w; x += 64) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,220,190'},${R() * .13})`; c.fillRect(x + 2, y + 2, 60, 22); c.fillStyle = '#0003'; c.fillRect(x, y, 64, 2); c.fillRect(x, y, 2, 26); }
      for (const [s, x, y, q, col] of [['NO HOME', 640, 220, -.08, '#e2503f'], ['STEVE WAS HERE', 1330, 330, .05, '#3a9be0'], ['EAT THE RENT', 2010, 200, -.05, '#f0a81c'], ['soup?', 240, 330, .1, '#7fc24a']]) { c.save(); c.translate(x, y); c.rotate(q); c.globalAlpha = .4; txt(c, s, 0, 0, 62, { c: col, out: 0 }); c.restore(); }
      const v = c.createLinearGradient(0, 0, 0, 690); v.addColorStop(0, '#000a'); v.addColorStop(.6, '#0002'); c.fillStyle = v; c.fillRect(0, 0, w, 690); }
    if (kind === 'stage') { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = 180 + i * 280, v = c.createLinearGradient(0, 0, 0, 700); v.addColorStop(0, ['#ff5f9e55', '#ffb52e44', '#3a9be044'][i % 3]); v.addColorStop(1, '#0000'); poly(c, [[x - 14, 0], [x + 14, 0], [x + 170, 720], [x - 170, 720]], v); } c.globalCompositeOperation = 'source-over'; }
    const s = c.createLinearGradient(0, 680, 0, H); s.addColorStop(0, '#4a4b50'); s.addColorStop(1, '#2c2d31'); c.fillStyle = s; c.fillRect(0, 690, w, 210); c.fillStyle = '#77787c'; c.fillRect(0, 686, w, 10); c.fillStyle = '#0006'; c.fillRect(0, 696, w, 5);
    for (let i = 0; i < 70; i++) oval(c, R() * w, 712 + R() * 180, 6 + R() * 50, 2 + R() * 7, R() < .5 ? '#0002' : '#ffffff0b');
  }
  g.drawImage(scenes[kind], -500, 0);
}

// The four contestants
const LOOKS = [{ coat: '#a8743c', trim: '#7b5227', skin: '#d9a07c', hair: '#8b8176', hat: '#d8402f', beard: 1 }, { coat: '#3c4148', trim: '#24272b', skin: '#ecccab', hair: '#3c2c1f', hat: '#e8a51c' }, { coat: '#2f7fbd', trim: '#1f5a88', skin: '#dba988', hair: '#cfcac0', hat: '#efe6cc', bun: 1 }, { coat: '#8a4fc4', trim: '#5f3190', skin: '#8f6042', hair: '#ff5f9e', hat: '#43c08a', mohawk: 1 }];
// Person from a skeleton: (x, y) is the middle of the shoulders and s the shoulder width in pixels.
// mood: ok, ouch, happy. face: a canvas with the player's own live face. run: leg phase. held: item in the right hand
function guy(g, p, x, y, s, look, { mood = 'ok', face = null, run = null, legs = true, held = '', rot = 0, squash = 1, glow = '', back = false } = {}) {
  g.save(); g.translate(x, y); if (rot) { g.translate(0, 3 * s); g.rotate(rot); g.translate(0, -3 * s); } g.scale(s, s * squash); if (squash !== 1) g.translate(0, 3 * (1 / squash - 1));
  const q = i => p[i], sh = [(q(1)[0] + q(2)[0]) / 2, (q(1)[1] + q(2)[1]) / 2], hip = [(q(7)[0] + q(8)[0]) / 2 * .5, 1.45 + sh[1] * .3];
  if (legs) { oval(g, 0, 3, .95, .13, '#0005'); for (const d of [-1, 1]) { const f = run === null ? 0 : Math.sin(run + (d > 0 ? Math.PI : 0)), k = [hip[0] + d * .3 + f * .25, 2.15 - Math.max(0, f) * .3], a = [d * .36 + f * .45, 2.85 - Math.max(0, f) * .45]; path(g, [[hip[0] + d * .24, hip[1]], k, a], INK, .46); path(g, [[hip[0] + d * .24, hip[1]], k, a], '#3f4a5c', .34); rr(g, a[0] - .16 + d * .06, a[1] - .06, .42, .24, .1, d < 0 ? '#6b3d25' : '#3b3b3e', .05); } }
  const arm = (a, b, c) => { path(g, [q(a), q(b), q(c)], INK, .44); path(g, [q(a), q(b), q(c)], look.coat, .33); const e = q(b), h = q(c), t = [lerp(e[0], h[0], .82), lerp(e[1], h[1], .82)]; path(g, [t, h], look.trim, .33); disc(g, h[0], h[1], .19, back ? look.trim : look.skin, .05); };
  const L = q(1), R = q(2); g.beginPath(); g.moveTo(L[0] - .06, L[1] - .08); g.quadraticCurveTo(sh[0], sh[1] - .34, R[0] + .06, R[1] - .08); g.lineTo(hip[0] + .62, hip[1] + .28); g.quadraticCurveTo(hip[0], hip[1] + .44, hip[0] - .62, hip[1] + .28); g.closePath(); g.fillStyle = look.coat; g.fill(); g.lineWidth = .07; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke();
  if (!back) { path(g, [[sh[0], sh[1] + .06], [hip[0], hip[1] + .32]], look.trim, .07); for (const y of [.35, .75, 1.15]) disc(g, lerp(sh[0], hip[0], y / 1.4) + .14, y, .055, INK); rr(g, hip[0] + .2, hip[1] - .36, .3, .3, .04, '#c9b27a'); path(g, [[hip[0] - .5, hip[1] - .02], [hip[0] + .5, hip[1] + .02]], '#8a7a5c', .09); }
  const head = () => {
    const [nx, ny] = q(0), hx = nx, hy = ny - .04, r = .46, tl = (nx - sh[0]) * .25; g.save(); g.translate(hx, hy); g.rotate(tl);
    if (glow) { g.shadowColor = glow; g.shadowBlur = 40; } disc(g, 0, 0, r + .03, INK); g.shadowBlur = 0;
    if (look.bun) disc(g, .3, -.45, .2, look.hair, .05);
    if (back) disc(g, 0, 0, r, look.hair);
    else if (face) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.drawImage(face, -r, -r, 2 * r, 2 * r); g.restore(); }
    else {
      disc(g, 0, 0, r, look.skin); if (look.beard) { g.beginPath(); g.moveTo(-r * .98, -.02); g.quadraticCurveTo(-.4, .3, -.16, .13); g.quadraticCurveTo(0, .06, .16, .13); g.quadraticCurveTo(.4, .3, r * .98, -.02); g.quadraticCurveTo(.44, .7, 0, .78); g.quadraticCurveTo(-.44, .7, -r * .98, -.02); g.fillStyle = look.hair; g.fill(); }
      for (const d of [-1, 1]) { if (mood === 'ouch') { path(g, [[d * .17 - .07, -.12], [d * .17 + .07, .02]], INK, .05); path(g, [[d * .17 + .07, -.12], [d * .17 - .07, .02]], INK, .05); } else { oval(g, d * .17, -.05, .1, .12, '#fff'); disc(g, d * .17 + .02, -.03, .05, INK); path(g, [[d * .28, -.2], [d * .07, mood === 'happy' ? -.25 : -.17]], look.hair, .06); } }
      oval(g, 0, .08, .09, .07, '#c96f58'); if (mood === 'happy') { g.beginPath(); g.arc(0, .17, .17, 0, Math.PI); g.fillStyle = '#5c1f1c'; g.fill(); g.fillStyle = '#fff'; g.fillRect(-.12, .17, .07, .07); } else if (mood === 'ouch') oval(g, 0, .27, .09, .11, '#5c1f1c'); else path(g, [[-.1, .26], [.1, .24]], '#5c1f1c', .045);
    }
    if (look.mohawk) { for (let i = -2; i < 3; i++) poly(g, [[i * .13 - .1, -.38], [i * .17, -.86 + Math.abs(i) * .09], [i * .13 + .1, -.38]], look.hair, .035); } else { g.beginPath(); g.arc(0, -.12, r + .02, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(0, -.32, -r, -.14); g.fillStyle = look.hat; g.fill(); g.lineWidth = .05; g.strokeStyle = INK; g.stroke(); if (!look.bun) disc(g, 0, -.62, .1, look.hat, .04); }
    g.restore();
  };
  head(); arm(1, 3, 5); arm(2, 4, 6);
  if (held) { const h = q(6), e = q(4); at(g, h[0], h[1], Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2, 1, c => { c.scale(1 / 60, 1 / 60); item(c, held, 0, -34, 1.3); }); }
  g.restore();
}
// Bulky man in black: the bouncer, and in uniform the cop
function heavy(g, x, y, s, { cop = false, back = false, look = 0, angry = false } = {}) {
  at(g, x, y, 0, s, () => {
    oval(g, 0, 3.02, 1.3, .16, '#0005'); for (const d of [-1, 1]) { rr(g, d * .4 - .3, 1.5, .6, 1.4, .1, '#22252c', .06); rr(g, d * .45 - .38, 2.8, .76, .25, .1, '#0f1012'); }
    const c = cop ? '#2d4a86' : '#24262c'; for (const d of [-1, 1]) { path(g, [[d * .95, .1], [d * 1.5, .8], [d * (angry ? 1.9 : .95), angry ? .1 : 1.25]], INK, .62); path(g, [[d * .95, .1], [d * 1.5, .8], [d * (angry ? 1.9 : .95), angry ? .1 : 1.25]], c, .5); disc(g, d * (angry ? 1.9 : .95), angry ? .1 : 1.25, .27, '#d9a07c', .06); }
    rr(g, -1.05, -.35, 2.1, 2.1, .5, c, .08); if (!back) { if (cop) { poly(g, [[.35, .15], [.75, .15], [.7, .5], [.55, .62], [.4, .5]], '#ffd23f', .04); path(g, [[-.9, 1.45], [.9, 1.45]], '#12141a', .2); } else { poly(g, [[-.3, -.3], [.3, -.3], [0, .7]], '#efe6cc'); poly(g, [[-.18, -.12], [.18, -.12], [.18, .08], [-.18, .08]], '#d8402f'); } }
    disc(g, 0, -.85, .62, back ? (cop ? '#4b382a' : '#d9a07c') : '#d9a07c', .07);
    if (!back) { if (cop) { rr(g, -.32, -.68, .64, .16, .08, '#4b382a'); for (const d of [-1, 1]) { oval(g, d * .22 + look * .08, -.9, .13, .13, '#fff'); disc(g, d * .22 + look * .13, -.9, .065, INK); path(g, [[d * .4, angry ? -1.16 : -1.1], [d * .1, angry ? -1.02 : -1.1]], INK, .08); } oval(g, 0, -.46, .14, angry ? .14 : .05, '#5c1f1c'); } else { rr(g, -.5, -1.05, 1, .26, .1, INK); path(g, [[-.2, -.48], [.2, angry ? -.42 : -.5]], '#5c1f1c', .07); } }
    if (cop) { poly(g, [[-.75, -1.2], [-.6, -1.62], [.6, -1.62], [.75, -1.2]], '#2d4a86', .07); rr(g, -.7, -1.26, 1.4, .18, .06, '#12141a'); if (!back) disc(g, 0, -1.43, .11, '#ffd23f', .03); } else path(g, [[.55, -.9], [.62, -.4], [.45, .1]], '#efe6cc', .05);
  });
}
function pigeon(g, x, y, s, c, flap, { face = null, hurt = false } = {}) {
  at(g, x, y, hurt ? Math.sin(Clock.ms / 60) * .5 : 0, s, () => {
    poly(g, [[-62, 2], [-26, -14], [-26, 14]], '#5c6470', 5); oval(g, 0, 0, 46, 31, INK); oval(g, 0, 0, 42, 27, '#8b95a5'); oval(g, 14, 7, 24, 16, '#b3bbc7'); path(g, [[24, -10], [34, -34]], INK, 34); path(g, [[24, -10], [34, -34]], '#4f8a7c', 26); path(g, [[20, 24], [22, 38], [30, 38]], '#e0762f', 5); path(g, [[4, 25], [6, 38], [14, 38]], '#e0762f', 5);
    poly(g, [[60, -46], [84, -38], [60, -32]], '#ffb52e', 4); disc(g, 42, -42, 27, INK); if (face) { g.save(); g.beginPath(); g.arc(42, -42, 24, 0, TAU); g.clip(); g.drawImage(face, 18, -66, 48, 48); g.restore(); } else { disc(g, 42, -42, 24, '#6b7686'); disc(g, 50, -47, 8, '#fff'); disc(g, 52, -47, 4, INK); }
    g.beginPath(); g.arc(42, -48, 26, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    poly(g, [[14, -8], [-30, -6], [-46, -8 - flap * 72], [-8, -8 - flap * 58]], '#707a89', 5);
  });
}
// Things. Drawn about 60 pixels across at scale 1
const THINGS = {
  pizza: g => { poly(g, [[-28, -20], [28, -20], [0, 32]], '#f2c14e', 5); path(g, [[-28, -21], [28, -21]], '#b9732e', 11); disc(g, -7, -5, 6, '#d8402f'); disc(g, 9, -7, 6, '#d8402f'); disc(g, 1, 10, 5, '#d8402f'); },
  beer: g => { rr(g, -17, -28, 34, 56, 6, '#e8a51c', 5); rr(g, -17, -10, 34, 22, 0, '#d8402f'); rr(g, -14, -31, 28, 6, 3, '#c9cfd0'); txt(g, 'BEER', 0, 1, 11, { out: 0 }); },
  kebab: g => { poly(g, [[-20, -14], [20, -14], [11, 32], [-11, 32]], '#efe6cc', 5); for (const [x, y, c] of [[-13, -20, '#7fc24a'], [2, -25, '#8a4b26'], [14, -18, '#d8402f'], [-3, -15, '#a8623a'], [8, -12, '#7fc24a']]) disc(g, x, y, 9, c); path(g, [[-15, 6], [14, 6]], '#d8402f', 5); },
  tooth: g => { g.beginPath(); g.moveTo(-18, -18); g.quadraticCurveTo(0, -30, 18, -18); g.quadraticCurveTo(22, 4, 10, 26); g.quadraticCurveTo(4, 10, 0, 8); g.quadraticCurveTo(-4, 10, -10, 26); g.quadraticCurveTo(-22, 4, -18, -18); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); disc(g, -7, -10, 4, '#fff'); },
  rat: g => { path(g, [[22, 8], [36, 4], [40, -12]], '#c98f86', 5); oval(g, 2, 6, 27, 17, INK); oval(g, 2, 6, 23, 13, '#7a7068'); disc(g, -20, 0, 14, '#7a7068', 4); disc(g, -14, -13, 7, '#c98f86', 3); disc(g, -24, -2, 3.5, '#ff3b2a'); disc(g, -33, 3, 3, '#ff9d92'); },
  nappy: g => { poly(g, [[-32, -20], [32, -20], [26, 0], [12, 24], [-12, 24], [-26, 0]], '#f4f1e8', 5); oval(g, 0, 7, 14, 11, '#8a6a2a'); oval(g, -3, 5, 7, 5, '#6e5220'); for (const x of [-20, 0, 20]) path(g, [[x, -34], [x + 5, -42], [x, -50]], '#9bb04a', 4); },
  baguette: g => { rr(g, -11, -48, 22, 96, 11, '#d99a4a', 5); for (const y of [-28, -8, 12, 32]) path(g, [[-6, y + 5], [6, y - 5]], '#f3d59a', 5); },
  sock: g => { path(g, [[0, -42], [0, 14], [20, 30]], INK, 31); path(g, [[0, -42], [0, 14], [20, 30]], '#9db88e', 22); path(g, [[-8, -36], [8, -36]], '#d8402f', 5); path(g, [[-8, -26], [8, -26]], '#d8402f', 5); disc(g, 16, 28, 5, '#d9a07c'); },
  fish: g => { oval(g, 0, 0, 19, 42, INK); oval(g, 0, 0, 15, 38, '#7fb0c4'); poly(g, [[0, 34], [-17, 54], [17, 54]], '#5d90a6', 5); disc(g, -5, -22, 5, '#fff'); disc(g, -5, -22, 2.5, INK); path(g, [[-10, 0], [8, 4]], '#5d90a6', 4); path(g, [[-10, 12], [8, 16]], '#5d90a6', 4); },
  plunger: g => { rr(g, -4, -12, 8, 64, 3, '#c99a5a', 4); g.beginPath(); g.arc(0, -12, 24, Math.PI, TAU); g.closePath(); g.fillStyle = '#d8402f'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); },
  pot: g => { path(g, [[0, -16], [0, -36]], '#5f9a3c', 6); disc(g, 0, -42, 12, '#ff5f9e', 4); disc(g, 0, -42, 5, '#ffd23f'); poly(g, [[-28, -16], [28, -16], [19, 30], [-19, 30]], '#c4633a', 5); rr(g, -32, -22, 64, 14, 4, '#d9774a', 5); },
  telly: g => { rr(g, -40, -30, 80, 60, 9, '#5b4634', 5); rr(g, -32, -22, 50, 43, 9, '#9fd0d8', 4); for (const y of [-12, 4]) disc(g, 28, y, 5, '#ffd23f', 2); path(g, [[-10, -30], [-24, -50]], INK, 4); path(g, [[0, -30], [16, -50]], INK, 4); },
  piano: g => { poly(g, [[-56, -34], [40, -34], [58, -4], [58, 18], [-56, 18]], '#26211f', 5); rr(g, -56, 4, 114, 16, 3, '#f8f5ea', 4); for (let x = -46; x < 54; x += 13) { g.fillStyle = INK; g.fillRect(x, 5, 6, 9); } for (const x of [-48, 0, 44]) rr(g, x, 20, 9, 20, 2, '#26211f'); },
  sandwich: g => { poly(g, [[-30, 14], [0, -24], [30, 14]], '#e8c98c', 5); rr(g, -31, 12, 62, 8, 2, '#7fc24a'); rr(g, -31, 19, 62, 7, 2, '#e87a86'); rr(g, -31, 25, 62, 9, 3, '#d3a965', 4); },
  poo: g => { oval(g, 0, 0, 9, 15, INK); oval(g, 0, 0, 6, 12, '#f4f1e8'); disc(g, 1, 3, 3, '#5c6470'); },
  coin: g => { disc(g, 0, 0, 15, '#ffd23f', 4); txt(g, '1', 0, 1, 17, { c: '#8a5a10', out: 0 }); },
  tomato: g => { disc(g, 0, 0, 16, '#e2402f', 4); poly(g, [[-8, -14], [0, -8], [8, -14], [0, -20]], '#5f9a3c'); },
  trolley: g => { path(g, [[-52, -46], [-38, -44], [-24, 14], [34, 14]], INK, 7); poly(g, [[-36, -36], [48, -30], [36, 6], [-26, 6]], '#c3cbcf', 5); for (const x of [-18, 0, 18]) path(g, [[x, -33], [x + 2, 5]], '#7d868a', 3); path(g, [[-30, -16], [42, -12]], '#7d868a', 3); disc(g, -18, 27, 9, '#3b3b3e', 4); disc(g, 28, 27, 9, '#3b3b3e', 4); },
  booze: g => { rr(g, -15, -14, 30, 48, 7, '#3f9a5e', 5); rr(g, -6, -40, 12, 28, 3, '#3f9a5e', 5); rr(g, -13, 0, 26, 20, 0, '#efe6cc'); txt(g, 'XXX', 0, 11, 11, { c: INK, out: 0 }); },
  whisky: g => { rr(g, -20, -16, 40, 46, 5, '#b06a1f', 5); rr(g, -7, -34, 14, 20, 3, '#1d1f21', 3); rr(g, -18, -4, 36, 22, 0, '#efe6cc'); },
  cigs: g => { for (const x of [-10, 0, 10]) { rr(g, x - 4, -40, 8, 24, 2, '#fbfaf5', 2); rr(g, x - 4, -42, 8, 7, 2, '#d98a3a'); } rr(g, -19, -22, 38, 52, 4, '#f1ede2', 5); rr(g, -19, -22, 38, 22, 3, '#d8402f'); },
  ciggy: g => { rr(g, -5, -34, 10, 68, 3, '#fbfaf5', 4); rr(g, -5, 14, 10, 20, 3, '#d98a3a'); disc(g, 0, -35, 6, '#ff5a1a'); },
  pill: g => { rr(g, -12, -28, 24, 56, 12, '#efe6cc', 5); g.beginPath(); g.roundRect(-9.5, 0, 19, 25.5, [0, 0, 10, 10]); g.fillStyle = '#e0457b'; g.fill(); },
  herbs: g => { poly(g, [[-22, -16], [22, -16], [26, 30], [-26, 30]], '#dfe9d8', 5); for (const [x, y] of [[-10, 14], [8, 18], [0, 2], [14, 4], [-14, 0]]) disc(g, x, y, 10, '#5f9a3c'); path(g, [[-22, -18], [22, -18]], '#d8402f', 7); },
};
const item = (g, name, x, y, s = 1, rot = 0) => at(g, x, y, rot, s, THINGS[name]);
// A stick figure showing a pose
function stick(g, pose, x, y, s, c = '#fff', w = .22) { const h = handsOf(pose), p = Body.make(h), P = i => [x + p[i][0] * s, y + p[i][1] * s]; for (const [k, m] of [[INK, w + .16], [c, w]]) { path(g, [P(1), P(2), [x + .3 * s, y + 1.3 * s], [x - .3 * s, y + 1.3 * s], P(1)], k, s * m); path(g, [P(5), P(3), P(1)], k, s * m); path(g, [P(6), P(4), P(2)], k, s * m); disc(g, x, y - .78 * s, s * (.33 + (m - w) / 2), k); } }

// Flying words and bits
class FX {
  constructor() { this.l = []; }
  say(s, x, y, c = '#ffd23f', size = 46, life = 1.1) { this.l.push({ s, x, y, vx: 0, vy: -70, c, size, t: life, T: life }); }
  bits(x, y, c, n = 14, v = 330) { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(v, v * .3), T = rnd(.9, .4); this.l.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 120, g: 900, c: Array.isArray(c) ? pickOne(c) : c, r: rnd(10, 4), t: T, T }); } }
  thing(name, x, y, vx, vy, s = 1, T = 1.4) { this.l.push({ name, x, y, vx, vy, g: 900, s, t: T, T, a: 0, w: rnd(8, -8) }); }
  step(dt) { for (const p of this.l) { p.t -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.name) p.a += p.w * dt; } this.l = this.l.filter(p => p.t > 0); }
  draw(g) { for (const p of this.l) { g.globalAlpha = Math.min(1, p.t / p.T * 2.5); if (p.s && !p.name) txt(g, p.s, p.x, p.y, p.size, { c: p.c }); else if (p.name) item(g, p.name, p.x, p.y, p.s, p.a); else disc(g, p.x, p.y, p.r, p.c); } g.globalAlpha = 1; }
}

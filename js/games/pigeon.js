// Flap to fly, lean to move, eat to reload, and mind the chimneys. Every bird can take each snack and hit each
// person once, so whoever flies in front does not get everything.
add(class extends Game {
  static id = 'pigeon'; static title = 'Pigeon Boss'; static time = 55; static song = 'romp'; static icon = 'poo';
  static how = 'Flap your arms to fly, lean to move sideways. Eat to load up, then fly over people to bomb them!'; static keyHelp = 'hold up to flap, left and right to move';
  static demo(b, t) { flapping(b); b.t.lean = Math.sin(t * 1.5) * .6; }
  init() { this.food = []; this.walk = []; this.pipes = []; this.poo = []; this.nf = .5; this.nw = 1; this.np = 5; const seat = this.ps.map(p => p.i).sort(() => Math.random() - .5); this.s.forEach((s, i) => { s.seat = seat[i]; s.x = 300 + s.seat * 190; s.y = 330; s.vy = 0; s.ammo = 0; s.stun = 0; s.wing = 0; s.wait = 0; }); }
  step(dt) {
    const V = 250 + this.t * 2.5; if ((this.nf -= dt) < 0) { this.nf = rnd(.75, .35); this.food.push({ name: pickOne(['pizza', 'kebab', 'sandwich', 'pizza', 'tooth'].slice(0, Math.random() < .15 ? 5 : 4)), x: 1750, y: rnd(560, 110), p: rnd(6), got: new Set() }); }
    if ((this.nw -= dt) < 0) { this.nw = rnd(1.5, .7); this.walk.push({ x: 1750, v: rnd(80, 20), look: pickOne(LOOKS), run: rnd(6), hit: 0, by: new Set() }); } if ((this.np -= dt) < 0) { this.np = rnd(4.2, 2.4); this.pipes.push({ x: 1800, h: rnd(370, 190), hit: new Set() }); }
    for (const l of [this.food, this.pipes]) for (const q of l) q.x -= V * dt; for (const q of this.walk) { q.x -= (V + q.v) * dt; q.run += dt * 9; }
    this.s.forEach((s, i) => {
      const b = this.ps[i].b, f = b.take(); if ((s.stun -= dt) > 0) { s.vy += 700 * dt; s.y = clamp(s.y + s.vy * dt, 70, 720); return; }
      s.vy = clamp(s.vy + 480 * dt - f * 190, -400, 400); s.y += s.vy * dt; if (s.y < 70) { s.y = 70; s.vy = Math.max(0, s.vy); } if (s.y > 720) { s.y = 720; s.vy = Math.min(0, s.vy); }
      s.wing = lerp(s.wing, clamp(-(b.p[5][1] + b.p[6][1]) / 2.4, -1, 1), .4); s.x = clamp(s.x + b.lean() * 420 * dt, 90, 1450); s.wait -= dt;
      for (const q of this.food) if (!q.got.has(i) && Math.hypot(q.x - s.x - 15, q.y - s.y) < 72) { q.got.add(i); const v = q.name === 'tooth' ? 5 : 1; s.pts += v; s.ammo = Math.min(5, s.ammo + 1); this.fx.say('+' + v, q.x, q.y - 40, '#7fe08a', 38); Snd.pick(); }
      for (const q of this.pipes) if (!q.hit.has(i) && Math.abs(q.x - s.x) < 72 && s.y > 770 - q.h) { q.hit.add(i); s.stun = 1; s.vy = -330; s.pts = Math.max(0, s.pts - 2); this.fx.say('BONK! -2', s.x, s.y - 60, '#ff5a4a'); this.fx.bits(s.x, s.y, ['#8b95a5', '#fff'], 14); Snd.thud(); this.feel(i, 'ouch'); }
      if (s.ammo && s.wait < 0 && this.walk.some(q => { const T = this.fall(s.y); return !q.by.has(i) && Math.abs(q.x - (V + q.v) * T - s.x) < 26; })) { s.ammo--; s.wait = .35; this.poo.push({ i, x: s.x - 10, y: s.y + 30, v: 200 }); Snd.squeak(); }
    });
    for (const q of this.poo) { q.v += 900 * dt; q.y += q.v * dt; for (const w of this.walk) if (!w.by.has(q.i) && Math.abs(w.x - q.x) < 48 && q.y > 700 && q.y < 860) { w.hit = 1; w.by.add(q.i); q.gone = true; this.s[q.i].pts += 3; this.fx.say('SPLAT! +3', q.x, 670, '#fff', 44); this.fx.bits(q.x, 720, '#f4f1e8', 12, 200); Snd.splot(); if (Math.random() < .35) this.yell(q.i, 'bird'); else if (this.quiet < 0) { this.quiet = 2.6; this.cap = { s: Voice.pick('poop'), w, till: this.t + 2 }; Voice.speak(5, this.cap.s); } break; } }
    this.food = this.food.filter(q => q.x > -200 && q.got.size < 4); this.pipes = this.pipes.filter(q => q.x > -200); this.walk = this.walk.filter(q => q.x > -200); this.poo = this.poo.filter(q => q.y < 880 && !q.gone);
  }
  fall(y) { const h = 715 - y - 30; return (-200 + Math.sqrt(40000 + 1800 * Math.max(0, h))) / 900; }
  keys(p, k) { k.u ? flapping(p.b) : (p.b.t.l = [-1.7, .3], p.b.t.r = [1.7, .3]); p.b.t.lean = (k.r ? 1 : 0) - (k.l ? 1 : 0); }
  think(p) {
    const s = this.s[p.i], pipe = this.pipes.find(q => q.x > s.x - 90 && q.x < s.x + 330), f = this.food.filter(q => q.x > s.x - 20 && q.x < s.x + 500 && !q.got.has(p.i) && (!pipe || q.y < 730 - pipe.h)).sort((a, b) => a.x - b.x)[s.seat % 2]; if (pipe && pipe.see === undefined) pipe.see = {}; if (pipe && pipe.see[p.i] === undefined) pipe.see[p.i] = Math.random() < .45 + p.skill * .5;
    const y = Math.min(f ? f.y : 420, pipe && pipe.see[p.i] ? 700 - pipe.h : 900); if (s.y + s.vy * .25 > y) flapping(p.b); else { p.b.t.l = [-1.7, -.2]; p.b.t.r = [1.7, -.2]; } p.b.t.lean = clamp((330 + s.seat * 150 + Math.sin(this.t * .6 + p.i) * 120 - s.x) / 150, -1, 1) * .6;
  }
  draw(g) {
    const off = this.t * 40 % 2600; g.save(); g.translate(-off, 0); backdrop(g, 'sky'); g.translate(2598, 0); backdrop(g, 'sky'); g.restore();
    for (const q of this.pipes) { rr(g, q.x - 42, 790 - q.h, 84, q.h, 2, '#8a4a3a', 6); for (let y = 800 - q.h; y < 780; y += 24) { g.fillStyle = '#0002'; g.fillRect(q.x - 39, y, 78, 3); } rr(g, q.x - 54, 774 - q.h, 108, 26, 4, '#b5644e', 6); for (let j = 0; j < 3; j++) { g.globalAlpha = .35 - j * .1; disc(g, q.x + Math.sin(this.t * 2 + j) * 12, 750 - q.h - j * 34, 20 + j * 9, '#c9c9c4'); } g.globalAlpha = 1; }
    for (const q of this.walk) { guy(g, Body.make({ l: [-.7, 1 + Math.sin(q.run) * .3], r: [.7, 1 - Math.sin(q.run) * .3] }), q.x, 745, 34, q.look, { run: q.run, mood: q.hit ? 'ouch' : 'ok' }); if (q.hit) { oval(g, q.x, 700, 20, 11, '#f4f1e8'); oval(g, q.x + 12, 712, 6, 12, '#f4f1e8'); } }
    for (const q of this.food) item(g, q.name, q.x, q.y + Math.sin(this.t * 3 + q.p) * 10, .95, Math.sin(this.t * 2 + q.p) * .2); for (const q of this.poo) item(g, 'poo', q.x, q.y, 1.4);
    this.s.forEach((s, i) => { pigeon(g, s.x, s.y, .95, PCOL[i], s.wing, { face: this.ps[i].face, hurt: s.stun > 0 }); txt(g, this.ps[i].name, s.x, s.y - 92, 22, { c: PCOL[i] }); for (let j = 0; j < s.ammo; j++) item(g, 'poo', s.x - 30 + j * 15, s.y + 56, .6); this.plate(g, i, 200 + i * 400, 862); this.yellAt(g, i, s.x, s.y - 90); });
    if (this.cap && this.cap.till > this.t && this.cap.w.x > 0) bubble(g, this.cap.s, clamp(this.cap.w.x, 200, 1400), 590, 25, this.cap.w.x, 680, '#fff', 300);
  }
});

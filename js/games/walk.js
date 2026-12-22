// Walk the kerb home after closing time: lean against the wobble.
add(class extends Game {
  static id = 'walk'; static title = 'Walk of Shame'; static time = 48; static song = 'sneak'; static icon = 'beer';
  static how = 'You are drunk on a narrow wall. Lean the other way to keep your balance. Furthest home wins!'; static keyHelp = 'left and right to lean';
  static demo(b, t) { b.t.l = hand('OUT'); b.t.r = hand('OUT', true); b.t.lean = Math.sin(t * 2.2); }
  init() { this.s.forEach((s, i) => Object.assign(s, { a: 0, v: 0, m: 0, down: 0, step: 0, gust: 0, ng: 1 + i * .1, best: 0, err: 0 })); }
  step(dt) {
    this.s.forEach((s, i) => {
      if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.a = s.v = 0; s.grace = 1; } return; } s.grace -= dt; if ((s.ng -= dt) < 0) { s.ng = rnd(1.5, .6); s.gust = rnd(1, -1) * (1 + this.t / 30); if (Math.abs(s.gust) > 1.5 && Math.random() < .4) Snd.burp(); }
      const hard = s.grace > 0 ? .3 : 1, lean = this.ps[i].b.lean(); s.v += (s.a * 2.6 * hard + s.gust * .85 * hard + lean * 4.4) * dt; s.v *= Math.exp(-.9 * dt); s.a += s.v * dt; s.m += dt * (1.6 + this.t * .012) * (1 - Math.abs(s.a) * .5); s.step += dt * 7; s.pts = Math.floor(s.m);
      if (Math.abs(s.a) > 1) { s.down = 2.4; s.m = Math.max(0, s.m - 2); this.feel(i, 'ouch', 2.4); this.fx.say('SPLASH!', 200 + i * 400, 560, '#8fc4d8', 56); this.fx.bits(200 + i * 400 + Math.sign(s.a) * 120, 760, ['#6b8a9a', '#8fc4d8'], 24); Snd.splot(); this.yell(i, 'ouch'); }
    });
  }
  marks() { return this.s.map(s => s.m); } label(i) { return this.s[i].pts + ' m'; }
  keys(p, k) { p.b.t.l = hand('OUT'); p.b.t.r = hand('OUT', true); p.b.t.lean = (k.r ? 1 : 0) - (k.l ? 1 : 0); }
  think(p, dt) { const s = this.s[p.i]; s.err += (rnd(1, -1) * (1.6 - p.skill) * 9 - s.err * 2) * dt; p.b.t.l = hand('OUT'); p.b.t.r = hand('OUT', true); p.b.t.lean = clamp(-(s.a * 1.5 + s.v * .9) * (.6 + p.skill * .5) + s.err * .75, -1, 1); }
  draw(g) {
    backdrop(g, 'street'); this.ps.forEach((p, i) => { const x = 200 + i * 400, s = this.s[i]; g.save(); g.beginPath(); g.rect(x - 196, 0, 392, H); g.clip(); g.fillStyle = '#31566b'; g.fillRect(x - 196, 690, 392, 210); for (let j = 0; j < 6; j++) { const k = (j / 6 + s.m * .12) % 1, y = 690 + k * k * 210; oval(g, x - 130 + Math.sin(j * 9) * 30, y, 16 + k * 34, 3 + k * 5, '#ffffff22'); oval(g, x + 130 + Math.sin(j * 5) * 30, y, 16 + k * 34, 3 + k * 5, '#ffffff22'); }
      poly(g, [[x - 14, 690], [x + 14, 690], [x + 66, 900], [x - 66, 900]], '#a08c78', 6); for (let j = 0; j < 7; j++) { const k = (j / 7 + s.m * .25) % 1, y = 690 + k * k * 210, w = 14 + k * k * 52; path(g, [[x - w, y], [x + w, y]], '#0004', 3 + k * 4); } const f = s.down > 0; this.person(g, i, x + (f ? Math.sign(s.a) * 110 : 0), f ? 700 : 520, 68, { rot: f ? Math.sign(s.a) * 1.1 : s.a * .75, run: f ? null : s.step }); if (f) { g.fillStyle = '#31566bd8'; g.fillRect(x - 196, 770, 392, 130); } g.restore(); g.fillStyle = '#0006'; g.fillRect(x + 196, 0, 8, H);
      g.beginPath(); g.arc(x, 330, 120, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = 16; g.strokeStyle = '#0007'; g.stroke(); const q = Math.PI * 1.5 + clamp(s.a, -1, 1) * Math.PI * .35; disc(g, x + Math.cos(q) * 120, 330 + Math.sin(q) * 120, 14, Math.abs(s.a) > .6 ? '#ff5a4a' : '#7fe08a', 4); this.plate(g, i, x, 120); this.yellAt(g, i, x, 440); });
  }
});

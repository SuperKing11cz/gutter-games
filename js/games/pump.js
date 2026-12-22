// Blow up a stolen air bed. Fullest one that has not burst wins the round.
add(class extends Game {
  static id = 'pump'; static title = 'Bed Time'; static time = 56; static song = 'romp'; static icon = 'plunger';
  static how = 'Pump both hands up and down to blow up your bed. Fullest bed wins, but stop before it BURSTS!'; static keyHelp = 'hold up to pump, let go to stop';
  static demo(b) { const y = Math.sin(Clock.ms / 110) * .9; b.t.l = [-.45, .1 + y]; b.t.r = [.45, .1 + y]; }
  init() { this.round = 0; this.fresh(); }
  fresh() { this.round++; this.from = this.t; this.shut = false; this.max = rnd(1.22, .86); this.s.forEach((s, i) => { s.air = 0; s.burst = false; s.goal = rnd(1.02, .72) + (this.ps[i].skill - .7) * .12; this.ps[i].b.take(); }); }
  step(dt) {
    const a = this.t - this.from;
    if (a < 14) this.s.forEach((s, i) => { const f = this.ps[i].b.take(); if (s.burst) return; s.air = Math.max(0, s.air + f * .017 - dt * .012); const near = s.air / this.max; if (near > .82 && Math.random() < dt * 5) Snd.squeak(); if (f > .02 && Math.random() < dt * 4) Snd.hiss(.18, 700, .12, 0, 1300); if (near >= 1) { s.burst = true; Snd.pop(); this.shake = 1; this.fx.say('BANG!', 200 + i * 400, 560, '#ff5a4a', 90); this.fx.bits(200 + i * 400, 690, [PCOL[i], '#fff'], 34, 620); this.feel(i, 'ouch', 2.5); this.yell(i, 'pop', true); } });
    else if (!this.shut) { this.shut = true; Snd.ding(); const up = this.s.filter(s => !s.burst).sort((x, y) => y.air - x.air); up.forEach((s, j) => { const v = [4, 3, 2, 1][j]; s.pts += v; const i = this.s.indexOf(s); this.fx.say('+' + v, 200 + i * 400, 470, '#7fe08a', 64, 2); if (!j) { this.feel(i, 'happy', 2.5); this.yell(i, 'good'); } }); }
    if (a > 17.5) { if (this.round >= 3) this.over = true; else this.fresh(); }
  }
  left() { return Math.max(0, Math.ceil(14 - this.t + this.from)); }
  keys(p, k) { k.u ? this.constructor.demo(p.b) : still(p.b); }
  think(p) { const s = this.s[p.i], scared = s.air > .85 * this.max && Math.random() < p.skill * .02; if (scared) s.goal = 0; if (s.air < s.goal && !s.burst && this.t - this.from < 14) { const y = Math.sin(Clock.ms / (130 - p.skill * 25) + p.i) * .9; p.b.t.l = [-.45, .1 + y]; p.b.t.r = [.45, .1 + y]; } else still(p.b); }
  draw(g) {
    backdrop(g, 'wall'); txt(g, `Night ${Math.min(3, this.round)} of 3`, 580, 46, 40);
    this.ps.forEach((p, i) => { const x = 200 + i * 400, s = this.s[i], y = this.ps[i].b.p, hy = clamp((y[5][1] + y[6][1]) / 2, -1.2, 1.4), n = s.air / this.max, tr = n > .82 && !s.burst ? Math.sin(this.t * 70) * (n - .8) * 26 : 0; this.person(g, i, x, 330, 68); const h = 330 + hy * 68; rr(g, x - 9, h, 18, 560 - h, 4, '#9aa3a8', 4); rr(g, x - 52, h - 10, 104, 20, 9, '#3b3b3e', 5); rr(g, x - 30, 520, 60, 92, 8, '#e2503f', 6);
      if (s.burst) { poly(g, [[x - 160, 812], [x - 110, 780], [x - 60, 806], [x, 782], [x + 70, 808], [x + 120, 784], [x + 160, 812]], PCOL[i], 6); } else { const w = 150 + s.air * 32, q = 16 + s.air * 68; g.save(); g.translate(x + tr, 806 - q); rr(g, -w, -q, 2 * w, 2 * q, Math.min(q, 60), PCOL[i], 7); for (const d of [-.5, 0, .5]) path(g, [[w * d, -q + 7], [w * d * (1 + s.air * .1), q - 7]], '#0003', 7); rr(g, -w + 14, -q + 8, 60, Math.max(8, q * .5), 12, '#ffffff44'); g.restore(); if (n > .82) txt(g, 'CREAK!', x + 120, 640 + tr, 34, { c: '#ffb52e' }); } this.plate(g, i, x, 862); this.yellAt(g, i, x, 250); });
  }
});

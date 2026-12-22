// Quick draw for the last kebab. Only the bell counts.
add(class extends Game {
  static id = 'draw'; static title = 'Last Kebab'; static time = 90; static song = ''; static icon = 'kebab';
  static how = 'Keep your hands down. When the BELL rings, throw a hand up first! Ignore everything else.'; static keyHelp = 'up to grab';
  static demo(b, t) { strike(b, t % 3 > 2 ? 'RUP' : ''); }
  init() { this.n = 0; this.fresh(); }
  fresh() { this.n++; this.from = this.t; this.bell = this.t + rnd(7, 2.6); this.fakes = []; for (let q = this.t + rnd(2.2, 1.3); q < this.bell - .7; q += rnd(1.8, .9)) this.fakes.push(q); this.rang = false; this.got = 0; this.sign = null; this.s.forEach((s, i) => { s.up = 0; s.out = false; s.free = false; s.lag = rnd(.62, .3) * (1.55 - this.ps[i].skill * .7); s.jump = Math.random() > .8 + this.ps[i].skill * .19; }); }
  step() {
    if (this.fakes.length && this.t > this.fakes[0]) { this.fakes.shift(); const q = pickOne([['PHONE!', 'ring'], ['BEEP BEEP!', 'honk'], ['BUUURP!', 'burp'], ['COUGH!', 'cough'], ['KEBAP?', 'coo'], ['BALL!', 'hop']]); this.sign = { s: q[0], till: this.t + .8 }; Snd[q[1]](); this.s.forEach((s, i) => { if (s.jump && Math.random() < .6) s.go = this.t + .3; }); }
    if (!this.rang && this.t > this.bell) { this.rang = this.t; Snd.ding(); this.s.forEach(s => { s.go = this.t + s.lag; }); }
    this.s.forEach((s, i) => { const up = this.ps[i].b.raised(), x = 200 + i * 400; if (!up) { s.free = true; return; } if (s.up || s.out || (!s.free && this.t - this.from < 1.2)) return;
      if (!this.rang) { s.out = true; s.pts = Math.max(0, s.pts - 2); this.fx.say('TOO EARLY! -2', x, 400, '#ff5a4a', 40, 1.5); Snd.hit(); this.feel(i, 'ouch', 1.6); this.yell(i, 'ouch'); } else { s.up = this.t - this.rang; const v = [4, 2, 1, 0][this.got++]; s.pts += v; this.fx.say((v ? `+${v}  ` : '') + s.up.toFixed(2) + 's', x, 400, v ? '#7fe08a' : '#fff', 42, 1.5); if (this.got === 1) { this.win = i; this.feel(i, 'happy', 2); Snd.pick(); this.yell(i, 'good'); } } });
    const all = this.s.every(s => s.up || s.out); if ((this.rang && (this.t > this.rang + 2.6 || (all && this.t > this.rang + 1.6))) || (!this.rang && all)) { if (this.n >= 7) { if (!this.end) this.end = this.t + 1; else if (this.t > this.end) this.over = true; } else { this.s.forEach(s => { s.go = 0; }); this.fresh(); } }
  }
  left() { return ''; }
  keys(p, k) { strike(p.b, k.u || k.l || k.r ? 'RUP' : ''); }
  think(p) { const s = this.s[p.i]; strike(p.b, s.go && this.t > s.go && this.t < s.go + 1.2 && !s.out ? 'RUP' : ''); }
  draw(g) {
    backdrop(g, 'street'); const on = this.rang; rr(g, 470, 210, 660, 400, 10, '#c94b3b', 9); rr(g, 510, 300, 580, 180, 4, '#ffe2a0', 6); for (let i = 0; i < 11; i++) poly(g, [[470 + i * 60, 210], [530 + i * 60, 210], [530 + i * 60, 268], [500 + i * 60, 288], [470 + i * 60, 268]], i % 2 ? '#efe6cc' : '#e2503f', 4); txt(g, "STEVE'S KEBAB", 800, 168, 70, { c: '#ffd23f' }); heavy(g, 800, 380, 48, { angry: !!on }); rr(g, 490, 470, 620, 140, 4, '#8a5a3a', 7); txt(g, 'LAST ONE', 800, 545, 46, { c: '#ffd23f', out: 0 });
    if (on) { const won = this.got > 0, a = won ? Math.min(1, (this.t - this.rang - this.s[this.win].up) * 3) : 0, x = lerp(800, 200 + (this.win || 0) * 400, a); item(g, 'kebab', x, lerp(440, 490, a), 2.2 + Math.sin(this.t * 20) * .1); txt(g, 'KEBAB!', 800, 80, 130, { c: '#7fe08a' }); } else if (this.sign && this.sign.till > this.t) txt(g, this.sign.s, 800, 80, 100, { c: '#ffb52e' }); else txt(g, 'Wait for the bell...', 800, 80, 60);
    path(g, [[1060, 300], [1060, 330]], INK, 5); at(g, 1060, 330, on ? Math.sin(this.t * 40) * .4 : 0, 1.5, () => { g.beginPath(); g.moveTo(-22, 26); g.quadraticCurveTo(-18, -4, 0, -6); g.quadraticCurveTo(18, -4, 22, 26); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); disc(g, 0, 30, 6, '#8a5a10'); });
    this.ps.forEach((p, i) => { const x = 200 + i * 400; this.person(g, i, x, 640, 60, { glow: this.s[i].up ? '#7fe08a' : '' }); if (this.s[i].out) txt(g, 'OUT', x, 700, 60, { c: '#ff5a4a' }); this.plate(g, i, x, 862); this.yellAt(g, i, x, 560); }); txt(g, `Kebab ${this.n} of 7`, 1370, 230, 34);
  }
});

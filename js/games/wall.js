// Fit through the hole in the wall.
add(class extends Game {
  static id = 'wall'; static title = 'Hole in the Wall'; static time = 80; static song = 'romp'; static icon = 'telly';
  static how = 'A wall is coming. Make the shape of the hole before it hits you!'; static keyHelp = 'the keys for each pose are shown';
  static demo(b, t) { strike(b, ['T', 'LDISCO', 'HEAD', 'RUP'][Math.floor(t / 1.2) % 4]); }
  static board(pose) { // bricks with a person-shaped hole
    const M = this.made = this.made || {}; if (M[pose]) return M[pose]; const c = document.createElement('canvas'); c.width = 380; c.height = 440; const g = c.getContext('2d'), R = seeded(pose.length * 97 + pose.charCodeAt(1)); g.fillStyle = '#b5563f'; g.fillRect(0, 0, 380, 440); for (let y = 0; y < 440; y += 28) for (let x = (y / 28) % 2 * 30 - 30; x < 380; x += 60) { g.fillStyle = `rgba(${R() < .5 ? '40,0,0' : '255,220,190'},${R() * .18})`; g.fillRect(x + 2, y + 2, 56, 24); g.fillStyle = '#e8d3c0'; g.fillRect(x, y, 60, 3); g.fillRect(x, y, 3, 28); }
    const cut = (w, k) => { const p = Body.make(handsOf(pose)), P = i => [190 + p[i][0] * 72, 190 + p[i][1] * 72]; for (const a of [[5, 3, 1], [6, 4, 2]]) path(g, a.map(P), k, w); path(g, [[190, 215], [190, 460]], k, w * 1.7); disc(g, 190, 134, 35 + w * .3, k); }; cut(78, '#5a2418'); g.globalCompositeOperation = 'destination-out'; cut(62, '#000'); g.globalCompositeOperation = 'source-over'; return M[pose] = c;
  }
  init() { this.n = 0; this.fresh(); }
  fresh() { let p; do p = pickOne(this.n < 2 ? ['UP', 'T', 'LUP'] : Object.keys(POSES)); while (p === this.pose); this.pose = p; this.n++; this.from = this.t; this.len = lerp(4.6, 2.5, this.n / 14); this.s.forEach((s, i) => { s.ok = null; s.lag = this.len * rnd(.75, .35); s.miss = Math.random() > .5 + this.ps[i].skill * .47 - this.n * .012; s.flat = 0; }); }
  step(dt) {
    const k = (this.t - this.from) / this.len; this.s.forEach(s => { s.flat = Math.max(0, s.flat - dt * .9); });
    if (k >= 1 && this.s[0].ok === null) {
      let miss = 0; this.s.forEach((s, i) => { const b = this.ps[i].b, x = 200 + i * 400; s.ok = b.is(this.pose) || b.fit(this.pose) < .5; if (s.ok) { const v = b.fit(this.pose) < .28 ? 3 : 2; s.pts += v; this.fx.say(v > 2 ? 'Perfect fit! +3' : 'Squeezed in! +2', x, 330, '#7fe08a', 36); this.feel(i, 'happy'); } else { miss++; s.flat = 1; this.fx.say('SPLAT!', x, 330, '#ff5a4a', 60); this.fx.bits(x, 520, ['#b5563f', '#e8d3c0', '#8a3a2a'], 26, 480); this.feel(i, 'ouch', 1.5); if (Math.random() < .5) this.yell(i, 'ouch'); } });
      miss ? (Snd.thud(), this.shake = .7) : Snd.win();
    }
    if (this.t - this.from > this.len + 1.1) { if (this.n >= 14) this.over = true; else this.fresh(); }
  }
  left() { return ''; }
  think(p) { const s = this.s[p.i], a = this.t - this.from; if (a > this.len + .5) strike(p.b, ''); else if (a > s.lag && a < this.len + .2) strike(p.b, s.miss ? (s.wrong = s.wrong || pickOne(Object.keys(POSES))) : this.pose); else if (a < .1) s.wrong = ''; }
  draw(g) {
    backdrop(g, 'street'); const k = clamp((this.t - this.from) / this.len, 0, 1), after = Math.max(0, this.t - this.from - this.len);
    txt(g, `Wall ${this.n} of 14`, 800, 46, 44); this.ps.forEach((p, i) => { const x = 200 + i * 400, s = this.s[i], z = .2 + .8 * k * k, wall = () => { const w = 380 * z * (1 + after * .5), h = 440 * z * (1 + after * .5), y = lerp(560, 372, k * k) + after * 500; g.save(); g.beginPath(); g.rect(x - 198, 0, 396, H); g.clip(); g.globalAlpha = clamp(1 - after * 1.4, 0, 1); g.drawImage(this.constructor.board(this.pose), x - w / 2, y, w, h); g.restore(); g.globalAlpha = 1; };
      poly(g, [[x - 40, 690], [x + 40, 690], [x + 190, 900], [x - 190, 900]], '#ffffff12'); if (!s.ok || k < 1) wall(); this.person(g, i, x, 562, 72, { squash: s.flat ? 1 - .72 * Math.min(1, s.flat * 1.6) : 1, glow: p.b.is(this.pose) && k < 1 ? '#7fe08a' : '' }); if (s.ok && k >= 1) wall();
      if (k < .8) { stick(g, this.pose, x, 236, 42, p.b.is(this.pose) ? '#7fe08a' : '#fff'); if (p.b.kind !== 'cam' && p.b.kind !== 'bot') txt(g, KEYFOR[this.pose], x, 318, 24, { c: '#ffd23f' }); } this.plate(g, i, x, 120); this.yellAt(g, i, x, 460); });
  }
});

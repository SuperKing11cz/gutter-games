// The neighbours are throwing things out of the windows.
add(class extends Game {
  static id = 'dodge'; static title = 'Rent Is Due'; static time = 48; static song = 'romp'; static icon = 'piano';
  static how = 'Step or lean left and right. Dodge the furniture, catch the sandwiches!'; static keyHelp = 'left and right to dodge';
  static demo(b, t) { b.t.x = Math.sin(t * 2) * .9; b.t.lean = Math.sin(t * 2) * .5; }
  init() { this.l = []; this.next = 1; this.s.forEach(s => { s.x = 0; s.stun = 0; s.pts = 10; s.go = 0; }); }
  step(dt) {
    const k = this.t / this.constructor.time; if ((this.next -= dt) < 0 && k < .95) { this.next = lerp(1.65, .95, k); const free = Math.floor(Math.random() * 3), T = lerp(1.75, 1.15, k), two = Math.random() < .25 + k * .6, spots = [0, 1, 2].filter(q => q !== free); if (!two) spots.splice(Math.floor(Math.random() * 2), 1); const names = spots.map(() => pickOne(['pot', 'telly', 'piano'])), snack = Math.random() < .45; this.wave = (this.wave || 0) + 1; this.ps.forEach((p, i) => { spots.forEach((q, j) => this.l.push({ i, name: names[j], spot: q, T, t: T, wave: this.wave })); if (snack) this.l.push({ i, name: 'sandwich', spot: free, T, t: T, wave: this.wave }); this.s[i].free = free; this.s[i].dumb = Math.random() > .55 + p.skill * .42; this.s[i].at = this.t + rnd(.7, .25) * (1.5 - p.skill); }); }
    this.s.forEach((s, i) => { const b = this.ps[i].b, to = clamp(b.x * 1.05 + b.lean() * .75, -1, 1) * 125; s.x += (to - s.x) * (1 - Math.exp(-13 * dt)); s.stun -= dt; });
    for (const q of this.l) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; const s = this.s[q.i], X = 200 + q.i * 400 + (q.spot - 1) * 125, hit = Math.abs((q.spot - 1) * 125 - s.x) < (q.name === 'sandwich' ? 78 : 64); if (q.name === 'sandwich') { if (hit) { s.pts += 2; this.fx.say('Yum! +2', X, 520, '#7fe08a', 40); Snd.pick(); this.feel(q.i, 'happy'); } } else if (hit) { if (s.stun > 0) continue; s.pts = Math.max(0, s.pts - 3); s.stun = 1; this.fx.say('CRUNCH! -3', X, 520, '#ff5a4a', 44); this.fx.bits(X, 600, ['#c4633a', '#5b4634', '#fff'], 20); Snd.thud(); this.shake = .6; this.feel(q.i, 'ouch', 1.2); this.yell(q.i, 'ouch'); } else { this.fx.bits(X, 790, ['#c4633a', '#5b4634'], 8, 260); } } }
    if (this.l.some(q => q.done)) Snd.hiss(.1, 500, .2, 0, 150); this.l = this.l.filter(q => !q.done);
  }
  keys(p, k) { const d = (k.r ? 1 : 0) - (k.l ? 1 : 0); p.b.t.x = d; p.b.t.lean = d * .4; }
  think(p) { const s = this.s[p.i]; if (s.free !== undefined && this.t > s.at) s.go = s.dumb ? s.go : s.free - 1; p.b.t.x = s.go; p.b.t.lean = s.go * .3; }
  draw(g) {
    backdrop(g, 'wall'); this.ps.forEach((p, i) => { const x = 200 + i * 400, s = this.s[i]; for (const d of [-1, 0, 1]) { const X = x + d * 125, open = this.l.some(q => q.i === i && q.spot === d + 1 && q.t > q.T - .5); rr(g, X - 48, 150, 96, 116, 4, open ? '#ffd98a' : '#e8b85a66', 7); if (open) { heavy(g, X, 228, 22, { angry: true }); } else path(g, [[X, 152], [X, 264]], INK, 6); rr(g, X - 56, 262, 112, 14, 3, '#77787c', 4); }
      g.fillStyle = '#0006'; g.fillRect(x + 196, 0, 8, H); for (const q of this.l) if (q.i === i) { const k = 1 - q.t / q.T, X = x + (q.spot - 1) * 125; oval(g, X, 806, 20 + 44 * k, 6 + 10 * k, q.name === 'sandwich' ? '#7fe08a88' : '#ff3a2a99'); } this.person(g, i, x + s.x, 610, 58, { squash: s.stun > .5 ? .55 : 1 }); for (const q of this.l) if (q.i === i) { const k = 1 - q.t / q.T; item(g, q.name, x + (q.spot - 1) * 125, 230 + k * k * 330, q.name === 'piano' ? 1.05 : 1.15, q.name === 'sandwich' ? 0 : Math.sin(k * 7) * .3); } this.plate(g, i, x, 866); this.yellAt(g, i, x + s.x, 530); });
  }
});

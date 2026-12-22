// Three rounds of boxing with rubbish; everybody meets everybody.
add(class extends Game {
  static id = 'fight'; static title = 'Bin Brawl'; static time = 63; static song = 'thump'; static icon = 'fish';
  static how = 'Swing your fists to hit. Hold both hands in front of your face to block. Swinging wears you out!'; static keyHelp = 'left and right punch, down blocks';
  static demo(b, t) { const a = t % 3; if (a > 1.9) { b.t.l = [-.22, -.6]; b.t.r = [.22, -.6]; } else { const j = Math.floor(a / .45) % 2; b.t.l = j ? [-.5, .2] : [-1.7, -.6]; b.t.r = j ? [1.7, -.6] : [.5, .2]; } }
  static PAIRS = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  init() { this.round = -1; this.s.forEach(s => Object.assign(s, { gas: 1, cool: [0, 0], hurt: 0, jab: 0, block: false, act: 0 })); this.fresh(); }
  fresh() { this.round++; this.from = this.t; const g = ['baguette', 'sock', 'fish', 'plunger'].sort(() => Math.random() - .5); this.s.forEach((s, i) => { s.arm = g[i]; s.gas = 1; }); if (this.round) { Snd.ding(); this.fx.say('Swap partners!', 800, 300, '#ffd23f', 90, 1.8); } }
  foe(i) { const p = this.constructor.PAIRS[this.round].find(q => q.includes(i)); return p[0] === i ? p[1] : p[0]; }
  spot(i) { const n = this.constructor.PAIRS[this.round].findIndex(q => q.includes(i)), j = this.constructor.PAIRS[this.round][n].indexOf(i); return { x: 400 + n * 800 + (j ? 145 : -145), dir: j ? -1 : 1 }; }
  step(dt) {
    if (this.t - this.from > 21 && this.round < 2) this.fresh(); const brk = this.t - this.from < (this.round ? 2 : .3);
    this.s.forEach((s, i) => {
      const b = this.ps[i].b, near = j => Math.hypot(b.p[j][0], b.p[j][1] + .7) < .85; s.gas = Math.min(1, s.gas + dt * .42); s.hurt -= dt; s.jab = Math.max(0, s.jab - dt * 4); s.cool[0] -= dt; s.cool[1] -= dt;
      s.block = near(5) && near(6) && Math.max(...b.speed) < 5; if (brk || s.hurt > .15) return;
      for (const j of [0, 1]) { const v = b.vel[j], q = b.p[5 + j]; if (s.cool[j] > 0 || b.speed[j] < 5.6 || s.gas < .24 || v[0] * q[0] + v[1] * (q[1] - .6) <= 0) continue; // only swings away from the body count
        s.cool[j] = .42; s.gas -= .25; s.jab = 1; s.side = j; const f = this.foe(i), o = this.s[f], X = this.spot(f).x; Snd.whoosh();
        if (o.block) { o.gas = Math.min(1, o.gas + .12); this.fx.say('Blocked', X, 330, '#8fc4d8', 34); Snd.note(260, .1, 'square', .15); } else { const big = b.speed[j] > 10 ? 2 : 1; s.pts += big; o.hurt = .32; this.feel(f, 'ouch', .6); this.fx.say(big > 1 ? 'WALLOP! +2' : pickOne(['SLAP! +1', 'BONK! +1', 'SPLAT! +1']), X + rnd(50, -50), 390 + rnd(40, -40), '#ffd23f', 34 + big * 8, .8); this.fx.bits(X, 380, ['#fff', '#ffd23f', '#e2503f'], 8); Snd.slap(); this.shake = Math.max(this.shake, .25); if (Math.random() < .25) this.yell(f, 'ouch'); } break; }
    });
  }
  keys(p, k) { const s = this.s[p.i], b = p.b; b.t.l = k.d ? [-.22, -.6] : k.l ? [-1.8, -.7] : [-.45, .25]; b.t.r = k.d ? [.22, -.6] : k.r ? [1.8, -.7] : [.45, .25]; }
  think(p, dt) { const s = this.s[p.i], b = p.b; if ((s.act -= dt) < 0) { const r = Math.random(); s.do = r < .22 + p.skill * .12 ? 'block' : r < .5 + p.skill * .45 && s.gas > .3 ? pickOne(['l', 'r']) : ''; s.act = s.do === 'block' ? rnd(.9, .4) : rnd(.5, .28) * (1.35 - p.skill * .4); } b.t.l = s.do === 'block' ? [-.22, -.6] : s.do === 'l' ? [-1.8, -.7] : [-.45, .25]; b.t.r = s.do === 'block' ? [.22, -.6] : s.do === 'r' ? [1.8, -.7] : [.45, .25]; if (s.do.length === 1 && s.act < .16) { b.t.l = [-.45, .25]; b.t.r = [.45, .25]; } }
  draw(g) {
    backdrop(g, 'alley'); for (const x of [400, 1200]) { poly(g, [[x - 370, 690], [x + 370, 690], [x + 395, 800], [x - 395, 800]], '#a97c4e', 7); txt(g, x < 800 ? 'THIS WAY UP' : 'FRAGILE', x, 748, 44, { c: '#6b4a28', out: 0 }); for (const d of [-1, 1]) { path(g, [[x + d * 370, 690], [x + d * 370, 420]], '#5b4634', 16); } for (const y of [470, 560]) path(g, [[x - 370, y], [x, y + 12], [x + 370, y]], '#c94b3b', 7); }
    this.s.forEach((s, i) => { const { x, dir } = this.spot(i), X = x + s.jab * dir * 48 - Math.max(0, s.hurt) * dir * 90; this.person(g, i, X, 450, 74, { rot: Math.max(0, s.hurt) * -dir * .7 }); const j = s.side || 0, h = this.ps[i].b.p[5 + j]; at(g, X + h[0] * 74 + s.jab * dir * 50, 450 + h[1] * 74, s.jab ? dir * (1.9 - s.jab * .7) : dir * .35, 1.25, THINGS[s.arm]); if (s.block) { g.globalAlpha = .4; g.beginPath(); g.arc(X, 400, 78, 0, TAU); g.lineWidth = 9; g.strokeStyle = '#8fc4d8'; g.stroke(); g.globalAlpha = 1; }
      this.plate(g, i, x, 195, 245); rr(g, x - 100, 230, 200, 15, 7, '#0008'); rr(g, x - 100, 230, 200 * s.gas, 15, 7, s.gas < .25 ? '#ff5a4a' : '#7fe08a'); this.yellAt(g, i, x, 330); });
    txt(g, 'VS', 400, 120, 70, { c: '#e2503f' }); txt(g, 'VS', 1200, 120, 70, { c: '#e2503f' }); txt(g, `Round ${this.round + 1} of 3`, 800, 850, 44);
  }
});

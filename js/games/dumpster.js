// Grab food out of the air with your hands, leave the rats and nappies.
add(class extends Game {
  static id = 'dumpster'; static title = 'Dumpster Dive'; static time = 45; static song = 'romp'; static icon = 'pizza';
  static how = 'Grab the food with your hands. Do not touch the rats or the nappies!'; static keyHelp = 'arrows or WASD move your hands, two together for more spots';
  static demo(b, t) { const a = t * 2.4; b.t.l = [-1.1 + Math.cos(a) * .7, -.6 + Math.sin(a) * .8]; b.t.r = [1.1 + Math.cos(a * 1.3) * .7, -.6 + Math.sin(a * 1.3) * .8]; }
  static WORTH = { pizza: 1, beer: 2, kebab: 3, tooth: 6, rat: -3, nappy: -4 };
  init() { this.l = []; this.next = .6; this.s.forEach(s => { s.combo = 0; }); }
  step(dt) {
    if ((this.next -= dt) < 0 && this.t < this.constructor.time - 1.6) { // everyone gets the same throws
      const rush = this.t / this.constructor.time, r = Math.random(), name = r < .04 + rush * .04 ? 'tooth' : r < .32 + rush * .06 ? pickOne(['rat', 'nappy']) : pickOne(['pizza', 'pizza', 'beer', 'beer', 'kebab']);
      const x = rnd(130, -130), vy = -rnd(1010, 820), aim = rnd(150, -150), w = rnd(4, -4); this.ps.forEach((_, i) => this.l.push({ i, name, x, y: 880, vx: (aim - x) / 1.9, vy, a: 0, w, hit: false })); this.next = lerp(.85, .42, rush); Snd.toss();
    }
    for (const q of this.l) {
      q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.w * dt; if (q.hit) continue;
      const b = this.ps[q.i].b, s = this.s[q.i], cx = 200 + q.i * 400;
      if (!b.lost()) for (const j of [5, 6]) if (Math.hypot(b.p[j][0] * 80 - q.x, 480 + b.p[j][1] * 80 - q.y) < 50) {
        q.hit = true; const v = this.constructor.WORTH[q.name]; s.pts = Math.max(0, s.pts + v);
        if (v > 0) { s.combo++; const extra = s.combo % 5 === 0 ? 3 : 0; s.pts += extra; this.fx.say(extra ? '5 in a row! +' + (v + extra) : '+' + v, cx + q.x, q.y - 40, '#7fe08a', extra ? 34 : 44); this.fx.bits(cx + q.x, q.y, ['#ffd23f', '#7fe08a'], 7, 220); Snd.pick(); if (q.name === 'tooth' || extra) this.yell(q.i, 'good'); this.feel(q.i, 'happy', .5); }
        else { s.combo = 0; this.fx.say(String(v), cx + q.x, q.y - 40, '#ff5a4a', 54); this.fx.bits(cx + q.x, q.y, ['#8a6a2a', '#9bb04a'], 12); Snd.splot(); this.feel(q.i, 'ouch'); this.yell(q.i, 'ouch'); } break;
      }
    }
    this.l = this.l.filter(q => !q.hit && (q.y < 960 || q.vy < 0)); if (this.t >= this.constructor.time) this.over = true;
  }
  keys(p, k) { const x = k.r && !k.l ? .8 : k.l && !k.r ? -.8 : 0, y = k.u ? -1.3 : k.d ? .5 : -.35; if (k.l || k.r || k.u || k.d) { p.b.t.l = [-.6 + x, y]; p.b.t.r = [.6 + x, y]; } else strike(p.b, ''); }
  think(p) {
    const W0 = this.constructor.WORTH, mine = this.l.filter(q => q.i === p.i && q.y < 700 && q.y > 300), good = mine.filter(q => W0[q.name] > 0 || (q.dumb = q.dumb === undefined ? Math.random() > .75 + p.skill * .25 : q.dumb)).filter(q => (q.see = q.see === undefined ? Math.random() < .3 + p.skill * .6 : q.see)).sort((a, b) => W0[b.name] - W0[a.name])[0];
    const h = { l: [-1, 1.2], r: [1, 1.2] }; if (good) h[good.x < 0 ? 'l' : 'r'] = [(good.x + good.vx * .06) / 80, (good.y + good.vy * .06 - 480) / 80]; p.b.t.l = h.l; p.b.t.r = h.r;
  }
  draw(g) {
    backdrop(g, 'alley');
    this.ps.forEach((p, i) => { const x = 200 + i * 400; g.fillStyle = PCOL[i] + '1c'; g.fillRect(x - 196, 0, 392, H); g.fillStyle = '#0006'; g.fillRect(x + 196, 0, 8, H); this.person(g, i, x, 480, 80); for (const j of [5, 6]) { g.globalAlpha = .55; g.beginPath(); g.arc(x + p.b.p[j][0] * 80, 480 + p.b.p[j][1] * 80, 34, 0, TAU); g.lineWidth = 5; g.strokeStyle = PCOL[i]; g.stroke(); g.globalAlpha = 1; } });
    for (const q of this.l) item(g, q.name, 200 + q.i * 400 + q.x, q.y, 1.15, q.a);
    this.ps.forEach((p, i) => { const x = 200 + i * 400; poly(g, [[x - 180, 790], [x + 180, 790], [x + 160, 920], [x - 160, 920]], '#3f6b4e', 7); rr(g, x - 190, 776, 380, 24, 6, '#55896a', 6); txt(g, 'BIN ' + (i + 1), x, 856, 44, { c: '#efe6cc', out: 0 }); this.plate(g, i, x, 110); this.yellAt(g, i, x, 390); });
  }
});

// Prize ceremony: the champion dances on a podium while the loot rains down.
const LOOT = [['bottles of booze', 1, 'booze'], ['bottles of booze', 1, 'whisky'], ['cans of beer', 1, 'beer'], ['cigarettes', 20, 'cigs'], ['cigarettes', 1, 'ciggy'], ['mystery pills', 1, 'pill'], ['bags of herbs', 1, 'herbs'], ['kebabs', 1, 'kebab']];
class Ceremony {
  constructor(ps, order, pts) { this.ps = ps; this.order = order; this.pts = pts; this.t = 0; this.l = []; this.n = {}; this.next = 1.4; this.smoke = 0; this.fx = new FX(); this.line = Voice.pick('cup'); this.b = ps.map(() => new Body('bot')); Snd.win(); Snd.crowd(); Voice.speak(order[0], this.line); }
  step(dt) {
    this.t += dt; this.fx.step(dt);
    for (this.next -= dt; this.next < 0 && this.l.length < 210; this.next += .06) { const k = Math.floor(rnd(LOOT.length)), side = Math.random() < .5 ? -1 : 1, d = 175 + Math.random() * Math.random() * 640; this.l.push({ k, x: 800 + side * d, y: -rnd(300, 60), v: 200, a: rnd(6), w: rnd(6, -6), s: rnd(1.25, .95), floor: 880 - Math.random() * Math.max(0, 1 - (d - 175) / 620) * Math.min(230, this.l.length * 1.5) }); }
    for (const q of this.l) if (!q.down) { q.v += 1500 * dt; q.y += q.v * dt; q.a += q.w * dt; if (q.y > q.floor) { q.y = q.floor; if (!q.hit) { q.hit = true; const [name, c] = LOOT[q.k]; this.n[name] = (this.n[name] || 0) + c; if (Math.random() < .3) Snd.clink(q.k); } if (q.v > 420) { q.v *= -.3; q.w *= .5; } else q.down = true; } }
    if ((this.smoke -= dt) < 0) { this.smoke = .5; this.fx.bits(rnd(1500, 100), rnd(300, 80), ['#ffd23f', '#ff5f9e', '#3a9be0', '#7fe08a'], 5, 200); }
    this.order.forEach((i, j) => { const b = this.b[i], a = this.t * (j ? 5 : 7) + j; if (!j) { b.t.l = [-1 - Math.sin(a) * .5, -1 + Math.cos(a) * .5]; b.t.r = [1 - Math.sin(a) * .5, -1 - Math.cos(a) * .5]; b.t.lean = Math.sin(this.t * 3.1) * Math.min(1.6, .4 + this.t / 12); } else { const c = Math.abs(Math.sin(a)) * .4; b.t.l = j < 3 ? [-c - .1, .2] : [-.7, 1.35]; b.t.r = j < 3 ? [c + .1, .2] : [.7, 1.35]; } b.drive(dt); });
  }
  draw(g) {
    backdrop(g, 'stage'); const spot = [[800, 430, 190], [530, 520, 110], [1070, 550, 80], [1330, 600, 0]]; const [w] = this.order;
    this.order.forEach((i, j) => { const [x, y, h] = spot[j]; if (h) { rr(g, x - 125, 780 - h - (j ? 0 : 0), 250, h + 150, 6, ['#d9a92f', '#a9b0b6', '#a4602f'][j], 8); txt(g, String(j + 1), x, 830 - h, 74); } });
    [...this.order].reverse().forEach(i => { const j = this.order.indexOf(i), [x, , h] = spot[j], s = j ? 58 : 78, base = 780 - h, hop = j ? 0 : Math.abs(Math.sin(this.t * 6)) * 26; guy(g, this.b[i].p, x, base - 3 * s - hop, s, this.ps[i].look, { mood: j ? (j < 3 ? 'ok' : 'ouch') : 'happy' });
      if (!j) { const q = this.b[i].p[0], X = x + q[0] * s, Y = base - 3 * s - hop + q[1] * s; item(g, 'ciggy', X + 34, Y + 14, .75, 1.7); for (let k = 0; k < 5; k++) { const a = (this.t * .7 + k / 5) % 1; g.globalAlpha = .4 * (1 - a); disc(g, X + 62 + Math.sin(a * 7 + k) * 14, Y + 8 - a * 130, 6 + a * 18, '#c9c9c4'); } g.globalAlpha = 1; }
      txt(g, this.ps[i].name, x, base - 3 * s - hop - s * 1.75, j ? 26 : 38, { c: PCOL[i] }); });
    for (const q of this.l) item(g, LOOT[q.k][2], q.x, q.y - 14, q.s, q.a); this.fx.draw(g);
    txt(g, `${this.ps[w].name} is the Gutter Champion!`, 800, 104, 60, { c: '#ffd23f', max: 1000 }); if (this.t < 6 && this.t > .8) bubble(g, this.line, 330, 250, 32, 700, 330, '#efe6cc', 420);
    rr(g, 1180, 176, 400, 60 + Object.keys(this.n).length * 38, 12, '#1c1a17d8'); txt(g, 'PRIZES', 1380, 206, 34, { c: '#ffb52e', out: 0 }); Object.entries(this.n).forEach(([k, n], i) => { txt(g, String(n), 1270, 250 + i * 38, 30, { al: 'right', out: 0 }); txt(g, k, 1286, 250 + i * 38, 28, { al: 'left', out: 0, c: '#efe6cc' }); });
  }
}

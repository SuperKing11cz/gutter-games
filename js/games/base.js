// Every minigame extends Game and adds itself to GAMES. Static fields describe it (name, how, song, demo...),
// step(dt) runs it, draw(g) paints the 1600 x 900 stage and marks() returns a number per player, highest wins.
// Rivals are steered by think(p, dt), keyboard players by keys(p, k); both only move a skeleton's targets.
const GAMES = [], SKILL = [.5, .72, .92];
class Game {
  constructor(ps) { this.ps = ps; this.t = 0; this.fx = new FX(); this.s = ps.map(() => ({ pts: 0, mood: 'ok', moodT: 0 })); this.over = false; this.yells = []; this.quiet = 0; this.shake = 0; this.init(); }
  init() {}
  tick(dt) {
    this.t += dt; this.fx.step(dt); this.quiet -= dt; this.shake = Math.max(0, this.shake - dt * 2.5); for (const s of this.s) if ((s.moodT -= dt) < 0) s.mood = 'ok';
    this.step(dt); if (this.t >= this.constructor.time) this.over = true;
  }
  control(dt) { for (const p of this.ps) { if (p.b.kind === 'bot') this.think(p, dt); else if (p.b.kind !== 'cam') this.keys(p, keysOf(p.b.kind)); } }
  keys(p, k) { strike(p.b, keyPose(k)); }
  think() {}
  marks() { return this.s.map(s => s.pts); }
  label(i) { return String(this.s[i].pts); }
  left() { return Math.max(0, Math.ceil(this.constructor.time - this.t)); }
  feel(i, mood, t = .9) { this.s[i].mood = mood; this.s[i].moodT = t; }
  yell(i, kind, always) { if (this.quiet > 0 && !always) return; this.quiet = 2.6; const s = Voice.pick(kind); this.yells = [{ i, s, till: this.t + 2.4 }]; Voice.speak(i, s); }
  yellAt(g, i, x, y) { const y0 = this.yells.find(q => q.i === i && q.till > this.t); if (y0) bubble(g, y0.s, clamp(x, 190, W - 190), y - 62, 25, x, y, '#efe6cc', 300); }
  person(g, i, x, y, s, o = {}) { const p = this.ps[i]; guy(g, p.b.p, x, y, s, p.look, { face: p.face, mood: this.s[i].mood, ...o }); if (p.b.lost()) { rr(g, x - 105, y - s * .3, 210, 42, 8, '#1c1a17d0'); txt(g, 'Where are you?', x, y - s * .3 + 21, 23, { out: 0, c: '#ffb52e' }); } }
  plate(g, i, x, y, w = 250) { rr(g, x - w / 2, y - 25, w, 50, 8, PCOL[i], 5); txt(g, this.ps[i].name, x - w / 2 + 14, y + 1, 25, { al: 'left', max: w - 100 }); txt(g, this.label(i), x + w / 2 - 14, y + 1, 30, { al: 'right', max: 80 }); }
}
const add = c => { GAMES.push(c); return c; };
const jog = (b, sp = 1, amp = .55) => { const a = Clock.ms / 1000 * 15 * sp; b.t.l = [-.75, .75 + Math.sin(a) * amp]; b.t.r = [.75, .75 - Math.sin(a) * amp]; b.t.bob = Math.abs(Math.sin(a)) * .12; };
const still = b => { strike(b, ''); b.t.bob = 0; };
const flapping = (b, sp = 1) => { const y = Math.sin(Clock.ms / 1000 * 11 * sp) * 1.05; b.t.l = [-1.7, y]; b.t.r = [1.7, y]; };

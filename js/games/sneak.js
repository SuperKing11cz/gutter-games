// Red light, green light: run on the spot while the cop eats, freeze when they turn round.
add(class extends Game {
  static id = 'sneak'; static title = 'Trolley Heist'; static time = 75; static song = 'sneak'; static icon = 'trolley';
  static how = 'Run on the spot to reach the trolley. Freeze when the cop turns around!'; static keyHelp = 'hold up to run';
  static demo(b, t) { t % 4 < 2.6 ? jog(b) : still(b); }
  init() { this.mode = 'eat'; this.till = 3; this.done = 0; this.s.forEach(s => { s.at = 0; s.time = 0; s.stun = 0; s.run = 0; s.pace = rnd(1, .8); }); }
  step(dt) {
    if (this.t > this.till) {
      if (this.mode === 'eat') { this.mode = 'warn'; this.till = this.t + .75; Snd.ring(); }
      else if (this.mode === 'warn') { this.mode = 'look'; this.lookAt = this.t; this.till = this.t + rnd(3, 1.6); Snd.note(860, .3, 'square', .12, 620); this.s.forEach((s, i) => { s.fool = Math.random() > .62 + this.ps[i].skill * .36; }); }
      else { this.mode = 'eat'; this.till = this.t + rnd(4.4, 1.7); if (Math.random() < .5) this.cap = { s: Voice.pick('copoff'), till: this.t + 1.6 }; }
    }
    this.s.forEach((s, i) => {
      const m = this.ps[i].b.motion; if (s.time) return; if (s.stun > 0) { s.stun -= dt; return; }
      const v = clamp((m - .7) / 1.5, 0, 1); s.run += v * dt * 15; s.v = v;
      // tracking runs a little behind, so there is a moment's grace after the turn
      if (this.mode === 'look' && this.t - this.lookAt > .45) { if (m > .95) { s.at = Math.max(0, s.at - .2); s.stun = 1.7; this.feel(i, 'ouch', 1.7); this.shake = .5; this.fx.say('BUSTED!', 190 + s.at * 1080, 330 + i * 125, '#ff5a4a'); Snd.hit(); this.cap = { s: Voice.pick('cop'), till: this.t + 1.9 }; Voice.speak(4, this.cap.s); } }
      else if (this.mode !== 'look') s.at += v * dt * .058;
      if (s.at >= 1) { s.at = 1; s.time = this.t; this.done++; this.fx.say('Got away!', 1240, 330 + i * 125); this.feel(i, 'happy', 99); Snd.win(); this.yell(i, 'good', true); if (this.done === 3) this.end = this.t + 1.5; if (this.done === 1) this.end = this.t + 14; }
    });
    if (this.end && this.t > this.end) this.over = true;
  }
  marks() { return this.s.map(s => s.time ? 1000 - s.time : s.at * 100); }
  label(i) { const s = this.s[i]; return s.time ? s.time.toFixed(1) + 's' : Math.round(s.at * 100) + '%'; }
  keys(p, k) { k.u ? jog(p.b) : still(p.b); }
  think(p, dt) { const s = this.s[p.i], stop = this.mode === 'look' ? !s.fool : this.mode === 'warn' && this.t > this.till - .75 + .6 * (1 - p.skill * .6); if (stop || s.time) still(p.b); else jog(p.b, (.75 + p.skill * .25) * s.pace); }
  draw(g) {
    backdrop(g, 'street'); g.fillStyle = '#3b3c42'; g.fillRect(-500, 400, W + 1000, 500); for (let i = 0; i < 5; i++) { g.fillStyle = '#ffffff22'; for (let x = -480; x < W + 500; x += 90) g.fillRect(x, 398 + i * 118, 50, 5); }
    const look = this.mode === 'look'; if (look) { g.globalAlpha = .28 + .1 * Math.sin(this.t * 20); g.fillStyle = '#ff2a1a'; g.fillRect(-500, 0, W + 1000, H); g.globalAlpha = 1; poly(g, [[1380, 150], [-500, 380], [-500, 900], [1300, 900]], '#ffe9a033'); }
    heavy(g, 1420, 222, 60, { cop: true, back: !look, angry: look, look: -1 }); if (!look) item(g, 'kebab', 1348, 262, .8, .3);
    if (this.mode === 'warn') { txt(g, '!', 1290, 190, 120, { c: '#ff5a4a' }); } if (this.cap && this.cap.till > this.t) bubble(g, this.cap.s, 1050, 110, 30, 1350, 150);
    txt(g, look ? 'FREEZE!' : this.mode === 'warn' ? 'Careful...' : 'RUN!', 560, 190, 110, { c: look ? '#ff5a4a' : this.mode === 'warn' ? '#ffb52e' : '#7fe08a' });
    this.s.forEach((s, i) => { const y = 432 + i * 118, x = 190 + s.at * 1080; if (!s.time) item(g, 'trolley', 1390, y + 24, 1.15); g.save(); this.person(g, i, x, y - 22, 34, { run: s.v > .05 && !s.stun ? s.run : null, rot: s.stun > 0 ? Math.sin(s.stun * 20) * .15 : 0 }); g.restore(); if (s.time) item(g, 'trolley', x + 95, y + 24, 1.15); this.plate(g, i, 20, y, 220); this.yellAt(g, i, x, y - 60); });
  }
});

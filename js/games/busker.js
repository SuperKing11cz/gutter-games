// Strike the pose on the beat. The chart and the music share the game clock.
add(class extends Game {
  static id = 'busker'; static title = 'Busker Hero'; static time = 58; static song = 'busk'; static icon = 'coin';
  static how = 'Hit each pose when it lands in the ring. People throw coins, or tomatoes.'; static keyHelp = 'the keys for each pose are shown';
  static demo(b, t) { strike(b, ['UP', 'T', 'LUP', 'RUP'][Math.floor(t / 1.07) % 4]); }
  init() { const beat = this.beat = 60 / 112; this.notes = []; let last = ''; for (let b = 8; b * beat < 55;) { let p; do p = pickOne(b < 30 ? ['UP', 'T', 'LUP', 'RUP'] : Object.keys(POSES)); while (p === last); last = p; this.notes.push({ t: b * beat, p }); b += b < 24 ? 4 : b > 64 && Math.random() < .3 ? 2 : 3; } this.s.forEach((s, i) => { s.k = 0; s.was = ''; s.since = 0; s.run = 0; s.plan = this.notes.map(() => { const q = this.ps[i].skill; return Math.random() < .5 + q * .48 ? rnd(1, -1) * (.42 - q * .33) : null; }); }); }
  step() {
    this.s.forEach((s, i) => { const b = this.ps[i].b, x = 200 + i * 400, n = this.notes[s.k]; if (!n) return;
      const now = b.is(n.p); if (!now) s.since = 0; else if (!s.since) s.since = this.t; const d = s.since - n.t - (b.kind === 'cam' ? .09 : .04); // allow for tracking delay
      if (now && s.since && Math.abs(d) < .42) { const good = Math.abs(d) < .17; s.run++; const v = (good ? 3 : 2) + (s.run >= 5 ? 1 : 0); s.pts += v; s.k++; s.since = 0; this.fx.say(good ? 'PERFECT' : 'Nice', x, 440, good ? '#ffd23f' : '#7fe08a', 40, .7); for (let j = 0; j < v; j++) this.fx.thing('coin', x + rnd(140, -140), 930, rnd(60, -60), -rnd(900, 700), 1, 1.5); Snd.pick(); this.feel(i, 'happy'); if (s.run % 8 === 0) this.yell(i, 'good'); }
      else if (this.t > n.t + .55) { s.k++; s.run = 0; s.since = 0; this.fx.say('Miss', x, 440, '#ff5a4a', 40, .7); this.fx.thing('tomato', x + rnd(100, -100), 900, 0, -760, 1.3, .7); this.fx.bits(x, 560, '#e2402f', 9, 200); Snd.splot(); this.feel(i, 'ouch'); if (Math.random() < .2) this.yell(i, 'ouch'); } });
  }
  think(p) { const s = this.s[p.i], n = this.notes[s.k]; if (!n) return strike(p.b, ''); const o = s.plan[s.k]; if (o !== null && this.t > n.t + o - .1) strike(p.b, n.p); else if (this.t > n.t - .75) strike(p.b, ''); }
  draw(g) {
    backdrop(g, 'stage'); const pulse = 1 - (this.t / this.beat % 1);
    this.ps.forEach((p, i) => { const x = 200 + i * 400, s = this.s[i]; g.fillStyle = '#0005'; g.fillRect(x - 150, 90, 300, 300); g.beginPath(); g.arc(x, 330, 62 + pulse * 6, 0, TAU); g.lineWidth = 8; g.strokeStyle = PCOL[i]; g.stroke(); g.save(); g.beginPath(); g.rect(x - 150, 90, 300, 330); g.clip(); this.notes.forEach((n, k) => { const d = n.t - this.t; if (k < s.k || d > 2.4 || d < -.6) return; const y = 330 - d * 125; stick(g, n.p, x, y - 4, 33, Math.abs(d) < .25 ? '#ffd23f' : '#fff', .24); if (p.b.kind !== 'cam' && p.b.kind !== 'bot') txt(g, KEYFOR[n.p], x, y + 62, 19, { c: '#ffd23f' }); }); g.restore();
      this.person(g, i, x, 560, 66, { legs: true }); rr(g, x - 60, 800, 120, 34, 8, '#4a2f1f', 5); for (let j = 0; j < Math.min(9, s.pts / 6); j++) disc(g, x - 44 + j * 11, 800, 8, '#ffd23f', 2); this.plate(g, i, x, 866); if (s.run >= 5) txt(g, `${s.run} in a row`, x, 112, 25, { c: '#ffb52e' }); this.yellAt(g, i, x, 500); });
  }
});

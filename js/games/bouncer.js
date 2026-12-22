// Simon says, at the door of a nightclub. Obey the bouncer, ignore your drunk mate.
add(class extends Game {
  static id = 'bouncer'; static title = 'Sober, Officer'; static time = 90; static song = 'thump'; static icon = 'booze';
  static how = 'Do what the BOUNCER says, fast. Do NOT do what your drunk mate says!'; static keyHelp = 'the keys for each pose are shown';
  static demo(b, t) { strike(b, ['T', 'HEAD', 'LUP', 'HEART'][Math.floor(t / 1.2) % 4]); }
  init() { this.n = 0; this.mode = 'gap'; this.till = 1; this.last = ''; this.fakes = 0; }
  step() {
    if (this.mode === 'order') {
      this.ps.forEach((p, i) => { const s = this.s[i]; if (s.did) return; if (p.b.is(this.pose)) { s.hold = s.hold || this.t; if (this.t - s.hold > .22) { s.did = ++this.count; if (this.real) { const v = s.did === 1 ? 3 : 2; s.pts += v; this.fx.say('+' + v, 200 + i * 400, 400, '#7fe08a'); Snd.pick(); this.feel(i, 'happy'); } else { s.pts = Math.max(0, s.pts - 2); this.fx.say('FOOLED! -2', 200 + i * 400, 400, '#ff5a4a', 40); Snd.hit(); this.feel(i, 'ouch', 1.4); this.shake = .4; } } } else s.hold = 0; });
      if (this.t > this.till || (this.real && this.s.every(s => s.did))) {
        this.s.forEach((s, i) => { if (this.real && !s.did) { s.pts = Math.max(0, s.pts - 1); this.fx.say('Too slow!', 200 + i * 400, 400, '#ffb52e', 40); this.feel(i, 'ouch'); } if (!this.real && !s.did) { s.pts++; this.fx.say('+1', 200 + i * 400, 400, '#7fe08a'); } });
        const fail = this.s.some(s => this.real ? !s.did : s.did); if (fail) { this.cap = { s: Voice.pick(this.real ? 'out' : 'mate'), till: this.t + 1.1 }; if (Math.random() < .5) Voice.speak(this.real ? 4 : 5, this.cap.s); }
        this.mode = 'gap'; this.till = this.t + 1.15;
      }
    } else if (this.t > this.till) {
      if (this.n >= 18) { this.over = true; return; } this.n++; this.real = this.n < 3 || this.fakes >= 2 || Math.random() < .64; this.fakes = this.real ? 0 : this.fakes + 1; if (this.n > 17) this.real = true;
      do this.pose = pickOne(Object.keys(POSES)); while (this.pose === this.last || this.ps.some(p => p.b.is(this.pose))); this.last = this.pose;
      this.count = 0; this.mode = 'order'; this.from = this.t; this.till = this.t + (this.real ? lerp(3.6, 2.1, this.n / 18) : 2.1); this.cap = null; this.s.forEach((s, i) => { s.did = 0; s.hold = 0; s.lag = rnd(1.5, .5) * (1.45 - this.ps[i].skill * .75); s.fool = Math.random() > .5 + this.ps[i].skill * .48; });
      this.text = this.real ? SAY[this.pose][0].toUpperCase() + SAY[this.pose].slice(1) + '!' : pickOne(['Mate! Mate! ', 'Psst! Quick, ', 'Do it! ', 'Trust me, ']) + SAY[this.pose] + '!'; Voice.speak(this.real ? 4 : 5, this.text); Snd.note(this.real ? 200 : 600, .15, 'square', .15);
    }
  }
  left() { return ''; }
  think(p) { const s = this.s[p.i]; if (this.mode === 'order' && this.t - this.from > s.lag && (this.real || s.fool)) strike(p.b, this.pose); else if (this.mode === 'gap' && this.t > this.till - .5) strike(p.b, ''); }
  draw(g) {
    backdrop(g, 'wall'); const on = this.mode === 'order', sw = Math.sin(this.t * 1.7) * .012; g.save(); g.translate(800, 450); g.rotate(sw); g.translate(-800, -450);
    rr(g, 610, 120, 380, 470, 8, '#2b1a22', 10); rr(g, 640, 160, 320, 430, 4, '#150c12'); g.shadowColor = '#ff3d81'; g.shadowBlur = 40; txt(g, 'CLUB PUKE', 800, 72, 82, { c: '#ff7fae' }); g.shadowBlur = 0; for (const x of [560, 1040]) { path(g, [[x, 690], [x, 570]], '#c9a24a', 12); disc(g, x, 562, 13, '#ffd23f', 4); }
    heavy(g, 800, 330, 88, { angry: on && this.real }); guy(g, Body.make({ l: on && !this.real ? hand('UP') : hand('REST'), r: hand('OUT', true), lean: Math.sin(this.t * 3) * .7 }), 1390, 330, 68, { coat: '#d9739b', trim: '#8d3f60', skin: '#e3b28f', hair: '#5a3a22', hat: '#7fc24a' }, { mood: 'happy', held: 'beer' }); g.restore();
    if (on) { const c = this.real ? '#efe6cc' : '#ffc4dc', x = this.real ? 340 : 1090; bubble(g, this.text, x, 150, 42, this.real ? 730 : 1345, this.real ? 270 : 262, c, 430); const lx = this.real ? 340 : 1090; stick(g, this.pose, lx, 330, 44, this.real ? '#7fe08a' : '#ff9cc4'); rr(g, lx - 110, 420, 220, 14, 7, '#0008'); rr(g, lx - 110, 420, 220 * clamp((this.till - this.t) / (this.till - this.from), 0, 1), 14, 7, this.real ? '#7fe08a' : '#ff9cc4'); txt(g, this.real ? 'BOUNCER' : 'DRUNK MATE', this.real ? 800 : 1390, 610, 34, { c }); if (this.ps.some(p => p.b.kind !== 'cam' && p.b.kind !== 'bot')) txt(g, 'Keys: ' + KEYFOR[this.pose], lx, 456, 24, { c: '#ffd23f' }); }
    else if (this.cap && this.cap.till > this.t) bubble(g, this.cap.s, this.real ? 340 : 1090, 180, 36, this.real ? 730 : 1345, 270, '#efe6cc', 420);
    this.ps.forEach((p, i) => { const x = 200 + i * 400; this.person(g, i, x, 640, 52, { glow: this.s[i].did && on ? (this.real ? '#7fe08a' : '#ff5a4a') : '' }); this.plate(g, i, x, 850); });
  }
});

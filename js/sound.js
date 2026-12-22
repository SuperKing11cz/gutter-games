// All sound and music is synthesised.
const Snd = {
  on: true, ctx: null, 
  init() { if (this.ctx) { this.ctx.resume(); return; } try { const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A(); this.out = this.ctx.createGain(); this.out.gain.value = this.on ? .5 : 0; this.out.connect(this.ctx.destination); this.ctx.resume(); } catch (e) { this.ctx = null; } },
  set(on) { this.on = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? .5 : 0, this.ctx.currentTime, .03); },
  note(f, d = .15, type = 'square', v = .15, to = 0, when = 0) { const c = this.ctx; if (!c) return; const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02); },
  beep(go) { this.note(go ? 880 : 440, go ? .6 : .25, 'square', .2); },
  boost() { this.note(180, .5, 'sawtooth', .16, 900); }, pick() { [660, 830, 990].forEach((f, i) => this.note(f, .12, 'triangle', .25, 0, i * .07)); },
  hit() { this.note(400, .6, 'sawtooth', .2, 60); }, toss() { this.note(700, .2, 'triangle', .25, 300); }, win() { [523, 659, 784, 1047].forEach((f, i) => this.note(f, .3, 'square', .14, 0, i * .13)); },
  siren() { for (let i = 0; i < 6; i++) this.note(i % 2 ? 620 : 860, .24, 'square', .07, 0, i * .25); },
  can() { this.note(1500, .07, 'triangle', .2, 2100); }, hop() { this.note(240, .18, 'triangle', .22, 520); },
  // Street noises. A throat is a buzz pushed through two gliding formants.
  dip(on) { if (this.mus) this.mus.gain.setTargetAtTime(on ? .35 : 1, this.ctx.currentTime, .12); },
  throat(d, pitch, f1, f2, v = .5, rough = 0) {
    const c = this.ctx; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueCurveAtTime(new Float32Array(pitch), t, d);
    if (rough) { const l = c.createOscillator(), lg = c.createGain(); l.type = 'square'; l.frequency.value = 23; lg.gain.value = rough; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); }
    for (const f of [f1, f2]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 6; b.frequency.setValueCurveAtTime(new Float32Array(f), t, d); o.connect(b).connect(g); }
    g.gain.setValueCurveAtTime(new Float32Array([0, v, v, v * .8, 0]), t, d); g.connect(this.out); o.start(t); o.stop(t + d + .02);
  },
  hiss(d, f, v = .2, when = 0, to = f) {
    const c = this.ctx; if (!c) return; if (!this.nz) { this.nz = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = this.nz.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + when, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nz; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(this.out); s.start(t); s.stop(t + d);
  },
  yo() { this.throat(.8, [150, 190, 170, 120], [300, 480, 430, 380], [2200, 1000, 850, 800], .6); },
  oww() { this.throat(.55, [260, 230, 140], [850, 750, 400], [1300, 1150, 800], .6); },
  burp() { this.throat(.7, [95, 80, 105, 60], [420, 650, 500, 350], [900, 1200, 1000, 800], .8, 22); },
  fart() { this.throat(.6, [110, 75, 130, 60], [250, 200, 320, 180], [500, 420, 600, 380], .8, 38); },
  cough() { for (const w of [0, .28]) { this.hiss(.16, 900, .5, w, 500); this.note(150, .13, 'sawtooth', .12, 90, w); } },
  coo() { for (const w of [0, .22, .5]) this.note(430, .2, 'sine', .25, w === .22 ? 560 : 380, w); },
  splot() { this.hiss(.2, 1400, .5, 0, 250); this.note(220, .15, 'sine', .3, 70); }, whoosh() { this.hiss(.35, 500, .4, 0, 2600); },
  sizzle() { this.hiss(.9, 5200, .3, 0, 2400); }, rustle() { for (const w of [0, .07, .15]) this.hiss(.12, 2600, .5, w, 1500); this.note(110, .2, 'triangle', .35, 50); },
  gut() { [this.burp, this.fart, this.cough, this.yo][Math.floor(Math.random() * 4)].call(this); },
  clink(n) { this.note(n < 2 ? 2100 + Math.random() * 900 : 700 + Math.random() * 500, n < 2 ? .16 : .06, 'triangle', .13); },
  smash() { this.note(2400, .18, 'sawtooth', .1, 500); this.hit(); },
  ding() { for (const f of [1320, 1980, 2640]) this.note(f, 1.1, 'sine', .22); }, honk() { this.note(310, .45, 'sawtooth', .16); this.note(392, .45, 'sawtooth', .16); },
  ring() { for (const w of [0, .1, .2, .3]) this.note(w * 10 % 2 ? 1500 : 1250, .09, 'square', .1, 0, w); }, squeak() { this.note(700, .16, 'triangle', .15, 1300); },
  thud() { this.note(130, .3, 'sine', .6, 40); this.hiss(.12, 700, .4, 0, 200); }, pop() { this.hiss(.4, 1800, .9, 0, 150); this.note(300, .25, 'square', .3, 40); },
  slap() { this.hiss(.09, 1900, .7, 0, 500); this.note(190, .12, 'sine', .4, 70); }, crowd(v = .3) { this.hiss(1.1, 1100, v, 0, 700); this.hiss(1.3, 1900, v * .6, .05, 1200); },
  // Backing tracks. The game passes its own clock, so the music and what happens on the beat stay together.
  songs: {
    sneak: { bpm: 126, bass: [0, , , 0, , , 3, , 5, , , 5, , 3, , -2], roots: [40, 40, 45, 43], lead: [12, , , 15, , , 12, , 10, , 7, , , , , ,], hat: 2 },
    romp: { bpm: 150, bass: [0, , 7, , 0, , 7, , 0, , 7, , 5, , 7, ,], roots: [43, 48, 50, 43], lead: [12, , 16, , 19, , 16, , 21, , 19, , 16, , 14, ,], hat: 2 },
    thump: { bpm: 128, bass: [0, , 12, , 0, , 12, , 0, , 12, , 0, 3, 5, 7], roots: [38, 38, 41, 36], lead: [, , , , 12, , , 12, , , 15, , , , 17, ,], hat: 1 },
    busk: { bpm: 112, bass: [0, , , 0, 7, , , , 0, , , 0, 10, , 7, ,], roots: [40, 45, 40, 47], lead: [12, , 15, 16, , , 19, , 21, , 19, 16, , , 12, ,], hat: 2 },
  },
  tune(name) { this.song = name && this.songs[name]; this.k = 0; if (this.mus) { this.mus.gain.cancelScheduledValues(0); this.mus.gain.setValueAtTime(name ? 1 : 0, this.ctx.currentTime); } },
  music(t) {
    const s = this.song, c = this.ctx; if (!s || !c) return; if (!this.mus) { this.mus = c.createGain(); this.mus.connect(this.out); }
    const step = 15 / s.bpm; if (this.k * step < t - .3) this.k = Math.ceil(t / step); const main = this.out; this.out = this.mus;
    for (; this.k * step < t + .13; this.k++) { const w = Math.max(0, this.k * step - t), i = this.k % 16, root = s.roots[Math.floor(this.k / 16) % 4], hz = m => 440 * 2 ** ((m - 69) / 12);
      if (s.bass[i] !== undefined) this.note(hz(root + s.bass[i]), step * 1.7, 'triangle', .4, 0, w); if (s.lead[i] !== undefined && Math.floor(this.k / 64) % 2) this.note(hz(root + 12 + s.lead[i]), step * 1.5, 'square', .045, 0, w);
      if (i % 8 === 0) this.note(120, .16, 'sine', .55, 42, w); if (i % 8 === 4) this.hiss(.12, 1700, .28, w); if (i % s.hat === 0) this.hiss(.035, 7000, .1, w); if (i % 8 === 2 || i % 8 === 6) for (const q of [12, 16, 19]) this.note(hz(root + q), .1, 'sawtooth', .025, 0, w); }
    this.out = main;
  },
};

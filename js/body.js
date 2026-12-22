// Bodies. Everyone (webcam players, keyboard players and rivals) is the same nine-point skeleton, so every
// game reads gestures one way. Points: 0 nose, 1/2 shoulders, 3/4 elbows, 5/6 wrists, 7/8 hips; odd = left on
// screen, which is the player's own left because the picture is mirrored. Positions in `p` are relative to the
// middle of the shoulders and measured in shoulder widths, x right and y down.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const PCOL = ['#e2503f', '#f0a81c', '#3a9be0', '#a763e0'];
const Clock = { ms: 0 }; // game time, moved on by the main loop

// Where a wrist and elbow sit in each arm position (left arm; the right one is its mirror image)
const ZONE = { REST: [[-.7, 1.35], [-.75, .75]], UP: [[-.72, -1.42], [-.75, -.7]], OUT: [[-1.95, 0], [-1.25, 0]], HEAD: [[-.18, -1], [-1.05, -.55]], HEART: [[-.12, .45], [-.8, .65]] };
const POSES = { UP: ['UP', 'UP'], T: ['OUT', 'OUT'], HEAD: ['HEAD', 'HEAD'], HEART: ['HEART', 'HEART'], LUP: ['UP', 'REST'], RUP: ['REST', 'UP'], LDISCO: ['UP', 'OUT'], RDISCO: ['OUT', 'UP'] };
const SAY = { UP: 'both hands up', T: 'arms out wide', HEAD: 'hands on your head', HEART: 'hands on your heart', LUP: 'left hand up', RUP: 'right hand up', LDISCO: 'left hand up, right arm out', RDISCO: 'right hand up, left arm out' };
const flip = ([x, y]) => [-x, y], hand = (z, right) => right ? flip(ZONE[z][0]) : ZONE[z][0];
const handsOf = pose => ({ l: hand(POSES[pose][0]), r: hand(POSES[pose][1], true) });
// How far an arm is from a position: 0 is perfect, about 1 is a different position
const cost = (z, w, e) => dist(w, ZONE[z][0]) + .35 * dist(e, ZONE[z][1]);

class Body {
  constructor(kind) {
    this.kind = kind; this.p = Body.make({ l: hand('REST'), r: hand('REST', true) }).map(q => [q[0], q[1]]);
    this.t = { l: hand('REST'), r: hand('REST', true), lean: 0, x: 0, bob: 0 }; this.h = { l: [...this.t.l], r: [...this.t.r], lean: 0, x: 0 };
    this.reach = 1.3; this.reset(); this.seen = kind === 'cam' ? -1e9 : Infinity;
  }
  reset() { this.u = 0; this.hist = []; this.motion = 0; this.flaps = 0; this.speed = [0, 0]; this.vel = [[0, 0], [0, 0]]; this.tilt = 0; this.wing = 0; this.x = 0; this.mx = 0; this.home = null; this.last = 0; this.zones = ['REST', 'REST']; }
  // Full skeleton for given hands, used for keyboard players, rivals and the instruction pictures
  static make({ l, r, lean = 0, x = 0, bob = 0 }) {
    const a = lean * .33, c = Math.cos(a), s = Math.sin(a), rot = ([X, Y]) => [X * c - Y * s, X * s + Y * c], S = [[-.5, 0], [.5, 0]].map(rot);
    const elbow = (sh, w, side) => { const d = Math.max(.05, dist(sh, w)), k = Math.sqrt(Math.max(0, .78 ** 2 - d * d / 4)), nx = -(w[1] - sh[1]) / d, ny = (w[0] - sh[0]) / d, q = nx * side + ny * .4 > 0 ? 1 : -1; return [(sh[0] + w[0]) / 2 + nx * k * q, (sh[1] + w[1]) / 2 + ny * k * q]; };
    const L = rot(l), R = rot(r);
    return [rot([0, -.78]), S[0], S[1], elbow(S[0], L, -1), elbow(S[1], R, 1), L, R, [-.36, 1.45], [.36, 1.45]].map(([X, Y]) => [X + x, Y + bob, 1]);
  }
  // Keyboard players and rivals: the hands glide towards the target, then go through the same reading as a camera
  drive(dt) {
    const f = 1 - Math.exp(-17 * dt), h = this.h, t = this.t; for (const k of ['l', 'r']) for (const i of [0, 1]) h[k][i] += (t[k][i] - h[k][i]) * f;
    h.lean += (t.lean - h.lean) * f; h.x += (t.x - h.x) * (1 - Math.exp(-9 * dt)); this.feed(Body.make({ ...h, bob: t.bob }), Clock.ms, true);
  }
  // P: nine [x, y, visibility] in any square unit
  feed(P, now, virtual) {
    const mx = (P[1][0] + P[2][0]) / 2, my = (P[1][1] + P[2][1]) / 2, hips = P[7][2] > .6 && P[8][2] > .6, gap = now - this.last; if (gap <= 0) return;
    // size: shoulder width, or the torso length when someone turns side-on
    const raw = Math.max(dist(P[1], P[2]), hips ? Math.hypot((P[7][0] + P[8][0]) / 2 - mx, (P[7][1] + P[8][1]) / 2 - my) / 1.45 : 0, .001);
    if (gap > 700 || !this.u) { this.u = raw; this.hist = []; this.home = this.home === null ? mx : this.home; } else this.u += (raw - this.u) * (raw > this.u ? .2 : .04);
    this.last = now; if (!virtual) this.seen = performance.now(); this.mx = mx; this.my = my; const u = this.u, f = 1 - Math.exp(-Math.min(gap, 200) / 40);
    const rel = P.map(([x, y, v], i) => (i === 5 || i === 6) && v < .35 ? [...hand('REST', i === 6), 0] : (i === 3 || i === 4) && P[i + 2][2] < .35 && v < .35 ? [i === 4 ? .75 : -.75, .75, 0] : [(x - mx) / u, (y - my) / u, v]);
    rel.forEach((q, i) => { this.p[i][0] += (q[0] - this.p[i][0]) * f; this.p[i][1] += (q[1] - this.p[i][1]) * f; });
    // the longest reach seen so far, so short arms swing and flap as hard as long ones
    for (const j of [0, 1]) if (P[5 + j][2] > .5) this.reach = clamp(dist(this.p[5 + j], this.p[1 + j]), this.reach, 2);
    // speeds are measured over a short stretch of time, so tracking jitter does not look like movement
    const H = this.hist, at = ms => { let b = null; for (const q of H) if (now - q.now >= ms) b = q; return b; };
    const a = at(125), b = at(60);
    if (a) { let s = 0, n = 0; const d = (now - a.now) / 1000; for (let i = 0; i < 7; i++) if (P[i][2] > .5 && a.P[i][2] > .5) { s += Math.hypot(P[i][0] - a.P[i][0], P[i][1] - a.P[i][1]) / u / d; n++; } this.motion += ((n ? s / n : 0) - this.motion) * (1 - Math.exp(-gap / 90)); }
    if (b) { const d = (now - b.now) / 1000 * this.reach / 1.45; for (const j of [0, 1]) { const i = 5 + j, ok = rel[i][2] && b.rel[i][2]; this.vel[j] = ok ? [(rel[i][0] - b.rel[i][0]) / d, (rel[i][1] - b.rel[i][1]) / d] : [0, 0]; this.speed[j] = Math.hypot(...this.vel[j]); this.flaps += Math.max(0, this.vel[j][1] - .8) * Math.min(gap, 120) / 1000; } }
    H.push({ now, P, rel }); while (H.length && now - H[0].now > 400) H.shift();
    const ang = Math.atan2(P[2][1] - P[1][1], Math.max(.01, P[2][0] - P[1][0])), l = this.p[5], r = this.p[6], wide = r[0] - l[0] > 2 && l[1] < 1 && r[1] < 1;
    this.tilt += (ang - this.tilt) * f; this.wing = wide ? Math.atan2(r[1] - l[1], r[0] - l[0]) : 0; this.x = (mx - this.home) / u;
    this.zones = [0, 1].map(j => { const m = q => j ? flip(q) : q; let best = '', c = 1.15; for (const z in ZONE) { const v = cost(z, m(this.p[5 + j]), m(this.p[3 + j])); if (v < c) { c = v; best = z; } } return best; });
  }
  settle() { this.home = this.kind === 'cam' ? this.mx : 0; this.x = 0; this.flaps = 0; } // wherever they stand now is the middle
  take() { const f = this.flaps; this.flaps = 0; return f; }
  is(pose) { return this.zones[0] === POSES[pose][0] && this.zones[1] === POSES[pose][1]; }
  fit(pose) { const [a, b] = POSES[pose]; return (cost(a, this.p[5], this.p[3]) + cost(b, flip(this.p[6]), flip(this.p[4]))) / 2; }
  // -1..1: tip your shoulders, or your spread arms like a plane
  lean() { const a = Math.abs(this.wing) > Math.abs(this.tilt) ? this.wing * .62 : this.tilt; return clamp(Math.sign(a) * Math.max(0, Math.abs(a) - .05) / .25, -1, 1); }
  raised() { const y = this.p[0][1] - .3; return this.p[5][1] < y || this.p[6][1] < y; }
  lost() { return performance.now() - this.seen > 1200; }
}

// The webcam. Frames go to the pose tracker (in a worker when possible) and stay on this computer.
const Cam = {
  vid: null, stream: null, live: false, kind: '', bodies: [], turned: false,
  async open(bodies, progress) {
    this.bodies = bodies;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('no camera API'), { name: 'NotAllowedError' });
    if (!this.stream || !this.stream.active) {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 }, facingMode: 'user' } });
      this.vid = document.getElementById('vid'); this.vid.srcObject = this.stream; await this.vid.play();
    }
    if (this.engine) this.engine.count(bodies.length); else await this.load(bodies.length, progress);
    if (!this.live) { this.live = true; this.pump(); }
  },
  async load(n, progress) {
    const url = p => new URL(p, document.baseURI).href, res = await fetch(url('vendor/pose_lite.bin')); if (!res.ok) throw new Error('model ' + res.status);
    const rd = res.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; progress(`Loading motion tracking, ${(got / 1e6).toFixed(1)} MB`); }
    const model = await new Blob(parts).arrayBuffer(); progress('Preparing motion tracking'); const cfg = { t: 'init', base: url('vendor'), model, count: n };
    try { this.engine = await this.viaWorker(cfg); } catch (e) { console.warn('worker tracking unavailable, using the page', e); this.engine = await this.viaPage(cfg); }
  },
  viaWorker(cfg) {
    return new Promise((ok, no) => {
      const w = new Worker('js/pose-worker.js'), fail = e => { clearTimeout(to); w.terminate(); no(e); }, to = setTimeout(() => fail(new Error('timeout')), 45000); let res = null;
      w.onerror = e => fail(new Error(e.message || 'worker'));
      w.onmessage = ({ data: m }) => {
        if (m.t === 'ready') { clearTimeout(to); this.kind = m.kind + ' worker'; w.onerror = () => {}; ok({ count: n => w.postMessage({ t: 'count', n }), detect: (img, ts) => new Promise(r => { res = r; w.postMessage({ t: 'frame', img, ts }, [img]); }) }); }
        else if (m.t === 'poses') res && res(m.poses);
        else if (m.init) fail(new Error(m.msg)); else { console.warn('tracking', m.msg); res && res([]); }
      };
      w.postMessage(cfg);
    });
  },
  async viaPage(cfg) {
    const add = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = () => no(new Error('could not load ' + s)); document.head.append(e); });
    await add('js/pose-core.js'); await add('vendor/vision_bundle.js'); this.kind = await PoseCore.init(cfg) + ' page';
    return { count: n => PoseCore.count(n), detect: async (img, ts) => { try { return PoseCore.detect(img, ts); } finally { img.close(); } } };
  },
  // The picture people are seen in: [source, width, height]. When the page is turned on a phone whose own
  // rotation is locked, the camera still films upright, so the picture is turned too.
  frame() {
    const v = this.vid, w = v.videoWidth, h = v.videoHeight; if (!this.turned || w > h) return [v, w, h];
    const c = this.tc = this.tc || document.createElement('canvas'), k = Math.min(1, 960 / h), W = Math.round(h * k), H = Math.round(w * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d'); g.setTransform(0, 1, -1, 0, W, 0); g.drawImage(v, 0, 0, H, W); return [c, W, H];
  },
  async pump() {
    let last = -1;
    while (this.live) {
      const v = this.vid;
      if (v.readyState >= 2 && v.currentTime !== last) {
        last = v.currentTime;
        try { const [src, vw, vh] = this.frame(), w = 640, h = Math.round(640 * vh / vw), img = await createImageBitmap(src, { resizeWidth: w, resizeHeight: h }), ts = performance.now(); this.poses(await this.engine.detect(img, ts), w / h, ts); }
        catch (e) { console.warn('frame', e); await new Promise(r => setTimeout(r, 200)); }
      }
      await new Promise(r => setTimeout(r, 6));
    }
  },
  stop() { this.live = false; if (this.stream) this.stream.getTracks().forEach(t => t.stop()); this.stream = null; },
  // Decide who is who: left to right when everyone is visible, otherwise whoever was last seen nearest
  poses(list, asp, ts) {
    if (this.tap) this.tap(list, asp); // the kart race listens in here
    this.asp = asp; const n = this.bodies.length; if (!n) return;
    let seen = list.map(raw => raw.map(([x, y, v]) => [(1 - x) * asp, y, v])).map(P => ({ P, x: (P[1][0] + P[2][0]) / 2, size: dist(P[1], P[2]) })).filter(q => q.size > .02);
    seen = seen.sort((a, b) => b.size - a.size).slice(0, n).sort((a, b) => a.x - b.x);
    if (seen.length === n) return seen.forEach((q, i) => this.bodies[i].feed(q.P, ts));
    const pairs = []; seen.forEach((q, a) => this.bodies.forEach((b, i) => pairs.push({ a, i, d: Math.abs(q.x - (b.seen > 0 ? b.mx : (i + .5) / n * asp)) }))); pairs.sort((x, y) => x.d - y.d);
    const ua = new Set(), ui = new Set(); for (const { a, i } of pairs) if (!ua.has(a) && !ui.has(i)) { ua.add(a); ui.add(i); this.bodies[i].feed(seen[a].P, ts); }
  },
  // Cut a player's live face out for their character
  face(b) {
    const v = this.vid; if (!v || v.readyState < 2 || !b.hist.length || b.lost()) return null;
    const [src, vw, vh] = this.frame(), n = b.hist[b.hist.length - 1].P[0], r = b.u * .56 * vh, x = vw - n[0] * vh, y = (n[1] - b.u * .06) * vh, c = b.fc = b.fc || Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), g = c.getContext('2d');
    g.setTransform(-1, 0, 0, 1, 128, 0); g.fillStyle = '#444'; g.fillRect(0, 0, 128, 128); g.drawImage(src, x - r, y - r, 2 * r, 2 * r, 0, 0, 128, 128); return c;
  },
};

const Keys = {};
const keysOf = kind => { const [l, r, u, d] = kind === 'arrows' ? ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] : ['KeyA', 'KeyD', 'KeyW', 'KeyS']; return { l: !!Keys[l], r: !!Keys[r], u: !!Keys[u], d: !!Keys[d] }; };
// Default meaning of the four keys: any of the eight poses
const keyPose = k => k.l && k.r ? 'HEAD' : k.u && k.d ? 'HEART' : k.d && k.l ? 'LDISCO' : k.d && k.r ? 'RDISCO' : k.u ? 'UP' : k.d ? 'T' : k.l ? 'LUP' : k.r ? 'RUP' : '';
const KEYFOR = { HEAD: 'left + right', HEART: 'up + down', LDISCO: 'down + left', RDISCO: 'down + right', UP: 'up', T: 'down', LUP: 'left', RUP: 'right' };
const strike = (b, pose) => { const h = pose ? handsOf(pose) : { l: hand('REST'), r: hand('REST', true) }; b.t.l = h.l; b.t.r = h.r; };
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,select,button')) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); Keys[e.code] = true; });
addEventListener('keyup', e => { Keys[e.code] = false; }); addEventListener('blur', () => { for (const k in Keys) Keys[k] = false; });

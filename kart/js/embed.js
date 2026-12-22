// Lets the party game run one race in here. The only file added to the original kart game.
window.partyRace = o => {
  const $ = id => document.getElementById(id), I = KART.Input; document.body.classList.add('party');
  o.names.forEach((n, i) => { RACERS[i].name = n; RACERS[i].c = o.colors[i]; }); Snd.set(o.sound);
  I.camera = async () => { I.vid = o.cam.vid; I.engine = { count() {} }; I.live = true; }; I.frame = () => o.cam.frame(); I.stop = () => {}; o.cam.tap = (list, asp) => I.poses(list, asp);
  $('num' + (o.ctrls.length - 1)).click(); const set = (i, v) => { const s = $('ctrl' + i); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }; o.ctrls.forEach((c, i) => set(i, 'cam')); o.ctrls.forEach((c, i) => set(i, c));
  $('mode0').click(); $('trk' + o.trk).click(); $('lvl' + o.lvl).click(); $('start').click(); document.activeElement.blur();
  const t = setInterval(() => { if (KART.state === 'check') $('force').click(); if (KART.state === 'done') { clearInterval(t); setTimeout(() => o.done([...KART.karts].sort((a, b) => a.place - b.place).map(k => k.id).filter(i => i < 4)), 900); } }, 100);
};
partyRace.ready = () => !!window.KART && KART.karts.length > 0 && !document.getElementById('lobby').hidden && document.getElementById('start').textContent !== 'Loading';
partyRace.sound = on => { Snd.set(on); if (!on) Voice.hush(); };

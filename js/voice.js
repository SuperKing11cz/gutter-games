// What everyone shouts. Lines use the browser's own voices and always appear as captions too.
const LINES = {
  start: ["Yooo, where's my home?!", 'I was told there would be soup.', 'I have been training for this under a bridge!', 'Winner gets the good cardboard!', "I don't even know where I am!"],
  good: ['Still got it!', 'That is dinner sorted!', 'Mum would be proud! Or confused!', 'Yoink!', 'Professional, baby!', 'Finders keepers!'],
  ouch: ['Ow! My good kidney!', 'Oi! That was my dinner!', 'Not the beard!', "I'm calling my lawyer! He lives in a bin!", 'I felt that in my other shoe!', "I'm fine! I'm fine. I'm not fine."],
  cop: ['Oi! I saw that!', 'Freeze! Nobody move!', 'Hands where I can smell them!', 'You! Back to the start!', 'Is that my trolley?!'],
  copoff: ['Mmm. Doughnut.', 'Must have been a pigeon.', 'Lovely quiet night.', 'Back to my sandwich.'],
  out: ['Not tonight, sunshine!', 'You are not on the list!', 'Shoes, mate. You need shoes.', 'Computer says no!'],
  mate: ['Hahaha! They did it!', 'I love these people!', 'Every single time!'],
  bird: ['Coo coo, sucker!', 'Special delivery!', 'I own this town!', 'Bombs away!'],
  poop: ['My one clean hat!', "That's lucky, right? Right?!", 'It is in my soup!', 'Not again, Steve!'],
  pop: ['That was my bed!', 'And I was nearly asleep!', 'Boom! Back to cardboard!'],
  win: ['Champion! Do I get a house now?', 'Drinks are on somebody else!', "I'd like to thank my trolley!", 'Undefeated since Tuesday!'],
  cup: ['Yooo! I still have no home, but look at all this!', "Best day of my life! I won't remember any of it!", "Champion! Doctor's gonna be furious!"],
};
const TONE = [[.6, .95], [1.5, 1.4], [1.25, .95], [1.75, 1.15], [.3, 1], [.9, .9]]; // pitch and rate: four players, the law, their drunk mate
const Voice = {
  last: {}, now: null,
  pick(kind) { const l = LINES[kind]; let i = Math.floor(Math.random() * l.length); if (i === this.last[kind]) i = (i + 1) % l.length; this.last[kind] = i; return l[i]; },
  voice(id) { const all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)), own = all.filter(v => v.localService), l = own.length ? own : all; return l[id % l.length]; },
  speak(id, text) {
    if (!Snd.on || !window.speechSynthesis) return;
    this.hush(); const u = this.now = new SpeechSynthesisUtterance(text), v = this.voice(id); if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-GB'; [u.pitch, u.rate] = TONE[id]; u.onstart = () => { if (this.now === u) Snd.dip(true); }; u.onend = u.onerror = () => { if (this.now === u) { this.now = null; Snd.dip(false); } };
    speechSynthesis.speak(u);
  },
  hush() { this.now = null; if (window.speechSynthesis) speechSynthesis.cancel(); Snd.dip(false); },
};
if (window.speechSynthesis) speechSynthesis.getVoices(); // starts loading the list

// start with keyboard player 0 turned into a rival; drives time by hand
module.exports=(len,pick,lvl=1)=>`(()=>{window.requestAnimationFrame=()=>0;const c=PARTY.cfg;c.n=1;c.ctrl[0]='arrows';c.len=${len};c.pick=${pick};c.lvl=${lvl};document.getElementById('start').click();window.sim=(n,f)=>{for(let i=0;i<n;i++){PARTY.frame(1/60);if(f&&f())return i}return n}})()`;

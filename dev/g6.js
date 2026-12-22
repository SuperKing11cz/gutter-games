// keyboard player with real key events, then phone layouts
const pre=require('./gpre.js');module.exports=async({ev,shot,sleep,send})=>{await sleep(300);await ev(pre(0,0));
const key=(t,c)=>send('Input.dispatchKeyEvent',{type:t,code:c,key:c});const go=async k=>ev(`document.getElementById('quit').click();PARTY.cfg.pick=${k};document.getElementById('start').click();PARTY.count();sim(181)`);
await go(0);await key('keyDown','ArrowUp');await ev(`sim(100)`);console.log('run',await ev('PARTY.game.s[0].at>.02'));await key('keyUp','ArrowUp');await ev('sim(30)');console.log('still',await ev('PARTY.ps[0].b.motion<.7'));
for(const [p,k] of [['UP',['ArrowUp']],['T',['ArrowDown']],['HEAD',['ArrowLeft','ArrowRight']],['HEART',['ArrowUp','ArrowDown']],['LUP',['ArrowLeft']],['RDISCO',['ArrowDown','ArrowRight']]]){await go(6);for(const c of k)await key('keyDown',c);await ev('sim(30)');console.log(p,await ev(`PARTY.ps[0].b.is('${p}')`));for(const c of k)await key('keyUp',c)}
await go(3);await key('keyDown','ArrowUp');await ev('sim(60)');console.log('fly',await ev('PARTY.game.s[0].y<330'));await key('keyUp','ArrowUp');
await go(9);await key('keyDown','ArrowRight');await ev('sim(40)');console.log('dodge right',await ev('PARTY.game.s[0].x>90'));await key('keyUp','ArrowRight');
const size=async(w,h)=>{await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await sleep(150)};
await size(844,390);await ev('PARTY.paint()');await shot('p1.png');await ev(`document.getElementById('quit').click();PARTY.paint()`);await shot('p2.png');await ev(`document.getElementById('start').click();sim(60);PARTY.paint()`);await shot('p3.png');
await size(390,844);await ev(`document.getElementById('turn').hidden=false;document.getElementById('turn').click()`);await sleep(500);await ev('PARTY.paint()');await shot('p4.png')};

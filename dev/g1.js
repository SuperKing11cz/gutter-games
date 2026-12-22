const pre=require('./gpre.js'),A=+process.env.A,B=+process.env.B;module.exports=async({ev,shot,sleep})=>{await sleep(400);if(A===0)await shot('g_lobby.png');await ev(pre(0,A));
for(let k=A;k<B;k++){const id=await ev(`PARTY.GAMES[${k}].id`);
 for(let r=0;r<4;r++){const lvl=r%3;await ev(`document.getElementById('quit').click();PARTY.cfg.pick=${k};PARTY.cfg.lvl=${lvl};document.getElementById('start').click();PARTY.ps[0].b.kind='bot'`);
 if(r===0){await ev('sim(70);PARTY.paint()');await shot(`g_${id}_how.png`)}
 await ev(`PARTY.count();sim(181)`);
 if(r===1){for(const [j,n] of [[0,500],[1,700]]){await ev(`sim(${n},()=>PARTY.state!=='play');PARTY.paint()`);await shot(`g_${id}_${j}.png`)}}
 const t=await ev(`(()=>{sim(8000,()=>PARTY.state==='result');return JSON.stringify([PARTY.state,+PARTY.game.t.toFixed(1),PARTY.res&&PARTY.res.labels,PARTY.res&&PARTY.res.got])})()`);console.log(id,'lvl'+lvl,t);
 if(r===3&&k===A){await ev('sim(150);PARTY.paint()');await shot(`g_result${A}.png`)}}}};

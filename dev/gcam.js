// usage: node cdp.js rootDir port script.js  -> serves rootDir, runs script(page) in headless Chrome
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const [,,root,port,script]=process.argv,P=+port;
const T={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.wasm':'application/wasm'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(P);
const prof=path.join(__dirname,'gprof'+P);
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--no-first-run','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1280,720','--autoplay-policy=no-user-gesture-required','--remote-debugging-port='+(P+1),'--user-data-dir='+prof,'about:blank'],{stdio:'ignore'});
const sleep=t=>new Promise(r=>setTimeout(r,t));
(async()=>{let t;for(let i=0;i<60&&!t;i++){await sleep(300);try{t=(await(await fetch(`http://127.0.0.1:${P+1}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w={};
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)w[d.id](d);else if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method==='Runtime.consoleAPICalled'&&/error|warning/.test(d.params.type))console.log('CON',d.params.args.map(a=>a.value||a.description).join(' ').slice(0,300))};
const send=(method,params={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await send('Runtime.enable');await send('Page.enable');await send('Page.navigate',{url:`http://localhost:${P}/`});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)console.log('EVAL',r.result.exceptionDetails.exception?.description);return r.result.result?.value};
const shot=async f=>fs.writeFileSync(path.join(__dirname,f),Buffer.from((await send('Page.captureScreenshot',{format:'png'})).result.data,'base64'));
for(let i=0;i<100&&!(await ev('!!(window.PARTY&&!document.querySelector("#start").disabled)'));i++)await sleep(300);
try{await require(path.resolve(script))({ev,shot,sleep,send})}catch(e){console.log(e)}
await send('Browser.close').catch(()=>{});ch.kill();srv.close();process.exit()})();

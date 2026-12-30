// A Aurora nunca chega presa: entra por cada porta das salas da Montanha e anda com as teclas de verdade. Mede também a fluidez de cada sala.
const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4206'},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
 await p.goto('http://127.0.0.1:4206/isometrico/sala.html?prototipo=montanha');await p.locator('#play:enabled').click();await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});
 const ways=await p.evaluate(()=>{const D=AuroraDungeon,out=[];for(const r of auroraDungeon.world.floor.rooms.values()){const ds=Object.keys(r.doors).filter(d=>r.doors[d]);for(const d of ds)out.push([r.id,['n','s','e','w'].sort((a,b)=>{const A=D.entryPoint(a),B=D.entryPoint(b),q=D.DOOR[d];return Math.hypot(A.x-q.x,A.y-q.y)-Math.hypot(B.x-q.x,B.y-q.y);})[0],d]);if(!ds.length)out.push([r.id,null,'-']);}return out;});
 const bad=[],slow=[],seen=new Set();
 for(const [id,from,door] of ways){
  await p.evaluate(([id,from])=>{const w=auroraDungeon.world,r=[...w.floor.rooms.values()].find(r=>r.id===id);AuroraCombat.enterRoom(w,r,from);AuroraMountain.enter(w);w.enemies=[];w.hero.hp=w.hero.maxHp;window.T=[];let l=performance.now();window.go=1;const f=n=>{T.push(n-l);l=n;if(window.go)requestAnimationFrame(f);};requestAnimationFrame(f);},[id,from]);
  await p.waitForTimeout(seen.has(id)?120:500);const at=()=>p.evaluate(()=>[auroraDungeon.world.hero.x,auroraDungeon.world.hero.y,auroraDungeon.world.room.id]);const a=await at();let far=0;
  for(const k of ['KeyW','KeyS','KeyA','KeyD']){await p.keyboard.down(k);await p.waitForTimeout(230);await p.keyboard.up(k);const b=await at();far=Math.max(far,b[2]!==a[2]?99:Math.hypot(b[0]-a[0],b[1]-a[1]));if(b[2]!==a[2])break;}
  const t=await p.evaluate(()=>{window.go=0;const s=T.slice(12).sort((a,b)=>a-b);return +s[Math.floor(s.length*.95)].toFixed(1);});
  if(far<12)bad.push(`${id}:${door} ${far.toFixed(1)}`);if(t>30)slow.push(`${id} ${t}`);seen.add(id);
 }
 console.log(`${seen.size} salas, ${ways.length} chegadas; lentas: ${slow.join(', ')||'nenhuma'}`);
 assert.deepEqual(bad,[],'chegadas em que a Aurora não anda');assert.deepEqual(errors,[]);console.log('OK a Aurora anda ao chegar por todas as portas da Montanha');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

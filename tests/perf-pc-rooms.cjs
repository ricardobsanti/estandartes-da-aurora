// Varre todas as salas dos capítulos (com inimigos) medindo o tempo de quadro no PC, em janela real do Edge.
const path=require('node:path'),{fork}=require('node:child_process'),{chromium}=require('@playwright/test');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4192'},stdio:'pipe'});
const CHAPTERS=(process.env.SCENES||'archive,glasshouse,forest').split(',');
(async()=>{await new Promise(r=>server.stdout.once('data',r));
const browser=await chromium.launch({headless:process.env.HEADLESS==='1',executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:process.env.NOVSYNC?['--disable-gpu-vsync','--disable-frame-rate-limit']:[]});
const worst=[];
try{for(const ch of CHAPTERS){const page=await browser.newPage({viewport:{width:1920,height:1080}});const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive','glasshouse']}));});
 await page.goto(`http://127.0.0.1:4192/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=${ch}`);await page.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:20000});await page.waitForTimeout(1500);
 const ids=await page.evaluate(()=>[...auroraDungeon.world.floor.rooms.values()].map(r=>r.id));
 for(const id of ids){
  await page.evaluate(id=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,[...w.floor.rooms.values()].find(r=>r.id===id),null);w.hero.invul=9999;w.roomBanner=null;},id);
  await page.waitForTimeout(700);
  const keys=['KeyD','KeyS','KeyA','KeyW'];
  const meas=page.evaluate(()=>new Promise(done=>{const d=[];let last=performance.now();const end=last+3000;function f(n){d.push(n-last);last=n;if(n<end)requestAnimationFrame(f);else done(d);}requestAnimationFrame(f);}));
  for(let i=0;i<4;i++){await page.keyboard.down(keys[i%4]);await page.waitForTimeout(450);await page.keyboard.press('KeyJ');await page.keyboard.up(keys[i%4]);await page.waitForTimeout(250);}
  const d=(await meas).slice(1),s=[...d].sort((a,b)=>a-b),avg=d.reduce((a,b)=>a+b,0)/d.length,p50=s[Math.floor(s.length/2)];
  const r={ch,id,ms:+avg.toFixed(2),fps:+(1000/avg).toFixed(0),p95:+s[Math.floor(.95*(s.length-1))].toFixed(1),max:+s.at(-1).toFixed(1),drop:d.filter(x=>x>p50*1.5).length,enemies:await page.evaluate(()=>auroraDungeon.world.enemies.length)};
  worst.push(r);console.log(JSON.stringify(r));
 }
 if(errs.length)console.log('ERROS',ch,errs.slice(0,3));await page.close();}
 worst.sort((a,b)=>a.fps-b.fps);console.log('\nPIORES:',worst.slice(0,6).map(r=>`${r.ch}/${r.id} ${r.fps}qps p95 ${r.p95}`).join(' | '));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

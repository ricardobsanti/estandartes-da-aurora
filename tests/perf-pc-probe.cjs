// Sonda de desempenho no PC: mede tempo de quadro (rAF) e perfil de CPU por cena, em janela real do Edge.
const fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process'),{chromium}=require('@playwright/test');
const OUT=process.env.PERF_OUT||path.join(require('node:os').tmpdir(),'aurora-perf');fs.mkdirSync(OUT,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4199'},stdio:'pipe'});
const U='http://127.0.0.1:4199';
const SCENES=(process.env.SCENES||'title,hub,archive,glasshouse,forest').split(',');
(async()=>{await new Promise(r=>server.stdout.once('data',r));
const browser=await chromium.launch({headless:process.env.HEADLESS==='1',executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:process.env.NOVSYNC?['--disable-gpu-vsync','--disable-frame-rate-limit']:[]});
const results={};
try{for(const sc of SCENES){
 const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:Number(process.env.DPR||1)});
 const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
  localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive','glasshouse']}));});
 if(sc==='title'){await page.goto(U+'/?abertura=0');await page.waitForTimeout(2500);}
 else if(sc==='hub'){await page.goto(U+'/?abertura=0');await page.locator('#start-story').click();await page.locator('#hub').waitFor({state:'visible'});await page.waitForTimeout(2500);}
 else{await page.goto(U+`/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=${sc}`);await page.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:20000});await page.waitForTimeout(2500);}
 const PROF=!!process.env.PROFILE,cdp=PROF?await ctx.newCDPSession(page):null;if(PROF){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start');}
 const meas=page.evaluate(()=>new Promise(done=>{const d=[];let last=performance.now();const end=last+8000;
   function f(n){d.push(n-last);last=n;if(n<end)requestAnimationFrame(f);else done(d);}requestAnimationFrame(f);}));
 // anda em círculo e ataca, para medir com ação
 const keys=['KeyD','KeyS','KeyA','KeyW'];
 for(let i=0;i<8;i++){await page.keyboard.down(keys[i%4]);await page.waitForTimeout(700);if(sc!=='title'&&sc!=='hub')await page.keyboard.press('KeyJ');await page.keyboard.up(keys[i%4]);await page.waitForTimeout(250);}
 const d=await meas;const profile=PROF?(await cdp.send('Profiler.stop')).profile:{nodes:[],samples:[],timeDeltas:[]};
 // tempo próprio por função
 const self=new Map(),byId=new Map(profile.nodes.map(n=>[n.id,n]));const dt=profile.timeDeltas,tot=dt.reduce((a,b)=>a+b,0);
 profile.samples.forEach((id,i)=>{const n=byId.get(id),c=n.callFrame;const k=`${c.functionName||'(anon)'} ${c.url.replace(/^.*\/dist\//,'').replace(/\?.*/,'')}:${c.lineNumber+1}`;self.set(k,(self.get(k)||0)+(dt[i]||0));});
 if(PROF)fs.writeFileSync(path.join(OUT,sc+'.cpuprofile'),JSON.stringify(profile));const top=[...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>`${(v/tot*100).toFixed(1).padStart(5)}%  ${k}`);
 d.shift();const s=[...d].sort((a,b)=>a-b),avg=d.reduce((a,b)=>a+b,0)/d.length,p=q=>s[Math.floor(q*(s.length-1))];
 results[sc]={fps:+(1000/avg).toFixed(1),avg:+avg.toFixed(2),p50:+p(.5).toFixed(2),p95:+p(.95).toFixed(2),p99:+p(.99).toFixed(2),max:+s.at(-1).toFixed(1),long33:d.filter(x=>x>33.4).length,drop:d.filter(x=>x>s[Math.floor(.5*(s.length-1))]*1.5).length,frames:d.length,errs};
 console.log(`\n== ${sc}`,JSON.stringify(results[sc]));console.log(top.join('\n'));
 await page.screenshot({path:path.join(OUT,sc+'.png')});await ctx.close();}
 fs.writeFileSync(path.join(OUT,'perf.json'),JSON.stringify(results,null,1));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

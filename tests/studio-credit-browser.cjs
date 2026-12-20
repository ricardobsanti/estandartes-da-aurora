const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4198'},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const p=await browser.newPage({viewport:{width:1920,height:940}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>localStorage.setItem('estandartes-som','0'));await p.goto('http://127.0.0.1:4198/?abertura=1');
 const gold=()=>p.locator('#studio-splash canvas').evaluate(c=>{const ctx=c.getContext('2d'),a=ctx.getImageData(c.width-66,c.height-15,66,12).data;let n=0;for(let i=0;i<a.length;i+=4)if((a[i]===255&&a[i+1]===243&&a[i+2]===196)||(a[i]===242&&a[i+1]===207&&a[i+2]===136)||(a[i]===224&&a[i+1]===168&&a[i+2]===90))n++;return n});
 await p.waitForFunction(()=>Number(document.querySelector('#studio-splash canvas')?.dataset.t)>2.65);const a=await gold();
 await p.waitForFunction(()=>Number(document.querySelector('#studio-splash canvas')?.dataset.t)>3.35);const b=await gold();
 await p.waitForFunction(()=>Number(document.querySelector('#studio-splash canvas')?.dataset.t)>4.4);const c=await gold();assert.ok(a<b&&b<c,`${a} < ${b} < ${c}`);assert.match(await p.locator('#studio-splash').getAttribute('aria-label'),/by Dona Sogra!!/);
 await p.screenshot({path:'C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/studio-dona-sogra.png'});await p.locator('#studio-splash').waitFor({state:'detached'});assert.deepEqual(errors,[]);console.log('OK by Dona Sogra!!: letras douradas menores no canto inferior direito, acendendo progressivamente como GAMES',a,b,c);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

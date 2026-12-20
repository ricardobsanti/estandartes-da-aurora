const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4196'},stdio:'pipe'});
const output='C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8';
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 await page.addInitScript(()=>localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]})));
 await page.goto('http://127.0.0.1:4196/?abertura=0');
 await page.evaluate(()=>{window.introEvents=[];window.blips=0;window.finishes=0;document.querySelector('#intro-cine').addEventListener('intro-cue',e=>introEvents.push(e.detail));const old=KalandraAudio.blip;KalandraAudio.blip=(...args)=>{blips++;return old(...args)};const finish=AuroraCampaign.finishPrologue;AuroraCampaign.finishPrologue=(...args)=>{finishes++;return finish(...args)};});
 const delta=await page.evaluate(async()=>{const img=new Image();img.src='kalandra/assets/prologo.png';await img.decode();const d=[];for(let i=0;i<4;i++){const get=t=>new Uint8ClampedArray(AuroraChapterMotion.render(img,i,'prologue',t,{talking:true}).getContext('2d').getImageData(0,0,768,512).data);const a=get(.5),b=get(1.5);let n=0;for(let k=0;k<a.length;k+=4)if(a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2])n++;d.push(n);}const c=document.createElement('canvas');c.width=1536;c.height=512;const ctx=c.getContext('2d');ctx.drawImage(img,768,0,768,512,0,0,768,512);ctx.drawImage(AuroraChapterMotion.render(img,1,'prologue',3.15,{talking:true}),768,0);return{d,png:c.toDataURL()}});
 delta.d.forEach(n=>assert.ok(n>300));fs.writeFileSync(output+'/prologue-expression.png',Buffer.from(delta.png.split(',')[1],'base64'));console.log('OK movimento local nos quatro quadros',delta.d);
 await page.locator('#start-story').click();await page.locator('#intro-cine[data-shot="open"]').waitFor({state:'visible'});
 for(const [id,wait,text] of [['night',2000,'Amanhã tinha prova'],['crack',3000,'Q-que luz'],['rift',1600,'AAAAAH'],['fall',1600,'Kalandra'],['land',3800,'Onde']]){
  await page.locator(`#intro-cine[data-shot="${id}"]`).waitFor({timeout:15000});await page.waitForTimeout(wait);assert.match(await page.locator('#intro-subtitle').innerText(),new RegExp(text));
  if(['night','crack','land'].includes(id))await page.screenshot({path:output+`/prologue-${id}.png`});
 }
 await page.locator('#intro-cine').waitFor({state:'hidden',timeout:15000});await page.locator('#hub').waitFor({state:'visible'});
 const result=await page.evaluate(()=>({events:introEvents,blips,finishes,state:AuroraCampaign.read()}));assert.equal(result.blips,0);assert.equal(result.finishes,1);assert.equal(result.state.prologue,true);assert.equal(result.state.mantle,false);assert.deepEqual(result.state.completed,[]);
 assert.deepEqual(result.events.map(e=>e.kind),['night','crack','rift','cry','arrival','impact']);assert.equal(result.events.find(e=>e.kind==='cry').at,.9);console.log('OK reprodução completa, legendas, efeitos sincronizados e chegada única ao Pátio');
 // Replay/skip at each input style must not leave the film or a held key active.
 await page.locator('#open-pause').click();await page.locator('[data-pause="title"]').click();await page.setViewportSize({width:844,height:390});await page.locator('#replay-story').click();await page.locator('#intro-cine[data-shot="open"]').waitFor({state:'visible'});
 await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>document.querySelector('#intro-subtitle').textContent.includes('Q-que'));
 const rect=await page.locator('#intro-subtitle').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=844&&rect.y+rect.height<390);await page.screenshot({path:output+'/prologue-phone.png'});
 await page.keyboard.down('Escape');await page.waitForTimeout(1100);await page.keyboard.up('Escape');await page.locator('#intro-cine').waitFor({state:'hidden'});console.log('OK replay, legenda em 844x390 e pular com teclado');
 await page.evaluate(()=>{window.testPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});});
 await page.locator('#open-pause').click();await page.locator('[data-pause="prologue"]').click();await page.locator('#intro-cine[data-shot="open"]').waitFor({state:'visible'});
 await page.evaluate(()=>testPad.buttons[0]={pressed:true,value:1});await page.waitForTimeout(120);await page.evaluate(()=>testPad.buttons[0]={pressed:false,value:0});await page.locator('#intro-cine[data-shot="night"]').waitFor();
 await page.evaluate(()=>testPad.buttons[1]={pressed:true,value:1});await page.waitForTimeout(1200);await page.evaluate(()=>testPad.buttons[1]={pressed:false,value:0});await page.locator('#intro-cine').waitFor({state:'hidden'});console.log('OK Xbox: A avança e B segurado pula');
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#open-pause').click();await page.locator('[data-pause="prologue"]').click();await page.locator('#intro-cine[data-shot="open"]').waitFor({state:'visible'});
 await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.waitForTimeout(2200);await page.locator('#cine-sound').click();assert.equal(await page.evaluate(()=>KalandraAudio.enabled),false);
 await page.keyboard.down('Escape');await page.waitForTimeout(1200);await page.keyboard.up('Escape');await page.locator('#intro-cine').waitFor({state:'hidden'});assert.equal(await page.locator('#intro-subtitle').isVisible(),false);console.log('OK movimento reduzido, controle de som e legenda removida ao sair');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

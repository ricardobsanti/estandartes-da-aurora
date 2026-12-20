const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {fork}=require('node:child_process'),assert=require('node:assert/strict'),{chromium}=require('@playwright/test');
const root=path.resolve(__dirname,'..'),output=process.env.AURORA_SCREENSHOTS||path.join(os.tmpdir(),'aurora-tutorial-0374');fs.mkdirSync(output,{recursive:true});
const server=fork(path.join(root,'tools/serve.cjs'),[],{env:{...process.env,PORT:'4190'},stdio:'pipe'});
(async()=>{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject)});
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.addInitScript(()=>{
   if(!localStorage.getItem('estandartes-kalandra:v1'))localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:1,prologue:true,mantle:false,completed:[]}));
   window.testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});
  });
  await page.goto('http://127.0.0.1:4190/');await page.locator('#start-story').click();
  await page.waitForFunction(()=>document.querySelector('#hub .tutorial-card h3')?.textContent==='Seus primeiros passos');
  await page.waitForTimeout(220);await page.screenshot({path:path.join(output,'primeiros-passos.png')});
  await page.keyboard.down('d');await page.waitForTimeout(700);await page.keyboard.up('d');
  await page.waitForFunction(()=>AuroraTutorial.session.read().done.includes('move'));
  await page.waitForFunction(()=>document.querySelector('#hub .tutorial-card h3')?.textContent==='Uma voz amiga');
  await page.locator('[data-station="mentor"]').click();
  await page.locator('#mentor-dialog').waitFor({state:'visible'});assert.ok(await page.locator('#hub .tutorial-card').isHidden());
  await page.evaluate(()=>{const k='estandartes-kalandra:v1',s=JSON.parse(localStorage.getItem(k));s.mantle=true;localStorage.setItem(k,JSON.stringify(s));});
  await page.goto('http://127.0.0.1:4190/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=archive');
  await page.waitForFunction(()=>window.auroraDungeon?.running);
  await page.waitForFunction(()=>document.querySelector('.tutorial-card h3')?.textContent==='Conheça sua lâmina');
  assert.equal(await page.locator('.tutorial-keys kbd').first().innerText(),'J');
  await page.evaluate(()=>{window.testPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,axes:[.8,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};});
  await page.waitForFunction(()=>document.querySelector('.tutorial-keys kbd')?.textContent==='X');
  await page.evaluate(()=>{testPad.id='DualSense Wireless Controller';testPad.axes[0]=0;});
  await page.waitForFunction(()=>document.querySelector('.tutorial-keys kbd')?.textContent==='□');
  await page.waitForTimeout(220);await page.screenshot({path:path.join(output,'golpe-playstation.png')});
  await page.keyboard.press('j');await page.waitForFunction(()=>AuroraTutorial.session.read().done.includes('attack'));
  await page.waitForFunction(()=>document.querySelector('.tutorial-card h3')?.textContent==='Tudo fica no diário');
  await page.keyboard.press('i');await page.waitForFunction(()=>AuroraMenu.isOpen);assert.ok(await page.locator('.tutorial-card').isHidden());
  assert.ok(await page.evaluate(()=>AuroraTutorial.session.read().done.includes('journal')));
  await page.keyboard.press('Escape');await page.locator('#menu').waitFor({state:'hidden'});
  await page.evaluate(()=>{const w=auroraDungeon.world;w.enemies=[];w.grace=99;w.room.id='practice';w.room.props=[];Object.assign(w.hero,{state:'move',x:240,y:190,t:0});testPad=null;});
  await page.waitForFunction(()=>document.querySelector('.tutorial-card h3')?.textContent==='Saia da linha de ataque');
  await page.keyboard.press('Space');await page.waitForFunction(()=>AuroraTutorial.session.read().done.includes('roll'));
  await page.waitForFunction(()=>document.querySelector('.tutorial-card h3')?.textContent==='Um golpe puxa o outro');
  await page.keyboard.press('j');await page.waitForTimeout(70);await page.keyboard.press('j');
  await page.waitForFunction(()=>auroraDungeon.world.hero.combo===1);await page.keyboard.press('j');
  await page.waitForFunction(()=>AuroraTutorial.session.read().done.includes('combo'));
  assert.ok(!await page.evaluate(()=>AuroraTutorial.session.read().done.includes('fire')));
  assert.ok(!await page.evaluate(()=>AuroraTutorial.session.read().done.includes('ice')));
  await page.keyboard.press('Escape');await page.locator('#pausePanel').waitFor({state:'visible'});
  assert.ok(await page.locator('.tutorial-card').isHidden());
  await page.locator('#pausePanel [data-sheet="controls"]').click();
  await page.locator('[data-replay-tutorial]').click();
  assert.deepEqual(await page.evaluate(()=>AuroraTutorial.session.read().done),[]);
  await page.locator('#resumeGame').click();
  await page.waitForFunction(()=>!document.querySelector('.tutorial-card').hidden);
  await page.locator('[data-coach="off"]').click();assert.equal(await page.evaluate(()=>AuroraTutorial.session.read().enabled),false);
  await page.reload();await page.waitForFunction(()=>window.auroraDungeon?.running);await page.waitForTimeout(2300);
  assert.ok(await page.locator('.tutorial-card').isHidden());
  // Touch presentation uses named on-screen actions, not keyboard or Xbox buttons.
  const touch=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await touch.addInitScript(()=>{
   localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,prologue:true,mantle:true,completed:[]}));
   localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:true,done:['move','mentor']}));
  });
  touch.on('pageerror',e=>errors.push(e.message));
  await touch.goto('http://127.0.0.1:4190/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=archive');
  await touch.waitForFunction(()=>document.querySelector('.tutorial-keys kbd')?.textContent==='Espada');
  await touch.waitForTimeout(220);await touch.screenshot({path:path.join(output,'tutorial-toque.png')});
  assert.deepEqual(errors,[]);console.log('OK tutorial prático no Pátio e nas salas, teclado/Xbox/PS/toque, pausa, repetição e persistência; capturas em '+output);
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exitCode=1});

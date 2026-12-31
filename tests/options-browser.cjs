// Opções únicas: abertas pelo menu principal, pela pausa do Pátio, pela pausa do capítulo e pelo diário.
const {chromium}=require('@playwright/test');
const {fork}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
const PORT='4222',U=`http://127.0.0.1:${PORT}`;
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await page.addInitScript(()=>{if(sessionStorage.getItem('opt-seeded'))return;sessionStorage.setItem('opt-seeded','1');
   localStorage.clear();localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive']}));});
  await page.addInitScript(()=>{window.mockPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   if(location.pathname.includes('sala.html'))navigator.getGamepads=()=>[mockPad];});
  const sheet=page.locator('#optionsSheet');
  const level=id=>page.evaluate(i=>AuroraOptions.value(i),id);

  // Menu principal → Opções: abre em Som; ←/→ ajustam; Q/E trocam a seção; Esc fecha e devolve o foco.
  await page.goto(U+'/?abertura=0');await page.locator('#open-options').click();await sheet.waitFor({state:'visible'});
  assert.equal(await sheet.locator('[data-otab].on').innerText(),'Som');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.opt),'music');
  const before=await level('music');await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');
  assert.equal(await level('music'),before-2);assert.equal(await page.evaluate(()=>document.activeElement.dataset.opt),'music');
  assert.equal(await page.evaluate(()=>Math.round(JSON.parse(localStorage.getItem('estandartes-volume')).music*10)),before-2);
  await page.keyboard.press('KeyE');assert.equal(await sheet.locator('[data-otab].on').innerText(),'Controles');
  assert.ok(await sheet.locator('.opt-controls li').count()>=11);
  await page.keyboard.press('KeyE');assert.equal(await sheet.locator('[data-otab].on').innerText(),'Jogo');
  await sheet.locator('[data-opt="shake"]').click();assert.equal(await level('shake'),'reduced');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('estandartes-opcoes:v1')).shake),'reduced');
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement.id),'open-options');assert.equal(await page.locator('#main-menu').isVisible(),true);
  console.log('OK menu principal: Som, Controles e Jogo; ajuste salvo e foco devolvido');

  // Pausa do Pátio → Opções; Esc fecha só as Opções e a pausa continua aberta.
  await page.locator('#start-story').click();await page.locator('#hub').waitFor({state:'visible'});await page.waitForTimeout(400);
  await page.locator('#open-pause').click();await page.locator('#pause').waitFor({state:'visible'});
  assert.deepEqual(await page.locator('#pause .pause-menu button').allInnerTexts(),['Continuar','Opções','Menu principal']);
  await page.locator('[data-pause="options"]').click();await sheet.waitFor({state:'visible'});
  await page.keyboard.press('KeyE');await page.keyboard.press('KeyE');await sheet.locator('[data-opt="sound"]').waitFor({state:'detached'});
  await page.keyboard.press('KeyQ');await page.keyboard.press('KeyQ');await sheet.locator('[data-opt="sound"]').click();
  assert.equal(await page.evaluate(()=>KalandraAudio.enabled),true);assert.equal(await page.locator('#sound-hub').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});assert.equal(await page.locator('#pause').isVisible(),true);
  await page.keyboard.press('Escape');await page.locator('#pause').waitFor({state:'hidden'});
  console.log('OK pausa do Pátio: só Continuar, Opções e Menu principal; Esc fecha uma camada por vez');

  // Capítulo: a pausa abre as Opções; o tremor reduzido salvo já vale; o controle navega e fecha.
  await page.goto(U+'/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=archive');
  await page.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});await page.waitForTimeout(600);
  assert.equal(await page.evaluate(()=>AuroraIso.reduced),true);
  await page.keyboard.press('Escape');await page.locator('#pausePanel').waitFor({state:'visible'});
  assert.deepEqual(await page.locator('#pausePanel .game-menu :is(button,a):visible').allInnerTexts(),['Continuar','Mapa','Opções','Recomeçar capítulo','Voltar a Kalandra']);
  await page.locator('#pausePanel [data-sheet="options"]').click();await sheet.waitFor({state:'visible'});
  const press=async(i)=>{await page.evaluate(i=>{mockPad.buttons[i]={pressed:true,value:1}},i);await page.waitForTimeout(90);await page.evaluate(i=>{mockPad.buttons[i]={pressed:false,value:0}},i);await page.waitForTimeout(90);};
  await press(5);await press(5);assert.equal(await sheet.locator('[data-otab].on').innerText(),'Jogo');   // RB, RB
  await page.locator('#optionsSheet [data-opt="shake"]').focus();await press(15);                          // D-pad direita
  assert.equal(await level('shake'),'normal');assert.equal(await page.evaluate(()=>AuroraIso.reduced),false);
  await press(1);await sheet.waitFor({state:'hidden'});assert.equal(await page.locator('#pausePanel').isVisible(),true); // B
  console.log('OK capítulo: Opções pela pausa, LB/RB trocam a seção, D-pad ajusta e B fecha');

  // Depois de um clique, o item escolhido pelo controle ou pelas setas continua destacado no papel.
  const lit=()=>page.evaluate(()=>{const a=document.activeElement;return {item:a.textContent.trim(),visible:a.matches(':focus-visible'),paper:getComputedStyle(a).backgroundColor!=='rgba(0, 0, 0, 0)'};});
  const start=await lit();await press(13);const byPad=await lit();                                           // D-pad baixo
  assert.notEqual(byPad.item,start.item);assert.equal(byPad.visible,true);assert.equal(byPad.paper,true);
  await page.keyboard.press('ArrowDown');const byKey=await lit();
  assert.notEqual(byKey.item,byPad.item);assert.equal(byKey.visible,true);assert.equal(byKey.paper,true);
  console.log('OK pausa: item escolhido aparece com controle e setas, mesmo depois de clicar');

  // Diário: a página Opções usa os mesmos ajustes.
  await page.locator('#resumeGame').click();await page.evaluate(()=>auroraDungeon.openMenu('options'));await page.waitForTimeout(300);
  const rows=await page.locator('#menuPages .opt').evaluateAll(r=>r.map(e=>e.dataset.opt));
  assert.deepEqual(rows,['music','sfx','sound','fullscreen','shake']);
  const sfx=await level('sfx');await page.evaluate(()=>{AuroraMenu.state.focus=1;});await page.keyboard.press('ArrowLeft');
  assert.equal(await level('sfx'),sfx-1);assert.match(await page.locator('#menuPages [data-opt="sfx"]').innerText(),new RegExp(`${(sfx-1)*10}%`));
  console.log('OK diário: mesmos ajustes, ←/→ mudam o valor');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

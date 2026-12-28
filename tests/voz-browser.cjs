// A voz da Iara (0.57): toca uma vez na primeira masmorra de um jogo novo, com o mundo parado; depois, nenhuma ajuda.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {fork}=require('node:child_process'),assert=require('node:assert/strict'),{chromium}=require('@playwright/test');
const root=path.resolve(__dirname,'..'),output=process.env.AURORA_SCREENSHOTS||path.join(os.tmpdir(),'aurora-voz-057');fs.mkdirSync(output,{recursive:true});
const server=fork(path.join(root,'tools/serve.cjs'),[],{env:{...process.env,PORT:'4190'},stdio:'pipe'}),KEY='estandartes-kalandra:v1';
const url='http://127.0.0.1:4190/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=archive';
(async()=>{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject)});
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),errors=[];
 const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});};
 const seed=over=>({k:KEY,v:JSON.stringify({version:1,revision:1,prologue:true,mantle:true,completed:[],...over})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});watch(page);
  await page.addInitScript(({k,v})=>{localStorage.setItem('estandartes-som','0');if(!localStorage.getItem(k))localStorage.setItem(k,v);
   window.testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});},seed({}));
  // Pátio: nenhum objetivo, seta ou lista de teclas.
  await page.goto('http://127.0.0.1:4190/');await page.locator('#start-story').click();await page.locator('#courtyard').waitFor({state:'visible'});await page.waitForTimeout(5200);
  assert.equal(await page.locator('.voz-layer,.tutorial-layer,#hud-quest,#hud-keys,.quest-mark').count(),0);
  await page.screenshot({path:path.join(output,'patio.png')});
  await page.goto(url);await page.waitForFunction(()=>window.auroraDungeon?.running);
  const layer=page.locator('.voz-layer'),line=page.locator('#voz-fala');await layer.waitFor({state:'visible'});
  const lines=await page.evaluate(()=>AuroraVoz.LINES);assert.equal(await line.innerText(),lines[0]);
  const state=()=>page.evaluate(()=>{const w=auroraDungeon.world;return{time:w.time,x:w.hero.x,y:w.hero.y,state:w.hero.state,enemies:w.enemies.map(e=>[e.x,e.y])}});
  await page.waitForTimeout(500);await page.screenshot({path:path.join(output,'voz-1.png')});
  const frozen=await state();await page.keyboard.down('d');await page.keyboard.press('j');await page.waitForTimeout(400);
  assert.deepEqual(await state(),frozen,'o mundo espera');assert.equal(await line.innerText(),lines[0]);await page.keyboard.up('d');
  await page.keyboard.press('Enter');assert.equal(await line.innerText(),lines[1]);assert.match(lines[1],/não posso ajudar/);
  await page.waitForTimeout(400);await page.screenshot({path:path.join(output,'voz-2.png')});
  await page.locator('.voz-layer button').click();assert.equal(await line.innerText(),lines[2]);
  // Controle: A avança e fecha, sem virar golpe nem passo.
  await page.evaluate(()=>{window.testPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,axes:[.6,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};});
  await page.waitForFunction(()=>document.querySelector('.voz-layer kbd').textContent==='A');
  const press=async()=>{await page.evaluate(()=>{testPad.buttons[0]={pressed:true,value:1}});await page.waitForTimeout(150);};
  await press();assert.equal(await line.innerText(),lines[3]);await page.waitForTimeout(900);await page.screenshot({path:path.join(output,'voz-4.png')});
  await page.evaluate(()=>{testPad.buttons[0]={pressed:false,value:0}});await page.waitForTimeout(120);
  await press();await layer.waitFor({state:'hidden'});await page.waitForTimeout(250);
  const after=await state();assert.ok(after.time>frozen.time);assert.deepEqual([after.x,after.y,after.state],[frozen.x,frozen.y,'move']);
  // Um analógico gasto, que nunca volta ao centro, não prende a Aurora depois da conversa (0.57.1).
  await page.evaluate(()=>{testPad.id='DualSense Wireless Controller';testPad.buttons[0]={pressed:false,value:0};testPad.axes[0]=.3;});await page.waitForTimeout(700);
  const drift=await state();assert.ok(Math.hypot(drift.x-after.x,drift.y-after.y)>3,'a Aurora anda com o analógico fora do centro');
  await page.evaluate(()=>{testPad.axes[0]=0;});
  assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).voice,KEY),true);
  assert.equal(await page.evaluate(()=>auroraDungeon.world.campaignRun.revision===AuroraCampaign.read().revision),true,'a expedição continua valendo');
  await page.reload();await page.waitForFunction(()=>window.auroraDungeon?.running);await page.waitForTimeout(5000);assert.ok(await layer.isHidden(),'uma vez por jogo');
  // Quem já concluiu um capítulo não ouve a voz; toque também avança.
  const old=await browser.newPage();watch(old);await old.addInitScript(({k,v})=>localStorage.setItem(k,v),seed({completed:['archive']}));
  await old.goto(url);await old.waitForFunction(()=>window.auroraDungeon?.running);await old.waitForTimeout(5000);assert.ok(await old.locator('.voz-layer').isHidden());await old.close();
  const touch=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});watch(touch);
  await touch.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v)},seed({}));
  await touch.goto(url);await touch.locator('.voz-layer').waitFor({state:'visible'});
  assert.ok(await touch.locator('.voz-dialog').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}));
  await touch.screenshot({path:path.join(output,'voz-toque.png')});
  for(let i=0;i<4;i++)await touch.locator('.voz-layer button').tap();
  await touch.locator('.voz-layer').waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);console.log('OK voz da Iara: uma vez, mundo parado, teclado, controle e toque; capturas em '+output);
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exitCode=1});

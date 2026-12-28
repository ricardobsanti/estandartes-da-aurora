const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {fork}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require('@playwright/test');
const root=path.resolve(__dirname,'..'),output=process.env.AURORA_SCREENSHOTS||path.join(os.tmpdir(),'aurora-polish-0373');
fs.mkdirSync(output,{recursive:true});
const server=fork(path.join(root,'tools/serve.cjs'),[],{env:{...process.env,PORT:'4189'},stdio:'pipe'});
(async()=>{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject)});
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try {
  const errors=[],page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await page.addInitScript(()=>{localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive']}));});
  await page.goto('http://127.0.0.1:4189/');await page.waitForTimeout(900);
  const first=await page.locator('#title-canvas').getAttribute('data-frames');
  await page.waitForTimeout(160);assert.ok(Number(await page.locator('#title-canvas').getAttribute('data-frames'))>Number(first));
  await page.screenshot({path:path.join(output,'menu.png')});
  await page.locator('#start-story').click();await page.locator('#hub').waitFor({state:'visible'});
  await page.waitForTimeout(180);const stopped=await page.locator('#title-canvas').getAttribute('data-frames');
  await page.waitForTimeout(140);assert.equal(await page.locator('#title-canvas').getAttribute('data-frames'),stopped);
  await page.locator('#open-pause').click();await page.locator('#pause').waitFor({state:'visible'});
  await page.waitForTimeout(250);await page.screenshot({path:path.join(output,'pause-hub.png')});
  await page.goto('http://127.0.0.1:4189/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=glasshouse');
  await page.waitForFunction(()=>window.auroraDungeon?.running);await page.waitForTimeout(2000);
  await page.evaluate(()=>{const w=auroraDungeon.world;w.grace=99;w.enemies=[];w.room.props=[];w.hero.learnedSkills=['whirlwind','frost'];Object.assign(w.hero,{x:220,y:190,state:'move',t:0,invul:0});});
  await page.evaluate(()=>{
    const w=auroraDungeon.world,e=AuroraCombat.spawnEnemy({type:'eco',x:248,y:190},999);
    e.hp=e.maxHp=1000;w.enemies=[e];w.hero.aimDir={x:1,y:0};
  });
  await page.keyboard.press('j');
  await page.waitForFunction(()=>auroraDungeon.world.hero.state==='attack'&&auroraDungeon.world.hero.t>.04);
  await page.keyboard.press('j');
  await page.waitForFunction(()=>auroraDungeon.world.hero.combo===1);
  await page.keyboard.press('j');
  await page.waitForFunction(()=>auroraDungeon.world.hero.combo===2);
  await page.waitForTimeout(210);
  assert.ok(await page.evaluate(()=>{const e=auroraDungeon.world.enemies[0];return e.hp<e.maxHp;}));
  assert.equal(await page.evaluate(()=>AuroraCombat.timeScale(auroraDungeon.world)),1);
  await page.screenshot({path:path.join(output,'impacto-combo.png')});
  await page.waitForFunction(()=>auroraDungeon.world.hero.state==='move');
  await page.evaluate(()=>{const w=auroraDungeon.world;w.enemies=[];Object.assign(w.hero,{x:220,y:190,aimDir:{x:1,y:0},energy:100,technique:'whirlwind'});});
  await page.keyboard.down('d');await page.keyboard.press('q');
  await page.waitForFunction(()=>auroraDungeon.world.hero.skillReleased&&auroraDungeon.world.hero.state==='skill');
  const start=await page.evaluate(()=>({x:auroraDungeon.world.hero.x,y:auroraDungeon.world.hero.y}));
  await page.waitForTimeout(230);await page.keyboard.up('d');
  const displacement=await page.evaluate(p=>Math.hypot(auroraDungeon.world.hero.x-p.x,auroraDungeon.world.hero.y-p.y),start);
  assert.ok(displacement>5,'moving fire cast travels with the directional input');
  await page.screenshot({path:path.join(output,'brasa.png')});
  await page.waitForFunction(()=>auroraDungeon.world.hero.state==='move'&&!auroraDungeon.world.skillBeat);
  assert.equal(await page.evaluate(()=>AuroraCombat.timeScale(auroraDungeon.world)),1);
  // Render every combo and elemental keyframe: catches graphical-only errors, including heavy blade particles.
  await page.evaluate(()=>{window.savedStep=AuroraCombat.step;AuroraCombat.step=()=>null;});
  for(const index of [0,1,2]) {
   await page.evaluate(i=>{const w=auroraDungeon.world,s=AuroraTuning.combo[i];Object.assign(w.hero,{state:'attack',combo:i,attackStep:{...s},t:s.windup+s.active*.6,attackDir:{x:1,y:0},face:'right'});w.fx=[];},index);
   await page.waitForTimeout(65);await page.screenshot({path:path.join(output,'combo-'+index+'.png')});
  }
  for(const skill of ['whirlwind','frost']) {
   await page.evaluate(id=>{const w=auroraDungeon.world,s=AuroraTuning.skills[id];Object.assign(w.hero,{state:'skill',skill:id,skillReleased:true,t:s.windup+.21,attackDir:{x:1,y:0}});w.fx=[{kind:'skillBurst',skill:id,x:w.hero.x,y:w.hero.y-8,t:.21,dir:{x:1,y:0}}];},skill);
   await page.waitForTimeout(65);await page.screenshot({path:path.join(output,skill+'.png')});
  }
  await page.evaluate(()=>{AuroraCombat.step=savedStep;const w=auroraDungeon.world;w.hero.state='move';w.hero.t=0;w.fx=[];w.progression.points=2;w.hero.learnedSkills=[];});
  await page.keyboard.press('i');await page.waitForFunction(()=>AuroraMenu.isOpen);
  await page.evaluate(()=>AuroraMenu.setTab('techniques'));
  // Uma lista e um cursor, como no Pátio (0.57.2): só o que dá para escolher, as setas trocam e Enter aprende.
  const chosen=()=>page.locator('.tech-opt[aria-checked="true"]'),points=()=>page.evaluate(()=>auroraDungeon.world.progression.points);
  assert.equal(await page.locator('.tech-opt').count(),2);assert.equal(await chosen().count(),1);assert.equal(await chosen().getAttribute('data-technique'),'whirlwind');
  assert.doesNotMatch(await page.locator('#menuPages').innerText(),/\?\?\?/);
  await page.keyboard.press('ArrowDown');assert.equal(await chosen().getAttribute('data-technique'),'frost');
  assert.match(await page.locator('#pageRight h2').innerText(),/Sopro Boreal/);assert.equal(await points(),2,'andar na lista não gasta ponto');
  await page.keyboard.press('ArrowDown');assert.equal(await chosen().getAttribute('data-technique'),'whirlwind','a lista dá a volta');
  await page.locator('[data-technique="frost"]').click();assert.equal(await points(),2,'clicar só escolhe');
  await page.waitForTimeout(500);await page.keyboard.press('Enter');assert.equal(await points(),1);assert.deepEqual(await page.evaluate(()=>auroraDungeon.world.hero.learnedSkills),['frost']);
  await page.keyboard.press('Enter');assert.equal(await points(),1,'a aprendida não cobra de novo');assert.equal(await page.locator('.tech-learn').count(),0);
  await page.screenshot({path:path.join(output,'habilidades.png')});
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!AuroraMenu.state.open);
  await page.evaluate(()=>auroraDungeon.openMenu('techniques'));await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  assert.equal(await points(),1,'aperto logo ao abrir não escolhe sem querer');
  for(const dimensions of [{width:1280,height:720},{width:844,height:390}]) {
   await page.setViewportSize(dimensions);await page.waitForTimeout(150);
   const fits=await page.evaluate(()=>[['.tech-list','#pageLeft'],['.tech-detail','#pageRight']].every(([a,b])=>{const r=document.querySelector(a).getBoundingClientRect(),q=document.querySelector(b).getBoundingClientRect();return r.right<=q.right+4&&r.bottom<=q.bottom+2}));
   assert.ok(fits,'a escolha cabe no caderno em '+dimensions.width+'x'+dimensions.height);
   await page.screenshot({path:path.join(output,'habilidades-'+dimensions.width+'.png')});
  }
  await page.waitForTimeout(350);await page.locator('.tech-learn').click();assert.equal(await points(),0,'o botão também aprende');
  await page.setViewportSize({width:1440,height:900});await page.keyboard.press('Escape');
  await page.locator('#menu').waitFor({state:'hidden'});await page.keyboard.press('Escape');
  await page.locator('#pausePanel').waitFor({state:'visible'});await page.waitForTimeout(250);
  await page.screenshot({path:path.join(output,'pause-dungeon.png')});
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
  const still=await page.locator('#pausePanel .menu-life').getAttribute('data-frames');
  await page.waitForTimeout(180);assert.equal(await page.locator('#pausePanel .menu-life').getAttribute('data-frames'),still);
  assert.deepEqual(errors,[]);
  console.log('OK menu animado, pausas, movimento da Brasa, todos os golpes, árvore e aprendizado; capturas em '+output);
 } finally {await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exitCode=1});

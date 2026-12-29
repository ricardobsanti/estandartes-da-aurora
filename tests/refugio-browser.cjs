// O acampamento como ponto de retorno (0.59): a Aurora cai em combate e na batalha por turnos, e acorda ao lado da fogueira.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4230',out='art/acampamento';fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
const CASOS=[['forest','lanternCamp','hamlet'],['glasshouse','camp','antechamber']];
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j);});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 const caso=async([cap,camp,grande])=>{
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');if(!localStorage.getItem('estandartes-kalandra:v1'))localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive','glasshouse']}));});
  await p.goto('http://127.0.0.1:'+PORT+'/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo='+cap);await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});
  const entra=id=>p.evaluate(id=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,[...w.floor.rooms.values()].find(r=>r.id===id),null);w.roomBanner=null;},id);
  const cai=()=>p.evaluate(()=>{const w=auroraDungeon.world;w.hero.invul=0;w.hero.hp=1;w.grace=0;AuroraCombat.hurtHero(w,9999,w.hero.x+5,w.hero.y,{type:'eco'});});
  const resumo=()=>p.waitForFunction(()=>!document.getElementById('summary').hidden,null,{timeout:12000});
  // Sem ter passado pelo acampamento, só dá para recomeçar.
  await cai();await resumo();assert.equal(await p.locator('#campAgain').isVisible(),false);await p.keyboard.press('Enter');await p.waitForFunction(()=>auroraDungeon.running);
  // Passou por ele, seguiu e caiu na sala seguinte.
  await p.evaluate(()=>{const w=auroraDungeon.world,r=w.floor.start;r.marca='esta expedição';w.bag.gold+=9;});await entra(camp);await p.waitForTimeout(500);if(cap==='forest')await p.screenshot({path:out+'/refugio-1-camp.png'});
  const antes=await p.evaluate(()=>auroraDungeon.world.bag.gold);
  await entra(grande);await p.evaluate(()=>{auroraDungeon.world.bag.gold+=50;});await p.waitForTimeout(300);
  await p.evaluate(()=>{const w=auroraDungeon.world,e=w.enemies.find(e=>AuroraTurnBattle.FOES[e.type]?.boss);w.enemies=[e];Object.assign(w.hero,{x:e.x-70,y:e.y+60,state:'move'});});
  await p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:12000});
  // Na luta por turnos, cai pelo golpe do inimigo: ela ataca com 1 de vida até a vez dele.
  await p.evaluate(()=>{const b=auroraDungeon.world.battle;for(const f of b.foes)f.wait=1;const h=auroraDungeon.world.hero;window.__cai=setInterval(()=>{if(h.hp>0)h.hp=1;else clearInterval(window.__cai);},16);});
  for(let i=0;i<12&&await p.evaluate(()=>auroraDungeon.world.hero.hp>0);i++){if(await p.evaluate(()=>auroraDungeon.world.battle?.phase==='command'))await p.keyboard.press('Enter');await p.waitForTimeout(500);}
  await resumo();await p.waitForTimeout(500);await p.screenshot({path:out+'/refugio-2-'+cap+'.png'});
  assert.ok(await p.locator('#campAgain').isVisible());assert.equal(await p.evaluate(()=>document.activeElement.id),'campAgain','já vem escolhido');
  await p.keyboard.press('Enter');await p.waitForFunction(()=>auroraDungeon.running);await p.waitForTimeout(700);await p.screenshot({path:out+'/refugio-3-'+cap+'.png'});
  const s=await p.evaluate(()=>{const w=auroraDungeon.world,h=w.hero;return{sala:w.room.id,vida:h.hp===h.maxHp,marca:w.floor.start.marca,ouro:w.bag.gold,luta:!!w.battle,corpo:document.body.classList.contains('in-battle'),resumo:document.getElementById('summary').hidden,x:h.x,y:h.y,sombra:AuroraCampaign.read().shadow?.gold,conflito:!!w.campaignRun?.conflict,rev:w.campaignRun.revision===AuroraCampaign.read().revision};});
  assert.equal(s.sala,camp);assert.ok(s.vida&&s.resumo&&!s.luta&&!s.corpo&&!s.conflito&&s.rev,JSON.stringify(s));assert.equal(s.marca,'esta expedição');assert.equal(s.ouro,antes);
  await p.keyboard.down('KeyD');await p.waitForTimeout(450);await p.keyboard.up('KeyD');assert.ok(await p.evaluate(q=>Math.hypot(auroraDungeon.world.hero.x-q.x,auroraDungeon.world.hero.y-q.y),s)>15,'a Aurora anda ao acordar');
  // E a luta começa de novo, inteira.
  await entra(grande);await p.evaluate(()=>{const w=auroraDungeon.world,e=w.enemies.find(e=>AuroraTurnBattle.FOES[e.type]?.boss);w.enemies=[e];Object.assign(w.hero,{x:e.x-70,y:e.y+60,state:'move'});});
  await p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:12000});assert.ok(await p.evaluate(()=>auroraDungeon.world.battle.boss.e.hp===auroraDungeon.world.battle.boss.e.maxHp));
  assert.deepEqual(errors,[]);await p.close();console.log('OK '+cap+': cai na luta, volta ao acampamento e a expedição continua');
 };
 try{await Promise.all(CASOS.map(caso));}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.kill());

const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4201'},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const errors=[];
 for(const id of ['archive','glasshouse','forest','mountain']){
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(id=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));if(!localStorage.getItem('estandartes-kalandra:v1'))localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:1,prologue:true,mantle:true,completed:id==='archive'?[]:id==='mountain'?['archive','glasshouse','forest']:id==='forest'?['archive','glasshouse']:['archive']}));},id);
  const url='http://127.0.0.1:4201/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo='+id;
  async function complete(){await page.goto(url);await page.waitForFunction(()=>window.auroraDungeon?.running);await page.evaluate(()=>{const w=auroraDungeon.world;w.enemies=[];w.projectiles=[];w.hero.hp=w.hero.maxHp;w.room.cleared=true;w.progression.phase='mastered';});await page.locator('#roomFight').waitFor({state:'visible'});await page.locator('#roomFight').click();}
  await complete();await page.locator('.chapter-cine[data-shot="0"]').waitFor();const time=await page.evaluate(()=>auroraDungeon.world.time);await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>auroraDungeon.world.time),time);
  for(let i=0;i<15;i++)await page.keyboard.press('ArrowRight');await page.waitForURL('**/#retorno');await page.locator('#hub').waitFor({state:'visible'});const first=await page.evaluate(()=>AuroraCampaign.read());assert.equal(first.completed.filter(x=>x===id).length,1);
  await complete();await page.waitForURL('**/#retorno');await page.locator('#hub').waitFor({state:'visible'});const repeat=await page.evaluate(()=>AuroraCampaign.read());assert.equal(repeat.completed.filter(x=>x===id).length,1);assert.equal(repeat.bag.gold,first.bag.gold);assert.equal(await page.locator('.chapter-cine').count(),0);
  console.log(`OK vitória ${id}: dungeon congela, cena precede o retorno e revisita não repete cena/recompensa`);await page.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

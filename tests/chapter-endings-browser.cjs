const {chromium}=require('@playwright/test');
const {fork}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4194'},stdio:'pipe'});
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await page.goto('http://127.0.0.1:4194/?abertura=0');await page.locator('#open-options').click();await page.locator('[data-otab=cenas]').click();await page.locator('#replay-chapters').click();
  const before=await page.evaluate(()=>localStorage.getItem('estandartes-kalandra:v1'));
  for(const id of ['archive','glasshouse']){
   await page.locator(`[data-memory="${id}"]`).click();
   await page.waitForFunction(()=>AuroraChapterCine.illustratedEnding&&document.querySelector('.chapter-cine')?.dataset.shot==='0');
   for(let i=0;i<6;i++){
    await page.locator(`.chapter-cine[data-shot="${i}"]:is([data-render="film"],[data-render="illustrated"])`).waitFor();
    if(i===4||i===5){
     assert.equal(await page.locator('.chapter-cine').getAttribute('data-kind'),i===4?'dialogue':'conclusion');
     await page.waitForTimeout(i===4?(id==='glasshouse'?8100:5400):2100);
     await page.screenshot({path:`C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/${id}-ending-${i}.png`});
    }
    if(i<4)await page.keyboard.press('ArrowRight');
   }
   await page.locator('.memories').waitFor({state:'visible'});
   assert.equal(await page.evaluate(()=>localStorage.getItem('estandartes-kalandra:v1')),before);
   console.log(`OK ${id}: seis planos ilustrados, Iara e conclusão, retorno sem alterar progresso`);
  }
  await page.setViewportSize({width:844,height:390});await page.locator('[data-memory="archive"]').click();await page.locator('.chapter-cine[data-shot="0"]').waitFor();
  for(let i=0;i<4;i++)await page.keyboard.press('ArrowRight');await page.waitForTimeout(4500);
  await page.screenshot({path:'C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/archive-ending-phone.png'});
  await page.keyboard.down('Escape');await page.waitForTimeout(1300);await page.keyboard.up('Escape');await page.locator('.memories').waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

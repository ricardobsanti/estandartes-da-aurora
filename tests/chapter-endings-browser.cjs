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
  for(const [id,shots,iara] of [['archive',12,10],['glasshouse',11,8],['forest',15,12],['mountain',14,11]]){
   await page.locator(`[data-memory="${id}"]`).click();
   await page.waitForFunction(()=>AuroraChapterCine.illustratedEnding&&document.querySelector('.chapter-cine')?.dataset.shot==='0');
   for(let i=0;i<shots;i++){
    await page.locator(`.chapter-cine[data-shot="${i}"]:is([data-render="film"])`).waitFor();
    if(i===iara||i===shots-1){
     assert.equal(await page.locator('.chapter-cine').getAttribute('data-kind'),i===iara?'dialogue':'conclusion');
     await page.waitForTimeout(i===iara?1500:id==='mountain'?8200:5200);
     if(i===iara)assert.equal(await page.locator('.chapter-cine .cine-subtitle').getAttribute('data-speaker'),'Iara');
     else assert.equal(await page.locator('.cine-title').evaluate(e=>getComputedStyle(e).opacity),'1');
     await page.screenshot({path:`C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/${id}-ending-${i}.png`});
    }
    if(i<shots-1)await page.keyboard.press('ArrowRight');
   }
   // o encerramento termina sozinho, sem corte: o título sai antes do fim do filme
   await page.waitForFunction(()=>!document.querySelector('.cine-title.is-on'),null,{timeout:16000});
   await page.locator('.memories').waitFor({state:'visible'});
   assert.equal(await page.evaluate(()=>localStorage.getItem('estandartes-kalandra:v1')),before);
   console.log(`OK ${id}: filme inteiro, Iara e conclusão, retorno sem alterar progresso`);
  }
  await page.setViewportSize({width:844,height:390});await page.locator('[data-memory="archive"]').click();await page.locator('.chapter-cine[data-shot="0"]').waitFor();
  for(let i=0;i<10;i++)await page.keyboard.press('ArrowRight');await page.waitForTimeout(1500);
  await page.screenshot({path:'C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/archive-ending-phone.png'});
  await page.keyboard.down('Escape');await page.waitForTimeout(1300);await page.keyboard.up('Escape');await page.locator('.memories').waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

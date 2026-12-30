const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4200'},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:1280,height:800}});page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}))});
 await page.route('**/assets/prologo.png',async r=>{await new Promise(q=>setTimeout(q,1300));await r.continue()});
 await page.goto('http://127.0.0.1:4200/?abertura=0',{waitUntil:'domcontentloaded'});
 const busy=await page.evaluate(()=>{window.introStarts=[];document.querySelector('#intro-cine').addEventListener('intro-cue',e=>introStarts.push(e.detail));const b=document.querySelector('#start-story');b.click();const busy=KalandraIntro.running;b.click();return busy;});assert.equal(busy,true);
 await page.keyboard.press('ArrowRight');await page.locator('#intro-cine[data-shot="open"]').waitFor({state:'visible'});assert.deepEqual(await page.evaluate(()=>introStarts.map(x=>x.kind)),['night']);
 await page.evaluate(()=>KalandraIntro.skip());await page.locator('#intro-cine').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>AuroraCampaign.read().prologue),true);console.log('OK carregamento lento: duplo clique não duplica a abertura e input antecipado não muda a ordem');
 await page.unroute('**/assets/prologo.png');
 // A new profile has no campaign progress. A missing image must return to the title and allow retry.
 const failed=await browser.newPage();failed.on('pageerror',e=>errors.push(e.message));await failed.addInitScript(()=>localStorage.setItem('estandartes-som','0'));
 await failed.route('**/assets/prologo.png',r=>r.abort());await failed.goto('http://127.0.0.1:4200/?abertura=0');await failed.locator('#start-story').click();await failed.locator('#title-error').waitFor({state:'visible'});assert.equal(await failed.locator('#intro-cine').isVisible(),false);assert.equal(await failed.evaluate(()=>AuroraCampaign.read().prologue),false);
 await failed.unroute('**/assets/prologo.png');await failed.locator('#start-story').click();await failed.locator('#intro-cine[data-shot="open"]').waitFor({state:'visible'});await failed.evaluate(()=>KalandraIntro.skip());await failed.locator('#intro-cine').waitFor({state:'hidden'});console.log('OK imagem ausente: aviso, progresso preservado e nova tentativa funcional');await failed.close();
 const late=await browser.newPage();late.on('pageerror',e=>errors.push(e.message));await late.addInitScript(()=>localStorage.setItem('estandartes-som','0'));
 await late.route('**/assets/prologo.png',async r=>{await new Promise(q=>setTimeout(q,9000));try{await r.continue()}catch{}});await late.goto('http://127.0.0.1:4200/?abertura=0',{waitUntil:'domcontentloaded'});await late.locator('#start-story').click();await late.locator('#title-error').waitFor({state:'visible',timeout:12000});await late.waitForTimeout(1500);assert.equal(await late.locator('#intro-cine').isVisible(),false);assert.equal(await late.evaluate(()=>KalandraIntro.running),false);console.log('OK timeout: imagem atrasada não inicia a intro depois de voltar ao menu');await late.close();
 await page.goto('http://127.0.0.1:4200/?abertura=1');await page.locator('#studio-splash').waitFor({state:'detached'});assert.equal(await page.locator('#main-menu').isVisible(),true);assert.equal(await page.locator('#intro-cine').isVisible(),false);console.log('OK Ribs → menu; prólogo não inicia sozinho');
 await page.locator('#open-options').click();await page.locator('[data-otab=cenas]').click();await page.locator('#replay-chapters').click();
 // cada cena na sua página, ao mesmo tempo: os filmes têm de um minuto a um minuto e meio
 const natural=async([id,last])=>{const page=await browser.newPage({viewport:{width:960,height:600}});page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>localStorage.setItem('estandartes-som','0'));await page.goto('http://127.0.0.1:4200/?abertura=0');
  await page.locator('#open-options').click();await page.locator('[data-otab=cenas]').click();await page.locator('#replay-chapters').click();
  await page.locator(`[data-memory="${id}"]`).click();await page.locator('.chapter-cine[data-shot="0"]').waitFor();
  await page.evaluate(()=>{window.shots=[0];window.cues=[];const el=document.querySelector('.chapter-cine');new MutationObserver(()=>{const n=Number(el.dataset.shot);if(shots.at(-1)!==n)shots.push(n)}).observe(el,{attributes:true,attributeFilter:['data-shot']});el.addEventListener('cine-cue',e=>cues.push(e.detail));});
  // No skips: every frame must advance naturally from the first to the last, in order.
  await page.locator(`.chapter-cine[data-shot="${last}"][data-render="film"]`).waitFor({timeout:110000});
  assert.deepEqual(await page.evaluate(()=>shots),Array.from({length:last+1},(_,i)=>i));
  await page.locator('.memories').waitFor({state:'visible',timeout:30000});const events=await page.evaluate(()=>cues.map(e=>e.shot+':'+e.id));assert.equal(new Set(events).size,events.length);assert.equal(await page.locator('.chapter-cine').count(),0);
  console.log(`OK ${id}: ordem natural do primeiro plano à conclusão e à galeria`);await page.close();
 };
 await Promise.all([['archive',11],['glasshouse',10],['forest',14],['mountain',13]].map(natural));
 // Trigger last-shot completion and immediately try to reenter during the outgoing fade.
 await page.locator('[data-memory="archive"]').click();await page.locator('.chapter-cine[data-shot="0"]').waitFor();for(let i=0;i<11;i++)await page.keyboard.press('ArrowRight');
 const blocked=await page.evaluate(()=>{window.outDone=0;const el=document.querySelector('.chapter-cine');el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));return AuroraChapterCine.play('glasshouse',{onDone(){outDone++}})});assert.equal(blocked,false);await page.locator('.memories').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>outDone),0);assert.equal(await page.locator('.chapter-cine').count(),0);console.log('OK saída de cena bloqueia reentrada até terminar o fade');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

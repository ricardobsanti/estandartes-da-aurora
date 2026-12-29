const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4195'},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*.mp4*',r=>r.abort()); // sem o filme: confere a reserva ilustrada
 await page.goto('http://127.0.0.1:4195/?abertura=0');
 const stats=await page.evaluate(async()=>{
  const img=new Image();img.src='kalandra/assets/capitulos-epilogos.png';await img.decode();
  const sample=t=>{const c=AuroraChapterMotion.render(img,0,'ending',t,{talking:true});return new Uint8ClampedArray(c.getContext('2d').getImageData(0,0,768,512).data)};
  const a=sample(.4),b=sample(1.6);let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
  const still=AuroraChapterMotion.render(img,0,'ending',2,{reduced:true});const ctx=still.getContext('2d');const raw=document.createElement('canvas');raw.width=768;raw.height=512;raw.getContext('2d').drawImage(img,0,0,768,512,0,0,768,512);const c=ctx.getImageData(0,0,768,512).data,d=raw.getContext('2d').getImageData(0,0,768,512).data;let reducedDiff=0;for(let i=0;i<c.length;i++)if(c[i]!==d[i])reducedDiff++;
  const compare=document.createElement('canvas');compare.width=1536;compare.height=512;compare.getContext('2d').drawImage(raw,0,0);compare.getContext('2d').drawImage(AuroraChapterMotion.render(img,0,'ending',3.15,{talking:true}),768,0);
  return{changed,reducedDiff,png:compare.toDataURL()};
 });
 fs.writeFileSync('C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/chapter-motion-blink.png',Buffer.from(stats.png.split(',')[1],'base64'));
 assert.ok(stats.changed>500);assert.equal(stats.reducedDiff,0);console.log('OK cabelo/manto animam pixels reais; movimento reduzido preserva arte exata',stats.changed);
 await page.locator('#open-options').click();await page.locator('[data-otab=cenas]').click();await page.locator('#replay-chapters').click();await page.locator('[data-memory="archive"]').click();await page.locator('.chapter-cine[data-shot="0"]').waitFor();
 await page.evaluate(()=>{window.cineEvents=[];document.querySelector('.chapter-cine').addEventListener('cine-cue',e=>cineEvents.push(e.detail))});
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>cineEvents.some(e=>e.kind==='bells'&&e.at===2.2),null,{timeout:8000});await page.waitForTimeout(300);
 const rings=await page.evaluate(()=>cineEvents.filter(e=>e.kind==='bells'));assert.deepEqual(rings.map(x=>x.at),[.3,2.2]);
 await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>document.querySelector('.chapter-cine .cine-subtitle')?.textContent.includes('meu quarto'));assert.match(await page.locator('.chapter-cine .cine-subtitle').innerText(),/meu quarto/);
 await page.waitForTimeout(600);assert.match(await page.locator('.chapter-cine .cine-subtitle').innerText(),/meu quarto/);
 await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.waitForTimeout(1300);assert.match(await page.locator('.chapter-cine .cine-subtitle').innerText(),/Cada selo/);
 await page.setViewportSize({width:844,height:390});const rect=await page.locator('.chapter-cine .cine-subtitle').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=844&&rect.y+rect.height<390);
 await page.keyboard.down('Escape');await page.waitForTimeout(1300);await page.keyboard.up('Escape');await page.locator('.memories').waitFor({state:'visible'});
 assert.deepEqual(errors,[]);console.log('OK legendas completas, sincronização dos sinos, leitura em celular e saída normal');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

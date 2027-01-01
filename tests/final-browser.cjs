// O fim do jogo: vencida a última sala, o filme final toca, a frase e o "Fim" aparecem, vêm os créditos e o Pátio reabre com a galeria completa.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4241',server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'}),U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1',OUT=process.env.SHOTS;
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:1366,height:768}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  const foto=n=>OUT?p.screenshot({path:`${OUT}/${n}.png`}):0,le=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  await p.addInitScript(KEY=>{if(localStorage.getItem(KEY))return;localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem(KEY,JSON.stringify({version:1,revision:9,prologue:true,mantle:true,petsMet:true,labAberto:true,completed:['archive','glasshouse','forest','mountain'],pets:['emberling','fuligem','nivea','espira','brisa','rajada','seixo','musgo'],companion:'nivea'}));},KEY);
  await p.goto(U+'/#retorno');await p.waitForFunction(()=>window.AuroraFilme);await p.waitForTimeout(900);
  await p.evaluate(()=>document.querySelector('[data-station="gate"]:not(#station-veil)').click());await p.waitForTimeout(1200);
  await p.locator('.pb-tab').nth(4).click();await p.waitForTimeout(1300);await p.locator('[data-hub-action="travel"]').first().click();
  await p.waitForURL(/isometrico\/sala/,{timeout:15000});await p.waitForFunction(()=>document.querySelector('#play:enabled')||window.auroraDungeon?.running,null,{timeout:20000});if(!await p.evaluate(()=>window.auroraDungeon?.running))await p.locator('#play:enabled').click();
  await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:20000});await p.waitForTimeout(900);
  await p.evaluate(()=>{const w=auroraDungeon.world;w.enemies.length=0;w.room.cleared=true;w.progression.phase='mastered';w.leaving=true;});
  await p.waitForFunction(()=>AuroraFilme.running,null,{timeout:8000});await p.waitForFunction(()=>document.querySelector('.filme video').currentTime>2,null,{timeout:15000});
  assert.equal(await p.locator('.filme .cine-title').count(),2);assert.ok((await le()).completed.includes('lab'),'o jogo fica salvo antes do filme');
  const vai=async(s,n)=>{await p.evaluate(s=>{document.querySelector('.filme video').currentTime=s},s);await p.waitForTimeout(2600);await foto(n);};
  const acesos=()=>p.evaluate(()=>[...document.querySelectorAll('.filme .cine-title.is-on')].map(e=>e.textContent)),legenda=()=>p.locator('.filme .cine-subtitle').textContent();
  await vai(158.4,'promessa');assert.equal(await legenda(),'Aurora: Eu prometo… que nunca vou esquecer vocês.');assert.deepEqual(await acesos(),[]);
  await vai(184.5,'caramba');assert.match(await legenda(),/prova final/);
  await vai(207,'frase');assert.deepEqual(await acesos(),['Isto tudo realmente foi apenas um sonho?']);
  await vai(217.3,'fim');assert.deepEqual(await acesos(),['Fim']);
  await p.waitForURL(/#creditos/,{timeout:20000});await p.waitForSelector('.creditos',{timeout:15000});await p.waitForTimeout(2500);await foto('creditos');
  await p.keyboard.down('Escape');await p.waitForTimeout(1600);await p.keyboard.up('Escape');await p.waitForFunction(()=>!document.querySelector('.creditos'),null,{timeout:8000});await p.waitForTimeout(700);await foto('patio');
  await p.goto(U+'/?abertura=0');await p.waitForTimeout(500);await p.locator('#open-options').click();await p.locator('[data-otab=cenas]').click();await p.locator('#replay-chapters').click();
  assert.equal(await p.locator('[data-memory="final"]').isVisible(),true);await p.locator('[data-memory="final"]').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await foto('galeria');
  assert.deepEqual(errors,[]);console.log('OK fim do jogo: filme, frase, créditos, Pátio e galeria');
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exit(1);});

// Jogos salvos: novo jogo, troca de espaço, exclusão com confirmação e três espaços cheios, no teclado, no
// controle e no mouse. Uso: node tests/save-slots-browser.cjs [pasta das fotos]
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4227',U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1',out=process.argv[2];
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
const game=over=>JSON.stringify({version:1,revision:3,prologue:true,mantle:true,created:1766900000000,savedAt:1766950000000,completed:[],
  bag:{gold:12,slots:Array(12).fill(null),equipment:{weapon:'starter',armor:'crossingMantle'}},...over});
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const errors=[];
  const start=async(saves,size={width:1280,height:720},tips=true)=>{
   const x=await browser.newContext({viewport:size}),p=await x.newPage();
   p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
   await p.addInitScript(([saves,tips])=>{if(localStorage.getItem('teste'))return;localStorage.setItem('teste','1');localStorage.setItem('estandartes-som','0');
    localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:tips,done:['move']}));
    for(const [k,v] of Object.entries(saves))localStorage.setItem(k,v);},[saves,tips]);
   await p.goto(U+'/?titulo');
   for(let i=0;i<20&&!await p.evaluate(()=>document.activeElement.id==='start-story');i++){await p.keyboard.press('ShiftLeft');await p.waitForTimeout(400);}
   assert.equal(await p.evaluate(()=>document.activeElement.id),'start-story');
   await p.waitForTimeout(900);
   const key=async(...l)=>{for(const k of l){await p.keyboard.press(k);await p.waitForTimeout(80);}};
   const at=()=>p.evaluate(()=>{const a=document.activeElement,d=a.dataset;return a.id||(d.open&&'open'+d.open)||(d.del&&'del'+d.del)||(d.kill&&'kill'+d.kill)||('keep' in d&&'keep')||('sclose' in d&&'back')||a.tagName;});
   const lead=()=>p.locator('.saves-lead').innerText();
   const photo=n=>out?p.waitForTimeout(250).then(()=>p.screenshot({path:path.join(out,n+'.png')})):0;
   const has=n=>p.evaluate(k=>!!localStorage.getItem(k),n===1?KEY:KEY+':'+n);
   const fits=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth;}),sel);
   return{x,p,key,at,lead,photo,has,fits};
  };
  // Sem jogo salvo: só "Iniciar jornada".
  let t=await start({});
  assert.equal(await t.p.locator('#start-story').innerText(),'Iniciar jornada');
  assert.equal(await t.p.locator('#new-game').isVisible(),false);assert.equal(await t.p.locator('#open-saves').isVisible(),false);
  await t.x.close();
  // Um jogo antigo vira o Jogo 1; "Novo jogo" cai no primeiro espaço vazio.
  t=await start({[KEY]:game({completed:['archive'],pets:['nivea'],companion:'nivea',bag:{gold:340,slots:Array(12).fill(null),equipment:{weapon:'starter',armor:'crossingMantle'}}})});
  assert.equal(await t.p.locator('#start-story').innerText(),'Continuar jornada');
  assert.ok(await t.fits('.menu-actions :is(button,a)'),'o menu cabe em 1280×720');await t.photo('menu');
  // Rever cenas e Rever prólogo ficam na aba Cenas das Opções.
  assert.deepEqual(await t.p.locator('.menu-actions :is(button,a):visible').allInnerTexts(),['Continuar jornada','Novo jogo','Jogos salvos','Opções','Créditos']);
  await t.p.locator('#open-options').focus();await t.key('Enter','KeyQ');assert.deepEqual(await t.p.locator('.opt-scene').allInnerTexts().then(l=>l.map(s=>s.replace(/\s*▸/,''))),['Rever cenas','Rever prólogo']);
  await t.key('ArrowDown');assert.equal(await t.at(),'replay-chapters');await t.photo('cenas');await t.key('Enter');assert.ok(await t.p.locator('.memories').isVisible());
  await t.key('Escape');await t.p.waitForTimeout(100);assert.equal(await t.at(),'replay-chapters','voltar das cenas cai na aba Cenas');await t.key('Escape');assert.equal(await t.at(),'open-options');
  await t.p.locator('#start-story').focus();
  await t.key('ArrowDown');assert.equal(await t.at(),'new-game');await t.key('Enter');
  assert.equal(await t.at(),'open2');assert.ok(await t.fits('.saves-card,.saves-card button'));await t.photo('novo');
  assert.match(await t.p.locator('[data-open="1"]').innerText(),/Capítulo II[\s\S]*340[\s\S]*1/);
  await t.key('Escape');assert.equal(await t.at(),'new-game','fechar devolve o cursor');
  await t.key('Enter','Enter');await t.p.waitForFunction(()=>document.querySelector('#main-menu').hidden);
  assert.equal(await t.has(2),false,'só ocupa o espaço depois do prólogo');
  assert.deepEqual(await t.p.evaluate(()=>JSON.parse(localStorage.getItem('estandartes-tutorial:v1')).done),[],'dicas recomeçam');
  await t.p.waitForTimeout(500);
  for(let i=0;i<60&&!await t.has(2);i++){await t.p.keyboard.press('Escape');await t.p.waitForTimeout(500);}
  assert.ok(await t.has(2),'o prólogo grava o jogo novo');
  assert.deepEqual(await t.p.evaluate(k=>[JSON.parse(localStorage.getItem(k+':2')).completed,JSON.parse(localStorage.getItem(k)).completed],KEY),[[],['archive']]);
  await t.p.goto(U+'/#patio');await t.p.waitForTimeout(900);
  assert.deepEqual(await t.p.evaluate(()=>[AuroraCampaign.slot,AuroraCampaign.read().completed.length]),[2,0],'recarregar fica no jogo em uso');
  await t.x.close();
  console.log('OK novo jogo sem tocar no antigo');
  // Três espaços cheios: avisa, exclui com confirmação e libera o espaço.
  t=await start({[KEY]:game({completed:['archive','glasshouse','forest']}),[KEY+':2']:game({completed:['archive'],savedAt:1766990000000}),[KEY+':3']:'{quebrado'},{width:1280,height:720},false);
  await t.key('ArrowDown','Enter');assert.match(await t.lead(),/três espaços estão ocupados/);assert.equal(await t.at(),'del1');await t.photo('cheio');
  await t.key('ArrowDown');assert.equal(await t.at(),'del2');await t.key('Enter');assert.equal(await t.at(),'keep','a confirmação começa em Manter');await t.photo('confirma');
  await t.key('Enter');assert.equal(await t.at(),'del2');assert.ok(await t.has(2));
  await t.key('Enter','Escape');assert.equal(await t.at(),'del2');assert.ok(await t.has(2),'Esc não exclui');
  await t.key('Enter','ArrowRight');assert.equal(await t.at(),'kill2');await t.key('Enter');
  assert.equal(await t.has(2),false);assert.ok(await t.has(1));assert.ok(await t.has(3));assert.equal(await t.at(),'open2');assert.match(await t.lead(),/Jogo 2 excluído/);
  await t.key('ArrowDown');assert.equal(await t.at(),'del3','save ilegível só pode ser excluído');await t.key('ArrowDown');assert.equal(await t.at(),'back');await t.key('ArrowDown');assert.equal(await t.at(),'del1','em Novo jogo, o espaço ocupado não abre o jogo antigo');
  await t.key('Escape');
  // Mouse: carrega o Jogo 1 e chega ao Pátio dele.
  await t.p.locator('#open-saves').click();assert.equal(await t.at(),'open1');await t.photo('salvos');await t.p.locator('[data-open="1"]').click();await t.p.waitForFunction(()=>!document.querySelector('#hub').hidden);
  assert.deepEqual(await t.p.evaluate(()=>[AuroraCampaign.slot,AuroraCampaign.read().completed.length]),[1,3]);
  await t.x.close();
  console.log('OK três espaços, exclusão com confirmação e save ilegível');
  // Controle: abrir, descer, excluir, B volta. Excluir o último jogo devolve "Iniciar jornada".
  t=await start({[KEY]:game({})},{width:1100,height:520});
  assert.ok(await t.fits('.menu-actions :is(button,a)'),'o menu cabe com 520 px de altura');await t.photo('menu-baixo');
  await t.p.evaluate(()=>{window.__b={};const pad=()=>({connected:true,index:0,id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',mapping:'standard',axes:[0,0,0,0],timestamp:performance.now(),buttons:Array.from({length:17},(_,i)=>({pressed:!!__b[i],touched:!!__b[i],value:__b[i]?1:0}))});navigator.getGamepads=()=>[pad()];});
  const tap=async(...l)=>{for(const b of l){await t.p.evaluate(b=>{__b[b]=1},b);await t.p.waitForTimeout(120);await t.p.evaluate(b=>{__b[b]=0},b);await t.p.waitForTimeout(140);}};
  await t.p.waitForTimeout(300);await tap(13);assert.equal(await t.at(),'new-game');await tap(13);assert.equal(await t.at(),'open-saves');await tap(0);assert.equal(await t.at(),'open1');assert.ok(await t.fits('.saves-card,.saves-card button'));await t.photo('saves-baixo');
  await tap(15);assert.equal(await t.at(),'del1');await tap(0);assert.equal(await t.at(),'keep');await tap(1);assert.equal(await t.at(),'del1');
  await tap(0,15,0);assert.equal(await t.has(1),false);await tap(1);
  assert.equal(await t.at(),'start-story');assert.equal(await t.p.locator('#start-story').innerText(),'Iniciar jornada');
  await t.x.close();
  console.log('OK controle e tela baixa');
  // Celular em pé: cabe e aceita toque.
  t=await start({[KEY]:game({completed:['archive']}),[KEY+':3']:game({})},{width:390,height:844});
  await t.p.locator('#open-options').click();await t.p.locator('[data-otab=cenas]').click();assert.ok(await t.fits('.options-card,.options-card button'));await t.photo('celular-cenas');await t.p.locator('[data-oclose]').click();
  await t.p.locator('#open-saves').click();assert.ok(await t.fits('.saves-card,.saves-card button'));await t.photo('celular');await t.p.locator('[data-del="1"]').click();assert.ok(await t.fits('.saves-card,.saves-card button'));await t.photo('celular-confirma');
  await t.x.close();
  assert.deepEqual(errors,[]);console.log('OK sem erros no console');
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;server.kill();});

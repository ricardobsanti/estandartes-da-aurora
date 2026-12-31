// Caderno de trapaças: abre segurando o ataque na pausa (teclado, controle e toque), muda a expedição e o save, vence lutas e troca de sala.
const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const PORT='4243',U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1',FOTOS=process.env.FOTOS,server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const c=await browser.newContext({viewport:{width:1366,height:768}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(KEY=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
  if(!localStorage.getItem(KEY))localStorage.setItem(KEY,JSON.stringify({version:1,revision:3,prologue:true,mantle:true,voice:true,completed:[]}));
  window.pad=null;navigator.getGamepads=()=>[window.pad];window.botao=(i,on)=>{window.pad??={id:'Xbox Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};if(i!=null)window.pad.buttons[i]={pressed:on,value:+on};};},KEY);
 const foto=n=>FOTOS?p.screenshot({path:path.join(FOTOS,'cheats-'+n+'.png')}):0,le=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 const aberto=()=>p.evaluate(()=>AuroraOptions.isOpen&&document.querySelector('#optionsTitle').textContent==='Trapaças');
 const segura=async()=>{await p.keyboard.down('j');await p.waitForTimeout(1100);await p.keyboard.up('j');};
 const linha=id=>p.locator(`[data-opt="${id}"]`),aba=id=>p.locator(`[data-otab="${id}"]`).click(),mais=id=>linha(id).locator('[data-dir="1"]').click(),menos=id=>linha(id).locator('[data-dir="-1"]').click();
 // ---------- Pátio
 await p.goto(U+'/#patio');await p.waitForFunction(()=>window.AuroraCheats&&!document.querySelector('#hub').hidden);await p.waitForTimeout(700);
 await p.keyboard.press('Escape');await p.waitForTimeout(200);await p.keyboard.press('j');await p.waitForTimeout(1100);assert.equal(await aberto(),false,'um toque curto não abre');
 await segura();assert.equal(await aberto(),true);assert.equal(await linha('cVence').count(),0);await foto('patio-batalha');
 await aba('caminho');for(let i=0;i<4;i++)await mais('cCapitulos');assert.equal(await linha('cCapitulos').locator('b').innerText(),'4 de 5');await foto('patio-caminho');
 await aba('mochila');await mais('cMateriais');await mais('cMoedas');await mais('cTonico');await linha('cDons').click();await linha('cTecnicas').click();await foto('patio-mochila');
 let s=await le();assert.equal(s.completed.length,4);assert.equal(s.supplies.gelonegro,10);assert.equal(s.bag.gold,100);assert.equal(s.skills.length,2);assert.ok(s.dons.length>3);assert.equal(s.bag.slots.find(x=>x?.id==='tonic').qty,7);
 await Promise.all([p.waitForNavigation(),p.keyboard.press('Escape')]);await p.waitForFunction(()=>window.AuroraCheats&&!document.querySelector('#hub').hidden);await foto('patio-volta');assert.equal((await le()).completed.length,4);
 // Com o Capítulo I concluído, o filme dos companheiros toca sozinho; aqui ele já foi visto.
 await p.evaluate(()=>AuroraCampaign.meetPets());await p.reload();await p.waitForFunction(()=>window.AuroraCheats&&!document.querySelector('#hub').hidden);
 // As Opções comuns continuam iguais depois do caderno.
 await p.waitForTimeout(600);await p.keyboard.press('Escape');await segura();assert.ok(await aberto());await p.keyboard.press('Escape');await p.waitForTimeout(200);await p.locator('[data-pause="options"]').click();
 assert.deepEqual(await p.locator('#optionsSheet h2').innerText(),'Opções');assert.equal(await p.locator('.options-tabs [data-otab]:visible').count(),3);
 // ---------- Capítulo V
 const entra=async q=>{await p.goto(U+'/isometrico/sala.html?'+q);await p.waitForFunction(()=>window.auroraDungeon?.running||document.querySelector('#play:enabled'),null,{timeout:30000});if(!await p.evaluate(()=>auroraDungeon.running))await p.locator('#play').click();await p.waitForFunction(()=>auroraDungeon.running);await p.waitForTimeout(900);};
 const pausa=async()=>{await p.keyboard.press('Escape');await p.waitForFunction(()=>auroraDungeon.paused);await segura();assert.ok(await aberto());};
 await entra('jornada=kalandra&capitulo=lab');assert.equal(await p.evaluate(()=>auroraDungeon.world.floor.id),'lab');await pausa();
 for(const id of ['cVida','cAlvorada','cConjunto','cLumes','cForca'])await linha(id).click();await foto('capitulo-batalha');
 await aba('mochila');const antes=await p.evaluate(()=>SanctuaryBag.count(auroraDungeon.world.bag,'tonic'));await mais('cTonico');await mais('cTonico');await menos('cTonico');await mais('cEnergia');await foto('capitulo-mochila');
 assert.equal(await p.evaluate(()=>SanctuaryBag.count(auroraDungeon.world.bag,'tonic')),antes+5);
 await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.waitForFunction(()=>!auroraDungeon.paused);await p.evaluate(()=>{const h=auroraDungeon.world.hero;h.hp=3;h.energy=0;});await p.waitForTimeout(200);
 assert.ok(await p.evaluate(()=>{const h=auroraDungeon.world.hero;return h.hp===h.maxHp&&h.energy===AuroraTuning.special.max;}));
 // Limpa a sala e abre as saídas.
 await pausa();await linha('cVence').click();await p.waitForFunction(()=>auroraDungeon.world.enemies.every(e=>e.dying>=0),null,{timeout:4000});
 await pausa();await aba('caminho');await linha('cSaidas').click();await p.waitForFunction(()=>{const w=auroraDungeon.world;return w.doorsOpen&&!w.room.sealed&&!Object.values(w.room.exitLocks||{}).some(Boolean);},null,{timeout:6000});
 // Todas as salas do capítulo recebem a Aurora numa posição livre.
 const pula=async id=>{await pausa();await aba('caminho');await p.evaluate(id=>{AuroraOptions.OPTS.cSala.set(id);},id);await linha('cSala').locator('.opt-name').click();await p.waitForFunction(id=>auroraDungeon.world.room.id===id,id,{timeout:6000});await p.waitForTimeout(700);
  assert.equal(await p.evaluate(()=>{const w=auroraDungeon.world,h=w.hero;return [0,1,2,3].some(i=>!AuroraDungeon.blockedLocal(w.room,h.x+[3,-3,0,0][i],h.y+[0,0,3,-3][i],AuroraTuning.hero.radius,true));}),true,'livre em '+id);};
 for(const id of await p.evaluate(()=>[...auroraDungeon.world.floor.rooms.values()].map(r=>r.id).filter(i=>i!=='trono'&&i!==auroraDungeon.world.room.id)))await pula(id);
 await pula('trono');await pausa();await aba('caminho');await foto('capitulo-caminho');await p.keyboard.press('Escape');await p.keyboard.press('Escape');
 // Orven: a luta termina com a vela acesa e a sala se encerra.
 await p.evaluate(()=>{const w=auroraDungeon.world,e=w.enemies.find(e=>e.type==='orven');Object.assign(w.hero,{x:e.x-70,y:e.y+30});});
 await p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:20000});await p.waitForTimeout(200);
 assert.ok(await p.evaluate(()=>{const b=auroraDungeon.world.battle;return b.bond===100&&b.lumes===5;}));await foto('luta');
 await p.evaluate(()=>auroraDungeon.setPaused(true));await p.waitForTimeout(150);await p.evaluate(()=>botao(null));await p.waitForTimeout(300);
 await p.evaluate(()=>botao(2,true));await p.waitForTimeout(1200);await p.evaluate(()=>botao(2,false));assert.ok(await aberto(),'X seguro no controle');
 await linha('cVence').click();await p.waitForFunction(()=>!auroraDungeon.world.battle,null,{timeout:20000});await foto('orven-fim');await p.waitForFunction(()=>window.AuroraFilme?.running,null,{timeout:15000});assert.ok((await le()).completed.includes('lab'));
 // ---------- Mini-chefe comum e toque
 await entra('prototipo=labirinto&sala=roda&pets=');await p.evaluate(()=>{const w=auroraDungeon.world;window.chefe=[...w.floor.rooms.values()].filter(r=>r.miniboss).map(r=>r.id);});
 await pula(await p.evaluate(()=>chefe[0]));await p.evaluate(()=>{const w=auroraDungeon.world,e=w.enemies.find(e=>AuroraTurnBattle.isBoss(e.type));Object.assign(w.hero,{x:e.x-60,y:e.y+20});});
 await p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:20000});await p.keyboard.press('Escape');const t=await p.locator('#pauseTitle').boundingBox();await p.mouse.move(t.x+t.width/2,t.y+t.height/2);await p.mouse.down();await p.waitForTimeout(1100);await p.mouse.up();assert.ok(await aberto(),'segurar "Pausa"');
 await linha('cVence').click();await p.waitForFunction(()=>!auroraDungeon.world.battle&&auroraDungeon.world.room.minibossDone,null,{timeout:20000});
 assert.deepEqual(errors,[]);console.log('OK trapaças: Pátio, capítulo, salas, lutas, controle e toque');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

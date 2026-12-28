// Fluxos de segurança do combate no capítulo atual: diário e pausa congelam a simulação, escudo solta ao
// perder o foco (teclado, mouse e controle desconectado), poção pelo diário, sinais de ataque no
// renderizador, reinício durante a pausa da morte, toque no celular e a expedição antiga.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const out='art/gameplay-0251';fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4189'},stdio:'pipe'});
const U='http://127.0.0.1:4189';
const prep=()=>{localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
 localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,voice:true,completed:[]}));};
async function chapter(p){await p.addInitScript(prep);await p.goto(U+'/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=archive');await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:20000});
 // vai para a primeira sala com inimigos, com a heroína protegida enquanto o teste prepara as cenas
 const id=await p.evaluate(()=>{const w=auroraDungeon.world;for(const r of w.floor.rooms.values()){AuroraCombat.enterRoom(w,r,null);if(w.enemies.length)return r.id;}return null;});
 assert.ok(id,'há sala com inimigos');await p.evaluate(()=>{const w=auroraDungeon.world;w.roomBanner=null;w.grace=99;w.hero.invul=99;});return id;}
const snapshot=p=>p.evaluate(()=>{const w=auroraDungeon.world;return{time:w.time,hp:w.hero.hp,x:w.hero.x,y:w.hero.y,enemies:w.enemies.map(e=>[e.x,e.y,e.state,e.t]),cd:{...w.hero.cooldowns}};});
(async()=>{await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),errors=[];try{
 const p=await b.newPage({viewport:{width:1440,height:864}});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const room=await chapter(p);
 await p.keyboard.press('i');await p.waitForFunction(()=>AuroraMenu.isOpen);const diary=await snapshot(p);await p.waitForTimeout(450);assert.deepEqual(await snapshot(p),diary,'diário deve congelar simulação');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.ok(await p.evaluate(()=>auroraDungeon.paused));// pausado com o diário aberto: o 1º Esc fecha o diário (segue pausado e congelado), o 2º tira a pausa
 await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>AuroraMenu.isOpen),false);assert.ok(await p.evaluate(()=>auroraDungeon.paused));assert.deepEqual(await snapshot(p),diary);await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>auroraDungeon.paused),false);await p.waitForTimeout(230);
 await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>auroraDungeon.paused));const paused=await snapshot(p);await p.waitForTimeout(450);assert.deepEqual(await snapshot(p),paused);await p.screenshot({path:out+'/01-pause.png'});await p.click('#resumeGame');
 console.log('OK diário e pausa congelam a simulação ('+room+')');
 await p.evaluate(()=>{const w=auroraDungeon.world;w.grace=99;w.hero.state='move';});await p.keyboard.down('l');await p.waitForFunction(()=>auroraDungeon.world.hero.state==='guard');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await p.keyboard.up('l');await p.click('#resumeGame');await p.waitForFunction(()=>auroraDungeon.world.hero.state==='move');
 // O escudo segurado no mouse também solta quando a janela perde o foco.
 await p.locator('#game').dispatchEvent('mousedown',{button:2});await p.waitForFunction(()=>auroraDungeon.world.hero.state==='guard');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await p.click('#resumeGame');await p.waitForFunction(()=>auroraDungeon.world.hero.state==='move');
 // Desconectar o controle não deixa o escudo do ombro preso.
 await p.evaluate(()=>{window.testPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,timestamp:performance.now(),axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===4,value:i===4?1:0}))};navigator.getGamepads=()=>window.testPad?[window.testPad]:[];});await p.waitForFunction(()=>auroraDungeon.world.hero.state==='guard');await p.evaluate(()=>window.testPad=null);await p.waitForFunction(()=>auroraDungeon.world.hero.state==='move');
 console.log('OK escudo solta ao perder o foco (teclado, mouse) e ao desconectar o controle');
 // Poção escolhida no diário pausado começa a animação depois que o livro fecha.
 const tonic=await p.evaluate(()=>{const w=auroraDungeon.world;w.hero.hp=40;w.hero.invul=99;return SanctuaryBag.count(w.bag,'tonic');});assert.ok(tonic>0,'começa com tônicos');
 await p.keyboard.press('i');await p.evaluate(()=>{AuroraMenu.state.focus=0;AuroraMenu.render();});await p.keyboard.press('j');await p.waitForFunction(()=>!AuroraMenu.state.open);await p.waitForFunction(()=>auroraDungeon.world.hero.hp>40);assert.equal(await p.evaluate(()=>SanctuaryBag.count(auroraDungeon.world.bag,'tonic')),tonic-1);
 console.log('OK poção pelo diário');
 // Sinais de ataque no renderizador real, com o mundo segurado na carência de entrada.
 await p.evaluate(()=>{const w=auroraDungeon.world;w.grace=99;Object.assign(w.hero,{state:'move',invul:99});const e=AuroraCombat.spawnEnemy({type:'eco',x:w.hero.x-40,y:w.hero.y-40},4242);w.enemies=[e];Object.assign(e,{x:w.hero.x-40,y:w.hero.y-40,state:'windup',t:.4,dir:{x:.8,y:.6}});});await p.waitForTimeout(100);await p.screenshot({path:out+'/02-threats.png'});
 const cues=await p.evaluate(()=>{const v=auroraDungeon.view,c=document.createElement('canvas');c.width=v.w;c.height=v.h;const g=c.getContext('2d');AuroraIsometricRoom.threats(g,auroraDungeon.world,AuroraIsometricRoom.origin({w:v.w,h:v.h}));return g.getImageData(0,0,v.w,v.h).data.filter((v,i)=>i%4===3&&v>0).length;});assert.ok(cues>100,'sinal de ataque visível: '+cues);
 console.log('OK sinais de ataque desenhados',cues);
 // Recomeçar durante a pausa da morte não deixa o cronômetro antigo encerrar a nova partida.
 await p.evaluate(()=>{const w=auroraDungeon.world;w.grace=0;w.hero.invul=0;w.hero.hp=1;w.hero.state='move';AuroraCombat.hurtHero(w,999,w.hero.x+20,w.hero.y);});await p.waitForFunction(()=>auroraDungeon.world.hero.state==='dead');
 await p.evaluate(()=>auroraDungeon.start());await p.waitForTimeout(1500);
 assert.ok(await p.evaluate(()=>auroraDungeon.running&&document.getElementById('summary').hidden&&auroraDungeon.world.hero.state!=='dead'&&auroraDungeon.world.hero.hp===auroraDungeon.world.hero.maxHp));
 console.log('OK recomeçar durante a pausa da morte');
 // Celular: pausa e soltar o toque (inclusive com captura de ponteiro perdida).
 const m=await b.newPage({viewport:{width:915,height:412},isMobile:true,hasTouch:true});m.on('pageerror',e=>errors.push(e.message));await chapter(m);await m.tap('#btnPause');assert.ok(await m.evaluate(()=>auroraDungeon.paused));await m.tap('#resumeGame');
 await m.evaluate(()=>{const w=auroraDungeon.world;w.enemies=[];w.grace=0;});
 const joy=await m.locator('#joystick').boundingBox(),cx=joy.x+joy.width/2,cy=joy.y+joy.height/2,cdp=await m.context().newCDPSession(m);
 const before=await snapshot(m);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx+38,y:cy}]});await m.waitForTimeout(200);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const after=await snapshot(m);assert.ok(Math.hypot(after.x-before.x,after.y-before.y)>5);await m.waitForTimeout(150);const stopped=await snapshot(m);assert.equal(stopped.x,after.x);assert.equal(stopped.y,after.y);await m.screenshot({path:out+'/03-mobile.png'});
 console.log('OK celular: pausa e joystick soltam');
 // A expedição antiga mantém o mesmo fluxo seguro de diário e pausa.
 const e=await b.newPage({viewport:{width:1440,height:864}});e.on('pageerror',x=>errors.push(x.message));await e.addInitScript(prep);await e.goto(U+'/isometrico/');await e.locator('#play:enabled').click();await e.waitForFunction(()=>window.auroraDungeon?.running);
 await e.keyboard.press('i');await e.waitForFunction(()=>AuroraMenu.isOpen);const old=await snapshot(e);await e.waitForTimeout(250);assert.deepEqual(await snapshot(e),old);await e.keyboard.press('Escape');await e.waitForTimeout(220);await e.keyboard.press('Escape');assert.ok(await e.evaluate(()=>auroraDungeon.paused));
 console.log('OK expedição antiga: diário e pausa');
 assert.deepEqual(errors,[]);const report={room,diaryPause:true,manualPause:true,focusRelease:true,controllerDisconnect:true,potionFromDiary:true,telegraphPixels:cues,restartAfterDeath:true,mobile:true,expeditionPause:true,errors};fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.kill());

// Batalha com Orven no navegador: cai a coroa, a vela cresce enquanto ninguém bate, os quatro respondem e a sala termina sozinha.
const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const PORT='4208',FOTOS=process.env.FOTOS,server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
 await p.goto(`http://127.0.0.1:${PORT}/isometrico/sala.html?prototipo=labirinto&sala=trono`);await p.locator('#play:enabled').click();await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});await p.waitForTimeout(900);
 const foto=n=>FOTOS?p.screenshot({path:path.join(FOTOS,'trono-'+n+'.png')}):0;
 await p.evaluate(()=>{const w=auroraDungeon.world,e=w.enemies.find(e=>e.type==='orven');Object.assign(w.hero,{x:e.x-70,y:e.y+30,maxHp:9999,hp:9999});});
 const vez=()=>p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:20000}),O=()=>p.evaluate(()=>{const b=auroraDungeon.world.battle;return b&&{parte:b.orven.parte,vela:b.orven.vela}});
 const manda=id=>p.evaluate(id=>{const w=auroraDungeon.world,B=w.battle,TB=AuroraTurnBattle,c=TB.commands(w),i=(B.who==='pet'?c.pet:c.root).findIndex(q=>q.id===id);if(i<0)throw Error('sem '+id);TB.choose(w,'root',i);},id);
 const sozinha=async()=>{await vez();if(await p.evaluate(()=>auroraDungeon.world.battle.who)==='pet'){await manda('petWait');await p.waitForTimeout(250);await vez();}};
 await vez();await foto('inicio');assert.equal((await O()).parte,1);
 // O filme do golpe forte dele toca por cima da batalha.
 await p.evaluate(()=>{const b=auroraDungeon.world.battle;b.orven.parte=2;b.boss.fury=true;for(let i=0;i<3;i++)AuroraTurnBattle.apagaPet(auroraDungeon.world,b);b.orven.cair=true;});await sozinha();await manda('attack');
 for(let i=0;i<3;i++){await p.waitForTimeout(250);await p.evaluate(()=>{const w=auroraDungeon.world,B=w.battle;if(B?.phase==='command'&&B.menu.level!=='root')AuroraTurnBattle.choose(w,B.menu.level,0)});}
 await p.waitForFunction(()=>auroraDungeon.world.battle?.orven.parte===3,null,{timeout:20000});await p.waitForTimeout(3000);await foto('caiu');
 for(let i=0;i<8&&(await O()).vela<4;i++){await sozinha();if((await O()).vela>=4)break;await manda('wait');await p.waitForTimeout(700);}
 await sozinha();assert.equal((await O()).vela,4);await foto('vela');await manda('joint');await p.waitForFunction(()=>!auroraDungeon.world.battle,null,{timeout:20000});
 assert.ok(await p.evaluate(()=>auroraDungeon.world.room.velaAt>0));await foto('acesa');await p.waitForFunction(()=>auroraDungeon.world.leaving,null,{timeout:9000});
 assert.deepEqual(errors,[]);console.log('OK Orven no navegador');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

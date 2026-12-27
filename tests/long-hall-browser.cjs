// Protótipo das salas grandes (0.48): a câmera acompanha a Aurora pelo Salão das Correntes, os
// inimigos esperam por perto, as portas ficam abertas e a volta ao Arquivo usa o enquadramento fixo.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const out='art/long-hall-048';fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4193'},stdio:'pipe'});
const U='http://127.0.0.1:4193';
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
  await p.goto(U+'/isometrico/sala.html?prototipo=salao');await p.locator('#play:enabled').click();
  await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});await p.waitForTimeout(2600);
  const state=()=>p.evaluate(()=>{const w=auroraDungeon.world,v=auroraDungeon.view,q=AuroraIso.screenPoint(w.hero.x,w.hero.y);
   return{room:w.room.id,doors:w.doorsOpen,origin:{...AuroraIso.lastOrigin},off:{x:q.x-v.w/2,y:q.y-v.h/2},hero:{x:w.hero.x,y:w.hero.y},awake:w.enemies.filter(e=>e.awake).length,inner:{...AuroraDungeon.INNER}};});
  const start=await state();
  assert.equal(start.room,'hall');assert.equal(start.doors,true);assert.equal(start.inner.x1,1240);
  // Do meio do salão (longe das bordas, onde a câmera para), anda para o fundo: a origem acompanha e a
  // Aurora fica perto do centro da tela.
  await p.evaluate(()=>{const h=auroraDungeon.world.hero;h.hp=h.maxHp=999;h.x=300;h.y=300;});await p.waitForTimeout(1200);
  const middle=await state();
  await p.keyboard.down('KeyD');await p.keyboard.down('KeyS');await p.waitForTimeout(1800);
  const moving=await state();await p.keyboard.up('KeyD');await p.keyboard.up('KeyS');await p.waitForTimeout(900);
  const settled=await state();await p.screenshot({path:out+'/01-galeria.png'});
  assert.ok(moving.hero.x>middle.hero.x+120,JSON.stringify(moving.hero));
  assert.ok(Math.abs(moving.origin.x-middle.origin.x)+Math.abs(moving.origin.y-middle.origin.y)>60,'a câmera se moveu: '+JSON.stringify([middle.origin,moving.origin]));
  assert.ok(Math.abs(moving.off.x)<60&&Math.abs(moving.off.y)<60,'Aurora perto do centro andando: '+JSON.stringify(moving.off));
  assert.ok(Math.abs(settled.off.x)<6&&Math.abs(settled.off.y-16)<6,'parada, centrada: '+JSON.stringify(settled.off));
  console.log('OK câmera acompanha a Aurora pelo salão e centraliza ao parar');
  // Ninguém acorda de longe; chegar ao mirante acorda o grupo inteiro (a arena é do mini-chefe por turnos).
  assert.equal(settled.awake,(await p.evaluate(()=>auroraDungeon.world.enemies.filter(e=>e.group==='galeria'&&e.awake).length)));
  await p.evaluate(()=>{const w=auroraDungeon.world;w.room.minibossDone=true;const e=w.enemies.find(e=>e.group==='mirante');w.hero.x=e.x-60;w.hero.y=e.y+40;});
  await p.waitForFunction(()=>auroraDungeon.world.enemies.filter(e=>e.group==='mirante').every(e=>e.awake),null,{timeout:4000});
  assert.equal(await p.evaluate(()=>auroraDungeon.world.enemies.filter(e=>e.group==='galeria'&&e.awake).length),settled.awake);
  await p.waitForTimeout(900);await p.screenshot({path:out+'/02-mirante.png'});
  console.log('OK inimigos despertam por grupo quando a Aurora chega perto');
  // Volta ao Arquivo pela porta oeste: limites e enquadramento fixos de novo.
  await p.evaluate(()=>{const w=auroraDungeon.world;w.enemies.length=0;Object.assign(w.hero,{x:62,y:192});});
  await p.keyboard.down('KeyA');await p.keyboard.down('KeyW');
  await p.waitForFunction(()=>auroraDungeon.world.room.id==='archive',null,{timeout:6000});
  await p.keyboard.up('KeyA');await p.keyboard.up('KeyW');await p.waitForTimeout(900);
  const archive=await state(),fixed=await p.evaluate(()=>AuroraIsometricRoom.origin(auroraDungeon.view,{room:{},hero:{x:0,y:0}}));
  assert.equal(archive.inner.x1,472);assert.deepEqual(archive.origin,fixed);await p.screenshot({path:out+'/03-arquivo.png'});
  console.log('OK volta ao Arquivo restaura limites e enquadramento fixo');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

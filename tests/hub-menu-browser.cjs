// Menus do Pátio só com o teclado: uma lista e um cursor em cada estação, Aurora parada enquanto se escolhe,
// Enter confirma a opção marcada, troca de runa pede confirmação e o mouse só escolhe. Uso: node tests/hub-menu-browser.cjs
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4226',U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1';
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await p.addInitScript(KEY=>{if(localStorage.getItem(KEY))return;localStorage.setItem('estandartes-som','0');
   localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem(KEY,JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive','glasshouse'],petsMet:true,
    bag:{gold:60,slots:Array(12).fill(null),equipment:{weapon:'ironsword',armor:'crossingMantle'}},supplies:{ore:9,ember:3,bone:4},gear:{ironsword:{rank:1,rune:'ember'}},pets:['nivea'],companion:'nivea'}));},KEY);
  await p.goto(U+'/#patio');await p.waitForTimeout(1200);
  const open=async id=>{await p.evaluate(id=>document.querySelector(`[data-station=${id}]`).click(),id);await p.waitForSelector(`#station-veil[data-station=${id}]:not([hidden])`);await p.waitForTimeout(450);};
  const key=async(...l)=>{for(const k of l){await p.keyboard.press(k);await p.waitForTimeout(90);}};
  const at=()=>p.evaluate(()=>{const on=[...document.querySelectorAll('.sv-opt[aria-checked=true]')];return{on:on.length,opt:on[0]?.dataset.opt,focus:document.activeElement===on[0],act:document.querySelector('.sv-detail .banner-btn span')?.textContent,open:!document.querySelector('#station-veil').hidden};});
  const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),is=async(opt,act)=>{const s=await at();assert.deepEqual([s.on,s.opt,s.focus,s.open],[1,opt,true,true]);assert.match(s.act,act);};
  // Bancada: a raiz lista o que se pode fazer; na criação, esquerda e direita trocam a parte, e três marteladas fecham a peça.
  await open('forge');await is('criar-weapon',/Abrir/);await key('Enter');await is('forma',/Forjar/);await key('ArrowRight');await is('forma',/Forjar/);await key('ArrowDown');await is('metal',/Forjar/);
  let nome=await p.locator('.fj-peca b').innerText();await p.locator('[data-opt=miolo] [data-troca="1"]').click();await is('miolo',/Forjar/);assert.notEqual(await p.locator('.fj-peca b').innerText(),nome,'a seta do mouse troca a parte');
  assert.ok(await p.evaluate(()=>document.querySelector('.sv-detail .banner-btn').getBoundingClientRect().bottom<=innerHeight),'o botão de forjar cabe em 1280×720');
  await key('Enter');for(let i=0;i<3;i++){await key('Enter');await p.waitForTimeout(480);}await p.waitForTimeout(250);await is('p0',/Vestir/);const feita=(await save()).bag.slots[0].id;assert.match(feita,/^fw-/);
  await key('Enter');assert.equal((await save()).bag.equipment.weapon,feita);await key('Enter');assert.equal((await save()).bag.equipment.weapon,'ironsword','a espada antiga volta');
  await key('Escape');await is('vestir',/Abrir/);await key('ArrowDown','Enter');await is('p0',/Desmanchar/);await key('Enter');await is('p0',/mesmo/);assert.ok((await save()).bag.slots[0],'desmanchar pede confirmação');await key('Enter');assert.equal((await save()).bag.slots[0],null);
  await p.evaluate(K=>{const s=JSON.parse(localStorage.getItem(K));s.bag.gold=60;s.supplies.ore=9;localStorage.setItem(K,JSON.stringify(s));},KEY);
  await key('Escape');await is('desmanchar',/Abrir/);await key('ArrowDown','Enter');await is('weapon',/Aprimorar arma/);await key('ArrowDown');await is('armor',/Aprimorar traje/);await key('KeyS');await is('weapon',/arma/);
  await key('ArrowUp','Enter');let s=await save();assert.equal(s.gear.crossingMantle.rank,1);assert.equal(s.gear.ironsword.rank,1);await is('armor',/traje/);
  await p.locator('[data-opt=weapon]').click();await is('weapon',/arma/);await p.locator('[data-opt=weapon]').click();assert.equal((await save()).gear.ironsword.rank,1,'clicar numa opção não gasta nada');
  await p.locator('.sv-detail .banner-btn').click();assert.equal((await save()).gear.ironsword.rank,2);await is('weapon',/arma/);
  await key('Escape');await is('aprimorar',/Abrir/);await key('Escape');assert.equal((await at()).open,false);
  await open('rune');await is('frost',/Gravar na arma/);await key('Enter');await is('frost',/Confirmar/);assert.equal((await save()).gear.ironsword.rune,'ember');
  await key('ArrowDown');await is('vigil',/Gravar no traje/);await key('ArrowUp');await is('frost',/Gravar na arma/);await key('Enter','Enter');await is('frost',/gravada/);assert.equal((await save()).gear.ironsword.rune,'frost');
  await key('Escape');
  await open('nest');await is('nivea',/Deixar no Pátio/);await key('ArrowUp');await is('emberling',/Levar Fagulha/);
  assert.ok(await p.evaluate(()=>{const v=document.querySelector('#station-veil').getBoundingClientRect(),b=document.querySelector('.sv-detail .banner-btn').getBoundingClientRect();return b.bottom<=v.bottom;}),'o botão cabe na folha em 1280×720');
  await key('ArrowDown');await is('nivea',/Deixar no Pátio/);await key('ArrowRight');await is('espira',/Levar Espira/);await key('Enter');await is('espira',/Deixar no Pátio/);assert.equal((await save()).companion,'espira');await key('Escape');
  // Pausa por cima da estação: as setas ficam na pausa.
  await open('forge');await p.locator('#open-pause').click();await key('ArrowDown');assert.ok(await p.evaluate(()=>document.querySelector('#pause').contains(document.activeElement)));await key('Escape');assert.equal((await at()).open,true);await key('Escape');
  console.log('OK Forja, Encantos e Ninho no teclado: um cursor, confirmação e Aurora parada');
  await p.goto(U+'/?titulo');await p.waitForTimeout(600);await p.waitForFunction(()=>!document.querySelector('#main-menu').hidden);
  for(let i=0;i<20&&!await p.evaluate(()=>document.activeElement.id==='start-story');i++){await p.keyboard.press('Space');await p.waitForTimeout(500);if(await p.evaluate(()=>!document.querySelector('#hub').hidden))break;}
  await key('ArrowDown');assert.equal(await p.evaluate(()=>document.activeElement.id),'new-game');await key('ArrowUp');assert.equal(await p.evaluate(()=>document.activeElement.id),'start-story');
  console.log('OK setas no menu principal');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;server.kill();});

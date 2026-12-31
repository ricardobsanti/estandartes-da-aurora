// Do Pátio ao Labirinto: aba V das Expedições, escolha dos quatro no Ninho, filme de abertura uma vez só e entrada com os quatro companheiros.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4236',server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'}),U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1',OUT=process.env.SHOTS;
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const c=await browser.newContext({viewport:{width:1366,height:768}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  const foto=n=>OUT?p.screenshot({path:`${OUT}/${n}.png`}):0,le=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  await p.addInitScript(KEY=>{if(localStorage.getItem(KEY))return;localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem(KEY,JSON.stringify({version:1,revision:9,prologue:true,mantle:true,petsMet:true,completed:['archive','glasshouse','forest','mountain'],pets:['emberling','fuligem','nivea','espira','brisa','rajada','seixo','musgo'],companion:'nivea'}));},KEY);
  await p.goto(U+'/#retorno');await p.waitForFunction(()=>window.AuroraFilme);await p.waitForTimeout(900);
  const estacao=id=>p.evaluate(id=>document.querySelector(`[data-station="${id}"]:not(#station-veil)`).click(),id);
  await estacao('nest');await p.waitForSelector('.nest-lab');await foto('ninho');
  assert.equal(await p.locator('.sv-tag.is-lab').count(),4);
  await p.locator('.sv-opt',{hasText:'Fuligem'}).click();await p.locator('.nest-lab').click();await p.waitForTimeout(300);assert.equal((await le()).equipe.fire,'fuligem');await foto('ninho2');
  await p.keyboard.press('Escape');await p.waitForTimeout(700);await estacao('gate');await p.waitForTimeout(1200);await foto('livro');
  await p.locator('.pb-tab').nth(4).click();await p.waitForTimeout(1300);await foto('livro5');
  await p.locator('[data-hub-action="travel"]').first().click();
  await p.waitForFunction(()=>AuroraFilme.running,null,{timeout:6000});await p.waitForFunction(()=>document.querySelector('.filme video').currentTime>1.5,null,{timeout:15000});await foto('filme');
  await p.evaluate(()=>{document.querySelector('.filme video').currentTime=88;});await p.waitForTimeout(4200);await foto('filme-titulo');
  await p.keyboard.down('Enter');await p.waitForTimeout(1300);await p.keyboard.up('Enter');
  await p.waitForURL(/isometrico\/sala/,{timeout:15000});await p.waitForFunction(()=>document.querySelector('#play:enabled')||window.auroraDungeon?.running,null,{timeout:20000});if(!await p.evaluate(()=>window.auroraDungeon?.running))await p.locator('#play:enabled').click();await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:20000});await p.waitForTimeout(1800);await foto('entrada');
  const w=await p.evaluate(()=>{const w=auroraDungeon.world;return{id:w.floor.id,label:w.floor.label,quem:JSON.stringify(w.equipe)};});console.log(w);
  assert.equal(w.id,'lab');assert.equal((await le()).labAberto,true);assert.deepEqual(errors,[]);
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exit(1);});

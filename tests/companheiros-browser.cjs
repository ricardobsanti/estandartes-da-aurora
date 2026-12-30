// Primeira volta ao Pátio depois do Arquivo: o filme dos oito companheiros toca uma vez, o Ninho abre com os oito,
// e na próxima visita nada se repete. Também confere som, legenda e o título no último plano.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4231',out='art/companion-browser';fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'}),U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1';
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await p.addInitScript(KEY=>{if(localStorage.getItem(KEY))return;localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem(KEY,JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive']}));},KEY);
  await p.goto(U+'/#patio');await p.waitForFunction(()=>window.AuroraFilme?.running,null,{timeout:15000});
  const v='.chapter-cine.filme video';await p.waitForFunction(v=>document.querySelector(v).currentTime>2,v,{timeout:20000});
  assert.match(await p.locator('.filme .cine-subtitle').innerText(),/o ovo trazido do Arquivo/);await p.screenshot({path:out+'/10-filme.png'});
  const vai=async t=>{await p.evaluate(([v,t])=>{document.querySelector(v).currentTime=t;},[v,t]);await p.waitForTimeout(700);};
  await vai(25.6);assert.match(await p.locator('.filme .cine-subtitle').innerText(),/Fagulha e Fuligem/);await p.screenshot({path:out+'/11-fogo.png'});
  await vai(101.4);await p.waitForTimeout(1500);assert.ok(await p.locator('.filme .cine-title').evaluate(e=>e.classList.contains('is-on')));await p.screenshot({path:out+'/12-titulo.png'});
  await vai(108.6);await p.waitForSelector('.sv-list.is-grid',{timeout:8000});assert.equal(await p.locator('.sv-opt').count(),8);
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).petsMet,KEY),true);await p.waitForTimeout(400);await p.screenshot({path:out+'/13-ninho.png'});
  await p.reload();await p.waitForTimeout(3500);assert.equal(await p.evaluate(()=>AuroraFilme.running),false,'o filme não se repete');
  assert.deepEqual(errors,[]);console.log('OK primeira volta: filme, legendas, título, Ninho com os oito; depois não repete');
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exit(1);});

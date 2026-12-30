// O filme dos oito companheiros nunca se perde: clicar no Ninho logo na volta toca na hora; com outra estação aberta, ele espera;
// e, se o vídeo não carregar, o Ninho abre com os oito e o filme continua por ver.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4232',server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'}),U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1';
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--autoplay-policy=no-user-gesture-required']});
 const abre=async()=>{const c=await browser.newContext({viewport:{width:1366,height:768}}),p=await c.newPage();
  await p.addInitScript(KEY=>{if(localStorage.getItem(KEY))return;localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem(KEY,JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive']}));},KEY);return p;};
 const met=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).petsMet,KEY),run=p=>p.evaluate(()=>AuroraFilme.running),botao=(p,id)=>p.evaluate(id=>document.querySelector(`[data-station="${id}"]:not(#station-veil)`).click(),id);
 try{
  let p=await abre();await p.goto(U+'/#retorno');await p.waitForFunction(()=>window.AuroraFilme);await botao(p,'nest');
  await p.waitForFunction(()=>AuroraFilme.running,null,{timeout:1500});await p.waitForFunction(()=>document.querySelector('.filme video').currentTime>1,null,{timeout:15000});console.log('OK clicar no Ninho antes da hora toca o filme');
  await p.keyboard.down('Enter');await p.waitForTimeout(1300);await p.keyboard.up('Enter');await p.waitForSelector('.sv-list.is-grid',{timeout:8000});assert.equal(await p.locator('.sv-opt').count(),8);assert.equal(await met(p),true);console.log('OK pular leva ao Ninho com os oito');
  p=await abre();await p.goto(U+'/#retorno');await p.waitForFunction(()=>window.AuroraFilme);await botao(p,'forge');await p.waitForTimeout(3600);assert.equal(await run(p),false);await p.keyboard.press('Escape');await p.waitForFunction(()=>AuroraFilme.running,null,{timeout:4000});console.log('OK com a forja aberta, espera fechar');
  p=await abre();await p.route('**/companheiros.mp4*',r=>r.abort());await p.goto(U+'/#retorno');await p.waitForSelector('.sv-list.is-grid',{timeout:9000});assert.equal(await p.locator('.sv-opt').count(),8);assert.notEqual(await met(p),true);
  await p.unroute('**/companheiros.mp4*');await p.reload();await p.waitForFunction(()=>AuroraFilme.running,null,{timeout:6000});console.log('OK vídeo que não carregou volta a ser oferecido');
 }finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);server.kill();process.exit(1);});

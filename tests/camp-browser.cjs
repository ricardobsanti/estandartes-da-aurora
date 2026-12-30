// O acampamento no navegador (0.59): a planetinha dos capítulos II e III, a cozinha, a forja, a fogueira e o frasco, com teclas de verdade.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const PORT='4229',out='art/acampamento';fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j);});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{for(const proto of ['acampamento','estufa']){
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await p.addInitScript(()=>localStorage.setItem('estandartes-som','0'));
  await p.goto('http://127.0.0.1:'+PORT+'/isometrico/sala.html?prototipo='+proto);await p.locator('#play:enabled').click();
  await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});await p.waitForTimeout(900);
  const nasce=await p.evaluate(()=>{const {hero:h,room:r}=auroraDungeon.world;return{ilha:!!r.ilha,livre:!AuroraDungeon.blockedLocal(r,h.x,h.y,6,false),inimigos:auroraDungeon.world.enemies.length,x:h.x,y:h.y};});
  assert.ok(nasce.ilha&&nasce.livre);assert.equal(nasce.inimigos,0);
  await p.keyboard.down('KeyS');await p.keyboard.down('KeyA');await p.waitForTimeout(500);await p.keyboard.up('KeyS');await p.keyboard.up('KeyA');
  assert.ok(await p.evaluate(n=>Math.hypot(auroraDungeon.world.hero.x-n.x,auroraDungeon.world.hero.y-n.y),nasce)>25,'a Aurora anda desde a ponte');await p.screenshot({path:out+'/'+proto+'-1-planeta.png'});
  const est=()=>p.evaluate(()=>{const w=auroraDungeon.world,n=i=>SanctuaryBag.count(w.bag,i);return{energia:w.hero.energy,vida:w.hero.hp,ouro:w.bag.gold,sap:n('sap'),ember:n('ember'),ore:n('ore'),frasco:n('energyPotion'),nivel:w.gear?.[w.bag.equipment.weapon]?.rank||0,anda:auroraDungeon.running};});
  const vai=async(x,y)=>{await p.evaluate(([x,y])=>{Object.assign(auroraDungeon.world.hero,{x,y,state:'move'});auroraDungeon.world.roomBanner=null;},[x,y]);await p.waitForTimeout(250);};
  await p.evaluate(()=>{const w=auroraDungeon.world;w.bag.gold=30;for(const [i,n]of[['sap',4],['ember',1],['ore',5]])SanctuaryBag.add(w.bag,i,n);w.hero.energy=20;w.hero.hp=30;});
  // Cozinha
  await vai(...(proto==='acampamento'?[238,300]:[142,268]));let a=await est();await p.keyboard.press('KeyF');await p.waitForTimeout(400);await p.screenshot({path:out+'/'+proto+'-2-cozinha.png'});
  const texto=await p.evaluate(()=>document.body.innerText);assert.ok(!/undefined|NaN|null/.test(texto),'nada quebrado no caderno');
  await p.keyboard.press('Enter');await p.waitForTimeout(300);let d=await est();assert.equal(d.frasco,a.frasco+1);assert.equal(d.sap,a.sap-2);assert.equal(d.ember,a.ember-1);
  await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.screenshot({path:out+'/'+proto+'-3-falta.png'});assert.equal((await est()).sap,d.sap,'sem brasa, nada se gasta');await p.keyboard.press('Escape');await p.waitForTimeout(400);
  await p.keyboard.press('KeyC');await p.waitForTimeout(1200);d=await est();assert.equal(d.frasco,a.frasco);assert.ok(d.energia>=70,'bebeu: '+d.energia);
  // Forja
  await vai(236,176);a=await est();await p.keyboard.press('KeyF');await p.waitForTimeout(400);await p.screenshot({path:out+'/'+proto+'-4-forja.png'});await p.keyboard.press('Enter');await p.waitForTimeout(300);d=await est();await p.screenshot({path:out+'/'+proto+'-5-forjada.png'});
  assert.equal(d.nivel,a.nivel+1);assert.ok(d.ouro<a.ouro&&d.ore<a.ore);assert.ok(!/undefined|NaN/.test(await p.evaluate(()=>document.body.innerText)));await p.keyboard.press('Escape');await p.waitForTimeout(400);
  // Fogueira: uma vez só
  await vai(204,246);await p.keyboard.press('KeyF');await p.waitForTimeout(500);d=await est();assert.ok(d.vida>30,'descansou: '+d.vida);await p.screenshot({path:out+'/'+proto+'-6-fogueira.png'});
  await p.keyboard.press('KeyI');await p.waitForTimeout(500);await p.screenshot({path:out+'/'+proto+'-7-bolsa.png'});
  assert.deepEqual(errors,[]);await p.close();console.log('OK '+proto+': nasce livre, cozinha, bebe, forja e descansa');
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.kill());

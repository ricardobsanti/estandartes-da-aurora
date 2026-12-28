// Companheiro no navegador. Uso: node tests/companion-browser.cjs [ninho|luta] (sem nome, as duas partes ao
// mesmo tempo). Na Incubadora, só com o controle, a Aurora escolhe elemento e companheiro e o ovo desperta;
// na expedição ele a segue como fada, e na batalha por turnos assume a forma, tem a própria vez e, com o
// Laço cheio, faz o golpe conjunto.
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const part=process.argv[2];
if(!part){for(const id of ['ninho','luta'])fork(__filename,[id]).on('exit',c=>{if(c)process.exitCode=1;});return;}
const PORT=part==='ninho'?'4224':'4225',out='art/companion-browser';fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'}),U='http://127.0.0.1:'+PORT,KEY='estandartes-kalandra:v1';
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await p.addInitScript(KEY=>{window.testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]});
   if(localStorage.getItem('estandartes-som'))return;localStorage.setItem('estandartes-som','0');
   localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
   localStorage.setItem(KEY,JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive']}));},KEY);
  if(part==='ninho'){
   await p.goto(U+'/#patio');await p.waitForTimeout(1200);
   await p.evaluate(()=>{window.testPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],timestamp:1,buttons:Array.from({length:17},()=>({pressed:false,value:0}))};});
   await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('[data-station=nest]').click());await p.waitForSelector('.sv-list.is-grid');await p.waitForTimeout(400);
   const press=async i=>{for(const on of [true,false]){await p.evaluate(([i,on])=>{testPad.buttons[i]={pressed:on,value:+on};testPad.timestamp++;},[i,on]);await p.waitForTimeout(120);}};
   const focus=()=>p.evaluate(()=>{const d=document.activeElement.dataset;return d.opt||d.hubAction||'';}),save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
   // Uma lista e um cursor: o item em foco é o escolhido, e o detalhe e o botão são sempre os dele.
   assert.equal(await focus(),'emberling','a escolha começa no primeiro companheiro que ainda não nasceu');
   await press(13);assert.equal(await focus(),'nivea');assert.equal(await p.locator('.sv-opt[aria-checked=true]').count(),1);
   await p.screenshot({path:out+'/01-escolha.png'});
   await press(15);assert.equal(await focus(),'espira');const act=()=>p.locator('[data-hub-action=incubate]').innerText();
   assert.match(await act(),/Despertar Espira/);await press(0);assert.match(await act(),/Confirmar/,'um A apressado não decide quem nasce');assert.ok(!(await save()).incubating);
   await press(14);await press(15);assert.match(await act(),/Despertar Espira/,'mudar de opção cancela');await press(0);await press(0);
   const s=await save();assert.equal(s.incubating.kind,'espira');assert.ok(s.incubating.readyAt-Date.now()<46000);
   await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.incubating.readyAt=1;localStorage.setItem(k,JSON.stringify(s));},KEY);
   await p.locator('[data-hub-action=hatch][aria-disabled=false]').waitFor({timeout:4000});assert.equal(await focus(),'egg','o cursor continua no ovo quando ele fica pronto');await press(0);await p.waitForTimeout(900);
   const e=await save();assert.ok(!e.incubating);assert.ok(JSON.stringify(e.pets).includes('espira'));
   await p.screenshot({path:out+'/02-despertou.png'});
   console.log('OK Incubadora inteira no controle: elemento, companheiro, incubação e despertar');
   // Celular em pé e deitado: a escolha cabe na largura e o botão é alcançável.
   for(const [w,h] of [[390,844],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`sem rolagem lateral em ${w}×${h}`);}
  }else{
   await p.goto(U+'/isometrico/sala.html?prototipo=salao&pet=nivea');await p.locator('#play:enabled').click();
   await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});await p.waitForTimeout(900);
   const roam=await p.evaluate(()=>{const w=auroraDungeon.world;return{fairy:w.pet.fairy,hp:w.enemies.map(e=>e.hp/e.maxHp),battle:!!w.battle};});
   assert.equal(roam.fairy,true);assert.ok(roam.hp.every(v=>v===1));assert.equal(roam.battle,false);
   await p.evaluate(()=>{const w=auroraDungeon.world,f=w.room.miniboss.focus;w.enemies=w.enemies.filter(e=>AuroraTurnBattle.isBoss(e.type));Object.assign(w.hero,{x:f[0]-70,y:f[1]+40});});
   await p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:20000});await p.waitForTimeout(300);
   const text=()=>p.evaluate(()=>({menu:document.querySelector('#turnBattle .tb-commands').innerText,order:document.querySelector('#turnBattle .tb-order').innerText,bond:auroraDungeon.world.battle.bond,who:auroraDungeon.world.battle.who,hp:auroraDungeon.world.battle.boss.e.hp}));
   let t=await text();assert.equal(t.who,'hero');assert.match(t.order,/Nívea/);assert.match(t.menu,/Golpe conjunto/);assert.equal(t.bond,0);
   const turn=()=>p.waitForFunction(()=>auroraDungeon.world.battle.phase==='command'&&!auroraDungeon.world.battle.act,null,{timeout:15000});
   await p.keyboard.press('Enter');await p.waitForTimeout(120);await p.keyboard.press('Enter');await p.waitForTimeout(300);await turn();await p.waitForTimeout(200);
   t=await text();assert.equal(t.who,'pet');assert.match(t.menu,/Nívea/i);assert.match(t.menu,/Mordida Gélida/);
   await p.screenshot({path:out+'/03-vez-da-nivea.png'});
   for(const [w,h] of [[360,740],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);
    const r=await p.evaluate(()=>{const q=s=>document.querySelector('#turnBattle '+s).getBoundingClientRect(),m=q('.tb-commands'),o=q('.tb-order');return{left:m.left,clear:m.right<=o.left+1||m.top>=o.bottom};});
    await p.screenshot({path:`${out}/04-${w}.png`});assert.ok(r.left>=0&&r.clear,`comandos e ordem sem se cobrir em ${w}×${h}: ${JSON.stringify(r)}`);}
   await p.setViewportSize({width:1366,height:768});
   const before=t.hp;await p.keyboard.press('Enter');await p.waitForTimeout(120);await p.evaluate(()=>{const T=AuroraTurnBattle,w=auroraDungeon.world,b=w.battle;if(b.menu.level==='target')T.choose(w,'target',T.targets(b).indexOf(b.boss));});
   await p.waitForTimeout(300);await turn();t=await text();assert.ok(t.hp<before,'o golpe da Nívea fere');assert.ok(t.bond>0,'e enche o Laço');
   console.log('OK fada na sala; na luta, vez própria na ordem e golpe do elemento');
   await p.evaluate(()=>{const b=auroraDungeon.world.battle;b.who='hero';b.bond=100;b.menu.level='root';b.menu.index=4;for(const f of b.foes)f.wait=9;});await p.waitForTimeout(150);
   const hp=(await text()).hp;await p.keyboard.press('Enter');await p.waitForTimeout(1300);await p.screenshot({path:out+'/05-conjunto.png'});await turn();t=await text();
   assert.ok(t.hp<hp,'a Maré Glacial fere');assert.ok(t.bond<100,'o Laço foi gasto');
   console.log('OK com o Laço cheio, o golpe conjunto sai e gasta o Laço');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

// Batalha por turnos no navegador. Uso: node tests/turn-battle-browser.cjs [ermitao|moreia|ceifeira|caracol|cavaleiro|urutau|fornalha|sineiro|carneiro|aranha|monge] (sem nome, todas,
// uma de cada vez: juntas, disputam o processador e a medida de fluidez deixa de valer). O mini-chefe desperta quando a Aurora chega à arena, a câmera
// se aproxima, o painel do caderno aparece ao lado dela, o teclado navega e, apertando Enter no instante
// dos golpes, a Aurora vence; depois a exploração volta com o HUD de sempre.
const WHO={ermitao:{page:'salao',from:{x:740,y:330},key:'KeyD',foes:['ermitao','cascudo','cascudo']},moreia:{page:'cisterna',from:{x:262,y:512},key:'KeyS',foes:['moreia','mariposa','mariposa']},ceifeira:{page:'orquidario',from:{x:790,y:300},key:'KeyD',foes:['ceifeira','espinheiro','esporeira']},caracol:{page:'adega',from:{x:596,y:300},key:'KeyS',foes:['caracol','caramujo','caramujo']},cavaleiro:{page:'guarda',from:{x:436,y:196},key:'KeyA',foes:['cavaleiro','escudeiro','escudeiro']},urutau:{page:'clareira',from:{x:752,y:330},key:'KeyD',foes:['urutau','ourico','ourico']},fornalha:{page:'carvoaria',from:{x:250,y:530},key:'KeyD',foes:['fornalha','fagulha','fagulha']},sineiro:{page:'aldeia',from:{x:150,y:560},key:'KeyD',foes:['sineiro','cincerro','cincerro']},carneiro:{page:'vila',from:{x:330,y:366},key:'KeyD',foes:['carneiro','boneco','apagavelas']},aranha:{page:'ninho',from:{x:704,y:336},key:'KeyD',foes:['aranha','fiandeira','fiandeira']},monge:{page:'campanario',from:{x:590,y:302},key:'KeyD',foes:['monge','novico','badalo']},acendedor:{page:'labirinto&sala=largo',from:{x:404,y:356},key:'KeyD',foes:['acendedor','mariposaoca','mariposaoca']},tecela:{page:'labirinto&sala=tear',from:{x:396,y:300},key:'KeyD',foes:['tecela','fiandeira','fiandeira']}};
const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fork}=require('node:child_process');
const name=process.argv[2];
if(!name){const ids=Object.keys(WHO),next=()=>{const id=ids.shift();if(id)fork(__filename,[id]).on('exit',c=>{if(c)process.exitCode=1;next();});};next();return;}
const who=WHO[name],PORT={ermitao:'4194',moreia:'4195',ceifeira:'4196',caracol:'4197',cavaleiro:'4198',urutau:'4199',fornalha:'4200',sineiro:'4201',carneiro:'4202',aranha:'4203',monge:'4204',acendedor:'4205',tecela:'4206'}[name],out='art/turn-battle-'+name;fs.mkdirSync(out,{recursive:true});
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT},stdio:'pipe'});
const U='http://127.0.0.1:'+PORT;
(async()=>{
 await new Promise((r,j)=>{server.stdout.once('data',r);server.once('error',j)});
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
  await p.goto(U+'/isometrico/sala.html?prototipo='+who.page);await p.locator('#play:enabled').click();
  await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});await p.waitForTimeout(1500);
  // Antes de tudo, as teclas de verdade: a Aurora sai andando do lugar em que nasceu.
  const spot=()=>p.evaluate(()=>({x:auroraDungeon.world.hero.x,y:auroraDungeon.world.hero.y})),born=await spot();
  const inward=await p.evaluate(()=>{const {hero:h,room:r}=auroraDungeon.world,D=AuroraDungeon.DOOR,d=Object.keys(r.doors).filter(d=>r.doors[d]).sort((a,b)=>Math.hypot(D[a].x-h.x,D[a].y-h.y)-Math.hypot(D[b].x-h.x,D[b].y-h.y))[0];return{w:['KeyD','KeyS'],n:['KeyA','KeyS'],e:['KeyA','KeyW'],s:['KeyD','KeyW']}[d];});
  for(const k of inward)await p.keyboard.down(k);await p.waitForTimeout(500);for(const k of inward)await p.keyboard.up(k);
  const moved=await spot(),walked=Math.hypot(moved.x-born.x,moved.y-born.y);
  assert.ok(walked>25,'a Aurora anda desde a entrada: '+walked);
  // Só o mini-chefe na sala; a Aurora chega andando à arena.
  await p.evaluate(([name,from])=>{const w=auroraDungeon.world;w.enemies=w.enemies.filter(e=>e.type===name);Object.assign(w.hero,from);},[name,who.from]);
  assert.equal(await p.evaluate(name=>auroraDungeon.world.enemies.find(e=>e.type===name).state,name),'sleep');
  await p.keyboard.down(who.key);await p.waitForFunction(()=>!!auroraDungeon.world.battle,null,{timeout:8000});await p.keyboard.up(who.key);
  await p.waitForFunction(()=>auroraDungeon.world.battle?.phase==='command',null,{timeout:6000});await p.waitForTimeout(300);
  const look=await p.evaluate(()=>{const w=auroraDungeon.world,cam=AuroraIso.lastCamera,v=auroraDungeon.view,h=w.hero,q=AuroraIso.screenPoint(h.x,h.y,0);
   const x=(cam.x+(q.x-cam.x)*cam.zoom)/v.w,box=document.querySelector('#turnBattle .tb-commands').getBoundingClientRect(),stage=document.getElementById('stage').getBoundingClientRect();
   return{zoom:cam.zoom,heroX:x,panelRight:(box.right-stage.left)/stage.width,open:document.querySelector('#turnBattle .tb-commands.open')!==null,
    foes:w.battle.foes.map(f=>f.type),hud:getComputedStyle(document.getElementById('roomStudyBar')).visibility,body:document.body.classList.contains('in-battle')};});
  assert.ok(look.zoom>1.3,'câmera se aproximou: '+look.zoom);assert.ok(look.open,'comandos abertos');
  assert.ok(look.panelRight<look.heroX&&look.heroX-look.panelRight<.12,'painel logo à esquerda da Aurora: '+JSON.stringify(look));
  assert.deepEqual(look.foes,who.foes);assert.equal(look.hud,'hidden');assert.ok(look.body);
  await p.screenshot({path:out+'/01-comandos.png'});
  console.log('OK a luta começa na arena, câmera próxima e comandos ao lado da Aurora');
  // Teclado: setas mudam o item, Enter abre o alvo, Backspace volta.
  const on=()=>p.evaluate(()=>[...document.querySelectorAll('#turnBattle .tb-commands button')].findIndex(b=>b.classList.contains('on')));
  await p.keyboard.press('ArrowDown');await p.waitForTimeout(80);assert.equal(await on(),1);
  await p.keyboard.press('ArrowUp');await p.waitForTimeout(80);assert.equal(await on(),0);
  await p.keyboard.press('Enter');await p.waitForTimeout(80);
  assert.equal(await p.evaluate(()=>auroraDungeon.world.battle.menu.level),'target');
  await p.keyboard.press('Backspace');await p.waitForTimeout(80);
  assert.equal(await p.evaluate(()=>auroraDungeon.world.battle.menu.level),'root');
  console.log('OK setas, Enter e Backspace navegam pelos comandos');
  // Robô dentro da página: escolhe Atacar no mini-chefe e aperta Enter perto de cada impacto (teclas reais).
  // O chefe começa ferido para a luta caber em meio minuto, ainda com o golpe em preparo e as travas.
  // O robô só ataca (não bebe tônico nem usa técnica): ganha vida de sobra, porque aqui se testa o percurso da luta.
  await p.evaluate(()=>{const h=auroraDungeon.world.hero;h.hp=h.maxHp=400;for(const f of auroraDungeon.world.battle.foes)f.e.hp=Math.round(f.e.hp*(f.def.boss?.42:.6));
   const key=(code,type)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
   const tap=code=>{key(code,'keydown');setTimeout(()=>key(code,'keyup'),30);};
   window.__frames=[];let last=performance.now(),cool=0;
   const loop=()=>{const now=performance.now();window.__frames.push(now-last);last=now;
    const b=auroraDungeon.world.battle;
    if(b&&now>cool){
     const fio=b.fios?.L[0]?.el,eq=auroraDungeon.world.equipe;if(b.phase==='command'&&fio&&eq&&auroraDungeon.world.pet.element!==fio){AuroraTurnBattle.trocaPet(auroraDungeon.world,eq[fio]);cool=now+120;} // diante dos fios da Tecelã, chama o elemento da vez
     else if(b.phase==='command'){cool=now+240;
      if(b.menu.level==='root'){const pet=b.who==='pet',i=pet?0:(c=>c.root.findIndex(r=>r.ok&&(!['skills','items'].includes(r.id)||c[r.id].some(q=>q.ok))))(AuroraTurnBattle.commands(auroraDungeon.world));if((pet?b.menu.pet:b.menu.index)!==i)tap('ArrowUp');else tap('Enter');}
      else if(['skills','items'].includes(b.menu.level)){const i=AuroraTurnBattle.commands(auroraDungeon.world)[b.menu.level].findIndex(r=>r.ok);if(i<0)tap('Backspace');else if(b.menu.sub!==i)tap('ArrowDown');else tap('Enter');}
      else if(b.menu.level==='target'){const list=AuroraTurnBattle.targets(b),i=list.indexOf(b.boss.dead?list[0]:b.boss);if(i>=0&&b.menu.target!==i)tap('ArrowRight');else tap('Enter');}
      else tap('Backspace');}
     else if(b.act){const s=b.act.strikes.find(s=>!s.done&&!s.timed&&!s.early);if(s&&b.act.t>s.at-.06&&b.act.t<s.at){tap('Enter');cool=now+120;}}
    }
    if(auroraDungeon.world.battle)requestAnimationFrame(loop);};
   requestAnimationFrame(loop);});
  let shot=false;
  for(let i=0;i<1200;i++){
   await p.waitForTimeout(250);
   const st=await p.evaluate(()=>{const b=auroraDungeon.world.battle;return b?{phase:b.phase,cast:!!b.boss.cast}:null;});
   if(!st)break;
   assert.notEqual(st.phase,'defeat','a Aurora caiu na luta');
   if(st.cast&&!shot){shot=true;await p.screenshot({path:out+'/02-travas.png'});}
   if(st.phase==='victory'){await p.waitForTimeout(400);await p.screenshot({path:out+'/03-vitoria.png'});await p.waitForTimeout(1500);}
  }
  await p.waitForFunction(()=>!auroraDungeon.world.battle,null,{timeout:20000});await p.waitForTimeout(900);
  const end=await p.evaluate(name=>{const w=auroraDungeon.world,f=window.__frames.slice(30).sort((a,b)=>a-b);
   return{hp:w.hero.hp,done:w.room.minibossDone,boss:w.enemies.some(e=>e.type===name),coins:w.loot.filter(l=>l.id==='coin').length,
    p95:f[Math.floor(f.length*.95)],body:document.body.classList.contains('in-battle'),hud:getComputedStyle(document.getElementById('roomStudyBar')).visibility,
    panel:document.getElementById('turnBattle').hidden,zoom:AuroraIso.lastCamera.zoom};},name);
  assert.ok(end.done&&!end.boss&&end.hp>0,JSON.stringify(end));assert.ok(end.coins>0,'moedas da vitória');
  assert.equal(end.body,false);assert.equal(end.hud,'visible');assert.equal(end.panel,true);assert.equal(end.zoom,1);
  assert.ok(end.p95<40,'quadros fluidos na luta: p95 '+end.p95);
  await p.screenshot({path:out+'/04-depois.png'});
  console.log('OK jogando no tempo a Aurora vence e a exploração volta (p95 '+end.p95.toFixed(1)+' ms) · '+name);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

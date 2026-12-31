// Batalha por turnos do mini-chefe (0.49): gatilho na arena, espera dos inimigos, golpes e defesas
// no tempo, travas por tipo de dano, lumes, vitória e derrota.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const TB=require('../dist/isometrico/turn-battle.js'),T=require('../dist/masmorra/tuning.js');
const Bag=require('../dist/santuario/bag.js');
const DT=1/60,none={};

function hall(){const w=C.createWorld(7);w.prototype='salao';M.prepare(w);return w;}
function atArena(w){const boss=w.enemies.find(e=>e.type==='ermitao');Object.assign(w.hero,{x:boss.x-90,y:boss.y+90,state:'move'});return boss;}
function battle(){const w=hall();atArena(w);w.events=[];assert.ok(TB.check(w));return w;}
function run(w,input,n=1){for(let i=0;i<n;i++)TB.step(w,typeof input==='function'?input(w):input,DT);}
function untilPhase(w,phase,input=none,max=1200){for(let i=0;i<max&&w.battle&&w.battle.phase!==phase;i++)TB.step(w,typeof input==='function'?input(w):input,DT);return w.battle?.phase;}
// Jogador que acerta o tempo: aperta perto do impacto do próximo golpe aberto.
const sharp=w=>{const a=w.battle?.act;if(!a)return none;const s=a.strikes.find(s=>!s.done&&!s.timed&&!s.early);return s&&Math.abs(a.t+DT-s.at)<DT*.6?{press:true}:none;};
// Escolhe Atacar no primeiro inimigo da lista (ou repete a escolha) e joga no tempo.
function attacker(target){return w=>{const b=w.battle;if(!b)return none;
  if(b.phase==='command'){if(b.menu.level==='root'){b.menu.index=0;return{confirm:true};}
    if(b.menu.level==='target'){const list=TB.targets(b);b.menu.target=Math.max(0,list.findIndex(f=>f.type===(target||f.type)));return{confirm:true};}
    return{back:true};}
  return sharp(w);};}

test('arena: o Ermitão dorme no salão e a luta começa quando a Aurora chega perto',()=>{
 const w=hall(),boss=w.enemies.find(e=>e.type==='ermitao');
 assert.ok(boss&&w.room.miniboss,'Ermitão e arena no salão');
 C.step(w,{move:{x:0,y:0}},DT);assert.equal(boss.state,'sleep');
 const before=boss.hp;C.damageEnemy(w,boss,40,10,{x:1,y:0});assert.equal(boss.hp,before,'golpe de exploração não fere');assert.ok(boss.provoked);
 boss.provoked=false;w.events=[];
 assert.equal(TB.check(w),false,'longe da arena não começa');
 atArena(w);assert.equal(TB.check(w),true);
 const b=w.battle;assert.equal(b.phase,'intro');assert.equal(b.foes.length,3);
 assert.deepEqual(b.foes.map(f=>f.type),['ermitao','cascudo','cascudo']);
 assert.ok(w.events.some(e=>e.type==='bossIntro'));
 assert.equal(untilPhase(w,'command'),'command');
 assert.ok(Math.hypot(w.hero.x-b.home.x,w.hero.y-b.home.y)<1,'Aurora no seu lugar');
 for(const f of b.foes)assert.ok(Math.hypot(f.e.x-f.home.x,f.e.y-f.home.y)<1,f.type+' no lugar');
 assert.ok(b.zoom>.9,'câmera se aproximou');
 // Ninguém sai da sala nem das bordas.
 const B=w.room.bounds;for(const p of [b.home,...b.foes.map(f=>f.home)])assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20,JSON.stringify(p));
});

test('tempo: dentro da janela acerta, um pouco antes perde a vez, muito antes é ignorado',()=>{
 const W=TB.WINDOW,mk=()=>({strikes:[{kind:'hit',at:1,done:false,timed:false,early:false}]});
 let a=mk();assert.equal(TB.press(a,1-W.hit.before+.01).result,'timed');
 a=mk();assert.equal(TB.press(a,1+W.hit.after-.01).result,'timed');
 a=mk();assert.equal(TB.press(a,1-W.hit.before-.05).result,'early');assert.equal(TB.press(a,1),null,'quem errou não tenta de novo');
 a=mk();assert.equal(TB.press(a,.3),null);assert.equal(TB.press(a,1).result,'timed');
 a=mk();assert.equal(TB.press(a,1.2),null,'depois da janela não conta');
});

test('turnos: cada ação da Aurora desconta a espera; quem chega a zero age e volta à espera',()=>{
 const w=battle();untilPhase(w,'command');
 const b=w.battle,[boss,a1,a2]=b.foes,first=b.foes.map(f=>f.wait);
 assert.deepEqual(first,[2,2,3]);
 const play=attacker('cascudo');
 untilPhase(w,'act',play);untilPhase(w,'command',play);
 assert.equal(b.turn,1);assert.equal(boss.wait,1);assert.equal(a2.wait,2);
 untilPhase(w,'act',play);
 let acted=new Set();for(let i=0;i<1500&&b.phase!=='command';i++){TB.step(w,play(w),DT);if(b.act?.foe)acted.add(b.act.foe.type);}
 assert.ok(acted.has('ermitao'),'o Ermitão agiu ao chegar a zero');
 assert.equal(boss.wait,boss.def.speed,'volta à espera');
});

test('travas: golpe forte em preparo, travas que a Aurora consegue quebrar e interrupção',()=>{
 const w=battle();untilPhase(w,'command');
 const b=w.battle,boss=b.boss;
 w.hero.learnedSkills=[];
 const locks=TB.locksFor(w,['corte','brasa','gelo']);
 assert.deepEqual(locks.map(l=>l.type),['corte','luz','luz'],'sem técnicas, brasa e gelo viram luz');
 w.hero.learnedSkills=['whirlwind'];
 assert.deepEqual(TB.locksFor(w,['corte','brasa','gelo']).map(l=>l.type),['corte','brasa','luz']);
 w.hero.learnedSkills=[];
 // Próxima vez do Ermitão: a Chuva de Tomos.
 boss.step=2;boss.wait=1;
 const play=attacker('cascudo');
 untilPhase(w,'act',play);untilPhase(w,'command',play);
 assert.ok(boss.cast,'Ermitão em preparo');assert.equal(boss.cast.move,'tomos');
 assert.deepEqual(boss.cast.locks.map(l=>l.type),['corte','luz','corte']);
 // Atacar com um lume quebra corte, corte e luz: interrompe.
 b.lumes=1;b.boost=0;
 TB.step(w,{boost:true},DT);assert.equal(b.boost,1);
 const hit=attacker('ermitao');
 untilPhase(w,'act',hit);
 for(let i=0;i<600&&b.phase==='act';i++)TB.step(w,hit(w),DT);
 assert.equal(boss.cast,null,'golpe interrompido');
 assert.equal(b.stats.interrupts,1);assert.equal(boss.wait,boss.def.speed,'perde a vez: espera cheia mais um, já descontada a ação da Aurora');
});

test('lumes: o Atacar solta um lume; o reforço gasta lumes e não passa de três',()=>{
 const w=battle();untilPhase(w,'command');const b=w.battle;
 const play=attacker('cascudo');
 untilPhase(w,'act',play);untilPhase(w,'command',play);
 assert.equal(b.lumes,1);
 b.lumes=5;for(let i=0;i<3;i++)TB.step(w,{boost:true},DT);assert.equal(b.boost,3);
 TB.step(w,{boost:true},DT);assert.equal(b.boost,0,'quarto aperto volta a zero');
 TB.step(w,{boost:true},DT);
 untilPhase(w,'act',play);assert.equal(b.lumes,4);assert.equal(b.act.strikes.length,3,'reforço acrescenta o golpe de luz');
});

test('comandos: técnicas, itens e Alvorada só quando dá; o não vem com o motivo',()=>{
 const w=battle();untilPhase(w,'command');const b=w.battle;
 w.hero.learnedSkills=[];w.hero.energy=0;
 let c=TB.commands(w);
 assert.deepEqual(c.root.map(r=>[r.id,r.ok]),[['attack',true],['skills',false],['items',true],['dawn',false]]);
 b.menu.index=1;TB.step(w,{confirm:true},DT);assert.equal(b.menu.level,'root');assert.equal(b.denied.text,'Nenhuma técnica aprendida');
 b.menu.index=2;TB.step(w,{confirm:true},DT);assert.equal(b.menu.level,'items');
 TB.step(w,{confirm:true},DT);assert.equal(b.phase,'command','vida cheia: não bebe');assert.equal(b.denied.text,'Vida cheia');
 TB.step(w,{back:true},DT);assert.equal(b.menu.level,'root');
 w.hero.hp=40;const tonics=Bag.count(w.bag,'tonic');
 b.menu.index=2;TB.step(w,{confirm:true},DT);TB.step(w,{confirm:true},DT);assert.equal(b.phase,'act');
 untilPhase(w,'command',sharp);assert.equal(w.hero.hp>=40+T.hero.potion.heal-30,true);assert.equal(Bag.count(w.bag,'tonic'),tonics-1);
 w.hero.energy=T.special.max;c=TB.commands(w);assert.equal(c.root[3].ok,true);
 w.hero.learnedSkills=['frost'];w.hero.energy=30;c=TB.commands(w);assert.deepEqual(c.skills.map(s=>[s.id,s.ok,s.target]),[['frost',true,'one']]);
});

test('vitória: jogando no tempo a Aurora vence; o Ermitão some e a sala lembra',()=>{
 const w=battle(),room=w.room;
 // Só atacar já não basta (0.57): é preciso beber o tônico na hora certa e gastar a Alvorada.
 const strike=attacker(),play=w=>{const b=w.battle;
  if(b?.phase==='command'&&b.menu.level==='root'){const root=TB.commands(w).root,want=w.hero.energy>=T.special.max?'dawn':w.hero.hp<w.hero.maxHp*.5&&Bag.count(w.bag,'tonic')?'items':'attack';
   b.menu.index=root.findIndex(r=>r.id===want);return{confirm:true};}
  return b?.menu.level==='items'?{confirm:true}:strike(w);};let guard=0;
 while(w.battle&&guard++<60*240)TB.step(w,play(w),DT);
 assert.equal(w.battle,null,'batalha terminou');assert.ok(w.hero.hp>0,'Aurora viva');
 assert.ok(room.minibossDone);assert.ok(!room.spawns.some(s=>s.type==='ermitao'));
 assert.ok(!w.enemies.some(e=>e.battle),'ninguém da luta ficou no mapa');
 assert.equal(w.hero.state,'move');assert.ok(w.loot.some(l=>l.id==='coin'),'moedas da vitória');
 assert.equal(TB.check(w),false,'não recomeça');
});

test('derrota: sem defender e sem vida, a Aurora cai e a queda segue até o resumo',()=>{
 const w=battle();untilPhase(w,'command');const b=w.battle;
 w.hero.hp=6;b.boss.wait=1;
 const lazy=w2=>{const bb=w2.battle;if(bb.phase==='command'){if(bb.menu.level==='root'){bb.menu.index=0;return{confirm:true};}return{confirm:true};}return none;};
 const events=[];for(let i=0;i<60*20&&b.phase!=='defeat';i++){TB.step(w,lazy(w),DT);events.push(...w.events);}
 assert.equal(b.phase,'defeat');assert.equal(w.hero.state,'dead');assert.ok(events.some(e=>e.type==='heroDied'));
 for(let i=0;i<60*3;i++){TB.step(w,none,DT);events.push(...w.events);}
 assert.ok(w.hero.t>=T.hero.fall.summary,'tempo da queda corre');assert.ok(events.some(e=>e.type==='heroFade'));
});

test('fila de turnos: a ordem prevista é a que acontece, e inimigos iguais têm letra',()=>{
 const w=battle();untilPhase(w,'command');const b=w.battle;w.hero.hp=w.hero.maxHp=9999;for(const f of b.foes)f.e.hp=f.e.maxHp=9999;
 assert.deepEqual(b.foes.map(f=>f.tag),['Ermitão','Cascudo A','Cascudo B']);
 const name=a=>(a.who?a.who.tag:'Aurora')+(a.release?'!':''),plan=TB.forecast(b,22).map(name),real=[];
 assert.equal(plan[0],'Aurora');assert.ok(plan.includes('Ermitão!'),'a fila avisa quando a Chuva de Tomos sai');
 // Bebe tônicos: não mexe na espera nem nas travas de ninguém.
 let last=null;for(let i=0;i<60*200&&real.length<22;i++){
  if(b.act&&b.act!==last){last=b.act;const now=TB.forecast(b,1)[0];real.push(name(now));}
  if(b.phase==='command'){w.hero.hp=5000;w.bag&&Bag.count(w.bag,'tonic')<1&&Bag.add(w.bag,'tonic',1);b.menu.level==='items'?TB.step(w,{confirm:true},DT):(b.menu.index=2,TB.step(w,{confirm:true},DT));}
  else TB.step(w,none,DT);
 }
 assert.deepEqual(real,plan);
});

/* ---------- Capítulo I: Moreia-Lanterna e a saída trancada ---------- */
const Room=require('../dist/isometrico/cistern-room.js'),D=require('../dist/masmorra/dungeon.js'),Map2=require('../dist/isometrico/chapter-map.js');
const HOME={grove:'forest',hall:'archive',cistern:'archive',trellis:'glasshouse',vines:'glasshouse',antechamber:'glasshouse'};
function chapter(id,dir='s'){const w=C.createWorld(7);M.prepare(w,HOME[id]);const r=[...w.floor.rooms.values()].find(r=>r.id===id);C.enterRoom(w,r,dir);return w;}
function eelFight(){const w=chapter('cistern');Object.assign(w.hero,{x:300,y:560,state:'move',maxHp:9999,hp:9999});w.events=[];assert.ok(TB.check(w));untilPhase(w,'command');return w;}

test('cisterna: a Moreia dorme no poço, luta com duas mariposas e todos ficam dentro da sala',()=>{
 const w=eelFight(),b=w.battle,B=w.room.bounds;
 assert.deepEqual(b.foes.map(f=>f.type),['moreia','mariposa','mariposa']);assert.deepEqual(b.foes.map(f=>f.tag),['Moreia','Mariposa A','Mariposa B']);
 assert.ok(Math.hypot(b.boss.home.x-Room.WELL.x,b.boss.home.y-Room.WELL.y)<2,'o lugar dela é o centro do poço');
 assert.ok(Room.inBasin(b.home.x,b.home.y,8),'a Aurora luta dentro da bacia');
 for(const p of [b.home,...b.foes.map(f=>f.home)])assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20,JSON.stringify(p));
});
test('bote: a Moreia não sai do poço; o corpo passa por cima da mureta e alcança a Aurora no instante do golpe',()=>{
 const w=eelFight(),b=w.battle,f=b.boss,hp=w.hero.hp;f.wait=1;f.step=0;for(const o of b.foes)if(o!==f)o.wait=99;
 b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};
 const states=[];let hit=null;
 for(let i=0;i<600&&(b.phase!=='command'||!states.length);i++){TB.step(w,none,DT);if(b.phase!=='enemy')continue;const s=f.e.state;if(s!=='idle'&&states.at(-1)!==s)states.push(s);
  assert.ok(Math.hypot(f.e.x-Room.WELL.x,f.e.y-Room.WELL.y)<2,'a base do corpo fica no poço');
  if(hit===null&&w.hero.hp<hp)hit=f.e.t;}
 assert.deepEqual(states,['bote']);assert.ok(w.hero.hp<hp,'o bote fere');
 // A folha do desenho segue o mesmo compasso: a mordida cai no fim do lançamento.
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../dist/isometrico/turn-battle-art.js'),'utf8'),steps=JSON.parse(src.match(/steps:(\[\[.*?\]\]),/)[1].replace(/([\[,])\./g,'$10.'));
 const until=steps.slice(0,3).reduce((s,p)=>s+p[1],0);assert.ok(Math.abs(until-hit)<.06,'mordida em '+hit+', desenho em '+until);
});
test('saída das salas grandes: trancada até o mini-chefe cair, com aviso perto da porta',()=>{
 for(const [id,gate,dir]of [['hall','e','e'],['cistern','w','s'],['trellis','e','e'],['vines','s','e'],['antechamber','s','w']]){
  const w=chapter(id,dir),room=w.room,door=D.DOOR[gate],[dx,dy]={e:[-26,0],w:[26,0],s:[0,-26]}[gate];
  assert.equal(room.exitLocks[gate],true);assert.equal(D.blockedLocal(room,door.x-dx*.4,door.y-dy*.4,6,true),true,id+' bloqueada');
  Object.assign(w.hero,{x:door.x+dx,y:door.y+dy,state:'move'});assert.equal(require('../dist/isometrico/chapter.js').target(w).text,room.miniboss.warn);
  const boss=w.enemies.find(e=>TB.isBoss(e.type));Object.assign(w.hero,{x:boss.x-60,y:boss.y-60,maxHp:9999,hp:9999});w.events=[];assert.ok(TB.check(w));
  untilPhase(w,'command');for(const f of w.battle.foes)f.e.hp=1;
  for(let i=0;i<9000&&w.battle;i++)TB.step(w,attacker()(w),DT);
  assert.equal(w.battle,null,id+' venceu');assert.equal(room.exitLocks[gate],false);assert.equal(D.blockedLocal(room,door.x-dx*.4,door.y-dy*.4,6,true),false,id+' aberta');
  assert.ok(Map2.markers(room).some(m=>m.kind==='boss'&&m.done));
 }
});
test('salas grandes: dá para andar da entrada até a saída, o registro, a fonte e o baú',()=>{
 for(const [id,dir,exit]of [['hall','e',[1222,384]],['cistern','s',[58,984]],['trellis','e',[1102,300]],['trellis','e',[560,92]],['vines','e',[896,640]],['antechamber','w',[300,634]]]){
  const w=chapter(id,dir),from={x:w.hero.x,y:w.hero.y},goals=[exit,...w.room.props.filter(p=>p.record||p.healing||p.chest).map(p=>[p.x,p.y])];
  const seen=new Set([from.x+':'+from.y]),q=[from];for(let i=0;i<q.length;i++)for(const [dx,dy]of [[8,0],[-8,0],[0,8],[0,-8]]){const p={x:q[i].x+dx,y:q[i].y+dy},k=p.x+':'+p.y;if(seen.has(k)||D.blockedLocal(w.room,p.x,p.y,7,false))continue;seen.add(k);q.push(p);}
  for(const [x,y]of goals)assert.ok(q.some(p=>Math.hypot(p.x-x,p.y-y)<32),id+' '+x+','+y);
 }
});

/* ---------- Capítulo II: Orquídea Ceifeira ---------- */
const Palm=require('../dist/isometrico/palm-room.js'),BM=require('../dist/isometrico/boss-moves.js');
function reaperFight(){const w=chapter('trellis','e'),e=w.enemies.find(e=>e.type==='ceifeira');Object.assign(w.hero,{x:e.x-70,y:e.y+60,state:'move',maxHp:9999,hp:9999});w.events=[];assert.ok(TB.check(w));untilPhase(w,'command');return w;}
// Faz a Ceifeira usar o golpe agora (release: já saindo do preparo) e devolve o que aconteceu.
function strikeNow(w,move,release,locks=[]){const b=w.battle,f=b.boss;for(const o of b.foes)o.wait=99;
 f.def={...f.def,pattern:[move],fury:[move]};f.step=0;f.wait=1;f.cast=release?{move,turns:1,total:2,locks}:null;
 b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};const hp=w.hero.hp,seen={hits:0,lift:0,far:0,lost:0,before:f.e.hp},n=w.hero.hp;let last=n;
 for(let i=0;i<900;i++){TB.step(w,none,DT);if(w.hero.hp<last){seen.hits++;last=w.hero.hp;}seen.lift=Math.max(seen.lift,f.e.lift||0);seen.far=Math.max(seen.far,Math.hypot(f.e.x-f.home.x,f.e.y-f.home.y));if(b.phase==='command')break;}
 assert.equal(b.phase,'command',move+' termina');seen.lost=hp-w.hero.hp;assert.equal(f.e.lift,f.def.perch||0,'volta à altura de sempre');assert.ok(Math.hypot(f.e.x-f.home.x,f.e.y-f.home.y)<1,'volta ao lugar');return seen;}

test('orquidário: a Ceifeira dorme como as outras flores e luta com a guarda dos jardins',()=>{
 const w=reaperFight(),b=w.battle,B=w.room.bounds;
 assert.deepEqual(b.foes.map(f=>f.type),['ceifeira','espinheiro','esporeira']);assert.equal(b.title,'Orquídea Ceifeira');
 for(const p of [b.home,...b.foes.map(f=>f.home)]){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20,JSON.stringify(p));assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 // Vinte e duas flores no registro, contando os vasos; na rotunda, a que não é flor fica entre elas.
 assert.ok(w.room.props.filter(p=>p.kind==='hallOrchid').length>=7);
});
test('Ceifeira: cada golpe acerta nos instantes marcados, e ela sempre volta ao seu lugar',()=>{
 const w=reaperFight();
 for(const [move,hits,release] of [['tesoura',2],['salto',1],['florada',4,true]]){const s=strikeNow(w,move,release);assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  if(move==='salto')assert.ok(s.lift>300,'some pela cúpula');if(move!=='florada')assert.ok(s.far>60,'vai até a Aurora');}
});
test('Botão Dormente: devolve vida, menos a cada trava quebrada; quebrar todas interrompe',()=>{
 const heal=broken=>{const w=reaperFight(),f=w.battle.boss;f.e.hp=200;const locks=['corte','brasa','corte'].map((type,i)=>({type,broken:i<broken}));strikeNow(w,'broto',true,locks);return f.e.hp-200;};
 const full=heal(0),half=heal(2);assert.ok(full>60&&half>0&&half<full,full+' / '+half);
 const w=reaperFight(),b=w.battle,f=b.boss;f.e.hp=300;f.fury=true;f.step=0;f.wait=1;for(const o of b.foes)if(o!==f)o.wait=99;
 b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};TB.step(w,none,DT);untilPhase(w,'command');
 TB.step(w,none,DT);assert.equal(f.cast.move,'broto');assert.equal(f.e.state,'bud','fica fechada em botão');for(const l of f.cast.locks)l.type='corte';
 for(let i=0;i<1200&&f.cast;i++)TB.step(w,attacker('ceifeira')(w),DT);
 assert.equal(f.cast,null);assert.ok(f.e.hp<=300,'não recuperou vida');assert.ok(b.stats.interrupts>=1);
});

/* ---------- Capítulo II: Caracol-Vitral ---------- */
function snailFight(){const w=chapter('vines','e'),e=w.enemies.find(e=>e.type==='caracol');Object.assign(w.hero,{x:e.x-90,y:e.y+50,state:'move',maxHp:9999,hp:9999});w.events=[];assert.ok(TB.check(w));untilPhase(w,'command');return w;}
test('Galeria das Vinhas: o Caracol luta com dois caramujos, todos em lugar livre, e quem ficou de fora não aparece na cena',()=>{
 const w=snailFight(),b=w.battle,B=w.room.bounds;
 assert.deepEqual(b.foes.map(f=>f.tag),['Caracol','Caramujo A','Caramujo B']);assert.equal(b.title,'Caracol-Vitral');
 for(const p of [b.home,b.ally?.home,...b.foes.map(f=>f.home)].filter(Boolean)){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20,JSON.stringify(p));assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 const half=[640/2/1.35,360/2/1.35],cam=[(b.camera.x-b.camera.y)*2/3,(b.camera.x+b.camera.y)/3];
 for(const e of w.enemies.filter(e=>!b.foes.some(f=>f.e===e))){const dx=Math.abs((e.x-e.y)*2/3-cam[0]),dy=Math.abs((e.x+e.y)/3-cam[1]);assert.ok(dx>half[0]-8||dy>half[1]-8,e.type+' fora do quadro');}
 for(const s of w.room.spawns)assert.equal(D.blockedLocal(w.room,s.x,s.y,8,false),false,'monstro em lugar livre '+s.type);
});
test('Caracol: cada golpe acerta nos instantes marcados, e ele sempre volta ao seu lugar',()=>{
 const w=snailFight();
 for(const [move,hits,release] of [['rolagem',2],['mosto',3],['vitral',4,true],['casca',2,true]]){const s=strikeNow(w,move,release);assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  assert.equal(s.far>60,move==='rolagem',move);}
});
test('Casca Fechada: os golpes entram pela metade; quebrar as travas vira o Caracol e o golpe não sai',()=>{
 const hit=shut=>{const w=snailFight(),b=w.battle,f=b.boss;for(const o of b.foes)o.wait=99;f.fury=false;
  if(shut){f.def={...f.def,pattern:['casca']};f.step=0;f.wait=1;b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};TB.step(w,none,DT);untilPhase(w,'command');assert.equal(f.cast.move,'casca');f.cast.turns=9;f.cast.locks=[{type:'luz',broken:false}];}
  const hp=f.e.hp;for(let i=0;i<200&&b.phase==='command';i++)TB.step(w,attacker('caracol')(w),DT);untilPhase(w,'command');return hp-f.e.hp;};
 const open=hit(false),closed=hit(true);assert.ok(open>0&&closed>0&&Math.abs(closed/open-.5)<.12,open+' / '+closed);
 const w=snailFight(),b=w.battle,f=b.boss;for(const o of b.foes)o.wait=99;f.def={...f.def,pattern:['casca']};f.step=0;f.wait=1;
 b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};TB.step(w,none,DT);untilPhase(w,'command');TB.step(w,none,DT);assert.equal(f.e.state,'shut','recolhido na casca');
 for(const l of f.cast.locks)l.type='corte';for(let i=0;i<1200&&f.cast;i++)TB.step(w,attacker('caracol')(w),DT);
 assert.equal(f.cast,null);assert.ok(b.stats.interrupts>=1);
});

/* ---------- Capítulo II: Cavaleiro Roseira ---------- */
function knightFight(){const w=chapter('antechamber','w'),e=w.enemies.find(e=>e.type==='cavaleiro');Object.assign(w.hero,{x:e.x-90,y:e.y+50,state:'move',maxHp:9999,hp:9999});w.events=[];assert.ok(TB.check(w));untilPhase(w,'command');return w;}
const idle=b=>{b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};};
// Derruba os escudeiros com o caminho de sempre: a Aurora ataca até eles caírem.
function fell(w){const b=w.battle,adds=b.foes.filter(f=>!f.def.boss);b.boss.wait=99;for(const f of adds)f.e.hp=1;for(let i=0;i<3000&&adds.some(f=>!f.dead);i++)TB.step(w,attacker('escudeiro')(w),DT);untilPhase(w,'command');assert.ok(adds.every(f=>f.dead));return adds;}
test('Antessala do Regente: o Cavaleiro luta com dois escudeiros, todos em lugar livre, e quem ficou de fora não aparece na cena',()=>{
 const w=knightFight(),b=w.battle,B=w.room.bounds;
 assert.deepEqual(b.foes.map(f=>f.tag),['Cavaleiro','Escudeiro A','Escudeiro B']);assert.equal(b.title,'Cavaleiro Roseira');
 for(const p of [b.home,b.ally?.home,...b.foes.map(f=>f.home)].filter(Boolean)){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20,JSON.stringify(p));assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 const half=[640/2/1.35,360/2/1.35],cam=[(b.camera.x-b.camera.y)*2/3,(b.camera.x+b.camera.y)/3];
 for(const e of w.enemies.filter(e=>!b.foes.some(f=>f.e===e))){const dx=Math.abs((e.x-e.y)*2/3-cam[0]),dy=Math.abs((e.x+e.y)/3-cam[1]);assert.ok(dx>half[0]-8||dy>half[1]-8,e.type+' fora do quadro');}
 for(const s of w.room.spawns)assert.equal(D.blockedLocal(w.room,s.x,s.y,8,false),false,'monstro em lugar livre '+s.type);
});
test('Cavaleiro: cada golpe acerta nos instantes marcados, e ele sempre volta ao seu lugar',()=>{
 const w=knightFight();
 for(const [move,hits,release] of [['investida',2],['chicote',3],['roseiral',4,true]]){const s=strikeNow(w,move,release);assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  assert.equal(s.far>60,move==='investida',move);}
});
test('Juramento da Guarda: só com escudeiro caído; levanta os dois com metade da vida; quebrar as travas impede',()=>{
 const prepare=w=>{const b=w.battle,f=b.boss;f.fury=true;f.step=0;f.wait=1;for(const o of b.foes)if(o!==f)o.wait=99;};
 // Com a guarda de pé, a vez vira Chicote de Espinhos, e a página "Ordem" não anuncia juramento nenhum.
 let w=knightFight(),b=w.battle,f=b.boss;prepare(w);assert.ok(!TB.forecast(b,4).some(a=>a.release==='juramento'));idle(b);TB.step(w,none,DT);untilPhase(w,'command');assert.equal(f.cast,null);assert.ok(w.hero.hp<9999,'usou o chicote');
 // Com a guarda no chão, ele se ajoelha e, sem interrupção, os dois voltam para o lugar deles.
 w=knightFight();b=w.battle;f=b.boss;let adds=fell(w);assert.equal(TB.targets(b).length,1);prepare(w);idle(b);TB.step(w,none,DT);untilPhase(w,'command');assert.equal(f.cast.move,'juramento');assert.ok(TB.forecast(b,6).some(a=>a.release==='juramento'));
 f.cast.turns=1;idle(b);TB.step(w,none,DT);untilPhase(w,'command');assert.equal(f.cast,null);
 for(const o of adds){assert.equal(o.dead,false);assert.equal(o.e.hp,Math.round(o.e.maxHp*.5));assert.ok(w.enemies.includes(o.e));assert.ok(o.e.dying<0);assert.ok(Math.hypot(o.e.x-o.home.x,o.e.y-o.home.y)<1);}
 assert.equal(TB.targets(b).length,3);assert.equal(new Set(w.enemies).size,w.enemies.length,'ninguém repetido na sala');
 // Travas quebradas: o juramento não sai e ninguém se levanta.
 w=knightFight();b=w.battle;f=b.boss;adds=fell(w);prepare(w);idle(b);TB.step(w,none,DT);untilPhase(w,'command');f.cast.turns=9;for(const l of f.cast.locks)l.type='corte';
 for(let i=0;i<1500&&f.cast;i++)TB.step(w,attacker('cavaleiro')(w),DT);assert.equal(f.cast,null);assert.ok(b.stats.interrupts>=1);assert.ok(adds.every(o=>o.dead));
});

test('salas de teste: a Aurora nasce numa porta de verdade, em lugar livre, e consegue andar até o mini-chefe',()=>{
 for(const [page,boss]of [['salao','ermitao'],['cisterna','moreia'],['orquidario','ceifeira'],['adega','caracol'],['guarda','cavaleiro'],['clareira','urutau'],['carvoaria','fornalha'],['aldeia','sineiro'],['vila','carneiro'],['ninho','aranha'],['campanario','monge']]){
  const w=C.createWorld(7);w.prototype=page;M.prepare(w);const vao=w.room.props.find(p=>p.vao);if(vao){w.room.neve.ponte=1;vao.broken=true;}const portao=w.room.props.find(p=>p.kind==='hallPortao');if(portao)portao.broken=true; // o caminho da vila só existe com a ponte de gelo; o do ninho, com a laje no lugar
  const from={x:w.hero.x,y:w.hero.y},e=w.enemies.find(e=>e.type===boss),R=w.room.miniboss.trigger;
  assert.equal(D.blockedLocal(w.room,from.x,from.y,T.hero.radius,false),false,page+': nasce livre');
  assert.ok(Object.keys(w.room.doors).some(d=>w.room.doors[d]&&Math.hypot(D.DOOR[d].x-from.x,D.DOOR[d].y-from.y)<60),page+': nasce numa porta');
  const seen=new Set([from.x+':'+from.y]),q=[from];let ok=false;for(let i=0;i<q.length&&!ok;i++)for(const [dx,dy]of [[8,0],[-8,0],[0,8],[0,-8]]){const p={x:q[i].x+dx,y:q[i].y+dy},k=p.x+':'+p.y;if(seen.has(k)||D.blockedLocal(w.room,p.x,p.y,T.hero.radius,false))continue;seen.add(k);q.push(p);if(Math.hypot(p.x-e.x,p.y-e.y)<R)ok=true;}
  assert.ok(ok,page+': chega ao mini-chefe a pé');
 }
});

// Clareira dos Carvalhos (0.56): a Mãe-da-Lua luta do alto do poleiro.
const Grove=require('../dist/isometrico/grove-room.js');
function owlFight(){const w=chapter('grove','w'),e=w.enemies.find(e=>e.type==='urutau');Object.assign(w.hero,{x:e.x-90,y:e.y+50,state:'move',maxHp:9999,hp:9999});w.events=[];assert.ok(TB.check(w));untilPhase(w,'command');return w;}
test('Clareira dos Carvalhos: todos lutam em lugar livre e a ravina só se cruza por dentro do tronco',()=>{
 const w=owlFight(),b=w.battle,B=w.room.bounds;assert.deepEqual(b.foes.map(f=>f.tag),['Mãe-da-Lua','Ouriço A','Ouriço B']);
 for(const p of [b.home,b.ally?.home,...b.foes.slice(1).map(f=>f.home)].filter(Boolean)){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20);assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 assert.deepEqual(b.foes[0].home,{x:915,y:279});
 for(const s of w.room.spawns)if(s.type!=='urutau')assert.equal(D.blockedLocal(w.room,s.x,s.y,8,false),false,'monstro em lugar livre '+s.type);
 const {RAVINA:R,TRONCO:T0}=Grove,meio=(R.x0+R.x1)/2;for(let y=B.y0+8;y<B.y1-8;y+=6){const livre=!D.blockedLocal(w.room,meio,y,6,false);assert.equal(livre,Math.abs(y-T0.y)<T0.half-4||livre&&Math.abs(y-T0.y)<T0.half+2,'y '+y);}
});
test('Mãe-da-Lua: cada golpe acerta nos instantes marcados, e ela sempre volta ao poleiro',()=>{
 const w=owlFight();
 for(const [move,hits,release] of [['rapina',2],['canto',4],['noite',4,true],['toco',1,true]]){const s=strikeNow(w,move,release);assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  assert.equal(s.far>60,['rapina','noite'].includes(move),move);assert.equal(w.battle.boss.e.lift,35,move+': de volta ao galho');}
});
test('Vira Toco: imóvel sente metade, guarda na memória e devolve parte, dentro do limite; quebrar as travas apaga tudo',()=>{
 const prepara=()=>{const w=owlFight(),b=w.battle,f=b.boss;f.fury=true;f.step=0;f.wait=1;for(const o of b.foes)if(o!==f)o.wait=99;for(let i=0;i<900&&!f.cast;i++)TB.step(w,attacker('ourico')(w),DT);assert.equal(f.cast?.move,'toco');untilPhase(w,'command');return{w,b,f};};
 const {w,b,f}=prepara();f.cast.locks=[{type:'luz',broken:false}];const antes=f.e.hp;for(let i=0;i<600&&f.cast&&f.e.hp===antes;i++)TB.step(w,attacker('urutau')(w),DT);
 assert.ok(f.cast.eco>0);assert.equal(antes-f.e.hp,f.cast.eco,'guarda o que sentiu');
 f.cast.eco=400;f.cast.turns=1;let act=null;for(let i=0;i<1500&&!act;i++){TB.step(w,b.phase==='command'?attacker('ourico')(w):none,DT);if(b.act?.foe===f)act=b.act;}
 assert.ok(act);assert.equal(act.strikes[0].damage,TB.MOVES.toco.echo[2],'nunca passa do máximo');
 const o=prepara();for(const l of o.f.cast.locks)l.type='corte';for(let i=0;i<2400&&o.f.cast;i++)TB.step(o.w,attacker('urutau')(o.w),DT);assert.equal(o.f.cast,null);assert.ok(o.b.stats.interrupts>=1);
});

// Golpes de quem acompanha os mini-chefes (0.56): dois por espécie, e nenhum repetido entre elas.
const PAGINAS={salao:'ermitao',cisterna:'moreia',orquidario:'ceifeira',adega:'caracol',guarda:'cavaleiro',clareira:'urutau',carvoaria:'fornalha',aldeia:'sineiro',vila:'carneiro',ninho:'aranha',campanario:'monge',largo:'acendedor',tear:'tecela'};
function lutaEm(page,antes,companheiros){const w=C.createWorld(7);w.prototype=page==='largo'||page==='tear'?'labirinto':page;w.lugar=page;M.prepare(w);if(companheiros)require('../dist/isometrico/companion.js').equipe(w,[]);const e=w.enemies.find(e=>e.type===PAGINAS[page]);Object.assign(w.hero,{x:e.x-90,y:e.y+60,state:'move',maxHp:9999,hp:9999});antes?.(w,e);w.events=[];assert.ok(TB.check(w),page);untilPhase(w,'command');return w;}
function golpeDe(w,f,move){const b=w.battle,def=f.def;for(const o of b.foes)o.wait=99;f.def={...def,pattern:[move]};f.step=0;f.wait=1;
 b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};let last=w.hero.hp,hits=0,moved=0,lift=0;
 for(let i=0;i<900;i++){TB.step(w,none,DT);if(w.hero.hp<last)hits++;last=w.hero.hp;moved=Math.max(moved,Math.hypot(f.e.x-f.home.x,f.e.y-f.home.y));lift=Math.max(lift,f.e.lift||0);if(b.phase==='command')break;}
 assert.equal(b.phase,'command',move+' termina');f.def=def;return{hits,moved,lift};}
test('monstros comuns: cada espécie tem dois golpes só dela, e os iguais não começam pelo mesmo',()=>{
 const comuns=Object.entries(TB.FOES).filter(([,d])=>!d.boss),donos=new Map();
 for(const [tipo,d]of comuns){assert.equal(new Set(d.pattern).size,2,tipo+' tem dois golpes');for(const m of d.pattern){assert.ok(TB.MOVES[m]?.name,m);assert.ok(!donos.has(m),m+' é de '+donos.get(m)+' e de '+tipo);donos.set(m,tipo);}}
 const nomes=Object.values(TB.MOVES).map(m=>m.name).filter(Boolean);assert.equal(new Set(nomes).size,nomes.length,'nomes sem repetição');
 for(const page of ['salao','cisterna','adega','guarda','clareira','carvoaria','aldeia']){const [a,b]=lutaEm(page).battle.foes.filter(f=>!f.def.boss);assert.equal(a.type,b.type);assert.notEqual(a.def.pattern[a.step%2],b.def.pattern[b.step%2],page+': começam diferente');}
});
test('monstros comuns: cada golpe acerta nos instantes marcados e termina no lugar, no chão e à vista',()=>{
 for(const page of Object.keys(PAGINAS)){const w=lutaEm(page),vistos=new Set();
  for(const f of w.battle.foes.filter(f=>!f.def.boss)){if(vistos.has(f.type))continue;vistos.add(f.type);
   for(const move of f.def.pattern){const s=golpeDe(w,f,move);assert.equal(s.hits,TB.MOVES[move].hits.length,move);
    assert.ok(Math.hypot(f.e.x-f.home.x,f.e.y-f.home.y)<1,move+': volta ao lugar');assert.equal(f.e.lift||0,0,move+': no chão');assert.ok(!f.e.hide,move+': à vista');}}}
});
// Carvoaria Velha (0.58): a Serpente-Fornalha corre pelo chão em chamas e bebe os lumes guardados.
test('Carvoaria Velha: todos lutam em lugar livre, a leira separa o pátio e só há uma passagem para a roda',()=>{
 const w=lutaEm('carvoaria'),b=w.battle,B=w.room.bounds,K=require('../dist/isometrico/kiln-room.js');assert.deepEqual(b.foes.map(f=>f.tag),['Serpente','Fagulha A','Fagulha B']);
 for(const p of [b.home,...b.foes.map(f=>f.home)]){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20);assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 for(const s of w.room.spawns)if(s.type!=='fornalha')assert.equal(D.blockedLocal(w.room,s.x,s.y,8,false),false,'monstro em lugar livre '+s.type);
 for(let y=K.LEIRA.y0+6;y<B.y1-6;y+=8)assert.equal(D.blockedLocal(w.room,(K.LEIRA.x0+K.LEIRA.x1)/2,y,6,false),true,'leira '+y);
});
test('Serpente-Fornalha: cada golpe acerta nos instantes marcados, e ela sempre volta ao lugar, inteira e à vista',()=>{
 const w=lutaEm('carvoaria');
 for(const [move,hits,release]of [['rastro',2],['olhos',4],['anel',4,true],['engole',2,true]]){const s=strikeNow(w,move,release),e=w.battle.boss.e;assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  assert.equal(s.far>60,move==='rastro',move);assert.ok(!e.hide,move+': à vista');assert.ok(Math.hypot(e.x-w.battle.boss.home.x,e.y-w.battle.boss.home.y)<1);}
});
test('Engole a Luz: leva todos os lumes, e cada um que leva deixa o golpe mais forte',()=>{
 const golpe=lumes=>{const w=lutaEm('carvoaria'),b=w.battle,f=b.boss;b.lumes=lumes;const act=BM_run(w,f);return{b,act};};
 function BM_run(w,f){const b=w.battle;for(const o of b.foes)o.wait=99;f.cast={move:'engole',turns:1,total:2,locks:[{type:'gelo',broken:false}]};b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};for(let i=0;i<400&&b.act?.foe!==f;i++)TB.step(w,none,DT);const act=b.act;for(let i=0;i<30;i++)TB.step(w,none,DT);return act;}
 const vazio=golpe(0),cheio=golpe(4),d=a=>a.act.strikes.map(s=>s.damage),[m0,m1]=TB.MOVES.engole.lume;
 assert.deepEqual(d(vazio),TB.MOVES.engole.damage);assert.deepEqual(d(cheio),[TB.MOVES.engole.damage[0]+4*m0,TB.MOVES.engole.damage[1]+4*m1]);assert.equal(cheio.b.lumes,0,'bebeu tudo');
});
// Aldeia Afogada (0.59): o Sapo-Sineiro conta os golpes que leva enquanto espera.
test('Aldeia Afogada: todos lutam em lugar livre e só se anda na terra e nas passarelas',()=>{
 const w=lutaEm('aldeia'),b=w.battle,B=w.room.bounds;assert.deepEqual(b.foes.map(f=>f.tag),['Sineiro','Cincerro A','Cincerro B']);
 for(const p of [b.home,...b.foes.map(f=>f.home)]){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20);assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 for(const s of w.room.spawns)if(s.type!=='sineiro')assert.equal(D.blockedLocal(w.room,s.x,s.y,8,false),false,'monstro em lugar livre '+s.type);
 for(const [x,y,livre]of [[495,190,true],[495,300,false],[782,370,true],[700,370,false],[470,560,true],[470,480,false],[470,630,false]])assert.equal(!D.blockedLocal(w.room,x,y,6,false),livre,x+','+y);
});
test('Sapo-Sineiro: cada golpe acerta nos instantes marcados, e ele sempre volta ao lugar, no chão e à vista',()=>{
 const w=lutaEm('aldeia');
 for(const [move,hits,release]of [['badalada',3],['lingua',2],['mergulho',2],['dobre',4,true]]){const s=strikeNow(w,move,release),e=w.battle.boss.e;assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  assert.equal(s.far>40,move==='mergulho',move);assert.ok(!e.hide,move+': à vista');assert.equal(e.lift||0,0,move);assert.ok(Math.hypot(e.x-w.battle.boss.home.x,e.y-w.battle.boss.home.y)<1);}
});
test('Hora Cheia: bate uma vez para cada golpe que levou enquanto esperava, até cinco',()=>{
 for(const [toques,n]of [[0,1],[1,1],[3,3],[5,5],[9,5]]){const w=lutaEm('aldeia'),b=w.battle,f=b.boss;for(const o of b.foes)o.wait=99;f.cast={move:'hora',toques,turns:1,total:2,locks:[{type:'luz',broken:false}]};b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};
  for(let i=0;i<400&&b.act?.foe!==f;i++)TB.step(w,none,DT);assert.equal(b.act?.foe,f);assert.equal(b.act.strikes.length,n,toques+' golpes');assert.equal(f.toques,0);}
 // Na luta de verdade: cada corte da Aurora durante a espera conta.
 const w=lutaEm('aldeia'),b=w.battle,f=b.boss;f.fury=true;f.step=0;f.wait=1;for(const o of b.foes)if(o!==f)o.wait=99;for(let i=0;i<900&&!f.cast;i++)TB.step(w,attacker('cincerro')(w),DT);assert.equal(f.cast?.move,'hora');untilPhase(w,'command');assert.equal(f.cast.toques||0,0);
 f.cast.locks=[{type:'luz',broken:false}];f.cast.turns=9;b.menu.index=0;b.lastTarget=f;TB.step(w,{confirm:true},DT);TB.step(w,{confirm:true},DT);const cortes=b.act.strikes.length;for(let i=0;i<900&&b.phase!=='command';i++)TB.step(w,none,DT);assert.equal(f.cast.toques,cortes);
});
// Vila Soterrada (0.62): o Carneiro-Avalanche vira bola de neve; o gelo a engorda e a brasa a atravessa.
test('Vila Soterrada: todos lutam em lugar livre, e o vão só se cruza com a ponte de gelo inteira',()=>{
 const w=lutaEm('vila'),b=w.battle,B=w.room.bounds,V=require('../dist/isometrico/snowbound-room.js');assert.deepEqual(b.foes.map(f=>f.tag),['Carneiro','Boneco','Apaga-Velas']);
 for(const p of [b.home,...b.foes.map(f=>f.home)]){assert.ok(p.x>B.x0+20&&p.x<B.x1-20&&p.y>B.y0+20&&p.y<B.y1-20);assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));}
 for(const s of w.room.spawns)if(s.type!=='carneiro')assert.equal(D.blockedLocal(w.room,s.x,s.y,8,false),false,'monstro em lugar livre '+s.type);
 const x=(V.VAO[0]+V.VAO[2])/2+8,y=(V.VAO[1]+V.VAO[3])/2;assert.equal(D.blockedLocal(w.room,x,y,6,false),true);w.room.neve.ponte=1;w.room.props.find(p=>p.vao).broken=true;assert.equal(D.blockedLocal(w.room,x,y,6,false),false);
});
test('Vila Soterrada: as duas chamas bastam para abrir a ponte e derreter o casulo, e nenhuma se perde',()=>{
 const w=C.createWorld(7);w.prototype='vila';M.prepare(w);w.enemies=[];const Mo=require('../dist/isometrico/chapter-mountain.js'),V=require('../dist/isometrico/snowbound-room.js'),h=w.hero,F=()=>Mo.fogos(w.room).filter(p=>p.lit).length+(h.chama?1:0),total=F();
 const vai=id=>{const [x,y]=V.FOGOS[id];Object.assign(h,{x:x+16,y:y+16,state:'move',invul:9});const t=Mo.target(w);assert.ok(t,id);t.act();assert.equal(F(),total,'chamas contadas');};const passa=s=>{for(let i=0;i<s*60;i++)Mo.update(w,DT);};
 assert.equal(total,2);passa(4);assert.equal(w.room.neve.ponte,0);
 vai('b');vai('a');passa(3);vai('d');vai('c');passa(9);assert.equal(w.room.neve.ponte,1,'ponte inteira');vai('c');vai('bau');passa(4);assert.ok(w.room.props.find(p=>p.kind==='hallCasulo').broken);assert.equal(w.room.neve.ponte,1,'a ponte continua');
});
test('Carneiro-Avalanche: cada golpe acerta nos instantes marcados, e ele sempre volta ao lugar, no chão e à vista',()=>{
 const w=lutaEm('vila');
 for(const [move,hits,release]of [['marrada',2],['cascos',3],['lascas',4],['avalanche',4,true],['bola',2,true]]){const s=strikeNow(w,move,release),e=w.battle.boss.e;assert.equal(s.hits,hits,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);
  assert.equal(s.far>40,['marrada','bola'].includes(move),move);assert.ok(!e.hide,move+': à vista');assert.equal(e.lift||0,0,move);assert.ok(Math.hypot(e.x-w.battle.boss.home.x,e.y-w.battle.boss.home.y)<1);}
});
test('Bola de Neve: cada golpe de gelo põe uma camada, até três, e cada camada pesa no dano; a brasa atravessa a neve',()=>{
 const dano=neve=>{const w=lutaEm('vila'),b=w.battle,f=b.boss;for(const o of b.foes)o.wait=99;f.cast={move:'bola',neve,turns:1,total:2,locks:[{type:'luz',broken:false}]};b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};for(let i=0;i<400&&b.act?.foe!==f;i++)TB.step(w,none,DT);return b.act.strikes.map(s=>s.damage);};
 const [d0,d1]=TB.MOVES.bola.damage,[c0,c1]=TB.MOVES.bola.cresce;assert.deepEqual(dano(0),[d0,d1]);assert.deepEqual(dano(3),[d0+3*c0,d1+3*c1]);
 const golpe=tipo=>{const w=lutaEm('vila'),b=w.battle,f=b.boss;f.cast={move:'bola',turns:9,total:2,locks:[{type:'luz',broken:false}]};const antes=f.e.hp;TB.damageFoe(w,b,f,20,{type:tipo},false);return{perdeu:antes-f.e.hp,neve:f.cast.neve||0};};
 assert.deepEqual(golpe('corte'),{perdeu:10,neve:0});assert.deepEqual(golpe('brasa'),{perdeu:27,neve:0});assert.deepEqual(golpe('gelo'),{perdeu:10,neve:1});
});
// Campanário (0.62): o Monge do Sino Mudo tira a voz dos comandos.
const preso=(w,id)=>TB.commands(w).root.find(r=>r.id===id);
test('Monge do Sino Mudo: cada golpe acerta nos instantes marcados, e ele sempre volta ao lugar, no chão e à vista',()=>{
 const w=lutaEm('campanario'),b=w.battle;assert.deepEqual(b.foes.map(f=>f.type),['monge','novico','badalo']);for(const p of [b.home,b.ally?.home,...b.foes.map(f=>f.home)].filter(Boolean))assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'lugar livre '+JSON.stringify(p));
 for(const [move,release]of [['martelo'],['corda'],['voto'],['dobreMudo',true],['silencio',true]]){const s=strikeNow(w,move,release);assert.equal(s.hits,TB.MOVES[move].hits.length,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);assert.equal(s.far>40,move==='martelo',move);assert.equal(s.lift>0,move==='martelo',move);assert.ok(!b.boss.e.hide);}
});
test('Voto de Silêncio: cala o último comando por dois turnos; defendido no tempo, não cala nada',()=>{
 const w=lutaEm('campanario'),b=w.battle;w.hero.energy=100;b.ultimo='attack';strikeNow(w,'voto');assert.equal(preso(w,'attack').ok,false);assert.equal(preso(w,'attack').reason,'Sem voz');assert.ok(preso(w,'skills').ok);
 for(const n of[1,0]){for(const o of b.foes)o.wait=99;b.phase='act';b.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};for(let i=0;i<60;i++){TB.step(w,none,DT);if(b.phase==='command'&&i>2)break;}assert.equal(preso(w,'attack').ok,!n,'falta '+n);}
 const v=lutaEm('campanario');v.battle.ultimo='attack';v.hero.energy=100;for(const o of v.battle.foes)o.wait=99;const f=v.battle.boss;f.def={...f.def,pattern:['voto']};f.step=0;f.wait=1;v.battle.phase='act';v.battle.act={hero:true,t:0,end:0,strikes:[],cues:[],pose(){}};
 for(let i=0;i<900&&!(v.battle.phase==='command'&&i>5);i++)TB.step(v,sharp(v),DT);assert.ok(v.battle.stats.timedBlocks>=1);assert.ok(preso(v,'attack').ok);
});
test('Grande Silêncio: cada comando usado se cala até o golpe sair, e a Aurora nunca fica sem ter o que fazer',()=>{
 const w=lutaEm('campanario'),b=w.battle,f=b.boss;f.cast={move:'silencio',turns:3,total:3,locks:[{type:'gelo',broken:false},{type:'brasa',broken:false}]};for(const o of b.foes)o.wait=99;w.hero.energy=0;w.bag.slots=w.bag.slots.map(()=>null);
 const ataca=()=>{b.menu.index=0;TB.step(w,{confirm:true},DT);TB.step(w,{confirm:true},DT);for(let i=0;i<600&&b.phase!=='command';i++)TB.step(w,none,DT);};
 ataca();assert.ok(b.mudos.attack>0);if(w.hero.energy<20)assert.ok(preso(w,'attack').ok,'sem mais nada, a espada responde');w.hero.energy=100;assert.equal(preso(w,'attack').ok,false);
 f.cast=null;assert.ok(preso(w,'attack').ok,'interrompido, a voz volta na hora');
});
test('Bordão do Silêncio nos turnos: o segundo Atacar solta o som guardado em todos',()=>{
 const w=lutaEm('campanario',w=>{w.bag.equipment.weapon='bordaoMudo';}),b=w.battle,outros=b.foes.slice(1),vida=()=>outros.map(f=>f.e.hp);for(const f of b.foes){f.wait=99;f.e.hp=f.e.maxHp=5000;}
 const ataca=()=>{for(const f of b.foes)f.wait=99;b.menu.index=0;TB.step(w,{confirm:true},DT);b.menu.target=TB.targets(b).indexOf(b.boss);TB.step(w,{confirm:true},DT);for(let i=0;i<600&&!(b.phase==='command'&&i>5);i++)TB.step(w,none,DT);};
 const antes=vida();ataca();assert.deepEqual(vida(),antes);assert.equal(w.hero.guarda,1);ataca();assert.ok(vida().every((v,i)=>v<antes[i]));assert.equal(w.hero.guarda,0);
});
// Largo dos Lampiões (Cap. V): a luz do campo decide quanto do golpe acha corpo.
test('Acendedor: cada golpe acerta nos instantes marcados, volta ao lugar e apaga os lampiões que diz apagar',()=>{
 for(const [move,release]of [['apagador'],['cinzas'],['passo'],['ultimaLuz',true],['chamaRoubada',true]].map(([m,r])=>[m==='chamaRoubada'?'chamaPresa':m,r])){const w=lutaEm('largo'),b=w.battle;assert.deepEqual(b.foes.map(f=>f.type),['acendedor','mariposaoca','mariposaoca']);assert.equal(TB.acesos(b),4);
  const s=strikeNow(w,move,release,[{type:'luz',broken:false}]);assert.equal(s.hits,TB.MOVES[move].hits.length,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);assert.equal(TB.acesos(b),Math.max(0,4-(TB.MOVES[move].apaga||0)),move);assert.ok(!b.boss.e.vulto,move+': à vista');}
});
test('lampiões: no escuro o golpe quase não acha corpo; a brasa e o companheiro de fogo reacendem',()=>{
 const w=lutaEm('largo',null,true),b=w.battle,f=b.boss,bate=(tipo='corte')=>{const v=f.e.hp;TB.damageFoe(w,b,f,100,{type:tipo},false);return v-f.e.hp;};f.e.hp=f.e.maxHp=9999;const claro=bate();for(let i=0;i<4;i++)TB.apagaPoste(w,b,f.e);assert.equal(TB.apagaPoste(w,b,f.e),null);const escuro=bate();assert.ok(escuro<claro*.3,escuro+' de '+claro);
 const cmd=()=>TB.commands(w).pet.find(c=>c.id==='petAcende');assert.ok(b.ally.def.element==='fire'&&cmd().ok);TB.acendePoste(w,b,4);assert.equal(cmd().ok,false);assert.equal(bate(),claro);
});
test('quatro companheiros na luta: a troca é livre na vez de comandar e cada um guarda o próprio descanso',()=>{
 const w=lutaEm('largo',null,true),b=w.battle;assert.ok(w.equipe);b.ally.rest=2;const antes=b.ally.def.id;assert.ok(TB.trocaPet(w,w.equipe.water));assert.equal(b.ally.def.element,'water');assert.equal(b.ally.rest,0);assert.equal(w.pet.element,'water');assert.ok(TB.trocaPet(w,antes));assert.equal(b.ally.rest,2);
 b.phase='enemy';assert.equal(TB.trocaPet(w,w.equipe.wind),false,'só na vez de comandar');
});
// Casa dos Teares (Cap. V): os fios guardam a Tecelã, e a Aurora esquece um comando enquanto houver fio.
test('Tecelã: cada golpe acerta nos instantes marcados e volta ao lugar; o Fio do Esquecimento estende os fios',()=>{
 for(const [move,release]of [['retece'],['agulhas'],['lancadeira'],['mortalha',true]]){const w=lutaEm('tear'),b=w.battle;assert.deepEqual(b.foes.map(f=>f.type),['tecela','fiandeira','fiandeira']);
  const s=strikeNow(w,move,release,[{type:'luz',broken:false}]);assert.equal(s.hits,TB.MOVES[move].hits.length,move);assert.deepEqual(TB.MOVES[move].hits,BM.TIMES[move].hit);assert.equal(TB.fiosDe(b),move==='retece'?3:0,move);}
});
test('fios: só o elemento da vez rompe o primeiro; o errado embaralha e repõe; sem fio, o golpe entra inteiro',()=>{
 const w=lutaEm('tear',null,true),b=w.battle,f=b.boss,tipo={fire:'brasa',water:'gelo',wind:'vento',earth:'terra'},ordem=()=>b.fios.L.map(q=>q.el);f.e.hp=f.e.maxHp=9999;
 const bate=el=>{b.act={};TB.trocaPet(w,w.equipe[el]);w.hero.elemento=el;const v=f.e.hp;w.events=[];TB.damageFoe(w,b,f,100,{type:'corte',arma:'starter'},false);return v-f.e.hp;};
 const livre=bate('fire');TB.tece(w,b,f);assert.equal(b.fios.esquece.length,1);assert.equal(new Set(ordem()).size,3);assert.ok(TB.commands(w).root.some(c=>c.reason==='Esquecido'&&!c.ok));
 const errado=['fire','water','wind','earth'].find(e=>e!==ordem()[0]),primeiro=ordem()[0];assert.ok(bate(errado)<livre*.5,'os fios seguram o golpe');assert.equal(TB.fiosDe(b),3);assert.notEqual(ordem()[0],primeiro);
 assert.ok(bate(ordem()[0])>0);assert.equal(TB.fiosDe(b),2);bate(['fire','water','wind','earth'].find(e=>e!==ordem()[0]));assert.equal(TB.fiosDe(b),3,'o erro devolve um fio');
 for(let i=0;i<3;i++)bate(ordem()[0]);assert.equal(TB.fiosDe(b),0);assert.ok(w.events.some(e=>e.type==='fioAcaba'));assert.ok(!TB.commands(w).root.some(c=>c.reason==='Esquecido'));assert.equal(bate('fire'),livre);
 f.fury=true;TB.tece(w,b,f);assert.equal(TB.fiosDe(b),4);assert.equal(b.fios.esquece.length,2);
});
test('Chama Roubada: a brasa a alimenta até três vezes; o gelo a abafa',()=>{
 const golpe=tipo=>{const w=lutaEm('largo'),b=w.battle,f=b.boss;f.cast={move:'chamaPresa',turns:9,total:2,locks:[{type:'luz',broken:false}]};const v=f.e.hp;TB.damageFoe(w,b,f,20,{type:tipo},false);return{perdeu:v-f.e.hp,neve:f.cast.neve||0};};
 assert.deepEqual(golpe('brasa'),{perdeu:0,neve:1});assert.ok(golpe('gelo').perdeu>golpe('corte').perdeu*1.5);
});
test('Língua de Brasa nos turnos: o alvo queima por dois turnos, sem somar chamas, e pode cair queimando',()=>{
 const w=lutaEm('carvoaria',w=>{w.bag.equipment.weapon='linguaBrasa';}),b=w.battle,f=b.boss,P=T.weapons.linguaBrasa.burn;for(const o of b.foes)o.wait=99;
 b.menu.index=0;b.lastTarget=f;TB.step(w,{confirm:true},DT);TB.step(w,{confirm:true},DT);const a=b.act;assert.equal(a.kind,'attack');let queimou=0;
 for(let i=0;i<900&&b.phase!=='command';i++){TB.step(w,none,DT);queimou+=w.events.filter(e=>e.type==='burnTick').length;w.events=[];}
 assert.equal(queimou,1);assert.equal(f.burn,P.turns-1);const g=b.foes[1];g.burn=2;g.burnPower=99999;
 for(let i=0;i<30;i++)TB.step(w,none,DT);b.menu.index=0;b.lastTarget=f;TB.step(w,{confirm:true},DT);TB.step(w,{confirm:true},DT);assert.equal(b.act?.kind,'attack');for(let i=0;i<900&&b.phase!=='command';i++)TB.step(w,none,DT);assert.equal(g.dead,true,'caiu queimando');assert.equal(b.phase,'command');
});
test('quem não luta sai da sala durante a batalha e volta ao posto no fim; o abatido na última hora ainda deixa o que tinha',()=>{
 let caido,ferido,fora;const w=lutaEm('clareira',(w,chefe)=>{fora=w.enemies.filter(e=>e.type!=='urutau');[caido,ferido]=[...fora].sort((a,b)=>Math.hypot(b.x-chefe.x,b.y-chefe.y)-Math.hypot(a.x-chefe.x,a.y-chefe.y));caido.dying=.05;caido.hp=0;ferido.hp=ferido.maxHp/2;ferido.x+=12;}),b=w.battle;
 assert.equal(w.enemies.every(e=>e.battle),true,'só quem luta fica na cena');assert.equal(w.enemies.length,b.foes.length);
 assert.ok(b.loot.includes(caido));assert.ok(b.away.includes(ferido));
 for(const f of b.foes)f.e.hp=1;for(let i=0;i<9000&&w.battle;i++)TB.step(w,attacker()(w),DT);
 assert.equal(w.battle,null,'vitória');assert.ok(w.enemies.includes(ferido));assert.ok(!w.enemies.includes(caido));
});
// Salão do Regente Vazio (Cap. V): três partes; na última só vence quem para de bater.
function salao(){const w=C.createWorld(7);w.prototype='labirinto';w.lugar='trono';M.prepare(w);require('../dist/isometrico/companion.js').equipe(w,[]);const e=w.enemies.find(e=>e.type==='orven');Object.assign(w.hero,{x:e.x-60,y:e.y+40,state:'move',maxHp:99999,hp:99999});w.events=[];assert.ok(TB.check(w));untilPhase(w,'command');return w;}
function mandaEm(w,id){const b=w.battle,c=TB.commands(w),L=b.who==='pet'?c.pet:c.root,i=L.findIndex(q=>q.id===id);assert.ok(i>=0,id+' em '+L.map(q=>q.id));TB.choose(w,'root',i);TB.step(w,none,DT);for(let k=0;k<3&&w.battle&&b.phase==='command'&&b.menu.level!=='root';k++){TB.choose(w,b.menu.level,0);TB.step(w,none,DT);}for(let i=0;i<4000&&w.battle&&b.phase!=='command';i++)TB.step(w,none,DT);}
test('Orven: apaga os companheiros, cai a coroa, atacar encolhe a vela e esperar a faz crescer até o golpe dos quatro',()=>{
 const w=salao(),b=w.battle,O=b.orven,passaPet=()=>{if(w.battle&&b.who==='pet')mandaEm(w,'petWait');};assert.equal(O.parte,1);for(const f of b.foes)f.wait=0;
 let voltas=0;while(O.parte<3&&voltas++<300){if(b.who==='pet')mandaEm(w,'petStrike');else mandaEm(w,'attack');if(O.parte===1&&voltas>3)b.boss.e.hp=Math.min(b.boss.e.hp,b.boss.e.maxHp*.52);}
 assert.equal(O.parte,3,'a coroa caiu');assert.ok(!TB.commands(w).root.find(c=>c.id==='joint')?.ok,'ninguém para chamar ainda');
 passaPet();const antes=O.vela;mandaEm(w,'wait');passaPet();assert.equal(O.vela,antes+1);mandaEm(w,'attack');passaPet();assert.ok(O.vela<=antes+1,'bater nunca faz crescer');
 for(let i=0;i<8&&O.vela<4;i++){mandaEm(w,'wait');passaPet();}assert.equal(O.vela,4);assert.ok(TB.commands(w).root.find(c=>c.id==='joint').ok);
 mandaEm(w,'joint');for(let i=0;i<2000&&w.battle;i++)TB.step(w,none,DT);assert.equal(w.battle,null);assert.equal(w.room.cleared,true);assert.ok(w.room.velaAt>0);
 const L=require('../dist/isometrico/lab-rules.js');for(let i=0;i<600&&!w.leaving;i++){w.time+=DT;L.update(w,DT);}assert.equal(w.leaving,true,'a sala termina sozinha');
});

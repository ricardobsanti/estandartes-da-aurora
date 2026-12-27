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
 const play=attacker('ermitao');let guard=0;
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

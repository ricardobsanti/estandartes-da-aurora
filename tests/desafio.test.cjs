// Desafio (0.57): postura, criaturas marcadas, emboscada, a sombra de Aurora, o cinto de tônicos e a voz da Iara.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js');
const X=require('../dist/masmorra/desafio.js'),S=require('../dist/masmorra/sombra.js'),T=require('../dist/masmorra/tuning.js'),Bag=require('../dist/santuario/bag.js');
require('../dist/masmorra/items.js');
const {create}=require('../dist/kalandra/campaign.js'),KEY='estandartes-kalandra:v1',DT=1/60;
Object.assign(D.INNER,M.B);
function world(id='archive',seed=7){const w=C.createWorld(seed);M.prepare(w,id);return w;}
function arena(id='archive'){const w=world(id),room=[...w.floor.rooms.values()].find(X.comum);C.enterRoom(w,room,Object.keys(room.doors)[0]);w.grace=0;w.room.props=[];w.desafio=null;w.enemies=[];Object.assign(w.hero,{x:256,y:192,state:'move'});return w;}
function put(w,type,x=300,y=192,extra={}){const e=C.spawnEnemy({type,x,y},900+w.enemies.length);Object.assign(e,{hp:9999,maxHp:9999,chip:9999},extra);w.enemies.push(e);return e;}
const hit=(w,e,knock=60)=>C.damageEnemy(w,e,10,knock,{x:1,y:0});

test('postura: golpe leve não corta o ataque; vários seguidos abrem a criatura, que fere mais',()=>{
 const w=arena(),e=put(w,'eco',300,192,{state:'windup',t:.1});
 hit(w,e);assert.equal(e.state,'windup','o ataque continua');
 for(let i=0;i<3;i++)hit(w,e);
 assert.ok(e.aberto>0);assert.ok(w.events.some(v=>v.type==='postureBreak'));
 const before=e.hp;hit(w,e);assert.ok(before-e.hp>10,'aberta, sofre mais');
 const at={x:e.x,y:e.y};for(let i=0;i<30;i++)C.step(w,{move:{x:0,y:0}},DT);
 assert.ok(Math.hypot(e.x-at.x,e.y-at.y)<30&&!['windup','lunge'].includes(e.state),'aberta, não ataca');
});
test('postura esfria quando ninguém bate e não existe na masmorra avulsa nem na batalha por turnos',()=>{
 const w=arena(),e=put(w,'cascudo',340,120);hit(w,e);assert.ok(e.poise>0);
 w.time+=5;for(let i=0;i<240;i++)X.ritmo(w,e,DT);assert.equal(e.poise,0);
 w.battle={};assert.equal(X.ativo(w),false);assert.equal(X.ativo(C.createWorld(3)),false);
 for(const id of ['archive','glasshouse','forest'])for(const r of [...world(id).floor.rooms.values()].filter(X.comum))
  for(const s of r.spawns)assert.ok(s.type==='ninho'||s.type==='larva'||X.limite(s)>0,r.id+' '+s.type);
});
test('aparar abre uma criatura comum na hora, mas não um chefe',()=>{
 const w=arena(),e=put(w,'eco');X.aparado(w,e);assert.ok(e.aberto>0);
 const b=put(w,'sentinela',200,150,{boss:true});X.aparado(w,b);assert.ok(!(b.aberto>0));assert.ok(b.poise>0);
});
test('marcas: a couraça segura o dano até rachar; o estopim explode depois; o elo cura os outros',()=>{
 const w=arena(),shell=put(w,'eco');X.marca(w,shell,'couraca');
 assert.ok(X.dano(w,shell,100)<50);X.abre(w,shell);shell.aberto=0;assert.equal(X.dano(w,shell,100),100);
 w.enemies=[];const bomb=put(w,'eco',270,192,{hp:1});bomb.marca='estopim';C.damageEnemy(w,bomb,50,60,{x:1,y:0});
 w.room.cleared=true;for(let i=0;i<240&&!w.desafio?.estopins.length;i++)C.step(w,{move:{x:0,y:0}},DT);
 assert.equal(w.desafio?.estopins.length,1);w.desafio.estopins[0].t=0;Object.assign(w.hero,{x:w.desafio.estopins[0].x+8,y:w.desafio.estopins[0].y});
 assert.equal(w.desafio.estopins.length,1);const life=w.hero.hp=100;w.hero.invul=0;w.enemies=[];
 X.passo(w,.5);assert.equal(w.hero.hp,life,'há tempo de sair');X.passo(w,.5);assert.ok(w.hero.hp<life);assert.equal(w.desafio.estopins.length,0);
 w.enemies=[];const healer=put(w,'eco',300,192),hurt=put(w,'eco',320,192,{hp:500,maxHp:1000});X.marca(w,healer,'elo');
 for(let i=0;i<180;i++)X.passo(w,DT);assert.ok(hurt.hp>500);
});
test('marcas e emboscadas são as mesmas para a mesma semente e ficam mais comuns a cada capítulo',()=>{
 const draw=(id,seed)=>{const w=world(id,seed);let marked=0,waves=0,total=0,key='';
  for(const r of [...w.floor.rooms.values()].filter(X.comum)){C.enterRoom(w,r,Object.keys(r.doors)[0]||null);total++;marked+=!!r.desafio?.marcado;waves+=!!r.desafio?.onda;key+=r.id+JSON.stringify(r.desafio);}
  return{marked,waves,total,key};};
 assert.equal(draw('archive',5).key,draw('archive',5).key);
 const rate=id=>{let m=0,t=0,o=0;for(let s=1;s<=9;s++){const d=draw(id,s);m+=d.marked;t+=d.total;o+=d.waves;}assert.ok(o>0,id+' tem emboscada');return m/t;};
 const [a,g,f]=['archive','glasshouse','forest'].map(rate);assert.ok(a<g&&g<f,[a,g,f].join());
});
test('emboscada: a sala só termina depois da segunda leva, que avisa antes de chegar',()=>{
 const w=arena();w.room.cleared=false;w.room.sealed=false;w.room.desafio={onda:{tipos:['eco','eco'],marca:null}};w.hero.hp=9999;
 for(let i=0;i<12;i++)C.step(w,{move:{x:0,y:0}},DT);
 assert.equal(w.room.cleared,false);assert.ok(w.desafio.sinais.length>0);assert.equal(w.enemies.length,0);
 for(let i=0;i<80&&!w.enemies.length;i++)C.step(w,{move:{x:0,y:0}},DT);
 assert.ok(w.enemies.length>=1);assert.equal(w.room.cleared,false);
 w.enemies=[];for(let i=0;i<30;i++)C.step(w,{move:{x:0,y:0}},DT);assert.equal(w.room.cleared,true);
});

/* ---------- Sombra, cinto e voz ---------- */
const memory=()=>{const data={};return{getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=v;}};};
function campaign(state={}){const s=memory();s.setItem(KEY,JSON.stringify({version:1,prologue:true,mantle:true,...state}));return create(s,Bag);}
function start(c,id='archive'){const w=world(id);w.floor.id=id;w.progression=w.progression||{phase:'explore',points:0,received:false};assert.ok(c.enterChapter(w));return w;}
test('ao cair, o que foi juntado fica com a sombra na última sala; vencê-la devolve tudo',()=>{
 const c=campaign(),w=start(c),room=[...w.floor.rooms.values()].find(X.comum);
 C.enterRoom(w,room,Object.keys(room.doors)[0]);w.bag.gold+=70;Bag.add(w.bag,'ore',2);
 assert.ok(c.fall(w));assert.equal(c.fall(w),false,'uma queda, uma sombra');
 assert.deepEqual(c.read().shadow,{chapter:'archive',room:room.id,gold:70,items:[{id:'ore',qty:2}]});
 const again=start(c),r2=[...again.floor.rooms.values()].find(r=>r.id===room.id);C.enterRoom(again,r2,Object.keys(r2.doors)[0]);
 const shade=again.enemies.find(e=>e.type==='sombra');assert.ok(shade);assert.ok(Math.hypot(shade.x-again.hero.x,shade.y-again.hero.y)>60);
 shade.state='ronda';C.damageEnemy(again,shade,99999,60,{x:1,y:0});for(let i=0;i<120;i++)C.step(again,{move:{x:0,y:0}},DT);
 assert.equal(again.campaignRun.shadowDone,true);
 const got=id=>again.loot.filter(l=>l.id===id).reduce((n,l)=>n+(l.qty||1),0);
 assert.ok(got('coin')+again.bag.gold>=70);assert.ok(got('ore')+Bag.count(again.bag,'ore')>=2);
});
test('a sombra fica guardada até a expedição terminar bem, e cair sem nada não cria sombra',()=>{
 const c=campaign(),w=start(c);w.ultimaSala='tide';assert.equal(c.fall(w),false);assert.equal(c.read().shadow,null);
 const w2=start(c);w2.ultimaSala='tide';w2.bag.gold+=5;c.fall(w2);assert.ok(c.read().shadow);
 const w3=start(c);assert.ok(w3.sombra);w3.campaignRun.shadowDone=true;assert.ok(c.read().shadow,'ainda não voltou');
 w3.room.cleared=true;w3.progression.phase='mastered';assert.ok(c.returnFromChapter(w3));assert.equal(c.read().shadow,null);
});
test('os tônicos acumulam sem limite: vão todos na expedição e voltam os que sobraram',()=>{
 const bag=C.createBag();Bag.add(bag,'tonic',8);const had=Bag.count(bag,'tonic'),c=campaign({bag,completed:['archive']}),w=start(c);
 assert.equal(Bag.count(w.bag,'tonic'),had);assert.ok(had>=8);assert.ok(Bag.add(w.bag,'tonic',4));
 w.room.cleared=true;w.progression.phase='mastered';assert.ok(c.returnFromChapter(w));assert.equal(Bag.count(c.read().bag,'tonic'),had+4);
});
test('a voz da Iara toca uma vez por jogo novo; quem já concluiu um capítulo não a ouve',()=>{
 const c=campaign();assert.equal(c.read().voice,false);const w=start(c);
 assert.equal(c.hearVoice(w),true);assert.equal(c.hearVoice(w),false);assert.equal(c.read().voice,true);
 w.room.cleared=true;w.progression.phase='mastered';assert.ok(c.returnFromChapter(w),'a expedição continua valendo');
 assert.equal(campaign({completed:['archive']}).read().voice,true);
 const {LINES}=require('../dist/voz.js');assert.ok(LINES.some(l=>/não posso ajudar/.test(l)));
});
test('zero ajuda: nenhum registro, página ou sala traz dica',()=>{
 const root=path.join(__dirname,'../dist');
 for(const dir of ['masmorra','isometrico','kalandra'])for(const f of fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith('.js')))
  assert.ok(!/\btip:\s*['"`]/.test(fs.readFileSync(path.join(root,dir,f),'utf8')),f);
 for(const id of ['archive','glasshouse','forest'])for(const r of world(id).floor.rooms.values())
  assert.doesNotMatch(r.subtitle||'',/^(Acenda|Gire|Use|Destrua|Siga|Leia|Salte|Atravesse|Escute|Afaste|Aterrisse|Procure)\b/,r.id);
 for(const f of ['index.html','isometrico/sala.html','masmorra/index.html'])assert.doesNotMatch(fs.readFileSync(path.join(root,f),'utf8'),/tutorial/);
});

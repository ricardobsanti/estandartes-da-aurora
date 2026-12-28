const {test}=require('node:test');const assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),Records=require('../dist/masmorra/room-records.js');
const P=require('../dist/isometrico/room-progression.js');
const T=require('../dist/masmorra/tuning.js');
Object.assign(D.INNER,M.B);
function world(){const w=C.createWorld(7);M.prepare(w);return w;}
function reachable(w,target){
 const start={x:w.hero.x,y:w.hero.y},queue=[start],seen=new Set(),key=p=>p.x+':'+p.y;
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(Math.hypot(p.x-target.x,p.y-target.y)<9)return true;
  for(const [dx,dy]of [[6,0],[-6,0],[0,6],[0,-6]]){const q={x:p.x+dx,y:p.y+dy},k=key(q);if(seen.has(k)||D.blockedLocal(w.room,q.x,q.y,6,true))continue;seen.add(k);queue.push(q);}
 }return false;
}
test('projeção e inversa preservam coordenadas; célula de 24 forma losango 32x16',()=>{
 for(const [x,y]of [[40,72],[472,312],[268,268],[118,137],[350,205]]){const p=M.project(x,y),q=M.unproject(p.x,p.y);assert.ok(Math.abs(x-q.x)<1e-9&&Math.abs(y-q.y)<1e-9);}
 const a=M.project(0,24),b=M.project(24,0),c=M.project(0,0),d=M.project(24,24);assert.equal(b.x-a.x,32);assert.equal(d.y-c.y,16);
});
test('movimento e direção de golpe apontam para a direção de tela escolhida',()=>{
 for(const v of [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}]){const q=M.worldToScreen(M.screenToWorld(v));assert.ok(Math.abs(q.x-v.x)<1e-9&&Math.abs(q.y-v.y)<1e-9);}
});
test('arquivo tem rotas físicas até livro, baú e fonte; bases sólidas bloqueiam',()=>{
 const w=world();assert.equal(w.floor.rooms.size,10);assert.equal(w.room.id,'archive');assert.equal(D.blockedLocal(w.room,w.hero.x,w.hero.y,6,true),false);
 for(const target of [{x:146,y:137},{x:108,y:265},D.entryPoint('w')])assert.ok(reachable(w,target),JSON.stringify(target));
 for(const p of w.room.props)assert.ok(D.blockedLocal(w.room,p.x,p.y,1,true),p.kind);
});
test('sombra se projeta para o lado oposto à luz e possui comprimento limitado',()=>{
 const p={x:150,y:140,height:60,r:12},l={x:90,y:110,z:46};const pts=M.shadow(p,l),end={x:(pts[2][0]+pts[3][0])/2,y:(pts[2][1]+pts[3][1])/2};
 assert.ok((end.x-p.x)*(p.x-l.x)+(end.y-p.y)*(p.y-l.y)>0);assert.ok(Math.hypot(end.x-p.x,end.y-p.y)<=100.001);
});
test('colisão e bloqueio de golpes usam a base retangular desenhada do pilar',()=>{
 const w=world(),p=w.room.props.find(p=>p.kind==='column');
 assert.equal(D.blockedLocal(w.room,p.x+11,p.y+11,0,true),true);
 assert.equal(D.solidAt(w.room,p.x,p.y,-2),true);
 assert.equal(D.solidAt(w.room,p.x+11,p.y+11,-2),false);
 assert.equal(D.lineFree(w.room,{x:p.x-30,y:p.y},{x:p.x+30,y:p.y}),false);
 const end=D.sweep(w.room,p.x-30,p.y,60,0,6,true);assert.ok(end.x<=p.x-18);
});
test('recanto tem elevação comum a pés, objetos e piso, com degraus pequenos',()=>{
 assert.equal(M.elevation(118,137),4);assert.equal(M.elevation(68,137),0);
 for(let x=65;x<170;x++)assert.ok(Math.abs(M.elevation(x,137)-M.elevation(x+1,137))<=1);
});
const Ch=require('../dist/isometrico/chapter.js');
const OPP={n:'s',s:'n',e:'w',w:'e'},STEP={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
function tick(w,input={},frames=55){for(let n=0;n<frames;n++){C.step(w,{move:{x:0,y:0},...input},1/60);Ch.update(w,1/60);P.afterStep(w);}}
function go(w,id){const room=[...w.floor.rooms.values()].find(r=>r.id===id);const dir=Object.keys(room.doors)[0];C.enterRoom(w,room,dir);return room;}
function defeat(w){for(const e of w.enemies)if(e.dying<0)C.damageEnemy(w,e,9999,0,{x:1,y:0});tick(w);}
test('capítulo: dez salas ligadas por portas recíprocas, entradas e inimigos em pontos livres',()=>{
 const w=world(),rooms=w.floor.rooms;
 assert.deepEqual([...rooms.values()].map(r=>r.id).sort(),[...Ch.ORDER].sort());
 for(const r of rooms.values())for(const d of Object.keys(r.doors)){
  const n=rooms.get(D.key(r.gx+STEP[d][0],r.gy+STEP[d][1]));assert.ok(n,r.id+' '+d);assert.ok(n.doors[OPP[d]],r.id+'→'+n.id);
  w.room=n;M.withRoom(n,()=>{const p=D.entryPoint(d);assert.equal(D.blockedLocal(n,p.x,p.y,6,true),false,n.id+' entrada '+d);});
 }
 for(const r of rooms.values())for(const s of r.spawns){if(s.type==='moreia')continue; // mora dentro do poço
  M.withRoom(r,()=>assert.equal(D.blockedLocal(r,s.x,s.y,10,false),false,r.id+' '+s.type));}
 assert.equal(w.floor.exit.id,'sanctum');assert.ok(w.floor.exit.boss);
});
test('entrar numa sala adia o evento para o próximo quadro e apresenta a sala',()=>{
 const w=world();go(w,'tide');assert.equal(w.room.id,'tide');assert.equal(w.roomBanner.room,w.room);
 assert.ok(w.pending.some(e=>e.type==='roomEnter'&&e.first));
 C.step(w,{move:{x:0,y:0}},1/60);Ch.update(w,1/60);assert.ok(w.events.some(e=>e.type==='roomEnter'));assert.equal(w.pending.length,0);
});
test('maré: a água cresce, molha quem está perto da poça e atrasa o passo',()=>{
 const w=world();go(w,'tide');w.enemies.length=0;
 const [x0,y0,x1]=w.room.pools[0],edge={x:(x0+x1)/2,y:y0-14};
 assert.equal(Ch.wet(w,(x0+x1)/2,y0+10),true);assert.equal(Ch.wet(w,edge.x,edge.y),false);
 Object.assign(w.hero,edge);
 const t=Ch.TIDE;for(let n=0;n<Math.ceil((t.low+t.rise+0.3)*60);n++){w.time+=1/60;Ch.update(w,1/60);}
 assert.equal(w.tide.phase,'high');assert.equal(Ch.wet(w,edge.x,edge.y),true);assert.equal(w.hero.slow,0.58);
});
test('lanças: avisam, sobem e ferem o herói uma vez por ciclo',()=>{
 const w=world();go(w,'hall');w.enemies.length=0;w.grace=0;const trap=w.room.traps[0];
 Object.assign(w.hero,{x:trap.x,y:trap.y});const hp=w.hero.hp;let seen=new Set();
 for(let n=0;n<Math.ceil(Ch.TRAP.period*60)+2;n++){w.time+=1/60;w.hero.invuln=0;Ch.update(w,1/60);seen.add(Ch.trapState(w,trap).state);}
 assert.deepEqual([...seen].sort(),['down','up','warn']);assert.equal(hp-w.hero.hp,Ch.TRAP.damage);
});
test('salão escuro: o selo só cede com os quatro braseiros acesos',()=>{
 const w=world();go(w,'lantern');assert.equal(w.room.dark,true);
 assert.ok(Ch.lights(w).some(l=>l.hero));assert.equal(Ch.lights(w).filter(l=>l.fire).length,0);
 defeat(w);tick(w,{},30);assert.equal(w.room.cleared,false,'selado');
 const braziers=w.room.props.filter(p=>p.kind==='brazier');
 for(const p of braziers){Object.assign(w.hero,{x:p.x+20,y:p.y+12});const t=Ch.target(w);assert.ok(t,'alvo');assert.equal(Ch.interact(w),true);}
 assert.equal(w.room.sealed,false);tick(w,{},30);assert.equal(w.room.cleared,true);assert.equal(Ch.lights(w).filter(l=>l.fire).length,4);
});
test('cofre: a fonte devolve parte da vida, uma única vez',()=>{
 const w=world();go(w,'vault');const f=w.room.props.find(p=>p.healing);w.hero.hp=20;Object.assign(w.hero,{x:f.x+26,y:f.y});
 assert.equal(Ch.interact(w),true);assert.equal(w.hero.hp,20+Math.round(w.hero.maxHp*.55));w.hero.hp=20;assert.equal(Ch.interact(w),false);
});
test('livro da sala abre um registro próprio, com catálogo do capítulo',()=>{
 const w=world();Object.assign(w.hero,{x:146,y:137});const r=Records.read(w);assert.equal(r.entry.id,'archive');assert.equal(w.recordCatalog.length,7);assert.equal(w.recordCatalog[0].id,w.records[0]);
});
test('o Vigia muda de fase, invoca e solta ondas; depois o pergaminho ensina uma técnica e o portal abre',()=>{
 for(const [chosen,other] of [['whirlwind','frost'],['frost','whirlwind']]){
  const w=world();
  for(const id of [chosen,other]){tick(w,{skill:id},1);assert.equal(w.hero.state,'move');}
  assert.equal(P.learn(w,chosen),false);
  go(w,'sanctum');
  assert.equal(w.progression.phase,'boss');assert.ok(w.pending.some(e=>e.type==='bossIntro'));
  const [boss]=w.enemies;assert.equal(boss.boss,true);assert.ok(boss.hp>T.enemies.sentinela.hp);
  boss.aim={x:w.hero.x,y:w.hero.y-8};boss.volley=true;assert.equal(C.sentinelVolley(boss).length,3);
  w.grace=0;boss.hp=boss.maxHp*0.6;Ch.update(w,1/60);assert.equal(w.bossState.phase,2);
  assert.equal(w.enemies.filter(e=>e.type==='eco').length,2);
  boss.hp=boss.maxHp*0.3;Ch.update(w,1/60);assert.equal(w.bossState.phase,3);
  assert.equal(w.enemies.filter(e=>e.type==='mariposa').length,2);
  w.bossState.next=0;boss.state='idle';Ch.update(w,1/60);assert.ok(w.bossState.cast);
  for(let n=0;n<60;n++)Ch.update(w,1/60);assert.ok(w.hazards.some(z=>z.kind==='ring'));
  defeat(w);
  assert.equal(w.progression.phase,'reward');assert.equal(w.hazards.length,0);
  assert.equal(P.collect(w),false);
  Object.assign(w.hero,w.progression.scroll);
  assert.equal(P.collect(w),true);assert.equal(P.collect(w),false);
  assert.equal(w.progression.points,1);
  assert.equal(P.learn(w,chosen),true);assert.equal(P.learn(w,other),false);
  assert.equal(P.learn(w,chosen),false);
  w.hero.energy=0;tick(w,{skill:'technique'},1);assert.equal(w.hero.state,'move');
  w.hero.energy=100;tick(w,{skill:'technique'},1);assert.equal(w.hero.state,'skill');assert.equal(w.hero.skill,chosen);
  assert.equal(C.knowsSkill(w.hero,other),false);
  tick(w,{},90);assert.ok(w.chapterPortal);
  Object.assign(w.hero,{x:w.chapterPortal.x,y:w.chapterPortal.y,state:'move'});w.chapterPortal.t=2;Ch.update(w,1/60);assert.equal(w.leaving,true);
 }
});
test('o pergaminho não pode ser recolhido fora do santuário',()=>{
 const w=world();go(w,'sanctum');defeat(w);const s=w.progression.scroll;assert.ok(s);
 go(w,'vault');Object.assign(w.hero,{x:s.x,y:s.y});assert.equal(P.target(w),null);
});
test('bestiário: o casco do cascudo bloqueia de frente, golpe pesado o racha',()=>{
 const w=world();go(w,'tide');const e=w.enemies.find(e=>e.type==='cascudo');w.enemies=[e];
 e.state='idle';e.face={x:-1,y:0};Object.assign(w.hero,{x:e.x-30,y:e.y});
 const hp=e.hp;C.damageEnemy(w,e,20,40,{x:1,y:0});assert.ok(hp-e.hp<=4,'frente reduzida');
 C.damageEnemy(w,e,20,200,{x:1,y:0});assert.ok(e.shellBroken||w.events.some(v=>v.type==='shellBreak'));
});
test('bestiário: o ninho gera larvas, que somem junto com ele',()=>{
 const w=world();go(w,'coral');w.grace=0;const nest=w.enemies.find(e=>e.type==='ninho');
 w.enemies=[nest];Object.assign(w.hero,{x:nest.x+70,y:nest.y+60});
 for(let n=0;n<60*12&&!w.enemies.some(e=>e.type==='larva');n++){C.step(w,{move:{x:0,y:0}},1/60);w.hero.hp=w.hero.maxHp;}
 assert.ok(w.enemies.some(e=>e.type==='larva'),'larva nasceu');
 C.damageEnemy(w,nest,9999,0,{x:1,y:0});tick(w,{},90);
 assert.equal(w.enemies.filter(e=>e.dying<0).length,0);
});
test('baú de recompensa recebe a mesma base física do baú desenhado',()=>{
 const w=world(),p=C.spawnRewardChest(w);assert.ok(p);assert.deepEqual(p.footprint,{w:29,d:20});
});

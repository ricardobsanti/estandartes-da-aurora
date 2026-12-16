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
test('sala tem rotas físicas até livro, baú e fonte; bases sólidas bloqueiam',()=>{
 const w=world();assert.equal(w.floor.rooms.size,1);assert.equal(D.blockedLocal(w.room,w.hero.x,w.hero.y,6,true),false);
 for(const target of [{x:146,y:137},{x:390,y:284},{x:108,y:265}])assert.ok(reachable(w,target),JSON.stringify(target));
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
test('encontro usa três pontos livres e não coloca inimigos sobre o herói',()=>{
 const w=world();Object.assign(w.hero,{x:260,y:130});assert.equal(M.encounter(w),true);assert.equal(w.enemies.length,3);
 for(const e of w.enemies){assert.equal(D.blockedLocal(w.room,e.x,e.y,13,true),false);assert.ok(Math.hypot(e.x-w.hero.x,e.y-w.hero.y)>44);}
 assert.equal(M.encounter(w),false);
});
test('livro da sala abre um registro próprio, com catálogo dessa jornada',()=>{
 const w=world();Object.assign(w.hero,{x:146,y:137});const r=Records.read(w);assert.equal(r.entry.id,'archive');assert.equal(w.recordCatalog.length,1);assert.equal(w.recordCatalog[0].id,w.records[0]);
});
test('o pergaminho ensina uma das duas técnicas depois do Vigia',()=>{
 const tick=(w,input={},frames=55)=>{for(let n=0;n<frames;n++){
  C.step(w,{move:{x:0,y:0},...input},1/60);P.afterStep(w);
 }};
 const defeat=w=>{for(const e of w.enemies)C.damageEnemy(w,e,900,0,{x:1,y:0});tick(w);};
 for(const [chosen,other] of [['whirlwind','frost'],['frost','whirlwind']]){
  const w=world();
  for(const id of [chosen,other]){tick(w,{skill:id},1);assert.equal(w.hero.state,'move');}
  assert.equal(P.learn(w,chosen),false);
  M.encounter(w);defeat(w);
  assert.equal(w.progression.phase,'challenge');
  assert.equal(w.progression.scroll,null);
  assert.equal(M.encounter(w),true);
  const [boss]=w.enemies;
  assert.equal(boss.boss,true);assert.ok(boss.hp>T.enemies.sentinela.hp);
  boss.aim={x:w.hero.x,y:w.hero.y-8};boss.volley=true;
  assert.equal(C.sentinelVolley(boss).length,3);
  defeat(w);
  assert.equal(w.progression.phase,'reward');
  assert.equal(P.collect(w),false);
  assert.equal(M.encounter(w),false);
  Object.assign(w.hero,w.progression.scroll);
  assert.equal(P.collect(w),true);assert.equal(P.collect(w),false);
  assert.equal(w.progression.points,1);
  assert.equal(P.learn(w,chosen),true);assert.equal(P.learn(w,other),false);
  assert.equal(P.learn(w,chosen),false);
  assert.equal(w.progression.points,0);
  tick(w,{skill:chosen},1);assert.equal(w.hero.state,'skill');
  assert.equal(C.knowsSkill(w.hero,other),false);
  assert.equal(M.encounter(w),true);defeat(w);
  assert.equal(w.progression.scroll,null);
  assert.equal(w.progression.points,0);
 }
});
test('baú de recompensa recebe a mesma base física do baú desenhado',()=>{
 const w=world(),p=C.spawnRewardChest(w);assert.ok(p);assert.deepEqual(p.footprint,{w:29,d:20});
});

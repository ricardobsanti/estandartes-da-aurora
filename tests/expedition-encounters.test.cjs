const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),Ch=require('../dist/isometrico/chapter.js'),F=require('../dist/isometrico/chapter-forest.js'),G=require('../dist/isometrico/chapter-gardens.js'),E=require('../dist/isometrico/expedition-encounters.js');
const definitions={archive:Ch.ROOMS,glasshouse:G.rooms,forest:F.rooms};
function world(seed,id){return{floor:{id,seed,rooms:new Map(Object.entries(definitions[id]).map(([key,r])=>[key,{id:key,boss:r.boss,miniboss:r.miniboss,forest:r.forest,spawns:r.spawns.map(([type,x,y,extra])=>({type,x,y,...extra}))}]))}};}
const group=room=>room.spawns.map(s=>s.type).sort().join('|');
test('120 sementes por capítulo usam apenas seu bestiário, com orçamento, vida e papéis limitados',()=>{
 for(const id of Object.keys(definitions)){const variations={};for(let seed=1;seed<=120;seed++){
  const w=world(seed,id);E.prepare(w);for(const room of w.floor.rooms.values()){
   const plan=room.encounterPlan;assert.equal(room.spawns.length,definitions[id][room.id].spawns.length);
   if(plan.protected){assert.deepEqual(plan.chosen,plan.original);continue;}
   (variations[room.id]??=new Set()).add(group(room));assert.ok(plan.choices>0,room.id);
   assert.ok(plan.score>=plan.budget*.88-1e-8&&plan.score<=plan.budget*1.12+1e-8,room.id);
   assert.ok(plan.hp>=plan.baseHp*.78&&plan.hp<=plan.baseHp*1.22,room.id);
   for(const spawn of room.spawns){assert.ok(E.rosters[id].includes(spawn.type));assert.ok(C.AI[spawn.type]||['eco','sentinela'].includes(spawn.type));}
   const roles=room.spawns.map(s=>E.profiles[s.type][1]);assert.ok(roles.filter(r=>r==='ranged').length<=plan.maxRange);assert.ok(roles.filter(r=>r==='fly').length<=plan.maxFly);
  }
 }for(const [room,sets]of Object.entries(variations))assert.ok(sets.size>1,id+': '+room);}
});
test('ninhos, mariposas do puzzle, salas calmas, miniboss e chefes preservam sua função',()=>{
 for(let seed=1;seed<=40;seed++)for(const id of Object.keys(definitions)){
  const w=world(seed,id);E.prepare(w);for(const room of w.floor.rooms.values()){
   if(room.id==='coral')assert.equal(room.spawns.filter(s=>s.type==='ninho').length,2);
   if(room.id==='lantern')assert.ok(room.spawns.filter(s=>s.type==='mariposa').length>=2);
   if(room.boss||room.miniboss||room.forest?.miniboss||!definitions[id][room.id].spawns.length)assert.deepEqual(room.spawns.map(s=>s.type),definitions[id][room.id].spawns.map(s=>s[0]));
  }
 }
});
test('composição é reproduzível e não altera os templates nem troca novamente ao revisitar',()=>{
 for(const id of Object.keys(definitions)){
  const source=JSON.stringify(definitions[id]),a=world(47,id),b=world(47,id);E.prepare(a);E.prepare(b);const before=JSON.stringify([...a.floor.rooms]);assert.equal(JSON.stringify([...b.floor.rooms]),before);E.prepare(a);assert.equal(JSON.stringify([...a.floor.rooms]),before);assert.equal(JSON.stringify(definitions[id]),source);
 }
});

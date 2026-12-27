const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),Ch=require('../dist/isometrico/chapter.js'),F=require('../dist/isometrico/chapter-forest.js'),G=require('../dist/isometrico/chapter-gardens.js'),P=require('../dist/isometrico/expedition-population.js');
const world=(seed,id)=>{const w=C.createWorld(seed);M.prepare(w,id);return w;};
const positions=w=>[...w.floor.rooms.values()].map(r=>[r.id,r.spawns.map(s=>[s.type,s.x,s.y]),r.props.filter(p=>p.chest).map(p=>[p.x,p.y,p.lootTable])]);
test('população varia nos três capítulos, conserva as quantidades e começa fora de entradas, pontes e sólidos',()=>{
 for(const id of ['archive','glasshouse','forest']){
  const seen=new Set(),source={archive:Ch.ROOMS,glasshouse:G.rooms,forest:F.rooms}[id];
  for(let seed=1;seed<=50;seed++){
   const w=world(seed,id);seen.add(JSON.stringify(positions(w)));
   for(const room of w.floor.rooms.values())M.withRoom(room,()=>{
    assert.equal(room.spawns.length,source[room.id]?.spawns.length||0);assert.equal(room.props.filter(p=>p.chest).length,room.id==='archive'?1:source[room.id].props.filter(p=>p[0]==='chest').length);
    if(room.miniboss)return; // salas grandes têm posições escolhidas à mão (iso-room.test.cjs confere os pontos livres)
    for(const s of room.spawns){const radius=C.enemyTuning(s).radius;assert.equal(P.reserved(room,s,radius),false,id+': '+room.id);assert.equal(D.blockedLocal(room,s.x,s.y,radius,false),false,id+': '+room.id);}
    for(const chest of room.props.filter(p=>p.chest)){const free={...room,props:room.props.filter(p=>p!==chest)};assert.equal(P.reserved(room,chest,22),false,room.id);assert.equal(D.blockedLocal(free,chest.x,chest.y,22,false),false,room.id);}
    for(let i=0;i<room.spawns.length;i++)for(let j=i+1;j<room.spawns.length;j++){const a=room.spawns[i],b=room.spawns[j];assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=C.enemyTuning(a).radius+C.enemyTuning(b).radius+10,room.id);}
   });
  }assert.equal(seen.size,50,id);
 }
});
test('semente reproduz posições e revisitar a sala não sorteia encontros nem baús novamente',()=>{
 for(const id of ['archive','glasshouse','forest']){
  const a=world(47,id),before=positions(a);P.prepare(a);assert.deepEqual(positions(a),before);for(const r of a.floor.rooms.values())C.enterRoom(a,r,null);assert.deepEqual(positions(a),before);assert.deepEqual(positions(world(47,id)),before);
 }
});
test('chefes conservam a arena e monstros preservam a margem do rio e o lado dos saltos',()=>{
 for(const id of ['archive','glasshouse','forest'])for(let seed=1;seed<=12;seed++){
  const w=world(seed,id);for(const room of w.floor.rooms.values())for(const spawn of room.spawns){
   if(spawn.boss){assert.ok(Math.hypot(spawn.x-280,spawn.y-180)<125,room.id);assert.equal(room.spawns.filter(s=>s.boss).length,1);}
   if(room.gap)assert.ok(spawn.y<room.gap.near-12||spawn.y>room.gap.far+12);
  }
 }
});
test('baús de recompensa variam de lugar e deixam as travessias desocupadas',()=>{
 for(const [id,roomId]of [['archive','tide'],['glasshouse','canopy'],['forest','riverBend']]){
  const seen=new Set();for(let seed=1;seed<=15;seed++){
   const w=world(seed,id),room=[...w.floor.rooms.values()].find(r=>r.id===roomId);C.enterRoom(w,room,null);const chest=C.spawnRewardChest(w);assert.ok(chest,roomId);assert.equal(P.reserved(room,chest,22),false,roomId);seen.add(chest.x+':'+chest.y);
  }assert.ok(seen.size>10,roomId);
 }
});
test('loot repousa em lugar acessível sem mudar o item ou a quantidade e sem novo sorteio',()=>{
 for(const roomId of ['riverBend','rootBridge','seasons']){
  const w=world(47,'forest');w.room=[...w.floor.rooms.values()].find(r=>r.id===roomId);const item={id:'tonic',qty:3,x:256,y:192,vx:10,vy:20};P.settle(w,item);assert.equal(P.safe(w.room,item,3),true,roomId);assert.equal(item.id,'tonic');assert.equal(item.qty,3);const before={...item};P.settle(w,item);assert.deepEqual(item,before);
 }
});

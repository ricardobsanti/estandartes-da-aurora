const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),Ch=require('../dist/isometrico/chapter.js'),F=require('../dist/isometrico/chapter-forest.js'),N=require('../dist/isometrico/forest-navigation.js');
const world=(seed,id)=>{const w=C.createWorld(seed);M.prepare(w,id);return w;};
const signature=w=>[...w.floor.rooms.values()].map(r=>r.id+':'+r.gx+','+r.gy).join('|');
test('três capítulos variam a sequência por semente, sem duplicar salas ou alterar uma expedição em andamento',()=>{
 for(const id of ['archive','glasshouse','forest']){const seen=new Set();for(let seed=1;seed<=30;seed++){
  const w=world(seed,id),rooms=[...w.floor.rooms.values()],ids=new Set(rooms.map(r=>r.id));assert.equal(ids.size,rooms.length);assert.equal(rooms.length,{archive:10,glasshouse:16,forest:23}[id]);assert.ok(w.floor.start);assert.ok(w.floor.exit.boss);seen.add(signature(w));
  const before=signature(w);C.enterRoom(w,rooms[1],null);C.enterRoom(w,w.floor.start,null);assert.equal(signature(w),before);
  for(const r of rooms)for(const dir of Object.keys(r.doors)){const next=D.neighbor(w.floor,r,dir);assert.ok(next,id+': '+r.id);assert.ok(next.doors[D.OPPOSITE[dir]]||(r.secret&&next.traversal?.platforms.some(p=>p.secret===D.OPPOSITE[dir])));if(!r.exitLocks?.[dir]){M.withRoom(r,()=>{const p=D.entryPoint(D.OPPOSITE[dir]);assert.equal(D.blockedLocal(r,p.x,p.y,6,true),false,id+': '+r.id+' '+dir);});}}
 }/* na Estufa, as salas grandes são fixas: sobram duas trocas */assert.ok(seen.size>={archive:5,glasshouse:4,forest:5}[id],id+': '+seen.size);assert.equal(signature(world(47,id)),signature(world(47,id)));}
});
test('Capítulo I: as duas salas grandes e o meio do caminho ficam no lugar, e só o mini-chefe abre a saída',()=>{
 const at={hall:'2,-1',mirror:'3,-1',cistern:'4,1',sanctum:'3,1',vault:'1,1'};
 for(let seed=1;seed<=20;seed++){const w=world(seed,'archive'),find=id=>[...w.floor.rooms.values()].find(r=>r.id===id);
  for(const [id,xy]of Object.entries(at)){const r=find(id);assert.equal(r.gx+','+r.gy,xy,id);}
  assert.deepEqual(find('hall').exitLocks,{e:true});assert.deepEqual(find('cistern').exitLocks,{w:true});
  const large=[...w.floor.rooms.values()].filter(r=>r.bounds);assert.deepEqual(large.map(r=>r.id).sort(),['cistern','hall']);assert.ok(large.every(r=>r.miniboss&&r.roam&&r.encounterPlan.protected));}
});
test('Capítulo II: as salas grandes ficam no lugar e só o mini-chefe abre a saída; o Horto continua acessível',()=>{
 for(let seed=1;seed<=20;seed++){const w=world(seed,'glasshouse'),large=[...w.floor.rooms.values()].filter(r=>r.bounds&&!r.ilha);assert.deepEqual(large.map(r=>r.id),['trellis','vines','antechamber']);
  const [r,v,g]=large;assert.equal(r.gx+','+r.gy,'1,0');assert.deepEqual(r.exitLocks,{e:true});assert.ok(large.every(r=>r.miniboss&&r.roam&&r.encounterPlan.protected));assert.equal(D.neighbor(w.floor,r,'n').id,'dew');
  assert.equal(v.gx+','+v.gy,'5,0');assert.deepEqual(v.exitLocks,{s:true});assert.equal(D.neighbor(w.floor,v,'w').id,'spectrum');assert.ok(D.neighbor(w.floor,v,'s'));
  assert.equal(g.gx+','+g.gy,'3,1');assert.deepEqual(g.exitLocks,{s:true});assert.equal(D.neighbor(w.floor,g,'s').id,'heart');}
});
test('Capítulo III: a Clareira dos Carvalhos fica no lugar, no caminho de todos, e só o mini-chefe abre a saída',()=>{
 for(let seed=1;seed<=20;seed++){const w=world(seed,'forest'),large=[...w.floor.rooms.values()].filter(r=>r.bounds&&!r.ilha);assert.deepEqual(large.map(r=>r.id).sort(),['grove','hamlet','kiln']);const r=large.find(r=>r.id==='grove');
  assert.equal(r.gx+','+r.gy,'2,0');assert.deepEqual(r.exitLocks,{e:true});assert.ok(r.miniboss&&r.roam&&r.encounterPlan.protected&&r.mata);
  // Sem passar por ela não se chega aos selos nem ao Cerval.
  const seen=new Set(),q=[w.floor.start];while(q.length){const s=q.shift();if(seen.has(s.id))continue;seen.add(s.id);if(s===r)continue;for(const d of Object.keys(s.doors))q.push(D.neighbor(w.floor,s,d));}
  assert.ok(seen.has('grove'));for(const id of ['seedCircle','seasons','warden','elder'])assert.equal(seen.has(id),false,id+' semente '+seed);}
});
test('Capítulo III: a Carvoaria Velha guarda a passagem para o fim da mata, e só a Serpente-Fornalha abre a saída',()=>{
 for(let seed=1;seed<=20;seed++){const w=world(seed,'forest'),r=[...w.floor.rooms.values()].find(r=>r.id==='kiln');
  assert.equal(r.gx+','+r.gy,'4,1');assert.deepEqual(r.exitLocks,{s:true});assert.ok(r.miniboss&&r.roam&&r.encounterPlan.protected&&r.mata);
  assert.equal(D.neighbor(w.floor,r,'s').id,'lastGate');assert.ok(Object.keys(r.doors).some(d=>D.neighbor(w.floor,r,d).id==='seasons'));
  const seen=new Set(),q=[w.floor.start];while(q.length){const s=q.shift();if(seen.has(s.id))continue;seen.add(s.id);if(s===r||s.id==='rootVault')continue;for(const d of Object.keys(s.doors))q.push(D.neighbor(w.floor,s,d));} // o relicário é o atalho secreto das comportas
  assert.ok(seen.has('kiln'));assert.equal(seen.has('lastGate'),false);assert.equal(seen.has('elder'),false);}
});
test('Capítulo III: a Aldeia Afogada fica entre as quedas e as Estações, e só o Sapo-Sineiro abre a saída',()=>{
 for(let seed=1;seed<=20;seed++){const w=world(seed,'forest'),r=[...w.floor.rooms.values()].find(r=>r.id==='hamlet');
  assert.equal(r.gx+','+r.gy,'6,1');assert.deepEqual(r.exitLocks,{w:true,e:true},'a oeste, o mini-chefe; a leste, a comporta');assert.ok(r.miniboss&&r.roam&&r.encounterPlan.protected&&r.mata);
  assert.deepEqual(['n','e','w'].map(d=>D.neighbor(w.floor,r,d).id),['falls','moonPool','seasons']);}
});
test('comportas e plataformas secretas conservam dependências em vinte florestas e estufas diferentes',()=>{
 for(let seed=1;seed<=20;seed++){
  let w=world(seed,'forest');const clareira=[...w.floor.rooms.values()].find(r=>r.id==='grove');assert.deepEqual(clareira.exitLocks,{e:true});clareira.exitLocks={};const carvoaria=[...w.floor.rooms.values()].find(r=>r.id==='kiln');assert.deepEqual(carvoaria.exitLocks,{s:true});carvoaria.exitLocks={};const aldeia=[...w.floor.rooms.values()].find(r=>r.id==='hamlet');assert.deepEqual(aldeia.exitLocks,{w:true,e:true});delete aldeia.exitLocks.w;const reached=new Set(),queue=[w.floor.start];while(queue.length){const r=queue.shift();if(reached.has(r.id))continue;reached.add(r.id);for(const dir of Object.keys(r.doors))if(!r.exitLocks?.[dir])queue.push(D.neighbor(w.floor,r,dir));}assert.ok(reached.has('seedCircle'));assert.ok(reached.has('seasons'));assert.ok(reached.has('warden'));
  for(const gate of F.gates){const r=[...w.floor.rooms.values()].find(r=>r.id===gate[0]),next=[...w.floor.rooms.values()].find(r=>r.id===gate[1]);assert.equal(Math.abs(r.gx-next.gx)+Math.abs(r.gy-next.gy),1);}
  F.activate(w,'nascente');F.activate(w,'cascata');F.update(w,5.3);for(const r of w.floor.rooms.values())assert.ok(!Object.values(r.exitLocks||{}).some(Boolean));
  w=world(seed,'glasshouse');for(const id of ['dew','prism']){const r=[...w.floor.rooms.values()].find(r=>r.id===id),platform=r.traversal.platforms.find(p=>p.secret),next=D.neighbor(w.floor,r,platform.secret);assert.ok(next.secret);}
 }
});
test('monstros contornam o tronco sem atravessá-lo e mantêm progresso',()=>{
 const w=world(47,'forest'),r=[...w.floor.rooms.values()].find(r=>r.id==='fernTrail'),p=r.props.find(p=>p.kind==='forestTree');w.room={...r,props:[p],forest:{...r.forest,water:false}};const cx=p.x-6,cy=p.y-6;w.enemies=[C.spawnEnemy({type:'loboMusgo',x:cx-65,y:cy},0)];Object.assign(w.hero,{x:cx+65,y:cy});let turn=0;
 for(let i=0;i<500;i++){const e=w.enemies[0],before={x:e.x,y:e.y};N.move(w,e,{...F.enemyData.loboMusgo,speed:65},1/60);assert.equal(D.blockedLocal(w.room,e.x,e.y,7,false),false);assert.ok(Math.hypot(e.x-before.x,e.y-before.y)<1.2);turn=Math.max(turn,Math.abs(e.y-cy));}
 assert.ok(turn>15);assert.ok(Math.hypot(w.enemies[0].x-w.hero.x,w.enemies[0].y-w.hero.y)<12);
});
test('cinco monstros atravessam em fila nas duas orientações sem empilhar ou sair do tablado',()=>{
 for(const axis of ['x','y']){const w=world(47,'forest'),r=[...w.floor.rooms.values()].find(r=>r.forest.water&&r.forest.riverAxis===axis);w.room=r;const center=axis==='x'?256:191,lane=axis==='x'?192:256,at=(u,v)=>axis==='x'?{x:u,y:v}:{x:v,y:u};Object.assign(w.hero,at(center+110,lane));w.enemies=Array.from({length:5},(_,i)=>C.spawnEnemy({type:'loboMusgo',...at(center-60-i*21,lane)},i));let pairs=0;
 for(let n=0;n<1200;n++){
  for(const e of w.enemies)N.move(w,e,{...F.enemyData.loboMusgo,speed:60},1/60);N.separate(w,1/60);
  for(const e of w.enemies)assert.equal(D.blockedLocal(r,e.x,e.y,7,false),false,axis);
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(F.onBridge(r,w.enemies[i].x,w.enemies[i].y)&&F.onBridge(r,w.enemies[j].x,w.enemies[j].y)){assert.ok(Math.hypot(w.enemies[i].x-w.enemies[j].x,w.enemies[i].y-w.enemies[j].y)>=16,axis);pairs++;}
 }assert.ok(pairs>10);assert.ok(w.enemies.every(e=>N.point(r,e).u>center+65),axis);}
});
test('o acampamento só aparece depois da metade do caminho até o chefe',()=>{
 for(let seed=1;seed<=30;seed++)for(const [id,nome]of [['glasshouse','camp'],['forest','lanternCamp']]){
  const w=world(seed,id),all=[...w.floor.rooms.values()],agua=new Set((id==='forest'?F.gates:[]).flatMap(([a,b])=>[a+'>'+b,b+'>'+a])),dist=new Map([[w.floor.start.id,0]]),q=[w.floor.start];
  while(q.length){const r=q.shift();for(const d of Object.keys(r.doors)){const n=D.neighbor(w.floor,r,d);if(!n||dist.has(n.id)||agua.has(r.id+'>'+n.id))continue;dist.set(n.id,dist.get(r.id)+1);q.push(n);}}
  const camp=dist.get(nome),chefe=dist.get(all.find(r=>r.boss).id);assert.ok(camp/chefe>=.5&&camp<chefe+1,id+' '+seed+': '+camp+' de '+chefe);
  // Nenhum caminho mais curto: sem as salas que ficam antes dele, não se chega.
  assert.ok(camp>=7,id+': '+camp);}
});
test('os acampamentos ficam no mesmo lugar em toda expedição, sempre antes do guardião',()=>{
 for(let seed=1;seed<=20;seed++)for(const [id,nome,xy,fim]of [['glasshouse','camp','4,2','heart'],['forest','lanternCamp','7,-1','elder']]){
  const w=world(seed,id),r=[...w.floor.rooms.values()].find(r=>r.id===nome);assert.equal(r.gx+','+r.gy,xy);assert.ok(r.ilha);assert.equal(r.exitLocks&&Object.values(r.exitLocks).some(Boolean)||false,false);
  assert.ok(Object.keys(r.doors).every(d=>D.neighbor(w.floor,r,d).id!==fim));}
});

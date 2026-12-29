const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js');
const Ch=require('../dist/isometrico/chapter.js'),L=require('../dist/isometrico/light-puzzle.js'),Map_=require('../dist/isometrico/chapter-map.js');
Object.assign(D.INNER,M.B);
function world(id,seed=7){const w=C.createWorld(seed);M.prepare(w,id);return w;}
function enter(w,id){const room=[...w.floor.rooms.values()].find(r=>r.id===id);C.enterRoom(w,room,Object.keys(room.doors)[0]);Ch.update(w,1/60);return room;}
function tick(w,seconds){for(let t=0;t<seconds;t+=1/60){w.time+=1/60;Ch.update(w,1/60);}}
// Brute force over every orientation: returns the solutions and the turns each needs from the start.
function solutions(light){
 const N=light.pieces.map(p=>p.kind==='lightPrism'?3:4),start=light.pieces.map(p=>p.state),out=[];
 for(let c=0;c<N.reduce((a,b)=>a*b,1);c++){let v=c;const st=N.map(n=>{const s=v%n;v=Math.floor(v/n);return s;});light.pieces.forEach((p,i)=>p.state=st[i]);
  if(L.lit(light,L.trace(light).hits).every(Boolean))out.push({st,cost:st.reduce((a,s,i)=>a+(s-start[i]+N[i])%N[i],0)});}
 light.pieces.forEach((p,i)=>p.state=start[i]);return out;
}
function solve(w,room,state){const light=room.light;light.pieces.forEach((p,i)=>{while(p.state!==state[i]){Object.assign(w.hero,{x:p.x,y:p.y+20,state:'move'});const t=Ch.target(w);assert.ok(t);assert.match(t.text,/Girar/);t.act();}});}

test('espelhos do Capítulo I: começam apagados, têm uma única rota até o selo e o selo cede após a luz se manter',()=>{
 const w=world('archive'),room=enter(w,'mirror');
 assert.equal(room.sealed,true);assert.equal(room.dark,true);assert.ok(room.light);
 assert.equal(L.lit(room.light,room.light.hits).some(Boolean),false,'a sala não pode começar resolvida');
 const found=solutions(room.light),main=new Set(found.map(s=>s.st.slice(0,4).join('')));
 assert.equal(main.size,1,'só uma combinação dos quatro espelhos do caminho');assert.ok(Math.min(...found.map(s=>s.cost))>=6,'exige vários giros');
 w.enemies=[];solve(w,room,found[0].st);
 tick(w,.5);assert.equal(room.light.solved,false,'a luz precisa se manter um instante');
 tick(w,1);assert.equal(room.light.solved,true);assert.equal(room.sealed,false);
 assert.ok(!Map_.markers({...room,visited:true}).some(m=>m.kind==='puzzle'),'o mapa não aponta enigmas');
 const before=room.light.pieces.map(p=>p.state);Object.assign(w.hero,{x:room.light.pieces[0].x,y:room.light.pieces[0].y+20,state:'move'});
 assert.equal(L.target(w),null,'resolvido, o enigma não gira mais');assert.deepEqual(room.light.pieces.map(p=>p.state),before);
});

test('mariposas no feixe bloqueiam a luz, se queimam e são atraídas por ela',()=>{
 const w=world('archive'),room=enter(w,'mirror'),light=room.light;
 const st=solutions(light)[0].st;light.pieces.forEach((p,i)=>p.state=st[i]);
 const moth=C.spawnEnemy({type:'mariposa',x:256,y:200},900);moth.state='idle';w.enemies=[moth];
 Ch.update(w,1/60);assert.equal(light.targets[0].on,false,'a mariposa sobre o feixe apaga o selo');assert.ok(moth.burn>0,'a luz queima a mariposa');
 const lure=L.lure(w,{x:300,y:200});assert.ok(lure);assert.ok(Math.hypot(lure.x-256,lure.y-200)<1,'o ponto de atração fica sobre o feixe');
 w.enemies=[];Ch.update(w,1/60);assert.equal(light.targets[0].on,true);
});

test('um golpe gira cada espelho uma única vez, mesmo durante toda a janela ativa',()=>{
 const w=world('archive'),room=enter(w,'mirror'),p=room.light.pieces[0];w.enemies=[];
 const before=p.state,step={windup:.1,active:.1,reach:30,arc:150};
 Object.assign(w.hero,{x:p.x,y:p.y-22,state:'attack',attackStep:step,attackDir:{x:0,y:1}});
 for(const t of [.11,.14,.17,.19]){w.hero.t=t;Ch.update(w,1/60);}
 assert.equal(p.state,(before+1)%4);
 w.hero.attackStep={...step};w.hero.t=.12;Ch.update(w,1/60);assert.equal(p.state,(before+2)%4,'o golpe seguinte gira de novo');
});

test('prismas do Capítulo II: cada flor só desperta com a sua cor e as três precisam brilhar juntas',()=>{
 const w=world('glasshouse'),room=enter(w,'spectrum'),light=room.light;w.enemies=[];
 assert.equal(light.mode,'flowers');assert.equal(light.targets.length,3);assert.equal(new Set(light.targets.map(t=>t.color)).size,3);
 const found=solutions(light);assert.equal(found.length,1,'uma única solução');assert.ok(found[0].cost>=8);
 const prism=light.pieces.find(p=>p.kind==='lightPrism'),k=found[0].st[light.pieces.indexOf(prism)];
 // Com o prisma girado errado, as cores chegam às flores trocadas.
 light.pieces.forEach((p,i)=>p.state=p===prism?(k+1)%3:found[0].st[i]);Ch.update(w,1/60);
 assert.equal(light.targets.some(t=>t.on),false);assert.ok(light.targets.some(t=>t.wrong),'a flor nota a cor errada');
 solve(w,room,found[0].st);tick(w,1.3);assert.equal(light.solved,true);assert.equal(room.sealed,false);
});

test('dificuldade sobe por capítulo: vida e dano das criaturas, chefes ainda mais, perigos do cenário iguais',()=>{
 for(const [id,hp,damage,boss_] of [['archive',1.2,1.5,1.5],['glasshouse',1.45,1.8,1.7],['forest',1.6,2,1.85]]){
  const w=world(id),room=[...w.floor.rooms.values()].find(r=>!r.calm&&!r.boss&&r.spawns.length&&!r.forest?.miniboss);C.enterRoom(w,room,Object.keys(room.doors)[0]);
  assert.equal(w.floor.difficulty.hp,hp);
  for(const e of w.enemies)assert.equal(e.maxHp,Math.round(Math.round(C.enemyTuning(e).hp*hp)*(e.marca?1.35:1)),id+' '+e.type);
  const boss=w.floor.exit;C.enterRoom(w,boss,Object.keys(boss.doors)[0]);const b=w.enemies.find(e=>e.boss);
  assert.equal(b.maxHp,Math.round(C.enemyTuning(b).hp*boss_),id+' chefe');assert.equal(b.hp,b.maxHp);
  Object.assign(w.hero,{hp:100,invul:0,state:'move'});C.hurtHero(w,20,w.hero.x+10,w.hero.y,b);assert.equal(100-w.hero.hp,Math.max(Math.ceil(20*damage/2),Math.round(20*damage)-C.heroStats(w).defense));
  Object.assign(w.hero,{hp:100,invul:0,state:'move'});C.hurtHero(w,20,w.hero.x+10,w.hero.y,null);assert.equal(100-w.hero.hp,Math.max(1,20-C.heroStats(w).defense),'perigo do cenário');
 }
});

test('fora dos capítulos (masmorra avulsa) nada muda',()=>{
 const w=C.createWorld(3);assert.equal(w.floor.difficulty,undefined);
 Object.assign(w.hero,{hp:100,invul:0,state:'move'});C.hurtHero(w,20,w.hero.x+10,w.hero.y,{type:'eco'});assert.equal(100-w.hero.hp,Math.max(1,20-C.heroStats(w).defense));
});

test('capítulos têm 10, 16 e 23 salas, com enigma no meio do percurso e totens mais longos na Floresta',()=>{
 const forest=world('forest'),totems=['seedCircle','seasons'].map(id=>[...forest.floor.rooms.values()].find(r=>r.id===id));
 assert.deepEqual(totems.map(r=>r.forest.puzzle),[[1,2,1,0],[0,1,2,1]],'a ordem das Estações é a inversa do Círculo');
 for(const [id,size,puzzle,middle] of [['archive',10,'mirror',true],['glasshouse',16,'spectrum',true],['forest',23,'seasons',false]]){
  const w=world(id);assert.equal(w.floor.rooms.size,size,id);
  // Na Floresta, as passagens submersas mudam o percurso; lá basta o selo das Estações existir.
  if(!middle){assert.ok([...w.floor.rooms.values()].find(r=>r.id===puzzle).sealed);continue;}
  const start=w.floor.start,goal=w.floor.exit,seen=new Map([[start,null]]),queue=[start];
  for(const r of queue)for(const d of Object.keys(r.doors)){const n=w.floor.rooms.get(D.key(r.gx+D.STEP[d][0],r.gy+D.STEP[d][1]));if(n&&!seen.has(n)){seen.set(n,r);queue.push(n);}}
  const path=[];for(let r=goal;r;r=seen.get(r))path.unshift(r);
  const at=path.findIndex(r=>r.id===puzzle);assert.ok(at>0&&at<path.length-1,id+': enigma no caminho');
  assert.ok(Math.abs(at/(path.length-1)-.5)<.2,id+': enigma perto do meio ('+at+'/'+(path.length-1)+')');
 }
});

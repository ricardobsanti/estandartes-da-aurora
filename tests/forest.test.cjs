const {test}=require('node:test'),assert=require('node:assert/strict');
const Bag=require('../dist/santuario/bag.js'),D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),Ch=require('../dist/isometrico/chapter.js'),F=require('../dist/isometrico/chapter-forest.js'),P=require('../dist/isometrico/room-progression.js'),{create}=require('../dist/kalandra/campaign.js');
Object.assign(D.INNER,M.B);Object.assign(D.DOOR.n,{x:256,y:M.B.y0});Object.assign(D.DOOR.s,{x:256,y:M.B.y1});Object.assign(D.DOOR.w,{x:M.B.x0,y:192});Object.assign(D.DOOR.e,{x:M.B.x1,y:192});
const world=()=>{const w=C.createWorld(47);M.prepare(w,'forest');return w};
// As salas de uma tela só; a grande (Clareira dos Carvalhos) tem medidas próprias e testes em turn-battle.test.cjs.
const pequenas=w=>[...w.floor.rooms.values()].filter(r=>r.forest);
test('floresta tem 23 salas conectadas, portas recíprocas e entradas transitáveis',()=>{
 const w=world();assert.equal(w.floor.rooms.size,23);const seen=new Set(),visit=r=>{const k=D.key(r.gx,r.gy);if(seen.has(k))return;seen.add(k);for(const d of Object.keys(r.doors)){const [dx,dy]=D.STEP[d],n=w.floor.rooms.get(D.key(r.gx+dx,r.gy+dy));assert.ok(n);assert.ok(n.doors[D.OPPOSITE[d]]);if(!r.exitLocks?.[d]||r.forest)M.withRoom(r,()=>{const p=D.entryPoint(D.OPPOSITE[d]);assert.equal(D.blockedLocal(r,p.x,p.y,6,true),false,`${r.id}: ${d}`);});visit(n)}};visit(w.floor.start);assert.equal(seen.size,23);assert.equal([...w.floor.rooms.values()].filter(r=>r.secret).length,3);assert.equal([...w.floor.rooms.values()].filter(r=>r.boss).length,1);assert.equal([...w.floor.rooms.values()].filter(r=>r.forest?.miniboss).length,1);
});
test('totens reiniciam erro, mostram progresso e abrem passagem somente na sequência certa',()=>{
 const w=world(),r=[...w.floor.rooms.values()].find(r=>r.id==='seedCircle');C.enterRoom(w,r,null);const touch=i=>{const p=r.props.find(p=>p.kind==='forestTotem'&&p.symbol===i);w.hero.x=p.x;w.hero.y=p.y+15;w.hero.state='move';assert.ok(F.target(w));F.target(w).act();};touch(0);assert.equal(r.forest.step,0);assert.equal(r.sealed,true);for(const n of r.forest.puzzle)touch(n);assert.equal(r.sealed,false);assert.equal(r.forest.solved,true);assert.equal(F.target(w),null);
});
test('oito espécies têm IA registrada, vida finita e conseguem combater por vários segundos',()=>{
 const w=world();for(const type of Object.keys(F.enemyData)){const r=[...w.floor.rooms.values()].find(r=>r.spawns.some(s=>s.type===type));C.enterRoom(w,r,null);w.hero.hp=w.hero.maxHp=9999;for(let n=0;n<240;n++){C.step(w,{move:{x:0,y:0}},1/60);Ch.update(w,1/60);}for(const e of w.enemies){assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.hp),type);}}
});
test('chefe final tem três fases e ataques da floresta sem depender das ondas dos Jardins',()=>{
 const w=world(),r=[...w.floor.rooms.values()].find(r=>r.boss);C.enterRoom(w,r,null);w.grace=0;const e=w.enemies[0];e.hp=e.maxHp*.6;Ch.update(w,.02);assert.equal(w.bossState.phase,2);e.hp=e.maxHp*.25;Ch.update(w,.02);assert.equal(w.bossState.phase,3);F.cast(w,3);assert.ok(w.hazards.length>=4);assert.equal(r.garden,undefined);
});
test('capítulo III exige concluir o II e salva a conclusão uma vez',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},campaign=create(storage,Bag);campaign.finishPrologue();campaign.acceptMantle();assert.equal(campaign.unlocked(campaign.read(),'forest'),false);let saved=campaign.read();saved.completed=['archive','glasshouse'];storage.setItem('estandartes-kalandra:v1',JSON.stringify(saved));assert.equal(campaign.unlocked(campaign.read(),'forest'),true);const w=world();assert.ok(campaign.enterChapter(w));const r=[...w.floor.rooms.values()].find(r=>r.boss);C.enterRoom(w,r,null);r.cleared=true;w.progression.phase='mastered';assert.ok(campaign.returnFromChapter(w));assert.equal(campaign.returnFromChapter(w),false);assert.ok(campaign.read().completed.includes('forest'));
});

test('erupções de água avisam antes do dano e o salto evita a área ativa',()=>{
 const w=world(),r=[...w.floor.rooms.values()].find(r=>r.boss);C.enterRoom(w,r,null);w.hero.invul=0;w.hero.state='move';w.hero.x=240;w.hero.y=190;const hp=w.hero.hp;F.cast(w,1);const z=w.hazards[0];w.hero.x=z.x;w.hero.y=z.y;F.update(w,.5);assert.equal(w.hero.hp,hp);w.hero.lift=20;F.update(w,.65);assert.equal(w.hero.hp,hp);w.hero.lift=0;F.update(w,.01);assert.ok(w.hero.hp<hp);
});

test('rios fundos bloqueiam movimento e água drenada fica rasa, com ponte sem penalidade',()=>{
 for(const axis of ['x','y']){const w=world(),r=[...w.floor.rooms.values()].find(r=>r.forest.riverAxis===axis&&['river','bridge','falls'].includes(r.forest.biome));C.enterRoom(w,r,null);const u=axis==='x'?120:110,river=F.river(r,u),p=axis==='x'?{x:river.center,y:u}:{x:u,y:river.center};assert.equal(D.blockedLocal(r,p.x,p.y,6,true,true),true);assert.equal(F.surface(r,p.x,p.y),'deep');
 Object.assign(w.hero,{x:256,y:192,lift:0,slow:1});F.update(w,.01);assert.equal(w.hero.slow,1);
 const a=w.floor.waterworks[r.forest.circuit];a.opened=true;a.t=5.2;a.level=.12;F.update(w,.01);const low=F.river(r,u),at=axis==='x'?{x:low.center,y:u}:{x:u,y:low.center};Object.assign(w.hero,{...at,slow:1});F.update(w,.01);assert.equal(F.surface(r,at.x,at.y),'water');assert.equal(w.hero.slow,.86);
 }
});

test('equipamentos da floresta pertencem ao catálogo compartilhado do Pátio e dungeon',()=>{
 const shared=require('../dist/masmorra/items.js');
 for(const id of ['forestSpear','forestMantle','forestCharm'])assert.equal(shared.NEW_ITEMS[id].name,Bag.items[id].name);
});


const roomBy=(w,id)=>[...w.floor.rooms.values()].find(r=>r.id===id);
function solve(w,id){const r=roomBy(w,id);C.enterRoom(w,r,null);for(const n of r.forest.puzzle){const p=r.props.find(p=>p.kind==='forestTotem'&&p.symbol===n);Object.assign(w.hero,{x:p.x,y:p.y+16,state:'move'});assert.ok(Ch.interact(w));}}
test('passagens submersas bloqueiam saída, inclusive por salto/dash, até drenar por completo',()=>{
 const w=world(),r=roomBy(w,'den');assert.equal(r.exitLocks.s,true);assert.equal(D.exitDirection(r,256,M.B.y1+20),null);
 assert.equal(D.blockedLocal(r,256,M.B.y1+5,7,true,true),true);
 solve(w,'seedCircle');F.update(w,4.9);assert.equal(r.exitLocks.s,true);assert.ok(r.forest.level>.12);
 F.update(w,.31);assert.equal(r.exitLocks.s,false);assert.equal(D.exitDirection(r,256,M.B.y1+20),'s');assert.equal(D.blockedLocal(r,256,M.B.y1+5,7,true,true),false);
 assert.equal(roomBy(w,'rootVault').exitLocks.n,false);
});
test('comportas são independentes, irreversíveis e não recomeçam ao revisitar a sala',()=>{
 const w=world();solve(w,'seedCircle');F.update(w,5.3);assert.ok(Math.abs(w.floor.waterworks.nascente.level-.12)<1e-9);assert.equal(w.floor.waterworks.cascata.level,1);assert.equal(roomBy(w,'falls').exitLocks.e,true);
 C.enterRoom(w,roomBy(w,'seasons'),null);const f=w.room.forest,p=w.room.props.find(p=>p.kind==='forestTotem'&&p.symbol===1);Object.assign(w.hero,{x:p.x,y:p.y+16,state:'move'});Ch.interact(w);assert.equal(f.step,0);assert.equal(w.floor.waterworks.cascata.opened,false);
 solve(w,'seasons');F.update(w,5.3);assert.equal(roomBy(w,'falls').exitLocks.e,false);assert.equal(roomBy(w,'cistern').exitLocks.e,false);assert.equal(F.activate(w,'cascata'),false);
 C.enterRoom(w,roomBy(w,'seedCircle'),null);F.update(w,.1);assert.equal(w.room.forest.solved,true);assert.ok(Math.abs(w.room.forest.level-.12)<1e-9);
});
test('aviso sonoro de início e fim ocorre uma vez por comporta; novo capítulo restaura puzzles',()=>{
 const w=world();solve(w,'seedCircle');for(let i=0;i<60;i++)F.update(w,.1);
 assert.equal([...w.events,...w.pending].filter(e=>e.type==='forestSluiceStart').length,1);assert.equal(w.events.filter(e=>e.type==='forestSluiceStop').length,1);assert.ok(w.events.some(e=>e.type==='forestSluiceFlow'));
 M.prepare(w,'forest');assert.equal(w.floor.waterworks.nascente.opened,false);assert.equal(roomBy(w,'den').exitLocks.s,true);
});
test('água baixa reduz a área molhada e a colisão usa a mesma curva desenhada',()=>{
 const w=world(),r=roomBy(w,'riverBend'),u=119,full=F.river(r,u,1);assert.equal(F.wet(r,full.center+full.half*.75,u),true);
 solve(w,'seedCircle');F.update(w,5.3);assert.equal(F.wet(r,full.center+full.half*.75,u),false);assert.equal(F.wet(r,full.center,u),true);
 const before=w.floor.waterworks.nascente.t;F.update(w,0);assert.equal(w.floor.waterworks.nascente.t,before);
});

test('interação entrega o som da comporta após o reset de eventos do passo de combate',()=>{
 const w=world();solve(w,'seedCircle');assert.ok(w.pending.some(e=>e.type==='forestSluiceStart'));
 C.step(w,{move:{x:0,y:0}},1/60);Ch.update(w,1/60);assert.equal(w.events.filter(e=>e.type==='forestSluiceStart').length,1);
 C.step(w,{move:{x:0,y:0}},1/60);Ch.update(w,1/60);assert.equal(w.events.filter(e=>e.type==='forestSluiceStart').length,0);
});

test('inimigo de distância mostra reação ao golpe e retoma o combate',()=>{
 const w=world();C.enterRoom(w,roomBy(w,'riverBend'),null);const e=C.spawnEnemy({type:'sapoRibeiro',...F.safePoint(w.room,330,140,9)},0);w.enemies=[e];w.hero.invul=999;w.grace=0;
 C.damageEnemy(w,e,1,0,{x:1,y:0});assert.equal(e.state,'stagger');w.hitstop=0;
 for(let i=0;i<8;i++)C.step(w,{move:{x:0,y:0}},1/60);assert.equal(e.state,'stagger');
 for(let i=0;i<18;i++)C.step(w,{move:{x:0,y:0}},1/60);assert.notEqual(e.state,'stagger');assert.ok(Number.isFinite(e.dir.x));
});

test('ilhas ampliadas liberam área real além dos limites antigos e restauram os capítulos anteriores',()=>{
 const w=world();assert.equal(M.B.x1-M.B.x0,560);assert.equal(M.B.y1-M.B.y0,312);
 assert.equal(D.blockedLocal(w.room,520,192,7,true),false);assert.equal(D.blockedLocal(w.room,256,330,7,true),false);
 const p=D.sweep(w.room,470,192,50,0,7,true);assert.ok(p.x>=518);
 M.prepare(w,'archive');assert.deepEqual(M.B,{x0:40,y0:72,x1:472,y1:312});assert.equal(D.INNER.x1,472);
 M.prepare(w,'glasshouse');assert.deepEqual(M.B,{x0:40,y0:72,x1:472,y1:312});
});
test('ilha retangular compartilha limites visuais e colisão, inclusive no salto',()=>{
 const w=world(),L=require('../dist/isometrico/forest-layout.js'),b=w.room.boundary;
 assert.equal(L.contains(b,256,192,8),true);assert.equal(L.contains(b,M.B.x0+9,M.B.y0+9,8),true);assert.equal(L.contains(b,M.B.x0-1,M.B.y0+20),false);
 assert.equal(D.blockedLocal(w.room,M.B.x0+9,M.B.y0+9,8,true,true),false);
 for(let i=0;i<b.length;i++){const p=b[i],q=b[(i+1)%b.length];assert.ok(p[0]===q[0]||p[1]===q[1]);}
 for(const r of pequenas(w))for(const s of r.spawns)assert.ok(L.contains(r.boundary,s.x,s.y,8),r.id+' '+s.type);
});

test('quedas nas duas orientações partem da margem real da ilha',()=>{
 const w=world(),L=require('../dist/isometrico/forest-layout.js');
 for(const axis of [true,false]){
  const r=roomBy(w,axis?'riverBend':'falls'),across=axis?256:192,u=L.shore(r,across,axis);
  assert.ok(Number.isFinite(u));const inside=axis?[across,u-2]:[u-2,across],outside=axis?[across,u+2]:[u+2,across];
  assert.ok(L.contains(r.boundary,...inside));assert.equal(L.contains(r.boundary,...outside),false);
 }
});


test('botes mantêm direção unitária fixa e aceleram/desaceleram sem perder alcance',()=>{
 for(const type of ['loboMusgo','javaliCasca','vespaAmbar','louvaOrquidea','guardiaoPonte']){
  const w=world(),r=roomBy(w,'grove');C.enterRoom(w,r,null);r.props=[];w.hero.x=450;w.hero.y=260;w.hero.invul=999;
  const cfg=F.enemyData[type],e=C.spawnEnemy({type,x:140,y:190},0);e.state='lunge';e.t=0;e.dir={x:1,y:0};w.enemies=[e];
  const samples=[],dt=cfg.lunge/80;
  for(let n=0;n<79;n++){e.t+=dt;const before=e.x;C.AI[type].update(w,e,cfg,dt);samples.push(e.x-before);assert.ok(Math.abs(Math.hypot(e.dir.x,e.dir.y)-1)<1e-8,type);assert.equal(e.dir.y,0);}
  const distance=e.x-140;
  // O javali mantém o embalo depois do bote normal (investida até bater); os outros param no alcance.
  if(cfg.charge){assert.ok(distance>cfg.lungeSpeed*cfg.lunge*1.06,type+': '+distance);assert.equal(e.state,'lunge');assert.ok(samples[39]>samples[0]*3,type);continue;}
  assert.ok(distance>cfg.lungeSpeed*cfg.lunge*.94&&distance<cfg.lungeSpeed*cfg.lunge*1.06,type+': '+distance);
  assert.ok(samples[39]>samples[0]*3&&samples[39]>samples[78]*3,type);
 }
});
test('impacto guarda direção e intensidade para reação visual sem repetir dano',()=>{
 const w=world();C.enterRoom(w,roomBy(w,'grove'),null);const e=w.enemies[0],hp=e.hp;C.damageEnemy(w,e,5,90,{x:1,y:0});assert.equal(e.hp,hp-5);assert.equal(e.state,'stagger');assert.deepEqual(e.forestHitDir,{x:1,y:0});assert.equal(e.forestHitPower,.5);
});


test('22 composições distintas mantêm marcos em terra firme e portas livres',()=>{
 const w=world(),signatures=new Set(),bridges=new Set(),falls=new Set();
 for(const r of pequenas(w)){
  const d=r.forest.design;assert.ok(d,r.id);bridges.add(d.bridge);falls.add(d.fall);
  const props=r.props.filter(p=>p.kind==='forestLandmark');assert.ok(props.length>=2,r.id);
  signatures.add(JSON.stringify(r.props.filter(p=>p.kind==='forestTree'||p.kind==='forestLandmark').map(p=>[p.kind,p.x,p.y,p.variant])));
  for(const p of props){assert.ok(!F.wet(r,p.x,p.y),r.id);for(const dir of Object.keys(r.doors)){const q=D.DOOR[dir];assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>p.r+25,r.id);}}
  assert.ok(!r.props.some(p=>['forestShelter','forestWaypost','forestSupply'].includes(p.kind)),r.id);
 }
 assert.equal(signatures.size,21);assert.equal(bridges.size,3);assert.equal(falls.size,4);
});


test('novos marcos mantêm rotas até as entradas e fontes de cura acessíveis',()=>{
 const w=world(),targets={n:D.entryPoint('s'),s:D.entryPoint('n'),w:D.entryPoint('e'),e:D.entryPoint('w')};
 for(const r of pequenas(w)){
  for(const dir of Object.keys(r.doors))assert.ok(D.findPath(r,F.safePoint(r,256,242,6),targets[dir],6).length,r.id+': '+dir);
  for(const p of r.props.filter(p=>p.healing)){
   const at={x:p.x,y:p.y+32};assert.equal(D.blockedLocal(r,at.x,at.y,6,false),false,r.id);assert.ok(D.findPath(r,F.safePoint(r,256,242,6),at,6).length,r.id);
   C.enterRoom(w,r,null);Object.assign(w.hero,{...at,state:'move',hp:1});assert.equal(Ch.target(w).text,'Beber da fonte');assert.ok(Ch.target(w).act());assert.equal(w.hero.hp,1+Math.round(w.hero.maxHp*.55));
  }
 }
});


test('paredes e entradas usam o perímetro retangular, sem portais decorativos soltos',()=>{
 const w=world();for(const r of pequenas(w)){
  const frames=r.props.filter(p=>p.kind==='forestDoorFrame');assert.equal(frames.length,Object.keys(r.doors).length);
  for(const p of frames){const door=D.DOOR[p.dir];assert.ok(Math.hypot(p.x-door.x,p.y-door.y)<=11,r.id);if(!r.exitLocks?.[p.dir])assert.equal(D.blockedLocal(r,p.x,p.y,6,true),false,r.id);}
  assert.ok(!r.props.some(p=>p.kind==='forestLandmark'&&p.variant===15));
 }
});


test('cada sala da floresta tem cenário próprio, com saídas livres e luzes nas paredes',()=>{
 const w=world(),S=require('../dist/isometrico/forest-scenery.js'),L=require('../dist/isometrico/forest-layout.js'),seen=new Set();
 for(const room of pequenas(w)){
  assert.ok(S.ROOMS[room.id],'sem cenário: '+room.id);const a=S.plan(room),sign=JSON.stringify([room.forest.biome,S.ROOMS[room.id]]);assert.ok(!seen.has(sign),room.id);seen.add(sign);
  for(const side of ['n','w']){
   const list=a.bays.filter(b=>b.side===side),length=(side==='n'?L.bounds.x1-L.bounds.x0:L.bounds.y1-L.bounds.y0)*2/3;
   assert.equal(list[0].a,0);assert.ok(Math.abs(list.at(-1).b-length)<=1);list.slice(1).forEach((b,i)=>assert.equal(b.a,list[i].b));
   const doors=list.filter(b=>b.kind==='door');assert.equal(doors.length,room.doors[side]?1:0,room.id+side);
   // O vão pintado fica exatamente sobre a passagem.
   for(const d of doors)assert.ok(Math.abs((side==='n'?L.bounds.x0:L.bounds.y0)+d.m*1.5-(side==='n'?256:192))<=2,room.id);
   for(const b of list)assert.ok(b.kind==='door'||S.kinds.includes(b.kind),b.kind);
  }
  for(const light of a.lights){assert.ok(light.r>0&&light.z>0);assert.ok(light.x>=L.bounds.x0&&light.x<=L.bounds.x1&&light.y>=L.bounds.y0&&light.y<=L.bounds.y1);}
  assert.strictEqual(S.plan(room),a);
 }
});


test('rio usa ponte de madeira transitável, sem ponte decorativa ou estátua isolada',()=>{
 const w=world(),room=roomBy(w,'riverBend');assert.equal(room.forest.design.bridge,'rope');assert.ok(!room.props.some(p=>p.kind==='forestLandmark'&&[5,12].includes(p.variant)));
 for(const r of pequenas(w))assert.ok(!r.props.some(p=>p.kind==='forestLandmark'&&p.variant===12));
 const Water=require('../dist/isometrico/forest-water.js');for(const r of pequenas(w))if(r.forest.water){
  const axis=r.forest.riverAxis==='x';for(const u of [80,160,250,310]){const v=Water.sample(r,u,.9),p=F.river(r,u);assert.ok(Math.abs((axis?v.x:v.y)-p.center)<=p.half);}
  const high=Water.profile(r,{x:256,y:330}),low=Water.profile({...r,forest:{...r.forest,level:.12}},{x:256,y:330});assert.ok(high.flow>low.flow&&high.fall>low.fall);assert.ok(high.flow+high.foam+high.fall<.13);
 }
 assert.deepEqual(Water.profile(null),{flow:0,foam:0,fall:0});
});


test('rio exige ponte em caminhada, dash e salto; monstros voadores preservam sobrevoo',()=>{
 for(const axis of ['x','y']){const w=world(),r=[...w.floor.rooms.values()].find(r=>r.forest.water&&r.forest.riverAxis===axis);r.props=[];const u=110,q=F.river(r,u),from=axis==='x'?{x:q.center-q.half-18,y:u}:{x:u,y:q.center-q.half-18},dx=axis==='x'?q.half*2+36:0,dy=axis==='x'?0:q.half*2+36;
  for(const jumping of [false,true]){const p=D.sweep(r,from.x,from.y,dx,dy,7,true,jumping);assert.ok(p.hit);assert.ok(!F.deepBlocked(r,p.x,p.y,7));}
  const fly=D.sweep(r,from.x,from.y,dx,dy,6,false,false,true);assert.equal(fly.hit,false);
  const a=axis==='x'?{x:196,y:192}:{x:256,y:131},b=D.sweep(r,a.x,a.y,axis==='x'?120:0,axis==='x'?0:120,7,true);assert.equal(b.hit,false);
 }
});
test('poças geram passos e ondulações por distância, sem repetição parado ou em voo',()=>{
 const w=world();C.enterRoom(w,roomBy(w,'moonPool'),null);const p=F.pools(w.room).find(p=>p.seed===91),e=C.spawnEnemy({type:'loboMusgo',x:p.x-14,y:p.y},0);w.enemies=[e];Object.assign(w.hero,{x:p.x-14,y:p.y,lift:0,state:'move'});F.contacts(w);w.events=[];w.hero.x+=28;e.x+=28;F.contacts(w);assert.equal(w.events.filter(e=>e.type==='forestFootstep'&&e.material==='water').length,2);assert.equal(w.fx.filter(f=>f.kind==='forestRipple').length,2);
 const count=w.events.length;F.contacts(w);assert.equal(w.events.length,count);const v=C.spawnEnemy({type:'vespaAmbar',x:p.x-14,y:p.y},1);w.enemies=[v];F.contacts(w);v.x+=28;F.contacts(w);assert.equal(w.events.length,count);
});
test('estátuas encostam na parede e baús de recompensa deixam a ponte livre',()=>{
 const w=world();for(const r of pequenas(w)){for(const p of r.props.filter(p=>p.kind==='forestLandmark'&&p.variant===5))assert.equal(p.y,52,r.id);for(const e of r.spawns)if(!F.enemyData[e.type]?.fly)assert.equal(F.deepBlocked(r,e.x,e.y,F.enemyData[e.type].radius-2),false,r.id);}
 C.enterRoom(w,roomBy(w,'riverBend'),null);w.hero.x=200;w.hero.y=120;const chest=C.spawnRewardChest(w);assert.ok(chest);assert.equal(F.onBridge(w.room,chest.x,chest.y),false);assert.equal(F.deepBlocked(w.room,chest.x,chest.y,10),false);
});


test('ponte amortece a carga, mantém apoios e alinha a altura dos atores',()=>{
 const w=world(),r=roomBy(w,'riverBend'),B=require('../dist/isometrico/forest-bridge.js');C.enterRoom(w,r,null);w.enemies=[];Object.assign(w.hero,{x:256,y:192,lift:0,state:'move'});const x=w.hero.x,y=w.hero.y;
 const unloaded=B.deck(r,256);for(let i=0;i<120;i++)B.update(w,1/60);const light=B.state(r).sink;assert.ok(light<-.7&&light>-.95);assert.ok(B.deck(r,256)<unloaded);assert.equal(B.deck(r,200),4);assert.equal(B.deck(r,312),4);M.setRoom(r);assert.equal(M.elevation(256,192),B.deck(r,256));assert.equal(w.hero.x,x);assert.equal(w.hero.y,y);
 const e=C.spawnEnemy({type:'guardiaoPonte',x:256,y:192},0);w.enemies=[e];w.hero.x=180;for(let i=0;i<150;i++)B.update(w,1/60);assert.ok(B.state(r).sink<light-.7);assert.ok(B.state(r).sink>=-2.75);
 w.enemies=[];for(let i=0;i<240;i++)B.update(w,1/60);assert.ok(Math.abs(B.state(r).sink)<.01);assert.ok(Math.abs(B.state(r).velocity)<.02);
 w.hero.x=256;w.events=[];for(let i=0;i<120;i++){B.update(w,1/60);B.foot(w,w.hero);}assert.ok(w.events.filter(e=>e.type==='forestBridgeCreak').length<=3);
 const stone=roomBy(w,'falls');assert.equal(B.active(stone),false);
});
test('monumentos seguem o plano da parede, a orientação e o espaço de circulação',()=>{
 const w=world();for(const r of pequenas(w))for(const p of r.props.filter(p=>p.kind==='forestLandmark'&&[3,4,5,6,14].includes(p.variant))){
  assert.ok(['n','w'].includes(p.wall));const inset=p.variant===6?40:16;if(p.wall==='n'){assert.equal(p.y,36+inset,r.id);assert.equal(p.flip,false);assert.deepEqual(p.footprint,{w:52,d:32,x:-6,y:-6});}else{assert.equal(p.x,-24+inset,r.id);assert.equal(p.flip,true);assert.deepEqual(p.footprint,{w:32,d:52,x:-6,y:-6});}
  assert.equal(F.onBridge(r,p.x,p.y),false,r.id);assert.equal(F.deepBlocked(r,p.x,p.y),false,r.id);
 }
});


test('bases sólidas bloqueiam varreduras rápidas de Aurora e monstros em todas as salas',()=>{
 const w=world();let checks=0;
 for(const r of pequenas(w))for(const p of r.props.filter(p=>!p.broken&&(p.footprint||p.blockers?.length)&&p.kind!=='forestDoorFrame')){
  const f=p.footprint,c={x:p.x+(f?.x||p.blockers?.[0]?.[0]||0),y:p.y+(f?.y||p.blockers?.[0]?.[1]||0)};
  const isolated={...r,forest:null,props:[p]};
  for(const radius of [6,15])for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const start={x:c.x-dx*75,y:c.y-dy*75};if(D.blockedLocal(isolated,start.x,start.y,radius,false))continue;
   const end=D.sweep(isolated,start.x,start.y,dx*150,dy*150,radius,false,true,true);
   assert.ok(end.hit,r.id+': '+p.kind);assert.equal(D.blockedLocal(isolated,end.x,end.y,radius,false),false);
   assert.ok((end.x-c.x)*dx+(end.y-c.y)*dy<0,r.id+': atravessou '+p.kind);checks++;
  }
 }
 assert.ok(checks>650,'varreduras: '+checks);
});

test('pontes oferecem caminho contínuo para os maiores raios terrestres, com água alta ou baixa',()=>{
 const w=world();for(const r of pequenas(w))if(r.forest.water){
  const axis=r.forest.riverAxis==='x',a=axis?{x:174,y:192}:{x:256,y:109},b=axis?{x:338,y:192}:{x:256,y:273};
  for(const level of [1,.12]){r.forest.level=level;for(const radius of [6,10,15,17]){
   assert.equal(D.blockedLocal(r,a.x,a.y,radius,false),false,r.id+': início');assert.equal(D.blockedLocal(r,b.x,b.y,radius,false),false,r.id+': fim');
   const direct=D.sweep(r,a.x,a.y,b.x-a.x,b.y-a.y,radius,false);assert.ok(Math.hypot(direct.x-b.x,direct.y-b.y)<.01,r.id+': deck '+radius);
   const route=D.findPath(r,a,b,radius);assert.ok(route.length,r.id+': navegação '+radius);let previous=a;for(const next of route){assert.equal(D.sweep(r,previous.x,previous.y,next.x-previous.x,next.y-previous.y,radius,false).hit,false,r.id);previous=next;}
  }}
 }
});

test('as 23 salas mantêm rotas para entradas com Aurora e monstros grandes',()=>{
 const w=world();for(const r of pequenas(w))for(const radius of [6,15]){
  const start=F.safePoint(r,256,242,radius);for(const dir of Object.keys(r.doors)){
   if(r.exitLocks?.[dir])continue;const door=D.DOOR[dir],vector={n:[0,1],s:[0,-1],w:[1,0],e:[-1,0]}[dir],inside={x:door.x+vector[0]*24,y:door.y+vector[1]*24};
   assert.equal(D.blockedLocal(r,inside.x,inside.y,radius,false),false,r.id+': entrada '+dir);
   const path=D.findPath(r,start,inside,radius);assert.ok(path.length,r.id+': rota '+dir+' r'+radius);
   const out=D.sweep(r,inside.x,inside.y,-vector[0]*48,-vector[1]*48,radius,true);assert.ok(D.exitDirection(r,out.x,out.y),r.id+': saída '+dir);
  }
 }
});


test('pulo, esquiva, ataque e recuo dos oito monstros respeitam a base da árvore',()=>{
 for(const action of ['jump','roll','attack']){
  const w=world(),r=w.room,p=r.props.find(p=>p.kind==='forestTree'&&p.x>400&&p.y>200),cx=p.x-6,cy=p.y-6;r.props=[p];w.enemies=[];w.grace=999;Object.assign(w.hero,{x:cx-65,y:cy,state:'move',invul:0});
  for(let i=0;i<100;i++){C.step(w,{move:{x:1,y:0},[action]:i===0},1/60);assert.equal(D.blockedLocal(r,w.hero.x,w.hero.y,6,false),false,action);assert.ok(w.hero.x<cx,action);}
 }
 for(const type of Object.keys(F.enemyData)){
  const w=world(),r=w.room,p=r.props.find(p=>p.kind==='forestTree'&&p.x>400&&p.y>200),cx=p.x-6,cy=p.y-6,cfg=F.enemyData[type];r.props=[p];w.enemies=[C.spawnEnemy({type,x:cx-65,y:cy},0)];w.grace=999;w.enemies[0].vx=1800;
  for(let i=0;i<40;i++){C.step(w,{move:{x:0,y:0}},1/60);const e=w.enemies[0];assert.equal(D.blockedLocal(r,e.x,e.y,cfg.radius-2,false,false,!!cfg.fly),false,type);assert.ok(e.x<cx,type);}
 }
});


test('monstro grande contorna a árvore quando Aurora está junto à base com seu raio menor',()=>{
 const w=world(),r=w.room,p=r.props.find(p=>p.kind==='forestTree'&&p.x>400&&p.y>200),f=p.footprint,c={x:p.x+f.x,y:p.y+f.y};r.props=[p];
 const hero={x:c.x+f.w/2+7,y:c.y},enemy={x:c.x-65,y:c.y};assert.equal(D.blockedLocal(r,hero.x,hero.y,6,false),false);assert.equal(D.blockedLocal(r,hero.x,hero.y,15,false),true);
 const route=D.findPath(r,enemy,hero,15);assert.ok(route.length);let previous=enemy;for(const next of route){assert.equal(D.sweep(r,previous.x,previous.y,next.x-previous.x,next.y-previous.y,15,false).hit,false);previous=next;}assert.ok(Math.hypot(previous.x-hero.x,previous.y-hero.y)<25);
});

const fight=(type,setup)=>{const w=world(),r=roomBy(w,'grove');C.enterRoom(w,r,null);r.props=[];Object.assign(w.hero,{x:300,y:200,invul:999});
 const cfg=C.enemyTuning({type}),e=C.spawnEnemy({type,x:200,y:200},0);w.enemies=[e];setup?.(e,w);
 const tick=(dt=1/120)=>{e.t+=dt;w.time+=dt;C.AI[type].update(w,e,cfg,dt);};return {w,e,cfg,tick};};

test('javali investe até bater e fica tonto; golpe leve não o tira do bote',()=>{
 const {w,e,cfg,tick}=fight('javaliCasca',(e,w)=>{e.state='lunge';e.t=0;e.dir={x:-1,y:0};w.hero.x=420;});
 let n=0;while(e.state==='lunge'&&n++<2000)tick();
 assert.equal(e.state,'stagger','bateu na borda e ficou tonto');assert.ok(e.t<0&&e.forestDizzyUntil>w.time);
 assert.ok(w.events.some(v=>v.type==='wallSlam'));
 const b=fight('javaliCasca',e=>{e.state='windup';e.t=.2;});C.damageEnemy(b.w,b.e,10,70,{x:1,y:0});assert.equal(b.e.state,'windup','casca segura golpe leve');
 C.damageEnemy(b.w,b.e,10,170,{x:1,y:0});assert.equal(b.e.state,'stagger','golpe pesado atordoa');
});

test('atordoamento em curso não é reiniciado por novos golpes',()=>{
 const {w,e,tick}=fight('loboMusgo');C.damageEnemy(w,e,5,60,{x:1,y:0});assert.equal(e.state,'stagger');
 for(let i=0;i<20;i++)tick();const t=e.t;C.damageEnemy(w,e,5,60,{x:1,y:0});assert.equal(e.t,t);
});

test('louva-a-deus emenda um segundo corte logo depois do primeiro',()=>{
 const {e,cfg,tick}=fight('louvaOrquidea',e=>{e.state='lunge';e.t=0;e.dir={x:1,y:0};});
 let n=0;while(e.state==='lunge'&&n++<2000)tick();
 assert.equal(e.state,'windup');assert.ok(e.secondCut);assert.ok(Math.abs(e.t-(cfg.windup-cfg.secondCut))<.02);
 n=0;while(e.state!=='lunge'&&n++<2000)tick();n=0;while(e.state==='lunge'&&n++<2000)tick();
 assert.equal(e.state,'recover');assert.equal(e.secondCut,false);
});

test('lobo contorna Aurora antes de preparar o bote',()=>{
 const {w,e,tick}=fight('loboMusgo',(e,w)=>{e.x=w.hero.x-50;e.y=w.hero.y;e.state='chase';e.t=.5;});
 const a0=Math.atan2(e.y-w.hero.y,e.x-w.hero.x);let turned=0,n=0;
 while(e.state==='chase'&&n++<600){tick();let d=Math.atan2(e.y-w.hero.y,e.x-w.hero.x)-a0;d=Math.atan2(Math.sin(d),Math.cos(d));turned=Math.max(turned,Math.abs(d));}
 assert.equal(e.state,'windup');assert.ok(turned>35*Math.PI/180,'girou '+(turned*180/Math.PI).toFixed(0)+'°');
});
test('ouriço reveza a rolagem com um leque de três folhas, sem se mexer enquanto dispara',()=>{
 const w=world(),r=[...w.floor.rooms.values()].find(r=>r.forest&&!r.boss&&r.spawns.length);C.enterRoom(w,r,null);w.grace=0;w.hazards=[];
 const e=C.spawnEnemy({type:'ourico',x:250,y:190},1);w.enemies=[e];w.room.props=[];Object.assign(w.hero,{x:310,y:190,hp:9999,maxHp:9999,state:'move'});
 const feito=[];for(let i=0;i<1200&&feito.length<4;i++){const antes=e.state,x=e.x,y=e.y;w.projectiles.length=0;C.step(w,{move:{x:0,y:0}},1/60);w.hero.invul=99;
  if(antes==='windup'&&e.state==='lunge')feito.push('rola');if(antes==='windup'&&e.state==='recover'){feito.push('folhas');assert.equal(w.projectiles.filter(p=>p.skin==='forestQuill').length,3);assert.ok(Math.hypot(e.x-x,e.y-y)<.01);}}
 assert.equal(feito.length,4);for(let i=1;i<4;i++)assert.notEqual(feito[i],feito[i-1],feito.join(','));
});

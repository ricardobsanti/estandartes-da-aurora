const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js');
const Ch=require('../dist/isometrico/chapter.js');
Object.assign(D.INNER,M.B);
// trap-art só precisa do modelo isométrico para as contas; o desenho fica de fora no node.
Object.assign(globalThis,{AuroraRoomModel:M,AuroraRoomArt:{kit:{hash:()=>.5},bakedAt(){}},AuroraLumen:{glow(){}},AuroraChapter:Ch});
const T=require('../dist/isometrico/trap-art.js');
function world(id,seed=7){const w=C.createWorld(seed);M.prepare(w,id);return w;}
function room(w,id){const r=[...w.floor.rooms.values()].find(r=>r.id===id);C.enterRoom(w,r,Object.keys(r.doors)[0]);Ch.update(w,1/60);return r;}
// Sala úmida com dois canais, calhas e bicas (as peças que trap-art.js sabe desenhar além das faixas simples).
const WET={gx:0,gy:0,title:'Canais',subtitle:'',doors:['n'],theme:'cistern',ambient:'#7087a4',lights:[],spawns:[],pools:[[232,178,282,208]],
 traps:[{x:176,y:200,w:40,d:120,offset:0},{x:336,y:200,w:40,d:120,offset:1.3}],gutters:[[238,193,196],[276,193,316]],props:[['trapSpout',176,130,{height:15}],['trapSpout',336,130,{height:15}]]};
function wetRoom(w){const r=Ch.makeRoom('canais',WET);C.enterRoom(w,r,'n');Ch.update(w,1/60);return r;}
const inTrap=(t,x,y,pad=0)=>Math.abs(x-t.x)<t.w/2+pad&&Math.abs(y-t.y)<t.d/2+pad;

test('lanças desenhadas ficam dentro da área que fere (canais úmidos e Salão das Correntes)',()=>{
 const w=world('archive');
 for(const [id,r]of [['canais',wetRoom(w)],['hall',room(w,'hall')]])for(const tr of r.traps){
  const {xs,ys}=T.grid(tr);
  assert.ok(xs.length>=3&&ys.length>=9,id+' grade cheia');
  for(const x of xs)for(const y of ys)assert.ok(inTrap(tr,x,y,-2),`${id}: lança em ${x},${y} fora da área de dano`);
 }
});

test('aviso mostra só as pontas no fim; no golpe a fileira sobe em onda curta e recolhe',()=>{
 assert.equal(T.rise({state:'down',k:0},0),0);
 assert.equal(T.rise({state:'warn',k:.5},0),0);
 const peek=T.rise({state:'warn',k:1},0);assert.ok(peek>0&&peek<.25,'só a ponta espia');
 assert.equal(T.rise({state:'up',k:.5},0),1);
 assert.ok(T.rise({state:'up',k:.05},0)>T.rise({state:'up',k:.05},8),'a primeira fileira sobe antes');
 assert.ok(T.rise({state:'up',k:.2},8)>.99,'a onda termina cedo (menos de 0,1 s), junto com o dano');
 assert.ok(T.rise({state:'up',k:.97},0)<.25,'recolhe no fim');
 assert.ok(T.level({state:'warn',k:1})>T.level({state:'down',k:0}),'a água sobe no aviso');
});

test('canais úmidos: calhas ligam a poça aos canais e as bicas ficam na borda, fora do dano',()=>{
 const w=world('archive'),r=wetRoom(w);
 assert.equal(r.gutters.length,2);
 const edges=r.traps.flatMap(t=>[t.x-t.w/2,t.x+t.w/2]);
 for(const [from,y,to] of r.gutters){assert.ok(edges.includes(to),'a calha cai na borda de um canal');assert.ok(Math.abs(y-r.traps[0].y)<20);assert.ok(Math.abs(to-from)>20);}
 const spouts=r.props.filter(p=>p.kind==='trapSpout');
 assert.equal(spouts.length,2);
 for(const s of spouts){
  const tr=r.traps.find(t=>Math.abs(t.x-s.x)<1);assert.ok(tr,'uma bica por canal');
  assert.ok(!inTrap(tr,s.x,s.y),'a bica não fica na área que fere');
  assert.ok(s.y<tr.y-tr.d/2&&s.y>tr.y-tr.d/2-12,'a bica fica na borda norte do canal');
  assert.ok(s.blockers?.length,'a bica tem colisão');
 }
});

test('lanças entram na ordenação de profundidade por fileira só quando erguidas',()=>{
 const w=world('archive'),r=wetRoom(w),tr=r.traps[0];
 const draw=time=>{w.time=time;for(const t of r.traps)t.view=Ch.trapState(w,t);const list=[];T.spears(list,null,w,{x:0,y:0},0,false);return list;};
 assert.equal(draw(.5).length,0,'abaixadas: nada');
 const up=draw(2.62-tr.offset);
 assert.ok(up.length>=T.grid(tr).ys.length,'uma entrada por fileira');
 assert.ok(up.every(e=>Number.isFinite(e.depth)&&typeof e.draw==='function'));
});

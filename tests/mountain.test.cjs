// Encosta da Montanha do Silêncio (Capítulo IV): chegada livre em todas as salas, solução dos enigmas e regras da Lebre-Nevasca.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const Mo=require('../dist/isometrico/chapter-mountain.js'),S=require('../dist/isometrico/slope-rooms.js'),Rg=require('../dist/isometrico/slope-rules.js');
const DT=1/60,abre=(lugar,vazia=true)=>{const w=C.createWorld(7);w.prototype='montanha';w.lugar=lugar;M.prepare(w);if(vazia)w.enemies=[];w.events=[];w.fx=[];return w;};
const passa=(w,s)=>{for(let i=0;i<s/DT;i++){w.time+=DT;Mo.update(w,DT);}};
const fogo=(w,id)=>w.room.props.find(p=>p.fogo===id&&p.kind==='hallBraseiro');
function usa(w,id){const p=fogo(w,id);Object.assign(w.hero,{x:p.x,y:p.y+16});const t=Mo.target(w);assert.ok(t,'sem ação em '+id);t.act();}
const caminho=(w,a,b)=>D.findPath(w.room,a,b,6).length>0,porta=(room,d)=>({x:D.DOOR[d].x+({e:-18,w:18}[d]||0),y:D.DOOR[d].y+({s:-18,n:18}[d]||0)});

test('a Aurora nunca chega presa: portas, nascimento e inimigos em lugar livre',()=>{
 for(const id in S.ROOMS){const w=abre(id),room=w.room;assert.equal(room.id,id);
  assert.ok(!D.blockedLocal(room,w.hero.x,w.hero.y,6,true),id+': nasce presa');
  const largo={...room,exitLocks:null,props:room.props.map(p=>p.tranca?{...p,broken:true}:p)};
  for(const d of Object.keys(room.doors)){const p=porta(room,d);assert.ok(!D.blockedLocal(largo,p.x,p.y,6,true),id+': porta '+d);
   let livres=0;for(let i=0;i<16;i++)if(!D.blockedLocal(largo,p.x+Math.cos(i*Math.PI/8)*20,p.y+Math.sin(i*Math.PI/8)*20,6,true))livres++;assert.ok(livres>=8,id+': porta apertada '+d);}
  for(const s of room.spawns)assert.ok(!D.blockedLocal(room,s.x,s.y,9,false),`${id}: ${s.type} preso em ${s.x},${s.y}`);
  // Tudo o que se usa pode ser alcançado depois que a água para.
  for(const q of room.neve.rios||[])room.neve.agua[q.id].q=0;for(const p of room.props)if(p.rio)p.broken=true;const de={x:w.hero.x,y:w.hero.y};
  for(const p of room.props.filter(p=>['hallBraseiro','hallLampiaoNeve','hallAlavanca','chest','pedestal'].includes(p.kind))){
   const perto=[...Array(16)].map((_,i)=>({x:p.x+Math.cos(i*Math.PI/8)*(p.r+20),y:p.y+Math.sin(i*Math.PI/8)*(p.r+20)})).filter(q=>!D.blockedLocal(room,q.x,q.y,6,false));assert.ok(perto.some(q=>caminho(w,de,q)),`${id}: ${p.kind} fora do alcance`);}
 }
});
test('sopé: com fogo o riacho corre e fecha o caminho; levar a chama o congela, e ela abre a passagem',()=>{
 const w=abre('sope'),n={x:430,y:130};passa(w,.5);assert.ok(S.corre(w.room,w.room.neve.rios[0]));assert.ok(!caminho(w,{x:268,y:268},n));
 usa(w,'marco');passa(w,1);assert.ok(!S.corre(w.room,w.room.neve.rios[0]));assert.ok(caminho(w,{x:268,y:268},n));assert.ok(w.room.exitLocks.n);
 usa(w,'bau');passa(w,3);assert.ok(w.room.props.some(p=>p.kind==='chest'),'o baú sai do gelo');usa(w,'bau');usa(w,'porta');passa(w,3);assert.ok(!w.room.exitLocks.n);
});
test('escada: a rajada apaga a chama em campo aberto e a devolve; atrás da rocha ela fica',()=>{
 const w=abre('escada'),V=()=>w.room.neve.vento,h=w.hero;usa(w,'base');Object.assign(h,{x:230,y:480});passa(w,6);assert.ok(!h.chama);assert.ok(fogo(w,'base').lit);assert.ok(h.y>480,'o vento empurra');
 V().t=0;V().fase='calma';usa(w,'base');const r=w.room.props.find(p=>p.abrigo);Object.assign(h,{x:r.x,y:r.y+30});passa(w,6);assert.ok(h.chama,'abrigada');assert.ok(Math.hypot(h.x-r.x,h.y-r.y-30)<3);
 usa(w,'topo');passa(w,3);assert.ok(!w.room.exitLocks.e);
});
test('lago: os blocos só param quando batem, dez empurrões resolvem e a alavanca refaz tudo',()=>{
 const w=abre('lago'),b=(c)=>Rg.blocos(w.room).find(q=>q.casa.join()===c),D4={e:[1,0],w:[-1,0],s:[0,1],n:[0,-1]};
 const vai=(c,d,fim)=>{Object.assign(w.hero,{x:60,y:470});assert.ok(Rg.empurra(w,b(c),D4[d]),c);passa(w,2.5);assert.ok(b(fim),c+' devia parar em '+fim);};
 vai('6,1','w','0,1');assert.ok(Rg.recoloca(w));assert.ok(b('6,1')&&b('3,3')&&b('3,4'));
 for(const [c,d,f]of [['3,4','w','1,4'],['3,3','n','3,0'],['6,1','n','6,0'],['6,0','w','4,0'],['4,0','s','4,5'],['3,0','w','0,0'],['0,0','s','0,3'],['1,4','n','1,0'],['0,3','e','1,3'],['1,0','s','1,2']]){assert.ok(w.room.exitLocks.n);vai(c,d,f);}
 passa(w,2);assert.ok(w.room.neve.resolvido);assert.ok(!w.room.exitLocks.n);assert.equal(Rg.recoloca(w),false,'resolvido não se desfaz');
});
test('pinhal: balançar um lampião mexe nos vizinhos; há solução e a cortina derrete',()=>{
 const w=abre('pinhal'),L=w.room.props.filter(p=>p.kind==='hallLampiaoNeve');Rg.balanca(w,L[0]);assert.ok(L[0].lit&&L[1].lit);Rg.balanca(w,L[0]);assert.ok(!L[0].lit&&!L[1].lit);
 for(const n of [0,2,3,4,5]){assert.ok(!w.room.neve.resolvido);Rg.balanca(w,L[n]);}assert.ok(w.room.neve.resolvido);passa(w,3);assert.ok(!w.room.exitLocks.w);
 const f=abre('pinhal');Object.assign(f.hero,{x:350,y:300});passa(f,9);assert.ok(f.hero.slow<.7,'longe do fogo ela esfria');Object.assign(f.hero,{x:430,y:160});f.hero.slow=1;passa(f,3);assert.equal(f.hero.gelado,0);
});
test('portão da mina: as duas grades só ficam abertas se a água gelar com as duas no alto',()=>{
 const w=abre('rodas');usa(w,'longe');usa(w,'nascente');passa(w,3);const N=w.room.neve,g=()=>w.room.props.find(p=>p.dupla);let achou=false;
 usa(w,'nascente');passa(w,1);assert.ok(!g().broken,'cedo demais');
 usa(w,'nascente');for(let i=0;i<60*90&&!achou;i++){passa(w,DT);achou=N.rodas.every(r=>Rg.altura(r.k)>.8&&(r.k%1)<.5);}assert.ok(achou,'as duas sobem juntas de tempos em tempos');
 usa(w,'nascente');passa(w,1.2);assert.ok(g().broken);usa(w,'nascente');passa(w,4);assert.ok(g().broken,'depois de travada, não cai mais');
});
test('Lebre-Nevasca: por baixo da neve nada a fere, salta sobre a Aurora e no gelo fica tonta',()=>{
 const w=abre('lago'),h=w.hero;w.grace=0;const e=C.spawnEnemy({type:'lebre',x:540,y:440},900);e.state='chase';w.enemies=[e];Object.assign(h,{x:60,y:470});
 let viu=new Set(),hp=0;for(let i=0;i<60*14;i++){h.hp=h.maxHp;h.x=140;h.y=460;C.step(w,{move:{x:0,y:0}},DT);if(!viu.has('toca')&&e.state==='toca'){hp=e.hp;assert.equal(C.damageEnemy(w,e,30,0,{x:1,y:0}),false);assert.equal(e.hp,hp);}viu.add(e.state);}
 for(const s of ['mergulha','toca','treme','salta','recover'])assert.ok(viu.has(s),'faltou '+s);
 Object.assign(e,{x:300,y:260,state:'toca',t:0});C.step(w,{move:{x:0,y:0}},DT);assert.equal(e.state,'tonta');
});

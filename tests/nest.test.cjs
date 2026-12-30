// Ninho da Aranha-Cristal (Capítulo IV): os fios de vidro, a laje que vira ponte e a Fiandeira.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const Mo=require('../dist/isometrico/chapter-mountain.js'),S=require('../dist/isometrico/nest-room.js'),Rg=require('../dist/isometrico/nest-rules.js');
const DT=1/60,abre=(vazia=true)=>{const w=C.createWorld(7);w.prototype='ninho';M.prepare(w);if(vazia)w.enemies=[];w.events=[];w.fx=[];return w;};
const passa=(w,s)=>{for(let i=0;i<Math.round(s/DT);i++){w.time+=DT;Mo.update(w,DT);}},luta=(w,s,f)=>{for(let i=0;i<Math.round(s/DT);i++){w.hero.hp=w.hero.maxHp;f?.();C.step(w,{move:{x:0,y:0}},DT);}};

test('ninho: há uma única ordem de corte, e no começo só um dos oito fios está livre',()=>{
 const todos=S.FIOS.map((_,i)=>i),livres=v=>v.filter(i=>!S.tampado(v,i));assert.equal(new Set(S.FIOS.flat()).size,16,'cada estaca segura um fio só');
 let v=todos;const ordem=[];while(v.length){const l=livres(v);assert.equal(l.length,1,'livres: '+l);ordem.push(l[0]);v=v.filter(i=>i!==l[0]);}assert.deepEqual(ordem,todos);
 const X=[];for(const i of todos)for(let j=0;j<i;j++){const c=S.cruza(i,j);if(c)X.push(c);}for(const a of X)for(const b of X)if(a!==b)assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>28,'cruzamentos colados');
});
test('ninho: cortar na ordem baixa a laje e abre a ponte; o fio errado refaz tudo e chama uma Fiandeira',()=>{
 const w=abre(),N=w.room.neve,meio=[608,336];assert.ok(D.blockedLocal(w.room,...meio,6,true),'sem a laje não se passa');
 assert.equal(Rg.corta(w,S.FIOS[0][0]),true);assert.equal(Rg.corta(w,S.FIOS[5][1]),false);passa(w,1);assert.equal(Rg.vivos(N).length,8);assert.ok(w.enemies.some(e=>e.type==='fiandeira'));assert.ok(D.blockedLocal(w.room,...meio,6,true));
 let antes=N.laje;for(let i=0;i<8;i++){assert.equal(Rg.corta(w,S.FIOS[i][i%2]),true);passa(w,.6);assert.ok(N.laje>=antes);antes=N.laje;}passa(w,3);
 assert.ok(N.ponte);assert.ok(!D.blockedLocal(w.room,...meio,6,true));assert.ok(D.findPath(w.room,{x:400,y:336},{x:760,y:336},6).length);assert.ok(D.blockedLocal(w.room,608,200,6,true),'o abismo continua');
 assert.ok(w.events.some(e=>e.type==='lajeEncaixa'));
});
test('ninho: a espada da Aurora corta o fio pela estaca, e sair da sala no meio refaz o emaranhado',()=>{
 const w=abre(),h=w.hero,[x,y]=S.ESTACAS[S.FIOS[0][0]];Object.assign(h,{x:x+18,y});let corte=false;
 for(let i=0;i<60&&!corte;i++){h.hp=h.maxHp;C.step(w,{move:{x:i===3?-1:0,y:0},attack:i===3},DT);Mo.update(w,DT);corte=!w.room.neve.fios[0].v;}
 assert.ok(corte);Rg.enter(w);assert.equal(Rg.vivos(w.room.neve).length,8);
});
test('Fiandeira: laça de longe, puxa a Aurora e fecha a tesoura; rolar ou acertá-la parte o fio',()=>{
 const w=abre(),h=w.hero;w.grace=0;const novo=()=>{Object.assign(h,{x:420,y:336,state:'move',invul:0,vx:0,vy:0});const e=C.spawnEnemy({type:'fiandeira',x:300,y:336},900);Object.assign(e,{awake:true,folego:0});w.enemies=[e];return e;};
 let e=novo(),viu=new Set(),perto=999;for(let i=0;i<60*4;i++){h.hp=h.maxHp;C.step(w,{move:{x:0,y:0}},DT);viu.add(e.state);if(e.state==='puxa')perto=Math.min(perto,Math.hypot(h.x-e.x,h.y-e.y));}for(const s of['joga','puxa','windup'])assert.ok(viu.has(s),'faltou '+s);assert.ok(perto<60,'puxou até '+perto);
 e=novo();for(let i=0;i<120&&e.state!=='puxa';i++){h.hp=h.maxHp;C.step(w,{move:{x:0,y:0}},DT);}assert.equal(e.state,'puxa');h.state='move';C.step(w,{move:{x:1,y:0},roll:true},DT);luta(w,.1);assert.ok(!e.linha,'a rolagem parte o fio');
 e=novo();for(let i=0;i<120&&e.state!=='puxa';i++){h.hp=h.maxHp;C.step(w,{move:{x:0,y:0}},DT);}C.damageEnemy(w,e,10,60,{x:1,y:0});assert.ok(!e.linha);assert.equal(e.state,'stagger');
});

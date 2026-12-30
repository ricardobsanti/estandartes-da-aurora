// Poço do Elevador e Veio Adormecido (Capítulo IV).
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const Mo=require('../dist/isometrico/chapter-mountain.js'),S=require('../dist/isometrico/shaft-room.js');
const DT=1/60,abre=lugar=>{const w=C.createWorld(7);w.prototype='montanha';w.lugar=lugar;M.prepare(w);w.enemies=[];w.events=[];w.fx=[];Mo.enter(w);return w;};
const passo=(w,f)=>{w.hero.hp=w.hero.maxHp;f?.();w.time+=DT;Mo.update(w,DT);},viu=(w,t)=>w.events.some(e=>e.type===t);
const usa=w=>{const a=Mo.target(w);assert.ok(a,'nada para usar em '+w.hero.x+','+w.hero.y);a.act();};
const vai=(w,k,d=24)=>{const p=w.room.props.find(p=>p.fogo===k);Object.assign(w.hero,{x:p.x-d,y:p.y});};
// Sobe com a chama: antes de cada teto, muda o fogo para o braseiro que ficará debaixo do furo.
const CERTO=['n','o','s','l','o'];
function parte(w,k){vai(w,'casa');usa(w);vai(w,k);usa(w);}
function sobe(w,quando){for(let i=0;i<60*150&&!w.room.neve.feito;i++){w.enemies=[];const N=w.room.neve,prox=Math.floor(N.alt)+1;quando(N,prox);passo(w);}}

test('poço: cada teto deixa a salvo um só braseiro, nunca o mesmo do teto anterior',()=>{
 S.TETOS.forEach((_,i)=>{const b=Object.keys(S.FOGOS).filter(k=>S.sob(i+1,0,...S.FOGOS[k]));assert.deepEqual(b,[CERTO[i]]);if(i)assert.notEqual(b[0],CERTO[i-1]);
  const [x,y]=S.FOGOS[b[0]];let pe=0;for(let a=0;a<16;a++)if(S.sob(i+1,0,x+Math.cos(a*.39)*22,y+Math.sin(a*.39)*22))pe++;assert.ok(pe>=12,'cabe a Aurora ao lado do fogo');});
});
test('poço: sem fogo ele não anda; com o fogo certo chega ao alto e abre a passagem do norte',()=>{
 const w=abre('poco'),N=w.room.neve;assert.ok(!D.blockedLocal(w.room,300,540,6,true),'laje de baixo');Object.assign(w.hero,{x:300,y:380});for(let i=0;i<120;i++)passo(w);assert.equal(N.alt,0);
 parte(w,'s');for(let i=0;i<60;i++)passo(w);assert.ok(N.alt>.05);assert.ok(D.blockedLocal(w.room,300,545,6,true),'a laje ficou para trás');
 sobe(w,(N,k)=>{const c=CERTO[k-1],f=w.room.props.find(p=>p.lift&&p.lit);if(c&&f&&f.fogo!==c&&k-N.alt<.3){vai(w,f.fogo);usa(w);vai(w,c);usa(w);}});
 assert.ok(N.feito);assert.equal(w.events.filter(e=>e.type==='tetoQuebra'&&e.salvo).length,5);assert.ok(!w.room.exitLocks?.n);assert.ok(!D.blockedLocal(w.room,300,100,6,true),'laje de cima');
 assert.ok(D.findPath(w.room,{x:300,y:250},{x:370,y:110},6).length,'o baú está ao alcance');
 const f=w.room.props.find(p=>p.lift&&p.lit);vai(w,f.fogo);usa(w);for(let i=0;i<60*14;i++)passo(w);assert.equal(N.alt,0,'levar a chama faz descer de novo');
});
test('poço: fora do furo o choque apaga o fogo, fere a Aurora e desfaz a subida daquele trecho',()=>{
 const w=abre('poco'),N=w.room.neve;w.grace=0;parte(w,'s');Object.assign(w.hero,{x:300,y:380,invul:0});for(let i=0;i<60*16&&!viu(w,'elevadorCai');i++){w.enemies=[];passo(w);}
 assert.ok(viu(w,'elevadorCai'));assert.ok(w.hero.hp<w.hero.maxHp);for(let i=0;i<120;i++){w.enemies=[];passo(w);}assert.ok(N.alt<.7&&N.piso===0);assert.ok(w.room.props.find(p=>p.fogo==='s').lit,'a brasa volta');
});
test('poço: o que mora nele desce depois de cada teto, e o golpe do gelo também o fere',()=>{
 const w=abre('poco');parte(w,'n');Object.assign(w.hero,{x:300,y:230});for(let i=0;i<60*4;i++)passo(w);assert.ok(w.enemies.some(e=>e.type==='apagavelas'));
 for(const e of w.enemies)assert.ok(S.noDisco(e.x,e.y));
});
test('veio: quem anda enquanto ele escuta o acorda; quem fica quieto junto dos três nós abre a passagem',()=>{
 let w=abre('veio'),N=w.room.neve;Object.assign(w.hero,{x:140,y:430});for(let i=0;i<60*8&&!viu(w,'veioPega');i++)passo(w,()=>{w.hero.x+=i%40<20?1:-1;});
 assert.ok(viu(w,'veioPega'));assert.ok(w.enemies.length>=2);for(const e of w.enemies)assert.ok(!D.blockedLocal(w.room,e.x,e.y,6,false));
 w=abre('veio');N=w.room.neve;for(const [x,y]of S.NOS){Object.assign(w.hero,{x:x+24,y:y+6});N.px=undefined;const n=N.acesos.filter(Boolean).length;for(let i=0;i<60*12&&N.acesos.filter(Boolean).length===n;i++)passo(w);assert.equal(N.acesos.filter(Boolean).length,n+1);}
 for(let i=0;i<180;i++)passo(w);assert.ok(w.room.props.find(p=>p.kind==='hallCortina').broken);assert.ok(!viu(w,'veioPega'));
});
test('veio: os nós, o baú e a porta podem ser alcançados a pé',()=>{
 const w=abre('veio'),de={x:140,y:490};for(const [x,y]of[...S.NOS.map(([a,b])=>[a+24,b+10]),[106,130],[720,300]])assert.ok(D.findPath(w.room,de,{x,y},6).length,x+','+y);
});

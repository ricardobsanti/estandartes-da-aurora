const {test}=require('node:test'),assert=require('node:assert/strict');
const M=require('../dist/isometrico/chapter-map.js');
const room=(gx,gy,visited=true,doors={})=>({gx,gy,visited,doors});
function fixture(){const current=room(0,0,true,{n:true,e:true,s:true,w:true}),ns=[room(0,-1),room(1,0),room(0,1),room(-1,0)],far=room(2,0),diagonal=room(1,1),hidden=room(-2,0,false);hidden.secret=true;return{current,ns,far,diagonal,hidden,floor:{rooms:new Map([current,...ns,far,diagonal,hidden].map((r,i)=>[i,r]))}};}
test('minimapa contém somente sala atual e quatro vizinhas visitadas',()=>{const f=fixture();assert.deepEqual(M.local(f.floor,f.current),[f.current,...f.ns]);f.ns[0].visited=false;assert.equal(M.local(f.floor,f.current).length,4);});
test('mapa completo preserva trilha distante, sem antecipar salas e segredos',()=>{const f=fixture(),all=M.explored(f.floor,f.current);assert.ok(all.includes(f.far)&&all.includes(f.diagonal));assert.ok(!all.includes(f.hidden));f.hidden.visited=true;assert.ok(M.explored(f.floor,f.current).includes(f.hidden));});
test('ligações respeitam portas reais e travessias secretas, sem pontas para salas ocultas',()=>{const f=fixture();assert.equal(M.links(M.local(f.floor,f.current)).length,4);f.ns[0].visited=false;assert.equal(M.links(M.local(f.floor,f.current)).length,3);const a=room(5,2),b=room(6,2);assert.equal(M.links([a,b]).length,0);a.props=[{secret:'e'}];assert.equal(M.links([a,b]).length,1);});

test('marcadores nunca expõem conteúdo de sala não visitada e acompanham baús abertos',()=>{
 const r={visited:false,boss:true,forest:{miniboss:true},props:[{kind:'chest'}]};
 assert.deepEqual(M.markers(r),[]);r.visited=true;assert.deepEqual(M.markers(r).map(m=>m.kind),['chest','boss']);
 assert.equal(M.markers(r)[0].done,false);r.props[0].opened=true;r.cleared=true;
 assert.equal(M.markers(r)[0].done,true);assert.equal(M.markers(r)[1].done,true);
});
test('o mapa não ajuda: nenhum enigma marcado, nenhuma rota e nenhum destino',()=>{
 for(const r of [{id:'lantern',sealed:true},{garden:{plates:[{lit:false}]}},{forest:{puzzle:[0,2,1]}},{light:{}}])
  assert.deepEqual(M.markers({...r,visited:true}),[]);
 assert.equal(M.route,undefined);assert.equal(M.destination,undefined);
 assert.ok(!Object.keys(M.glyphs).some(k=>/puzzle|destination/.test(k)));
});

function passageFixture(){const a={...room(0,0,true,{e:true}),cleared:true},b={...room(1,0,true,{w:true}),cleared:true};return{a,b,w:{room:a,doorsOpen:true,floor:{rooms:new Map([['a',a],['b',b]])}}};}
test('passagens mostram o que está fechado, sem dizer o motivo nem alterar a simulação',()=>{
 const {a,b,w}=passageFixture();assert.equal(M.connections(w)[0].blocked,false);w.doorsOpen=false;
 assert.equal(M.passages(w,a)[0].blocked,true);assert.equal(M.passages(w,b)[0].blocked,false);assert.ok(!M.passages(w,a)[0].reason);
 a.sealed=true;assert.equal(M.passages(w,a)[0].blocked,true);a.sealed=false;w.doorsOpen=true;
 a.forest={};a.exitLocks={e:true};assert.ok(!M.passages(w,a)[0].reason);assert.equal(M.connections(w)[0].blocked,true);
 a.exitLocks.e=false;assert.equal(M.connections(w)[0].blocked,false);
 const snapshot=JSON.stringify(w);M.connections(w);M.passages(w,a);assert.equal(JSON.stringify(w),snapshot);
});
test('conexões e estados de bloqueio não revelam salas não visitadas',()=>{
 const {a,b,w}=passageFixture();b.visited=false;b.secret=true;b.exitLocks={w:true};
 assert.deepEqual(M.connections(w),[]);assert.deepEqual(M.passages(w,a),[]);assert.deepEqual(M.passages(w,b),[]);
 b.visited=true;assert.equal(M.connections(w).length,1);
});
test('travessia elevada é liberada por salto e preserva o sentido de retorno',()=>{
 const {a,b,w}=passageFixture();a.doors={};a.traversal={platforms:[{secret:'e'}]};
 assert.equal(M.passages(w,a)[0].jump,true);assert.equal(M.passages(w,a)[0].blocked,false);assert.equal(M.passages(w,b)[0].blocked,false);
 a.traversal=null;assert.equal(M.passages(w,a)[0].blocked,true);assert.match(M.passages(w,a)[0].reason,/sentido/);
 assert.notDeepEqual(M.glyphs.passageLocked,M.glyphs.passageOpen);
});

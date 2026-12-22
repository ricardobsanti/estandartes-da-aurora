const {test}=require('node:test'),assert=require('node:assert/strict');
const M=require('../dist/isometrico/chapter-map.js');
const room=(gx,gy,visited=true,doors={})=>({gx,gy,visited,doors});
function fixture(){const current=room(0,0,true,{n:true,e:true,s:true,w:true}),ns=[room(0,-1),room(1,0),room(0,1),room(-1,0)],far=room(2,0),diagonal=room(1,1),hidden=room(-2,0,false);hidden.secret=true;return{current,ns,far,diagonal,hidden,floor:{rooms:new Map([current,...ns,far,diagonal,hidden].map((r,i)=>[i,r]))}};}
test('minimapa contém somente sala atual e quatro vizinhas visitadas',()=>{const f=fixture();assert.deepEqual(M.local(f.floor,f.current),[f.current,...f.ns]);f.ns[0].visited=false;assert.equal(M.local(f.floor,f.current).length,4);});
test('mapa completo preserva trilha distante, sem antecipar salas e segredos',()=>{const f=fixture(),all=M.explored(f.floor,f.current);assert.ok(all.includes(f.far)&&all.includes(f.diagonal));assert.ok(!all.includes(f.hidden));f.hidden.visited=true;assert.ok(M.explored(f.floor,f.current).includes(f.hidden));});
test('ligações respeitam portas reais e travessias secretas, sem pontas para salas ocultas',()=>{const f=fixture();assert.equal(M.links(M.local(f.floor,f.current)).length,4);f.ns[0].visited=false;assert.equal(M.links(M.local(f.floor,f.current)).length,3);const a=room(5,2),b=room(6,2);assert.equal(M.links([a,b]).length,0);a.props=[{secret:'e'}];assert.equal(M.links([a,b]).length,1);});

test('marcadores nunca expõem conteúdo de sala não visitada e acompanham baús abertos',()=>{
 const r={visited:false,boss:true,forest:{puzzle:[1,2,0],miniboss:true},props:[{kind:'chest'}]};
 assert.deepEqual(M.markers(r),[]);r.visited=true;assert.deepEqual(M.markers(r).map(m=>m.kind),['chest','puzzle','boss']);
 assert.equal(M.markers(r)[0].done,false);r.props[0].opened=true;r.cleared=true;
 assert.equal(M.markers(r)[0].done,true);assert.equal(M.markers(r)[2].done,true);
});
test('puzzles dos três capítulos continuam identificados depois de abertos',()=>{
 for(const r of [{id:'lantern'},{garden:{plates:[{lit:true}]}},{forest:{puzzle:[0,2,1],solved:true}}])
 assert.ok(M.markers({...r,visited:true,sealed:false}).some(m=>m.kind==='puzzle'));
 assert.deepEqual(M.markers({visited:true,props:[{kind:'forestStatue'}]}),[]);
});

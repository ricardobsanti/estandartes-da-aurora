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

test('puzzles diferenciam progresso parcial e solução, sem depender do combate',()=>{
 const cases=[{id:'lantern',sealed:true},{garden:{plates:[{lit:false},{lit:false}]}},{forest:{puzzle:[1,2,0],solved:false,step:0}}];
 for(const r of cases){r.visited=true;r.cleared=true;let m=M.markers(r).find(m=>m.kind==='puzzle');assert.equal(m.done,false);assert.equal(m.label,'Puzzle pendente');assert.equal(m.glyph,'puzzlePending');
 if(r.garden)r.garden.plates[0].lit=true;if(r.forest)r.forest.step=2;
 assert.equal(M.markers(r).find(m=>m.kind==='puzzle').done,false);
 r.cleared=false;if(r.id)r.sealed=false;if(r.garden)r.garden.plates.forEach(p=>p.lit=true);if(r.forest)r.forest.solved=true;
 m=M.markers(r).find(m=>m.kind==='puzzle');assert.equal(m.done,true);assert.equal(m.label,'Puzzle resolvido');assert.equal(m.glyph,'puzzleDone');
 r.visited=false;assert.deepEqual(M.markers(r),[]);
 }
 assert.notDeepEqual(M.glyphs.puzzlePending,M.glyphs.puzzleDone);
 for(const k of ['puzzlePending','puzzleDone'])assert.ok(M.glyphs[k].every(row=>row.length===12));
});

function passageFixture(){const a={...room(0,0,true,{e:true}),cleared:true},b={...room(1,0,true,{w:true}),cleared:true};return{a,b,w:{room:a,doorsOpen:true,floor:{rooms:new Map([['a',a],['b',b]])}}};}
test('passagens mostram puzzle, combate e bloqueio direcional sem alterar a simulação',()=>{
 const {a,b,w}=passageFixture();assert.equal(M.connections(w)[0].blocked,false);w.doorsOpen=false;
 assert.equal(M.passages(w,a)[0].blocked,true);assert.equal(M.passages(w,b)[0].blocked,false);assert.match(M.passages(w,a)[0].reason,/combate/);
 a.sealed=true;assert.match(M.passages(w,a)[0].reason,/puzzle/);a.sealed=false;w.doorsOpen=true;
 a.forest={};a.exitLocks={e:true};assert.match(M.passages(w,a)[0].reason,/submersa/);assert.equal(M.connections(w)[0].blocked,true);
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

function routeFixture(){
 const coords=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],rooms=coords.map(([x,y],i)=>({...room(x,y),id:String(i),cleared:true}));
 for(const a of rooms)for(const b of rooms){const dx=b.gx-a.gx,dy=b.gy-a.gy;if(Math.abs(dx)+Math.abs(dy)===1)a.doors[dx===1?'e':dx===-1?'w':dy===1?'s':'n']=true;}
 return{rooms,w:{room:rooms[0],doorsOpen:true,floor:{rooms:new Map(rooms.map(r=>[r.id,r]))}}};
}
test('rota encontra menor caminho explorado e contorna bloqueios sem descobrir atalhos',()=>{
 const {rooms:r,w}=routeFixture();assert.deepEqual(M.route(w,r[2]),[r[0],r[1],r[2]]);
 r[1].sealed=true;assert.deepEqual(M.route(w,r[2]),[r[0],r[3],r[4],r[5],r[2]]);
 r[5].visited=false;assert.equal(M.route(w,r[2]),null);r[5].visited=true;r[2].visited=false;assert.equal(M.route(w,r[2]),null);
});
test('rota respeita sentido de saída, sala atual bloqueada e chegada ao destino',()=>{
 const {rooms:r,w}=routeFixture();r[1].exitLocks={w:true};assert.deepEqual(M.route(w,r[2]),[r[0],r[1],r[2]]);
 w.doorsOpen=false;assert.equal(M.route(w,r[2]),null);assert.deepEqual(M.route(w,r[0]),[r[0]]);
 assert.equal(M.route(w,{...r[2]}),null);assert.equal(M.route(w,null),null);
});
test('destino é limitado à expedição e a rota não modifica o estado de exploração',()=>{
 const {rooms:r,w}=routeFixture();assert.equal(M.destination(w),null);w.mapDestinationId=r[2].id;assert.equal(M.destination(w),r[2]);
 const before=r.map(r=>JSON.stringify(r));M.route(w,r[2]);assert.deepEqual(r.map(r=>JSON.stringify(r)),before);
 r[2].visited=false;assert.equal(M.destination(w),null);const fresh=routeFixture().w;assert.equal(M.destination(fresh),null);
});

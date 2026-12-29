const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),F=require('../dist/isometrico/chapter-forest.js'),O=require('../dist/isometrico/object-polish.js');require('../dist/isometrico/chapter.js');
const world=id=>{const w=C.createWorld(47);M.prepare(w,id);return w};
test('gota, folha e raiz têm silhuetas próprias em 13x13 e pixels inteiros',()=>{
 const images=new Set();for(const s of O.sigils){const map=O.glyphs[s.key];assert.equal(map.length,13);assert.ok(map.every(row=>row.length===13));const pixels=[],g={fillRect:(...r)=>pixels.push(r),fillStyle:''};O.glyph(g,s.key,7,11,s);assert.ok(pixels.length>35);assert.ok(pixels.every(r=>r.every(Number.isInteger)&&r[2]===1&&r[3]===1));images.add(JSON.stringify(pixels));}assert.equal(images.size,3);
});
test('todos os tipos de objetos das 49 salas têm uma família visual, sem mudar bases físicas',()=>{
 let total=0;const kinds=new Set();for(const id of ['archive','glasshouse','forest']){const w=world(id);total+=w.floor.rooms.size;for(const r of w.floor.rooms.values())for(const p of r.props){assert.ok(O.families[p.kind]||p.kind.startsWith('hall'),p.kind); // peças das salas grandes: hall-art.js e cistern-art.js
  kinds.add(p.kind);if(p.kind==='forestTotem'){assert.equal(p.height,44);assert.equal(D.blockedLocal(r,p.x,p.y,1,false),true);}}}assert.equal(total,49);assert.ok(kinds.size>=23);
});
test('ativação e erro registram o instante da ação, preservam a sequência e não deslocam os totens',()=>{
 const w=world('forest'),room=[...w.floor.rooms.values()].find(r=>r.id==='seedCircle');C.enterRoom(w,room,null);const geometry=JSON.stringify(room.props.filter(p=>p.kind==='forestTotem').map(p=>[p.x,p.y,p.r,p.blockers]));
 const touch=(symbol,at)=>{w.time=at;const p=room.props.find(p=>p.kind==='forestTotem'&&p.symbol===symbol);Object.assign(w.hero,{x:p.x,y:p.y+17,state:'move'});F.target(w).act();return p;};
 const wrong=touch(0,40);assert.equal(room.forest.step,0);assert.ok(room.props.filter(p=>p.kind==='forestTotem').every(p=>!p.lit&&p.totemPulse.at===40&&!p.totemPulse.success));assert.equal(O.pulse(wrong,39).age,99);
 for(const [symbol,at]of [[1,41],[2,42],[1,43],[0,44]]){const p=touch(symbol,at);assert.ok(p.lit);assert.deepEqual(p.totemPulse,{at,success:true});assert.equal(O.pulse(p,at+.25).age,.25);}
 assert.equal(room.forest.solved,true);assert.equal(room.sealed,false);assert.equal(w.events.filter(e=>e.type==='gardenPlate').length,4);assert.equal(JSON.stringify(room.props.filter(p=>p.kind==='forestTotem').map(p=>[p.x,p.y,p.r,p.blockers])),geometry);
});

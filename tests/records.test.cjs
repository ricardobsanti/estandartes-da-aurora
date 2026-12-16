const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js');
const Records=require('../dist/masmorra/room-records.js');
function world(){const w=C.createWorld(7);w.adventure=true;w.room.isoTheme='entry';w.room.props=[{kind:'pedestal',x:w.hero.x+26,y:w.hero.y}];w.doorsOpen=true;return w;}
test('ler livro próximo descobre registro e mantém atributos e mochila',()=>{
 const w=world(),before=JSON.stringify(w.bag),hp=w.hero.hp;
 const result=Records.read(w);assert.equal(result.entry.id,'watch');assert.equal(result.fresh,true);assert.deepEqual(w.records,['watch']);assert.equal(w.activeRecord,'watch');assert.equal(JSON.stringify(w.bag),before);assert.equal(w.hero.hp,hp);
});
test('releitura não duplica registro',()=>{const w=world();Records.read(w);assert.equal(Records.read(w).fresh,false);assert.equal(w.records.length,1);});
test('livros distantes, sala trancada e ação em curso não permitem leitura',()=>{
 const far=world();far.hero.x-=100;assert.ok(Records.read(far).reason);assert.equal(far.records,undefined);
 const locked=world();locked.doorsOpen=false;assert.ok(Records.read(locked).reason);assert.equal(locked.records,undefined);
 const busy=world();busy.hero.state='skill';assert.ok(Records.read(busy).reason);assert.equal(busy.records,undefined);
});
test('registro acompanha a jornada entre salas e uma nova jornada começa sem registros',()=>{
 const w=world();Records.read(w);C.enterRoom(w,w.floor.exit,null);assert.deepEqual(w.records,['watch']);assert.equal(world().records,undefined);
});

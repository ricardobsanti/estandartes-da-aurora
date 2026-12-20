const {test}=require('node:test'),assert=require('node:assert/strict');
const {create,KEY,LESSONS}=require('../dist/tutorial.js');
const memory=()=>{const entries={};return {entries,getItem:k=>entries[k]||null,setItem:(k,v)=>entries[k]=v};};
const ctx=(extra={})=>({scene:'dungeon',roomId:'archive',chapter:'archive',hero:{x:200,y:160,hp:100,maxHp:100,energy:0,state:'move'},enemies:0,tonics:3,learned:[],...extra});
function advance(t,c,seconds=2.1){let card;for(let n=0;n<seconds*20;n++)card=t.update(c,.05);return card;}
function skip(t,...ids){for(const id of ids)t.complete(id);}

test('tutorial espera a chegada e não avança enquanto há uma sobreposição',()=>{
 const t=create(memory()),c=ctx({scene:'hub'});assert.equal(t.update(c,.1),null);
 assert.equal(advance(t,{...c,blocked:true},5),null);assert.equal(advance(t,c).id,'move');
});
test('aprendizado depende da ação real: movimento, combo completo e habilidade liberada',()=>{
 const t=create(memory());advance(t,ctx());t.update(ctx({hero:{x:210,y:160,state:'move'}}),.05);
 t.update(ctx({hero:{x:225,y:160,state:'move'}}),.05);assert.ok(t.read().done.includes('move'));
 t.update(ctx({hero:{state:'attack',combo:1}}),.05);assert.ok(!t.read().done.includes('combo'));
 t.update(ctx({hero:{state:'attack',combo:2}}),.05);assert.ok(t.read().done.includes('combo'));
 t.update(ctx({hero:{state:'skill',skill:'whirlwind',skillReleased:false}}),.05);assert.ok(!t.read().done.includes('technique'));
 t.update(ctx({hero:{state:'skill',skill:'whirlwind',skillReleased:true}}),.05);assert.ok(t.read().done.includes('technique'));
 t.update(ctx({events:[{type:'skillSwap',skill:'frost'}]}),.05);assert.ok(t.read().done.includes('swap'));
});
test('tônico, Alvorada, pulo e elementos só aparecem no contexto correto',()=>{
 const setup=()=>{const t=create(memory());skip(t,'move','attack','journal');return t;};
 for(const c of [ctx(),ctx({tonics:0,hero:{hp:30,maxHp:100,energy:0}})])assert.equal(advance(setup(),c),null);
 assert.equal(advance(setup(),ctx({hero:{hp:50,maxHp:100,energy:0}})).id,'potion');
 assert.equal(advance(setup(),ctx({hero:{hp:100,maxHp:100,energy:100}})),null,'Alvorada só com alvos');
 assert.equal(advance(setup(),ctx({enemies:2,hero:{hp:100,maxHp:100,energy:100}})).id,'special');
 assert.equal(advance(setup(),ctx({chapter:'glasshouse'})).id,'jump');
 assert.notEqual(advance(setup(),ctx({enemies:2,learned:['whirlwind']}))?.id,'technique','técnica sem energia não é ensinada');
 assert.equal(advance(setup(),ctx({enemies:2,learned:['whirlwind'],hero:{hp:100,maxHp:100,energy:60}})).id,'technique');
 const both=setup();both.complete('technique');
 assert.equal(advance(both,ctx({enemies:2,learned:['whirlwind','frost'],hero:{hp:100,maxHp:100,energy:0}})).id,'swap');
});
test('interação sem objeto e botão de tônico sem cura não concluem a dica',()=>{
 const t=create(memory());t.update(ctx({input:{interact:true,potion:true}}),.05);
 assert.ok(!t.read().done.includes('interact'));assert.ok(!t.read().done.includes('potion'));
 t.update(ctx({input:{interact:true},canInteract:true,hero:{state:'potion'}}),.05);
 assert.ok(t.read().done.includes('interact'));assert.ok(t.read().done.includes('potion'));
});
test('a etapa de prática expira e pode retornar em outra sala',()=>{
 const t=create(memory());skip(t,'move','journal');assert.equal(advance(t,ctx()).id,'attack');
 advance(t,ctx(),11);assert.equal(advance(t,ctx()),null);
 assert.equal(advance(t,ctx({roomId:'tide'})).id,'attack');
});
test('dicas concluídas e desativação persistem; rever não altera o save da campanha',()=>{
 const s=memory();s.entries['estandartes-kalandra:v1']='save original';
 const t=create(s);t.complete('roll');assert.ok(create(s).read().done.includes('roll'));
 t.disable();assert.equal(advance(create(s),ctx()),null);
 t.reset();assert.equal(t.read().enabled,true);assert.deepEqual(t.read().done,[]);
 assert.equal(s.entries['estandartes-kalandra:v1'],'save original');assert.ok(s.entries[KEY]);
});
test('saves veteranos não repetem comandos básicos, mas permitem rever as dicas',()=>{
 const t=create(memory(),{veteran:true});assert.ok(t.read().done.includes('attack'));assert.ok(!t.read().done.includes('jump'));
 t.reset();assert.ok(!t.read().done.includes('attack'));
});
test('armazenamento inválido ou bloqueado não impede jogar nem duplica conclusões',()=>{
 for(const storage of [{getItem:()=>'{',setItem:()=>{throw Error('blocked')}},{getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')}}]){
  const t=create(storage);t.complete('attack');t.complete('attack');t.complete('__proto__');assert.deepEqual(t.read().done,['attack']);t.reset();assert.ok(advance(t,ctx()));
 }
 assert.equal(new Set(LESSONS.map(l=>l.id)).size,LESSONS.length);
});

test('vida baixa ganha prioridade sobre uma dica de prática sem pausar o combate',()=>{
 const t=create(memory());skip(t,'move');assert.equal(advance(t,ctx()).id,'attack');
 advance(t,ctx(),2.1);const c=ctx({hero:{x:200,y:160,state:'move',hp:35,maxHp:100,energy:0}});
 assert.equal(t.update(c,.05).id,'potion');assert.ok(!t.read().done.includes('attack'));
});

test('explicação confirmada persiste sem fingir que o comando foi praticado',()=>{
 const storage=memory(),t=create(storage);skip(t,'move');assert.equal(advance(t,ctx()).id,'attack');
 assert.equal(t.explain('attack'),true);assert.equal(t.explain('attack'),false);
 assert.ok(!t.read().done.includes('attack'));assert.ok(create(storage).read().explained.includes('attack'));
 t.update(ctx({hero:{state:'attack',combo:0}}),.05);assert.ok(t.read().done.includes('attack'));
});
test('rever libera os diálogos novamente, preservando o save da campanha',()=>{
 const storage=memory();storage.entries['estandartes-kalandra:v1']='campanha intacta';
 const t=create(storage);t.explain('move');t.complete('roll');t.reset();
 assert.deepEqual(t.read().explained,[]);assert.deepEqual(t.read().done,[]);
 assert.equal(storage.entries['estandartes-kalandra:v1'],'campanha intacta');
});
test('save anterior de dicas migra e listas devolvidas não alteram a memória interna',()=>{
 const storage=memory();storage.entries[KEY]=JSON.stringify({version:1,enabled:true,done:['roll']});
 const t=create(storage);assert.deepEqual(t.read().explained,[]);assert.deepEqual(t.read().done,['roll']);
 t.read().explained.push('move');assert.deepEqual(t.read().explained,[]);assert.equal(t.explain('unknown'),false);
});

test('nenhuma conversa abre em momento de perigo e há intervalo entre explicações',()=>{
 const t=create(memory());skip(t,'move','attack');
 assert.equal(advance(t,ctx({enemies:2,calm:false}),4),null);
 assert.equal(advance(t,ctx({enemies:2})).id,'combo');
 t.explain('combo');t.complete('combo');
 assert.equal(advance(t,ctx({enemies:2}),4),null,'intervalo após uma explicação');
 assert.equal(advance(t,ctx({enemies:2}),12).id,'roll');
});
test('lições de exploração esperam a sala limpa e de combate esperam inimigos',()=>{
 const t=create(memory());skip(t,'move','attack','combo','roll','guard');
 assert.equal(advance(t,ctx({roomId:'tide',enemies:3}),3)?.id,undefined);
 assert.equal(advance(t,ctx({roomId:'tide',enemies:0})).id,'run');
});

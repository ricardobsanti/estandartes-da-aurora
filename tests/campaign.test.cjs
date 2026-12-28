const {test}=require('node:test');
const assert=require('node:assert/strict');
const Bag=require('../dist/santuario/bag.js');
require('../dist/masmorra/items.js');
const C=require('../dist/masmorra/combat.js');
const {create}=require('../dist/kalandra/campaign.js');
const memory=(data={})=>({getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=v;},data});
const KEY='estandartes-kalandra:v1';
function campaign(state){const s=memory();if(state)s.setItem(KEY,JSON.stringify({version:1,prologue:true,mantle:true,...state}));return create(s,Bag);}
function chapter(c){const w=C.createWorld(3);w.progression={phase:'explore',points:0,received:false};w.hero.learnedSkills=[];c.enterChapter(w);return w;}
function finish(w){w.room.cleared=true;w.progression.phase='mastered';}

test('Iara só entrega o manto após o prólogo e o equipa na primeira expedição',()=>{
  const c=campaign();
  assert.equal(c.acceptMantle(),false);
  c.finishPrologue();
  assert.equal(chapter(c).campaignRun,undefined);
  assert.ok(c.acceptMantle());
  assert.equal(c.acceptMantle(),false);
  const w=chapter(c);
  assert.equal(w.bag.equipment.armor,'crossingMantle');
  assert.equal(C.heroStats(w).defense,2);
});
test('save anterior com progresso mantém seu traje equipado',()=>{
  const bag=C.createBag();
  bag.equipment.armor='coat';
  const c=campaign({mantle:undefined,bag,completed:['archive']});
  assert.ok(c.read().mantle);
  assert.equal(chapter(c).bag.equipment.armor,'coat');
});
test('save antigo com Runa de Brasa booleana vira a runa de fogo',()=>{
  const c=campaign({gear:{starter:{rank:2,rune:true}}});
  assert.deepEqual(c.read().gear.starter,{rank:2,rune:'ember'});
});
test('incubadora começa vazia: ovos só chegam pelos capítulos',()=>{
  const c=campaign({});
  assert.equal(c.read().eggs,0);
  assert.equal(c.incubate('nivea'),false);
});
test('cada capítulo concluído rende um ovo adormecido, uma única vez',()=>{
  const c=campaign({});
  let w=chapter(c);assert.equal(w.campaignRun.eggOwned,false);
  Bag.add(w.bag,'eggEmber',1);finish(w);
  assert.ok(c.returnFromChapter(w));
  assert.equal(c.read().eggs,1);
  assert.equal(Bag.count(c.read().bag,'eggEmber'),0);
  w=chapter(c);assert.equal(w.campaignRun.eggOwned,true);
  Bag.add(w.bag,'eggEmber',1);finish(w);c.returnFromChapter(w);
  assert.equal(c.read().eggs,1);
  assert.equal(campaign({completed:['archive','glasshouse']}).read().eggs,2);
});
test('forja melhora arma e traje; traje forjado aumenta defesa e vida no capítulo',()=>{
  const bag=C.createBag();bag.gold=100;bag.equipment.armor='coat';Bag.remove(bag,'coat',1);
  const c=campaign({bag,supplies:{ore:20,ember:0}});
  assert.ok(c.improve('forge','weapon'));
  assert.ok(c.improve('forge','armor'));assert.ok(c.improve('forge','armor'));
  const s=c.read();
  assert.equal(s.gear.starter.rank,1);assert.equal(s.gear.coat.rank,2);
  assert.equal(s.supplies.ore,20-2-2-3);assert.equal(s.bag.gold,100-8-8-13);
  const w=chapter(c),plain=C.createWorld(3);
  assert.equal(w.hero.maxHp,plain.hero.maxHp+20);assert.equal(w.hero.hp,w.hero.maxHp);
  assert.equal(C.heroStats(w).defense,2+2);
  assert.equal(C.heroStats(w).attack,C.heroStats(plain).attack+3);
});
test('sem traje equipado a forja do traje fica indisponível',()=>{
  const c=campaign({bag:{...C.createBag(),gold:99},supplies:{ore:9,ember:9}});
  assert.equal(c.equipment(c.read(),'armor').canForge,false);
  assert.equal(c.improve('forge','armor'),false);
});
test('encantamento: um por equipamento, troca substitui e cobra de novo',()=>{
  const bag={...C.createBag(),gold:20};
  const c=campaign({bag,supplies:{ore:0,ember:3}});
  assert.ok(c.improve('rune','weapon','ember'));
  assert.equal(c.improve('rune','weapon','ember'),false);
  assert.equal(c.improve('rune','weapon','vigil'),false); // runa de traje não vai na arma
  assert.ok(c.improve('rune','weapon','frost'));
  const s=c.read();assert.equal(s.gear.starter.rune,'frost');assert.equal(s.supplies.ember,1);assert.equal(s.bag.gold,10);
});
test('incubar, chocar e escolher o companheiro da jornada',()=>{
  const c=campaign({completed:['archive','glasshouse']});
  assert.equal(c.incubate(),false);assert.equal(c.incubate('dragão'),false);
  assert.ok(c.incubate('emberling'));assert.equal(c.hatch(),false);assert.equal(c.read().eggs,1);
  assert.equal(c.incubate('nivea'),false,'um ovo por vez no berço');
  const s=c.read();
  const st=memory();st.setItem(KEY,JSON.stringify({...s,incubating:{kind:'emberling',readyAt:1}}));
  const d=create(st,Bag);
  assert.ok(d.hatch());assert.deepEqual(d.read().pets,['emberling']);assert.equal(d.read().companion,'emberling');
  assert.ok(d.setCompanion(null));assert.equal(d.read().companion,null);
  assert.equal(d.setCompanion('dragão'),false);
  assert.equal(d.incubate('emberling'),false,'o mesmo companheiro não nasce duas vezes');
  assert.ok(d.incubate('nivea'));assert.equal(d.read().eggs,0);
});
test('save anterior à 0.52: o ovo de brasa guardado vira um ovo adormecido, com escolha',()=>{
  const s=campaign({completed:['archive'],eggs:['emberling']}).read();
  assert.equal(s.eggs,1);assert.deepEqual(s.pets,[]);
  const t=campaign({completed:['archive'],eggs:[],pets:['emberling'],companion:'emberling'}).read();
  assert.equal(t.eggs,0);assert.equal(t.companion,'emberling');
});

/* Efeitos dos encantamentos no combate. */
const idle=()=>({move:{x:0,y:0}});
function arena(gear){const w=C.createWorld(7);w.room.props=[];w.room.cleared=true;w.doorsOpen=true;w.grace=0;w.gear=gear;
  Object.assign(w.hero,{x:200,y:160,face:'right',attackDir:{x:1,y:0}});return w;}
function eco(x,y){return {id:1,type:'eco',x,y,hp:300,maxHp:300,radius:9,state:'stagger',t:-99,hitAt:-9,chip:300,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};}
function swing(w){C.step(w,{...idle(),attack:true},1/120);for(let i=0;i<40;i++)C.step(w,idle(),1/120);}
test('Runa de Brasa queima o alvo depois do golpe',()=>{
  const w=arena({starter:{rank:0,rune:'ember'}});w.enemies=[eco(222,168)];
  swing(w);const hit=w.enemies[0].hp;assert.ok(hit<300);assert.ok(w.enemies[0].burn>0);
  for(let i=0;i<300;i++)C.step(w,idle(),1/120);
  assert.equal(hit-w.enemies[0].hp,12);
});
test('Runa de Geada deixa o alvo lento',()=>{
  const w=arena({starter:{rank:0,rune:'frost'}});w.enemies=[eco(222,168)];
  swing(w);assert.ok(w.enemies[0].chilled>1);
});
test('Runa da Maré acelera a Alvorada',()=>{
  const a=arena({}),b=arena({coat:{rank:0,rune:'tide'}});b.bag.equipment.armor='coat';
  C.gainEnergy(a,10);C.gainEnergy(b,10);
  assert.equal(b.hero.energy,a.hero.energy*1.3);
});

test('save com item desconhecido é saneado e não quebra a mochila',()=>{
  const bag=C.createBag();bag.slots[0]={id:'itemQueNaoExiste',qty:2};bag.slots[1]={id:'tonic',qty:-3};bag.equipment.weapon='coat';bag.gold='muito';
  const c=campaign({completed:['archive'],bag});
  const s=c.read();
  assert.equal(s.bag.slots[0],null);
  assert.equal(s.bag.slots[1],null);
  assert.equal(s.bag.equipment.weapon,'starter');
  assert.equal(s.bag.gold,0);
  assert.doesNotThrow(()=>Bag.sort(s.bag));
});
test('save ilegível ganha uma cópia de segurança antes de ser sobrescrito',()=>{
  const s=memory({[KEY]:'{quebrado'});const c=create(s,Bag);
  c.read();
  assert.equal(s.data[KEY+':corrompido'],'{quebrado');
});
test('ovo de missão não se recicla',()=>{
  assert.equal(Bag.recycleValue('eggEmber'),0);
});
test('com a mochila cheia, o ovo e o cobre do chão ainda chegam ao Pátio',()=>{
  const c=campaign();c.finishPrologue();c.acceptMantle();
  const w=chapter(c);finish(w);
  w.campaignOverflow=[{id:'eggEmber',qty:1},{id:'ore',qty:3}];
  const before=c.read().supplies.ore;
  assert.ok(c.returnFromChapter(w));
  const s=c.read();
  assert.equal(s.eggs,1);
  assert.ok(s.supplies.ore>=before+3);
});

/* ---------- Três jogos salvos ---------- */
const store=(data={})=>({...memory(data),removeItem:k=>{delete data[k];}});
const saved=over=>JSON.stringify({version:1,revision:4,prologue:true,mantle:true,created:10,...over});
test('quem já jogava continua no Jogo 1, e os três espaços não se misturam',()=>{
  const s=store({[KEY]:saved({completed:['archive']})}),c=create(s,Bag);
  assert.equal(c.slot,1);
  assert.deepEqual(c.slots().map(x=>x.empty),[false,true,true]);
  assert.ok(c.select(2));c.finishPrologue();c.acceptMantle();
  assert.ok(c.read().created>0&&c.read().savedAt>0);
  assert.deepEqual(c.read().completed,[]);
  assert.ok(c.select(1));assert.deepEqual(c.read().completed,['archive']);
  assert.deepEqual(c.slots().map(x=>x.empty),[false,false,true]);
  for(const n of [0,4,1.5,'2',null])assert.equal(c.select(n),false);
  assert.equal(c.slot,1);assert.equal(c.slots().length,3);
});
test('o jogo em uso é lembrado, e cada aba guarda o seu',()=>{
  const s=store({[KEY]:saved(),[KEY+':3']:saved({completed:['archive']})}),a=store(),b=store();
  create(s,Bag,a).select(3);
  assert.equal(create(s,Bag,a).slot,3);
  assert.equal(create(s,Bag,b).slot,3); // aba nova: o último usado
  create(s,Bag,b).select(1);
  assert.equal(create(s,Bag,a).slot,3);
});
test('excluir apaga só aquele jogo; o menu volta ao último jogado',()=>{
  const s=store({[KEY]:saved({savedAt:5}),[KEY+':2']:saved({savedAt:9}),[KEY+':3']:saved({savedAt:7}),[KEY+':3:corrompido']:'x'}),c=create(s,Bag);
  c.select(3);c.read();
  assert.ok(c.remove(3));
  assert.equal(s.data[KEY+':3'],undefined);assert.equal(s.data[KEY+':3:corrompido'],undefined);
  assert.equal(c.read().prologue,false);
  assert.equal(c.settle(),2);
  assert.ok(c.remove(2));assert.equal(c.settle(),1);assert.equal(c.settle(),1);
  assert.ok(c.remove(1));c.settle();assert.ok(c.slots().every(x=>x.empty));
  assert.equal(c.remove(4),false);
});
test('jogo novo abandonado no prólogo não ocupa espaço nem troca o "Continuar"',()=>{
  const s=store({[KEY]:saved()}),c=create(s,Bag);
  c.select(2);
  const d=create(s,Bag);assert.equal(d.slot,2);assert.equal(d.settle(),1);assert.ok(d.slots()[1].empty);
});
test('save ilegível não vira espaço vazio e só sai quando o jogador exclui',()=>{
  const s=store({[KEY]:'{quebrado',[KEY+':2']:JSON.stringify({version:9})}),c=create(s,Bag);
  assert.deepEqual(c.slots().map(x=>[x.damaged,x.empty]),[[true,false],[true,false],[false,true]]);
  assert.equal(c.settle(),3);
  assert.equal(s.data[KEY],'{quebrado');
  c.remove(1);assert.ok(c.slots()[0].empty);
});
test('a expedição só volta para o jogo de onde saiu',()=>{
  const s=store({[KEY]:saved(),[KEY+':2']:saved({created:20})}),c=create(s,Bag);
  let w=chapter(c);finish(w);
  c.select(2);assert.equal(c.returnFromChapter(w),false);assert.deepEqual(c.read().completed,[]);
  c.select(1);c.remove(1);assert.equal(c.returnFromChapter(w),false);
  s.setItem(KEY,saved({created:30}));w=chapter(c);finish(w);
  assert.ok(c.returnFromChapter(w));assert.deepEqual(c.read().completed,['archive']);assert.deepEqual(c.slots()[1].state.completed,[]);
});
test('sem armazenamento o jogo segue na memória da página',()=>{
  const c=create(null,Bag);c.finishPrologue();
  assert.equal(c.slots()[0].empty,false);assert.equal(c.settle(),1);
  c.remove(1);assert.ok(c.slots()[0].empty);
});

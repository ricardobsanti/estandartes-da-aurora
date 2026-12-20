const {test}=require('node:test');
const assert=require('node:assert/strict');
const Bag=require('../dist/santuario/bag.js');
require('../dist/masmorra/items.js');
const C=require('../dist/masmorra/combat.js');
const T=require('../dist/masmorra/tuning.js');
const {create}=require('../dist/kalandra/campaign.js');

function fullBag() {
  const bag=Bag.create();
  bag.slots=Array.from({length:20},()=>({id:'blade',qty:1}));
  return bag;
}

test('reciclagem com mochila cheia preserva a pilha quando o cobre não cabe',()=>{
  const bag=fullBag();
  bag.slots[0]={id:'sap',qty:2};
  const before=structuredClone(bag);
  assert.equal(Bag.recycle(bag,0),0);
  assert.deepEqual(bag,before);
});

test('reciclagem usa o espaço liberado e soma cobre existente sem alterar o equipamento',()=>{
  const bag=fullBag(), gear={...bag.equipment};
  assert.equal(Bag.recycle(bag,0),2);
  assert.equal(Bag.count(bag,'ore'),2);
  assert.deepEqual(bag.equipment,gear);
  bag.slots[1]={id:'sap',qty:2};
  assert.equal(Bag.recycle(bag,1),1);
  assert.equal(Bag.count(bag,'sap'),1);
  assert.equal(Bag.count(bag,'ore'),3);
});

test('reciclagem recusa cobre, tônico, índices inválidos e espaços vazios',()=>{
  const bag=Bag.create(),before=structuredClone(bag);
  for(const index of [-1,20,1.5,3,4,19]) assert.equal(Bag.recycle(bag,index),0);
  assert.deepEqual(bag,before);
});

function arena() {
  const w=C.createWorld(7);
  w.room.props=[];w.room.cleared=true;w.doorsOpen=true;w.grace=99;
  w.enemies=[];
  Object.assign(w.hero,{x:180,y:170,face:'right',aimDir:{x:1,y:0}});
  return w;
}
const idle=()=>({move:{x:0,y:0}});

test('atributos de RPG somam equipamentos e mantêm o limite de crítico',()=>{
  const w=arena();
  Object.assign(w.bag.equipment,{weapon:'runeblade',armor:'barkMantle',charm:'dewCharm'});
  const stats=C.heroStats(w);
  assert.equal(stats.luck,15);
  assert.equal(stats.atkSpeed,28);
  assert.equal(stats.critChance,41);
  const old=Bag.items.runeblade.crit;
  try {
    Bag.items.runeblade.crit=100;
    assert.equal(C.heroStats(w).critChance,60);
  } finally { Bag.items.runeblade.crit=old; }
});

test('velocidade de ataque acelera preparação e recuperação da arma',()=>{
  const plain=arena(),quick=arena();
  plain.bag.equipment.weapon=quick.bag.equipment.weapon='starter';
  plain.bag.equipment.armor=plain.bag.equipment.charm=null;
  quick.bag.equipment.armor='barkMantle';quick.bag.equipment.charm='dewCharm';
  for(const w of [plain,quick]) C.step(w,{...idle(),attack:true},1/120);
  assert.ok(quick.hero.attackStep.duration<plain.hero.attackStep.duration);
  assert.ok(quick.hero.attackStep.windup<plain.hero.attackStep.windup);
  assert.equal(quick.hero.attackStep.reach,plain.hero.attackStep.reach);
});

test('ataque ao correr ativa dash, desacelera e termina sem repetir a ação',()=>{
  const w=arena();
  w.hero.running=w.hero.runReady=true;
  C.step(w,{move:{x:1,y:0},attack:true,rollHeld:true},1/120);
  assert.equal(w.hero.attackStep.dash,true);
  assert.ok(w.events.some(e=>e.type==='dashAttack'));
  const start=w.hero.x;
  for(let frame=0;frame<100;frame++) C.step(w,idle(),1/120);
  assert.ok(w.hero.x>start+60);
  assert.equal(w.hero.state,'move');
  assert.equal(w.hero.runReady,false);
});

test('passo-relâmpago cruza o caminho de uma vez e fere quem está nele',()=>{
  const w=arena();
  w.hero.running=w.hero.runReady=true;
  const start=w.hero.x;
  const e={id:7,type:'eco',x:start+48,y:w.hero.y,hp:400,maxHp:400,radius:9,state:'stagger',t:-99,
    hitAt:-9,chip:400,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};
  w.enemies=[e];
  C.step(w,{move:{x:1,y:0},attack:true,rollHeld:true},1/120);
  const step=w.hero.attackStep;
  assert.equal(step.dash,true);
  // Ainda no lampejo: não saiu do lugar.
  assert.ok(Math.abs(w.hero.x-start)<2);
  let frames=0;
  while(w.hero.t<step.windup+step.travel+.01&&frames<200){C.step(w,idle(),1/120);frames++;}
  assert.ok(w.hero.dashFrom&&w.hero.dashTo,'registra origem e destino do salto');
  assert.ok(w.hero.dashTo.x-w.hero.dashFrom.x>step.lunge*.8,'percorre quase todo o salto');
  assert.ok(e.hp<400,'fere o inimigo atravessado');
});

test('crítico aplica multiplicador e evento uma única vez por alvo',()=>{
  const w=arena();
  w.critEnabled=true;w.bag.equipment.weapon='runeblade';
  const e={id:1,type:'eco',x:205,y:170,hp:400,maxHp:400,radius:9,state:'stagger',t:-99,
    hitAt:-9,chip:400,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};
  w.enemies=[e];
  const random=Math.random;
  try {
    Math.random=()=>0;
    C.step(w,{...idle(),attack:true},1/120);
    const expected=Math.round(Math.round(w.hero.attackStep.attack*w.hero.attackStep.mult)*1.75);
    let crits=0;
    for(let frame=0;frame<90;frame++) {
      C.step(w,idle(),1/120);
      crits+=w.events.filter(event=>event.type==='crit').length;
      w.events.length=0;
    }
    assert.equal(400-e.hp,expected);
    assert.equal(crits,1);
  } finally {Math.random=random;}
});

test('bestiário persiste derrotas entre capítulos e não duplica o retorno',()=>{
  const data={};
  const storage={getItem:key=>data[key]??null,setItem:(key,value)=>{data[key]=value;}};
  storage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,prologue:true,mantle:true,bestiaryKills:{eco:2}}));
  const campaign=create(storage,Bag);
  const w=arena();w.progression={phase:'explore',points:0};w.hero.learnedSkills=[];
  assert.ok(campaign.enterChapter(w));
  assert.equal(w.knownKills.eco,2);
  w.kills={eco:3,mariposa:1};w.progression.phase='mastered';w.room.cleared=true;
  assert.equal(campaign.returnFromChapter(w),true);
  assert.equal(campaign.returnFromChapter(w),false);
  const loaded=create(storage,Bag).read();
  assert.deepEqual(loaded.bestiaryKills,{eco:5,mariposa:1});
});

test('dash cinematográfico desacelera levemente e restaura a escala de tempo',()=>{
  const w=arena();
  w.hero.running=w.hero.runReady=true;
  C.step(w,{move:{x:1,y:0},attack:true,rollHeld:true},1/120);
  let minimum=1;
  for(let i=0;i<30;i++){C.step(w,idle(),1/120);minimum=Math.min(minimum,C.timeScale(w));}
  assert.ok(minimum>=T.dash.slow && minimum<.85);
  assert.ok(C.dashEnvelope(w)>0);
  for(let i=0;i<80;i++)C.step(w,idle(),1/120);
  assert.equal(w.dashBeat,null);
  assert.equal(C.timeScale(w),1);
  C.enterRoom(w,w.room);
  assert.equal(w.dashBeat,null);
});

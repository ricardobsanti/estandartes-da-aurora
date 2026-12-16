const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js');
const D=require('../dist/masmorra/dungeon.js');
const T=require('../dist/masmorra/tuning.js');
const idle=()=>({move:{x:0,y:0}});
function world(){const w=C.createWorld(7);w.room.props=[];w.room.cleared=true;w.doorsOpen=true;w.enemies=[];w.grace=99;Object.assign(w.hero,{x:200,y:160,face:'right'});return w;}
function enemy(id,x,y){return {id,type:'eco',x,y,hp:200,maxHp:200,radius:9,state:'chase',t:0,hitAt:-9,chip:200,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};}
function advance(w,seconds){for(let t=0;t<seconds;t+=1/120)C.step(w,idle(),1/120);}
function cast(w,id){C.step(w,{...idle(),skill:id},1/120);}

test('giro só acerta após preparação, uma vez por alvo, em todas as direções',()=>{
  const w=world();w.enemies=[enemy(1,230,160),enemy(2,170,160),enemy(3,320,160)];
  cast(w,'whirlwind');advance(w,.18);assert.deepEqual(w.enemies.map(e=>e.hp),[200,200,200]);
  advance(w,.4);assert.deepEqual(w.enemies.map(e=>e.hp),[169,169,200]);
  advance(w,.4);assert.equal(w.enemies[0].hp,169);
});
test('cone de gelo respeita direção, alcance e aplica lentidão temporária',()=>{
  const w=world();w.enemies=[enemy(1,260,160),enemy(2,180,160),enemy(3,220,225),enemy(4,340,160)];
  cast(w,'frost');advance(w,.5);
  assert.equal(w.enemies[0].hp,180);assert.ok(w.enemies[0].chilled>2.7);
  assert.deepEqual(w.enemies.slice(1).map(e=>e.hp),[200,200,200]);
  // Compare a perseguição dos mesmos inimigos, com e sem efeito.
  for(const e of w.enemies){e.vx=e.vy=0;e.state='chase';e.t=0;}
  const control=world();control.enemies=[enemy(1,300,160)];control.grace=0;
  w.enemies=[w.enemies[0]];w.enemies[0].x=300;w.grace=0;w.hitstop=0;
  advance(w,.3);advance(control,.3);
  assert.ok(w.enemies[0].x>control.enemies[0].x+3);
  w.grace=99;advance(w,3); // a pausa de entrada não deve prolongar efeitos.
  assert.equal(w.enemies[0].chilled,0);
});
test('habilidades não atingem através de coluna',()=>{
  for(const id of ['frost','whirlwind']){
    const w=world();w.room.props=[D.piece('column',225,160)];w.enemies=[enemy(1,245,160)];
    cast(w,id);advance(w,.6);assert.equal(w.enemies[0].hp,200,id);
  }
});
test('recarga bloqueia repetição, persiste entre salas e permite reutilização',()=>{
  const w=world();cast(w,'frost');advance(w,1);
  assert.equal(w.hero.state,'move');cast(w,'frost');assert.equal(w.hero.state,'move');
  const remaining=w.hero.cooldowns.frost;
  C.enterRoom(w,w.floor.start,null);assert.equal(w.hero.cooldowns.frost,remaining);
  advance(w,8);cast(w,'frost');assert.equal(w.hero.state,'skill');
});
test('dano interrompe preparação sem devolver recarga ou soltar efeito fantasma',()=>{
  const w=world();w.enemies=[enemy(1,230,160)];cast(w,'whirlwind');
  C.hurtHero(w,12,190,160);advance(w,1);
  assert.equal(w.enemies[0].hp,200);assert.ok(w.hero.cooldowns.whirlwind>0);
  assert.ok(!w.fx.some(f=>f.kind==='skillBurst'));
});
test('esquiva cancela recuperação, mas não antecipa execução da habilidade',()=>{
  const w=world();cast(w,'frost');C.step(w,{...idle(),roll:true},.02);
  assert.equal(w.hero.state,'skill');advance(w,.33);
  C.step(w,{...idle(),roll:true},.01);assert.equal(w.hero.state,'roll');
});
test('arma pesada muda contato, alcance e recuperação; troca não muda golpe já iniciado',()=>{
  const fast=world(),heavy=world();heavy.bag.equipment.weapon='ironsword';
  for(const w of [fast,heavy]){w.enemies=[enemy(1,230,160)];C.step(w,{...idle(),attack:true},.01);}
  heavy.bag.equipment.weapon='runeblade';
  assert.equal(heavy.hero.attackStep.tempo,1.4);
  advance(fast,.11);advance(heavy,.11);
  assert.ok(fast.enemies[0].hp<200);assert.equal(heavy.enemies[0].hp,200);
  advance(heavy,.08);assert.ok(heavy.enemies[0].hp<200);
  assert.equal(heavy.enemies[0].hp,161,'o dano usa a arma no início do golpe');
  assert.ok(heavy.hero.attackStep.reach>T.combo[0].reach);
});
test('um toque na habilidade durante hitstop é preservado para o próximo passo',()=>{
  const w=world();w.hitstop=.05;cast(w,'frost');advance(w,.08);
  assert.equal(w.hero.state,'skill');assert.equal(w.hero.skill,'frost');
});

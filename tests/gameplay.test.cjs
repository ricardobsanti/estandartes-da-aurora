const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),T=require('../dist/masmorra/tuning.js');
const idle=()=>({move:{x:0,y:0}});
function world(){const w=C.createWorld(7);w.room.props=[];w.room.cleared=true;w.doorsOpen=true;w.enemies=[];w.grace=99;Object.assign(w.hero,{x:150,y:150,face:'right'});return w;}
function enemy(x,y,type='eco'){const cfg=T.enemies[type];return{id:1,type,x,y,hp:200,maxHp:200,radius:cfg.radius,state:'chase',t:0,hitAt:-9,chip:200,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};}
function advance(w,t){for(let n=0;n<Math.ceil(t*120);n++)C.step(w,idle(),1/120);}

test('habilidade antecipada aguarda contato do ataque, cancela só recuperação e não repete',()=>{
 const w=world();C.step(w,{...idle(),attack:true},.01);advance(w,.12);
 C.step(w,{...idle(),skill:'frost'},.01);assert.equal(w.hero.state,'attack');
 advance(w,.08);assert.equal(w.hero.state,'skill');assert.equal(w.hero.skill,'frost');
 advance(w,1);assert.equal(w.hero.state,'move');assert.ok(w.hero.cooldowns.frost>6);
});
test('comando de habilidade durante impacto sobrevive à recuperação do golpe',()=>{
 const w=world();C.step(w,{...idle(),attack:true},.01);advance(w,.1);w.hitstop=.06;
 C.step(w,{...idle(),skill:'whirlwind'},.01);advance(w,.2);
 assert.equal(w.hero.state,'skill');assert.equal(w.hero.skill,'whirlwind');
});
test('comando antigo expira durante esquiva e dano limpa ações pendentes',()=>{
 const w=world();C.step(w,{...idle(),roll:true},.01);C.step(w,{...idle(),skill:'frost'},.01);advance(w,.6);
 assert.equal(w.hero.state,'move');assert.equal(w.hero.cooldowns.frost,0);
 C.step(w,{...idle(),attack:true},.01);C.step(w,{...idle(),skill:'frost'},.01);C.hurtHero(w,12,130,150);advance(w,.6);
 assert.equal(w.hero.state,'move');assert.equal(w.hero.cooldowns.frost,0);
});
test('esquiva tem prioridade sobre habilidade quando ambos os comandos chegam juntos',()=>{
 const w=world();C.step(w,{...idle(),roll:true,skill:'frost'},.01);assert.equal(w.hero.state,'roll');advance(w,.6);assert.equal(w.hero.cooldowns.frost,0);
});
test('golpe e cone mantêm direção diagonal mesmo após soltar movimento',()=>{
 for(const skill of [null,'frost']){
  const w=world();C.step(w,{move:{x:1,y:1}},.01);const e=enemy(w.hero.x+26,w.hero.y+26);w.enemies=[e];
  C.step(w,{...idle(),attack:!skill,skill},.01);assert.ok(Math.abs(w.hero.attackDir.x-Math.SQRT1_2)<.0001);assert.equal(w.hero.attackDir.x,w.hero.attackDir.y);
  advance(w,.5);assert.ok(e.hp<200);
 }
});
test('eco contorna pilar e alcança herói sem atravessar base sólida',()=>{
 const w=world();w.grace=0;w.hero.x=300;w.hero.y=150;w.hero.invul=99;
 w.room.props=[D.piece('column',225,150,{footprint:{w:30,d:50}})];const e=enemy(160,150);w.enemies=[e];let deviated=false,reached=false;
 for(let i=0;i<1200;i++){C.step(w,idle(),1/120);assert.ok(!D.blockedLocal(w.room,e.x,e.y,7,false));deviated ||= Math.abs(e.y-150)>30;reached ||= e.x>260;}
 assert.ok(deviated,'precisa contornar');assert.ok(reached,'precisa sair do lado bloqueado');
});
test('caminho é refeito ao quebrar objeto e não atravessa barreira fechada',()=>{
 const w=world();const p=D.piece('box',225,150,{footprint:{w:24,d:160}});w.room.props=[p];
 const a={x:180,y:150},b={x:270,y:150};const blocked=D.findPath(w.room,a,b,7);assert.ok(blocked.length>1);
 p.broken=true;const open=D.findPath(w.room,a,b,7);assert.deepEqual(open,[b]);
 w.room.props=[D.piece('column',225,150,{footprint:{w:24,d:400}})];assert.deepEqual(D.findPath(w.room,a,b,7),[]);
});
test('sentinela fixa mira no final do aviso e deixa espaço para esquiva lateral',()=>{
 const w=world();w.grace=0;w.hero.x=280;const e=enemy(170,160,'sentinela');Object.assign(e,{state:'telegraph',t:.1,aim:{x:280,y:142}});w.enemies=[e];
 advance(w,.16);const locked={...e.aim};w.hero.y=210;advance(w,.11);
 assert.equal(w.projectiles.length,1);const p=w.projectiles[0],dx=locked.x-e.x,dy=locked.y-(e.y-22);
 assert.ok(Math.abs(p.vx*dy-p.vy*dx)<.001);assert.deepEqual(e.aim,locked);
});

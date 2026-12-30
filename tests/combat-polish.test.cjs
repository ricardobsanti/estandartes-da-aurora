const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js');
const D=require('../dist/masmorra/dungeon.js');
const T=require('../dist/masmorra/tuning.js');
const P=require('../dist/isometrico/room-progression.js');
const input=(move={x:0,y:0})=>({move});
function world(){const w=C.createWorld(9);w.room.props=[];w.enemies=[];w.grace=99;w.room.cleared=true;w.doorsOpen=true;Object.assign(w.hero,{x:180,y:150,face:'right',energy:100});return w;}
function enemy(id,x,y){return {id,type:'eco',x,y,hp:200,maxHp:200,radius:9,state:'chase',t:0,hitAt:-9,chip:200,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};}
function run(w,seconds,move={x:0,y:0},dt=1/120){for(let t=0;t<seconds;t+=dt)C.step(w,input(move),dt);}
function cast(w,id){C.step(w,{...input(),skill:id},1/120);}

test('Brasa móvel alcança outro alvo e mantém um impacto por inimigo',()=>{
 const w=world();w.enemies=[enemy(1,205,150),enemy(2,271,150)];cast(w,'whirlwind');run(w,.32);
 assert.equal(w.enemies[0].hp,158);assert.equal(w.enemies[1].hp,200); // Fogo contra Vento: 31 × 1,35
 run(w,.52,{x:1,y:0});assert.ok(w.hero.x>200);assert.equal(w.enemies[1].hp,158);
 run(w,.7);assert.deepEqual(w.enemies.map(e=>e.hp),[158,158]);
});
test('Brasa respeita obstáculos, muda de direção e deixa rastros apenas após liberar',()=>{
 const w=world();w.room.props=[D.piece('column',212,150)];cast(w,'whirlwind');run(w,.16,{x:1,y:0});
 assert.equal(w.hero.x,180);assert.ok(!w.fx.some(f=>f.kind==='emberTrail'));
 run(w,.36,{x:1,y:0});assert.ok(w.hero.x<202);
 const x=w.hero.x;run(w,.23,{x:-1,y:0});assert.ok(w.hero.x<x);
 assert.ok(w.fx.some(f=>f.kind==='emberTrail'));assert.ok(!D.blockedLocal(w.room,w.hero.x,w.hero.y,6,true));
});
test('giro acelera e freia suavemente, sem mover quando não há comando',()=>{
 const w=world();cast(w,'whirlwind');run(w,.9);assert.equal(w.hero.x,180);assert.equal(w.hero.y,150);
 const s=T.skills.whirlwind,h={t:s.windup};assert.equal(C.spinProgress(h),0);
 const at=t=>C.spinProgress({t:s.windup+t});
 assert.ok(at(.02)<at(.12)/4);assert.ok(at(s.recover)-at(s.recover-.02)<.015);
 assert.ok(Math.abs(at(s.recover)-1)<1e-8);
});
test('efeito de Brasa segue apenas o lançamento atual e para após uma esquiva',()=>{
 const w=world();cast(w,'whirlwind');run(w,.4,{x:1,y:0});
 const f=w.fx.find(f=>f.kind==='skillBurst');assert.equal(f.x,w.hero.x);
 C.step(w,{...input({x:-1,y:0}),roll:true},1/120);const point=f.x;
 run(w,.12,{x:-1,y:0});assert.equal(f.x,point);assert.equal(w.hero.state,'roll');
});
test('Gelo conserva o cone e a direção; câmera lenta é leve e limpa ao trocar de sala',()=>{
 const w=world();w.enemies=[enemy(1,240,150),enemy(2,150,150)];cast(w,'frost');run(w,.45,{x:0,y:1});
 assert.equal(w.enemies[0].hp,180);assert.equal(w.enemies[1].hp,200);assert.equal(w.hero.y,150);
 assert.ok(C.timeScale(w)>=.88);C.enterRoom(w,w.floor.start,null);assert.equal(w.skillBeat,null);assert.equal(C.timeScale(w),1);
});
test('avanço do golpe normal independe da taxa de quadros e não inicia zoom ou slow motion',()=>{
 const positions=[];
 for(const dt of [1/120,1/30,1/20]){const w=world();C.step(w,{...input(),attack:true},dt);run(w,.5,{x:0,y:0},dt);positions.push(w.hero.x);assert.ok(!w.skillBeat&&!w.dashBeat);assert.equal(C.timeScale(w),1);}
 for(const x of positions)assert.ok(Math.abs(x-185)<.001);
});
test('habilidades: quatro elementos, Gelo é da Água, e nome que não é habilidade não consome ponto',()=>{
 assert.deepEqual(P.ELEMENTS.map(e=>e.name),['Fogo','Água','Vento','Terra']);
 assert.equal(P.SKILLS.frost.element,'water');assert.equal(P.SKILLS.whirlwind.element,'fire');
 const w=world();P.prepare(w);w.progression.points=2;
 for(const id of ['fire','water','wind','earth','Chama Viva'])assert.equal(P.learn(w,id),false);
 assert.equal(w.progression.points,2);assert.ok(P.learn(w,'frost'));assert.ok(P.learn(w,'whirlwind'));assert.equal(w.progression.points,0);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const Bag = require('../dist/santuario/bag.js');
const D = require('../dist/masmorra/dungeon.js');
const C = require('../dist/masmorra/combat.js');
const M = require('../dist/isometrico/room-model.js');
const Ch = require('../dist/isometrico/chapter.js');
const P = require('../dist/isometrico/room-progression.js');
const { create } = require('../dist/kalandra/campaign.js');

Object.assign(D.INNER, M.B);
Object.assign(D.DOOR.n, { x: 256, y: M.B.y0 });
Object.assign(D.DOOR.s, { x: 256, y: M.B.y1 });
Object.assign(D.DOOR.w, { x: M.B.x0, y: 192 });
Object.assign(D.DOOR.e, { x: M.B.x1, y: 192 });

function world() {
  const w = C.createWorld(11);
  M.prepare(w, 'glasshouse');
  return w;
}
function enter(w, id) {
  const room = [...w.floor.rooms.values()].find(r => r.id === id);
  C.enterRoom(w, room, 'e');
}
function tick(w, count, input={}) {
  let exit;
  for (let n = 0; n < count; n++) {
    exit=C.step(w, { move: { x: 0, y: 0 }, ...input }, 1/60);
    Ch.update(w, 1/60);
    P.afterStep(w);
    if(exit)break;
  }
  return exit;
}
function finish(w) {
  enter(w, 'heart');
  for (const e of w.enemies) C.damageEnemy(w, e, 10000, 0, { x: 1, y: 0 });
  tick(w, 48);
}

test('as dezesseis salas do capítulo II têm passagens recíprocas, entradas livres e refúgios', () => {
  const w = world(), floor = w.floor;
  assert.deepEqual([...floor.rooms.values()].map(r => r.id), ['threshold', 'trellis', 'dew', 'briar', 'nursery', 'prism', 'canopy', 'reliquary', 'observatory', 'spectrum', 'vines', 'spores', 'fount', 'camp', 'antechamber', 'heart']);
  const opposite = { n: 's', s: 'n', e: 'w', w: 'e' };
  for (const room of floor.rooms.values()) {
    for (const side of Object.keys(room.doors)) {
      const next = D.neighbor(floor, room, side), p = M.withRoom(next, () => D.entryPoint(side));
      const returnPath = room.secret ? next?.traversal?.platforms.some(p=>p.secret===opposite[side]) : next?.doors[opposite[side]];
      assert.ok(returnPath, room.id + ' ' + side);
      assert.equal(M.withRoom(next, () => D.blockedLocal(next, p.x, p.y, 7, false)), false, room.id + ' ' + side);
    }
    for (const e of room.spawns) assert.equal(M.withRoom(room, () => D.blockedLocal(room, e.x, e.y, 7, false)), false, room.id + ' ' + e.type);
  }
  enter(w, 'dew');
  const chest = w.room.props.find(p => p.chest);
  C.openChest(w, chest);
  for (const item of ['thornSpear', 'dewCharm']) assert.ok(w.loot.some(it => it.id === item));
  assert.ok(w.room.props.some(p => p.healing));
  enter(w, 'briar');
  assert.equal(w.room.traps,null);
  assert.equal(w.room.garden.axis,'x');
  assert.equal(floor.exit.id,'heart');
});

test('Espinheiro prepara um bote e Esporeira carrega e lança um projétil próprio', () => {
  const w = world();
  enter(w, 'briar');
  w.room.garden=null;w.room.traversal=null;
  w.grace = 0;
  const thorn=C.spawnEnemy({type:'espinheiro',x:220,y:190},0),spore=C.spawnEnemy({type:'esporeira',x:350,y:170},1);
  w.room.props=[];
  w.enemies = [thorn];
  Object.assign(w.hero, { x: thorn.x + 42, y: thorn.y });
  Object.assign(thorn, { state: 'chase', t: .5 });
  tick(w, 1);
  assert.equal(thorn.state, 'windup');
  tick(w, 37);
  assert.equal(thorn.state, 'lunge');
  w.enemies = [spore];
  spore.t = .6;
  Object.assign(w.hero, { x: 425, y: 234, invuln: 20 });
  let shot = false;
  for (let i = 0; i < 180 && !shot; i++) { tick(w, 1); shot = w.projectiles.some(p => p.skin === 'spore'); }
  assert.ok(shot);
});

test('Espinheiro atordoado não tem o atordoamento reiniciado por um golpe novo', () => {
  const w = world();
  enter(w, 'briar');
  w.grace = 0;
  const thorn = C.spawnEnemy({ type: 'espinheiro', x: 220, y: 190 }, 0);
  w.room.props = [];
  w.enemies = [thorn];
  Object.assign(w.hero, { x: thorn.x + 30, y: thorn.y });
  C.damageEnemy(w, thorn, 5, 60, { x: -1, y: 0 });
  assert.equal(thorn.state, 'stagger');
  thorn.t = .2;
  C.damageEnemy(w, thorn, 5, 60, { x: -1, y: 0 });
  assert.equal(thorn.state, 'stagger');
  assert.equal(thorn.t, .2);
});

test('Regente alterna as três formas, chama espécies diferentes e solta ondas próprias', () => {
  const w = world();
  enter(w, 'heart');
  const [regent] = w.enemies;
  assert.equal(w.bossState.phase, 1);
  w.grace = 0;
  regent.hp = regent.maxHp * .6;
  Ch.update(w, 1/60);
  assert.equal(w.bossState.phase, 2);
  assert.equal(w.enemies.filter(e => e.type === 'espinheiro').length, 2);
  regent.hp = regent.maxHp * .25;
  Ch.update(w, 1/60);
  assert.equal(w.bossState.phase, 3);
  assert.equal(w.enemies.filter(e => e.type === 'esporeira').length, 1);
  w.bossState.next = 0;
  for (let i = 0; i < 62; i++) Ch.update(w, 1/60);
  assert.equal(w.hazards.length,0);
  assert.equal(w.room.garden.waves.length,2);
  assert.ok(w.room.garden.waves.some(lane=>lane.fixed));
});

test('save antigo abre os Jardins após o Arquivo e registra a segunda conclusão só uma vez', () => {
  let save = JSON.stringify({ version: 1, prologue: true, completed: [], points: 1, revision: 0 });
  const storage = { getItem: () => save, setItem: (_, value) => { save = value; } };
  const campaign = create(storage, Bag);
  assert.equal(campaign.enterChapter(world()), false);
  save = JSON.stringify({ ...JSON.parse(save), completed: ['archive'], skills: ['frost'] });
  const w = world();
  assert.equal(campaign.enterChapter(w), true);
  assert.equal(w.progression.received, false);
  assert.ok(P.learn(w, 'whirlwind'));
  finish(w);
  assert.equal(w.progression.phase, 'reward');
  assert.ok(w.loot.some(it => it.id === 'barkMantle'));
  assert.ok(w.loot.some(it => it.id === 'eggEmber'), 'o Regente também solta um ovo');
  Object.assign(w.hero, w.progression.scroll);
  assert.ok(P.collect(w));
  tick(w, 2);
  assert.ok(w.chapterPortal);
  Bag.add(w.bag, 'barkMantle', 1);
  assert.ok(Bag.equip(w.bag, w.bag.slots.findIndex(it => it?.id === 'barkMantle')));
  assert.ok(campaign.returnFromChapter(w));
  assert.deepEqual(campaign.read().completed, ['archive', 'glasshouse']);
  assert.equal(campaign.read().points, 1);
  assert.equal(campaign.equipment(campaign.read(), 'armor').definition.defense, 7);
  assert.ok(campaign.improve('forge', 'armor'));
  const replay = world();
  assert.ok(campaign.enterChapter(replay));
  assert.equal(replay.progression.received, true);
  assert.equal(C.heroStats(replay).defense, 8);
  finish(replay);
  assert.equal(replay.progression.scroll, null);
  assert.equal(replay.progression.phase, 'mastered');
});

test('placas dos prismas exigem saltos completos e liberam a saída após a terceira aterrissagem', () => {
  const w=world();
  enter(w,'prism');
  const plates=w.room.garden.plates;
  Object.assign(w.hero,{x:plates[0].x,y:plates[0].y});
  tick(w,38);
  assert.equal(plates[0].lit,false);
  assert.equal(w.doorsOpen,false);
  for (const p of plates) {
    Object.assign(w.hero,{x:p.x,y:p.y});
    tick(w,1,{jump:true});
    assert.equal(w.hero.state,'jump');
    tick(w,14);
    assert.ok(w.hero.lift>16);
    assert.equal(p.lit,false);
    tick(w,25);
    assert.equal(p.lit,true);
  }
  assert.equal(w.room.sealed,false);
  assert.equal(w.doorsOpen,true);
});

test('onda de seiva atinge no chão e passa por baixo de Aurora no alto do salto', () => {
  for (const airborne of [false,true]) {
    const w=world();
    enter(w,'briar');
    w.enemies=[];
    const h=w.hero;
    Object.assign(h,{x:232,y:218,state:airborne?'jump':'move',t:airborne?.25:0});
    w.room.garden.waves.push({axis:'x',pos:228,width:8,speed:116,direction:1,life:1,damage:13,warning:0});
    const before=h.hp;
    tick(w,1);
    assert.equal(h.hp,airborne?before:before-13);
  }
});

test('só o último oponente dispara a câmera lenta e ela termina sozinha', () => {
  const w=world();
  enter(w,'nursery');
  const defeat=e=>C.damageEnemy(w,e,1000,3,{x:1,y:0});
  const [a,b,c]=w.enemies;
  defeat(a);
  assert.equal(w.finishBeat,null);
  defeat(b);
  assert.equal(w.finishBeat,null);
  defeat(c);
  assert.equal(w.finishBeat.x,c.x);
  assert.ok(C.timeScale(w)<.7);
  tick(w,46);
  assert.equal(w.finishBeat,null);
  assert.equal(C.timeScale(w),1);
  assert.equal(w.doorsOpen,true);
});

test('Passarela bloqueia a caminhada, carrega Aurora no deque e exige saltar para desembarcar', () => {
  const w=world();
  const room=[...w.floor.rooms.values()].find(r=>r.id==='canopy');
  room.cleared=true;
  enter(w,'canopy');
  Object.assign(w.hero,{x:256,y:188});
  tick(w,24,{move:{x:0,y:1}});
  assert.ok(w.hero.y<=room.gap.near);
  tick(w,1,{jump:true,move:{x:0,y:1}});
  tick(w,10,{move:{x:0,y:1}});
  tick(w,24);
  const platform=room.traversal.platforms[0];
  assert.equal(w.hero.platform,platform);
  const offset=w.hero.y-platform.y, start=w.hero.y;
  tick(w,30);
  assert.ok(w.hero.y>start+3);
  assert.ok(Math.abs(w.hero.y-platform.y-offset)<.001);
  for(let i=0;i<200&&platform.y<264;i++)tick(w,1);
  assert.ok(platform.y>=264);
  assert.equal(w.hero.platform,platform);
  tick(w,1,{jump:true,move:{x:0,y:1}});
  tick(w,16,{move:{x:0,y:1}});
  tick(w,24);
  assert.equal(w.hero.platform,null);
  assert.ok(w.hero.y>=room.gap.far);
});

test('um salto que cai na seiva retorna Aurora à margem sem perder o progresso', () => {
  const w=world();
  const room=[...w.floor.rooms.values()].find(r=>r.id==='canopy');
  room.cleared=true;
  enter(w,'canopy');
  Object.assign(w.hero,{x:165,y:195,invul:10});
  const hp=w.hero.hp;
  tick(w,1,{jump:true,move:{x:0,y:1}});
  tick(w,32,{move:{x:0,y:1}});
  tick(w,10);
  assert.equal(w.hero.state,'sinking');
  assert.equal(w.hero.x,165);
  tick(w,24);
  assert.equal(w.hero.x,room.gap.dockX);
  assert.ok(w.hero.y<room.gap.near);
  assert.equal(w.hero.hp,hp);
  assert.equal(w.hero.state,'move');
  C.spawnLoot(w,165,222,[{id:'tonic',qty:1}]);
  C.spawnLoot(w,165,262,[{id:'gem',qty:1}]);
  tick(w,42);
  assert.ok(w.loot.find(it=>it.id==='tonic').y<room.gap.near);
  assert.ok(w.loot.find(it=>it.id==='gem').y>room.gap.far);
});

test('o Relicário só é descoberto ao aterrissar no degrau escondido', () => {
  const w=world();
  enter(w,'dew');
  const hidden=D.neighbor(w.floor,w.room,'w');
  const p=w.room.traversal.platforms[0];
  Object.assign(w.hero,{x:p.x,y:p.y});
  assert.equal(tick(w,10),null);
  assert.equal(hidden.discovered,undefined);
  tick(w,1,{jump:true});
  assert.equal(tick(w,36),'w');
  assert.equal(hidden.discovered,true);
  C.enterRoom(w,hidden,'w');
  const chest=w.room.props.find(p=>p.chest);
  C.openChest(w,chest);
  assert.ok(w.loot.some(it=>it.id==='gem'));
  const home=D.neighbor(w.floor,hidden,'e');
  C.enterRoom(w,home,'e');
  assert.deepEqual([w.hero.x,w.hero.y],[106,191]);
});

test('a Varanda exige dois saltos, com apoio no deque baixo', () => {
  const w=world();
  const room=[...w.floor.rooms.values()].find(r=>r.id==='prism');
  room.cleared=true;room.sealed=false;
  enter(w,'prism');
  const ledge=room.traversal.platforms.find(p=>p.secret), ferry=room.traversal.platforms.find(p=>p.to);
  const secret=D.neighbor(w.floor,room,'n');
  Object.assign(w.hero,{x:ledge.x,y:ledge.y});
  tick(w,1,{jump:true});
  assert.equal(tick(w,40),null);
  assert.equal(secret.discovered,undefined);
  Object.assign(w.hero,{x:ferry.x,y:ferry.y});
  tick(w,1,{jump:true});
  tick(w,39);
  assert.equal(w.hero.platform,ferry);
  for(let i=0;i<260 && ferry.x<249;i++)tick(w,1);
  assert.ok(ferry.x>=249);
  tick(w,1,{jump:true,move:{x:0,y:-1}});
  tick(w,13,{move:{x:0,y:-1}});
  assert.equal(tick(w,25),'n');
  assert.equal(secret.discovered,true);
});

test('caminhar para fora do deque inicia uma queda sem salto e sem prender Aurora à borda', () => {
  const w=world();
  enter(w,'prism');
  const p=w.room.traversal.platforms.find(p=>p.to);
  Object.assign(w.hero,{x:p.x,y:p.y,platform:p});
  for(let n=0;n<30&&w.hero.platform;n++)tick(w,1,{move:{x:-1,y:0}});
  assert.equal(w.hero.platform,null);
  assert.equal(w.hero.state,'jump');
  assert.equal(w.hero.air.vz,0);
  assert.ok(w.hero.lift>0);
  tick(w,23);
  assert.equal(w.hero.state,'move');
  assert.equal(w.hero.lift,0);
});

test('um salto logo após sair da borda aproveita o impulso uma única vez',()=>{
  const w=world();
  enter(w,'prism');
  const p=w.room.traversal.platforms.find(p=>p.to);
  Object.assign(w.hero,{x:p.x-p.w/2+2,y:p.y,platform:p});
  tick(w,1,{move:{x:-1,y:0}});
  assert.ok(w.hero.air.grace>0);
  tick(w,2);
  tick(w,1,{jump:true,move:{x:-1,y:0}});
  const vz=w.hero.air.vz;
  assert.ok(vz>0);
  tick(w,1,{jump:true});
  assert.ok(w.hero.air.vz<vz);
});

test('salto do deque herda movimento e desacelera quando Aurora solta o analógico', () => {
  const w=world();
  enter(w,'prism');
  const p=w.room.traversal.platforms.find(p=>p.to);
  tick(w,85);
  assert.ok(p.vx>5);
  Object.assign(w.hero,{x:p.x,y:p.y,platform:p});
  tick(w,1,{jump:true,move:{x:1,y:0}});
  assert.ok(w.hero.air.x>110);
  const start=w.hero.x;
  tick(w,1);
  assert.ok(w.hero.x>start);
  assert.ok(w.hero.air.x<110+p.vx);
});

// Cada monstro corpo a corpo dos Jardins ataca do próprio jeito (0.56).
function sozinho(type, x, y, room = 'briar') {
  const w = world(); enter(w, room); w.grace = 0; w.room.garden = null; w.room.traversal = null; w.room.props = [];
  const e = C.spawnEnemy({ type, x, y }, 0); w.enemies = [e];
  Object.assign(w.hero, { x: 256, y: 192, invul: 99 });
  return { w, e };
}
test('Espinheiro salta para trás depois da mordida', () => {
  const { w, e } = sozinho('espinheiro', 220, 190);
  Object.assign(e, { state: 'recover', t: 0, dir: { x: 1, y: 0 } });
  tick(w, 14); assert.ok(e.x < 210 && e.x > 195, 'recuou: ' + e.x); const x = e.x;
  tick(w, 12); assert.equal(e.x, x, 'e então para');
});
test('Caramujo ricocheteia uma única vez na parede', () => {
  const { w, e } = sozinho('caramujo', 250, 190), B = require('../dist/masmorra/dungeon.js').INNER;
  Object.assign(e, { x: B.x0 + 30, state: 'lunge', t: 0, dir: { x: -1, y: 0 } });
  let quiques = 0, antes = -1;
  for (let i = 0; i < 80 && e.state === 'lunge'; i++) { tick(w, 1); if (Math.sign(e.dir.x) !== antes) { quiques++; antes = Math.sign(e.dir.x); } }
  assert.equal(quiques, 1); assert.equal(e.dir.x, 1); assert.equal(e.state, 'recover');
});
test('Escudeiro com a lança erguida não se abala com golpe leve; o pesado corta o ataque', () => {
  for (const [dir, knock, fim] of [[-1, 60, 'windup'], [1, 60, 'windup'], [-1, 200, 'stagger']]) {
    const { w, e } = sozinho('escudeiro', 220, 190);
    Object.assign(e, { state: 'windup', t: .1, dir: { x: 1, y: 0 } });
    C.damageEnemy(w, e, 5, knock, { x: dir, y: 0 });
    assert.equal(e.state, fim, dir + '/' + knock);
  }
});

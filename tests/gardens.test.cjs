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
  for (let n = 0; n < count; n++) {
    C.step(w, { move: { x: 0, y: 0 }, ...input }, 1/60);
    Ch.update(w, 1/60);
    P.afterStep(w);
  }
}
function finish(w) {
  enter(w, 'heart');
  for (const e of w.enemies) C.damageEnemy(w, e, 10000, 0, { x: 1, y: 0 });
  tick(w, 48);
}

test('as oito salas do capítulo II têm passagens recíprocas, entradas livres e um refúgio opcional', () => {
  const w = world(), floor = w.floor;
  assert.deepEqual([...floor.rooms.values()].map(r => r.id), ['threshold', 'trellis', 'dew', 'briar', 'nursery', 'prism', 'canopy', 'heart']);
  const opposite = { n: 's', s: 'n', e: 'w', w: 'e' };
  for (const room of floor.rooms.values()) {
    for (const side of Object.keys(room.doors)) {
      const next = D.neighbor(floor, room, side), p = D.entryPoint(side);
      assert.ok(next?.doors[opposite[side]], room.id + ' ' + side);
      assert.equal(D.blockedLocal(next, p.x, p.y, 7, false), false);
    }
    for (const e of room.spawns) assert.equal(D.blockedLocal(room, e.x, e.y, 7, false), false, e.type);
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
  enter(w, 'trellis');
  w.grace = 0;
  const [thorn, , spore] = w.enemies;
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
  tick(w, 120);
  assert.ok(w.projectiles.some(p => p.skin === 'spore') || spore.state === 'recover');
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
  assert.ok(w.loot.every(it => it.id !== 'eggEmber'));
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
  enter(w,'trellis');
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

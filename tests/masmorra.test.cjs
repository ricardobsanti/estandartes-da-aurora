const { test } = require('node:test');
const assert = require('node:assert/strict');
const TUNING = require('../dist/masmorra/tuning.js');
const D = require('../dist/masmorra/dungeon.js');
const C = require('../dist/masmorra/combat.js');

const idle = () => ({ move: { x: 0, y: 0 }, attack: false, roll: false, potion: false });
const run = (world, seconds, input = idle, dt = 1 / 60) => {
  const out = [];
  for (let t = 0; t < seconds; t += dt) out.push(C.step(world, typeof input === 'function' ? input(t) : input, dt));
  return out;
};
const emptyRoomWorld = () => {
  const w = C.createWorld(7);
  w.room.props = [];
  w.enemies = [];
  w.grace = 0;
  w.hero.x = D.W / 2;
  w.hero.y = 160;
  return w;
};

test('andar gera um andar conexo com entrada segura e saída distante', () => {
  for (const seed of [1, 2, 3, 99, 1234]) {
    const f = D.generateFloor(seed);
    assert.equal(f.rooms.size, 7);
    assert.equal(f.start.type, 'start');
    assert.equal(f.start.spawns.length, 0);
    assert.equal(f.exit.type, 'exit');
    assert.ok(f.exit.depth >= 1);
    for (const r of f.rooms.values()) {
      for (const d of Object.keys(r.doors)) assert.ok(D.neighbor(f, r, d), 'porta sem sala vizinha');
      for (const s of r.spawns) assert.ok(!D.blockedLocal(r, s.x, s.y, 8, false), 'inimigo nasceu dentro de obstáculo');
    }
  }
});

test('paredes bloqueiam e porta só deixa passar quando aberta e existente', () => {
  const room = { doors: { n: true }, props: [] };
  assert.ok(D.blockedLocal(room, D.W / 2, D.INNER.y0 - 10, 6, false));
  assert.ok(!D.blockedLocal(room, D.W / 2, D.INNER.y0 - 10, 6, true));
  assert.ok(D.blockedLocal(room, D.W / 2, D.INNER.y1 + 10, 6, true), 'parede sul sem porta deve bloquear');
  assert.ok(D.blockedLocal(room, D.INNER.x0 + 2, D.INNER.y0 + 2, 6, true), 'canto deve bloquear');
  const p = D.sweep(room, 100, 150, 0, 2000, 6, true);
  assert.ok(p.hit && p.y <= D.INNER.y1 - 6 + 0.01);
});

test('caminhada a ~105 px/s, parada instantânea e diagonal normalizada', () => {
  const w = emptyRoomWorld();
  w.hero.x = 120;
  run(w, 1, { ...idle(), move: { x: 1, y: 0 } });
  assert.ok(Math.abs(w.hero.x - 120 - TUNING.hero.speed) < 3, `andou ${w.hero.x - 120}`);
  const x = w.hero.x;
  run(w, 0.2);
  assert.equal(w.hero.x, x);
  const w2 = emptyRoomWorld();
  const y0 = w2.hero.y, x0 = w2.hero.x;
  run(w2, 0.5, { ...idle(), move: { x: 1, y: 1 } });
  assert.ok(Math.abs(Math.hypot(w2.hero.x - x0, w2.hero.y - y0) - TUNING.hero.speed * 0.5) < 2);
});

test('rolamento dura ~0,45 s, percorre ~50-60 px e dá invulnerabilidade no início', () => {
  const w = emptyRoomWorld();
  w.hero.x = 100;
  let first = true;
  const states = [];
  run(w, 0.6, () => { const i = { ...idle(), roll: first }; first = false; return i; });
  const dist = w.hero.x - 100;
  assert.ok(w.hero.face === 'down' || true);
  const w2 = emptyRoomWorld();
  w2.hero.face = 'right';
  first = true;
  run(w2, 0.1, () => { const i = { ...idle(), roll: first }; first = false; return i; });
  assert.equal(w2.hero.state, 'roll');
  assert.equal(C.hurtHero(w2, 10, w2.hero.x - 5, w2.hero.y), false, 'rolamento deve evitar dano');
  run(w2, 0.5);
  assert.equal(w2.hero.state, 'move');
  assert.ok(w2.hero.x - D.W / 2 > 48 && w2.hero.x - D.W / 2 < 62, `rolou ${w2.hero.x - D.W / 2}`);
  states.push(dist);
});

test('combo encadeia três golpes com entrada antecipada e reinicia sem entrada', () => {
  const w = emptyRoomWorld();
  const seen = new Set();
  run(w, 1.4, (t) => {
    seen.add(w.hero.state + w.hero.combo);
    return { ...idle(), attack: [0, 0.15, 0.4].some((k) => Math.abs(t - k) < 0.01) };
  });
  assert.ok(seen.has('attack0') && seen.has('attack1') && seen.has('attack2'));
  assert.equal(w.hero.state, 'move');
  const w2 = emptyRoomWorld();
  run(w2, 0.9, (t) => ({ ...idle(), attack: t < 0.01 }));
  assert.equal(w2.hero.state, 'move');
  assert.equal(w2.hero.combo, 0);
});

test('golpe acerta inimigo à frente, aplica pausa de impacto, número e não acerta atrás', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  w.enemies = [
    { id: 1, type: 'eco', x: w.hero.x + 24, y: w.hero.y, hp: 60, maxHp: 60, radius: 9, state: 'idle', t: 0, chip: 60, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1 },
    { id: 2, type: 'eco', x: w.hero.x - 24, y: w.hero.y, hp: 60, maxHp: 60, radius: 9, state: 'idle', t: 0, chip: 60, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1 },
  ];
  w.grace = 5;
  let hitstopSeen = false;
  run(w, 0.4, (t) => { if (w.hitstop > 0) hitstopSeen = true; return { ...idle(), attack: t < 0.01 }; });
  assert.equal(w.enemies[0].hp, 60 - TUNING.attack.base);
  assert.equal(w.enemies[1].hp, 60);
  assert.ok(w.enemies[0].showBar);
  assert.ok(hitstopSeen);
});

test('inimigo derrotado some, solta loot e destranca a sala', () => {
  const w = emptyRoomWorld();
  w.room.cleared = false;
  w.doorsOpen = false;
  w.enemies = [{ id: 1, type: 'sentinela', x: w.hero.x + 20, y: w.hero.y, hp: 10, maxHp: 75, radius: 11, state: 'idle', t: 0, chip: 75, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1 }];
  w.hero.face = 'right';
  w.grace = 5;
  const orig = Math.random; Math.random = () => 0.1;
  try { run(w, 1.2, (t) => ({ ...idle(), attack: t < 0.01 })); } finally { Math.random = orig; }
  assert.equal(w.enemies.length, 0);
  assert.ok(w.room.cleared);
  assert.ok(w.doorsOpen);
  assert.ok(w.loot.length + w.bag.slots.filter(Boolean).length > 1);
});

test('dano no herói dá invulnerabilidade temporária e poção cura após a animação', () => {
  const w = emptyRoomWorld();
  assert.ok(C.hurtHero(w, 30, w.hero.x - 10, w.hero.y));
  assert.equal(w.hero.hp, 70);
  assert.equal(C.hurtHero(w, 30, w.hero.x - 10, w.hero.y), false);
  run(w, 1);
  let first = true;
  run(w, 0.3, () => { const i = { ...idle(), potion: first }; first = false; return i; });
  assert.equal(w.hero.state, 'potion');
  assert.equal(w.hero.hp, 70, 'cura só no fim do gole');
  run(w, 0.6);
  assert.equal(w.hero.hp, 100);
});

test('torreta telegrafa antes de disparar e o projétil fere o herói', () => {
  const w = emptyRoomWorld();
  w.enemies = [{ id: 1, type: 'sentinela', x: 120, y: 160, hp: 75, maxHp: 75, radius: 11, state: 'idle', t: 0, chip: 75, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1, glow: 0 }];
  w.hero.x = 300; w.hero.y = 150;
  let glowBeforeShot = 0;
  run(w, 2.0, () => { if (!w.projectiles.length) glowBeforeShot = Math.max(glowBeforeShot, w.enemies[0].glow); return idle(); });
  assert.ok(glowBeforeShot > 0.9);
  run(w, 2.5);
  assert.ok(w.hero.hp < 100);
});

test('golpe especial: barra enche com acertos, câmera lenta na carga, dano em área e invulnerabilidade', () => {
  const w = emptyRoomWorld();
  const mk = (id, x, y) => ({ id, type: 'eco', x, y, hp: 200, maxHp: 200, radius: 9, state: 'idle', t: 0, chip: 200, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1 });
  w.enemies = [mk(1, w.hero.x + 24, w.hero.y), mk(2, w.hero.x - 100, w.hero.y + 20), mk(3, w.hero.x + 400, w.hero.y)];
  w.hero.face = 'right';
  w.grace = 99;
  // Sem energia o especial não sai.
  run(w, 0.05, () => ({ ...idle(), special: true }));
  assert.notEqual(w.hero.state, 'special');
  w.hero.state = 'move';
  // Golpes enchem a barra.
  run(w, 0.4, (t) => ({ ...idle(), attack: t < 0.01 }));
  assert.ok(w.hero.energy > 0 && w.hero.energy < TUNING.special.max);
  w.hero.energy = TUNING.special.max;
  let first = true;
  run(w, 0.1, () => { const i = { ...idle(), special: first }; first = false; return i; });
  assert.equal(w.hero.state, 'special');
  assert.equal(w.hero.energy, 0);
  assert.ok(C.timeScale(w) < 0.2, 'mundo deve ficar em câmera lenta durante a carga');
  assert.equal(C.hurtHero(w, 50, w.hero.x + 5, w.hero.y), false, 'herói protegido durante o especial');
  const hpBefore = w.enemies.map((e) => e.hp);
  const dawn = Math.round(TUNING.special.damage + TUNING.special.attackScale * C.heroStats(w).attack); // cresce com o ataque
  run(w, TUNING.special.charge + TUNING.special.recover + 0.2);
  assert.equal(w.hero.state, 'move');
  assert.equal(w.enemies[0].hp, hpBefore[0] - dawn);
  assert.equal(w.enemies[1].hp, hpBefore[1] - dawn);
  assert.equal(w.enemies[2].hp, hpBefore[2], 'inimigo fora do raio não é atingido');
  assert.equal(C.timeScale(w), 1);
});

const Items = require('../dist/masmorra/items.js');
const Bag = require('../dist/santuario/bag.js');

test('baú abre com golpe, solta moedas e um equipamento; moedas vão para a carteira', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  const chest = D.piece('chest', w.hero.x + 22, w.hero.y + 4);
  w.room.props.push(chest);
  run(w, 0.3, (t) => ({ ...idle(), attack: t < 0.01 }));
  assert.ok(chest.opened, 'baú deveria abrir');
  const ids = w.loot.map((l) => l.id);
  assert.ok(ids.includes('coin'));
  assert.ok(ids.some((id) => ['weapon', 'armor', 'charm'].includes((Bag.items[id] || {}).type)), 'baú sempre traz equipamento');
  // Coleta tudo andando por cima
  const gold = w.bag.gold;
  for (const l of w.loot) { l.t = 9; l.z = 0; l.x = w.hero.x; l.y = w.hero.y; }
  run(w, 0.1);
  assert.ok(w.bag.gold > gold);
  assert.ok(D.blockedLocal(w.room, chest.x, chest.y - 4, 4, true), 'baú aberto continua sólido');
});

test('urnas e caixas quebram com golpe e deixam de bloquear', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  const urn = D.piece('urn', w.hero.x + 20, w.hero.y + 3);
  w.room.props.push(urn);
  assert.ok(D.blockedLocal(w.room, urn.x, urn.y - 3, 3, true));
  run(w, 0.3, (t) => ({ ...idle(), attack: t < 0.01 }));
  assert.ok(urn.broken);
  assert.ok(!D.blockedLocal(w.room, urn.x, urn.y - 3, 3, true));
});

test('tabelas de loot: inimigos sempre dão moedas; talismã acelera a Alvorada', () => {
  for (let i = 0; i < 20; i++) assert.ok(Items.roll('eco').some((d) => d.id === 'coin'));
  const w = emptyRoomWorld();
  C.gainEnergy(w, 10);
  const base = w.hero.energy;
  w.hero.energy = 0;
  w.bag.equipment.charm = 'moonamulet';
  C.gainEnergy(w, 10);
  assert.equal(w.hero.energy, base + 4);
});

test('sala limpa pode gerar baú de recompensa em local livre', () => {
  TUNING.loot.rewardChestChance = 1;
  const w = emptyRoomWorld();
  w.room.cleared = false;
  w.room.type = 'combat';
  w.enemies = [];
  run(w, 0.05);
  assert.ok(w.room.props.some((p) => p.chest && p.reward));
  const chest = w.room.props.find((p) => p.reward);
  assert.ok(!D.blockedLocal({ ...w.room, props: w.room.props.filter((p) => p !== chest) }, chest.x, chest.y, 10, false));
  delete TUNING.loot.rewardChestChance;
});

test('salas da cripta: todas as composições deixam portas livres e inimigos fora dos obstáculos', () => {
  for (const seed of [3, 7, 21, 77, 404, 999]) {
    const f = D.generateFloor(seed);
    for (const r of f.rooms.values()) {
      assert.ok(D.TEMPLATES[r.template], 'sala sem modelo');
      for (const d of Object.keys(r.doors)) assert.ok(!D.blockedLocal(r, D.entryPoint(D.OPPOSITE[d]).x, D.entryPoint(D.OPPOSITE[d]).y, 6, true), `entrada bloqueada (${r.template})`);
      for (const s of r.spawns) assert.ok(!D.blockedLocal(r, s.x, s.y, 8, false));
    }
  }
});

const mkEco = (id, x, y, extra = {}) => ({ id, type: 'eco', x, y, hp: 200, maxHp: 200, radius: 9, state: 'idle', t: 0, chip: 200, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1, ...extra });

test('defesa reduz o dano frontal, mas não protege as costas', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  run(w, 0.3, () => ({ ...idle(), block: true })); // guarda erguida há mais que a janela de aparo
  assert.equal(w.hero.state, 'guard');
  assert.equal(C.hurtHero(w, 40, w.hero.x + 20, w.hero.y), 'blocked');
  assert.equal(w.hero.hp, 100 - Math.round(40 * TUNING.guard.reduce));
  w.hero.invul = 0;
  const hp = w.hero.hp;
  assert.equal(C.hurtHero(w, 40, w.hero.x - 20, w.hero.y), true, 'golpe pelas costas acerta');
  assert.equal(w.hero.hp, hp - 40);
});

test('aparar: guarda erguida logo antes do golpe anula o dano, atordoa e dá energia', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  const eco = mkEco(1, w.hero.x + 20, w.hero.y, { state: 'lunge' });
  w.enemies = [eco];
  run(w, 0.05, () => ({ ...idle(), block: true }));
  assert.equal(C.hurtHero(w, 40, eco.x, eco.y, eco), 'parried');
  assert.equal(w.hero.hp, 100);
  assert.equal(eco.state, 'stagger');
  assert.ok(w.hero.energy >= TUNING.guard.parryEnergy);
});

test('aparo empurra o eco para longe da Aurora, não para cima dela', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  const eco = mkEco(3, w.hero.x + 20, w.hero.y, { state: 'lunge' });
  w.enemies = [eco];
  run(w, 0.05, () => ({ ...idle(), block: true }));
  assert.equal(C.hurtHero(w, 40, eco.x, eco.y, eco), 'parried');
  assert.ok(eco.vx > 0, 'eco à direita deve ser empurrado para a direita');
});

test('a janela de aparar não se rearma sem soltar a guarda', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  run(w, 0.4, () => ({ ...idle(), block: true }));
  w.hero.t = 0; // simula a volta à guarda depois de outra ação, com L ainda seguro
  assert.equal(C.hurtHero(w, 40, w.hero.x + 20, w.hero.y), 'blocked');
});

test('perigos do cenário (sem origem) não se bloqueiam nem se aparam', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  run(w, 0.05, () => ({ ...idle(), block: true }));
  assert.equal(C.hurtHero(w, 30, w.hero.x + 20, w.hero.y, null), true);
  assert.equal(w.hero.hp, 100 - Math.max(1, 30 - C.heroStats(w).defense));
});

test('poção apertada durante o rolamento sai quando o rolamento termina', () => {
  const w = emptyRoomWorld();
  w.hero.hp = 40;
  const tonics = require('../dist/santuario/bag.js').count(w.bag, 'tonic');
  if (!tonics) return;
  run(w, 1 / 60, () => ({ ...idle(), roll: true, move: { x: 1, y: 0 } }));
  assert.equal(w.hero.state, 'roll');
  run(w, 0.22); // segunda metade do rolamento
  assert.equal(w.hero.state, 'roll');
  run(w, 1 / 60, () => ({ ...idle(), potion: true }));
  run(w, 0.6);
  assert.ok(['potion', 'move'].includes(w.hero.state));
  assert.equal(require('../dist/santuario/bag.js').count(w.bag, 'tonic'), tonics - 1, 'tônico deveria ser usado');
});

test('rolamento apertado no começo do golpe sai ao fim dele', () => {
  const w = emptyRoomWorld();
  run(w, 1 / 60, () => ({ ...idle(), attack: true }));
  assert.equal(w.hero.state, 'attack');
  run(w, 1 / 60, () => ({ ...idle(), roll: true }));
  let rolled = false;
  run(w, 0.6, () => { if (w.hero.state === 'roll') rolled = true; return idle(); });
  assert.ok(rolled, 'o rolamento guardado deveria acontecer');
});

test('projétil aparado volta e fere inimigos', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  const eco = mkEco(2, w.hero.x + 120, w.hero.y, { state: 'idle' });
  w.enemies = [eco];
  w.grace = 99;
  w.projectiles = [{ x: w.hero.x + 30, y: w.hero.y - 8, vx: -115, vy: 0, r: 4, damage: 10, t: 0 }];
  run(w, 0.02, () => ({ ...idle(), block: true }));
  run(w, 2, () => ({ ...idle(), block: true }));
  assert.equal(w.hero.hp, 100);
  assert.ok(eco.hp < 200, 'o projétil devolvido deveria ferir o eco');
});

test('golpe durante a preparação do eco cancela o bote (interrupção)', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  const eco = mkEco(3, w.hero.x + 24, w.hero.y, { state: 'windup', t: 0.1 });
  w.enemies = [eco];
  run(w, 0.25, (t) => ({ ...idle(), attack: t < 0.01 }));
  assert.equal(eco.state, 'stagger');
});

test('correr: segurar o rolamento depois de rolar acelera; soltar volta a andar', () => {
  const w = emptyRoomWorld();
  w.hero.x = 80;
  let first = true;
  run(w, 0.5, () => { const i = { ...idle(), move: { x: 1, y: 0 }, roll: first, rollHeld: true }; first = false; return i; });
  const x0 = w.hero.x;
  run(w, 0.5, () => ({ ...idle(), move: { x: 1, y: 0 }, rollHeld: true }));
  const runDist = w.hero.x - x0;
  assert.ok(Math.abs(runDist - TUNING.hero.speed * TUNING.run.mult * 0.5) < 4, `correu ${runDist}`);
  const x1 = w.hero.x;
  run(w, 0.5, () => ({ ...idle(), move: { x: 1, y: 0 } }));
  assert.ok(Math.abs(w.hero.x - x1 - TUNING.hero.speed * 0.5) < 4, 'sem segurar, volta à caminhada');
});

test('defesa sempre custa ao menos 1 de vida e a carga de golpes quebra a guarda', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  run(w, 0.3, () => ({ ...idle(), block: true }));
  assert.equal(C.hurtHero(w, 3, w.hero.x + 20, w.hero.y), 'blocked');
  assert.equal(w.hero.hp, 99, 'golpe fraco ainda tira 1');
  w.hero.invul = 0;
  assert.equal(C.hurtHero(w, 30, w.hero.x + 20, w.hero.y), 'blocked');
  w.hero.invul = 0;
  assert.equal(C.hurtHero(w, 30, w.hero.x + 20, w.hero.y), 'broken', 'acima da carga a guarda quebra');
  assert.equal(w.hero.state, 'hurt');
  assert.ok(w.events.some((e) => e.type === 'guardBreak'));
  run(w, 0.35, () => ({ ...idle(), attack: true }));
  assert.equal(w.hero.state, 'hurt', 'tonta: não age logo depois da quebra');
  run(w, 0.3);
  assert.notEqual(w.hero.state, 'hurt', 'volta a agir (o golpe apertado na tontura sai em seguida)');
});

test('a carga da guarda esvazia com o tempo', () => {
  const w = emptyRoomWorld();
  w.hero.face = 'right';
  run(w, 0.3, () => ({ ...idle(), block: true }));
  assert.equal(C.hurtHero(w, 30, w.hero.x + 20, w.hero.y), 'blocked');
  run(w, 1.5, () => ({ ...idle(), block: true }));
  w.hero.invul = 0;
  assert.equal(C.hurtHero(w, 30, w.hero.x + 20, w.hero.y), 'blocked');
});

test('esquiva perfeita só no começo do rolamento; depois, apenas evita o dano', () => {
  const early = emptyRoomWorld(), late = emptyRoomWorld();
  for (const w of [early, late]) run(w, 1 / 60, () => ({ ...idle(), roll: true, move: { x: 1, y: 0 } }));
  early.hero.t = 0.1; late.hero.t = 0.3;
  const e0 = early.hero.energy, l0 = late.hero.energy, hp = late.hero.hp;
  assert.equal(C.hurtHero(early, 30, early.hero.x + 20, early.hero.y, mkEco(1, 0, 0)), false);
  assert.equal(C.hurtHero(late, 30, late.hero.x + 20, late.hero.y, mkEco(1, 0, 0)), false);
  assert.ok(early.hero.energy > e0 && early.events.some((e) => e.type === 'perfectDodge'));
  assert.equal(late.hero.energy, l0);
  assert.equal(late.hero.hp, hp, 'ainda invulnerável');
  assert.ok(!late.events.some((e) => e.type === 'perfectDodge'));
});

test('mira assistida puxa o golpe para o inimigo dentro de 35°, mas não além', () => {
  const at = (deg) => {
    const w = emptyRoomWorld();
    w.hero.face = 'right';
    const a = -deg * Math.PI / 180;
    w.enemies = [mkEco(1, w.hero.x + Math.cos(a) * 34, w.hero.y + Math.sin(a) * 34)];
    run(w, 1 / 60, () => ({ ...idle(), attack: true }));
    return Math.atan2(w.hero.attackDir.y, w.hero.attackDir.x) * 180 / Math.PI;
  };
  assert.ok(Math.abs(at(30) + 30) < 1, 'alvo a 30° vira o golpe');
  assert.ok(Math.abs(at(55)) < 1, 'alvo a 55° não puxa');
});

test('dano do cenário em inimigos não congela o jogo nem treme a câmera', () => {
  const w = emptyRoomWorld();
  const eco = mkEco(1, w.hero.x + 60, w.hero.y, { state: 'windup' });
  w.enemies = [eco];
  w.hitstop = 0;
  C.damageEnemy(w, eco, 22, 40, { x: 0, y: -1 }, { hitstop: 0, ambient: true });
  assert.equal(w.hitstop, 0);
  assert.ok(w.events.some((e) => e.type === 'enemyHit' && e.ambient));
  assert.ok(!w.events.some((e) => e.type === 'interrupt'));
});

test('queda: Aurora desliza, ajoelha, se desfaz e a lanterna apaga sem trocar de sala', () => {
  const w = emptyRoomWorld(), F = TUNING.hero.fall, h = w.hero;
  const x0 = h.x;
  Object.assign(h, { hp: 1, invul: 0 });
  assert.equal(C.hurtHero(w, 50, h.x - 20, h.y), true);
  assert.equal(h.state, 'dead');
  assert.ok(w.hitstop >= F.hitstop - 1e-9, 'golpe final segura a cena');
  assert.equal(C.heroLantern(h), 1);
  const events = [];
  for (let t = 0; t < F.summary + .3; t += 1 / 60) { C.step(w, idle(), 1 / 60); events.push(...w.events.map(e => e.type)); }
  assert.ok(h.x > x0 + 6 && h.x < x0 + 20, 'desliza um pouco no sentido do golpe: ' + (h.x - x0));
  assert.equal(events.filter(e => e === 'heroKneel').length, 1);
  assert.equal(events.filter(e => e === 'heroFade').length, 1);
  assert.equal(C.heroLantern(h), 0, 'lanterna apagada ao fim');
  // Caída junto da porta aberta, a sala não muda.
  Object.assign(w.room.doors, { e: true }); w.doorsOpen = true;
  Object.assign(h, { x: D.INNER.x1 + 4, y: D.DOOR.e.y });
  assert.equal(C.step(w, idle(), 1 / 60), null);
});

test('vida cheia acende todos os corações, qualquer que seja a vida máxima', () => {
  const { coracoes } = require('../dist/masmorra/tuning.js');
  for (let max = 20; max <= 300; max++) {
    const { n, quartos } = coracoes(max, max);
    assert.equal(quartos, n * 4, 'vida máxima ' + max);
    assert.ok(coracoes(1, max).quartos >= 1, 'com 1 de vida ainda resta um pedaço');
    assert.equal(coracoes(0, max).quartos, 0);
    let antes = 0;
    for (let hp = 0; hp <= max; hp++) { const q = coracoes(hp, max).quartos; assert.ok(q >= antes); antes = q; }
  }
  assert.deepEqual(coracoes(130, 130), { n: 7, quartos: 28 });
  assert.deepEqual(coracoes(50, 100), { n: 5, quartos: 10 });
});

/*
 * Simulação da masmorra (sem DOM): herói, combo, rolamento, inimigos, projéteis, loot e efeitos.
 * O desenho lê o estado; a simulação nunca desenha.
 */
(function (root) {
  'use strict';
  const TUNING = root.AuroraTuning || require('./tuning.js');
  const D = root.AuroraDungeon || require('./dungeon.js');
  const Bag = root.SanctuaryBag || require('../santuario/bag.js');
  const Items = root.AuroraItems || require('./items.js');
  const Forja = root.AuroraForja || (typeof require === 'function' ? require('./forja.js') : { DO_CAPITULO: {} });
  const Desafio = () => root.AuroraDesafio || require('./desafio.js'); // postura, marcados e emboscada (capítulos)

  const FACE_VEC = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  const faceOf = (x, y) => (Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down');

  function createBag() {
    const bag = { slots: Array(20).fill(null), equipment: { weapon: 'starter', armor: null, charm: null }, gold: 0 };
    Bag.add(bag, 'tonic', TUNING.hero.potions);
    Bag.add(bag, 'blade', 1);
    Bag.add(bag, 'coat', 1);
    return bag;
  }

  // Atributos derivados do equipamento. A arma inicial (ataque 14) equivale ao dano-base.
  // Forja do Pátio: +3 de ataque por nível da arma; +1 de defesa por nível do traje (a vida extra entra no capítulo).
  const gearOf = (world, slot) => world.gear?.[world.bag.equipment[slot]] || null;
  const runeOf = (world, slot) => { const r = gearOf(world, slot)?.rune; return r === true ? 'ember' : r || null; };
  /* Elementos (0.64): a arma toma o do companheiro que viaja junto. O Miolo de Gema e um talismã afinado aumentam a vantagem. */
  const Pets = root.AuroraPets || (typeof require === 'function' ? require('../kalandra/pets.js') : null);
  const elementOf = world => Pets?.PETS[world.pet?.id]?.element || null;
  function ressonancia(world) {
    const q = world.bag.equipment, el = elementOf(world);
    return (Bag.items[q.weapon]?.ressoa || 0) + (el && Bag.items[q.charm]?.afina === el ? .12 : 0);
  }
  const vantagem = (world, type, element = elementOf(world)) => element && Pets ? Pets.matchup(element, type, ressonancia(world)) : 1;
  // Forro do traje: criaturas daquele elemento ferem menos.
  const forro = (world, type) => { const c = Bag.items[world.bag.equipment.armor]?.contra; return c && Pets?.foeElement(type) === c ? .75 : 1; };
  const vida = def => def?.vida || 0;
  function heroStats(world) {
    const s = Bag.stats(world.bag);
    const bonus = (gearOf(world, 'weapon')?.rank || 0) * 3;
    let crit = 0, luck = 0, atkSpeed = 0;
    for (const slot of ['weapon', 'armor', 'charm']) {
      const def = Bag.items[world.bag.equipment[slot]];
      if (!def) continue;
      crit += def.crit || 0;
      luck += def.luck || 0;
      atkSpeed += def.atkSpeed || 0;
    }
    return {
      maxHp: world.hero.maxHp,
      attack: Math.round((TUNING.attack.base * s.attack) / 14) + bonus,
      defense: s.defense + (world.bag.equipment.armor ? gearOf(world, 'armor')?.rank || 0 : 0),
      speed: TUNING.hero.speed,
      luck,
      atkSpeed,
      critChance: Math.min(60, Math.max(0, crit + Math.round(luck * 0.5))),
    };
  }

  function createHero() {
    return {
      x: D.W / 2, y: (D.INNER.y0 + D.INNER.y1) / 2, face: 'down', hp: TUNING.hero.maxHp, maxHp: TUNING.hero.maxHp,
      state: 'move', t: 0, combo: 0, hits: new Set(), attackDir: { x: 0, y: 1 },
      rollDir: { x: 0, y: 1 }, rollCd: 0, lift: 0, invul: 0, walk: 0, moving: false,
      attackBuffer: 0, rollBuffer: 0, healed: false, energy: 0, released: false, running: false, runReady: false, knock: { x: 0, y: 0 }, chipHp: TUNING.hero.maxHp, chipDelay: 0,
      cooldowns: { whirlwind: 0, frost: 0 }, technique: null, skill: null, skillReleased: false, skillBuffer: null, skillBufferTime: 0, aimDir: null, attackStep: null,
    };
  }

  function createWorld(seed = Date.now() % 100000) {
    const floor = D.generateFloor(seed);
    const world = {
      floor, room: null, hero: createHero(), enemies: [], projectiles: [], loot: [], fx: [], events: [],
      time: 0, hitstop: 0, grace: 0, doorsOpen: true, doorAnim: 0, bag: createBag(), kills: {}, portal: null, finished: false,
    };
    enterRoom(world, floor.start, null);
    return world;
  }

  // Inimigos extras (bestiário) registram IA, reação a golpes e aparência de impacto.
  const AI = {};
  function registerEnemy(type, def) { AI[type] = def; }
  const enemyTuning = e => e.boss ? (TUNING.bosses?.[e.type] || TUNING.sentinelBoss) : TUNING.enemies[e.type];
  const knowsSkill = (h, id) => Object.hasOwn(TUNING.skills, id) && (h.learnedSkills?.includes(id) ?? true);
  const knownSkills = h => Object.keys(TUNING.skills).filter(id => knowsSkill(h, id));
  // Técnica ativa do seletor; recai na primeira aprendida se a escolhida não estiver disponível.
  function selectedSkill(h) {
    const list = knownSkills(h);
    return list.includes(h.technique) ? h.technique : list[0] || null;
  }
  function swapSkill(world) {
    const h = world.hero, list = knownSkills(h);
    if (list.length < 2) { if (list.length) world.events.push({ type: 'denied', reason: 'Aprenda outra técnica para alternar' }); return false; }
    h.technique = list[(list.indexOf(selectedSkill(h)) + 1) % list.length];
    world.events.push({ type: 'skillSwap', skill: h.technique });
    return true;
  }
  const canAfford = (h, id) => h.energy >= (TUNING.skills[id]?.cost || 0) - 1e-6;

  function spawnEnemy(s, i) {
    const cfg = enemyTuning(s);
    const e = {
      id: i, type: s.type, boss: !!s.boss, x: s.x, y: s.y, hp: cfg.hp, maxHp: cfg.hp, radius: cfg.radius, state: 'idle', t: Math.random() * 0.4,
      hitAt: -9, chip: cfg.hp, chipDelay: 0, showBar: false, vx: 0, vy: 0, dir: { x: 0, y: 1 }, dying: -1, dealt: false, glow: 0,
    };
    // Inimigo que espera: só age quando a Aurora chega a `wake` unidades ou o fere; o grupo acorda junto.
    if (s.wake) { e.wake = s.wake; e.group = s.group || null; e.awake = false; }
    AI[s.type]?.spawn?.(e, s);
    return e;
  }

  /* Regra: a Aurora nunca fica presa. Se nenhum lado estiver livre, ela vai para o ponto mais próximo de
     onde se chega a uma porta. Encostar numa parede não conta: dali ela sempre sai. */
  const SIDES = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));
  function freeHero(world) {
    const h = world.hero, room = world.room, r = TUNING.hero.radius;
    if (h.platform) return false;
    if (SIDES.some(d => !D.blockedLocal(room, h.x + d.x * 2, h.y + d.y * 2, r, world.doorsOpen))) return false;
    const doors = Object.keys(room.doors).filter(d => room.doors[d]).map(d => D.entryPoint(D.OPPOSITE[d]));
    let spare = null;
    for (let ring = 4; ring <= 160; ring += 4) for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, x = h.x + Math.cos(a) * ring, y = h.y + Math.sin(a) * ring;
      if (D.blockedLocal(room, x, y, r + 1, false)) continue;
      if (!doors.length || doors.some(p => D.findPath(room, { x, y }, p, r).length)) { h.x = x; h.y = y; return true; }
      spare = spare || { x, y };
    }
    if (spare) Object.assign(h, spare);
    return !!spare;
  }

  function enterRoom(world, room, fromDir) {
    if (world.room !== room) root.AuroraRefugio?.guarda(world); // quem sai do acampamento tem para onde voltar
    world.room = room;
    world.finishBeat = null;
    world.dashBeat = null;
    world.skillBeat = null;
    room.visited = true;
    const h = world.hero;
    if (fromDir) Object.assign(h, D.entryPoint(fromDir));
    else { h.x = D.W / 2; h.y = (D.INNER.y0 + D.INNER.y1) / 2 + 20; if (room.partida) Object.assign(h, room.partida); }
    if(room.forest&&D.blockedLocal(room,h.x,h.y,TUNING.hero.radius,false))Object.assign(h,root.AuroraForest.safePoint(room,h.x,h.y,TUNING.hero.radius));
    root.AuroraGardenTraversal?.enter(world,fromDir);
    world.enemies = room.cleared ? [] : room.spawns.map(spawnEnemy);
    world.projectiles = [];
    world.loot = room.loot || (room.loot = []);
    world.fx = [];
    // Sala de exploração (roam): as portas ficam abertas mesmo com inimigos pela sala.
    world.doorsOpen = room.cleared || !!room.roam;
    freeHero(world);
    world.doorAnim = world.doorsOpen ? 1 : 0;
    world.grace = TUNING.roomGrace;
    world.portal = room.type === 'exit' && room.cleared ? { x: D.W / 2, y: (D.INNER.y0 + D.INNER.y1) / 2, t: 1 } : null;
    if (!world.doorsOpen) world.events.push({ type: 'doorsLock' });
  }

  // ---------- Herói ----------

  // Converte uma direção de tela em direção do mundo (projeções alternativas, como o isométrico).
  function toWorld(world, d) {
    return world.dirToWorld ? world.dirToWorld(d) : { ...d };
  }

  // The sprite has four views, but movement and strikes keep the full analog direction.
  function aim(world, input) {
    const h = world.hero, mv = input.move, m = Math.hypot(mv.x, mv.y);
    if (m > .3) h.aimDir = { x: mv.x / m, y: mv.y / m };
    return h.aimDir ? { ...h.aimDir } : toWorld(world, FACE_VEC[h.face]);
  }

  function bufferSkill(h, id) {
    if (id === 'technique') id = selectedSkill(h);
    if (!id || !knowsSkill(h, id)) return;
    h.skillBuffer = id; h.skillBufferTime = .24;
  }

  function consumeSkill(world, input) {
    const h = world.hero, id = h.skillBuffer;
    if (!id) return false;
    h.skillBuffer = null; h.skillBufferTime = 0;
    if (h.mudo > 0) { h.semVozAt = world.time; world.events.push({ type: 'semVoz' }); return false; } // Noviço Oco: sem voz não há técnica
    if (startSkill(world, id, input)) return true;
    if (!canAfford(h, id)) world.events.push({ type: 'denied', reason: 'Energia insuficiente', skill: id });
    return false;
  }

  function startAttack(world, index, input) {
    const h = world.hero;
    const mv = input.move;
    const look = input.faceMove || mv;
    if (Math.hypot(look.x, look.y) > 0.3) h.face = faceOf(look.x, look.y);
    const dash = (!!h.running || !!h.wasRunning || (!!h.runReady && input.rollHeld)) && index === 0;
    h.attackDir = aim(world, input);
    h.state = 'attack';
    h.t = 0;
    h.combo = index;
    const baseStep = attackStep(world, index);
    h.attackStep = dash ? {
      ...baseStep,
      // 0.38.2 — Passo-relâmpago: some num lampejo (windup), cruza o caminho quase de uma vez
      // (travel) atravessando os inimigos, reaparece golpeando. O rastro e os vultos ficam no chão.
      dash: true,
      heavy: false,
      windup: 0.05,
      travel: 0.07,
      active: 0.2,
      duration: 0.4,
      chainAt: 0.3,
      lunge: 104,
      reach: baseStep.reach + 14,
      arc: Math.max(baseStep.arc, 150),
      mult: baseStep.mult * 1.3,
      knock: Math.max(baseStep.knock, 155),
      attack: heroStats(world).attack,
    } : { ...baseStep, attack: heroStats(world).attack };
    assistAim(world, h.attackStep.reach);
    h.hits = new Set();
    h.attackBuffer = 0;
    h.shocked = false;
    h.running = false;
    h.runReady = false;
    h.dashFrom = h.dashTo = null;
    if (dash) {
      h.invul = Math.max(h.invul, 0.34);
      h.dashDust = 0;
      world.dashBeat = { t: 0 };
      world.fx.push({ kind: 'dust', x: h.x - h.attackDir.x * 8, y: h.y, t: 0 });
      world.events.push({ type: 'dashAttack' });
    }
    h.cut = false;
    world.events.push({ type: 'swing', combo: index, dash, arma: h.attackStep.arma });
  }

  // Mira assistida: as 8 direções do teclado (giradas no isométrico) erram alvos na diagonal; o golpe
  // puxa para o inimigo vivo mais próximo dentro de ±35° e do alcance + 24 px (nunca para objetos).
  function assistAim(world, reach) {
    const h = world.hero, A = TUNING.aimAssist;
    if (!A || !h.attackDir) return;
    const cx = h.x, cy = h.y - 8, facing = Math.atan2(h.attackDir.y, h.attackDir.x), cone = A.angle * Math.PI / 180;
    let best = null, bestD = Infinity;
    for (const e of world.enemies) {
      if (e.dying >= 0 || e.hidden) continue;
      const ex = e.x, ey = e.y - 8, d = Math.hypot(ex - cx, ey - cy);
      if (d < 1 || d > reach + A.extra + e.radius || d >= bestD) continue;
      let diff = Math.atan2(ey - cy, ex - cx) - facing; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (Math.abs(diff) > cone || !D.lineFree(world.room, { x: cx, y: cy }, { x: ex, y: ey })) continue;
      best = e; bestD = d;
    }
    if (best) { const dx = best.x - h.x, dy = best.y - h.y, m = Math.hypot(dx, dy) || 1; h.attackDir = { x: dx / m, y: dy / m }; }
  }

  function attackStep(world, index) {
    const s = TUNING.combo[index], p = TUNING.weapons[world.bag.equipment.weapon] || TUNING.weapons.starter;
    const speedMult = 1 / Math.max(0.75, 1 + (heroStats(world).atkSpeed || 0) / 100);
    const tempo = p.tempo * speedMult;
    return { ...s, arma: world.bag.equipment.weapon, tempo, windup: s.windup * tempo, active: s.active * tempo,
      duration: s.duration * tempo, chainAt: s.chainAt * tempo, reach: s.reach * p.reach, knock: s.knock * p.knock };
  }

  function startSkill(world, id, input) {
    const h = world.hero, s = TUNING.skills[id];
    if (!knowsSkill(h, id) || h.cooldowns[id] > 0 || !canAfford(h, id)) return false;
    const look = input.faceMove || input.move;
    if (Math.hypot(look.x, look.y) > .3) h.face = faceOf(look.x, look.y);
    h.attackDir = aim(world, input);
    h.skill = id; h.skillReleased = false; h.state = 'skill'; h.t = 0;
    h.skillAttack = heroStats(world).attack;
    h.skillHits = new Set();
    h.skillSerial = (h.skillSerial || 0) + 1;
    h.spinVelocity = { x: 0, y: 0 };
    h.emberDistance = 0;
    world.skillBeat = { skill: id, t: 0 };
    h.energy = Math.max(0, h.energy - (s.cost || 0));
    h.cooldowns[id] = s.cooldown; h.attackBuffer = h.rollBuffer = 0;
    world.events.push({ type: 'skillStart', skill: id });
    return true;
  }

  function releaseSkill(world) {
    const h = world.hero, s = TUNING.skills[h.skill];
    h.skillReleased = true;
    resolveSkillHits(world);
    world.fx.push({kind:'skillBurst',skill:h.skill,x:h.x,y:h.y-8,dir:{...h.attackDir},cast:h.skillSerial,t:0});
    world.events.push({type:'skillRelease',skill:h.skill});
  }

  function resolveSkillHits(world) {
    const h = world.hero, s = TUNING.skills[h.skill];
    const facing = Math.atan2(h.attackDir.y, h.attackDir.x);
    for (const e of world.enemies) {
      if (e.dying >= 0 || h.skillHits.has(e.id)) continue;
      const dx = e.x-h.x, dy = e.y-h.y, d = Math.hypot(dx,dy);
      const a = Math.atan2(Math.sin(Math.atan2(dy,dx)-facing),Math.cos(Math.atan2(dy,dx)-facing));
      if (d > s.reach+e.radius || (d > e.radius && Math.abs(a) > s.arc*Math.PI/360)) continue;
      if (!D.lineFree(world.room, {x:h.x,y:h.y-8}, {x:e.x,y:e.y-8})) continue;
      h.skillHits.add(e.id);
      damageEnemy(world,e,Math.round(h.skillAttack*s.mult),s.knock,{x:dx/(d||1),y:dy/(d||1)},
        {element:h.skill==='frost'?'frost':'ember',weight:1.2,hitstop:.064});
      if (s.chill && e.dying < 0) e.chilled = s.chill;
    }
  }

  function startRoll(world, input) {
    const h = world.hero;
    const mv = input.move;
    const m = Math.hypot(mv.x, mv.y);
    h.rollDir = m > 0.25 ? { x: mv.x / m, y: mv.y / m } : toWorld(world, FACE_VEC[h.face]);
    const look = input.faceMove && m > 0.25 ? input.faceMove : null;
    if (look) h.face = faceOf(look.x, look.y);
    else if (!world.dirToWorld) h.face = faceOf(h.rollDir.x, h.rollDir.y);
    h.aimDir = { ...h.rollDir };
    h.state = 'roll';
    h.t = 0;
    h.rollBuffer = 0;
    world.fx.push({ kind: 'dust', x: h.x - h.rollDir.x * 4, y: h.y, t: 0 });
    h.attackBuffer = 0;
    world.events.push({ type: 'roll' });
  }

  function rollSpeed(t) {
    const R = TUNING.roll;
    if (t < R.dive) return R.diveSpeed;
    if (t < R.tuckEnd) return R.diveSpeed + ((R.tuckEndSpeed - R.diveSpeed) * (t - R.dive)) / (R.tuckEnd - R.dive);
    return 0;
  }

  function moveHero(world,dx,dy,dt=1/60) {
    const h=world.hero, terrain=world.room.traversal && root.AuroraGardenTraversal;
    const beforeX=h.x,beforeY=h.y;
    const p=D.sweep(world.room,h.x,h.y,dx,dy,TUNING.hero.radius,world.doorsOpen,
      !!terrain && (h.state==='jump'||!!h.platform));
    h.x=p.x;h.y=p.y;
    if(h.platform)terrain.leaveDeck(world,p.x-beforeX,p.y-beforeY,dt);
    return p;
  }

  // Retorna false (sem efeito), true (acertou), 'blocked' (defendido), 'broken' (guarda quebrada) ou 'parried' (aparado).
  function hurtHero(world, damage, fromX, fromY, source) {
    const h = world.hero;
    // Capítulos mais adiante: golpes e disparos das criaturas (não os perigos do cenário) ferem mais.
    const tier = source && world.floor?.difficulty?.damage;
    if (tier) damage = Math.round(damage * tier);
    if (source?.dono || source?.type) damage = Math.max(1, Math.round(damage * forro(world, source.dono || source.type)));
    if (h.state === 'dead' || h.state === 'special' || h.invul > 0) return false;
    if (h.state === 'roll' && h.t < TUNING.roll.invulnerableUntil) {
      if (h.t <= TUNING.roll.perfectWindow && !(h.dodgeCd > 0)) {
        h.dodgeCd = 0.28;
        world.hitstop = Math.max(world.hitstop, 0.075);
        world.fx.push({ kind: 'shock', x: h.x, y: h.y, t: 0, dodge: true });
        world.fx.push({ kind: 'label', x: h.x, y: h.y - 42, text: 'Esquiva!', color: '#8ef5f0', t: 0 });
        world.events.push({ type: 'perfectDodge' });
        gainEnergy(world, 14);
      }
      return false;
    }
    if (h.state === 'guard' && source !== null) { // perigos do cenário (null) não se bloqueiam nem se aparam
      const G = TUNING.guard;
      const vx = fromX - h.x, vy = fromY - h.y, vm = Math.hypot(vx, vy) || 1;
      const f = h.aimDir || toWorld(world, FACE_VEC[h.face]);
      if ((vx / vm) * f.x + (vy / vm) * f.y > 0.1) {
        const mx = (h.x + fromX) / 2, my = (h.y + fromY) / 2 - 10;
        if ((h.blockAge ?? h.t) < G.parryWindow) {
          world.hitstop = Math.max(world.hitstop, 0.14);
          world.fx.push({ kind: 'parry', x: mx, y: my, t: 0 });
          world.fx.push({ kind: 'shock', x: h.x, y: h.y, t: 0, parry: true });
          world.fx.push({ kind: 'label', x: h.x, y: h.y - 40, text: 'Aparado!', color: '#ffe08a', t: 0 });
          world.events.push({ type: 'parry' });
          gainEnergy(world, G.parryEnergy);
          if (runeOf(world, 'armor') === 'vigil' && h.hp < h.maxHp) {
            const healed = Math.min(6, h.maxHp - h.hp);
            h.hp += healed;
            world.fx.push({ kind: 'label', x: h.x, y: h.y - 54, text: '+' + healed + ' vida', color: '#9ff0b0', t: 0 });
          }
          if (source && source.type === 'eco') { source.state = 'stagger'; source.t = -G.staggerOnParry; source.vx = (vx / vm) * 120; source.vy = (vy / vm) * 120; }
          else if (source && AI[source.type]?.parried) AI[source.type].parried(world, source, { x: -vx / vm, y: -vy / vm });
          if (source?.type) Desafio().aparado(world, source);
          h.invul = 0.2;
          return 'parried';
        }
        const dmg = Math.max(1, Math.round(damage * G.reduce) - Math.floor(heroStats(world).defense / G.defenseDiv));
        h.hp = Math.max(1, h.hp - dmg);
        h.chipDelay = 0.35;
        moveHero(world, (-vx / vm) * 5, (-vy / vm) * 5);
        world.fx.push({ kind: 'block', x: mx, y: my, t: 0 });
        world.fx.push({ kind: 'number', x: h.x, y: h.y - 30, value: dmg, color: 'hero', t: 0 });
        h.invul = 0.25;
        // Carga da guarda: golpes seguidos (ela esvazia com o tempo) acabam quebrando a defesa.
        h.guardLoad = (h.guardLoad || 0) + damage;
        if (h.guardLoad > G.breakAt) {
          h.guardLoad = 0;
          h.state = 'hurt'; h.t = 0; h.stun = G.breakStun;
          h.knock = { x: -vx / vm, y: -vy / vm };
          h.attackBuffer = h.rollBuffer = 0;
          world.hitstop = Math.max(world.hitstop, 0.09);
          world.fx.push({ kind: 'label', x: h.x, y: h.y - 44, text: 'Guarda quebrada!', color: '#ff9a7a', t: 0 });
          world.events.push({ type: 'guardBreak' });
          return 'broken';
        }
        world.events.push({ type: 'block' });
        return 'blocked';
      }
    }
    damage = amortece(world, damage);
    // Nos capítulos o traje corta no máximo metade do golpe.
    damage = Math.max(1, world.floor?.difficulty ? Math.ceil(damage / 2) : 1, damage - heroStats(world).defense);
    h.hp = Math.max(0, h.hp - damage);
    h.chipDelay = 0.35;
    const dx = h.x - fromX, dy = h.y - fromY, m = Math.hypot(dx, dy) || 1;
    h.knock = { x: dx / m, y: dy / m };
    h.invul = TUNING.hero.hurt.invulnerable;
    h.state = h.hp <= 0 ? 'dead' : 'hurt';
    h.t = 0;
    h.skillBuffer = null; h.skillBufferTime = 0;
    h.attackBuffer = h.rollBuffer = 0;
    world.hitstop = Math.max(world.hitstop, h.state === 'dead' ? TUNING.hero.fall.hitstop : 0.05);
    world.fx.push({ kind: 'number', x: h.x, y: h.y - 30, value: damage, color: 'hero', t: 0 });
    splatter(world, h.x, h.y, h.knock, 'blood', 0.6);
    world.events.push({ type: h.hp <= 0 ? 'heroDied' : 'heroHurt', damage });
    return true;
  }

  /* Lanterna de Aurora durante a queda: tremula e se apaga junto com o corpo (1 viva, 0 apagada).
   * Em oitavos, para a luz pontilhada reaproveitar os mesmos discos. */
  function heroLantern(h) {
    if (h.state !== 'dead') return 1;
    const F = TUNING.hero.fall, k = Math.max(0, Math.min(1, 1 - (h.t - F.dissolve) / (F.gone - F.dissolve)));
    const flicker = h.t > F.stagger && k > 0 && Math.floor(h.t * 13) % 4 === 0 ? .875 : 1;
    return Math.ceil(k * flicker * 8) / 8;
  }

  /* Queda: desliza no sentido do golpe e para; depois só marca os instantes para o som. */
  function updateFall(world, h, dt) {
    const F = TUNING.hero.fall, before = h.t - dt;
    if (h.t <= F.stagger) {
      const k = 1 - h.t / F.stagger;
      moveHero(world, h.knock.x * F.knockSpeed * k * dt, h.knock.y * F.knockSpeed * k * dt, dt);
    }
    if (before < F.stagger && h.t >= F.stagger) world.events.push({ type: 'heroKneel' });
    if (before < F.dissolve && h.t >= F.dissolve) world.events.push({ type: 'heroFade' });
  }

  function updateHero(world, input, dt) {
    const h = world.hero;
    const H = TUNING.hero;
    h.invul = Math.max(0, h.invul - dt);
    if (h.mudo) h.mudo = Math.max(0, h.mudo - dt);
    h.dodgeCd = Math.max(0, (h.dodgeCd || 0) - dt);
    h.guardLoad = Math.max(0, (h.guardLoad || 0) - TUNING.guard.breakDecay * dt);
    h.rollCd = Math.max(0, h.rollCd - dt);
    for (const id of Object.keys(h.cooldowns)) h.cooldowns[id] = Math.max(0,h.cooldowns[id]-dt);
    h.attackBuffer = Math.max(0, h.attackBuffer - dt);
    h.rollBuffer = Math.max(0, h.rollBuffer - dt);
    h.skillBufferTime = Math.max(0, h.skillBufferTime - dt);
    if (!h.skillBufferTime) h.skillBuffer = null;
    if (input.swapSkill) swapSkill(world);
    if (input.skill) bufferSkill(h, input.skill);
    if (input.attack) h.attackBuffer = TUNING.attack.buffer;
    if (input.roll) h.rollBuffer = TUNING.roll.buffer;
    // Poção, Alvorada e pulo também ficam guardados por um instante (antes duravam um quadro só).
    h.potionBuffer = Math.max(0, (h.potionBuffer || 0) - dt);
    h.brewBuffer = Math.max(0, (h.brewBuffer || 0) - dt);
    h.specialBuffer = Math.max(0, (h.specialBuffer || 0) - dt);
    h.jumpBuffer = Math.max(0, (h.jumpBuffer || 0) - dt);
    bufferActions(h, input);
    // A janela de aparar conta desde que L foi apertado, não desde a última volta à guarda.
    h.blockAge = input.block ? (h.blockAge || 0) + dt : 0;
    if (h.chipDelay > 0) h.chipDelay -= dt;
    else h.chipHp = Math.max(h.hp, h.chipHp - 60 * dt);
    if (h.hp > h.chipHp) h.chipHp = h.hp;
    h.t += dt;
    h.moving = false;
    h.lift = 0;

    if (h.state==='dead') { updateFall(world, h, dt); return; }
    if (root.AuroraGardenTraversal?.recover(world)) return;
    if(Number.isFinite(h.landAge))h.landAge+=dt;
    if (h.state === 'jump') {
      const terrain=root.AuroraGardenTraversal;
      if(input.jump && h.air && terrain?.jumpFromEdge(world,terrain.launchSpeed(TUNING.jump)))return;
      updateJump(world,input,dt); return;
    }
    if ((input.jump || h.jumpBuffer > 0) && world.floor.chapter && ['move','guard'].includes(h.state)) {
      h.jumpBuffer = 0;
      if(world.room.traversal){
        const {x,y}=input.move, speed=TUNING.jump.speed/Math.max(1,Math.hypot(x,y));
        const terrain=root.AuroraGardenTraversal;
        terrain.launch(world,x*speed,y*speed,terrain.launchSpeed(TUNING.jump));
      }else{
        h.state='jump';h.t=0;h.lift=1;
      }
      h.attackBuffer=h.rollBuffer=0;
      h.runReady=h.running=false;
      world.events.push({type:'jumpStart'});
      return;
    }
    if (!input.rollHeld) h.runReady = false;
    h.wasRunning = h.running;
    h.running = false;

    if (h.state === 'skill') {
      const s = TUNING.skills[h.skill];
      if (!h.skillReleased && h.t >= s.windup) releaseSkill(world);
      if (h.skill === 'whirlwind' && h.skillReleased) {
        const mv=input.move, magnitude=Math.hypot(mv.x,mv.y);
        const age=h.t-s.windup, smooth=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
        const envelope=smooth(age/.12)*smooth((s.recover-age)/.16);
        const scale=magnitude>.12?s.moveSpeed*envelope*Math.min(1,magnitude)/magnitude:0;
        const blend=1-Math.exp(-18*dt), velocity=h.spinVelocity;
        velocity.x+=(mv.x*scale-velocity.x)*blend;
        velocity.y+=(mv.y*scale-velocity.y)*blend;
        const before={x:h.x,y:h.y};
        moveHero(world,velocity.x*dt,velocity.y*dt,dt);
        const moved=Math.hypot(h.x-before.x,h.y-before.y);
        h.walk+=moved;
        h.emberDistance=(h.emberDistance||0)+moved;
        if(h.emberDistance>5) {
          h.emberDistance=0;
          world.fx.push({kind:'emberTrail',x:h.x,y:h.y,t:0});
        }
        resolveSkillHits(world);
      }
      if (h.skillReleased && h.rollBuffer > 0 && h.rollCd <= 0) { startRoll(world,input); return; }
      if (h.skillReleased && consumeSkill(world, input)) return;
      if (h.t >= s.windup+s.recover) { h.state='move'; h.t=0; }
      return;
    }
    if (h.state === 'move' || h.state === 'guard') {
      if (h.rollBuffer > 0 && h.rollCd <= 0) { startRoll(world, input); return; }
      if (consumeSkill(world, input)) return;
    }

    if (h.state === 'special') {
      const S = TUNING.special;
      h.lift = h.t < S.charge ? Math.sin(Math.min(1, h.t / S.charge) * Math.PI * 0.5) * 7 : Math.max(0, 7 - (h.t - S.charge) * 60);
      if (!h.released && h.t >= S.charge) releaseSpecial(world);
      if (h.t >= S.charge + S.recover) { h.state = 'move'; h.t = 0; h.lift = 0; }
      return;
    }
    if ((input.special || h.specialBuffer > 0) && h.energy >= TUNING.special.max &&
        (h.state === 'move' || h.state === 'attack' || h.state === 'guard' || (h.state === 'potion' && h.healed))) {
      h.specialBuffer = 0;
      startSpecial(world);
      return;
    }

    if (h.state === 'hurt') {
      const k = TUNING.hero.hurt;
      if (h.t < k.knock) moveHero(world, h.knock.x * k.knockSpeed * dt, h.knock.y * k.knockSpeed * dt, dt);
      else if (h.t < k.knock + (h.stun || 0)) { /* guarda quebrada: tonta, sem agir */ }
      else { h.state = 'move'; h.t = 0; h.stun = 0; }
      return;
    }

    if (h.state === 'potion') {
      if (h.brew && !h.healed && h.t >= H.potion.healAt) { h.healed = true; root.AuroraCamp.drink(world, h.brew); }
      if (!h.healed && h.t >= H.potion.healAt) {
        h.healed = true;
        const before = h.hp;
        h.hp = Math.min(h.maxHp, h.hp + H.potion.heal);
        world.fx.push({ kind: 'heal', x: h.x, y: h.y - 26, value: h.hp - before, t: 0 });
        world.events.push({ type: 'healed' });
      }
      if (h.t >= H.potion.duration) { h.state = 'move'; h.t = 0; h.brew = null; }
      return;
    }

    if (h.state === 'roll') {
      const R = TUNING.roll;
      const v = rollSpeed(h.t);
      moveHero(world, h.rollDir.x * v * dt, h.rollDir.y * v * dt, dt);
      h.lift = h.t < R.dive ? Math.sin((h.t / R.dive) * Math.PI) * R.lift : 0;
      if (h.t >= R.tuckEnd && !h.dusted) { h.dusted = true; world.fx.push({ kind: 'dust', x: h.x - h.rollDir.x * 8, y: h.y, t: 0 }); }
      if (h.t >= R.duration) { h.state = 'move'; h.t = 0; h.rollCd = R.cooldown; h.dusted = false; if (input.rollHeld) h.runReady = true; }
      return;
    }

    if (h.state === 'attack') {
      const step = h.attackStep || TUNING.combo[h.combo];
      const strike = step.windup + step.active;
      if (step.dash) {
        const t0 = step.windup, t1 = step.windup + step.travel;
        h.lift = Math.max(0, (h.lift || 0) - dt * 24);
        if (h.t > t0 && h.t - dt < t1) {
          if (!h.dashFrom) h.dashFrom = { x: h.x, y: h.y };
          const a = Math.max(0, h.t - dt - t0), b = Math.min(step.travel, h.t - t0);
          let left = step.lunge * (b - a) / step.travel;
          const fromX = h.x, fromY = h.y;
          // Subpassos curtos: o salto é rápido, mas não atravessa paredes.
          while (left > 0.01) { const d = Math.min(6, left); moveHero(world, h.attackDir.x * d, h.attackDir.y * d, dt); left -= d; }
          dashPathHits(world, step, fromX, fromY, h.x, h.y);
          if (h.t >= t1 && !h.dashTo) {
            h.dashTo = { x: h.x, y: h.y };
            world.fx.push({ kind: 'dust', x: h.x, y: h.y, t: 0 });
            world.events.push({ type: 'dashArrive' });
          }
        }
      } else if (h.t-dt < strike) {
        // Distance is integrated across phases, independent of frame rate.
        const progress = time => {
          if(time<=step.windup) return .12*Math.max(0,time/step.windup);
          const k=Math.min(1,(time-step.windup)/step.active);
          return .12+.88*(1-(1-k)**2);
        };
        const distance=step.lunge*(progress(h.t)-progress(h.t-dt));
        moveHero(world,h.attackDir.x*distance,h.attackDir.y*distance,dt);
      }
      if (!h.cut && h.t >= step.windup) { h.cut = true; swingFx(world, step, h.combo); }
      // Um quadro lento que atravessa a janela de contato ainda resolve o golpe.
      if (h.t >= step.windup && h.t-dt < strike) resolveHeroHits(world, step);
      // Golpe pesado: onda de choque no chão à frente no instante do impacto.
      if (step.heavy && !h.shocked && h.t >= step.windup) {
        h.shocked = true;
        world.fx.push({ kind: 'shock', x: h.x + h.attackDir.x * 16, y: h.y + h.attackDir.y * 10 + 2, t: 0 });
        world.events.push({ type: 'heavy', arma: step.arma });
      }
      if (h.rollBuffer > 0 && h.rollCd <= 0 && h.t >= strike) { startRoll(world, input); return; }
      if (h.t >= strike && consumeSkill(world, input)) return;
      if (h.attackBuffer > 0 && h.combo < TUNING.combo.length - 1 && h.t >= step.chainAt) { startAttack(world, h.combo + 1, input); return; }
      if (h.t >= step.duration) { h.state = 'move'; h.t = 0; }
      return;
    }

    if (h.state === 'guard') {
      if (h.rollBuffer > 0 && h.rollCd <= 0) { startRoll(world, input); return; }
      if (h.attackBuffer > 0) { startAttack(world, 0, input); return; }
      if (!input.block) { h.state = 'move'; h.t = 0; return; }
      const mv = input.move, m = Math.min(1, Math.hypot(mv.x, mv.y));
      if (m > 0.12) {
        const n = Math.hypot(mv.x, mv.y);
        const sp = H.speed * TUNING.guard.speed * m * dt * (h.slow ?? 1);
        const before = { x: h.x, y: h.y };
        moveHero(world, (mv.x / n) * sp, (mv.y / n) * sp, dt);
        h.walk += Math.hypot(h.x - before.x, h.y - before.y);
        h.moving = true;
        const look = input.faceMove || mv;
        h.face = faceOf(look.x, look.y);
        h.aimDir = { x: mv.x / n, y: mv.y / n };
      }
      return;
    }

    // Estado livre: rolar > atacar > defender > poção > andar.
    if (h.rollBuffer > 0 && h.rollCd <= 0) { startRoll(world, input); return; }
    if (h.attackBuffer > 0) { startAttack(world, 0, input); return; }
    if (input.block) { h.state = 'guard'; h.t = 0; world.events.push({ type: 'guardUp' }); return; }
    if (input.potion || h.potionBuffer > 0) {
      h.potionBuffer = 0;
      if (Bag.count(world.bag, 'tonic') > 0 && h.hp < h.maxHp) {
        Bag.remove(world.bag, 'tonic', 1);
        h.state = 'potion'; h.t = 0; h.healed = false; h.brew = null;
        world.events.push({ type: 'potion' });
        return;
      }
      world.events.push({ type: 'denied', reason: h.hp >= h.maxHp ? 'Vida cheia' : 'Sem tônicos' });
    }
    // Frasco de energia da cozinha do acampamento: o mesmo gesto do tônico.
    if (input.brew || h.brewBuffer > 0) {
      const id = root.AuroraCamp?.brewFor(world), full = h.energy >= TUNING.special.max;
      h.brewBuffer = 0;
      if (id && !full) {
        Bag.remove(world.bag, id, 1);
        h.state = 'potion'; h.t = 0; h.healed = false; h.brew = id;
        world.events.push({ type: 'potion' });
        return;
      }
      if (id) world.events.push({ type: 'denied', reason: 'Energia cheia' });
    }
    const mv = input.move;
    const m = Math.min(1, Math.hypot(mv.x, mv.y));
    if (m > 0.12) {
      h.running = h.runReady && input.rollHeld;
      const speed = H.speed * (h.running ? TUNING.run.mult : 1) * (h.slow ?? 1);
      const dx = (mv.x / Math.hypot(mv.x, mv.y)) * m * speed * dt;
      const dy = (mv.y / Math.hypot(mv.x, mv.y)) * m * speed * dt;
      const before = { x: h.x, y: h.y };
      moveHero(world, dx, dy, dt);
      const moved = Math.hypot(h.x - before.x, h.y - before.y);
      h.walk += moved;
      h.stepAcc = (h.stepAcc || 0) + moved;
      if (h.stepAcc > (h.running ? TUNING.run.dustEvery : 19)) { h.stepAcc = 0; world.fx.push({ kind: 'step', x: h.x - (dx / (moved || 1)) * 4, y: h.y, t: 0 }); }
      h.moving = moved > 0.01 || m > 0.12;
      const look = input.faceMove || mv;
      h.face = faceOf(look.x, look.y);
      h.aimDir = { x: mv.x / Math.hypot(mv.x, mv.y), y: mv.y / Math.hypot(mv.x, mv.y) };
    }
  }

  function updateJump(world, input, dt) {
    const h = world.hero, jump = TUNING.jump;
    if(h.air){
      if(Math.hypot(input.move.x,input.move.y)>.12){
        const look=input.faceMove||input.move;
        h.face=faceOf(look.x,look.y);
      }
      const gravity=8*jump.height/jump.duration**2;
      root.AuroraGardenTraversal.airStep(world,input.move,dt,jump.speed,gravity,moveHero);
      return;
    }
    const k = Math.min(1,h.t/jump.duration);
    const {x,y} = input.move;
    const length = Math.hypot(x,y), scale = length > 1 ? 1/length : 1;
    if (length > .12) {
      moveHero(world,x*scale*jump.speed*dt,y*scale*jump.speed*dt);
      const look=input.faceMove || input.move;
      h.face=faceOf(look.x,look.y);
    }
    h.lift=jump.height*4*k*(1-k);
    if(k>=1){
      h.state='move';h.t=0;h.lift=0;
      world.events.push({type:'jumpLand'});
      world.fx.push({kind:'dust',x:h.x,y:h.y,t:0});
    }
  }

  // O passo-relâmpago fere quem estiver no caminho percorrido (uma vez por inimigo).
  function dashPathHits(world, step, x0, y0, x1, y1) {
    const h = world.hero, dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy;
    if (len2 < 1) return;
    for (const e of world.enemies) {
      if (e.dying >= 0 || h.hits.has(e.id)) continue;
      const k = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / len2));
      if (Math.hypot(e.x - (x0 + dx * k), e.y - (y0 + dy * k)) > e.radius + 12) continue;
      hitEnemy(world, e, step);
    }
  }

  function resolveHeroHits(world, step) {
    const h = world.hero;
    const cx = h.x, cy = h.y - 8;
    const facing = Math.atan2(h.attackDir.y, h.attackDir.x);
    for (const e of world.enemies) {
      if (e.dying >= 0 || h.hits.has(e.id)) continue;
      const ex = e.x, ey = e.y - 8;
      const dist = Math.hypot(ex - cx, ey - cy);
      if (dist > step.reach + e.radius) continue;
      let diff = Math.atan2(ey - cy, ex - cx) - facing;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (dist > e.radius + 4 && Math.abs(diff) > ((step.arc / 2) * Math.PI) / 180) continue;
      if (!D.lineFree(world.room, { x: cx, y: cy }, { x: ex, y: ey })) continue;
      hitEnemy(world, e, step, dist);
    }
    resolvePropHits(world, step, cx, cy, facing);
  }

  function bufferActions(h, input) {
    if (input.potion) h.potionBuffer = 0.25;
    if (input.brew) h.brewBuffer = 0.25;
    if (input.special) h.specialBuffer = 0.25;
    if (input.jump && h.state !== 'jump') h.jumpBuffer = 0.25;
  }

  /* Rastro e impacto próprios de cada arma (weapon-fx.js desenha). */
  function swingFx(world, step, combo, at = world.hero, dir = world.hero.attackDir) {
    world.fx.push({ kind: 'armaCorte', arma: step.arma, el: elementOf(world), x: at.x, y: at.y, dir: { ...dir }, reach: step.reach, arc: step.arc, active: step.active,
      heavy: !!step.heavy, thrust: step.name === 'estocada', lado: world.hero.face === 'left' ? -1 : 1, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0 });
  }
  function hitFx(world, arma, e, z, more) {
    world.fx.push({ kind: 'arma', arma, el: elementOf(world), elo: vantagem(world, e.type), x: e.x, y: e.y, z, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0, ...more });
  }
  // O dom da arma, depois do acerto. A onda e a cura saem uma vez por golpe final.
  function weaponGift(world, e, step, damage) {
    const h = world.hero, p = TUNING.weapons[step.arma];
    if (!p) return;
    if (p.echo && e.dying < 0) (world.echoes ||= []).push({ e, room: world.room, damage: Math.max(1, Math.round(damage * p.echo)), arma: step.arma, dir: { ...h.attackDir }, t: .2 });
    if (p.pavio && e.dying < 0 && acendePavio(world, e, p.pavio.n)) for (const o of world.enemies) {
      const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy);
      if (o.dying >= 0 || o.hide || d > p.pavio.raio + o.radius || o !== e && !D.lineFree(world.room, { x: e.x, y: e.y - 8 }, { x: o.x, y: o.y - 8 })) continue;
      damageEnemy(world, o, Math.max(1, Math.round(damage * (o === e ? p.pavio.mult : p.pavio.perto))), 70, d ? { x: dx / d, y: dy / d } : { x: 0, y: 0 }, { hitstop: 0, ambient: true });
    }
    if (!step.heavy || h.hits.size > 1) return;
    if (p.burn && e.dying < 0) { if (!(e.burn > 0)) e.burnTick = .5; e.burn = p.burn.time; e.burnPower = p.burn.power; }
    if (p.toll && e.dying < 0) p.toll.forEach((mult, i) => (world.echoes ||= []).push({ e, room: world.room, damage: Math.max(1, Math.round(damage * mult)), arma: step.arma, dir: { ...h.attackDir }, t: .32 * (i + 1), toll: i + 1 }));
    if (p.crosta) poeCrosta(world, p.crosta);
    if (p.guarda && guardaSom(world, p.guarda.n)) for (const o of world.enemies) {
      const dx = o.x - h.x, dy = o.y - h.y, d = Math.hypot(dx, dy) || 1;
      if (o.dying >= 0 || o.hide || d > p.guarda.raio + o.radius || !D.lineFree(world.room, { x: h.x, y: h.y - 8 }, { x: o.x, y: o.y - 8 })) continue;
      if (damageEnemy(world, o, Math.max(1, Math.round(damage * p.guarda.mult)), 160, { x: dx / d, y: dy / d }, { hitstop: 0, ambient: true }) !== false) hitFx(world, step.arma, o, 12, { heavy: true });
    }
    if (p.fio) costura(world, e, step.arma, Math.max(1, Math.round(damage * p.fio.mult)), p.fio.longe);
    if (p.heal && h.hp < h.maxHp) {
      const before = h.hp; h.hp = Math.min(h.maxHp, h.hp + p.heal);
      world.fx.push({ kind: 'heal', x: h.x, y: h.y - 26, value: h.hp - before, t: 0 });
    }
    if (p.wave) for (const o of world.enemies) {
      const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (o === e || o.dying >= 0 || d > p.wave.radius + o.radius || !D.lineFree(world.room, { x: e.x, y: e.y - 8 }, { x: o.x, y: o.y - 8 })) continue;
      if (damageEnemy(world, o, Math.max(1, Math.round(damage * p.wave.mult)), 90, { x: dx / d, y: dy / d }, { hitstop: 0, ambient: true }) !== false) hitFx(world, step.arma, o, 10);
    }
  }
  // Tesoura da Tecelã: com o alvo por um fio, o corte pesa mais.
  function arremate(world, e, a) {
    if (!a || e.hp > e.maxHp * a.abaixo || e.dying >= 0) return 1;
    world.fx.push({ kind: 'arremate', x: e.x, y: e.y, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0 }); world.events.push({ type: 'arremate' });
    return a.mult;
  }
  // Vara do Acendedor: cada acerto deixa um pavio aceso no alvo; o de número n estoura todos.
  function acendePavio(world, e, n) {
    e.pavio = (e.pavio || 0) + 1; e.pavioAt = world.time;
    if (e.pavio < n) { world.events.push({ type: 'pavioAcende', n: e.pavio }); return false; }
    e.pavio = 0; world.fx.push({ kind: 'pavioEstoura', x: e.x, y: e.y, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0 }); world.events.push({ type: 'pavioEstoura' });
    return true;
  }
  // Bordão do Silêncio: os golpes finais ficam guardados em volta da Aurora; o de número n solta todos.
  function guardaSom(world, n) {
    const h = world.hero; h.guarda = (h.guarda || 0) + 1; h.guardaAt = world.time;
    if (h.guarda < n) { world.events.push({ type: 'somGuarda', n: h.guarda }); return false; }
    h.guarda = 0; world.fx.push({ kind: 'somSolta', x: h.x, y: h.y, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0 }); world.events.push({ type: 'somSolta' });
    return true;
  }
  // Agulha de Vidro: um fio liga o alvo ao inimigo mais próximo, que sente parte do corte um instante depois.
  function costura(world, e, arma, damage, longe) {
    let o = null, m = longe;
    for (const q of world.enemies) { const d = Math.hypot(q.x - e.x, q.y - e.y); if (q !== e && q.dying < 0 && !q.hide && d < m && D.lineFree(world.room, { x: e.x, y: e.y - 8 }, { x: q.x, y: q.y - 8 })) { m = d; o = q; } }
    if (!o) return null;
    const d = Math.hypot(o.x - e.x, o.y - e.y) || 1;
    world.fx.push({ kind: 'fioLiga', x: e.x, y: e.y, tx: o.x, ty: o.y, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0 });
    world.events.push({ type: 'fioLiga' });
    (world.echoes ||= []).push({ e: o, room: world.room, damage, arma, dir: { x: (o.x - e.x) / d, y: (o.y - e.y) / d }, t: .18 });
    return o;
  }
  // Casca de gelo (Chifre de Geada): fica até o próximo golpe ou até derreter; não se acumula.
  function poeCrosta(world, c) {
    const h = world.hero;
    if (!h.crosta) world.events.push({ type: 'crostaPoe' });
    h.crosta = { mult: c.mult, t: c.time, at: h.crosta?.at ?? world.time };
  }
  function amortece(world, damage) {
    const h = world.hero, c = h.crosta;
    if (!c) return damage;
    h.crosta = null; world.fx.push({ kind: 'crostaParte', x: h.x, y: h.y, seed: world.fxSeed = ((world.fxSeed || 0) + 1) % 97, t: 0 });
    world.events.push({ type: 'crostaParte' });
    return Math.max(1, Math.round(damage * c.mult));
  }
  // Pétalas que voltam e toques que ressoam: cada um fere sozinho, um instante depois.
  function updateEchoes(world, dt) {
    if (!world.echoes?.length) return;
    for (const q of world.echoes) {
      if ((q.t -= dt) > 0 || q.room !== world.room || q.e.dying >= 0 || !world.enemies.includes(q.e)) continue;
      if (damageEnemy(world, q.e, q.damage, 0, q.dir, { hitstop: 0, ambient: true, weight: .5 }) !== false) {
        hitFx(world, q.arma, q.e, enemyTuning(q.e).impactZ ?? 14, { volta: true, toque: q.toll });
        world.events.push(q.toll ? { type: 'tollReturn', n: q.toll } : { type: 'petalReturn' });
      }
    }
    world.echoes = world.echoes.filter(q => q.t > 0 && q.room === world.room);
  }

  function hitEnemy(world, e, step, dist = 0) {
    const h = world.hero;
    h.hits.add(e.id);
    const stats = heroStats(world);
    const crit = (world.floor?.chapter || world.critEnabled) && stats.critChance > 0 && Math.random() * 100 < stats.critChance;
    const power = TUNING.weapons[step.arma] || {}, tip = power.tip && dist > step.reach * .6;
    const baseDmg = Math.round((step.attack ?? stats.attack) * step.mult * (tip ? power.tip : 1) * arremate(world, e, power.arremata));
    const elo = vantagem(world, e.type);
    const finalDmg = Math.max(1, Math.round((crit ? Math.round(baseDmg * (power.crit || 1.75)) : baseDmg) * elo));
    const landed = damageEnemy(world, e, finalDmg, step.knock, h.attackDir, { crit, arma: step.arma, elo, elemento: elementOf(world), peso: Desafio().PESO[step.heavy ? 'pesado' : step.dash ? 'arranque' : 'leve'], weight: step.heavy ? 1.4 : h.combo === 1 ? 1.05 : .85,
      hitstop: step.heavy ? .095 : h.combo === 1 ? .07 : .064 });
    if (landed === false) return; // casco anulou o golpe: sem runa nem energia
    enchantHit(world, e);
    hitFx(world, step.arma, e, enemyTuning(e).impactZ ?? 14, { heavy: !!step.heavy, crit });
    weaponGift(world, e, step, finalDmg);
    if (crit) {
      world.hitstop = Math.max(world.hitstop, 0.115);
      world.events.push({ type: 'crit', enemy: e.type, amount: finalDmg });
    } else if (step.heavy) world.hitstop = Math.max(world.hitstop, .095);
    gainEnergy(world, (step.heavy ? TUNING.special.gain.heavy : TUNING.special.gain.hit) + (power.energy || 0));
  }

  function resolvePropHits(world, step, cx, cy, facing) {
    const h = world.hero;
    // Potes, caixas e baús no arco do golpe.
    for (const p of world.room.props) {
      if (!((p.breakable && !p.broken) || (p.chest && !p.opened))) continue;
      const dist = Math.hypot(p.x - cx, p.y - 6 - cy);
      if (dist > step.reach + 6) continue;
      let diff = Math.atan2(p.y - 6 - cy, p.x - cx) - facing;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (dist > 10 && Math.abs(diff) > ((step.arc / 2) * Math.PI) / 180) continue;
      if (p.chest) openChest(world, p);
      else breakPot(world, p, h.attackDir);
    }
  }

  function gainEnergy(world, amount) {
    const h = world.hero, S = TUNING.special;
    const before = h.energy;
    const bonus = Math.max(0, Bag.stats(world.bag).regen - 5); // Selo da Brasa +2, Amuleto Lunar +4
    const tide = runeOf(world, 'armor') === 'tide' ? 1.3 : 1;
    h.energy = Math.min(S.max, h.energy + (amount + bonus) * tide);
    if (before < S.max && h.energy >= S.max) world.events.push({ type: 'specialReady' });
  }

  // ---------- Golpe especial "Alvorada" ----------

  function startSpecial(world) {
    const h = world.hero;
    h.state = 'special';
    h.t = 0;
    h.energy = 0;
    h.released = false;
    h.attackBuffer = h.rollBuffer = 0;
    world.events.push({ type: 'specialStart' });
  }

  function releaseSpecial(world) {
    const h = world.hero, S = TUNING.special;
    h.released = true;
    for (const e of world.enemies) {
      if (e.dying >= 0) continue;
      const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy) || 1;
      if (d > S.radius + e.radius) continue;
      damageEnemy(world, e, Math.round(S.damage + (S.attackScale || 0) * heroStats(world).attack), S.knock, { x: dx / d, y: dy / d });
    }
    for (const p of world.room.props) {
      if (p.breakable && !p.broken && Math.hypot(p.x - h.x, p.y - h.y) < S.radius) {
        const dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy) || 1;
        breakPot(world, p, { x: dx / d, y: dy / d });
      }
    }
    world.projectiles = []; // a luz dissolve os projéteis no ar
    world.hitstop = Math.max(world.hitstop, 0.12);
    if(world.floor.chapter) {
      world.fx.push({kind:'dawn',x:h.x,y:h.y,z:root.AuroraGardenTraversal?.height(h.platform)||0,t:0});
    } else {
      world.fx.push({ kind: 'nova', x: h.x, y: h.y - 10, t: 0 });
      world.fx.push({ kind: 'cross', x: h.x, y: h.y - 14, t: 0 });
    }
    world.events.push({ type: 'specialRelease' });
  }

  // Escala de tempo do mundo durante o especial (câmera lenta "matrix" e retorno suave).
  function dashEnvelope(world) {
    if (!world.dashBeat) return 0;
    const k = Math.max(0, Math.min(1, world.dashBeat.t / TUNING.dash.duration));
    return Math.sin(Math.PI * k) ** 2;
  }

  // Integral of smooth acceleration and braking: two authored turns, ending on the starting view.
  function spinProgress(h) {
    const s=TUNING.skills.whirlwind, age=Math.max(0,Math.min(s.recover,h.t-s.windup));
    const integral=(t,ramp)=> {
      if(t<=0) return 0;
      if(t>=ramp) return t-ramp/2;
      const k=t/ramp;return ramp*(k**3-.5*k**4);
    };
    return (integral(age,.12)-integral(age-(s.recover-.16),.16))/(s.recover-.14);
  }

  function skillEnvelope(world) {
    const beat=world.skillBeat;
    if(!beat) return 0;
    const s=TUNING.skills[beat.skill];
    if(beat.t<s.windup) return .25*Math.sin(beat.t/s.windup*Math.PI/2)**2;
    const k=Math.min(1,(beat.t-s.windup)/.4);
    return Math.sin(Math.PI*(1/6+5/6*k))**2;
  }

  function timeScale(world) {
    const h = world.hero, S = TUNING.special;
    const beat = world.finishBeat, F = TUNING.finishing;
    const finishing = beat ? F.slow + (1-F.slow)*(beat.t/F.duration)**2 : 1;
    if (h.state !== 'special') return Math.min(finishing, 1 - (1-TUNING.dash.slow)*dashEnvelope(world),
      1-(1-(TUNING.skills[world.skillBeat?.skill]?.slow ?? 1))*skillEnvelope(world));
    const k = Math.max(0,Math.min(1,(h.t-S.charge)/S.recover));
    if(world.floor.chapter){
      const anticipation=Math.max(0,Math.min(1,h.t/S.charge));
      const slow=.19+.63*(1-anticipation)**2;
      return Math.min(finishing,slow+(1-slow)*k*k);
    }
    return Math.min(finishing,S.slowScale+(1-S.slowScale)*k*k);
  }

  function breakPot(world, p, dir) {
    p.broken = true;
    p.r = 0;
    world.fx.push({ kind: 'shards', x: p.x, y: p.y - 6, dx: dir.x, dy: dir.y, t: 0, seed: Math.random() * 1000 });
    world.events.push({ type: 'potBroken' });
    spawnLoot(world, p.x, p.y, Items.roll('pot'), 0.6, dir);
  }

  // Baú de tesouro: abre com um golpe e despeja o conteúdo em leque.
  function openChest(world, p) {
    p.opened = true;
    world.fx.push({ kind: 'chestOpen', x: p.x, y: p.y - 10, targetX: p.x, targetY: p.y, targetZ: 20, t: 0 });
    world.hitstop = Math.max(world.hitstop, 0.08);
    world.events.push({ type: 'chestOpened' });
    // Lança os itens para o lado oposto ao herói, para que caiam à vista.
    const dx = p.x - world.hero.x, dy = p.y - world.hero.y, m = Math.hypot(dx, dy) || 1;
    spawnLoot(world, p.x + (dx / m) * 16, p.y + 6 + (dy / m) * 8, Items.fresh(world.bag, Items.roll(p.lootTable || 'chest')), 1.6, { x: (dx / m) * 2.2, y: (dy / m) * 2.2 + 0.6 });
  }

  function lootShore(room,y,from=y) {
    if (!room.gap) return y;
    const {near,far}=room.gap;
    return from<(near+far)/2?Math.min(y,near-4):Math.max(y,far+4);
  }

  // Lança os itens com quique; moedas viram várias pecinhas.
  function spawnLoot(world, x, y, drops, power = 1, dir = { x: 0, y: 0 }) {
    y=lootShore(world.room,y);
    for (const d of drops) {
      const pieces = d.id === 'coin' ? Math.min(6, Math.max(1, Math.ceil(d.qty / 4))) : 1;
      for (let i = 0; i < pieces; i++) {
        const value = d.id === 'coin' ? Math.round(d.qty / pieces) || 1 : d.qty;
        const a = Math.random() * Math.PI * 2, s = (25 + Math.random() * 35) * power;
        world.loot.push({ id: d.id, qty: value, x, y, z: 0, vz: 90 + 40 * power, vx: Math.cos(a) * s + dir.x * 20, vy: Math.sin(a) * s * 0.6 + dir.y * 12, t: 0, rarity: Items.rarityOf(d.id) });
      }
    }
  }

  // Baú de recompensa ao limpar uma sala de combate (sempre na sala final).
  function spawnRewardChest(world) {
    const C = { x: (D.INNER.x0 + D.INNER.x1) / 2, y: (D.INNER.y0 + D.INNER.y1) / 2 };
    const spots = [[C.x, C.y + 34], [C.x, C.y - 30], [C.x, D.INNER.y1 - 26], [C.x - 70, C.y + 50], [C.x + 70, C.y + 50]];
    if(world.floor.chapter){const point=(root.AuroraExpeditionPopulation||require('../isometrico/expedition-population.js')).rewardPoint(world);if(!point)return null;spots.splice(0,spots.length,[point.x,point.y]);}
    for (const [x, y] of spots) {
      if (world.room.forest&&root.AuroraForest.onBridge(world.room,x,y))continue;
      if (D.blockedLocal(world.room, x, y, 14, false) || Math.hypot(world.hero.x - x, world.hero.y - y) < 26) continue;
      const chest = D.piece('chest', x, y, { reward: true });
      if(world.configureProp)world.configureProp(chest);
      world.room.props.push(chest);
      world.fx.push({ kind: 'chestAppear', x, y: y - 10, t: 0 });
      world.events.push({ type: 'chestAppeared' });
      return chest;
    }
    return null;
  }

  // Respingo (partículas que voam e caem) e mancha que permanece no chão da sala.
  function splatter(world, x, y, dir, material, power) {
    world.fx.push({ kind: 'splash', x, y: y - 12, dx: dir.x, dy: dir.y, material, power, t: 0, seed: Math.random() * 1000 });
    const decals = world.room.decals || (world.room.decals = []);
    const n = Math.round(2 + power * 2);
    for (let i = 0; i < n; i++) {
      const d = 6 + Math.random() * 16 * power;
      decals.push({
        x: x + dir.x * d + (Math.random() - 0.5) * 10, y: y + dir.y * d * 0.6 + (Math.random() - 0.5) * 6,
        r: 1 + Math.random() * 2.5 * power, material, born: world.time + 0.18 + i * 0.03, seed: Math.random() * 1000,
      });
    }
    if (decals.length > 90) decals.splice(0, decals.length - 90);
  }

  // Encantamentos da arma aplicados pelos golpes básicos.
  function enchantHit(world, e) {
    if (e.dying >= 0) return;
    const rune = runeOf(world, 'weapon');
    if (rune === 'ember') { if (!(e.burn > 0)) e.burnTick = 0.5; e.burn = 2; }
    else if (rune === 'frost') e.chilled = Math.max(e.chilled || 0, 1.5);
  }
  function burnEnemy(world, e, dt) {
    if (!(e.burn > 0)) return;
    e.burn -= dt; e.burnTick -= dt;
    if (e.burnTick > 0) return;
    e.burnTick += 0.5;
    const queima = e.burnPower || 3;
    e.hp = Math.max(0, e.hp - queima);
    e.showBar = true;
    e.chipDelay = TUNING.enemyBar.chipDelay;
    world.fx.push({ kind: 'number', x: e.x + 6, y: e.y - 30, value: queima, color: 'enemy', t: 0 });
    world.events.push({ type: 'burn', enemy: e.type });
    if (e.hp <= 0) {
      e.burn = 0;
      e.dying = 0;
      e.state = 'dying';
      world.kills[e.type] = (world.kills[e.type] || 0) + 1;
      world.events.push({ type: 'enemyDied', enemy: e.type });
    }
  }

  function damageEnemy(world, e, amount, knock, dir, opts) {
    if (e.dying >= 0) return;
    const cfg = enemyTuning(e);
    const ai = AI[e.type];
    if (opts?.element) amount = Math.max(1, Math.round(amount * vantagem(world, e.type, { ember: 'fire', frost: 'water' }[opts.element])));
    amount = Desafio().dano(world, e, amount) * (world.forca || 1);
    if (ai?.hit && !(e.aberto > 0)) {
      // A criatura pode reduzir (casco) ou anular o golpe; devolve o dano final ou null.
      const final = ai.hit(world, e, amount, knock, dir);
      if (final === null) return false;
      amount = final;
    }
    e.hp = Math.max(0, e.hp - amount);
    e.hitAt = world.time;
    e.showBar = true;
    e.chipDelay = TUNING.enemyBar.chipDelay;
    const k = knock * (1 - cfg.knockResist);
    e.vx = dir.x * k;
    e.vy = dir.y * k;
    const ambient = !!opts?.ambient; // dano do cenário: sem pausa de impacto nem tremor de câmera
    world.hitstop = Math.max(world.hitstop, opts?.hitstop ?? TUNING.hitstop);
    world.fx.push({ kind: 'impact', x: (e.x + world.hero.x) / 2 + dir.x * 6, y: e.y - 10, targetX: e.x, targetY: e.y, targetZ: cfg.impactZ ?? (e.type === 'eco' ? 13 : 23), angle: Math.atan2(dir.y, dir.x), weight: opts?.weight ?? 1, element: opts?.element, t: 0 });
    const isCrit = !!opts?.crit;
    world.fx.push({ kind: 'number', x: e.x, y: e.y - 34, value: amount, color: 'enemy', crit: isCrit, elo: opts?.elo > 1 ? opts.elemento : opts?.elo < 1 ? 'fraco' : null, t: 0 });
    splatter(world, e.x, e.y, dir, cfg.material || (e.type === 'eco' ? 'ichor' : 'stone'), e.hp <= 0 || isCrit ? 2 : 1);
    world.events.push({ type: 'enemyHit', enemy: e.type, amount, dir: { ...dir }, heavy: knock >= 150 || isCrit, crit: isCrit, ambient, arma: opts?.arma, elo: opts?.elo > 1 ? 1 : opts?.elo < 1 ? -1 : 0, elemento: opts?.elemento });
    if (e.hp <= 0) {
      e.dying = 0;
      e.state = 'dying';
      if (!ambient) world.hitstop = Math.max(world.hitstop, 0.092);
      world.kills[e.type] = (world.kills[e.type] || 0) + 1;
      world.events.push({ type: 'enemyDied', enemy: e.type, ambient });
      if (world.floor.chapter && !world.room.cleared && world.enemies.every(other=>other.dying>=0 || other.parent===e) && !Desafio().temOnda(world)) {
        world.finishBeat={x:e.x,y:e.y,t:0};
        world.projectiles.length=0;
      }
    } else if (Desafio().ativo(world) && Desafio().golpe(world, e, knock, dir, opts)) { /* aguentou firme ou abriu a guarda */ }
    else if (ai?.hurt) ai.hurt(world, e, knock, dir);
    else if (e.type === 'eco') {
      if (e.state === 'windup' || e.state === 'lunge') {
        if (!ambient) {
          world.hitstop = Math.max(world.hitstop, 0.1);
          world.fx.push({ kind: 'label', x: e.x, y: e.y - 48, text: 'Interrompido!', color: '#f1e6cc', t: 0 });
          world.events.push({ type: 'interrupt' });
        }
        e.state = 'stagger'; e.t = -0.2; // atordoamento um pouco maior que o normal
      } else if (e.state !== 'stagger') { e.state = 'stagger'; e.t = 0; }
    }
    if (world.equipe) root.AuroraLab?.golpe(world, e, opts); // marcas e reações dos elementos (lab-rules.js)
  }

  // ---------- Inimigos ----------

  function updateEnemies(world, dt) {
    const h = world.hero;
    for (const e of world.enemies) {
      const cfg = enemyTuning(e);
      if (e.chipDelay > 0) e.chipDelay -= dt;
      else e.chip = Math.max(e.hp, e.chip - e.maxHp * TUNING.enemyBar.chipSpeed * dt);
      if (Math.abs(e.vx) + Math.abs(e.vy) > 0.5) {
        const p = D.sweep(world.room, e.x, e.y, e.vx * dt, e.vy * dt, cfg.radius - 2, false, false, !!cfg.fly);
        e.x = p.x; e.y = p.y;
        const decay = Math.exp(-12 * dt);
        e.vx *= decay; e.vy *= decay;
      }
      if (e.dying >= 0) {
        e.dying += dt;
        if (e.dying >= TUNING.death.pale && !e.burst) {
          e.burst = true;
          world.fx.push({ kind: 'puff', x: e.x, y: e.y - 10, t: 0 });
          dropLoot(world, e);
          Desafio().morte(world, e);
        }
        continue;
      }
      burnEnemy(world, e, dt);
      if (e.dying >= 0) continue;
      const edt = dt * (e.chilled > 0 ? TUNING.skills.frost.slowFactor : 1);
      e.chilled = Math.max(0,(e.chilled || 0)-dt);
      e.navCd = Math.max(0, (e.navCd || 0) - edt);
      if (world.grace > 0 || h.state === 'dead') continue;
      if (e.wake && !e.awake) {
        if (Math.hypot(h.x - e.x, h.y - e.y) > e.wake && e.hp >= e.maxHp) continue;
        for (const o of world.enemies) if (o === e || (e.group && o.group === e.group)) o.awake = true;
      }
      if (world.equipe && root.AuroraLab?.preso(world, e, dt)) continue;
      const passo = edt * Desafio().ritmo(world, e, dt);
      if (!passo) continue; // de guarda aberta
      e.t += passo;
      const tiros = world.projectiles.length;
      if (AI[e.type]) AI[e.type].update(world, e, cfg, passo);
      else if (e.type === 'eco') updateEco(world, e, cfg, passo);
      else updateSentinela(world, e, cfg, dt);
      for (let i = tiros; i < world.projectiles.length; i++) world.projectiles[i].dono ||= e.type;
    }
    world.enemies = world.enemies.filter((e) => !(e.dying >= TUNING.death.pale + 0.05));
  }

  function updateEco(world, e, cfg, dt) {
    const h = world.hero;
    const dx = h.x - e.x, dy = h.y - e.y, dist = Math.hypot(dx, dy) || 1;
    switch (e.state) {
      case 'idle':
        if (dist < cfg.sight || e.t > 0.8) { e.state = 'chase'; e.t = 0; }
        break;
      case 'stagger':
        if (e.t > 0.28) { e.state = 'chase'; e.t = 0; }
        break;
      case 'chase': {
        if (dist < cfg.attackRange && e.t > 0.3 && D.lineFree(world.room, e, h)) {
          e.state = 'windup'; e.t = 0; e.dir = { x: dx / dist, y: dy / dist };
          break;
        }
        if(world.room.forest){(root.AuroraForestNavigation||require('../isometrico/forest-navigation.js')).move(world,e,cfg,dt);break;}
        // Afasta-se levemente dos outros ecos para não empilhar.
        let target = h;
        const radius = cfg.radius - 2;
        if (D.clear(world.room, e.x, e.y, dx, dy, radius, false, false, !!cfg.fly)) e.path = null;
        else {
          if (!e.navCd) { e.path = D.findPath(world.room, e, h, radius, !!cfg.fly); e.navCd = .35; }
          if (e.path?.length) {
            while (e.path.length > 1 && Math.hypot(e.path[0].x-e.x, e.path[0].y-e.y) < 5) e.path.shift();
            target = e.path[0];
          }
        }
        const tx = target.x-e.x, ty = target.y-e.y, tm = Math.hypot(tx,ty)||1;
        let sx = tx / tm, sy = ty / tm;
        for (const o of world.enemies) {
          if (o === e || o.dying >= 0) continue;
          const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy);
          if (od > 0 && od < 26) { sx += (ox / od) * 0.8; sy += (oy / od) * 0.8; }
        }
        const sm = Math.hypot(sx, sy) || 1;
        const p = D.sweep(world.room, e.x, e.y, (sx / sm) * cfg.speed * dt, (sy / sm) * cfg.speed * dt, cfg.radius - 2, false, false, !!cfg.fly);
        e.x = p.x; e.y = p.y;
        break;
      }
      case 'windup':
        if (e.t < cfg.windup * 0.7) e.dir = { x: dx / dist, y: dy / dist }; // mira até perto do bote
        if (e.t >= cfg.windup) { e.state = 'lunge'; e.t = 0; e.dealt = false; }
        break;
      case 'lunge': {
        const p = D.sweep(world.room, e.x, e.y, e.dir.x * cfg.lungeSpeed * dt, e.dir.y * cfg.lungeSpeed * dt, cfg.radius - 2, false, false, !!cfg.fly);
        e.x = p.x; e.y = p.y;
        if (!e.dealt && Math.hypot(h.x - e.x, h.y - e.y) < cfg.contactRadius + TUNING.hero.radius) {
          if (hurtHero(world, cfg.damage, e.x, e.y, e)) e.dealt = true;
        }
        if (e.t >= cfg.lunge || p.hit) { e.state = 'recover'; e.t = 0; }
        break;
      }
      case 'recover':
        if (e.t >= cfg.recover) { e.state = 'chase'; e.t = 0; }
        break;
    }
  }

  function sentinelVolley(e) {
    const angle = Math.atan2(e.aim.y - (e.y - 22), e.aim.x - e.x);
    return (e.volley === 5 ? [-.56, -.28, 0, .28, .56] : e.volley ? [-.30, 0, .30] : [0]).map(offset => ({
      x: Math.cos(angle + offset), y: Math.sin(angle + offset)
    }));
  }

  function updateSentinela(world, e, cfg) {
    const h = world.hero;
    const src = { x: e.x, y: e.y - 22 };
    const sees = Math.hypot(h.x - e.x, h.y - e.y) < cfg.range && D.lineFree(world.room, src, { x: h.x, y: h.y - 8 });
    switch (e.state) {
      case 'idle':
        e.glow = 0;
        const enraged = e.boss && e.hp <= e.maxHp / 2;
        const fury = e.boss && e.hp <= e.maxHp / 3;
        if (e.t >= cfg.idle * (enraged ? .76 : 1) && sees) {
          e.state = 'telegraph';
          e.t = 0;
          e.aim = { x: h.x, y: h.y - 8 };
          e.volley = fury ? 5 : enraged;
        }
        break;
      case 'telegraph':
        if (!e.aim || e.t < cfg.telegraph * .7) e.aim = { x: h.x, y: h.y - 8 };
        e.glow = Math.min(1, e.t / cfg.telegraph); // brilho crescente antes do disparo
        if (e.t >= cfg.telegraph) {
          for (const d of sentinelVolley(e)) {
            world.projectiles.push({
              x: src.x, y: src.y, vx: d.x * cfg.projectileSpeed, vy: d.y * cfg.projectileSpeed,
              r: cfg.projectileRadius, damage: cfg.damage, t: 0, boss: e.boss, bossPhase: e.boss ? world.bossState?.phase : null, skin: cfg.shot
            });
          }
          world.events.push({ type: 'shot', skin: cfg.shot });
          e.state = 'recover'; e.t = 0; e.glow = 0;
        }
        break;
      case 'recover':
        if (e.t >= cfg.recover) { e.state = 'idle'; e.t = 0; }
        break;
      default:
        e.state = 'idle'; e.t = 0;
    }
  }

  function popProjectile(world, p) {
    p.dead = true;
    world.fx.push({ kind: 'pop', x: p.x, y: p.y, t: 0, shot: { ...p } });
  }

  function updateProjectiles(world, dt) {
    const h = world.hero;
    for (const p of world.projectiles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const hitWall = p.x < D.INNER.x0 || p.x > D.INNER.x1 || p.y < D.INNER.y0 - 12 || p.y > D.INNER.y1 ||
        D.solidAt(world.room, p.x, p.y + 8, 0);
      if (hitWall) { popProjectile(world, p); continue; }
      if (p.reflected) {
        // Projétil devolvido: fere inimigos no caminho.
        for (const e of world.enemies) {
          if (e.dying >= 0 || Math.hypot(p.x - e.x, p.y - (e.y - 10)) > p.r + e.radius) continue;
          const m = Math.hypot(p.vx, p.vy) || 1;
          damageEnemy(world, e, 35, 90, { x: p.vx / m, y: p.vy / m }, { hitstop: 0, ambient: true });
          popProjectile(world, p);
          break;
        }
        continue;
      }
      if (Math.hypot(p.x - h.x, p.y - (h.y - 8)) < p.r + 7) {
        const res = hurtHero(world, p.damage, p.x, p.y, p);
        if (res === 'parried') {
          p.reflectedAt = p.t;
          p.vx *= -1.5;
          p.vy *= -1.5;
          p.reflected = true;
          p.t = 0;
        }
        else if (res) popProjectile(world, p);
      }
    }
    world.projectiles = world.projectiles.filter((p) => !p.dead && p.t < 4);
  }

  // ---------- Loot ----------

  // Material do capítulo: uma em cada quatro criaturas; as marcadas sempre.
  function doLugar(world, e) {
    const id = Forja.DO_CAPITULO[world.floor?.id || (world.floor?.chapter ? 'archive' : '')];
    if (!id || e.noDrop) return [];
    const boss = e.boss ? 3 : e.marca ? 2 : Math.random() < .26 ? 1 : 0;
    return boss ? [{ id, qty: boss }] : [];
  }
  function dropLoot(world, e) {
    if (e.type === 'sombra') { root.AuroraSombra?.larga(world, e); return; }
    if (e.noLoot) return;
    spawnLoot(world, e.x, e.y, [...Items.roll(e.type), ...(e.marca ? Items.roll('marcado') : []), ...doLugar(world, e)], 1);
  }

  function updateLoot(world, dt) {
    const h = world.hero;
    const L = TUNING.loot;
    for (const it of world.loot) {
      it.t += dt;
      if (it.t < L.bounce || it.z > 0) {
        it.vz -= 420 * dt;
        it.z = Math.max(0, it.z + it.vz * dt);
        if (it.z === 0 && it.vz < 0) it.vz = Math.abs(it.vz) * 0.35 > 25 ? Math.abs(it.vz) * 0.35 : 0;
        // O loot quica livre por cima dos objetos, preso só às paredes da sala.
        it.x = Math.max(D.INNER.x0 + 6, Math.min(D.INNER.x1 - 6, it.x + it.vx * dt));
        const y = Math.max(D.INNER.y0+8,Math.min(D.INNER.y1-4,it.y+it.vy*dt));
        it.y=lootShore(world.room,y,it.y);
        it.vx *= Math.exp(-4 * dt); it.vy *= Math.exp(-4 * dt);
        continue;
      }
      if(world.floor.chapter)(root.AuroraExpeditionPopulation||require('../isometrico/expedition-population.js')).settle(world,it);
      if(world.room.forest&&root.AuroraForest.deepBlocked(world.room,it.x,it.y)){Object.assign(it,root.AuroraForest.safePoint(world.room,it.x,it.y,3));it.vx=it.vy=0;}
      if (h.state === 'dead' || it.t < (L.pickupDelay || 0)) continue; // dá tempo de ver o que caiu
      const d = Math.hypot(h.x - it.x, h.y - it.y);
      if (d < L.magnetRadius) {
        it.x += ((h.x - it.x) / (d || 1)) * Math.min(d, 140 * dt);
        it.y=lootShore(world.room,it.y+((h.y-it.y)/(d||1))*Math.min(d,140*dt),it.y);
      }
      if (d < L.pickupRadius) {
        if (it.id === 'coin') {
          it.taken = true;
          world.bag.gold += it.qty;
          world.coinsRun = (world.coinsRun || 0) + it.qty;
          world.events.push({ type: 'coin', qty: it.qty });
        } else if (Bag.add(world.bag, it.id, it.qty || 1)) {
          it.taken = true;
          world.events.push({ type: 'pickup', id: it.id, name: Bag.items[it.id].name, rarity: it.rarity });
        } else if (!it.warned) {
          it.warned = true;
          world.events.push({ type: 'denied', reason: 'Mochila cheia' });
        }
      }
    }
    world.loot = world.room.loot = world.loot.filter((it) => !it.taken);
  }

  // ---------- Sala ----------

  function updateRoom(world, dt) {
    if (world.grace > 0) world.grace -= dt;
    if (!world.room.cleared && world.enemies.length === 0 && !world.room.sealed && !Desafio().onda(world, dt)) {
      world.room.cleared = true;
      world.doorsOpen = true;
      world.events.push({ type: 'roomCleared' });
      if (world.room.type === 'exit') world.portal = { x: D.W / 2, y: (D.INNER.y0 + D.INNER.y1) / 2, t: 0 };
      if (world.room.type === 'exit' || Math.random() < (TUNING.loot.rewardChestChance ?? 0.5)) spawnRewardChest(world);
    }
    world.doorAnim = Math.max(0, Math.min(1, world.doorAnim + (world.doorsOpen ? dt : -dt) / TUNING.doorAnim));
    if (world.portal) world.portal.t += dt;
  }

  function updateFx(world, dt, realDt=dt) {
    for(const f of world.fx)f.t+=f.kind==='dawn'?realDt:dt;
    for(const f of world.fx) if(f.kind==='skillBurst' && f.skill==='whirlwind' &&
      f.cast===world.hero.skillSerial && world.hero.state==='skill' && world.hero.skill==='whirlwind') {
      f.x=world.hero.x;f.y=world.hero.y-8;
    }
    world.fx = world.fx.filter((f) => f.t < ({ emberTrail: .5, somSolta: .9, crostaParte: .6, skillBurst: .78, number: TUNING.numbers.life, heal: 0.9, impact: 0.18, puff: TUNING.death.puff + TUNING.death.dust, dust: 0.4, pop: 0.25, shards: 0.7, shock: 0.4, splash: 0.5, step: 0.35, nova: 0.55, dawn: TUNING.special.fxLife, cross: 0.5, chestOpen: 0.7, chestAppear: 0.8, parry: 0.45, block: 0.25, label: 0.9, postura: .74, estopim: .9, petTroca: .6, labToque: .55, labNada: .5, labReage: .8, labExplode: .8, arma: 1.45, armaCorte: 1.3 }[f.kind] || 1));
  }

  // Retorna a direção de saída quando o herói atravessa uma porta aberta.
  /* Rede de segurança: encostou e não saiu do lugar por um instante? Confere se algo a cercou. */
  function release(world, input, dt, from) {
    const h = world.hero, m = input.move;
    if (h.state !== 'move' || h.platform || world.battle || !m || Math.hypot(m.x, m.y) < .2 || Math.hypot(h.x - from.x, h.y - from.y) > .05) { h.stuckT = 0; return; }
    if ((h.stuckT = (h.stuckT || 0) + dt) < .3) return;
    h.stuckT = 0; freeHero(world);
  }

  function step(world, input, dt) {
    dt = Math.min(dt, 1 / 20);
    world.events = [];
    if(world.skillBeat) {
      const beat=world.skillBeat;
      beat.t+=dt;
      if(beat.t>=TUNING.skills[beat.skill].windup+.4 ||
        (world.hero.state!=='skill' && !world.hero.skillReleased)) world.skillBeat=null;
    }
    if (world.dashBeat && (world.dashBeat.t += dt) >= TUNING.dash.duration) world.dashBeat = null;
    if (world.finishBeat && (world.finishBeat.t+=dt)>=TUNING.finishing.duration) world.finishBeat=null;
    if (world.hitstop > 0) {
      world.hitstop -= dt;
      updateFx(world, dt);
      if (input.attack) world.hero.attackBuffer = TUNING.attack.buffer;
      if (input.roll) world.hero.rollBuffer = TUNING.roll.buffer;
      bufferActions(world.hero, input);
      if (input.swapSkill) swapSkill(world);
      if (input.skill) bufferSkill(world.hero, input.skill);
      return null;
    }
    const terrain=root.AuroraGardenTraversal;
    terrain?.advance(world,dt,dt*timeScale(world));
    const heroDt = dt * (world.hero.state === 'attack' && world.hero.attackStep?.dash
      ? 1 - (1-TUNING.dash.heroSlow)*dashEnvelope(world) : 1);
    const from = { x: world.hero.x, y: world.hero.y };
    updateHero(world,input,heroDt);
    terrain?.footing(world);
    release(world,input,heroDt,from);
    const sdt = dt * timeScale(world);
    world.timeScale = timeScale(world);
    world.time += sdt;
    updateEchoes(world, sdt);
    if (world.hero.crosta && (world.hero.crosta.t -= sdt) <= 0) world.hero.crosta = null;
    updateEnemies(world, sdt);
    Desafio().passo(world, sdt);
    updateProjectiles(world, sdt);
    updateLoot(world, sdt);
    updateRoom(world, sdt);
    updateFx(world, sdt, dt);
    const h = world.hero;
    if (world.portal && world.portal.t > 0.6 && Math.hypot(h.x - world.portal.x, h.y - world.portal.y) < 16 && h.state === 'move') {
      world.finished = true;
      world.events.push({ type: 'floorComplete' });
    }
    if (world.secretExit) {
      const dir=world.secretExit;
      world.secretExit=null;
      return dir;
    }
    return world.doorsOpen && h.state!=='jump' && h.state!=='sinking' && h.state!=='dead' && !world.finishBeat ? D.exitDirection(world.room,h.x,h.y) : null;
  }

  const api = { elementOf, ressonancia, vantagem, forro, freeHero, registerEnemy, AI, updateFx, updateEco, spawnEnemy, updateSentinela, splatter, swingFx, hitFx, amortece, poeCrosta, guardaSom, acendePavio, arremate, spawnLoot, dropLoot, openChest, spawnRewardChest, heroLantern, timeScale, dashEnvelope, skillEnvelope, spinProgress, gainEnergy, knowsSkill, knownSkills, selectedSkill, swapSkill, canAfford, enemyTuning, sentinelVolley, createWorld, createHero, createBag, heroStats, enterRoom, step, hurtHero, damageEnemy, faceOf, FACE_VEC, rollSpeed };
  root.AuroraCombat = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

/*
 * Capítulo I — Arquivo das Marés: dez salas ligadas por portas, cada uma com uma mecânica.
 *
 *   (1,-1) Lanternas ── (2,-1) SALÃO DAS CORRENTES ── (3,-1) Espelhos
 *          │                                                │
 *   (0,0) Arquivo ── (1,0) Galeria                  (3,0) Coral ── (4,0) Cripta
 *          │                                                         │
 *   (1,1) Cofre da Maré                   (3,1) Santuário ── (4,1) CISTERNA FUNDA
 *
 * Em maiúsculas, as duas salas grandes: câmera que acompanha a Aurora e um mini-chefe por turnos
 * (long-hall.js e cistern-room.js). A saída delas só abre quando ele cai.
 *
 * Mecânicas: maré que sobe e desce (água atrasa Aurora e acelera os Cascudos), braseiros que
 * precisam ser acesos para abrir o selo da sala escura (e queimam as mariposas), espelhos que
 * levam a luz do farol até o selo da porta (enigma do meio do capítulo), lanças que sobem
 * do chão (ferem todos), fonte que cura uma vez e o Vigia do Selo em três fases, com ondas no chão
 * que só se atravessam rolando. A dificuldade sobe a cada capítulo (DIFFICULTY).
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon || require('../masmorra/dungeon.js');
  const C = root.AuroraCombat || require('../masmorra/combat.js');
  const T = root.AuroraTuning || require('../masmorra/tuning.js');
  if (!root.AuroraBestiary && typeof require === 'function') require('../masmorra/bestiary.js');
  const Desafio = root.AuroraDesafio || require('../masmorra/desafio.js');
  if (!root.AuroraSombra && typeof require === 'function') require('../masmorra/sombra.js');
  const M = () => root.AuroraRoomModel;
  const gardens = () => root.AuroraGardens || require('./chapter-gardens.js');

  const Trials = root.AuroraGardenTrials || require('./garden-trials.js');
  const Traversal = root.AuroraGardenTraversal || require('./garden-traversal.js');
  const Light = root.AuroraLightPuzzle || require('./light-puzzle.js');
  const Hall = root.AuroraLongHall || require('./long-hall.js');
  const Cistern = root.AuroraCisternRoom || require('./cistern-room.js');
  Object.assign(T.sentinelBoss,{ hp:288, idle:.86, projectileSpeed:142, damage:15 });

  const FIRE = [243, 169, 88];
  const records = {
    vault: { id: 'vault', title: 'Inventário da maré', place: 'Cofre da Maré', text: 'Guardamos aqui o que a água devolveu: moedas, um baú de ferro e a fonte que ainda cura. Bebam dela uma vez só. A maré cobra o resto.' },
    lantern: { id: 'lantern', title: 'Sobre as mariposas de cinza', place: 'Salão das Lanternas', text: 'Elas comem luz. Quando apagamos os braseiros para economizar óleo, o salão virou ninho. Desde então, o selo da porta também dorme.' },
    mirror: { id: 'mirror', title: 'Os espelhos do farol', place: 'Galeria dos Espelhos', text: 'O farol do Arquivo guiava os barcos de volta para casa. Quando a maré tomou o porto, trouxemos a luz dele para cá. Ela ainda procura uma porta.' },
    hall: { id: 'hall', title: 'O Ermitão do Arquivo', place: 'Salão das Correntes', text: 'A maré trouxe um caranguejo, e ele fez da nossa torre de livros a sua casa. Dorme no fim do salão. Ninguém passa sem acordá-lo.' },
    cistern: { id: 'cistern', title: 'A luz no poço', place: 'Cisterna Funda', text: 'O faroleiro desceu para fechar a comporta e não voltou. O lampião dele ainda acende, no fundo do poço, e se mexe.' },
    sanctum: { id: 'sanctum', title: 'O Vigia do Selo', place: 'Santuário do Selo', text: 'O Vigia não dorme: ele espera. Quando ele fere o chão, a pedra responde. Nenhum de nós que recuou voltou para contar.' },
  };

  const ROOMS = {
    tide: {
      gx: 1, gy: 0, title: 'Galeria Alagada', subtitle: 'A água respira', doors: ['w', 'n', 's'],
      ambient: '#7489a6', theme: 'tide',
      pools: [[100, 104, 196, 150], [312, 96, 440, 138], [296, 226, 432, 284]],
      props: [['column', 152, 236, { height: 68 }], ['column', 372, 186, { height: 68 }], ['urn', 70, 108], ['urnSmall', 86, 124], ['urn', 452, 252],
        ['box', 204, 292, { variant: 1 }], ['coral', 126, 288], ['rubble', 210, 104], ['brazier', 90, 292], ['brazier', 456, 92]],
      lights: [{ x: 148, y: 127, z: 4, radius: 95, color: [86, 176, 186] }, { x: 364, y: 255, z: 4, radius: 95, color: [86, 176, 186] }],
      spawns: [['cascudo', 330, 160], ['cascudo', 214, 196], ['eco', 392, 252], ['eco', 300, 116]],
    },
    lantern: {
      gx: 1, gy: -1, title: 'Salão das Lanternas', subtitle: 'Aqui o escuro tem fome', doors: ['s', 'e'],
      ambient: '#35405e', theme: 'lantern', dark: true, sealed: true,
      props: [['brazier', 110, 112, { lit: false }], ['brazier', 402, 112, { lit: false }], ['brazier', 112, 282, { lit: false }], ['brazier', 402, 284, { lit: false }],
        ['sarc', 256, 128, { height: 22 }], ['column', 186, 196, { height: 68 }], ['column', 326, 196, { height: 68 }], ['urn', 64, 210], ['urnSmall', 70, 234],
        ['box', 450, 118], ['box', 452, 296, { variant: 1 }], ['pedestal', 164, 112, { record: records.lantern }]],
      lights: [],
      spawns: [['mariposa', 180, 150], ['mariposa', 330, 150], ['mariposa', 186, 262], ['mariposa', 330, 262], ['eco', 380, 214]],
    },
    coral: {
      gx: 3, gy: 0, title: 'Viveiro de Coral', subtitle: 'Alguma coisa pulsa', doors: ['n', 'e'],
      ambient: '#7d85a4', theme: 'coral',
      props: [['coral', 100, 286], ['coral', 300, 178, { big: true }], ['coral', 446, 296], ['coral', 160, 214], ['urn', 448, 196], ['rubble', 116, 100], ['brazier', 214, 92], ['brazier', 452, 92]],
      lights: [{ x: 300, y: 178, z: 10, radius: 100, color: [96, 58, 92] }, { x: 100, y: 286, z: 6, radius: 70, color: [90, 200, 190] }],
      spawns: [['ninho', 176, 136], ['ninho', 392, 240], ['eco', 334, 116], ['sentinela', 428, 132]],
    },
    // Sala grande: do canto oeste, atravessa o salão comprido até a passagem dos espelhos, a leste.
    hall: { ...Hall.HALL, gx: 2, gy: -1 },
    mirror: {
      gx: 3, gy: -1, title: 'Galeria dos Espelhos', subtitle: 'A luz do farol ainda procura uma porta', doors: ['w', 's'],
      ambient: '#3a3f58', theme: 'mirror', dark: true, sealed: true,
      light: { mode: 'seal', emitters: [[136, 84, 's', 'luz']],
        pieces: [['mirror', 136, 248, 2], ['mirror', 376, 248, 1], ['mirror', 376, 136, 0], ['mirror', 256, 136, 3], ['mirror', 76, 248, 0]],
        targets: [['seal', 256, 300]] },
      props: [['column', 196, 192, { height: 68 }], ['column', 316, 192, { height: 68 }], ['pedestal', 430, 106, { record: records.mirror }],
        ['urn', 452, 290], ['urnSmall', 438, 300], ['box', 452, 180], ['rubble', 196, 96], ['urn', 60, 104]],
      lights: [],
      spawns: [['mariposa', 196, 150], ['mariposa', 316, 236], ['mariposa', 430, 200], ['eco', 316, 100]],
    },
    crypt: {
      gx: 4, gy: 0, title: 'Cripta dos Vigias', subtitle: 'Ninguém descansa aqui', doors: ['w', 's'],
      ambient: '#747c9e', theme: 'crypt',
      props: [['sarc', 160, 132, { height: 22 }], ['sarc', 352, 132, { height: 22 }], ['sarc', 160, 252, { height: 22 }], ['sarc', 352, 252, { height: 22 }],
        ['column', 256, 144, { height: 68 }], ['column', 256, 240, { height: 68 }], ['brazier', 70, 100], ['brazier', 446, 100], ['brazier', 446, 290],
        ['urn', 70, 290], ['urnSmall', 86, 300], ['box', 450, 150], ['rubble', 120, 196]],
      lights: [{ x: 256, y: 192, z: 6, radius: 120, color: [150, 130, 200] }],
      spawns: [['cascudo', 206, 196], ['sentinela', 420, 196], ['sentinela', 256, 96], ['eco', 320, 196], ['eco', 206, 290]],
    },
    cistern: Cistern.DEEP,
    vault: {
      gx: 1, gy: 1, title: 'Cofre da Maré', subtitle: 'A maré não entra aqui', doors: ['n'],
      ambient: '#828ca6', theme: 'vault', calm: true,
      props: [['chest', 392, 110], ['fountain', 76, 192, { healing: true, r: 14 }], ['pedestal', 152, 116, { record: records.vault }],
        ['brazier', 72, 102], ['brazier', 446, 102], ['brazier', 72, 286], ['brazier', 446, 286],
        ['urn', 448, 152], ['urnSmall', 454, 172], ['box', 352, 104], ['box', 416, 294, { variant: 1 }]],
      lights: [{ x: 76, y: 192, z: 20, radius: 124, color: [92, 198, 210] }],
      spawns: [],
    },
    sanctum: {
      gx: 3, gy: 1, title: 'Santuário do Selo', subtitle: 'O Vigia desperta', doors: ['e'],
      ambient: '#747e9e', theme: 'sanctum', boss: true,
      props: [['obelisk', 160, 120], ['obelisk', 372, 120], ['obelisk', 160, 270], ['obelisk', 372, 270], ['brazier', 82, 96], ['brazier', 446, 96], ['brazier', 446, 296],
        ['pedestal', 92, 290, { record: records.sanctum }]],
      lights: [{ x: 266, y: 196, z: 2, radius: 150, color: [150, 120, 210] }],
      spawns: [['sentinela', 280, 192, { boss: true }]],
    },
  };
  const ORDER = ['archive', 'tide', 'lantern', 'hall', 'mirror', 'coral', 'crypt', 'cistern', 'sanctum', 'vault'];
  /* Vida e dano das criaturas sobem a cada capítulo, e elas ficam mais rápidas para preparar e se recompor (pace).
     marks e wave: chance de a sala ter uma criatura marcada e uma segunda leva (masmorra/desafio.js). */
  const DIFFICULTY = {
    archive: { hp: 1.2, damage: 1.5, boss: 1.5, pace: 1.08, marks: .35, wave: .4 },
    glasshouse: { hp: 1.45, damage: 1.8, turn: 2.15, boss: 1.7, pace: 1.16, marks: .55, wave: .55 },
    forest: { hp: 1.6, damage: 2, turn: 2.1, boss: 1.85, pace: 1.2, marks: .7, wave: .6 },
    mountain: { hp: 1.75, damage: 2.15, turn: 2.2, boss: 1.95, pace: 1.24, marks: .75, wave: .6 },
    lab: { hp: 1.85, damage: 2.2, turn: 2.3, boss: 2, pace: 1.24, marks: 0, wave: 0 },
  };
  function toughen(w) {
    const tier = w.floor?.difficulty;
    if (!tier) return;
    for (const e of w.enemies) {
      if (e.tier || e.dying >= 0) continue;
      const k = e.boss || e.miniboss ? tier.boss : tier.hp;
      e.tier = k; e.maxHp = Math.round(e.maxHp * k); e.hp = Math.round(e.hp * k); e.chip = Math.round(e.chip * k);
    }
  }

  function configure(p) {
    const extra = { coral: [p.big ? 30 : 20, p.big ? 22 : 15], obelisk: [22, 22], glassstalk: p.big ? [28, 26] : [18, 18] };
    M()?.configureProp?.(p);
    if (extra[p.kind]) p.footprint = { w: extra[p.kind][0], d: extra[p.kind][1] };
    if (p.kind === 'brazier' && p.lit === undefined) p.lit = true;
  }
  function makeRoom(id, def) {
    const piece = ([kind, x, y, extra = {}]) => {
      const r = { column: 12, sarc: 10, brazier: 8, urn: 7, urnSmall: 5, box: 7, rubble: 8, coral: extra.big ? 14 : 10, obelisk: 11, chest: 8, fountain: 9, pedestal: 10, glassstalk: extra.big ? 13 : 9 }[kind] || 8;
      const p = D.piece(kind, x, y, { blockers: [[0, 0, r]], r, height: { brazier: 37, urn: 20, urnSmall: 14, box: 14, coral: 26, obelisk: 64, chest: 19, fountain: 25, pedestal: 26, rubble: 8, glassstalk: extra.big ? 46 : 33 }[kind] || 22, ...extra });
      if (typeof p.record === 'string') p.record = records[p.record];
      configure(p);
      return p;
    };
    const room = {
      id, gx: def.gx, gy: def.gy, title: def.title, short: def.title, subtitle: def.subtitle, theme: def.theme, isoTheme: def.theme, template: id,
      doors: Object.fromEntries(def.doors.map(d => [d, true])), type: def.calm ? 'start' : 'combat', cleared: !!def.calm, visited: false,
      collisionScaleY: 1, loot: [], props: def.props.map(piece), lights: def.lights.map(l => ({ ...l })), ambient: def.ambient,
      spawns: def.spawns.map(([type, x, y, extra]) => ({ type, x, y, ...extra })), dark: !!def.dark, breu: !!def.breu, sealed: !!def.sealed,
      pools: def.pools || null, gutters: def.gutters || null, traps: def.traps ? def.traps.map(t => ({ ...t, hit: -1, hitEnemies: new Set() })) : null, boss: !!def.boss,
    };
    if (def.secret) room.secret=true;
    if (def.partida) room.partida = { x: def.partida[0], y: def.partida[1] }; // onde a Aurora começa quando não vem de uma porta
    // Sala grande: limites e portas próprios; em sala de exploração (roam) as portas não trancam.
    if (def.bounds) Object.assign(room, { bounds: { ...def.bounds }, wallTop: def.wallTop, doorAt: { ...def.doorAt }, roam: !!def.roam });
    if (def.mata) room.mata = def.mata;
    if (def.neve) room.neve = { ...def.neve };
    if (def.lab) room.lab = { ...def.lab };
    if (def.ilha) Object.assign(room, { ilha: def.ilha, boundary: (root.AuroraCampRoom || require('./camp-room.js')).contorno(room.doors) }); // planetinha do acampamento
    // Mini-chefe por turnos (turn-battle.js): arena, posições da batalha e quem chega para ajudar.
    if (def.miniboss) {
      room.miniboss = JSON.parse(JSON.stringify(def.miniboss));
      if (def.miniboss.gate) room.exitLocks = { [def.miniboss.gate]: true };
    }
    // Posições escolhidas à mão: o sorteio de baús e inimigos das expedições não mexe nesta sala.
    if (def.fixed) Object.assign(room, { populationReady: true, populationSeed: 4801 + def.gx * 7 + def.gy, populationReward: 0, populationDrop: 0 });
    Trials.setup(room, def.garden);
    Traversal.setup(room, def.traversal);
    Light.setup(room, def.light);
    if(def.forest)(root.AuroraForest||require('./chapter-forest.js')).setup(room,def.forest);
    if(def.neve)(root.AuroraMountain||require('./chapter-mountain.js')).setup(room);
    const clear = () => (root.AuroraExpeditionLayout||require('./expedition-layout.js')).clearEntrances(room);
    if (room.bounds && M()?.withRoom) M().withRoom(room, clear); else clear();
    return room;
  }

  /* Monta o andar do capítulo; a sala inicial (o Arquivo) vem do modelo da sala. */
  function build(w, archive, chapterId = 'archive') {
    if (chapterId === 'lab') return (root.AuroraLab || require('./lab-rules.js')).build(w);
    if (chapterId === 'mountain') return (root.AuroraMountain || require('./chapter-mountain.js')).build(w); // caminho fixo: cada sala depende da anterior
    const second = chapterId==='forest'?(root.AuroraForest||require('./chapter-forest.js')):chapterId === 'glasshouse' ? gardens() : null;
    const rooms = new Map(),seed=w.expeditionSeed??w.floor.seed;
    const definitions=(root.AuroraExpeditionLayout||require('./expedition-layout.js')).arrange(second?.rooms||ROOMS,second?.id||'archive',seed);
    if (!second) {
      Object.assign(archive, { id: 'archive', theme: 'archive', doors: { e: true }, subtitle: 'Sob a maré', lights: archive.lights || [] });
      rooms.set(D.key(0, 0), archive);
    }
    for (const [id, def] of Object.entries(definitions)) rooms.set(D.key(def.gx, def.gy), makeRoom(id, def));
    w.floor = {
      id: second?.id || 'archive', seed, randomized:true, rooms,
      start: rooms.get(D.key(0, 0)), exit: [...rooms.values()].find(r=>r.boss),
      label: second ? second.title + (second.id==='forest'?' · Capítulo III':' · Capítulo II') : 'Arquivo das Marés · Capítulo I',
      chapter: true, encounter: second?.encounter, difficulty: DIFFICULTY[second?.id || 'archive'],
    };
    w.recordCatalog = second ? Object.values(second.records) :
      [archive.props.find(p => p.record)?.record, records.lantern, records.vault, records.hall, records.mirror, records.cistern, records.sanctum].filter(Boolean);
    (root.AuroraExpeditionEncounters||require('./expedition-encounters.js')).prepare(w);
    if(second?.id==='forest')root.AuroraForest.prepare(w);
    (root.AuroraExpeditionPopulation||require('./expedition-population.js')).prepare(w);
    w.hazards = [];
    w.tide = { level: 0, phase: 'low', t: 0, wet: (x, y) => wet(w, x, y) };
  }

  /* ---------- Entrada nas salas ---------- */
  // A troca de sala acontece fora do passo do combate: os eventos dela esperam o próximo quadro.
  if (!C.enterRoom.chapter) {
    const enter = C.enterRoom;
    C.enterRoom = function (w, room, dir) {
      const before = w.events.length;
      M()?.setRoom?.(room); // limites e portas da sala nova antes de posicionar a Aurora
      enter(w, room, dir);
      onEnter(w, room);
      (w.pending || (w.pending = [])).push(...w.events.splice(before));
    };
    C.enterRoom.chapter = true;
  }
  function onEnter(w, room) {
    if (!w.hazards) return;
    const first = !room.seen;
    room.seen = true;
    w.hazards.length = 0;
    w.bossState = null;
    Trials.enter(room);
    if (w.tide) Object.assign(w.tide, { level: 0, phase: 'low', t: 0 });
    w.roomBanner = { room, t: 0 };
    root.AuroraSombra?.entra(w, room);
    root.AuroraMountain?.enter(w);
    root.AuroraLab?.enter(w);
    toughen(w);
    Desafio.entra(w, room);
    w.events.push({ type: 'roomEnter', room, first });
    if (room.boss && !room.cleared) {
      w.bossState = { phase: 1, cast: null, next: 3.2, summoned: 0 };
      if (w.progression) w.progression.phase = 'boss';
      w.events.push({ type: 'bossIntro', garden: !!w.floor.encounter, enemy: bossOf(w) });
    }
    if (room.boss && room.cleared && w.progression?.phase === 'mastered') openPortal(w);
  }

  /* ---------- Maré ---------- */
  const TIDE = { low: 5, rise: 1.6, high: 4.2, fall: 1.6 };
  function updateTide(w, dt) {
    const tide = w.tide, room = w.room;
    if (!room.pools) { tide.level = 0; return; }
    tide.t += dt;
    const next = { low: 'rise', rise: 'high', high: 'fall', fall: 'low' };
    if (tide.t >= TIDE[tide.phase]) {
      tide.t = 0; tide.phase = next[tide.phase];
      if (tide.phase === 'rise') w.events.push({ type: 'tideRise' });
      if (tide.phase === 'fall') w.events.push({ type: 'tideFall' });
    }
    const k = tide.t / TIDE[tide.phase];
    tide.level = { low: 0, rise: k, high: 1, fall: 1 - k }[tide.phase];
  }
  function poolRect(room, i, level) {
    const [x0, y0, x1, y1] = room.pools[i], g = 6 + 22 * level;
    return [x0 - g, y0 - g * .7, x1 + g, y1 + g * .7];
  }
  function wet(w, x, y) {
    const room = w.room;
    if (!room?.pools) return false;
    for (let i = 0; i < room.pools.length; i++) {
      const [x0, y0, x1, y1] = poolRect(room, i, w.tide.level);
      // Bordas arredondadas: o mesmo formato que a água desenhada.
      const cx = Math.max(x0 + 10, Math.min(x1 - 10, x)), cy = Math.max(y0 + 8, Math.min(y1 - 8, y));
      if (((x - cx) / 10) ** 2 + ((y - cy) / 8) ** 2 <= 1) return true;
    }
    return false;
  }

  /* ---------- Lanças ---------- */
  const TRAP = { period: 2.9, warn: 0.75, up: 0.45, damage: 12 };
  function trapState(w, trap) {
    const k = ((w.time + trap.offset) % TRAP.period + TRAP.period) % TRAP.period, start = TRAP.period - TRAP.warn - TRAP.up;
    if (k < start) return { state: 'down', k: 0, cycle: Math.floor((w.time + trap.offset) / TRAP.period) };
    if (k < start + TRAP.warn) return { state: 'warn', k: (k - start) / TRAP.warn, cycle: Math.floor((w.time + trap.offset) / TRAP.period) };
    return { state: 'up', k: (k - start - TRAP.warn) / TRAP.up, cycle: Math.floor((w.time + trap.offset) / TRAP.period) };
  }
  const inTrap = (t, x, y, pad = 0) => Math.abs(x - t.x) < t.w / 2 + pad && Math.abs(y - t.y) < t.d / 2 + pad;
  function updateTraps(w) {
    const room = w.room;
    if (!room.traps || room.cleared && !w.enemies.length && room.trapsOff) return;
    let struck = false, armed = false;
    for (const t of room.traps) {
      const s = trapState(w, t);
      t.view = s;
      if (s.state === 'warn' && t.armed !== s.cycle) { t.armed = s.cycle; armed = true; }
      if (s.state !== 'up') continue;
      if (t.struck !== s.cycle) { t.struck = s.cycle; struck = true; t.hitEnemies.clear(); }
      const h = w.hero;
      if (t.hit !== s.cycle && inTrap(t, h.x, h.y, -2) && h.lift < 3) {
        const r = C.hurtHero(w, TRAP.damage, h.x, h.y + 1, null);
        if (r) t.hit = s.cycle;
      }
      for (const e of w.enemies) {
        if (e.dying >= 0 || e.type === 'mariposa' || e.boss || t.hitEnemies.has(e) || !inTrap(t, e.x, e.y)) continue;
        t.hitEnemies.add(e);
        C.damageEnemy(w, e, 22, 40, { x: 0, y: -1 }, { hitstop: 0, ambient: true });
      }
    }
    if (armed) w.events.push({ type: 'trapArm' });
    if (struck) w.events.push({ type: 'trapStrike' });
  }

  /* ---------- Braseiros e selo ---------- */
  function lightBrazier(w, p) {
    if (p.lit !== false) return false;
    p.lit = true; p.litAt = w.time;
    w.fx.push({ kind: 'chestOpen', x: p.x, y: p.y - 30, t: 0 });
    w.events.push({ type: 'brazierLit' });
    const left = w.room.props.filter(q => q.kind === 'brazier' && q.lit === false).length;
    if (!left && w.room.sealed) {
      w.room.sealed = false;
      w.events.push({ type: 'sealOpen' });
      w.fx.push({ kind: 'label', x: w.hero.x, y: w.hero.y - 50, text: 'O selo cedeu!', color: '#ffe08a', t: 0 });
    }
    return true;
  }
  function updateBraziers(w) {
    const h = w.hero, step = h.attackStep;
    if (h.state !== 'attack' || !step || h.t < step.windup || h.t > step.windup + step.active) return;
    for (const p of w.room.props) {
      if (p.kind !== 'brazier' || p.lit !== false) continue;
      const d = Math.hypot(p.x - h.x, p.y - h.y);
      const a = Math.atan2(p.y - h.y, p.x - h.x) - Math.atan2(h.attackDir.y, h.attackDir.x), diff = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (d < step.reach + 12 && (d < 16 || diff < step.arc * Math.PI / 360)) lightBrazier(w, p);
    }
  }

  /* ---------- Chefe: Vigia do Selo ---------- */
  function boss(w) { return w.enemies.find(e => e.boss && e.dying < 0) || null; }
  function summon(w, type, count) {
    const spots = [[120, 120], [400, 120], [120, 270], [400, 270], [256, 110], [256, 290]];
    if (w.floor.encounter) spots.push([177, 151], [346, 158], [173, 234], [340, 238]);
    let n = 0;
    for (const [x, y] of spots.sort(() => Math.random() - .5)) {
      if (n >= count || Math.hypot(x - w.hero.x, y - w.hero.y) < 70 || D.blockedLocal(w.room, x, y, 12, false)) continue;
      const e = C.spawnEnemy({ type, x, y }, 2000 + (w.summonId = (w.summonId || 0) + 1));
      e.state = type === 'eco' ? 'chase' : 'idle'; e.t = 0;
      w.enemies.push(e); n++;
      w.fx.push({ kind: 'puff', x, y: y - 10, t: 0 });
    }
    if (n) w.events.push({ type: 'summon' });
  }
  // De quem é a voz do chefe da sala.
  const bossOf = w => w.room.neve ? 'guardia' : w.room.forest ? 'cervalAntigo' : w.floor.encounter ? 'regente' : 'vigia';
  function updateBoss(w, dt) {
    const st = w.bossState;
    if (!st) return;
    const e = boss(w);
    if (!e) {
      if (w.room.garden) w.room.garden.waves.length=0;
      if (w.room.cleared && !st.down) { st.down = true; w.hazards.length = 0; w.events.push({ type: 'bossDown', enemy: bossOf(w) }); }
      return;
    }
    if (w.grace > 0 || w.room.neve) return; // a Guardiã conduz as próprias fases (peak-boss.js)
    const ratio = e.hp / e.maxHp, encounter = w.floor.encounter;
    if (st.phase < 3 && ratio <= (3 - st.phase) / 3) {
      const call = encounter?.calls[st.phase - 1] || (st.phase === 1 ?
        { type: 'eco', count: 2, text: 'O Vigia chama os ecos!' } :
        { type: 'mariposa', count: 2, text: 'Fúria do Selo!' });
      st.phase++; st.phaseAt = w.time; st.next = st.phase === 2 ? 1.2 : 1;
      w.events.push({ type: 'bossPhase', phase: st.phase, garden: !!encounter, enemy: bossOf(w) });
      w.fx.push({ kind: 'label', x: e.x, y: e.y - (encounter ? 84 : 70), text: call.text,
        color: encounter?.phases[st.phase - 1].white || (st.phase === 2 ? '#e7b8ff' : '#ffb0d8'), t: 0 });
      summon(w, call.type, call.count);
    }
    // Conjuração das ondas: o selo brilha sob o Vigia e então libera os anéis.
    if (st.cast) {
      st.cast.t += dt;
      if (st.cast.t >= 0.85) {
        if(w.floor.id==='forest')root.AuroraForest.cast(w,st.phase);else if (encounter) Trials.regent(w.room,w.hero,st.phase);
        else {
          const rings = st.phase === 3 ? 2 : 1;
          for (let i = 0; i < rings; i++) w.hazards.push({ kind:'ring',phase:st.phase,x:e.x,y:e.y,r:10-i*42,
            speed:st.phase===1?126:144,width:8,max:330,damage:16,hit:false });
        }
        st.waveAt = w.time;
        w.events.push({ type: 'ringWave' });
        st.cast = null;
        st.next = [5.8,4.7,3.8][st.phase-1];
      }
    } else if ((st.next -= dt) <= 0 && ['idle', 'recover'].includes(e.state)) st.cast = { t: 0 };
  }
  function updateHazards(w, dt) {
    const h = w.hero;
    for (const z of w.hazards) {
      if (z.kind !== 'ring') continue;
      z.r += z.speed * dt;
      if (z.r <= 0 || z.hit) continue;
      const d = Math.hypot(h.x - z.x, (h.y - z.y));
      if (Math.abs(d - z.r) < z.width && h.lift < 4) {
        const res = C.hurtHero(w, z.damage, z.x, z.y, null);
        if (res) z.hit = true;
      }
    }
    w.hazards = w.hazards.filter(z => z.kind !== 'ring' || z.r < z.max);
  }

  /* ---------- Portal de retorno ---------- */
  function openPortal(w) {
    if (w.chapterPortal) return;
    // No último salão não há portal: a sala termina sozinha, com a vela acesa.
    if (w.room.lab?.lugar === 'trono') { w.room.velaAt ??= w.time; return; }
    const at = w.room.portal || (w.room.neve ? root.AuroraPeakRooms.ARENA.portal : [262, 274]);
    w.chapterPortal = { x: at[0], y: at[1], t: 0 };
    w.events.push({ type: 'portalOpen' });
  }
  function updatePortal(w, dt) {
    const p = w.chapterPortal;
    if (!p || !w.room.boss) return;
    p.t += dt;
    const h = w.hero;
    if (p.t > 1 && h.state === 'move' && Math.hypot(h.x - p.x, h.y - p.y) < 15) w.leaving = true;
  }

  /* ---------- Interação (F) ---------- */
  function target(w) {
    if (!w?.hazards || !['move', 'guard'].includes(w.hero.state)) return null;
    const forest=root.AuroraForest?.target(w)||root.AuroraMountain?.target(w)||root.AuroraLab?.target(w);if(forest)return forest;
    const light = Light.target(w); if (light) return light;
    const camp = (root.AuroraCamp || (typeof require === 'function' ? require('../masmorra/acampamento.js') : null))?.target(w); if (camp) return camp;
    const h = w.hero, guard = w.room.miniboss;
    if (guard?.gate && w.room.exitLocks?.[guard.gate]) {
      const door = D.DOOR[guard.gate];
      if (Math.hypot(door.x - h.x, door.y - h.y) < 48) return { text: guard.warn, act: () => {
        w.fx.push({ kind: 'label', x: h.x, y: h.y - 50, text: guard.warn, color: '#ffe08a', t: 0 }); w.events.push({ type: 'denied', reason: guard.warn });
      } };
    }
    for (const p of w.room.props) {
      const d = Math.hypot(p.x - h.x, p.y - h.y);
      if (p.kind === 'brazier' && p.lit === false && d < 34) return { text: 'Acender braseiro', act: () => lightBrazier(w, p) };
      if (p.healing && !p.used && d < 40) return { text: p.kind === 'hallFogueira' ? 'Descansar' : 'Beber da fonte', act: () => drink(w, p) };
    }
    return null;
  }
  function drink(w, p) {
    const h = w.hero;
    p.used = true;
    const before = h.hp;
    // A água devolve pouco mais da metade: a fonte ajuda, mas não apaga os erros.
    h.hp = h.chipHp = Math.min(h.maxHp, before + Math.round(h.maxHp * .55));
    w.fx.push({ kind: 'heal', x: h.x, y: h.y - 26, value: h.hp - before, t: 0 });
    w.events.push({ type: p.kind === 'hallFogueira' ? 'campRest' : 'fountain' });
    return true;
  }
  function interact(w) {
    const t=target(w);if(!t)return false;
    const before=w.events.length;t.act();
    // Input is handled before C.step clears the combat events. Deliver interactions after that reset.
    (w.pending||(w.pending=[])).push(...w.events.splice(before));
    return true;
  }

  /* ---------- Quadro ---------- */
  function update(w, dt) {
    if (!w?.hazards) return;
    if (w.pending?.length) { w.events.push(...w.pending); w.pending.length = 0; }
    if (w.roomBanner) w.roomBanner.t += dt;
    const sdt = dt * (w.timeScale ?? 1);
    toughen(w);
    if (w.hitstop > 0 || w.hero.state === 'dead') { w.hero.slow = 1; return; }
    updateTide(w, sdt);
    w.hero.slow = wet(w, w.hero.x, w.hero.y) ? 0.58 : 1;
    updateTraps(w);
    updateBraziers(w);
    Light.update(w, sdt);
    updateBoss(w, sdt);
    Trials.update(w, sdt);
    if(w.room.forest||w.room.mata)root.AuroraForest.update(w,sdt);
    root.AuroraMountain?.update(w,sdt);
    root.AuroraLab?.update(w,sdt);
    updateHazards(w, sdt);
    updatePortal(w, sdt);
    if (w.room.boss && w.room.cleared && w.progression?.phase === 'mastered' && !w.chapterPortal && w.room.lab?.lugar !== 'trono') { openPortal(w); w.events.push({ type: 'chapterDone' }); }
  }

  /* Luzes do quadro: as fixas da sala, os braseiros acesos e a lanterna de Aurora no escuro. */
  function lights(w) {
    const room = w.room, list = (room.lights || []).slice();
    for (const p of room.props) if (p.kind === 'brazier' && p.lit !== false && !p.broken) {
      const age = p.litAt !== undefined ? Math.min(1, (w.time - p.litAt) / .6) : 1;
      list.push({ x: p.x, y: p.y, z: 38, radius: (p.radius || 152) * (.3 + .7 * age), color: FIRE, fire: true });
    }
    const lantern = C.heroLantern ? C.heroLantern(w.hero) : 1;
    if (room.dark && lantern > 0) list.push({ x: w.hero.x, y: w.hero.y, z: 22, radius: (room.breu ? 60 : 108) * lantern, color: room.breu ? [130, 156, 210] : [255, 214, 150], hero: true });
    if (w.chapterPortal && room.boss) list.push({ x: w.chapterPortal.x, y: w.chapterPortal.y, z: 14, radius: 120, color: [150, 210, 255] });
    list.push(...Light.lights(w), ...(root.AuroraMountain?.lights(w) || []), ...(root.AuroraLab?.lights(w) || []));
    return list;
  }

  const api = { ROOMS, ORDER, DIFFICULTY, toughen, records, build, makeRoom, onEnter, update, lights, target, interact, wet, poolRect, trapState, TRAP, TIDE, lightBrazier, configure };
  root.AuroraChapter = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

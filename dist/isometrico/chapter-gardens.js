/* Capítulo II — Jardins de Vidro: composição, criaturas e recompensas. */
(function (root) {
  'use strict';
  const C = root.AuroraCombat || require('../masmorra/combat.js');
  const D = root.AuroraDungeon || require('../masmorra/dungeon.js');
  const T = root.AuroraTuning || require('../masmorra/tuning.js');
  const Items = root.AuroraItems || require('../masmorra/items.js');
  const id = 'glasshouse';
  const title = 'Jardins de Vidro';
  const guardian = 'Regente das Raízes';
  const records = {
    border: { id: 'glass-border', title: 'Plantas voltadas para a luz', place: 'Limiar da Estufa',
      text: 'Quando o selo se abriu, todas as folhas se voltaram para leste. No vidro, por um instante, vi a janela de uma cidade que nunca visitei.',
      tip: 'A Esporeira finca os pés antes de disparar. Use os canteiros para cortar a linha de tiro.' },
    refuge: { id: 'glass-refuge', title: 'A última colheita', place: 'Horto do Orvalho',
      text: 'Deixei minha lança no horto. Costumava podar as trepadeiras com ela. Hoje elas se esticam na direção de quem passa.',
      tip: 'O baú guarda a Lança de Espinho. A fonte restaura toda a vida uma vez.' },
    heart: { id: 'glass-heart', title: 'O coração da estufa', place: 'Coração da Estufa',
      text: 'O Regente devia proteger as sementes. Agora, até as raízes se curvam quando ele chama. Ainda ouço as placas de vidro batendo no escuro.',
      tip: 'Role através dos pulsos do chão. Quando o coração do Regente abrir, procure a abertura entre os disparos.' },
  };

  const rooms = {
    threshold: {
      gx: 0, gy: 0, title: 'Limiar da Estufa', subtitle: 'Siga as luzes do jardim a leste',
      doors: ['e'], calm: true, theme: 'glass', ambient: '#afc8bb',
      props: [['pedestal', 124, 126, { record: records.border }], ['glassstalk', 208, 112, { big: true }],
        ['glassstalk', 378, 134], ['glassstalk', 106, 263], ['urn', 359, 257], ['brazier', 438, 265], ['brazier', 84, 94]],
      lights: [{ x: 208, y: 112, z: 17, radius: 141, color: [130, 237, 186] }],
      spawns: [],
    },
    trellis: {
      gx: 1, gy: 0, title: 'Pátio das Trepadeiras', subtitle: 'Ao norte fica o Horto; a leste, o corredor',
      doors: ['w', 'n', 'e'], theme: 'trellis', ambient: '#a8bbc2',
      props: [['glassstalk', 161, 186, { big: true }], ['glassstalk', 336, 221, { big: true }],
        ['glassstalk', 86, 265], ['glassstalk', 401, 120], ['brazier', 85, 96], ['brazier', 445, 277], ['urnSmall', 438, 112]],
      lights: [{ x: 156, y: 183, z: 19, radius: 116, color: [103, 219, 167] }, { x: 405, y: 120, z: 14, radius: 103, color: [236, 131, 178] }],
      spawns: [['espinheiro', 220, 135], ['espinheiro', 357, 261], ['esporeira', 379, 161]],
    },
    dew: {
      gx: 1, gy: -1, title: 'Horto do Orvalho', subtitle: 'Refúgio · a fonte cura uma vez',
      doors: ['s'], calm: true, theme: 'dew', ambient: '#b6c5be',
      props: [['fountain', 162, 151, { healing: true }], ['pedestal', 104, 226, { record: records.refuge }],
        ['chest', 366, 212, { lootTable: 'dewChest' }], ['glassstalk', 100, 117], ['glassstalk', 396, 128, { big: true }],
        ['glassstalk', 390, 271], ['brazier', 92, 285], ['brazier', 450, 112]],
      lights: [{ x: 162, y: 151, z: 18, radius: 118, color: [145, 225, 217] }],
      spawns: [],
    },
    briar: {
      gx: 2, gy: 0, title: 'Corredor das Raízes', subtitle: 'As raízes brilham antes de brotar',
      doors: ['w', 'e'], theme: 'briar', ambient: '#abafbd',
      traps: [152, 220, 288, 356].map((x, i) => ({ x, y: i % 2 ? 211 : 173, w: 38, d: 146, offset: i * .5 })),
      props: [['glassstalk', 80, 112], ['glassstalk', 420, 106, { big: true }], ['glassstalk', 444, 281],
        ['brazier', 452, 252], ['brazier', 90, 281], ['urn', 111, 264], ['rubble', 408, 264]],
      lights: [{ x: 245, y: 183, z: 5, radius: 125, color: [205, 119, 193] }],
      spawns: [['espinheiro', 189, 264], ['esporeira', 401, 246], ['esporeira', 379, 110], ['mariposa', 316, 173]],
    },
    heart: {
      gx: 3, gy: 0, title: 'Coração da Estufa', subtitle: 'O Regente desperta',
      doors: ['w'], theme: 'heart', ambient: '#b1a6c5', boss: true,
      props: [['glassstalk', 135, 121, { big: true }], ['glassstalk', 401, 119, { big: true }],
        ['glassstalk', 134, 265], ['glassstalk', 402, 264], ['pedestal', 81, 281, { record: records.heart }],
        ['brazier', 445, 101], ['brazier', 87, 98]],
      lights: [{ x: 278, y: 188, z: 14, radius: 165, color: [216, 143, 215] }],
      spawns: [['regente', 278, 188, { boss: true }]],
    },
  };

  const encounter = {
    title: guardian, caption: 'Guardião da Estufa', scroll: 'Pergaminho das Raízes',
    phases: [
      { name: 'Casca viva', light: '#93deae', shadow: '#2f7965', white: '#efffd1' },
      { name: 'Coroa em flor', light: '#f4abce', shadow: '#954681', white: '#ffeff3' },
      { name: 'Coração exposto', light: '#ffc477', shadow: '#b85b62', white: '#fff3b3' },
    ],
    calls: [
      { type: 'espinheiro', count: 2, text: 'As raízes cercam Aurora!' },
      { type: 'esporeira', count: 1, text: 'O coração da estufa se abriu!' },
    ],
  };

  T.enemies.espinheiro = {
    hp: 61, radius: 9, speed: 59, sight: 205, attackRange: 50,
    windup: .56, lunge: .23, lungeSpeed: 230, recover: .78,
    damage: 12, contactRadius: 11, knockResist: .32, impactZ: 12, material: 'ichor',
  };
  T.enemies.esporeira = {
    hp: 56, radius: 10, idle: 1.35, telegraph: .67, recover: .54,
    projectileSpeed: 118, projectileRadius: 5, damage: 12, range: 270,
    knockResist: .85, impactZ: 19, material: 'ichor', shot: 'spore',
  };
  T.enemies.regente = {
    hp: 315, radius: 16, idle: 1.05, telegraph: .73, recover: .72,
    projectileSpeed: 140, projectileRadius: 5, damage: 15, range: 330,
    knockResist: 1, impactZ: 27, material: 'ichor', shot: 'glass',
  };
  (T.bosses || (T.bosses = {})).regente = T.enemies.regente;
  C.registerEnemy('espinheiro', {
    update(w, e, cfg, dt) {
      const { x, y } = e;
      C.updateEco(w, e, cfg, dt);
      if (e.state === 'chase' && Math.hypot(e.x - x, e.y - y) > .01) e.dir = { x: e.x - x, y: e.y - y };
    },
    hurt(w, e) { e.state = 'stagger'; e.t = 0; },
  });
  C.registerEnemy('esporeira', {
    update(w, e, cfg, dt) {
      // Dispara enraizada. Quando Aurora chega perto ou se cobre, procura outro ângulo.
      if (e.state === 'idle' && e.t > 1.05) {
        const dx = w.hero.x - e.x, dy = w.hero.y - e.y, distance = Math.hypot(dx, dy);
        const near = distance < 63;
        if (near || distance > cfg.range || !D.lineFree(w.room, { x: e.x, y: e.y - 22 }, { x: w.hero.x, y: w.hero.y - 8 })) {
          const route = near ? { x: e.x - dx, y: e.y - dy } : D.findPath(w.room, e, w.hero, cfg.radius - 2)?.[0] || w.hero;
          const angle = Math.atan2(route.y - e.y, route.x - e.x);
          const next = D.sweep(w.room, e.x, e.y, Math.cos(angle) * 32 * dt, Math.sin(angle) * 32 * dt, cfg.radius - 2, false);
          e.walking = Math.hypot(next.x - e.x, next.y - e.y) > .01;
          e.x = next.x; e.y = next.y;
          if (e.walking && (near || distance > cfg.range || e.t < 2.2)) return;
        }
      }
      e.walking = false;
      C.updateSentinela(w, e, cfg);
    },
  });
  Object.assign(Items.TABLES, {
    espinheiro: [['coin', 1, 4, 8], ['sap', .65], ['ore', .45]],
    esporeira: [['coin', 1, 5, 9], ['ember', .65], ['tonic', .25], ['dewCharm', .16]],
    regente: [['coin', 1, 18, 26], ['barkMantle', 1], ['gem', 1]],
    dewChest: [['thornSpear', 1], ['dewCharm', 1], ['tonic', 1]],
  });

  const api = { id, title, guardian, rooms, records, encounter };
  root.AuroraGardens = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

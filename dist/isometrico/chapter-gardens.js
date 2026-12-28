/*
 * Capítulo II — Jardins de Vidro: quinze salas (duas secretas), criaturas e recompensas.
 * No meio do caminho, o Salão do Espectro: o prisma divide a luz branca em três cores e cada
 * flor de vidro só desperta com a sua. Depois dele, o caminho desce em direção ao Regente.
 */
(function (root) {
  'use strict';
  const C = root.AuroraCombat || require('../masmorra/combat.js');
  const D = root.AuroraDungeon || require('../masmorra/dungeon.js');
  const T = root.AuroraTuning || require('../masmorra/tuning.js');
  const Items = root.AuroraItems || require('../masmorra/items.js');
  const Palm = root.AuroraPalmRoom || require('./palm-room.js');
  const Cellar = root.AuroraCellarRoom || require('./cellar-room.js');
  const Guard = root.AuroraGuardRoom || require('./guard-room.js');
  const id = 'glasshouse';
  const title = 'Jardins de Vidro';
  const guardian = 'Regente das Raízes';
  const records = {
    border: { id: 'glass-border', title: 'Plantas voltadas para a luz', place: 'Limiar da Estufa',
      text: 'Quando o selo se abriu, todas as folhas se voltaram para leste. No vidro, por um instante, vi a janela de uma cidade que nunca visitei.',
      tip: 'A Esporeira finca os pés antes de disparar. Use os canteiros para cortar a linha de tiro.' },
    orchids: Palm.record,
    refuge: { id: 'glass-refuge', title: 'A última colheita', place: 'Horto do Orvalho',
      text: 'Deixei minha lança no horto. Costumava podar as trepadeiras com ela. Hoje elas se esticam na direção de quem passa.',
      tip: 'A fonte restaura toda a vida uma vez. No lado oeste, a luz por trás do musgo só aparece quando vista do alto.' },
    prism: { id: 'glass-prism', title: 'O vidro escuta', place: 'Câmara dos Prismas',
      text: 'As três placas da câmara respondem ao pulso da terra. Caminhar sobre elas não basta. Os jardineiros costumavam saltar e bater os pés para abrir a passagem.',
      tip: 'Salte sobre os três losangos. Com o selo aberto, repare no brilho acima do deque móvel.' },
    dewSecret: { id:'dew-secret', title:'O caderno dos enxertos', place:'Relicário do Orvalho',
      text:'As sementes mais frágeis foram trazidas em frascos de vidro. Os vigias não sabiam procurar atrás do musgo.',
      tip:'Na Passarela, espere o deque se aproximar da margem antes de saltar. A corrente devolve Aurora se ela errar.' },
    prismSecret: { id:'prism-secret', title:'Ventos de Kalandra', place:'Varanda das Estrelas',
      text:'As folhas se abrem quando os cristais da escarpa acendem. Da varanda, as luzes da estufa parecem constelações plantadas à mão.',
      tip:'A plataforma baixa permite começar o segundo salto já acima do piso.' },
    spectrum: { id: 'glass-spectrum', title: 'As cores do vidro', place: 'Salão do Espectro',
      text: 'O cristal-fonte guarda a luz branca da estufa. O prisma a divide em três cores, e cada flor de vidro só desperta com a sua. Os jardineiros acendiam as três ao mesmo tempo para abrir o caminho até o Regente.',
      tip: 'Golpeie ou toque (F) o prisma e os espelhos para girá-los. O prisma manda uma cor para a esquerda, uma para a frente e uma para a direita. As três flores precisam brilhar juntas.' },
    cellar: Cellar.record,
    guard: Guard.record,
    fount: { id: 'glass-fount', title: 'Antes do coração', place: 'Fonte das Raízes',
      text: 'Daqui em diante, as raízes obedecem ao Regente. Bebi da fonte e deixei a lança encostada no vidro. Se alguém ler isto, descanse antes de seguir.',
      tip: 'A fonte restaura toda a vida uma única vez. As salas seguintes misturam ondas de seiva e flores de pólen.' },
    heart: { id: 'glass-heart', title: 'O coração da estufa', place: 'Coração da Estufa',
      text: 'O Regente devia proteger as sementes. Agora, até as raízes se curvam quando ele chama. Ainda ouço as placas de vidro batendo no escuro.',
      tip: 'Salte por cima da seiva luminosa. Na última forma, o Regente marca outra faixa sob seus pés enquanto dispara.' },
  };

  const rooms = {
    threshold: {
      gx: 0, gy: 0, title: 'Limiar da Estufa', subtitle: 'Siga as luzes do jardim a leste',
      doors: ['e'], calm: true, theme: 'glass', ambient: '#829899',
      props: [['pedestal', 124, 126, { record: records.border }], ['glassstalk', 208, 112, { big: true }],
        ['glassstalk', 378, 134], ['glassstalk', 106, 263], ['urn', 359, 257], ['brazier', 438, 265], ['brazier', 84, 94]],
      lights: [{ x: 208, y: 112, z: 17, radius: 141, color: [130, 237, 186] }],
      spawns: [],
    },
    // Primeira sala grande do capítulo (palm-room.js): câmera que acompanha e mini-chefe por turnos.
    trellis: { ...Palm.PALM, props: Palm.PALM.props.map(([k, x, y, e]) => e?.record ? [k, x, y, { ...e, record: records.orchids }] : [k, x, y, e]) },
    dew: {
      gx: 1, gy: -1, title: 'Horto do Orvalho', subtitle: 'Refúgio · a fonte cura uma vez',
            doors: ['s'], calm: true, theme: 'dew', ambient: '#87969b',
      traversal: { returnFrom:{dir:'e',x:106,y:191}, platforms:[
        {from:[69,192],w:34,d:36,z:16,secret:'w'},
      ] },
      props: [['fountain', 256, 104, { healing: true }], ['pedestal', 104, 226, { record: records.refuge }],
        ['chest', 366, 212, { lootTable: 'dewChest' }], ['glassstalk', 100, 117], ['glassstalk', 396, 128, { big: true }],
        ['glassstalk', 390, 271], ['brazier', 92, 285], ['brazier', 450, 112]],
      lights: [{ x: 256, y: 104, z: 18, radius: 128, color: [145, 225, 217] }],
      spawns: [],
    },
    briar: {
      gx: 2, gy: 0, title: 'Canal da Seiva', subtitle: 'Salte por cima da onda luminosa',
      doors: ['w', 'n'], theme: 'briar', ambient: '#799098',
      garden: { period:3.8, axis:'x', speed:116 },
      props: [['glassstalk', 80, 112], ['glassstalk', 420, 106, { big: true }], ['glassstalk', 444, 281],
        ['brazier', 452, 252], ['brazier', 90, 281], ['urn', 111, 264], ['rubble', 408, 264]],
      lights: [{ x: 245, y: 183, z: 5, radius: 125, color: [205, 119, 193] }],
      spawns: [['espinheiro', 189, 264], ['esporeira', 401, 246], ['esporeira', 379, 110], ['mariposa', 316, 173]],
    },
    nursery: {
      gx: 2, gy: -1, title: 'Estufa do Pólen', subtitle: 'Afaste-se das flores quando elas acenderem',
      doors: ['s','e'], theme: 'nursery', ambient: '#908194',
      garden: { plants:[[153,146,0],[338,143,1.3],[261,241,2.7]] },
      props: [['glassstalk',82,122,{big:true}],['glassstalk',426,121,{big:true}],['glassstalk',433,279],
        ['urn',87,260],['brazier',103,291],['brazier',454,248]],
      lights: [{x:260,y:241,z:16,radius:150,color:[216,137,175]},{x:339,y:143,z:11,radius:122,color:[223,195,109]}],
      spawns:[['espinheiro',206,209],['esporeira',398,202],['esporeira',280,117]],
    },
    prism: {
      gx: 3, gy: -1, title: 'Câmara dos Prismas', subtitle: 'Aterrisse sobre as três placas para abrir a passagem',
      doors: ['w','e'], theme:'prism', ambient: '#7e85a9', sealed:true,
      garden:{ plates:[[147,191],[250,154],[354,232]] },
      traversal: { returnFrom:{dir:'s',x:271,y:144}, platforms:[
        {from:[211,131],to:[252,114],travel:2.0,w:45,d:32,z:15},
        {from:[255,88],w:44,d:26,z:30,secret:'n'},
      ] },
      props: [['pedestal',87,153,{record:records.prism}],['glassstalk',116,270],['glassstalk',314,113,{big:true}],
        ['obelisk',271,215],['obelisk',412,139],['brazier',94,94],['brazier',433,282]],
      lights:[{x:246,y:192,z:29,radius:177,color:[158,137,234]},{x:356,y:232,z:15,radius:98,color:[227,154,220]}],
      spawns:[],
    },
    canopy: {
      gx: 4, gy: -1, title: 'Passarela dos Vitreais', subtitle: 'Salte para o deque móvel e depois para a outra margem',
      doors:['w','s'], theme:'canopy', ambient: '#708ea8',
      garden:{period:4.15,speed:136,axis:'x'},
      traversal: { gap:{near:201,far:283,dockX:256}, platforms:[
        {from:[256,218],to:[256,266],travel:1.85,w:68,d:26,z:10},
      ] },
      props:[['column',114,117,{height:58}],['column',420,151,{height:58}],['glassstalk',88,297,{big:true}],
        ['glassstalk',435,118,{big:true}],['brazier',105,294],['brazier',450,96]],
      lights:[{x:359,y:155,z:20,radius:195,color:[99,191,238]},{x:214,y:279,z:12,radius:110,color:[138,221,201]}],
      spawns:[['espinheiro',204,124],['espinheiro',345,164],['esporeira',371,128],['mariposa',293,165]],
    },
    reliquary: {
      gx:0, gy:-1, title:'Relicário do Orvalho', subtitle:'Uma câmara guardada entre o vidro e o musgo',
      doors:['e'], calm:true, secret:true, theme:'dew', ambient: '#839c9c',
      props:[['chest',258,168,{lootTable:'reliquaryChest'}],['pedestal',120,150,{record:records.dewSecret}],
        ['fountain',434,196,{healing:true}],['glassstalk',210,116,{big:true}],['glassstalk',394,263],
        ['brazier',113,260],['brazier',422,116]],
      lights:[{x:257,y:164,z:24,radius:148,color:[166,224,180]},{x:434,y:196,z:18,radius:96,color:[145,225,217]}],
      spawns:[],
    },
    observatory: {
      gx:3, gy:-2, title:'Varanda das Estrelas', subtitle:'As luzes da estufa vistas de cima',
      doors:['s'], calm:true, secret:true, theme:'prism', ambient: '#8886ac',
      props:[['chest',286,159,{lootTable:'observatoryChest'}],['pedestal',149,175,{record:records.prismSecret}],
        ['obelisk',118,115],['obelisk',394,119],['glassstalk',421,247,{big:true}],['brazier',88,273]],
      lights:[{x:284,y:151,z:28,radius:187,color:[196,162,247]},{x:407,y:237,z:20,radius:104,color:[125,223,227]}],
      spawns:[],
    },
    spectrum: {
      gx: 4, gy: 0, title: 'Salão do Espectro', subtitle: 'Acenda as três flores, cada uma com a sua cor',
      doors: ['n', 'e'], theme: 'spectrum', ambient: '#69709c', sealed: true,
      light: { mode: 'flowers', style: 'glass', emitters: [[52, 136, 'e', 'branca']],
        pieces: [['prism', 160, 136, 0], ['mirror', 160, 96, 3], ['mirror', 352, 136, 0], ['mirror', 352, 264, 2], ['mirror', 160, 264, 1]],
        targets: [['flower', 432, 96, 'azul'], ['flower', 64, 264, 'verde'], ['flower', 440, 264, 'rosa']] },
      props: [['pedestal', 110, 196, { record: records.spectrum }], ['obelisk', 256, 200], ['obelisk', 412, 186],
        ['brazier', 300, 300], ['brazier', 214, 300], ['urn', 456, 150], ['urnSmall', 96, 300]],
      lights: [{ x: 256, y: 200, z: 18, radius: 120, color: [176, 150, 236] }],
      spawns: [['mariposa', 300, 196], ['mariposa', 214, 220], ['espinheiro', 420, 220], ['espinheiro', 256, 250]],
    },
    // Segunda sala grande (cellar-room.js): a adega do Caracol-Vitral.
    vines: { ...Cellar.CELLAR, props: Cellar.CELLAR.props.map(([k, x, y, e]) => e?.record ? [k, x, y, { ...e, record: records.cellar }] : [k, x, y, e]) },
    spores: {
      gx: 5, gy: 1, title: 'Estufa das Esporas', subtitle: 'Quatro flores de pólen e as esporeiras na espreita',
      doors: ['n', 'w'], theme: 'nursery', ambient: '#8e8093',
      garden: { plants: [[150, 142, 0], [362, 142, 1.1], [150, 252, 2.2], [362, 252, 3.3]] },
      props: [['glassstalk', 80, 110, { big: true }], ['glassstalk', 440, 290, { big: true }], ['glassstalk', 256, 300],
        ['urn', 452, 110], ['brazier', 90, 296], ['brazier', 452, 200]],
      lights: [{ x: 256, y: 196, z: 16, radius: 150, color: [216, 137, 175] }, { x: 362, y: 142, z: 11, radius: 110, color: [223, 195, 109] }],
      spawns: [['esporeira', 256, 120], ['esporeira', 410, 196], ['espinheiro', 256, 200], ['espinheiro', 200, 280], ['espinheiro', 330, 196]],
    },
    fount: {
      gx: 4, gy: 1, title: 'Fonte das Raízes', subtitle: 'Refúgio · a fonte cura uma vez',
      doors: ['e', 'w'], calm: true, theme: 'dew', ambient: '#86979b',
      props: [['fountain', 256, 104, { healing: true }], ['pedestal', 150, 132, { record: records.fount }],
        ['glassstalk', 96, 120, { big: true }], ['glassstalk', 420, 120], ['glassstalk', 410, 280, { big: true }],
        ['glassstalk', 100, 280], ['brazier', 300, 296], ['brazier', 200, 296]],
      lights: [{ x: 256, y: 104, z: 18, radius: 132, color: [145, 225, 217] }],
      spawns: [],
    },
    // Terceira sala grande (guard-room.js): o quartel da guarda, com o Cavaleiro Roseira.
    antechamber: { ...Guard.GUARD, props: Guard.GUARD.props.map(([k, x, y, e]) => e?.record ? [k, x, y, { ...e, record: records.guard }] : [k, x, y, e]) },
    heart: {
      gx: 3, gy: 2, title: 'Coração da Estufa', subtitle: 'O Regente desperta',
      doors: ['n'], theme: 'heart', ambient: '#8380a0', boss: true, garden:{},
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
    hp: 105, radius: 9, speed: 66, sight: 220, attackRange: 52,
    windup: .5, lunge: .23, lungeSpeed: 260, recover: .56,
    damage: 18, contactRadius: 11, knockResist: .32, impactZ: 12, material: 'ichor',
  };
  // Recolhe-se na casca e rola em linha reta: aguenta mais do que o Espinheiro e demora mais a sair dela.
  T.enemies.caramujo = {
    hp: 98, radius: 9, speed: 34, sight: 210, attackRange: 78,
    windup: .62, lunge: .42, lungeSpeed: 236, recover: .86,
    damage: 17, contactRadius: 10, knockResist: .5, impactZ: 12, material: 'stone',
  };
  // Armadura vazia movida por raízes: mais lenta que o Espinheiro, com alcance de lança.
  T.enemies.escudeiro = {
    hp: 112, radius: 9, speed: 54, sight: 215, attackRange: 66,
    windup: .58, lunge: .26, lungeSpeed: 236, recover: .78,
    damage: 18, contactRadius: 11, knockResist: .5, impactZ: 16, material: 'stone',
  };
  T.enemies.esporeira = {
    hp: 92, radius: 10, idle: 1.35, telegraph: .67, recover: .54,
    projectileSpeed: 146, projectileRadius: 5, damage: 17, range: 285,
    knockResist: .85, impactZ: 19, material: 'ichor', shot: 'spore',
  };
  T.enemies.regente = {
    hp: 490, radius: 16, idle: .78, telegraph: .6, recover: .52,
    projectileSpeed: 178, projectileRadius: 5, damage: 22, range: 340,
    knockResist: 1, impactZ: 27, material: 'ichor', shot: 'glass',
  };
  (T.bosses || (T.bosses = {})).regente = T.enemies.regente;
  /* Cada um ataca do próprio jeito (0.56.0): o espinheiro morde e salta para trás, o caramujo ricocheteia
   * uma vez na parede e o escudeiro não cambaleia com golpe leve de frente enquanto prepara a lança. */
  const JEITO = {
    espinheiro(w, e, cfg, dt) {
      if (e.state !== 'recover' || e.t >= .22) return;
      const v = 105 * dt * (1 - e.t / .3), p = D.sweep(w.room, e.x, e.y, -e.dir.x * v, -e.dir.y * v, cfg.radius - 2, false);
      e.x = p.x; e.y = p.y;
    },
    caramujo(w, e, cfg, dt, antes) {
      if (e.state === 'windup') e.quicou = false;
      if (antes.state !== 'lunge' || e.state !== 'recover' || antes.t + dt >= cfg.lunge || e.quicou) return;
      const livre = (dx, dy) => !D.sweep(w.room, e.x, e.y, dx * 6, dy * 6, cfg.radius - 2, false).hit;
      let x = livre(e.dir.x, 0) ? e.dir.x : -e.dir.x, y = livre(0, e.dir.y) ? e.dir.y : -e.dir.y;
      if (x === e.dir.x && y === e.dir.y) { x = -x; y = -y; } // canto vivo: volta por onde veio
      e.dir = { x, y }; e.state = 'lunge'; e.t = cfg.lunge * .35; e.quicou = true;
      w.fx.push({ kind: 'dust', x: e.x, y: e.y, t: 0 }); w.events.push({ type: 'shellBlock' });
    },
  };
  // Golpe leve, de frente, com a lança já erguida: a armadura aguenta sem perder a postura.
  const firme = (e, knock, dir) => e.type === 'escudeiro' && e.state === 'windup' && (knock || 0) < 150 && !!dir && dir.x * e.dir.x + dir.y * e.dir.y < -.3;
  for (const type of ['espinheiro', 'caramujo', 'escudeiro']) C.registerEnemy(type, {
    update(w, e, cfg, dt) {
      const { x, y } = e, antes = { state: e.state, t: e.t };
      C.updateEco(w, e, cfg, dt);
      JEITO[type]?.(w, e, cfg, dt, antes);
      if (e.state === 'chase' && Math.hypot(e.x - x, e.y - y) > .01) e.dir = { x: e.x - x, y: e.y - y };
    },
    // Sem atordoamento em cadeia: um golpe novo não reinicia o atordoamento que já está correndo.
    hurt(w, e, knock, dir) { if (e.state === 'stagger' || firme(e, knock, dir)) return; e.state = 'stagger'; e.t = 0; },
    parried(w, e, away) { e.state = 'stagger'; e.t = -0.6; e.vx = -away.x * 130; e.vy = -away.y * 130; },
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
    caramujo: [['coin', 1, 5, 9], ['ore', .5], ['gem', .12]],
    escudeiro: [['coin', 1, 5, 10], ['ore', .6], ['ember', .2]],
    esporeira: [['coin', 1, 5, 9], ['ember', .65], ['tonic', .25], ['dewCharm', .16]],
    regente: [['coin', 1, 18, 26], ['barkMantle', 1], ['gem', 1]],
    dewChest: [['thornSpear', 1], ['dewCharm', 1], ['tonic', 1]],
    reliquaryChest: [['gem',1],['ore',1],['tonic',1],['coin',1,14,22]],
    observatoryChest: [['moonamulet',1],['ember',1],['gem',1],['coin',1,18,28]],
  });

  const api = { id, title, guardian, rooms, records, encounter };
  root.AuroraGardens = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

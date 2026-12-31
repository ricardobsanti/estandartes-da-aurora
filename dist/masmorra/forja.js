/* Forja de Kalandra (0.64). Uma peça é a soma de escolhas, e o próprio id guarda a receita:
 *   arma      fw-<forma>-<metal>-<miolo>-<dom>-<têmpera>
 *   traje     fa-<forma>-<metal>-<forro>-x-<têmpera>
 *   talismã   fc-<forma>-<metal>-<pedra>-x-<têmpera>
 * A forma dá o jeito de lutar, o metal dá a força, o miolo (forro, pedra) dá um traço, o dom vem de uma arma única
 * desmanchada, e a têmpera sai das três marteladas do jogador. Nada fica gravado além do id: define() monta a peça
 * de novo a partir dele. Só regras, sem DOM: testado em tests/forja.test.cjs. Os desenhos ficam em forja-art.js. */
(function (root) {
  'use strict';
  const T = root.AuroraTuning || require('./tuning.js');
  const Bag = root.SanctuaryBag || require('../santuario/bag.js');
  if (!root.AuroraItems && typeof require === 'function') require('./items.js');

  // Um material por capítulo, solto pelas criaturas de lá (combat.js: dropLoot).
  const NOVOS = {
    sal: { name: 'Prata-das-Marés', type: 'material', icon: 'ore', rarity: 'Material', description: 'Escamas de prata que a maré deixa nas estantes do Arquivo. Nunca secam por completo.' },
    vidro: { name: 'Vidro-Vivo', type: 'material', icon: 'gem', rarity: 'Material', description: 'Caco das estufas que continua crescendo, devagar, como se ainda fosse planta.' },
    ambar: { name: 'Âmbar da Chuva', type: 'material', icon: 'gem', rarity: 'Material', description: 'Resina que endureceu em volta de uma gota. A gota ainda se mexe.' },
    gelonegro: { name: 'Gelo Negro', type: 'material', icon: 'gem', rarity: 'Material', description: 'Não derrete na mão. Quem o segura muito tempo esquece por que o pegou.' },
    cera: { name: 'Cera da Vigília', type: 'material', icon: 'gem', rarity: 'Material', description: 'Pingou das velas que alguém acendeu para esperar. Continua morna.' },
  };
  for (const [id, d] of Object.entries(NOVOS)) if (!Bag.items[id]) Bag.items[id] = d;
  const DO_CAPITULO = { archive: 'sal', glasshouse: 'vidro', forest: 'ambar', mountain: 'gelonegro', lab: 'cera' };
  const MATERIAIS = ['ore', 'ember', 'sap', 'bone', 'shroud', 'gem', 'sal', 'vidro', 'ambar', 'gelonegro', 'cera'];

  /* ---------- Partes ---------- */
  // f: nome feminino (só muda a concordância). turno: força nos turnos, onde a velocidade não conta.
  const FORMAS = {
    weapon: {
      sabre:   { name: 'Sabre', text: 'Equilíbrio entre ritmo e alcance.', forca: 1, tempo: 1, reach: 1.06, knock: 1, label: 'Equilibrada', crit: 6, luck: 2 },
      espadao: { name: 'Espadão', text: 'Lento e pesado. Empurra longe.', forca: 1.14, tempo: 1.36, reach: 1.2, knock: 1.45, label: 'Pesada', crit: 6, luck: 1 },
      punhal:  { name: 'Punhal', text: 'O mais rápido. Alcança pouco.', forca: .88, tempo: .74, reach: .92, knock: .7, label: 'Relâmpago', crit: 12, luck: 5, atkSpeed: 6 },
      lanca:   { name: 'Lança', f: true, text: 'Alcance longo. A ponta fere mais.', forca: 1, tempo: 1.2, reach: 1.4, knock: 1.1, label: 'Alcance longo', tip: 1.2, crit: 8, luck: 2 },
      foice:   { name: 'Foice', f: true, text: 'O golpe final varre quem estiver por perto.', forca: .98, tempo: 1.16, reach: 1.24, knock: .95, label: 'Ceifadora', wave: { radius: 46, mult: .28 }, crit: 7, luck: 3 },
      martelo: { name: 'Martelo', text: 'O mais forte e o mais lento.', forca: 1.24, tempo: 1.56, reach: 1.06, knock: 1.8, label: 'Demolidora', crit: 4, luck: 1 },
      florete: { name: 'Florete', text: 'Procura o ponto fraco: críticos muito mais fortes.', forca: .94, tempo: .9, reach: 1.16, knock: .8, label: 'Certeira', critico: 2.05, crit: 20, luck: 4 },
      machado: { name: 'Machado', text: 'Pesado, mas o corte abre a guarda.', forca: 1.12, tempo: 1.28, reach: 1.02, knock: 1.35, label: 'Rachadora', crit: 14, luck: 2 },
    },
    armor: {
      manto:   { name: 'Manto', text: 'Proteção e um pouco de sorte.', def: 1, luck: 4, crit: 3 },
      cota:    { name: 'Cota', f: true, text: 'Mais defesa. Pesa um pouco no braço.', def: 1.3, luck: 1, atkSpeed: -4 },
      casaco:  { name: 'Casaco', text: 'Menos defesa, golpes mais rápidos.', def: .8, luck: 2, atkSpeed: 9 },
      capa:    { name: 'Capa', f: true, text: 'Leve. Ajuda a achar o ponto fraco.', def: .84, luck: 3, crit: 10 },
      couraca: { name: 'Couraça', f: true, text: 'A mais dura. Dá vida e tira ritmo.', def: 1.15, vida: 14, atkSpeed: -8 },
    },
    charm: {
      selo:     { name: 'Selo', text: 'Enche a Alvorada mais depressa.', energia: 1.15, crit: 4, luck: 2 },
      pingente: { name: 'Pingente', text: 'Mais críticos.', energia: .8, crit: 13, luck: 3 },
      colar:    { name: 'Colar', text: 'Mais sorte: melhores críticos e achados.', energia: .8, crit: 5, luck: 11 },
      guizo:    { name: 'Guizo', text: 'Golpes mais rápidos.', energia: .8, crit: 3, luck: 3, atkSpeed: 12 },
    },
  };
  // Do mais simples ao mais raro. atk/def/energia: força base. estilo: rastro, impacto e som (weapon-fx.js).
  const METAIS = {
    cobre:  { name: 'Cobre', rarity: 'Comum', atk: 18, def: 3, energia: 2, gold: 10, need: { ore: 3 }, estilo: 'blade' },
    ferro:  { name: 'Ferro Antigo', rarity: 'Incomum', atk: 22, def: 4, energia: 3, gold: 16, need: { ore: 4, bone: 2 }, estilo: 'ironsword', knock: 1.08 },
    prata:  { name: 'Prata-das-Marés', rarity: 'Incomum', atk: 25, def: 5, energia: 4, gold: 24, need: { ore: 3, sal: 4 }, estilo: 'sabreMare', energy: 1 },
    vidro:  { name: 'Vidro-Vivo', rarity: 'Raro', atk: 29, def: 7, energia: 5, gold: 34, need: { ore: 3, vidro: 4 }, estilo: 'espadaVitral', crit: 5 },
    ambar:  { name: 'Âmbar da Chuva', rarity: 'Raro', atk: 34, def: 8, energia: 6, gold: 46, need: { ore: 4, ambar: 5 }, estilo: 'forestSpear', luck: 4 },
    gelo:   { name: 'Gelo Negro', rarity: 'Raro', atk: 39, def: 10, energia: 7, gold: 60, need: { ore: 5, gelonegro: 5 }, estilo: 'agulhaVidro', atkSpeed: 3 },
    aurora: { name: 'Aço da Aurora', rarity: 'Raro', atk: 41, def: 12, energia: 8, gold: 85, need: { ore: 6, gem: 2, sal: 2, vidro: 2, ambar: 2, gelonegro: 2 }, estilo: 'runeblade', crit: 4, luck: 4 },
    vigilia: { name: 'Aço da Vigília', rarity: 'Raro', atk: 45, def: 13, energia: 8, gold: 90, need: { ore: 6, ember: 3, cera: 6 }, estilo: 'linguaBrasa', crit: 5, luck: 2 },
  };
  const NADA = { name: 'Nenhum', text: 'Sem custo e sem traço.', need: {}, gold: 0 };
  const MIOLOS = {
    weapon: {
      nada: NADA,
      osso:    { name: 'Miolo de Osso', ep: 'Rude', text: 'Golpes que empurram mais. +1 de ataque.', need: { bone: 3 }, gold: 5, atk: 1, knock: 1.22 },
      eco:     { name: 'Miolo de Eco', ep: 'Ecoante', text: 'Cada acerto rende mais energia.', need: { ember: 3 }, gold: 6, energy: 2 },
      seiva:   { name: 'Miolo de Seiva', ep: 'Vivaz', text: 'O golpe final devolve um pouco de vida.', need: { sap: 4 }, gold: 8, heal: 2 },
      runa:    { name: 'Miolo de Runas', ep: 'Certeira', epm: 'Certeiro', text: '+7% de crítico e +3 de sorte.', need: { shroud: 2 }, gold: 8, crit: 7, luck: 3 },
      gema:    { name: 'Miolo de Gema', ep: 'Radiante', text: 'Ressoa com o companheiro: a vantagem do elemento fica maior.', need: { gem: 1 }, gold: 14, ressoa: .15 },
    },
    armor: {
      nada: NADA,
      brasa:   { name: 'Forro de Brasa', ep: 'Ardente', text: 'Criaturas de Fogo ferem 25% menos.', need: { ember: 3 }, gold: 6, contra: 'fire' },
      mare:    { name: 'Forro de Maré', ep: 'Fluente', text: 'Criaturas de Água ferem 25% menos.', need: { sap: 3 }, gold: 6, contra: 'water' },
      vento:   { name: 'Forro de Bruma', ep: 'Fugaz', text: 'Criaturas de Vento ferem 25% menos.', need: { shroud: 2 }, gold: 6, contra: 'wind' },
      rocha:   { name: 'Forro de Osso', ep: 'Firme', text: 'Criaturas de Terra ferem 25% menos.', need: { bone: 3 }, gold: 6, contra: 'earth' },
      gema:    { name: 'Forro de Gema', ep: 'Radiante', text: '+12 de vida máxima.', need: { gem: 1 }, gold: 14, vida: 12 },
    },
    charm: {
      nada: NADA,
      brasa:   { name: 'Pedra de Brasa', ep: 'Ardente', text: 'Com um companheiro de Fogo, a arma tira mais proveito da vantagem.', need: { ember: 3 }, gold: 8, afina: 'fire' },
      mare:    { name: 'Pedra de Maré', ep: 'Fluente', text: 'Com um companheiro de Água, a arma tira mais proveito da vantagem.', need: { sap: 3 }, gold: 8, afina: 'water' },
      vento:   { name: 'Pedra de Bruma', ep: 'Fugaz', text: 'Com um companheiro de Vento, a arma tira mais proveito da vantagem.', need: { shroud: 2 }, gold: 8, afina: 'wind' },
      rocha:   { name: 'Pedra de Osso', ep: 'Firme', text: 'Com um companheiro de Terra, a arma tira mais proveito da vantagem.', need: { bone: 3 }, gold: 8, afina: 'earth' },
      gema:    { name: 'Pedra de Gema', ep: 'Radiante', text: '+2 de energia por golpe.', need: { gem: 1 }, gold: 14, mais: 2 },
    },
  };
  // Dons: desmanchar uma arma única ensina o dom dela à forja, para sempre.
  const DONS = {
    quebraCasco: 'Onda de Pedra', sabreMare: 'Luz da Maré', laminaPetala: 'Pétala que Volta', espadaVitral: 'Fio de Vitral', lancaRoseira: 'Ponta da Rosa', penaLua: 'Sopro da Lua',
    linguaBrasa: 'Chama Presa', vozSino: 'Ressonância', chifreGeada: 'Casca de Geada', agulhaVidro: 'Costura', bordaoMudo: 'Som Guardado', varaVigilia: 'Pavio Aceso', tesouraNomes: 'Por um Fio',
  };
  const TRACOS = ['wave', 'energy', 'echo', 'crit', 'tip', 'heal', 'burn', 'toll', 'crosta', 'guarda', 'fio', 'pavio', 'arremata'];
  const DOM_CUSTO = { gold: 25, need: { gem: 1 } };
  // Têmpera: acertos nas três marteladas.
  const TEMPERAS = [{ name: 'Crua', k: 1 }, { name: 'Firme', k: 1.03 }, { name: 'Fina', k: 1.06 }, { name: 'Obra-prima', k: 1.1 }];
  const TIPO = { w: 'weapon', a: 'armor', c: 'charm' }, LETRA = { weapon: 'w', armor: 'a', charm: 'c' };
  const PARTES = { weapon: ['forma', 'metal', 'miolo', 'dom'], armor: ['forma', 'metal', 'miolo'], charm: ['forma', 'metal', 'miolo'] };

  /* ---------- Id e peça ---------- */
  const idDe = (r, tempera = 0) => `f${LETRA[r.tipo]}-${r.forma}-${r.metal}-${r.miolo || 'nada'}-${r.tipo === 'weapon' && r.dom || 'x'}-${tempera}`;
  function receita(id) {
    const m = /^f([wac])-([a-z]+)-([a-z]+)-([a-z]+)-([a-zA-Z]+)-([0-3])$/.exec(id || '');
    if (!m) return null;
    const tipo = TIPO[m[1]], own = (o, k) => Object.hasOwn(o, k);
    if (!own(FORMAS[tipo], m[2]) || !own(METAIS, m[3]) || !own(MIOLOS[tipo], m[4]) || m[5] !== 'x' && (tipo !== 'weapon' || !own(DONS, m[5]))) return null;
    return { tipo, forma: m[2], metal: m[3], miolo: m[4], dom: m[5] === 'x' ? null : m[5], tempera: +m[6] };
  }
  const R = Math.round;
  function monta(r) {
    const F = FORMAS[r.tipo][r.forma], M = METAIS[r.metal], C = MIOLOS[r.tipo][r.miolo], q = r.tempera || 0, k = TEMPERAS[q].k;
    const ep = C.ep ? ' ' + (!F.f && C.epm || C.ep) : '';
    const def = { name: `${F.name}${ep} de ${M.name}`, type: r.tipo, icon: { weapon: 'sword', armor: 'hero', charm: 'magic' }[r.tipo], rarity: q === 3 && M.rarity === 'Comum' ? 'Incomum' : M.rarity,
      forjada: true, tempera: q, crit: (F.crit || 0) + (M.crit || 0) + (C.crit || 0) + (r.tipo === 'weapon' ? q : 0), luck: (F.luck || 0) + (M.luck || 0) + (C.luck || 0) + (q === 3 ? 2 : 0), atkSpeed: (F.atkSpeed || 0) + (M.atkSpeed || 0) };
    const tracos = [C.ep && !C.mais ? C.text : ''];
    if (r.tipo === 'weapon') {
      def.attack = R(M.atk * F.forca * k) + (C.atk || 0);
      const w = { tempo: F.tempo, reach: F.reach, knock: F.knock * (M.knock || 1) * (C.knock || 1), label: F.label, turno: F.forca > 1 ? F.forca ** -.7 : 1, estilo: r.dom || M.estilo };
      if (F.tip) w.tip = F.tip; if (F.wave) w.wave = { ...F.wave }; if (F.critico) w.crit = F.critico;
      if (M.energy || C.energy) w.energy = (M.energy || 0) + (C.energy || 0);
      if (C.heal) w.heal = C.heal;
      const D = r.dom && T.weapons[r.dom];
      if (D) for (const t of TRACOS) if (D[t] !== undefined) w[t] = t === 'energy' ? (w.energy || 0) + D.energy : t === 'crit' ? Math.max(w.crit || 0, D.crit) : t === 'heal' ? (w.heal || 0) + D.heal : JSON.parse(JSON.stringify(D[t]));
      if (C.ressoa) def.ressoa = C.ressoa;
      def.arma = w; if (D) def.gift = Bag.items[r.dom].gift;
      def.description = F.text;
    } else if (r.tipo === 'armor') {
      def.defense = Math.max(1, R(M.def * F.def)) + (q === 3 ? 2 : q ? 1 : 0);
      def.vida = (F.vida || 0) + (C.vida || 0); if (C.contra) def.contra = C.contra;
      def.description = `${F.text} Reduz o dano recebido em ${def.defense}.`;
    } else {
      def.energy = Math.max(1, R(M.energia * F.energia)) + (C.mais || 0) + (q === 3 ? 1 : 0); if (C.afina) def.afina = C.afina;
      def.description = `${F.text} Concede +${def.energy} de energia de Alvorada por golpe.`;
    }
    if (tracos[0]) def.description += ' ' + tracos[0];
    return def;
  }
  // Registra a peça nos catálogos do jogo. Pode ser chamado quantas vezes for preciso.
  function define(id) {
    if (Bag.items[id]) return Bag.items[id];
    const r = receita(id); if (!r) return null;
    const def = monta(r); def.rende = rende(id, r);
    if (def.arma) { T.weapons[id] = def.arma; delete def.arma; }
    return Bag.items[id] = def;
  }
  // Todas as peças forjadas citadas num save: mochila, equipamento, níveis de forja e a sombra.
  function defineTudo(save) {
    for (const s of save?.bag?.slots || []) if (s) define(s.id);
    for (const id of Object.values(save?.bag?.equipment || {})) if (id) define(id);
    for (const id of Object.keys(save?.gear || {})) define(id);
    for (const s of save?.shadow?.items || []) define(s?.id);
  }

  /* ---------- Custo ---------- */
  function custo(r) {
    const M = METAIS[r.metal], C = MIOLOS[r.tipo][r.miolo || 'nada'], need = {};
    const soma = o => { for (const [id, n] of Object.entries(o)) need[id] = (need[id] || 0) + n; };
    soma(M.need); soma(C.need); if (r.dom) soma(DOM_CUSTO.need);
    return { gold: M.gold + C.gold + (r.dom ? DOM_CUSTO.gold : 0), need };
  }

  /* ---------- Desmanche ---------- */
  // Peças do mundo: a raridade manda. Únicas rendem o material do capítulo delas. Forjadas devolvem metade, arredondada para cima.
  const LUGAR = { quebraCasco: 'sal', sabreMare: 'sal', conchaSonora: 'sal', laminaPetala: 'vidro', espadaVitral: 'vidro', lancaRoseira: 'vidro', capaParreira: 'vidro', thornSpear: 'vidro', barkMantle: 'vidro', dewCharm: 'vidro',
    penaLua: 'ambar', linguaBrasa: 'ambar', vozSino: 'ambar', colarAvela: 'ambar', mantoFuligem: 'ambar', guizoBarqueiro: 'ambar', forestSpear: 'ambar', forestMantle: 'ambar', forestCharm: 'ambar',
    chifreGeada: 'gelonegro', agulhaVidro: 'gelonegro', bordaoMudo: 'gelonegro', veuGeleira: 'gelonegro', cachecolVila: 'gelonegro',
    varaVigilia: 'cera', tesouraNomes: 'cera' };
  const EXTRA = { weapon: 'bone', armor: 'shroud', charm: 'ember' };
  function rende(id, r = receita(id)) {
    if (r) return Object.entries(custo(r).need).map(([m, n]) => ({ id: m, qty: Math.ceil(n / 2) }));
    const d = Bag.items[id];
    if (!d || !Object.hasOwn(EXTRA, d.type)) return null;
    const n = d.rarity === 'Raro' ? 4 : d.rarity === 'Incomum' ? 3 : 2, out = [{ id: 'ore', qty: n }];
    if (d.rarity !== 'Comum') out.push({ id: EXTRA[d.type], qty: d.rarity === 'Raro' ? 2 : 1 });
    if (LUGAR[id]) out.push({ id: LUGAR[id], qty: d.unique ? 3 : 2 });
    return out;
  }
  for (const [id, d] of Object.entries(Bag.items)) if (Object.hasOwn(EXTRA, d.type)) d.rende = rende(id, null);

  /* ---------- Marteladas ---------- */
  // O ferro esfria e esquenta entre 0 e 1; bater com ele no branco (perto de 1) conta. Cada martelada fica mais rápida e a faixa, mais estreita.
  const GOLPES = [{ giro: 1.5, faixa: .24 }, { giro: 1.15, faixa: .19 }, { giro: .88, faixa: .15 }];
  const calor = (i, t) => { const u = (t / GOLPES[i].giro) % 1; return u < .5 ? u * 2 : 2 - u * 2; };
  const acerta = (i, t) => calor(i, t) >= 1 - GOLPES[i].faixa;

  const api = { MATERIAIS, DO_CAPITULO, FORMAS, METAIS, MIOLOS, DONS, DOM_CUSTO, TEMPERAS, PARTES, GOLPES, calor, acerta, idDe, receita, monta, define, defineTudo, custo, rende };
  root.AuroraForja = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

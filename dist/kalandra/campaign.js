/* O save do Pátio é compartilhado pelo prólogo, pelo lobby e pelos capítulos. */
(function (root) {
  'use strict';
  // Três jogos salvos. O primeiro usa a chave de sempre: quem já jogava continua no Jogo 1.
  const KEY = 'estandartes-kalandra:v1', SLOT_KEY = 'estandartes-espaco:v1', SLOTS_MAX = 3;
  const keyOf = slot => slot === 1 ? KEY : `${KEY}:${slot}`;
  const Forja = () => root.AuroraForja || (typeof require === 'function' ? require('../masmorra/forja.js') : null);
  const MATERIALS = ['ore', 'ember', 'sap', 'bone', 'shroud', 'gem', 'sal', 'vidro', 'ambar', 'gelonegro', 'cera'];
  const MANTLE = 'crossingMantle';
  const SKILLS = ['whirlwind', 'frost'];
  const SLOTS = ['weapon', 'armor'];
  const MAX_RANK = 3;
  const CHAPTERS = {
    archive: { title: 'Arquivo das Marés', gold: 16, ore: 2, ember: 1 },
    glasshouse: { title: 'Jardins de Vidro', requires: 'archive', gold: 26, ore: 3, ember: 2 },
    forest: {title:'Floresta dos Ecos',requires:'glasshouse',gold:42,ore:5,ember:3},
    mountain: { title: 'Montanha do Silêncio', requires: 'forest', gold: 60, ore: 7, ember: 4 },
    lab: { title: 'Labirinto sem Luz', requires: 'mountain', gold: 90, ore: 9, ember: 6 },
  };
  const unlocked = (state, id) => Object.hasOwn(CHAPTERS, id) &&
    (!CHAPTERS[id].requires || state.completed.includes(CHAPTERS[id].requires));
  /* Companheiros (0.64): o ovo do Arquivo guarda os oito. Eles nascem no filme em que a Iara os apresenta (petsMet) e
     moram no Ninho do Pátio; só um vai a cada expedição, e trocar ali é sempre livre. */
  const PETS = (root.AuroraPets || require('./pets.js')).PETS;
  const EGG_ITEM = 'eggEmber';
  /* No Labirinto vão quatro de uma vez, um por elemento. Quem não escolhe no Ninho leva o primeiro de cada um. */
  const ELEMENTOS = ['fire', 'water', 'wind', 'earth'];
  const quatro = quer => Object.fromEntries(ELEMENTOS.map(e => { const ids = Object.keys(PETS).filter(id => PETS[id].element === e); return [e, ids.includes(quer?.[e]) ? quer[e] : ids[0]]; }));
  /* Aprimoramento: atributos-base por nível de forja. */
  const FORGE = {
    weapon: { attack: 3 },
    armor: { defense: 1, vitality: [10, 10, 20] }, // vida que cada nível soma: no máximo, +40
  };
  const vidaTraje = rank => FORGE.armor.vitality.slice(0, rank).reduce((a, b) => a + b, 0);
  /* Encantamentos: um por equipamento; trocar substitui o anterior. */
  const RUNES = {
    weapon: {
      ember: { name: 'Runa de Brasa', element: 'Fogo', text: 'Golpes incendeiam o alvo: 3 de dano a cada 0,5 s durante 2 s.' },
      frost: { name: 'Runa de Geada', element: 'Gelo', text: 'Golpes deixam o alvo lento por 1,5 s.' },
    },
    armor: {
      vigil: { name: 'Runa da Vigília', element: 'Passiva', text: 'Aparar um golpe recupera 6 de vida.' },
      tide: { name: 'Runa da Maré', element: 'Passiva', text: 'A barra da Alvorada enche 30% mais rápido.' },
    },
  };
  const RUNE_COST = { gold: 5, material: 1 };
  const fresh = () => ({
    version: 1, revision: 0, created: 0, savedAt: 0, prologue: false, mantle: false, completed: [], bag: null,
    supplies: Object.fromEntries(MATERIALS.map(id => [id, 0])), gear: {}, dons: [], skills: [], points: 0,
    petsMet: false, pets: [], companion: null, equipe: quatro(), labAberto: false, bestiaryKills: {}, shadow: null, voice: false,
  });
  const copy = value => JSON.parse(JSON.stringify(value));
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  /* O que a Aurora carrega de um item, na mochila ou vestido. */
  const carried = bag => { const out = {}; for (const s of bag?.slots || []) if (s) out[s.id] = (out[s.id] || 0) + count(s.qty); for (const id of Object.values(bag?.equipment || {})) if (id) out[id] = (out[id] || 0) + 1; return out; };
  const runeIds = Object.values(RUNES).flatMap(r => Object.keys(r));

  function normalize(value) {
    const state = fresh();
    if (value?.version !== 1) return state;
    state.revision = count(value.revision);
    state.created = count(value.created);
    state.savedAt = count(value.savedAt);
    state.prologue = !!value.prologue;
    state.completed = Array.isArray(value.completed) ? Object.keys(CHAPTERS).filter(id => value.completed.includes(id)) : [];
    state.bag = value.bag?.equipment && Array.isArray(value.bag.slots) ? value.bag : null;
    state.mantle = state.prologue && (value.mantle === true || !!state.bag || state.completed.length > 0);
    for (const material of MATERIALS) state.supplies[material] = count(value.supplies?.[material]);
    state.dons = Array.isArray(value.dons) ? [...new Set(value.dons)].filter(id => Object.hasOwn(Forja()?.DONS || {}, id)) : [];
    for (const [id, entry] of Object.entries(value.gear || {})) {
      if (!/^[a-z][a-z0-9-]+$/i.test(id) || id === 'constructor' || id === 'prototype') continue;
      // Saves anteriores à 0.29 guardavam a Runa de Brasa como `rune: true`.
      const rune = entry?.rune === true ? 'ember' : runeIds.includes(entry?.rune) ? entry.rune : null;
      state.gear[id] = { rank: Math.min(MAX_RANK, count(entry?.rank)), rune };
    }
    state.skills = SKILLS.filter(id => Array.isArray(value.skills) && value.skills.includes(id));
    state.points = count(value.points);
    state.bestiaryKills = {};
    if (value.bestiaryKills && typeof value.bestiaryKills === 'object') {
      for (const [k, v] of Object.entries(value.bestiaryKills)) if (count(v) > 0) state.bestiaryKills[k] = count(v);
    }
    state.petsMet = value.petsMet === true && state.completed.includes('archive');
    state.pets = state.completed.includes('archive') ? Object.keys(PETS) : [];
    state.companion = state.pets.includes(value.companion) ? value.companion : null;
    state.equipe = quatro(value.equipe);
    state.labAberto = value.labAberto === true && state.completed.includes('mountain');
    state.voice = value.voice === true || state.completed.length > 0; // a voz da Iara, na primeira masmorra
    // A sombra que ficou onde a Aurora caiu, com o que ela tinha juntado (masmorra/sombra.js).
    const s = value.shadow;
    if (s && Object.hasOwn(CHAPTERS, s.chapter || '') && /^[a-z]+$/i.test(s.room || '')) {
      const items = (Array.isArray(s.items) ? s.items : []).filter(i => typeof i?.id === 'string' && count(i.qty) > 0).map(i => ({ id: i.id, qty: count(i.qty) }));
      if (items.length || count(s.gold)) state.shadow = { chapter: s.chapter, room: s.room, gold: count(s.gold), items };
    }
    return state;
  }

  // tab: armazenamento só desta aba. Duas abas podem jogar espaços diferentes sem misturar os saves.
  function create(storage, Bag, tab = null) {
    let memory = fresh(), slot = 1;
    // Itens que não existem mais (ou um save editado) não podem quebrar a mochila, o diário ou o resumo.
    function sanitize(state) {
      Forja()?.defineTudo(state);
      if (state.shadow && Bag?.items) state.shadow.items = state.shadow.items.filter(i => Object.hasOwn(Bag.items, i.id));
      const bag = state.bag;
      if (!bag || !Bag?.items) return state;
      bag.slots = bag.slots.map(x => x && Bag.items[x.id] && count(x.qty) > 0 ? { id: x.id, qty: count(x.qty) } : null);
      bag.equipment = bag.equipment || {};
      for (const type of ['weapon', 'armor', 'charm']) {
        const id = bag.equipment[type];
        if (id != null && Bag.items[id]?.type !== type) bag.equipment[type] = type === 'weapon' ? 'starter' : null;
      }
      bag.gold = count(bag.gold);
      // No Pátio, os materiais moram no baú da forja: a mochila fica para equipamentos e frascos.
      bag.slots = bag.slots.map(x => {
        if (!x || !MATERIALS.includes(x.id)) return x;
        state.supplies[x.id] += x.qty;
        return null;
      });
      return state;
    }
    const rawOf = n => { try { return storage?.getItem(keyOf(n)) || null; } catch { return null; } };
    /* O que há em cada espaço: vazio, um jogo ou um save ilegível (que nunca é sobrescrito sem o jogador excluir). */
    function slots() {
      return Array.from({ length: SLOTS_MAX }, (_, i) => {
        const n = i + 1, raw = rawOf(n);
        let state = null, damaged = false;
        if (raw) try { const value = JSON.parse(raw); if (value?.version === 1) state = sanitize(normalize(value)); else damaged = true; } catch { damaged = true; }
        else if (n === slot && memory.prologue) state = copy(memory); // navegador sem armazenamento: vale o que está na página
        if (state && !state.prologue) state = null;
        return { slot: n, state, damaged, empty: !state && !damaged };
      });
    }
    function remember() { for (const s of [tab, storage]) try { s?.setItem(SLOT_KEY, String(slot)); } catch { /* sem armazenamento */ } }
    function select(n) {
      if (!Number.isInteger(n) || n < 1 || n > SLOTS_MAX) return false;
      if (n !== slot) memory = fresh();
      slot = n; remember();
      return true;
    }
    /* Espaço em uso sem jogo dentro (excluído, ou um jogo novo abandonado no prólogo): volta ao último jogado. */
    function settle() {
      const all = slots();
      if (all[slot - 1].state) return slot;
      const last = all.filter(s => s.state).sort((a, b) => b.state.savedAt - a.state.savedAt)[0] || all.find(s => s.empty);
      if (last) select(last.slot);
      return slot;
    }
    function remove(n) {
      if (!Number.isInteger(n) || n < 1 || n > SLOTS_MAX) return false;
      try { storage?.removeItem(keyOf(n)); storage?.removeItem(keyOf(n) + ':corrompido'); } catch { return false; }
      if (rawOf(n)) return false;
      if (n === slot) memory = fresh();
      return true;
    }
    function read() {
      let raw = null;
      try {
        raw = storage?.getItem(keyOf(slot));
        if (raw) memory = sanitize(normalize(JSON.parse(raw)));
      } catch {
        // Save ilegível: guarda uma cópia antes que o próximo save o sobrescreva.
        const spare = keyOf(slot) + ':corrompido';
        try { if (raw && !storage.getItem(spare)) storage.setItem(spare, raw); } catch { /* armazenamento bloqueado */ }
      }
      return copy(memory);
    }
    function save(state) {
      state.revision++;
      state.savedAt = Date.now();
      memory = copy(state);
      try { storage?.setItem(keyOf(slot), JSON.stringify(state)); } catch { /* A página atual continua utilizável. */ }
      return copy(state);
    }
    function finishPrologue() {
      const state = read();
      if (!state.prologue) { state.prologue = true; state.created = Date.now(); return save(state); }
      return state;
    }
    function acceptMantle() {
      const state = read();
      if (!state.prologue || state.mantle) return false;
      state.mantle = true;
      save(state);
      return true;
    }
    function armorRank(state, bag = state.bag) {
      const armor = bag?.equipment?.armor;
      return armor ? state.gear[armor]?.rank || 0 : 0;
    }
    function enterChapter(world) {
      const state = read();
      const id = world.floor.id || 'archive';
      if (!state.mantle || !unlocked(state, id)) return false;
      world.campaignRun = { id, revision: state.revision, created: state.created, eggOwned: id !== 'archive' || state.completed.includes(id), companion: state.companion, equipe: id === 'lab' ? Object.values(state.equipe) : null };
      if (state.bag) {
        world.bag = copy(state.bag);
        // Cada expedição começa com pelo menos dois tônicos. O que sobrou das outras vai junto, sem limite.
        const had = Bag.count(world.bag, 'tonic');
        if (had < 2) Bag.add(world.bag, 'tonic', 2 - had);
      } else world.bag.equipment.armor = MANTLE;
      world.campaignRun.start = { items: carried(world.bag), gold: count(world.bag.gold) };
      if (state.shadow?.chapter === id) world.sombra = copy(state.shadow);
      world.gear = copy(state.gear);
      // A resistência do traje forjado aumenta a vida máxima de Aurora.
      const vitality = vidaTraje(armorRank(state, world.bag)) + (Bag.items[world.bag.equipment.armor]?.vida || 0);
      if (vitality) {
        world.hero.maxHp += vitality;
        world.hero.hp = world.hero.chipHp = world.hero.maxHp;
      }
      world.hero.learnedSkills = state.skills.slice();
      world.knownKills = { ...(state.bestiaryKills || {}) };
      world.progression.points = state.points;
      world.progression.received = state.completed.includes(id);
      return true;
    }
    /* A Aurora caiu: o que ela juntou nesta expedição fica com a sombra, na última sala de combate. */
    function fall(world) {
      const run = world?.campaignRun, state = read();
      if (!run?.start || run.fallen || run.revision !== state.revision || run.created !== state.created) return false;
      run.fallen = true; run.shadowBefore = copy(state.shadow || null); run.fallRevision = state.revision;
      const now = carried(world.bag), items = [];
      for (const [id, qty] of Object.entries(now)) {
        const more = qty - (run.start.items[id] || 0);
        if (more > 0 && Bag.items[id]?.type !== 'use' && !Bag.items[id]?.quest) items.push({ id, qty: more });
      }
      const gold = Math.max(0, count(world.bag.gold) - run.start.gold);
      if (!world.ultimaSala || !gold && !items.length) return false;
      state.shadow = { chapter: run.id, room: world.ultimaSala, gold, items };
      save(state);
      run.fallRevision = state.revision;
      return true;
    }
    /* Ela acorda no acampamento (refugio.js): o que já levava ao sair de lá volta com ela, e a sombra fica só com o que veio depois. */
    function wake(fallen, world) {
      const run = fallen?.campaignRun, back = world?.campaignRun, state = read();
      if (!run?.fallen || !back || run.fallRevision !== state.revision || run.created !== state.created) return false;
      const had = carried(world.bag), items = [];
      for (const [id, qty] of Object.entries(carried(fallen.bag))) {
        const more = qty - (had[id] || 0);
        if (more > 0 && Bag.items[id]?.type !== 'use' && !Bag.items[id]?.quest) items.push({ id, qty: more });
      }
      const gold = Math.max(0, count(fallen.bag.gold) - count(world.bag.gold));
      const lost = fallen.ultimaSala && (gold || items.length);
      state.shadow = lost ? { chapter: run.id, room: fallen.ultimaSala, gold, items } : run.shadowBefore || null;
      save(state);
      if (lost) { world.sombra = copy(state.shadow); back.shadowDone = false; }
      back.revision = state.revision;
      return true;
    }
    /* Forja de campo, no acampamento: o nível novo já fica no save. O que ela trouxe do Pátio e gastou ali também sai do Pátio. */
    function fieldForge(world, id) {
      const run = world?.campaignRun, state = read();
      if (!run || run.fallen || run.revision !== state.revision || run.created !== state.created) return false;
      state.gear[id] = { rune: null, ...state.gear[id], rank: Math.min(MAX_RANK, count(world.gear?.[id]?.rank)) };
      if (run.start && state.bag) {
        const gold = run.start.gold - count(world.bag.gold), ore = (run.start.items.ore || 0) - Bag.count(world.bag, 'ore');
        if (gold > 0) { state.bag.gold = Math.max(0, state.bag.gold - gold); run.start.gold -= gold; }
        if (ore > 0) { Bag.remove(state.bag, 'ore', Math.min(ore, Bag.count(state.bag, 'ore'))); run.start.items.ore -= ore; }
      }
      save(state);
      run.revision = state.revision;
      return true;
    }
    function hearVoice(world = null) {
      const state = read();
      if (state.voice) return false;
      state.voice = true;
      const run = world?.campaignRun, same = run && run.revision === state.revision && run.created === state.created;
      save(state);
      if (same) run.revision = state.revision; // a expedição em andamento continua valendo
      return true;
    }
    function canReturn(world) {
      return !!world?.campaignRun && world.room.cleared && world.hero.hp > 0 && world.progression.phase === 'mastered';
    }
    function returnFromChapter(world) {
      if (!canReturn(world)) return false;
      const state = read();
      // Outra aba salvou por cima, ou excluiu este jogo e começou outro no mesmo espaço.
      if (world.campaignRun.revision !== state.revision || world.campaignRun.created !== state.created) return false;
      state.bag = copy(world.bag);
      if (world.campaignRun.shadowDone) state.shadow = null;
      for (const id of world.dons || []) learn(state, id);
      for (const material of MATERIALS) {
        const recovered = Bag.count(state.bag, material);
        if (recovered) Bag.remove(state.bag, material, recovered);
        state.supplies[material] += recovered;
      }
      // O ovo recolhido na expedição sai da mochila: quem o garante na Incubadora é o capítulo concluído.
      const found = Bag.count(state.bag, EGG_ITEM);
      if (found) Bag.remove(state.bag, EGG_ITEM, found);
      for (const it of world.campaignOverflow || []) {
        if (it.id in state.supplies) state.supplies[it.id] += count(it.qty);
      }
      const id = world.campaignRun.id;
      if (!state.completed.includes(id)) {
        const reward = CHAPTERS[id];
        state.completed.push(id);
        if (id === 'archive') state.pets = Object.keys(PETS);
        state.bag.gold += reward.gold;
        state.supplies.ore += reward.ore;
        state.supplies.ember += reward.ember;
      }
      state.points = world.progression.points;
      state.skills = world.hero.learnedSkills.slice();
      state.bestiaryKills = { ...(state.bestiaryKills || {}) };
      for (const [k, v] of Object.entries(world.kills || {})) {
        if (count(v) > 0) state.bestiaryKills[k] = (state.bestiaryKills[k] || 0) + count(v);
      }
      save(state);
      world.campaignRun = null;
      return true;
    }
    function equipment(state, slot = 'weapon') {
      const id = state.bag ? state.bag.equipment[slot] : slot === 'weapon' ? 'starter' : state.mantle ? MANTLE : null;
      const definition = id ? Bag.items[id] || null : null;
      const gear = (id && state.gear[id]) || { rank: 0, rune: null };
      const forgeCost = { gold: 8 + gear.rank * 5, material: 2 + gear.rank };
      const hasBag = !!state.bag && !!definition;
      const canForge = hasBag && gear.rank < MAX_RANK && state.bag.gold >= forgeCost.gold && state.supplies.ore >= forgeCost.material;
      const canEnchant = rune => hasBag && Object.hasOwn(RUNES[slot], rune) && gear.rune !== rune &&
        state.bag.gold >= RUNE_COST.gold && state.supplies.ember >= RUNE_COST.material;
      return { slot, id, weapon: id, definition, gear, forgeCost, runeCost: RUNE_COST, canForge, canEnchant, runes: RUNES[slot] };
    }
    function improve(method, slot = 'weapon', rune = null) {
      if (!SLOTS.includes(slot)) return false;
      const state = read();
      const { id, gear, forgeCost, canForge, canEnchant } = equipment(state, slot);
      if (method === 'forge' && canForge) {
        state.supplies.ore -= forgeCost.material;
        state.bag.gold -= forgeCost.gold;
        state.gear[id] = { ...gear, rank: gear.rank + 1 };
      } else if (method === 'rune' && canEnchant(rune)) {
        state.supplies.ember -= RUNE_COST.material;
        state.bag.gold -= RUNE_COST.gold;
        state.gear[id] = { ...gear, rune };
      } else return false;
      save(state);
      return true;
    }
    /* ---------- Forja (masmorra/forja.js) ---------- */
    const spare = (state, id) => count(state.supplies[id]);
    /* O que falta para fazer a peça: nada, ou a lista do que ainda não há. */
    function craftCheck(state, recipe) {
      const F = Forja(), cost = F.custo(recipe), lack = Object.entries(cost.need).filter(([id, n]) => spare(state, id) < n).map(([id, n]) => ({ id, n: n - spare(state, id) }));
      const gold = state.bag ? Math.max(0, cost.gold - state.bag.gold) : cost.gold;
      const full = !!state.bag && !state.bag.slots.includes(null), unknown = recipe.dom && !state.dons.includes(recipe.dom);
      return { cost, lack, gold, full, ok: !!state.bag && !lack.length && !gold && !full && !unknown };
    }
    /* Paga a receita e guarda a peça na mochila do Pátio. tempera: marteladas certas (0 a 3). Devolve o id da peça. */
    function craft(recipe, tempera = 0) {
      const F = Forja(), state = read(), id = F.idDe(recipe, Math.min(3, count(tempera)));
      if (!F.receita(id) || !craftCheck(state, recipe).ok) return null;
      F.define(id); forget(state, id);
      const { cost } = craftCheck(state, recipe);
      for (const [m, n] of Object.entries(cost.need)) state.supplies[m] -= n;
      state.bag.gold -= cost.gold;
      if (!Bag.add(state.bag, id, 1)) return null;
      save(state);
      return id;
    }
    /* Desmancha a peça guardada nesse espaço da mochila. Uma arma única ensina o dom à forja. */
    function dismantle(index) {
      const state = read(), slot = state.bag?.slots[index], id = slot?.id, list = id ? Bag.yieldOf(id) : [];
      if (!list.length || !['weapon', 'armor', 'charm'].includes(Bag.items[id].type)) return null;
      state.bag.slots[index] = null;
      for (const r of list) state.supplies[r.id] = spare(state, r.id) + r.qty;
      const dom = learn(state, id);
      forget(state, id);
      save(state);
      return { id, list, dom };
    }
    function learn(state, id) {
      if (!Object.hasOwn(Forja()?.DONS || {}, id) || state.dons.includes(id)) return null;
      state.dons.push(id);
      return id;
    }
    // Sem nenhuma cópia da peça, o nível de forja e a runa dela se perdem junto.
    function forget(state, id) { if (!carried(state.bag)[id]) delete state.gear[id]; }
    /* Veste a peça da mochila; a antiga volta para o mesmo espaço. */
    function wear(index) {
      const state = read();
      if (!state.bag || !Bag.equip(state.bag, index)) return false;
      save(state);
      return true;
    }
    function meetPets() {
      const state = read();
      if (state.petsMet || !state.completed.includes('archive')) return false;
      state.petsMet = true;
      save(state);
      return true;
    }
    function setCompanion(kind) {
      const state = read();
      if (kind !== null && !state.pets.includes(kind)) return false;
      state.companion = kind;
      save(state);
      return true;
    }
    function setEquipe(kind) {
      const state = read(), e = PETS[kind]?.element;
      if (!e || !state.pets.includes(kind) || state.equipe[e] === kind) return false;
      state.equipe[e] = kind;
      save(state);
      return true;
    }
    function abreLab() {
      const state = read();
      if (state.labAberto || !unlocked(state, 'lab')) return false;
      state.labAberto = true;
      save(state);
      return true;
    }
    /* Muda o save em uso por uma função (cheats.js, no Pátio). */
    function ajusta(fn) { const state = read(); fn(state); return save(state); }
    for (const s of [tab, storage]) {
      let n = 0; try { n = Number(s?.getItem(SLOT_KEY)); } catch { /* sem armazenamento */ }
      if (Number.isInteger(n) && n >= 1 && n <= SLOTS_MAX) { slot = n; break; }
    }
    return { get slot() { return slot; }, slots, select, settle, remove, read, finishPrologue, acceptMantle, enterChapter, fall, wake, hearVoice, fieldForge, canReturn, returnFromChapter, equipment, improve, craftCheck, craft, dismantle, wear, meetPets, setCompanion, setEquipe, abreLab, ajusta,
      PETS, RUNES, FORGE, vidaTraje, MAX_RANK, MATERIALS, CHAPTERS, unlocked };
  }

  if (typeof module !== 'undefined') module.exports = { create, PETS, RUNES, FORGE };
  else {
    let storage, tab;
    try { storage = root.localStorage; tab = root.sessionStorage; } catch { /* O acesso pode ser desativado pelo navegador. */ }
    root.AuroraCampaign = create(storage, root.SanctuaryBag, tab);
  }
})(typeof window === 'undefined' ? globalThis : window);

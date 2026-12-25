/* O save do Pátio é compartilhado pelo prólogo, pelo lobby e pelos capítulos. */
(function (root) {
  'use strict';
  const KEY = 'estandartes-kalandra:v1';
  const INCUBATION_MS = 180000;
  const MANTLE = 'crossingMantle';
  const SKILLS = ['whirlwind', 'frost'];
  const SLOTS = ['weapon', 'armor'];
  const MAX_RANK = 3;
  const CHAPTERS = {
    archive: { title: 'Arquivo das Marés', gold: 16, ore: 2, ember: 1 },
    glasshouse: { title: 'Jardins de Vidro', requires: 'archive', gold: 26, ore: 3, ember: 2 },
    forest: {title:'Floresta dos Ecos',requires:'glasshouse',gold:42,ore:5,ember:3},
  };
  const unlocked = (state, id) => Object.hasOwn(CHAPTERS, id) &&
    (!CHAPTERS[id].requires || state.completed.includes(CHAPTERS[id].requires));
  /* Ovos e companheiros. Ovos nunca vêm no início: são encontrados nos capítulos. */
  const PETS = {
    emberling: { pet: 'Fagulha', egg: 'Ovo de brasa', item: 'eggEmber', text: 'Uma salamandra de brasa que acompanha Aurora pelas expedições.' },
  };
  /* Aprimoramento: atributos-base por nível de forja. */
  const FORGE = {
    weapon: { attack: 3 },
    armor: { defense: 1, vitality: 10 },
  };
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
    version: 1, revision: 0, prologue: false, mantle: false, completed: [], bag: null,
    supplies: { ore: 0, ember: 0 }, gear: {}, skills: [], points: 0,
    eggs: [], incubating: null, pets: [], companion: null, bestiaryKills: {},
  });
  const copy = value => JSON.parse(JSON.stringify(value));
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  const runeIds = Object.values(RUNES).flatMap(r => Object.keys(r));

  function normalize(value) {
    const state = fresh();
    if (value?.version !== 1) return state;
    state.revision = count(value.revision);
    state.prologue = !!value.prologue;
    state.completed = Array.isArray(value.completed) ? Object.keys(CHAPTERS).filter(id => value.completed.includes(id)) : [];
    state.bag = value.bag?.equipment && Array.isArray(value.bag.slots) ? value.bag : null;
    state.mantle = state.prologue && (value.mantle === true || !!state.bag || state.completed.length > 0);
    for (const material of ['ore', 'ember']) state.supplies[material] = count(value.supplies?.[material]);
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
    const pets = list => Array.isArray(list) ? list.filter(id => Object.hasOwn(PETS, id)) : [];
    state.eggs = pets(value.eggs);
    state.pets = pets(value.pets);
    const incubating = value.incubating;
    if (Object.hasOwn(PETS, incubating?.kind) && count(incubating?.readyAt)) state.incubating = { kind: incubating.kind, readyAt: incubating.readyAt };
    state.companion = state.pets.includes(value.companion) ? value.companion : null;
    return state;
  }
  /* O jogador possui o pet de alguma forma (ovo guardado, chocando ou já nascido)? */
  const owns = (state, kind) => state.eggs.includes(kind) || state.pets.includes(kind) || state.incubating?.kind === kind;

  function create(storage, Bag) {
    let memory = fresh();
    // Itens que não existem mais (ou um save editado) não podem quebrar a mochila, o diário ou o resumo.
    function sanitize(state) {
      const bag = state.bag;
      if (!bag || !Bag?.items) return state;
      bag.slots = bag.slots.map(x => x && Bag.items[x.id] && count(x.qty) > 0 ? { id: x.id, qty: count(x.qty) } : null);
      bag.equipment = bag.equipment || {};
      for (const type of ['weapon', 'armor', 'charm']) {
        const id = bag.equipment[type];
        if (id != null && Bag.items[id]?.type !== type) bag.equipment[type] = type === 'weapon' ? 'starter' : null;
      }
      bag.gold = count(bag.gold);
      return state;
    }
    function read() {
      let raw = null;
      try {
        raw = storage?.getItem(KEY);
        if (raw) memory = sanitize(normalize(JSON.parse(raw)));
      } catch {
        // Save ilegível: guarda uma cópia antes que o próximo save o sobrescreva.
        try { if (raw && !storage.getItem(KEY + ':corrompido')) storage.setItem(KEY + ':corrompido', raw); } catch { /* armazenamento bloqueado */ }
      }
      return copy(memory);
    }
    function save(state) {
      state.revision++;
      memory = copy(state);
      try { storage?.setItem(KEY, JSON.stringify(state)); } catch { /* A página atual continua utilizável. */ }
      return copy(state);
    }
    function finishPrologue() {
      const state = read();
      if (!state.prologue) { state.prologue = true; return save(state); }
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
      world.campaignRun = { id, revision: state.revision, eggOwned: owns(state, 'emberling'), companion: state.companion };
      if (state.bag) {
        world.bag = copy(state.bag);
        const missing = 3 - Bag.count(world.bag, 'tonic');
        if (missing > 0) Bag.add(world.bag, 'tonic', missing);
      } else world.bag.equipment.armor = MANTLE;
      world.gear = copy(state.gear);
      // A resistência do traje forjado aumenta a vida máxima de Aurora.
      const vitality = armorRank(state, world.bag) * FORGE.armor.vitality;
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
    function canReturn(world) {
      return !!world?.campaignRun && world.room.cleared && world.hero.hp > 0 && world.progression.phase === 'mastered';
    }
    function returnFromChapter(world) {
      if (!canReturn(world)) return false;
      const state = read();
      if (world.campaignRun.revision !== state.revision) return false;
      state.bag = copy(world.bag);
      for (const material of ['ore', 'ember']) {
        const recovered = Bag.count(state.bag, material);
        if (recovered) Bag.remove(state.bag, material, recovered);
        state.supplies[material] += recovered;
      }
      // Ovos recolhidos na expedição vão para a Incubadora.
      for (const [kind, pet] of Object.entries(PETS)) {
        const found = Bag.count(state.bag, pet.item);
        if (!found) continue;
        Bag.remove(state.bag, pet.item, found);
        if (!owns(state, kind)) state.eggs.push(kind);
      }
      for (const it of world.campaignOverflow || []) {
        if (it.id in state.supplies) state.supplies[it.id] += count(it.qty);
        for (const [kind, pet] of Object.entries(PETS)) if (pet.item === it.id && !owns(state, kind) && !state.eggs.includes(kind)) state.eggs.push(kind);
      }
      const id = world.campaignRun.id;
      if (!state.completed.includes(id)) {
        const reward = CHAPTERS[id];
        state.completed.push(id);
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
    function incubate() {
      const state = read();
      if (state.incubating || !state.eggs.length) return false;
      state.incubating = { kind: state.eggs.shift(), readyAt: Date.now() + INCUBATION_MS };
      save(state);
      return true;
    }
    function hatch() {
      const state = read();
      if (!state.incubating || state.incubating.readyAt > Date.now()) return false;
      state.pets.push(state.incubating.kind);
      if (!state.companion) state.companion = state.incubating.kind;
      state.incubating = null;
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
    return { read, finishPrologue, acceptMantle, enterChapter, canReturn, returnFromChapter, equipment, improve, incubate, hatch, setCompanion,
      PETS, RUNES, FORGE, MAX_RANK, INCUBATION_MS, CHAPTERS, unlocked };
  }

  if (typeof module !== 'undefined') module.exports = { create, PETS, RUNES, FORGE };
  else {
    let storage;
    try { storage = root.localStorage; } catch { /* O acesso pode ser desativado pelo navegador. */ }
    root.AuroraCampaign = create(storage, root.SanctuaryBag);
  }
})(typeof window === 'undefined' ? globalThis : window);

/* Acampamento (0.59): a forja de campo e a cozinha dos capítulos II em diante. Aqui ficam as regras; a sala está em
 * isometrico/camp-room.js e o caderno em menu.js (aba "station").
 *  - Cozinha: loot da expedição vira frasco. Os de energia têm tecla própria (C / RS) e aparecem em Itens na luta por turnos.
 *  - Forja: o mesmo aprimoramento do Pátio, pago com o cobre e as moedas que a Aurora leva. Fica gravado na hora no save. */
(function (root) {
  'use strict';
  const T = root.AuroraTuning || require('./tuning.js');
  const Bag = root.SanctuaryBag || require('../santuario/bag.js');
  if (!root.AuroraItems && typeof require === 'function') require('./items.js');
  const RECIPES = [
    { id: 'energyPotion', need: { sap: 2, ember: 1 } },
    { id: 'dawnEssence', need: { sap: 2, gem: 1 } },
    { id: 'tonic', need: { sap: 3 } },
  ];
  const SLOTS = ['weapon', 'armor'], MAX_RANK = 3, GAIN = { attack: 3, defense: 1, vitality: 10 };
  const BREWS = T.hero.brews, LIMIT = T.hero.tonicMax;
  const lower = name => name[0].toLowerCase() + name.slice(1);
  const copy = bag => ({ ...bag, slots: bag.slots.map(s => s ? { ...s } : null) });

  /* ---------- Cozinha ---------- */
  function recipe(w, id) {
    const r = RECIPES.find(q => q.id === id); if (!r) return null;
    const need = Object.entries(r.need).map(([item, n]) => ({ id: item, n, have: Bag.count(w.bag, item) })), have = Bag.count(w.bag, id);
    const lack = need.find(q => q.have < q.n), full = have >= LIMIT;
    return { id, def: Bag.items[id], need, have, ok: !lack && !full, reason: full ? 'O cinto já está cheio' : lack ? 'Falta ' + lower(Bag.items[lack.id].name) : '' };
  }
  const recipes = w => RECIPES.map(r => recipe(w, r.id));
  function cook(w, id) {
    const r = recipe(w, id); if (!r?.ok) return false;
    const bag = copy(w.bag);
    for (const q of r.need) Bag.remove(bag, q.id, q.n);
    if (!Bag.add(bag, id, 1)) return false;
    w.bag.slots = bag.slots;
    return true;
  }

  /* ---------- Forja de campo ---------- */
  function piece(w, slot) {
    const id = w.bag.equipment[slot], def = id ? Bag.items[id] : null, rank = def ? w.gear?.[id]?.rank || 0 : 0;
    const cost = { coin: 8 + rank * 5, ore: 2 + rank }, have = { coin: w.bag.gold, ore: Bag.count(w.bag, 'ore') };
    const reason = !def ? 'Nada equipado' : rank >= MAX_RANK ? 'Já está no nível máximo' : have.coin < cost.coin ? 'Faltam moedas' : have.ore < cost.ore ? 'Falta cobre bruto' : '';
    return { slot, id, def, rank, cost, have, ok: !reason, reason };
  }
  function forge(w, slot) {
    if (!SLOTS.includes(slot)) return false;
    const p = piece(w, slot); if (!p.ok) return false;
    Bag.remove(w.bag, 'ore', p.cost.ore); w.bag.gold -= p.cost.coin;
    const gear = w.gear || (w.gear = {}); gear[p.id] = { rune: null, ...gear[p.id], rank: p.rank + 1 };
    if (slot === 'armor') { const h = w.hero; h.maxHp += GAIN.vitality; h.hp += GAIN.vitality; h.chipHp = h.hp; }
    root.AuroraCampaign?.fieldForge?.(w, p.id);
    return true;
  }

  /* ---------- Frascos de energia ---------- */
  // Qual frasco beber: o menor que resolva; a Essência só sai quando a barra está quase vazia ou é o que há.
  function brewFor(w) {
    const have = id => Bag.count(w.bag, id) > 0, missing = T.special.max - w.hero.energy;
    if (have('energyPotion') && (missing <= BREWS.energyPotion + 20 || !have('dawnEssence'))) return 'energyPotion';
    return have('dawnEssence') ? 'dawnEssence' : null;
  }
  function drink(w, id) {
    const h = w.hero, before = h.energy;
    h.energy = Math.min(T.special.max, h.energy + BREWS[id]);
    w.fx.push({ kind: 'label', x: h.x, y: h.y - 46, text: '+' + Math.round(h.energy - before) + ' de energia', color: '#ffe08a', t: 0 });
    w.events.push({ type: 'brewed', id });
    if (before < T.special.max && h.energy >= T.special.max) w.events.push({ type: 'specialReady' });
  }
  const count = w => Object.keys(BREWS).reduce((n, id) => n + Bag.count(w.bag, id), 0);

  /* ---------- Estações da sala ---------- */
  const STATIONS = { kitchen: { title: 'Cozinha', verb: 'Cozinhar' }, forge: { title: 'Forja', verb: 'Forjar' } };
  function target(w) {
    const h = w.hero;
    for (const p of w.room.props) if (STATIONS[p.station] && Math.hypot(p.x - h.x, p.y - h.y) < (p.reach || 52))
      return { text: STATIONS[p.station].verb, act: () => w.events.push({ type: 'station', id: p.station }) };
    return null;
  }

  const api = { RECIPES, STATIONS, SLOTS, MAX_RANK, GAIN, LIMIT, recipe, recipes, cook, piece, forge, brewFor, drink, count, target };
  root.AuroraCamp = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

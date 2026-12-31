/* Refúgio (0.59): o acampamento é o ponto de retorno do capítulo. Ao deixar a planetinha, a expedição inteira fica guardada
 * como estava (salas vencidas, enigmas, baús, bolsa, técnicas). Se a Aurora cair depois, ela pode acordar ao lado da fogueira.
 * O que ela juntou entre o acampamento e a queda fica com a sombra (campaign.js, "wake"). Vale enquanto a expedição está aberta. */
(function (root) {
  'use strict';
  const C = () => root.AuroraCombat || require('./combat.js');

  /* Cópia funda, com ciclos e Map/Set. Funções, telas e outros objetos com classe própria são os mesmos. */
  function clone(value, seen = new Map()) {
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return seen.get(value);
    if (Array.isArray(value)) { const out = []; seen.set(value, out); for (const k of Object.keys(value)) out[k] = clone(value[k], seen); out.length = value.length; return out; }
    if (value instanceof Map) { const out = new Map(); seen.set(value, out); for (const [k, v] of value) out.set(clone(k, seen), clone(v, seen)); return out; }
    if (value instanceof Set) { const out = new Set(); seen.set(value, out); for (const v of value) out.add(clone(v, seen)); return out; }
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return value;
    const out = Object.create(proto); seen.set(value, out);
    for (const k of Object.keys(value)) out[k] = clone(value[k], seen);
    return out;
  }

  /* Chamada por combat.js quando a Aurora sai de uma sala. Guardam o acampamento e a última vela da Escadaria (Capítulo V), que fica acesa. */
  const vela = r => r?.lab?.lugar === 'escadaria' && r.lab.feito;
  function guarda(w) {
    if (!w.room?.ilha && !vela(w.room) || w.hero.hp <= 0 || w.battle) return false;
    const { refugio, ...resto } = w; // o retorno anterior não entra na cópia
    w.refugio = clone(resto);
    return true;
  }
  const tem = w => !!w?.refugio;

  /* A expedição guardada, com a Aurora descansada ao lado do fogo. */
  function volta(caida) {
    if (!tem(caida)) return null;
    const w = clone(caida.refugio), fogo = w.room.props.find(p => p.kind === 'hallFogueira' || vela(w.room) && p.kind === 'hallLabCirio' && p.i === 9), h = w.hero;
    Object.assign(w, { events: [], pending: [], projectiles: [], fx: [], enemies: [], refugio: caida.refugio });
    root.AuroraCampaign?.wake?.(caida, w);
    C().enterRoom(w, w.room, null);
    Object.assign(h, { x: fogo.x, y: fogo.y + 34, face: 'up', state: 'move', t: 0, vx: 0, vy: 0, invul: 0, moving: false, hp: h.maxHp, chipHp: h.maxHp });
    C().freeHero(w);
    if (w.pet) Object.assign(w.pet, { x: h.x, y: h.y, hx: h.x, hy: h.y });
    return w;
  }

  const api = { clone, guarda, tem, volta };
  root.AuroraRefugio = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

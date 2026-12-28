/*
 * Sombra da Aurora (0.57): quando a Aurora cai num capítulo, o que ela juntou na expedição fica com a
 * própria sombra, na sala em que caiu. Na volta, a sombra espera lá e luta com os golpes da Aurora:
 * a sequência de três, o rolamento e o passo-relâmpago. Vencida, devolve tudo.
 */
(function (root) {
  'use strict';
  const T = root.AuroraTuning || require('./tuning.js');
  const D = root.AuroraDungeon || require('./dungeon.js');
  const C = root.AuroraCombat || require('./combat.js');
  const X = root.AuroraDesafio || require('./desafio.js');
  const Items = root.AuroraItems || require('./items.js');
  const Pop = () => root.AuroraExpeditionPopulation || require('../isometrico/expedition-population.js');

  T.enemies.sombra = {
    label: 'Sombra da Aurora', hp: 190, radius: 8, speed: 88, damage: 16, dash: 18, reach: 37, arc: 130,
    windup: [.34, .2, .42], active: .11, link: .09, recover: .78, mira: .5, passo: .1, passoLen: 104,
    rola: .36, rolaSpeed: 168, knockResist: .45, impactZ: 14, material: 'ichor',
  };
  Items.TABLES.sombra = [];
  const NOMES = ['corte', 'estocada', 'pesado'];
  const norm = (x, y) => { const m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m }; };
  const vai = (e, state) => { e.state = state; e.t = 0; };

  function anda(w, e, cfg, dir, v, dt) {
    const p = D.sweep(w.room, e.x, e.y, dir.x * v * dt, dir.y * v * dt, cfg.radius - 2, false);
    const moved = Math.hypot(p.x - e.x, p.y - e.y);
    e.x = p.x; e.y = p.y; e.walk = (e.walk || 0) + moved; e.moving = moved > .01;
    return p;
  }
  function segue(w, e, cfg, dt) {
    const h = w.hero;
    let alvo = h;
    if (!D.clear(w.room, e.x, e.y, h.x - e.x, h.y - e.y, cfg.radius - 2, false)) {
      if (!e.navCd) { e.path = D.findPath(w.room, e, h, cfg.radius - 2); e.navCd = .35; }
      while (e.path?.length > 1 && Math.hypot(e.path[0].x - e.x, e.path[0].y - e.y) < 5) e.path.shift();
      if (e.path?.length) alvo = e.path[0];
    } else e.path = null;
    e.dir = norm(alvo.x - e.x, alvo.y - e.y);
    anda(w, e, cfg, e.dir, cfg.speed, dt);
  }
  // Rola para longe do golpe que já vem, mas não de todos.
  function escapa(w, e, d) {
    const h = w.hero;
    if (h.state !== 'attack' || d > 62 || e.rolaCd > 0 || h.combo === e.viuGolpe && h.t > .05) return false;
    e.viuGolpe = h.combo;
    if (Math.random() > .5) { e.rolaCd = .35; return false; }
    const lado = Math.random() < .5 ? -1 : 1, para = norm(e.x - h.x, e.y - h.y);
    e.dir = norm(para.x * .55 - para.y * lado, para.y * .55 + para.x * lado);
    e.rolaCd = 1.9; vai(e, 'rola'); w.events.push({ type: 'roll' });
    return true;
  }
  C.registerEnemy('sombra', {
    spawn(e) { e.rolaCd = 0; e.golpe = 0; e.walk = 0; e.lado = 1; e.espera = .7; },
    update(w, e, cfg, dt) {
      const h = w.hero, dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1, para = { x: dx / d, y: dy / d };
      e.rolaCd = Math.max(0, e.rolaCd - dt); e.moving = false;
      switch (e.state) {
        case 'idle':
          e.dir = para;
          if (d < 150 && e.t > .5 || e.hp < e.maxHp) { vai(e, 'ronda'); w.events.push({ type: 'shadowWake' }); }
          break;
        case 'ronda': {
          if (escapa(w, e, d)) break;
          const fora = d < 58 ? -.8 : d > 88 ? .8 : 0;
          const p = anda(w, e, cfg, norm(-para.y * e.lado + para.x * fora, para.x * e.lado + para.y * fora), cfg.speed * .62, dt);
          if (p.hit) e.lado *= -1;
          e.dir = para;
          if (e.t < e.espera) break;
          e.golpe = 0; e.lado *= -1; e.espera = .35 + Math.random() * .7;
          vai(e, d > 64 && d < 150 && D.lineFree(w.room, e, h) && Math.random() < .5 ? 'mira' : 'cerca');
          break;
        }
        case 'cerca':
          if (escapa(w, e, d)) break;
          if (d < 34 && D.lineFree(w.room, e, h)) { e.dir = para; vai(e, 'windup'); break; }
          segue(w, e, cfg, dt);
          if (e.t > 2.4) vai(e, 'ronda');
          break;
        case 'windup':
          if (e.t < cfg.windup[e.golpe] * .7) e.dir = para;
          if (e.t >= cfg.windup[e.golpe]) { vai(e, 'lunge'); e.dealt = false; w.events.push({ type: 'swing', combo: e.golpe, arma: 'starter' }); }
          break;
        case 'lunge': {
          anda(w, e, cfg, e.dir, [60, 120, 70][e.golpe], dt);
          const pesado = e.golpe === 2, dot = para.x * e.dir.x + para.y * e.dir.y;
          if (!e.dealt && d < cfg.reach + T.hero.radius && dot > Math.cos((e.golpe === 1 ? 70 : cfg.arc) * Math.PI / 360) && D.lineFree(w.room, e, h)) {
            const r = C.hurtHero(w, Math.round(cfg.damage * (pesado ? 1.35 : 1)), e.x, e.y, e);
            if (r) e.dealt = true;
            if (e.state !== 'lunge') break; // aparada
          }
          if (e.t < cfg.active) break;
          if (e.golpe < 2 && d < 78) { e.golpe++; vai(e, 'windup'); } else vai(e, 'recover');
          break;
        }
        case 'mira':
          if (e.t < cfg.mira * .75) e.dir = para;
          if (e.t >= cfg.mira) { vai(e, 'passo'); e.dealt = false; w.events.push({ type: 'dashAttack' }); }
          break;
        case 'passo': {
          const v = cfg.passoLen / cfg.passo;
          for (let falta = v * dt; falta > .01;) { const q = Math.min(6, falta); anda(w, e, cfg, e.dir, q / dt, dt); falta -= q;
            if (!e.dealt && Math.hypot(h.x - e.x, h.y - e.y) < 17 && C.hurtHero(w, cfg.dash, e.x - e.dir.x * 8, e.y - e.dir.y * 8, e)) e.dealt = true;
            if (e.state !== 'passo') break; }
          if (e.state === 'passo' && e.t >= cfg.passo) { w.fx.push({ kind: 'dust', x: e.x, y: e.y, t: 0 }); vai(e, 'recover'); }
          break;
        }
        case 'rola': {
          const k = e.t / cfg.rola;
          anda(w, e, cfg, e.dir, cfg.rolaSpeed * (1 - .55 * k), dt);
          if (e.t >= cfg.rola) { e.espera = .2; vai(e, 'ronda'); }
          break;
        }
        case 'recover':
          if (e.t >= cfg.recover) vai(e, 'ronda');
          break;
        case 'stagger':
          if (e.t >= .3) vai(e, 'ronda');
          break;
        default: vai(e, 'ronda');
      }
    },
    hit(w, e, amount) { return e.state === 'rola' || e.state === 'passo' ? null : amount; },
    hurt(w, e) { if (e.state !== 'rola' && e.state !== 'passo') vai(e, 'stagger'); },
    parried() {},
  });

  /* A sala onde ela caiu recebe a sombra, uma vez por expedição. */
  function entra(w, room) {
    const s = w.sombra;
    if (!s || s.vencida || room.cleared || room.id !== s.room || !X.comum(room)) return null;
    const livre = p => Math.hypot(p.x - w.hero.x, p.y - w.hero.y) > 96;
    const p = Pop().choose(room, 'sombra', 9, { accept: livre }) || Pop().choose(room, 'sombra-livre', 9, { hazards: false });
    if (!p) return null;
    const e = C.spawnEnemy({ type: 'sombra', x: p.x, y: p.y }, 4000);
    w.enemies.push(e);
    return e;
  }
  /* Cai com tudo o que levava. */
  function larga(w, e) {
    const s = w.sombra;
    if (!s || s.vencida) return;
    s.vencida = true;
    if (w.campaignRun) w.campaignRun.shadowDone = true;
    C.spawnLoot(w, e.x, e.y, [...(s.gold ? [{ id: 'coin', qty: s.gold }] : []), ...s.items.map(i => ({ ...i }))], 1.3);
    w.events.push({ type: 'shadowFell' });
  }

  const api = { entra, larga, NOMES };
  root.AuroraSombra = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

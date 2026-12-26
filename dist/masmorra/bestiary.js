/*
 * Bestiário do Arquivo das Marés: criaturas novas do capítulo.
 *  - Cascudo: caranguejo de casco. A frente do casco anula golpes leves; o golpe pesado racha o casco.
 *    Às vezes se fecha e rola pela sala; ao bater na parede fica tonto e vulnerável.
 *  - Mariposa de Cinza: voa em círculos, prepara e mergulha em linha reta. Atraída por braseiros acesos, onde se queima.
 *  - Ninho de Coral: fixo, pulsa e solta larvas. Destruí-lo desfaz as larvas.
 *  - Larva: pequena e rápida, dá botes curtos.
 */
(function (root) {
  'use strict';
  const TUNING = root.AuroraTuning || require('./tuning.js');
  const D = root.AuroraDungeon || require('./dungeon.js');
  const C = root.AuroraCombat || require('./combat.js');
  const Items = root.AuroraItems || require('./items.js');

  Object.assign(TUNING.enemies.eco, { label: 'Ecos' });
  Object.assign(TUNING.enemies.sentinela, { label: 'Sentinelas' });
  Object.assign(TUNING.enemies, {
    cascudo: {
      label: 'Cascudos', hp: 125, radius: 11, speed: 38, turn: 2.8, sight: 230, attackRange: 38,
      windup: 0.4, snap: 0.14, snapReach: 34, snapArc: 125, recover: 0.44, damage: 18,
      tuck: 0.56, rollSpeed: 196, rollTime: 1.45, rollDamage: 22, dizzy: 1.35, rollEvery: 4.8,
      shield: 0.2, knockResist: 0.78, impactZ: 11, material: 'stone',
    },
    mariposa: {
      label: 'Mariposas', hp: 48, radius: 8, speed: 74, orbit: 70, telegraph: 0.5, dive: 0.42, diveSpeed: 245,
      recover: 0.55, damage: 15, contactRadius: 10, knockResist: 0.15, impactZ: 25, material: 'ichor', fly: 20,
    },
    ninho: {
      label: 'Ninhos de Coral', hp: 155, radius: 15, every: 3.4, first: 1.2, pulse: 0.75, max: 4,
      knockResist: 1, impactZ: 14, material: 'ichor',
    },
    larva: {
      label: 'Larvas', hp: 24, radius: 6, speed: 84, sight: 400, attackRange: 28, windup: 0.28, lunge: 0.16, lungeSpeed: 230,
      recover: 0.44, damage: 11, contactRadius: 8, knockResist: 0, impactZ: 6, material: 'ichor',
    },
  });
  Object.assign(Items.TABLES, {
    cascudo: [['coin', 1, 4, 9], ['ore', 0.55], ['shroud', 0.2], ['bone', 0.25], ['equip', 0.08, { Comum: 4, Incomum: 4, Raro: 2 }]],
    mariposa: [['coin', 1, 2, 5], ['ember', 0.45], ['sap', 0.2]],
    ninho: [['coin', 1, 8, 14], ['gem', 0.3], ['shroud', 0.45], ['sap', 0.5], ['tonic', 0.25]],
    larva: [['coin', 0.4, 1, 2]],
  });

  const hero = w => w.hero;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const norm = (x, y) => { const m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m }; };
  const label = (w, e, text, color = '#f1e6cc') => w.fx.push({ kind: 'label', x: e.x, y: e.y - 46, text, color, t: 0 });

  // Caminha até um alvo contornando obstáculos (mesma navegação dos ecos).
  function walk(w, e, target, speed, dt, radius) {
    let goal = target;
    if (!D.clear(w.room, e.x, e.y, target.x - e.x, target.y - e.y, radius, false)) {
      if (!e.navCd) { e.path = D.findPath(w.room, e, target, radius); e.navCd = 0.4; }
      if (e.path?.length) {
        while (e.path.length > 1 && dist(e.path[0], e) < 5) e.path.shift();
        goal = e.path[0];
      }
    } else e.path = null;
    let { x: sx, y: sy } = norm(goal.x - e.x, goal.y - e.y);
    for (const o of w.enemies) {
      if (o === e || o.dying >= 0) continue;
      const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy);
      if (od > 0 && od < 24) { sx += (ox / od) * 0.7; sy += (oy / od) * 0.7; }
    }
    const d = norm(sx, sy);
    const p = D.sweep(w.room, e.x, e.y, d.x * speed * dt, d.y * speed * dt, radius, false);
    e.x = p.x; e.y = p.y;
    return d;
  }

  // ---------- Cascudo ----------
  function turnTowards(e, target, rate, dt) {
    const want = Math.atan2(target.y - e.y, target.x - e.x);
    let a = Math.atan2(e.face.y, e.face.x), diff = Math.atan2(Math.sin(want - a), Math.cos(want - a));
    a += Math.max(-rate * dt, Math.min(rate * dt, diff));
    e.face = { x: Math.cos(a), y: Math.sin(a) };
    return Math.abs(diff);
  }
  C.registerEnemy('cascudo', {
    spawn(e) { e.face = { x: 0, y: 1 }; e.rollCd = 2.5 + Math.random() * 2; },
    update(w, e, cfg, dt) {
      const h = hero(w), d = dist(e, h);
      e.rollCd = Math.max(0, e.rollCd - dt);
      switch (e.state) {
        case 'idle':
          if (d < cfg.sight || e.t > 1) { e.state = 'walk'; e.t = 0; }
          break;
        case 'walk': {
          const off = turnTowards(e, h, cfg.turn, dt);
          if (d < cfg.attackRange && off < 0.6 && e.t > 0.35) { e.state = 'windup'; e.t = 0; break; }
          if (!e.rollCd && d > 70 && d < 240 && D.lineFree(w.room, e, h)) { e.state = 'tuck'; e.t = 0; w.events.push({ type: 'shellTuck' }); break; }
          walk(w, e, h, cfg.speed * (w.tide?.wet?.(e.x, e.y) ? 1.5 : 1), dt, cfg.radius - 2);
          break;
        }
        case 'windup':
          turnTowards(e, h, cfg.turn * 0.6, dt);
          if (e.t >= cfg.windup) { e.state = 'snap'; e.t = 0; e.dealt = false; w.events.push({ type: 'pincer' }); }
          break;
        case 'snap': {
          if (!e.dealt && d < cfg.snapReach + 6) {
            const to = norm(h.x - e.x, h.y - e.y), dot = to.x * e.face.x + to.y * e.face.y;
            if (dot > Math.cos(cfg.snapArc / 2 * Math.PI / 180) && C.hurtHero(w, cfg.damage, e.x, e.y, e)) e.dealt = true;
          }
          if (e.t >= cfg.snap) { e.state = 'recover'; e.t = 0; }
          break;
        }
        case 'recover':
          if (e.t >= cfg.recover) { e.state = 'walk'; e.t = 0; }
          break;
        case 'tuck':
          // Fecha-se no casco e mira: o brilho avisa a direção do rolamento.
          if (e.t < cfg.tuck * 0.75) e.dir = norm(h.x - e.x, h.y - e.y);
          if (e.t >= cfg.tuck) { e.state = 'roll'; e.t = 0; e.dealt = false; e.bounces = 0; w.events.push({ type: 'shellRoll' }); }
          break;
        case 'roll': {
          const step = cfg.rollSpeed * dt;
          const p = D.sweep(w.room, e.x, e.y, e.dir.x * step, e.dir.y * step, cfg.radius - 2, false);
          const moved = Math.hypot(p.x - e.x, p.y - e.y);
          e.x = p.x; e.y = p.y; e.spin = (e.spin || 0) + moved;
          if (!e.dealt && dist(e, h) < cfg.radius + 8) { if (C.hurtHero(w, cfg.rollDamage, e.x, e.y, e)) e.dealt = true; }
          if (p.hit && moved < step * 0.5) {
            // Bateu na parede: fica tonto, de casco exposto.
            w.fx.push({ kind: 'shock', x: e.x, y: e.y, t: 0 });
            w.events.push({ type: 'shellCrash' });
            e.state = 'dizzy'; e.t = 0; e.rollCd = cfg.rollEvery;
            label(w, e, 'Tonto!', '#ffe08a');
          } else if (e.t >= cfg.rollTime) { e.state = 'recover'; e.t = 0; e.rollCd = cfg.rollEvery; }
          break;
        }
        case 'dizzy':
          if (e.t >= cfg.dizzy) { e.state = 'walk'; e.t = 0; }
          break;
        case 'stagger':
          if (e.t >= 0.3) { e.state = 'walk'; e.t = 0; }
          break;
        default: e.state = 'walk'; e.t = 0;
      }
    },
    hit(w, e, amount, knock, dir) {
      const cfg = TUNING.enemies.cascudo;
      if (e.state === 'dizzy') return Math.round(amount * 1.5);
      if (e.state === 'stagger') return amount;
      const facing = -(dir.x * e.face.x + dir.y * e.face.y); // > 0 quando o golpe vem pela frente
      if (e.state === 'roll' || e.state === 'tuck' || facing > 0.35) {
        if (knock >= 150 && e.state !== 'roll') {
          label(w, e, 'Casco rachado!', '#ffe08a');
          w.events.push({ type: 'shellBreak' });
          e.state = 'stagger'; e.t = -0.9;
          return amount;
        }
        const reduced = e.state === 'roll' ? 0 : Math.max(1, Math.round(amount * cfg.shield));
        w.fx.push({ kind: 'block', x: e.x + e.face.x * 8, y: e.y - 10 + e.face.y * 5, t: 0 });
        w.events.push({ type: 'shellBlock' });
        if (!reduced) { w.hitstop = Math.max(w.hitstop, 0.05); return null; }
        if (!e.warned) { e.warned = true; label(w, e, 'Ataque pelas costas!', '#cfe8ff'); }
        return reduced;
      }
      return amount;
    },
    hurt(w, e) { if (['walk', 'recover', 'idle'].includes(e.state) && e.hp < e.maxHp * 0.5 && !e.rollCd) e.rollCd = 0.6; },
    parried(w, e, away) { if (e.state === 'snap') { e.state = 'stagger'; e.t = -0.8; e.vx = -away.x * 90; e.vy = -away.y * 90; } },
  });

  // ---------- Mariposa de Cinza ----------
  function nearestFlame(w, e, range) {
    let best = null, bd = range;
    for (const p of w.room.props) if (p.kind === 'brazier' && p.lit !== false && !p.broken) { const d = dist(p, e); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  C.registerEnemy('mariposa', {
    spawn(e) { e.orbit = Math.random() * Math.PI * 2; e.spinDir = Math.random() < 0.5 ? -1 : 1; e.fly = TUNING.enemies.mariposa.fly; },
    update(w, e, cfg, dt) {
      const h = hero(w);
      e.flap = (e.flap || 0) + dt * 14;
      const lit = (w.room.dark ? nearestFlame(w, e, 120) : null) || root.AuroraLightPuzzle?.lure(w, e) || null;
      switch (e.state) {
        case 'idle':
          if (e.t > 0.5) { e.state = 'circle'; e.t = 0; }
          break;
        case 'circle': {
          // Atraída pela chama ou pelo feixe dos espelhos: rodeia a luz e se queima.
          const center = lit && (e.lure || Math.random() < dt * 0.5) ? lit : h;
          if (center === lit) { e.lure = true; if (dist(e, lit) < 30 && !(e.burn > 0)) { e.burn = 2; e.burnTick = 0.3; w.events.push({ type: 'mothBurn' }); } }
          e.orbit += e.spinDir * dt * (center === h ? 1.5 : 2.6);
          const r = center === h ? cfg.orbit + Math.sin(e.t * 2) * 12 : 22;
          const target = { x: center.x + Math.cos(e.orbit) * r, y: center.y + Math.sin(e.orbit) * r * 0.8 };
          const d = norm(target.x - e.x, target.y - e.y), step = Math.min(dist(target, e), cfg.speed * dt * 1.3);
          e.x = Math.max(D.INNER.x0 + 8, Math.min(D.INNER.x1 - 8, e.x + d.x * step));
          e.y = Math.max(D.INNER.y0 + 8, Math.min(D.INNER.y1 - 8, e.y + d.y * step));
          if (e.lure && e.t > 2.6) { e.lure = false; e.t = 0; }
          if (!e.lure && e.t > 1.6 + (e.id % 3) * 0.5 && dist(e, h) < 150) { e.state = 'telegraph'; e.t = 0; w.events.push({ type: 'mothScreech' }); }
          break;
        }
        case 'telegraph':
          if (e.t < cfg.telegraph * 0.75) e.dir = norm(h.x - e.x, h.y - e.y);
          if (e.t >= cfg.telegraph) { e.state = 'dive'; e.t = 0; e.dealt = false; }
          break;
        case 'dive': {
          e.x = Math.max(D.INNER.x0 + 6, Math.min(D.INNER.x1 - 6, e.x + e.dir.x * cfg.diveSpeed * dt));
          e.y = Math.max(D.INNER.y0 + 6, Math.min(D.INNER.y1 - 6, e.y + e.dir.y * cfg.diveSpeed * dt));
          e.fly = cfg.fly * (1 - Math.sin(Math.min(1, e.t / cfg.dive) * Math.PI) * 0.7);
          if (!e.dealt && dist(e, h) < cfg.contactRadius + 6) { if (C.hurtHero(w, cfg.damage, e.x, e.y, e)) e.dealt = true; }
          if (e.t >= cfg.dive) { e.state = 'recover'; e.t = 0; }
          break;
        }
        case 'recover':
          e.fly += (cfg.fly - e.fly) * Math.min(1, dt * 5);
          if (e.t >= cfg.recover) { e.state = 'circle'; e.t = 0; e.orbit = Math.atan2(e.y - h.y, e.x - h.x); }
          break;
        case 'stagger':
          if (e.t >= 0.35) { e.state = 'circle'; e.t = 0; }
          break;
        default: e.state = 'circle'; e.t = 0;
      }
    },
    hurt(w, e) { if (e.state !== 'dive') { e.state = 'stagger'; e.t = 0; } },
    parried(w, e, away) { e.state = 'stagger'; e.t = -0.6; e.vx = -away.x * 140; e.vy = -away.y * 140; },
  });

  // ---------- Ninho de Coral e larvas ----------
  C.registerEnemy('ninho', {
    spawn(e) { e.next = TUNING.enemies.ninho.first; e.brood = []; },
    update(w, e, cfg, dt) {
      e.brood = e.brood.filter(l => l.dying < 0 && w.enemies.includes(l));
      if (e.state === 'pulse') {
        if (e.t >= cfg.pulse) {
          const a = Math.random() * Math.PI * 2;
          let spot = null;
          for (let k = 0; k < 8 && !spot; k++) {
            const x = e.x + Math.cos(a + k * 0.8) * 24, y = e.y + Math.sin(a + k * 0.8) * 20;
            if (!D.blockedLocal(w.room, x, y, 7, false)) spot = { x, y };
          }
          if (spot) {
            const larva = C.spawnEnemy({ type: 'larva', x: spot.x, y: spot.y }, 1000 + (w.larvaId = (w.larvaId || 0) + 1));
            larva.state = 'chase'; larva.t = 0; larva.parent = e; larva.hatch = 0;
            w.enemies.push(larva); e.brood.push(larva);
            w.fx.push({ kind: 'splash', x: spot.x, y: spot.y - 6, dx: 0, dy: 0, material: 'ichor', power: 0.5, t: 0, seed: Math.random() * 99 });
            w.events.push({ type: 'larvaBorn' });
          }
          e.state = 'idle'; e.t = 0; e.next = cfg.every;
        }
        return;
      }
      e.next -= dt;
      if (e.next <= 0 && e.brood.length < cfg.max) { e.state = 'pulse'; e.t = 0; w.events.push({ type: 'nestPulse' }); }
    },
    hit(w, e, amount) { return amount; },
    hurt(w, e) {
      if (e.hp > 0) return;
    },
  });
  C.registerEnemy('larva', {
    spawn(e) { e.noLoot = false; },
    update(w, e, cfg, dt) {
      if (e.parent && e.parent.dying >= 0) {
        // O ninho caiu: a larva se desfaz.
        e.hp = 0; e.dying = 0; e.state = 'dying'; e.noLoot = true;
        w.kills.larva = (w.kills.larva || 0) + 1;
        w.events.push({ type: 'enemyDied', enemy: 'larva' });
        return;
      }
      if (e.state === 'idle') { e.state = 'chase'; e.t = 0; }
      C.updateEco(w, e, cfg, dt);
    },
    hurt(w, e) { e.state = 'stagger'; e.t = 0; },
    parried(w, e, away) { e.state = 'stagger'; e.t = -0.7; e.vx = -away.x * 140; e.vy = -away.y * 140; },
  });

  const api = { types: ['cascudo', 'mariposa', 'ninho', 'larva'] };
  root.AuroraBestiary = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

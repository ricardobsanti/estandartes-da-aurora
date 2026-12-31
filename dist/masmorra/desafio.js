/*
 * Desafio (0.57): o que torna os capítulos difíceis, sem desenhar nada.
 *  - Postura: golpe leve já não corta o ataque de ninguém. Acertos seguidos, o golpe final, as técnicas e
 *    o aparo enchem a postura; cheia, a criatura fica aberta: parada e mais fácil de ferir.
 *  - Marcados: em algumas salas, uma criatura carrega uma marca (couraça, vulto, estopim ou elo).
 *  - Emboscada: em algumas salas, vencida a primeira leva, chega outra.
 * Só vale nos capítulos (floor.difficulty) e nunca na batalha por turnos.
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon || require('./dungeon.js');
  const C = () => root.AuroraCombat || require('./combat.js');
  const Pop = () => root.AuroraExpeditionPopulation || require('../isometrico/expedition-population.js');

  const POSTURA = {
    eco: 4, sentinela: 4, cascudo: 6, mariposa: 3, espinheiro: 5, caramujo: 5.4, escudeiro: 6.4, esporeira: 4.6,
    loboMusgo: 5, javaliCasca: 8, sapoRibeiro: 5, vespaAmbar: 4, tocoVivo: 6.6, louvaOrquidea: 7, ourico: 5, fagulha: 4.4, cincerro: 4.6, boneco: 6, apagavelas: 4.8, lebre: 4.8, calado: 6, sincelo: 4.6, fiandeira: 5.4, novico: 5.6, badalo: 5.2, coruja: 4.6, flamula: 5, estrela: 5.2, nevoa: 5.6, breu: 4.8, mariposaoca: 4.4, carregador: 6, semrosto: 5.6, cuco: 5.2, debaixo: 7,
    guardiaoPonte: 13, sombra: 7, vigia: 13, regente: 15, cervalAntigo: 17, guardia: 18,
  };
  const PESO = { leve: 1, arranque: 1.5, tecnica: 1.7, pesado: 2.4 };
  const ABERTO = { comum: 1.25, forte: 1.7, chefe: 2.2 }, ESFRIA = 2, FERE = { comum: 1.45, chefe: 1.3 };
  const MARCAS = {
    couraca: { tons: ['#33485e', '#7fa6bd', '#d9f1f7'] },
    vulto: { tons: ['#3a2466', '#8f66d8', '#e2ccff'] },
    estopim: { tons: ['#6e2030', '#ee6b2c', '#ffdf7e'] },
    elo: { tons: ['#1d4a3c', '#58b98c', '#d6ffe0'] },
  };
  const ESTOPIM = { life: .95, r: 46, damage: 20, enemy: 45 }, ELO = { every: 2.6, r: 112, heal: .07 };
  const ONDA = { aviso: .95 };
  // Quem prepara, dispara ou descansa segue o ritmo do capítulo; o deslocamento do bote, não.
  const RITMADOS = new Set(['idle', 'windup', 'telegraph', 'recover', 'tuck', 'circle']);
  const ATACANDO = new Set(['windup', 'lunge', 'telegraph', 'dive', 'snap', 'roll', 'tuck']), PREPARANDO = new Set(['windup', 'telegraph', 'tuck']);
  const SEM_PASSO = new Set(['sentinela', 'esporeira', 'regente']); // sem estado de cambaleio próprio

  const tier = w => w.floor?.difficulty || null;
  const ativo = w => !!tier(w) && !w.battle;
  const limite = e => POSTURA[e.boss && e.type === 'sentinela' ? 'vigia' : e.type] || 0;
  const hash = s => Array.from(s).reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 23);
  const sorte = (w, room, key) => D.rng(((w.floor.seed >>> 0) ^ hash(room.id + ':' + key)) >>> 0);
  const estado = w => w.desafio || (w.desafio = { estopins: [], elos: [], sinais: [] });
  // Sala comum de combate: sem chefe, sem mini-chefe e com criaturas para enfrentar.
  const comum = room => room.spawns?.length > 0 && !room.boss && !room.miniboss && !room.forest?.miniboss;

  /* ---------- Postura ---------- */
  function dano(w, e, amount) {
    if (!ativo(w)) return amount;
    if (e.aberto > 0) return Math.max(1, Math.round(amount * (e.boss ? FERE.chefe : FERE.comum)));
    if (e.marca === 'couraca' && !e.rachada) return Math.max(1, Math.round(amount * .45));
    return amount;
  }
  function abre(w, e) {
    const forte = e.miniboss || e.type === 'sombra';
    e.aberto = e.abertoTotal = e.boss ? ABERTO.chefe : forte ? ABERTO.forte : ABERTO.comum;
    e.poise = 0;
    e.forestFrom = e.state; e.forestBeatAt = w.time; e.flank = null; e.secondCut = false;
    e.state = SEM_PASSO.has(e.type) ? 'idle' : 'stagger'; e.t = 0; e.glow = 0;
    if (e.boss && w.bossState) { w.bossState.cast = null; w.bossState.next = Math.max(w.bossState.next || 0, 1); }
    if (e.marca === 'couraca' && !e.rachada) { e.rachada = true; C().splatter(w, e.x, e.y, { x: 0, y: 0 }, 'stone', 1.6); }
    w.hitstop = Math.max(w.hitstop, .12);
    w.fx.push({ kind: 'postura', x: e.x, y: e.y, z: C().enemyTuning(e).impactZ ?? 14, big: !!e.boss, t: 0 });
    w.events.push({ type: 'postureBreak', enemy: e.type, boss: !!e.boss });
  }
  /* Depois do dano, com a criatura ainda de pé. true = a reação já está decidida (não cambaleia). */
  function golpe(w, e, knock, dir, opts = {}) {
    if (dir) { e.forestHitDir = { ...dir }; e.forestHitPower = Math.min(1, (knock || 60) / 180); }
    if (e.aberto > 0) return true;
    const P = limite(e);
    if (!P) return false;
    if (opts.ambient) return true;
    const peso = opts.peso ?? (opts.element ? PESO.tecnica : knock >= 250 ? (e.boss ? 6 : P) : knock >= 150 ? PESO.pesado : PESO.leve);
    e.poise = (e.poise || 0) + peso; e.poiseAt = w.time;
    if (e.poise >= P - 1e-6) { abre(w, e); return true; }
    if (ATACANDO.has(e.state)) return !(peso >= PESO.pesado && PREPARANDO.has(e.state));
    if (w.time < (e.firmeAte || 0)) return true;
    e.firmeAte = w.time + 1.7; // um cambaleio curto, e depois a criatura aguenta firme
    return false;
  }
  function aparado(w, e) {
    if (!ativo(w) || !e || e.dying >= 0 || !limite(e)) return;
    if (!e.boss && !e.miniboss) { abre(w, e); return; }
    e.poise = (e.poise || 0) + 5; e.poiseAt = w.time;
    if (e.poise >= limite(e)) abre(w, e);
  }
  /* Quanto o tempo da criatura corre neste passo (0 = aberta). */
  function ritmo(w, e, dt) {
    if (!ativo(w)) return 1;
    if (e.aberto > 0) { e.aberto = Math.max(0, e.aberto - dt); if (!e.aberto) e.firmeAte = w.time + 1.2; return 0; }
    if (e.poise > 0 && w.time - e.poiseAt > ESFRIA) e.poise = Math.max(0, e.poise - limite(e) * .4 * dt);
    return (RITMADOS.has(e.state) ? tier(w).pace || 1 : 1) * (e.marca === 'vulto' ? 1.28 : 1);
  }

  /* ---------- Entrada na sala: marcas e emboscada ---------- */
  function marca(w, e, tipo) {
    e.marca = tipo; e.eloT = 0; e.rachada = false;
    e.maxHp = Math.round(e.maxHp * 1.35); e.hp = e.maxHp; e.chip = e.maxHp;
  }
  function sorteia(random, total) {
    const lista = ['couraca', 'vulto', 'estopim', ...(total >= 3 ? ['elo'] : [])];
    return lista[Math.floor(random() * lista.length)];
  }
  function entra(w, room) {
    w.desafio = null;
    const t = tier(w);
    if (!t || !comum(room)) return;
    w.ultimaSala = room.id;
    if (room.cleared) return;
    if (!room.desafio) {
      const r = sorte(w, room, 'marca'), alvos = room.spawns.map((s, i) => [s, i]).filter(([s]) => limite(s));
      const marcado = alvos.length && r() < t.marks ? { i: alvos[Math.floor(r() * alvos.length)][1], tipo: sorteia(r, room.spawns.length) } : null;
      const o = sorte(w, room, 'onda'), tipos = room.spawns.map(s => s.type).filter(type => limite({ type }));
      // Sala com enigma, selo ou travessia já tem o próprio problema; nas grandes, as portas ficam abertas.
      const cabe = tipos.length >= 2 && !room.sealed && !room.roam && !room.light && !room.traversal && !room.gap && !room.garden?.plates?.length && !room.forest?.puzzle;
      const n = Math.min(4, Math.ceil(tipos.length / 2));
      room.desafio = { marcado, onda: cabe && o() < t.wave ? { tipos: Array.from({ length: n }, () => tipos[Math.floor(o() * tipos.length)]), marca: o() < t.marks ? sorteia(o, n) : null } : null };
    }
    const m = room.desafio.marcado, e = m && w.enemies[m.i];
    if (e && !e.marca) marca(w, e, m.tipo);
  }
  const temOnda = w => ativo(w) && !!w.room.desafio?.onda && !w.room.desafio.onda.feita;
  /* A primeira leva caiu: avisa no chão e traz a segunda. true = a sala ainda não acabou. */
  function onda(w, dt) {
    if (!temOnda(w)) return false;
    const O = w.room.desafio.onda, X = estado(w);
    if (!O.pontos) {
      O.t = 0; O.pontos = [];
      for (const [i, type] of O.tipos.entries()) {
        const radius = C().enemyTuning({ type }).radius || 10, longe = p => Math.hypot(p.x - w.hero.x, p.y - w.hero.y) > 74;
        const p = Pop().choose(w.room, 'onda:' + i, radius, { occupied: O.pontos, accept: longe }) || Pop().choose(w.room, 'onda-livre:' + i, radius, { occupied: O.pontos, hazards: false });
        if (p) O.pontos.push({ x: p.x, y: p.y, radius, type });
      }
      if (!O.pontos.length) { O.feita = true; return false; }
      X.sinais = O.pontos.map(p => ({ x: p.x, y: p.y, t: 0, life: ONDA.aviso }));
      w.events.push({ type: 'ambush' });
    }
    O.t += dt;
    if (O.t < ONDA.aviso) return true;
    O.feita = true;
    for (const [i, p] of O.pontos.entries()) {
      const e = C().spawnEnemy({ type: p.type, x: p.x, y: p.y }, 3000 + i);
      e.state = 'idle'; e.t = .3;
      w.enemies.push(e);
      w.fx.push({ kind: 'puff', x: p.x, y: p.y - 10, t: 0 });
      if (i === 0 && O.marca) marca(w, e, O.marca);
    }
    w.events.push({ type: 'summon' });
    return true;
  }

  /* ---------- Morte e quadro ---------- */
  function morte(w, e) {
    if (e.marca !== 'estopim' || !ativo(w)) return;
    estado(w).estopins.push({ x: e.x, y: e.y, t: 0, r: ESTOPIM.r, life: ESTOPIM.life });
    w.events.push({ type: 'fuseLit' });
  }
  function passo(w, dt) {
    if (!w.desafio && !w.enemies.some(e => e.marca)) return;
    const X = estado(w), h = w.hero;
    for (const s of X.sinais) s.t += dt;
    X.sinais = X.sinais.filter(s => s.t < s.life);
    for (const z of X.estopins) {
      if ((z.t += dt) < z.life || z.done) continue;
      z.done = true;
      w.fx.push({ kind: 'estopim', x: z.x, y: z.y, r: z.r, t: 0 });
      w.events.push({ type: 'fuseBurst' });
      if (Math.hypot(h.x - z.x, h.y - z.y) < z.r && !(h.lift > 6)) C().hurtHero(w, Math.round(ESTOPIM.damage * (tier(w)?.damage || 1)), z.x, z.y, null);
      for (const e of w.enemies) {
        const dx = e.x - z.x, dy = e.y - z.y, d = Math.hypot(dx, dy) || 1;
        if (e.dying < 0 && d < z.r + e.radius) C().damageEnemy(w, e, ESTOPIM.enemy, 120, { x: dx / d, y: dy / d }, { hitstop: 0, ambient: true });
      }
    }
    X.estopins = X.estopins.filter(z => !z.done);
    for (const e of w.enemies) {
      if (e.marca !== 'elo' || e.dying >= 0 || e.aberto > 0 || w.grace > 0) continue;
      if ((e.eloT += dt) < ELO.every) continue;
      e.eloT = 0;
      for (const o of w.enemies) {
        if (o === e || o.dying >= 0 || o.hp >= o.maxHp || o.boss || Math.hypot(o.x - e.x, o.y - e.y) > ELO.r) continue;
        o.hp = Math.min(o.maxHp, o.hp + Math.ceil(o.maxHp * ELO.heal)); o.chip = Math.max(o.chip, o.hp);
        X.elos.push({ de: e, para: o, t: 0, life: .7 });
      }
      if (X.elos.length) w.events.push({ type: 'markHeal' });
    }
    for (const q of X.elos) q.t += dt;
    X.elos = X.elos.filter(q => q.t < q.life);
  }

  const api = { POSTURA, PESO, MARCAS, ESTOPIM, ELO, ONDA, ativo, limite, dano, golpe, abre, aparado, ritmo, entra, comum, temOnda, onda, morte, passo, marca };
  root.AuroraDesafio = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

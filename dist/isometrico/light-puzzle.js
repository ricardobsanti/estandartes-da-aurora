/*
 * Enigmas de luz (0.47.0). Usados nos Capítulos I e II.
 *  - Espelhos: giram 90° a cada golpe (ou com F). A face espelhada liga dois lados vizinhos;
 *    a luz que chega pelas costas do espelho para ali.
 *  - Prismas: giram 120° a cada golpe e dividem a luz branca em três cores, para a esquerda,
 *    para a frente e para a direita. A luz colorida atravessa o prisma sem mudar.
 *  - Alvos: o selo da porta aceita qualquer luz. Cada flor só desabrocha com a própria cor.
 * Os feixes andam nos eixos do mundo. Mariposas no caminho bloqueiam a luz e se queimam nela.
 * Todos os alvos precisam ficar acesos ao mesmo tempo por um instante para o selo ceder.
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon || require('../masmorra/dungeon.js');
  const STEP = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
  const LEFT = { n: 'w', w: 's', s: 'e', e: 'n' }, RIGHT = { n: 'e', e: 's', s: 'w', w: 'n' };
  const MIRROR = [['n', 'e'], ['e', 's'], ['s', 'w'], ['w', 'n']];
  const SPECTRUM = ['rosa', 'verde', 'azul'];
  const COLORS = { luz: [255, 214, 140], branca: [255, 246, 222], rosa: [255, 150, 205], verde: [150, 240, 170], azul: [150, 210, 255] };
  const NAMES = { rosa: 'rosa', verde: 'verde', azul: 'azul' };
  const BOUNDS = { x0: 44, y0: 76, x1: 468, y1: 310 };
  const HOLD = 1.1;
  const white = c => c === 'luz' || c === 'branca';

  function setup(room, def) {
    if (!def) return;
    const add = (kind, x, y, extra) => { const p = D.piece(kind, x, y, extra); room.props.push(p); return p; };
    const solid = (r, height) => ({ r, blockers: [[0, 0, r]], height });
    const light = { mode: def.mode || 'seal', emitters: [], pieces: [], targets: [], beams: [], hits: [], solved: false, hold: 0 };
    for (const [x, y, dir, color = 'luz'] of def.emitters) light.emitters.push(add('lightEmitter', x, y, { ...solid(8, 34), dir, color }));
    for (const [kind, x, y, state] of def.pieces) {
      light.pieces.push(add(kind === 'prism' ? 'lightPrism' : 'lightMirror', x, y, { ...solid(9, 30), state, start: state, turnedAt: -9, style: def.style || 'bronze' }));
    }
    for (const [kind, x, y, color] of def.targets) {
      const flower = kind === 'flower';
      light.targets.push(add(flower ? 'lightFlower' : 'lightSeal', x, y, { ...(flower ? solid(8, 24) : { r: 0, blockers: [], height: 0 }), color: color || null, on: false, glow: 0, wrong: false }));
    }
    room.light = light;
  }

  /* Percorre os feixes a partir das fontes. "blockers" são as mariposas vivas. */
  function trace(light, blockers = []) {
    const beams = [], hits = [], seen = new Set();
    const queue = light.emitters.map(p => ({ x: p.x, y: p.y, dir: p.dir, color: p.color, from: p }));
    for (let guard = 0; queue.length && guard < 48; guard++) {
      const ray = queue.shift(), [dx, dy] = STEP[ray.dir];
      let best = null, bt = dx > 0 ? BOUNDS.x1 - ray.x : dx < 0 ? ray.x - BOUNDS.x0 : dy > 0 ? BOUNDS.y1 - ray.y : ray.y - BOUNDS.y0;
      const consider = (obj, tolerance, kind) => {
        const t = (obj.x - ray.x) * dx + (obj.y - ray.y) * dy, off = Math.abs((obj.x - ray.x) * dy - (obj.y - ray.y) * dx);
        if (obj !== ray.from && t > 2 && off <= tolerance && t < bt) { bt = t; best = { obj, kind }; }
      };
      for (const p of light.pieces) consider(p, 3, 'piece');
      for (const p of light.targets) consider(p, 6, 'target');
      for (const e of blockers) consider(e, (e.radius || 8) + 2, 'moth');
      const beam = { x0: ray.x, y0: ray.y, x1: ray.x + dx * bt, y1: ray.y + dy * bt, color: ray.color, dir: ray.dir, end: best ? best.kind : 'wall' };
      beams.push(beam);
      if (!best) continue;
      if (best.kind === 'moth') { hits.push({ moth: best.obj, color: ray.color }); continue; }
      if (best.kind === 'target') { hits.push({ target: best.obj, color: ray.color }); continue; }
      const p = best.obj, key = p.x + ',' + p.y + ',' + ray.dir + ',' + ray.color;
      if (seen.has(key)) continue;
      seen.add(key);
      if (p.kind === 'lightMirror') {
        const from = OPP[ray.dir], pair = MIRROR[p.state % 4];
        if (!pair.includes(from)) { beam.end = 'back'; continue; }
        queue.push({ x: p.x, y: p.y, dir: pair[0] === from ? pair[1] : pair[0], color: ray.color, from: p });
      } else if (white(ray.color)) {
        const k = p.state % 3;
        [LEFT[ray.dir], ray.dir, RIGHT[ray.dir]].forEach((dir, i) => queue.push({ x: p.x, y: p.y, dir, color: SPECTRUM[(k + i) % 3], from: p }));
      } else queue.push({ x: p.x, y: p.y, dir: ray.dir, color: ray.color, from: p });
    }
    return { beams, hits };
  }

  /* Alvos acesos por um conjunto de feixes (o selo aceita qualquer luz; a flor, só a sua cor). */
  function lit(light, hits) {
    return light.targets.map(t => hits.some(h => h.target === t && (!t.color || h.color === t.color)));
  }

  function turn(w, p) {
    const light = w.room?.light;
    if (!light || light.solved) return false;
    p.state = (p.state + 1) % (p.kind === 'lightPrism' ? 3 : 4);
    p.turnedAt = w.time;
    w.events.push({ type: 'lightTurn', prism: p.kind === 'lightPrism' });
    return true;
  }

  // Cada golpe gira uma vez cada peça ao alcance (a identidade do passo do combo marca o golpe).
  function strike(w, light) {
    const h = w.hero, step = h.attackStep;
    if (h.state !== 'attack' || !step || h.t < step.windup || h.t > step.windup + step.active) return;
    for (const p of light.pieces) {
      if (p.turnedBy === step) continue;
      const d = Math.hypot(p.x - h.x, p.y - h.y);
      const a = Math.atan2(p.y - h.y, p.x - h.x) - Math.atan2(h.attackDir.y, h.attackDir.x), diff = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (d < step.reach + 14 && (d < 18 || diff < step.arc * Math.PI / 360)) { p.turnedBy = step; turn(w, p); }
    }
  }

  function solve(w, light) {
    light.solved = true;
    light.solvedAt = w.time;
    w.room.sealed = false;
    for (const t of light.targets) t.on = true;
    w.events.push({ type: 'sealOpen' });
    const text = light.mode === 'flowers' ? 'As três flores se abriram!' : 'O selo absorveu a luz!';
    w.fx.push({ kind: 'label', x: w.hero.x, y: w.hero.y - 50, text, color: '#ffe08a', t: 0 });
  }

  function update(w, dt) {
    const light = w.room?.light;
    if (!light) return;
    if (!light.solved) strike(w, light);
    const moths = (w.enemies || []).filter(e => e.dying < 0 && e.type === 'mariposa');
    const { beams, hits } = trace(light, light.solved ? [] : moths);
    light.beams = beams; light.hits = hits;
    const on = lit(light, hits);
    light.targets.forEach((t, i) => {
      const was = t.on;
      t.on = light.solved || on[i];
      t.wrong = !t.on && !!t.color && hits.some(h => h.target === t);
      t.glow += ((t.on ? 1 : 0) - t.glow) * Math.min(1, dt * 6);
      if (t.on && !was && !light.solved) w.events.push({ type: 'lightTarget' });
    });
    // A luz queima devagar as mariposas que a bloqueiam.
    for (const h of hits) if (h.moth && !(h.moth.burn > 0)) { h.moth.burn = 1.5; h.moth.burnTick = .3; w.events.push({ type: 'mothBurn' }); }
    if (light.solved) return;
    light.hold = on.every(Boolean) ? light.hold + dt : Math.max(0, light.hold - dt * 2);
    if (light.hold >= HOLD) solve(w, light);
  }

  function target(w) {
    const light = w.room?.light;
    if (!light || light.solved || !['move', 'guard'].includes(w.hero.state)) return null;
    let best = null, bd = 36;
    for (const p of light.pieces) { const d = Math.hypot(p.x - w.hero.x, p.y - w.hero.y); if (d < bd) { bd = d; best = p; } }
    return best ? { text: best.kind === 'lightPrism' ? 'Girar prisma' : 'Girar espelho', act: () => turn(w, best) } : null;
  }

  /* Ponto do feixe mais próximo: atrai as mariposas para a luz. */
  function lure(w, e, range = 150) {
    const light = w.room?.light;
    if (!light?.beams.length || light.solved) return null;
    let best = null, bd = range;
    for (const b of light.beams) {
      const dx = b.x1 - b.x0, dy = b.y1 - b.y0, k = Math.max(0, Math.min(1, ((e.x - b.x0) * dx + (e.y - b.y0) * dy) / (dx * dx + dy * dy || 1)));
      const x = b.x0 + dx * k, y = b.y0 + dy * k, d = Math.hypot(e.x - x, e.y - y);
      if (d < bd) { bd = d; best = { x, y }; }
    }
    return best;
  }

  /* Luzes do quadro: fontes, alvos acesos e, nas salas escuras, o próprio feixe. */
  function lights(w) {
    const room = w.room, light = room?.light;
    if (!light) return [];
    const out = light.emitters.map(p => ({ x: p.x, y: p.y, z: 30, radius: 78, color: COLORS[p.color] }));
    if (room.dark) for (const b of light.beams) {
      const n = Math.max(1, Math.round(Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 50));
      for (let i = 1; i <= n; i++) out.push({ x: b.x0 + (b.x1 - b.x0) * i / n, y: b.y0 + (b.y1 - b.y0) * i / n, z: 18, radius: 46, color: COLORS[b.color] });
    }
    for (const t of light.targets) if (t.glow > .05) out.push({ x: t.x, y: t.y, z: 20, radius: 50 + 50 * t.glow, color: COLORS[t.color || 'luz'] });
    return out;
  }

  /* Situação para a linha de estado do HUD. */
  function status(room) {
    const light = room?.light;
    if (!light || light.solved) return null;
    if (light.mode === 'flowers') return 'Prismas · flores acesas ' + light.targets.filter(t => t.on).length + '/' + light.targets.length + ' · golpeie para girar';
    return 'Espelhos · leve a luz até o selo da porta · golpeie para girar';
  }

  const api = { STEP, MIRROR, SPECTRUM, COLORS, NAMES, BOUNDS, HOLD, setup, trace, lit, turn, update, target, lure, lights, status };
  root.AuroraLightPuzzle = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

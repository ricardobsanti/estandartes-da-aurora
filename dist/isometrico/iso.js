/*
 * Protótipo isométrico: a simulação continua em coordenadas planas (dungeon.js/combat.js);
 * aqui o mundo é projetado em isométrico 2:1. Piso, paredes e laterais da plataforma são
 * gerados pixel a pixel (sem distorcer arte de outra perspectiva).
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon;
  const R = root.AuroraRender;
  const Decor = root.AuroraDecor;
  const { W, INNER, DOOR, DOOR_HALF } = D;

  const K = 0.62; // escala da projeção
  const WALL = 62; // altura das paredes do fundo (px de tela)
  const DEPTH = 30; // espessura visível da plataforma
  const STUB = 34; // comprimento das passagens nas bordas da frente


  const proj = (x, y) => ({ x: (x - y) * K, y: ((x + y) * K) / 2 });
  const unproj = (sx, sy) => ({ x: (sx / K + (2 * sy) / K) / 2, y: ((2 * sy) / K - sx / K) / 2 });
  const S2 = Math.SQRT1_2;
  // Área pré-desenhada calculada a partir do tamanho da sala.
  const BAKE = (() => {
    const left = proj(INNER.x0, INNER.y1 + STUB).x, right = proj(INNER.x1 + STUB, INNER.y0).x;
    const top = proj(INNER.x0, INNER.y0).y - WALL, bottom = proj(INNER.x1 + STUB, INNER.y1 + STUB).y + DEPTH;
    const pad = 40;
    return { w: Math.ceil(right - left + pad * 2), h: Math.ceil(bottom - top + pad * 2), ox: Math.ceil(-left + pad), oy: Math.ceil(-top + pad) };
  })();
  // Direções de tela → mundo (direita na tela = +x−y no mundo).
  const screenToWorld = (d) => { const x = (d.x + d.y) * S2, y = (d.y - d.x) * S2; const m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m }; };
  const worldToScreen = (d) => { const p = { x: d.x - d.y, y: (d.x + d.y) / 2 }; const m = Math.hypot(p.x, p.y) || 1; return { x: p.x / m, y: p.y / m }; };

  // ---------- Ruído e cores ----------

  function hash(a, b, s) {
    let h = (a * 374761393 + b * 668265263 + s * 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const STONE = ['#3e4560', '#434b68', '#394058', '#474f6e'].map(hex);
  const MORTAR = hex('#191b28');
  const LIGHT = hex('#5e6788');
  const SHADE = hex('#2a2f44');
  const MOSS = ['#3f6e3a', '#2c4f30', '#5a8a44'].map(hex);
  const WALL_N = ['#4b5474', '#465070', '#505a7c'].map(hex);
  const WALL_W = ['#363d56', '#323950', '#3a425c'].map(hex);
  const SIDE = ['#2b2a3a', '#272636', '#302e40'].map(hex);
  const VOID = hex('#07060c');

  function stubs(room) {
    const r = [];
    if (room.doors.s) r.push({ x0: DOOR.s.x - DOOR_HALF, x1: DOOR.s.x + DOOR_HALF, y0: INNER.y1, y1: INNER.y1 + STUB });
    if (room.doors.e) r.push({ x0: INNER.x1, x1: INNER.x1 + STUB, y0: DOOR.e.y - DOOR_HALF, y1: DOOR.e.y + DOOR_HALF });
    return r;
  }
  const inRect = (r, x, y) => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1;

  function floorColor(x, y, seed) {
    const T = 32;
    // Lajes de 32 com algumas subdivididas em quatro de 16.
    const ti = Math.floor(x / T), tj = Math.floor(y / T);
    let s = T, i = ti, j = tj;
    if (hash(ti, tj, seed) < 0.3) { s = 16; i = Math.floor(x / 16); j = Math.floor(y / 16); }
    const u = x - i * s, v = y - j * s;
    if (u < 1.3 || v < 1.3) return MORTAR;
    let c = STONE[Math.floor(hash(i, j, seed + 1) * STONE.length)];
    if (u < 2.6 || v < 2.6) c = LIGHT;
    else if (u > s - 2 || v > s - 2) c = SHADE;
    const n = hash(Math.floor(x), Math.floor(y), seed + 2);
    if (n < 0.02) c = SHADE; else if (n > 0.996) c = LIGHT;
    // Musgo perto das paredes do fundo.
    const edge = Math.min(x - INNER.x0, y - INNER.y0);
    if (edge < 20 && hash(Math.floor(x / 3), Math.floor(y / 3), seed + 3) < (20 - edge) / 40) c = MOSS[Math.floor(n * 3)];
    return c;
  }

  function wallColor(u, z, pal, seed) {
    if (z > WALL - 4) return z > WALL - 2 ? LIGHT : pal[0]; // topo da parede
    const row = Math.floor(z / 9), bz = z - row * 9;
    const off = row % 2 ? 9 : 0;
    const bi = Math.floor((u + off) / 18), bu = u + off - bi * 18;
    if (bz < 1.2 || bu < 1.4) return MORTAR;
    let c = pal[Math.floor(hash(bi, row, seed) * pal.length)];
    if (bz > 7.6) c = SHADE;
    const n = hash(Math.floor(u), Math.floor(z), seed + 9);
    if (n < 0.04) c = SHADE;
    if (z < 10 && hash(Math.floor(u / 3), row, seed + 4) < 0.25) c = MOSS[Math.floor(n * 3)];
    return c;
  }

  // ---------- Sala pré-desenhada ----------

  const cache = new Map();

  function bakeRoom(room, floorSeed) {
    if (cache.has(room)) return cache.get(room);
    const seed = (floorSeed + room.gx * 73 + room.gy * 151) >>> 0;
    const c = document.createElement('canvas');
    c.width = BAKE.w; c.height = BAKE.h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const img = g.createImageData(BAKE.w, BAKE.h);
    const data = img.data;
    const st = stubs(room);
    const archN = room.doors.n ? DOOR.n.x : null, archW = room.doors.w ? DOOR.w.y : null;
    const inArch = (u, z, center) => center !== null && Math.abs(u - center) < DOOR_HALF - 2 && z < 30 + Math.sqrt(Math.max(0, (DOOR_HALF - 2) ** 2 - (u - center) ** 2)) * 0.5;

    for (let py = 0; py < BAKE.h; py++) {
      for (let px = 0; px < BAKE.w; px++) {
        const sx = px - BAKE.ox + 0.5, sy = py - BAKE.oy + 0.5;
        const w = unproj(sx, sy);
        let col = null;
        // Piso (interior + passagens da frente)
        if ((w.x >= INNER.x0 && w.x < INNER.x1 && w.y >= INNER.y0 && w.y < INNER.y1) || st.some((r) => inRect(r, w.x, w.y))) {
          col = floorColor(w.x, w.y, seed);
        }
        if (!col) {
          // Parede norte (plano y = y0), à direita do canto do fundo.
          const xn = sx / K + INNER.y0;
          const zn = proj(xn, INNER.y0).y - sy;
          if (xn >= INNER.x0 && xn <= INNER.x1 + 4 && zn >= 0 && zn <= WALL) {
            col = inArch(xn, zn, archN) ? null : wallColor(xn, zn, WALL_N, seed);
            if (!col) col = [12, 10, 20];
          }
        }
        if (!col) {
          // Parede oeste (plano x = x0), à esquerda do canto do fundo.
          const yw = INNER.x0 - sx / K;
          const zw = proj(INNER.x0, yw).y - sy;
          if (yw >= INNER.y0 && yw <= INNER.y1 + 4 && zw >= 0 && zw <= WALL) {
            col = inArch(yw, zw, archW) ? [10, 8, 18] : wallColor(yw, zw, WALL_W, seed + 50);
          }
        }
        if (!col) {
          // Laterais da plataforma (faces que olham para o jogador), descendo das bordas da frente.
          const faces = [];
          const eBand = room.doors.e ? [DOOR.e.y - DOOR_HALF, DOOR.e.y + DOOR_HALF] : null;
          const sBand = room.doors.s ? [DOOR.s.x - DOOR_HALF, DOOR.s.x + DOOR_HALF] : null;
          faces.push({ ax: 'x', at: INNER.x1, a: INNER.y0, b: INNER.y1, skip: eBand });
          faces.push({ ax: 'y', at: INNER.y1, a: INNER.x0, b: INNER.x1, skip: sBand });
          if (eBand) faces.push({ ax: 'x', at: INNER.x1 + STUB, a: eBand[0], b: eBand[1] }, { ax: 'y', at: eBand[1], a: INNER.x1, b: INNER.x1 + STUB });
          if (sBand) faces.push({ ax: 'y', at: INNER.y1 + STUB, a: sBand[0], b: sBand[1] }, { ax: 'x', at: sBand[1], a: INNER.y1, b: INNER.y1 + STUB });
          for (const f of faces) {
            const t = f.ax === 'x' ? f.at - sx / K : sx / K + f.at; // coordenada ao longo da face
            if (t < f.a || t > f.b || (f.skip && t > f.skip[0] && t < f.skip[1])) continue;
            const top = f.ax === 'x' ? proj(f.at, t).y : proj(t, f.at).y;
            const z = sy - top;
            if (z < 0 || z > DEPTH) continue;
            const pal = f.ax === 'x' ? SIDE : SIDE.map((q) => q.map((v) => v - 8));
            let cc = wallColor(t, DEPTH - z + 30, pal, seed + 90);
            if (z < 2) cc = LIGHT;
            // Escurece em direção ao fundo do vazio.
            const k = z / DEPTH;
            col = cc.map((v, i) => Math.round(v * (1 - k * 0.6) + VOID[i] * k * 0.6));
            break;
          }
        }
        if (!col) {
          // Vazio com leve névoa azulada.
          const fog = Math.max(0, 1 - Math.hypot(sx - 60, sy - 150) / 330);
          col = [7 + fog * 10, 6 + fog * 10, 12 + fog * 22].map(Math.round);
          if (hash(px, py, seed) < 0.0015) col = [90, 90, 130];
        }
        const o = (py * BAKE.w + px) * 4;
        data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    // ---------- Decoração por cima ----------
    const rand = D.rng(seed);
    const at = (x, y) => { const p = proj(x, y); return { x: Math.round(p.x + BAKE.ox), y: Math.round(p.y + BAKE.oy) }; };
    room.isoLights = [];
    // Sombra das paredes do fundo sobre o piso.
    g.save();
    g.globalAlpha = 0.45;
    for (let i = 0; i < 18; i++) {
      g.fillStyle = `rgba(5,4,12,${0.06})`;
      const a = at(INNER.x0, INNER.y0), b = at(INNER.x1, INNER.y0), cpt = at(INNER.x0, INNER.y1);
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b.x - i * 1.2, b.y + i * 0.6); g.lineTo(a.x, a.y + i * 1.3); g.lineTo(cpt.x + i * 1.2, cpt.y + i * 0.6); g.lineTo(cpt.x, cpt.y); g.closePath(); g.fill();
    }
    g.restore();
    // Rachaduras, poças, ossos, entulho
    for (let i = 0; i < 8; i++) { const p = at(INNER.x0 + 20 + rand() * (INNER.x1 - INNER.x0 - 40), INNER.y0 + 20 + rand() * (INNER.y1 - INNER.y0 - 40)); Decor.crack(g, rand, p.x, p.y, 6 + Math.floor(rand() * 10)); }
    room.isoDrips = [];
    for (let i = 0; i < 2; i++) {
      const wx = INNER.x0 + 50 + rand() * (INNER.x1 - INNER.x0 - 100), wy = INNER.y0 + 40 + rand() * (INNER.y1 - INNER.y0 - 80);
      if (room.props.some((q) => Math.hypot(q.x - wx, q.y - wy) < 34)) continue;
      const p = at(wx, wy);
      Decor.puddle(g, rand, p.x, p.y, 9 + rand() * 7);
      room.isoDrips.push({ x: p.x, y: p.y, phase: rand() * 3, period: 1.8 + rand() * 1.5 });
    }
    for (let i = 0; i < 3; i++) {
      const wx = INNER.x0 + 30 + rand() * (INNER.x1 - INNER.x0 - 60), wy = INNER.y0 + 30 + rand() * (INNER.y1 - INNER.y0 - 60);
      if (room.props.some((q) => Math.hypot(q.x - wx, q.y - wy) < 26)) continue;
      const p = at(wx, wy);
      g.drawImage(Decor.sprite(rand() < 0.5 ? 'skull' : 'bones'), p.x - 4, p.y - 4);
    }
    for (let i = 0; i < 6; i++) {
      const alongN = rand() < 0.5, t = 30 + rand() * ((alongN ? INNER.x1 - INNER.x0 : INNER.y1 - INNER.y0) - 60);
      const p = alongN ? at(INNER.x0 + t, INNER.y0 + 6) : at(INNER.x0 + 6, INNER.y0 + t);
      Decor.rubble(g, rand, p.x, p.y, 3 + Math.floor(rand() * 3));
    }
    // Estandartes e correntes cisalhados para acompanhar a parede norte.
    const onNorth = (x, z, fn) => { const p = at(x, INNER.y0); g.save(); g.translate(p.x, p.y - z); g.transform(1, 0.5, 0, 1, 0, 0); fn(); g.restore(); };
    const onWest = (y, z, fn) => { const p = at(INNER.x0, y); g.save(); g.translate(p.x, p.y - z); g.transform(1, -0.5, 0, 1, 0, 0); fn(); g.restore(); };
    const nSpots = [0.15, 0.38, 0.62, 0.85].map((f) => INNER.x0 + f * (INNER.x1 - INNER.x0)).filter((x) => !(room.doors.n && Math.abs(x - DOOR.n.x) < 50));
    const wSpots = [0.3, 0.72].map((f) => INNER.y0 + f * (INNER.y1 - INNER.y0)).filter((y) => !(room.doors.w && Math.abs(y - DOOR.w.y) < 50));
    nSpots.forEach((x, i) => {
      if (i % 2 === 0) onNorth(x, WALL - 8, () => Decor.banner(g, -7, 0, room.type === 'start' || rand() < 0.5 ? '#7a2430' : '#1f5e58', '#d9a24e'));
      else {
        onNorth(x, WALL - 14, () => g.drawImage(R.assets.tiles[10], -12, 0, 24, 24));
        const p = at(x, INNER.y0);
        room.isoLights.push({ x: p.x - BAKE.ox, y: p.y - BAKE.oy - WALL + 22, r: 80, color: '255,160,80', a: 0.9, flicker: 1 });
      }
    });
    wSpots.forEach((y, i) => {
      if (i === 0) {
        onWest(y, WALL - 14, () => g.drawImage(R.assets.tiles[10], -12, 0, 24, 24));
        const p = at(INNER.x0, y);
        room.isoLights.push({ x: p.x - BAKE.ox, y: p.y - BAKE.oy - WALL + 22, r: 80, color: '255,160,80', a: 0.9, flicker: 1 });
      } else onWest(y, WALL - 6, () => Decor.chain(g, 0, 0, 22 + Math.floor(rand() * 12)));
    });
    for (let i = 0; i < 3; i++) { const p = at(INNER.x0 + 30 + rand() * (INNER.x1 - INNER.x0 - 60), INNER.y0); Decor.wallCrack(g, rand, p.x, p.y - WALL + 10 + rand() * 30); }
    if (rand() < 0.6) { const p = at(INNER.x0 + 4, INNER.y0 + 4); Decor.cobweb(g, p.x, p.y - WALL + 6, 1, 1, 18); }
    // Raízes pendendo da borda da frente para o vazio.
    for (let i = 0; i < 4; i++) {
      const p = rand() < 0.5 ? at(INNER.x1, INNER.y0 + 20 + rand() * (INNER.y1 - INNER.y0 - 40)) : at(INNER.x0 + 20 + rand() * (INNER.x1 - INNER.x0 - 40), INNER.y1);
      Decor.roots(g, rand, p.x, p.y + 2, 10 + Math.floor(rand() * 18));
    }
    for (const p of room.props) if (p.kind === 'brazier') { const q = proj(p.x, p.y); room.isoLights.push({ x: q.x, y: q.y - 20, r: 86, color: '255,150,70', a: 1, flicker: 1, brazier: true }); }
    cache.set(room, c);
    return c;
  }

  // ---------- Desenho por quadro ----------

  const lightCanvas = document.createElement('canvas');
  const lg = lightCanvas.getContext('2d');

  // Posição de tela da sala (centralizada na área de jogo).
  function origin(view) {
    const minX = proj(INNER.x0, INNER.y1).x, maxX = proj(INNER.x1 + STUB, INNER.y0).x;
    const minY = proj(INNER.x0, INNER.y0).y - WALL, maxY = proj(INNER.x1, INNER.y1).y + DEPTH;
    return { x: Math.round(view.w / 2 - (minX + maxX) / 2), y: Math.round(view.h / 2 - (minY + maxY) / 2) + 6 };
  }

  const at = (o, x, y) => { const p = proj(x, y); return { x: p.x + o.x, y: p.y + o.y }; };

  function drawDoorGates(g, room, o, anim, time) {
    if (anim >= 1) return;
    const closed = 1 - anim;
    g.save();
    for (const d of Object.keys(room.doors)) {
      const door = DOOR[d];
      const a = d === 'n' ? at(o, door.x - DOOR_HALF, INNER.y0) : d === 's' ? at(o, door.x - DOOR_HALF, INNER.y1) : d === 'w' ? at(o, INNER.x0, door.y - DOOR_HALF) : at(o, INNER.x1, door.y - DOOR_HALF);
      const b = d === 'n' ? at(o, door.x + DOOR_HALF, INNER.y0) : d === 's' ? at(o, door.x + DOOR_HALF, INNER.y1) : d === 'w' ? at(o, INNER.x0, door.y + DOOR_HALF) : at(o, INNER.x1, door.y + DOOR_HALF);
      const h = 34 * closed;
      for (let i = 0; i <= 5; i++) {
        const x = a.x + ((b.x - a.x) * i) / 5, y = a.y + ((b.y - a.y) * i) / 5;
        g.fillStyle = '#15101c'; g.fillRect(Math.round(x) - 1, Math.round(y - h), 3, Math.round(h));
        g.fillStyle = '#7a6e8a'; g.fillRect(Math.round(x), Math.round(y - h), 1, Math.round(h));
      }
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(255,150,80,${0.3 * closed + Math.sin(time * 5) * 0.08 * closed})`;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b.x, b.y - h); g.lineTo(a.x, a.y - h); g.closePath(); g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }

  function drawRoom(g, world, view, time) {
    const room = world.room;
    const o = origin(view);
    g.drawImage(bakeRoom(room, world.floor.seed), o.x - BAKE.ox, o.y - BAKE.oy);
    drawDoorGates(g, room, o, world.doorAnim, time);
    if (world.portal) { const p = at(o, world.portal.x, world.portal.y); R.drawPortal(g, { ...world.portal, x: p.x, y: p.y }, time); }
    const now = world.time;
    const list = [];
    const depth = (x, y) => x + y;
    for (const p of room.props) { const q = at(o, p.x, p.y); list.push({ d: depth(p.x, p.y), draw: () => R.drawProp(g, { ...p, x: q.x, y: q.y }, time) }); }
    for (const it of world.loot) { const q = at(o, it.x, it.y); list.push({ d: depth(it.x, it.y) - 1, draw: () => R.drawLoot(g, { ...it, x: q.x, y: q.y }, time) }); }
    for (const e of world.enemies) {
      const q = at(o, e.x, e.y);
      list.push({ d: depth(e.x, e.y), draw: () => (e.type === 'eco' ? R.drawEco : R.drawSentinela)(g, { ...e, x: q.x, y: q.y }, time, now) });
    }
    const h = world.hero, hq = at(o, h.x, h.y);
    list.push({ d: depth(h.x, h.y), draw: () => R.drawHero(g, { ...h, x: hq.x, y: hq.y, attackDir: worldToScreen(h.attackDir) }, time) });
    list.sort((a, b) => a.d - b.d);
    for (const it of list) it.draw();
    for (const p of world.projectiles) { const q = at(o, p.x, p.y); const v = proj(p.vx, p.vy); R.drawProjectile(g, { ...p, x: q.x, y: q.y - 8, vx: v.x, vy: v.y }); }
    for (const e of world.enemies) { const q = at(o, e.x, e.y); R.drawEnemyBar(g, { ...e, x: q.x, y: q.y }); }
    ambient(g, room, o, time);
    lighting(g, world, room, o, view, time);
    for (const f of world.fx) { const q = at(o, f.x, f.y); R.drawFx(g, { ...f, x: q.x, y: q.y }); }
  }

  function ambient(g, room, o, time) {
    for (const l of room.isoLights || []) {
      const n = l.brazier ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const ph = ((time + i * 0.37 + l.x * 0.01) % 1.2) / 1.2;
        g.globalAlpha = 1 - ph;
        g.fillStyle = ph < 0.4 ? '#ffe08a' : '#ff8a3c';
        g.fillRect(Math.round(o.x + l.x + Math.sin(ph * 6 + i * 2) * 4 + (i - n / 2) * 2), Math.round(o.y + l.y - 6 - ph * (l.brazier ? 34 : 20)), 1, 1);
      }
    }
    for (const d of room.isoDrips || []) {
      const t = (time + d.phase) % d.period;
      const x = o.x + d.x - BAKE.ox, y = o.y + d.y - BAKE.oy;
      if (t < 0.5) { g.globalAlpha = 1; g.fillStyle = '#9fd0ff'; g.fillRect(Math.round(x), Math.round(y - 90 + 90 * (t / 0.5) ** 2), 1, 2); }
      else if (t < 0.85) { const k = (t - 0.5) / 0.35; g.globalAlpha = 1 - k; g.strokeStyle = '#9fd0ff'; g.beginPath(); g.ellipse(x + 0.5, y + 0.5, 2 + k * 7, 1 + k * 3, 0, 0, Math.PI * 2); g.stroke(); }
    }
    // Poeira e esporos subindo do vazio.
    for (let i = 0; i < 26; i++) {
      const bx = (i * 83.7) % BAKE.w - BAKE.ox, by = (i * 47.3) % BAKE.h - BAKE.oy;
      const x = o.x + bx + Math.sin(time * 0.4 + i) * 10, y = o.y + by - ((time * 6 + i * 13) % 60);
      g.globalAlpha = 0.15 + 0.15 * Math.sin(time * 1.3 + i);
      g.fillStyle = i % 4 ? '#f1e6cc' : '#7ff0d8';
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.globalAlpha = 1;
  }

  function lighting(g, world, room, o, view, time) {
    if (lightCanvas.width !== view.w || lightCanvas.height !== view.h) { lightCanvas.width = view.w; lightCanvas.height = view.h; }
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, view.w, view.h);
    lg.fillStyle = 'rgba(8,6,18,.5)';
    lg.fillRect(0, 0, view.w, view.h);
    lg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => {
      const rg = lg.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(0,0,0,${a})`); rg.addColorStop(0.6, `rgba(0,0,0,${a * 0.55})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = rg; lg.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const flick = (l) => 1 + Math.sin(time * 9 + l.x) * 0.04 + Math.sin(time * 23 + l.y) * 0.03;
    for (const l of room.isoLights || []) hole(o.x + l.x, o.y + l.y + 12, l.r * flick(l), l.a);
    const h = at(o, world.hero.x, world.hero.y);
    hole(h.x, h.y - 12, 70, 0.8);
    if (world.portal) { const p = at(o, world.portal.x, world.portal.y); hole(p.x, p.y - 10, 90, 1); }
    for (const p of world.projectiles) { const q = at(o, p.x, p.y); hole(q.x, q.y - 8, 22, 0.8); }
    for (const e of world.enemies) if (e.type === 'sentinela' && e.dying < 0) { const q = at(o, e.x, e.y); hole(q.x, q.y - 30, 26 + (e.glow || 0) * 20, 0.6); }
    g.drawImage(lightCanvas, 0, 0);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const l of room.isoLights || []) {
      const x = o.x + l.x, y = o.y + l.y, r = l.r * 0.7 * flick(l);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${l.color},${0.17 * l.a})`); rg.addColorStop(1, `rgba(${l.color},0)`);
      g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();
  }

  root.AuroraIso = { proj, unproj, screenToWorld, worldToScreen, bakeRoom, drawRoom, origin, cache };
})(window);

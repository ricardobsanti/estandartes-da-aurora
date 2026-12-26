/*
 * Desenho da masmorra em Canvas 2D, em resolução lógica (altura 288) ampliada sem suavização.
 */
(function (root) {
  'use strict';
  /* Primitivas em pixel (0.41.4): círculos, anéis e luzes sem antialiasing nem degradê liso. */
  function pxEllipse(g, cx, cy, rx, ry) {
    rx = Math.max(.5, rx); ry = Math.max(.5, ry); const n = Math.ceil(ry);
    for (let dy = -n; dy <= n; dy++) {
      const q = 1 - (dy / ry) * (dy / ry); if (q < 0) continue;
      const w = Math.round(rx * Math.sqrt(q)); g.fillRect(Math.round(cx) - w, Math.round(cy) + dy, w * 2 + 1, 1);
    }
  }
  function pxRing(g, cx, cy, rx, ry, th = 1) {
    const n = Math.max(8, Math.ceil(Math.PI * 2 * Math.max(rx, ry) / th)), o = th >> 1;
    const seen = new Set();
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(a) * rx) - o, y = Math.round(cy + Math.sin(a) * ry) - o, k = x * 4096 + y;
      if (!seen.has(k)) { seen.add(k); g.fillRect(x, y, th, th); }
    }
  }
  // Luz pontilhada do AuroraLumen; sem ele (página antiga), cai para o degradê original.
  function pxGlow(g, x, y, rx, ry, rgb, stops, alpha, fallback) {
    const L = root.AuroraLumen;
    if (!L || !L.disc) return fallback && fallback();
    g.save(); g.globalAlpha *= Math.max(0, Math.min(1, alpha)); L.drawDisc(g, x, y, L.disc(rgb, rx, ry, stops)); g.restore();
  }
  const columns = new Map(), CBAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  // Coluna vertical que vai de transparente (topo) a opaca (base), em faixas pontilhadas.
  function pxColumn(g, x, y, w, h, rgb) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const key = rgb + '|' + w + '|' + h; let c = columns.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = w; c.height = h;
      const cx = c.getContext('2d'), im = cx.createImageData(w, h), d = im.data, levels = 5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const q = j / (h - 1 || 1) * levels, b = Math.floor(q), lv = Math.min(levels, b + ((q - b) > (CBAYER[(j & 3) * 4 + (i & 3)] + .5) / 16 ? 1 : 0));
        const k = (j * w + i) * 4; d[k] = rgb[0]; d[k + 1] = rgb[1]; d[k + 2] = rgb[2]; d[k + 3] = Math.round(lv / levels * 255);
      }
      cx.putImageData(im, 0, 0); if (columns.size > 200) columns.clear(); columns.set(key, c);
    }
    g.drawImage(c, Math.round(x), Math.round(y));
  }
  const TUNING = root.AuroraTuning;
  const D = root.AuroraDungeon;
  const Bag = root.SanctuaryBag;
  const Decor = root.AuroraDecor;
  const Crypt = () => root.AuroraCripta && root.AuroraCripta.ready() ? root.AuroraCripta : null;
  const Icons = root.AuroraIcons;
  const Items = root.AuroraItems;
  const Wind = root.AuroraWind;
  const { W, H, INNER, DOOR, DOOR_HALF } = D;
  const VIEW = { right: 2, left: 2, up: 1, down: 0 };
  const PALETTE = {
    enemyNumber: '#ff6b5a', heroNumber: '#ff4f4f', heal: '#7ff0a8', shot: '#7ff0d8', rune: '102,240,214', ink: '#0a0710',
  };

  const assets = { tiles: [], hero: null, idle: null, actions: null, echo: null, fire: null };
  const tintCache = new Map();
  const roomCache = new Map();
  const lightCanvas = document.createElement('canvas');
  lightCanvas.width = W; lightCanvas.height = H;
  const lg = lightCanvas.getContext('2d');

  function load(base) {
    const img = (src) => new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Falha ao carregar ' + src));
      i.src = base + src;
    });
    return Promise.all([
      Promise.all(Array.from({ length: 16 }, (_, i) => img('tile-' + i + '.png'))).then((a) => (assets.tiles = a)),
      img('warden.png').then((a) => (assets.hero = a)),
      img('idle.png').then((a) => (assets.idle = a)),
      img('actions.png').then((a) => (assets.actions = a)),
      // 0.46: combo e corrida próprios (células de 80 px, pé em 40,64) — tools/hero-frames/build.py
      img('combo.png').then((a) => (assets.combo = a)),
      img('combo-fx.png').then((a) => (assets.comboFx = a)),
      img('run.png').then((a) => (assets.run = a)),
      img('echo.png').then((a) => (assets.echo = a)),
      img('fire.png').then((a) => (assets.fire = a)),
    ]);
  }

  // Versão chapada de uma imagem (piscadas vermelha/branca e silhueta pálida da morte).
  function tinted(image, color) {
    const k = (image.src || image.width + 'x' + image.height) + color;
    if (tintCache.has(k)) return tintCache.get(k);
    const c = document.createElement('canvas');
    c.width = image.width; c.height = image.height;
    const g = c.getContext('2d');
    g.drawImage(image, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    tintCache.set(k, c);
    return c;
  }

  // ---------- Sala pré-desenhada (com decoração) ----------

  function bakeRoom(room, seed) {
    if (room.template && Crypt()) return Crypt().bakeRoom(room, seed);
    if (roomCache.has(room)) return roomCache.get(room);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const rand = D.rng(seed + room.gx * 73 + room.gy * 151);
    const T = D.T;
    const near = (x, y, d) => room.props.some((p) => Math.hypot(p.x - x, p.y - y) < d) || Object.keys(room.doors).some((k) => Math.hypot(DOOR[k].x - x, DOOR[k].y - y) < 40);
    room.lights = [];
    room.drips = [];

    g.fillStyle = '#0b0a12';
    g.fillRect(0, 0, W, H);

    // --- Piso pintado pixel a pixel
    paintFloor(g, room, seed + room.gx * 31 + room.gy * 57);
    if (room.type === 'start' || room.type === 'exit') g.drawImage(assets.tiles[3], W / 2 - 16, (INNER.y0 + INNER.y1) / 2 - 16);
    // Manchas de sujeira
    for (let i = 0; i < 10; i++) {
      const x = INNER.x0 + rand() * (INNER.x1 - INNER.x0), y = INNER.y0 + rand() * (INNER.y1 - INNER.y0);
      g.fillStyle = 'rgba(20,14,10,.18)';
      g.beginPath(); g.ellipse(x, y, 6 + rand() * 14, 3 + rand() * 6, 0, 0, Math.PI * 2); g.fill();
    }
    // Rachaduras
    for (let i = 0; i < 6 + rand() * 6; i++) Decor.crack(g, rand, INNER.x0 + 8 + rand() * (INNER.x1 - INNER.x0 - 16), INNER.y0 + 8 + rand() * (INNER.y1 - INNER.y0 - 16), 6 + Math.floor(rand() * 12));
    // Musgo concentrado junto às paredes
    for (let i = 0; i < 14; i++) {
      const side = rand();
      const x = side < 0.5 ? INNER.x0 + rand() * (INNER.x1 - INNER.x0) : side < 0.75 ? INNER.x0 + 4 + rand() * 10 : INNER.x1 - 4 - rand() * 10;
      const y = side < 0.3 ? INNER.y0 + 4 + rand() * 8 : side < 0.5 ? INNER.y1 - 4 - rand() * 6 : INNER.y0 + rand() * (INNER.y1 - INNER.y0);
      Decor.moss(g, rand, x, y, 5 + Math.floor(rand() * 7));
    }
    // Poças (com gota pingando do teto sobre algumas)
    for (let i = 0; i < 1 + Math.floor(rand() * 2); i++) {
      const x = INNER.x0 + 40 + rand() * (INNER.x1 - INNER.x0 - 80), y = INNER.y0 + 30 + rand() * (INNER.y1 - INNER.y0 - 50);
      if (near(x, y, 30)) continue;
      const r = 8 + rand() * 9;
      Decor.puddle(g, rand, x, y, r);
      if (rand() < 0.7) room.drips.push({ x, y, phase: rand() * 3, period: 1.6 + rand() * 1.8 });
    }
    // Grade de esgoto
    if (rand() < 0.45) {
      const x = INNER.x0 + 30 + rand() * (INNER.x1 - INNER.x0 - 80), y = INNER.y0 + 30 + rand() * (INNER.y1 - INNER.y0 - 60);
      if (!near(x + 9, y + 6, 30)) Decor.grate(g, x, y);
    }
    // Entulho junto às paredes
    for (let i = 0; i < 4 + Math.floor(rand() * 4); i++) {
      const top = rand() < 0.5;
      const x = INNER.x0 + 10 + rand() * (INNER.x1 - INNER.x0 - 20);
      const y = top ? INNER.y0 + 6 : INNER.y1 - 4;
      if (!near(x, y, 26)) Decor.rubble(g, rand, x, y, 3 + Math.floor(rand() * 4));
    }
    // Ossos e crânios
    for (let i = 0; i < 1 + Math.floor(rand() * 3); i++) {
      const x = INNER.x0 + 20 + rand() * (INNER.x1 - INNER.x0 - 40), y = INNER.y0 + 20 + rand() * (INNER.y1 - INNER.y0 - 40);
      if (near(x, y, 24)) continue;
      g.drawImage(Decor.sprite(rand() < 0.5 ? 'bones' : 'skull'), Math.round(x), Math.round(y));
      if (rand() < 0.5) g.drawImage(Decor.sprite('bones'), Math.round(x + 9), Math.round(y + 4));
    }
    // Cogumelos luminosos junto à parede inferior
    if (rand() < 0.6) {
      const x = INNER.x0 + 20 + rand() * (INNER.x1 - INNER.x0 - 40);
      if (!near(x, INNER.y1 - 8, 28)) {
        for (let k = 0; k < 3; k++) g.drawImage(Decor.sprite('mushroom'), Math.round(x + k * 6 - 6), INNER.y1 - 9 + (k % 2) * 2);
        room.lights.push({ x, y: INNER.y1 - 8, r: 34, color: '95,214,192', a: 0.5, flicker: 0 });
      }
    }
    // Sombra projetada pelas paredes no piso
    let sh = g.createLinearGradient(0, INNER.y0, 0, INNER.y0 + 30);
    sh.addColorStop(0, 'rgba(5,4,12,.6)'); sh.addColorStop(1, 'rgba(5,4,12,0)');
    g.fillStyle = sh; g.fillRect(INNER.x0, INNER.y0, INNER.x1 - INNER.x0, 30);
    sh = g.createLinearGradient(INNER.x0, 0, INNER.x0 + 14, 0);
    sh.addColorStop(0, 'rgba(5,4,12,.45)'); sh.addColorStop(1, 'rgba(5,4,12,0)');
    g.fillStyle = sh; g.fillRect(INNER.x0, INNER.y0, 14, INNER.y1 - INNER.y0);
    sh = g.createLinearGradient(INNER.x1, 0, INNER.x1 - 14, 0);
    sh.addColorStop(0, 'rgba(5,4,12,.45)'); sh.addColorStop(1, 'rgba(5,4,12,0)');
    g.fillStyle = sh; g.fillRect(INNER.x1 - 14, INNER.y0, 14, INNER.y1 - INNER.y0);
    // Contorno escuro grosso entre piso e paredes (como nas salas da referência)
    g.fillStyle = '#07060c';
    g.fillRect(INNER.x0, INNER.y0, INNER.x1 - INNER.x0, 2);
    g.fillRect(INNER.x0, INNER.y0, 2, INNER.y1 - INNER.y0);
    g.fillRect(INNER.x1 - 2, INNER.y0, 2, INNER.y1 - INNER.y0);
    g.fillRect(INNER.x0, INNER.y1 - 2, INNER.x1 - INNER.x0, 2);
    // Teias nos cantos superiores
    if (rand() < 0.7) Decor.cobweb(g, INNER.x0, INNER.y0, 1, 1, 16 + rand() * 8);
    if (rand() < 0.7) Decor.cobweb(g, INNER.x1 - 1, INNER.y0, -1, 1, 16 + rand() * 8);

    // --- Parede superior (face alta)
    for (let x = 0; x < W; x += 64) g.drawImage(assets.tiles[4], x, 0);
    // Topo da parede (espessura) e rodapé
    g.fillStyle = '#0d0b14'; g.fillRect(0, 0, W, 5);
    g.fillStyle = '#2a2e3e'; g.fillRect(0, 5, W, 1);
    g.fillStyle = '#121420'; g.fillRect(0, INNER.y0 - 3, W, 3);
    g.fillStyle = '#3e4458'; g.fillRect(0, INNER.y0 - 4, W, 1);
    // Detalhes da parede
    const wallSpots = [];
    for (let x = 40; x < W - 40; x += 8) {
      if (room.doors.n && Math.abs(x - W / 2) < 46) continue;
      if (Math.abs(x - 96) < 22 || Math.abs(x - (W - 96)) < 22) continue;
      wallSpots.push(x);
    }
    const takeSpot = () => {
      if (!wallSpots.length) return null;
      const i = Math.floor(rand() * wallSpots.length), x = wallSpots[i];
      for (let k = wallSpots.length - 1; k >= 0; k--) if (Math.abs(wallSpots[k] - x) < 30) wallSpots.splice(k, 1);
      return x;
    };
    const banners = room.type === 'start' ? 2 : Math.floor(rand() * 3);
    for (let i = 0; i < banners; i++) { const x = takeSpot(); if (x != null) Decor.banner(g, x - 7, 10, rand() < 0.5 ? '#7a2430' : '#1f5e58', '#d9a24e'); }
    for (let i = 0; i < Math.floor(rand() * 3); i++) { const x = takeSpot(); if (x != null) Decor.chain(g, x, 6, 18 + Math.floor(rand() * 18)); }
    if (rand() < 0.45) { const x = takeSpot(); if (x != null) { Decor.niche(g, x - 7, 26); room.lights.push({ x, y: 40, r: 26, color: '255,190,110', a: 0.55, flicker: 1 }); } }
    for (let i = 0; i < 2 + Math.floor(rand() * 3); i++) Decor.wallCrack(g, rand, 8 + rand() * (W - 16), 14 + rand() * 30);
    for (let i = 0; i < Math.floor(rand() * 3); i++) Decor.roots(g, rand, 10 + rand() * (W - 20), 6, 10 + Math.floor(rand() * 20));
    // Trepadeiras caindo da borda da parede sobre o piso
    for (let i = 0; i < 5 + Math.floor(rand() * 5); i++) {
      const x = 12 + rand() * (W - 24);
      if (room.doors.n && Math.abs(x - W / 2) < 36) continue;
      Decor.vines(g, rand, x, 4 + Math.floor(rand() * 10), 18 + Math.floor(rand() * 30));
    }

    // --- Paredes laterais e inferior vistas de cima
    const rim = (x, y, w, h, vertical) => {
      g.fillStyle = '#191b28'; g.fillRect(x, y, w, h);
      for (let yy = y; yy < y + h; yy += 12) {
        for (let xx = x + ((yy / 12) % 2) * 9; xx < x + w; xx += 18) {
          g.fillStyle = rand() < 0.5 ? '#2a2e40' : '#262a3a';
          g.fillRect(xx + 1, yy + 1, 16, 10);
          g.fillStyle = '#383e54'; g.fillRect(xx + 1, yy + 1, 16, 1);
          g.fillStyle = '#14161f'; g.fillRect(xx + 1, yy + 10, 16, 1);
          if (rand() < 0.15) Decor.moss(g, rand, xx + 8, yy + 5, 4);
        }
      }
      g.fillStyle = '#4a5168';
      if (vertical) g.fillRect(x === 0 ? x + w - 1 : x, y, 1, h); else g.fillRect(x, y, w, 1);
    };
    rim(0, INNER.y0, INNER.x0, H - INNER.y0, true);
    rim(INNER.x1, INNER.y0, W - INNER.x1, H - INNER.y0, true);
    rim(INNER.x0, INNER.y1, INNER.x1 - INNER.x0, H - INNER.y1, false);
    // Colunas dos cantos
    g.drawImage(assets.tiles[5], -14, 4); g.drawImage(assets.tiles[5], W - 50, 4);

    // --- Vãos das portas com batentes
    for (const d of Object.keys(room.doors)) {
      const door = DOOR[d];
      if (d === 'n') {
        g.drawImage(assets.tiles[6], door.x - 32, 0);
      } else if (d === 's') {
        for (let x = door.x - DOOR_HALF; x < door.x + DOOR_HALF; x += T) g.drawImage(assets.tiles[0], x, INNER.y1);
        const f = g.createLinearGradient(0, INNER.y1, 0, H); f.addColorStop(0, 'rgba(8,6,14,0)'); f.addColorStop(1, 'rgba(8,6,14,1)');
        g.fillStyle = f; g.fillRect(door.x - DOOR_HALF, INNER.y1, DOOR_HALF * 2, H - INNER.y1);
        for (const sx of [-1, 1]) { g.fillStyle = '#3e4458'; g.fillRect(door.x + sx * DOOR_HALF - (sx > 0 ? 0 : 4), INNER.y1, 4, H - INNER.y1); g.fillStyle = '#15101c'; g.fillRect(door.x + sx * DOOR_HALF - (sx > 0 ? -4 : 5), INNER.y1, 1, H - INNER.y1); }
      } else {
        const x0 = d === 'w' ? 0 : INNER.x1;
        for (let y = door.y - DOOR_HALF; y < door.y + DOOR_HALF; y += 16) g.drawImage(assets.tiles[0], 0, 0, 32, 16, x0, y, 32, 16);
        const f = g.createLinearGradient(d === 'w' ? INNER.x0 : INNER.x1 + 32, 0, d === 'w' ? 0 : INNER.x1, 0);
        f.addColorStop(0, 'rgba(8,6,14,0)'); f.addColorStop(1, 'rgba(8,6,14,.95)');
        g.fillStyle = f; g.fillRect(x0, door.y - DOOR_HALF, 32, DOOR_HALF * 2);
        g.fillStyle = '#3e4458'; g.fillRect(x0, door.y - DOOR_HALF - 4, 32, 4); g.fillRect(x0, door.y + DOOR_HALF, 32, 4);
        g.fillStyle = '#5a627c'; g.fillRect(x0, door.y - DOOR_HALF - 4, 32, 1);
      }
    }
    // Tochas na parede superior
    for (const x of [96, W - 96]) {
      if (room.doors.n && Math.abs(x - W / 2) < 50) continue;
      g.drawImage(assets.tiles[10], x - 16, 18, 32, 32);
      room.lights.push({ x, y: 26, r: 78, color: '255,160,80', a: 0.9, flicker: 1, torch: true });
    }
    for (const p of room.props) {
      if (p.kind === 'crystal') room.lights.push({ x: p.x, y: p.y - 14, r: 58, color: '95,230,208', a: 0.75, flicker: 0, pulse: true });
      if (p.kind === 'boulder' && p.glow) room.lights.push({ x: p.x, y: p.y - 4, r: 22, color: '63,214,154', a: 0.45, flicker: 0 });
      if (p.kind === 'candelabra') room.lights.push({ x: p.x, y: p.y - 34, r: 64, color: '255,190,110', a: 0.8, flicker: 1 });
      if (p.kind === 'table') room.lights.push({ x: p.x + 12, y: p.y - 22, r: 26, color: '255,190,110', a: 0.45, flicker: 1 });
    }
    for (const p of room.props) if (p.kind === 'brazier') room.lights.push({ x: p.x, y: p.y - 22, r: 84, color: '255,150,70', a: 1, flicker: 1, brazier: true });
    roomCache.set(room, c);
    return c;
  }

  // ---------- Manchas no chão ----------

  const MATERIAL = {
    ichor: { dark: '#2a1238', mid: '#6a2c8a', light: '#b47cff' },
    stone: { dark: '#1c1e2a', mid: '#4c5268', light: '#9aa0b8' },
    blood: { dark: '#3a0a10', mid: '#8a1a22', light: '#d9423f' },
  };

  function drawDecals(g, room, now) {
    for (const d of room.decals || []) {
      const age = now - d.born;
      if (age < 0) continue;
      const m = MATERIAL[d.material];
      const grow = Math.min(1, age / 0.12);
      const r = Math.max(1, Math.round(d.r * grow));
      const x = Math.round(d.x), y = Math.round(d.y);
      if (d.material === 'stone') {
        g.fillStyle = m.dark; g.fillRect(x - 1, y - 1, r + 1, r);
        g.fillStyle = m.mid; g.fillRect(x, y - 1, r, r - 1 || 1);
        continue;
      }
      g.globalAlpha = 0.85;
      g.fillStyle = m.dark;
      g.beginPath(); g.ellipse(x, y, r + 1, (r + 1) * 0.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = m.mid;
      g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); g.fill();
      if (r > 2) { g.fillStyle = m.light; g.fillRect(x - 1, y - 1, 1, 1); }
      g.globalAlpha = 1;
    }
  }

  // ---------- Rastro de imagens fantasmas (rolamento e golpe pesado) ----------

  const ghosts = [];
  let ghostClock = 0;

  function updateGhosts(h, time) {
    const dashing = h.state === 'roll' || (h.state === 'attack' && TUNING.combo[h.combo].heavy && h.t < TUNING.combo[h.combo].windup + TUNING.combo[h.combo].active);
    if (dashing && time - ghostClock > 0.035) {
      ghostClock = time;
      const s = heroSprite(h, time);
      const lift = h.state === 'roll' ? Math.round(Math.max(0, Math.sin(Math.min(1, h.t / 0.3) * Math.PI)) * 4) : 0;
      ghosts.push({ x: Math.round(h.x), y: Math.round(h.y), s, lift, born: time, color: h.state === 'roll' ? '#7ff0d8' : '#ffd28a' });
    }
    while (ghosts.length && time - ghosts[0].born > 0.22) ghosts.shift();
  }

  function drawGhosts(g, time) {
    for (const gh of ghosts) {
      const k = (time - gh.born) / 0.22;
      g.save();
      g.globalAlpha = 0.42 * (1 - k);
      g.translate(gh.x, gh.y);
      if (gh.s.flip) g.scale(-1, 1);
      g.drawImage(tinted(gh.s.img, gh.color), gh.s.sx, gh.s.sy, gh.s.size, gh.s.size, gh.s.ox, gh.s.oy - gh.lift, gh.s.size, gh.s.size);
      g.restore();
    }
  }

  // ---------- Piso pintado ----------

  const GROUND = ['#26313f', '#2e3a4b', '#364559', '#3f5068'].map((c) => Decor.rgb(c));
  const SLAB = { base: Decor.rgb('#4c5d78'), alt: Decor.rgb('#556884'), top: Decor.rgb('#7486a4'), edge: Decor.rgb('#1a2130') };
  const MOSSC = ['#2a4a34', '#3a6440', '#5a8a4c'].map((c) => Decor.rgb(c));

  function valueNoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const sm = (t) => t * t * (3 - 2 * t);
    const a = Decor.hash2(xi, yi, s), b = Decor.hash2(xi + 1, yi, s), c = Decor.hash2(xi, yi + 1, s), d = Decor.hash2(xi + 1, yi + 1, s);
    const u = sm(xf), v = sm(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y, s) => valueNoise(x / 46, y / 46, s) * 0.55 + valueNoise(x / 19, y / 19, s + 1) * 0.3 + valueNoise(x / 7, y / 7, s + 2) * 0.15;

  let tilePixels = null;
  function tileData() {
    if (tilePixels) return tilePixels;
    tilePixels = [0, 1, 2].map((i) => {
      const c = document.createElement('canvas'); c.width = 32; c.height = 32;
      const tg = c.getContext('2d'); tg.drawImage(assets.tiles[i], 0, 0);
      return tg.getImageData(0, 0, 32, 32).data;
    });
    return tilePixels;
  }

  function paintFloor(g, room, seed) {
    const x0 = INNER.x0, y0 = INNER.y0, w = INNER.x1 - x0, h = INNER.y1 - y0;
    const img = g.createImageData(w, h), d = img.data;
    const tiles = tileData();
    const tileMix = Decor.hash2(room.gx, room.gy, seed) * 0.25 + 0.42; // quanto do piso ainda é lajota
    const rand = D.rng(seed * 7 + 3);
    // Lajes afundadas, de tamanhos variados, algumas meio enterradas.
    const slabs = [];
    for (let i = 0; i < 26; i++) {
      const sw = 8 + Math.floor(rand() * 16), sh = 6 + Math.floor(rand() * 10);
      slabs.push({ x: Math.floor(rand() * (w - sw)), y: Math.floor(rand() * (h - sh)), w: sw, h: sh, alt: rand() < 0.4, erode: 0.25 + rand() * 0.45 });
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = fbm(x, y, seed);
        // Tons em faixas (aspecto pintado em pixel art).
        let col = GROUND[n < 0.38 ? 0 : n < 0.5 ? 1 : n < 0.63 ? 2 : 3];
        // Lajotas antigas onde a terra não cobriu.
        const cover = valueNoise(x / 34, y / 34, seed + 21) * 0.75 + valueNoise(x / 9, y / 9, seed + 22) * 0.25;
        if (cover > tileMix) {
          const tx = Math.floor(x / 32), ty = Math.floor(y / 32);
          const t = tiles[Decor.hash2(tx, ty, seed) < 0.6 ? 0 : Decor.hash2(tx, ty, seed) < 0.85 ? 1 : 2];
          const o = ((y % 32) * 32 + (x % 32)) * 4;
          col = [t[o], t[o + 1], t[o + 2]];
          if (cover < tileMix + 0.04) col = col.map((v) => v * 0.7); // borda gasta
        }
        // Lajes
        for (const s of slabs) {
          if (x < s.x || y < s.y || x >= s.x + s.w || y >= s.y + s.h) continue;
          const buried = valueNoise((x + s.x) / 5, (y + s.y) / 5, seed + 9) < s.erode;
          if (buried) break;
          const ex = x - s.x, ey = y - s.y;
          col = ey === 0 || ex === 0 ? SLAB.top : ey === s.h - 1 || ex === s.w - 1 ? SLAB.edge : s.alt ? SLAB.alt : SLAB.base;
          break;
        }
        // Musgo concentrado perto das paredes.
        const edge = Math.min(x, y, w - 1 - x, h - 1 - y);
        const m = valueNoise(x / 9, y / 9, seed + 5);
        if (edge < 26 && m > 0.45 + edge / 40) col = MOSSC[m > 0.75 ? 2 : m > 0.6 ? 1 : 0];
        // Seixos
        const p = Decor.hash2(x, y, seed + 11);
        if (p < 0.0035) col = SLAB.top;
        else if (p > 0.9965) col = SLAB.edge;
        // Escurece junto às paredes (oclusão).
        let k = 1;
        if (edge < 10) k = 0.55 + edge * 0.045;
        const o = (y * w + x) * 4;
        d[o] = col[0] * k; d[o + 1] = col[1] * k; d[o + 2] = col[2] * k; d[o + 3] = 255;
      }
    }
    g.putImageData(img, x0, y0);
  }

  // ---------- Herói: animações por quadros-chave ----------

  // Cada sequência: [quadro, até o instante (s)]. Folha de ações: linha = vista (golpe) ou 3 + vista (rolamento).
  const SEQ = {
    corte: [[1, 0.05], [2, 0.1], [3, 0.2], [4, 0.28], [5, 9]],
    estocada: [[1, 0.08], [4, 0.26], [5, 9]],
    pesado: [[0, 0.04], [2, 0.14], [3, 0.26], [4, 0.42], [5, 9]],
    rolamento: [[0, 0.04], [1, 0.12], [2, 0.22], [3, 0.32], [4, 0.4], [5, 9]],
  };
  const pick = (seq, t) => { for (const [f, until] of seq) if (t < until) return f; return seq[seq.length - 1][0]; };

  // 0.46 — cada golpe do combo tem seus quadros (combo.png): linha = golpe*3 + vista.
  // Por fase do golpe: [até (fração da fase), quadro]. O clarão do pesado cai junto com a onda de choque.
  const COMBO_SEQ = {
    corte:    { row: 0, windup: [[1, 0]],                   active: [[.45, 1], [1, 2]],         recover: [[.3, 3], [.65, 4], [1, 5]] },
    estocada: { row: 3, windup: [[.4, 0], [1, 1]],          active: [[1, 2]],                   recover: [[.3, 3], [.65, 4], [1, 5]] },
    pesado:   { row: 6, windup: [[.3, 0], [.6, 1], [1, 2]], active: [[.3, 3], [.6, 4], [1, 5]], recover: [[.2, 5], [.45, 6], [.72, 7], [1, 8]] },
  };
  const COMBO_NAMES = ['corte', 'estocada', 'pesado'];
  const RUNE_ROW = { ember: 9, frost: 18 };
  function comboFrame(seq, step, t) {
    let phase, p;
    if (t < step.windup) { phase = seq.windup; p = t / step.windup; }
    else if (t < step.windup + step.active) { phase = seq.active; p = (t - step.windup) / step.active; }
    else { phase = seq.recover; p = (t - step.windup - step.active) / Math.max(.01, step.duration - step.windup - step.active); }
    for (const [until, f] of phase) if (p < until) return f;
    return phase[phase.length - 1][1];
  }

  function heroSprite(h, time) {
    const spinning=h.state==='skill'&&h.skill==='whirlwind'&&h.skillReleased;
    const cycle=['right','down','left','up'], start=Math.max(0,cycle.indexOf(h.face));
    const face=spinning?cycle[(start+Math.floor(root.AuroraCombat.spinProgress(h)*8+.5))%4]:h.face;
    const view = VIEW[face];
    const flip = face === 'left';
    if (h.state === 'attack') {
      const step=h.attackStep || TUNING.combo[h.combo];
      const seq=COMBO_SEQ[step.name] || COMBO_SEQ[COMBO_NAMES[h.combo]] || COMBO_SEQ.corte;
      const frame=comboFrame(seq, step, h.t), row=seq.row + view;
      return { img: assets.combo, sx: frame * 80, sy: row * 80, size: 80, ox: -40, oy: -64, flip,
        fx: { sx: frame * 80, sy: row * 80, back: 720 } };
    }
    if (h.state === 'skill') {
      const s = TUNING.skills[h.skill], released = h.t >= s.windup;
      const release=(h.t-s.windup)/s.recover;
      const frame=!released ? (h.t/s.windup<.4?1:2) :
        spinning ? (release<.82?3:4) : release<.25?3:release<.62?4:5;
      return { img: assets.actions, sx: frame*64, sy: view*64, size:64, ox:-32, oy:-58, flip };
    }
    if (h.state === 'special') {
      const S = TUNING.special;
      const frame = h.t < S.charge ? 2 : pick([[3, 0.12], [4, 0.3], [5, 9]], h.t - S.charge);
      return { img: assets.actions, sx: frame * 64, sy: view * 64, size: 64, ox: -32, oy: -58, flip };
    }
    if (h.state==='jump' && h.groundProjection) {
      const stride=h.air?.vz<0?5:2;
      return { img:assets.hero, sx:stride*48, sy:view*48, size:48, ox:-24, oy:-44, flip };
    }
    if (h.state === 'guard') {
      return { img: assets.actions, sx: 1 * 64, sy: view * 64, size: 64, ox: -32, oy: -58, flip };
    }
    if (h.state === 'roll') {
      return { img: assets.actions, sx: pick(SEQ.rolamento, h.t) * 64, sy: (3 + view) * 64, size: 64, ox: -32, oy: -58, flip };
    }
    if ((h.state === 'move' && !(h.archivePose?.moving ?? h.moving)) || h.state === 'potion' || h.state === 'dead' || h.state === 'hurt') {
      const v = h.state === 'potion' ? 0 : view;
      const f = h.state === 'hurt' ? 0 : Math.floor(time * 4) % 4;
      return { img: assets.idle, sx: f * 48, sy: v * 48, size: 48, ox: -24, oy: -44, flip: h.state === 'potion' ? false : flip };
    }
    if (h.running && assets.run) {
      // 0.46: corrida própria — tronco inclinado, fase de voo e passada mais longa.
      const frame = Math.floor(h.walk / TUNING.hero.runFrameDistance) % 8;
      return { img: assets.run, sx: frame * 80, sy: view * 80, size: 80, ox: -40, oy: -64, flip };
    }
    const frame = Math.floor(h.walk / TUNING.hero.walkFrameDistance) % 8;
    return { img: assets.hero, sx: frame * 48, sy: view * 48, size: 48, ox: -24, oy: -44, flip };
  }

  // ---------- Queda da Aurora (0.44): cambaleia, apoia a mão, ajoelha e se desfaz em luz ----------
  // Nada gira nem estica: só troca de quadro, deslocamento de pixel inteiro e máscara pontilhada (Bayer 8x8).
  const BAYER8 = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const fallMasks = new Map();
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const hash01 = (i, k) => {
    let x = Math.imul(i ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13;
    x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296;
  };
  const EMBER = [[0, -1, '#fff0c0'], [-1, -1, '#ffc05a'], [1, -2, '#ffd27a'], [0, -2, '#ffb04a'], [2, -1, '#f39a3e']];

  function fallState(h) {
    const F = TUNING.hero.fall, t = h.t || 0;
    const p = clamp01((t - F.dissolve) / (F.gone - F.dissolve));
    // Ao tocar o chão (mão e depois joelhos) o corpo afunda um pixel por um instante.
    const press = (t >= F.stagger && t < F.stagger + .06) || (t >= F.kneel && t < F.kneel + .05) ? 1 : 0;
    // De joelhos ainda respira (1 px), cada vez mais devagar, até a luz começar a tomar o corpo.
    const age = Math.max(0, t - F.kneel - .05);
    const bob = t >= F.kneel + .05 && p < .3 && Math.sin(age * (6.5 - 3 * Math.min(1, age))) > .35 ? 1 : 0;
    return { F, t, p, dy: press + bob };
  }

  function fallSprite(h, time) {
    const F = TUNING.hero.fall, view = VIEW[h.face] ?? 0, flip = h.face === 'left';
    if ((h.t || 0) < F.stagger) return heroSprite({ ...h, state: 'hurt' }, time);
    // Quadros do rolamento reaproveitados: 3 = mão no chão, 1 = encolhida, cabeça baixa.
    return { img: assets.actions, sx: (h.t < F.kneel ? 3 : 1) * 64, sy: (3 + view) * 64, size: 64, ox: -32, oy: -58, flip };
  }

  // Cada pixel ganha um limiar: do capuz para os pés, com pontilhado e um pouco de acaso.
  function fallMask(s) {
    const key = s.sx + ',' + s.sy;
    let m = fallMasks.get(key);
    if (m) return m;
    const size = s.size, c = document.createElement('canvas');
    c.width = c.height = size;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(s.img, s.sx, s.sy, size, size, 0, 0, size, size);
    const src = cx.getImageData(0, 0, size, size), d = src.data;
    let top = size, bottom = 0;
    for (let i = 0; i < size * size; i++) if (d[i * 4 + 3] > 24) { const y = (i / size) | 0; top = Math.min(top, y); bottom = Math.max(bottom, y); }
    const px = [];
    for (let i = 0; i < size * size; i++) {
      if (d[i * 4 + 3] <= 24) continue;
      const x = i % size, y = (i / size) | 0, ny = (y - top) / Math.max(1, bottom - top);
      const th = Math.min(.999, .8 * ny + .14 * BAYER8[(y & 7) * 8 + (x & 7)] / 64 + .06 * hash01(i, 7));
      px.push({ i, x, y, th, mote: hash01(i, 3) < .2, seed: hash01(i, 11) });
    }
    m = { canvas: c, ctx: cx, src, out: cx.createImageData(size, size), px, p: -1 };
    fallMasks.set(key, m);
    return m;
  }

  function drawFall(g, h, time) {
    const st = fallState(h);
    if (st.p >= 1) return;
    const s = fallSprite(h, time), y = s.oy + st.dy;
    if (s.flip) g.scale(-1, 1);
    if (st.p <= 0) {
      const img = st.t < .08 ? tinted(s.img, '#ffffff') : s.img;
      g.drawImage(img, s.sx, s.sy, s.size, s.size, s.ox, y, s.size, s.size);
      return;
    }
    const m = fallMask(s);
    if (m.p !== st.p) {
      m.p = st.p;
      const out = m.out.data, src = m.src.data;
      out.fill(0);
      for (const q of m.px) if (q.th >= st.p) { const o = q.i * 4; out[o] = src[o]; out[o + 1] = src[o + 1]; out[o + 2] = src[o + 2]; out[o + 3] = src[o + 3]; }
      m.ctx.putImageData(m.out, 0, 0);
    }
    g.drawImage(m.canvas, s.ox, y);
  }

  // Passada de luz, depois da escuridão: borda acesa, fagulhas que sobem e a brasa que fica no chão.
  function fallGlow(g, h, time) {
    if (h.state !== 'dead') return;
    const st = fallState(h), F = st.F;
    if (st.t < F.dissolve) return;
    g.save();
    g.translate(Math.round(h.x), Math.round(h.y));
    const ember = clamp01((st.t - F.dissolve) / .5), pulse = .78 + .22 * Math.sin(time * 5.2);
    root.AuroraLumen?.glow(g, 0, -1, Math.round(9 + 8 * ember), '#ffcf7a', (.6 - .3 * st.p) * ember * pulse, .5);
    const flick = Math.floor(time * 7);
    for (let i = 0; i < EMBER.length; i++) {
      if (i > 0 && (i > 1 + 3 * ember || hash01(i + flick * 8, 5) < .3)) continue;
      g.fillStyle = EMBER[i][2]; g.fillRect(EMBER[i][0], EMBER[i][1], 1, 1);
    }
    const s = fallSprite(h, time), m = fallMask(s), oy = s.oy + st.dy;
    if (s.flip) g.scale(-1, 1);
    if (st.p < 1) for (const q of m.px) {
      const d = q.th - st.p;
      if (d < 0 || d >= .045) continue;
      g.fillStyle = d < .018 ? '#fff6dc' : '#ffd98a';
      g.fillRect(s.ox + q.x, oy + q.y, 1, 1);
    }
    // Fagulhas: parte dos pixels sobe e esfria do ouro para o verde-água da aurora.
    const span = F.gone - F.dissolve;
    for (const q of m.px) {
      if (!q.mote) continue;
      const age = st.t - (F.dissolve + q.th * span), life = .4 + .3 * q.seed;
      if (age <= 0 || age >= life) continue;
      const k = age / life;
      const mx = s.ox + q.x + (q.seed - .5) * 7 * k + Math.round(Math.sin(age * 8 + q.i) * .8);
      const my = oy + q.y - (20 + 18 * q.seed) * age - 26 * age * age;
      g.fillStyle = k < .22 ? '#fff4d2' : k < .5 ? '#ffd27a' : k < .78 ? '#a6ecd8' : '#5fb3ad';
      const size = q.seed > .86 && k < .45 ? 2 : 1;
      g.fillRect(Math.round(mx), Math.round(my), size, size);
    }
    g.restore();
  }

  // Arma com runa: o rastro do golpe troca de cor (brasa/gelo), o desenho da Aurora não.
  const runeOf = (world) => { const r = world?.gear?.[world?.bag?.equipment?.weapon]?.rune; return r === true || r === 'ember' ? 'ember' : r === 'frost' ? 'frost' : null; };

  function drawHero(g, h, time, rune = h.rune) {
    g.save();
    g.translate(Math.round(h.x), Math.round(h.y));
    // Sombra fica no chão; encolhe quando o corpo sobe no rolamento.
    const pose = h.archivePose;
    const lift = pose ? pose.lift : h.state === 'roll' ? Math.round(Math.max(0, Math.sin(Math.min(1, h.t / 0.3) * Math.PI)) * 4) : h.state === 'special' ? Math.round(h.lift) : 0;
    if (!h.echo && h.state === 'special' && h.t < TUNING.special.charge) drawAura(g, h, time);
    if(!h.echo){
      const shade=Math.min(1,Math.max(0,lift)/36);
      const fade=h.state==='dead'?1-fallState(h).p:1;
      g.fillStyle='rgba(6,4,14,'+(.5-.26*shade)*fade+')';
      g.beginPath();g.ellipse(0,0,10-4*shade,3.5-shade,0,0,Math.PI*2);g.fill();
    }
    if (h.state === 'dead') { drawFall(g, h, time); g.restore(); return; }
    const s = heroSprite(h, time);
    if (s.flip) g.scale(-1, 1);
    // Recuo no dano: leve inclinação para trás.
    const knockX = h.state === 'hurt' && h.t < 0.14 ? -2 : 0;
    const blink = h.invul > 0 && h.state !== 'hurt' && Math.floor(time * 20) % 2 === 0;
    const img = h.state === 'hurt' && h.t < 0.08 ? tinted(s.img, '#ffffff') : s.img;
    if (blink && !h.echo) g.globalAlpha *= 0.45;
    let dx = s.ox + knockX, dy = s.oy - lift, dw = s.size, dh = s.size;
    if (pose) {
      dx = Math.round(s.ox + (s.flip ? -pose.x : pose.x) - Math.round(pose.width / 2));
      dy = Math.round(s.oy - lift + pose.y - pose.height);
      dw = s.size + Math.round(pose.width); dh = s.size + Math.round(pose.height);
    }
    // Rastros e faíscas do combo (combo-fx.png): uma camada atrás do corpo e outra na frente.
    const fx = s.fx && assets.comboFx, fy = fx ? s.fx.sy + (RUNE_ROW[rune] || 0) * 80 : 0;
    if (fx) g.drawImage(assets.comboFx, s.fx.sx + s.fx.back, fy, s.size, s.size, dx, dy, dw, dh);
    g.drawImage(img, s.sx, s.sy, s.size, s.size, dx, dy, dw, dh);
    if (fx) g.drawImage(assets.comboFx, s.fx.sx, fy, s.size, s.size, dx, dy, dw, dh);
    g.restore();
    if (h.state === 'guard') drawGuard(g, h, time);
    if (h.state === 'skill' && !h.skillReleased && !h.groundProjection) drawSkillCharge(g,h);
    if (h.state === 'potion') drawPotion(g, h);
  }

  // Aura do especial: anel dourado no chão e partículas de luz convergindo para a lâmina.
  function drawAura(g, h, time) {
    const k = Math.min(1, h.t / TUNING.special.charge);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(255,214,140,${0.5 + 0.5 * k})`;
    g.lineWidth = 1;
    g.beginPath(); g.ellipse(0, 0, 18 - k * 6, 6 - k * 2, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(0, 0, 26 - k * 10, 9 - k * 3, time * 2, 0, Math.PI * 1.2); g.stroke();
    for (let i = 0; i < 14; i++) {
      const a = i * 0.449 + time * 3;
      const r = (1 - ((k * 1.7 + i * 0.07) % 1)) * 34;
      g.fillStyle = i % 3 ? 'rgba(255,230,160,.9)' : 'rgba(127,240,216,.9)';
      g.fillRect(Math.round(Math.cos(a) * r), Math.round(-22 + Math.sin(a) * r * 0.7), 1, 2);
    }
    pxGlow(g, 0, -22, 22 + k * 10, 22 + k * 10, [255, 222, 150], [[0, 1], [1, 0]], 0.35 * k, () => {
      const rg = g.createRadialGradient(0, -22, 0, 0, -22, 22 + k * 10);
      rg.addColorStop(0, `rgba(255,230,160,${0.35 * k})`); rg.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = rg; g.fillRect(-34, -56, 68, 68);
    });
    g.restore();
  }

  // Escudo de luz em arco na frente do herói; mais intenso durante a janela de aparar.
  function drawGuard(g, h, time) {
    const dir = h.aimDir ? [h.aimDir.x, h.aimDir.y] : { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[h.face];
    const a = Math.atan2(dir[1], dir[0]);
    const parry = h.t < TUNING.guard.parryWindow;
    const cx = h.x + dir[0] * 12, cy = h.y - 12 + dir[1] * 8;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = parry ? 'rgba(255,240,190,.95)' : `rgba(150,220,255,${0.55 + 0.15 * Math.sin(time * 10)})`;
    g.lineWidth = parry ? 3 : 2;
    g.beginPath(); g.ellipse(cx, cy, 13, 11, 0, a - 1.1, a + 1.1); g.stroke();
    g.strokeStyle = parry ? 'rgba(255,200,120,.6)' : 'rgba(120,180,255,.3)';
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(cx, cy, 10, 8, 0, a - 0.9, a + 0.9); g.stroke();
    g.restore();
  }

  function drawPotion(g, h) {
    const t = h.t;
    const x = Math.round(h.x) + 7, y = Math.round(h.y) - 20 - (t > 0.23 ? 9 : 0);
    g.fillStyle = '#e8d7b4'; g.fillRect(x, y - 3, 2, 2);
    g.fillStyle = '#d9423f'; g.fillRect(x - 1, y - 1, 4, 5);
    g.fillStyle = '#ff9a8a'; g.fillRect(x, y, 1, 2);
  }

  // ---------- Inimigos ----------

  function flashColor(e, now) {
    const dt = now - e.hitAt;
    if (dt < TUNING.flash.red) return '#e0353b';
    if (dt < TUNING.flash.red + TUNING.flash.white) return '#ffffff';
    return null;
  }

  function drawEco(g, e, time, now) {
    const cfg = TUNING.enemies.eco;
    let row = 0, col = Math.floor(time * 6 + e.id) % 4, bob = Math.sin(time * 3 + e.id) * 1.5;
    if (e.state === 'windup') { row = 1; col = Math.min(3, Math.floor((e.t / cfg.windup) * 4)); bob = 0; }
    if (e.state === 'lunge') { row = 1; col = 2; bob = -2; }
    if (e.state === 'stagger') { row = 0; col = 0; }
    let img = assets.echo;
    const fc = flashColor(e, now);
    if (e.dying >= 0) img = tinted(assets.echo, '#e9b8c2');
    else if (fc) img = tinted(assets.echo, fc);
    g.save();
    g.translate(Math.round(e.x), Math.round(e.y));
    g.fillStyle = 'rgba(6,4,14,.45)';
    g.beginPath(); g.ellipse(0, 0, 9, 3, 0, 0, Math.PI * 2); g.fill();
    if (e.state === 'windup' && Math.floor(e.t * 16) % 2 === 0) {
      g.fillStyle = 'rgba(255,170,80,.25)';
      g.beginPath(); g.ellipse(0, -18, 15, 15, 0, 0, Math.PI * 2); g.fill();
    }
    const shake = e.state === 'windup' ? Math.round(Math.sin(e.t * 70)) : 0;
    g.drawImage(img, col * 48, row * 48, 48, 48, -24 + shake, -42 + Math.round(bob), 48, 48);
    g.restore();
  }

  function drawSentinela(g, e, time, now) {
    const pillar = assets.tiles[7];
    const fc = flashColor(e, now);
    const img = e.dying >= 0 ? tinted(pillar, '#e9b8c2') : fc ? tinted(pillar, fc) : pillar;
    const x = Math.round(e.x), y = Math.round(e.y);
    g.fillStyle = 'rgba(6,4,14,.5)';
    g.beginPath(); g.ellipse(x, y, 13, 4, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(img, x - 32, y - 58);
    if (e.dying < 0) {
      const glow = e.glow || 0;
      const pulse = 0.35 + Math.sin(time * 4) * 0.1;
      g.save();
      g.globalCompositeOperation = 'lighter';
      const rg = g.createRadialGradient(x, y - 30, 0, x, y - 30, 8 + glow * 12);
      rg.addColorStop(0, `rgba(${PALETTE.rune},${Math.min(1, pulse + glow)})`);
      rg.addColorStop(1, `rgba(${PALETTE.rune},0)`);
      g.fillStyle = rg;
      g.fillRect(x - 24, y - 54, 48, 48);
      if (glow > 0) {
        g.fillStyle = `rgba(${PALETTE.rune},${glow})`;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + time * 3, r = 16 * (1 - glow) + 3;
          g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 30 + Math.sin(a) * r), 2, 2);
        }
      }
      g.restore();
    }
  }

  function drawEnemyBar(g, e) {
    if (e.chilled > 0 && e.dying < 0) {
      g.fillStyle='#b8f5ff';
      for(let i=0;i<4;i++)g.fillRect(Math.round(e.x-6+i*4),Math.round(e.y+2+(i%2)),2,2);
    }
    if (!e.showBar || e.dying >= 0) return;
    const w = 24, x = Math.round(e.x - w / 2), y = Math.round(e.y - (e.barLift ?? (e.type === 'sentinela' ? 64 : 46)));
    g.fillStyle = PALETTE.ink; g.fillRect(x - 1, y - 1, w + 2, 5);
    g.fillStyle = '#3a2430'; g.fillRect(x, y, w, 3);
    g.fillStyle = '#f4efe6'; g.fillRect(x, y, Math.round((w * e.chip) / e.maxHp), 3);
    g.fillStyle = '#e0484a'; g.fillRect(x, y, Math.round((w * e.hp) / e.maxHp), 3);
  }

  // ---------- Itens e efeitos ----------

  const iconCache = new Map();
  function svgIcon(id) {
    if (iconCache.has(id)) return iconCache.get(id);
    const svg = Icons && Icons.item(id);
    if (!svg) { iconCache.set(id, null); return null; }
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" '));
    iconCache.set(id, im);
    return im;
  }

  function drawLootIcon(g, id, x, y) {
    if(root.AuroraTreasure){root.AuroraTreasure.drawIcon(g,id,x,y);return;}
    if (id === 'coin') {
      g.fillStyle = PALETTE.ink; g.fillRect(x - 3, y - 5, 7, 7);
      g.fillStyle = '#e0a83c'; g.fillRect(x - 2, y - 4, 5, 5);
      g.fillStyle = '#ffe08a'; g.fillRect(x - 1, y - 4, 2, 2);
      g.fillStyle = '#a06a1c'; g.fillRect(x + 1, y - 1, 2, 2);
      return;
    }
    if (!['ember', 'ore', 'tonic', 'sap'].includes(id)) {
      const im = svgIcon(id);
      if (im && im.complete && im.naturalWidth) { g.drawImage(im, Math.round(x - 6), Math.round(y - 9), 12, 12); return; }
    }
    if (id === 'ember') {
      g.fillStyle = '#2c1640'; g.fillRect(x - 3, y - 6, 6, 8);
      g.fillStyle = '#b47cff'; g.fillRect(x - 2, y - 5, 4, 6);
      g.fillStyle = '#7ff0d8'; g.fillRect(x - 1, y - 4, 2, 3);
    } else if (id === 'ore') {
      g.fillStyle = '#3a1f12'; g.fillRect(x - 4, y - 4, 8, 6);
      g.fillStyle = '#c46a3a'; g.fillRect(x - 3, y - 3, 6, 4);
      g.fillStyle = '#f2a06a'; g.fillRect(x - 2, y - 3, 2, 1);
    } else if (id === 'tonic') {
      g.fillStyle = '#1a1220'; g.fillRect(x - 3, y - 6, 6, 8);
      g.fillStyle = '#e8d7b4'; g.fillRect(x - 1, y - 6, 2, 2);
      g.fillStyle = '#d9423f'; g.fillRect(x - 2, y - 3, 4, 4);
      g.fillStyle = '#ff9a8a'; g.fillRect(x - 1, y - 2, 1, 2);
    } else {
      g.fillStyle = '#123321'; g.fillRect(x - 2, y - 6, 5, 8);
      g.fillStyle = '#58c97a'; g.fillRect(x - 1, y - 5, 3, 6);
      g.fillStyle = '#c8ffd8'; g.fillRect(x, y - 4, 1, 2);
    }
  }

  function drawLoot(g, it, time) {
    const x = Math.round(it.x), y = Math.round(it.y);
    const def = Bag.items[it.id];
    if (def && ['weapon', 'armor', 'charm'].includes(def.type)) {
      // Feixe de luz vertical na cor da raridade (equipamento visível de longe).
      const color = { Comum: '230,220,190', Incomum: '127,240,168', Raro: '127,200,255' }[def.rarity] || '230,220,190';
      g.save(); g.globalCompositeOperation = 'lighter';
      const a = 0.3 + 0.12 * Math.sin(time * 5 + x);
      g.globalAlpha = a; pxColumn(g, x - 2, y - 30, 5, 30, color.split(',').map(Number)); g.globalAlpha = 1;
      g.fillStyle = `rgba(${color},${a * 0.6})`; pxEllipse(g, x, y, 9, 3);
      g.restore();
    }
    g.fillStyle = 'rgba(6,4,14,.45)'; pxEllipse(g, x, y + 1, it.id === 'coin' ? 4 : 7, 2);
    const bob = it.z > 0 ? it.z : Math.sin(time * 4 + it.x) * 1.2 + 1;
    drawLootIcon(g, it.id, x, Math.round(y - 2 - bob));
    if (Math.floor(time * 3 + it.x) % 5 === 0) { g.fillStyle = '#fff'; g.fillRect(x + 3, Math.round(y - 9 - bob), 1, 1); }
  }

  function text(g, str, x, y, color, size = 8, align = 'center') {
    g.font = `${size}px Pixelify, monospace`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillStyle = PALETTE.ink;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(str, Math.round(x + dx), Math.round(y + dy));
    g.fillStyle = color;
    g.fillText(str, Math.round(x), Math.round(y));
  }

  function drawSkillCharge(g,h) {
    const s=TUNING.skills[h.skill],k=Math.min(1,h.t/s.windup),facing=Math.atan2(h.attackDir.y,h.attackDir.x),arc=s.arc*Math.PI/180;
    g.save();g.fillStyle=h.skill==='frost'?'#a8ebef':'#ffcd75';g.globalAlpha=.35+k*.55;
    for(let i=0;i<=22;i++){
      const a=facing-arc/2+arc*i/22,r=s.reach*(.9+.1*k);
      g.fillRect(Math.round(h.x+Math.cos(a)*r),Math.round(h.y-8+Math.sin(a)*r),1,1);
    }
    g.restore();
  }

  function drawSkillBurst(g,f) {
    const s=TUNING.skills[f.skill],k=Math.min(1,f.t/.4),facing=Math.atan2(f.dir.y,f.dir.x);
    g.save();g.globalAlpha=1-k;
    if(f.skill==='whirlwind'){
      // Rasterized tapered crescents: a continuous blade trail rather than a dotted ring.
      const radius=s.reach*(.65+.35*Math.min(1,f.t/.13)),head=facing+k*9;
      for(let i=0;i<100;i++){
        const u=i/99,a=head-u*3.8,width=(1-u)*7+1;
        for(let n=0;n<width;n++){
          const r=radius-n;
          g.fillStyle=n<2?'#fff3ce':n<4?'#eebe75':'#aa643d';
          g.fillRect(Math.round(f.x+Math.cos(a)*r),Math.round(f.y+Math.sin(a)*r),2,2);
        }
      }
      for(let i=0;i<9;i++){
        const a=head-i*.27,r=radius+4+(i%3)*3;
        g.fillStyle=i%2?'#f5c778':'#fff3ce';g.fillRect(Math.round(f.x+Math.cos(a)*r),Math.round(f.y+Math.sin(a)*r),2,1);
      }
    }else{
      const growth=Math.min(1,f.t/.15);
      for(let i=0;i<13;i++){
        const a=facing+(i/12-.5)*s.arc*Math.PI/180,length=s.reach*growth*(.74+(i*7%5)*.055);
        for(let r=14;r<length;r+=2){
          const width=r>length-14?1:r>length-25?3:2;
          g.fillStyle=r>length-20?'#e4ffff':i%2?'#85d9e6':'#4c97b8';
          g.fillRect(Math.round(f.x+Math.cos(a)*r),Math.round(f.y+Math.sin(a)*r),width,width);
        }
        const x=Math.round(f.x+Math.cos(a)*length),y=Math.round(f.y+Math.sin(a)*length);
        g.fillStyle='#c8f9ff';g.fillRect(x,y,2,5);g.fillRect(x-1,y+1,4,2);
      }
    }
    g.restore();
  }

  function drawFx(g, f) {
    if(f.kind==='skillBurst'){drawSkillBurst(g,f);return;}
    if (root.AuroraAtmosphere && root.AuroraAtmosphere.effect(g, f)) return;
    const p = f.t;
    if (f.kind === 'number') {
      const life = f.crit ? TUNING.numbers.life * 1.25 : TUNING.numbers.life;
      const k = Math.min(1, p / life);
      const rise = (f.crit ? TUNING.numbers.rise * 1.15 : TUNING.numbers.rise) * (1 - Math.pow(1 - k, 3));
      const nx = Math.round(f.x), ny = Math.round(f.y - rise);
      g.globalAlpha = p > life - 0.25 ? Math.max(0, (life - p) / 0.25) : 1;
      if (f.crit) {
        // Efeito de crítico estilo Ragnarok: explosão pontiaguda avermelhada, riscos claros e número amarelo forte.
        const pop = p < 0.08 ? 0.65 + (p / 0.08) * 0.55 : p < 0.16 ? 1.2 - ((p - 0.08) / 0.08) * 0.2 : 1;
        g.save();
        g.translate(nx, ny - 2);
        g.scale(pop, pop);
        const spikes = 9, outer = 20, inner = 10;
        g.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const ang = (i * Math.PI) / spikes - Math.PI / 2 + (i % 2 === 0 ? Math.sin(i * 2.1) * 0.08 : 0);
          const rad = i % 2 === 0 ? outer + (i % 4 === 0 ? 4 : -1) : inner + (i % 3 === 0 ? -1 : 1);
          const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad * 0.85;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath();
        g.fillStyle = '#a83c26';
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = '#4e1810';
        g.stroke();
        // Riscos diagonais de impacto
        if (p < 0.28) {
          const sk = 1 - p / 0.28;
          g.strokeStyle = `rgba(255, 248, 204, ${sk * 0.9})`;
          g.lineWidth = 2;
          for (const [dx, dy] of [[1, -0.8], [-1, 0.7], [0.85, 0.9], [-0.9, -0.7]]) {
            g.beginPath();
            g.moveTo(dx * (9 + p * 26), dy * (7 + p * 20));
            g.lineTo(dx * (22 + p * 44), dy * (16 + p * 32));
            g.stroke();
          }
        }
        g.restore();
        text(g, String(f.value), nx, ny - 2, p < 0.07 ? '#ffffff' : '#ffe84a', p < 0.09 ? 14 : 12);
      } else {
        const color = f.color === 'hero' ? PALETTE.heroNumber : p < 0.15 ? '#ffffff' : PALETTE.enemyNumber;
        text(g, String(f.value), nx, ny, color, p < 0.08 ? 10 : 8);
      }
      g.globalAlpha = 1;
    } else if (f.kind === 'heal') {
      g.globalAlpha = Math.max(0, 1 - p / 0.9);
      text(g, '+' + f.value, f.x, f.y - p * 14, PALETTE.heal);
      g.fillStyle = '#ff6a6a';
      for (let i = 0; i < 6; i++) g.fillRect(Math.round(f.x - 8 + i * 3), Math.round(f.y + 8 - p * (18 + i * 4)), 2, 2);
      g.globalAlpha = 1;
    } else if (f.kind === 'impact') {
      const k = p / 0.18;
      g.save();
      g.translate(Math.round(f.x), Math.round(f.y));
      g.globalAlpha = 1 - k;
      g.strokeStyle = '#ffffff'; g.lineWidth = 1;
      g.beginPath(); g.ellipse(0, 0, 4 + k * 12, 3 + k * 9, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#ffffff';
      const s = 9 * (1 - k * 0.5);
      g.rotate(f.angle);
      g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -2); g.lineTo(s, 0); g.lineTo(0, 2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, -s * 0.6); g.lineTo(2, 0); g.lineTo(0, s * 0.6); g.lineTo(-2, 0); g.closePath(); g.fill();
      g.restore();
    } else if (f.kind === 'puff') {
      const P = TUNING.death.puff;
      if (p < P) {
        g.fillStyle = '#ffffff';
        const r = 6 + (p / P) * 8;
        for (const [dx, dy] of [[0, 0], [-6, 3], [6, 2], [0, -5]]) pxEllipse(g, f.x + dx, f.y + dy, r * 0.6, r * 0.6);
      } else {
        const k = (p - P) / TUNING.death.dust;
        g.globalAlpha = 1 - k;
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7, d = 6 + k * 18;
          g.fillStyle = i % 3 ? '#9a96a8' : '#d8d4e0';
          pxEllipse(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 - k * 6, 4 * (1 - k) + 1, 4 * (1 - k) + 1);
        }
        g.fillStyle = '#5c5868';
        for (let i = 0; i < 5; i++) g.fillRect(Math.round(f.x + Math.cos(i * 1.3) * (8 + k * 22)), Math.round(f.y + 4 + k * 4 - Math.sin(i) * 6), 2, 2);
        g.globalAlpha = 1;
      }
    } else if (f.kind === 'dust') {
      const k = p / 0.4;
      g.globalAlpha = 0.7 * (1 - k);
      g.fillStyle = '#c9c2b2';
      for (let i = 0; i < 4; i++) pxEllipse(g, f.x + (i - 1.5) * 5, f.y - 2 - k * 5, 2 + k * 3, 2 + k * 3);
      g.globalAlpha = 1;
    } else if (f.kind === 'pop') {
      const k = p / 0.25;
      g.globalAlpha = 1 - k;
      g.fillStyle = PALETTE.shot; pxRing(g, f.x, f.y, 2 + k * 7, 2 + k * 7);
      g.globalAlpha = 1;
    } else if (f.kind === 'shards') {
      // Cacos de cerâmica voando com gravidade.
      const k = p / 0.7;
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.45 + Math.atan2(f.dy, f.dx) * 0.3;
        const v = 40 + ((f.seed * (i + 3)) % 30);
        const x = f.x + Math.cos(a) * v * p + f.dx * 20 * p, y = f.y + Math.sin(a) * v * p + 160 * p * p;
        const ground = f.y + 6 + (i % 3);
        g.fillStyle = PALETTE.ink; g.fillRect(Math.round(x) - 1, Math.round(Math.min(y, ground)) - 1, 4, 3);
        g.fillStyle = i % 2 ? '#a4583a' : '#d4855a'; g.fillRect(Math.round(x), Math.round(Math.min(y, ground)), 2, 2);
      }
      if (k < 0.4) { g.globalAlpha = 1 - k / 0.4; g.fillStyle = '#d8ccb0'; pxEllipse(g, f.x, f.y + 4, 6 + k * 20, 3 + k * 6); g.globalAlpha = 1; }
    } else if (f.kind === 'nova') {
      // Explosão de luz em anel que varre a sala.
      const k = p / 0.55, R = TUNING.special.radius;
      const r = R * (1 - Math.pow(1 - Math.min(1, k * 1.6), 3));
      g.save();
      g.globalCompositeOperation = 'lighter';
      pxGlow(g, f.x, f.y, r, r * 0.62, [255, 220, 150], [[0, 0], [.6, 0], [.92, 1], [1, 0]], 0.35 * (1 - k), () => {
        const rg = g.createRadialGradient(f.x, f.y, r * 0.6, f.x, f.y, r);
        rg.addColorStop(0, 'rgba(255,220,150,0)'); rg.addColorStop(0.8, `rgba(255,220,150,${0.35 * (1 - k)})`); rg.addColorStop(1, 'rgba(255,240,200,0)');
        g.fillStyle = rg; g.beginPath(); g.ellipse(f.x, f.y, r, r * 0.62, 0, 0, Math.PI * 2); g.fill();
      });
      g.fillStyle = `rgba(255,248,224,${1 - k})`; pxRing(g, f.x, f.y, r, r * 0.62, 2);
      g.fillStyle = `rgba(127,240,216,${0.8 * (1 - k)})`; pxRing(g, f.x, f.y, r * 0.85, r * 0.53);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2, rr = r * (0.9 + ((i * 37) % 10) / 50);
        g.fillStyle = `rgba(255,236,190,${1 - k})`;
        g.fillRect(Math.round(f.x + Math.cos(a) * rr), Math.round(f.y + Math.sin(a) * rr * 0.62), 2, 2);
      }
      g.restore();
    } else if (f.kind === 'cross') {
      // Cortes cruzados de luz sobre o herói.
      const k = p / 0.5;
      const len = 120 * Math.min(1, k * 4);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1 - k;
      for (const a of [-0.55, 0.55, 1.57 + 0.15]) {
        const cx = Math.cos(a), cy = Math.sin(a);
        g.strokeStyle = '#fff4dc'; g.lineWidth = 4 * (1 - k) + 1;
        g.beginPath(); g.moveTo(f.x - cx * len, f.y - cy * len * 0.7); g.lineTo(f.x + cx * len, f.y + cy * len * 0.7); g.stroke();
        g.strokeStyle = '#ffb860'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(f.x - cx * len * 0.9 + cy * 3, f.y - cy * len * 0.63 - cx * 3); g.lineTo(f.x + cx * len * 0.9 + cy * 3, f.y + cy * len * 0.63 - cx * 3); g.stroke();
      }
      g.restore();
    } else if (f.kind === 'chestOpen' || f.kind === 'chestAppear') {
      // Explosão dourada (abrir) ou coluna de luz descendo (baú surgindo).
      const life = f.kind === 'chestOpen' ? 0.7 : 0.8, k = p / life;
      g.save(); g.globalCompositeOperation = 'lighter';
      if (f.kind === 'chestAppear') {
        g.globalAlpha = 0.7 * (1 - k); pxColumn(g, f.x - 10 + k * 6, f.y - 90, 20 - k * 12, 100, [255, 220, 150]); g.globalAlpha = 1;
      }
      g.fillStyle = `rgba(255,224,138,${1 - k})`; pxRing(g, f.x, f.y + 8, 6 + k * 26, 2 + k * 9, 2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + k;
        g.fillStyle = `rgba(255,236,170,${1 - k})`;
        g.fillRect(Math.round(f.x + Math.cos(a) * (6 + k * 30)), Math.round(f.y + Math.sin(a) * (4 + k * 14) - k * 16), 2, 2);
      }
      g.restore();
    } else if (f.kind === 'parry') {
      const k = p / 0.45;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(255,240,190,${1 - k})`; pxRing(g, f.x, f.y, 4 + k * 26, 4 + k * 26, 2);
      g.fillStyle = `rgba(255,248,224,${1 - k})`;
      const s = 14 * (1 - k * 0.6);
      g.beginPath(); g.moveTo(f.x - s, f.y); g.lineTo(f.x, f.y - 2); g.lineTo(f.x + s, f.y); g.lineTo(f.x, f.y + 2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(f.x, f.y - s); g.lineTo(f.x + 2, f.y); g.lineTo(f.x, f.y + s); g.lineTo(f.x - 2, f.y); g.closePath(); g.fill();
      for (let i = 0; i < 10; i++) { const a = i * 0.628; g.fillRect(Math.round(f.x + Math.cos(a) * (6 + k * 22)), Math.round(f.y + Math.sin(a) * (6 + k * 18)), 2, 2); }
      g.restore();
    } else if (f.kind === 'block') {
      const k = p / 0.25;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(180,220,255,${1 - k})`;
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + f.x; g.fillRect(Math.round(f.x + Math.cos(a) * (3 + k * 12)), Math.round(f.y + Math.sin(a) * (3 + k * 9)), 1, 1); }
      g.restore();
    } else if (f.kind === 'label') {
      const k = p / 0.9;
      g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      text(g, f.text, f.x, f.y - k * 10, f.color || '#f1e6cc', p < 0.1 ? 9 : 8);
      g.globalAlpha = 1;
    } else if (f.kind === 'splash') {
      // Gotas que saem na direção do golpe, sobem e caem no chão.
      const m = MATERIAL[f.material];
      const n = Math.round(6 + f.power * 6);
      for (let i = 0; i < n; i++) {
        const spread = ((f.seed * (i + 7)) % 1000) / 1000 - 0.5;
        const a = Math.atan2(f.dy, f.dx) + spread * 1.6;
        const v = 40 + ((f.seed * (i + 3)) % 60) * f.power;
        const t = p;
        const x = f.x + Math.cos(a) * v * t, ground = f.y + 12 + Math.sin(a) * v * 0.4 * t;
        const y = Math.min(ground, f.y + Math.sin(a) * v * 0.5 * t - 60 * t + 260 * t * t);
        const big = i % 3 === 0;
        g.fillStyle = PALETTE.ink; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, big ? 4 : 3, big ? 3 : 3);
        g.fillStyle = i % 2 ? m.mid : m.light; g.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, big ? 2 : 1);
      }
    } else if (f.kind === 'step') {
      const k = p / 0.35;
      g.globalAlpha = 0.5 * (1 - k);
      g.fillStyle = '#b8b0a0';
      g.fillRect(Math.round(f.x - 2 - k * 3), Math.round(f.y - 1 - k * 3), 2, 2);
      g.fillRect(Math.round(f.x + 1 + k * 3), Math.round(f.y - 2 - k * 2), 2, 2);
      g.globalAlpha = 1;
    } else if (f.kind === 'shock') {
      // Onda de choque do golpe pesado.
      const k = p / 0.4;
      g.globalAlpha = 1 - k;
      g.fillStyle = '#fff4dc'; pxRing(g, f.x, f.y, 6 + k * 26, 2 + k * 9, 2);
      g.fillStyle = '#ffc46e'; pxRing(g, f.x, f.y, 3 + k * 18, 1 + k * 6);
      g.fillStyle = '#c9c2b2';
      for (let i = 0; i < 6; i++) { const a = i * 1.05; g.fillRect(Math.round(f.x + Math.cos(a) * (8 + k * 24)), Math.round(f.y + Math.sin(a) * (3 + k * 8) - k * 4), 2, 2); }
      g.globalAlpha = 1;
    }
  }

  function drawProjectile(g, p) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 3; i >= 1; i--) {
      g.fillStyle = `rgba(${PALETTE.rune},${0.18 * (4 - i)})`;
      pxEllipse(g, p.x - p.vx * 0.012 * i, p.y - p.vy * 0.012 * i, p.r + i, p.r + i);
    }
    g.restore();
    g.fillStyle = '#e9fff9';
    pxEllipse(g, p.x, p.y, p.r - 1.5, p.r - 1.5);
    g.fillStyle = 'rgba(6,4,14,.3)'; g.fillRect(Math.round(p.x - 2), Math.round(p.y + 10), 4, 1);
  }

  function drawProp(g, p, time) {
    if (Crypt() && Crypt().drawProp(g, p, time)) return;
    const x = Math.round(p.x), y = Math.round(p.y);
    if (p.kind === 'pot') {
      if (p.broken) {
        g.fillStyle = PALETTE.ink; g.fillRect(x - 5, y - 2, 10, 3);
        g.fillStyle = '#6a3022'; g.fillRect(x - 4, y - 2, 3, 2); g.fillRect(x + 1, y - 1, 3, 1);
        g.fillStyle = '#a4583a'; g.fillRect(x - 1, y - 3, 2, 2);
        return;
      }
      g.fillStyle = 'rgba(6,4,14,.45)'; g.beginPath(); g.ellipse(x, y, 6, 2.5, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(Decor.sprite('pot'), x - 5, y - 11);
      return;
    }
    if (p.kind === 'pebble') { const c = Decor.boulder(p.size, p.seed, false); g.drawImage(c, x - c.width / 2, y - c.height + 2); return; }
    if (p.kind === 'boulder') { const c = Decor.boulder(p.size, p.seed, p.glow); g.drawImage(c, x - c.width / 2, y - c.height + 3); return; }
    if (p.kind === 'crystal') {
      g.fillStyle = 'rgba(6,4,14,.45)'; g.beginPath(); g.ellipse(x, y, 12, 4, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(Decor.crystals(p.seed), x - 15, y - 32);
      g.save(); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.25 + 0.15 * Math.sin(time * 2 + p.seed);
      g.drawImage(Decor.crystals(p.seed), x - 15, y - 32);
      g.restore();
      return;
    }
    if (p.kind === 'skeleton') { g.drawImage(Decor.skeleton(p.seed), x - 14, y - 8); return; }
    const pro = { table: [Decor.table, 20, 30], crates: [Decor.crates, 15, 27], chest: [Decor.chest, 12, 18], barricade: [Decor.barricade, 17, 20], candelabra: [Decor.candelabra, 10, 36] }[p.kind];
    if (pro) {
      g.fillStyle = 'rgba(6,4,14,.45)'; g.beginPath(); g.ellipse(x, y, (p.r || 6) + 3, 4, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(pro[0](p.seed), x - pro[1], y - pro[2]);
      if (p.kind === 'candelabra') {
        for (const [fx, fy] of [[3, 5], [9, 3], [15, 5]]) {
          const fl = Math.floor(time * 12 + fx) % 3;
          g.fillStyle = '#ff9a3c'; g.fillRect(x - 10 + fx, y - 36 + fy - 3 - (fl === 0 ? 1 : 0), 2, 3);
          g.fillStyle = '#ffe08a'; g.fillRect(x - 10 + fx, y - 36 + fy - 2, 1, 2);
        }
      }
      return;
    }
    const idx = { pillar: 7, ruin: 15, rocks: 13, fern: 12, barrel: 8, crate: 9, brazier: 11 }[p.kind];
    if (p.r > 0) { g.fillStyle = 'rgba(6,4,14,.45)'; g.beginPath(); g.ellipse(x, y + 1, p.r + 2, 4, 0, 0, Math.PI * 2); g.fill(); }
    const full = p.kind === 'pillar' || p.kind === 'ruin';
    const size = full ? 64 : 32;
    const foot = full ? 58 : 27;
    g.drawImage(assets.tiles[idx], x - size / 2, y - foot, size, size);
    if (p.kind === 'brazier' && assets.fire) {
      const f = Math.floor(time * 10) % 8;
      g.drawImage(assets.fire, (f % 4) * 64, Math.floor(f / 4) * 64, 64, 64, x - 9, y - 34, 18, 18);
    }
  }

  function drawDoorBars(g, room, anim, time) {
    if (anim >= 1) return;
    const closed = 1 - anim;
    g.save();
    for (const d of Object.keys(room.doors)) {
      const door = DOOR[d];
      if (d === 'n' || d === 's') {
        const y0 = d === 'n' ? INNER.y0 - 26 : INNER.y1;
        const h = 26 * closed;
        for (let x = door.x - DOOR_HALF + 4; x < door.x + DOOR_HALF; x += 8) { g.fillStyle = '#1a1622'; g.fillRect(x, y0 + (d === 'n' ? 26 - h : 0), 4, h); g.fillStyle = '#6b6178'; g.fillRect(x, y0 + (d === 'n' ? 26 - h : 0), 1, h); }
      } else {
        const x0 = d === 'w' ? INNER.x0 - 22 : INNER.x1;
        const w = 22 * closed;
        for (let y = door.y - DOOR_HALF + 4; y < door.y + DOOR_HALF; y += 8) { g.fillStyle = '#1a1622'; g.fillRect(x0 + (d === 'w' ? 22 - w : 0), y, w, 4); g.fillStyle = '#6b6178'; g.fillRect(x0 + (d === 'w' ? 22 - w : 0), y, w, 1); }
      }
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(255,150,80,${0.25 * closed + Math.sin(time * 5) * 0.08 * closed})`;
      g.fillRect(door.x - 6, door.y - 6, 12, 12);
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }

  function drawPortal(g, portal, time) {
    const k = Math.min(1, portal.t / 0.6);
    const x = portal.x, y = portal.y;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(x, y - 10, 2, x, y - 10, 34 * k);
    rg.addColorStop(0, 'rgba(255,226,150,.9)'); rg.addColorStop(0.5, 'rgba(255,170,80,.35)'); rg.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = rg; g.fillRect(x - 40, y - 50, 80, 80);
    g.fillStyle = 'rgba(255,230,170,.9)';
    for (let i = 0; i < 10; i++) {
      const a = i * 0.63 + time, r = 10 + (i % 3) * 4;
      g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - ((time * 20 + i * 9) % 40)), 1, 2);
    }
    g.restore();
    g.strokeStyle = `rgba(255,214,140,${0.8 * k})`;
    g.beginPath(); g.ellipse(x, y, 14 * k, 5 * k, 0, 0, Math.PI * 2); g.stroke();
  }

  // ---------- Ambiente vivo ----------

  function ambient(g, room, time) {
    // Faíscas subindo dos braseiros e tochas.
    for (const l of room.lights || []) {
      if (!l.flicker) continue;
      const n = l.brazier ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const life = 1.2, ph = ((time + i * 0.37 + l.x * 0.01) % life) / life;
        const x = l.x + Math.sin(ph * 6 + i * 2) * 4 + (i - n / 2) * 2 + (Wind ? Wind.at(time, l.x) * 12 * ph : 0), y = l.y - 4 - ph * (l.brazier ? 34 : 20);
        g.globalAlpha = 1 - ph;
        g.fillStyle = ph < 0.4 ? '#ffe08a' : '#ff8a3c';
        g.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    }
    g.globalAlpha = 1;
    // Gotas caindo do teto sobre as poças.
    for (const d of room.drips || []) {
      const t = (time + d.phase) % d.period;
      const fall = 0.45;
      if (t < fall) {
        const y = INNER.y0 - 6 + (d.y - INNER.y0 + 6) * (t / fall) * (t / fall);
        g.fillStyle = '#9fd0ff'; g.fillRect(Math.round(d.x), Math.round(y), 1, 2);
      } else if (t < fall + 0.35) {
        const k = (t - fall) / 0.35;
        g.globalAlpha = 1 - k;
        g.strokeStyle = '#9fd0ff';
        g.beginPath(); g.ellipse(d.x + 0.5, d.y + 0.5, 2 + k * 7, 1 + k * 2.5, 0, 0, Math.PI * 2); g.stroke();
        g.globalAlpha = 1;
      }
    }
    // Névoa: grandes manchas suaves atravessando a sala devagar.
    g.save();
    for (let i = 0; i < (room.atmosphere ? 2 : 5); i++) {
      const x = ((i * 137 + time * (6 + i * 2)) % (W + 160)) - 80, y = INNER.y0 + 20 + ((i * 71) % (INNER.y1 - INNER.y0 - 40));
      const rg = g.createRadialGradient(x, y, 0, x, y, 70);
      rg.addColorStop(0, room.atmosphere ? 'rgba(100,170,190,.025)' : 'rgba(150,170,200,.06)'); rg.addColorStop(1, 'rgba(150,170,200,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 90, 40, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    if (Wind) windLife(g, room, time);
    // Poeira flutuando no ar, visível sobretudo perto da luz.
    for (let i = 0; i < (room.atmosphere ? 6 : 18); i++) {
      const sx = (i * 97.3) % W, sy = INNER.y0 + ((i * 53.7) % (INNER.y1 - INNER.y0));
      const x = (sx + Math.sin(time * 0.3 + i) * 12 + time * 3) % W, y = sy + Math.sin(time * 0.5 + i * 2) * 8;
      g.globalAlpha = 0.18 + 0.15 * Math.sin(time * 1.5 + i);
      g.fillStyle = '#f1e6cc';
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.globalAlpha = 1;
  }

  // Vida trazida pelo vento: poeira em rajadas, folhas secas rodopiando e esporos luminosos.
  function windLife(g, room, time) {
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    // Poeira: riscos curtos que aparecem onde a rajada está passando.
    for (let i = 0; i < (room.atmosphere ? 8 : 34); i++) {
      const y = INNER.y0 + 6 + hash(i, 1) * (INNER.y1 - INNER.y0 - 12);
      const x = ((hash(i, 2) * W + time * (150 + hash(i, 3) * 90)) % (W + 40)) - 20;
      const gst = Wind.gust(time, x) * (room.atmosphere ? .35 : 1);
      if (gst < 0.15) continue;
      g.globalAlpha = 0.35 * gst;
      g.fillStyle = '#d8ccb0';
      g.fillRect(Math.round(x), Math.round(y + Math.sin(time * 3 + i) * 2), 2 + Math.round(gst * 3), 1);
    }
    // Folhas secas: rodopiam e são empurradas com mais força nas rajadas.
    for (let i = 0; i < (room.atmosphere ? 2 : 6); i++) {
      const base = hash(i, 5) * W;
      const speed = 14 + hash(i, 6) * 10;
      const x = ((base + time * speed + Wind.at(time, base) * 30) % (W + 30)) - 15;
      const y = INNER.y0 + 20 + hash(i, 7) * (INNER.y1 - INNER.y0 - 40) + Math.sin(time * 1.7 + i * 2) * 8;
      const spin = Math.floor(time * 6 + i) % 4;
      g.globalAlpha = 0.85;
      g.fillStyle = '#15101c'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, spin % 2 ? 4 : 3, spin % 2 ? 3 : 4);
      g.fillStyle = i % 2 ? '#a0602a' : '#c88a3a';
      g.fillRect(Math.round(x), Math.round(y), spin % 2 ? 2 : 1, spin % 2 ? 1 : 2);
    }
    // Esporos luminosos: sobem devagar, piscando, com brilho suave.
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (room.atmosphere ? 4 : 12); i++) {
      const life = 6 + hash(i, 8) * 4;
      const ph = ((time + hash(i, 9) * life) % life) / life;
      const x = INNER.x0 + hash(i, 10) * (INNER.x1 - INNER.x0) + Math.sin(time * 0.8 + i) * 10 + Wind.at(time, i * 40) * 6;
      const y = INNER.y1 - ph * (INNER.y1 - INNER.y0) * 0.9;
      const a = Math.sin(ph * Math.PI) * (0.5 + 0.5 * Math.sin(time * 4 + i * 3));
      if (a <= 0.02) continue;
      const rg = g.createRadialGradient(x, y, 0, x, y, 5);
      rg.addColorStop(0, `rgba(127,240,216,${0.5 * a})`); rg.addColorStop(1, 'rgba(127,240,216,0)');
      g.fillStyle = rg; g.fillRect(x - 5, y - 5, 10, 10);
      g.fillStyle = `rgba(220,255,248,${a})`; g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.restore();
    g.globalAlpha = 1;
  }

  // Sombra direcional: cada fonte de fogo próxima projeta uma sombra alongada para longe dela.
  function castShadow(g, room, x, y, height, width, time) {
    if (!room.lights) return;
    for (const l of room.lights) {
      if (!l.flicker) continue;
      const lx = l.x, ly = l.y + (l.torch ? 34 : 6);
      const dx = x - lx, dy = y - ly, dist = Math.hypot(dx, dy) || 1;
      const k = 1 - dist / (l.r * 2.2);
      if (k <= 0) continue;
      const flick = 1 + Math.sin(time * 9 + l.x) * 0.06 + Math.sin(time * 23 + l.y) * 0.04;
      const len = Math.min(height * 0.9, Math.max(5, (height * 26) / Math.max(dist, 18))) * flick;
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.rotate(Math.atan2(dy, dx));
      g.globalAlpha = Math.min(0.42, 0.5 * Math.pow(k, 0.6));
      g.fillStyle = '#050308';
      g.beginPath(); g.ellipse(len / 2, 0, len / 2 + width * 0.25, width * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  const SHADOW_SIZE = { column: [70, 14], columnBroken: [60, 14], coffin: [40, 16], coffinOpen: [40, 16], post: [40, 10], postChain: [40, 10], sarc: [18, 34], sarcOpen: [18, 34], sarcBroken: [16, 34], pedestal: [28, 26], chest: [14, 18], urn: [14, 12], urnSmall: [10, 9], box: [18, 13], pillar: [56, 18], ruin: [44, 18] };

  // Escuridão com poças de luz (tochas, braseiros, herói, portal, projéteis e runas).
  function lighting(g, room, world, time, ox, oy, actors) {
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, W, H);
    lg.fillStyle = `rgba(8,6,18,${(root.AuroraLighting ? root.AuroraLighting.darkness : 0.5) * ((room.darkness || 0.5) / 0.5)})`;
    lg.fillRect(0, 0, W, H);
    lg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => {
      const rg = lg.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(0,0,0,${a})`); rg.addColorStop(0.6, `rgba(0,0,0,${a * 0.55})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = rg; lg.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const flick = (l) => (l.flicker ? 1 + Math.sin(time * 9 + l.x) * 0.04 + Math.sin(time * 23 + l.y) * 0.03 : l.pulse ? 1 + Math.sin(time * 2 + l.x) * 0.08 : 1);
    for (const l of room.lights || []) hole(l.x, l.y + 10, l.r * flick(l), l.a);
    if (actors) {
      const h = world.hero;
      hole(h.x, h.y - 10, 78, 0.85);
      if (world.portal) hole(world.portal.x, world.portal.y - 10, 90 * Math.min(1, world.portal.t / 0.6), 1);
      for (const p of world.projectiles) hole(p.x, p.y, 22, 0.8);
      for (const e of world.enemies) if (e.type === 'sentinela' && e.dying < 0) hole(e.x, e.y - 30, 26 + (e.glow || 0) * 20, 0.6);
    }
    g.drawImage(lightCanvas, ox, oy);
    // Brilho colorido aditivo.
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const l of room.lights || []) {
      const r = l.r * 0.75 * flick(l);
      const rg = g.createRadialGradient(ox + l.x, oy + l.y, 0, ox + l.x, oy + l.y, r);
      rg.addColorStop(0, `rgba(${l.color},${0.16 * l.a})`); rg.addColorStop(1, `rgba(${l.color},0)`);
      g.fillStyle = rg; g.fillRect(ox + l.x - r, oy + l.y - r, r * 2, r * 2);
    }
    g.restore();
    // Vinheta
    const v = g.createRadialGradient(ox + W / 2, oy + H / 2, H * 0.45, ox + W / 2, oy + H / 2, W * 0.66);
    v.addColorStop(0, 'rgba(4,3,10,0)'); v.addColorStop(1, 'rgba(4,3,10,.5)');
    g.fillStyle = v; g.fillRect(ox, oy, W, H);
  }

  // Desenha uma sala completa com seus atores, deslocada por (ox, oy).
  function drawRoom(g, world, room, ox, oy, time, actors) {
    g.drawImage(bakeRoom(room, world.floor.seed), ox, oy);
    g.save();
    g.translate(ox, oy);
    if (actors) {
      drawDoorBars(g, room, world.doorAnim, time);
      if (world.portal) drawPortal(g, world.portal, time);
    }
    drawDecals(g, room, world.time);
    if (root.AuroraAtmosphere) {
      root.AuroraAtmosphere.wall(g, room, time);
      root.AuroraAtmosphere.ground(g, room, world, time, actors);
    }
    if (root.AuroraSurfaces) root.AuroraSurfaces.ground(g, room, world, time, actors);
    if (Crypt()) Crypt().drawWallFx(g, room, time);
    const list = room.props.map((p) => ({ y: p.y, draw: () => {
      const s = SHADOW_SIZE[p.kind];
      if (s && !p.broken) castShadow(g, room, p.x, p.y, s[0], s[1], time);
      drawProp(g, p, time);
    } }));
    if (root.AuroraSurfaces) list.push(...root.AuroraSurfaces.actors(g, room, world, time, actors));
    if (actors) {
      updateGhosts(world.hero, time);
      drawGhosts(g, time);
      const now = world.time;
      for (const it of world.loot) list.push({ y: it.y - 1, draw: () => drawLoot(g, it, time) });
      for (const e of world.enemies) list.push({ y: e.y, draw: () => { if (e.dying < 0) castShadow(g, room, e.x, e.y, e.type === 'sentinela' ? 56 : 30, 16, time); (e.type === 'eco' ? drawEco : drawSentinela)(g, e, time, now); } });
      list.push({ y: world.hero.y, draw: () => { castShadow(g, room, world.hero.x, world.hero.y, 34, 14, time); drawHero(g, world.hero, time, runeOf(world)); } });
    }
    list.sort((a, b) => a.y - b.y);
    for (const item of list) item.draw();
    if (actors) {
      for (const p of world.projectiles) drawProjectile(g, p);
      for (const e of world.enemies) drawEnemyBar(g, e);
    }
    ambient(g, room, time);
    if (root.AuroraSurfaces) root.AuroraSurfaces.air(g, room, world, time, actors);
    g.restore();
    lighting(g, room, world, time, ox, oy, actors);
    if (root.AuroraAtmosphere) {
      g.save(); g.translate(ox, oy);
      root.AuroraAtmosphere.foreground(g, room, time);
      g.restore();
    }
    if (actors) {
      g.save();
      g.translate(ox, oy);
      for (const f of world.fx) drawFx(g, f); // efeitos acima da escuridão, sempre legíveis
      if (world.hero.state === 'dead') fallGlow(g, world.hero, time);
      g.restore();
    }
  }

  // ---------- HUD ----------

  // ================= HUD "old school" =================
  // Inspiração: desenho animado dos anos 30 (traço que "ferve", tudo treme e reage) com
  // corações de aventura clássica (quartos de coração). Arte toda em pixel, própria.
  const HUD = { world: null, hp: null, energy: null, shake: 0, heal: 0, last: 0, hearts: [], cards: [], bits: [], pop: {} };
  const jit = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const HEART = [
    '.xx...xx.',
    'xhhx.xrrx',
    'xhwrxrrrx',
    'xrrrrrrrx',
    'xrrrrrrrx',
    '.xrrrrrx.',
    '..xrrrx..',
    '...xrx...',
    '....x....',
  ];
  const HP_PER_HEART = 20;
  // Ordem dos quartos (como uma torta): cima-esq., baixo-esq., baixo-dir., cima-dir.
  const quarterOf = (x, y) => (x <= 4 ? (y <= 4 ? 0 : 1) : (y <= 4 ? 3 : 2));

  function drawHeart(g, x, y, u, fill, flash) {
    for (let r = 0; r < HEART.length; r++) for (let c = 0; c < HEART[r].length; c++) {
      const ch = HEART[r][c];
      if (ch === '.') continue;
      let col;
      if (ch === 'x') col = PALETTE.ink;
      else {
        const full = quarterOf(c, r) < fill;
        if (flash) col = '#ffffff';
        else if (!full) col = ch === 'w' ? '#5a3a48' : '#3a2430';
        else col = ch === 'w' ? '#fff4e8' : ch === 'h' ? '#ff8a7a' : '#e0303a';
      }
      g.fillStyle = col; g.fillRect(x + c * u, y + r * u, u, u);
    }
  }

  // Ícone de 16×16 da interface (icons.js) desenhado direto no canvas, com contorno grosso.
  function drawUiIcon(g, name, x, y, color) {
    const map = root.AuroraIcons && root.AuroraIcons.UI[name];
    if (!map) return;
    g.fillStyle = PALETTE.ink;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) map.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] === 'x') g.fillRect(x + c + dx, y + r + dy, 1, 1); });
    g.fillStyle = color;
    map.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] === 'x') g.fillRect(x + c, y + r, 1, 1); });
  }

  // O HUD cresce em telas altas (o canvas lógico fica mais alto que 288).
  function drawHud(g, world, view, opts) {
    // HUD novo em camada de alta resolução (hud.js); o minimapa segue em pixel.
    if (root.AuroraHud && view.logical) {
      root.AuroraHud.draw(g, world, view, opts);
      g.save(); g.imageSmoothingEnabled = false; g.scale(view.w / view.logical.w, view.h / view.logical.h);
      if (!world.floor?.chapter) drawMinimap(g, world, 10, view.logical.h - 48);
      g.restore();
      return;
    }
    const k = Math.max(1, Math.min(1.9, view.h / 400));
    g.save(); g.scale(k, k);
    hudBody(g, world, { w: view.w / k, h: view.h / k }, opts);
    g.restore();
  }

  function hudBody(g, world, view, opts) {
    const h = world.hero;
    const now = performance.now() / 1000, dt = HUD.last ? Math.min(0.1, Math.max(0, now - HUD.last)) : 0;
    HUD.last = now;
    const boil = Math.floor(now * 12), fast = Math.floor(now * 30);
    const nHearts = Math.ceil(h.maxHp / HP_PER_HEART);
    const quarters = Math.ceil((Math.max(0, h.hp) / HP_PER_HEART) * 4); // quartos cheios
    if (HUD.world !== world) { HUD.world = world; HUD.hp = h.hp; HUD.energy = h.energy; HUD.hearts = []; HUD.cards = []; HUD.bits = []; }
    while (HUD.hearts.length < nHearts) HUD.hearts.push({ fill: 4, hit: 0, bounce: 0 });
    const lowHp = h.hp > 0 && h.hp / h.maxHp < 0.3;
    if (h.hp < HUD.hp - 0.01) HUD.shake = Math.min(1, HUD.shake + 0.6 + ((HUD.hp - h.hp) / h.maxHp) * 3);
    else if (h.hp > HUD.hp + 0.5) HUD.heal = 1;
    HUD.hp = h.hp;
    HUD.shake = Math.max(0, HUD.shake - dt * 1.7); HUD.heal = Math.max(0, HUD.heal - dt * 1.6);

    // ---------- Corações ----------
    const u = 2, hx0 = 10, hy0 = 9, step = 21;
    const amp = HUD.shake * HUD.shake * 6 + (lowHp ? 1 : 0);
    const bx = Math.round((jit(1, fast) - 0.5) * 2 * amp), by = Math.round((jit(2, fast) - 0.5) * 2 * amp);
    const current = Math.min(nHearts - 1, Math.max(0, Math.ceil(quarters / 4) - 1));
    const beatRate = lowHp ? 9 : 4;
    const beat = h.hp > 0 ? Math.max(0, Math.sin(now * beatRate)) ** 8 : 0;
    for (let i = 0; i < nHearts; i++) {
      const s = HUD.hearts[i], fill = Math.max(0, Math.min(4, quarters - i * 4));
      if (fill < s.fill) {
        s.hit = 1;
        // cacos voando do coração que perdeu pedaços
        for (let k = 0; k < 4 + (s.fill - fill) * 2; k++) HUD.bits.push({ x: hx0 + i * step + 9, y: hy0 + 9, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 80, t: 0, c: Math.random() < 0.5 ? '#e0303a' : '#ffffff' });
      } else if (fill > s.fill) s.bounce = 1;
      s.fill = fill;
      s.hit = Math.max(0, s.hit - dt * 2.4); s.bounce = Math.max(0, s.bounce - dt * 3);
      // ferve (12 q/s), sacode forte ao perder pedaço, pula ao curar (em onda)
      let ox = bx + Math.round((jit(10 + i, boil) - 0.5) * 1.4), oy = by + Math.round((jit(20 + i, boil) - 0.5) * 1.4);
      if (s.hit > 0) { ox += Math.round((jit(30 + i, fast) - 0.5) * 8 * s.hit); oy += Math.round((jit(40 + i, fast) - 0.5) * 8 * s.hit); }
      oy -= Math.round(Math.sin(s.bounce * Math.PI) * 4 + Math.max(0, Math.sin(HUD.heal * Math.PI * 2 - i * 0.6)) * 3 * HUD.heal);
      const x = hx0 + i * step + ox, y = hy0 + oy;
      const sc = i === current ? 1 + beat * 0.16 : 1;
      g.save();
      g.translate(x + 9, y + 9); g.scale(sc + s.hit * 0.15, sc - s.hit * 0.1); g.translate(-(x + 9), -(y + 9));
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + 17, 14, 2); // sombrinha
      drawHeart(g, x, y, u, fill, s.hit > 0.6 && boil % 2 === 0);
      if (lowHp && i === current && boil % 6 < 2) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; drawHeart(g, x, y, u, fill, false); }
      g.restore();
    }
    for (const b of HUD.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 320 * dt; g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), 2, 2); }
    HUD.bits = HUD.bits.filter((b) => b.t < 0.7);

    // ---------- Cartas de energia (Alvorada) ----------
    const S = TUNING.special, per = S.max / 4, full = h.energy >= S.max;
    const cy0 = hy0 + 26;
    while (HUD.cards.length < 4) HUD.cards.push({ flip: 0, done: false, pop: 0 });
    for (let i = 0; i < 4; i++) {
      const c = HUD.cards[i], k = Math.max(0, Math.min(1, (h.energy - i * per) / per));
      if (k >= 1 && !c.done) { c.done = true; c.flip = 1; }
      if (k < 1 && c.done) c.done = false;
      if (h.energy > HUD.energy + 0.5 && k > 0 && k < 1) c.pop = 1;
      c.flip = Math.max(0, c.flip - dt * 4); c.pop = Math.max(0, c.pop - dt * 5);
      const cw = 12, ch = 16;
      let ox = Math.round((jit(50 + i, boil) - 0.5) * 1.4), oy = Math.round((jit(60 + i, boil) - 0.5) * 1.4) - Math.round(c.pop * 2);
      let rot = 0;
      if (full) { oy = Math.round(Math.sin(now * 9 - i * 1.1) * 2.5); rot = Math.sin(now * 9 - i * 1.1) * 0.12; }
      const x = hx0 + i * 15 + ox, y = cy0 + oy;
      g.save();
      g.translate(x + cw / 2, y + ch / 2); g.rotate(rot); g.scale(Math.max(0.08, Math.abs(Math.cos(c.flip * Math.PI))), 1); g.translate(-cw / 2, -ch / 2);
      if (full) { g.fillStyle = `rgba(255,214,120,${0.55 + 0.35 * Math.sin(now * 10 - i)})`; g.fillRect(-3, -3, cw + 6, ch + 6); }
      g.fillStyle = PALETTE.ink; g.fillRect(-1, -1, cw + 2, ch + 2);
      const face = c.done && c.flip < 0.5;
      if (face) {
        g.fillStyle = full ? '#fff6d8' : '#f1e6cc'; g.fillRect(0, 0, cw, ch);
        g.fillStyle = '#e8b84a'; // estrela da Alvorada
        g.fillRect(5, 3, 2, 10); g.fillRect(2, 6, 8, 2); g.fillRect(4, 5, 4, 4);
        g.fillStyle = '#fff1a8'; g.fillRect(5, 5, 1, 1);
        g.fillStyle = '#c03a3a'; g.fillRect(1, 1, 1, 1); g.fillRect(cw - 2, ch - 2, 1, 1);
      } else {
        g.fillStyle = '#2f2342'; g.fillRect(0, 0, cw, ch);
        g.fillStyle = '#3f3058'; for (let yy = 1; yy < ch - 1; yy += 3) g.fillRect(1 + (yy % 2), yy, cw - 2, 1);
        const fh = Math.round((ch - 2) * k);
        if (fh) { g.fillStyle = '#e8b84a'; g.fillRect(1, ch - 1 - fh, cw - 2, fh); g.fillStyle = '#ffe08a'; g.fillRect(1, ch - 1 - fh, cw - 2, 1); }
      }
      g.restore();
    }
    HUD.energy = h.energy;
    if (full) {
      text(g, opts.touch ? 'Alvorada!' : 'K · Alvorada!', hx0 + 64 + Math.round((jit(70, boil) - 0.5) * 2), cy0 + 8 + Math.round(Math.sin(now * 10)), '#ffe08a', 8, 'left');
    }

    // ---------- Recursos: ouro, tônicos, mochila ----------
    const ry = cy0 + 24;
    const used = world.bag.slots.filter(Boolean).length, tonics = Bag.count(world.bag, 'tonic');
    const wob = (i) => Math.round((jit(80 + i, boil) - 0.5) * 1.4);
    drawLootIcon(g, 'coin', hx0 + 4, ry + 9 + wob(1));
    text(g, String(world.bag.gold), hx0 + 12, ry + 6, '#ffe08a', 8, 'left');
    drawUiIcon(g, 'potion', hx0 + 40, ry - 2 + wob(2), tonics ? '#ff8a7a' : '#6a5d58');
    text(g, `×${tonics}`, hx0 + 58, ry + 6, tonics ? '#ffb3a8' : '#8a7d78', 8, 'left');
    drawUiIcon(g, 'bag', hx0 + 78, ry - 2 + wob(3), used >= 20 ? '#ff8a7a' : '#d9b77a');
    text(g, `${used}/20`, hx0 + 96, ry + 6, '#d9ccb0', 8, 'left');
    drawMinimap(g, world, 10, view.h - 48);

    // ---------- Ações (PC): medalhões que tremem e reagem ----------
    if (!opts.touch) {
      const rollReady = !(h.rollCd > 0), state = h.state;
      const acts = [
        { icon: 'sword', key: 'J', color: '#e8e0c8', on: state === 'attack' },
        { icon: 'roll', key: 'Espaço', color: '#9fd8ff', on: state === 'roll' || h.running, off: !rollReady },
        { icon: 'shield', key: 'L', color: '#8fd0ff', on: state === 'guard' },
        { icon: 'potion', key: 'E', color: '#ff8a7a', on: state === 'potion', off: !tonics },
        { icon: 'star', key: 'K', color: full ? '#ffe08a' : '#8a7d6a', on: state === 'special', ready: full, off: !full },
        { icon: 'bag', key: 'I', color: '#d9b77a' },
      ];
      const r = 12, gap = 30;
      const column = view.w < 340; // tela estreita: medalhões em coluna à direita
      let x0 = view.w - 16 - (column ? 0 : (acts.length - 1) * gap);
      acts.forEach((a, i) => {
        const p = (HUD.pop[a.icon] = Math.max(0, (HUD.pop[a.icon] || 0) - dt * 4));
        if (a.on && p < 0.5) HUD.pop[a.icon] = 1;
        const cx = x0 + (column ? 0 : i * gap) + Math.round((jit(90 + i, boil) - 0.5) * 1.6);
        const cy = 21 + (column ? i * 38 : 0) + Math.round((jit(100 + i, boil) - 0.5) * 1.6) - Math.round(Math.sin(p * Math.PI) * 3) + (a.ready ? Math.round(Math.sin(now * 9) * 2) : 0);
        const sc = 1 + Math.sin(p * Math.PI) * 0.22 + (a.ready ? 0.06 * Math.sin(now * 9) : 0);
        const rot = (jit(110 + i, boil) - 0.5) * 0.14 + (a.ready ? Math.sin(now * 6) * 0.15 : 0);
        g.save();
        g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc);
        if (a.ready) { // raios girando atrás da estrela pronta
          g.save(); g.rotate(now * 1.5); g.fillStyle = 'rgba(255,214,120,.55)';
          for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillRect(-1, -r - 6, 3, 6); }
          g.restore();
        }
        g.fillStyle = PALETTE.ink; g.beginPath(); g.arc(0, 0, r + 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = p > 0.4 ? '#ffffff' : a.off ? '#5b5060' : '#efe2c2'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = a.off ? 'rgba(0,0,0,.15)' : 'rgba(180,140,90,.35)'; g.beginPath(); g.arc(1, 2, r - 2, 0.2, Math.PI - 0.2); g.fill(); // sombra interna
        drawUiIcon(g, a.icon, -8, -8, a.off ? '#8a7d78' : a.on ? '#ffffff' : a.icon === 'sword' ? '#5a4a3a' : a.color);
        if (a.icon === 'roll' && !rollReady) { // relógio de recarga
          g.fillStyle = 'rgba(10,7,16,.45)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, h.rollCd / TUNING.roll.cooldown)); g.closePath(); g.fill();
        }
        g.restore();
        const kw = a.key.length > 1 ? 28 : 10;
        g.fillStyle = PALETTE.ink; g.fillRect(cx - kw / 2 - 1, cy + r + 2, kw + 2, 10);
        g.fillStyle = '#2b2636'; g.fillRect(cx - kw / 2, cy + r + 3, kw, 8);
        text(g, a.key, cx, cy + r + 7, '#f1e6cc', 7);
      });
    }
  }

  function drawMinimap(g, world, x0, y0) {
    const cell = { w: 11, h: 7, gap: 3 };
    const rooms = [...world.floor.rooms.values()];
    const known = rooms.filter((r) => r.visited || Object.keys(r.doors).some((d) => { const n = D.neighbor(world.floor, r, d); return n && n.visited; }));
    if (rooms.length === 1 || !known.length) return;
    const minX = Math.min(...known.map((r) => r.gx)), maxY = Math.max(...known.map((r) => r.gy));
    g.save();
    for (const r of known) {
      const x = x0 + (r.gx - minX) * (cell.w + cell.gap);
      const y = y0 + 30 - (maxY - r.gy) * (cell.h + cell.gap);
      for (const d of Object.keys(r.doors)) {
        if (!r.visited) continue;
        g.fillStyle = '#6b6178';
        if (d === 'e') g.fillRect(x + cell.w, y + 3, cell.gap, 1);
        if (d === 's') g.fillRect(x + 5, y + cell.h, 1, cell.gap);
      }
      g.fillStyle = r === world.room ? '#f1e6cc' : r.visited ? '#6f6684' : 'rgba(111,102,132,.35)';
      g.fillRect(x, y, cell.w, cell.h);
      if (r.type === 'exit' && r.visited) { g.fillStyle = '#ffb860'; g.fillRect(x + 4, y + 2, 3, 3); }
    }
    g.restore();
  }

  root.AuroraLighting = root.AuroraLighting || { darkness: 0.5 };
  try { const saved = parseFloat(localStorage.getItem('aurora-darkness')); if ([0.35, 0.5, 0.62].includes(saved)) root.AuroraLighting.darkness = saved; } catch { /* sem armazenamento */ }
  root.AuroraRender = { MATERIAL, ghosts, load, assets, bakeRoom, drawRoom, drawHud, text, drawLootIcon, roomCache, SEQ, heroSprite, drawHero, fallState, fallGlow, drawEco, drawSentinela, drawEnemyBar, drawProp, drawLoot, drawProjectile, drawFx, drawPortal, tinted, runeOf, COMBO_SEQ, comboFrame };
})(window);

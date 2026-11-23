/*
 * Decoração própria da masmorra em pixel art (mapas de caracteres e desenho procedural),
 * gravada 1:1 na resolução lógica para manter os pixels nítidos.
 */
(function (root) {
  'use strict';

  const SPRITES = {
    skull: {
      pal: { k: '#15101c', w: '#e8dcc4', s: '#b4a688', d: '#5a4c44' },
      map: [
        '..kkkk..',
        '.kwwwwk.',
        'kwwwwwsk',
        'kwkkwkks',
        'kwkkwkks',
        '.kswwsk.',
        '..kdkdk.',
      ],
    },
    bones: {
      pal: { k: '#15101c', w: '#e0d3b8', s: '#a89a7c' },
      map: [
        'kk......kk',
        'kwk....kwk',
        '.kwwwwwwk.',
        '.ksssssk..',
        'kwk....kwk',
        'kk......kk',
      ],
    },
    pot: {
      pal: { k: '#15101c', o: '#a4583a', l: '#d4855a', d: '#6a3022', g: '#e0a83c', h: '#f2b48a' },
      map: [
        '...kkkk...',
        '..kddddk..',
        '...kook...',
        '..kollok..',
        '.kohlllok.',
        'kohllllook',
        'kolggggook',
        'kollllllok',
        'kolllllodk',
        '.kooooodk.',
        '..kddddk..',
        '...kkkk...',
      ],
    },
    candle: {
      pal: { k: '#15101c', w: '#efe2c0', s: '#c4b28c', d: '#7a6a52' },
      map: [
        '.k.',
        'kwk',
        'kwk',
        'kwk',
        'ksk',
        'ksk',
        'kdk',
        'kkk',
      ],
    },
    mushroom: {
      pal: { k: '#15101c', c: '#5fd6c0', l: '#c8fff4', s: '#d8ccb0' },
      map: [
        '.kkkk.',
        'kclcck',
        'kccclk',
        '.kssk.',
        '..ks..',
        '.kssk.',
      ],
    },
  };

  const cache = new Map();
  function sprite(name) {
    if (cache.has(name)) return cache.get(name);
    const def = SPRITES[name];
    const w = Math.max(...def.map.map((r) => r.length)), h = def.map.length;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    def.map.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const col = def.pal[row[x]];
        if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
      }
    });
    cache.set(name, c);
    return c;
  }

  const px = (g, x, y, w = 1, h = 1) => g.fillRect(Math.round(x), Math.round(y), w, h);

  // ---------- Piso ----------

  function crack(g, rand, x, y, len) {
    g.fillStyle = 'rgba(8,8,16,.55)';
    let a = rand() * Math.PI * 2;
    for (let i = 0; i < len; i++) {
      px(g, x, y);
      if (rand() < 0.35) px(g, x + 1, y);
      a += (rand() - 0.5) * 0.9;
      x += Math.cos(a); y += Math.sin(a) * 0.7;
      if (rand() < 0.08) crack(g, rand, x, y, Math.floor(len / 3));
    }
  }

  function moss(g, rand, x, y, n) {
    for (let i = 0; i < n; i++) {
      const dx = (rand() - 0.5) * n * 1.6, dy = (rand() - 0.5) * n * 0.8;
      g.fillStyle = rand() < 0.3 ? '#6aa04a' : rand() < 0.6 ? '#3f6e3a' : '#2c4f30';
      px(g, x + dx, y + dy, rand() < 0.4 ? 2 : 1, 1);
    }
  }

  function puddle(g, rand, x, y, r) {
    g.fillStyle = 'rgba(10,18,34,.55)';
    g.beginPath(); g.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(90,140,190,.35)';
    g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.12, r * 0.45, r * 0.13, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(200,230,255,.5)';
    px(g, x - r * 0.4, y - r * 0.15, 2, 1);
  }

  function rubble(g, rand, x, y, n) {
    for (let i = 0; i < n; i++) {
      const sx = x + (rand() - 0.5) * 18, sy = y + (rand() - 0.5) * 8;
      const s = 1 + Math.floor(rand() * 3);
      g.fillStyle = '#15101c'; px(g, sx - 1, sy - 1, s + 2, s + 1);
      g.fillStyle = rand() < 0.5 ? '#6a7088' : '#4c5268'; px(g, sx, sy - 1, s, s);
      g.fillStyle = '#9aa0b8'; px(g, sx, sy - 1, 1, 1);
    }
  }

  function cobweb(g, x, y, dirX, dirY, size) {
    g.strokeStyle = 'rgba(220,220,235,.28)';
    g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const a = (i / 4) * (Math.PI / 2);
      g.beginPath(); g.moveTo(x + 0.5, y + 0.5);
      g.lineTo(x + dirX * Math.cos(a) * size + 0.5, y + dirY * Math.sin(a) * size + 0.5); g.stroke();
    }
    for (let r = 5; r < size; r += 5) {
      g.beginPath();
      for (let i = 0; i <= 4; i++) {
        const a = (i / 4) * (Math.PI / 2), rr = r * (i % 2 ? 0.85 : 1);
        const xx = x + dirX * Math.cos(a) * rr + 0.5, yy = y + dirY * Math.sin(a) * rr + 0.5;
        i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.stroke();
    }
  }

  function grate(g, x, y) {
    g.fillStyle = '#0b0912'; px(g, x, y, 18, 12);
    g.fillStyle = '#4a4458';
    for (let i = 0; i < 5; i++) px(g, x + 1 + i * 4, y + 1, 2, 10);
    px(g, x, y, 18, 1); px(g, x, y + 11, 18, 1);
    g.fillStyle = '#7a7490'; px(g, x, y, 18, 1);
  }

  // ---------- Paredes ----------

  function banner(g, x, y, color, trim) {
    g.fillStyle = '#2a1e16'; px(g, x - 2, y, 18, 2);
    g.fillStyle = '#8a6a3a'; px(g, x - 2, y, 18, 1);
    g.fillStyle = '#15101c'; px(g, x - 1, y + 2, 16, 22);
    g.fillStyle = color; px(g, x, y + 2, 14, 20);
    // ponta em V
    for (let i = 0; i < 6; i++) { g.fillStyle = '#15101c'; px(g, x - 1 + i, y + 22 + i, 1, 1); px(g, x + 14 - i, y + 22 + i, 1, 1); g.fillStyle = color; px(g, x + i, y + 22, 1, i); px(g, x + 13 - i, y + 22, 1, i); }
    g.fillStyle = trim; px(g, x, y + 3, 14, 1); px(g, x, y + 19, 14, 1);
    // emblema: sol da aurora
    px(g, x + 6, y + 8, 2, 6); px(g, x + 4, y + 10, 6, 2);
    px(g, x + 5, y + 9, 1, 1); px(g, x + 8, y + 9, 1, 1); px(g, x + 5, y + 12, 1, 1); px(g, x + 8, y + 12, 1, 1);
    g.fillStyle = 'rgba(0,0,0,.25)'; px(g, x + 10, y + 2, 4, 20);
  }

  function chain(g, x, y, len) {
    for (let i = 0; i < len; i += 3) {
      g.fillStyle = '#15101c'; px(g, x - 1, y + i, 3, 3);
      g.fillStyle = i % 6 ? '#6a6478' : '#8a8498'; px(g, x, y + i, 1, 2);
    }
    g.fillStyle = '#15101c'; px(g, x - 2, y + len, 5, 4);
    g.fillStyle = '#5a5468'; px(g, x - 1, y + len + 1, 3, 2);
  }

  function wallCrack(g, rand, x, y) {
    g.fillStyle = 'rgba(5,5,12,.6)';
    let cx = x;
    for (let i = 0; i < 14; i++) { px(g, cx, y + i); if (rand() < 0.4) cx += rand() < 0.5 ? -1 : 1; if (rand() < 0.15) px(g, cx + 1, y + i); }
  }

  function roots(g, rand, x, y, len) {
    g.fillStyle = '#3a2a1e';
    let cx = x;
    for (let i = 0; i < len; i++) { px(g, cx, y + i, 2, 1); if (rand() < 0.3) cx += rand() < 0.5 ? -1 : 1; if (rand() < 0.12) px(g, cx + 2, y + i, 2, 1); }
    g.fillStyle = '#4f6e3a';
    for (let i = 0; i < len / 3; i++) px(g, x + (rand() - 0.5) * 6, y + rand() * len, 2, 1);
  }

  function niche(g, x, y) {
    g.fillStyle = '#15101c'; px(g, x - 1, y - 1, 16, 20);
    g.fillStyle = '#0d0b14'; px(g, x, y, 14, 18);
    g.fillStyle = '#2b2f40'; px(g, x, y + 16, 14, 2);
    g.drawImage(sprite('candle'), x + 3, y + 8);
    g.drawImage(sprite('candle'), x + 8, y + 10);
  }


  // ---------- Objetos procedurais (gerados pixel a pixel e guardados em cache) ----------

  const INK = '#15101c';
  const pcache = new Map();
  function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash2(a, b, s) {
    let h = (a * 374761393 + b * 668265263 + s * 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rgb(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }

  // Contorno escuro de 1 px em volta de tudo que for opaco.
  function outline(c) {
    const g = c.getContext('2d');
    const img = g.getImageData(0, 0, c.width, c.height), d = img.data, w = c.width, h = c.height;
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    const ink = rgb(INK), mark = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) mark.push((y * w + x) * 4);
    }
    for (const o of mark) { d[o] = ink[0]; d[o + 1] = ink[1]; d[o + 2] = ink[2]; d[o + 3] = 255; }
    g.putImageData(img, 0, 0);
    return c;
  }

  // Pedra arredondada com sombreamento em 4 tons, musgo no topo e (opcional) musgo luminoso.
  function boulder(r, seed, glow) {
    const key = `b${r}|${seed}|${glow}`;
    if (pcache.has(key)) return pcache.get(key);
    const w = r * 2 + 4, h = Math.round(r * 1.7) + 4;
    const c = canvasOf(w, h), g = c.getContext('2d');
    const img = g.createImageData(w, h), d = img.data;
    const stone = ['#3a3f52', '#525a70', '#6c768e', '#8c96ac'].map(rgb);
    const moss = ['#2f5a3a', '#467a46', '#6aa056'].map(rgb);
    const lum = ['#3fd69a', '#8affc8'].map(rgb);
    const cx = w / 2, cy = h / 2 + 1, rx = r, ry = r * 0.82;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
      const edge = 1 + (hash2(Math.floor(Math.atan2(ny, nx) * 4 + 8), 0, seed) - 0.5) * 0.18;
      const q = nx * nx + ny * ny;
      if (q > edge * edge) continue;
      const nz = Math.sqrt(Math.max(0, 1 - q));
      const light = -0.45 * nx - 0.6 * ny + 0.66 * nz;
      let col = stone[light > 0.75 ? 3 : light > 0.45 ? 2 : light > 0.1 ? 1 : 0];
      const n = hash2(x, y, seed);
      if (ny < -0.15 && hash2(x >> 1, y >> 1, seed + 3) < 0.55 + ny * -0.3) col = moss[light > 0.6 ? 2 : light > 0.3 ? 1 : 0];
      if (glow && ny < 0.1 && hash2(x >> 1, y >> 1, seed + 7) < 0.22) col = lum[n < 0.5 ? 0 : 1];
      if (n < 0.04) col = stone[0];
      const o = (y * w + x) * 4;
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    outline(c);
    pcache.set(key, c);
    return c;
  }

  // Aglomerado de cristais luminosos.
  function crystals(seed) {
    const key = 'c' + seed;
    if (pcache.has(key)) return pcache.get(key);
    const c = canvasOf(30, 34), g = c.getContext('2d');
    const shards = [[15, 32, 6, 26], [8, 32, 4, 16], [22, 32, 5, 19], [11, 33, 3, 10], [19, 33, 3, 12]];
    for (const [x, base, half, hgt] of shards) {
      const lean = (hash2(x, hgt, seed) - 0.5) * 6;
      for (let yy = 0; yy < hgt; yy++) {
        const k = yy / hgt;
        const wdt = Math.max(1, Math.round(half * (k < 0.25 ? k / 0.25 : 1 - (k - 0.25) * 0.35)));
        const y = base - (hgt - yy);
        const cx = Math.round(x + lean * (1 - k));
        for (let i = -wdt; i <= wdt; i++) {
          g.fillStyle = i < -wdt / 3 ? '#b8fff0' : i > wdt / 3 ? '#1f8a80' : '#5fe6d0';
          g.fillRect(cx + i, y, 1, 1);
        }
      }
    }
    g.fillStyle = '#3a3f52'; g.fillRect(4, 31, 22, 3);
    g.fillStyle = '#525a70'; g.fillRect(6, 31, 18, 1);
    outline(c);
    pcache.set(key, c);
    return c;
  }

  // Mesa de pedra com jarros, caixote e vela.
  function table(seed) {
    const key = 't' + seed;
    if (pcache.has(key)) return pcache.get(key);
    const c = canvasOf(40, 34), g = c.getContext('2d');
    // pernas e tampo
    g.fillStyle = '#2c3142'; g.fillRect(5, 22, 6, 10); g.fillRect(29, 22, 6, 10);
    g.fillStyle = '#3e4458'; g.fillRect(6, 22, 3, 10); g.fillRect(30, 22, 3, 10);
    g.fillStyle = '#4a5268'; g.fillRect(2, 15, 36, 8);
    g.fillStyle = '#626c86'; g.fillRect(2, 15, 36, 3);
    g.fillStyle = '#7a86a0'; g.fillRect(3, 15, 34, 1);
    g.fillStyle = '#353b4e'; g.fillRect(2, 21, 36, 2);
    // objetos em cima (variam pela semente)
    const v = Math.floor(hash2(seed, 1, 9) * 3);
    if (v !== 1) { // jarro
      g.fillStyle = '#a4583a'; g.fillRect(6, 7, 7, 8); g.fillStyle = '#d4855a'; g.fillRect(7, 7, 3, 6); g.fillStyle = '#6a3022'; g.fillRect(8, 4, 3, 3);
    }
    // caixote
    g.fillStyle = '#7a4a2c'; g.fillRect(16, 5, 11, 10); g.fillStyle = '#a06a3c'; g.fillRect(17, 6, 9, 3); g.fillStyle = '#5a3420'; g.fillRect(16, 10, 11, 1); g.fillRect(21, 5, 1, 10);
    if (v !== 2) { // vela acesa
      g.fillStyle = '#efe2c0'; g.fillRect(31, 9, 2, 6); g.fillStyle = '#ffd27a'; g.fillRect(31, 7, 2, 2); g.fillStyle = '#fff4dc'; g.fillRect(31, 7, 1, 1);
    } else { // livro aberto
      g.fillStyle = '#e8dcc4'; g.fillRect(29, 12, 8, 3); g.fillStyle = '#7a2430'; g.fillRect(29, 14, 8, 1);
    }
    outline(c);
    pcache.set(key, c);
    return c;
  }

  // Pilha de caixotes de madeira.
  function crates(seed) {
    const key = 'k' + seed;
    if (pcache.has(key)) return pcache.get(key);
    const c = canvasOf(30, 30), g = c.getContext('2d');
    const box = (x, y, s) => {
      g.fillStyle = '#6a3e24'; g.fillRect(x, y, s, s);
      g.fillStyle = '#9a6238'; g.fillRect(x, y, s, 3);
      g.fillStyle = '#b8804a'; g.fillRect(x + 1, y, s - 2, 1);
      g.fillStyle = '#4a2a18'; g.fillRect(x, y + 3, s, 1);
      for (let i = 0; i < s - 4; i++) { g.fillRect(x + 2 + i, y + 4 + Math.round((i * (s - 6)) / (s - 4)), 1, 1); }
      g.fillStyle = '#c9a24e'; g.fillRect(x + 1, y + 4, 1, 1); g.fillRect(x + s - 2, y + 4, 1, 1);
    };
    box(2, 13, 14); box(15, 15, 12);
    if (hash2(seed, 2, 1) < 0.7) box(7, 2, 12);
    outline(c);
    pcache.set(key, c);
    return c;
  }

  // Candelabro de pé (as chamas são desenhadas a cada quadro).
  function candelabra() {
    if (pcache.has('cd')) return pcache.get('cd');
    const c = canvasOf(20, 38), g = c.getContext('2d');
    g.fillStyle = '#2c2a34'; g.fillRect(9, 10, 2, 24); g.fillRect(5, 34, 10, 2); g.fillRect(3, 10, 14, 2);
    g.fillStyle = '#4a4856'; g.fillRect(9, 10, 1, 24); g.fillRect(3, 10, 14, 1);
    g.fillStyle = '#efe2c0'; g.fillRect(3, 5, 2, 5); g.fillRect(9, 3, 2, 7); g.fillRect(15, 5, 2, 5);
    outline(c);
    pcache.set('cd', c);
    return c;
  }

  // Baú decorativo com ferragens douradas.
  function chest() {
    if (pcache.has('ch')) return pcache.get('ch');
    const c = canvasOf(24, 20), g = c.getContext('2d');
    g.fillStyle = '#6a3e24'; g.fillRect(1, 6, 22, 13);
    g.fillStyle = '#8a5230'; g.fillRect(1, 2, 22, 6);
    g.fillStyle = '#a86a3c'; g.fillRect(2, 2, 20, 2);
    g.fillStyle = '#4a2a18'; g.fillRect(1, 8, 22, 1);
    g.fillStyle = '#c9a24e'; g.fillRect(4, 2, 2, 17); g.fillRect(18, 2, 2, 17); g.fillRect(10, 7, 4, 5);
    g.fillStyle = '#ffe08a'; g.fillRect(4, 2, 1, 17); g.fillRect(11, 8, 1, 2);
    outline(c);
    pcache.set('ch', c);
    return c;
  }

  // Esqueleto caído (decoração de chão).
  function skeleton(seed) {
    const key = 's' + seed;
    if (pcache.has(key)) return pcache.get(key);
    const c = canvasOf(28, 16), g = c.getContext('2d');
    const bone = '#d8ccb0', shade = '#a89a7c';
    g.fillStyle = bone; g.fillRect(2, 3, 6, 5); g.fillStyle = INK; g.fillRect(3, 5, 1, 1); g.fillRect(5, 5, 1, 1);
    g.fillStyle = bone; g.fillRect(9, 6, 10, 1);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? shade : bone; g.fillRect(10 + i * 2, 3, 1, 7); }
    g.fillStyle = bone; g.fillRect(19, 5, 6, 1); g.fillRect(19, 8, 7, 1); g.fillRect(24, 4, 1, 2);
    g.fillStyle = shade; g.fillRect(8, 11, 6, 1); g.fillRect(14, 12, 1, 2);
    outline(c);
    pcache.set(key, c);
    return c;
  }

  // Barricada de tábuas cruzadas.
  function barricade() {
    if (pcache.has('bar')) return pcache.get('bar');
    const c = canvasOf(34, 22), g = c.getContext('2d');
    const plank = (x0, y0, x1, y1, col) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) { g.fillStyle = col; g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 3, 3); }
    };
    g.fillStyle = '#4a2e1c'; g.fillRect(4, 6, 3, 16); g.fillRect(27, 6, 3, 16);
    plank(1, 8, 31, 16, '#8a5a32'); plank(1, 16, 31, 8, '#a06a3c'); plank(0, 11, 32, 11, '#7a4a2a');
    outline(c);
    pcache.set('bar', c);
    return c;
  }


  // Baú de tesouro (fechado e aberto) na paleta da cripta, com ferragens douradas.
  function treasureChest(open) {
    const key = open ? 'tcO' : 'tcC';
    if (pcache.has(key)) return pcache.get(key);
    const pal = { k: INK, w: '#7a4a2a', l: '#a8693c', d: '#4a2c18', g: '#d9a24e', y: '#ffe08a', b: '#2a1a10', i: '#120a06', s: '#fff4dc' };
    const closed = [
      '......................',
      '..dddddddddddddddddd..',
      '.dlllllgllllglllllld..',
      '.dlwwwwgwwwwgwwwwwld..',
      '.dwwwwwgwwwwgwwwwwwd..',
      '.ddddddgdddddgddddddd.',
      '.ggggggggggggggggggg..',
      '.dwwwwgggyyggggwwwwd..',
      '.dwwwwgyyssyygwwwwwd..',
      '.dwwwwggyyyygwwwwwwd..',
      '.dwwwwwgggggwwwwwwwd..',
      '.dlwwwwgwwwwgwwwwwld..',
      '.dwwwwwgwwwwgwwwwwwd..',
      '.ggggggggggggggggggg..',
      '.bbbbbbbbbbbbbbbbbbb..',
      '......................',
    ];
    const opened = [
      '.ddddddddddddddddddd..',
      '.dlllllgllllglllllld..',
      '.dwwwwwgwwwwgwwwwwwd..',
      '.dwwwwwgwwwwgwwwwwwd..',
      '.ggggggggggggggggggg..',
      '.diiiiiiiiiiiiiiiiid..',
      '.diyyiyiiyiiyyiiyiid..',
      '.ggggggggggggggggggg..',
      '.dwwwwgggggggggwwwwd..',
      '.dwwwwgyyyyyygwwwwwd..',
      '.dwwwwwgggggwwwwwwwd..',
      '.dlwwwwgwwwwgwwwwwld..',
      '.dwwwwwgwwwwgwwwwwwd..',
      '.ggggggggggggggggggg..',
      '.bbbbbbbbbbbbbbbbbbb..',
      '......................',
    ];
    const map = open ? opened : closed;
    const c = canvasOf(22, map.length + 2), g = c.getContext('2d');
    map.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const col = pal[row[x]]; if (col && row[x] !== '.') { g.fillStyle = col; g.fillRect(x, y + 1, 1, 1); } } });
    outline(c);
    pcache.set(key, c);
    return c;
  }

  // Trepadeiras caindo da borda da parede.
  function vines(g, rand, x, y, len) {
    let cx = x;
    for (let i = 0; i < len; i++) {
      g.fillStyle = '#24402e'; g.fillRect(Math.round(cx), y + i, 1, 1);
      if (rand() < 0.25) cx += rand() < 0.5 ? -1 : 1;
      if (i % 3 === 0) {
        const side = rand() < 0.5 ? -1 : 1;
        g.fillStyle = rand() < 0.5 ? '#3f7a52' : '#5aa06a';
        g.fillRect(Math.round(cx) + side, y + i, 2, 2);
        if (rand() < 0.3) { g.fillStyle = '#9adf8a'; g.fillRect(Math.round(cx) + side, y + i, 1, 1); }
      }
    }
    if (rand() < 0.4) { g.fillStyle = '#e07a9a'; g.fillRect(Math.round(cx), y + len, 2, 2); } // flor na ponta
  }

  root.AuroraDecor = { treasureChest, boulder, crystals, table, crates, candelabra, chest, skeleton, barricade, vines, hash2, rgb, sprite, SPRITES, crack, moss, puddle, rubble, cobweb, grate, banner, chain, wallCrack, roots, niche };
})(window);

/*
 * Vinhetas das expedições (0.38.5): o "cartão-postal" de cada capítulo no caderno do Portal.
 * Pixel art procedural de 128×58 px lógicos, ampliada sem suavização pelo CSS. Uma camada-base é
 * desenhada uma vez por capítulo; por cima, a cada quadro (12 fps, como sprite), entram a água que
 * reflete a janela, as chamas, os vaga-lumes, o brilho que corre no vidro e a semente pulsando.
 *   AuroraExpeditionArt.mount(canvas, 'archive' | 'glasshouse' | 'forest')
 */
(function (root) {
  'use strict';
  const W = 128, H = 58, FPS = 12;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const h2 = (x, y) => hash(x * 57.3 + y * 131.7);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const pal = list => list.map(hex);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function noise(x, y, s) {
    const fx = x / s, fy = y / s, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const a = h2(x0, y0), b = h2(x0 + 1, y0), c = h2(x0, y0 + 1), d = h2(x0 + 1, y0 + 1);
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function buffer() {
    const d = new Uint8ClampedArray(W * H * 4);
    const set = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; };
    const get = (x, y) => { const o = (clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4; return [d[o], d[o + 1], d[o + 2]]; };
    // tom contínuo 0..1 vira degraus da paleta com pontilhado Bayer
    const ramp = (x, y, p, v) => set(x, y, p[clamp(Math.floor(clamp(v, 0, 1) * (p.length - 1) + dith(x, y)), 0, p.length - 1)]);
    return { d, set, get, ramp };
  }

  /* ---------- Arquivo das Marés: sala alagada, janela gótica, estantes e braseiros ---------- */
  const A = {
    wall: pal(['#050812', '#0a1226', '#101d3c', '#172c54', '#203f6c', '#2b5884']),
    sky: pal(['#060b24', '#0c1a44', '#14306a', '#1e5a8e', '#3a9ab4', '#7fd8d8']),
    books: [pal(['#2a1626', '#5a2a3c', '#8a4452']), pal(['#10283a', '#1e4c64', '#3a7a8a']), pal(['#2a2414', '#6a5428', '#a6843e']), pal(['#1a1a2e', '#3a3a5e', '#6a6a96'])],
    wood: pal(['#120a08', '#2a1810', '#4a2c1c']),
    water: pal(['#02060e', '#061428', '#0b2440', '#13405e', '#2a7a8e', '#8ae8e8']),
    stone: hex('#3a5a7a'), stoneHi: hex('#6a9ab4'), ink: hex('#03050c'), moon: hex('#f0ffff'), moonSh: hex('#a6d6e8'),
    bronze: pal(['#2a1408', '#6a3c18', '#b07a3a', '#f2cf88']),
  };
  const WIN = { cx: 64, top: 5, spring: 19, bottom: 41, hw: 13 };
  const winHalf = y => y >= WIN.spring ? WIN.hw : WIN.hw * Math.pow(clamp(1 - (WIN.spring - y) / (WIN.spring - WIN.top), 0, 1), .55);
  const inWindow = (x, y) => y >= WIN.top && y <= WIN.bottom && Math.abs(x + .5 - WIN.cx) <= winHalf(y);
  const WATER = 45;

  function archiveBase() {
    const b = buffer();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const glow = Math.exp(-(Math.hypot((x - WIN.cx) / 34, (y - 24) / 26) ** 2));
      let v = .12 + noise(x, y, 9) * .18 + noise(x, y, 3) * .07 + glow * .55;
      // blocos de pedra: juntas horizontais a cada 7 px e verticais desencontradas
      const row = Math.floor(y / 7), jx = (x + (row & 1) * 6) % 12;
      if (y % 7 === 0 || jx === 0) v -= .16;
      else if (y % 7 === 1 || jx === 1) v += .05;
      b.ramp(x, y, A.wall, v);
    }
    // Estantes dos dois lados (madeira escura, livros em tons gastos, iluminados pela janela)
    for (const [x0, x1] of [[3, 40], [88, 125]]) {
      for (let y = 6; y < WATER; y++) for (let x = x0; x <= x1; x++) b.ramp(x, y, A.wood, x === x0 || x === x1 ? .9 : .15);
      for (let shelf = 0; shelf < 4; shelf++) {
        const base = 15 + shelf * 9;
        for (let x = x0; x <= x1; x++) { b.set(x, base, A.wood[2]); b.set(x, base + 1, A.wood[0]); }
        let x = x0 + 2;
        while (x < x1 - 1) {
          const n = hash(x * 13 + shelf * 7 + x0), w = n < .2 ? 1 : n < .7 ? 2 : 3, hgt = 5 + Math.floor(hash(x + shelf * 31 + x0) * 3);
          if (hash(x * 3 + shelf + x0 * 2) < .1) { x += 2; continue; }   // vão na prateleira
          const book = A.books[Math.floor(hash(x * 5.1 + shelf * 3 + x0) * 4)];
          const lean = hash(x + shelf * 9 + x0) < .08 ? 1 : 0;
          const light = 1 - Math.abs((x0 < 64 ? x1 : x0) - x) / 48;   // mais claro perto da janela
          for (let yy = 0; yy < hgt; yy++) for (let xx = 0; xx < w; xx++) {
            const shade = xx === 0 ? 2 : xx === w - 1 && w > 1 ? 0 : 1;
            b.set(x + xx + (lean && yy < hgt / 2 ? 1 : 0), base - 1 - yy, book[clamp(shade - (light < .4 && dith(x + xx, yy) > light * 2 ? 1 : 0), 0, 2)]);
          }
          if (hgt > 5 && w > 1) b.set(x + 1, base - 3, A.bronze[2]);      // faixa dourada na lombada
          x += w + (hash(x + shelf) < .15 ? 1 : 0);
        }
      }
    }
    // Janela: céu noturno, estrelas, lua crescente, caixilho de pedra
    for (let y = WIN.top - 2; y <= WIN.bottom + 1; y++) for (let x = WIN.cx - WIN.hw - 3; x <= WIN.cx + WIN.hw + 3; x++) {
      const hw = winHalf(y), d = Math.abs(x + .5 - WIN.cx);
      if (inWindow(x, y)) {
        const v = .05 + (y - WIN.top) / (WIN.bottom - WIN.top) * .62 + noise(x, y, 6) * .12;
        b.ramp(x, y, A.sky, v);
        if (h2(x, y) > .965 && y < 30) b.set(x, y, h2(y, x) > .5 ? A.moon : A.sky[5]);
      } else if (y >= WIN.top - 2 && y <= WIN.bottom + 1 && d <= hw + 2.6 && (y >= WIN.top || d < 2)) {
        b.set(x, y, d > hw + 1.6 ? A.ink : (x < WIN.cx ? A.stoneHi : A.stone));
      }
    }
    for (let y = 10; y < 21; y++) for (let x = 66; x < 75; x++) {   // lua
      const r = Math.hypot(x - 70, y - 15), r2 = Math.hypot(x - 72.5, y - 13.5);
      if (r < 4.2 && r2 > 3.6) b.set(x, y, r > 3.4 ? A.moonSh : A.moon);
    }
    for (let y = WIN.top + 3; y <= WIN.bottom; y++) b.set(WIN.cx, y, A.ink), b.set(WIN.cx - 1, y, A.stone);   // mainel
    for (let x = WIN.cx - WIN.hw; x <= WIN.cx + WIN.hw; x++) { b.set(x, 26, A.ink); b.set(x, 25, A.stone); }
    for (let x = WIN.cx - 7; x <= WIN.cx + 7; x++) { const y = 13 + Math.round(Math.abs(x - WIN.cx) * .45); b.set(x, y, A.ink); }   // traceria
    for (let x = WIN.cx - WIN.hw - 4; x <= WIN.cx + WIN.hw + 4; x++) { b.set(x, WIN.bottom + 1, A.stoneHi); b.set(x, WIN.bottom + 2, A.stone); b.set(x, WIN.bottom + 3, A.ink); }
    // Braseiros nos pés da janela (as chamas são animadas)
    for (const bx of [44, 84]) {
      for (let x = bx - 4; x <= bx + 4; x++) { b.set(x, 37, A.bronze[3]); b.set(x, 38, A.bronze[2]); }
      for (let x = bx - 3; x <= bx + 3; x++) b.set(x, 39, A.bronze[1]);
      for (let y = 40; y < WATER; y++) { b.set(bx, y, A.bronze[1]); b.set(bx - 1, y, A.bronze[0]); }
      for (let x = bx - 2; x <= bx + 2; x++) b.set(x, WATER - 1, A.bronze[0]);
    }
    // Borda do piso alagado
    for (let x = 0; x < W; x++) { b.set(x, WATER - 1, h2(x, 3) > .3 ? A.stone : A.wall[2]); b.set(x, WATER, A.ink); }
    return b;
  }
  function archiveFrame(base, out, f) {
    out.d.set(base.d);
    // Água: reflexo espelhado da sala, ondulando em faixas, escurecendo com a profundidade
    for (let y = WATER + 1; y < H; y++) {
      const depth = (y - WATER) / (H - WATER), wave = Math.round(Math.sin(y * 1.7 + f * .9) * (1 + depth * 1.4));
      for (let x = 0; x < W; x++) {
        const src = base.get(x + wave, 2 * WATER - y - 1), lum = (src[0] * .3 + src[1] * .55 + src[2] * .4) / 255;
        let v = lum * (1.05 - depth * .55) + .06;
        if (((x * 3 + y * 7 + f * 2) % 23) === 0 && depth < .7) v += .35;             // cristas de luz
        out.ramp(x, y, A.water, v);
      }
    }
    // Chamas dos braseiros (3 tons, tremendo) e o brilho delas na água
    for (const [i, bx] of [[0, 44], [1, 84]]) {
      const flick = Math.sin(f * 1.9 + i * 2) + Math.sin(f * 3.1 + i);
      for (const [dx, hgt] of [[0, 5], [-1, 4], [1, 4], [-2, 2], [2, 2]]) {
        const h = Math.max(1, hgt + Math.round(flick * .8 * (dx === 0 ? 1 : -.5)));
        for (let k = 0; k < h; k++) {
          const c = k < h * .35 ? '#fff3c4' : k < h * .7 ? '#ffb36b' : '#d9542a';
          out.set(bx + dx + (k > 3 && (f + i + dx) % 4 < 2 ? 1 : 0), 36 - k, hex(c));
        }
      }
      if ((f + i * 3) % 6 < 3) out.set(bx + ((f >> 1) % 3) - 1, 29 - (f % 4), hex('#ffb36b'));          // fagulha
      for (let k = 0; k < 4; k++) out.set(bx - 1 + (k % 3), WATER + 2 + k * 2 + ((f + k) & 1), hex(k % 2 ? '#ffb36b' : '#d9824a'));
    }
    // Vaga-lumes / poeira de maré subindo devagar
    for (let n = 0; n < 9; n++) {
      const sp = .35 + hash(n) * .4, x = (hash(n + 4) * W + Math.sin(f * .25 + n) * 3) | 0, y = (H - 8 - ((f * sp + hash(n + 9) * 50) % 46)) | 0;
      out.set(x, y, hex(n % 3 ? '#8ae8e8' : '#f0ffff'));
    }
  }

  /* ---------- Jardins de Vidro: estufa em cúpula, ferro, trepadeiras e a semente acesa ---------- */
  const G = {
    sky: pal(['#1a1838', '#3a2a5a', '#6a3a6a', '#a8507a', '#e0807a', '#f8b888', '#ffe0a8']),
    glass: pal(['#14302e', '#1e4a46', '#2e6a62', '#4a9a86', '#86d0b0', '#d4f7e0']),
    hill: pal(['#0a1a16', '#123028', '#1c4a36']),
    leaf: pal(['#0c2416', '#164a26', '#2a7a3a', '#56b058', '#9ee088']),
    iron: hex('#0e1a1c'), ironHi: hex('#4a7a76'), ink: hex('#05080a'),
    floor: pal(['#1a1410', '#3a2c20', '#6a5038', '#a07a52']),
    flower: pal(['#6a2a58', '#c0609a', '#ffaad0', '#fff0f6']), seed: pal(['#2a6a3a', '#7fe08a', '#d4f7b6', '#fbffec']),
  };
  const DOME = { cx: 64, cy: 51, rx: 52, ry: 47 };
  const domeR = (x, y) => Math.hypot((x + .5 - DOME.cx) / DOME.rx, (y + .5 - DOME.cy) / DOME.ry);
  function glassBase() {
    const b = buffer();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = y / 44 + noise(x, y, 11) * .08 - .05;
      v = clamp(v, 0, 1);
      b.ramp(x, y, G.sky, v);
    }
    for (let x = 0; x < W; x++) {   // colinas ao fundo
      const top = 34 + Math.round(Math.sin(x * .08) * 3 + Math.sin(x * .21 + 1) * 1.5 + noise(x, 0, 7) * 3);
      for (let y = top; y < H; y++) b.ramp(x, y, G.hill, .9 - (y - top) / 12);
    }
    // Cúpula: vidro tingido refletindo o céu, painéis alternados e feixes de luz diagonais
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const r = domeR(x, y); if (r > 1) continue;
      const ang = Math.atan2(x + .5 - DOME.cx, DOME.cy - y), ring = Math.floor((1 - r) * 5), seg = Math.floor((ang + 1.6) / .32);
      let v = .3 + (1 - y / H) * .25 + ((ring + seg) & 1) * .07 + noise(x, y, 8) * .1;
      if (((x + y * .55) % 22) < 4) v += .22;       // raios de sol entrando
      b.ramp(x, y, G.glass, v);
    }
    // Plantas: moitas, caules altos e flores rosadas
    for (let x = DOME.cx - DOME.rx + 4; x < DOME.cx + DOME.rx - 4; x++) {
      const top = 40 + Math.round(noise(x, 9, 5) * 7 - Math.exp(-(((x - 64) / 9) ** 2)) * 2);
      for (let y = top; y < 51; y++) {
        if (domeR(x, y) > .98) continue;
        const v = .25 + noise(x, y, 3) * .5 + (y === top ? .3 : 0) - (y - top) * .03;
        b.ramp(x, y, G.leaf, v);
      }
      if (h2(x, 2) > .82) { const fy = top - 1 - Math.floor(h2(x, 5) * 3); b.set(x, fy, G.flower[2]); b.set(x, fy + 1, G.flower[1]); if (h2(x, 8) > .5) b.set(x + 1, fy, G.flower[1]); }
    }
    for (const [sx, hgt] of [[24, 22], [33, 15], [97, 19], [105, 25]]) {     // caules altos com folhas
      for (let k = 0; k < hgt; k++) {
        const x = sx + Math.round(Math.sin(k * .35) * 1.5), y = 45 - k;
        b.set(x, y, G.leaf[2]);
        if (k % 4 === 2) { b.set(x + 1, y, G.leaf[3]); b.set(x + 2, y - 1, G.leaf[3]); }
        if (k % 4 === 0) { b.set(x - 1, y, G.leaf[3]); b.set(x - 2, y - 1, G.leaf[4]); }
      }
      const top = 45 - hgt;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [0, 0]]) b.set(sx + Math.round(Math.sin(hgt * .35) * 1.5) + dx, top + dy, dx || dy ? G.flower[1] : G.flower[3]);
    }
    // Estrutura de ferro: arco externo, nervuras e anéis
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const r = domeR(x, y);
      if (r > 1.0 && r < 1.035) b.set(x, y, G.iron);
      else if (r <= 1.0 && r > .975) b.set(x, y, x < DOME.cx ? G.ironHi : G.iron);
    }
    for (const a of [-1.12, -.56, 0, .56, 1.12]) {      // nervuras
      for (let t = .06; t < 1; t += .004) {
        const x = DOME.cx + Math.sin(a) * DOME.rx * t, y = DOME.cy - Math.cos(a) * DOME.ry * t;
        b.set(x, y, G.iron); if (a < 0) b.set(x + 1, y, G.ironHi);
      }
    }
    for (const rr of [.45, .75]) for (let x = 0; x < W; x++) {           // anéis
      const dx = (x + .5 - DOME.cx) / DOME.rx; if (Math.abs(dx) > rr) continue;
      const y = Math.round(DOME.cy - Math.sqrt(rr * rr - dx * dx) * DOME.ry); if (y < 41) b.set(x, y, G.iron);
    }
    for (let x = DOME.cx - 3; x <= DOME.cx + 3; x++) b.set(x, DOME.cy - DOME.ry - 1, G.iron);   // lanterna no topo
    for (let y = DOME.cy - DOME.ry - 5; y < DOME.cy - DOME.ry; y++) b.set(DOME.cx, y, G.iron);
    b.set(DOME.cx, DOME.cy - DOME.ry - 6, G.flower[2]);
    // Trepadeiras pendendo do ferro
    for (const [vx, len] of [[38, 12], [52, 7], [77, 9], [90, 14]]) {
      const top = Math.round(DOME.cy - Math.sqrt(Math.max(0, 1 - ((vx - DOME.cx) / DOME.rx) ** 2)) * DOME.ry) + 1;
      for (let k = 0; k < len; k++) {
        const x = vx + Math.round(Math.sin(k * .6 + vx) * 1.2), y = top + k;
        b.set(x, y, G.leaf[1]);
        if (k % 3 === 1) b.set(x + (k % 2 ? 1 : -1), y, G.leaf[3]);
      }
      b.set(vx, top + len, G.flower[2]);
    }
    // Piso de lajotas e o pedestal da semente
    for (let y = 51; y < H; y++) for (let x = 0; x < W; x++) {
      const tile = ((Math.floor((x + (y & 1)) / 6) + Math.floor(y / 3)) & 1);
      b.ramp(x, y, G.floor, .25 + tile * .25 + (y === 51 ? .45 : 0) - (y - 51) * .02);
    }
    for (let y = 44; y < 51; y++) for (let x = 60; x <= 68; x++) b.ramp(x, y, G.floor, x === 60 ? .95 : x === 68 ? .2 : y === 44 ? .9 : .55);
    return b;
  }
  function glassFrame(base, out, f) {
    out.d.set(base.d);
    // Brilho que varre os painéis de vidro na diagonal
    const sweep = (f * 3) % 220 - 50;
    for (let y = 0; y < 50; y++) for (let x = 0; x < W; x++) {
      const d = x + y * .7 - sweep;
      if (d < 0 || d > 3 || domeR(x, y) > .97) continue;
      const c = out.get(x, y); if (c[1] < 60) continue;           // não pinta o ferro nem as folhas escuras
      out.set(x, y, d < 1.5 ? G.glass[5] : G.glass[4]);
    }
    // Semente acesa pulsando sobre o pedestal
    const pulse = .5 + .5 * Math.sin(f * .55), cx = 64, cy = 40;
    for (let y = cy - 7; y <= cy + 5; y++) for (let x = cx - 7; x <= cx + 7; x++) {
      const r = Math.hypot(x - cx, (y - cy) * 1.1);
      if (r < 2.2) out.set(x, y, G.seed[r < 1.2 ? 3 : 2]);
      else if (r < 4 + pulse * 2.2 && dith(x, y) < .55 - (r - 2) * .1) out.set(x, y, G.seed[r < 3.4 ? 2 : 1]);
    }
    out.set(cx, cy - 3 - (f % 6 < 3 ? 1 : 0), G.seed[3]);
    // Pólen derivando
    for (let n = 0; n < 12; n++) {
      const sp = .25 + hash(n + 2) * .35, x = ((hash(n) * 100 + f * sp * 1.3) % 104 + 12) | 0;
      const y = (8 + hash(n + 7) * 36 + Math.sin(f * .3 + n) * 2) | 0;
      if (domeR(x, y) < .95) out.set(x, y, n % 4 ? G.seed[2] : G.flower[3]);
    }
    // Folhas das trepadeiras balançando
    for (const [vx, len] of [[38, 12], [90, 14]]) {
      const top = Math.round(DOME.cy - Math.sqrt(Math.max(0, 1 - ((vx - DOME.cx) / DOME.rx) ** 2)) * DOME.ry) + 1;
      out.set(vx + Math.round(Math.sin(f * .4 + vx) * 1.5), top + len + 1, G.flower[2]);
    }
  }

  /* Floresta: vinheta próxima da ponte e das ruínas, no mesmo raster das outras expedições. */
  const F={sky:pal(['#050b19','#0a192b','#142c3b','#254753']),leaf:pal(['#112f31','#244c42','#3c6b50','#658c61','#a1b184']),earth:pal(['#142e30','#294c42','#48634f','#768568']),wood:pal(['#332e25','#66563b','#9f8655','#d0b67b']),water:pal(['#12323e','#24596b','#3d8b91','#79b8b2','#c0ded0']),stone:pal(['#233e4b','#4c6d70','#839582','#b0b998'])};
  function pxline(b,x,y,X,Y,color){const n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)b.set(x+(X-x)*i/(n||1),y+(Y-y)*i/(n||1),color);}
  function pxpoly(b,pts,palette){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);for(let y=Math.min(...ys)|0;y<=Math.max(...ys);y++)for(let x=Math.min(...xs)|0;x<=Math.max(...xs);x++){let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],c=pts[j];if((a[1]>y)!==(c[1]>y)&&x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0])hit=!hit;}if(hit)b.ramp(x,y,palette,.3+noise(x,y,4)*.5);}}
  const forestRiver=y=>({x:79-y*.62+Math.sin(y*.11)*3,r:3+y*.12});
  function forestBase(){
    const b=buffer();for(let y=0;y<H;y++)for(let x=0;x<W;x++){b.ramp(x,y,F.sky,.12+noise(x,y,12)*.3);if(y<25&&h2(x,y)>.988)b.set(x,y,F.sky[3]);}
    pxpoly(b,[[0,30],[73,13],[128,26],[128,58],[0,58]],F.earth);
    for(let n=0;n<110;n++){const x=hash(n)*128,y=26+hash(n+5)*32;if(h2(x,y)>.4)b.set(x,y,n%3?F.leaf[2]:F.earth[3]);}
    // Crumbling wall and a luminous recessed opening on the right bank.
    pxpoly(b,[[87,5],[121,15],[121,39],[87,28]],F.stone);
    for(let y=9;y<37;y+=5)pxline(b,88,y,119,y+10,F.stone[0]);
    for(let n=0;n<15;n++){const x=89+n%5*6,y=10+Math.floor(n/5)*6+(x-89)*.3;pxline(b,x,y,x,y+4,F.stone[1]);}
    pxpoly(b,[[99,13],[108,16],[111,22],[111,30],[98,26],[98,18]],F.sky);pxline(b,98,18,101,13,F.stone[3]);pxline(b,101,13,108,16,F.stone[2]);pxline(b,99,20,99,26,F.stone[3]);
    for(let y=12;y<52;y++)for(let x=0;x<W;x++){const r=forestRiver(y);if(Math.abs(x-r.x)<r.r+2)b.ramp(x,y,F.stone,.24+h2(x,y)*.35);if(Math.abs(x-r.x)<r.r)b.ramp(x,y,F.water,.2+noise(x,y,3)*.35);}
    // Gnarled tree: fixed roots and branches, clustered foliage.
    for(let n=-2;n<3;n++)pxline(b,23+n,45,25+n,15,F.wood[n<0?0:1]);pxline(b,24,31,10,21,F.wood[1]);pxline(b,25,25,38,17,F.wood[1]);pxline(b,22,43,11,49,F.wood[2]);pxline(b,24,44,35,49,F.wood[1]);
    for(const [cx,cy,rx,ry]of [[10,19,13,7],[31,15,16,8],[24,8,12,5],[41,22,12,6]])for(let y=cy-ry-1;y<=cy+ry;y++)for(let x=cx-rx-1;x<=cx+rx;x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<1+(h2(x,y)-.5)*.14)b.ramp(x,y,F.leaf,.22+(1-d)*.4+noise(x,y,3)*.28);}
    // Bridge boards and anchored rope rails, large enough to read in the caderno.
    pxpoly(b,[[43,32],[73,24],[87,33],[56,41]],F.wood);
    for(let n=0;n<12;n++){const u=n/11,x=43+30*u,y=32-8*u;pxline(b,x,y,x+13,y+9,F.wood[0]);pxline(b,x+1,y,x+14,y+8,F.wood[n%2?2:3]);}
    pxline(b,43,28,73,20,F.wood[3]);pxline(b,56,37,87,29,F.wood[2]);
    for(const [x,y]of [[43,32],[58,28],[73,24],[56,41],[72,37],[87,33]])pxline(b,x,y-6,x,y,F.wood[1]);
    pxline(b,90,31,90,22,F.wood[1]);pxline(b,88,24,92,24,F.wood[3]);pxline(b,88,28,92,28,F.wood[2]);b.set(90,26,hex('#f1ce84'));
    for(let n=0;n<12;n++){const x=96+hash(n)*25,y=35+hash(n+3)*20;pxline(b,x,y,x-1,y-3,F.leaf[2]);b.set(x-1,y-4,n%2?F.leaf[3]:hex('#b09ab0'));}
    for(let y=51;y<58;y++)for(let x=35;x<63;x++)b.ramp(x,y,F.sky,.22+noise(x,y,4)*.2);
    return b;
  }
  function forestFrame(base,out,f){
    out.d.set(base.d);
    for(let y=13;y<52;y++){const r=forestRiver(y);for(let x=r.x-r.r;x<r.x+r.r;x++){
     // Keep the solid bridge in front of the river animation.
     if(y>=23&&y<=41&&x>42&&x<88)continue;
     if((Math.floor(x)*3-y*2+f*2)%17<2)out.set(x,y,F.water[3]);
    }if((y+f)%6<2){out.set(r.x-r.r,y,F.water[4]);out.set(r.x+r.r,y,F.water[3]);}}
    for(let x=38;x<59;x+=2)for(let y=51;y<58;y++)out.set(x,y,(y+f+x)%7<2?F.water[4]:F.water[1+x%2]);
    const glow=.75+.15*Math.sin(f*.6);for(let y=23;y<29;y++)for(let x=87;x<94;x++)if(dith(x,y)<glow-Math.hypot(x-90,y-26)*.17)out.set(x,y,hex('#e8be75'));
    for(let n=0;n<7;n++){const x=(hash(n)*116+f*.17)%124,y=12+hash(n+13)*39+Math.sin(f*.14+n)*2;if(n%3||f%12<7)out.set(x,y,n%2?F.leaf[4]:F.water[3]);}
    for(const [x,y]of [[7,22],[40,24],[28,11]])out.set(x+Math.round(Math.sin(f*.18+x)),y,F.leaf[3]);
  }

  const SCENES = { archive: [archiveBase, archiveFrame], glasshouse: [glassBase, glassFrame], forest: [forestBase, forestFrame] };
  const bases = {}, live = new Set();
  let raf = 0, last = 0, frameNo = 0;
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function draw(item) {
    item.frame(item.base, item.out, frameNo);
    item.img.data.set(item.out.d);
    item.g.putImageData(item.img, 0, 0);
  }
  function tick(now) {
    raf = 0;
    for (const item of live) if (!item.canvas.isConnected) live.delete(item);
    if (!live.size) return;
    if (now - last >= 1000 / FPS) { last = now; frameNo++; if (!document.hidden) live.forEach(draw); }
    raf = requestAnimationFrame(tick);
  }
  function mount(canvas, id) {
    const scene = SCENES[id]; if (!scene || !canvas) return;
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d'); if (!g) return;
    bases[id] ||= scene[0]();
    const item = { canvas, g, base: bases[id], out: buffer(), frame: scene[1], img: g.createImageData(W, H) };
    draw(item);canvas.dataset.sceneReady=id;
    if (reduced()) return;
    live.add(item);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  root.AuroraExpeditionArt = { mount, size: [W, H] };
})(window);

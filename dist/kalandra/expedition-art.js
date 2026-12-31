/*
 * Vinhetas das expedições (0.38.5): o "cartão-postal" de cada capítulo no caderno do Portal.
 * Pixel art procedural de 128×58 px lógicos, ampliada sem suavização pelo CSS. Uma camada-base é
 * desenhada uma vez por capítulo; por cima, a cada quadro (12 fps, como sprite), entram a água que
 * reflete a janela, as chamas, os vaga-lumes, o brilho que corre no vidro e a semente pulsando.
 *   AuroraExpeditionArt.mount(canvas, 'archive' | 'glasshouse' | 'forest' | 'mountain')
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

  /* Floresta: vitral de três lancetas, chumbo escuro e vidro jade/âmbar no caderno. */
  const F={wall:pal(['#060c18','#101d2b','#1c343e','#345258','#688078']),glass:pal(['#0b252e','#174a48','#337367','#65a98a','#afd3a9']),water:pal(['#123b52','#246c80','#67b7c1','#b5e3d5']),amber:pal(['#3c3029','#796143','#b99b64','#f0dca1']),ink:hex('#09171f'),stone:pal(['#1d343d','#415b5c','#7c9080','#b8b99b'])};
  function pxline(b,x,y,X,Y,color){const n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)b.set(x+(X-x)*i/(n||1),y+(Y-y)*i/(n||1),color);}
  const lancets=[{cx:29,top:10,spring:23,bottom:48,hw:13},{cx:64,top:3,spring:18,bottom:49,hw:19},{cx:99,top:10,spring:23,bottom:48,hw:13}];
  function forestPane(x,y){return lancets.find(w=>y>=w.top&&y<=w.bottom&&Math.abs(x+.5-w.cx)<=w.hw*(y>=w.spring?1:Math.pow(clamp((y-w.top)/(w.spring-w.top),0,1),.64)));}
  function forestBase(){
    const b=buffer();for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const light=Math.exp(-(((x-64)/53)**2+((y-27)/43)**2)),joint=y%7===0||(x+Math.floor(y/7)%2*7)%14===0;
      b.ramp(x,y,F.wall,.16+noise(x,y,4)*.14+light*.32-(joint?.13:0));
    }
    for(const w of lancets)for(let y=w.top-2;y<=w.bottom+2;y++)for(let x=w.cx-w.hw-4;x<=w.cx+w.hw+3;x++){
      const half=w.hw*(y>=w.spring?1:Math.pow(clamp((y-w.top)/(w.spring-w.top),0,1),.64)),d=Math.abs(x+.5-w.cx);
      if(forestPane(x,y)){
        const band=Math.floor((y-w.top)/8),seg=Math.floor((x-w.cx+w.hw)/7),v=.24+((band+seg)%2)*.13+(1-y/60)*.26+noise(x,y,3)*.14;
        b.ramp(x,y,F.glass,v);
        // Slightly uneven lead seams divide the glass into individually lit facets.
        if((y+Math.round(Math.sin(x*.2)))%9===0||(x+Math.floor(y/9)%2*3-w.cx+80)%11===0)b.set(x,y,F.ink);
      }else if(y>=w.top-2&&d<half+3&&y<=w.bottom+2){b.set(x,y,d>half+2?F.ink:x<w.cx?F.stone[2]:F.stone[1]);}
    }
    // A crescent and many-coloured stars behind the ancient tree.
    for(let y=12;y<24;y++)for(let x=51;x<65;x++)if(Math.hypot(x-57,y-17)<5.4&&Math.hypot(x-59,y-15)>4.6)b.set(x,y,F.amber[3]);
    // Trunk and branches are part of the stained-glass drawing, outlined in lead.
    const lines=[[64,47,65,22],[64,38,53,28],[64,34,76,23],[65,28,62,19],[63,44,55,48],[65,44,73,48]];
    for(const [x,y,X,Y]of lines){for(let dx=-2;dx<=2;dx++)pxline(b,x+dx,y,X+dx,Y,F.ink);pxline(b,x,y,X,Y,F.amber[1]);pxline(b,x-1,y,X-1,Y,F.amber[2]);}
    const leaves=[[52,28],[57,24],[62,18],[69,21],[76,24],[73,30],[55,33]];
    for(const [cx,cy]of leaves)for(let y=cy-3;y<=cy+3;y++)for(let x=cx-5;x<=cx+5;x++)if(Math.abs(x-cx)/5+Math.abs(y-cy)/3<=1){const edge=Math.abs(x-cx)/5+Math.abs(y-cy)/3;b.set(x,y,edge>.72?F.ink:F.glass[x<cx?3:2]);}
    // Ribbon of turquoise glass winds through all three windows, bordered in dark lead.
    for(let y=35;y<50;y++)for(let x=14;x<114;x++){const cy=43+Math.sin((x-20)*.075)*3,dy=Math.abs(y-cy);if(forestPane(x,y)&&dy<3.4)b.set(x,y,dy>2.3?F.ink:F.water[(x+Math.floor(y/3))%9<2?2:1]);}
    // Worn sill, ferns and bronze corner details integrate it with the earlier cards.
    for(let y=50;y<H;y++)for(let x=0;x<W;x++)b.ramp(x,y,F.wall,.2+noise(x,y,3)*.19+(y===50?.32:0));
    for(const cx of [11,117])for(let n=0;n<5;n++){pxline(b,cx,56,cx+(n-2)*3,48-n%2*3,F.glass[1]);b.set(cx+(n-2)*3,48-n%2*3,F.glass[3]);}
    for(const x of [41,86]){pxline(b,x,16,x,48,F.stone[1]);pxline(b,x+1,17,x+1,48,F.stone[2]);b.set(x,14,F.amber[2]);b.set(x,15,F.amber[3]);}
    return b;
  }
  function forestFrame(base,out,f){
    out.d.set(base.d);const sweep=f*1.5%190-35;
    for(let y=4;y<50;y++)for(let x=14;x<114;x++){
      if(!forestPane(x,y))continue;const c=base.get(x,y);if(c[1]<65||c[1]<c[0])continue;
      const d=x+y*.65-sweep;if(d>0&&d<3)out.set(x,y,F.glass[d<1.5?4:3]);
      const cy=43+Math.sin((x-20)*.075)*3;if(Math.abs(y-cy)<1.5&&(x-y+f)%17<2)out.set(x,y,F.water[2]);
    }
    for(const [x,y]of [[24,25],[103,20],[94,32],[76,13]])if(f%24<15){out.set(x,y,F.amber[2]);if(f%24<7)out.set(x,y-1,F.amber[3]);}
  }

  /* Montanha: noite de aurora sobre os picos, o mosteiro com uma única janela acesa e o caminho de lampiões na neve. */
  const N={sky:pal(['#050a1c','#0a1632','#12264e','#1e3e6c','#34608c']),rock:pal(['#0a1430','#142850','#24447a','#3e6ca4','#6ca0cc']),snow:pal(['#24406c','#4a78a8','#84b4d4','#c0e0ee','#f4fdff']),aur:pal(['#14465a','#288c84','#5cd0a4','#b8ffd4']),roxo:pal(['#2a2060','#5a48a0','#9c88dc']),lamp:pal(['#8a4420','#f0983c','#ffd884','#fffbe0']),ink:hex('#04081a')};
  const pico=(x,l)=>l.reduce((m,[cx,top,k])=>Math.min(m,top+Math.abs(x-cx)*k+noise(x,top,5)*4+noise(x,top+9,2)*1.6),99),FUNDO=[[18,20,.8],[48,12,.95],[84,17,.8],[112,10,1]],MEIO=[[30,27,.62],[70,18,.78],[106,29,.55]],chaoN=x=>47+Math.sin(x*.06+1)*2.4;
  function mountainBase(){
    const b=buffer();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)b.ramp(x,y,N.sky,.1+y/H*.8+noise(x,y,9)*.1);
    for(let n=0;n<46;n++)b.set(hash(n)*W,hash(n+90)*30,n%5?N.rock[4]:N.snow[4]);
    for(let y=4;y<13;y++)for(let x=8;x<19;x++)if(Math.hypot(x-13,y-8)<4.3&&Math.hypot(x-15,y-6.6)>3.6)b.set(x,y,N.snow[4]);
    for(const [L,c,s]of[[FUNDO,0,.1],[MEIO,1,.24]])for(let x=0;x<W;x++){const t=pico(x,L);for(let y=Math.ceil(t);y<H;y++){const luz=pico(x+1,L)>t?1:0,neve=y-t<5+noise(x,y,3)*7;if(neve)b.ramp(x,y,N.snow,s+luz*.42+noise(x,y,2)*.18);else b.ramp(x,y,N.rock,s*.5+luz*.24+noise(x,y,3)*.22);}}
    // mosteiro na encosta: três corpos, telhados com neve e a torre do sino
    const casa=(x0,x1,y0,y1,k)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)b.ramp(x,y,N.rock,x===x0?.62:.18+noise(x,y,2)*.2);for(let i=-2;i<(x1-x0)+2;i++){const h=Math.round((1-Math.abs(i-(x1-x0-1)/2)/((x1-x0)/2+2))*k);for(let y=y0-h;y<y0+1;y++)b.set(x0+i,y,y===y0-h?N.snow[4]:y===y0-h+1?N.snow[3]:N.ink);}};
    casa(74,90,34,45,5);casa(66,76,37,46,3);casa(88,99,37,46,3);casa(79,86,22,35,6);for(let y=25;y<29;y++)for(let x=81;x<84;x++)b.set(x,y,N.ink);
    for(let x=0;x<W;x++)for(let y=Math.round(chaoN(x));y<H;y++)b.ramp(x,y,N.snow,.5-(y-chaoN(x))*.035+(y-chaoN(x)<1?.4:0)+noise(x,y,4)*.16);
    for(let y=46;y<H;y++){const u=(y-46)/12,cx=82-u*u*42+Math.sin(u*4)*5;for(let x=Math.round(cx-1-u*5);x<cx+1+u*5;x++)b.ramp(x,y,N.snow,.1+noise(x,y,2)*.25);}
    for(const [x,h]of[[8,15],[17,11],[118,17],[108,12],[125,12]]){const y0=Math.round(chaoN(x))+3;for(let i=0;i<h;i++){const l=Math.round((i%4+i*.35)*.75);for(let d=-l;d<=l;d++)b.set(x+d,y0-h+i,d<-l+2&&i%4<3?N.snow[3]:N.ink);}}
    return b;
  }
  const LAMPS=[[74,49],[62,51],[52,55]];
  function mountainFrame(base,out,f){
    out.d.set(base.d);
    // a aurora ondula só onde ainda é céu
    for(let x=0;x<W;x++)for(const [y0,p,k,v]of[[9,N.aur,.05,1],[16,N.roxo,.043,-1]]){const c=y0+Math.sin(x*k+f*.045*v)*5+Math.sin(x*.13+f*.03)*1.6,l=7+Math.sin(x*.21+f*.07)*4;for(let y=Math.round(c);y<c+l;y++){if(y<0||y>=Math.min(pico(x,FUNDO),pico(x,MEIO))||x>76&&x<89&&y>15)continue;const u=(y-c)/l;if(dith(x,y)<.72*(1-u))out.set(x,y,p[Math.max(0,Math.round((1-u)*(p.length-1)))]);}}
    const jan=(x,y,w,h,k)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)out.set(x+i,y+j,N.lamp[k]);};
    jan(81,38,2,3,f%30<27?2:1);out.set(81,38,N.lamp[3]);
    for(const [i,[x,y]]of LAMPS.entries()){const k=.5+.5*Math.sin(f*.5+i*2);for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++)if(Math.hypot(q,r)<2+k&&dith(x+q,y+r)<.4)out.set(x+q,y+r-2,N.lamp[1]);out.set(x,y,N.ink);out.set(x,y-1,N.ink);out.set(x,y-2,N.lamp[3]);out.set(x,y-3,N.lamp[2]);}
    for(let n=0;n<34;n++){const v=.22+hash(n+3)*.3,y=(hash(n+7)*H+f*v)%H,x=(hash(n)*W+Math.sin(f*.05+n)*4+W+f*.12)%W;out.set(x,y,n%3?N.snow[3]:N.snow[4]);}
  }

  /* Labirinto: o portão no alto da escada, a névoa roxa que escorre dele e quatro luzes na frente do escuro. */
  const L={sky:pal(['#030208','#080514','#100a24','#1a1238','#281c50']),rock:pal(['#0a0814','#191428','#2e2440','#4c3c58','#7a6272']),fog:pal(['#1c1038','#3a2068','#6238a0','#9a68cc']),ink:hex('#020106')},QUATRO=[['#b83a2c','#ff9a3c','#fff0c0'],['#2f6a9c','#8fdcf0','#ffffff'],['#2f7a6c','#7be0b4','#f0fff4'],['#6a4a30','#e0aa58','#fff4cc']].map(pal);
  function labBase(){
    const b=buffer();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)b.ramp(x,y,L.sky,.12+y/H*.5+noise(x,y,9)*.16);
    for(let x=0;x<W;x++){const t=20+noise(x,3,7)*14-(Math.abs(x-64)<34?10:0)-(x%23<5?8:0);for(let y=Math.max(0,Math.round(t));y<H;y++)b.ramp(x,y,L.rock,.05+noise(x,y,3)*.16);}
    for(let y=3;y<49;y++)for(let x=36;x<93;x++){const d=Math.abs(x-64),arco=y<24?Math.hypot((x-64)/20,(y-24)/18):d/20;if(arco<1){b.set(x,y,L.ink);}else if(arco<1.42&&d<28)b.ramp(x,y,L.rock,.42+(x<64?.24:0)+noise(x,y,2)*.22-((y%7===0||(x+(Math.floor(y/7)%2)*4)%9===0)?.3:0));}
    for(let y=47;y<H;y++)for(let x=0;x<W;x++){const k=Math.abs(x-64)<22+(y-47)*2.4;b.ramp(x,y,L.rock,k?((y-47)%3===0?.72:.34)+noise(x,y,3)*.14:.12+noise(x,y,3)*.2);}
    for(const x of[34,94])for(let y=10;y<48;y++)for(let i=-3;i<=3;i++)b.ramp(x+i,y,L.rock,.2+(i<0?.34:0)+noise(x+i,y,2)*.16);
    return b;
  }
  function labFrame(base,out,f){
    out.d.set(base.d);
    for(let x=0;x<W;x++){const t=50+Math.sin(x*.09+f*.05)*2.2+Math.sin(x*.21-f*.07)*1.3-Math.max(0,6-Math.abs(x-64)*.2);for(let y=Math.round(t);y<H;y++){const k=.62-(y-t)*.04+Math.sin(x*.13+y*.5+f*.08)*.16;if(dith(x,y)<k)out.set(x,y,L.fog[Math.min(3,Math.max(0,Math.round(k*3.4)))]);}}
    QUATRO.forEach((p,i)=>{const a=f*.045+i*Math.PI/2,x=64+Math.cos(a)*15,y=37+Math.sin(a)*5+Math.sin(f*.11+i*2)*1.2,r=3.4+Math.sin(f*.2+i)*.5;for(let q=-6;q<=6;q++)for(let s=-6;s<=6;s++){const d=Math.hypot(q,s);if(d<r+2.4&&dith(Math.round(x)+q,Math.round(y)+s)<1.15-d/(r+2.4))out.set(Math.round(x)+q,Math.round(y)+s,p[d<1.3?2:d<2.5?1:0]);}});
  }

  const SCENES = { archive: [archiveBase, archiveFrame], glasshouse: [glassBase, glassFrame], forest: [forestBase, forestFrame], mountain: [mountainBase, mountainFrame], lab: [labBase, labFrame] };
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

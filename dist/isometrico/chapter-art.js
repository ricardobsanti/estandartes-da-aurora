/*
 * Arte do Capítulo I: salas temáticas assadas uma vez (piso, paredes com portas em arco,
 * escadas nas bordas), camadas vivas (maré, lanças, selos das portas, ondas do Vigia, portal)
 * e as criaturas novas desenhadas em pixel art no mesmo espaço isométrico.
 */
(function (root) {
  'use strict';
  const M = root.AuroraRoomModel, A = root.AuroraRoomArt, L = root.AuroraLumen, Ch = root.AuroraChapter;
  const { B } = M, { dot, glow, glint, ivy, garden, banner, seal, ink, light } = L;
  const P = A.point, poly = A.polygon, ln = A.line;
  const tau = Math.PI * 2;
  const clamp = n => Math.min(1, Math.max(0, n));
  const kit = () => A.kit;
  const hash = (a, b, s = 0) => kit().hash(a, b, s);

  const THEMES = {
    nursery: { garden:true,tint:'rgba(124,64,98,.36)',moss:.68,wall:['#8a7080','#58445e','#3c334b'],accent:'#e1a7b4' },
    prism: { garden:true,tint:'rgba(87,55,137,.43)',moss:.22,wall:['#7a7595','#52496e','#3a385b'],accent:'#ccabef' },
    canopy: { garden:true,tint:'rgba(29,104,144,.34)',moss:.48,wall:['#7293a4','#37607a','#2a4864'],accent:'#92d6e9' },
    glass: { garden: true, tint: 'rgba(58,137,99,.23)', moss: .7, wall: ['#728d80', '#3b625d', '#2c4a4e'], accent: '#9ee2b9' },
    trellis: { garden: true, tint: 'rgba(97,148,85,.21)', moss: .85, wall: ['#697e67', '#405c50', '#304447'], accent: '#b4d886' },
    dew: { garden: true, tint: 'rgba(59,137,139,.26)', moss: .85, wall: ['#698d89', '#48676b', '#3a555d'], accent: '#91e9d8' },
    briar: { garden: true, tint: 'rgba(112,63,90,.28)', moss: .5, wall: ['#7a7582', '#5b4e62', '#3d394c'], accent: '#ea9abb' },
    heart: { garden: true, tint: 'rgba(115,54,86,.33)', moss: .6, wall: ['#847483', '#575267', '#393447'], accent: '#f5b3c7' },
    tide: { tint: 'rgba(40,120,120,.16)', moss: .5, wall: ['#5f7672', '#3a5458', '#2c444c'], accent: '#5ad2c9', banner: 1 },
    lantern: { tint: 'rgba(30,24,50,.30)', moss: .15, wall: ['#5c6270', '#3b4252', '#2b3140'], accent: '#e9a35c', banner: 0 },
    coral: { tint: 'rgba(150,60,120,.14)', moss: .35, wall: ['#6d6f7c', '#4a4a5c', '#363548'], accent: '#e783c2', banner: 1 },
    traps: { tint: 'rgba(90,70,50,.14)', moss: .2, wall: ['#6c716b', '#4a5354', '#363f44'], accent: '#e7b16a', banner: 0 },
    vault: { tint: 'rgba(120,96,48,.16)', moss: .48, wall: ['#6b736c', '#455153', '#313f45'], accent: '#e7c67e', banner: 1 },
    sanctum: { tint: 'rgba(90,60,150,.18)', moss: .1, wall: ['#666a80', '#444860', '#32344a'], accent: '#c99bff', banner: 1 },
    mirror: { tint: 'rgba(36,28,56,.30)', moss: .12, wall: ['#5e6274', '#3d4256', '#2c3042'], accent: '#ffd88a', banner: 0 },
    crypt: { tint: 'rgba(70,56,110,.18)', moss: .22, wall: ['#666a7c', '#46495e', '#32354a'], accent: '#b9a2ff', banner: 1 },
    cistern: { tint: 'rgba(30,110,126,.2)', moss: .55, wall: ['#5c7472', '#385256', '#2a424a'], accent: '#6fd8d0', banner: 1 },
    spectrum: { garden: true, tint: 'rgba(70,58,140,.40)', moss: .3, wall: ['#77749a', '#4f4a72', '#37365a'], accent: '#d6c2ff' },
  };

  /* ---------- Sala assada ---------- */
  function bake(room) {
    const c = document.createElement('canvas'); c.width = 700; c.height = 430;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const o = { x: 325, y: 106 }, th = THEMES[room.theme] || THEMES.tide, K = kit(), im = K.images;
    const doors = room.doors || {};
    // Alicerce grosso, como no Arquivo.
    K.box(g, o, (B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.x1 - B.x0, B.y1 - B.y0, 19, -19, ['#35494b', '#273c46', '#1e303e']);
    for (const z of [-8, -16]) ln(g, o, [[B.x0, B.y1, z], [B.x1, B.y1, z], [B.x1, B.y0, z]], '#172f3c');
    stubs(g, o, room, true);
    g.save(); A.floorPath(g, o); g.clip();
    poly(g, o, [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]], '#3b4b4b');
    for (let y = B.y0 + 12; y < B.y1; y += 24) for (let x = B.x0 + 12; x < B.x1; x += 24) {
      const n = hash(x, y, room.gx * 7 + room.gy * 13 + 3), q = P(o, x, y);
      g.drawImage(im[n < .2 ? 'split' : n < .6 ? 'crack' : 'tile'], q.x - 16, q.y - 8);
    }
    g.fillStyle = th.tint; g.fillRect(0, 0, 700, 430);
    floorDetails(g, o, room, th);
    for (let i = 0; i < 46; i++) {
      const side = i % 4, x = side === 0 ? B.x0 + 9 : side === 1 ? B.x1 - 9 : B.x0 + hash(i, 31, room.gx) * (B.x1 - B.x0);
      const y = side === 2 ? B.y0 + 9 : side === 3 ? B.y1 - 9 : B.y0 + hash(i, 21, room.gy) * (B.y1 - B.y0);
      if (hash(i, 5, room.gx + room.gy) < th.moss + .35) K.native(g, i % 3 ? 'moss' : 'chip', P(o, x, y), 5);
    }
    g.restore();
    walls(g, o, room, th);
    stubs(g, o, room, false);
    return { canvas: c, origin: o };
  }

  // Escadas e patamares que saem pelas bordas abertas (portas sul e leste).
  function stubs(g, o, room, below) {
    const K = kit(), d = room.doors || {};
    const stone = ['#6c7b76', '#465a60', '#33474f'];
    if (d.s) {
      if (below) K.box(g, o, 256, B.y1 + 16, 52, 32, 19, -19, ['#35494b', '#273c46', '#1e303e']);
      else {
        K.box(g, o, 256, B.y1 + 10, 52, 20, 1, -1, stone);
        for (let k = 0; k < 3; k++) K.box(g, o, 256, B.y1 + 26 + k * 9, 46 - k * 4, 9, 5, -6 - k * 6, stone);
        for (const x of [228, 284]) { K.box(g, o, x, B.y1 + 6, 7, 7, 26, 0, stone); glow(g, ...xy(P(o, x, B.y1 + 6, 28)), 9, '#ffc27a', .35); dot(g, ...xy(P(o, x, B.y1 + 6, 27)), '#ffd79a', 2, 2); }
      }
    }
    if (d.e) {
      if (below) K.box(g, o, B.x1 + 16, 192, 32, 52, 19, -19, ['#35494b', '#273c46', '#1e303e']);
      else {
        K.box(g, o, B.x1 + 10, 192, 20, 52, 1, -1, stone);
        for (let k = 0; k < 3; k++) K.box(g, o, B.x1 + 26 + k * 9, 192, 9, 46 - k * 4, 5, -6 - k * 6, stone);
        for (const y of [164, 220]) { K.box(g, o, B.x1 + 6, y, 7, 7, 26, 0, stone); glow(g, ...xy(P(o, B.x1 + 6, y, 28)), 9, '#ffc27a', .35); dot(g, ...xy(P(o, B.x1 + 6, y, 27)), '#ffd79a', 2, 2); }
      }
    }
  }
  const xy = q => [q.x, q.y];

  function floorDetails(g, o, room, th) {
    const K = kit();
    // Moldura arquitetônica interna em todas as salas (acabamento de masmorra trabalhada).
    const pad = 10;
    ln(g, o, [[B.x0 + pad, B.y0 + pad, .1], [B.x1 - pad, B.y0 + pad, .1], [B.x1 - pad, B.y1 - pad, .1], [B.x0 + pad, B.y1 - pad, .1], [B.x0 + pad, B.y0 + pad, .1]], 'rgba(19,34,42,.55)');
    ln(g, o, [[B.x0 + pad + 2, B.y0 + pad + 2, .1], [B.x1 - pad - 2, B.y0 + pad + 2, .1], [B.x1 - pad - 2, B.y1 - pad - 2, .1], [B.x0 + pad + 2, B.y1 - pad - 2, .1], [B.x0 + pad + 2, B.y0 + pad + 2, .1]], 'rgba(176,192,182,.16)');
    if (th.garden) {
      gardenFloor(g,o,room,th);
      root.AuroraGardenTrialsArt.floor(g,o,room);
    }
    // Base orgânica de umidade sob toda fonte encostada em parede (sem quadrado rígido).
    for (const p of room.props || []) if (p.kind === 'fountain') {
      const seed = Math.round(p.x * 3 + p.y);
      poly(g, o, puddleShape(p.x - 20, p.y - 20, p.x + 20, p.y + 20, seed, 16), 'rgba(18,48,58,.24)');
      poly(g, o, puddleShape(p.x - 16, p.y - 16, p.x + 16, p.y + 16, seed + 7, 6), 'rgba(22,64,74,.42)');
      for (let i = 0; i < 8; i++) {
        const ang = hash(i, seed, 14) * tau;
        K.native(g, i % 2 ? 'moss2' : 'moss', P(o, p.x + Math.cos(ang) * 20, p.y + Math.sin(ang) * 18), 5);
      }
    }
    if (room.pools) room.pools.forEach(([x0, y0, x1, y1], idx) => {
      // Poça antiga irregular: mancha de umidade, leito rebaixado, pedras submersas e musgo.
      const seed = idx * 43 + Math.round(x0 * .7 + y0 * .3);
      poly(g, o, puddleShape(x0, y0, x1, y1, seed, 16), 'rgba(18,48,54,.24)');
      poly(g, o, puddleShape(x0, y0, x1, y1, seed, 6), 'rgba(16,42,50,.46)');
      poly(g, o, puddleShape(x0, y0, x1, y1, seed, 0), '#152e38');
      // Pedras e fissuras escuras aparecendo no fundo da poça.
      for (let i = 0; i < 10; i++) {
        const px = x0 + 8 + hash(i, seed, 21) * Math.max(8, x1 - x0 - 16);
        const py = y0 + 6 + hash(i, seed, 37) * Math.max(6, y1 - y0 - 12);
        const q = P(o, px, py);
        dot(g, q.x - 2, q.y, i % 3 ? '#1e3e46' : '#0f242e', 3 + (i % 4), 2);
      }
      // Tufos de musgo e lodo irregulares nas bordas úmidas.
      const perimeter = puddleShape(x0, y0, x1, y1, seed, 2);
      for (let i = 0; i < perimeter.length; i++) {
        if (hash(i, seed, 9) > .42) continue;
        const [mx, my] = perimeter[i];
        K.native(g, i % 3 ? 'moss2' : 'moss', P(o, mx, my), 5);
      }
    });
    if (room.traps) for (const t of room.traps) {
      const x0 = t.x - t.w / 2, x1 = t.x + t.w / 2, y0 = t.y - t.d / 2, y1 = t.y + t.d / 2;
      poly(g, o, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#2a2f36', '#15191f');
      poly(g, o, [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x1 - 2, y1 - 2], [x0 + 2, y1 - 2]], '#3f454c');
      for (let y = y0 + 8; y < y1 - 4; y += 12) for (let x = x0 + 7; x < x1 - 4; x += 11) { const q = P(o, x, y); dot(g, q.x - 1, q.y, '#0e1116', 3, 2); dot(g, q.x, q.y + 1, '#6d6a62'); }
      ln(g, o, [[x0, y1, .2], [x1, y1, .2], [x1, y0, .2]], '#8b7c62');
    }
    if (room.theme === 'sanctum') {
      const q = P(o, 266, 196);
      seal(g, q.x, q.y, 128, .5, '#8a6bc9', '#b8a379', 16);
      seal(g, q.x, q.y, 76, .5, '#c99bff', '#e2c98e', 8);
      // Linhas cardinais ligando os quatro obeliscos ao selo central.
      for (const [ox, oy] of [[160, 120], [372, 120], [160, 270], [372, 270]]) {
        ln(g, o, [[ox, oy, .2], [266, 196, .2]], 'rgba(201,155,255,.35)');
      }
      for (let i = 0; i < 28; i++) { const a = i / 28 * tau, r = 154, p = P(o, 266 + Math.cos(a) * r * .72, 196 + Math.sin(a) * r * .72); dot(g, p.x - 1, p.y, i % 3 ? '#7c64ad' : '#f0d8a0', i % 4 === 0 ? 4 : 3, 1); }
    }
    if (room.theme === 'vault') {
      // Passadeira antiga e desgastada da porta norte até o tapete central (sem passadeira lateral solta).
      poly(g, o, [[238, B.y0 + 2], [274, B.y0 + 2], [274, 172], [238, 172]], '#3a1f2d');
      poly(g, o, [[241, B.y0 + 2], [271, B.y0 + 2], [271, 172], [241, 172]], '#5c2a3a');
      for (let y = B.y0 + 12; y < 168; y += 14) {
        if (hash(y, 13, 5) < .25) continue;
        ln(g, o, [[241, y, .1], [271, y, .1]], '#b39054');
      }
      // Manchas de desgaste e rasgos na passadeira.
      for (let i = 0; i < 16; i++) {
        const rx = 240 + hash(i, 19) * 32, ry = B.y0 + 8 + hash(i, 23) * 88;
        const q = P(o, rx, ry, .1);
        dot(g, q.x - 2, q.y, i % 3 === 0 ? '#425254' : '#361b25', 3 + (i % 4), 2);
      }

      // Tapete principal antigo, gasto e abandonado (franjas irregulares, furos onde aparece a pedra, manchas de pó).
      for (const [w, d, col] of [[66, 42, '#281d29'], [63, 39, '#5e2b38'], [59, 35, '#a8874e'], [56, 32, '#4a2030'], [49, 26, '#622938'], [41, 19, '#4e2231']]) {
        poly(g, o, [[266 - w, 210 - d], [266 + w, 210 - d], [266 + w, 210 + d], [266 - w, 210 + d]], col);
      }
      // Desenho tecido gasto no tapete (losango duplo e pontas em cruz).
      ln(g, o, [[266, 185, .1], [298, 210, .1], [266, 235, .1], [234, 210, .1], [266, 185, .1]], '#9c7d48');
      poly(g, o, [[266, 198], [282, 210], [266, 222], [250, 210]], '#b89456', '#331c28');
      poly(g, o, [[266, 203], [274, 210], [266, 217], [258, 210]], '#4f2432');
      // Franjas irregulares e rasgadas nas duas pontas do tapete.
      for (let i = -36; i <= 36; i += 6) {
        if (hash(i, 41) < .28) continue;
        const len = 3 + hash(i, 43) * 5;
        ln(g, o, [[266 - 66, 210 + i, .1], [266 - 66 - len, 210 + i, .1]], i % 2 ? '#a88c5c' : '#6c5a44');
        if (hash(i, 47) > .22) ln(g, o, [[266 + 66, 210 + i, .1], [266 + 66 + len, 210 + i, .1]], i % 2 ? '#a88c5c' : '#6c5a44');
      }
      // Buracos / rasgos revelando a pedra antiga por baixo + poeira e musgo invadindo o tapete.
      for (let i = 0; i < 28; i++) {
        const rx = 204 + hash(i, 53) * 124, ry = 172 + hash(i, 59) * 76;
        const q = P(o, rx, ry, .1);
        dot(g, q.x - 2, q.y - 1, i % 5 === 0 ? '#465456' : i % 3 === 0 ? '#2b1a23' : '#736858', 2 + (i % 4), i % 4 === 0 ? 2 : 1);
      }
      for (const [mx, my] of [[204, 246], [326, 174], [212, 174], [324, 248]]) {
        K.native(g, 'moss2', P(o, mx, my), 5);
      }

      // Moedas antigas e poeira dourada discretamente próximas ao baú na parede norte-direita.
      for (let i = 0; i < 26; i++) {
        const q = P(o, 386 + hash(i, 3) * 60, 102 + hash(i, 4) * 34);
        dot(g, q.x, q.y, i % 4 === 0 ? '#89c9c7' : i % 3 ? '#c9a150' : '#f2da92', i % 5 === 0 ? 3 : 2, 1);
      }
      // Pequenos escombros e musgo solto para clima antigo e abandonado.
      for (let i = 0; i < 20; i++) {
        const q = P(o, B.x0 + 18 + hash(i, 71) * (B.x1 - B.x0 - 36), B.y0 + 18 + hash(i, 83) * (B.y1 - B.y0 - 36));
        dot(g, q.x, q.y, i % 4 === 0 ? '#28363c' : i % 3 === 0 ? '#b8a98a' : '#5f7a72', i % 5 === 0 ? 2 : 1, 1);
      }
    }
    if (room.theme === 'coral') for (let i = 0; i < 36; i++) {
      const q = P(o, B.x0 + 20 + hash(i, 9) * (B.x1 - B.x0 - 40), B.y0 + 20 + hash(i, 10) * (B.y1 - B.y0 - 40));
      g.globalAlpha = .58; dot(g, q.x - 4, q.y, i % 3 === 0 ? '#5a2b56' : i % 2 ? '#a3487f' : '#3f8f8a', 8 + (i % 4), 3); dot(g, q.x - 2, q.y - 1, i % 2 ? '#f094ca' : '#80e6d6', 4, 1); g.globalAlpha = 1;
    }
    if (room.theme === 'mirror') {
      // Canaletas antigas por onde a luz do farol corria; o selo da porta sul fica marcado no chão.
      for (const x of [76, 136, 256, 376]) ln(g, o, [[x, B.y0 + 14, .1], [x, B.y1 - 14, .1]], 'rgba(206,162,102,.11)');
      for (const y of [136, 248]) ln(g, o, [[B.x0 + 14, y, .1], [B.x1 - 14, y, .1]], 'rgba(206,162,102,.11)');
      const door = P(o, 256, 292); seal(g, door.x, door.y, 30, .5, '#6d5e7a', '#8c7456', 8);
      const sun = P(o, 136, 100); for (let i = 0; i < 12; i++) { const a = i / 12 * tau; dot(g, sun.x + Math.round(Math.cos(a) * 11), sun.y + Math.round(Math.sin(a) * 5.5), i % 2 ? '#8c7456' : '#c9a86a', 2, 1); }
      for (let i = 0; i < 40; i++) { const q = P(o, B.x0 + hash(i, 4, 7) * (B.x1 - B.x0), B.y0 + hash(i, 5, 7) * (B.y1 - B.y0)); dot(g, q.x, q.y, i % 3 ? '#77736a' : '#c9b38b', 1, 1); }
    }
    if (room.theme === 'crypt') {
      // Lajes funerárias gravadas entre os sarcófagos.
      for (const [x, y] of [[100, 196], [412, 196], [256, 104], [256, 286]]) {
        poly(g, o, [[x - 18, y - 11], [x + 18, y - 11], [x + 18, y + 11], [x - 18, y + 11]], '#2c2f3c', '#171a24');
        poly(g, o, [[x - 15, y - 8], [x + 15, y - 8], [x + 15, y + 8], [x - 15, y + 8]], '#3b3f4e');
        ln(g, o, [[x - 10, y - 2, .1], [x + 10, y - 2, .1]], '#6f6a84'); ln(g, o, [[x - 7, y + 3, .1], [x + 7, y + 3, .1]], '#5a566e');
        ln(g, o, [[x, y - 6, .1], [x, y + 6, .1]], '#8c80b4');
      }
      const c = P(o, 256, 192); seal(g, c.x, c.y, 34, .5, '#6b5a9a', '#8c7c6a', 8);
      for (let i = 0; i < 30; i++) { const q = P(o, B.x0 + hash(i, 8, 3) * (B.x1 - B.x0), B.y0 + hash(i, 9, 3) * (B.y1 - B.y0)); dot(g, q.x, q.y, i % 4 ? '#5f5c70' : '#b8a98a', i % 5 ? 1 : 2, 1); }
    }
    if (room.theme === 'cistern') {
      // Ralos de ferro e marcas da maré alta nas lajes.
      for (const [x, y] of [[120, 196], [256, 120], [256, 280], [400, 196]]) {
        const q = P(o, x, y);
        for (let k = -2; k <= 2; k++) { dot(g, q.x - 6 + k * 3, q.y - 1 + Math.round(k * .5), '#0d161c', 2, 3); dot(g, q.x - 6 + k * 3, q.y - 2 + Math.round(k * .5), '#5f7a7a', 2, 1); }
      }
      for (let i = 0; i < 26; i++) { const q = P(o, B.x0 + 18 + hash(i, 11, 5) * (B.x1 - B.x0 - 36), B.y0 + 18 + hash(i, 12, 5) * (B.y1 - B.y0 - 36)); g.globalAlpha = .4; dot(g, q.x - 3, q.y, i % 2 ? '#1f3f46' : '#2f5850', 6 + (i % 3), 2); g.globalAlpha = 1; }
    }
    if (room.theme === 'lantern') {
      // Sulcos rituais ligando o sarcófago central aos quatro braseiros apagados.
      for (const [x, y] of [[110, 112], [402, 112], [112, 282], [402, 284]]) {
        ln(g, o, [[256, 196, .1], [x, y, .1]], 'rgba(206,162,102,.22)');
        const q = P(o, x, y); g.globalAlpha = .48; g.fillStyle = '#0d0f17'; g.beginPath(); g.ellipse(q.x, q.y + 2, 22, 10, 0, 0, tau); g.fill(); g.globalAlpha = 1;
      }
      seal(g, P(o, 256, 196).x, P(o, 256, 196).y, 44, .5, '#6d5e7a', '#8c7456', 8);
      for (let i = 0; i < 36; i++) { const q = P(o, B.x0 + hash(i, 1, 9) * (B.x1 - B.x0), B.y0 + hash(i, 2, 9) * (B.y1 - B.y0)); dot(g, q.x, q.y, i % 3 ? '#8e8a7e' : '#c9b38b', 1, 1); }
    }
  }

  function gardenFloor(g, o, room, th) {
    const K = kit();
    const beds = room.theme === 'heart' ? [[120,98,179,148],[366,98,423,149],[104,243,162,286],[372,242,435,288]] :
      room.theme === 'trellis' ? [[130,155,190,213],[309,195,365,246],[355,99,424,143]] :
      [[65,92,115,144],[318,92,403,137],[57,233,114,276],[384,245,449,287]];
    for (const [x0,y0,x1,y1] of beds) {
      poly(g,o,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'#253d3a','#263135');
      ln(g,o,[[x0,y1],[x1,y1],[x1,y0]],'#78917c');
      ln(g,o,[[x0+3,y1-4],[x1-3,y1-4],[x1-3,y0+4]],'#475749');
      for (let i=0;i<15;i++) {
        const x=x0+5+hash(i,x0)*(x1-x0-12),y=y0+4+hash(i,y0)*(y1-y0-9),q=P(o,x,y);
        K.native(g,i%3?'moss2':'chip',q,5);
        if(i%3===0) dot(g,q.x,q.y-1,th.accent,2,1);
      }
    }
    if(room.id==='observatory'||room.id==='reliquary'){
      const upper=room.id==='observatory',q=P(o,upper?286:258,upper?159:168);
      const accent=upper?'#a795dd':'#b9bf84';
      seal(g,q.x,q.y,upper?67:51,.5,accent,'#44585e',upper?8:12);
      seal(g,q.x,q.y,upper?54:36,.5,'#586979',accent,8);
    }
    const p=P(o,260,192);
    if(room.theme==='heart'||room.theme==='glass'){
      const heart=room.theme==='heart';
      seal(g,p.x,p.y,heart?103:60,.5,th.accent,'#8e826d',heart?12:8);
      seal(g,p.x,p.y,heart?71:38,.5,'#55465c','#a39376',8);
      for(let i=0;i<8;i++){
        const a=i*tau/8,r=heart?103:59;
        const x=Math.round(p.x+Math.cos(a)*r),y=Math.round(p.y+Math.sin(a)*r*.5);
        dot(g,x-1,y,th.accent,3,1);
      }
    }
    for(let i=0;i<66;i++){
      const q=P(o,62+hash(i,30,room.gx)*387,92+hash(i,31,room.gy)*195);
      dot(g,q.x,q.y,i%6===0?th.accent:i%2?'#526f51':'#304941',i%4===0?3:1,1);
    }
  }

  function glassPanel(g, x, y, side, th, index) {
    const point = (a,b) => [x+a*side,y+b+Math.round(a*.5)];
    const pane = (pts, color) => {
      g.beginPath();
      pts.map(([a,b])=>point(a,b)).forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py));
      g.closePath(); g.fillStyle=color; g.fill();
    };
    const beam = (pts, color) => {
      g.beginPath();
      pts.map(([a,b])=>point(a,b)).forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py));
      g.strokeStyle=color; g.lineWidth=1; g.stroke();
    };
    pane([[-19,0],[-19,-35],[0,-57],[19,-35],[19,0]],'#24323f');
    pane([[-16,-3],[-16,-34],[0,-52],[16,-34],[16,-3]],th.wall[1]);
    pane([[-14,-8],[-14,-33],[-2,-47],[-2,-21]],'#668f89');
    pane([[2,-46],[14,-33],[14,-17],[2,-24]],th.accent);
    pane([[2,-19],[14,-12],[14,-6],[2,-6]],'#547877');
    beam([[-18,-1],[-18,-34],[0,-54],[18,-34],[18,-1],[-18,-1]],'#9b987c');
    beam([[0,-51],[0,-2]],'#283b40');
    beam([[-16,-17],[0,-37],[16,-17]],'#3b5754');
    beam([[-15,-12],[-8,-17],[-3,-16]],index%2?'#cb9ab1':'#abe8b8');
    if(index%2===0){const [a,b]=point(6,-27);dot(g,a,b,'#e0f0c8',2,2);}
  }

  function walls(g, o, room, th) {
    const K = kit(), d = room.doors || {}, lookout=room.id==='observatory';
    const nGap = x => d.n && Math.abs(x - 256) < 26, wGap = y => d.w && Math.abs(y - 192) < 26;
    for (let x = B.x0 + 12; x < B.x1; x += 24) if (!nGap(x)) K.wall(g, o, x, B.y0 - 4, 24, 8, lookout?19:63+Math.floor(hash(x,7,room.gx)*3)*4,'n');
    for (let y = B.y0 + 12; y < B.y1; y += 24) if (!wGap(y)) K.wall(g, o, B.x0 - 4, y, 8, 24, y > B.y1 - 50 ? 35 : 61 + Math.floor(hash(8, y, room.gy) * 3) * 4, 'w');
    if (d.n) arch(g, o, 'n', th);
    if (d.w) arch(g, o, 'w', th);
    // Contrafortes nos cantos e entre os vãos.
    const posts = [[42, 74], [468, 74], [42, 300]];
    for (const x of [148, 364]) if (!nGap(x)) posts.push([x, 74]);
    for (const y of [130, 250]) if (!wGap(y)) posts.push([42, y]);
    for (const [x, y] of posts) {
      const h=lookout&&y===74?27:74;
      K.box(g,o,x,y,13,13,h,0,th.wall);
      K.box(g,o,x,y,18,18,5,h-1,th.wall);
      K.box(g,o,x,y,17,17,5,0,th.wall);
    }
    // Decoração temática das paredes.
    const rand = root.AuroraDungeon.rng(room.gx * 31 + room.gy * 17 + 7);
    const spots = [[100, 72, 1], [206, 72, 1], [310, 72, 1], [418, 72, 1], [40, 104, -1], [40, 158, -1], [40, 226, -1], [40, 270, -1]]
      .filter(([x, y]) => !(y === 72 && nGap(x)) && !(x === 40 && wGap(y)) && !(y === 72 && Math.abs(x - 256) < 40 && d.n) && !(x === 40 && Math.abs(y - 192) < 40 && d.w));
    spots.forEach(([x, y, s], i) => {
      if(lookout&&y===72)return;
      const q = P(o, x, y, 17);
      if (th.garden) glassPanel(g,q.x,q.y+8,s,th,i);
      else if (room.theme === 'sanctum' || room.theme === 'tide' || room.theme === 'vault' || room.theme === 'cistern') { if (i % 2 === 0) window_(g, q.x, q.y, s, th.accent); else if (th.banner) banner(g, ...xy(P(o, x, y, 59)), s * .5, 39, i % 2); }
      else if (room.theme === 'coral') coralWall(g, q.x, q.y + 17, s, i);
      else if (room.theme === 'lantern') { sconce(g, q.x, q.y - 14); web(g, q.x, q.y - 40, s); }
      else if (room.theme === 'traps') { if (i % 2) banner(g, ...xy(P(o, x, y, 59)), s * .5, 30, 1); else chains(g, q.x, q.y - 40); }
      else if (room.theme === 'crypt') { if (i % 2) niche(g, q.x, q.y, s, th.accent); else banner(g, ...xy(P(o, x, y, 59)), s * .5, 34, 0); }
      else if (room.theme === 'mirror') { if (i % 2 === 0) wallMirror(g, q.x, q.y - 8, s); else sconce(g, q.x, q.y - 14); }
    });
    for (let n = 0; n < 9&&!lookout; n++) {
      const x = B.x0 + 20 + n * 48, y = B.y0 - 1;
      if (nGap(x)) continue;
      const q = P(o, x, y, 66);
      for (let k = 0; k < 6; k++) { const i = Math.floor(rand() * 18) - 9; ivy(g, q.x + i, q.y + Math.round(i * .5), 6 + Math.floor(rand() ** 2 * 34), k, true); }
    }
    // Heras, rachaduras e manchas de umidade antigas também na parede oeste e nos cantos.
    for (let n = 0; n < 5 && !lookout; n++) {
      const y = B.y0 + 26 + n * 46, x = B.x0 - 1;
      if (wGap(y)) continue;
      const q = P(o, x, y, 62);
      for (let k = 0; k < 4; k++) { const i = Math.floor(rand() * 14) - 7; ivy(g, q.x + i, q.y + Math.round(i * .5), 5 + Math.floor(rand() ** 2 * 28), k + 3, true); }
    }
    if (!lookout) {
      // Teias de aranha discretas nos cantos das paredes.
      web(g, P(o, B.x0 + 4, B.y0 + 4, 58).x, P(o, B.x0 + 4, B.y0 + 4, 58).y, 1);
      web(g, P(o, B.x1 - 12, B.y0 + 4, 58).x, P(o, B.x1 - 12, B.y0 + 4, 58).y, -1);
      // Manchas verticais de infiltração escorrendo pela alvenaria velha.
      for (let i = 0; i < 6; i++) {
        const sx = B.x0 + 40 + hash(i, 12, room.gx + room.gy) * (B.x1 - B.x0 - 80);
        if (nGap(sx)) continue;
        const p = P(o, sx, B.y0 + 1, 52 - hash(i, 5) * 16);
        g.globalAlpha = .22;
        dot(g, p.x, p.y, '#182830', 3, 18 + Math.floor(hash(i, 9) * 20));
        dot(g, p.x + 1, p.y + 4, '#243c3e', 1, 16);
        g.globalAlpha = 1;
      }
      // Tijolos escuros/faltando e fissuras espalhadas nas duas paredes.
      for (let i = 0; i < 10; i++) {
        const nx = B.x0 + 24 + hash(i, 31, room.gx) * (B.x1 - B.x0 - 48);
        if (!nGap(nx)) {
          const p = P(o, nx, B.y0 + 1, 12 + hash(i, 33) * 44);
          dot(g, p.x, p.y, '#1b2730', 5, 2);
          dot(g, p.x + 1, p.y + 2, '#0e171e', 2, 1);
        }
        const wy = B.y0 + 24 + hash(i, 37, room.gy) * (B.y1 - B.y0 - 60);
        if (!wGap(wy)) {
          const p = P(o, B.x0 + 1, wy, 12 + hash(i, 41) * 40);
          dot(g, p.x, p.y, '#1b2730', 4, 2);
        }
      }
    }
    for (const [x, y, s] of [[60, 90, 1.3], [450, 92, 1], [58, 290, 1], [300, 84, .9]]) if (room.theme !== 'lantern' && room.theme !== 'mirror') garden(g, ...xy(P(o, x, y)), x + y + room.gx, s);
  }

  // Vão de porta nas paredes do fundo: abertura escura com degraus, umbrais e arco.
  function arch(g, o, side, th) {
    const K = kit(), n = side === 'n';
    const at = (u, z, inset = 0) => n ? [256 + u, B.y0 - 8 + inset, z] : [B.x0 - 8 + inset, 192 + u, z];
    poly(g, o, [at(-24, 0), at(24, 0), at(24, 50), at(0, 60), at(-24, 50)], '#070b14');
    poly(g, o, [at(-20, 0), at(20, 0), at(20, 44), at(0, 52), at(-20, 44)], '#0b1422');
    for (let k = 0; k < 4; k++) poly(g, o, [at(-18, k * 4, -k * 3), at(18, k * 4, -k * 3), at(18, k * 4 + 3, -k * 3), at(-18, k * 4 + 3, -k * 3)], ['#2c3a46', '#24313d', '#1c2833', '#151f29'][k]);
    const q = P(o, ...at(0, 26)); glow(g, q.x, q.y, 26, th.accent, .18);
    for (const u of [-28, 28]) {
      const [x, y] = n ? [256 + u, B.y0 - 4] : [B.x0 - 4, 192 + u];
      K.box(g, o, x, y, n ? 9 : 12, n ? 12 : 9, 72, 0, th.wall);
      K.box(g, o, x, y, n ? 12 : 15, n ? 15 : 12, 5, 0, th.wall);
    }
    for (let i = 0; i <= 12; i++) {
      const a = i / 12 * Math.PI, u = -Math.cos(a) * 27, z = 52 + Math.sin(a) * 12;
      const [x, y] = n ? [256 + u, B.y0 - 4] : [B.x0 - 4, 192 + u];
      K.box(g, o, x, y, n ? 6 : 9, n ? 9 : 6, 5, z, th.wall);
    }
    const key = P(o, ...(n ? [256, B.y0, 66] : [B.x0, 192, 66]));
    dot(g, key.x - 2, key.y - 3, ink, 5, 6); dot(g, key.x - 1, key.y - 2, th.accent, 3, 4); glow(g, key.x, key.y, 12, th.accent, .4);
  }
  function window_(g, x, y, s, accent) {
    for (let i = -9; i <= 9; i++) {
      const v = y + Math.round(i * s * .5), top = 34 - Math.round(Math.abs(i) * 1.2);
      dot(g, x + i, v - top - 2, ink, 1, top + 4);
      dot(g, x + i, v - top, '#112337', 1, top);
      if (Math.abs(i) < 8) for (let j = 2; j < top - 1; j += 1) dot(g, x + i, v - j, j > 22 ? '#7ddedc' : j > 12 ? '#3f9fbe' : '#265577');
    }
    glint(g, x, y - 14, '#ffffcf'); glow(g, x, y - 18, 26, accent, .3);
  }
  function coralWall(g, x, y, s, i) {
    const cols = [['#5a2148', '#a3487f', '#e07ab6'], ['#1f4b4c', '#3f8f8a', '#7fe0d0']][i % 2];
    for (let b = 0; b < 5; b++) {
      const bx = x - 10 + b * 5, h = 10 + (b * 7 + i * 3) % 14;
      dot(g, bx, y - h, cols[0], 3, h); dot(g, bx + 1, y - h, cols[1], 1, h - 2); dot(g, bx - 1, y - h - 2, cols[2], 3, 2);
    }
    glow(g, x, y - 12, 18, cols[2], .25);
  }
  // Nicho funerário com uma urna e a luz fraca de uma vela.
  function niche(g, x, y, s, accent) {
    for (let i = -6; i <= 6; i++) {
      const v = y + Math.round(i * s * .5), top = 24 - Math.round(Math.abs(i) ** 1.6 * .35);
      dot(g, x + i, v - top - 1, ink, 1, top + 2); dot(g, x + i, v - top, '#151726', 1, top);
    }
    dot(g, x - 3, y - 8, '#6f6a84', 6, 5); dot(g, x - 2, y - 10, '#8c86a2', 4, 2); dot(g, x - 1, y - 12, '#4a4660', 2, 2);
    dot(g, x + 3, y - 15, '#ffd88a', 1, 2); glow(g, x + 3, y - 15, 9, accent, .3);
  }
  // Espelho de parede: moldura de bronze oval com o vidro velho e um reflexo.
  function wallMirror(g, x, y, s) {
    for (let k = -5; k <= 5; k++) {
      const half = Math.round(Math.sqrt(1 - (k / 5.6) ** 2) * 9), v = Math.round(k * s * .5);
      for (let j = -half - 1; j <= half + 1; j++) dot(g, x + k, y - 18 + j + v, Math.abs(j) > half ? (j < 0 ? '#c9a157' : '#6e5126') : j < -2 - k ? '#9fbac4' : '#5f7c8c');
    }
    dot(g, x - 2, y - 23, '#e6f4f5', 1, 4); dot(g, x - 1, y - 24, '#ffffff'); dot(g, x - 1, y - 30 + Math.round(-s * .5), '#e2c47e', 3, 2);
  }
  function sconce(g, x, y) { dot(g, x - 3, y, '#3a3036', 7, 3); dot(g, x - 1, y - 4, '#2b2428', 3, 4); dot(g, x, y - 6, '#555', 1, 2); }
  function web(g, x, y, s) {
    g.globalAlpha = .4;
    for (let r = 4; r < 18; r += 5) for (let a = 0; a < 6; a++) { const k = a / 5 * Math.PI / 2; dot(g, x + Math.cos(k) * r * s, y + Math.sin(k) * r, '#c9cdd6'); }
    for (let a = 0; a < 5; a++) { const k = a / 4 * Math.PI / 2; for (let r = 0; r < 18; r += 2) dot(g, x + Math.cos(k) * r * s, y + Math.sin(k) * r, '#9aa0ab'); }
    g.globalAlpha = 1;
  }
  function chains(g, x, y) { for (const dx of [-4, 4]) for (let k = 0; k < 9; k++) dot(g, x + dx + (k % 2), y + k * 3, k % 2 ? '#6d6a62' : '#9c968a', 2, 2); }

  /* ---------- Objetos novos ---------- */
  function prop(g, o, p, time) {
    if (root.AuroraLightPuzzleArt?.prop(g, o, p, time)) return true;
    if (p.kind === 'glassstalk') { root.AuroraGardenFlora.tall(g, o, p, time); return true; }
    if (p.kind === 'coral') { coralProp(g, o, p, time); return true; }
    if (p.kind === 'obelisk') { obelisk(g, o, p, time); return true; }
    return false;
  }
  function coralProp(g, o, p, t) {
    const q = P(o, p.x, p.y), s = p.big ? 1.5 : 1;
    g.fillStyle = 'rgba(4,13,24,.4)'; g.beginPath(); g.ellipse(q.x, q.y, 14 * s, 5 * s, 0, 0, tau); g.fill();
    const branches = p.big ? 9 : 6;
    for (let b = 0; b < branches; b++) {
      const k = b / (branches - 1) - .5, bx = q.x + k * 22 * s, h = (14 + hash(b, p.x) * 16) * s, sway = Math.sin(t * 1.3 + b) * 1.2;
      const cols = b % 3 === 1 ? ['#1f4b4c', '#3f8f8a', '#8ff0de'] : ['#5a2148', '#b0508a', '#f08ac6'];
      for (let y = 0; y < h; y++) { const x = bx + sway * y / h + Math.sin(y * .4 + b) * 1.5; dot(g, x - 1, q.y - y, cols[0], 3); dot(g, x, q.y - y, cols[1]); }
      dot(g, bx + sway - 1, q.y - h - 2, cols[2], 3, 3);
    }
    glow(g, q.x, q.y - 14 * s, 22 * s, '#e07ab6', .22 + .06 * Math.sin(t * 2 + p.x));
  }
  function obelisk(g, o, p, t) {
    const K = kit(), pal = ['#7c7f96', '#4f5270', '#383a52'];
    K.box(g, o, p.x, p.y, 22, 22, 6, 0, pal); K.box(g, o, p.x, p.y, 15, 15, 50, 6, pal);
    for (let z = 56; z < 66; z += 2) K.box(g, o, p.x, p.y, 15 - (z - 56) * 1.3, 15 - (z - 56) * 1.3, 2, z, pal);
    const rune = P(o, p.x, p.y + 7.6, 34), k = .55 + .45 * Math.sin(t * 2.2 + p.x);
    g.globalAlpha = .5 + .5 * k; dot(g, rune.x - 1, rune.y - 8, '#e2c8ff', 2, 14); dot(g, rune.x - 4, rune.y - 3, '#c99bff', 8, 2); g.globalAlpha = 1;
    glow(g, rune.x, rune.y, 16, '#b98cff', .25 * k);
  }

  /* ---------- Camadas vivas no piso ---------- */
  function floorFx(g, w, o, time, reduced) {
    const room = w.room, t = reduced ? 0 : time;
    g.save();
    try {
      A.floorPath(g, o); g.clip();
      if (room.pools) water(g, w, o, t);
      root.AuroraGardenTrialsArt.effects(g,o,room,t);
      if (room.traps) traps(g, w, o, t);
      for (const z of w.hazards || []) if (z.kind === 'ring' && z.r > 0) ring(g, o, z, t);
      if (w.bossState?.cast) {
        const e = w.enemies.find(e => e.boss && e.dying < 0);
        if (e) {
          const k = clamp(w.bossState.cast.t / .85), p = w.floor.encounter ? root.AuroraGardensArt.palette(w.bossState.phase) : root.AuroraVigia.palette(w.bossState.phase);
          g.globalAlpha = .25 + k * .5; ellipse(g,o,e.x,e.y,14+k*30,p.light,2);
          g.globalAlpha = k*.8; ellipse(g,o,e.x,e.y,6+k*10,p.white,1); g.globalAlpha = 1;
        }
      }
      if (w.chapterPortal && room.boss) portalBase(g, w, o, t);
    } finally {
      g.restore();
    }
  }
  function ellipse(g, o, x, y, r, color, width = 1) {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * tau; pts.push(P(o, x + Math.cos(a) * r, y + Math.sin(a) * r)); }
    g.strokeStyle = color; g.lineWidth = width; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, p.y)); g.stroke();
  }
  // Forma orgânica determinística para poças velhas (cada poça é única).
  function puddleShape(x0, y0, x1, y1, seed, pad = 0) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const rx = Math.max(8, (x1 - x0) / 2 + pad), ry = Math.max(6, (y1 - y0) / 2 + pad * .82);
    const pts = [], steps = 28;
    const p1 = hash(seed, 1, 7) * tau, p2 = hash(seed, 2, 13) * tau, p3 = hash(seed, 3, 29) * tau;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * tau;
      // Mistura leve de harmônicos para criar contornos naturais sem perder a área útil da poça.
      const wave = 1 + Math.sin(a * 2 + p1) * .085 + Math.cos(a * 3 + p2) * .065 + Math.sin(a * 5 + p3) * .038;
      pts.push([cx + Math.cos(a) * rx * wave, cy + Math.sin(a) * ry * wave]);
    }
    return pts;
  }
  function water(g, w, o, t) {
    const room = w.room, level = w.tide?.level || 0;
    room.pools.forEach(([bx0, by0], i) => {
      const [x0, y0, x1, y1] = Ch.poolRect(room, i, level);
      const seed = i * 43 + Math.round(bx0 * .7 + by0 * .3);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const outer = puddleShape(x0, y0, x1, y1, seed, 0).map(([x, y]) => { const q = P(o, x, y, .3); return [q.x, q.y]; });
      // Borda rasa e escura/esverdeada de água parada.
      g.beginPath(); outer.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
      g.fillStyle = `rgba(38,94,102,${.54 + level * .16})`; g.fill();
      g.save(); g.clip();
      // Miolo mais fundo e turvo (sem brilho artificial de piscina).
      const inner = puddleShape(x0, y0, x1, y1, seed + 5, -Math.min(x1 - x0, y1 - y0) * .19).map(([x, y]) => { const q = P(o, x, y, .3); return [q.x, q.y]; });
      g.beginPath(); inner.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
      g.fillStyle = `rgba(18,54,68,${.58 + level * .16})`; g.fill();
      // Manchas leves de limo/algas boiando próximas às bordas.
      for (let m = 0; m < 6; m++) {
        const ang = hash(m, seed, 51) * tau;
        const rad = .6 + hash(m, seed, 63) * .28;
        const ax = cx + Math.cos(ang) * (x1 - x0) * .42 * rad;
        const ay = cy + Math.sin(ang) * (y1 - y0) * .42 * rad;
        const q = P(o, ax + Math.sin(t * .7 + m) * 1.5, ay, .3);
        g.globalAlpha = .34;
        dot(g, q.x - 3, q.y - 1, m % 2 ? '#3d6958' : '#2f5850', 5 + (m % 3), 2);
      }
      // Reflexos quebrados e lentos da pedra/luz fria na água.
      for (let n = 0; n < 16; n++) {
        const span = x1 - x0 + 24;
        const speed = 4.5 + (n % 3) * 2.2;
        const x = x0 + ((n * 37 + t * speed * (n % 2 ? 1 : -1) + seed * 3) % span + span) % span - 12;
        const y = y0 + (n * 17 + seed + Math.sin(t * 1.2 + n) * 1.6) % Math.max(10, y1 - y0);
        const q = P(o, x, y, .3);
        const wave = .16 + .22 * Math.sin(t * 1.8 + n * 1.7 + i);
        g.globalAlpha = wave;
        dot(g, q.x - 3, q.y, n % 5 === 0 ? '#b7e3e0' : '#6ea8b0', 4 + (n % 4) * 2, 1);
      }
      // Gota lenta pingando em posição única por poça.
      const drip = (t * .38 + i * .41) % 1;
      const dx = cx + (hash(i, 7, seed) - .5) * (x1 - x0) * .55;
      const dy = cy + (hash(i, 11, seed) - .5) * (y1 - y0) * .45;
      g.globalAlpha = (1 - drip) * .42;
      ellipse(g, o, dx, dy, 2 + drip * 11, '#b6e7e3', 1);
      g.restore(); g.globalAlpha = 1;
      // Borda irregular com brilho sutil só em trechos (parecendo umidade natural).
      for (let k = 0; k < outer.length; k++) {
        if (hash(k, seed, 88) < .38) continue;
        const [px, py] = outer[k], [nx, ny] = outer[(k + 1) % outer.length];
        g.globalAlpha = hash(k, seed, 92) > .6 ? .42 : .2;
        g.strokeStyle = hash(k, seed, 92) > .6 ? '#a7d6d4' : '#5e969c';
        g.lineWidth = 1;
        g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
      }
      g.globalAlpha = 1;
    });
    // Ondulações onde Aurora pisa na água.
    if (Ch.wet(w, w.hero.x, w.hero.y)) { const k = (t * 1.6) % 1; g.globalAlpha = 1 - k; ellipse(g, o, w.hero.x, w.hero.y, 4 + k * 12, '#c6f3ef'); g.globalAlpha = 1; }
  }
  function traps(g, w, o, t) {

    for (const tr of w.room.traps) {
      const s = tr.view || Ch.trapState(w, tr);
    root.AuroraObjectPolish?.trap(g,o,tr,s,t);
      if (s.state === 'down') continue;
      const x0 = tr.x - tr.w / 2, x1 = tr.x + tr.w / 2, y0 = tr.y - tr.d / 2, y1 = tr.y + tr.d / 2;
      if (s.state === 'warn') {
        g.globalAlpha = .18 + .35 * s.k * (0.6 + .4 * Math.sin(t * 30));
        poly(g, o, [[x0, y0, .4], [x1, y0, .4], [x1, y1, .4], [x0, y1, .4]], '#ff8a4a');
        g.globalAlpha = 1;
      }
    }
  }
  // Lanças erguidas entram na ordenação de profundidade (desenhadas com os atores).
  function spikes(g, w, o, tr, t) {
    const s = tr.view || Ch.trapState(w, tr);
    root.AuroraObjectPolish?.trap(g,o,tr,s,t);
    if (s.state !== 'up' && !(s.state === 'warn' && s.k > .7)) return;
    const rise = s.state === 'up' ? (s.k < .2 ? s.k / .2 : s.k > .8 ? (1 - s.k) / .2 : 1) : (s.k - .7) * .6;
    const x0 = tr.x - tr.w / 2, y0 = tr.y - tr.d / 2;
    for (let y = y0 + 8; y < tr.y + tr.d / 2 - 4; y += 12) for (let x = x0 + 7; x < tr.x + tr.w / 2 - 4; x += 11) {
      const q = P(o, x, y), h = Math.round(13 * rise);
      if (h < 1) continue;

      dot(g, q.x, q.y - h, '#d8d2c4', 1, h); dot(g, q.x + 1, q.y - h + 2, '#7a7468', 1, h - 2); dot(g, q.x, q.y - h - 1, '#fff6dc');
    }
  }
  function ring(g, o, z, t) {
    const a = clamp(1 - z.r / z.max) * .9 + .1;
    const p = z.garden ? root.AuroraGardensArt.palette(z.phase) : root.AuroraVigia.palette(z.phase);
    g.globalAlpha = a; ellipse(g,o,z.x,z.y,z.r,p.light,3);
    ellipse(g,o,z.x,z.y,z.r-3,p.shadow,2); ellipse(g,o,z.x,z.y,z.r+3,p.white,1); g.globalAlpha = 1;
  }
  function portalBase(g, w, o, t) {
    const p = w.chapterPortal, k = clamp(p.t / 1.2);
    for (let i = 0; i < 3; i++) { const r = (10 + i * 7) * k + Math.sin(t * 3 + i) * 1.5; g.globalAlpha = .7 - i * .18; ellipse(g, o, p.x, p.y, r, i ? '#7ec8ff' : '#e6f6ff', 2); }
    g.globalAlpha = 1;
  }
  function portal(g, w, o, t) {
    const p = w.chapterPortal, k = clamp(p.t / 1.2), q = P(o, p.x, p.y);
    glow(g, q.x, q.y - 20, 46 * k, '#7ec8ff', .45);
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * tau + t * 1.2, r = 14 * k, h = (t * 30 + i * 7) % 44;
      dot(g, q.x + Math.cos(a) * r, q.y - h - 4 + Math.sin(a) * r * .4, i % 3 ? '#9fe0ff' : '#ffffff', 1, 2);
    }
    g.restore();
    dot(g, q.x - 1, q.y - 48 * k, '#ffffff', 2, 46 * k);
  }

  /* ---------- Selos das portas ---------- */
  function doorSeals(g, w, o, t, pass) {
    const open = w.doorAnim ?? 1;
    if (open >= 1) return;
    const a = 1 - open;
    for (const d of Object.keys(w.room.doors)) {
      const back = d === 'n' || d === 'w';
      if ((pass === 'back') !== back) continue;
      const pts = (u, z) => d === 'n' ? [256 + u, B.y0 + 1, z] : d === 'w' ? [B.x0 + 1, 192 + u, z] : d === 's' ? [256 + u, B.y1 - 1, z] : [B.x1 - 1, 192 + u, z];
      g.save();
      // Cortina de maré: fios de luz que sobem do chão, sem moldura — uma barreira mágica, não um vidro.
      g.globalAlpha = a * .16; poly(g, o, [pts(-23, 0), pts(23, 0), pts(23, 30), pts(-23, 30)], '#7fe6ff');
      for (let i = 0; i < 12; i++) {
        const u = -22 + i * 4, ph = t * 2.2 + i * 1.7, h = 26 + 14 * Math.sin(ph) + (i % 3) * 4;
        g.globalAlpha = a * (.35 + .25 * Math.sin(ph * 1.3)); ln(g, o, [pts(u, 0), pts(u, h * .55)], i % 4 ? '#8ff0ff' : '#e9fdff');
        g.globalAlpha = a * .18; ln(g, o, [pts(u, h * .55), pts(u, h)], '#8ff0ff');
      }
      g.globalAlpha = a;
      for (let i = 0; i < 6; i++) { const u = -20 + ((i * 9 + t * 7) % 40), z = (i * 11 + t * 22) % 44; const q = P(o, ...pts(u, z)); dot(g, q.x, q.y, i % 2 ? '#bff6ff' : '#ffe6a8', 1, 2); }
      ln(g, o, [pts(-24, 0), pts(24, 0)], '#e9fdff');
      const r = P(o, ...pts(0, 18)), k = 4 + Math.sin(t * 3);
      g.globalAlpha = a * .9; g.strokeStyle = '#ffe6a8'; g.lineWidth = 1; g.beginPath();
      g.moveTo(r.x, r.y - k * 1.6); g.lineTo(r.x + k, r.y); g.lineTo(r.x, r.y + k * 1.6); g.lineTo(r.x - k, r.y); g.closePath(); g.stroke();
      glow(g, r.x, r.y, 26, '#7fe6ff', .3 * a);
      g.restore();
    }
  }

  /* ---------- Criaturas ---------- */
  function shadow(g, x, y, rx) { g.fillStyle = 'rgba(4,13,24,.52)'; g.beginPath(); g.ellipse(x, y, rx, rx * .34, 0, 0, tau); g.fill(); }
  const tint = (flash, cold) => c => flash ? '#fff1cf' : cold ? mix(c, '#a5ddea', .45) : c;
  function mix(a, b, k) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  function enemy(g, e, q, w, reduced) {
    const fn = { cascudo, mariposa, ninho, larva }[e.type];
    if (!fn) return false;
    const death = e.dying < 0 ? 0 : clamp(e.dying / root.AuroraTuning.death.pale);
    g.save(); g.globalAlpha = 1 - death;
    fn(g, e, { x: q.x, y: q.y + Math.round(death * 4) }, w.time, reduced, tint(w.time - e.hitAt < .09, e.chilled > 0), death);
    g.restore();
    return true;
  }
  // Sprites em pixel art nativa (creatures.js); aqui só escolhemos o quadro e os efeitos por cima.
  const SP = () => root.AuroraCreatures.build();
  function sprite(g,type,img,x,y,flip,fx){
    const [ax,ay]=root.AuroraCreatures.anchors[type];
    root.AuroraCreatures.blit(g,img,x,y,ax,ay,flip,fx);
  }
  const fxOf = c => c('#000000') === '#fff1cf' ? 'flash' : c('#000000') !== '#000000' ? 'cold' : null;
  function cascudo(g, e, q, time, reduced, c) {
    const S = SP().cascudo, f = M.worldToScreen(e.face || { x: 0, y: 1 }), flip = f.x < 0, st = e.state;
    const cfg = root.AuroraTuning.enemies.cascudo, fx = fxOf(c);
    shadow(g, q.x, q.y, 15);
    let img = S.walk[0], dx = 0, dy = 0;
    if (st === 'tuck') { img = S.tuck; dx = reduced ? 0 : Math.round(Math.sin(time * 60) * clamp(e.t / cfg.tuck) * 1.5); }
    else if (st === 'roll') {
      img = S.roll[reduced ? 0 : Math.floor(Math.abs(e.spin || 0) / 5) % S.roll.length];
      if (!reduced) {
        for (let i = 0; i < 3; i++) {
          const k = (time * 9 + i * .33) % 1;
          dot(g, q.x - f.x * (6 + k * 14) + (i - 1) * 3, q.y - 2 - k * 8, i % 2 ? '#ffd28a' : '#b7d1ce', 2, 1);
        }
      }
    }
    else if (st === 'windup') { img = S.raise; dy = reduced ? 0 : -1; }
    else if (st === 'snap') img = S.snap;
    else if (st === 'dizzy') img = S.dizzy;
    else if (st === 'stagger' && e.t < 0) img = S.broken;
    else if (st === 'walk' && !reduced) {
      img = S.walk[Math.floor(time * 11 + e.id) % 4];
      dy = Math.round(Math.sin(time * 11 + e.id) * .8);
    }
    else if (!reduced) {
      img = S.walk[Math.floor(time * 2.6 + e.id) % 2 ? 0 : 2];
      dy = Math.round(Math.sin(time * 3.2 + e.id) * .7);
    }
    sprite(g,'cascudo',img,q.x+dx,q.y+1+dy,flip,fx);
    if (st === 'tuck') glow(g, q.x, q.y - 10, 18, '#ff9a4a', .35 * clamp(e.t / cfg.tuck));
    if (st === 'dizzy' && !reduced) for (let i = 0; i < 3; i++) { const a = time * 5 + i * tau / 3; dot(g, q.x + Math.cos(a) * 10, q.y - 26 + Math.sin(a) * 3, '#ffe08a', 2, 2); }
  }
  function mothPose(e,q,time,reduced){
    const diving=e.state==='dive', tele=e.state==='telegraph', dir=M.worldToScreen(e.dir || {x:1,y:0});
    const bob=reduced?0:Math.sin(time*4.8+e.id)*2.6;
    return {x:q.x,y:q.y-Math.round(e.fly??20)-8+bob,diving,tele,dir,flip:diving&&dir.x<0};
  }
  function mothEyes(g,e,q,time,reduced) {
    const p=mothPose(e,q,time,reduced), flip=p.flip?-1:1, shift=p.diving?5:0;
    const color=p.tele||p.diving?'#ff9d5f':'#ffcf72';
    glow(g,p.x+shift*flip,p.y-3,8,color,.36);
    for(const dx of [-3,2]){
      const x=p.x+(dx+shift)*flip+(p.flip?-1:0);
      dot(g,x,p.y-3,color,2,2);dot(g,x+(p.flip?1:0),p.y-3,'#fff1b4',1,1);
    }
  }
  function mariposa(g, e, q, time, reduced, c) {
    const S=SP().mariposa, p=mothPose(e,q,time,reduced);
    shadow(g,q.x,q.y,8);
    if(p.diving&&!reduced){
      g.save();
      for(let i=1;i<6;i++){
        g.globalAlpha*=1-i*.12;
        dot(g,p.x-p.dir.x*i*5,p.y-p.dir.y*i*3,'#c9b6e0',2,1);
      }
      g.restore();
    }
    if(p.tele)glow(g,p.x,p.y-2,16,'#ff8a4a',.5*clamp(e.t/root.AuroraTuning.enemies.mariposa.telegraph));
    const flap=Math.floor((e.flap??time*16)*4/tau)%S.flap.length;
    const img=p.tele?S.tele:p.diving?S.dive:S.flap[reduced?1:flap];
    if(!reduced&&!p.diving){
      g.save();
      for(let i=0;i<3;i++){
        const k=(time*1.3+e.id*.7+i*.33)%1;
        g.globalAlpha=(1-k)*.55;
        dot(g,p.x+Math.sin(time*3+i*2.1)*7,p.y+2+k*14,i%2?'#ffe6a8':'#c9a6f0',1,1);
      }
      g.restore();
    }
    sprite(g,'mariposa',img,p.x,p.y,p.flip,fxOf(c));
    if(e.burn>0&&!reduced)for(let i=0;i<3;i++)dot(g,p.x-4+i*4,p.y-10-((time*20+i*5)%8),'#ffb347',1,2);
  }
  function ninho(g, e, q, time, reduced, c) {
    const S=SP().ninho, pulsing=e.state==='pulse';
    const pulse=pulsing?clamp(e.t/root.AuroraTuning.enemies.ninho.pulse):0;
    shadow(g,q.x,q.y,18);
    const stage=reduced?S.pulse.length-1:Math.min(S.pulse.length-1,Math.floor(pulse*S.pulse.length));
    const img=pulsing?S.pulse[stage]:S.idle[reduced?0:Math.floor(time*1.6+e.id)%S.idle.length];
    sprite(g,'ninho',img,q.x,q.y+2,false,fxOf(c));
    glow(g,q.x,q.y-17,20+pulse*10,'#ff7ac0',.16+pulse*.34);
    if(!reduced){
      g.save();
      for(let i=0;i<4;i++){
        const k=(time*(.65+pulse*.6)+i*.25+e.id)%1;
        g.globalAlpha=(1-k)*(.45+pulse*.35);
        dot(g,q.x+Math.sin(time*2+i*1.9)*11,q.y-8-k*24,i%2?'#ffaad8':'#ffe1f2',i%3===0?2:1,1);
      }
      g.restore();
    }
  }
  function larva(g, e, q, time, reduced, c) {
    const S=SP().larva, d=M.worldToScreen(e.dir||{x:1,y:0});
    shadow(g,q.x,q.y,7);
    const hop=!reduced&&e.state==='lunge'?-2:!reduced&&e.state==='crawl'?Math.round(Math.sin(time*15+e.id)*.8):0;
    const img=e.state==='windup'?S.rear:e.state==='lunge'?S.lunge:S.crawl[reduced?0:Math.floor(time*15+e.id)%S.crawl.length];
    sprite(g,'larva',img,q.x,q.y+1+hop,d.x<0,fxOf(c));
  }
  function seg(g, x, y, xx, yy, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(xx - x), Math.abs(yy - y))));
    for (let i = 0; i <= n; i++) dot(g, x + (xx - x) * i / n, y + (yy - y) * i / n, col);
  }

  /* Avisos de ataque das criaturas novas, desenhados no piso. */
  function threats(g, w, o) {
    const C = root.AuroraCombat, D = root.AuroraDungeon;
    for (const e of w.enemies) {
      if (e.dying >= 0) continue;
      const cfg = C.enemyTuning(e);
      if (e.type === 'cascudo' && e.state === 'tuck') {
        const d = e.dir || e.face || { x: 1, y: 0 };
        const k = clamp(e.t / cfg.tuck), end = D.sweep(w.room, e.x, e.y, d.x * 200, d.y * 200, cfg.radius - 2, false);
        const nx = -d.y * 10, ny = d.x * 10;
        const flash = k > .7 && Math.floor(k * 28) % 2 === 0;
        g.globalAlpha = .10 + k * .14;
        poly(g, o, [[e.x + nx, e.y + ny, .5], [end.x + nx, end.y + ny, .5], [end.x - nx, end.y - ny, .5], [e.x - nx, e.y - ny, .5]], flash ? '#fff2b8' : '#ff8c4c');
        g.globalAlpha = .35 + k * .55;
        ln(g, o, [[e.x, e.y, .5], [end.x, end.y, .5]], flash ? '#fffbe0' : '#ff995f');
        ln(g, o, [[e.x + nx, e.y + ny, .5], [end.x + nx, end.y + ny, .5]], flash ? '#fffbe0' : '#ff995f');
        ln(g, o, [[e.x - nx, e.y - ny, .5], [end.x - nx, end.y - ny, .5]], flash ? '#fffbe0' : '#ff995f');
      }
      if (e.type === 'cascudo' && e.state === 'windup') {
        const face = e.face || e.dir || { x: 1, y: 0 };
        const k = clamp(e.t / cfg.windup), a = Math.atan2(face.y, face.x), span = cfg.snapArc * Math.PI / 180, pts = [[e.x, e.y, .5]];
        const flash = k > .7 && Math.floor(k * 28) % 2 === 0;
        for (let i = 0; i <= 12; i++) { const b = a - span / 2 + span * i / 12; pts.push([e.x + Math.cos(b) * cfg.snapReach, e.y + Math.sin(b) * cfg.snapReach, .5]); }
        g.globalAlpha = .16 + k * .22; poly(g, o, pts, flash ? '#fff0b3' : '#efb16c');
        g.globalAlpha = .68 + k * .32; ln(g, o, [...pts, pts[0]], flash ? '#fffbe0' : '#ff995f');
      }
      if (e.type === 'mariposa' && e.state === 'telegraph') {
        const d = e.dir || { x: 1, y: 0 };
        const k = clamp(e.t / cfg.telegraph), len = cfg.diveSpeed * cfg.dive;
        const flash = k > .7 && Math.floor(k * 28) % 2 === 0;
        g.globalAlpha = .3 + k * .6;
        for (let r = 6; r < len; r += 6) { const q = P(o, e.x + d.x * r, e.y + d.y * r, .5); dot(g, q.x, q.y, flash ? '#fffbe0' : k > .7 ? '#ffd28a' : '#ff8e58', r % 12 ? 1 : 2, 1); }
        const tip = P(o, e.x + d.x * len, e.y + d.y * len, .5);
        dot(g, tip.x - 1, tip.y - 1, flash ? '#fffbe0' : '#ff8e58', 3, 2);
      }
      if (e.type === 'larva' && e.state === 'windup') {
        const d = e.dir || { x: 1, y: 0 };
        const k = clamp(e.t / cfg.windup), len = cfg.lungeSpeed * cfg.lunge;
        const flash = k > .7 && Math.floor(k * 28) % 2 === 0;
        g.globalAlpha = .38 + k * .56; ln(g, o, [[e.x, e.y, .5], [e.x + d.x * len, e.y + d.y * len, .5]], flash ? '#fffbe0' : '#ff995f');
        const tip = P(o, e.x + d.x * len, e.y + d.y * len, .5);
        dot(g, tip.x - 1, tip.y - 1, flash ? '#fffbe0' : '#ff995f', 2, 2);
      }
      if (e.type === 'ninho' && e.state === 'pulse') {
        const k = clamp(e.t / cfg.pulse);
        g.globalAlpha = .78 * (1 - k); ellipse(g, o, e.x, e.y, 16 + k * 24, '#ff9ad0', 1);
        g.globalAlpha = .45 * (1 - k); ellipse(g, o, e.x, e.y, 10 + k * 14, '#ffe1f1', 1);
      }
      g.globalAlpha = 1;
    }
  }

  // Usa o quadro real da criatura, ajustado à área do diário.
  function portrait(g,type,size){
    if(root.AuroraForestArt?.portrait(g,type,size))return true;
    const sheets=SP();
    const img={cascudo:sheets.cascudo.walk[0],mariposa:sheets.mariposa.flap[1],
      ninho:sheets.ninho.idle[0],larva:sheets.larva.crawl[0]}[type];
    if(!img)return false;
    const [x,y,w,h]=root.AuroraCreatures.bounds(img), scale=Math.min(1.25,(size-5)/w,(size-5)/h);
    const width=Math.round(w*scale),height=Math.round(h*scale);
    g.save();
    g.imageSmoothingEnabled=false;
    g.drawImage(img,x,y,w,h,Math.floor((size-width)/2),Math.floor((size-height)/2),width,height);
    g.restore();
    return true;
  }

  root.AuroraChapterArt = { THEMES, bake, stubs, prop, floorFx, spikes, doorSeals, enemy, mothEyes, threats, portal, portrait };
})(window);

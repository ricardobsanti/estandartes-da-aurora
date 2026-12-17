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
    tide: { tint: 'rgba(40,120,120,.16)', moss: .5, wall: ['#5f7672', '#3a5458', '#2c444c'], accent: '#5ad2c9', banner: 1 },
    lantern: { tint: 'rgba(30,24,50,.30)', moss: .15, wall: ['#5c6270', '#3b4252', '#2b3140'], accent: '#e9a35c', banner: 0 },
    coral: { tint: 'rgba(150,60,120,.14)', moss: .35, wall: ['#6d6f7c', '#4a4a5c', '#363548'], accent: '#e783c2', banner: 1 },
    traps: { tint: 'rgba(90,70,50,.14)', moss: .2, wall: ['#6c716b', '#4a5354', '#363f44'], accent: '#e7b16a', banner: 0 },
    vault: { tint: 'rgba(160,120,40,.12)', moss: .25, wall: ['#727a70', '#4d5a5a', '#38474c'], accent: '#f2cf88', banner: 0 },
    sanctum: { tint: 'rgba(90,60,150,.18)', moss: .1, wall: ['#666a80', '#444860', '#32344a'], accent: '#c99bff', banner: 1 },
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
    if (room.pools) for (const [x0, y0, x1, y1] of room.pools) {
      // Bacia rebaixada com a marca da maré alta.
      const g2 = 28;
      poly(g, o, [[x0 - g2, y0 - g2 * .7], [x1 + g2, y0 - g2 * .7], [x1 + g2, y1 + g2 * .7], [x0 - g2, y1 + g2 * .7]], 'rgba(20,60,64,.32)');
      poly(g, o, [[x0 - 4, y0 - 3], [x1 + 4, y0 - 3], [x1 + 4, y1 + 3], [x0 - 4, y1 + 3]], '#1c3a44');
      poly(g, o, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#16303a');
      for (let i = 0; i < 18; i++) { const x = x0 - 6 + hash(i, x0) * (x1 - x0 + 12), y = i % 2 ? y0 - 5 : y1 + 5; K.native(g, 'moss2', P(o, x, y), 5); }
    }
    if (room.traps) for (const t of room.traps) {
      const x0 = t.x - t.w / 2, x1 = t.x + t.w / 2, y0 = t.y - t.d / 2, y1 = t.y + t.d / 2;
      poly(g, o, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#2a2f36', '#15191f');
      poly(g, o, [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x1 - 2, y1 - 2], [x0 + 2, y1 - 2]], '#3f454c');
      for (let y = y0 + 8; y < y1 - 4; y += 12) for (let x = x0 + 7; x < x1 - 4; x += 11) { const q = P(o, x, y); dot(g, q.x - 1, q.y, '#0e1116', 3, 2); dot(g, q.x, q.y + 1, '#6d6a62'); }
      ln(g, o, [[x0, y1, .2], [x1, y1, .2], [x1, y0, .2]], '#8b7c62');
    }
    if (room.theme === 'sanctum') {
      const q = P(o, 266, 196);
      seal(g, q.x, q.y, 120, .5, '#9b7fd6', '#b8a379', 12);
      seal(g, q.x, q.y, 70, .5, '#c99bff', '#d6bf8a', 8);
      for (let i = 0; i < 24; i++) { const a = i / 24 * tau, r = 150, p = P(o, 266 + Math.cos(a) * r * .72, 196 + Math.sin(a) * r * .72); dot(g, p.x - 1, p.y, i % 3 ? '#7c64ad' : '#e6d29c', 3, 1); }
    }
    if (room.theme === 'vault') {
      for (const [w, d, col] of [[64, 40, '#2c2233'], [62, 38, '#7a3443'], [58, 34, '#d8ad66'], [56, 32, '#5a2338'], [50, 27, '#7a3443']]) poly(g, o, [[266 - w, 210 - d], [266 + w, 210 - d], [266 + w, 210 + d], [266 - w, 210 + d]], col);
      for (let i = 0; i < 40; i++) { const q = P(o, 330 + hash(i, 3) * 120, 250 + hash(i, 4) * 50); dot(g, q.x, q.y, i % 3 ? '#e2b65a' : '#fff1a8', 2, 1); }
    }
    if (room.theme === 'coral') for (let i = 0; i < 26; i++) {
      const q = P(o, B.x0 + 20 + hash(i, 9) * (B.x1 - B.x0 - 40), B.y0 + 20 + hash(i, 10) * (B.y1 - B.y0 - 40));
      g.globalAlpha = .5; dot(g, q.x - 4, q.y, i % 2 ? '#a3487f' : '#3f8f8a', 8, 3); dot(g, q.x - 2, q.y - 1, i % 2 ? '#e07ab6' : '#6fd3c4', 4, 1); g.globalAlpha = 1;
    }
    if (room.theme === 'lantern') {
      for (const [x, y] of [[110, 112], [402, 112], [112, 282], [402, 284]]) { const q = P(o, x, y); g.globalAlpha = .45; g.fillStyle = '#0d0f17'; g.beginPath(); g.ellipse(q.x, q.y + 2, 22, 10, 0, 0, tau); g.fill(); g.globalAlpha = 1; }
      for (let i = 0; i < 30; i++) { const q = P(o, B.x0 + hash(i, 1, 9) * (B.x1 - B.x0), B.y0 + hash(i, 2, 9) * (B.y1 - B.y0)); dot(g, q.x, q.y, '#8e8a7e', 1, 1); }
    }
  }

  function walls(g, o, room, th) {
    const K = kit(), d = room.doors || {};
    const nGap = x => d.n && Math.abs(x - 256) < 26, wGap = y => d.w && Math.abs(y - 192) < 26;
    for (let x = B.x0 + 12; x < B.x1; x += 24) if (!nGap(x)) K.wall(g, o, x, B.y0 - 4, 24, 8, 63 + Math.floor(hash(x, 7, room.gx) * 3) * 4, 'n');
    for (let y = B.y0 + 12; y < B.y1; y += 24) if (!wGap(y)) K.wall(g, o, B.x0 - 4, y, 8, 24, y > B.y1 - 50 ? 35 : 61 + Math.floor(hash(8, y, room.gy) * 3) * 4, 'w');
    if (d.n) arch(g, o, 'n', th);
    if (d.w) arch(g, o, 'w', th);
    // Contrafortes nos cantos e entre os vãos.
    const posts = [[42, 74], [468, 74], [42, 300]];
    for (const x of [148, 364]) if (!nGap(x)) posts.push([x, 74]);
    for (const y of [130, 250]) if (!wGap(y)) posts.push([42, y]);
    for (const [x, y] of posts) {
      K.box(g, o, x, y, 13, 13, 74, 0, th.wall); K.box(g, o, x, y, 18, 18, 5, 73, th.wall); K.box(g, o, x, y, 17, 17, 5, 0, th.wall);
    }
    // Decoração temática das paredes.
    const rand = root.AuroraDungeon.rng(room.gx * 31 + room.gy * 17 + 7);
    const spots = [[100, 72, 1], [206, 72, 1], [310, 72, 1], [418, 72, 1], [40, 104, -1], [40, 158, -1], [40, 226, -1], [40, 270, -1]]
      .filter(([x, y]) => !(y === 72 && nGap(x)) && !(x === 40 && wGap(y)) && !(y === 72 && Math.abs(x - 256) < 40 && d.n) && !(x === 40 && Math.abs(y - 192) < 40 && d.w));
    spots.forEach(([x, y, s], i) => {
      const q = P(o, x, y, 17);
      if (room.theme === 'sanctum' || room.theme === 'tide' || room.theme === 'vault') { if (i % 2 === 0) window_(g, q.x, q.y, s, th.accent); else if (th.banner) banner(g, ...xy(P(o, x, y, 59)), s * .5, 39, i % 2); }
      else if (room.theme === 'coral') coralWall(g, q.x, q.y + 17, s, i);
      else if (room.theme === 'lantern') { sconce(g, q.x, q.y - 14); web(g, q.x, q.y - 40, s); }
      else if (room.theme === 'traps') { if (i % 2) banner(g, ...xy(P(o, x, y, 59)), s * .5, 30, 1); else chains(g, q.x, q.y - 40); }
    });
    for (let n = 0; n < 9; n++) {
      const x = B.x0 + 20 + n * 48, y = B.y0 - 1;
      if (nGap(x)) continue;
      const q = P(o, x, y, 66);
      for (let k = 0; k < 6; k++) { const i = Math.floor(rand() * 18) - 9; ivy(g, q.x + i, q.y + Math.round(i * .5), 5 + Math.floor(rand() ** 2 * 30), k, true); }
    }
    for (const [x, y, s] of [[60, 90, 1.3], [450, 92, 1], [58, 290, 1], [300, 84, .9]]) if (room.theme !== 'lantern') garden(g, ...xy(P(o, x, y)), x + y + room.gx, s);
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
    g.save(); A.floorPath(g, o); g.clip();
    if (room.pools) water(g, w, o, t);
    if (room.traps) traps(g, w, o, t);
    for (const z of w.hazards || []) if (z.kind === 'ring' && z.r > 0) ring(g, o, z, t);
    if (w.bossState?.cast) {
      const e = w.enemies.find(e => e.boss && e.dying < 0);
      if (e) { const k = clamp(w.bossState.cast.t / .85); ellipse(g, o, e.x, e.y, 14 + k * 30, `rgba(201,155,255,${.25 + k * .5})`, 2); ellipse(g, o, e.x, e.y, 6 + k * 10, `rgba(255,240,255,${k * .8})`, 1); }
    }
    if (w.chapterPortal && room.boss) portalBase(g, w, o, t);
    g.restore();
  }
  function ellipse(g, o, x, y, r, color, width = 1) {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * tau; pts.push(P(o, x + Math.cos(a) * r, y + Math.sin(a) * r)); }
    g.strokeStyle = color; g.lineWidth = width; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, p.y)); g.stroke();
  }
  function water(g, w, o, t) {
    const room = w.room, level = w.tide?.level || 0;
    room.pools.forEach((_, i) => {
      const [x0, y0, x1, y1] = Ch.poolRect(room, i, level);
      const pts = rounded(x0, y0, x1, y1, 10, 8).map(([x, y]) => { const q = P(o, x, y, .3); return [q.x, q.y]; });
      g.beginPath(); pts.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
      g.fillStyle = `rgba(38,120,140,${.55 + level * .15})`; g.fill();
      g.strokeStyle = 'rgba(160,230,230,.55)'; g.lineWidth = 1; g.stroke();
      g.save(); g.clip();
      for (let n = 0; n < 14; n++) {
        const x = x0 + ((n * 37 + t * 9 * (n % 2 ? 1 : -1)) % (x1 - x0 + 40) + (x1 - x0 + 40)) % (x1 - x0 + 40) - 20, y = y0 + (n * 23) % Math.max(10, y1 - y0);
        const q = P(o, x, y, .3); g.globalAlpha = .25 + .2 * Math.sin(t * 2 + n); dot(g, q.x - 4, q.y, '#a7ecea', 8, 1); dot(g, q.x - 1, q.y + 1, '#5fb9c6', 3, 1);
      }
      g.restore(); g.globalAlpha = 1;
    });
    // Ondulações onde Aurora pisa na água.
    if (Ch.wet(w, w.hero.x, w.hero.y)) { const k = (t * 1.6) % 1; g.globalAlpha = 1 - k; ellipse(g, o, w.hero.x, w.hero.y, 4 + k * 12, '#c6f3ef'); g.globalAlpha = 1; }
  }
  function rounded(x0, y0, x1, y1, rx, ry) {
    const pts = [], corner = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * Math.PI / 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } };
    corner(x1 - rx, y1 - ry, 0); corner(x0 + rx, y1 - ry, Math.PI / 2); corner(x0 + rx, y0 + ry, Math.PI); corner(x1 - rx, y0 + ry, Math.PI * 1.5);
    return pts;
  }
  function traps(g, w, o, t) {
    for (const tr of w.room.traps) {
      const s = tr.view || Ch.trapState(w, tr);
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
    g.globalAlpha = a; ellipse(g, o, z.x, z.y, z.r, '#e8c8ff', 3); ellipse(g, o, z.x, z.y, z.r - 3, '#9b6fe0', 2); ellipse(g, o, z.x, z.y, z.r + 3, 'rgba(255,255,255,.6)', 1); g.globalAlpha = 1;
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
  function cascudo(g, e, q, time, reduced, c) {
    const f = M.worldToScreen(e.face || { x: 0, y: 1 }), fx = f.x, fy = f.y, side = fx < 0 ? -1 : 1;
    const st = e.state, cfg = root.AuroraTuning.enemies.cascudo;
    const walk = !reduced && st === 'walk' ? time * 10 + e.id : 0;
    shadow(g, q.x, q.y, 15);
    if (st === 'roll' || st === 'tuck') {
      const k = st === 'tuck' ? clamp(e.t / cfg.tuck) : 1, shake = st === 'tuck' && !reduced ? Math.round(Math.sin(time * 60) * k * 1.5) : 0;
      const spin = (e.spin || 0) * .25, cx = q.x + shake, cy = q.y - 11;
      g.fillStyle = c('#1c2a33'); g.beginPath(); g.ellipse(cx, cy, 14, 11, 0, 0, tau); g.fill();
      g.fillStyle = c('#4d7f86'); g.beginPath(); g.ellipse(cx, cy - 1, 12.5, 9.5, 0, 0, tau); g.fill();
      for (let i = 0; i < 5; i++) { const a = spin + i * tau / 5, x = cx + Math.cos(a) * 9, y = cy + Math.sin(a) * 6; dot(g, x - 1, y - 1, c('#2d5359'), 3, 3); dot(g, x, y - 1, c('#9fd0c8'), 1, 1); }
      g.strokeStyle = c('#e8964f'); g.globalAlpha *= .4 + .6 * k; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, 13, 10, 0, 0, tau); g.stroke();
      if (st === 'tuck') glow(g, cx, cy, 18, '#ff9a4a', .35 * k);
      return;
    }
    const lift = st === 'windup' ? -2 : 0, cx = q.x, cy = q.y - 10 + lift;
    // Pernas
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const ph = Math.sin(walk + i * 2 + (s > 0 ? Math.PI : 0)) * 2;
      const bx = cx + s * (6 + i * 3), by = cy + 5 + i;
      seg(g, bx, by, bx + s * 6, by + 4 + ph, c('#1f2c34')); seg(g, bx + s * 6, by + 4 + ph, bx + s * 8, by + 9, c('#c56a3f'));
    }
    // Pinças à frente (direção da tela)
    const open = st === 'windup' ? clamp(e.t / cfg.windup) : st === 'snap' ? 0 : .25;
    const reach = st === 'snap' ? 9 : st === 'windup' ? -2 : 3;
    for (const s of [-1, 1]) {
      const px = cx + fx * (12 + reach) + -fy * s * 8, py = cy + 2 + fy * (6 + reach * .5) + fx * s * 3;
      seg(g, cx + -fy * s * 6, cy + 3, px, py, c('#a5512f'));
      g.fillStyle = c('#e07a45'); g.beginPath(); g.ellipse(px, py, 4, 3, 0, 0, tau); g.fill();
      const a = Math.atan2(fy, fx) + s * (.3 + open * .7);
      seg(g, px, py, px + Math.cos(a) * 5, py + Math.sin(a) * 3, c('#ffb27a'));
    }
    // Casco
    g.fillStyle = c('#17222b'); g.beginPath(); g.ellipse(cx, cy, 15, 10, 0, 0, tau); g.fill();
    g.fillStyle = c('#3f6d74'); g.beginPath(); g.ellipse(cx, cy - 1, 13.5, 8.5, 0, 0, tau); g.fill();
    g.fillStyle = c('#5f9a98'); g.beginPath(); g.ellipse(cx - side * 2, cy - 3, 9, 5, 0, 0, tau); g.fill();
    for (const [dx, dy] of [[-6, -1], [4, -4], [7, 1], [-2, 2]]) { dot(g, cx + dx, cy + dy, c('#cfe3d4'), 2, 2); dot(g, cx + dx, cy + dy + 2, c('#2c4b51'), 2, 1); }
    dot(g, cx - 13, cy + 2, c('#e8964f'), 26, 1);
    if (e.state === 'stagger' && e.t < 0) for (let i = 0; i < 4; i++) dot(g, cx - 6 + i * 4, cy - 6 + (i % 2) * 3, '#ffe08a', 2, 1);
    // Olhos nos pedúnculos, do lado da frente
    for (const s of [-1, 1]) { const ex = cx + fx * 7 + -fy * s * 3, ey = cy - 7 + fy * 2; dot(g, ex, ey, c('#1f2c34'), 1, 4); dot(g, ex - 1, ey - 2, c('#f4f0cf'), 3, 2); dot(g, ex, ey - 2, '#111', 1, 1); }
    if (st === 'dizzy' && !reduced) for (let i = 0; i < 3; i++) { const a = time * 5 + i * tau / 3; dot(g, cx + Math.cos(a) * 10, cy - 16 + Math.sin(a) * 3, '#ffe08a', 2, 2); }
  }
  function mariposa(g, e, q, time, reduced, c) {
    const fly = Math.round(e.fly ?? 20), bob = reduced ? 0 : Math.sin(time * 4 + e.id) * 2;
    const cx = q.x, cy = q.y - fly - 8 + bob, flap = reduced ? .5 : (Math.sin(e.flap || time * 14) + 1) / 2;
    shadow(g, q.x, q.y, 8);
    const tele = e.state === 'telegraph' ? clamp(e.t / root.AuroraTuning.enemies.mariposa.telegraph) : 0;
    if (e.state === 'dive' && !reduced) for (let i = 1; i < 6; i++) { g.globalAlpha *= .8; const d = M.worldToScreen(e.dir); dot(g, cx - d.x * i * 5, cy - d.y * i * 3, '#b8aea0', 2, 1); }
    const span = 6 + flap * 8, wing = (s, top) => {
      const tipX = cx + s * span, tipY = cy + (top ? -7 - flap * 3 : 4);
      g.fillStyle = c(top ? '#cfc6b6' : '#a99f90');
      g.beginPath(); g.moveTo(cx, cy + (top ? -1 : 1)); g.lineTo(tipX, tipY); g.lineTo(cx + s * span * .55, cy + (top ? 1 : 7)); g.closePath(); g.fill();
      if (top) { const ex = cx + s * span * .55, ey = cy - 3 - flap; dot(g, ex - 1, ey - 1, c(tele > .3 ? '#ff7a3a' : '#e8964f'), 3, 3); dot(g, ex, ey, '#2b1d1a'); }
    };
    for (const s of [-1, 1]) { wing(s, false); wing(s, true); }
    dot(g, cx - 1, cy - 5, c('#5c5149'), 3, 10); dot(g, cx, cy - 4, c('#8a7d70'), 1, 7);
    dot(g, cx - 2, cy - 7, c('#3a302b'), 1, 3); dot(g, cx + 2, cy - 7, c('#3a302b'), 1, 3);
    dot(g, cx - 2, cy - 8, '#ffd9a0'); dot(g, cx + 2, cy - 8, '#ffd9a0');
    if (tele) glow(g, cx, cy - 2, 14, '#ff8a4a', .5 * tele);
    if (e.burn > 0 && !reduced) for (let i = 0; i < 3; i++) dot(g, cx - 4 + i * 4, cy - 10 - ((time * 20 + i * 5) % 8), '#ffb347', 1, 2);
  }
  function ninho(g, e, q, time, reduced, c) {
    const pulse = e.state === 'pulse' ? clamp(e.t / root.AuroraTuning.enemies.ninho.pulse) : 0;
    const breath = reduced ? 0 : Math.sin(time * 2 + e.id) * .8, swell = 1 + pulse * .25 + breath * .03;
    shadow(g, q.x, q.y, 18);
    const cx = q.x, cy = q.y - 12;
    // Base de coral com ramos
    for (let b = 0; b < 7; b++) {
      const k = b / 6 - .5, bx = cx + k * 30, h = 8 + (b * 5) % 9;
      for (let y = 0; y < h; y++) dot(g, bx - 1 + Math.sin(y * .5 + b) , q.y - 2 - y, c(b % 2 ? '#7a2e5f' : '#3f8f8a'), 2, 1);
      dot(g, bx - 1, q.y - 3 - h, c(b % 2 ? '#e07ab6' : '#8ff0de'), 3, 2);
    }
    // Bolsa pulsante
    g.fillStyle = c('#2a1426'); g.beginPath(); g.ellipse(cx, cy, 14 * swell, 11 * swell, 0, 0, tau); g.fill();
    g.fillStyle = c('#8d3b6e'); g.beginPath(); g.ellipse(cx, cy - 1, 12.5 * swell, 9.5 * swell, 0, 0, tau); g.fill();
    g.fillStyle = c('#c5609c'); g.beginPath(); g.ellipse(cx - 3, cy - 4, 6 * swell, 4 * swell, 0, 0, tau); g.fill();
    for (const [dx, dy] of [[-6, 2], [5, -3], [7, 4], [-1, 5], [1, -6]]) { dot(g, cx + dx * swell, cy + dy * swell, c('#2a1426'), 2, 2); dot(g, cx + dx * swell, cy + dy * swell, c('#ffb6e0')); }
    glow(g, cx, cy, 20 + pulse * 10, '#ff7ac0', .25 + pulse * .45);
  }
  function larva(g, e, q, time, reduced, c) {
    const wig = reduced ? 0 : Math.sin(time * 16 + e.id * 3);
    const d = M.worldToScreen(e.dir || { x: 1, y: 0 }), up = e.state === 'windup' ? 3 : e.state === 'lunge' ? 2 : 0;
    shadow(g, q.x, q.y, 7);
    for (let i = 3; i >= 0; i--) {
      const x = q.x - d.x * i * 3 + (i % 2 ? wig : -wig) * .8, y = q.y - 4 - d.y * i * 1.5 - (i === 0 ? up : 0);
      g.fillStyle = c(i ? '#d895b4' : '#f2c2d6'); g.beginPath(); g.ellipse(x, y, 4 - i * .5, 3 - i * .3, 0, 0, tau); g.fill();
      dot(g, x - 1, y - 2, c('#fff0f6'));
    }
    dot(g, q.x + d.x * 3 - 1, q.y - 6 - up, '#3a1028', 1, 1); dot(g, q.x + d.x * 3 + 1, q.y - 6 - up, '#3a1028', 1, 1);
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
        const k = clamp(e.t / cfg.tuck), d = e.dir, end = D.sweep(w.room, e.x, e.y, d.x * 200, d.y * 200, cfg.radius - 2, false);
        g.globalAlpha = .2 + k * .5; ln(g, o, [[e.x, e.y, .5], [end.x, end.y, .5]], k > .7 ? '#fff5af' : '#ff995f');
        const nx = -d.y * 10, ny = d.x * 10;
        ln(g, o, [[e.x + nx, e.y + ny, .5], [end.x + nx, end.y + ny, .5]], '#ff995f'); ln(g, o, [[e.x - nx, e.y - ny, .5], [end.x - nx, end.y - ny, .5]], '#ff995f');
      }
      if (e.type === 'cascudo' && e.state === 'windup') {
        const k = clamp(e.t / cfg.windup), a = Math.atan2(e.face.y, e.face.x), span = cfg.snapArc * Math.PI / 180, pts = [[e.x, e.y, .5]];
        for (let i = 0; i <= 12; i++) { const b = a - span / 2 + span * i / 12; pts.push([e.x + Math.cos(b) * cfg.snapReach, e.y + Math.sin(b) * cfg.snapReach, .5]); }
        g.globalAlpha = .12 + k * .16; poly(g, o, pts, '#efb16c'); g.globalAlpha = .6 + k * .4; ln(g, o, [...pts, pts[0]], k > .7 ? '#fff5af' : '#ff995f');
      }
      if (e.type === 'mariposa' && e.state === 'telegraph') {
        const k = clamp(e.t / cfg.telegraph), d = e.dir, len = cfg.diveSpeed * cfg.dive;
        g.globalAlpha = .25 + k * .55;
        for (let r = 6; r < len; r += 6) { const q = P(o, e.x + d.x * r, e.y + d.y * r, .5); dot(g, q.x, q.y, k > .7 ? '#fff0c4' : '#ff9a6a', r % 12 ? 1 : 2, 1); }
      }
      if (e.type === 'larva' && e.state === 'windup') {
        const k = clamp(e.t / cfg.windup), d = e.dir, len = cfg.lungeSpeed * cfg.lunge;
        g.globalAlpha = .3 + k * .5; ln(g, o, [[e.x, e.y, .5], [e.x + d.x * len, e.y + d.y * len, .5]], k > .7 ? '#fff5af' : '#ff995f');
      }
      if (e.type === 'ninho' && e.state === 'pulse') { const k = clamp(e.t / cfg.pulse); g.globalAlpha = .7 * (1 - k); ellipse(g, o, e.x, e.y, 16 + k * 22, '#ff9ad0', 1); }
      g.globalAlpha = 1;
    }
  }

  /* Retratos para o bestiário do diário. */
  function portrait(g, type, size) {
    const e = { type, id: 1, state: type === 'mariposa' ? 'circle' : 'walk', t: 0, face: { x: .6, y: .8 }, dir: { x: 1, y: 0 }, fly: 10, flap: 1.2, hitAt: -9, dying: -1 };
    if (type === 'larva') e.state = 'chase';
    const fn = { cascudo, mariposa, ninho, larva }[type];
    if (!fn) return false;
    g.save(); const s = size / 40; g.scale(s, s);
    fn(g, e, { x: 20, y: type === 'mariposa' ? 36 : 32 }, 1.3, true, c => c);
    g.restore();
    return true;
  }

  root.AuroraChapterArt = { THEMES, bake, stubs, prop, floorFx, spikes, doorSeals, enemy, threats, portal, portrait };
})(window);

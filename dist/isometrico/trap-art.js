/*
 * Armadilhas de lanças em pixel art (0.47.1).
 * Cada faixa de armadilha vira um canal de pedra rebaixado, com borda de blocos, cantoneiras de
 * bronze e grade de ferro. Na Cisterna o canal tem água: no aviso ela sobe e borbulha pela grade;
 * no Corredor das Lanças o poço é seco e solta poeira. As lanças têm ponta em folha, colar de
 * bronze e sobem em onda curta pelo canal; a área de dano continua a mesma de antes.
 */
(function (root) {
  'use strict';
  const M = root.AuroraRoomModel, A = root.AuroraRoomArt, L = root.AuroraLumen;
  const clamp = n => Math.min(1, Math.max(0, n));
  const hash = (a, b, s = 0) => A.kit.hash(a, b, s);
  const KZ = 2, DEPTH = 10, RIM = 7, SPEAR = 17;
  const pr = (o, x, y, z = 0) => { const p = M.project(x, y, z); return { x: p.x + o.x, y: p.y + o.y }; };
  const quad = (o, x0, y0, x1, y1, z) => [pr(o, x0, y0, z), pr(o, x1, y0, z), pr(o, x1, y1, z), pr(o, x0, y1, z)];
  const face = (o, a, b, z0, z1) => [pr(o, a[0], a[1], z1), pr(o, b[0], b[1], z1), pr(o, b[0], b[1], z0), pr(o, a[0], a[1], z0)];

  const STYLE = {
    wet: {
      rim: ['#8a9d97', '#7a8e89', '#6c807c'], rimFace: '#3b5055', seam: '#26363b', lip: '#c1d0c4', moss: ['#3f6b4a', '#5c8f58'],
      wallN: '#33484e', wallW: '#283b41', course: '#1f2f35', bed: '#10232b', stone: '#1a333b',
    },
    dry: {
      rim: ['#949285', '#86847a', '#78776d'], rimFace: '#4a4b44', seam: '#30312c', lip: '#d3cdb6', moss: null,
      wallN: '#3e4143', wallW: '#323538', course: '#262829', bed: '#1b1e22', stone: '#2b2f34',
    },
  };
  const IRON = { top: '#59646b', hi: '#909ba0', under: '#14181c', rust: '#80492b', rust2: '#5f3523' };
  const BRONZE = ['#e2b45c', '#a27a35', '#664a1c', '#2e2010'];

  /* ---------- Rasterização em pixels inteiros ---------- */
  function span(pts, yc) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a.y <= yc && b.y > yc) || (b.y <= yc && a.y > yc)) { const x = a.x + (yc - a.y) / (b.y - a.y) * (b.x - a.x); lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
    return hi > lo ? [lo, hi] : null;
  }
  // Preenche a interseção dos polígonos, linha a linha (bordas nítidas, sem antisserrilhado).
  function rows(polys, fn) {
    let y0 = Infinity, y1 = -Infinity;
    for (const p of polys[0]) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      let lo = -Infinity, hi = Infinity;
      for (const pts of polys) { const s = span(pts, y + .5); if (!s) { lo = Infinity; break; } lo = Math.max(lo, s[0]); hi = Math.min(hi, s[1]); }
      const xa = Math.round(lo), xb = Math.round(hi);
      if (xb > xa) fn(y, xa, xb);
    }
  }
  function fill(g, polys, color) { g.fillStyle = color; rows(polys, (y, a, b) => g.fillRect(a, y, b - a, 1)); }
  const inside = (clip, x, y) => { const s = span(clip, y + .5); return !!s && x + .5 >= s[0] && x + .5 <= s[1]; };
  function line(g, a, b, color, clip, every) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))));
    g.fillStyle = color;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n);
      if (clip && !inside(clip, x, y)) continue;
      if (every) { const c = every(i, x, y); if (!c) continue; g.fillStyle = c; }
      g.fillRect(x, y, 1, 1);
    }
  }
  const styleOf = room => STYLE[room.theme === 'cistern' ? 'wet' : 'dry'];
  const wet = room => room.theme === 'cistern';
  // Centros das lanças: a mesma grade que o dano usa desde a 0.32.
  function grid(tr) {
    const x0 = tr.x - tr.w / 2, y0 = tr.y - tr.d / 2, xs = [], ys = [];
    for (let x = x0 + 7; x < tr.x + tr.w / 2 - 4; x += 11) xs.push(x);
    for (let y = y0 + 8; y < tr.y + tr.d / 2 - 4; y += 12) ys.push(y);
    return { xs, ys };
  }
  const bounds = tr => [tr.x - tr.w / 2, tr.y - tr.d / 2, tr.x + tr.w / 2, tr.y + tr.d / 2];

  /* ---------- Piso assado: borda, paredes internas, fundo e calhas ---------- */
  function floor(g, o, room) {
    if (!room.traps) return;
    const S = styleOf(room);
    for (const tr of room.traps) channel(g, o, room, tr, S);
    for (const gu of room.gutters || []) gutter(g, o, gu, S);
    for (const tr of room.traps) caps(g, o, tr);
  }
  function channel(g, o, room, tr, S) {
    const [x0, y0, x1, y1] = bounds(tr), seed = Math.round(tr.x * 3 + tr.y);
    const open = quad(o, x0, y0, x1, y1, KZ);
    // Fundo e as duas paredes internas que ficam de frente para a câmera.
    fill(g, [quad(o, x0, y0, x1, y1, -DEPTH), open], S.bed);
    for (let i = 0; i < 14; i++) {
      const q = pr(o, x0 + 3 + hash(i, seed, 3) * (x1 - x0 - 6), y0 + 3 + hash(i, seed, 5) * (y1 - y0 - 6), -DEPTH);
      if (!inside(open, Math.round(q.x), Math.round(q.y))) continue;
      g.fillStyle = i % 3 ? S.stone : '#0a141a'; g.fillRect(Math.round(q.x) - 1, Math.round(q.y), 2 + (i % 2), 1);
      if (!wet(room) && i % 4 === 0) { g.fillStyle = '#b8b09c'; g.fillRect(Math.round(q.x) + 1, Math.round(q.y) - 1, 2, 1); }
    }
    const north = face(o, [x0, y0], [x1, y0], -DEPTH, KZ), west = face(o, [x0, y0], [x0, y1], -DEPTH, KZ);
    fill(g, [north, open], S.wallN);
    fill(g, [west, open], S.wallW);
    // Fiadas de pedra e juntas desencontradas nas paredes internas.
    for (const z of [-2, -5]) {
      line(g, pr(o, x0, y0, z), pr(o, x1, y0, z), S.course, open);
      line(g, pr(o, x0, y0, z), pr(o, x0, y1, z), S.course, open);
    }
    for (let x = x0 + 8, k = 0; x < x1; x += 12, k++) { const z0 = k % 2 ? -5 : -2, z1 = z0 === -2 ? KZ : -2; line(g, pr(o, x, y0, z0), pr(o, x, y0, z1), S.course, open); }
    for (let y = y0 + 10, k = 0; y < y1; y += 12, k++) { const z0 = k % 2 ? -5 : -2, z1 = z0 === -2 ? KZ : -2; line(g, pr(o, x0, y, z0), pr(o, x0, y, z1), S.course, open); }
    if (wet(room)) {
      // Marca de limo onde a água costuma bater.
      line(g, pr(o, x0, y0, -3), pr(o, x1, y0, -3), '#2f5b55', open, i => i % 5 === 4 ? null : '#2f5b55');
      line(g, pr(o, x0, y0, -3), pr(o, x0, y1, -3), '#294f4b', open, i => i % 6 === 5 ? null : '#294f4b');
    }
    // Borda de blocos: faixas norte e sul inteiras; oeste e leste entre elas.
    const bands = [
      [x0 - RIM, y0 - RIM, x1 + RIM, y0, 'x'], [x0 - RIM, y1, x1 + RIM, y1 + RIM, 'x'],
      [x0 - RIM, y0, x0, y1, 'y'], [x1, y0, x1 + RIM, y1, 'y'],
    ];
    fill(g, [face(o, [x0 - RIM, y1 + RIM], [x1 + RIM, y1 + RIM], 0, KZ)], S.rimFace);
    fill(g, [face(o, [x1 + RIM, y0 - RIM], [x1 + RIM, y1 + RIM], 0, KZ)], S.rimFace);
    bands.forEach(([a0, b0, a1, b1, axis], bi) => {
      const len = axis === 'x' ? a1 - a0 : b1 - b0, n = Math.max(1, Math.round(len / 12));
      for (let k = 0; k < n; k++) {
        const u0 = k / n, u1 = (k + 1) / n;
        const r = axis === 'x' ? [a0 + (a1 - a0) * u0, b0, a0 + (a1 - a0) * u1, b1] : [a0, b0 + (b1 - b0) * u0, a1, b0 + (b1 - b0) * u1];
        const tone = S.rim[Math.floor(hash(k, bi, seed) * 3)];
        fill(g, [quad(o, r[0], r[1], r[2], r[3], KZ)], tone);
        // Desgaste: pontinhos claros e escuros em cada bloco.
        for (let m = 0; m < 3; m++) {
          const q = pr(o, r[0] + (r[2] - r[0]) * (.2 + .6 * hash(m, k + bi * 9, seed)), r[1] + (r[3] - r[1]) * (.2 + .6 * hash(m, k + bi * 9, seed + 1)), KZ);
          g.fillStyle = m ? S.seam : S.lip; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
        }
        if (S.moss && hash(k, bi, seed + 4) > .62) {
          const q = pr(o, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, KZ), mx = Math.round(q.x), my = Math.round(q.y);
          g.fillStyle = S.moss[0]; g.fillRect(mx - 2, my, 4, 1); g.fillRect(mx - 1, my - 1, 2, 1);
          g.fillStyle = S.moss[1]; g.fillRect(mx - 1, my - 1, 1, 1); g.fillRect(mx + 1, my, 1, 1);
        }
        if (k) {
          const s0 = axis === 'x' ? pr(o, r[0], r[1], KZ) : pr(o, r[0], r[1], KZ), s1 = axis === 'x' ? pr(o, r[0], r[3], KZ) : pr(o, r[2], r[1], KZ);
          line(g, s0, s1, S.seam);
        }
      }
    });
    // Contornos: quina clara voltada para a luz, lábio interno e sombra sob a borda de trás.
    line(g, pr(o, x0 - RIM, y1 + RIM, KZ), pr(o, x0 - RIM, y0 - RIM, KZ), S.lip);
    line(g, pr(o, x0 - RIM, y0 - RIM, KZ), pr(o, x1 + RIM, y0 - RIM, KZ), S.lip);
    line(g, pr(o, x0, y1, KZ), pr(o, x1, y1, KZ), S.lip);
    line(g, pr(o, x1, y1, KZ), pr(o, x1, y0, KZ), S.lip);
    line(g, pr(o, x0, y0, KZ), pr(o, x1, y0, KZ), S.seam);
    line(g, pr(o, x0, y0, KZ), pr(o, x0, y1, KZ), S.seam);
    line(g, pr(o, x0 - RIM, y1 + RIM, 0), pr(o, x1 + RIM, y1 + RIM, 0), '#141d22');
    line(g, pr(o, x1 + RIM, y1 + RIM, 0), pr(o, x1 + RIM, y0 - RIM, 0), '#141d22');
  }
  // Cantoneiras de bronze nos quatro cantos da borda.
  function caps(g, o, tr) {
    const [x0, y0, x1, y1] = bounds(tr), h = RIM / 2;
    for (const [cx, cy] of [[x0 - h, y0 - h], [x1 + h, y0 - h], [x0 - h, y1 + h], [x1 + h, y1 + h]]) {
      const a = cx - h + .5, b = cy - h + .5, c = cx + h - .5, d = cy + h - .5, z = KZ + 2;
      fill(g, [face(o, [a, d], [c, d], KZ, z)], BRONZE[2]);
      fill(g, [face(o, [c, b], [c, d], KZ, z)], BRONZE[3]);
      fill(g, [quad(o, a, b, c, d, z)], BRONZE[1]);
      line(g, pr(o, a, d, z), pr(o, a, b, z), BRONZE[0]);
      line(g, pr(o, a, b, z), pr(o, c, b, z), BRONZE[0]);
      const q = pr(o, cx, cy, z); g.fillStyle = BRONZE[3]; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }
  }
  // Calha estreita que leva a água da poça central até o canal.
  function gutter(g, o, [from, y, to], S) {
    const a = Math.min(from, to), b = Math.max(from, to), groove = quad(o, a, y - 3, b, y + 3, 0);
    fill(g, [groove], '#132429');
    fill(g, [face(o, [a, y - 3], [b, y - 3], -3, 0), groove], '#2a3f45');
    fill(g, [quad(o, a, y - 2, b, y + 3, -2), groove], '#1f4b53');
    line(g, pr(o, a, y - 3, 0), pr(o, b, y - 3, 0), '#0d181c');
    line(g, pr(o, a, y + 3, 0), pr(o, b, y + 3, 0), S.lip);
    line(g, pr(o, a, y + 4, 0), pr(o, b, y + 4, 0), '#26363b');
    for (let x = a + 7; x < b - 3; x += 10) { line(g, pr(o, x, y + 3, 0), pr(o, x, y + 5, 0), S.seam); line(g, pr(o, x, y - 5, 0), pr(o, x, y - 3, 0), S.seam); }
  }

  /* ---------- Bica de pedra que despeja a água da cisterna no canal ---------- */
  const FACE = [
    '..llll..',
    '.lmmmml.',
    'lkemmekl',
    'lmmllmml',
    '.mkkkkm.',
    '.kwwwwk.',
    '..kkkk..',
    '...mm...',
  ];
  function spout(g, o, p, t) {
    const hw = 8, hd = 5, H = 15, x0 = p.x - hw, x1 = p.x + hw, y0 = p.y - hd, y1 = p.y + hd;
    const S = STYLE.wet, accent = '#6fd8d0';
    // Bloco de pedra: faces sul e leste, tampo com friso e musgo.
    fill(g, [face(o, [x0, y1], [x1, y1], 0, H)], '#56696a');
    fill(g, [face(o, [x1, y0], [x1, y1], 0, H)], '#3d4f52');
    fill(g, [quad(o, x0, y0, x1, y1, H)], '#82968f');
    fill(g, [quad(o, x0 + 2, y0 + 2, x1 - 2, y1 - 2, H)], '#90a39b');
    line(g, pr(o, x0, y1, H), pr(o, x0, y0, H), S.lip);
    line(g, pr(o, x0, y0, H), pr(o, x1, y0, H), S.lip);
    line(g, pr(o, x0, y1, H), pr(o, x1, y1, H), '#2d3d41');
    line(g, pr(o, x1, y1, H), pr(o, x1, y0, H), '#2d3d41');
    for (const z of [4, 11]) { line(g, pr(o, x0, y1, z), pr(o, x1, y1, z), '#45585a'); line(g, pr(o, x1, y1, z), pr(o, x1, y0, z), '#324245'); }
    const m = pr(o, p.x - 3, y0 + 3, H); g.fillStyle = S.moss[0]; g.fillRect(Math.round(m.x) - 2, Math.round(m.y), 5, 1); g.fillStyle = S.moss[1]; g.fillRect(Math.round(m.x), Math.round(m.y) - 1, 2, 1);
    // Carranca entalhada na face sul (as colunas seguem a inclinação da face).
    const c = pr(o, p.x - 4.5, y1, 12), colors = { l: '#a9b8ae', m: '#6b7f7d', k: '#1b262b', e: accent, w: '#9fe6dd' };
    FACE.forEach((row, ry) => [...row].forEach((ch, cx) => {
      if (!colors[ch]) return;
      g.fillStyle = colors[ch]; g.fillRect(Math.round(c.x) + cx, Math.round(c.y) + ry + Math.round(cx / 2), 1, 1);
    }));
    // Jorro: sai da boca e cai num arco até a água do canal.
    const mouth = pr(o, p.x, y1, 6.5), drop = pr(o, p.x, y1 + 6, -5), n = 12;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = Math.round(mouth.x + (drop.x - mouth.x) * u), y = Math.round(mouth.y + (drop.y - mouth.y) * u * u + 3 * u);
      const k = ((t * 14 - i) % 4 + 4) % 4;
      g.fillStyle = k < 1 ? '#e2fcf7' : k < 2.5 ? '#9fe6dd' : '#63b9b4';
      g.fillRect(x, y, 2, 1);
    }
    // Espuma onde o jorro bate.
    for (let i = 0; i < 4; i++) {
      const a = t * 3 + i * 1.57, r = 2 + (i % 2);
      g.fillStyle = i % 2 ? '#c8f6ef' : '#8fdcd4';
      g.fillRect(Math.round(drop.x + Math.cos(a) * r), Math.round(drop.y + 1 + Math.sin(a) * r * .5), 1, 1);
    }
    L.glow(g, mouth.x, mouth.y, 7, accent, .25);
  }
  function prop(g, o, p, t) {
    if (p.kind !== 'trapSpout') return false;
    spout(g, o, p, t || 0);
    return true;
  }

  /* ---------- Camada viva (piso): água, borbulhas, grade e aviso ---------- */
  function level(s) {
    if (s.state === 'warn') return -6 + 4 * s.k;
    if (s.state === 'up') return s.k < .7 ? -2 : -2 - 4 * (s.k - .7) / .3;
    return -6;
  }
  function live(g, w, o, t, reduced) {
    const room = w.room;
    if (!room.traps) return;
    for (const tr of room.traps) {
      const s = tr.view || root.AuroraChapter.trapState(w, tr);
      if (wet(room)) water(g, o, tr, s, t, reduced);
      else pit(g, o, tr, s, t);
      A.bakedAt(g, o, 'trapGrate|' + tr.w + '|' + tr.d, tr.x, tr.y, 0, Math.max(tr.w, tr.d) * .7 + 12, (q, oo) => grate(q, oo, tr));
      if (s.state === 'warn') warn(g, o, tr, s, t, reduced);
    }
    for (const gu of room.gutters || []) flow(g, o, gu, t, reduced);
  }
  function water(g, o, tr, s, t, reduced) {
    const [x0, y0, x1, y1] = bounds(tr), z = Math.round(level(s) + (reduced ? 0 : Math.sin(t * 1.4 + tr.x) * .4)), open = quad(o, x0, y0, x1, y1, KZ);
    fill(g, [quad(o, x0, y0, x1, y1, z), open], '#1d4b55');
    fill(g, [quad(o, x0, y0, x1, y0 + 6, z), open], '#173d46');
    fill(g, [quad(o, x0, y0, x0 + 6, y1, z), open], '#163a43');
    // Linha d'água nas paredes de trás.
    line(g, pr(o, x0, y1, z), pr(o, x0, y0, z), '#5aa9a6', open);
    line(g, pr(o, x0, y0, z), pr(o, x1, y0, z), '#6fbcb7', open);
    const seed = Math.round(tr.x + tr.y * 7);
    for (let i = 0; i < 9; i++) {
      const p = reduced ? .1 : (t * .55 + hash(i, seed, 2)) % 1;
      if (p > .4) continue;
      const q = pr(o, x0 + 4 + hash(i, seed, 4) * (x1 - x0 - 8), y0 + 4 + hash(i, seed, 6) * (y1 - y0 - 8), z), x = Math.round(q.x), y = Math.round(q.y);
      if (!inside(open, x, y) || !inside(open, x + 2, y)) continue;
      g.fillStyle = p < .2 ? '#8fd8d1' : '#5fa9a7'; g.fillRect(x, y, p < .2 ? 3 : 2, 1);
    }
    if (s.state === 'warn' && s.k > .08) {
      // A maré sobe pela grade: borbulhas estouram nos vãos.
      const { xs, ys } = grid(tr);
      xs.forEach((x, i) => ys.forEach((y, j) => {
        if (hash(i, j, seed) < .4) return;
        const p = reduced ? .3 : (t * 1.9 + hash(j, i, seed + 3)) % 1, q = pr(o, x + (hash(i, j, 9) - .5) * 4, y, z), bx = Math.round(q.x), by = Math.round(q.y);
        g.fillStyle = '#b4f2ea';
        if (p < .45) g.fillRect(bx, by - Math.round(p * 2), 1, 1);
        else if (p < .8) { g.fillRect(bx - 1, by, 1, 1); g.fillRect(bx + 1, by, 1, 1); g.fillRect(bx, by - 1, 1, 1); g.fillRect(bx, by + 1, 1, 1); }
      }));
    }
  }
  function pit(g, o, tr, s, t) {
    if (s.state !== 'warn') return;
    // Poço seco: o mecanismo range e solta faíscas e pó pelos vãos.
    const { xs, ys } = grid(tr), seed = Math.round(tr.x * 5 + tr.y);
    xs.forEach((x, i) => ys.forEach((y, j) => {
      if (hash(i, j, seed) < .55) return;
      const p = (t * 2.4 + hash(j, i, seed)) % 1;
      if (p > .35) return;
      const q = pr(o, x, y, -3 + p * 6);
      g.fillStyle = p < .15 ? '#ffd28a' : '#b48a5c'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }));
  }
  function grate(g, o, tr) {
    const [x0, y0, x1, y1] = bounds(tr), { xs, ys } = grid(tr), seed = Math.round(tr.w * 7 + tr.d);
    const along = [x0 + 1.2, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), x1 - 1.2];
    const across = [y0 + 1.2, ...ys.slice(1).map((y, i) => (y + ys[i]) / 2), y1 - 1.2];
    const metal = (i, x, y) => hash(x, y, seed) > .9 ? IRON.rust : hash(x, y, seed + 1) > .93 ? IRON.rust2 : IRON.top;
    const bar = (a, b, frame) => {
      const pa = pr(o, a[0], a[1]), pb = pr(o, b[0], b[1]);
      line(g, { x: pa.x, y: pa.y + 1 }, { x: pb.x, y: pb.y + 1 }, IRON.under);
      if (frame) line(g, { x: pa.x, y: pa.y + 2 }, { x: pb.x, y: pb.y + 2 }, IRON.under);
      line(g, pa, pb, IRON.top, null, metal);
    };
    for (const y of across) bar([x0 + .5, y], [x1 - .5, y], y === across[0] || y === across[across.length - 1]);
    for (const x of along) bar([x, y0 + .5], [x, y1 - .5], x === along[0] || x === along[along.length - 1]);
    // Brilho do ferro na quina de trás e rebites de bronze nos cruzamentos.
    line(g, pr(o, x0 + 1.2, y1 - .5), pr(o, x0 + 1.2, y0 + 1.2), IRON.hi, null, i => i % 3 === 2 ? null : IRON.hi);
    line(g, pr(o, x0 + 1.2, y0 + 1.2), pr(o, x1 - .5, y0 + 1.2), IRON.hi, null, i => i % 3 === 2 ? null : IRON.hi);
    for (const x of along) for (const y of across) {
      const q = pr(o, x, y), qx = Math.round(q.x), qy = Math.round(q.y);
      g.fillStyle = BRONZE[3]; g.fillRect(qx - 1, qy, 3, 1);
      g.fillStyle = BRONZE[0]; g.fillRect(qx, qy, 1, 1);
    }
  }
  function warn(g, o, tr, s, t, reduced) {
    const pulse = reduced ? 1 : .72 + .28 * Math.sin(t * 30);
    g.save();
    g.globalAlpha = (.24 + .42 * s.k) * pulse;
    A.bakedAt(g, o, 'trapWarn|' + tr.w + '|' + tr.d, tr.x, tr.y, 0, Math.max(tr.w, tr.d) * .7 + 12, (q, oo) => {
      const [x0, y0, x1, y1] = bounds(tr);
      q.fillStyle = '#ff9248';
      rows([quad(oo, x0 + 1, y0 + 1, x1 - 1, y1 - 1, 0)], (y, a, b) => { for (let x = a + ((a + y) & 1); x < b; x += 2) q.fillRect(x, y, 1, 1); });
    });
    g.restore();
    // As cantoneiras acendem em âmbar.
    const [x0, y0, x1, y1] = bounds(tr), h = RIM / 2;
    for (const [cx, cy] of [[x0 - h, y0 - h], [x1 + h, y0 - h], [x0 - h, y1 + h], [x1 + h, y1 + h]]) {
      const q = pr(o, cx, cy, KZ + 2);
      L.glow(g, q.x, q.y, 6, '#ffb35c', .35 + .5 * s.k * pulse);
      g.fillStyle = pulse > .7 ? '#fff0c0' : '#ffb35c'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }
  }
  function flow(g, o, [from, y, to], t, reduced) {
    const len = Math.abs(to - from), dir = Math.sign(to - from);
    for (let n = 0; n < 4; n++) {
      const u = reduced ? n / 4 : (t * .45 + n / 4) % 1, q = pr(o, from + dir * u * len, y + (n % 2 ? .8 : -.3), -1);
      g.fillStyle = n % 2 ? '#7cc7c0' : '#a9ebe2'; g.fillRect(Math.round(q.x), Math.round(q.y), 2, 1);
    }
    // Fio d'água caindo da calha para dentro do canal.
    const q = pr(o, to, y, 0);
    for (let k = 0; k < 4; k++) {
      const on = reduced || ((t * 9 + k) % 3) > .6;
      if (on) { g.fillStyle = k % 2 ? '#8fdcd4' : '#c8f6ef'; g.fillRect(Math.round(q.x) - (dir > 0 ? 0 : 1), Math.round(q.y) + k, 1, 1); }
    }
  }

  /* ---------- Lanças (entram na ordenação de profundidade com os atores) ---------- */
  const SPEAR_ROWS = [
    '..H..', '.oHM.', '.HLMD', 'oHLMD', 'oHLMD', '.oLD.', '..LD.',
    'bYYYb', '.bBb.',
    '.oLD.', '.oLD.', '.oLD.', '.oLD.', '.oLD.', '.oLD.', '.oLD.', '.oLD.',
  ];
  const SPEAR_COLORS = { o: '#23262b', H: '#fbf7ec', L: '#d6d1c4', M: '#a8a397', D: '#6b665d', Y: BRONZE[0], B: BRONZE[1], b: BRONZE[2] };
  let spearCanvas = null;
  function spearSprite() {
    if (spearCanvas || typeof document === 'undefined') return spearCanvas;
    const c = document.createElement('canvas'); c.width = 5; c.height = SPEAR;
    const g = c.getContext('2d');
    SPEAR_ROWS.forEach((row, y) => [...row].forEach((ch, x) => { if (SPEAR_COLORS[ch]) { g.fillStyle = SPEAR_COLORS[ch]; g.fillRect(x, y, 1, 1); } }));
    spearCanvas = c;
    return c;
  }
  // Fração erguida de cada fileira: as pontas espiam no fim do aviso e a fileira sobe em onda curta.
  function rise(s, j) {
    if (s.state === 'warn') return s.k > .72 ? (s.k - .72) / .28 * (3 / SPEAR) : 0;
    if (s.state !== 'up') return 0;
    if (s.k < .16) return clamp((s.k - j * .008) / .13);
    if (s.k > .82) return clamp((1 - s.k) / .18);
    return 1;
  }
  function spears(list, g, w, o, t, reduced) {
    const room = w.room;
    if (!room.traps) return;
    const sprite = spearSprite(), damp = wet(room);
    for (const tr of room.traps) {
      const s = tr.view || root.AuroraChapter.trapState(w, tr);
      if (s.state === 'down' || (s.state === 'warn' && s.k <= .72)) continue;
      const { xs, ys } = grid(tr);
      ys.forEach((y, j) => {
        const r = rise(s, j), h = Math.round(SPEAR * r);
        if (h < 1) return;
        list.push({ depth: tr.x + y, draw: () => {
          for (let i = 0; i < xs.length; i++) {
            const q = pr(o, xs[i], y), qx = Math.round(q.x), qy = Math.round(q.y);
            if (sprite) g.drawImage(sprite, 0, 0, 5, h, qx - 2, qy - h, 5, h);
            if (s.state !== 'up') continue;
            if (damp && h > 9 && !reduced) { g.fillStyle = '#bff3ec'; g.fillRect(qx, qy - h + 9 + Math.floor((t * 22 + i * 5 + j * 3) % (h - 9)), 1, 1); }
            if (s.k < .3) splash(g, qx, qy, s.k / .3, damp, i + j);
            else if (damp) { g.fillStyle = '#d6fbf3'; g.fillRect(qx - 2, qy, 1, 1); g.fillRect(qx + 2, qy, 1, 1); }
          }
        } });
      });
    }
  }
  function splash(g, x, y, p, damp, n) {
    const fade = 1 - p;
    if (damp) {
      for (const side of [-1, 1]) {
        const dx = side * Math.round(1 + 3 * p + (n % 2)), dy = -Math.round(11 * p - 9 * p * p);
        g.fillStyle = fade > .5 ? '#d6fbf3' : '#8fdcd4'; g.fillRect(x + dx, y + dy, 1, 1);
      }
    } else {
      g.save(); g.globalAlpha *= fade * .8; g.fillStyle = '#a79f8c';
      for (const side of [-1, 1]) g.fillRect(x + side * Math.round(2 + 4 * p), y - Math.round(2 * p), 2, 1);
      g.restore();
    }
  }

  const api = { floor, live, spears, prop, grid, rise, level, STYLE };
  root.AuroraTrapArt = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

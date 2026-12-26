/*
 * Arte dos enigmas de luz (0.47.0), em pixel art: lanterna-farol e cristal-fonte, espelhos de bronze
 * sobre tambores de pedra, prismas de vidro em três cores, flores de vidro e o olho do selo da porta.
 * As faces verticais são rasterizadas coluna a coluna, com pontilhado ordenado nos degradês, para
 * manter o traço de pixel nítido em qualquer ângulo de giro. Os sprites ficam em cache por ângulo.
 */
(function (root) {
  'use strict';
  const A = root.AuroraRoomArt, L = root.AuroraLumen, M = root.AuroraRoomModel, LP = root.AuroraLightPuzzle;
  const KK = M.K, Z = 20, tau = Math.PI * 2;
  const BAYER = [0, .5, .75, .25];
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = k => 1 - (1 - k) ** 3;
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rgb = name => LP.COLORS[name] || LP.COLORS.luz;
  const pr = (cx, cy, x, y, z = 0) => ({ x: cx + (x - y) * KK, y: cy + (x + y) * KK / 2 - z });
  const dither = (value, x, y, levels) => Math.max(0, Math.min(levels - 1, Math.floor(value * (levels - 1) + BAYER[(x & 1) + (y & 1) * 2] - .375 + .5)));
  let now = 0, reduced = false, current = null;

  /* ---------- Rasterização ---------- */
  function fillPoly(g, pts, color) {
    const y0 = Math.floor(Math.min(...pts.map(p => p.y))), y1 = Math.ceil(Math.max(...pts.map(p => p.y)));
    g.fillStyle = color;
    for (let y = y0; y <= y1; y++) {
      const yc = y + .5; let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a.y <= yc && b.y > yc) || (b.y <= yc && a.y > yc)) { const x = a.x + (yc - a.y) / (b.y - a.y) * (b.x - a.x); lo = Math.min(lo, x); hi = Math.max(hi, x); }
      }
      if (hi > lo) { const xa = Math.round(lo), xb = Math.round(hi); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); }
    }
  }
  // Face vertical entre os pés a e b (mundo local), de z0 até z1 (z1 pode variar ao longo da face).
  function quad(g, cx, cy, a, b, z0, z1, shade) {
    const pa = pr(cx, cy, a.x, a.y), pb = pr(cx, cy, b.x, b.y), span = pb.x - pa.x;
    const xa = Math.round(Math.min(pa.x, pb.x)), xb = Math.max(xa, Math.round(Math.max(pa.x, pb.x)) - 1);
    for (let x = xa; x <= xb; x++) {
      const u = Math.abs(span) < 1 ? .5 : clamp((x + .5 - pa.x) / span);
      const base = pa.y + (pb.y - pa.y) * u, top = typeof z1 === 'function' ? z1(u) : z1;
      const yt = Math.round(base - top), yb = Math.round(base - z0) - 1;
      let run = null, start = yt;
      for (let y = yt; y <= yb + 1; y++) {
        const c = y <= yb ? shade(u, (yb - y) / Math.max(1, yb - yt), x, y, { top: y === yt, bottom: y === yb, left: x === xa, right: x === xb }) : null;
        if (c !== run) { if (run) { g.fillStyle = run; g.fillRect(x, start, 1, y - start); } run = c; start = y; }
      }
    }
  }
  // Tambor de pedra (prisma de n lados) com face superior.
  function drum(g, cx, cy, r, h, sides, pal, z = 0, turn = 0) {
    const pts = Array.from({ length: sides }, (_, i) => { const a = turn + (i + .5) / sides * tau; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; });
    for (let i = 0; i < sides; i++) {
      const a = pts[i], b = pts[(i + 1) % sides], m = turn + (i + 1) / sides * tau, nx = Math.cos(m), ny = Math.sin(m);
      if (nx + ny <= 0) continue;
      const k = clamp((ny - nx) * .5 + .5), base = mix(pal[2], pal[1], k);
      quad(g, cx, cy, a, b, z, z + h, (u, v, x, y, e) => e.top ? hex(mix(base, [255, 245, 220], .28)) : hex(mix(base, [10, 12, 20], dither(1 - v, x, y, 3) * .12)));
    }
    fillPoly(g, pts.map(p => pr(cx, cy, p.x, p.y, z + h)), hex(pal[0]));
    return pts;
  }
  function pixelLine(g, a, b, color) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))));
    g.fillStyle = color;
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(a.x + (b.x - a.x) * i / n), Math.round(a.y + (b.y - a.y) * i / n), 1, 1);
  }
  function sprite(key, w, h, cx, cy, paint) {
    const cache = sprite.cache || (sprite.cache = new Map());
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    paint(g, cx, cy);
    const out = { canvas: c, cx, cy };
    cache.set(key, out);
    return out;
  }
  const blit = (g, s, q) => g.drawImage(s.canvas, Math.round(q.x - s.cx), Math.round(q.y - s.cy));
  const STONE = [[139, 147, 154], [100, 109, 120], [71, 79, 92]];
  const GLASS_STONE = [[150, 160, 170], [104, 118, 128], [72, 84, 98]];

  /* ---------- Espelho ---------- */
  // Bloco de vidro com um espelho diagonal por dentro. A metade prateada (no topo e nas faces) mostra
  // para que lado a luz é devolvida; o bloco inteiro gira quando o espelho muda de posição.
  const STYLES = {
    bronze: { frame: ['#e8c97f', '#c9a157', '#9a7438', '#5d4122'], silver: ['#6f90a0', '#a3c1cc', '#d9ecf0', '#f6fcfc'], back: ['#3a2a1b', '#56402a', '#76593a'], line: '#fff6dc', stone: STONE },
    glass: { frame: ['#e6fbff', '#a9dfe9', '#6fa6b8', '#2f5262'], silver: ['#7c9fc0', '#b3d0ea', '#e2f0fb', '#ffffff'], back: ['#2e3550', '#434c6e', '#5d6890'], line: '#ffffff', stone: GLASS_STONE },
  };
  function mirrorSprite(angle, style = 'bronze') {
    const index = ((Math.round(angle / 7.5) % 48) + 48) % 48, phi = index * 7.5 * Math.PI / 180, S = STYLES[style] || STYLES.bronze;
    return sprite('mirror|' + style + '|' + index, 48, 64, 24, 52, (g, cx, cy) => {
      drum(g, cx, cy, 11.5, 7, 8, S.stone);
      const h = 8, z0 = 7, z1 = 27, nx = Math.cos(phi), ny = Math.sin(phi), rho = phi + Math.PI / 4;
      const rot = (x, y) => ({ x: x * Math.cos(rho) - y * Math.sin(rho), y: x * Math.sin(rho) + y * Math.cos(rho) });
      const corners = [rot(h, -h), rot(h, h), rot(-h, h), rot(-h, -h)];
      const side = (x, y) => x * nx + y * ny;
      for (let i = 0; i < 4; i++) {
        const a = corners[i], b = corners[(i + 1) % 4], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (mx + my <= 0) continue;
        const lit = clamp((my - mx) / (2 * h) * .5 + .5);
        // Pés da face na ordem da tela, da esquerda para a direita.
        const [l, r] = (a.x - a.y) < (b.x - b.y) ? [a, b] : [b, a];
        quad(g, cx, cy, l, r, z0, z1, (u, v, x, y, e) => {
          const px = l.x + (r.x - l.x) * u, py = l.y + (r.y - l.y) * u, d = side(px, py);
          if (e.top) return S.frame[0];
          if (e.bottom) return S.frame[3];
          if (Math.abs(d) < 1.1) return S.line;
          if (e.left || e.right) return v > .65 ? S.frame[1] : S.frame[2];
          if (d > 0) { const streak = (u * 1.1 + v * .9 + lit * .3) % 1; return streak > .34 && streak < .4 ? S.silver[3] : S.silver[dither(.12 + .6 * v + .2 * lit, x, y, 4)]; }
          return S.back[dither(.15 + .5 * v + .2 * lit, x, y, 3)];
        });
      }
      // Tampa: as duas metades divididas pela linha do espelho, com aro de metal.
      const top = corners.map(c => pr(cx, cy, c.x, c.y, z1));
      const y0 = Math.floor(Math.min(...top.map(p => p.y))), y1 = Math.ceil(Math.max(...top.map(p => p.y)));
      for (let y = y0; y <= y1; y++) for (let x = Math.floor(cx - 16); x <= Math.ceil(cx + 16); x++) {
        const sx = (x + .5 - cx) / KK, sy = 2 * (y + .5 - cy + z1) / KK, wx = (sx + sy) / 2, wy = (sy - sx) / 2;
        const lx = wx * Math.cos(rho) + wy * Math.sin(rho), ly = -wx * Math.sin(rho) + wy * Math.cos(rho);
        if (Math.max(Math.abs(lx), Math.abs(ly)) > h) continue;
        const d = side(wx, wy), rim = Math.max(Math.abs(lx), Math.abs(ly)) > h - 1.4;
        g.fillStyle = rim ? (wx + wy < 0 ? S.frame[0] : S.frame[2]) : Math.abs(d) < .9 ? S.line : d > 0 ? S.silver[2 + ((x + y) & 1)] : S.back[1 + ((x ^ y) & 1)];
        g.fillRect(x, y, 1, 1);
      }
    });
  }
  // Sulcos no chão: mostram os dois lados ligados pela face espelhada.
  function grooves(g, o, p, active, t) {
    const pair = LP.MIRROR[p.state % 4], warm = active ? '#ffd88a' : '#8a7354';
    for (const side of pair) {
      const [sx, sy] = LP.STEP[side];
      for (let s = 12; s <= 22; s += 2) {
        const q = A.point(o, p.x + sx * s, p.y + sy * s);
        g.globalAlpha = active ? .55 + .35 * Math.sin(t * 6 - s * .4) : .45;
        g.fillStyle = '#1d1a1c'; g.fillRect(q.x - 1, q.y + 1, 2, 1);
        g.fillStyle = warm; g.fillRect(q.x - 1, q.y, 2, 1);
      }
    }
    g.globalAlpha = 1;
  }
  function turned(p, step) {
    const k = reduced ? 1 : clamp((now - (p.turnedAt ?? -9)) / .24);
    return { k, back: (1 - ease(k)) * step };
  }
  function mirror(g, o, p, t, light) {
    const active = light.beams.some(b => b.x0 === p.x && b.y0 === p.y), { back } = turned(p, 90);
    grooves(g, o, p, active, t);
    blit(g, mirrorSprite(-45 + 90 * p.state - back, p.style), A.point(o, p.x, p.y));
  }

  /* ---------- Prisma ---------- */
  function prismSprite(angle) {
    const index = ((Math.round(angle / 7.5) % 48) + 48) % 48, psi = index * 7.5 * Math.PI / 180;
    return sprite('prism|' + index, 48, 64, 24, 50, (g, cx, cy) => {
      drum(g, cx, cy, 12.5, 8, 6, GLASS_STONE);
      const R = 12, Z0 = 8, Z1 = 27;
      const v = [0, 1, 2].map(i => { const a = psi + i * tau / 3 - Math.PI / 2; return { x: Math.cos(a) * R, y: Math.sin(a) * R }; });
      // Base de bronze triangular sob o vidro.
      const base = v.map(p => pr(cx, cy, p.x * 1.08, p.y * 1.08, Z0));
      fillPoly(g, base, '#6e5426');
      for (let i = 0; i < 3; i++) {
        const a = v[i], b = v[(i + 1) % 3], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (mx + my <= 0) continue;
        const tint = rgb(LP.SPECTRUM[i]), lit = clamp((my - mx) / R * .5 + .5);
        const tones = [mix(tint, [40, 52, 86], .6), mix(tint, [70, 90, 120], .3), tint, mix(tint, [255, 255, 255], .5)].map(hex);
        quad(g, cx, cy, a, b, Z0, Z1, (u, vv, x, y, e) => {
          if (e.top) return '#ffe7a8';
          if (e.left || e.right) return '#a2803f';
          if (e.bottom) return '#6e5426';
          if (Math.abs(u - .28) < .06 && vv > .15) return tones[3];
          if (Math.abs(u - .4) < .03 && vv > .45) return tones[3];
          return tones[dither(.1 + .6 * vv + .25 * lit, x, y, 4)];
        });
      }
      // Tampo: triângulo claro com moldura dourada e um brilho no centro.
      const top = v.map(p => pr(cx, cy, p.x, p.y, Z1));
      const c0 = { x: (top[0].x + top[1].x + top[2].x) / 3, y: (top[0].y + top[1].y + top[2].y) / 3 };
      fillPoly(g, top, '#c9dcec');
      fillPoly(g, top.map(p => ({ x: c0.x + (p.x - c0.x) * .62, y: c0.y + (p.y - c0.y) * .62 })), '#e8f2fb');
      fillPoly(g, top.map(p => ({ x: c0.x + (p.x - c0.x) * .25, y: c0.y + (p.y - c0.y) * .25 })), '#ffffff');
      for (let i = 0; i < 3; i++) pixelLine(g, top[i], top[(i + 1) % 3], '#c9a157');
      for (const p of top) { g.fillStyle = '#ffe7a8'; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    });
  }
  function prism(g, o, p, t, light) {
    const { back } = turned(p, 120), active = light.beams.some(b => b.x0 === p.x && b.y0 === p.y);
    blit(g, prismSprite(120 * p.state - back), A.point(o, p.x, p.y));
    const q = A.point(o, p.x, p.y, Z);
    L.glow(g, q.x, q.y, active ? 18 : 10, '#e8f3ff', active ? .35 + .08 * Math.sin(t * 5) : .12);
  }

  /* ---------- Fontes ---------- */
  // Lanterna do farol: pilar de pedra, caixa de bronze com janelas âmbar e a lente voltada para o feixe.
  function lantern(g, o, p, t) {
    const K = A.kit, f = reduced ? 1 : .85 + .15 * Math.sin(t * 9);
    K.box(g, o, p.x, p.y, 18, 18, 4, 0, ['#8b939a', '#646d78', '#474f5c']);
    K.box(g, o, p.x, p.y, 14, 14, 10, 4, ['#7e8790', '#59626e', '#3f4754']);
    K.box(g, o, p.x, p.y, 13, 13, 13, 14, ['#c9a157', '#8d6a32', '#62461f']);
    // Janelas âmbar nas duas faces visíveis.
    for (const [ax, ay, bx, by] of [[p.x - 4, p.y + 6.6, p.x + 4, p.y + 6.6], [p.x + 6.6, p.y + 4, p.x + 6.6, p.y - 4]]) {
      for (let z = 17; z <= 24; z++) {
        const a = A.point(o, ax, ay, z), b = A.point(o, bx, by, z), n = Math.max(1, Math.abs(b.x - a.x));
        for (let i = 0; i <= n; i++) { g.fillStyle = (i === 0 || i === n || z === 17 || z === 24) ? '#5d4122' : z > 21 ? '#ffe7a8' : '#f0a94c'; g.fillRect(Math.round(a.x + (b.x - a.x) * i / n), Math.round(a.y + (b.y - a.y) * i / n), 1, 1); }
      }
    }
    K.box(g, o, p.x, p.y, 16, 16, 3, 27, ['#a17a3a', '#6e5126', '#4c3818']);
    K.box(g, o, p.x, p.y, 10, 10, 3, 30, ['#c9a157', '#8d6a32', '#62461f']);
    K.box(g, o, p.x, p.y, 4, 4, 3, 33, ['#e8c97f', '#a2803f', '#6e5426']);
    const [sx, sy] = LP.STEP[p.dir], lens = A.point(o, p.x + sx * 7, p.y + sy * 7, Z);
    g.fillStyle = '#3d2a17'; g.fillRect(lens.x - 4, lens.y - 4, 8, 8);
    g.fillStyle = '#c9a157'; g.fillRect(lens.x - 3, lens.y - 3, 6, 6);
    g.fillStyle = '#ffd27a'; g.fillRect(lens.x - 2, lens.y - 2, 4, 4);
    g.globalAlpha = f; g.fillStyle = '#fff6d6'; g.fillRect(lens.x - 1, lens.y - 1, 2, 2); g.globalAlpha = 1;
  }
  function crystal(g, o, p, t) {
    const K = A.kit;
    K.box(g, o, p.x, p.y, 18, 18, 8, 0, ['#9aa4ad', '#68767f', '#4a5662']);
    const shard = (dx, dy, h, w, phase) => {
      const q = A.point(o, p.x + dx, p.y + dy, 8);
      for (let r = 0; r < h; r++) {
        const k = r / h, half = Math.max(1, Math.round(w * (r < h * .7 ? .5 + k * .5 : (1 - k) / .3 * .9))), y = q.y - r;
        g.fillStyle = '#2c3a4e'; g.fillRect(q.x - half - 1, y, half * 2 + 2, 1);
        g.fillStyle = r > h * .55 ? '#f2fbff' : '#cbe7f6'; g.fillRect(q.x - half, y, half, 1);
        g.fillStyle = r > h * .55 ? '#a9d6ef' : '#6e9fc4'; g.fillRect(q.x, y, half, 1);
      }
      const tip = Math.sin(t * 3 + phase) > .6 ? '#ffffff' : '#e2f4ff'; g.fillStyle = tip; g.fillRect(q.x - 1, q.y - h + 1, 1, 2);
    };
    shard(-4, 3, 13, 3, 1); shard(4, -2, 15, 3, 2); shard(0, 0, 23, 4, 0);
    const [sx, sy] = LP.STEP[p.dir], lens = A.point(o, p.x + sx * 7, p.y + sy * 7, Z);
    L.glow(g, lens.x, lens.y, 20, '#f4fbff', .4 + .08 * Math.sin(t * 7));
  }

  /* ---------- Alvos ---------- */
  // Lírio de vidro num canteiro com a gema da sua cor: fechado em botão, abre as pétalas quando
  // recebe a cor certa e estremece quando a cor está errada.
  function flower(g, o, p, t) {
    const K = A.kit, c = rgb(p.color), open = ease(clamp(p.glow || 0));
    K.box(g, o, p.x, p.y, 24, 24, 9, 0, ['#8d92a2', '#5f6577', '#43475a']);
    K.box(g, o, p.x, p.y, 26, 26, 2, 9, ['#e2c47e', '#a2803f', '#6e5426']);
    const soil = A.point(o, p.x, p.y, 11); g.fillStyle = '#2f2622'; g.fillRect(soil.x - 9, soil.y - 2, 18, 4); g.fillStyle = '#4a3a30'; g.fillRect(soil.x - 6, soil.y - 1, 12, 1);
    for (const [dx, dy] of [[0, 12], [12, 0]]) {
      const gem = A.point(o, p.x + dx, p.y + dy, 5);
      g.fillStyle = '#1c2030'; g.fillRect(gem.x - 3, gem.y - 2, 6, 4);
      g.fillStyle = hex(mix(c, [40, 40, 70], .3)); g.fillRect(gem.x - 2, gem.y - 1, 4, 2);
      g.fillStyle = hex(mix(c, [255, 255, 255], .6)); g.fillRect(gem.x - 2, gem.y - 1, 1, 1);
    }
    const shake = p.wrong && !reduced ? Math.round(Math.sin(t * 40)) : 0, sway = reduced ? 0 : Math.round(Math.sin(t * 1.7 + p.x) * .8);
    for (let z = 11; z < 21; z++) { const q = A.point(o, p.x, p.y, z), dx = Math.round(sway * (z - 11) / 10); g.fillStyle = '#2f6b4c'; g.fillRect(q.x + dx - 1, q.y, 1, 1); g.fillStyle = '#5fae78'; g.fillRect(q.x + dx, q.y, 1, 1); }
    for (const [z, sideX] of [[13, -1], [16, 1]]) {
      const q = A.point(o, p.x, p.y, z), x0 = q.x + (sideX < 0 ? -5 : 1);
      g.fillStyle = '#1f3b2f'; g.fillRect(x0, q.y, 5, 2); g.fillStyle = '#6fc48a'; g.fillRect(x0 + (sideX < 0 ? 1 : 0), q.y, 4, 1); g.fillStyle = '#3f7f5a'; g.fillRect(x0 + (sideX < 0 ? 0 : 4), q.y + 1, 1, 1);
    }
    const head = A.point(o, p.x, p.y, Z + 1), hx = head.x + sway + shake, hy = head.y;
    const dark = hex(mix(c, [24, 24, 54], .6)), mid = hex(mix(c, [60, 60, 96], p.wrong ? .55 : .2)), bright = hex(mix(c, [255, 255, 255], .5));
    if (open < .25) {
      for (let r = 0; r < 12; r++) {
        const w = [2, 4, 6, 7, 8, 8, 8, 7, 6, 5, 3, 1][r], y = hy + 4 - r;
        g.fillStyle = '#161a2a'; g.fillRect(hx - (w >> 1) - 1, y, w + 2, 1);
        g.fillStyle = r < 4 ? dark : mid; g.fillRect(hx - (w >> 1), y, w, 1);
      }
      g.fillStyle = bright; g.fillRect(hx - 2, hy - 4, 1, 4); g.fillRect(hx - 1, hy - 5, 1, 1);
      if (p.wrong && !reduced && Math.sin(t * 24) > 0) { g.fillStyle = '#ff8a7a'; g.fillRect(hx, hy - 6, 1, 1); }
    } else {
      petals(g, hx, hy - 3, open, p.color, p.wrong, t);
    }
  }
  // Corola vista de cima, em pixels: seis pétalas em gota, base escura, ponta clara e contorno.
  function petals(g, cx, cy, open, color, wrong, t) {
    const c = rgb(color), spin = reduced ? 0 : Math.sin(t * 2 + cx) * .05, L = 2.5 + open * 6, W = 1.6 + open * 1.4, S = 12;
    const tone = [mix(c, [24, 24, 54], .55), mix(c, [60, 60, 96], wrong ? .55 : .25), c, mix(c, [255, 255, 255], .45), mix(c, [255, 255, 255], .8)].map(hex);
    const cell = (dx, dy) => {
      const fx = dx, fy = dy / .62, d = Math.hypot(fx, fy);
      if (d < 1.6) return 9;
      let best = -1;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * tau - Math.PI / 2 + spin, ca = Math.cos(a), sa = Math.sin(a);
        const along = fx * ca + fy * sa, across = -fx * sa + fy * ca;
        if (along < 0 || along > L + 1) continue;
        const k = along / (L + 1), half = W * Math.sin(Math.PI * Math.min(1, .15 + k * .95));
        if (Math.abs(across) > half) continue;
        const shade = k < .3 ? 1 : k > .78 ? 3 : 2;
        best = Math.max(best, across < -half * .35 && k > .3 ? shade + 1 : shade);
      }
      return best;
    };
    const map = [];
    for (let dy = -S; dy <= S; dy++) for (let dx = -S; dx <= S; dx++) map.push(cell(dx, dy));
    const at = (dx, dy) => Math.abs(dx) > S || Math.abs(dy) > S ? -1 : map[(dy + S) * (2 * S + 1) + dx + S];
    for (let dy = -S; dy <= S; dy++) for (let dx = -S; dx <= S; dx++) {
      const v = at(dx, dy);
      if (v < 0) { if (at(dx + 1, dy) >= 0 || at(dx - 1, dy) >= 0 || at(dx, dy + 1) >= 0 || at(dx, dy - 1) >= 0) { g.fillStyle = '#161a2a'; g.fillRect(cx + dx, cy + dy, 1, 1); } continue; }
      g.fillStyle = v === 9 ? '#7a5a2a' : tone[Math.min(4, v)];
      g.fillRect(cx + dx, cy + dy, 1, 1);
    }
    g.fillStyle = '#e9b84a'; g.fillRect(cx - 1, cy - 1, 2, 2);
    g.fillStyle = '#fff4c8'; g.fillRect(cx - 1, cy - 1, 1, 1);
  }
  function sealShadow(g, o, p) {
    const q = A.point(o, p.x, p.y);
    g.fillStyle = 'rgba(4,8,18,.35)'; g.beginPath(); g.ellipse(q.x, q.y, 9, 3.5, 0, 0, tau); g.fill();
  }
  function seal(g, o, p, t, light) {
    const charge = light.solved ? 1 : clamp(light.hold / LP.HOLD), lit = p.glow || 0;
    const since = light.solved ? now - (light.solvedAt ?? now) : 0, opened = reduced ? (light.solved ? 1 : 0) : clamp(since / 1.1);
    const c = A.point(o, p.x, p.y, Z + 2), bob = reduced ? 0 : Math.round(Math.sin(t * 2.2) * 1.2);
    const gold = '#ffd88a', violet = '#9c84d6';
    // Fios de luz até os pilares da escada.
    for (const side of [-1, 1]) {
      const post = A.point(o, p.x + side * 28, p.y + 18, 26), n = 14;
      for (let i = 1; i < n; i++) { if (i % 2 && !lit) continue; const k = i / n, x = c.x + (post.x - c.x) * k, y = c.y + bob + (post.y - c.y) * k + Math.sin(k * Math.PI) * 3; g.globalAlpha = (1 - opened) * (.35 + .5 * lit); g.fillStyle = lit ? gold : violet; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    g.globalAlpha = 1;
    // Anel de runas: acende conforme a luz se mantém sobre o selo.
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * tau - Math.PI / 2, x = Math.round(c.x + Math.cos(a) * 12), y = Math.round(c.y + bob + Math.sin(a) * 6);
      const on = i / 12 < charge;
      g.globalAlpha = 1 - opened * .7;
      g.fillStyle = '#1a1830'; g.fillRect(x - 1, y, 3, 1);
      g.fillStyle = on ? gold : violet; g.fillRect(x, y, 1, 1);
    }
    g.globalAlpha = 1 - opened;
    // O olho de cristal se abre em duas metades quando o selo cede.
    const split = Math.round(ease(opened) * 6);
    for (const half of [-1, 1]) {
      const x0 = c.x + half * split, y0 = c.y + bob;
      for (let r = -6; r <= 6; r++) {
        const w = 4 - Math.round(Math.abs(r) * .6);
        if (w <= 0) continue;
        const left = half < 0 ? x0 - w : x0, tone = r < 0 ? (lit ? '#fff3c8' : '#d6cbf2') : (lit ? '#f2b65a' : '#7d68b8');
        g.fillStyle = '#1a1830'; g.fillRect(half < 0 ? left - 1 : left, y0 + r, w + 1, 1);
        g.fillStyle = tone; g.fillRect(half < 0 ? left : left, y0 + r, w, 1);
      }
    }
    g.fillStyle = lit ? '#ffffff' : '#efe6ff'; g.fillRect(c.x - 1, c.y + bob - 1, 2, 2);
    g.globalAlpha = 1;
    L.glow(g, c.x, c.y + bob, 16 + 18 * lit, lit ? gold : violet, (.25 + .35 * lit) * (1 - opened * .6));
  }

  /* ---------- Feixes ---------- */
  function segment(g, o, x0, y0, x1, y1, c, t, s0) {
    const a = pr(o.x, o.y, x0, y0, Z), b = pr(o.x, o.y, x1, y1, Z);
    const xs = Math.round(Math.min(a.x, b.x)), xe = Math.round(Math.max(a.x, b.x)), slope = (b.y - a.y) / ((b.x - a.x) || 1);
    const core = hex(mix(c, [255, 255, 255], .7)), mid = hex(c), dim = hex(mix(c, [60, 50, 80], .25));
    const ys = []; for (let x = xs; x < xe; x++) ys.push(Math.round(a.y + (x + .5 - a.x) * slope));
    g.globalAlpha = .22; g.fillStyle = dim; ys.forEach((y, i) => { g.fillRect(xs + i, y - 2, 1, 1); g.fillRect(xs + i, y + 2, 1, 1); });
    g.globalAlpha = .7; g.fillStyle = mid; ys.forEach((y, i) => { g.fillRect(xs + i, y - 1, 1, 1); g.fillRect(xs + i, y + 1, 1, 1); });
    g.globalAlpha = 1; g.fillStyle = core; ys.forEach((y, i) => g.fillRect(xs + i, y, 1, 1));
    if (!reduced) {
      g.fillStyle = '#ffffff';
      ys.forEach((y, i) => { const s = s0 + i * 1.5; if (((s - t * 75) % 31 + 31) % 31 < 1.5) g.fillRect(xs + i, y - 1, 1, 1); });
    }
  }
  function beams(g, o, w, t, list) {
    const light = w.room.light;
    now = w.time;
    if (!light) return;
    for (const b of light.beams) {
      const len = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), n = Math.max(1, Math.ceil(len / 12)), c = rgb(b.color);
      for (let i = 0; i < n; i++) {
        const k0 = i / n, k1 = (i + 1) / n, x0 = b.x0 + (b.x1 - b.x0) * k0, y0 = b.y0 + (b.y1 - b.y0) * k0, x1 = b.x0 + (b.x1 - b.x0) * k1, y1 = b.y0 + (b.y1 - b.y0) * k1;
        list.push({ depth: (x0 + x1 + y0 + y1) / 2, draw: () => segment(g, o, x0, y0, x1, y1, c, t, i * 12) });
      }
    }
  }
  // Brilho por cima da luz da sala: o feixe ilumina a poeira no ar.
  function bloom(g, o, w, t) {
    const light = w.room.light;
    if (!light) return;
    const pulse = reduced ? .6 : .45 + .35 * Math.sin(t * 3.2);
    // Runas nos tambores: mostram onde estão as peças mesmo no escuro.
    for (const p of light.pieces) {
      const lit = light.beams.some(b => b.x0 === p.x && b.y0 === p.y), base = A.point(o, p.x, p.y, 7), accent = p.kind === 'lightPrism' ? '#cfe6ff' : p.style === 'glass' ? '#bff3ff' : '#ffd88a';
      if (!light.solved || lit) L.glow(g, base.x, base.y - 2, 12, accent, (lit ? .3 : .12 + .1 * pulse));
      g.fillStyle = accent;
      for (const [dx, dy] of [[-8, 0], [8, 0], [0, -4], [0, 4]]) { g.globalAlpha = lit ? .9 : .35 + .4 * pulse; g.fillRect(base.x + dx, base.y + dy - 1, 1, 1); }
      g.globalAlpha = 1;
    }
    for (const p of light.emitters) {
      const [sx, sy] = LP.STEP[p.dir], lens = A.point(o, p.x + sx * 7, p.y + sy * 7, Z);
      L.glow(g, lens.x, lens.y, 26, hex(rgb(p.color)), .45 + (reduced ? 0 : .08 * Math.sin(t * 9)));
    }
    for (const p of light.targets) {
      if (p.kind === 'lightSeal') { seal(g, o, p, t, light); continue; }
      const head = A.point(o, p.x, p.y, Z + 1), c = hex(rgb(p.color)), open = clamp(p.glow || 0);
      L.glow(g, head.x, head.y - 2, 12 + 16 * open, c, .12 + .42 * open);
      if (open < .5 && w.room.dark) { g.fillStyle = c; g.globalAlpha = .5 + .4 * pulse; g.fillRect(head.x, head.y - 2, 1, 1); g.globalAlpha = 1; }
    }
    for (const b of light.beams) {
      const len = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), n = Math.max(1, Math.round(len / 26)), c = hex(rgb(b.color));
      for (let i = 0; i <= n; i++) { const q = pr(o.x, o.y, b.x0 + (b.x1 - b.x0) * i / n, b.y0 + (b.y1 - b.y0) * i / n, Z); L.glow(g, q.x, q.y, 9, c, w.room.dark ? .2 : .13); }
      const end = pr(o.x, o.y, b.x1, b.y1, Z);
      if (b.end === 'wall' || b.end === 'back') L.glow(g, end.x, end.y, 12, c, .3 + (reduced ? 0 : .1 * Math.sin(t * 8 + b.x1)));
      if (b.end === 'moth' && !reduced) for (let i = 0; i < 4; i++) { const a = t * 11 + i * 1.7; g.fillStyle = i % 2 ? '#ffffff' : c; g.fillRect(Math.round(end.x + Math.cos(a) * 5), Math.round(end.y + Math.sin(a) * 3), 1, 1); }
    }
  }

  function prop(g, o, p, t) {
    const light = current;
    if (!p.kind.startsWith('light') || !light) return false;
    if (p.kind === 'lightMirror') mirror(g, o, p, t, light);
    else if (p.kind === 'lightPrism') prism(g, o, p, t, light);
    else if (p.kind === 'lightEmitter') (p.color === 'branca' ? crystal : lantern)(g, o, p, t);
    else if (p.kind === 'lightFlower') flower(g, o, p, t);
    else if (p.kind === 'lightSeal') sealShadow(g, o, p);
    return true;
  }
  function frame(w, isReduced) { now = w.time; reduced = !!isReduced; current = w.room?.light || null; }

  root.AuroraLightPuzzleArt = { prop, beams, bloom, frame, mirrorSprite, prismSprite };
})(window);

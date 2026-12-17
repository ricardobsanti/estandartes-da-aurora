/*
 * Criaturas do Capítulo I em pixel art nativa (1 pixel do sprite = 1 pixel do jogo).
 * Cada quadro é esculpido pixel a pixel: volumes com rampa de 5 tons e luz de cima à esquerda,
 * contorno seletivo escuro (como o Eco e a Aurora), brilhos e olhos colocados à mão.
 * Os quadros são montados uma vez em canvases pequenos e só copiados durante o jogo.
 */
(function (root) {
  'use strict';
  const OUT = [26, 16, 38];
  const L = (() => { const v = [-0.55, -0.7, 0.45], m = Math.hypot(...v); return v.map(n => n / m); })();
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const BAYER = [[0, 2], [3, 1]];

  /* ---------- Tela de pixels ---------- */
  function Canvas(w, h) {
    const px = new Array(w * h).fill(null);
    const api = {
      w, h, px,
      set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = typeof c === 'string' ? hex(c) : c; },
      get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : null; },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) api.set(x + i, y + j, c); },
      line(x0, y0, x1, y1, c) {
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let e = dx + dy;
        for (;;) { api.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
      },
      // Volume elipsoide sombreado por rampa (escuro → claro), com pontilhado só na transição.
      blob(cx, cy, rx, ry, ramp, o = {}) {
        const R = ramp.map(c => typeof c === 'string' ? hex(c) : c), clip = o.clip || (() => true);
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = nx * nx + ny * ny;
          if (d > 1 || !clip(x, y)) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d));
          let k = (nx * L[0] + ny * L[1] + nz * L[2]) * .5 + .5;
          k = k * (o.gain ?? 1) + (o.bias ?? 0);
          const dither = (BAYER[y & 1][x & 1] - 1.5) * (o.dither ?? .022);
          const i = Math.max(0, Math.min(R.length - 1, Math.floor((k + dither) * R.length)));
          api.set(x, y, R[i]);
        }
      },
      poly(pts, fill) {
        const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
        for (let y = y0; y <= y1; y++) {
          const xs = [];
          for (let i = 0; i < pts.length; i++) {
            const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
            if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay) / (by - ay) * (bx - ax));
          }
          xs.sort((a, b) => a - b);
          for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) api.set(x, y, typeof fill === 'function' ? fill(x, y) : fill);
        }
      },
      // Contorno seletivo: escuro embaixo/à direita, levemente colorido em cima/à esquerda.
      outline() {
        const add = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (px[y * w + x]) continue;
          const n = [api.get(x - 1, y), api.get(x + 1, y), api.get(x, y - 1), api.get(x, y + 1)].find(Boolean);
          if (!n) continue;
          const lit = api.get(x + 1, y) || api.get(x, y + 1);
          add.push([x, y, mixc(n, OUT, lit ? .72 : .86)]);
        }
        for (const [x, y, c] of add) px[y * w + x] = c;
      },
      canvas() {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'), im = g.createImageData(w, h);
        px.forEach((p, i) => { if (!p) return; im.data.set([p[0], p[1], p[2], 255], i * 4); });
        g.putImageData(im, 0, 0);
        return c;
      },
    };
    return api;
  }
  const eye = (c, x, y, big, glow = '#f8f4e3', pupil = '#1a1226', dir = 1) => {
    if (big) { c.rect(x, y, 3, 3, glow); c.rect(x + (dir > 0 ? 1 : 0), y + 1, 2, 2, pupil); c.set(x + (dir > 0 ? 1 : 0), y + 1, '#ffffff'); }
    else { c.rect(x, y, 2, 2, glow); c.set(x + (dir > 0 ? 1 : 0), y + 1, pupil); }
  };

  /* ---------- Cascudo: caranguejo-ermitão de casco turquesa com aro dourado ---------- */
  const SHELL = ['#173640', '#235560', '#33797a', '#4f9e92', '#86cbb2'];
  const CLAW = ['#5c2119', '#93402a', '#cc6a3d', '#ef9a5e', '#ffd19b'];
  const RIM = ['#7a4a1c', '#c08a3a', '#f0cf78'];
  function crabBody(c, o) {
    const cx = 19, cy = 18 + (o.bob || 0);
    // Pernas (três de cada lado), atrás do casco.
    if (!o.noLegs) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const ph = o.legs ? Math.round(Math.sin(o.legs + i * 2.1 + (s > 0 ? Math.PI : 0)) * 1.5) : 0;
      const bx = cx + s * (5 + i * 3), by = cy + 4;
      const kx = bx + s * 4, ky = by + 2 + ph, fx = kx + s * 2, fy = by + 7;
      c.line(bx, by, kx, ky, CLAW[1]); c.line(kx, ky, fx, fy, CLAW[2]); c.set(fx, fy, CLAW[3]);
    }
    // Ventre
    c.blob(cx, cy + 3, 10, 4, CLAW.slice(0, 4));
    // Casco em cúpula com sulcos
    c.blob(cx - 1, cy - 2, 12, 10.5, SHELL, { clip: (x, y) => y <= cy + 3 });
    // Placas da carapaça: arcos com sombra embaixo e brilho em cima
    for (const [r, k] of [[7.5, .62], [4, .3]]) for (let a = Math.PI * 1.08; a <= Math.PI * 1.95; a += .045) {
      const x = cx - 1 + Math.cos(a) * 12 * k * 1.6, y = cy + 2 + Math.sin(a) * r * 1.25;
      c.set(x, y, SHELL[1]); c.set(x, y - 1, SHELL[3]);
    }
    c.set(cx - 7, cy - 9, SHELL[4]); c.set(cx - 6, cy - 10, SHELL[4]); c.set(cx - 5, cy - 10, SHELL[4]); c.set(cx - 8, cy - 8, SHELL[4]);
    // Aro dourado em duas linhas
    for (let x = cx - 12; x <= cx + 10; x++) { const t = (x - cx + 1) / 12, y = Math.round(cy + 3 - (1 - t * t) * 1.5); c.set(x, y, RIM[0]); c.set(x, y - 1, x < cx + 2 ? RIM[2] : RIM[1]); }
    // Cracas
    for (const [x, y] of [[cx + 3, cy - 6], [cx - 4, cy - 2]]) { c.rect(x, y, 2, 2, '#ece4c6'); c.set(x + 1, y + 1, '#9d957a'); c.set(x, y - 1, '#9d957a'); }
    if (o.cracked) { c.line(cx - 3, cy - 8, cx, cy - 3, '#16252c'); c.line(cx, cy - 3, cx - 2, cy + 1, '#16252c'); c.line(cx, cy - 3, cx + 3, cy - 1, '#16252c'); }
  }
  function crabFront(c, o) {
    const cx = 19, cy = 18 + (o.bob || 0);
    // Olhos em pedúnculos, do lado da frente (direita)
    if (!o.tuck) {
      for (const [sx, h] of [[cx + 6, 6], [cx + 10, 5]]) { c.line(sx, cy - 5, sx + 1, cy - 5 - h, CLAW[1]); }
      if (o.dizzy) { for (const sx of [cx + 6, cx + 10]) { c.rect(sx - 0, cy - 13 + (sx > cx + 8 ? 1 : 0), 3, 3, '#f8f4e3'); c.set(sx + 1, cy - 12 + (sx > cx + 8 ? 1 : 0), '#e07a45'); } }
      else { eye(c, cx + 6, cy - 14, true); eye(c, cx + 10, cy - 13, true); }
    } else { eye(c, cx + 7, cy - 2, false); eye(c, cx + 10, cy - 2, false); }
    if (o.tuck) return;
    c.set(cx + 8, cy + 3, '#3a1210'); c.set(cx + 9, cy + 4, '#3a1210');
    // Pinças
    const raise = o.claw === 'raise' ? -5 : o.claw === 'snap' ? -1 : 0, reach = o.claw === 'snap' ? 4 : o.claw === 'raise' ? -1 : 0;
    const open = o.claw === 'raise' ? 3 : o.claw === 'snap' ? 0 : 1;
    for (const [dy, size] of [[2, 1], [-1, 0]]) {
      const ax = cx + 9, ay = cy + 2 + dy, hx = cx + 15 + reach + size, hy = cy + dy + raise;
      c.line(ax, ay, hx - 2, hy + 1, CLAW[1]); c.line(ax, ay - 1, hx - 2, hy, CLAW[2]);
      c.blob(hx, hy, 4 + size * .8, 3.2 + size * .5, CLAW);
      // Dedos grossos (2 px) com a abertura e brilho
      for (const t of [0, 1]) { c.line(hx + 2, hy - 2 + t, hx + 6, hy - 2 - open + t, CLAW[t ? 2 : 3]); c.line(hx + 2, hy + 1 + t, hx + 5, hy + 1 + Math.max(0, open - 1) + t, CLAW[t ? 1 : 2]); }
      if (open) c.line(hx + 3, hy, hx + 6, hy - Math.round(open / 2), '#3a1210');
      c.set(hx + 6, hy - 3 - open, CLAW[4]); c.set(hx - 1, hy - 2, CLAW[4]); c.set(hx, hy - 2, CLAW[4]);
    }
  }
  function crabRoll(c, k) {
    const cx = 19, cy = 17;
    c.blob(cx, cy, 11, 10.5, SHELL);
    const a0 = k * Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const a = a0 + i * Math.PI * 2 / 3;
      for (let r = 3; r <= 10; r++) c.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .95, r > 8 ? SHELL[1] : SHELL[0]);
    }
    for (let i = 0; i < 24; i++) { const a = a0 * .5 + i / 24 * Math.PI * 2; c.set(cx + Math.cos(a) * 7, cy + Math.sin(a) * 2.2 + Math.sin(a0) * 2, i % 2 ? RIM[1] : RIM[2]); }
    c.set(cx - 5, cy - 6, SHELL[4]); c.set(cx - 4, cy - 7, SHELL[4]); c.set(cx - 6, cy - 5, SHELL[4]);
  }

  /* ---------- Mariposa: lunar, felpuda, olhos de âmbar e ocelos alaranjados ---------- */
  const WING = ['#24183a', '#45305f', '#6c4c92', '#9a78c0', '#cdb4ea'];
  const HIND = ['#3a1f3a', '#6a3a5e', '#9e5d84', '#d08fae'];
  const FUR = ['#7a6a5a', '#b9a78e', '#e6d8bf', '#fff6e6'];
  function moth(c, o) {
    const cx = 22, cy = 17, f = o.flap; // f: -1 asas no alto, 0 meio, 1 embaixo
    const tipY = [-12, -5, 3][f + 1], span = [17, 20, 15][f + 1], hindY = [5, 7, 9][f + 1];
    const wing = (s, top) => {
      const pts = top ? [[cx + s * 1, cy - 3], [cx + s * span, cy + tipY], [cx + s * (span + 1), cy + tipY + 5], [cx + s * (span * .55), cy + 3], [cx + s * 1, cy + 1]]
        : [[cx + s * 1, cy + 1], [cx + s * (span * .6), cy + hindY - 2], [cx + s * (span * .48), cy + hindY + 4], [cx + s * 1, cy + 5]];
      const ramp = (top ? WING : HIND).map(hex), xs = pts.map(p => p[0]), far = Math.max(...xs.map(x => Math.abs(x - cx)));
      c.poly(pts.map(([x, y]) => [s < 0 ? x + 1 : x, y]), (x, y) => {
        const d = Math.abs(x - cx) / far, i = Math.min(ramp.length - 1, Math.floor((top ? .35 + d * .75 : .3 + d * .8) * ramp.length - ((y < cy + tipY + 4 && top) ? 0 : 1) * .3 + (BAYER[y & 1][x & 1] - 1.5) * .12));
        return ramp[Math.max(0, i)];
      });
      if (top) {
        // Bordo de ataque claro, nervuras e ocelo.
        c.line(cx + s * 2, cy - 3, cx + s * span, cy + tipY, WING[4]);
        c.line(cx + s * 3, cy, cx + s * (span - 2), cy + tipY + 3, WING[1]);
        c.line(cx + s * Math.round(span * .55), cy + 3, cx + s * (span + 1), cy + tipY + 5, WING[0]);
        const ox = Math.round(cx + s * span * .6), oy = Math.round(cy + (tipY + 3) * .45);
        c.rect(ox - 2, oy - 1, 5, 3, '#2a1426'); c.rect(ox - 1, oy - 2, 3, 5, '#2a1426');
        c.rect(ox - 1, oy - 1, 3, 3, o.tele ? '#ff6a3a' : '#f0923a'); c.set(ox, oy, '#2a1426'); c.set(ox - s, oy - 1, '#ffe2a8');
      } else c.set(cx + s * Math.round(span * .45), cy + hindY + 1, '#f3b6c8');
    };
    for (const s of [-1, 1]) { wing(s, false); wing(s, true); }
    // Corpo: tórax felpudo e abdome listrado
    c.blob(cx, cy + 4, 2.6, 5, FUR.slice(0, 3));
    for (let y = cy + 2; y <= cy + 8; y += 2) { c.set(cx - 1, y, FUR[0]); c.set(cx + 1, y, FUR[0]); }
    c.blob(cx, cy - 1, 4, 3.4, FUR);
    c.blob(cx, cy - 4, 3, 2.6, FUR.slice(1));
    // Antenas plumosas
    for (const s of [-1, 1]) {
      c.line(cx + s, cy - 6, cx + s * 4, cy - 11, FUR[1]);
      for (let i = 1; i < 4; i++) c.set(cx + s * (1 + i) + s, cy - 6 - i * 1.6, FUR[0]);
      c.set(cx + s * 4, cy - 11, FUR[3]);
    }
    const glow = o.tele ? '#ff7a3a' : '#ffc45a';
    c.rect(cx - 3, cy - 5, 2, 2, glow); c.rect(cx + 2, cy - 5, 2, 2, glow); c.set(cx - 3, cy - 5, '#fff3c4'); c.set(cx + 2, cy - 5, '#fff3c4');
  }

  /* ---------- Ninho: bolsa de coral translúcida com larvas dentro ---------- */
  const SAC = ['#3a1033', '#682154', '#9c3a7b', '#cf62a2', '#f6a6cf'];
  function nest(c, o) {
    const cx = 22, base = 40, s = o.swell || 0;
    // Ramos de coral atrás
    const branch = (x, h, lean, col) => {
      let px = x, py = base - 2;
      for (let i = 0; i < h; i++) { const nx = x + Math.round(Math.sin(i * .5) * lean), ny = base - 3 - i; c.line(px, py, nx, ny, col[1]); c.set(nx + 1, ny, col[0]); px = nx; py = ny; }
      c.rect(px - 1, py - 2, 3, 2, col[2]); c.set(px, py - 2, col[3]);
      if (h > 7) { c.line(px, py + 4, px + lean * 2, py + 1, col[1]); c.set(px + lean * 2, py, col[3]); }
    };
    const teal = ['#1c4a4c', '#2f7a74', '#5fc0aa', '#b6f2dc'], pink = ['#4a1a3c', '#8a2f66', '#e07ab6', '#ffd0ea'];
    branch(cx - 15, 12, -1, teal); branch(cx + 15, 13, 1, teal); branch(cx - 11, 17, -1, pink); branch(cx + 12, 16, 1, pink);
    // Base rochosa
    c.blob(cx, base - 2, 14, 3.5, ['#1d2a33', '#33454f', '#4f6670', '#71898d']);
    // Bolsa
    const rx = 11 + s, ry = 10 + s, cy = base - 13 - s;
    c.blob(cx, cy, rx, ry, SAC, { bias: s * .04 });
    // Ovos/larvas visíveis através da membrana
    for (const [dx, dy, r] of [[-5, 2, 2.2], [3, 4, 2.4], [5, -3, 2], [-2, -5, 1.8]]) {
      c.blob(cx + dx, cy + dy, r + s * .3, r * .8 + s * .2, o.glow ? ['#e88dc2', '#ffc2e3', '#fff1fa'] : ['#b04f8f', '#e88dc2', '#ffc2e3']);
      c.set(cx + dx + 1, cy + dy, '#3a1033');
    }
    // Abertura no topo
    c.blob(cx, cy - ry + 2, 4, 1.6, ['#1a0816', '#2e0f29']);
    c.line(cx - 4, cy - ry + 1, cx + 3, cy - ry + 1, SAC[4]);
    for (const [dx, h, w] of [[-3, 4, -1], [0, 5, 0], [3, 4, 1]]) { const sw = (o.wave || 0) * (dx ? Math.sign(dx) : 1); c.line(cx + dx, cy - ry + 1, cx + dx + w + sw, cy - ry - h, '#e07ab6'); c.set(cx + dx + w + sw, cy - ry - h - 1, '#ffd0ea'); }
    c.set(cx - 6, cy - 5, '#ffe3f2'); c.set(cx - 7, cy - 4, '#ffe3f2');
  }

  /* ---------- Larva: lagarta rosada de três gomos ---------- */
  const GRUB = ['#5a2140', '#9a3f6a', '#d97aa3', '#f6b9d2', '#fff0f6'];
  function grub(c, o) {
    const by = 11;
    const segs = [[4, by - (o.wig ? 1 : 0), 2.6], [8, by - (o.wig ? 0 : 1), 3], [12.5, by - (o.wig ? 1 : 0), 3.2]];
    for (const [x, y, r] of segs) { c.blob(x, y, r, r * .85, GRUB); c.set(x, y + Math.round(r * .85), GRUB[1]); }
    const hx = 17, hy = by - 1 - (o.rear || 0);
    c.blob(hx, hy, 3.6, 3.2, GRUB);
    c.set(hx + 1, hy - 1, '#1a1226'); c.set(hx + 3, hy - 1, '#1a1226'); c.set(hx + 1, hy - 2, '#ffffff');
    c.set(hx + 4, hy + 1, '#5a2140'); c.set(hx + 4, hy + 2, '#3a1033');
    for (const [x] of segs) c.set(x, by + 3, GRUB[0]);
  }

  /* ---------- Montagem dos quadros ---------- */
  let SHEETS = null;
  function frame(w, h, paint) { const c = Canvas(w, h); paint(c); c.outline(); return c.canvas(); }
  function build() {
    if (SHEETS) return SHEETS;
    SHEETS = {
      cascudo: {
        walk: [0, 1, 2, 3].map(i => frame(40, 32, c => { const o = { legs: i * Math.PI / 2 + .3, bob: i % 2 ? 0 : -1 }; crabBody(c, o); crabFront(c, o); })),
        raise: frame(40, 32, c => { const o = { claw: 'raise', bob: -1 }; crabBody(c, o); crabFront(c, o); }),
        snap: frame(40, 32, c => { const o = { claw: 'snap' }; crabBody(c, o); crabFront(c, o); }),
        dizzy: frame(40, 32, c => { const o = { dizzy: true, bob: 1 }; crabBody(c, o); crabFront(c, o); }),
        broken: frame(40, 32, c => { const o = { cracked: true }; crabBody(c, o); crabFront(c, o); }),
        tuck: frame(40, 32, c => { const o = { tuck: true, noLegs: true, bob: 3 }; crabBody(c, o); crabFront(c, o); }),
        roll: [0, 1, 2, 3].map(k => frame(40, 32, c => crabRoll(c, k))),
      },
      mariposa: {
        flap: [-1, 0, 1, 0].map(f => frame(46, 32, c => moth(c, { flap: f }))),
        tele: frame(46, 32, c => moth(c, { flap: -1, tele: true })),
      },
      ninho: { idle: [0, 1].map(s => frame(46, 44, c => nest(c, { swell: s * .6, wave: s ? 1 : -1 }))), pulse: [1.5, 2.5].map(s => frame(46, 44, c => nest(c, { swell: s, glow: true, wave: 1 }))) },
      larva: { crawl: [0, 1].map(i => frame(24, 18, c => grub(c, { wig: i }))), rear: frame(24, 18, c => grub(c, { rear: 3 })) },
    };
    return SHEETS;
  }
  const tintCache = new WeakMap();
  function tinted(img, color) {
    let m = tintCache.get(img); if (!m) tintCache.set(img, m = new Map());
    if (m.has(color)) return m.get(color);
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    m.set(color, c); return c;
  }
  // Desenha o quadro com a âncora (ax, ay) do sprite sobre o ponto de tela (x, y).
  function blit(g, img, x, y, ax, ay, flip, fx) {
    if (fx === 'flash') img = tinted(img, '#fff1cf');
    g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
    g.drawImage(img, -ax, -ay);
    if (fx === 'cold') { g.globalAlpha *= .45; g.drawImage(tinted(img, '#a5ddea'), -ax, -ay); }
    g.restore();
  }
  root.AuroraCreatures = { build, blit, tinted };
})(window);

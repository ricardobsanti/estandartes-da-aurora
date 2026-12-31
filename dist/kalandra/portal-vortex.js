/*
 * Vórtice do portal (0.38.5) — transição ao entrar numa expedição.
 * Pixel art de verdade: tudo é calculado num canvas de baixa resolução (1 px lógico = 2–4 px de tela)
 * e ampliado sem suavização, com pontilhado Bayer 4×4 e paleta fechada por capítulo.
 *  - A íris abre a partir do portal do Pátio, com borda ondulada e acesa.
 *  - Dentro, um túnel em espiral (ruído periódico em coordenadas polares: ângulo + log do raio) gira e
 *    acelera; filamentos de uma segunda cor atravessam o túnel.
 *  - Estrelas são puxadas para o centro em espiral; um anel de runas gira na boca do vórtice.
 *  - No fim, o núcleo branco engole a tela e escurece para a troca de página.
 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, TEX = 128;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const smooth = n => { n = Math.max(0, Math.min(1, n)); return n * n * (3 - 2 * n); };
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const PALETTES = {
    archive:    ['#02040c', '#06102a', '#0b2550', '#124a86', '#1c86b8', '#43c9d8', '#a6f6f8', '#f0ffff'],
    mountain:   ['#04060e', '#0a1430', '#14285a', '#2a4c90', '#4c84c4', '#8cc4e8', '#d4f0fc', '#ffffff'],
    lab:        ['#020106', '#0a0618', '#170d34', '#2c1858', '#4c2c86', '#8458b8', '#d0a4e0', '#fff0dc'],
    glasshouse: ['#020806', '#061c14', '#0c3a28', '#176a46', '#36a466', '#86dc8c', '#d4f7b6', '#fbffec'],
  };
  const ACCENTS = {
    archive:    ['#1c1040', '#43288a', '#8a6ae0', '#d2c2ff'],
    mountain:   ['#0c2a34', '#1c6a68', '#5cc8a4', '#d0ffe4'],
    lab:        ['#2a1408', '#7a3a18', '#e08a3c', '#ffe0a0'],
    glasshouse: ['#2a0e24', '#6a2a58', '#c0609a', '#ffc6de'],
  };
  const RUNE = ['#a6f6f8', '#ffe9b0'], BLACK = [0, 0, 0];

  // Ruído de valor periódico 128×128 (filamentos de nebulosa), gerado uma vez.
  let tex = null;
  function makeTex() {
    tex = new Float32Array(TEX * TEX);
    const lattice = (s, x, y) => hash(((x % s + s) % s) * 157 + ((y % s + s) % s) * 311 + s * 7);
    const value = (s, x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0);
      const a = lattice(s, x0, y0), b = lattice(s, x0 + 1, y0), c = lattice(s, x0, y0 + 1), d = lattice(s, x0 + 1, y0 + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
    for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) {
      let v = 0, amp = .55, norm = 0;
      for (const s of [4, 8, 16, 32]) { v += value(s, x * s / TEX, y * s / TEX) * amp; norm += amp; amp *= .5; }
      tex[y * TEX + x] = Math.pow(Math.max(0, Math.min(1, (v / norm - .25) * 1.8)), 1.2);
    }
  }

  function play(host, opts = {}) {
    if (!tex) makeTex();
    const canvas = document.createElement('canvas');
    canvas.className = 'vortex-canvas';
    host.replaceChildren(canvas);
    const g = canvas.getContext('2d');
    const pal = (PALETTES[opts.palette] || PALETTES.archive).map(rgb), acc = (ACCENTS[opts.palette] || ACCENTS.archive).map(rgb);
    const dur = opts.duration || 1.9, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vw = host.clientWidth || innerWidth, vh = host.clientHeight || innerHeight;
    const P = Math.max(2, Math.round(Math.min(vh / 270, vw / 420)));
    const W = Math.ceil(vw / P), H = Math.ceil(vh / P);
    canvas.width = W; canvas.height = H;
    const img = g.createImageData(W, H), D = img.data;
    const cx = (opts.x ?? vw * .6) / P, cy = (opts.y ?? vh * .4) / P;
    const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.15;
    const U = new Uint16Array(W * H), V = new Float32Array(W * H), R = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, dx = x - cx, dy = (y - cy) * 1.18, r = Math.hypot(dx, dy) + .001;
      U[i] = Math.floor(((Math.atan2(dy, dx) / TAU) + 1) * TEX) % TEX;
      V[i] = Math.log(r) * TEX * .45; R[i] = r;
    }
    const stars = Array.from({ length: Math.round(W * H / 380) }, (_, i) => ({ a: hash(i) * TAU, off: hash(i + 77), speed: .35 + hash(i + 9) * .5, len: 2 + Math.floor(hash(i + 3) * 4) }));
    const t0 = performance.now();
    let raf = 0, done = false;
    function frame(now) {
      const t = reduced ? Math.min(dur, (now - t0) / 1000 * .6 + dur * .4) : (now - t0) / 1000, k = Math.min(1, t / dur);
      // Íris: abre rápido e passa do canto da tela; acelera o giro e a "queda" para dentro.
      const open = smooth(Math.min(1, t / (dur * .5)));
      const iris = maxR * open;
      const spin = t * (1.1 + t * 1.7), pull = t * (.8 + t * 1.5);
      const spinU = Math.floor(spin * TEX), pullV = Math.floor(pull * TEX * .7), wobT = Math.floor(t * 70);
      // Núcleo: começa como um ponto quente e, no fim, abre em clarão de raios irregulares (não um disco liso).
      const flare = smooth((k - .6) / .3), core = 2 + flare * maxR * .34;
      const dark = smooth((k - .88) / .12);                    // apaga em degraus da paleta, com pontilhado
      const depthR = maxR * (.22 + flare * .2), raySpin = Math.floor(spin * TEX * .25);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4, r = R[i], u = U[i];
        const edge = iris + (tex[(u * 3 + wobT) & 127] - .5) * 6;
        if (r > edge) { D[o + 3] = 0; continue; }
        const su = (u + spinU + Math.floor(V[i] * .85)) & 127, sv = (Math.floor(V[i]) - pullV) & 127;
        const val = tex[sv * TEX + su], fil = tex[((sv + 41) & 127) * TEX + ((su * 2 + 17) & 127)];
        // Raios de luz saindo do centro (girando devagar ao contrário do túnel)
        const ray = tex[64 * TEX + ((u * 3 - raySpin) & 127)], spike = ray * ray * ray;
        let lum = val * (.78 + flare * .3) + Math.exp(-r / depthR) * (.95 + ray * .35) - .12 + flare * .28;
        // Raios estrelados: finos, longos, cada vez mais fortes no clarão
        if (ray > .55) lum += (ray - .55) * (1.6 + flare * 3.2) * Math.exp(-r / (maxR * (.3 + flare * .9)));
        const rim = edge - r;
        if (rim < 1.6) lum = 1.15; else if (rim < 3.2) lum = Math.max(lum, .8);
        const coreEdge = core * (.45 + spike * 2.4) + (tex[(u * 5 + wobT * 2) & 127] - .5) * 4;
        const inCore = r < coreEdge;
        if (inCore) lum = coreEdge - r < 2.5 ? 1.02 : 1.2;
        else if (r < coreEdge + 2 + flare * 3) lum = Math.max(lum, .86);
        const b = BAYER[(y & 3) * 4 + (x & 3)];
        let c, idx;
        if (fil > .62 && lum > .2 && lum < .85 && !inCore) {
          idx = Math.max(0, Math.min(3, Math.floor((fil - .62) * 9 + lum * 2 + b - .5)));
          idx -= Math.floor(dark * 5 + b);
          c = idx < 0 ? pal[0] : acc[idx];
        } else {
          idx = Math.max(0, Math.min(7, Math.floor(Math.max(0, lum) * 7.2 + b - .3)));
          idx -= Math.floor(dark * 9 + b * .99);
          c = pal[Math.max(0, idx)];
          if (idx < 0 && dark > .6) c = BLACK;
        }
        D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      // Estrelas puxadas em espiral para o núcleo
      if (!reduced) for (const s of stars) {
        const q = (t * s.speed + s.off) % 1, rr = maxR * (1 - q) * (1 - q * .3);
        if (rr > iris - 3 || rr < core + 2) continue;
        const a = s.a + spin * .9 + q * 2.4;
        for (let j = 0; j < s.len; j++) {
          const r2 = rr + j * 1.6, a2 = a - j * .05;
          const px = Math.round(cx + Math.cos(a2) * r2), py = Math.round(cy + Math.sin(a2) * r2 / 1.18);
          g.globalAlpha = (1 - dark) * (1 - j / s.len) * (q < .1 ? q * 10 : 1) * (1 - flare * .7);
          g.fillStyle = j === 0 ? '#ffffff' : (opts.palette === 'glasshouse' ? '#d4f7b6' : '#a6f6f8');
          g.fillRect(px, py, 1, 1);
        }
      }
      // Anel de runas girando na boca do vórtice
      if (open < 1 || k < .55) {
        const rr = Math.min(iris * .82, maxR * .45), n = 18;
        for (let j = 0; j < n; j++) {
          const a = j / n * TAU - spin * .35, px = Math.round(cx + Math.cos(a) * rr), py = Math.round(cy + Math.sin(a) * rr / 1.18);
          g.globalAlpha = (1 - dark) * (.55 + .45 * Math.sin(t * 9 + j)) * (1 - smooth((k - .4) / .2));
          g.fillStyle = RUNE[j % 2];
          const shape = j % 3;
          if (shape === 0) { g.fillRect(px - 1, py, 3, 1); g.fillRect(px, py - 1, 1, 3); }
          else if (shape === 1) { g.fillRect(px - 1, py - 1, 1, 1); g.fillRect(px + 1, py - 1, 1, 1); g.fillRect(px, py, 1, 2); }
          else { g.fillRect(px - 1, py - 1, 3, 1); g.fillRect(px, py, 1, 1); g.fillRect(px - 1, py + 1, 3, 1); }
        }
      }
      g.globalAlpha = 1;
      if (t < dur + .4) raf = requestAnimationFrame(frame);
      else if (!done) { done = true; opts.onDone?.(); }
    }
    raf = requestAnimationFrame(frame);
    return { stop() { cancelAnimationFrame(raf); } };
  }
  root.AuroraPortalVortex = { play };
})(window);

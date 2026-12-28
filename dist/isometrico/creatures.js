/* Tela de pixels e utilidades de quadro (contorno, recorte, tinta) usadas por plantas, criaturas da Floresta e retratos. */
(function (root) {
  'use strict';
  const OUT = [26, 16, 38];
  const colors = new Map();
  function hex(value) {
    if (!colors.has(value)) colors.set(value, [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)));
    return colors.get(value);
  }
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

  /* ---------- Tela de pixels ---------- */
  function Canvas(w, h) {
    const px = new Array(w * h).fill(null);
    const inked = new Uint8Array(w * h);
    const api = {
      w, h, px,
      set(x, y, c, ink = false) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const i = y * w + x;
        px[i] = typeof c === 'string' ? hex(c) : c;
        inked[i] = ink;
      },
      get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : null; },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) api.set(x + i, y + j, c); },
      line(x0, y0, x1, y1, c, ink = false) {
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let e = dx + dy;
        for (;;) { api.set(x0, y0, c, ink); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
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
          for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) api.set(x, y, fill);
        }
      },
      // Contorno seletivo: escuro embaixo/à direita, levemente colorido em cima/à esquerda.
      outline() {
        const add = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (px[y * w + x]) continue;
          const adjacent = [[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
          // A linha pintada já fecha a forma. Preencha só os trechos sem contorno.
          if (adjacent.some(([a,b]) => a>=0 && a<w && b>=0 && b<h && inked[b*w+a])) continue;
          const n = adjacent.map(([a,b]) => api.get(a,b)).find(Boolean);
          if (!n) continue;
          const lit = api.get(x + 1, y) || api.get(x, y + 1);
          add.push([x, y, mixc(n, OUT, lit ? .49 : .66)]);
        }
        for (const [x, y, c] of add) px[y * w + x] = c;
      },
      canvas() {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(w, h); // lido por bounds(): fica na CPU
        px.forEach((p, i) => { if (!p) return; im.data.set([p[0], p[1], p[2], 255], i * 4); });
        g.putImageData(im, 0, 0);
        return c;
      },
    };
    return api;
  }
  // O contorno e os recortes de luz usam a mesma escala de pixels do Eco.
  function panel(c, pts, color, edge) {
    c.poly(pts, color);
    if (!edge) return;
    for (let i = 0; i < pts.length; i++) c.line(...pts[i], ...pts[(i + 1) % pts.length], edge, true);
  }
  function path(c, pts, color) {
    for (let i = 1; i < pts.length; i++) c.line(...pts[i - 1], ...pts[i], color);
  }
  function dots(c, positions, color) {
    positions.forEach(([x, y]) => c.set(x, y, color));
  }
  function frame(w, h, painter) {
    const c=Canvas(w,h);
    painter(c);
    c.outline();
    return c.canvas();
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
  const frames = new WeakMap();
  function bounds(img) {
    if (frames.has(img)) return frames.get(img);
    const {width,height}=img, data=img.getContext('2d').getImageData(0,0,width,height).data;
    let left=width, right=0, top=height, bottom=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if(!data[(y*width+x)*4+3])continue;
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const area=[left,top,right-left+1,bottom-top+1];
    frames.set(img,area);
    return area;
  }
  root.AuroraCreatures = { blit, bounds, pixels: { frame, panel, path, dots } };
})(window);

/* Introdução cinematográfica (motion comic em tela cheia) — roteiro em docs/INTRO-E-LOBBY.md.
 * Tudo é desenhado num único canvas: câmera, quadros, balões, onomatopeias, partículas e transição. */
(function (root) {
  'use strict';
  const S = root.KalandraAudio;
  const $ = id => document.getElementById(id);
  const PANEL = [[0, 0], [768, 0], [0, 512], [768, 512]];
  const PW = 768, PH = 512;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  const out = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

  let el, canvas, g, art, W = 0, H = 0, dpr = 1, raf = 0, last = 0, clock = 0, shotIndex = -1, shotStart = 0;
  let running = false, onReveal = null, onDone = null, shake = 0, particles = [], snapshot = null, blocks = null;
  let hold = 0, holding = false, holdKeys = new Set(), lastBlip = 0, typed = {};
  let grain, halftone;

  /* ---------- Desenho básico ---------- */
  function stage() {
    const s = Math.min(W / 1600, H / 900);
    return { s, x: (W - 1600 * s) / 2, y: (H - 900 * s) / 2 };
  }
  // Quadro em tela cheia com câmera: zoom, ponto de foco e inclinação.
  function panel(i, z, fx, fy, rot = 0, alpha = 1) {
    const [px, py] = PANEL[i];
    const zz = z * (1 + Math.abs(rot) * 1.3);
    const sc = Math.max(W / PW, H / PH) * zz;
    let tx = W / 2 - fx * PW * sc, ty = H / 2 - fy * PH * sc;
    tx = clamp(tx, W - PW * sc, 0); ty = clamp(ty, H - PH * sc, 0);
    const [sx, sy] = shakeOffset();
    g.save();
    g.globalAlpha = alpha;
    g.translate(W / 2 + sx, H / 2 + sy); g.rotate(rot); g.translate(-W / 2, -H / 2);
    g.drawImage(art, px, py, PW, PH, tx, ty, PW * sc, PH * sc);
    g.restore();
    return (x, y) => ({ x: tx + x * PW * sc + sx, y: ty + y * PH * sc + sy });
  }
  function shakeOffset() {
    if (!shake || reduced.matches) return [0, 0];
    const m = Math.min(W, H) * .022 * shake;
    return [(Math.random() * 2 - 1) * m, (Math.random() * 2 - 1) * m];
  }
  function fill(color, alpha = 1) { g.save(); g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore(); }
  function font(size) { return `${Math.round(size)}px Pixelify, monospace`; }
  function wrap(text, width) {
    const words = text.split(' '), lines = [];
    let line = '';
    for (const w of words) {
      const next = line ? line + ' ' + w : w;
      if (g.measureText(next).width > width && line) { lines.push(line); line = w; } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  // Texto digitado com "bip" a cada letra.
  function typing(key, text, t, cps = 26) {
    if (t <= 0) return '';
    const n = Math.min(text.length, Math.floor(t * cps));
    if (n > (typed[key] || 0)) {
      typed[key] = n;
      const ch = text[n - 1];
      if (ch && ch.trim() && clock - lastBlip > .045) { lastBlip = clock; S.blip?.(); }
      $('cine-text').textContent = text;
    }
    return text.slice(0, n);
  }
  // Balão de fala de quadrinho (normal ou de grito), com rabicho para quem fala.
  function balloon(key, text, t, at, anchor, opts = {}) {
    const st = stage(), s = st.s * (opts.scale || 1);
    const pop = out(t / .22);
    if (pop <= 0) return;
    const shown = typing(key, text, t - .15, opts.cps || 24);
    g.save();
    g.font = font(40 * s);
    const lines = wrap(text, 520 * s), lh = 46 * s;
    const w = Math.max(...lines.map(l => g.measureText(l).width)) + 64 * s, h = lines.length * lh + 44 * s;
    // o balão nunca sai da área visível entre as faixas pretas
    const bar = Math.max((H - W / 2.35) / 2, H * .085);
    const cx = clamp(at.x, w * .66 + 12, W - w * .66 - 12), cy = clamp(at.y, bar + h * .8, H - bar - h * .8);
    g.translate(cx, cy); g.scale(.6 + .4 * pop, .6 + .4 * pop); g.rotate(opts.tilt || 0);
    g.globalAlpha = opts.alpha ?? 1;
    const ink = '#120d16';
    g.lineJoin = 'round';
    // rabicho
    const ax = anchor.x - cx, ay = anchor.y - cy;
    g.beginPath(); g.moveTo(-w * .12, h * .3); g.lineTo(ax * .9, ay * .9); g.lineTo(w * .1, h * .3); g.closePath();
    g.fillStyle = '#fffdf3'; g.strokeStyle = ink; g.lineWidth = 7 * s; g.stroke(); g.fill();
    g.beginPath();
    if (opts.shout) {
      const spikes = 18;
      for (let i = 0; i <= spikes * 2; i++) {
        const a = Math.PI * i / spikes, r = i % 2 ? 1 : 1.24 + rnd(i) * .12;
        g.lineTo(Math.cos(a) * w * .62 * r, Math.sin(a) * h * .72 * r);
      }
    } else g.ellipse(0, 0, w * .62, h * .7, 0, 0, Math.PI * 2);
    g.closePath();
    g.lineWidth = 7 * s; g.stroke();
    g.fillStyle = opts.shout ? '#fff6c9' : '#fffdf3'; g.fill();
    g.fillStyle = ink; g.textAlign = 'left'; g.textBaseline = 'middle';
    let left = shown.length;
    lines.forEach((l, i) => {
      const part = l.slice(0, Math.max(0, left)); left -= l.length + 1;
      const lw = g.measureText(l).width;
      g.fillText(part, -lw / 2, (i - (lines.length - 1) / 2) * lh + 2 * s);
    });
    g.restore();
  }
  // Recordatório de narração (caixa amarela inclinada, canto da tela).
  function caption(key, text, t, place = 'top') {
    if (t <= 0) return;
    const st = stage(), s = st.s, k = out(t / .35);
    const shown = typing(key, text, t - .2, 30);
    g.save();
    g.font = font(36 * s);
    const w = g.measureText(text).width + 56 * s, h = 70 * s;
    const x = st.x + 70 * s - (1 - k) * 60 * s, y = place === 'top' ? Math.max(st.y, H * .1) + 30 * s : Math.min(st.y + 900 * s, H * .9) - 100 * s;
    g.globalAlpha = k;
    g.translate(x, y); g.transform(1, 0, -.12, 1, 0, 0);
    g.fillStyle = '#120d16'; g.fillRect(6 * s, 6 * s, w, h);
    g.fillStyle = '#f2cf88'; g.fillRect(0, 0, w, h);
    g.lineWidth = 4 * s; g.strokeStyle = '#120d16'; g.strokeRect(0, 0, w, h);
    g.fillStyle = '#21151c'; g.textBaseline = 'middle';
    g.fillText(shown, 28 * s, h / 2 + 2 * s);
    g.restore();
  }
  // Onomatopeia: letras grandes com contorno grosso e "pancada" de entrada.
  function sfx(text, t, x, y, size, opts = {}) {
    if (t <= 0) return;
    const st = stage(), s = st.s * size;
    const k = out(t / .28), fade = opts.life ? 1 - ease((t - opts.life) / .5) : 1;
    if (fade <= 0) return;
    g.save();
    g.translate(x, y); g.rotate(opts.rot ?? -.12);
    const sc = lerp(2.4, 1, k) * (opts.scale || 1);
    g.scale(sc, sc);
    g.globalAlpha = Math.min(1, k * 1.5) * fade;
    g.font = font(130 * s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 26 * s; g.strokeStyle = '#120d16'; g.strokeText(text, 8 * s, 10 * s);
    g.lineWidth = 20 * s; g.strokeStyle = opts.edge || '#7a2b3b'; g.strokeText(text, 0, 0);
    const grad = g.createLinearGradient(0, -60 * s, 0, 60 * s);
    grad.addColorStop(0, opts.top || '#fff7d6'); grad.addColorStop(1, opts.bottom || '#ffb347');
    g.fillStyle = grad; g.fillText(text, 0, 0);
    g.restore();
  }
  function speedLines(cx, cy, alpha, count = 46, inner = .2) {
    g.save(); g.globalAlpha = alpha; g.fillStyle = '#fffbe6';
    const R = Math.hypot(W, H);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rnd(i + Math.floor(clock * 12)) * .08;
      const w = .006 + rnd(i * 3) * .012, r0 = R * (inner + rnd(i * 7) * .2);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
      g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
      g.fill();
    }
    g.restore();
  }
  function glow(x, y, r, color, alpha) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
    g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  function vignette(strength = .75) {
    const grad = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .6);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, `rgba(3,4,12,${strength})`);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
  }
  function filmGrain() {
    if (reduced.matches) return;
    g.save(); g.globalAlpha = .06; g.globalCompositeOperation = 'overlay';
    const ox = Math.floor(Math.random() * 128), oy = Math.floor(Math.random() * 128);
    g.fillStyle = g.createPattern(grain, 'repeat');
    g.translate(-ox, -oy); g.fillRect(0, 0, W + 128, H + 128);
    g.restore();
  }
  function letterbox(k = 1) {
    const bar = Math.max(0, (H - W / 2.35) / 2, H * .085) * k;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
  }
  function makeTextures() {
    grain = document.createElement('canvas'); grain.width = grain.height = 128;
    const q = grain.getContext('2d'), d = q.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    q.putImageData(d, 0, 0);
    halftone = document.createElement('canvas'); halftone.width = halftone.height = 10;
    const h = halftone.getContext('2d'); h.fillStyle = '#0b0a1a'; h.beginPath(); h.arc(5, 5, 2.2, 0, Math.PI * 2); h.fill();
  }

  /* ---------- Partículas ---------- */
  function emit(p) { particles.push({ age: 0, ...p }); }
  function stepParticles(dt) {
    for (const p of particles) {
      p.age += dt;
      if (p.vortex) {
        const dx = p.vortex.x - p.x, dy = p.vortex.y - p.y, d = Math.hypot(dx, dy) || 1;
        const pull = 900 * (1 + p.age), swirl = 520;
        p.vx += (dx / d * pull - dy / d * swirl) * dt; p.vy += (dy / d * pull + dx / d * swirl) * dt;
        p.vx *= .965; p.vy *= .965;
        if (d < 30) p.age = p.life;
      }
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.spin || 0) * dt;
    }
    particles = particles.filter(p => p.age < p.life);
  }
  function drawParticles() {
    for (const p of particles) {
      const k = p.age / p.life, a = p.fade === false ? 1 : 1 - k;
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot || 0); g.globalAlpha = Math.max(0, a);
      const s = p.size * (p.shrink ? 1 - k * .8 : 1);
      if (p.kind === 'paper') {
        g.fillStyle = '#f4f1e6'; g.fillRect(-s / 2, -s * .65, s, s * 1.3);
        g.fillStyle = '#9fb0d0'; for (let i = 0; i < 4; i++) g.fillRect(-s * .38, -s * .4 + i * s * .25, s * .76, Math.max(1, s * .06));
      } else if (p.kind === 'pencil') {
        g.fillStyle = '#f3c945'; g.fillRect(-s * .1, -s * .7, s * .2, s * 1.2);
        g.fillStyle = '#e9a0a0'; g.fillRect(-s * .1, -s * .75, s * .2, s * .12);
        g.fillStyle = '#333'; g.fillRect(-s * .05, s * .5, s * .1, s * .14);
      } else if (p.kind === 'dust') {
        g.fillStyle = p.color || '#cfd2c8'; g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 2); g.fill();
      } else if (p.kind === 'spark') {
        g.globalCompositeOperation = 'lighter'; g.fillStyle = p.color || '#bff8ff'; g.fillRect(-s / 2, -s / 2, s, s);
      } else if (p.kind === 'streak') {
        g.fillStyle = p.color || '#dff9ff'; g.fillRect(-s * 6, -1, s * 12, 2);
      } else if (p.kind === 'zzz') {
        g.font = font(p.size); g.fillStyle = '#dfe9ff'; g.strokeStyle = '#1a2447'; g.lineWidth = p.size * .18;
        g.strokeText('z', 0, 0); g.fillText('z', 0, 0);
      }
      g.restore();
    }
  }

  /* ---------- Roteiro ---------- */
  const SHOTS = [
    { id: 'open', dur: 3, enter() { S.beat('night'); }, draw(t) {
      fill('#000');
      const st = stage(), s = st.s, a = ease(t / .6) * (1 - ease((t - 2.3) / .6));
      g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = '#e9dcc0';
      g.font = font(30 * s); g.fillText(typing('o1', 'TERRA · 00h47', t - .3, 18), W / 2, H / 2 - 20 * s);
      g.fillStyle = '#7f8aa3'; g.font = font(22 * s); g.fillText(typing('o2', 'uma noite como qualquer outra', t - 1.2, 30), W / 2, H / 2 + 30 * s);
      g.restore();
    } },
    { id: 'night', dur: 6.6, draw(t, dt) {
      const k = t / 6.6, at = panel(0, lerp(1.06, 1.3, ease(k)), .6, .45);
      // só a lua ilumina: o quarto esfria e um facho entra pela janela
      g.save(); g.globalCompositeOperation = 'multiply'; fill('#3a4b8c', .55); g.restore();
      const win = at(.68, .12);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16 + Math.sin(t * 1.3) * .03;
      const beam = g.createLinearGradient(win.x, win.y, win.x - W * .25, win.y + H * .9);
      beam.addColorStop(0, '#cfe4ff'); beam.addColorStop(1, 'transparent');
      g.fillStyle = beam; g.beginPath(); g.moveTo(win.x - W * .1, win.y - H * .1); g.lineTo(win.x + W * .14, win.y - H * .1);
      g.lineTo(win.x - W * .05, H * 1.1); g.lineTo(win.x - W * .5, H * 1.1); g.fill(); g.restore();
      if (Math.random() < dt * 5) emit({ kind: 'dust', color: '#e7f1ff', x: win.x - W * (.05 + Math.random() * .25), y: win.y + H * Math.random() * .6, vx: 8, vy: 10, size: 1.6, life: 3 });
      const head = at(.6, .36);
      if (Math.random() < dt * 1.1 && t > .8) emit({ kind: 'zzz', x: head.x + 20, y: head.y - 10, vx: 18, vy: -34, size: 22 + Math.random() * 14, life: 2.4, spin: .3 });
      fill('#000', 1 - ease(t / 1.2));
      caption('c1', 'Aurora dormia. Amanhã tinha prova.', t - 1.4);
    } },
    { id: 'crack', dur: 6.4, enter() { S.beat('crack'); shake = 1; }, draw(t) {
      shake = Math.max(0, 1 - t / .7) + (t > 1 ? .08 + .1 * ease((t - 1) / 5) : 0);
      const base = panel(1, lerp(1.08, 1.18, t / 6.4), .62, .4);
      const rift = base(.82, .3), face = base(.69, .37);
      glow(rift.x, rift.y, Math.min(W, H) * lerp(.25, .7, ease(t / 5)), '#9ff6ff', .45 + Math.sin(t * 22) * .12);
      speedLines(rift.x, rift.y, Math.max(0, .85 - t * .5));
      // página de quadrinho: o close no rosto entra pela direita
      if (t > 1.3) {
        const st = stage(), s = st.s, k = out((t - 1.3) / .45);
        const x0 = st.x + lerp(1700, 1010, k) * s, y0 = st.y + 120 * s, w = 520 * s, h = 380 * s, sl = 60 * s;
        const poly = [[x0 + sl, y0], [x0 + w + sl, y0 + 20 * s], [x0 + w, y0 + h], [x0, y0 + h - 16 * s]];
        g.save(); g.beginPath(); poly.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
        g.fillStyle = '#fffdf3'; g.shadowColor = '#000a'; g.shadowBlur = 30 * s; g.fill(); g.shadowBlur = 0;
        g.lineWidth = 6 * s; g.strokeStyle = '#120d16'; g.stroke();
        g.beginPath(); const inset = 12 * s;
        g.moveTo(poly[0][0] + inset, poly[0][1] + inset); g.lineTo(poly[1][0] - inset, poly[1][1] + inset);
        g.lineTo(poly[2][0] - inset, poly[2][1] - inset); g.lineTo(poly[3][0] + inset, poly[3][1] - inset); g.closePath(); g.clip();
        const [px, py] = PANEL[1], zs = 3.1 * w / PW;
        g.drawImage(art, px, py, PW, PH, x0 + w / 2 - .585 * PW * zs, y0 + h / 2 - .3 * PH * zs, PW * zs, PH * zs);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = .25 + Math.sin(t * 30) * .08; g.fillStyle = '#7ff0ff'; g.fillRect(x0, y0, w + sl, h);
        g.restore();
        balloon('b2', 'Q-que luz é essa?!', t - 2.1, { x: x0 - 40 * s, y: y0 + h + 70 * s }, { x: x0 + 80 * s, y: y0 + h - 60 * s }, { tilt: -.04 });
      }
      fill('#fffef2', 1 - ease(t / .7));
      sfx('KRA-BUUUM!', t - .05, W * .34, H * .3, 1, { life: 2.6 });
    } },
    { id: 'rift', dur: 6.6, enter() { S.beat('rift'); }, draw(t, dt) {
      shake = .15 + ease(t / 6) * .55;
      const rot = reduced.matches ? 0 : -ease(t / 6.6) * .07;
      const at = panel(2, lerp(1.08, 1.4, ease(t / 6.6)), .74, .45, rot);
      const v = at(.85, .48), R = Math.min(W, H);
      // vórtice: braços em espiral girando sobre a fenda
      g.save(); g.globalCompositeOperation = 'lighter';
      const grow = lerp(.35, .75, ease(t / 5));
      for (let arm = 0; arm < 5; arm++) {
        g.beginPath();
        for (let i = 0; i < 70; i++) {
          const k = i / 70, a = arm * Math.PI * 2 / 5 + k * 5.5 - t * 4.2, r = R * grow * (1 - k) * .9;
          g.lineTo(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r * .9);
        }
        g.strokeStyle = arm % 2 ? 'rgba(130,240,255,.35)' : 'rgba(220,255,255,.28)'; g.lineWidth = R * .02; g.stroke();
      }
      g.restore();
      glow(v.x, v.y, R * grow * .7, '#ffffff', .8);
      if (Math.random() < dt * 9 && t < 5.2) {
        const kinds = ['paper', 'paper', 'paper', 'pencil'], side = Math.random();
        emit({ kind: kinds[Math.floor(Math.random() * 4)], x: W * Math.random() * .6, y: side < .5 ? H * (1.05) : H * Math.random(), vx: 60, vy: -80,
          size: 18 + Math.random() * 16, spin: (Math.random() - .5) * 14, life: 3, vortex: v, fade: false, shrink: true });
      }
      if (Math.random() < dt * 30) emit({ kind: 'streak', x: -40, y: H * Math.random(), vx: W * 1.6, vy: (v.y - H / 2) * .3, size: 6 + Math.random() * 14, life: .9, color: '#e6fbff' });
      const head = at(.69, .2);
      const leave = ease((t - 2.2) / 2.2);
      balloon('b3', 'AAAAAH—!', t - .9, { x: lerp(head.x - W * .27, v.x, leave), y: lerp(head.y + H * .06, v.y, leave) }, head,
        { shout: true, scale: lerp(1.25, .15, leave), tilt: lerp(-.1, .6, leave), alpha: 1 - ease((t - 3.9) / .5), cps: 40 });
      // tudo é engolido pela luz
      const white = ease((t - 5.3) / 1.1);
      if (white > 0) { glow(v.x, v.y, R * lerp(.6, 3, white), '#ffffff', 1); fill('#ffffff', white); if (white > .4) particles = particles.filter(p => p.kind === 'streak'); }
    } },
    { id: 'fall', dur: 3.4, enter() { S.beat('arrival'); }, draw(t, dt) {
      shake = .12;
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#060a18'); sky.addColorStop(.65, '#13243d'); sky.addColorStop(1, '#2a4562');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      // estrelas riscando para cima: sensação de queda
      g.fillStyle = '#9dbcd0';
      for (let i = 0; i < 70; i++) {
        const x = rnd(i) * W, speed = 120 + rnd(i + 9) * 500, y = ((rnd(i + 3) * H - t * speed) % H + H) % H, len = 2 + speed * .02;
        g.globalAlpha = .35 + rnd(i + 5) * .6; g.fillRect(x, y, 2, len);
      }
      g.globalAlpha = 1;
      const R = Math.min(W, H);
      for (const [x, y, r] of [[.76, .2, .07], [.86, .33, .03]]) {
        g.fillStyle = '#a9c7cf'; g.beginPath(); g.arc(W * x, H * y + t * 40, R * r, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#0a1224'; g.beginPath(); g.arc(W * x - R * r * .35, H * y + t * 40 - R * r * .2, R * r * .92, 0, Math.PI * 2); g.fill();
      }
      // Aurora: um risco de luz caindo
      const y = lerp(-.2, 1.1, ease(t / 3)) * H, x = W * .48 + Math.sin(t * 3) * W * .01;
      const tail = g.createLinearGradient(x, y - H * .45, x, y);
      tail.addColorStop(0, 'rgba(160,240,255,0)'); tail.addColorStop(1, 'rgba(235,255,255,.95)');
      g.fillStyle = tail; g.fillRect(x - R * .012, y - H * .45, R * .024, H * .45);
      glow(x, y, R * .12, '#dffcff', 1);
      if (Math.random() < dt * 60) emit({ kind: 'spark', x: x + (Math.random() - .5) * 20, y, vx: (Math.random() - .5) * 120, vy: -200, size: 4, life: .7 });
      fill('#ffffff', 1 - ease(t / .8));
      caption('c4', 'Kalandra.', t - 1, 'bottom');
    } },
    { id: 'land', dur: 6.6, enter() {
      S.thump(); shake = 1.2;
      for (let i = 0; i < 26; i++) emit({ kind: 'dust', x: W * (.32 + Math.random() * .2), y: H * .9, vx: (Math.random() - .5) * 700, vy: -80 - Math.random() * 200, gravity: 260, size: 6 + Math.random() * 12, life: 1.4 + Math.random() });
    }, draw(t) {
      shake = Math.max(0, 1.2 - t * 2.4);
      // depois do susto, Aurora olha ao redor: a câmera vai para os lados
      const look = t < 3.2 ? .4 : t < 4.4 ? lerp(.4, .25, ease((t - 3.2) / .8)) : lerp(.25, .62, ease((t - 4.4) / 1.4));
      const at = panel(3, lerp(1.35, 1.12, out(t / 1.6)), look, .58);
      fill('#ffffff', 1 - ease(t / .35));
      sfx('TUM.', t, W * .62, H * .55, 1, { rot: .08, life: 1.6, top: '#ffffff', bottom: '#d8c6a0', edge: '#3b2f3f' });
      const head = at(.3, .47);
      if (t < 3.1) balloon('b5', 'Ai…', t - 1.4, { x: head.x - W * .17, y: head.y - H * .04 }, head);
      else balloon('b6', 'Onde… eu tô?', t - 3.2, { x: head.x - W * .2, y: head.y - H * .06 }, head);
    } },
  ];
  const START = []; { let acc = 0; for (const s of SHOTS) { START.push(acc); acc += s.dur; } }
  const TOTAL = SHOTS.reduce((n, s) => n + s.dur, 0);

  /* ---------- Saída: o quadro se quebra em blocos de pixels e revela o Pátio ---------- */
  function shatter() {
    if (blocks) return;
    snapshot = document.createElement('canvas'); snapshot.width = canvas.width; snapshot.height = canvas.height;
    snapshot.getContext('2d').drawImage(canvas, 0, 0);
    const size = Math.ceil(Math.max(W, H) / 32);
    blocks = [];
    for (let y = 0; y < H; y += size) for (let x = 0; x < W; x += size) {
      const d = Math.hypot(x / W - .45, y / H - .7);
      blocks.push({ x, y, size, delay: d * .55 + rnd(x * 7 + y) * .35, vx: (x / W - .5) * 300 + (Math.random() - .5) * 120, vy: -120 - Math.random() * 160, rot: (Math.random() - .5) * 4 });
    }
    shotIndex = SHOTS.length; shotStart = clock;
    S.stopScene(.6);
    onReveal?.();
  }
  function drawShatter(t) {
    g.clearRect(0, 0, W, H);
    const sw = snapshot.width / W;
    let alive = false;
    for (const b of blocks) {
      const k = t - b.delay;
      if (k < 0) { g.drawImage(snapshot, b.x * sw, b.y * sw, b.size * sw, b.size * sw, b.x, b.y, b.size + 1, b.size + 1); alive = true; continue; }
      const a = 1 - k / .9;
      if (a <= 0) continue;
      alive = true;
      g.save(); g.globalAlpha = a;
      g.translate(b.x + b.size / 2 + b.vx * k, b.y + b.size / 2 + b.vy * k + 900 * k * k); g.rotate(b.rot * k); g.scale(1 - k * .5, 1 - k * .5);
      g.drawImage(snapshot, b.x * sw, b.y * sw, b.size * sw, b.size * sw, -b.size / 2, -b.size / 2, b.size, b.size);
      g.restore();
    }
    letterbox(1 - ease(t / .8));
    if (!alive && t > 1) finish();
  }

  /* ---------- Laço principal ---------- */
  function goto(i) {
    if (i >= SHOTS.length) { shatter(); return; }
    shotIndex = i; shotStart = clock; particles = []; typed = {};
    S.prologueCue(SHOTS[i].id);
    SHOTS[i].enter?.();
  }
  let padSkip = false;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    if (holding || holdKeys.size || padSkip) { hold += dt; if (hold > .9 && !blocks) shatter(); } else hold = Math.max(0, hold - dt * 3);
    updateSkip();
    if (blocks) { drawShatter(clock - shotStart); raf = requestAnimationFrame(frame); return; }
    let t = clock - shotStart;
    if (t >= SHOTS[shotIndex].dur) { goto(shotIndex + 1); t = 0; if (blocks) { raf = requestAnimationFrame(frame); return; } }
    g.save();
    g.imageSmoothingEnabled = false;
    fill('#000');
    SHOTS[shotIndex].draw(t, dt);
    stepParticles(dt); drawParticles();
    vignette(); filmGrain(); letterbox();
    g.restore();
    raf = requestAnimationFrame(frame);
  }
  function resize() {
    dpr = Math.min(2, root.devicePixelRatio || 1);
    W = el.clientWidth; H = el.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function updateSkip() {
    const ring = $('cine-skip');
    ring.style.setProperty('--hold', Math.min(1, hold / .9));
    ring.classList.toggle('is-holding', hold > .05);
    ring.classList.toggle('is-idle', clock - lastInput > 3.5 && hold <= .05);
  }
  let lastInput = 0;
  function advance() { lastInput = clock; if (!blocks && shotIndex < SHOTS.length) goto(shotIndex + 1); }
  function finish() {
    running = false; padSkip = false; cancelAnimationFrame(raf);
    el.hidden = true; blocks = snapshot = null; particles = [];
    removeEventListener('resize', resize);
    onDone?.();
  }
  /* Entrada: toque/clique curto avança; segurar (toque, Espaço, Enter ou Esc) pula tudo. */
  let pressAt = 0;
  function bind() {
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; holding = true; pressAt = clock; lastInput = clock; });
    const release = e => { if (!holding) return; holding = false; if (clock - pressAt < .3 && !e.target.closest?.('button')) advance(); };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', () => { holding = false; });
    addEventListener('keydown', e => {
      if (!running || e.altKey || e.ctrlKey || e.metaKey) return;
      if (['Space', 'Enter', 'Escape', 'NumpadEnter'].includes(e.code)) {
        e.preventDefault(); lastInput = clock;
        if (!e.repeat) { holdKeys.add(e.code); pressAt = clock; }
      } else if (e.code === 'ArrowRight' && !e.repeat) { e.preventDefault(); advance(); }
    });
    addEventListener('keyup', e => {
      if (!holdKeys.has(e.code)) return;
      holdKeys.delete(e.code);
      if (running && clock - pressAt < .3) advance();
    });
    $('cine-sound').onclick = () => { S.setEnabled(!S.enabled); S.unlock(); syncSound(); };
  }
  function syncSound() {
    const b = $('cine-sound');
    b.setAttribute('aria-pressed', S.enabled);
    b.setAttribute('aria-label', S.enabled ? 'Som ligado' : 'Som desligado');
    b.classList.toggle('is-off', !S.enabled);
  }
  let bound = false, ready = null;
  function load() {
    if (ready) return ready;
    art = new Image();
    art.src = 'kalandra/assets/prologo.png';
    ready = Promise.all([art.decode().catch(() => new Promise(r => { art.onload = r; })), document.fonts?.load('40px Pixelify').catch(() => {})]);
    return ready;
  }
  async function play(opts = {}) {
    el = $('intro-cine'); canvas = $('cine'); g = canvas.getContext('2d');
    if (!grain) makeTextures();
    if (!bound) { bind(); bound = true; }
    onReveal = opts.onReveal; onDone = opts.onDone;
    el.hidden = false;
    resize(); addEventListener('resize', resize);
    fill('#000');
    syncSound();
    S.unlock();
    await load();
    clock = 0; hold = 0; holding = false; holdKeys.clear(); blocks = snapshot = null; lastInput = 0;
    running = true; last = performance.now();
    goto(0);
    raf = requestAnimationFrame(frame);
  }
  function skip() { if (running && !blocks) shatter(); }
  function gamepad(next, skipHeld) {
    if (!running) return;
    if (next) advance();
    padSkip = skipHeld;
    const hint = $('cine-skip').querySelector('.cine-hint');
    const lbl = root.AuroraGamepad?.label ? root.AuroraGamepad.label('b') : 'B';
    const label = root.AuroraGamepad?.active ? `Segure ${lbl} para pular` : 'Segure para pular';
    if (hint.textContent !== label) hint.textContent = label;
  }
  root.KalandraIntro = { play, skip, load, gamepad, get running() { return running; }, TOTAL };
})(window);

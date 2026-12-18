/*
 * HUD "cartoon dos anos 30": desenhado numa camada própria em alta resolução (sem o
 * quadriculado do pixel art). Contorno grosso, cores chapadas com sombreado e brilho,
 * e tudo "ferve" (treme a 12 quadros/s) e reage às ações.
 *  - Corações redondos com quartos (estilo aventura clássica), cacos ao perder pedaços.
 *  - Quatro cartas de energia da Alvorada.
 *  - Barra de ações no centro inferior (PC), com contador de tônicos e anel de energia.
 * Desenho original do projeto.
 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const INK = '#120a16';
  const HP_PER_HEART = 20;
  const S = { world: null, hp: null, energy: null, shake: 0, heal: 0, last: 0, hearts: [], cards: [], bits: [], pop: {}, tonics: null };
  const jit = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const J = (a, b, amp) => (jit(a, b) - 0.5) * 2 * amp;

  // ---------- Formas ----------
  function heartPath(g, s) {
    g.beginPath();
    g.moveTo(0, -0.42 * s);
    g.bezierCurveTo(-0.18 * s, -1.02 * s, -1.08 * s, -1.0 * s, -1.04 * s, -0.3 * s);
    g.bezierCurveTo(-1.0 * s, 0.22 * s, -0.5 * s, 0.6 * s, 0, 0.98 * s);
    g.bezierCurveTo(0.5 * s, 0.6 * s, 1.0 * s, 0.22 * s, 1.04 * s, -0.3 * s);
    g.bezierCurveTo(1.08 * s, -1.0 * s, 0.18 * s, -1.02 * s, 0, -0.42 * s);
    g.closePath();
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function starPath(g, r, inner = 0.48, n = 5) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r * inner : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath();
  }
  // Preenche + contorno grosso arredondado.
  function inked(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
  function label(g, str, x, y, size, color, align = 'center') {
    g.font = `${Math.round(size)}px Pixelify, "Trebuchet MS", sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * 0.32); g.strokeStyle = INK; g.strokeText(str, x, y);
    g.fillStyle = color; g.fillText(str, x, y);
  }

  // ---------- Coração ----------
  function drawHeart(g, x, y, s, fill, flash, lw) {
    g.save(); g.translate(x, y);
    // sombra
    g.save(); g.translate(s * 0.12, s * 0.16); heartPath(g, s); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); g.restore();
    heartPath(g, s); g.fillStyle = '#3d2434'; g.fill();
    // interior vazio com leve sombreado
    g.save(); heartPath(g, s); g.clip();
    g.fillStyle = '#2a1824'; g.beginPath(); g.arc(s * 0.3, s * 0.5, s * 0.9, 0, TAU); g.fill();
    if (fill > 0) {
      // quartos como fatias de torta, a partir do topo, no sentido horário
      g.beginPath(); g.moveTo(0, -s * 0.05); g.arc(0, -s * 0.05, s * 2, -Math.PI / 2, -Math.PI / 2 + (fill / 4) * TAU); g.closePath(); g.clip();
      g.fillStyle = flash ? '#ffffff' : '#ec3442'; g.fillRect(-s * 2, -s * 2, s * 4, s * 4);
      if (!flash) {
        g.fillStyle = '#b81d35'; g.beginPath(); g.ellipse(s * 0.45, s * 0.55, s * 0.95, s * 0.75, -0.4, 0, TAU); g.fill();
        g.fillStyle = '#ff6a6a'; g.beginPath(); g.ellipse(-s * 0.45, -s * 0.35, s * 0.42, s * 0.3, -0.5, 0, TAU); g.fill();
      }
    }
    g.restore();
    // brilho (só se houver vida no quarto de cima)
    if (fill > 0 && !flash) {
      g.fillStyle = '#fff6ee';
      g.beginPath(); g.ellipse(-s * 0.55, -s * 0.48, s * 0.2, s * 0.12, -0.6, 0, TAU); g.fill();
      g.beginPath(); g.arc(-s * 0.28, -s * 0.62, s * 0.06, 0, TAU); g.fill();
    }
    heartPath(g, s); g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.restore();
  }

  // ---------- Ícones das ações ----------
  const ICONS = {
    jump(g,s,lw) {
      const path = color=>{
        g.beginPath();g.moveTo(-s*.55,s*.58);g.lineTo(s*.55,s*.58);
        g.moveTo(0,s*.24);g.lineTo(0,-s*.6);g.moveTo(-s*.4,-s*.2);g.lineTo(0,-s*.6);g.lineTo(s*.4,-s*.2);
        g.strokeStyle=color;g.stroke();
      };
      g.lineWidth=lw*1.7;path('#211829');g.lineWidth=lw;path('#72b5b3');
    },
    whirlwind(g,s,lw) {
      g.lineCap='round';g.lineJoin='round';
      for(const [w,c]of [[.38,INK],[.22,'#e45624'],[.075,'#ffbf35']]){
        g.strokeStyle=c;g.lineWidth=s*w;g.beginPath();
        for(let i=0;i<=60;i++){
          const a=i*.162-1.1,r=s*(.09+i*.0124);
          g.lineTo(Math.cos(a)*r,Math.sin(a)*r);
        }
        g.stroke();
      }
    },
    frost(g,s,lw) {
      g.lineCap='round';g.lineJoin='round';
      for(const [w,c]of [[.27,INK],[.145,'#279bd0'],[.05,'#cbffff']]){
        g.strokeStyle=c;g.lineWidth=s*w;
        for(let n=0;n<6;n++){
          g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*.87);
          g.moveTo(-s*.22,-s*.7);g.lineTo(0,-s*.48);g.lineTo(s*.22,-s*.7);g.stroke();
        }
      }
    },
    sword(g, s, lw, t) {
      g.rotate(-Math.PI / 4);
      // lâmina
      g.beginPath(); g.moveTo(-s * 0.16, s * 0.25); g.lineTo(-s * 0.16, -s * 0.72); g.lineTo(0, -s * 0.98); g.lineTo(s * 0.16, -s * 0.72); g.lineTo(s * 0.16, s * 0.25); g.closePath();
      inked(g, '#e9eef4', lw);
      g.fillStyle = '#a9b4c2'; g.beginPath(); g.moveTo(s * 0.02, s * 0.22); g.lineTo(s * 0.02, -s * 0.74); g.lineTo(s * 0.12, -s * 0.7); g.lineTo(s * 0.12, s * 0.22); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(-s * 0.1, -s * 0.66, s * 0.05, s * 0.6);
      // guarda, cabo e pomo
      roundRect(g, -s * 0.46, s * 0.22, s * 0.92, s * 0.18, s * 0.08); inked(g, '#f0b440', lw);
      roundRect(g, -s * 0.1, s * 0.4, s * 0.2, s * 0.4, s * 0.05); inked(g, '#7a4426', lw);
      g.beginPath(); g.arc(0, s * 0.88, s * 0.14, 0, TAU); inked(g, '#f0b440', lw);
      g.fillStyle = '#fff1b0'; g.beginPath(); g.arc(-s * 0.04, s * 0.84, s * 0.04, 0, TAU); g.fill();
    },
    roll(g, s, lw, t) {
      g.rotate(t * 0.8);
      g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, s * 0.62, -Math.PI * 0.15, Math.PI * 1.35); g.lineWidth = s * 0.34 + lw * 2; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(0, 0, s * 0.62, -Math.PI * 0.15, Math.PI * 1.35); g.lineWidth = s * 0.34; g.strokeStyle = '#5ab8ff'; g.stroke();
      g.beginPath(); g.arc(0, 0, s * 0.68, Math.PI * 0.1, Math.PI * 1.1); g.lineWidth = s * 0.08; g.strokeStyle = '#c4ecff'; g.stroke();
      // ponta da seta
      const a = -Math.PI * 0.15, px = Math.cos(a) * s * 0.62, py = Math.sin(a) * s * 0.62;
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2);
      g.beginPath(); g.moveTo(-s * 0.36, s * 0.08); g.lineTo(0, -s * 0.38); g.lineTo(s * 0.36, s * 0.08); g.closePath(); inked(g, '#5ab8ff', lw);
      g.restore();
    },
    shield(g, s, lw) {
      const p = () => { g.beginPath(); g.moveTo(0, -s * 0.85); g.quadraticCurveTo(s * 0.45, -s * 0.62, s * 0.78, -s * 0.66); g.quadraticCurveTo(s * 0.82, s * 0.35, 0, s * 0.92); g.quadraticCurveTo(-s * 0.82, s * 0.35, -s * 0.78, -s * 0.66); g.quadraticCurveTo(-s * 0.45, -s * 0.62, 0, -s * 0.85); g.closePath(); };
      p(); inked(g, '#c7d0da', lw);
      g.save(); p(); g.clip();
      g.scale(0.78, 0.78); p(); g.fillStyle = '#3f86dc'; g.fill();
      g.fillStyle = '#78b4f2'; g.fillRect(-s, -s, s, s * 2);
      g.restore();
      g.save(); g.translate(0, -s * 0.02); starPath(g, s * 0.3, 0.45); inked(g, '#ffd24a', lw * 0.7); g.restore();
    },
    potion(g, s, lw, t) {
      // gargalo e rolha
      roundRect(g, -s * 0.2, -s * 0.78, s * 0.4, s * 0.36, s * 0.06); inked(g, '#cfe6ee', lw);
      roundRect(g, -s * 0.24, -s * 0.98, s * 0.48, s * 0.24, s * 0.08); inked(g, '#a86a3a', lw);
      // bojo
      g.beginPath(); g.arc(0, s * 0.18, s * 0.62, 0, TAU); g.fillStyle = '#d8eef4'; g.fill();
      g.save(); g.beginPath(); g.arc(0, s * 0.18, s * 0.62, 0, TAU); g.clip();
      const lvl = -s * 0.02 + Math.sin(t * 3) * s * 0.04;
      g.fillStyle = '#e83a52'; g.beginPath(); g.moveTo(-s, lvl); for (let x = -s; x <= s; x += s * 0.2) g.lineTo(x, lvl + Math.sin(x / s * 6 + t * 5) * s * 0.04); g.lineTo(s, s * 2); g.lineTo(-s, s * 2); g.closePath(); g.fill();
      g.fillStyle = '#b01c3e'; g.beginPath(); g.ellipse(s * 0.3, s * 0.55, s * 0.55, s * 0.4, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,220,225,.85)';
      for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; g.beginPath(); g.arc(-s * 0.2 + i * s * 0.18, s * 0.6 - k * s * 0.55, s * 0.05 + i * 0.01 * s, 0, TAU); g.fill(); }
      g.restore();
      g.beginPath(); g.arc(0, s * 0.18, s * 0.62, 0, TAU); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-s * 0.3, -s * 0.05, s * 0.1, s * 0.18, 0.5, 0, TAU); g.fill();
    },
    star(g, s, lw, t, on) {
      g.rotate(Math.sin(t * 2) * 0.12);
      starPath(g, s * 0.95, 0.5); inked(g, on ? '#ffd84a' : '#9a8f86', lw);
      g.save(); starPath(g, s * 0.95, 0.5); g.clip();
      g.fillStyle = on ? '#f39a2a' : '#7a7068'; g.beginPath(); g.ellipse(s * 0.4, s * 0.5, s * 0.9, s * 0.6, -0.5, 0, TAU); g.fill();
      g.restore();
      starPath(g, s * 0.95, 0.5); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      if (on) { g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse(-s * 0.18, -s * 0.38, s * 0.12, s * 0.07, -0.6, 0, TAU); g.fill(); }
      // olhinhos cartoon
      g.fillStyle = INK; g.beginPath(); g.ellipse(-s * 0.14, s * 0.02, s * 0.06, s * 0.12, 0, 0, TAU); g.ellipse(s * 0.14, s * 0.02, s * 0.06, s * 0.12, 0, 0, TAU); g.fill();
    },
    book(g, s, lw) {
      g.rotate(-0.12);
      roundRect(g, -s * 0.62, -s * 0.78, s * 1.24, s * 1.5, s * 0.12); inked(g, '#8a4a2a', lw);
      g.fillStyle = '#f5ead0'; g.fillRect(-s * 0.48, s * 0.56, s * 1.06, s * 0.12);
      g.fillStyle = '#6a3420'; g.fillRect(-s * 0.62, -s * 0.78, s * 0.18, s * 1.5);
      g.save(); g.translate(s * 0.08, -s * 0.1); starPath(g, s * 0.28, 0.45); inked(g, '#f0c04a', lw * 0.7); g.restore();
      g.beginPath(); g.moveTo(s * 0.3, -s * 0.8); g.lineTo(s * 0.3, -s * 1.02); g.lineTo(s * 0.42, -s * 0.92); g.lineTo(s * 0.54, -s * 1.02); g.lineTo(s * 0.54, -s * 0.8); inked(g, '#d8404a', lw * 0.7);
    },
  };

  function slot(g, x, y, r, U, a, t, boil, pop) {
    const lw = Math.max(2, 3 * U);
    g.save();
    g.translate(x + J(90 + a.i, boil, 1.2 * U), y + J(100 + a.i, boil, 1.2 * U) - Math.sin(pop * Math.PI) * 6 * U);
    const sc = 1 + Math.sin(pop * Math.PI) * 0.2 + (a.ready ? 0.05 * Math.sin(t * 9) : 0);
    g.rotate(J(110 + a.i, boil, 0.05) + (a.ready ? Math.sin(t * 6) * 0.06 : 0)); g.scale(sc, sc);
    if (a.ready) { // raios girando
      g.save(); g.rotate(t * 1.2);
      for (let k = 0; k < 12; k++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-3 * U, -r - 3 * U); g.lineTo(0, -r - 14 * U); g.lineTo(3 * U, -r - 3 * U); g.closePath(); g.fillStyle = k % 2 ? 'rgba(255,214,110,.85)' : 'rgba(255,240,180,.85)'; g.fill(); }
      g.restore();
    }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(3 * U, 4 * U, r + lw, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, 0, r, 0, TAU);
    g.fillStyle = pop > 0.4 ? '#ffffff' : a.off ? '#8d8394' : '#f3e5c2'; g.fill();
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
    g.fillStyle = a.off ? '#6f6577' : '#d9bd88'; g.beginPath(); g.arc(r * 0.25, r * 0.35, r * 1.02, 0, TAU); g.fill();
    g.fillStyle = a.off ? '#8d8394' : '#f3e5c2'; g.beginPath(); g.arc(-r * 0.08, -r * 0.1, r * 0.92, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-r * 0.45, -r * 0.55, r * 0.22, r * 0.12, -0.7, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    // anel de energia (Alvorada)
    if (a.ring !== undefined) {
      g.beginPath(); g.arc(0, 0, r + lw * 1.6, -Math.PI / 2, -Math.PI / 2 + TAU * a.ring); g.lineWidth = lw * 1.4; g.lineCap = 'round'; g.strokeStyle = a.ready ? '#ffd84a' : '#e8a83a'; g.stroke();
    }
    g.save(); g.globalAlpha = a.off ? 0.6 : 1; ICONS[a.icon](g, r * 0.74, lw * 0.85, t, !a.off); g.restore();
    if (a.cool > 0) { g.fillStyle = 'rgba(18,10,22,.55)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * a.cool); g.closePath(); g.fill(); }
    if (a.seconds > 0) label(g,String(Math.ceil(a.seconds)),0,1,19*U,'#ffffff');
    if (a.count !== undefined) { // contador (tônicos)
      const bx = r * 0.72, by = -r * 0.72, br = 10 * U;
      g.beginPath(); g.arc(bx, by, br, 0, TAU); inked(g, a.count ? '#e8323c' : '#6f6577', lw * 0.8);
      label(g, String(a.count), bx, by + 1, 14 * U, '#ffffff');
    }
    g.restore();
    // tecla
    const kw = Math.max(18 * U, a.key.length * 9 * U + 8 * U), kh = 17 * U, ky = y + r + 2 * U;
    roundRect(g, x - kw / 2, ky, kw, kh, 5 * U); inked(g, '#2b2236', lw * 0.8);
    label(g, a.key, x, ky + kh / 2 + 1, 12 * U, '#f3e5c2');
  }

  function draw(g, world, view, opts) {
    const h = world.hero, Bag = root.SanctuaryBag, TUNING = root.AuroraTuning;
    const t = performance.now() / 1000, dt = S.last ? Math.min(0.1, Math.max(0, t - S.last)) : 0; S.last = t;
    const boil = Math.floor(t * 12), fast = Math.floor(t * 30);
    const U = Math.max(0.75, Math.min(1.6, Math.min(view.w / 620, view.h / 540)));
    const lw = Math.max(2, 3 * U);
    if (S.world !== world) Object.assign(S, { world, hp: h.hp, energy: h.energy, hearts: [], cards: [], bits: [], tonics: null });
    const nHearts = Math.ceil(h.maxHp / HP_PER_HEART);
    const quarters = Math.ceil((Math.max(0, h.hp) / HP_PER_HEART) * 4);
    while (S.hearts.length < nHearts) S.hearts.push({ fill: 4, hit: 0, bounce: 0 });
    const lowHp = h.hp > 0 && h.hp / h.maxHp < 0.3;
    if (h.hp < S.hp - 0.01) S.shake = Math.min(1, S.shake + 0.6 + ((S.hp - h.hp) / h.maxHp) * 3);
    else if (h.hp > S.hp + 0.5) S.heal = 1;
    S.hp = h.hp; S.shake = Math.max(0, S.shake - dt * 1.7); S.heal = Math.max(0, S.heal - dt * 1.6);

    // ---------- Corações ----------
    const hs = 17 * U, step = 42 * U, x0 = 22 * U + hs, y0 = 20 * U + hs;
    const amp = (S.shake * S.shake * 7 + (lowHp ? 1.2 : 0)) * U;
    const bx = J(1, fast, amp), by = J(2, fast, amp);
    const current = Math.min(nHearts - 1, Math.max(0, Math.ceil(quarters / 4) - 1));
    const beat = h.hp > 0 ? Math.max(0, Math.sin(t * (lowHp ? 9 : 4))) ** 8 : 0;
    for (let i = 0; i < nHearts; i++) {
      const s = S.hearts[i], fill = Math.max(0, Math.min(4, quarters - i * 4));
      const cx = x0 + i * step, cy = y0;
      if (fill < s.fill) {
        s.hit = 1;
        for (let k = 0; k < 5 + (s.fill - fill) * 2; k++) S.bits.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 260 * U, vy: (-90 - Math.random() * 170) * U, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 14, t: 0, c: Math.random() < 0.6 ? '#ec3442' : '#ffffff' });
      } else if (fill > s.fill) s.bounce = 1;
      s.fill = fill; s.hit = Math.max(0, s.hit - dt * 2.4); s.bounce = Math.max(0, s.bounce - dt * 3);
      let ox = bx + J(10 + i, boil, 1.3 * U), oy = by + J(20 + i, boil, 1.3 * U);
      if (s.hit > 0) { ox += J(30 + i, fast, 9 * U * s.hit); oy += J(40 + i, fast, 9 * U * s.hit); }
      oy -= (Math.sin(s.bounce * Math.PI) * 7 + Math.max(0, Math.sin(S.heal * Math.PI * 2 - i * 0.6)) * 5 * S.heal) * U;
      const sc = (i === current ? 1 + beat * 0.14 : 1);
      g.save(); g.translate(cx + ox, cy + oy); g.rotate(J(50 + i, boil, 0.05)); g.scale(sc + s.hit * 0.18, sc - s.hit * 0.12);
      drawHeart(g, 0, 0, hs, fill, s.hit > 0.6 && boil % 2 === 0, lw);
      if (lowHp && i === current && boil % 6 < 2) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; heartPath(g, hs); g.fillStyle = '#ff8080'; g.fill(); }
      g.restore();
    }
    for (const b of S.bits) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 700 * U * dt; b.r += b.vr * dt;
      g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.globalAlpha = Math.max(0, 1 - b.t / 0.8);
      g.beginPath(); g.moveTo(-4 * U, -3 * U); g.lineTo(4 * U, -2 * U); g.lineTo(0, 4 * U); g.closePath(); g.fillStyle = b.c; g.fill(); g.lineWidth = 1.5 * U; g.strokeStyle = INK; g.stroke();
      g.restore();
    }
    S.bits = S.bits.filter((b) => b.t < 0.8);

    // ---------- Cartas de energia ----------
    const SP = TUNING.special, per = SP.max / 4, full = h.energy >= SP.max;
    const cw = 20 * U, chh = 28 * U, cy0 = y0 + hs + 14 * U;
    while (S.cards.length < 4) S.cards.push({ flip: 0, done: false, pop: 0 });
    for (let i = 0; i < 4; i++) {
      const c = S.cards[i], k = Math.max(0, Math.min(1, (h.energy - i * per) / per));
      if (k >= 1 && !c.done) { c.done = true; c.flip = 1; }
      if (k < 1 && c.done) c.done = false;
      if (h.energy > S.energy + 0.5 && k > 0 && k < 1) c.pop = 1;
      c.flip = Math.max(0, c.flip - dt * 3.5); c.pop = Math.max(0, c.pop - dt * 5);
      let ox = J(60 + i, boil, 1.2 * U), oy = J(70 + i, boil, 1.2 * U) - c.pop * 4 * U, rot = J(80 + i, boil, 0.04);
      if (full) { oy = Math.sin(t * 9 - i * 1.1) * 4 * U; rot = Math.sin(t * 9 - i * 1.1) * 0.14; }
      g.save();
      g.translate(22 * U + cw / 2 + i * (cw + 7 * U) + ox, cy0 + chh / 2 + oy); g.rotate(rot); g.scale(Math.max(0.06, Math.abs(Math.cos(c.flip * Math.PI))), 1);
      if (full) { g.shadowColor = 'rgba(255,210,90,.9)'; g.shadowBlur = 12 * U; }
      roundRect(g, -cw / 2 + 2 * U, -chh / 2 + 3 * U, cw, chh, 4 * U); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
      g.shadowBlur = 0;
      const face = c.done && c.flip < 0.5;
      roundRect(g, -cw / 2, -chh / 2, cw, chh, 4 * U); g.fillStyle = face ? '#fff3d6' : '#33244a'; g.fill();
      if (!face) {
        g.save(); roundRect(g, -cw / 2, -chh / 2, cw, chh, 4 * U); g.clip();
        g.strokeStyle = '#47366a'; g.lineWidth = 2 * U;
        for (let d = -chh; d < chh; d += 6 * U) { g.beginPath(); g.moveTo(-cw, d); g.lineTo(cw, d + cw); g.stroke(); }
        const fh = chh * k;
        if (fh > 0) { g.fillStyle = '#f0b440'; g.fillRect(-cw / 2, chh / 2 - fh, cw, fh); g.fillStyle = '#ffe48a'; g.fillRect(-cw / 2, chh / 2 - fh, cw, 3 * U); }
        g.restore();
      } else {
        starPath(g, cw * 0.34, 0.48); inked(g, '#ffcf3a', lw * 0.6);
        g.fillStyle = '#d8404a'; g.beginPath(); g.arc(-cw / 2 + 4 * U, -chh / 2 + 4 * U, 1.8 * U, 0, TAU); g.arc(cw / 2 - 4 * U, chh / 2 - 4 * U, 1.8 * U, 0, TAU); g.fill();
      }
      roundRect(g, -cw / 2, -chh / 2, cw, chh, 4 * U); g.lineWidth = lw * 0.9; g.strokeStyle = INK; g.stroke();
      g.restore();
    }
    S.energy = h.energy;
    if (full) label(g, opts.touch ? 'Alvorada!' : root.AuroraGamepad?.active ? 'RB · Alvorada!' : 'K · Alvorada!', 22 * U + 4 * (cw + 7 * U) + 6 * U + J(71, boil, 1.5 * U), cy0 + chh / 2 + Math.sin(t * 10) * 2 * U, 15 * U, '#ffe08a', 'left');

    // ---------- Ouro ----------
    const gy = cy0 + chh + 20 * U, gx = 22 * U + 10 * U;
    g.save(); g.translate(gx + J(91, boil, U), gy + J(92, boil, U));
    g.beginPath(); g.arc(0, 0, 9 * U, 0, TAU); inked(g, '#f0b440', lw * 0.8);
    g.beginPath(); g.arc(0, 0, 5.5 * U, 0, TAU); g.lineWidth = 1.5 * U; g.strokeStyle = '#b77818'; g.stroke();
    g.fillStyle = '#fff1b0'; g.beginPath(); g.ellipse(-3.5 * U, -4 * U, 2.2 * U, 1.3 * U, -0.6, 0, TAU); g.fill();
    g.restore();
    label(g, String(world.bag.gold), gx + 16 * U, gy + 1, 17 * U, '#ffe08a', 'left');

    // ---------- Barra de ações (PC) ----------
    if (!opts.touch) {
      const tonics = Bag.count(world.bag, 'tonic');
      if (S.tonics !== null && tonics !== S.tonics) S.pop.potion = 1;
      S.tonics = tonics;
      const st = h.state;
      const pad = root.AuroraGamepad?.active;
      const acts = [
        { icon: 'sword', key: pad ? 'X' : 'J', on: st === 'attack' },
        { icon: 'roll', key: pad ? 'A' : 'Espaço', on: st === 'roll' || h.running, cool: h.rollCd > 0 ? Math.min(1, h.rollCd / TUNING.roll.cooldown) : 0 },
        { icon: 'shield', key: pad ? 'LB' : 'L', on: st === 'guard' },
        { icon: 'potion', key: pad ? (world.floor.chapter ? 'LT' : 'B') : 'E', on: st === 'potion', off: !tonics, count: tonics },
        ...Object.entries(TUNING.skills).filter(([id])=>root.AuroraCombat.knowsSkill(h,id)).map(([id,s])=>({icon:id,key:pad?(id==='frost'?'RS':'RT'):s.key,on:st==='skill'&&h.skill===id,off:h.cooldowns[id]>0,cool:h.cooldowns[id]/s.cooldown,seconds:h.cooldowns[id]})),
        { icon: 'star', key: pad ? 'RB' : 'K', on: st === 'special', ready: full, off: !full, ring: Math.min(1, h.energy / SP.max) },
        ...(world.floor.chapter ? [{ icon:'jump',key:pad?'B':'V',on:st==='jump',small:true }] : []),
        { icon: 'book', key: pad ? 'Y' : 'I', small: true },
      ];
      const r = 25 * U, gap = 16 * U;
      const widths = acts.map((a) => (a.small ? r * 0.8 : r) * 2);
      const total = widths.reduce((s, w) => s + w, 0) + gap * (acts.length - 1);
      let x = view.w / 2 - total / 2;
      const y = view.h - r - 34 * U;
      acts.forEach((a, i) => {
        a.i = i;
        const rr = a.small ? r * 0.8 : r;
        const p = (S.pop[a.icon] = Math.max(0, (S.pop[a.icon] || 0) - dt * 4));
        if (a.on && p < 0.5) S.pop[a.icon] = 1;
        slot(g, x + rr, y + (r - rr), rr, U, a, t, boil, S.pop[a.icon]);
        x += rr * 2 + gap;
      });
    }
  }

  function notifications(g,toasts,view,opts){
    const U=Math.max(.85,Math.min(1.3,view.h/650)),font=Math.max(14,Math.round((opts.touch?14:16)*U)),pad=12*U;
    const maxWidth=Math.min(opts.touch?view.w*.52:410*U,view.w-28),line=font*1.4;
    let bottom=opts.touch?Math.min(view.h*.53,205*U):view.h-145*U;
    g.save();g.font=`${font}px Pixelify, monospace`;g.textBaseline='middle';g.textAlign='left';
    for(const t of toasts.slice(opts.touch?-1:-3).reverse()){
      const icon=t.icon?34*U:0,limit=maxWidth-pad*2-icon,lines=[];let current='';
      for(const word of t.message.split(/\s+/)){
        const next=current?current+' '+word:word;
        if(current&&g.measureText(next).width>limit){lines.push(current);current=word;}else current=next;
      }
      if(current)lines.push(current);
      const width=Math.min(maxWidth,Math.max(160*U,...lines.map(s=>g.measureText(s).width+pad*2+icon)));
      const height=Math.max(42*U,lines.length*line+pad*2),y=bottom-height;
      if(y<(opts.touch?55:24))break;
      const alpha=t.t<.15?t.t/.15:t.t>3.6?Math.max(0,(4.2-t.t)/.6):1;
      const x=opts.touch?(view.w-width)/2:view.w-width-22*U;
      g.globalAlpha=alpha;roundRect(g,x,y,width,height,8*U);g.fillStyle='rgba(12,20,29,.96)';g.fill();g.strokeStyle='#627471';g.lineWidth=U;g.stroke();
      const color={Incomum:'#9ce7b2',Raro:'#a8d9ff'}[t.rarity]||(t.icon==='coin'?'#ffe49a':'#f8efd9');
      g.fillStyle=color;g.fillRect(x,y+9*U,3*U,height-18*U);
      if(t.icon&&root.AuroraTreasure)root.AuroraTreasure.drawIcon(g,t.icon,x+pad+14*U,y+height/2+6*U,30*U);
      lines.forEach((s,i)=>label(g,s,Math.round(x+pad+icon),Math.round(y+height/2+(i-(lines.length-1)/2)*line),font,color,'left'));
      bottom=y-7*U;
    }
    g.restore();
  }
  function places(g,labels,view){
    const size=Math.max(16,Math.min(22,Math.round(view.h/40)));
    g.save();g.font=`${size}px Pixelify, monospace`;
    for(const p of labels){
      const width=g.measureText(p.text).width+24,height=size+18;
      const cx=Math.max(width/2+8,Math.min(view.w-width/2-8,p.x*view.w/view.logical.w));
      const cy=Math.max(height/2+8,Math.min(view.h-height/2-8,p.y*view.h/view.logical.h));
      roundRect(g,Math.round(cx-width/2),Math.round(cy-height/2),Math.ceil(width),height,4);g.fillStyle='rgba(12,20,29,.94)';g.fill();
      label(g,p.text,Math.round(cx),Math.round(cy),size,'#f5e8c6');
    }
    g.restore();
  }
  root.AuroraHud = { draw, notifications, places };
})(window);

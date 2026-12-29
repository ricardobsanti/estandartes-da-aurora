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
  const S = { world: null, hp: null, energy: null, shake: 0, heal: 0, last: 0, hearts: [], cards: [], bits: [], pop: {}, tonics: null, skillCd: {} };
  const jit = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const J = (a, b, amp) => (jit(a, b) - 0.5) * 2 * amp;

  // ---------- Cache de peças prontas ----------
  // O HUD é vetorial e em resolução de tela: refazer todos os caminhos a cada quadro ocupava a GPU
  // (~3 ms por quadro). Cada peça cujo desenho interno não muda vira uma imagem pronta na resolução da
  // tela; tremidas, giros, saltos e pulsos continuam aplicados por cima, como antes.
  const BMP = new Map();
  let DS = 1;
  const f2 = (v) => Math.round(v * 100) / 100;
  function cached(g, key, w, h, paint) {
    if (root.AURORA_SEM_CACHE) { paint(g); return; } // depuração e testes: desenha direto, sem bitmap
    const k = key + '@' + DS;
    let c = BMP.get(k);
    if (!c) {
      if (BMP.size > 600) BMP.clear();
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(w * DS)); c.height = Math.max(1, Math.ceil(h * DS));
      const cg = c.getContext('2d');
      cg.setTransform(DS, 0, 0, DS, c.width / 2, c.height / 2);
      paint(cg);
      BMP.set(k, c);
    }
    const W = c.width / DS, H = c.height / DS;
    g.drawImage(c, -W / 2, -H / 2, W, H);
  }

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
  // Texto com contorno grosso: gerar o contorno de cada letra a cada quadro custava caro; vira imagem pronta.
  function labelRaw(g, str, x, y, size, color, align) {
    g.font = `${Math.round(size)}px Pixelify, "Trebuchet MS", sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * 0.32); g.strokeStyle = INK; g.strokeText(str, x, y);
    g.fillStyle = color; g.fillText(str, x, y);
  }
  const fontReady = () => !document.fonts || document.fonts.check(`12px Pixelify`);
  function label(g, str, x, y, size, color, align = 'center') {
    str = String(str);
    if (!fontReady() || root.AURORA_SEM_CACHE) { labelRaw(g, str, x, y, size, color, align); return; }
    const k = `t|${str}|${f2(size)}|${color}|${align}@${DS}`;
    let c = BMP.get(k);
    if (!c) {
      if (BMP.size > 600) BMP.clear();
      const lw = Math.max(3, size * 0.32), m = document.createElement('canvas').getContext('2d');
      m.font = `${Math.round(size)}px Pixelify, "Trebuchet MS", sans-serif`;
      const w = m.measureText(str).width + lw * 2 + 4, h = size * 1.5 + lw * 2;
      c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * DS)); c.height = Math.max(1, Math.ceil(h * DS));
      c.ax = align === 'left' ? lw + 2 : align === 'right' ? w - lw - 2 : w / 2; c.ay = h / 2;
      const cg = c.getContext('2d'); cg.setTransform(DS, 0, 0, DS, 0, 0); labelRaw(cg, str, c.ax, c.ay, size, color, align);
      BMP.set(k, c);
    }
    g.drawImage(c, x - c.ax, y - c.ay, c.width / DS, c.height / DS);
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

  function energyCard(g, cw, chh, U, lw, face, fh, full) {
    if (full) { g.shadowColor = 'rgba(255,210,90,.9)'; g.shadowBlur = 12 * U; }
    roundRect(g, -cw / 2 + 2 * U, -chh / 2 + 3 * U, cw, chh, 4 * U); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill();
    g.shadowBlur = 0;
    roundRect(g, -cw / 2, -chh / 2, cw, chh, 4 * U); g.fillStyle = face ? '#fff3d6' : '#33244a'; g.fill();
    if (!face) {
      g.save(); roundRect(g, -cw / 2, -chh / 2, cw, chh, 4 * U); g.clip();
      g.strokeStyle = '#47366a'; g.lineWidth = 2 * U;
      for (let d = -chh; d < chh; d += 6 * U) { g.beginPath(); g.moveTo(-cw, d); g.lineTo(cw, d + cw); g.stroke(); }
      if (fh > 0) { g.fillStyle = '#f0b440'; g.fillRect(-cw / 2, chh / 2 - fh, cw, fh); g.fillStyle = '#ffe48a'; g.fillRect(-cw / 2, chh / 2 - fh, cw, 3 * U); }
      g.restore();
    } else {
      starPath(g, cw * 0.34, 0.48); inked(g, '#ffcf3a', lw * 0.6);
      g.fillStyle = '#d8404a'; g.beginPath(); g.arc(-cw / 2 + 4 * U, -chh / 2 + 4 * U, 1.8 * U, 0, TAU); g.arc(cw / 2 - 4 * U, chh / 2 - 4 * U, 1.8 * U, 0, TAU); g.fill();
    }
    roundRect(g, -cw / 2, -chh / 2, cw, chh, 4 * U); g.lineWidth = lw * 0.9; g.strokeStyle = INK; g.stroke();
  }

  // ---------- Ícones das ações ----------
  const ICONS = {
    jump(g, s, lw, t) {
      const bob = Math.sin(t * 4.2) * s * 0.08;
      // Nuvem / impulso no chão com contorno grosso, combinando com os demais ícones.
      g.save();
      g.translate(0, s * 0.56);
      g.beginPath();
      g.moveTo(-s * 0.62, s * 0.08);
      g.quadraticCurveTo(-s * 0.58, -s * 0.16, -s * 0.3, -s * 0.14);
      g.quadraticCurveTo(-s * 0.14, -s * 0.34, s * 0.12, -s * 0.24);
      g.quadraticCurveTo(s * 0.42, -s * 0.3, s * 0.56, -s * 0.08);
      g.quadraticCurveTo(s * 0.68, s * 0.12, s * 0.44, s * 0.18);
      g.lineTo(-s * 0.44, s * 0.18);
      g.quadraticCurveTo(-s * 0.64, s * 0.18, -s * 0.62, s * 0.08);
      g.closePath();
      inked(g, '#fff3d6', lw * 0.85);
      g.fillStyle = '#d9bd88';
      g.beginPath(); g.ellipse(s * 0.12, s * 0.1, s * 0.44, s * 0.08, 0, 0, TAU); g.fill();
      g.restore();

      // Seta robusta de salto em verde-água com sombra e brilho especular.
      g.save();
      g.translate(0, bob - s * 0.08);
      const arrow = () => {
        g.beginPath();
        g.moveTo(0, -s * 0.84);
        g.lineTo(s * 0.66, -s * 0.12);
        g.lineTo(s * 0.28, -s * 0.12);
        g.lineTo(s * 0.28, s * 0.44);
        g.lineTo(-s * 0.28, s * 0.44);
        g.lineTo(-s * 0.28, -s * 0.12);
        g.lineTo(-s * 0.66, -s * 0.12);
        g.closePath();
      };
      arrow();
      inked(g, '#4ad6bd', lw);
      g.save(); arrow(); g.clip();
      g.fillStyle = '#249488';
      g.fillRect(s * 0.04, -s, s, s * 2);
      g.fillStyle = '#c8fff1';
      g.fillRect(-s * 0.18, -s * 0.6, s * 0.13, s * 0.92);
      g.fillRect(-s * 0.44, -s * 0.26, s * 0.24, s * 0.11);
      g.restore();
      arrow();
      g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      g.restore();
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
    brew(g, s, lw, t) { ICONS.potion(g, s, lw, t, false, ['#ffb93a', '#c8701c']); },
    potion(g, s, lw, t, on, tom = ['#e83a52', '#b01c3e']) {
      // gargalo e rolha
      roundRect(g, -s * 0.2, -s * 0.78, s * 0.4, s * 0.36, s * 0.06); inked(g, '#cfe6ee', lw);
      roundRect(g, -s * 0.24, -s * 0.98, s * 0.48, s * 0.24, s * 0.08); inked(g, '#a86a3a', lw);
      // bojo
      g.beginPath(); g.arc(0, s * 0.18, s * 0.62, 0, TAU); g.fillStyle = '#d8eef4'; g.fill();
      g.save(); g.beginPath(); g.arc(0, s * 0.18, s * 0.62, 0, TAU); g.clip();
      const lvl = -s * 0.02 + Math.sin(t * 3) * s * 0.04;
      g.fillStyle = tom[0]; g.beginPath(); g.moveTo(-s, lvl); for (let x = -s; x <= s; x += s * 0.2) g.lineTo(x, lvl + Math.sin(x / s * 6 + t * 5) * s * 0.04); g.lineTo(s, s * 2); g.lineTo(-s, s * 2); g.closePath(); g.fill();
      g.fillStyle = tom[1]; g.beginPath(); g.ellipse(s * 0.3, s * 0.55, s * 0.55, s * 0.4, 0, 0, TAU); g.fill();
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

  // Ícone pronto: a rolagem e a estrela só giram (o giro fica por cima); poção e salto animam por dentro.
  function icon(g, name, s, lw, t, on) {
    if (name === 'potion' || name === 'brew' || name === 'jump') { ICONS[name](g, s, lw, t, on); return; }
    if (name === 'roll') g.rotate(t * 0.8);
    else if (name === 'star') g.rotate(Math.sin(t * 2) * 0.12);
    cached(g, `i|${name}|${f2(s)}|${f2(lw)}|${on ? 1 : 0}`, s * 2.6 + lw * 3, s * 2.6 + lw * 3, (cg) => ICONS[name](cg, s, lw, 0, on));
  }

  function slot(g, x, y, r, U, a, t, boil, pop) {
    const lw = Math.max(2, 3 * U);
    g.save();
    g.translate(x + J(90 + a.i, boil, 1.2 * U), y + J(100 + a.i, boil, 1.2 * U) - Math.sin(pop * Math.PI) * 6 * U);
    const sc = 1 + Math.sin(pop * Math.PI) * 0.2 + (a.ready ? 0.05 * Math.sin(t * 9) : 0);
    g.rotate(J(110 + a.i, boil, 0.05) + (a.ready ? Math.sin(t * 6) * 0.06 : 0)); g.scale(sc, sc);
    if (a.ready) { // raios girando
      g.save(); g.rotate(t * 1.2);
      cached(g, `rays|${f2(r)}|${f2(U)}`, (r + 16 * U) * 2, (r + 16 * U) * 2, (cg) => {
        for (let k = 0; k < 12; k++) { cg.rotate(TAU / 12); cg.beginPath(); cg.moveTo(-3 * U, -r - 3 * U); cg.lineTo(0, -r - 14 * U); cg.lineTo(3 * U, -r - 3 * U); cg.closePath(); cg.fillStyle = k % 2 ? 'rgba(255,214,110,.85)' : 'rgba(255,240,180,.85)'; cg.fill(); }
      });
      g.restore();
    }
    const flashBase = pop > 0.4;
    cached(g, `sb|${f2(r)}|${f2(lw)}|${f2(U)}|${flashBase ? 1 : 0}|${a.off ? 1 : 0}`, (r + lw + 6 * U) * 2, (r + lw + 6 * U) * 2, (cg) => {
      cg.fillStyle = 'rgba(0,0,0,.45)'; cg.beginPath(); cg.arc(3 * U, 4 * U, r + lw, 0, TAU); cg.fill();
      cg.beginPath(); cg.arc(0, 0, r, 0, TAU);
      cg.fillStyle = flashBase ? '#ffffff' : a.off ? '#8d8394' : '#f3e5c2'; cg.fill();
      cg.save(); cg.beginPath(); cg.arc(0, 0, r, 0, TAU); cg.clip();
      cg.fillStyle = a.off ? '#6f6577' : '#d9bd88'; cg.beginPath(); cg.arc(r * 0.25, r * 0.35, r * 1.02, 0, TAU); cg.fill();
      cg.fillStyle = a.off ? '#8d8394' : '#f3e5c2'; cg.beginPath(); cg.arc(-r * 0.08, -r * 0.1, r * 0.92, 0, TAU); cg.fill();
      cg.restore();
      cg.fillStyle = 'rgba(255,255,255,.7)'; cg.beginPath(); cg.ellipse(-r * 0.45, -r * 0.55, r * 0.22, r * 0.12, -0.7, 0, TAU); cg.fill();
      cg.beginPath(); cg.arc(0, 0, r, 0, TAU); cg.lineWidth = lw; cg.strokeStyle = INK; cg.stroke();
    });
    // anel de energia (Alvorada)
    if (a.ring !== undefined) {
      g.beginPath(); g.arc(0, 0, r + lw * 1.6, 0, TAU); g.lineWidth = lw * 1.4; g.strokeStyle = 'rgba(18,10,22,.5)'; g.stroke();
      if (a.ring > 0.005) {
        g.save();
        if (a.ready) { g.shadowColor = 'rgba(255,216,74,.9)'; g.shadowBlur = 10 * U; }
        g.beginPath(); g.arc(0, 0, r + lw * 1.6, -Math.PI / 2, -Math.PI / 2 + TAU * a.ring); g.lineWidth = lw * 1.4; g.lineCap = 'round'; g.strokeStyle = a.ready ? '#ffe36e' : '#e8a83a'; g.stroke();
        g.restore();
      }
    }
    if (a.warn) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 10);
      g.beginPath(); g.arc(0, 0, r + lw * 1.35, 0, TAU); g.lineWidth = lw * (0.9 + pulse * 0.5); g.strokeStyle = `rgba(255,106,118,${0.45 + pulse * 0.45})`; g.stroke();
    }
    g.save(); g.globalAlpha = a.off ? 0.6 : 1; icon(g, a.icon, r * 0.74, lw * 0.85, t, !a.off); g.restore();
    if (a.cool > 0) { g.fillStyle = 'rgba(18,10,22,.62)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * a.cool); g.closePath(); g.fill(); }
    if (a.seconds > 0) label(g, a.seconds < 1 ? a.seconds.toFixed(1) : String(Math.ceil(a.seconds)), 0, 1, (a.seconds < 1 ? 15 : 19) * U, '#ffffff');
    if (a.cost) { // cartas de energia que a técnica consome
      const n = a.cost.cards, cw = 7 * U, ch = 10 * U, gap2 = 3 * U, x0 = -((n - 1) * (cw + gap2)) / 2;
      for (let k = 0; k < n; k++) {
        g.save(); g.translate(x0 + k * (cw + gap2), -r - 5 * U); g.rotate(.14);
        g.fillStyle = k < a.cost.have ? '#ffd76e' : '#4a4052'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
        g.lineWidth = lw * .6; g.strokeStyle = INK; g.strokeRect(-cw / 2, -ch / 2, cw, ch);
        if (k < a.cost.have) { g.fillStyle = '#fff6cf'; g.fillRect(-cw / 2 + 1.5 * U, -ch / 2 + 1.5 * U, cw * .35, ch * .3); }
        g.restore();
      }
    }
    if (a.swap) { // próxima técnica do seletor, com a tecla de troca
      const bx = -r * 0.9, by = -r * 0.72, br = r * 0.44;
      g.save(); g.translate(bx, by);
      cached(g, `sw|${f2(br)}|${f2(lw)}|${f2(U)}`, br * 2 + lw * 2 + 6 * U, br * 2 + lw * 2 + 6 * U, (cg) => {
        cg.fillStyle = 'rgba(0,0,0,.4)'; cg.beginPath(); cg.arc(2 * U, 2 * U, br, 0, TAU); cg.fill();
        cg.beginPath(); cg.arc(0, 0, br, 0, TAU); inked(cg, '#3a2c46', lw * 0.7);
      });
      g.globalAlpha = .9; icon(g, a.swap.icon, br * 0.78, lw * 0.55, t, true); g.restore();
      const kw2 = Math.max(13 * U, a.swap.key.length * 7 * U + 6 * U), kh2 = 12 * U;
      g.save(); g.translate(bx, by + br - 3 * U + kh2 / 2);
      cached(g, `swk|${a.swap.key}|${f2(kw2)}|${f2(lw)}|${f2(U)}`, kw2 + lw * 2, kh2 + lw * 2, (cg) => {
        roundRect(cg, -kw2 / 2, -kh2 / 2, kw2, kh2, 4 * U); inked(cg, '#2b2236', lw * 0.55);
        label(cg, a.swap.key, 0, 1, 9.5 * U, '#f3e5c2');
      });
      g.restore();
    }
    if (a.count !== undefined) { // contador (tônicos)
      const bx = r * 0.72, by = -r * 0.72, br = 10 * U;
      g.save(); g.translate(bx, by);
      cached(g, `cnt|${a.count}|${f2(br)}|${f2(lw)}|${f2(U)}`, br * 2 + lw * 2 + 8 * U, br * 2 + lw * 2 + 8 * U, (cg) => {
        cg.beginPath(); cg.arc(0, 0, br, 0, TAU); inked(cg, a.count ? '#e8323c' : '#6f6577', lw * 0.8);
        label(cg, String(a.count), 0, 1, 14 * U, '#ffffff');
      });
      g.restore();
    }
    g.restore();
    // tecla
    const kw = Math.max(18 * U, a.key.length * 9 * U + 8 * U), kh = 17 * U, ky = y + r + 2 * U;
    g.save(); g.translate(x, ky + kh / 2);
    cached(g, `key|${a.key}|${a.ready ? 1 : 0}|${f2(kw)}|${f2(lw)}|${f2(U)}`, kw + lw * 2 + 4, kh + lw * 2 + 4, (cg) => {
      roundRect(cg, -kw / 2, -kh / 2, kw, kh, 5 * U); inked(cg, a.ready ? '#6e4c14' : '#2b2236', lw * 0.8);
      label(cg, a.key, 0, 1, 12 * U, a.ready ? '#fff3b8' : '#f3e5c2');
    });
    g.restore();
  }

  function draw(g, world, view, opts) {
    const h = world.hero, Bag = root.SanctuaryBag, TUNING = root.AuroraTuning;
    const t = performance.now() / 1000, dt = S.last ? Math.min(0.1, Math.max(0, t - S.last)) : 0; S.last = t;
    { const m = g.getTransform(); DS = f2(Math.hypot(m.a, m.b)) || 1; }
    const boil = Math.floor(t * 12), fast = Math.floor(t * 30);
    const U = Math.max(0.75, Math.min(1.6, Math.min(view.w / 620, view.h / 540)));
    const lw = Math.max(2, 3 * U);
    if (S.world !== world) Object.assign(S, { world, hp: h.hp, energy: h.energy, hearts: [], cards: [], bits: [], tonics: null, skillCd: {} });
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
      const flash = s.hit > 0.6 && boil % 2 === 0;
      cached(g, `h|${f2(hs)}|${fill}|${flash ? 1 : 0}|${f2(lw)}`, hs * 2.7 + lw * 2, hs * 2.7 + lw * 2, (cg) => drawHeart(cg, 0, 0, hs, fill, flash, lw));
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
      const face = c.done && c.flip < 0.5, fh = Math.round(chh * k * DS) / DS;
      cached(g, `c|${f2(cw)}|${f2(chh)}|${face ? 1 : 0}|${f2(fh)}|${full ? 1 : 0}|${f2(lw)}|${f2(U)}`, cw + 44 * U, chh + 44 * U, (cg) => energyCard(cg, cw, chh, U, lw, face, fh, full));
      g.restore();
    }
    S.energy = h.energy;
    const padLbl = (b) => root.AuroraGamepad?.label ? root.AuroraGamepad.label(b) : b.toUpperCase();
    if (full) label(g, opts.touch ? 'Alvorada!' : root.AuroraGamepad?.active ? `${padLbl('rb')} · Alvorada!` : 'K · Alvorada!', 22 * U + 4 * (cw + 7 * U) + 6 * U + J(71, boil, 1.5 * U), cy0 + chh / 2 + Math.sin(t * 10) * 2 * U, 15 * U, '#ffe08a', 'left');

    // ---------- Ouro e vida ----------
    const gy = cy0 + chh + 20 * U, gx = 22 * U + 10 * U;
    g.save(); g.translate(gx + J(91, boil, U), gy + J(92, boil, U));
    cached(g, `gold|${f2(U)}|${f2(lw)}`, 22 * U + lw * 2, 22 * U + lw * 2, (cg) => {
      cg.beginPath(); cg.arc(0, 0, 9 * U, 0, TAU); inked(cg, '#f0b440', lw * 0.8);
      cg.beginPath(); cg.arc(0, 0, 5.5 * U, 0, TAU); cg.lineWidth = 1.5 * U; cg.strokeStyle = '#b77818'; cg.stroke();
      cg.fillStyle = '#fff1b0'; cg.beginPath(); cg.ellipse(-3.5 * U, -4 * U, 2.2 * U, 1.3 * U, -0.6, 0, TAU); cg.fill();
    });
    g.restore();
    const goldText = String(world.bag.gold);
    label(g, goldText, gx + 16 * U, gy + 1, 17 * U, '#ffe08a', 'left');
    // Leitura numérica discreta de vida ao lado do ouro (nunca colide com o título da sala).
    const hpX = gx + 16 * U + Math.max(24 * U, goldText.length * 11 * U + 16 * U);
    label(g, `${Math.ceil(Math.max(0, h.hp))}/${h.maxHp}`, hpX, gy + 1, 13 * U, lowHp ? '#ff8b94' : '#f7e6c4', 'left');
    S.lootY = gy + 28 * U;

    // ---------- Barra de ações (PC) ----------
    if (!opts.touch) {
      const tonics = Bag.count(world.bag, 'tonic');
      if (S.tonics !== null && tonics !== S.tonics) S.pop.potion = 1;
      S.tonics = tonics;
      const st = h.state, brews = root.AuroraCamp?.count(world) || 0;
      const pad = root.AuroraGamepad?.active;
      const Cb = root.AuroraCombat, tech = Cb.selectedSkill(h), techList = Cb.knownSkills(h);
      const techCost = tech ? TUNING.skills[tech].cost : 0, card = TUNING.technique?.card || 25;
      const affordable = tech ? Cb.canAfford(h, tech) : false;
      // Pulso quando a técnica volta a caber na energia ou quando o seletor muda.
      if (tech && S.skillCd.afford === false && affordable) S.pop.technique = 1;
      if (tech && S.skillCd.tech && S.skillCd.tech !== tech) S.pop.technique = 1;
      S.skillCd.afford = affordable; S.skillCd.tech = tech;
      const next = techList.length > 1 ? techList[(techList.indexOf(tech) + 1) % techList.length] : null;
      const acts = [
        { icon: 'sword', key: pad ? padLbl('x') : 'J', on: st === 'attack' },
        { icon: 'roll', key: pad ? padLbl('a') : 'Espaço', on: st === 'roll' || h.running, cool: h.rollCd > 0 ? Math.min(1, h.rollCd / TUNING.roll.cooldown) : 0 },
        { icon: 'shield', key: pad ? padLbl('lb') : 'L', on: st === 'guard' },
        { icon: 'potion', key: pad ? (world.floor.chapter ? padLbl('lt') : padLbl('b')) : 'E', on: st === 'potion' && !h.brew, off: !tonics, count: tonics, warn: lowHp && tonics > 0 },
        ...(brews ? [{ icon: 'brew', key: pad ? padLbl('rs') : 'C', on: st === 'potion' && !!h.brew, count: brews }] : []),
        ...(tech ? [{ icon: tech, id: 'technique', key: pad ? padLbl('rt') : (TUNING.technique?.cast || 'Q'), on: st === 'skill', off: !affordable,
          cost: { cards: Math.round(techCost / card), have: Math.floor(h.energy / card + 1e-6) },
          swap: next ? { icon: next, key: pad ? padLbl('y') : (TUNING.technique?.swap || 'R') } : null }] : []),
        { icon: 'star', key: pad ? padLbl('rb') : 'K', on: st === 'special', ready: full, off: !full, ring: Math.min(1, h.energy / SP.max) },
        ...(world.floor.chapter ? [{ icon:'jump',key:pad?padLbl('b'):'V',on:st==='jump' }] : []),
        { icon: 'book', key: pad ? padLbl('view') : 'I' },
      ];
      const r = 24 * U, gap = 14 * U;
      const total = acts.length * r * 2 + gap * (acts.length - 1);
      let x = view.w / 2 - total / 2;
      const y = view.h - r - 34 * U;
      const prevOn = S.prevOn || (S.prevOn = {});
      acts.forEach((a, i) => {
        a.i = i;
        const id = a.id || a.icon;
        S.pop[id] = Math.max(0, (S.pop[id] || 0) - dt * 4);
        if (a.on && !prevOn[id]) S.pop[id] = 1;
        prevOn[id] = !!a.on;
        slot(g, x + r, y, r, U, a, t, boil, S.pop[id]);
        x += r * 2 + gap;
      });
    }
  }

  function notifications(g,toasts,view,opts){
    const U=Math.max(.78,Math.min(1.15,view.h/680)),font=Math.max(12,Math.round((opts.touch?13:13.5)*U)),pad=7*U;
    const maxWidth=Math.min(opts.touch?view.w*.48:265*U,view.w-28),line=font*1.25;
    const stack=toasts.slice(opts.touch?-1:-3);
    let y=opts.touch?Math.min(view.h*.22,120*U):Math.max(S.lootY||175*U,Math.min(view.h*.38,210*U));
    g.save();g.font=`${font}px Pixelify, monospace`;g.textBaseline='middle';g.textAlign='left';
    for(const t of stack){
      const icon=t.icon?24*U:0,limit=maxWidth-pad*2-icon,lines=[];let current='';
      for(const word of t.message.split(/\s+/)){
        const next=current?current+' '+word:word;
        if(current&&g.measureText(next).width>limit){lines.push(current);current=word;}else current=next;
      }
      if(current)lines.push(current);
      const width=Math.min(maxWidth,Math.max(120*U,...lines.map(s=>g.measureText(s).width+pad*2+icon)));
      const height=Math.max(28*U,lines.length*line+pad*2);
      if(y+height>view.h-95*U)break;
      const enter=Math.min(1,t.t/.16);
      const ease=1-(1-enter)**3;
      const alpha=t.t<.16?ease:t.t>2.2?Math.max(0,(2.8-t.t)/.6):1;
      const slide=opts.touch?0:-(1-ease)*16*U;
      const x=(opts.touch?(view.w-width)/2:22*U)+slide;
      g.globalAlpha=alpha;
      roundRect(g,x,y,width,height,6*U);
      g.fillStyle='rgba(10,17,26,.78)';g.fill();
      g.strokeStyle='rgba(108,128,128,.6)';g.lineWidth=Math.max(1,U);g.stroke();
      const color={Incomum:'#9ce7b2',Raro:'#a8d9ff'}[t.rarity]||(t.icon==='coin'?'#ffe49a':'#f8efd9');
      g.fillStyle=color;g.fillRect(x,y+5*U,3*U,height-10*U);
      if(t.icon&&root.AuroraTreasure)root.AuroraTreasure.drawIcon(g,t.icon,x+pad+10*U,y+height/2+4*U,22*U);
      lines.forEach((s,i)=>label(g,s,Math.round(x+pad+icon),Math.round(y+height/2+(i-(lines.length-1)/2)*line),font,color,'left'));
      y+=height+5*U;
    }
    g.restore();
  }
  function places(g,labels,view){
    if(!labels.length)return;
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

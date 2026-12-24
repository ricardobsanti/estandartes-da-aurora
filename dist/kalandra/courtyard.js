/* Pátio da Travessia: uma ilha flutuante de Kalandra, em tela cheia.
   O mundo usa a mesma projeção 2:1 do Arquivo; "composição" é o quadro original de 600×365 px
   e a câmera encaixa esse quadro na tela, estendendo céu, ilhas e nuvens até as bordas. */
(function (root) {
  'use strict';
  const M = root.AuroraRoomModel, L = root.AuroraLumen;
  const O = { x: 264, y: 87 }, size = { x: 360, y: 252 }, FOCUS = { x: 300, y: 200 }, PAD = 90, K = 2 / 3;
  const Art = root.KalandraArrivalArt;
  const stations = {
    mentor: { x: 153, y: 181, label: 'Iara', height: 46, radius: 13 },
    forge: { x: 64, y: 125, label: 'Forja', height: 56, radius: 23 },
    rune:  { x: 146, y: 50, label: 'Encantos', height: 54, radius: 19 },
    gate:  { x: 275, y: 57, label: 'Expedições', height: 79, radius: 26 },
    nest:  { x: 292, y: 191, label: 'Incubadora', height: 48, radius: 22 },
  };
  const LAMPS = [[18, 17], [158, 15], [343, 17], [21, 229], [339, 234]];
  const palette = ['#697880', '#425660', '#31434f'];
  const point = (x, y, z = 0) => {
    const p = M.project(x, y, z);
    return [Math.round(p.x + O.x), Math.round(p.y + O.y)];
  };
  const fpoint = (x, y, z = 0) => { const p = M.project(x, y, z); return [p.x + O.x, p.y + O.y]; };
  const noise = (a, b) => ((Math.imul(a + 41, 73939) ^ Math.imul(b + 87, 648391)) >>> 6) % 100 / 100;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function polygon(g, points, fill, stroke) {
    g.beginPath();
    points.forEach(([x, y, z], i) => g[i ? 'lineTo' : 'moveTo'](...point(x, y, z)));
    g.closePath();
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.stroke(); }
  }
  function box(g, x, y, w, d, h, z, colors = palette) {
    const a = x - w / 2, b = x + w / 2, c = y - d / 2, e = y + d / 2, t = z + h;
    polygon(g, [[a, e, z], [b, e, z], [b, e, t], [a, e, t]], colors[1], '#24333f');
    polygon(g, [[b, c, z], [b, e, z], [b, e, t], [b, c, t]], colors[2], '#24333f');
    polygon(g, [[a, c, t], [b, c, t], [b, e, t], [a, e, t]], colors[0], '#2e414a');
  }
  function rail(g, length, axis) {
    const at = (n, o) => axis === 'n' ? [n, o] : [o, n];
    for (let n = 12; n < length; n += 24) {
      const [x, y] = at(n, 5), way = axis === 'n';
      box(g, x, y, way ? 24 : 7, way ? 7 : 24, 9, 0);
      box(g, x, y, way ? 24 : 9, way ? 9 : 24, 4, 9, ['#7a8985', '#4d5e67', '#334653']);
      if (n % 72 === 12) box(g, x, y, 12, 12, 26, 0);
    }
  }
  function puff(g, x, y, r, body, rim) {
    for (let i = -r; i <= r; i += 2) {
      const h = Math.round(Math.sqrt(r * r - i * i) * .55);
      L.dot(g, x + i, y - h, rim, 2, 2);
      L.dot(g, x + i, y - h + 2, body, 2, h * 2);
    }
  }

  /* ---------- Fundo: céu, luas, ilhas distantes e mar de nuvens (refeito a cada redimensionamento) ---------- */
  function bakeBackdrop(W, H) {
    const BW = W + PAD * 2, c = canvasOf(BW, H), g = c.getContext('2d');
    const ox = Math.round(W / 2 - FOCUS.x + PAD), oy = Math.round(H / 2 - FOCUS.y), horizon = oy + 130;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#04070f');
    sky.addColorStop(clamp((oy - 40) / H, .01, .9), '#0a1226');
    sky.addColorStop(clamp(horizon / H, .05, .95), '#1a2f4c');
    sky.addColorStop(clamp((horizon + 70) / H, .1, .97), '#0f1d33');
    sky.addColorStop(1, '#070d1a');
    g.fillStyle = sky; g.fillRect(0, 0, BW, H);
    // Faixa da galáxia: poeira diagonal bem sutil.
    for (let i = 0; i < BW * 1.4; i++) {
      const u = noise(i, 11) * BW, v = horizon - 40 - (u / BW) * (horizon - 10) + (noise(i, 12) - .5) * 70;
      if (v > 0 && v < horizon - 20) L.dot(g, u, v, noise(i, 13) > .5 ? '#1d2a4a' : '#232a46', 1, 1);
    }
    const stars = Math.round(BW * Math.max(60, horizon) / 260);
    for (let i = 0; i < stars; i++) {
      const x = noise(i, 2) * BW, y = noise(i, 4) * (horizon - 8), k = noise(i, 6);
      L.dot(g, x, y, k > .92 ? '#c8dcff' : k > .6 ? '#5f7ea0' : '#34526a', 1, 1);
    }
    // Luas: halo largo, crescente nítido.
    for (const [x, y, r, halo] of [[476, 64, 14, 60], [520, 88, 5, 22]]) {
      L.glow(g, ox + x, oy + y, halo, '#7fb0d8', .28);
      g.fillStyle = '#b9d4dc'; g.beginPath(); g.arc(ox + x, oy + y, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e8f4f2'; g.beginPath(); g.arc(ox + x + 1, oy + y + 1, r - 2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0a1226'; g.beginPath(); g.arc(ox + x - 4, oy + y - 3, r - 1, 0, Math.PI * 2); g.fill();
    }
    // Serras muito distantes.
    for (let x = 0; x < BW; x += 2) {
      const h = 18 + Math.sin(x * .013) * 9 + Math.sin(x * .041 + 2) * 5 + noise(x, 31) * 3;
      L.dot(g, x, horizon - h, '#15243c', 2, h + 6);
    }
    // Ilhas flutuantes distantes, repetidas para cobrir telas largas.
    for (let k = -3; k <= 3; k++) {
      for (const [i, x, y, w] of [[1, 39, 125, 78], [2, 121, 139, 86], [3, 203, 126, 56], [4, 297, 111, 65], [5, 436, 128, 94], [6, 533, 115, 78], [7, 590, 138, 48]]) {
        const sx = ox + x + k * 640 + (k ? Math.round((noise(i, k + 9) - .5) * 60) : 0), sy = oy + y + (k ? Math.round((noise(k, i) - .5) * 16) : 0);
        if (sx + w < 0 || sx - w > BW) continue;
        for (let n = 0; n < w; n += 4) {
          const f = n / w, q = noise(i + k * 7, n), profile = Math.sin(f * Math.PI);
          const top = Math.round(sy - profile * 19 - Math.round(q * 3) * 2);
          const s = sx + n - w / 2, h = Math.round(14 + profile * 52 + q * 15);
          L.dot(g, s, top, i % 2 ? '#23394e' : '#1c3248', 4, h);
          L.dot(g, s, top, profile > .25 ? '#304c5e' : '#263e52', 4, 3);
          if (q > .51) L.dot(g, s + 2, top + 7, '#172a40', 2, h - 10);
          if (q > .88 && profile > .7) L.dot(g, s + 2, top - 3, '#a18a64', 1, 2);
        }
        if (i % 2) for (let n = 0; n < 4; n++) {
          const a = sx - 15 + n * 12, b = sy - 19 - (n % 2) * 5;
          L.dot(g, a, b, '#263f57', 8, 9);
          L.dot(g, a + 2, b + 2, '#557278', 1, 2);
        }
      }
    }
    const fog = g.createLinearGradient(0, oy + 140, 0, oy + 225);
    fog.addColorStop(0, '#182b4200'); fog.addColorStop(.7, '#253a5266'); fog.addColorStop(1, '#16273b00');
    g.fillStyle = fog; g.fillRect(0, oy + 140, BW, 85);
    // Mar de nuvens abaixo do Pátio.
    const sea = oy + 300;
    if (sea < H + 40) {
      const deep = g.createLinearGradient(0, sea - 30, 0, H);
      deep.addColorStop(0, '#0d1a2e00'); deep.addColorStop(.25, '#101f35'); deep.addColorStop(1, '#0a1424');
      g.fillStyle = deep; g.fillRect(0, sea - 30, BW, H - sea + 30);
      for (let row = 0; row < 6; row++) {
        const y = sea + row * 22 - 10;
        if (y > H + 30) break;
        for (let x = -20; x < BW + 20; x += 26) {
          const q = noise(x + row * 97, row);
          puff(g, x + Math.round(q * 14), y + Math.round(q * 8), 14 + Math.round(q * 12),
            ['#1a2c45', '#18293f', '#152539', '#12213a', '#101d33', '#0e1a2e'][row], ['#2a4363', '#263d5a', '#213752', '#1d314b', '#1a2c45', '#17283f'][row]);
        }
      }
    }
    return { canvas: c, ox, oy, horizon };
  }

  /* ---------- Palco: a ilha do Pátio (piso, muretas, lampiões, rochas pendentes) ---------- */
  function underside(g) {
    // Rocha em cone sob o piso: face esquerda iluminada, direita na sombra, estratos e pontas irregulares.
    const A = fpoint(0, 252, -25), B = fpoint(360, 252, -25), C = fpoint(360, 0, -25);
    const edge = x => x <= B[0] ? A[1] + (B[1] - A[1]) * (x - A[0]) / (B[0] - A[0]) : B[1] + (C[1] - B[1]) * (x - B[0]) / (C[0] - B[0]);
    const tip = B[0] - 8, light = ['#30475a', '#283c4f', '#203244', '#192839', '#121e2e'], shade = ['#22354a', '#1c2c3f', '#162536', '#111d2d', '#0c1624'];
    for (let x = Math.ceil(A[0]); x < C[0]; x += 3) {
      const u = x < tip ? (tip - x) / (tip - A[0]) : (x - tip) / (C[0] - tip), q = noise(x >> 1, 77), top = Math.round(edge(x)) - 1;
      let depth = Math.round(150 * (1 - Math.pow(u, 1.25)) * (.9 + q * .18) + (noise(x >> 3, 5) - .5) * 16);
      if (q > .9) depth += 12 + Math.round(noise(x, 9) * 16); // estalactites
      depth = Math.max(4, depth);
      const pal = x < tip ? light : shade;
      for (let y = 0; y < depth; y += 3) {
        const k = clamp(y / 150 + (noise(x >> 4, y >> 4) - .5) * .25, 0, .99);
        let col = pal[Math.floor(k * pal.length)];
        if ((y + (x >> 2) * 2 + Math.round(noise(x >> 5, 1) * 9)) % 21 < 3) col = x < tip ? '#3a5368' : '#2a3e52'; // estratos
        L.dot(g, x, top + y, col, 3, 3);
      }
      L.dot(g, x, top + depth - 3, x < tip ? '#141f2e' : '#0b1320', 3, 3);
      if (q > .955 && depth > 40) { // cristais do selo incrustados na rocha
        const cy = top + Math.round(depth * (.3 + noise(x, 5) * .4));
        L.glow(g, x + 1, cy, 10, '#53c6c7', .55);
        L.dot(g, x, cy - 2, '#9ff3e6', 2, 4); L.dot(g, x + 1, cy - 4, '#e6fffb', 1, 2);
      }
      if (q > .6 && q < .66) { // raízes e trepadeiras pendendo
        const len = 12 + Math.round(noise(x, 8) * 30), from = Math.round(depth * noise(x, 4) * .6);
        for (let i = 0; i < len; i++) L.dot(g, x + Math.round(Math.sin(i * .35 + x) * 1.2), top + from + i, i % 5 ? '#24402f' : '#3f6b45');
      }
    }
  }
  function bakeStage() {
    const c = canvasOf(600, 540), g = c.getContext('2d');
    underside(g);
    box(g, size.x / 2, size.y / 2, size.x, size.y, 25, -25, ['#4a6066', '#26394c', '#1a2c42']);
    for (const depth of [-7, -15, -22]) {
      L.line(g, ...point(0, 252, depth), ...point(360, 252, depth), '#192d42');
      L.line(g, ...point(360, 0, depth), ...point(360, 252, depth), '#14253a');
      for (let x = (depth === -15 ? 8 : 0); x < 360; x += 19) L.line(g, ...point(x, 252, depth), ...point(x, 252, depth + 6), '#30465a');
      for (let y = (depth === -15 ? 10 : 3); y < 252; y += 20) L.line(g, ...point(360, y, depth), ...point(360, y, depth + 5), '#263d52');
    }
    const stone = ['#455e67', '#3e5663', '#3b5260', '#486470', '#506873'];
    for (let y = 0; y < size.y; y += 18) for (let x = 0; x < size.x; x += 18) {
      const k = noise(x, y), a = x + 18, b = y + 18;
      polygon(g, [[x, y, 0], [a, y, 0], [a, b, 0], [x, b, 0]], stone[Math.floor(k * stone.length)], '#354b59');
      L.line(g, ...point(x + 1, y + 1), ...point(a - 1, y + 1), '#65797b');
      if (k > .64) L.line(g, ...point(x + 6, y + 4), ...point(x + 10, y + 8), '#283f50');
      if (k < .24) { const q = point(x + 10, y + 9); L.dot(g, q[0], q[1], '#718584', 2, 1); }
    }
    for (const [x, y] of [[19, 26], [36, 197], [38, 224], [109, 234], [207, 228], [254, 230], [330, 217], [337, 109], [194, 22], [332, 22], [131, 20], [59, 30]])
      L.garden(g, ...point(x, y), x + y, .82);
    L.seal(g, ...point(196, 151), 48, .5, '#8caca7', '#d4ad73');
    rail(g, 360, 'n'); rail(g, 252, 'w');
    for (const [x, y] of LAMPS) {
      box(g, x, y, 11, 11, 17, 0);
      box(g, x, y, 8, 8, 7, 17, ['#a17b55', '#665146', '#4d4547']);
      const q = point(x, y, 22);
      L.glow(g, ...q, 23, '#ff9b36', .35);
      L.dot(g, q[0] - 1, q[1] - 1, '#ffde8a', 3, 3);
    }
    return c;
  }

  /* ---------- Estações ---------- */
  function forge(g, s, t) {
    const { x, y } = s;
    box(g, x, y, 49, 34, 3, 0);
    box(g, x - 8, y - 7, 27, 16, 24, 3, ['#927d6b', '#6a5551', '#463e47']);
    box(g, x - 8, y - 8, 22, 13, 19, 27, ['#6e6e70', '#5c4e51', '#423b47']);
    box(g, x - 8, y - 8, 25, 16, 3, 46, ['#97785b', '#614d4b', '#453b44']);
    const q = point(x - 8, y + 1, 14);
    L.dot(g, q[0] - 7, q[1] - 4, '#24202d', 14, 9);
    L.ember(g, q[0], q[1] + 2, t);
    box(g, x + 13, y + 9, 14, 12, 10, 3, ['#91715a', '#53464a', '#3f3745']);
    box(g, x + 13, y + 9, 8, 7, 4, 13, ['#8f9b9b', '#52646f', '#3b4859']);
    box(g, x + 13, y + 9, 20, 9, 3, 17, ['#a6b1a8', '#617681', '#374b5b']);
  }
  function rune(g, s, t) {
    const { x, y } = s;
    box(g, x, y, 33, 23, 6, 0);
    box(g, x, y, 23, 15, 17, 6);
    box(g, x, y, 34, 21, 4, 23, ['#6c8e89', '#52686d', '#344d5a']);
    for (const [a, b, h] of [[-8, 1, 9], [0, 1, 16], [9, -2, 10]]) {
      polygon(g, [[x + a - 3, y + b, 27], [x + a + 3, y + b, 27], [x + a + 2, y + b, 27 + h / 2], [x + a, y + b, 27 + h]], '#63b8be', '#427b95');
      polygon(g, [[x + a, y + b, 27 + h], [x + a + 2, y + b, 27 + h / 2], [x + a + 3, y + b, 27], [x + a + 4, y + b - 3, 28]], '#43879f');
    }
    const q = point(x, y, 34);
    L.glow(g, ...q, 29, '#53c6c7', .45 + Math.sin(t * 2) * .08);
    for (let i = 0; i < 5; i++) L.glint(g, q[0] + Math.sin(i * 2.54 + t) * 16, q[1] - 8 + i * 2, '#98cec7');
  }
  function nest(g, s, t) {
    const { x, y } = s;
    box(g, x, y, 41, 25, 4, 0);
    box(g, x, y, 31, 18, 16, 4, ['#967d62', '#615652', '#42474d']);
    box(g, x, y, 36, 20, 4, 20, ['#b6976c', '#786351', '#544e4d']);
    box(g, x, y, 27, 15, 1, 24, ['#62485a', '#4b3d54', '#463b4e']);
    for (const dx of [-11, 11]) {
      box(g, x + dx, y - 4, 4, 4, 10, 25, ['#b59064', '#74665c', '#565059']);
      const q = point(x + dx, y - 4, 37); L.dot(g, q[0] - 1, q[1] - 1, '#eab87b', 3, 3);
    }
    const [a, b] = point(x, y, 30);
    g.fillStyle = '#5b9f9f53'; g.beginPath(); g.ellipse(a, b, 10, 6, 0, Math.PI, 2 * Math.PI); g.lineTo(a + 10, b + 3); g.ellipse(a, b + 3, 10, 4, 0, 0, Math.PI); g.closePath(); g.fill();
    L.loop(g, a, b + 3, 10, .4, '#7baaa0');
    L.glow(g, a, b, 17, '#87bda8', .36);
    if (s.egg) { // ovo aquecendo no berço
      const wob = Math.sin(t * (s.egg === 'ready' ? 9 : 2)) * (s.egg === 'ready' ? 1.2 : .4);
      g.save(); g.translate(a, b - 2); g.rotate(wob * .12);
      g.fillStyle = '#2a1a1a'; g.beginPath(); g.ellipse(0, -3, 5, 6.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f2e6cf'; g.beginPath(); g.ellipse(0, -3, 4, 5.5, 0, 0, Math.PI * 2); g.fill();
      L.dot(g, -2, -5, '#e2553a', 2, 1); L.dot(g, 1, -2, '#e2553a', 2, 1); L.dot(g, -1, 0, '#ffb36b', 1, 1);
      g.restore();
      L.glow(g, a, b - 4, 14, '#ffb36b', .3 + Math.sin(t * 3) * .1);
    }
    L.dot(g, a + Math.sin(t * 2) * 6, b - 3, '#b8ddba');
  }
  function gate(g, s, t) {
    const { x, y } = s;
    box(g, x, y + 5, 54, 37, 4, 0);
    box(g, x, y + 2, 47, 26, 4, 4);
    const band = (r, z, a) => [x + Math.cos(a) * r, y, z + 24 + Math.sin(a) * r];
    for (const dx of [-25, 25]) {
      box(g, x + dx, y, 11, 12, 22, 8, ['#8b8f82', '#5c6970', '#385360']);
      box(g, x + dx, y, 15, 12, 4, 27);
    }
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * i / 16, b = Math.PI * (i + 1) / 16;
      polygon(g, [band(19, 8, a), band(28, 8, a), band(28, 8, b), band(19, 8, b)], i % 2 ? '#728989' : '#536c79', '#304854');
      L.line(g, ...point(...band(20, 8, a)), ...point(...band(20, 8, b)), '#cbb288');
    }
    polygon(g, [[x - 18, y + .3, 8], [x + 18, y + .3, 8], ...Array.from({ length: 17 }, (_, i) => band(18, 8, Math.PI * i / 16))], '#163846', '#23495d');
    const [a, b] = point(x, y, 24);
    // Redemoinho do portal: arcos girando dentro do arco de pedra.
    g.save(); g.beginPath(); g.ellipse(a, b + 4, 13, 17, 0, 0, Math.PI * 2); g.clip();
    for (let i = 0; i < 26; i++) {
      const ang = i * 2.4 + t * (1.2 + (i % 3) * .4), r = (i * 3.7 + t * 9) % 17;
      L.dot(g, a + Math.cos(ang) * r * .8, b + 4 + Math.sin(ang) * r, i % 4 ? '#3aa3a3' : '#c8fff4', i % 6 ? 1 : 2);
    }
    g.restore();
    L.glow(g, a, b, 37, '#36afa9', .55 + Math.sin(t * 1.7) * .08, .85);
    for (let i = 0; i < 21; i++) {
      const p = point(x + Math.sin(t * 1.4 + i * 2.6) * (6 + i % 13), y + .5, 11 + ((i * 2.74 + t * 5) % 36));
      L.dot(g, ...p, i % 5 ? '#4a9c9c' : '#ace9d5', i % 5 ? 1 : 2);
    }
  }
  const renderStation={forge,rune,nest,gate};

  /* Ponto diante da estação onde Aurora para ao "ir até" ela. */
  function approach(id) {
    const s = stations[id], dx = 196 - s.x, dy = 150 - s.y, d = Math.hypot(dx, dy) || 1, r = id==='mentor'?38:s.radius+10;
    return { x: clamp(s.x + dx / d * r, 16, size.x - 16), y: clamp(s.y + dy / d * r, 16, size.y - 17) };
  }

  function create(canvas, opts = {}) {
    const g = canvas.getContext('2d');
    const stage = bakeStage(), h = { x: 196, y: 154, walking: 0, face: 'up' };
    const spr = new Image(), idle = new Image();
    spr.src = 'santuario/assets/warden.png'; idle.src = 'santuario/assets/idle.png';
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const keys = new Set(), vectors = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    let wearingMantle = false, conversation = null;
    let tutorialSuspended=false;
    let active = false, frozen = false, fall = 1, time = 0, last = 0, target = null, arrive = null, near = null, frame = 0, look = 99;
    let W = 600, H = 365, zoom = 1, back = null, vignette = null, cssW = 0, cssH = 0, listenAt = 0, stepCount = 0, beacon = null, portalFlash = 0;
    const cam = { x: 0, y: 0, tx: 0, ty: 0 };
    const parts = [], flashes = [], rings = [];
    const LOOK = [[.7, 'down'], [1.35, 'left'], [2, 'right'], [2.7, 'down']];
    const twinkles = Array.from({ length: 34 }, (_, i) => ({ u: noise(i, 41), v: noise(i, 43), p: noise(i, 47) * 6.28, s: .6 + noise(i, 49) * 1.6 }));
    let shooting = null;
    const strips = {};

    function resize() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height || (r.width === cssW && r.height === cssH)) return;
      cssW = r.width; cssH = r.height;
      const portrait = cssH > cssW * 1.1, coreW = portrait ? 405 : 545, coreH = portrait ? 300 : 352;
      zoom = Math.min(cssW / coreW, cssH / coreH);
      W = Math.round(cssW / zoom); H = Math.round(cssH / zoom);
      canvas.width = W; canvas.height = H;
      back = bakeBackdrop(W, H);
      vignette = canvasOf(W, H);
      const v = vignette.getContext('2d'), grad = v.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .32, W / 2, H / 2, Math.hypot(W, H) * .62);
      grad.addColorStop(0, '#02040a00'); grad.addColorStop(1, '#02040acc');
      v.fillStyle = grad; v.fillRect(0, 0, W, H);
    }
    const offset = () => [Math.round(W / 2 - FOCUS.x + cam.x), Math.round(H / 2 - FOCUS.y + cam.y)];
    function toCss(x, y) { const [ox, oy] = offset(); return [(x + ox) * cssW / W, (y + oy) * cssH / H]; }

    function walk(x, y, dt) {
      const speed = 112, inside = (a, b) => a >= 14 && a <= size.x - 14 && b >= 14 && b <= size.y - 15 &&
        Object.values(stations).every(s => Math.hypot(a - s.x, b - s.y) > s.radius);
      const px = h.x, py = h.y, nextX = px + x * speed * dt;
      if (inside(nextX, py)) h.x = nextX;
      const nextY = py + y * speed * dt;
      if (inside(h.x, nextY)) h.y = nextY;
      const moved = Math.hypot(h.x - px, h.y - py);
      if (moved) {
        h.walking += moved;
        const d = M.worldToScreen({ x, y });
        h.face = Math.abs(d.x) > Math.abs(d.y) ? d.x < 0 ? 'left' : 'right' : d.y < 0 ? 'up' : 'down';
        const steps = Math.floor(h.walking / 30);
        if (steps !== stepCount) { stepCount = steps; opts.onStep?.(); }
      }
      return moved > 0;
    }
    function faceToward(id) {
      const s = stations[id], d = M.worldToScreen({ x: s.x - h.x, y: s.y - h.y });
      h.face = Math.abs(d.x) > Math.abs(d.y) ? d.x < 0 ? 'left' : 'right' : d.y < 0 ? 'up' : 'down';
    }

    /* ---------- Partículas ---------- */
    function spawn(p) { if (parts.length < 500) parts.push(Object.assign({ vx: 0, vy: 0, vz: 0, grav: 0, size: 1, seed: Math.random() * 6.28 }, p, { max: p.life })); }
    function ambient(dt) {
      if (motion.matches) return;
      const flies = parts.reduce((n, p) => n + (p.kind === 'fly'), 0);
      if (flies < 16 && Math.random() < dt * 6) spawn({ kind: 'fly', x: 20 + Math.random() * 320, y: 20 + Math.random() * 212, z: 6 + Math.random() * 26, life: 4 + Math.random() * 5, color: Math.random() < .7 ? '#d8f59a' : '#9ff3e6' });
      const f = stations.forge;
      if (Math.random() < dt * 7) spawn({ kind: 'ember', x: f.x - 8 + (Math.random() - .5) * 6, y: f.y - 8, z: 48, vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, vz: 16 + Math.random() * 18, life: 1 + Math.random() * 1.4, color: Math.random() < .6 ? '#ffb347' : '#ff7a2e' });
      const r = stations.rune;
      if (Math.random() < dt * 2.5) spawn({ kind: 'mote', x: r.x + (Math.random() - .5) * 18, y: r.y + (Math.random() - .5) * 10, z: 30, vz: 10 + Math.random() * 8, life: 1.6 + Math.random(), color: Math.random() < .5 ? '#9ff3e6' : '#c9a6ff' });
      const n = stations.nest;
      if (Math.random() < dt * 1.2) spawn({ kind: 'mote', x: n.x + (Math.random() - .5) * 10, y: n.y, z: 30, vz: 6 + Math.random() * 6, life: 1.4, color: '#b8ddba' });
    }
    function burst(id, kind) {
      const s = stations[id];
      const add = (n, fn) => { for (let i = 0; i < n; i++) spawn(fn(i)); };
      if (kind === 'forge') {
        flashes.push({ x: s.x + 13, y: s.y + 9, z: 20, r: 60, color: '#ffb347', life: .5, max: .5 });
        for (const delay of [0, .32, .64]) setTimeout(() => add(18, () => {
          const a = Math.random() * 6.28, v = 30 + Math.random() * 60;
          return { kind: 'spark', x: s.x + 13, y: s.y + 9, z: 21, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 40 + Math.random() * 70, grav: 190, life: .5 + Math.random() * .6, color: Math.random() < .5 ? '#ffe08a' : '#ff9a3c' };
        }), delay * 1000 + 120);
        rings.push({ x: s.x, y: s.y, r0: 10, r1: 60, life: .7, max: .7, color: '#ffcf7a' });
      } else if (kind === 'rune') {
        flashes.push({ x: s.x, y: s.y, z: 34, r: 70, color: '#7fe8ff', life: 1, max: 1 });
        add(46, i => ({ kind: 'spiral', x: s.x, y: s.y, z: 26, orbit: 6 + (i % 7) * 3, ang: i * .8, vz: 22 + Math.random() * 26, life: 1.2 + Math.random() * .8, color: i % 3 ? '#9ff3e6' : '#c9a6ff', size: i % 5 ? 1 : 2 }));
        rings.push({ x: s.x, y: s.y, r0: 6, r1: 70, life: 1, max: 1, color: '#8ff0ff' });
      } else if (kind === 'incubate' || kind === 'hatch') {
        const big = kind === 'hatch';
        flashes.push({ x: s.x, y: s.y, z: 30, r: big ? 90 : 50, color: big ? '#fff1c4' : '#ffb36b', life: big ? 1.2 : .8, max: big ? 1.2 : .8 });
        add(big ? 60 : 22, () => {
          const a = Math.random() * 6.28, v = big ? 20 + Math.random() * 50 : 8 + Math.random() * 14;
          return { kind: 'spark', x: s.x, y: s.y, z: 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 30 + Math.random() * 50, grav: big ? 60 : 20, life: .9 + Math.random() * .9, color: Math.random() < .5 ? '#ffe08a' : big ? '#ffffff' : '#ffb36b', size: Math.random() < .3 ? 2 : 1 };
        });
        rings.push({ x: s.x, y: s.y, r0: 8, r1: big ? 90 : 46, life: 1, max: 1, color: '#ffd28a' });
      } else if (kind === 'portal') {
        portalFlash = 1.6;
        add(80, i => ({ kind: 'vortex', x: s.x + Math.cos(i) * 60, y: s.y + Math.sin(i) * 60, z: 10 + Math.random() * 40, cx: s.x, cy: s.y, life: 1.4 + Math.random() * .6, color: i % 3 ? '#7ff5e6' : '#ffffff', size: i % 4 ? 1 : 2 }));
      } else if (kind === 'arrive') {
        const p = approach('gate');
        flashes.push({ x: p.x, y: p.y, z: 18, r: 80, color: '#8ff5ea', life: 1.4, max: 1.4 });
        rings.push({ x: p.x, y: p.y, r0: 4, r1: 80, life: 1.1, max: 1.1, color: '#8ff5ea' });
        add(40, () => { const a = Math.random() * 6.28, v = 20 + Math.random() * 50; return { kind: 'spark', x: p.x, y: p.y, z: 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 20 + Math.random() * 40, grav: 40, life: .8 + Math.random() * .7, color: '#9ff3e6' }; });
      }
    }
    function updateParts(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        if (p.kind === 'fly') { p.x += Math.sin(time * 1.3 + p.seed) * 6 * dt; p.y += Math.cos(time * 1.1 + p.seed * 2) * 6 * dt; p.z += Math.sin(time * 2 + p.seed) * 4 * dt; continue; }
        if (p.kind === 'spiral') { p.ang += dt * 5; p.orbit *= 1 - dt * .4; p.z += p.vz * dt; continue; }
        if (p.kind === 'vortex') { const k = Math.min(1, dt * 2.6); p.x += (p.cx - p.x) * k; p.y += (p.cy - p.y) * k; p.z += (24 - p.z) * k; continue; }
        p.vz -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.kind === 'ember') { p.vx += Math.sin(time * 3 + p.seed) * 10 * dt; }
        if (p.z < 0 && p.grav) { p.z = 0; p.vz *= -.35; p.vx *= .6; p.vy *= .6; }
      }
    }
    function drawParts() {
      for (const p of parts) {
        const a = p.kind === 'fly' ? Math.min(1, p.life, (p.max - p.life) * 2) * (.55 + .45 * Math.sin(time * 4 + p.seed * 3)) : Math.min(1, p.life / p.max * 1.6);
        let x = p.x, y = p.y;
        if (p.kind === 'spiral') { x += Math.cos(p.ang) * p.orbit; y += Math.sin(p.ang) * p.orbit; }
        const [sx, sy] = fpoint(x, y, p.z);
        g.globalAlpha = clamp(a, 0, 1);
        if (p.kind === 'fly' || p.size > 1) { g.globalCompositeOperation = 'lighter'; L.glow(g, sx, sy, p.kind === 'fly' ? 5 : 4, p.color, .6); g.globalCompositeOperation = 'source-over'; }
        L.dot(g, sx, sy, p.color, p.size, p.size);
      }
      g.globalAlpha = 1;
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]; f.life -= lastDt;
        if (f.life <= 0) { flashes.splice(i, 1); continue; }
        const [sx, sy] = fpoint(f.x, f.y, f.z);
        L.glow(g, sx, sy, f.r, f.color, f.life / f.max);
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.life -= lastDt;
        if (r.life <= 0) { rings.splice(i, 1); continue; }
        const k = 1 - r.life / r.max, rad = r.r0 + (r.r1 - r.r0) * (1 - (1 - k) ** 3);
        isoRing(r.x, r.y, rad, r.color, 1 - k, 0);
      }
    }
    function isoRing(x, y, rad, color, alpha, spin, dashed) {
      const [cx, cy] = fpoint(x, y), rx = rad * K * Math.SQRT2, ry = rx / 2, n = Math.max(16, Math.round(rx * 1.6));
      g.globalAlpha = clamp(alpha, 0, 1);
      for (let i = 0; i < n; i++) {
        if (dashed && (i % 6) > 3) continue;
        const a = spin + i / n * Math.PI * 2;
        L.dot(g, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, color);
      }
      g.globalAlpha = 1;
    }

    /* ---------- Céu animado ---------- */
    function aurora(bx, by) {
      if (!back) return;
      const base = by + Math.max(22, Math.min(back.horizon * .3, back.oy + 20));
      g.save(); g.globalCompositeOperation = 'screen';
      const t = motion.matches ? 0 : time;
      for (const [col, amp, speed, off, alpha] of [['#2fe3a8', 22, .18, 0, .2], ['#5aa8ff', 16, .12, 2.1, .16], ['#b77dff', 12, .22, 4.2, .1]]) {
        const strip = strips[col] ||= (() => {
          const c = canvasOf(1, 64), s = c.getContext('2d'), grad = s.createLinearGradient(0, 0, 0, 64);
          grad.addColorStop(0, col + '00'); grad.addColorStop(.35, col); grad.addColorStop(1, col + '00');
          s.fillStyle = grad; s.fillRect(0, 0, 1, 64); return c;
        })();
        for (let x = 0; x < W; x += 3) {
          const u = x - bx, wave = Math.sin(u * .008 + t * speed + off) * amp + Math.sin(u * .021 + t * speed * 1.7 + off) * amp * .45;
          const y = Math.round(base + wave + off * 6), len = 26 + Math.sin(u * .012 + t * .3 + off) * 14;
          g.globalAlpha = alpha * (.55 + .45 * Math.sin(u * .015 - t * .5 + off));
          g.drawImage(strip, x, y, 3, len);
        }
      }
      g.restore();
    }
    function skyDetails(bx, by, dt) {
      if (!back) return;
      for (const s of twinkles) {
        const x = Math.round(s.u * W), y = Math.round(by + s.v * Math.max(30, back.horizon - 40));
        const a = .35 + .65 * Math.max(0, Math.sin(time * s.s + s.p));
        g.globalAlpha = a; L.dot(g, x, y, '#e7f0ff');
        if (a > .9) { g.globalAlpha = a * .5; L.dot(g, x - 1, y, '#9fb8e0', 3, 1); L.dot(g, x, y - 1, '#9fb8e0', 1, 3); }
      }
      g.globalAlpha = 1;
      if (motion.matches) return;
      if (!shooting && Math.random() < dt * .05) shooting = { x: Math.random() * W, y: by + Math.random() * Math.max(30, back.horizon * .5), life: .9 };
      if (shooting) {
        shooting.life -= dt; shooting.x += 220 * dt; shooting.y += 90 * dt;
        for (let i = 0; i < 14; i++) { g.globalAlpha = (1 - i / 14) * Math.min(1, shooting.life * 2); L.dot(g, shooting.x - i * 2.4, shooting.y - i, '#ffffff'); }
        g.globalAlpha = 1;
        if (shooting.life <= 0) shooting = null;
      }
    }
    function wisps(ox, oy, front) {
      if (motion.matches && front) return;
      const base = oy + (front ? 330 : 255);
      g.globalAlpha = front ? .5 : .35;
      for (let i = 0; i < 9; i++) {
        const w = 70 + noise(i, front ? 3 : 5) * 90, speed = front ? 7 : 3;
        const x = ((noise(i, 7) * (W + 300) + time * speed * (1 + i % 3 * .3)) % (W + 300)) - 150;
        const y = base + noise(i, 9) * 50 + (front ? 20 : 0);
        for (let k = 0; k < w; k += 4) {
          const hgt = Math.round(Math.sin(k / w * Math.PI) * (front ? 9 : 6));
          L.dot(g, x + k, y - hgt, front ? '#2a4466' : '#22395a', 4, hgt * 2 + 1);
        }
      }
      g.globalAlpha = 1;
    }

    /* ---------- Aurora (personagem) ---------- */
    function hero(moving) {
      const [x, y] = point(h.x, h.y), image = moving ? spr : idle;
      const lift = fall < .64 && !motion.matches ? Math.round(90 * (1 - fall / .64) ** 2) : 0;
      L.glow(g, x, y - 12, 34, '#ffd9a0', .16); // luz quente ao redor de Aurora
      g.fillStyle = '#0c1c2ab2'; g.beginPath(); g.ellipse(x, y, 11, 4, 0, 0, Math.PI * 2); g.fill();
      if (fall > .55 && fall < .9 && !motion.matches) {
        const k = (fall - .55) / .35;
        for (let i = 0; i < 11; i++) L.dot(g, x + Math.cos(i * 2.6) * 24 * k, y + Math.sin(i * 2.6) * 10 * k - 4 * Math.sin(k * Math.PI), '#9ca6a1', 2);
      }
      if (!wearingMantle) {
        const pose=look<.34 && !motion.matches?'land':conversation?.mode;
        Art.teen(g,x,y-lift,h.face,time,moving?h.walking:null,pose,motion.matches);
      } else if (image.complete && image.naturalWidth) {
        const view = h.face === 'up' ? 1 : h.face === 'down' ? 0 : 2;
        const f = moving ? Math.floor(h.walking / 8) % 8 : Math.floor(time * 3.6) % 4;
        g.save(); g.translate(x, y - lift);
        if (look < .5 && !motion.matches) g.scale(1, .78 + .22 * look / .5);
        if (h.face === 'left') g.scale(-1, 1);
        g.drawImage(image, 48 * f, 48 * view, 48, 48, -24, -44, 48, 48); g.restore();
      }
      if (wearingMantle && look > .35 && look < 2.5) {
        const bob = Math.round(Math.sin(time * 5) * 1.5);
        g.fillStyle = '#f5e7ca'; g.fillRect(x + 7, y - 58 + bob, 9, 11); g.fillStyle = '#0b1728';
        g.fillRect(x + 9, y - 56 + bob, 5, 1); g.fillRect(x + 13, y - 55 + bob, 1, 2); g.fillRect(x + 11, y - 53 + bob, 2, 2); g.fillRect(x + 11, y - 50 + bob, 2, 1);
      }
    }
    function beam(id) { // coluna de luz sobre a estação do objetivo atual
      const s = stations[id], [x, y] = point(s.x, s.y, 0), a = .22 + Math.sin(time * 2.2) * .06;
      const grad = g.createLinearGradient(0, y - 150, 0, y);
      grad.addColorStop(0, '#ffe7a000'); grad.addColorStop(.7, '#ffe7a0'); grad.addColorStop(1, '#ffe7a000');
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.fillStyle = grad;
      g.fillRect(x - 9, y - 150, 18, 150); g.globalAlpha = a * .6; g.fillRect(x - 3, y - 150, 6, 150); g.restore();
    }

    let lastDt = 0;
    function tick(now) {
      if(tutorialSuspended){last=now;if(active)frame=requestAnimationFrame(tick);return;}
      if (!active) return;
      resize();
      const dt = Math.min(.04, (now - last) / 1000 || 0); last = now; time += dt; fall += dt; lastDt = dt;
      let x = 0, y = 0, moving = false, strength = 1;
      if (!frozen) for (const key of keys) { x += vectors[key][0]; y += vectors[key][1]; }
      const pad = !frozen && opts.gamepad?.();
      if (pad?.x || pad?.y) { ({x,y} = pad); strength = Math.min(1, Math.hypot(x,y)); }
      if ((x || y) && look < .5) x = y = 0;
      if (x || y) { target = null; arrive = null; look = 99; ({ x, y } = M.screenToWorld({ x, y })); moving = walk(x * strength, y * strength, dt); }
      else if (target) {
        x = target.x - h.x; y = target.y - h.y; const d = Math.hypot(x, y);
        if (d < 3 || !(moving = walk(x / d, y / d, dt))) {
          target = null;
          if (arrive) { const cb = arrive; arrive = null; faceToward(cb.id); cb.fn(); }
        }
      }
      const next = Object.keys(stations).find(k => Math.hypot(h.x - stations[k].x, h.y - stations[k].y) < 44) || null;
      if (next !== near) { near = next; opts.onNear?.(near); }
      if (look < 99) { look += dt; const beat = LOOK.find(b => look < b[0]); if (beat && !target) h.face = beat[1]; else if (!beat) look = 99; }
      cam.x += (cam.tx - cam.x) * Math.min(1, dt * 5); cam.y += (cam.ty - cam.y) * Math.min(1, dt * 5);
      ambient(dt); updateParts(dt);

      const [ox, oy] = offset(), bx = Math.round(-PAD + cam.x * .3), by = Math.round(cam.y * .3);
      g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
      g.drawImage(back.canvas, bx, by);
      aurora(bx, by); skyDetails(bx, by, dt);
      g.setTransform(1, 0, 0, 1, Math.round(cam.x * .6), Math.round(cam.y * .6)); wisps(W / 2 - FOCUS.x, H / 2 - FOCUS.y, false);
      g.setTransform(1, 0, 0, 1, ox, oy);
      g.drawImage(stage, 0, 0);
      for (const [lx, ly] of LAMPS) { // lampiões tremulando
        const q = point(lx, ly, 22), fl = .32 + Math.sin(time * 9 + lx) * .05 + Math.sin(time * 23 + ly) * .03;
        L.glow(g, q[0], q[1], 30, '#ff9b36', fl);
      }
      if (time < 3.2 && !motion.matches) { const q = point(196, 151); L.glow(g, q[0], q[1], 70, '#9ff3ff', .55 * (1 - time / 3.2)); }
      if (beacon && !motion.matches) beam(beacon);
      if (near && !conversation) isoRing(stations[near].x, stations[near].y, stations[near].radius + 7, '#ffd98a', .75 + Math.sin(time * 4) * .2, time * .8, true);
      if (target) isoRing(target.x, target.y, 5 + Math.sin(time * 8), '#f5e7ca', .8, 0);
      const mentor=stations.mentor;
      const elapsed=conversation?time-conversation.started:time;
      const pose=conversation?.mode||'idle';
      const flip=M.project(h.x-mentor.x,h.y-mentor.y).x<-5;
      const ordered=Object.entries(renderStation).map(([id,draw])=>{
        const s=stations[id];return {depth:s.x+s.y,draw:()=>draw(g,s,motion.matches?0:time)};
      });
      ordered.push({depth:mentor.x+mentor.y,draw:()=>Art.mentor(g,...point(mentor.x,mentor.y),elapsed,pose,flip,motion.matches)});
      if(conversation && opts.portrait && !motion.matches){
        const frame=Math.floor(elapsed*24);
        if(frame!==conversation.frame){
          Art.portrait(opts.portrait,frame/24,pose,false,{talk:conversation.talk});
          conversation.frame=frame;
        }
      }
      ordered.push({ depth: h.x + h.y, draw: () => hero(moving) });
      ordered.sort((a, b) => a.depth - b.depth).forEach(o => o.draw());
      drawParts();
      if (portalFlash > 0) { portalFlash -= dt; const s = stations.gate, q = point(s.x, s.y, 24); L.glow(g, q[0], q[1], 40 + (1.6 - portalFlash) * 160, '#bffcf4', Math.min(1, portalFlash)); }
      g.setTransform(1, 0, 0, 1, Math.round(cam.x * 1.2), Math.round(cam.y * 1.2)); wisps(W / 2 - FOCUS.x, H / 2 - FOCUS.y, true);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(vignette, 0, 0);
      // Etiquetas DOM acompanham as estações.
      if (opts.markers) for (const [id, el] of Object.entries(opts.markers)) {
        const s = stations[id], [mx, my] = toCss(...point(s.x, s.y, s.height));
        el.style.transform = `translate3d(${mx.toFixed(1)}px,${Math.max(my, 70).toFixed(1)}px,0)`;
      }
      if (opts.onListen && now - listenAt > 100) {
        listenAt = now;
        const [hx] = point(h.x, h.y), map = {};
        for (const [id, s] of Object.entries(stations)) {
          const d = Math.hypot(h.x - s.x, h.y - s.y), k = clamp(1 - d / 270, 0, 1);
          map[id] = { gain: k * k * (id === 'gate' ? .9 : 1) + (id === 'gate' ? .05 : 0), pan: clamp((point(s.x, s.y)[0] - hx) / 170, -1, 1) * .85 };
        }
        opts.onListen(map);
      }
      frame = requestAnimationFrame(tick);
    }
    addEventListener('keydown', e => {
      if (!active || frozen || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest?.('input,select,textarea')) return;
      if (vectors[e.code]) { e.preventDefault(); keys.add(e.code); }
      if ((e.code === 'KeyF' || e.code === 'KeyE') && near && !e.repeat) { e.preventDefault(); opts.onInteract?.(near); }
    });
    addEventListener('keyup', e => keys.delete(e.code));
    addEventListener('blur', () => keys.clear());
    canvas.addEventListener('pointerdown', e => {
      if (frozen || look < .5) return; look = 99;
      const r = canvas.getBoundingClientRect(), [ox, oy] = offset();
      const x = (e.clientX - r.left) * W / r.width - ox, y = (e.clientY - r.top) * H / r.height - oy;
      // Clique sobre uma estação: Aurora vai até ela e interage.
      for (const [id, s] of Object.entries(stations)) {
        const [sx, sy] = point(s.x, s.y, s.height * .45);
        if (Math.abs(x - sx) < 24 && Math.abs(y - sy) < s.height * .55 + 8) return void api.walkTo(id, () => opts.onInteract?.(id));
      }
      const p = M.unproject(x - O.x, y - O.y);
      if (p.x > 12 && p.x < size.x - 12 && p.y > 12 && p.y < size.y - 12) { target = p; arrive = null; opts.onMove?.(); }
    });
    addEventListener('resize', () => { cssW = 0; });
    const api = {
      start(arrival) {
        look = 99; time = 0; parts.length = 0;
        if (arrival === 'landed' || arrival === 'standing') { h.x = 196; h.y = 154; h.face = 'down'; fall = .56; look = 0; }
        else if (arrival === 'portal') { Object.assign(h, approach('gate'), { face: 'down' }); fall = 1; setTimeout(() => burst('gate', 'arrive'), 60); }
        else fall = arrival ? 0 : 1;
        if (!active) { active = true; last = performance.now(); frame = requestAnimationFrame(tick); }
      },
      stop() { active = false; keys.clear(); cancelAnimationFrame(frame); },
      suspendTutorial(on){tutorialSuspended=!!on;keys.clear();},
      freeze(on) { frozen = !!on; if (on) { keys.clear(); target = null; arrive = null; } },
      walkTo(id, fn) {
        if (!stations[id]) return;
        look = 99;
        const distance=Math.hypot(h.x-stations[id].x,h.y-stations[id].y);
        const side=M.project(h.x-stations[id].x,h.y-stations[id].y).x;
        if(distance<44 && (id!=='mentor'||Math.abs(side)>26)){
          faceToward(id);fn?.();return;
        }
        target=approach(id);
        if(id==='mentor' && side<0){
          const s=stations.mentor;
          target={x:2*s.x-target.x,y:2*s.y-target.y};
        }
        arrive={id,fn:fn||(()=>{})};
      },
      /* Área coberta por painéis (px de CSS): a câmera recentra a ilha no espaço livre, puxando para a estação aberta. */
      setInset({ right = 0, bottom = 0, top = 0 } = {}, focusId = null) {
        let fx = 0, fy = 0;
        if (focusId && (right || bottom)) { const [sx, sy] = point(stations[focusId].x, stations[focusId].y, 20); fx = (FOCUS.x - sx) * .18; fy = (FOCUS.y - sy) * .12; }
        cam.tx = -right / 2 * W / (cssW || 1) + fx; cam.ty = (top - bottom) / 2 * H / (cssH || 1) + fy;
      },
      highlight(id) { beacon = stations[id] ? id : null; },
      setMantle(on, show = false) {
        wearingMantle = on;
        if (!show) return;
        flashes.push({x:h.x,y:h.y,z:17,r:64,color:'#c4ffe6',life:1,max:1});
        rings.push({x:h.x,y:h.y,r0:5,r1:38,life:.8,max:.8,color:'#ffeabb'});
        for (let i=0;i<24;i++) spawn({kind:'spiral',x:h.x,y:h.y,z:7,ang:i*.72,orbit:8+i%9,vz:27+i%14,life:.6+i%7*.12,color:i%3?'#94e8cd':'#ffeabb'});
      },
      setConversation(mode,talk){
        conversation=mode?{mode,started:time,talk:talk??3.2,frame:-1}:null;
        if(mode){
          faceToward('mentor');
          if(opts.portrait)Art.portrait(opts.portrait,0,mode,motion.matches);
        }
      },
      setEgg(state) { stations.nest.egg = state || null; },
      burst,
      // Posição de uma estação em pixels CSS (para efeitos de tela, como o vórtice do portal).
      screenOf(id, z = 24) { const s = stations[id]; return s ? toCss(...point(s.x, s.y, z)) : null; },
      get near() { return near; },
    };
    return api;
  }
  root.KalandraCourtyard = { create, stations, point };
})(window);

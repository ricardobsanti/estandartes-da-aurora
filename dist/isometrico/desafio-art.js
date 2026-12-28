/*
 * Desafio (0.57), parte desenhada: o que as marcas, a postura quebrada, o estopim, a emboscada e a
 * sombra da Aurora mostram na sala. Tudo em pontos inteiros, com três tons por marca. O que gira em
 * volta de uma criatura passa por trás do corpo e volta pela frente.
 */
(function (root) {
  'use strict';
  const X = root.AuroraDesafio, M = root.AuroraRoomModel, R = root.AuroraRender, TAU = Math.PI * 2, r = Math.round;
  let corpos = null; // na segunda passada do chão: caixas dos corpos, que continuam na frente dos anéis
  const dot = (g, x, y, c, w = 1, h = w) => {
    if (corpos && corpos.some(q => Math.abs(x - q.x) < q.w && y < q.y - 1 && y > q.y - q.h)) return;
    g.fillStyle = c; g.fillRect(r(x), r(y), w, h);
  };
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const at = (o, x, y) => { const z = M.elevation(x, y), p = M.project(x, y, z); return { x: o.x + p.x, y: o.y + p.y }; };
  const ALTURA = { mariposa: 26, larva: 8, cascudo: 11, sentinela: 26, regente: 30, guardiaoPonte: 34, cervalAntigo: 40, tocoVivo: 22, louvaOrquidea: 24, escudeiro: 22 };
  const peito = e => ALTURA[e.type] || 16;
  const ABERTA = ['#7a4a2a', '#ffc85c', '#fffdf0'];

  // Anel de pontos no chão: elipse 2:1, com falhas e brilho que anda.
  function anel(g, p, rx, tons, t, { gap = .3, seed = 0, gira = 0, larg = 1 } = {}) {
    const n = Math.max(10, r(rx * 3.4 / larg));
    for (let i = 0; i < n; i++) {
      if (hash(i * 3.7 + seed) < gap) continue;
      const a = i / n * TAU + gira, k = (Math.sin(a * 2 - t * 3) + 1) / 2;
      dot(g, p.x + Math.cos(a) * rx, p.y + Math.sin(a) * rx * .5, tons[k > .72 ? 2 : k > .3 ? 1 : 0], larg, 1);
    }
  }

  /* ---------- No chão, antes dos corpos ---------- */
  const SINAL = { // três traços do símbolo de cada marca, em coordenadas do chão
    couraca: [[-4, -3], [-4, 0], [-3, 2], [0, 4], [3, 2], [4, 0], [4, -3], [0, -3]],
    vulto: [[-5, 1], [-3, -1], [-1, 1], [1, -1], [3, 1], [5, -1]],
    estopim: [[0, -4], [-1, -2], [1, -1], [-2, 1], [2, 1], [0, 3]],
    elo: [[-4, 0], [-3, -2], [-1, -2], [0, 0], [1, 2], [3, 2], [4, 0]],
  };
  function chao(g, w, o, t, reduced) {
    const d = w.desafio;
    if (!w.battle) for (const e of w.enemies) {
      const m = X.MARCAS[e.marca];
      if (!m || e.dying >= 0) continue;
      const p = at(o, e.x, e.y), rx = 13 + (e.radius || 9) * .6;
      anel(g, p, rx, m.tons, reduced ? 0 : t, { seed: e.id, gap: .12, larg: 2 });
      for (let i = 0; i < 4; i++) { // o símbolo repetido nos quatro cantos do anel
        const a = i * TAU / 4 + TAU / 8, cx = p.x + Math.cos(a) * rx, cy = p.y + Math.sin(a) * rx * .5;
        for (const [x, y] of SINAL[e.marca]) dot(g, cx + x * .6, cy + y * .6, m.tons[2]);
      }
    }
    if (!d) return;
    for (const s of d.sinais) { // de onde vai sair cada criatura da segunda leva
      const p = at(o, s.x, s.y), k = clamp(s.t / s.life);
      anel(g, p, 5 + 11 * (1 - (1 - k) ** 2), ['#7a4ec0', '#b48aff', '#f3e9ff'], t, { gap: .08, gira: k * 2, larg: 2 });
      if (!reduced) for (let i = 0; i < 9; i++) {
        const q = (k * 2.2 + hash(i + s.x)) % 1, a = i / 9 * TAU + k * 3;
        dot(g, p.x + Math.cos(a) * 9 * (1 - q * .5), p.y + Math.sin(a) * 4.5 * (1 - q * .5) - q * 22 * k, q < .4 ? '#e2ccff' : q < .75 ? '#7a4ec0' : '#2a1d3f');
      }
    }
    for (const z of d.estopins) { // o círculo fecha sobre a brasa: quando chega ao centro, estoura
      const p = at(o, z.x, z.y), k = clamp(z.t / z.life), R0 = z.r * M.K, tons = X.MARCAS.estopim.tons, pisca = Math.floor(z.t * (6 + 16 * k)) % 2;
      anel(g, p, R0, tons, t, { gap: .05, seed: 3, larg: 2 });
      anel(g, p, Math.max(3, R0 * (1 - k)), [tons[1], tons[2], '#fffbe0'], t * 3, { gap: .08, seed: 8, larg: 2 });
      for (let i = 0; i < 26; i++) { // rachaduras em brasa que correm da borda para o meio
        const a = hash(i * 5.1) * TAU, dd = (.2 + .8 * hash(i * 2.3)) * R0;
        if (hash(i * 9.7) < k + .15) dot(g, p.x + Math.cos(a) * dd, p.y + Math.sin(a) * dd * .5, tons[(i + pisca) % 3], i % 3 ? 1 : 2, 1);
      }
      for (let y = 0; y < 5; y++) dot(g, p.x - (3 - Math.abs(y - 2)), p.y - 7 + y, pisca ? '#fffbe0' : tons[y < 2 ? 2 : 1], 2 * (3 - Math.abs(y - 2)));
    }
  }

  /* ---------- Em volta do corpo: metade atrás, metade na frente ---------- */
  function volta(g, q, e, w, t, frente) {
    if (e.dying >= 0 || w.battle) return;
    const z = peito(e) + (e.type === 'mariposa' ? 0 : 0), m = X.MARCAS[e.marca], rad = (e.radius || 9) + 5;
    const lado = a => Math.sin(a) > 0 === frente;
    if (m && !(e.marca === 'couraca' && e.rachada)) {
      const n = e.marca === 'couraca' ? 4 : e.marca === 'elo' ? 5 : 3, v = e.marca === 'vulto' ? 4.4 : 1.9;
      for (let i = 0; i < n; i++) for (let j = 0; j < (e.marca === 'vulto' ? 5 : 3); j++) {
        const a = i / n * TAU + t * v - j * .16;
        if (!lado(a)) continue;
        const x = q.x + Math.cos(a) * rad, y = q.y - z + Math.sin(a) * rad * .42 + Math.sin(t * 2 + i) * 1.5, c = m.tons[2 - Math.min(2, j)];
        if (e.marca === 'couraca') { if (!j) { dot(g, x - 2, y - 3, m.tons[0], 5, 6); dot(g, x - 1, y - 2, m.tons[1], 3, 4); dot(g, x - 1, y - 2, m.tons[2], 1, 2); } }
        else if (e.marca === 'elo') { if (!j) { dot(g, x - 1, y - 1, m.tons[1], 3); dot(g, x, y, m.tons[2]); } else dot(g, x, y + j, c); }
        else dot(g, x, y - (e.marca === 'estopim' ? j * 1.4 : 0), c, j ? 1 : 2);
      }
    }
    if (e.aberto > 0) { // de guarda aberta: lascas de luz rodam baixas em torno da cabeça
      const k = clamp(e.aberto / (e.abertoTotal || 1)), n = 5, R0 = rad * (.75 + .1 * Math.sin(t * 5));
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + t * 3.4;
        if (!lado(a) || i / n >= k + .19) continue;
        const x = r(q.x + Math.cos(a) * R0), y = r(q.y - z * 1.7 - 5 + Math.sin(a) * R0 * .36);
        dot(g, x, y - 2, ABERTA[1], 1, 5); dot(g, x - 2, y, ABERTA[1], 5, 1); dot(g, x, y, ABERTA[2]);
      }
    }
  }
  const tras = (g, q, e, w, t) => volta(g, q, e, w, t, false), frente = (g, q, e, w, t) => volta(g, q, e, w, t, true);

  /* Luz que cada coisa lança no chão: sem ela, a sombra da sala apagaria os avisos. */
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  function luzes(w) {
    if (w.battle) return [];
    const out = [];
    for (const e of w.enemies) {
      if (e.dying >= 0) continue;
      if (e.type === 'sombra') out.push({ x: e.x, y: e.y, z: 16, radius: 84, color: [150, 118, 226], soft: true });
      else if (e.marca && !e.rachada) out.push({ x: e.x, y: e.y, z: 10, radius: 62, color: rgb(X.MARCAS[e.marca].tons[1]), soft: true });
    }
    for (const s of w.desafio?.sinais || []) out.push({ x: s.x, y: s.y, z: 8, radius: 30 + 34 * clamp(s.t / s.life), color: [170, 130, 240], soft: true });
    for (const z of w.desafio?.estopins || []) out.push({ x: z.x, y: z.y, z: 10, radius: z.r * (1.5 + .5 * clamp(z.t / z.life)), color: [255, 140, 70], soft: true });
    for (const f of w.fx) if (f.kind === 'estopim' && f.t < .6) out.push({ x: f.x, y: f.y, z: 18, radius: 130 * (1 - f.t / .6), color: [255, 170, 90], soft: true });
    return out;
  }

  /* ---------- Por cima: elos, quebra de postura e estouro ---------- */
  const PECA = [[0, -3], [1, -2], [2, 0], [1, 2], [0, 3], [-1, 1], [-2, 0], [-1, -2]];
  function cima(g, w, o, t, reduced) {
    // A metade da frente volta a brilhar depois da sombra do salão.
    corpos = [...w.enemies.filter(e => e.dying < 0), w.hero].map(e => ({ ...at(o, e.x, e.y), w: e === w.hero ? 9 : (e.radius || 9) + 3, h: e === w.hero ? 34 : peito(e) * 1.9 }));
    g.save(); g.globalAlpha = .8; chao(g, w, o, t, reduced); g.restore();
    corpos = null;
    for (const e of w.enemies) if (e.type === 'sombra' && e.dying < 0 && silh) {
      const p = at(o, e.x, e.y); g.save(); const tapa = w.hero.x + w.hero.y > e.x + e.y && Math.hypot(w.hero.x - e.x, w.hero.y - e.y) < 46;
      if (!tapa) { g.globalAlpha = .62; g.drawImage(silh, r(p.x) - 72, r(p.y) - 104); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3; g.drawImage(tela, r(p.x) - 72, r(p.y) - 104); }
      g.restore();
    }
    for (const e of w.enemies) if ((e.marca || e.aberto > 0) && e.dying < 0) frente(g, at(o, e.x, e.y), e, w, t);
    for (const l of w.desafio?.elos || []) {
      if (l.de.dying >= 0 || l.para.dying >= 0) continue;
      const a = at(o, l.de.x, l.de.y), b = at(o, l.para.x, l.para.y), n = r(Math.hypot(b.x - a.x, b.y - a.y) / 4), k = l.t / l.life, tons = X.MARCAS.elo.tons;
      for (let i = 0; i <= n; i++) {
        const f = i / n, on = clamp(1 - Math.abs(f - k * 1.2) * 3.2);
        if (on <= 0) continue;
        dot(g, a.x + (b.x - a.x) * f, a.y - peito(l.de) + (b.y - peito(l.para) - a.y + peito(l.de)) * f - Math.sin(f * Math.PI) * 14 + Math.sin(f * 9 + t * 8), tons[on > .7 ? 2 : on > .35 ? 1 : 0], on > .6 ? 2 : 1);
      }
    }
    for (const f of w.fx) {
      if (f.kind === 'postura') {
        const p = at(o, f.x, f.y), n = f.big ? 16 : 10, y0 = p.y - (f.z || 14);
        for (let i = 0; i < n; i++) { // cacos da guarda: saltam, giram, escurecem e encolhem até um ponto
          const a = i / n * TAU + hash(i) * .5, life = .42 + .3 * hash(i * 3), k = f.t / life;
          if (k >= 1) continue;
          const d = (f.big ? 38 : 24) * (1 - (1 - k) ** 2) * (.6 + .5 * hash(i * 7)), x = p.x + Math.cos(a) * d, y = y0 + Math.sin(a) * d * .6 + 26 * k * k - 8 * k, s = 1 - k * .8, c = ABERTA[k < .3 ? 2 : k < .66 ? 1 : 0];
          const gx = Math.cos(k * 5 + i), gy = Math.sin(k * 5 + i);
          for (const [u, v] of PECA) dot(g, x + (u * gx - v * gy) * s, y + (u * gy + v * gx) * s, c);
          dot(g, x, y, k < .5 ? '#ffffff' : c);
        }
        if (f.t < .2) anel(g, { x: p.x, y: y0 }, (f.big ? 34 : 20) * (f.t / .2), ABERTA, t, { gap: .25 });
      } else if (f.kind === 'estopim') {
        const p = at(o, f.x, f.y), R0 = f.r * M.K, tons = ['#6e2030', '#b83a2c', '#ee6b2c', '#ffa53c', '#ffdf7e', '#fffbe0'];
        if (f.t < .34) { const k = f.t / .34; for (let j = 0; j < 3; j++) anel(g, p, R0 * (1 - (1 - k) ** 2) - j * 2, [tons[2], tons[4], tons[5]], t, { gap: .1 + k * .6, seed: j }); }
        for (let i = 0; i < 30; i++) { // línguas de fogo baixas, que sobem e se apagam em cinza
          const a = hash(i * 3.3) * TAU, d = Math.sqrt(hash(i * 1.7)) * R0, t0 = hash(i * 8.1) * .16, life = .38 + .34 * hash(i * 4.7), k = (f.t - t0) / life;
          if (k < 0 || k >= 1) continue;
          const H = r((9 + 9 * hash(i)) * Math.sin(Math.PI * Math.min(1, k * 1.25 + .1))), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * .5;
          for (let h = 0; h < H; h++) { const u = h / H, ww = Math.max(1, r(3 * (1 - u))); dot(g, x - ww / 2 + Math.sin(h * .6 + i + f.t * 16) * u * 2, y - h, tons[clamp(5 - Math.floor(u * 3 + k * 3), 0, 5)], ww, 1); }
          if (!reduced) dot(g, x + Math.sin(i + f.t * 6) * 3, y - 12 - 26 * k, tons[k < .5 ? 4 : 1]);
        }
      }
    }
  }

  /* ---------- A sombra da Aurora ---------- */
  // O mesmo desenho da Aurora, pintado de noite: só os contornos e os olhos guardam alguma luz.
  let tela = null, tinta = null;
  function pose(e) {
    const s = M.worldToScreen(e.dir || { x: 0, y: 1 }), face = Math.abs(s.x) > Math.abs(s.y) ? (s.x < 0 ? 'left' : 'right') : s.y < 0 ? 'up' : 'down';
    const T = root.AuroraTuning, cfg = T.enemies.sombra, h = { x: 0, y: 0, face, hp: 1, maxHp: 1, state: 'move', t: e.t, combo: 0, walk: e.walk || 0, moving: !!e.moving, invul: 0, lift: 0, echo: true, groundProjection: true, attackDir: s, aimDir: s };
    const g = e.golpe || 0;
    if (e.state === 'windup' || e.state === 'lunge') {
      const step = T.combo[g];
      h.state = 'attack'; h.combo = g; h.attackStep = { ...step, arma: 'starter' };
      h.t = e.state === 'windup' ? step.windup * Math.min(.98, e.t / cfg.windup[g]) : step.windup + step.active * Math.min(1, e.t / cfg.active);
    } else if (e.state === 'mira') { h.state = 'attack'; h.attackStep = { ...T.combo[1], arma: 'starter' }; h.t = T.combo[1].windup * .6; }
    else if (e.state === 'passo') { h.state = 'attack'; h.combo = 1; h.attackStep = { ...T.combo[1], arma: 'starter' }; h.t = T.combo[1].windup + .05; }
    else if (e.state === 'rola') { h.state = 'roll'; h.t = e.t / cfg.rola * T.roll.duration; }
    else if (e.state === 'stagger') { h.state = 'hurt'; h.t = .2; }
    else if (e.state === 'idle') h.moving = false;
    return h;
  }
  function sombra(g, e, q, w, t, reduced) {
    if (!tela) { tela = document.createElement('canvas'); tela.width = tela.height = 144; tinta = tela.getContext('2d'); }
    const c = tinta; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, 144, 144);
    c.save(); c.translate(72, 104); R.drawHero(c, pose(e), t, null); c.restore();
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = e.dying >= 0 ? .9 : w.time - e.hitAt < .07 ? .9 : .66; c.fillStyle = w.time - e.hitAt < .07 ? '#f4e9ff' : '#2c1a52'; c.fillRect(0, 0, 144, 144); c.globalAlpha = 1;
    const x = r(q.x), y = r(q.y), some = e.dying >= 0 ? clamp(1 - e.dying / .32) : 1;
    g.fillStyle = 'rgba(8,4,18,.55)'; g.beginPath(); g.ellipse(x, y, 11, 4, 0, 0, TAU); g.fill();
    g.save(); g.globalAlpha *= some;
    g.drawImage(contorno(), x - 72, y - 104); // contorno violeta de um ponto: separa a figura escura do chão escuro
    g.drawImage(tela, x - 72, y - 104); g.restore();
    if (e.dying >= 0) return;
    // Fumaça que sobe do corpo, em pontos.
    if (!reduced) for (let i = 0; i < 10; i++) { const k = (t * .7 + hash(i * 3.1)) % 1; dot(g, x + (hash(i) - .5) * 16 + Math.sin(k * 5 + i) * 2, y - 6 - hash(i * 7) * 18 - k * 16, k < .35 ? '#9a74d8' : k < .7 ? '#50348a' : '#2a1d3f', k < .3 ? 2 : 1); }
    if (['windup', 'mira'].includes(e.state) && Math.floor(e.t * 18) % 2) { const s = M.worldToScreen(e.dir); for (let i = 4; i < (e.state === 'mira' ? 60 : 18); i += 4) dot(g, x + s.x * i, y - 10 + s.y * i * .5, i % 8 ? '#b48aff' : '#e2ccff', 2); }
  }
  let silh = null, sg = null;
  function contorno() {
    if (!silh) { silh = document.createElement('canvas'); silh.width = silh.height = 144; sg = silh.getContext('2d'); }
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, 144, 144);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) sg.drawImage(tela, dx, dy);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#8a62d6'; sg.fillRect(0, 0, 144, 144);
    sg.globalCompositeOperation = 'destination-out'; sg.drawImage(tela, 0, 0);
    return silh;
  }

  root.AuroraDesafioArt = { chao, tras, frente, cima, sombra, luzes };
})(window);

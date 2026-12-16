/* Riqueza e vida do cenário isométrico — arte procedural própria.
 * Leitura das salas do Moonlighter aplicada (sem copiar arte): chão com manchas orgânicas de
 * musgo/umidade, entulho e lajotas soltas, tufos que balançam com o vento e abrem passagem
 * para o herói, trepadeiras caindo das paredes, buracos com névoa, ratos, mariposas nas luzes,
 * fachos de luz com poeira, esporos luminosos e pó caindo do teto nos golpes fortes.
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon, { INNER, DOOR } = D, TAU = Math.PI * 2;
  const WALL_TOP = 60; // altura (px de tela) do topo das paredes do fundo
  const P = (o, x, y) => { const q = root.AuroraIso.proj(x, y); return { x: q.x + o.x, y: q.y + o.y }; };
  const R = Math.round;
  // ?nitido=1 desliga a névoa de profundidade (comparação/desempenho).
  if (new URLSearchParams(location.search).has('nitido') && root.AuroraIso) root.AuroraIso.fog = false;

  // Quantidades por ambiente.
  const THEMES = {
    entry: { moss: 4, damp: 3, dust: 2, tufts: 18, vines: 4, rubble: 8, tiles: 7, bones: 2, spore: '190,230,200', shafts: 1, rats: 1 },
    gallery: { moss: 3, damp: 2, dust: 4, tufts: 12, vines: 5, rubble: 12, tiles: 10, bones: 3, spore: '230,220,180', shafts: 2, rats: 1 },
    cistern: { moss: 8, damp: 5, dust: 0, tufts: 34, vines: 9, rubble: 5, tiles: 5, bones: 0, spore: '140,240,215', shafts: 1, rats: 2 },
    ossuary: { moss: 2, damp: 2, dust: 6, tufts: 8, vines: 3, rubble: 9, tiles: 9, bones: 14, spore: '220,225,205', shafts: 1, rats: 2, dry: true },
    sanctum: { moss: 3, damp: 2, dust: 2, tufts: 12, vines: 5, rubble: 5, tiles: 5, bones: 2, spore: '150,225,230', shafts: 2, rats: 0 },
    default: { moss: 3, damp: 3, dust: 2, tufts: 12, vines: 4, rubble: 7, tiles: 6, bones: 3, spore: '200,230,210', shafts: 1, rats: 1 },
  };

  const inFloor = (rand, m = 14) => ({ x: INNER.x0 + m + rand() * (INNER.x1 - INNER.x0 - 2 * m), y: INNER.y0 + m + rand() * (INNER.y1 - INNER.y0 - 2 * m) });
  const nearDoor = (room, x, y, r = 34) => Object.keys(room.doors).some((d) => Math.hypot(x - DOOR[d].x, y - DOOR[d].y) < r);
  const inPit = (room, x, y, pad = 4) => room.props.some((p) => p.pit && ((x - p.x) / (p.pit.rx + pad)) ** 2 + ((y - p.y) / (p.pit.ry + pad)) ** 2 < 1);

  function shape(g, o, pts, color) {
    g.fillStyle = color; g.beginPath();
    pts.forEach(([x, y], i) => { const p = P(o, x, y); if (i) g.lineTo(R(p.x), R(p.y)); else g.moveTo(R(p.x), R(p.y)); });
    g.closePath(); g.fill();
  }
  function ragged(rand, x, y, rx, ry, n = 16, lo = 0.72, hi = 1.12) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = lo + rand() * (hi - lo); pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    return pts;
  }
  const scale = (pts, cx, cy, k, dy = 0) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k + dy]);

  // Mancha orgânica em camadas (borda suave sem desfoque) + pontilhado de textura.
  function blob(g, o, rand, x, y, rx, ry, color, alpha, speck) {
    const pts = ragged(rand, x, y, rx, ry, 18, 0.62, 1.15);
    for (let l = 0; l < 3; l++) { g.globalAlpha = alpha * (0.45 + l * 0.25); shape(g, o, scale(pts, x, y, 1 - l * 0.24), color); }
    g.globalAlpha = 1;
    if (!speck) return;
    for (let i = 0; i < (rx * ry) / 22; i++) {
      const a = rand() * TAU, k = Math.sqrt(rand()) * 0.85, p = P(o, x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
      g.fillStyle = speck[Math.floor(rand() * speck.length)];
      g.fillRect(R(p.x), R(p.y), rand() < 0.3 ? 2 : 1, 1);
    }
  }

  // Lajota solta: placa isométrica levemente erguida, com aresta escura e brilho na borda.
  function looseTile(g, o, rand, x, y) {
    const w = 8 + rand() * 7, d = 6 + rand() * 6, sk = (rand() - 0.5) * 4;
    const pts = [[x, y], [x + w, y + sk], [x + w + sk, y + d], [x + sk, y + d - sk]];
    g.save(); g.translate(0, 1); shape(g, o, pts, '#141b1f'); g.restore();
    shape(g, o, pts, rand() < 0.5 ? '#3d4b51' : '#46555a');
    const a = P(o, pts[0][0], pts[0][1]), b = P(o, pts[1][0], pts[1][1]);
    g.fillStyle = '#6b7a7c'; g.fillRect(R(Math.min(a.x, b.x)), R(Math.min(a.y, b.y)), R(Math.abs(b.x - a.x)) || 1, 1);
    if (rand() < 0.5) { const c = P(o, x + w * 0.5, y + d * 0.5); g.fillStyle = '#273136'; g.fillRect(R(c.x - 2), R(c.y), 4, 1); }
  }

  // Grupo de pedrinhas (algumas com musgo por cima).
  function rubble(g, o, rand, x, y, n, mossy) {
    for (let i = 0; i < n; i++) {
      const p = P(o, x + (rand() - 0.5) * 16, y + (rand() - 0.5) * 12);
      const w = 2 + Math.floor(rand() * 3), h = 1 + Math.floor(rand() * 2);
      g.fillStyle = 'rgba(4,8,11,.45)'; g.fillRect(R(p.x) + 1, R(p.y) + 1, w, h + 1);
      g.fillStyle = '#2a3337'; g.fillRect(R(p.x), R(p.y), w, h + 1);
      g.fillStyle = '#5a6669'; g.fillRect(R(p.x), R(p.y), w, h);
      g.fillStyle = '#86918d'; g.fillRect(R(p.x), R(p.y), 1, 1);
      if (mossy && rand() < 0.45) { g.fillStyle = rand() < 0.5 ? '#5f8a4f' : '#4c7444'; g.fillRect(R(p.x), R(p.y) - 1, w, 1); }
    }
  }

  function bone(g, o, rand, x, y) {
    const p = P(o, x, y), len = 3 + Math.floor(rand() * 4), v = rand() < 0.5;
    g.fillStyle = 'rgba(4,8,11,.4)'; g.fillRect(R(p.x) + 1, R(p.y) + 1, v ? 1 : len, v ? len : 1);
    g.fillStyle = '#c9c4ac';
    if (v) { g.fillRect(R(p.x), R(p.y), 1, len); g.fillRect(R(p.x) - 1, R(p.y), 3, 1); g.fillRect(R(p.x) - 1, R(p.y) + len - 1, 3, 1); }
    else { g.fillRect(R(p.x), R(p.y), len, 1); g.fillRect(R(p.x), R(p.y) - 1, 1, 3); g.fillRect(R(p.x) + len - 1, R(p.y) - 1, 1, 3); }
    if (rand() < 0.25) { g.fillStyle = '#d9d4bc'; g.fillRect(R(p.x) + 4, R(p.y) - 3, 4, 3); g.fillStyle = '#29302f'; g.fillRect(R(p.x) + 5, R(p.y) - 2, 1, 1); g.fillRect(R(p.x) + 7, R(p.y) - 2, 1, 1); }
  }

  // Buraco: borda irregular de lajotas quebradas, parede interna visível no lado do fundo e abismo.
  function pit(g, o, rand, p) {
    const { rx, ry } = p.pit;
    const hole=ragged(rand,p.x,p.y,rx,ry,20,.93,1.02),rim=scale(hole,p.x,p.y,1.2),c=P(o,p.x,p.y);
    const inner=hole.map(([x,y])=>P(o,x,y)),outer=rim.map(([x,y])=>P(o,x,y));
    const path=pts=>{g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](R(q.x),R(q.y)));g.closePath();};
    // A continuous ring of fractured stone seals the opening on every side.
    path(outer);g.fillStyle='#202c30';g.fill();
    for(let i=0;i<inner.length;i++){
      const j=(i+1)%inner.length,a=inner[i],b=inner[j],oa=outer[i],ob=outer[j];
      path([oa,ob,b,a]);g.fillStyle=['#657471','#4c5c5d','#77817a','#536464'][i%4];g.fill();
      g.strokeStyle='#263638';g.lineWidth=1;g.stroke();
      g.strokeStyle='#8a9385';g.beginPath();g.moveTo(R(oa.x),R(oa.y));g.lineTo(R(ob.x),R(ob.y));g.stroke();
    }
    g.save();path(inner);g.clip();
    const top=Math.min(...inner.map(q=>q.y)),bottom=Math.max(...inner.map(q=>q.y));
    const depth=g.createLinearGradient(0,top,0,bottom);depth.addColorStop(0,'#24373d');depth.addColorStop(.45,'#101e25');depth.addColorStop(1,'#03080e');
    g.fillStyle=depth;g.fillRect(c.x-rx*2,top-1,rx*4,bottom-top+3);
    // Inner masonry descends vertically in screen space; it never shifts sideways.
    for(let i=0;i<inner.length;i++){
      const a=inner[i],b=inner[(i+1)%inner.length];if((a.y+b.y)/2>c.y)continue;
      path([a,b,{x:b.x,y:b.y+8},{x:a.x,y:a.y+8}]);g.fillStyle=i%2?'#304148':'#3b4c50';g.fill();
      g.strokeStyle='#17272e';g.lineWidth=1;g.stroke();
      g.beginPath();g.moveTo(R((a.x+b.x)/2),R((a.y+b.y)/2));g.lineTo(R((a.x+b.x)/2),R((a.y+b.y)/2+4));g.stroke();
    }
    const shadow=g.createLinearGradient(0,top+3,0,bottom);shadow.addColorStop(0,'rgba(2,7,12,0)');shadow.addColorStop(.7,'rgba(2,7,12,.65)');shadow.addColorStop(1,'#02060b');g.fillStyle=shadow;g.fillRect(c.x-rx*2,top,rx*4,bottom-top+1);
    for(let i=0;i<inner.length;i+=3){const q=inner[i];if(q.y>c.y)continue;g.fillStyle='#52654b';for(let k=0;k<5;k++)g.fillRect(R(q.x+Math.sin(k+i)),R(q.y+k),1,1);}
    g.restore();
    path(inner);g.strokeStyle='#121f24';g.lineWidth=1;g.stroke();
  }

  function bake(g, room, seed, o) {
    const theme = THEMES[room.isoTheme] || THEMES.default;
    const rand = D.rng(seed + 4049);
    const life = { tufts: [], vines: [], rats: [], shafts: [], spores: [], dust: [], wisps: [], theme, last: 0, hitstop: 0 };
    g.save();
    // tudo restrito ao piso
    g.beginPath();
    [[INNER.x0, INNER.y0], [INNER.x1, INNER.y0], [INNER.x1, INNER.y1], [INNER.x0, INNER.y1]].forEach(([x, y], i) => { const q = P(o, x, y); if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); });
    g.closePath(); g.clip();
    for (let i = 0; i < theme.damp; i++) { const c = inFloor(rand, 0); blob(g, o, rand, c.x, c.y, 26 + rand() * 34, 20 + rand() * 26, '#121c22', 0.32, null); }
    for (let i = 0; i < theme.moss; i++) {
      // musgo prefere os cantos e a base das paredes
      const c = rand() < 0.6 ? { x: rand() < 0.5 ? INNER.x0 + rand() * 40 : INNER.x1 - rand() * 40, y: INNER.y0 + rand() * (INNER.y1 - INNER.y0) } : inFloor(rand, 10);
      blob(g, o, rand, c.x, c.y, 18 + rand() * 30, 14 + rand() * 22, theme.dry ? '#4f5640' : '#2f4a35', 0.42, theme.dry ? ['#6f7656', '#5d6449'] : ['#4f7a48', '#5f8c51', '#3d6040', '#77a35e']);
    }
    for (let i = 0; i < theme.dust; i++) { const c = inFloor(rand, 6); blob(g, o, rand, c.x, c.y, 20 + rand() * 26, 16 + rand() * 20, '#8b8a78', 0.12, ['#9a988a', '#7e7c6e']); }
    // faixa de sujeira acumulada na base das paredes do fundo
    for (let t = INNER.x0; t < INNER.x1; t += 3) { const p = P(o, t, INNER.y0 + 2 + rand() * 4); g.fillStyle = rand() < 0.5 ? 'rgba(20,28,30,.5)' : 'rgba(60,80,60,.35)'; g.fillRect(R(p.x), R(p.y), 2, 1); }
    for (let t = INNER.y0; t < INNER.y1; t += 3) { const p = P(o, INNER.x0 + 2 + rand() * 4, t); g.fillStyle = rand() < 0.5 ? 'rgba(20,28,30,.5)' : 'rgba(60,80,60,.35)'; g.fillRect(R(p.x), R(p.y), 2, 1); }
    for (let i = 0; i < theme.tiles; i++) { const c = inFloor(rand, 12); if (!inPit(room, c.x, c.y, 10)) looseTile(g, o, rand, c.x, c.y); }
    for (let i = 0; i < theme.rubble; i++) {
      // entulho junto das paredes e das colunas, como queda de reboco
      const wall = rand() < 0.55, c = wall ? (rand() < 0.5 ? { x: INNER.x0 + 6 + rand() * 14, y: INNER.y0 + 10 + rand() * (INNER.y1 - INNER.y0 - 20) } : { x: INNER.x0 + 10 + rand() * (INNER.x1 - INNER.x0 - 20), y: INNER.y0 + 6 + rand() * 14 }) : inFloor(rand, 16);
      if (!inPit(room, c.x, c.y, 6)) rubble(g, o, rand, c.x, c.y, 3 + Math.floor(rand() * 5), !theme.dry);
    }
    for (let i = 0; i < theme.bones; i++) { const c = inFloor(rand, 14); if (!inPit(room, c.x, c.y, 6)) bone(g, o, rand, c.x, c.y); }
    for (const p of room.props) if (p.pit) pit(g, o, rand, p);
    g.restore();

    // ----- camadas animadas (posições fixas, desenho por quadro) -----
    const blocked = (x, y) => nearDoor(room, x, y, 30) || inPit(room, x, y, 6) || D.blockedLocal(room, x, y, 2, true);
    for (let i = 0, tries = 0; i < theme.tufts && tries < 400; tries++) {
      const edge = rand() < 0.55;
      const c = edge ? (rand() < 0.5 ? { x: INNER.x0 + 3 + rand() * 10, y: INNER.y0 + 8 + rand() * (INNER.y1 - INNER.y0 - 16) } : { x: INNER.x0 + 8 + rand() * (INNER.x1 - INNER.x0 - 16), y: INNER.y0 + 3 + rand() * 10 }) : inFloor(rand, 10);
      if (blocked(c.x, c.y)) continue;
      // tufos em pequenos grupos
      const n = 1 + Math.floor(rand() * 3);
      for (let k = 0; k < n && i < theme.tufts; k++, i++) life.tufts.push({ x: c.x + (rand() - 0.5) * 10, y: c.y + (rand() - 0.5) * 8, blades: 3 + Math.floor(rand() * 3), h: 3 + Math.floor(rand() * 4), seed: rand() * 10, lean: 0 });
    }
    life.tufts.sort((a, b) => a.x + a.y - (b.x + b.y));
    for (let i = 0, tries = 0; i < theme.vines && tries < 80; tries++) {
      const side = rand() < 0.5 ? 'n' : 'w';
      const t = side === 'n' ? INNER.x0 + 14 + rand() * (INNER.x1 - INNER.x0 - 28) : INNER.y0 + 14 + rand() * (INNER.y1 - INNER.y0 - 28);
      const door = side === 'n' ? DOOR.n.x : DOOR.w.y;
      if (room.doors[side] && Math.abs(t - door) < 40) continue;
      if (life.vines.some((v) => v.side === side && Math.abs(v.t - t) < 14)) continue;
      const strands = [];
      for (let s = 0; s < 2 + Math.floor(rand() * 3); s++) strands.push({ dx: (s - 1.5) * 3 + (rand() - 0.5) * 2, len: 22 + Math.floor(rand() * 34), phase: rand() * TAU });
      life.vines.push({ side, t, strands, cap: 6 + Math.floor(rand() * 8) });
      i++;
    }
    for (let i = 0; i < theme.rats; i++) { const c = inFloor(rand, 20); life.rats.push({ x: c.x, y: c.y, tx: c.x, ty: c.y, wait: 1 + rand() * 3, face: 1, step: 0, speed: 0, rand: D.rng(seed + 77 + i) }); }
    for (let i = 0; i < theme.shafts; i++) { const c = inFloor(rand, 50); life.shafts.push({ x: c.x, y: c.y, phase: rand() * TAU, w: 16 + rand() * 10 }); }
    for (let i = 0; i < 16; i++) { const c = inFloor(rand, 0); life.spores.push({ x: c.x, y: c.y, z: rand() * 50, phase: rand() * TAU, speed: 3 + rand() * 5 }); }
    for (const p of room.props) if (p.pit) for (let i = 0; i < 3; i++) life.wisps.push({ p, phase: rand() * 4, dx: (rand() - 0.5) * p.pit.rx });
    room.isoLife = life;
  }

  // Força do vento num ponto da tela (brisa + rajadas da masmorra).
  const wind = (time, x) => (root.AuroraWind ? root.AuroraWind.at(time, x) : Math.sin(time * 1.3 + x * 0.013) * 0.4);

  function onWall(g, o, side, t, fn) {
    const q = P(o, side === 'n' ? t : INNER.x0, side === 'n' ? INNER.y0 : t);
    g.save(); g.translate(R(q.x), R(q.y - WALL_TOP)); g.transform(1, side === 'n' ? 0.5 : -0.5, 0, 1, 0, 0); fn(); g.restore();
  }

  function drawVines(g, life, o, time) {
    for (const v of life.vines) onWall(g, o, v.side, v.t, () => {
      // tufo de musgo no topo da parede
      g.fillStyle = '#2f4a32'; g.fillRect(-v.cap / 2 - 1, -1, v.cap + 2, 3);
      g.fillStyle = '#4f7a48'; g.fillRect(-v.cap / 2, -2, v.cap, 2);
      g.fillStyle = '#77a35e'; g.fillRect(-v.cap / 2 + 1, -2, 2, 1);
      const w = wind(time, v.t * 1.4);
      for (const s of v.strands) {
        for (let y = 0; y < s.len; y++) {
          const k = (y / s.len) ** 1.5;
          const x = s.dx + Math.sin(time * 1.6 + s.phase + y * 0.12) * k * 1.6 + w * k * 2.4;
          g.fillStyle = '#2c4a33'; g.fillRect(R(x), y, 2, 1);
          if (y % 3 === 1) { g.fillStyle = y % 6 === 1 ? '#6a9a55' : '#4c7444'; g.fillRect(R(x) + (y % 6 === 1 ? 2 : -2), y - 1, 2, 2); }
          if (y % 12 === 9) { g.fillStyle = '#8dbb66'; g.fillRect(R(x) + 1, y + 1, 1, 1); }
        }
      }
    });
  }

  function drawTufts(g, world, life, o, time) {
    const h = world.hero, dry = life.theme.dry;
    for (const t of life.tufts) {
      const base = P(o, t.x, t.y);
      // o herói (e quem rola por cima) afasta o capim
      let push = 0;
      const d = Math.hypot(h.x - t.x, h.y - t.y);
      if (d < 16) { const hs = P(o, h.x, h.y); push = Math.sign(base.x - hs.x || 1) * (1 - d / 16) * 3.5; }
      t.lean += (push - t.lean) * 0.25;
      const sway = wind(time, base.x) * 1.4 + Math.sin(time * 2.2 + t.seed) * 0.35 + t.lean;
      for (let b = 0; b < t.blades; b++) {
        const bx = R(base.x + (b - t.blades / 2) * 1.6), hh = t.h - (b % 2);
        for (let y = 0; y < hh; y++) {
          const k = y / hh;
          g.fillStyle = y === hh - 1 ? (dry ? '#a39d72' : '#8fbf6e') : y < 2 ? (dry ? '#5d5a42' : '#3e6340') : (dry ? '#7d7a58' : (b % 2 ? '#5f8f4f' : '#6ea25a'));
          g.fillRect(R(bx + sway * k * k + (b - t.blades / 2) * k * 0.6), R(base.y - y), 1, 1);
        }
      }
    }
  }

  function updateRats(world, room, life, dt) {
    const h = world.hero;
    for (const r of life.rats) {
      const dh = Math.hypot(h.x - r.x, h.y - r.y);
      if (dh < 46 && r.speed < 100) {
        // foge para o ponto da parede mais distante do herói
        let best = null;
        for (let i = 0; i < 8; i++) {
          const c = r.rand() < 0.5 ? { x: r.rand() < 0.5 ? INNER.x0 + 6 : INNER.x1 - 6, y: INNER.y0 + 10 + r.rand() * (INNER.y1 - INNER.y0 - 20) } : { x: INNER.x0 + 10 + r.rand() * (INNER.x1 - INNER.x0 - 20), y: r.rand() < 0.5 ? INNER.y0 + 6 : INNER.y1 - 6 };
          if (inPit(room, c.x, c.y)) continue;
          if (!best || Math.hypot(c.x - h.x, c.y - h.y) > Math.hypot(best.x - h.x, best.y - h.y)) best = c;
        }
        if (best) { r.tx = best.x; r.ty = best.y; r.speed = 120; r.wait = 0; }
      }
      const dx = r.tx - r.x, dy = r.ty - r.y, dist = Math.hypot(dx, dy);
      if (dist < 2) {
        r.speed = 0;
        r.wait -= dt;
        if (r.wait <= 0) {
          const c = { x: r.x + (r.rand() - 0.5) * 90, y: r.y + (r.rand() - 0.5) * 70 };
          c.x = Math.max(INNER.x0 + 6, Math.min(INNER.x1 - 6, c.x)); c.y = Math.max(INNER.y0 + 6, Math.min(INNER.y1 - 6, c.y));
          if (!inPit(room, c.x, c.y)) { r.tx = c.x; r.ty = c.y; r.speed = 45 + r.rand() * 25; }
          r.wait = 1.2 + r.rand() * 3.5;
        }
      } else {
        const s = Math.min(dist, r.speed * dt);
        r.x += (dx / dist) * s; r.y += (dy / dist) * s; r.step += s;
        const sx = dx - dy; if (Math.abs(sx) > 0.5) r.face = sx > 0 ? 1 : -1; // direção na tela
      }
    }
  }

  function drawRats(g, life, o) {
    for (const r of life.rats) {
      const p = P(o, r.x, r.y), x = R(p.x), y = R(p.y), f = r.face, run = r.speed > 0, leg = run ? Math.floor(r.step / 3) % 2 : 0;
      g.fillStyle = 'rgba(3,8,11,.35)'; g.fillRect(x - 3, y, 7, 1);
      g.fillStyle = '#2b2528'; g.fillRect(x - 3, y - 3, 6, 2);
      g.fillStyle = '#3f3639'; g.fillRect(x - 2, y - 4, 4, 1);
      g.fillRect(x + (f > 0 ? 3 : -4), y - 3, 1, 1); // focinho
      g.fillStyle = '#c99a9a'; g.fillRect(x + (f > 0 ? 4 : -5), y - 2, 1, 1);
      g.fillStyle = '#d8c9b0'; g.fillRect(x + (f > 0 ? 2 : -3), y - 4, 1, 1); // orelha
      g.fillStyle = '#7a5a5c'; g.fillRect(x + (f > 0 ? -5 : 3), y - 2 + (run ? leg : 0), 2, 1); g.fillRect(x + (f > 0 ? -7 : 5), y - 1, 2, 1); // cauda
      g.fillStyle = '#1a1517'; g.fillRect(x - 2 + leg, y - 1, 1, 1); g.fillRect(x + 1 - leg, y - 1, 1, 1);
    }
  }

  // Camada do chão (antes dos atores): trepadeiras, tufos, ratos, névoa dos buracos.
  function ground(g, world, room, o, time) {
    const life = room.isoLife; if (!life) return;
    const dt = life.last ? Math.max(0, Math.min(0.1, time - life.last)) : 0; life.last = time;
    drawVines(g, life, o, time);
    updateRats(world, room, life, dt);
    drawTufts(g, world, life, o, time);
    drawRats(g, life, o);
    // pó caindo do teto quando há impacto forte (hitstop) — o ambiente reage ao combate
    if (world.hitstop > 0.09 && life.hitstop <= 0.09) {
      const rand = Math.random;
      for (let i = 0; i < 3; i++) { const c = inFloor(rand, 20); life.dust.push({ x: c.x, y: c.y, t: 0, n: 5 + Math.floor(rand() * 5) }); }
    }
    life.hitstop = world.hitstop || 0;
    if (Math.random() < dt * 0.18) { const c = inFloor(Math.random, 20); life.dust.push({ x: c.x, y: c.y, t: 0, n: 3 }); }
    for (const d of life.dust) {
      d.t += dt;
      const p = P(o, d.x, d.y);
      for (let i = 0; i < d.n; i++) {
        const fall = (d.t - i * 0.07) / 0.9;
        if (fall < 0 || fall > 1) continue;
        g.fillStyle = `rgba(190,185,160,${0.75 * (1 - fall * 0.5)})`;
        g.fillRect(R(p.x + Math.sin(i * 2.3) * 3), R(p.y - 110 + fall * 110), 1, 2);
      }
      if (d.t > 0.9 && d.t < 1.4) { const k = (d.t - 0.9) / 0.5; g.fillStyle = `rgba(170,165,145,${0.4 * (1 - k)})`; g.beginPath(); g.ellipse(p.x, p.y, 2 + k * 7, 1 + k * 3, 0, 0, TAU); g.fill(); }
    }
    life.dust = life.dust.filter((d) => d.t < 1.4 + d.n * 0.07);
    for (const w of life.wisps) {
      const k = ((time * 0.22 + w.phase) % 1), p = P(o, w.p.x + w.dx, w.p.y);
      g.fillStyle = `rgba(120,150,160,${0.14 * Math.sin(k * Math.PI)})`;
      g.beginPath(); g.ellipse(R(p.x + Math.sin(time + w.phase) * 4), R(p.y + 6 - k * 22), 5 + k * 6, 2 + k * 2, 0, 0, TAU); g.fill();
    }
  }

  // Antes da iluminação: mariposas em volta das luzes.
  function ambient(g, world, room, o, time) {
    const life = room.isoLife; if (!life) return;
    for (const l of room.isoLights || []) {
      if (!l.flicker) continue;
      for (let i = 0; i < 2; i++) {
        const a = time * (2.1 + i * 0.7) + l.x * 0.1 + i * 3, r = 7 + i * 4;
        const x = o.x + l.x + Math.cos(a) * r + Math.sin(time * 5 + i) * 2, y = o.y + l.y - 4 + Math.sin(a * 1.3) * r * 0.55;
        const flap = Math.floor(time * 18 + i) % 2;
        g.fillStyle = '#d9cba6'; g.fillRect(R(x) - (flap ? 1 : 0), R(y), flap ? 3 : 1, 1);
        g.fillStyle = '#6b5f4a'; g.fillRect(R(x), R(y) + 1, 1, 1);
      }
    }
  }

  // Depois da iluminação: fachos de luz com poeira e esporos luminosos (somam luz).
  function glow(g, world, room, o, time) {
    const life = room.isoLife; if (!life) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of life.shafts) {
      const p = P(o, s.x, s.y), breathe = 0.75 + 0.25 * Math.sin(time * 0.7 + s.phase);
      const top = { x: p.x - 46, y: p.y - 170 };
      const gr = g.createLinearGradient(top.x, top.y, p.x, p.y);
      gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.55, `rgba(255,236,190,${0.035 * breathe})`); gr.addColorStop(1, `rgba(255,236,190,${0.065 * breathe})`);
      g.fillStyle = gr; g.beginPath();
      g.moveTo(top.x - s.w * 0.35, top.y); g.lineTo(top.x + s.w * 0.35, top.y); g.lineTo(p.x + s.w, p.y); g.lineTo(p.x - s.w, p.y); g.closePath(); g.fill();
      g.fillStyle = `rgba(255,236,190,${0.05 * breathe})`; g.beginPath(); g.ellipse(p.x, p.y, s.w * 1.1, s.w * 0.5, 0, 0, TAU); g.fill();
      for (let i = 0; i < 9; i++) {
        const k = ((time * 0.06 + i / 9 + s.phase) % 1);
        const x = top.x + (p.x - top.x) * k + Math.sin(time * 0.8 + i * 2.1) * s.w * 0.5 * k, y = top.y + (p.y - top.y) * k;
        g.fillStyle = `rgba(255,244,210,${0.55 * Math.sin(k * Math.PI) * breathe})`; g.fillRect(R(x), R(y), 1, 1);
      }
    }
    const c = life.theme.spore;
    for (const sp of life.spores) {
      const z = (sp.z + time * sp.speed) % 60;
      const p = P(o, sp.x + Math.sin(time * 0.5 + sp.phase) * 10, sp.y + Math.cos(time * 0.4 + sp.phase) * 8);
      const a = Math.sin((z / 60) * Math.PI) * (0.5 + 0.5 * Math.sin(time * 3 + sp.phase));
      if (a <= 0.02) continue;
      g.fillStyle = `rgba(${c},${0.16 * a})`; g.fillRect(R(p.x) - 1, R(p.y - z) - 1, 3, 3);
      g.fillStyle = `rgba(${c},${0.85 * a})`; g.fillRect(R(p.x), R(p.y - z), 1, 1);
    }
    g.restore();
  }

  root.AuroraIsoLife = { bake, ground, ambient, glow, THEMES };
})(window);

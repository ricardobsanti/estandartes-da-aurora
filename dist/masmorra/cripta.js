/*
 * Cenário da cripta com o pacote "Rogue Fantasy — Catacombs" (Szadi art, domínio público).
 * Tiles de 16 px. A sala (480 × 288) tem 30 × 18 tiles; interior em x 2..27, y 4..15.
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon;
  const { W, H, INNER, DOOR, DOOR_HALF } = D;

  const img = { main: null, deco: null, torch: [], candleA: [], candleB: [] };

  function load(base) {
    const one = (src) => new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Falha ao carregar ' + src));
      i.src = base + src;
    });
    // O pacote é muito escuro para a nossa iluminação: clareia as folhas uma única vez.
    const brighten = (i) => {
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const g = c.getContext('2d'); g.filter = 'brightness(1.42) saturate(1.12)'; g.drawImage(i, 0, 0);
      return c;
    };
    return Promise.all([
      one('mainlevbuild.png').then((i) => (img.main = brighten(i))),
      one('decorative.png').then((i) => (img.deco = brighten(i))),
      Promise.all([1, 2, 3, 4].map((n) => one(`torch_${n}.png`))).then((a) => (img.torch = a)),
      Promise.all([1, 2, 3, 4].map((n) => one(`candleA_0${n}.png`))).then((a) => (img.candleA = a)),
      Promise.all([1, 2, 3, 4].map((n) => one(`candleB_0${n}.png`))).then((a) => (img.candleB = a)),
    ]);
  }
  const ready = () => !!(img.main && img.deco);

  // Recortes [x, y, largura, altura] nas folhas.
  const M = {
    wallStrip: [80, 112, 64, 16], face: [80, 128, 64, 48], niche: [176, 128, 64, 48],
    bonesCap: [80, 192, 64, 16], bones: [80, 208, 64, 48], bones2: [176, 208, 64, 48],
    pillar: [144, 112, 32, 64], frameL: [64, 112, 16, 64], frameR: [240, 112, 16, 64],
    borderR: [240, 80, 16, 16], borderL: [64, 80, 16, 16], borderTop: [96, 48, 16, 16], borderBottom: [96, 112, 16, 16],
    cornerTR: [240, 48, 16, 16], cornerTL: [64, 48, 16, 16],
    arch: [640, 0, 80, 96], stairs: [880, 0, 64, 105], window: [730, 55, 41, 50],
    column: [400, 112, 16, 80], columnBroken: [432, 112, 16, 75], pedestal: [592, 135, 32, 41],
    pit: [619, 267, 74, 74], grate: [487, 202, 82, 79],
  };
  const DECO = {
    sarc: [[4, 100, 39, 29], [4, 196, 39, 29]], sarcOpen: [[4, 68, 39, 29], [4, 164, 39, 29]], sarcBroken: [[4, 135, 39, 26], [4, 231, 39, 25]],
    coffin: [86, 68, 20, 45], coffinOpen: [54, 68, 20, 45],
    post: [[0, 19, 15, 46], [64, 15, 15, 50], [32, 35, 15, 30]], postChain: [[48, 21, 15, 44], [17, 16, 14, 48], [48, 21, 15, 44]],
    box: [[[144, 71, 16, 25], [144, 97, 16, 15]], [[130, 75, 12, 21], [130, 97, 12, 15]], [[170, 75, 12, 21], [170, 97, 12, 15]]],
    chest: [[200, 71, 16, 25], [200, 97, 16, 15]],
    urnP: [[[144, 124, 16, 20], [144, 147, 16, 13]], [[162, 128, 12, 16], [162, 148, 12, 12]], [[178, 128, 11, 17], [178, 149, 11, 12]], [[195, 131, 10, 14], [195, 151, 10, 10]], [[211, 132, 10, 13], [211, 150, 10, 11]]],
    urnG: [[[144, 172, 16, 20], [144, 195, 16, 13]], [[162, 176, 12, 16], [162, 196, 12, 12]], [[178, 176, 11, 17], [178, 197, 11, 12]], [[195, 179, 10, 14], [195, 199, 10, 10]], [[211, 180, 10, 13], [211, 198, 10, 11]]],
    candles: [[161, 19, 12, 13], [177, 19, 15, 13], [196, 20, 7, 11], [211, 26, 7, 7]],
    chain: [[131, 15, 9, 24], [147, 15, 9, 32], [113, 16, 14, 22]], cauldron: [[81, 16, 14, 32], [97, 16, 14, 32]],
  };
  const FLOOR = {
    cobble: { x: 304, ys: [336, 400], cols: 4, rows: 3 },
    carved: [384, 336, 64, 48],
    slab: [736, 784, 832, 880, 928, 976].map((x) => [x, 208, 32, 48]),
    brick: [736, 784, 832, 880, 928, 976].map((x) => [x, 272, 32, 32]).concat([736, 784, 832, 880, 928, 976].map((x) => [x, 320, 32, 32])),
    big: [736, 832, 928].map((x) => [x, 416, 64, 64]),
  };

  const blit = (g, sheet, r, x, y, flip) => {
    if (flip) { g.save(); g.translate(Math.round(x) + r[2], Math.round(y)); g.scale(-1, 1); g.drawImage(sheet, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); g.restore(); return; }
    g.drawImage(sheet, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), r[2], r[3]);
  };

  // ---------- Sala pré-desenhada ----------

  const cache = new Map();

  function paintFloor(g, room, rand) {
    const cob = FLOOR.cobble;
    const fill = (x0, y0, x1, y1) => {
      for (let y = y0; y < y1; y += 16) for (let x = x0; x < x1; x += 16) {
        const sx = cob.x + Math.floor(rand() * cob.cols) * 16, sy = cob.ys[Math.floor(rand() * 2)] + Math.floor(rand() * cob.rows) * 16;
        g.drawImage(img.main, sx, sy, 16, 16, x, y, 16, 16);
      }
    };
    fill(INNER.x0, INNER.y0, INNER.x1, INNER.y1);
    // Passagens das portas
    for (const d of Object.keys(room.doors)) {
      const door = DOOR[d];
      if (d === 's') fill(door.x - DOOR_HALF, INNER.y1, door.x + DOOR_HALF, H);
      if (d === 'w') fill(0, door.y - DOOR_HALF, INNER.x0, door.y + DOOR_HALF);
      if (d === 'e') fill(INNER.x1, door.y - DOOR_HALF, W, door.y + DOOR_HALF);
    }
    // Miolo temático
    const cx = (INNER.x0 + INNER.x1) / 2, cy = (INNER.y0 + INNER.y1) / 2;
    const style = (room.floorStyle || {});
    const tone = Math.floor(rand() * 6);
    const unitGrid = (rects, x0, y0, x1, y1, pick) => {
      const [, , uw, uh] = rects[0];
      for (let y = y0; y + uh <= y1; y += uh) for (let x = x0; x + uw <= x1; x += uw) { const r = rects[pick()]; g.drawImage(img.main, r[0], r[1], uw, uh, x, y, uw, uh); }
    };
    if (style.aisle === 'carved') {
      for (let y = INNER.y0 + 16; y + 48 <= INNER.y1; y += 48) { const r = FLOOR.carved; g.drawImage(img.main, r[0], r[1], 64, 48, cx - 32, y, 64, 48); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(cx - 34, INNER.y0 + 16, 2, INNER.y1 - INNER.y0 - 24); g.fillRect(cx + 32, INNER.y0 + 16, 2, INNER.y1 - INNER.y0 - 24);
    }
    // Moldura de pedra em volta da área: parece um piso afundado/assentado, não um retângulo colado.
    const frame = (x0, y0, x1, y1) => {
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x0 - 3, y0 - 3, x1 - x0 + 6, 3); g.fillRect(x0 - 3, y0, 3, y1 - y0);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, y0, x1 - x0, 2); g.fillRect(x0, y0, 2, y1 - y0);
      g.fillStyle = 'rgba(210,190,150,.22)'; g.fillRect(x0 - 3, y1, x1 - x0 + 6, 2); g.fillRect(x1, y0 - 3, 2, y1 - y0 + 5);
    };
    if (style.plaza === 'slab') { unitGrid(FLOOR.slab, cx - 128, cy - 72, cx + 128, cy + 72, () => tone); frame(cx - 128, cy - 72, cx + 128, cy + 72); }
    if (style.plaza === 'brick') { unitGrid(FLOOR.brick, cx - 96, cy - 48, cx + 96, cy + 80, () => tone); frame(cx - 96, cy - 48, cx + 96, cy + 80); }
    if (style.plaza === 'big') { unitGrid(FLOOR.big, cx - 128, cy - 64, cx + 128, cy + 64, () => tone % 3); frame(cx - 128, cy - 64, cx + 128, cy + 64); }
    // Peças de chão (grade, poço)
    for (const p of room.props) {
      if (p.kind === 'grate') blit(g, img.main, M.grate, p.x - 41, p.y - 79);
      if (p.kind === 'pit') blit(g, img.main, M.pit, p.x - 37, p.y - 74);
    }
    // Sombra suave junto às paredes (dá profundidade e esconde emendas)
    const shade = (x, y, w, h, x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); };
    shade(INNER.x0, INNER.y0, INNER.x1 - INNER.x0, 26, 0, INNER.y0, 0, INNER.y0 + 26);
    shade(INNER.x0, INNER.y0, 16, INNER.y1 - INNER.y0, INNER.x0, 0, INNER.x0 + 16, 0);
    shade(INNER.x1 - 16, INNER.y0, 16, INNER.y1 - INNER.y0, INNER.x1, 0, INNER.x1 - 16, 0);
    shade(INNER.x0, INNER.y1 - 12, INNER.x1 - INNER.x0, 12, 0, INNER.y1, 0, INNER.y1 - 12);
  }

  function paintWalls(g, room, rand) {
    // Laterais e fundo: topo de parede escuro com moldura de pedra na borda interna.
    g.fillStyle = '#050407';
    g.fillRect(0, INNER.y0, INNER.x0, H - INNER.y0);
    g.fillRect(INNER.x1, INNER.y0, W - INNER.x1, H - INNER.y0);
    g.fillRect(INNER.x0, INNER.y1, INNER.x1 - INNER.x0, H - INNER.y1);
    const inBand = (d, v) => room.doors[d] && Math.abs(v - (d === 's' ? DOOR.s.x : DOOR[d].y)) < DOOR_HALF;
    for (let y = INNER.y0; y < INNER.y1; y += 16) {
      if (!inBand('w', y + 8)) blit(g, img.main, M.borderR, INNER.x0 - 16, y);
      if (!inBand('e', y + 8)) blit(g, img.main, M.borderL, INNER.x1, y);
    }
    for (let x = INNER.x0; x < INNER.x1; x += 16) if (!inBand('s', x + 8)) blit(g, img.main, M.borderTop, x, INNER.y1);
    blit(g, img.main, M.cornerTR, INNER.x0 - 16, INNER.y1);
    blit(g, img.main, M.cornerTL, INNER.x1, INNER.y1);
    // Bordas das passagens laterais e inferior
    for (const d of ['w', 'e']) if (room.doors[d]) {
      const x0 = d === 'w' ? 0 : INNER.x1;
      for (let x = x0; x < x0 + 32; x += 16) { blit(g, img.main, M.borderBottom, x, DOOR[d].y - DOOR_HALF - 16); blit(g, img.main, M.borderTop, x, DOOR[d].y + DOOR_HALF); }
    }
    if (room.doors.s) for (let y = INNER.y1; y < H; y += 16) { blit(g, img.main, M.borderR, DOOR.s.x - DOOR_HALF - 16, y); blit(g, img.main, M.borderL, DOOR.s.x + DOOR_HALF, y); }

    // Parede do fundo: moldura | trecho | pilastra | trecho | pilastra | centro | pilastra | trecho | pilastra | trecho | moldura
    const seq = [['frameL', 0], ['seg', 16], ['pillar', 80], ['seg', 112], ['pillar', 176], ['center', 208], ['pillar', 272], ['seg', 304], ['pillar', 368], ['seg', 400], ['frameR', 464]];
    room.lights = room.lights || [];
    for (const [kind, x] of seq) {
      if (kind === 'frameL') { blit(g, img.main, M.frameL, x, 0); continue; }
      if (kind === 'frameR') { blit(g, img.main, M.frameR, x, 0); continue; }
      if (kind === 'pillar') {
        blit(g, img.main, M.pillar, x, 0);
        if (x === 80 || x === 368 || rand() < 0.35) { room.torches = room.torches || []; room.torches.push({ x: x + 8, y: 22 }); room.lights.push({ x: x + 16, y: 30, r: 80, color: '255,160,80', a: 0.9, flicker: 1, torch: true }); }
        continue;
      }
      if (kind === 'center' && room.doors.n) continue; // o arco entra depois
      const r = rand();
      if (r < 0.4) { blit(g, img.main, M.wallStrip, x, 0); blit(g, img.main, M.face, x, 16); }
      else if (r < 0.65) { blit(g, img.main, M.wallStrip, x, 0); blit(g, img.main, M.niche, x, 16); }
      else { blit(g, img.main, M.bonesCap, x, 0); blit(g, img.main, rand() < 0.5 ? M.bones : M.bones2, x, 16); }
      // Detalhes sobre o trecho de parede
      const dr = rand();
      if (dr < 0.22 && r < 0.4) blit(g, img.main, M.window, x + 12, 14);
      else if (dr < 0.45) blit(g, img.deco, DECO.chain[Math.floor(rand() * 3)], x + 8 + Math.floor(rand() * 40), 14);
      else if (dr < 0.58) blit(g, img.deco, DECO.cauldron[Math.floor(rand() * 2)], x + 22, 16);
    }
    if (room.doors.n) blit(g, img.main, M.arch, DOOR.n.x - 40, INNER.y0 - 96);
    // Rodapé: linha escura de contato entre parede e piso
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(INNER.x0, INNER.y0, INNER.x1 - INNER.x0, 2);
  }

  function bakeRoom(room, seed) {
    if (cache.has(room)) return cache.get(room);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#050407'; g.fillRect(0, 0, W, H);
    const rand = D.rng(seed + room.gx * 73 + room.gy * 151);
    room.lights = [];
    room.torches = [];
    room.drips = room.drips || [];
    paintFloor(g, room, rand);
    paintWalls(g, room, rand);
    for (const p of room.props) if (p.kind === 'candles') room.lights.push({ x: p.x, y: p.y - 8, r: 40, color: '255,190,110', a: 0.6, flicker: 1 });
    room.darkness = 0.32;
    cache.set(room, c);
    return c;
  }

  // ---------- Objetos (ordenados por profundidade junto com os atores) ----------

  function shadow(g, x, y, rx) {
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath(); g.ellipse(x, y, rx, Math.max(2, rx * 0.3), 0, 0, Math.PI * 2); g.fill();
  }

  // Retorna true quando desenhou (peça da cripta).
  function drawProp(g, p, time) {
    if (!ready()) return false;
    return drawPropInner(g, p, time);
  }

  function drawPropInner(g, p, time) {
    const x = Math.round(p.x), y = Math.round(p.y);
    const k = p.kind;
    if (k === 'grate' || k === 'pit') return true; // já gravados no piso
    if (k === 'sarc' || k === 'sarcOpen' || k === 'sarcBroken') { const r = DECO[k][p.dark ? 1 : 0]; shadow(g, x, y - 2, 20); blit(g, img.deco, r, x - 20, y - r[3]); return true; }
    if (k === 'coffin' || k === 'coffinOpen') { const r = DECO[k]; shadow(g, x, y - 2, 10); blit(g, img.deco, r, x - 10, y - r[3], p.mirror); return true; }
    if (k === 'column' || k === 'columnBroken') {
      const r = M[k];
      shadow(g, x, y - 1, 14);
      g.save();
      blit(g, img.main, r, x - 8, y - r[3]);
      // base larga de pedra
      g.fillStyle = '#2a2620'; g.fillRect(x - 12, y - 8, 24, 8);
      g.fillStyle = '#5a5244'; g.fillRect(x - 12, y - 8, 24, 2);
      g.fillStyle = '#15120e'; g.fillRect(x - 12, y - 1, 24, 1);
      g.restore();
      return true;
    }
    if (k === 'pedestal') { shadow(g, x, y - 2, 16); blit(g, img.main, M.pedestal, x - 16, y - 41); return true; }
    if (k === 'post' || k === 'postChain') { const r = DECO[k][(p.variant || 0) % 3]; shadow(g, x, y - 2, 7); blit(g, img.deco, r, x - Math.round(r[2] / 2), y - r[3]); return true; }
    if (k === 'candles') {
      const v = (p.variant || 0) % 4;
      if (v < 2) { const frames = v ? img.candleB : img.candleA; const f = frames[Math.floor(time * 8 + p.x) % 4]; g.drawImage(f, x - 4, y - 14); g.drawImage(frames[Math.floor(time * 8 + p.x + 2) % 4], x + 3, y - 11); }
      else { const r = DECO.candles[v]; blit(g, img.deco, r, x - Math.round(r[2] / 2), y - r[3]); }
      return true;
    }
    if (k === 'box') { const set = DECO.box[(p.variant || 0) % 3]; const r = p.broken ? set[1] : set[0]; shadow(g, x, y - 1, 7); blit(g, img.deco, r, x - Math.round(r[2] / 2), y - r[3]); return true; }
    if (k === 'urn' || k === 'urnSmall') {
      const list = p.green ? DECO.urnG : DECO.urnP;
      const idx = k === 'urn' ? [0, 1, 2][(p.variant || 0) % 3] : [3, 4, 1][(p.variant || 0) % 3];
      const r = list[idx][p.broken ? 1 : 0];
      shadow(g, x, y - 1, Math.round(r[2] / 2));
      blit(g, img.deco, r, x - Math.round(r[2] / 2), y - r[3]);
      return true;
    }
    if (k === 'chest') {
      const Decor = root.AuroraDecor;
      shadow(g, x, y - 1, 12);
      if (!p.opened) {
        // Brilho dourado pulsante: convida a abrir com um golpe.
        g.save(); g.globalCompositeOperation = 'lighter';
        const a = 0.28 + 0.16 * Math.sin(time * 4);
        const rg = g.createRadialGradient(x, y - 10, 0, x, y - 10, 26);
        rg.addColorStop(0, `rgba(255,210,120,${a})`); rg.addColorStop(1, 'rgba(255,210,120,0)');
        g.fillStyle = rg; g.fillRect(x - 26, y - 36, 52, 52);
        g.restore();
      }
      const bob = p.opened ? 0 : Math.round(Math.max(0, Math.sin(time * 3)) * 0);
      g.drawImage(Decor.treasureChest(!!p.opened), x - 11, y - 18 - bob);
      if (p.opened) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createLinearGradient(0, y - 40, 0, y - 10);
        gr.addColorStop(0, 'rgba(255,224,138,0)'); gr.addColorStop(1, 'rgba(255,224,138,.35)');
        g.fillStyle = gr; g.fillRect(x - 8, y - 40, 16, 30);
        g.restore();
      } else if (Math.floor(time * 3 + x) % 4 === 0) { g.fillStyle = '#fff4dc'; g.fillRect(x + 7, y - 16, 1, 1); }
      return true;
    }
    return false;
  }

  // Tochas animadas nas pilastras (por cima da parede).
  function drawWallFx(g, room, time) {
    if (!ready()) return;
    for (const t of room.torches || []) g.drawImage(img.torch[Math.floor(time * 10 + t.x) % 4], t.x, t.y);
  }

  root.AuroraCripta = { load, ready, bakeRoom, drawProp, drawWallFx, cache, M, DECO };
})(window);

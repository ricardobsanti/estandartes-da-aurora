/*
 * Protótipo isométrico: a simulação continua em coordenadas planas (dungeon.js/combat.js);
 * aqui o mundo é projetado em isométrico 2:1. Piso, paredes e laterais da plataforma são
 * gerados pixel a pixel (sem distorcer arte de outra perspectiva).
 */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon;
  const R = root.AuroraRender;
  const Decor = root.AuroraDecor;
  const { W, INNER, DOOR, DOOR_HALF } = D;

  const K = 0.70; // sala de avaliação mais próxima
  const WALL = 62; // altura das paredes do fundo (px de tela)
  const DEPTH = 22; // corte visível da alvenaria abaixo do piso
  const STUB = 34; // comprimento das passagens nas bordas da frente


  const proj = (x, y) => ({ x: (x - y) * K, y: ((x + y) * K) / 2 });
  const unproj = (sx, sy) => ({ x: (sx / K + (2 * sy) / K) / 2, y: ((2 * sy) / K - sx / K) / 2 });
  // Área pré-desenhada calculada a partir do tamanho da sala.
  const BAKE = (() => {
    const left = proj(INNER.x0, INNER.y1 + STUB).x, right = proj(INNER.x1 + STUB, INNER.y0).x;
    const top = proj(INNER.x0, INNER.y0).y - WALL, bottom = proj(INNER.x1 + STUB, INNER.y1 + STUB).y + DEPTH;
    const pad = 40;
    return { w: Math.ceil(right - left + pad * 2), h: Math.ceil(bottom - top + pad * 2), ox: Math.ceil(-left + pad), oy: Math.ceil(-top + pad) };
  })();
  // Direções de tela → mundo (direita na tela = +x−y no mundo).
  const screenToWorld = (d) => { const x = d.x + 2*d.y, y = 2*d.y - d.x; const m = Math.hypot(x,y) || 1; return {x:x/m,y:y/m}; };
  const worldToScreen = (d) => { const p = { x: d.x - d.y, y: (d.x + d.y) / 2 }; const m = Math.hypot(p.x, p.y) || 1; return { x: p.x / m, y: p.y / m }; };

  // ---------- Ruído e cores ----------

  function hash(a, b, s) {
    let h = (a * 374761393 + b * 668265263 + s * 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const STONE = ['#334449', '#394b4e', '#304147', '#3d4e50'].map(hex);
  const MORTAR = hex('#293940');
  const LIGHT = hex('#647276');
  const SHADE = hex('#263640');
  const MOSS = ['#354f43', '#2d453c', '#486151'].map(hex);
  const WALL_N = ['#4d585e', '#455159', '#525d62'].map(hex);
  const WALL_W = ['#35434b', '#303d46', '#3c4950'].map(hex);
  const SIDE = ['#25313a', '#202c36', '#2a353e'].map(hex);
  const VOID = hex('#07060c');

  function stubs(room) {
    const r = [];
    if (room.doors.s) r.push({ x0: DOOR.s.x - DOOR_HALF, x1: DOOR.s.x + DOOR_HALF, y0: INNER.y1, y1: INNER.y1 + STUB });
    if (room.doors.e) r.push({ x0: INNER.x1, x1: INNER.x1 + STUB, y0: DOOR.e.y - DOOR_HALF, y1: DOOR.e.y + DOOR_HALF });
    return r;
  }
  const inRect = (r, x, y) => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1;

  function floorColor(x, y, seed, theme) {
    if(root.AuroraIso.isAdventure){
      // Earth, worn mortar and damp stone beneath the hand-drawn surviving slabs.
      const n=hash(Math.floor(x/3),Math.floor(y/3),seed),wave=Math.sin(x*.035)+Math.cos(y*.047+x*.009);
      const base=theme==='cistern'?[44,58,50]:theme==='ossuary'?[54,51,48]:[48,54,52];
      return base.map((v,i)=>Math.round(v+wave*2+(n-.5)*7));
    }
    const T = 32;
    // Lajes de 32 com algumas subdivididas em quatro de 16.
    const ti = Math.floor(x / T), tj = Math.floor(y / T);
    let s = T, i = ti, j = tj;
    if (hash(ti, tj, seed) < 0.3) { s = 16; i = Math.floor(x / 16); j = Math.floor(y / 16); }
    const u = x - i * s, v = y - j * s;
    if (u < .8 || v < .8) return MORTAR;
    let c = STONE[Math.floor(hash(i, j, seed + 1) * STONE.length)];
    if (u < 2.6 || v < 2.6) c = LIGHT;
    else if (u > s - 2 || v > s - 2) c = SHADE;
    const n = hash(Math.floor(x), Math.floor(y), seed + 2);
    if (n < 0.004) c = SHADE; else if (n > 0.999) c = LIGHT;
    // Musgo perto das paredes do fundo.
    const edge = Math.min(x - INNER.x0, y - INNER.y0);
    if (edge < 20 && hash(Math.floor(x / 3), Math.floor(y / 3), seed + 3) < (20 - edge) / 40) c = MOSS[Math.floor(n * 3)];
    if(theme==='cistern')c=[Math.max(0,c[0]-5),c[1]+3,c[2]+2];
    else if(theme==='ossuary')c=[c[0]+2,c[1],c[2]+3];
    return c;
  }

  function wallTop(u,seed){
    if(!root.AuroraIso.isAdventure)return WALL;
    return 54+Math.floor(hash(Math.floor(u/46),0,seed+901)*4)*5-Math.floor(hash(Math.floor(u/9),0,seed+902)*3);
  }
  function wallColor(u, z, pal, seed, top=WALL) {
    if (z > top - 4) return z > top - 2 ? LIGHT : pal[0]; // topo da parede
    const row = Math.floor(z / 9), bz = z - row * 9;
    const off = row % 2 ? 9 : 0;
    const bi = Math.floor((u + off) / 18), bu = u + off - bi * 18;
    if (bz < 1.2 || bu < 1.4) return MORTAR;
    let c = pal[Math.floor(hash(bi, row, seed) * pal.length)];
    if (bz > 7.6) c = SHADE;
    const n = hash(Math.floor(u), Math.floor(z), seed + 9);
    if (n < 0.04) c = SHADE;
    if (z < 10 && hash(Math.floor(u / 3), row, seed + 4) < 0.25) c = MOSS[Math.floor(n * 3)];
    return c;
  }

  // ---------- Sala pré-desenhada ----------

  const cache = new Map();

  function bakeRoom(room, floorSeed) {
    if (cache.has(room)) return cache.get(room);
    const seed = (floorSeed + room.gx * 73 + room.gy * 151) >>> 0;
    const c = document.createElement('canvas');
    c.width = BAKE.w; c.height = BAKE.h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const img = g.createImageData(BAKE.w, BAKE.h);
    const data = img.data;
    const st = stubs(room);
    const archN = room.doors.n ? DOOR.n.x : null, archW = room.doors.w ? DOOR.w.y : null;
    const inArch = (u, z, center) => center !== null && Math.abs(u - center) < DOOR_HALF - 2 && z < 30 + Math.sqrt(Math.max(0, (DOOR_HALF - 2) ** 2 - (u - center) ** 2)) * 0.5;

    for (let py = 0; py < BAKE.h; py++) {
      for (let px = 0; px < BAKE.w; px++) {
        const sx = px - BAKE.ox + 0.5, sy = py - BAKE.oy + 0.5;
        const w = unproj(sx, sy);
        let col = null;
        // Piso (interior + passagens da frente)
        if ((w.x >= INNER.x0 && w.x < INNER.x1 && w.y >= INNER.y0 && w.y < INNER.y1) || st.some((r) => inRect(r, w.x, w.y))) {
          col = floorColor(w.x, w.y, seed,room.isoTheme);
        }
        if (!col) {
          // Parede norte (plano y = y0), à direita do canto do fundo.
          const xn = sx / K + INNER.y0;
          const zn = proj(xn, INNER.y0).y - sy;
          const top=wallTop(xn,seed);
          if (xn >= INNER.x0 && xn <= INNER.x1 + 4 && zn >= 0 && zn <= top) {
            col = inArch(xn, zn, archN) ? null : wallColor(xn, zn, WALL_N, seed,top);
            if (!col) col = [12, 10, 20];
          }
        }
        if (!col) {
          // Parede oeste (plano x = x0), à esquerda do canto do fundo.
          const yw = INNER.x0 - sx / K;
          const zw = proj(INNER.x0, yw).y - sy;
          const top=wallTop(yw,seed+50);
          if (yw >= INNER.y0 && yw <= INNER.y1 + 4 && zw >= 0 && zw <= top) {
            col = inArch(yw, zw, archW) ? [10, 8, 18] : wallColor(yw, zw, WALL_W, seed + 50,top);
          }
        }
        if (!col) {
          // Laterais da plataforma (faces que olham para o jogador), descendo das bordas da frente.
          const faces = [];
          const eBand = room.doors.e ? [DOOR.e.y - DOOR_HALF, DOOR.e.y + DOOR_HALF] : null;
          const sBand = room.doors.s ? [DOOR.s.x - DOOR_HALF, DOOR.s.x + DOOR_HALF] : null;
          faces.push({ ax: 'x', at: INNER.x1, a: INNER.y0, b: INNER.y1, skip: eBand });
          faces.push({ ax: 'y', at: INNER.y1, a: INNER.x0, b: INNER.x1, skip: sBand });
          if (eBand) faces.push({ ax: 'x', at: INNER.x1 + STUB, a: eBand[0], b: eBand[1] }, { ax: 'y', at: eBand[1], a: INNER.x1, b: INNER.x1 + STUB });
          if (sBand) faces.push({ ax: 'y', at: INNER.y1 + STUB, a: sBand[0], b: sBand[1] }, { ax: 'x', at: sBand[1], a: INNER.y1, b: INNER.y1 + STUB });
          for (const f of faces) {
            const t = f.ax === 'x' ? f.at - sx / K : sx / K + f.at; // coordenada ao longo da face
            if (t < f.a || t > f.b || (f.skip && t > f.skip[0] && t < f.skip[1])) continue;
            const top = f.ax === 'x' ? proj(f.at, t).y : proj(t, f.at).y;
            const z = sy - top;
            if (z < 0 || z > DEPTH) continue;
            const pal = f.ax === 'x' ? SIDE : SIDE.map((q) => q.map((v) => v - 8));
            let cc = wallColor(t, DEPTH - z + 30, pal, seed + 90);
            if (z < 2) cc = LIGHT;
            // Escurece em direção ao fundo do vazio.
            const k = z / DEPTH;
            col = cc.map((v, i) => Math.round(v * (1 - k * 0.6) + VOID[i] * k * 0.6));
            break;
          }
        }
        if (!col) {
          // Vazio com leve névoa azulada.
          const fog = Math.max(0, 1 - Math.hypot(sx - 60, sy - 150) / 330);
          col = [8 + fog * 4, 12 + fog * 6, 18 + fog * 8].map(Math.round);
        }
        const o = (py * BAKE.w + px) * 4;
        data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    architecture(g,{x:BAKE.ox,y:BAKE.oy},room,seed);

    // ---------- Decoração por cima ----------
    const rand = D.rng(seed);
    const at = (x, y) => { const p = proj(x, y); return { x: Math.round(p.x + BAKE.ox), y: Math.round(p.y + BAKE.oy) }; };
    room.isoLights = [];
    // Sombra das paredes do fundo sobre o piso.
    g.save();
    g.globalAlpha = 0.45;
    for (let i = 0; i < 18; i++) {
      g.fillStyle = `rgba(5,4,12,${0.06})`;
      const a = at(INNER.x0, INNER.y0), b = at(INNER.x1, INNER.y0), cpt = at(INNER.x0, INNER.y1);
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b.x - i * 1.2, b.y + i * 0.6); g.lineTo(a.x, a.y + i * 1.3); g.lineTo(cpt.x + i * 1.2, cpt.y + i * 0.6); g.lineTo(cpt.x, cpt.y); g.closePath(); g.fill();
    }
    g.restore();
    // Rachaduras, poças, ossos, entulho
    for (let i = 0; i < 8; i++) { const p = at(INNER.x0 + 20 + rand() * (INNER.x1 - INNER.x0 - 40), INNER.y0 + 20 + rand() * (INNER.y1 - INNER.y0 - 40)); Decor.crack(g, rand, p.x, p.y, 6 + Math.floor(rand() * 10)); }
    room.isoDrips = [];
    for (let i = 0; i < 2; i++) {
      const wx = INNER.x0 + 50 + rand() * (INNER.x1 - INNER.x0 - 100), wy = INNER.y0 + 40 + rand() * (INNER.y1 - INNER.y0 - 80);
      if (room.props.some((q) => Math.hypot(q.x - wx, q.y - wy) < 34)) continue;
      const p = at(wx, wy);
      Decor.puddle(g, rand, p.x, p.y, 9 + rand() * 7);
      room.isoDrips.push({ x: p.x, y: p.y, phase: rand() * 3, period: 1.8 + rand() * 1.5 });
    }
    for (let i = 0; i < 3; i++) {
      const wx = INNER.x0 + 30 + rand() * (INNER.x1 - INNER.x0 - 60), wy = INNER.y0 + 30 + rand() * (INNER.y1 - INNER.y0 - 60);
      if (room.props.some((q) => Math.hypot(q.x - wx, q.y - wy) < 26)) continue;
      const p = at(wx, wy);
      g.drawImage(Decor.sprite(rand() < 0.5 ? 'skull' : 'bones'), p.x - 4, p.y - 4);
    }
    for (let i = 0; i < 6; i++) {
      const alongN = rand() < 0.5, t = 30 + rand() * ((alongN ? INNER.x1 - INNER.x0 : INNER.y1 - INNER.y0) - 60);
      const p = alongN ? at(INNER.x0 + t, INNER.y0 + 6) : at(INNER.x0 + 6, INNER.y0 + t);
      Decor.rubble(g, rand, p.x, p.y, 3 + Math.floor(rand() * 3));
    }
    // Estandartes e correntes cisalhados para acompanhar a parede norte.
    const onNorth = (x, z, fn) => { const p = at(x, INNER.y0); g.save(); g.translate(p.x, p.y - z); g.transform(1, 0.5, 0, 1, 0, 0); fn(); g.restore(); };
    const onWest = (y, z, fn) => { const p = at(INNER.x0, y); g.save(); g.translate(p.x, p.y - z); g.transform(1, -0.5, 0, 1, 0, 0); fn(); g.restore(); };
    const nSpots = [0.15, 0.38, 0.62, 0.85].map((f) => INNER.x0 + f * (INNER.x1 - INNER.x0)).filter((x) => !(room.doors.n && Math.abs(x - DOOR.n.x) < 50));
    const wSpots = [0.3, 0.72].map((f) => INNER.y0 + f * (INNER.y1 - INNER.y0)).filter((y) => !(room.doors.w && Math.abs(y - DOOR.w.y) < 50));
    nSpots.forEach((x, i) => {
      if (i % 2 === 0) onNorth(x, WALL - 8, () => Decor.banner(g, -7, 0, '#394d4e', '#929887'));
      else {
        onNorth(x, WALL - 14, () => {g.fillStyle='#26323a';g.fillRect(-2,7,4,12);g.fillStyle='#7e8278';g.fillRect(-3,7,6,2);});
        const p = at(x, INNER.y0);
        room.isoLights.push({ x: p.x - BAKE.ox, y: p.y - BAKE.oy - WALL + 22, r: 80, color: '255,160,80', a: 0.9, flicker: 1 });
      }
    });
    wSpots.forEach((y, i) => {
      if (i === 0) {
        onWest(y, WALL - 14, () => {g.fillStyle='#26323a';g.fillRect(-2,7,4,12);g.fillStyle='#7e8278';g.fillRect(-3,7,6,2);});
        const p = at(INNER.x0, y);
        room.isoLights.push({ x: p.x - BAKE.ox, y: p.y - BAKE.oy - WALL + 22, r: 80, color: '255,160,80', a: 0.9, flicker: 1 });
      } else onWest(y, WALL - 6, () => Decor.chain(g, 0, 0, 22 + Math.floor(rand() * 12)));
    });
    for (let i = 0; i < 3; i++) { const p = at(INNER.x0 + 30 + rand() * (INNER.x1 - INNER.x0 - 60), INNER.y0); Decor.wallCrack(g, rand, p.x, p.y - WALL + 10 + rand() * 30); }
    if (rand() < 0.6) { const p = at(INNER.x0 + 4, INNER.y0 + 4); Decor.cobweb(g, p.x, p.y - WALL + 6, 1, 1, 18); }
    // Raízes pendendo da borda da frente para o vazio.
    for (let i = 0; i < 4; i++) {
      const p = rand() < 0.5 ? at(INNER.x1, INNER.y0 + 20 + rand() * (INNER.y1 - INNER.y0 - 40)) : at(INNER.x0 + 20 + rand() * (INNER.x1 - INNER.x0 - 40), INNER.y1);
      Decor.roots(g, rand, p.x, p.y + 2, 10 + Math.floor(rand() * 18));
    }
    for (const p of room.props) if (p.kind === 'brazier') { const q = proj(p.x, p.y); room.isoLights.push({ x: q.x, y: q.y - 20, r: 86, color: '255,150,70', a: 1, flicker: 1, brazier: true }); }
    if(root.AuroraIsoScenery)root.AuroraIsoScenery.bake(g,room,seed,{ox:BAKE.ox,oy:BAKE.oy,proj,box});
    cache.set(room, c);
    return c;
  }

  // ---------- Desenho por quadro ----------

  const lightCanvas = document.createElement('canvas');
  const lg = lightCanvas.getContext('2d');
  const camera={zoom:1,lastTime:0};

  // Posição de tela da sala (centralizada na área de jogo).
  // Sem foco: sala centralizada. Com foco: se a sala não couber na tela, a câmera segue o
  // ponto (herói) e para nas bordas da sala.
  function origin(view, focus) {
    const minX = proj(INNER.x0, INNER.y1).x, maxX = proj(INNER.x1 + STUB, INNER.y0).x;
    const minY = proj(INNER.x0, INNER.y0).y - WALL, maxY = proj(INNER.x1, INNER.y1).y + DEPTH;
    let x = view.w / 2 - (minX + maxX) / 2, y = view.h / 2 - (minY + maxY) / 2 + 6;
    if (focus) {
      const p = proj(focus.x, focus.y);
      const fit = (c, want, lo, hi, size, m0, m1) => (hi - lo + m0 + m1 <= size ? c : Math.max(size - m1 - hi, Math.min(m0 - lo, want)));
      x = fit(x, view.w / 2 - p.x, minX, maxX, view.w, 14, 14);
      y = fit(y, view.h / 2 - (p.y - 16), minY, maxY, view.h, 26, 10);
    }
    return { x: Math.round(x), y: Math.round(y) };
  }
  function follow(world, dt) {
    const h = world.hero;
    if (camera.room !== world.room || camera.fx === undefined) { camera.room = world.room; camera.fx = h.x; camera.fy = h.y; }
    else { const k = 1 - Math.exp(-7 * dt); camera.fx += (h.x - camera.fx) * k; camera.fy += (h.y - camera.fy) * k; }
    return { x: camera.fx, y: camera.fy };
  }

  // Atmospheric colour veil only: sprite pixels are never downsampled or blurred.
  const fogBig = document.createElement('canvas'), fbg = fogBig.getContext('2d');
  function depthFog(g, focus) {
    if (root.AuroraIso.fog === false) return;
    const c = g.canvas, W = c.width, H = c.height;
    const p = g.getTransform().transformPoint(new DOMPoint(focus.x, focus.y - 14));
    if (fogBig.width !== W || fogBig.height !== H) { fogBig.width = W; fogBig.height = H; }
    fbg.globalCompositeOperation = 'source-over';fbg.clearRect(0,0,W,H);
    fbg.fillStyle = 'rgba(23,39,48,.20)'; fbg.fillRect(0, 0, W, H);
    fbg.globalCompositeOperation = 'destination-out';
    const s = H / 288, r0 = 70 * s, r1 = 205 * s;
    fbg.save(); fbg.translate(p.x, p.y); fbg.scale(1.6, 1);
    const gr = fbg.createRadialGradient(0, 0, r0, 0, 0, r1);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fbg.fillStyle = gr; fbg.fillRect(-W * 2, -H * 2, W * 4, H * 4); fbg.restore();
    fbg.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(fogBig, 0, 0); g.restore();
  }

  const at = (o, x, y) => { const p = proj(x, y); return { x: p.x + o.x, y: p.y + o.y }; };

  function box(g,o,x,y,w,d,h,z0=0){
    const p=(a,b,z)=>{const q=at(o,a,b);return [Math.round(q.x),Math.round(q.y-z)];};
    const shape=(points,color)=>{g.fillStyle=color;g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();};
    shape([p(x+w,y,z0),p(x+w,y+d,z0),p(x+w,y+d,z0+h),p(x+w,y,z0+h)],'#3b4952');
    shape([p(x,y+d,z0),p(x+w,y+d,z0),p(x+w,y+d,z0+h),p(x,y+d,z0+h)],'#505d64');
    shape([p(x,y,z0+h),p(x+w,y,z0+h),p(x+w,y+d,z0+h),p(x,y+d,z0+h)],'#747d7c');
    g.strokeStyle='#8b938d';g.lineWidth=1;g.beginPath();const a=p(x,y,z0+h),b=p(x+w,y,z0+h),c=p(x+w,y+d,z0+h);g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.stroke();
    for(let z=z0+12;z<z0+h-3;z+=14){
      g.strokeStyle='#293944';g.beginPath();g.moveTo(...p(x,y+d,z));g.lineTo(...p(x+w,y+d,z));g.lineTo(...p(x+w,y,z));g.stroke();
    }
  }

  function architecture(g,o,room,seed){
    // Cornices have horizontal top faces; piers stand outside the walkable floor.
    if(root.AuroraIso.isAdventure){
      // Broken capstones follow the irregular silhouette instead of framing a tray.
      for(let x=INNER.x0;x<INNER.x1;x+=23)box(g,o,x,INNER.y0-8,21,8,5,wallTop(x+10,seed)-3);
      for(let y=INNER.y0;y<INNER.y1;y+=23)box(g,o,INNER.x0-8,y,8,21,5,wallTop(y+10,seed+50)-3);
    }else{
      box(g,o,INNER.x0-7,INNER.y0-8,INNER.x1-INNER.x0+14,8,8,WALL-5);
      box(g,o,INNER.x0-8,INNER.y0-7,8,INNER.y1-INNER.y0+14,8,WALL-5);
    }
    const north=[INNER.x0+3,(INNER.x0+INNER.x1)/2,INNER.x1-3];
    const west=[INNER.y0+3,(INNER.y0+INNER.y1)/2,INNER.y1-3];
    for(const x of north){
      if(room.doors.n&&Math.abs(x-DOOR.n.x)<DOOR_HALF+8)continue;
      box(g,o,x-6,INNER.y0-9,12,9,WALL+3);box(g,o,x-8,INNER.y0-11,16,11,5,WALL+1);
    }
    for(const y of west){
      if(room.doors.w&&Math.abs(y-DOOR.w.y)<DOOR_HALF+8)continue;
      box(g,o,INNER.x0-9,y-6,9,12,WALL+3);box(g,o,INNER.x0-11,y-8,11,16,5,WALL+1);
    }
  }

  function drawCutaway(g,world,o,time){
    const r=world.room,h=world.hero;
    g.save();g.globalAlpha=h.x>INNER.x1-26||h.y>INNER.y1-26?.32:.86;
    if(root.AuroraIso.isAdventure&&root.AuroraIsoRuins){root.AuroraIsoRuins.rim(g,r,o);g.restore();return;}
    for(let y=INNER.y0;y<INNER.y1;y+=32){
      if(r.doors.e&&Math.abs(y+16-DOOR.e.y)<DOOR_HALF+14)continue;
      box(g,o,INNER.x1,y,7,Math.min(30,INNER.y1-y),8);
    }
    for(let x=INNER.x0;x<INNER.x1;x+=32){
      if(r.doors.s&&Math.abs(x+16-DOOR.s.x)<DOOR_HALF+14)continue;
      box(g,o,x,INNER.y1,Math.min(30,INNER.x1-x),7,8);
    }
    g.restore();
  }

  function drawDoorGates(g, room, o, anim, time) {
    if (anim >= 1) return;
    const closed = 1 - anim;
    g.save();
    for (const d of Object.keys(room.doors)) {
      const door = DOOR[d];
      const a = d === 'n' ? at(o, door.x - DOOR_HALF, INNER.y0) : d === 's' ? at(o, door.x - DOOR_HALF, INNER.y1) : d === 'w' ? at(o, INNER.x0, door.y - DOOR_HALF) : at(o, INNER.x1, door.y - DOOR_HALF);
      const b = d === 'n' ? at(o, door.x + DOOR_HALF, INNER.y0) : d === 's' ? at(o, door.x + DOOR_HALF, INNER.y1) : d === 'w' ? at(o, INNER.x0, door.y + DOOR_HALF) : at(o, INNER.x1, door.y + DOOR_HALF);
      const h = 34 * closed;
      for (let i = 0; i <= 5; i++) {
        const x = a.x + ((b.x - a.x) * i) / 5, y = a.y + ((b.y - a.y) * i) / 5;
        g.fillStyle = '#15101c'; g.fillRect(Math.round(x) - 1, Math.round(y - h), 3, Math.round(h));
        g.fillStyle = '#7a6e8a'; g.fillRect(Math.round(x), Math.round(y - h), 1, Math.round(h));
      }
      for(const f of [.25,.8]){
        const y=h*f;g.fillStyle='#384852';g.beginPath();g.moveTo(a.x-1,a.y-y);g.lineTo(b.x+1,b.y-y);g.lineTo(b.x+1,b.y-y+2);g.lineTo(a.x-1,a.y-y+2);g.closePath();g.fill();
        g.strokeStyle='#7d8986';g.beginPath();g.moveTo(a.x,a.y-y);g.lineTo(b.x,b.y-y);g.stroke();
      }
    }
    g.restore();
  }

  function drawRoom(g, world, view, time) {
    if(root.AuroraIso.onFrame)root.AuroraIso.onFrame(world);
    const dt=camera.lastTime?Math.max(0,Math.min(.1,time-camera.lastTime)):1/60;
    camera.lastTime=time;
    const target=!root.AuroraIso.reduced&&world.enemies.some(e=>e.dying<0)?1.035:1;
    camera.zoom+=(target-camera.zoom)*(1-Math.exp(-5*dt));
    // Telas altas (janela estreita/retrato): aproxima a cena para ocupar a altura; a câmera segue o herói.
    const z0=Math.max(1,Math.min(1.9,view.h/400));view={w:view.w/z0,h:view.h/z0};
    g.save();g.scale(z0,z0);g.translate(view.w/2,view.h/2);g.scale(camera.zoom,camera.zoom);g.translate(-view.w/2,-view.h/2);
    const room = world.room;
    const o = origin(view, follow(world, dt));
    g.drawImage(bakeRoom(room, world.floor.seed), o.x - BAKE.ox, o.y - BAKE.oy);
    drawDoorGates(g, room, o, world.doorAnim, time);
    if (world.portal) { const p = at(o, world.portal.x, world.portal.y); R.drawPortal(g, { ...world.portal, x: p.x, y: p.y }, time); }
    if(root.AuroraIsoScenery)root.AuroraIsoScenery.ground(g,world,room,o,time);
    const now = world.time;
    const list = [];
    if(root.AuroraIsoRuins)root.AuroraIsoRuins.actors(list,g,world,o,time);
    if(root.AuroraIsoDressing)root.AuroraIsoDressing.actors(list,g,world,o,time);
    const depth = (x, y) => x + y;
    const heroScreen=at(o,world.hero.x,world.hero.y);
    const heroOcclusion={...heroScreen,depth:depth(world.hero.x,world.hero.y)};
    if(root.AuroraIsoArt)for(const p of room.props)root.AuroraIsoArt.shadow(g,p,at(o,p.x,p.y));
    for (const p of room.props) { const q = at(o, p.x, p.y); list.push({ d: depth(p.x, p.y), draw: () => {
      if(!root.AuroraIsoArt||!root.AuroraIsoArt.draw(g,p,q,time,heroOcclusion))R.drawProp(g, { ...p, x: q.x, y: q.y }, time);
    } }); }
    for (const it of world.loot) { const q = at(o, it.x, it.y); list.push({ d: depth(it.x, it.y) - 1, draw: () => R.drawLoot(g, { ...it, x: q.x, y: q.y }, time) }); }
    for (const e of world.enemies) {
      const q = at(o, e.x, e.y);
      list.push({ d: depth(e.x, e.y), draw: () => (e.type === 'eco' ? R.drawEco : R.drawSentinela)(g, { ...e, x: q.x, y: q.y }, time, now) });
    }
    const h = world.hero, hq = at(o, h.x, h.y);
    list.push({ d: depth(h.x, h.y), draw: () => R.drawHero(g, { ...h, x: hq.x, y: hq.y, attackDir: worldToScreen(h.attackDir), aimDir: h.aimDir ? worldToScreen(h.aimDir) : null }, time, R.runeOf(world)) });
    list.sort((a, b) => a.d - b.d);
    for (const it of list) it.draw();
    drawCutaway(g,world,o,time);
    for (const p of world.projectiles) { const q = at(o, p.x, p.y); const v = proj(p.vx, p.vy); R.drawProjectile(g, { ...p, x: q.x, y: q.y - 8, vx: v.x, vy: v.y }); }
    for (const e of world.enemies) { const q = at(o, e.x, e.y); R.drawEnemyBar(g, { ...e, x: q.x, y: q.y }); }
    ambient(g, room, o, time);
    if(root.AuroraIsoScenery)root.AuroraIsoScenery.ambient(g,world,room,o,time);
    lighting(g, world, room, o, view, time);
    if(root.AuroraIsoScenery&&root.AuroraIsoScenery.glow)root.AuroraIsoScenery.glow(g,world,room,o,time);
    depthFog(g, hq);
    if(root.AuroraIsoScenery)root.AuroraIsoScenery.directions(g,world,room,o,time);
    for (const f of world.fx) R.drawFx(g,projectEffect(f,o));
    if (h.state === 'dead' && R.fallGlow) R.fallGlow(g, { ...h, x: hq.x, y: hq.y }, time);
    g.restore();
  }

  function projectEffect(f,o){
    // Legacy effects encode visual height as a y offset. Restore the ground
    // anchor before projection so damage numbers don't drift sideways in iso.
    const offsets={number:f.color==='hero'?30:34,heal:26,impact:10,puff:10,label:48,nova:10,cross:14,splash:12,shards:6,chestOpen:10,chestAppear:10};
    const lift=offsets[f.kind]||0,q=at(o,f.x,f.y+lift),out={...f,x:q.x,y:q.y-lift};
    if(f.angle!==undefined){const d=worldToScreen({x:Math.cos(f.angle),y:Math.sin(f.angle)});out.angle=Math.atan2(d.y,d.x);}
    if(f.dx!==undefined&&f.dy!==undefined){const d=worldToScreen({x:f.dx,y:f.dy});out.dx=d.x;out.dy=d.y;}
    if(f.kind==='pop')out.y-=8;
    return out;
  }

  function ambient(g, room, o, time) {
    for (const l of room.isoLights || []) {
      if(l.flicker&&!l.brazier&&l.fixture!=='lantern'){
        const fire=R.assets.fire,f=((Math.floor(time*9+l.x)%8)+8)%8;
        g.drawImage(fire,f%4*64,Math.floor(f/4)*64,64,64,Math.round(o.x+l.x-6),Math.round(o.y+l.y-9),12,14);
      }
      const n = l.fixture==='lantern'?0:l.brazier ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const ph = (((time + i * 0.37 + l.x * 0.01) % 1.2 + 1.2) % 1.2) / 1.2;
        g.globalAlpha = 1 - ph;
        g.fillStyle = ph < 0.4 ? '#ffe08a' : '#ff8a3c';
        g.fillRect(Math.round(o.x + l.x + Math.sin(ph * 6 + i * 2) * 4 + (i - n / 2) * 2), Math.round(o.y + l.y - 6 - ph * (l.brazier ? 34 : 20)), 1, 1);
      }
    }
    for (const d of room.isoDrips || []) {
      const t = (time + d.phase) % d.period;
      const x = o.x + d.x - BAKE.ox, y = o.y + d.y - BAKE.oy;
      if (t < 0.5) { g.globalAlpha = 1; g.fillStyle = '#9fd0ff'; g.fillRect(Math.round(x), Math.round(y - 90 + 90 * (t / 0.5) ** 2), 1, 2); }
      else if (t < 0.85) { const k = (t - 0.5) / 0.35; g.globalAlpha = 1 - k; g.strokeStyle = '#9fd0ff'; g.beginPath(); g.ellipse(x + 0.5, y + 0.5, 2 + k * 7, 1 + k * 3, 0, 0, Math.PI * 2); g.stroke(); }
    }
    // Poeira e esporos subindo do vazio.
    for (let i = 0; i < 10; i++) {
      const bx = (i * 83.7) % BAKE.w - BAKE.ox, by = (i * 47.3) % BAKE.h - BAKE.oy;
      const x = o.x + bx + Math.sin(time * 0.4 + i) * 10, y = o.y + by - ((time * 6 + i * 13) % 60);
      g.globalAlpha = 0.15 + 0.15 * Math.sin(time * 1.3 + i);
      g.fillStyle = i % 4 ? '#f1e6cc' : '#7ff0d8';
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.globalAlpha = 1;
  }

  function lighting(g, world, room, o, view, time) {
    if (lightCanvas.width !== view.w || lightCanvas.height !== view.h) { lightCanvas.width = view.w; lightCanvas.height = view.h; }
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, view.w, view.h);
    lg.fillStyle = 'rgba(6,12,20,.34)';
    lg.fillRect(0, 0, view.w, view.h);
    lg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => {
      const rg = lg.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(0,0,0,${a})`); rg.addColorStop(0.6, `rgba(0,0,0,${a * 0.55})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = rg; lg.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const flick = (l) => 1 + Math.sin(time * 9 + l.x) * 0.04 + Math.sin(time * 23 + l.y) * 0.03;
    for (const l of room.isoLights || []) hole(o.x + l.x, o.y + l.y + 12, l.r * flick(l), l.a);
    const h = at(o, world.hero.x, world.hero.y);
    hole(h.x, h.y - 12, 70, 0.8);
    if (world.portal) { const p = at(o, world.portal.x, world.portal.y); hole(p.x, p.y - 10, 90, 1); }
    for (const p of world.projectiles) { const q = at(o, p.x, p.y); hole(q.x, q.y - 8, 22, 0.8); }
    for (const e of world.enemies) if (e.type === 'sentinela' && e.dying < 0) { const q = at(o, e.x, e.y); hole(q.x, q.y - 30, 26 + (e.glow || 0) * 20, 0.6); }
    g.drawImage(lightCanvas, 0, 0);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const l of room.isoLights || []) {
      const x = o.x + l.x, y = o.y + l.y, r = l.r * 0.7 * flick(l);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${l.color},${0.17 * l.a})`); rg.addColorStop(1, `rgba(${l.color},0)`);
      g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();
  }

  root.AuroraIso = { proj, unproj, screenToWorld, worldToScreen, bakeRoom, drawRoom, origin, cache, camera, projectEffect, depthFog,
    load:async()=>{await root.AuroraTreasure.loadChests(new URL('assets/bau-ferro.png',location.href).href);await root.AuroraIsoArt.load(new URL('assets/crypt-props.png?v=0.12.0',location.href).href);if(root.AuroraIso.isAdventure){await root.AuroraIsoArt.loadScenery(new URL('assets/crypt-scenery.png?v=0.13.0',location.href).href);await root.AuroraIsoRuins.load();}} };
})(window);

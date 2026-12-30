/*
 * Geração do andar e geometria das salas.
 * Cada sala ocupa exatamente a tela (480 x 288). Coordenadas de sala são locais;
 * a posição no mundo é (gx * largura, gy * altura).
 */
(function (root) {
  'use strict';
  const TUNING = root.AuroraTuning || require('./tuning.js');
  const T = TUNING.tile;
  const W = TUNING.room.cols * T; // 480
  const H = TUNING.room.rows * T; // 288
  // Interior caminhável: parede superior alta (2 tiles), laterais e inferior com 1 tile.
  const INNER = { x0: T, y0: 2 * T, x1: W - T, y1: H - T };
  const DOOR_HALF = 24; // vão de 48 px
  const DOOR = {
    n: { x: W / 2, y: INNER.y0, axis: 'x' },
    s: { x: W / 2, y: INNER.y1, axis: 'x' },
    w: { x: INNER.x0, y: (INNER.y0 + INNER.y1) / 2, axis: 'y' },
    e: { x: INNER.x1, y: (INNER.y0 + INNER.y1) / 2, axis: 'y' },
  };
  const STEP = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
  const OPPOSITE = { n: 's', s: 'n', w: 'e', e: 'w' };

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const key = (x, y) => x + ',' + y;

  // ---------- Salas da cripta: modelos com tema, montados como cenas ----------
  // Peças do pacote "Rogue Fantasy — Catacombs" (Szadi art). Posição = base (pés) do objeto.
  // blockers: círculos de colisão relativos à base; breakable: quebra com golpe; chest: baú de tesouro.
  const KINDS = {
    sarc: { blockers: [[-10, -5, 9], [10, -5, 9]] },
    sarcOpen: { blockers: [[-10, -5, 9], [10, -5, 9]] },
    sarcBroken: { blockers: [[-10, -5, 9], [10, -5, 9]] },
    coffin: { blockers: [[0, -4, 8]] },
    coffinOpen: { blockers: [[0, -4, 8]] },
    column: { blockers: [[0, -4, 8]] },
    columnBroken: { blockers: [[0, -4, 8]] },
    pedestal: { blockers: [[-6, -6, 9], [6, -6, 9]] },
    post: { blockers: [[0, -3, 5]] },
    postChain: { blockers: [[0, -3, 5]] },
    pit: { blockers: [[-17, -20, 15], [17, -20, 15], [-17, -52, 15], [17, -52, 15], [0, -36, 18]], floor: true },
    urn: { blockers: [[0, -3, 6]], breakable: true },
    urnSmall: { blockers: [[0, -3, 5]], breakable: true },
    box: { blockers: [[0, -4, 7]], breakable: true },
    chest: { blockers: [[0, -4, 8]], chest: true },
    candles: {},
    grate: { floor: true },
  };

  function piece(kind, x, y, extra) {
    const def = KINDS[kind] || {};
    return { kind, x, y, r: def.blockers ? Math.max(...def.blockers.map((b) => b[2])) : 0, blockers: def.blockers, breakable: !!def.breakable, chest: !!def.chest, floor: !!def.floor, ...extra };
  }

  // Grupo de urnas/caixas encostado num canto ou parede.
  function cluster(list, rand, x, y, dir, n) {
    for (let i = 0; i < n; i++) {
      const kind = rand() < 0.3 ? 'box' : rand() < 0.5 ? 'urnSmall' : 'urn';
      list.push(piece(kind, x + dir * (i * 13 + (rand() * 4 - 2)), y + (i % 2) * 7 - 3, { variant: Math.floor(rand() * 5), green: rand() < 0.4 }));
    }
  }

  const cx = () => (INNER.x0 + INNER.x1) / 2, cy = () => (INNER.y0 + INNER.y1) / 2;

  const TEMPLATES = {
    // Capela: caixões de pé junto à parede, corredor de lajes entalhadas, velas e altar.
    capela(rand, room) {
      const L = [];
      const xs = [INNER.x0 + 30, INNER.x0 + 56, INNER.x1 - 56, INNER.x1 - 30];
      xs.forEach((x, i) => L.push(piece(rand() < 0.3 ? 'coffinOpen' : 'coffin', x, INNER.y0 + 22, { mirror: i > 1 })));
      if (!room.doors.n) L.push(piece('pedestal', cx(), INNER.y0 + 34));
      for (const s of [-1, 1]) for (const y of [cy() - 30, cy() + 34]) L.push(piece('candles', cx() + s * 44, y, { variant: Math.floor(rand() * 4) }));
      cluster(L, rand, INNER.x0 + 16, INNER.y1 - 10, 1, 3);
      cluster(L, rand, INNER.x1 - 16, INNER.y1 - 10, -1, 3);
      return { props: L, floor: { base: 'cobble', aisle: 'carved' } };
    },
    // Ossuário: duas fileiras de sarcófagos, velas sobre o chão, urnas nos cantos.
    ossuario(rand) {
      const L = [];
      for (const y of [cy() - 6, cy() + 56]) for (const s of [-1, 1]) {
        const k = rand();
        L.push(piece(k < 0.55 ? 'sarc' : k < 0.8 ? 'sarcOpen' : 'sarcBroken', cx() + s * 74, y, { dark: rand() < 0.5 }));
        L.push(piece('candles', cx() + s * 74 + s * 30, y - 2, { variant: Math.floor(rand() * 4) }));
      }
      cluster(L, rand, INNER.x0 + 16, INNER.y0 + 18, 1, 4);
      cluster(L, rand, INNER.x1 - 16, INNER.y0 + 18, -1, 4);
      cluster(L, rand, INNER.x0 + 16, INNER.y1 - 8, 1, 2);
      return { props: L, floor: { base: 'cobble', plaza: 'slab' } };
    },
    // Salão de colunas: quatro colunas simétricas com urnas na base.
    salao(rand) {
      const L = [];
      // Colunata atravessando a sala, com vãos largos para passar entre as colunas.
      for (const dx of [-138, -60, 60, 138]) {
        L.push(piece(rand() < 0.2 ? 'columnBroken' : 'column', cx() + dx, cy() + 22));
        if (rand() < 0.45) L.push(piece('urnSmall', cx() + dx + (dx < 0 ? -15 : 15), cy() + 26, { variant: Math.floor(rand() * 5), green: rand() < 0.4 }));
      }
      L.push(piece('candles', cx() - 20, cy() + 20, { variant: 1 }), piece('candles', cx() + 20, cy() + 20, { variant: 0 }));
      cluster(L, rand, INNER.x0 + 16, INNER.y1 - 8, 1, 3);
      cluster(L, rand, INNER.x1 - 16, INNER.y0 + 18, -1, 3);
      return { props: L, floor: { base: 'cobble', plaza: 'big' } };
    },
    // Poço: buraco central cercado por postes com correntes.
    poco(rand) {
      const L = [piece('pit', cx(), cy() + 37)];
      for (const [dx, dy] of [[-64, -36], [64, -36], [-64, 60], [64, 60]]) L.push(piece(rand() < 0.5 ? 'postChain' : 'post', cx() + dx, cy() + dy, { variant: Math.floor(rand() * 3) }));
      cluster(L, rand, INNER.x0 + 16, INNER.y0 + 18, 1, 3);
      cluster(L, rand, INNER.x1 - 16, INNER.y1 - 8, -1, 3);
      return { props: L, floor: { base: 'cobble', plaza: 'brick' } };
    },
    // Depósito: caixas e urnas nos cantos, grade no chão e um baú.
    deposito(rand) {
      const L = [piece('grate', cx(), cy() + 40)];
      cluster(L, rand, INNER.x0 + 16, INNER.y0 + 18, 1, 5);
      cluster(L, rand, INNER.x1 - 16, INNER.y0 + 18, -1, 5);
      cluster(L, rand, INNER.x0 + 16, INNER.y1 - 8, 1, 4);
      cluster(L, rand, INNER.x1 - 16, INNER.y1 - 8, -1, 4);
      L.push(piece('chest', INNER.x0 + 34, INNER.y0 + 44));
      return { props: L, floor: { base: 'cobble', plaza: 'brick' } };
    },
  };

  // Monta a sala a partir de um modelo, liberando as passagens das portas.
  function composeRoom(room, rand, name) {
    const t = TEMPLATES[name](rand, room);
    const clear = (p) => !Object.keys(room.doors).some((k) => Math.hypot(DOOR[k].x - p.x, DOOR[k].y - p.y) < 46);
    room.template = name;
    room.floorStyle = t.floor;
    room.props = t.props.filter(clear);
  }

  function freeSpot(room, rand, avoid) {
    for (let i = 0; i < 200; i++) {
      const x = INNER.x0 + 40 + rand() * (INNER.x1 - INNER.x0 - 80);
      const y = INNER.y0 + 30 + rand() * (INNER.y1 - INNER.y0 - 60);
      if (blockedLocal(room, x, y, 14, true)) continue;
      if (avoid.some((p) => Math.hypot(p.x - x, p.y - y) < p.d)) continue;
      return { x, y };
    }
    return { x: W / 2, y: (INNER.y0 + INNER.y1) / 2 };
  }

  function generateFloor(seed, roomCount = 7) {
    const rand = rng(seed);
    const rooms = new Map();
    const add = (gx, gy) => {
      const k = key(gx, gy);
      if (!rooms.has(k)) rooms.set(k, { gx, gy, doors: {}, type: 'combat', visited: false, cleared: false, props: [], spawns: [] });
      return rooms.get(k);
    };
    let cur = add(0, 0);
    const dirs = Object.keys(STEP);
    let guard = 0;
    while (rooms.size < roomCount && guard++ < 500) {
      const d = dirs[Math.floor(rand() * 4)];
      const [dx, dy] = STEP[d];
      const next = add(cur.gx + dx, cur.gy + dy);
      cur.doors[d] = true;
      next.doors[OPPOSITE[d]] = true;
      // Volta ocasionalmente para uma sala existente para criar ramificações.
      cur = rand() < 0.3 ? [...rooms.values()][Math.floor(rand() * rooms.size)] : next;
    }
    // Distância (em portas) a partir da entrada.
    const start = rooms.get(key(0, 0));
    const depth = new Map([[start, 0]]);
    const queue = [start];
    while (queue.length) {
      const r = queue.shift();
      for (const d of Object.keys(r.doors)) {
        const [dx, dy] = STEP[d];
        const n = rooms.get(key(r.gx + dx, r.gy + dy));
        if (n && !depth.has(n)) { depth.set(n, depth.get(r) + 1); queue.push(n); }
      }
    }
    let exit = start;
    for (const [r, d] of depth) if (d > depth.get(exit)) exit = r;
    for (const [r, d] of depth) {
      r.depth = d;
      const pool = ['ossuario', 'salao', 'poco', 'deposito', 'capela', 'salao', 'ossuario'];
      composeRoom(r, rand, d === 0 ? 'capela' : r === exit ? 'ossuario' : pool[Math.floor(rand() * pool.length)]);
      if (r === start) { r.type = 'start'; r.cleared = true; continue; }
      if (r === exit) r.type = 'exit';
      const ecos = Math.min(4, 1 + Math.ceil(d / 2) + (r === exit ? 1 : 0));
      const sentinelas = d >= 2 ? Math.min(2, Math.floor(d / 2) + (r === exit ? 1 : 0)) : 0;
      const avoid = Object.keys(r.doors).map((k) => ({ x: DOOR[k].x, y: DOOR[k].y, d: 90 }));
      for (let i = 0; i < sentinelas; i++) { const p = freeSpot(r, rand, avoid); avoid.push({ ...p, d: 60 }); r.spawns.push({ type: 'sentinela', ...p }); }
      for (let i = 0; i < ecos; i++) { const p = freeSpot(r, rand, avoid); avoid.push({ ...p, d: 40 }); r.spawns.push({ type: 'eco', ...p }); }
    }
    return { seed, rooms, start, exit };
  }

  function neighbor(floor, room, dir) {
    const [dx, dy] = STEP[dir];
    return floor.rooms.get(key(room.gx + dx, room.gy + dy)) || null;
  }

  // Optional world-space rectangular bases for authored isometric furniture.
  function footprintHit(p,x,y,pad=0){
    const f=p.footprint,dx=Math.abs(x-p.x-(f.x||0))-f.w/2,dy=Math.abs(y-p.y-(f.y||0))-f.d/2;
    return pad<0?dx<pad&&dy<pad:(dx<=0&&dy<=0)||Math.hypot(Math.max(0,dx),Math.max(0,dy))<pad;
  }

  // Colisão local. "open" informa se as portas da sala estão abertas.
  function blockedLocal(room, x, y, r, open, crossGap=false, ignoreWater=false) {
    if (!crossGap && room.gap && y>room.gap.near && y<room.gap.far) return true;
    // Sem objetos temporários: roda milhares de vezes por quadro (varreduras e navegação).
    const n = y - r < INNER.y0, s = y + r > INNER.y1, w = x - r < INNER.x0, e = x + r > INNER.x1;
    const count = n + s + w + e;
    if (count > 1) return true; // cantos nunca têm passagem
    if (count === 1) {
      const d = n ? 'n' : s ? 's' : w ? 'w' : 'e', door = DOOR[d];
      if (!open || !room.doors[d] || room.exitLocks?.[d]) return true;
      const inBand = door.axis === 'x'
        ? x - r >= door.x - DOOR_HALF && x + r <= door.x + DOOR_HALF
        : y - r >= door.y - DOOR_HALF && y + r <= door.y + DOOR_HALF;
      if (!inBand) return true;
    }
    if(!count&&room.boundary&&!(root.AuroraForestLayout||require('../isometrico/forest-layout.js')).contains(room.boundary,x,y,r))return true;
    if(!ignoreWater&&room.forest&&root.AuroraForest?.deepBlocked(room,x,y,r))return true;
    if(!ignoreWater&&room.vazio&&room.vazio(x,y,r))return true;
    for (const p of room.props) {
      if (p.broken) continue;
      if(p.footprint){if(footprintHit(p,x,y,r))return true;continue;}
      const scaleY=room.collisionScaleY??1.25;
      if (p.blockers) { for (const [bx, by, br] of p.blockers) if (Math.hypot(x - (p.x + bx), (y - (p.y + by)) * scaleY) < br + r) return true; }
      else if (p.r > 0 && Math.hypot(x - p.x, (y - p.y) * scaleY) < p.r + r) return true;
    }
    return false;
  }

  // Desloca em passos curtos, deslizando nas superfícies (não atravessa paredes).
  function sweep(room, x, y, dx, dy, r, open, crossGap=false, ignoreWater=false) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
    let hit = false;
    for (let i = 0; i < n; i++) {
      const sx = dx / n, sy = dy / n;
      if (!blockedLocal(room, x + sx, y + sy, r, open, crossGap, ignoreWater)) { x += sx; y += sy; continue; }
      hit = true;
      if (!blockedLocal(room, x + sx, y, r, open, crossGap, ignoreWater)) x += sx;
      else if (!blockedLocal(room, x, y + sy, r, open, crossGap, ignoreWater)) y += sy;
    }
    return { x, y, hit };
  }

  // Mesmo resultado de !sweep(...).hit, mas para no primeiro bloqueio: até o primeiro choque a varredura
  // segue a reta, então o primeiro passo bloqueado decide. Para testes de visão/navegação.
  function clear(room, x, y, dx, dy, r, open, crossGap=false, ignoreWater=false) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2)), sx = dx / n, sy = dy / n;
    for (let i = 0; i < n; i++) { if (blockedLocal(room, x + sx, y + sy, r, open, crossGap, ignoreWater)) return false; x += sx; y += sy; }
    return true;
  }

  // Indica por qual porta o herói está saindo da sala.
  function exitDirection(room, x, y) {
    if (y < INNER.y0 - 10 && room.doors.n && !room.exitLocks?.n) return 'n';
    if (y > INNER.y1 + 10 && room.doors.s && !room.exitLocks?.s) return 's';
    if (x < INNER.x0 - 10 && room.doors.w && !room.exitLocks?.w) return 'w';
    if (x > INNER.x1 + 10 && room.doors.e && !room.exitLocks?.e) return 'e';
    return null;
  }

  // Ponto de chegada na sala vizinha, logo após a porta oposta.
  function entryPoint(dir) {
    const d = DOOR[OPPOSITE[dir]];
    const inset = 18;
    if (dir === 'n') return { x: d.x, y: d.y - inset };
    if (dir === 's') return { x: d.x, y: d.y + inset };
    if (dir === 'w') return { x: d.x - inset, y: d.y };
    return { x: d.x + inset, y: d.y };
  }

  // Obstáculo sólido num ponto (para golpes e projéteis): ignora buracos no chão, peças quebráveis e quebradas.
  function solidAt(room, x, y, pad) {
    for (const p of room.props) {
      if (p.broken || p.floor || p.breakable || p.chest || p.low) continue;
      if(p.footprint){if(footprintHit(p,x,y,pad))return true;continue;}
      const list = p.blockers || (p.r > 0 ? [[0, 0, p.r]] : []);
      for (const [bx, by, br] of list) if (Math.hypot(x - (p.x + bx), (y - (p.y + by)) * (room.collisionScaleY??1.25)) < br + pad) return true;
    }
    return false;
  }

  // Linha livre entre dois pontos (projéteis e golpes não atravessam pilares).
  function lineFree(room, a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4));
    for (let i = 1; i < n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n;
      if (solidAt(room, x, y, -2)) return false;
    }
    return true;
  }

  // Montar a grade testa milhares de pontos contra todos os objetos; numa sala grande isso custava um engasgo
  // de ~90 ms a cada vaso quebrado. Cada quadrante de 96 px guarda só os objetos que podem alcançá-lo
  // (o resultado é o mesmo). A Floresta tem margens próprias e segue pelo caminho completo.
  function nearby(room, margin) {
    if (room.forest) return () => room;
    const S = 96, tiles = new Map(), boxes = room.props.filter(p => !p.broken && (p.footprint || p.blockers || p.r > 0)).map(p => {
      const f = p.footprint, list = f ? null : p.blockers || [[0, 0, p.r]], k = 1 / Math.min(1, room.collisionScaleY ?? 1.25);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      if (f) { x0 = p.x + (f.x || 0) - f.w / 2; x1 = x0 + f.w; y0 = p.y + (f.y || 0) - f.d / 2; y1 = y0 + f.d; }
      else for (const [bx, by, br] of list) { x0 = Math.min(x0, p.x + bx - br); x1 = Math.max(x1, p.x + bx + br); y0 = Math.min(y0, p.y + by - br * k); y1 = Math.max(y1, p.y + by + br * k); }
      return { p, x0: x0 - margin, x1: x1 + margin, y0: y0 - margin * k, y1: y1 + margin * k };
    });
    return (x, y) => {
      const i = Math.floor(x / S), j = Math.floor(y / S), id = i + ',' + j;
      let tile = tiles.get(id);
      if (!tile) {
        tile = Object.create(room);
        tile.props = boxes.filter(b => b.x1 >= i * S && b.x0 <= (i + 1) * S && b.y1 >= j * S && b.y0 <= (j + 1) * S).map(b => b.p);
        tiles.set(id, tile);
      }
      return tile;
    };
  }

  // Small cached navigation grid. Broken furniture invalidates it; no path crosses a solid base.
  const navigation = new WeakMap();
  function findPath(room, from, to, radius, ignoreWater=false) {
    const cell=room.forest&&radius>=15?8:12,signature=[INNER.x0,INNER.y0,INNER.x1,INNER.y1].join(',')+':'+(room.forest?(room.forest.level??1).toFixed(3):'')+':'+room.props.map(p=>p.broken?1:p.movel||0).join('');
    let cached=navigation.get(room);
    if(!cached||cached.signature!==signature){cached={signature,grids:new Map()};navigation.set(room,cached);}
    let grid=cached.grids.get(radius+':'+ignoreWater);
    if(!grid){
      const cols = Math.floor((INNER.x1-INNER.x0)/cell), rows = Math.floor((INNER.y1-INNER.y0)/cell);
      const nodes = Array.from({length:cols*rows}, (_,i) => ({x:INNER.x0+cell/2+(i%cols)*cell, y:INNER.y0+cell/2+Math.floor(i/cols)*cell}));
      const at = nearby(room, radius + cell + 4);
      const free = nodes.map(p => !blockedLocal(at(p.x,p.y),p.x,p.y,radius + 1,false,false,ignoreWater));
      const edges = nodes.map((p,i) => {
        if (!free[i]) return [];
        const here = at(p.x,p.y);
        return [i%cols ? i-1 : -1, i%cols<cols-1 ? i+1 : -1, i-cols, i+cols].filter(j => j>=0&&j<nodes.length&&free[j]&&clear(here,p.x,p.y,nodes[j].x-p.x,nodes[j].y-p.y,radius + 1,false,false,ignoreWater));
      });
      grid = { nodes, free, edges };cached.grids.set(radius+':'+ignoreWater,grid);
    }
    const {nodes,free,edges} = grid;
    // Nearest free node with a clear line. Linear picks (same tie-break as the stable sort: lowest index)
    // avoid allocating and sorting the whole grid each call; long runs of hidden nodes fall back to the sort.
    function closest(p,nearSolid=false) {
      const n=nodes.length,d=new Float64Array(n);
      for(let i=0;i<n;i++)d[i]=free[i]?Math.hypot(nodes[i].x-p.x,nodes[i].y-p.y):Infinity;
      for(let tries=0;tries<24;tries++){
        let b=-1,bd=Infinity;for(let i=0;i<n;i++)if(d[i]<bd){bd=d[i];b=i;}
        if(b<0)return undefined;
        if(nearSolid||clear(room,p.x,p.y,nodes[b].x-p.x,nodes[b].y-p.y,radius,false,false,ignoreWater))return b;
        d[b]=Infinity;
      }
      const rest=[];for(let i=0;i<n;i++)if(d[i]<Infinity)rest.push(i);
      rest.sort((a,b)=>d[a]-d[b]||a-b);
      return rest.find(i=>clear(room,p.x,p.y,nodes[i].x-p.x,nodes[i].y-p.y,radius,false,false,ignoreWater));
    }
    // A large creature may approach Aurora beside a trunk without trying to occupy her smaller footprint.
    const nearSolid=!!room.forest&&blockedLocal(room,to.x,to.y,radius,false,false,ignoreWater);
    const start=closest(from), goal=closest(to,nearSolid);
    if(start===undefined||goal===undefined) return [];
    const prev=new Map([[start,-1]]), queue=[start];
    for(let head=0;head<queue.length&&!prev.has(goal);head++) for(const n of edges[queue[head]]) if(!prev.has(n)){prev.set(n,queue[head]);queue.push(n);}
    if(!prev.has(goal))return [];
    const path=[];for(let n=goal;n!==-1;n=prev.get(n))path.push(nodes[n]);path.reverse();if(!nearSolid)path.push({x:to.x,y:to.y});
    // Keep the farthest visible waypoint: smoother turns and fewer grid-shaped detours.
    for(let i=path.length-1;i>0;i--)if(clear(room,from.x,from.y,path[i].x-from.x,path[i].y-from.y,radius,false,false,ignoreWater))return path.slice(i);
    return path;
  }

  const api = { findPath, solidAt, KINDS, TEMPLATES, composeRoom, piece, W, H, T, INNER, DOOR, DOOR_HALF, STEP, OPPOSITE, rng, key, generateFloor, neighbor, blockedLocal, sweep, clear, exitDirection, entryPoint, lineFree };
  root.AuroraDungeon = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

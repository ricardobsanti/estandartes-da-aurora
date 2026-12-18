/*
 * Arte do Capítulo I: salas temáticas assadas uma vez (piso, paredes com portas em arco,
 * escadas nas bordas), camadas vivas (maré, lanças, selos das portas, ondas do Vigia, portal)
 * e as criaturas novas desenhadas em pixel art no mesmo espaço isométrico.
 */
(function (root) {
  'use strict';
  const M = root.AuroraRoomModel, A = root.AuroraRoomArt, L = root.AuroraLumen, Ch = root.AuroraChapter;
  const { B } = M, { dot, glow, glint, ivy, garden, banner, seal, ink, light } = L;
  const P = A.point, poly = A.polygon, ln = A.line;
  const tau = Math.PI * 2;
  const clamp = n => Math.min(1, Math.max(0, n));
  const kit = () => A.kit;
  const hash = (a, b, s = 0) => kit().hash(a, b, s);

  const THEMES = {
    nursery: { garden:true,tint:'rgba(124,64,98,.36)',moss:.68,wall:['#8a7080','#58445e','#3c334b'],accent:'#e1a7b4' },
    prism: { garden:true,tint:'rgba(87,55,137,.43)',moss:.22,wall:['#7a7595','#52496e','#3a385b'],accent:'#ccabef' },
    canopy: { garden:true,tint:'rgba(29,104,144,.34)',moss:.48,wall:['#7293a4','#37607a','#2a4864'],accent:'#92d6e9' },
    glass: { garden: true, tint: 'rgba(58,137,99,.23)', moss: .7, wall: ['#728d80', '#3b625d', '#2c4a4e'], accent: '#9ee2b9' },
    trellis: { garden: true, tint: 'rgba(97,148,85,.21)', moss: .85, wall: ['#697e67', '#405c50', '#304447'], accent: '#b4d886' },
    dew: { garden: true, tint: 'rgba(59,137,139,.26)', moss: .85, wall: ['#698d89', '#48676b', '#3a555d'], accent: '#91e9d8' },
    briar: { garden: true, tint: 'rgba(112,63,90,.28)', moss: .5, wall: ['#7a7582', '#5b4e62', '#3d394c'], accent: '#ea9abb' },
    heart: { garden: true, tint: 'rgba(115,54,86,.33)', moss: .6, wall: ['#847483', '#575267', '#393447'], accent: '#f5b3c7' },
    tide: { tint: 'rgba(40,120,120,.16)', moss: .5, wall: ['#5f7672', '#3a5458', '#2c444c'], accent: '#5ad2c9', banner: 1 },
    lantern: { tint: 'rgba(30,24,50,.30)', moss: .15, wall: ['#5c6270', '#3b4252', '#2b3140'], accent: '#e9a35c', banner: 0 },
    coral: { tint: 'rgba(150,60,120,.14)', moss: .35, wall: ['#6d6f7c', '#4a4a5c', '#363548'], accent: '#e783c2', banner: 1 },
    traps: { tint: 'rgba(90,70,50,.14)', moss: .2, wall: ['#6c716b', '#4a5354', '#363f44'], accent: '#e7b16a', banner: 0 },
    vault: { tint: 'rgba(160,120,40,.12)', moss: .25, wall: ['#727a70', '#4d5a5a', '#38474c'], accent: '#f2cf88', banner: 0 },
    sanctum: { tint: 'rgba(90,60,150,.18)', moss: .1, wall: ['#666a80', '#444860', '#32344a'], accent: '#c99bff', banner: 1 },
  };

  /* ---------- Sala assada ---------- */
  function bake(room) {
    const c = document.createElement('canvas'); c.width = 700; c.height = 430;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const o = { x: 325, y: 106 }, th = THEMES[room.theme] || THEMES.tide, K = kit(), im = K.images;
    const doors = room.doors || {};
    // Alicerce grosso, como no Arquivo.
    K.box(g, o, (B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.x1 - B.x0, B.y1 - B.y0, 19, -19, ['#35494b', '#273c46', '#1e303e']);
    for (const z of [-8, -16]) ln(g, o, [[B.x0, B.y1, z], [B.x1, B.y1, z], [B.x1, B.y0, z]], '#172f3c');
    stubs(g, o, room, true);
    g.save(); A.floorPath(g, o); g.clip();
    poly(g, o, [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]], '#3b4b4b');
    for (let y = B.y0 + 12; y < B.y1; y += 24) for (let x = B.x0 + 12; x < B.x1; x += 24) {
      const n = hash(x, y, room.gx * 7 + room.gy * 13 + 3), q = P(o, x, y);
      g.drawImage(im[n < .2 ? 'split' : n < .6 ? 'crack' : 'tile'], q.x - 16, q.y - 8);
    }
    g.fillStyle = th.tint; g.fillRect(0, 0, 700, 430);
    floorDetails(g, o, room, th);
    for (let i = 0; i < 46; i++) {
      const side = i % 4, x = side === 0 ? B.x0 + 9 : side === 1 ? B.x1 - 9 : B.x0 + hash(i, 31, room.gx) * (B.x1 - B.x0);
      const y = side === 2 ? B.y0 + 9 : side === 3 ? B.y1 - 9 : B.y0 + hash(i, 21, room.gy) * (B.y1 - B.y0);
      if (hash(i, 5, room.gx + room.gy) < th.moss + .35) K.native(g, i % 3 ? 'moss' : 'chip', P(o, x, y), 5);
    }
    g.restore();
    walls(g, o, room, th);
    stubs(g, o, room, false);
    return { canvas: c, origin: o };
  }

  // Escadas e patamares que saem pelas bordas abertas (portas sul e leste).
  function stubs(g, o, room, below) {
    const K = kit(), d = room.doors || {};
    const stone = ['#6c7b76', '#465a60', '#33474f'];
    if (d.s) {
      if (below) K.box(g, o, 256, B.y1 + 16, 52, 32, 19, -19, ['#35494b', '#273c46', '#1e303e']);
      else {
        K.box(g, o, 256, B.y1 + 10, 52, 20, 1, -1, stone);
        for (let k = 0; k < 3; k++) K.box(g, o, 256, B.y1 + 26 + k * 9, 46 - k * 4, 9, 5, -6 - k * 6, stone);
        for (const x of [228, 284]) { K.box(g, o, x, B.y1 + 6, 7, 7, 26, 0, stone); glow(g, ...xy(P(o, x, B.y1 + 6, 28)), 9, '#ffc27a', .35); dot(g, ...xy(P(o, x, B.y1 + 6, 27)), '#ffd79a', 2, 2); }
      }
    }
    if (d.e) {
      if (below) K.box(g, o, B.x1 + 16, 192, 32, 52, 19, -19, ['#35494b', '#273c46', '#1e303e']);
      else {
        K.box(g, o, B.x1 + 10, 192, 20, 52, 1, -1, stone);
        for (let k = 0; k < 3; k++) K.box(g, o, B.x1 + 26 + k * 9, 192, 9, 46 - k * 4, 5, -6 - k * 6, stone);
        for (const y of [164, 220]) { K.box(g, o, B.x1 + 6, y, 7, 7, 26, 0, stone); glow(g, ...xy(P(o, B.x1 + 6, y, 28)), 9, '#ffc27a', .35); dot(g, ...xy(P(o, B.x1 + 6, y, 27)), '#ffd79a', 2, 2); }
      }
    }
  }
  const xy = q => [q.x, q.y];

  function floorDetails(g, o, room, th) {
    const K = kit();
    if (th.garden) {
      gardenFloor(g,o,room,th);
      root.AuroraGardenTrialsArt.floor(g,o,room);
    }
    if (room.pools) for (const [x0, y0, x1, y1] of room.pools) {
      // Bacia rebaixada com a marca da maré alta.
      const g2 = 28;
      poly(g, o, [[x0 - g2, y0 - g2 * .7], [x1 + g2, y0 - g2 * .7], [x1 + g2, y1 + g2 * .7], [x0 - g2, y1 + g2 * .7]], 'rgba(20,60,64,.32)');
      poly(g, o, [[x0 - 4, y0 - 3], [x1 + 4, y0 - 3], [x1 + 4, y1 + 3], [x0 - 4, y1 + 3]], '#1c3a44');
      poly(g, o, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#16303a');
      for (let i = 0; i < 18; i++) { const x = x0 - 6 + hash(i, x0) * (x1 - x0 + 12), y = i % 2 ? y0 - 5 : y1 + 5; K.native(g, 'moss2', P(o, x, y), 5); }
    }
    if (room.traps) for (const t of room.traps) {
      const x0 = t.x - t.w / 2, x1 = t.x + t.w / 2, y0 = t.y - t.d / 2, y1 = t.y + t.d / 2;
      poly(g, o, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#2a2f36', '#15191f');
      poly(g, o, [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x1 - 2, y1 - 2], [x0 + 2, y1 - 2]], '#3f454c');
      for (let y = y0 + 8; y < y1 - 4; y += 12) for (let x = x0 + 7; x < x1 - 4; x += 11) { const q = P(o, x, y); dot(g, q.x - 1, q.y, '#0e1116', 3, 2); dot(g, q.x, q.y + 1, '#6d6a62'); }
      ln(g, o, [[x0, y1, .2], [x1, y1, .2], [x1, y0, .2]], '#8b7c62');
    }
    if (room.theme === 'sanctum') {
      const q = P(o, 266, 196);
      seal(g, q.x, q.y, 120, .5, '#9b7fd6', '#b8a379', 12);
      seal(g, q.x, q.y, 70, .5, '#c99bff', '#d6bf8a', 8);
      for (let i = 0; i < 24; i++) { const a = i / 24 * tau, r = 150, p = P(o, 266 + Math.cos(a) * r * .72, 196 + Math.sin(a) * r * .72); dot(g, p.x - 1, p.y, i % 3 ? '#7c64ad' : '#e6d29c', 3, 1); }
    }
    if (room.theme === 'vault') {
      for (const [w, d, col] of [[64, 40, '#2c2233'], [62, 38, '#7a3443'], [58, 34, '#d8ad66'], [56, 32, '#5a2338'], [50, 27, '#7a3443']]) poly(g, o, [[266 - w, 210 - d], [266 + w, 210 - d], [266 + w, 210 + d], [266 - w, 210 + d]], col);
      for (let i = 0; i < 40; i++) { const q = P(o, 330 + hash(i, 3) * 120, 250 + hash(i, 4) * 50); dot(g, q.x, q.y, i % 3 ? '#e2b65a' : '#fff1a8', 2, 1); }
    }
    if (room.theme === 'coral') for (let i = 0; i < 26; i++) {
      const q = P(o, B.x0 + 20 + hash(i, 9) * (B.x1 - B.x0 - 40), B.y0 + 20 + hash(i, 10) * (B.y1 - B.y0 - 40));
      g.globalAlpha = .5; dot(g, q.x - 4, q.y, i % 2 ? '#a3487f' : '#3f8f8a', 8, 3); dot(g, q.x - 2, q.y - 1, i % 2 ? '#e07ab6' : '#6fd3c4', 4, 1); g.globalAlpha = 1;
    }
    if (room.theme === 'lantern') {
      for (const [x, y] of [[110, 112], [402, 112], [112, 282], [402, 284]]) { const q = P(o, x, y); g.globalAlpha = .45; g.fillStyle = '#0d0f17'; g.beginPath(); g.ellipse(q.x, q.y + 2, 22, 10, 0, 0, tau); g.fill(); g.globalAlpha = 1; }
      for (let i = 0; i < 30; i++) { const q = P(o, B.x0 + hash(i, 1, 9) * (B.x1 - B.x0), B.y0 + hash(i, 2, 9) * (B.y1 - B.y0)); dot(g, q.x, q.y, '#8e8a7e', 1, 1); }
    }
  }

  function gardenFloor(g, o, room, th) {
    const K = kit();
    const beds = room.theme === 'heart' ? [[120,98,179,148],[366,98,423,149],[104,243,162,286],[372,242,435,288]] :
      room.theme === 'trellis' ? [[130,155,190,213],[309,195,365,246],[355,99,424,143]] :
      [[65,92,115,144],[318,92,403,137],[57,233,114,276],[384,245,449,287]];
    for (const [x0,y0,x1,y1] of beds) {
      poly(g,o,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'#253d3a','#263135');
      ln(g,o,[[x0,y1],[x1,y1],[x1,y0]],'#78917c');
      ln(g,o,[[x0+3,y1-4],[x1-3,y1-4],[x1-3,y0+4]],'#475749');
      for (let i=0;i<15;i++) {
        const x=x0+5+hash(i,x0)*(x1-x0-12),y=y0+4+hash(i,y0)*(y1-y0-9),q=P(o,x,y);
        K.native(g,i%3?'moss2':'chip',q,5);
        if(i%3===0) dot(g,q.x,q.y-1,th.accent,2,1);
      }
    }
    if(room.id==='observatory'||room.id==='reliquary'){
      const upper=room.id==='observatory',q=P(o,upper?286:258,upper?159:168);
      const accent=upper?'#a795dd':'#b9bf84';
      seal(g,q.x,q.y,upper?67:51,.5,accent,'#44585e',upper?8:12);
      seal(g,q.x,q.y,upper?54:36,.5,'#586979',accent,8);
    }
    const p=P(o,260,192);
    if(room.theme==='heart'||room.theme==='glass'){
      const heart=room.theme==='heart';
      seal(g,p.x,p.y,heart?103:60,.5,th.accent,'#8e826d',heart?12:8);
      seal(g,p.x,p.y,heart?71:38,.5,'#55465c','#a39376',8);
      for(let i=0;i<8;i++){
        const a=i*tau/8,r=heart?103:59;
        const x=Math.round(p.x+Math.cos(a)*r),y=Math.round(p.y+Math.sin(a)*r*.5);
        dot(g,x-1,y,th.accent,3,1);
      }
    }
    for(let i=0;i<66;i++){
      const q=P(o,62+hash(i,30,room.gx)*387,92+hash(i,31,room.gy)*195);
      dot(g,q.x,q.y,i%6===0?th.accent:i%2?'#526f51':'#304941',i%4===0?3:1,1);
    }
  }

  function glassPanel(g, x, y, side, th, index) {
    const point = (a,b) => [x+a*side,y+b+Math.round(a*.5)];
    const pane = (pts, color) => {
      g.beginPath();
      pts.map(([a,b])=>point(a,b)).forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py));
      g.closePath(); g.fillStyle=color; g.fill();
    };
    const beam = (pts, color) => {
      g.beginPath();
      pts.map(([a,b])=>point(a,b)).forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py));
      g.strokeStyle=color; g.lineWidth=1; g.stroke();
    };
    pane([[-19,0],[-19,-35],[0,-57],[19,-35],[19,0]],'#24323f');
    pane([[-16,-3],[-16,-34],[0,-52],[16,-34],[16,-3]],th.wall[1]);
    pane([[-14,-8],[-14,-33],[-2,-47],[-2,-21]],'#668f89');
    pane([[2,-46],[14,-33],[14,-17],[2,-24]],th.accent);
    pane([[2,-19],[14,-12],[14,-6],[2,-6]],'#547877');
    beam([[-18,-1],[-18,-34],[0,-54],[18,-34],[18,-1],[-18,-1]],'#9b987c');
    beam([[0,-51],[0,-2]],'#283b40');
    beam([[-16,-17],[0,-37],[16,-17]],'#3b5754');
    beam([[-15,-12],[-8,-17],[-3,-16]],index%2?'#cb9ab1':'#abe8b8');
    if(index%2===0){const [a,b]=point(6,-27);dot(g,a,b,'#e0f0c8',2,2);}
  }

  function walls(g, o, room, th) {
    const K = kit(), d = room.doors || {}, lookout=room.id==='observatory';
    const nGap = x => d.n && Math.abs(x - 256) < 26, wGap = y => d.w && Math.abs(y - 192) < 26;
    for (let x = B.x0 + 12; x < B.x1; x += 24) if (!nGap(x)) K.wall(g, o, x, B.y0 - 4, 24, 8, lookout?19:63+Math.floor(hash(x,7,room.gx)*3)*4,'n');
    for (let y = B.y0 + 12; y < B.y1; y += 24) if (!wGap(y)) K.wall(g, o, B.x0 - 4, y, 8, 24, y > B.y1 - 50 ? 35 : 61 + Math.floor(hash(8, y, room.gy) * 3) * 4, 'w');
    if (d.n) arch(g, o, 'n', th);
    if (d.w) arch(g, o, 'w', th);
    // Contrafortes nos cantos e entre os vãos.
    const posts = [[42, 74], [468, 74], [42, 300]];
    for (const x of [148, 364]) if (!nGap(x)) posts.push([x, 74]);
    for (const y of [130, 250]) if (!wGap(y)) posts.push([42, y]);
    for (const [x, y] of posts) {
      const h=lookout&&y===74?27:74;
      K.box(g,o,x,y,13,13,h,0,th.wall);
      K.box(g,o,x,y,18,18,5,h-1,th.wall);
      K.box(g,o,x,y,17,17,5,0,th.wall);
    }
    // Decoração temática das paredes.
    const rand = root.AuroraDungeon.rng(room.gx * 31 + room.gy * 17 + 7);
    const spots = [[100, 72, 1], [206, 72, 1], [310, 72, 1], [418, 72, 1], [40, 104, -1], [40, 158, -1], [40, 226, -1], [40, 270, -1]]
      .filter(([x, y]) => !(y === 72 && nGap(x)) && !(x === 40 && wGap(y)) && !(y === 72 && Math.abs(x - 256) < 40 && d.n) && !(x === 40 && Math.abs(y - 192) < 40 && d.w));
    spots.forEach(([x, y, s], i) => {
      if(lookout&&y===72)return;
      const q = P(o, x, y, 17);
      if (th.garden) glassPanel(g,q.x,q.y+8,s,th,i);
      else if (room.theme === 'sanctum' || room.theme === 'tide' || room.theme === 'vault') { if (i % 2 === 0) window_(g, q.x, q.y, s, th.accent); else if (th.banner) banner(g, ...xy(P(o, x, y, 59)), s * .5, 39, i % 2); }
      else if (room.theme === 'coral') coralWall(g, q.x, q.y + 17, s, i);
      else if (room.theme === 'lantern') { sconce(g, q.x, q.y - 14); web(g, q.x, q.y - 40, s); }
      else if (room.theme === 'traps') { if (i % 2) banner(g, ...xy(P(o, x, y, 59)), s * .5, 30, 1); else chains(g, q.x, q.y - 40); }
    });
    for (let n = 0; n < 9&&!lookout; n++) {
      const x = B.x0 + 20 + n * 48, y = B.y0 - 1;
      if (nGap(x)) continue;
      const q = P(o, x, y, 66);
      for (let k = 0; k < 6; k++) { const i = Math.floor(rand() * 18) - 9; ivy(g, q.x + i, q.y + Math.round(i * .5), 5 + Math.floor(rand() ** 2 * 30), k, true); }
    }
    for (const [x, y, s] of [[60, 90, 1.3], [450, 92, 1], [58, 290, 1], [300, 84, .9]]) if (room.theme !== 'lantern') garden(g, ...xy(P(o, x, y)), x + y + room.gx, s);
  }

  // Vão de porta nas paredes do fundo: abertura escura com degraus, umbrais e arco.
  function arch(g, o, side, th) {
    const K = kit(), n = side === 'n';
    const at = (u, z, inset = 0) => n ? [256 + u, B.y0 - 8 + inset, z] : [B.x0 - 8 + inset, 192 + u, z];
    poly(g, o, [at(-24, 0), at(24, 0), at(24, 50), at(0, 60), at(-24, 50)], '#070b14');
    poly(g, o, [at(-20, 0), at(20, 0), at(20, 44), at(0, 52), at(-20, 44)], '#0b1422');
    for (let k = 0; k < 4; k++) poly(g, o, [at(-18, k * 4, -k * 3), at(18, k * 4, -k * 3), at(18, k * 4 + 3, -k * 3), at(-18, k * 4 + 3, -k * 3)], ['#2c3a46', '#24313d', '#1c2833', '#151f29'][k]);
    const q = P(o, ...at(0, 26)); glow(g, q.x, q.y, 26, th.accent, .18);
    for (const u of [-28, 28]) {
      const [x, y] = n ? [256 + u, B.y0 - 4] : [B.x0 - 4, 192 + u];
      K.box(g, o, x, y, n ? 9 : 12, n ? 12 : 9, 72, 0, th.wall);
      K.box(g, o, x, y, n ? 12 : 15, n ? 15 : 12, 5, 0, th.wall);
    }
    for (let i = 0; i <= 12; i++) {
      const a = i / 12 * Math.PI, u = -Math.cos(a) * 27, z = 52 + Math.sin(a) * 12;
      const [x, y] = n ? [256 + u, B.y0 - 4] : [B.x0 - 4, 192 + u];
      K.box(g, o, x, y, n ? 6 : 9, n ? 9 : 6, 5, z, th.wall);
    }
    const key = P(o, ...(n ? [256, B.y0, 66] : [B.x0, 192, 66]));
    dot(g, key.x - 2, key.y - 3, ink, 5, 6); dot(g, key.x - 1, key.y - 2, th.accent, 3, 4); glow(g, key.x, key.y, 12, th.accent, .4);
  }
  function window_(g, x, y, s, accent) {
    for (let i = -9; i <= 9; i++) {
      const v = y + Math.round(i * s * .5), top = 34 - Math.round(Math.abs(i) * 1.2);
      dot(g, x + i, v - top - 2, ink, 1, top + 4);
      dot(g, x + i, v - top, '#112337', 1, top);
      if (Math.abs(i) < 8) for (let j = 2; j < top - 1; j += 1) dot(g, x + i, v - j, j > 22 ? '#7ddedc' : j > 12 ? '#3f9fbe' : '#265577');
    }
    glint(g, x, y - 14, '#ffffcf'); glow(g, x, y - 18, 26, accent, .3);
  }
  function coralWall(g, x, y, s, i) {
    const cols = [['#5a2148', '#a3487f', '#e07ab6'], ['#1f4b4c', '#3f8f8a', '#7fe0d0']][i % 2];
    for (let b = 0; b < 5; b++) {
      const bx = x - 10 + b * 5, h = 10 + (b * 7 + i * 3) % 14;
      dot(g, bx, y - h, cols[0], 3, h); dot(g, bx + 1, y - h, cols[1], 1, h - 2); dot(g, bx - 1, y - h - 2, cols[2], 3, 2);
    }
    glow(g, x, y - 12, 18, cols[2], .25);
  }
  function sconce(g, x, y) { dot(g, x - 3, y, '#3a3036', 7, 3); dot(g, x - 1, y - 4, '#2b2428', 3, 4); dot(g, x, y - 6, '#555', 1, 2); }
  function web(g, x, y, s) {
    g.globalAlpha = .4;
    for (let r = 4; r < 18; r += 5) for (let a = 0; a < 6; a++) { const k = a / 5 * Math.PI / 2; dot(g, x + Math.cos(k) * r * s, y + Math.sin(k) * r, '#c9cdd6'); }
    for (let a = 0; a < 5; a++) { const k = a / 4 * Math.PI / 2; for (let r = 0; r < 18; r += 2) dot(g, x + Math.cos(k) * r * s, y + Math.sin(k) * r, '#9aa0ab'); }
    g.globalAlpha = 1;
  }
  function chains(g, x, y) { for (const dx of [-4, 4]) for (let k = 0; k < 9; k++) dot(g, x + dx + (k % 2), y + k * 3, k % 2 ? '#6d6a62' : '#9c968a', 2, 2); }

  /* ---------- Objetos novos ---------- */
  function prop(g, o, p, time) {
    if (p.kind === 'glassstalk') { glassstalk(g, o, p, time); return true; }
    if (p.kind === 'coral') { coralProp(g, o, p, time); return true; }
    if (p.kind === 'obelisk') { obelisk(g, o, p, time); return true; }
    return false;
  }
  function glassstalk(g, o, p, t) {
    const K=kit(),q=P(o,p.x,p.y),r=p.big?15:11;
    K.box(g,o,p.x,p.y,r*2,r*1.7,8,0,['#708678','#415955','#344c4d']);
    K.box(g,o,p.x,p.y,r*1.58,r*1.3,2,7,['#283d33','#3e5c41','#344535']);
    const warm=p.x%3===0;
    for(let i=0;i<5;i++){
      const dx=(i-2)*4,h=(p.big?35:24)-(i-1)*(i-1)+Math.round(hash(i,p.y)*7);
      const sx=q.x+dx,sy=q.y-8+Math.round(dx*.22),bend=Math.round(dx*.6+Math.sin(t*.95+i+p.x)*1.4);
      const end=sx+bend,top=sy-h;
      let last=sx;
      for(let dy=0;dy<h;dy++){
        const x=Math.round(sx+bend*(dy/h)**1.2);
        dot(g,Math.min(x,last),sy-dy,'#263e38',Math.abs(x-last)+3,1);
        dot(g,x+1,sy-dy,warm?'#788758':'#518e70');
        if(dy===Math.round(h*.4)||dy===Math.round(h*.66)){
          const s=i%2?1:-1;
          for(let n=1;n<6;n++) dot(g,x+n*s,sy-dy-Math.floor(n*.53)-1,n<4?'#59956e':'#a9ca88',2,1);
        }
        last=x;
      }
      const colors=warm?['#66334d','#a36688','#d892b4','#f3c4ba']:['#295c58','#4a9b82','#86cf9d','#d6f0ad'];
      for(const [dy,dx,width,c] of [[0,0,2,0],[1,-1,4,1],[2,-2,6,1],[3,-3,8,0],[4,-3,8,0],[5,-2,6,1],[6,-1,4,0]]){
        dot(g,end+dx,top+dy,width>4&&c===0?colors[1]:colors[c],width,1);
      }
      dot(g,end-1,top+2,colors[2],3,2);
      dot(g,end,top+2,colors[3],2,1);
      if(p.big&&i%2===0)glow(g,end,top+3,13,colors[2],.20);
    }
  }
  function coralProp(g, o, p, t) {
    const q = P(o, p.x, p.y), s = p.big ? 1.5 : 1;
    g.fillStyle = 'rgba(4,13,24,.4)'; g.beginPath(); g.ellipse(q.x, q.y, 14 * s, 5 * s, 0, 0, tau); g.fill();
    const branches = p.big ? 9 : 6;
    for (let b = 0; b < branches; b++) {
      const k = b / (branches - 1) - .5, bx = q.x + k * 22 * s, h = (14 + hash(b, p.x) * 16) * s, sway = Math.sin(t * 1.3 + b) * 1.2;
      const cols = b % 3 === 1 ? ['#1f4b4c', '#3f8f8a', '#8ff0de'] : ['#5a2148', '#b0508a', '#f08ac6'];
      for (let y = 0; y < h; y++) { const x = bx + sway * y / h + Math.sin(y * .4 + b) * 1.5; dot(g, x - 1, q.y - y, cols[0], 3); dot(g, x, q.y - y, cols[1]); }
      dot(g, bx + sway - 1, q.y - h - 2, cols[2], 3, 3);
    }
    glow(g, q.x, q.y - 14 * s, 22 * s, '#e07ab6', .22 + .06 * Math.sin(t * 2 + p.x));
  }
  function obelisk(g, o, p, t) {
    const K = kit(), pal = ['#7c7f96', '#4f5270', '#383a52'];
    K.box(g, o, p.x, p.y, 22, 22, 6, 0, pal); K.box(g, o, p.x, p.y, 15, 15, 50, 6, pal);
    for (let z = 56; z < 66; z += 2) K.box(g, o, p.x, p.y, 15 - (z - 56) * 1.3, 15 - (z - 56) * 1.3, 2, z, pal);
    const rune = P(o, p.x, p.y + 7.6, 34), k = .55 + .45 * Math.sin(t * 2.2 + p.x);
    g.globalAlpha = .5 + .5 * k; dot(g, rune.x - 1, rune.y - 8, '#e2c8ff', 2, 14); dot(g, rune.x - 4, rune.y - 3, '#c99bff', 8, 2); g.globalAlpha = 1;
    glow(g, rune.x, rune.y, 16, '#b98cff', .25 * k);
  }

  /* ---------- Camadas vivas no piso ---------- */
  function floorFx(g, w, o, time, reduced) {
    const room = w.room, t = reduced ? 0 : time;
    g.save(); A.floorPath(g, o); g.clip();
    if (room.pools) water(g, w, o, t);
    root.AuroraGardenTrialsArt.effects(g,o,room,t);
    if (room.traps) traps(g, w, o, t);
    for (const z of w.hazards || []) if (z.kind === 'ring' && z.r > 0) ring(g, o, z, t);
    if (w.bossState?.cast) {
      const e = w.enemies.find(e => e.boss && e.dying < 0);
      if (e) {
        const k = clamp(w.bossState.cast.t / .85), p = w.floor.encounter ? root.AuroraGardensArt.palette(w.bossState.phase) : root.AuroraVigia.palette(w.bossState.phase);
        g.globalAlpha = .25 + k * .5; ellipse(g,o,e.x,e.y,14+k*30,p.light,2);
        g.globalAlpha = k*.8; ellipse(g,o,e.x,e.y,6+k*10,p.white,1); g.globalAlpha = 1;
      }
    }
    if (w.chapterPortal && room.boss) portalBase(g, w, o, t);
    g.restore();
  }
  function ellipse(g, o, x, y, r, color, width = 1) {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * tau; pts.push(P(o, x + Math.cos(a) * r, y + Math.sin(a) * r)); }
    g.strokeStyle = color; g.lineWidth = width; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, p.y)); g.stroke();
  }
  function water(g, w, o, t) {
    const room = w.room, level = w.tide?.level || 0;
    room.pools.forEach((_, i) => {
      const [x0, y0, x1, y1] = Ch.poolRect(room, i, level);
      const pts = rounded(x0, y0, x1, y1, 10, 8).map(([x, y]) => { const q = P(o, x, y, .3); return [q.x, q.y]; });
      g.beginPath(); pts.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
      g.fillStyle = `rgba(38,120,140,${.55 + level * .15})`; g.fill();
      g.strokeStyle = 'rgba(160,230,230,.55)'; g.lineWidth = 1; g.stroke();
      g.save(); g.clip();
      for (let n = 0; n < 14; n++) {
        const x = x0 + ((n * 37 + t * 9 * (n % 2 ? 1 : -1)) % (x1 - x0 + 40) + (x1 - x0 + 40)) % (x1 - x0 + 40) - 20, y = y0 + (n * 23) % Math.max(10, y1 - y0);
        const q = P(o, x, y, .3); g.globalAlpha = .25 + .2 * Math.sin(t * 2 + n); dot(g, q.x - 4, q.y, '#a7ecea', 8, 1); dot(g, q.x - 1, q.y + 1, '#5fb9c6', 3, 1);
      }
      g.restore(); g.globalAlpha = 1;
    });
    // Ondulações onde Aurora pisa na água.
    if (Ch.wet(w, w.hero.x, w.hero.y)) { const k = (t * 1.6) % 1; g.globalAlpha = 1 - k; ellipse(g, o, w.hero.x, w.hero.y, 4 + k * 12, '#c6f3ef'); g.globalAlpha = 1; }
  }
  function rounded(x0, y0, x1, y1, rx, ry) {
    const pts = [], corner = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * Math.PI / 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } };
    corner(x1 - rx, y1 - ry, 0); corner(x0 + rx, y1 - ry, Math.PI / 2); corner(x0 + rx, y0 + ry, Math.PI); corner(x1 - rx, y0 + ry, Math.PI * 1.5);
    return pts;
  }
  function traps(g, w, o, t) {

    for (const tr of w.room.traps) {
      const s = tr.view || Ch.trapState(w, tr);
      if (s.state === 'down') continue;
      const x0 = tr.x - tr.w / 2, x1 = tr.x + tr.w / 2, y0 = tr.y - tr.d / 2, y1 = tr.y + tr.d / 2;
      if (s.state === 'warn') {
        g.globalAlpha = .18 + .35 * s.k * (0.6 + .4 * Math.sin(t * 30));
        poly(g, o, [[x0, y0, .4], [x1, y0, .4], [x1, y1, .4], [x0, y1, .4]], '#ff8a4a');
        g.globalAlpha = 1;
      }
    }
  }
  // Lanças erguidas entram na ordenação de profundidade (desenhadas com os atores).
  function spikes(g, w, o, tr, t) {
    const s = tr.view || Ch.trapState(w, tr);
    if (s.state !== 'up' && !(s.state === 'warn' && s.k > .7)) return;
    const rise = s.state === 'up' ? (s.k < .2 ? s.k / .2 : s.k > .8 ? (1 - s.k) / .2 : 1) : (s.k - .7) * .6;
    const x0 = tr.x - tr.w / 2, y0 = tr.y - tr.d / 2;
    for (let y = y0 + 8; y < tr.y + tr.d / 2 - 4; y += 12) for (let x = x0 + 7; x < tr.x + tr.w / 2 - 4; x += 11) {
      const q = P(o, x, y), h = Math.round(13 * rise);
      if (h < 1) continue;

      dot(g, q.x, q.y - h, '#d8d2c4', 1, h); dot(g, q.x + 1, q.y - h + 2, '#7a7468', 1, h - 2); dot(g, q.x, q.y - h - 1, '#fff6dc');
    }
  }
  function ring(g, o, z, t) {
    const a = clamp(1 - z.r / z.max) * .9 + .1;
    const p = z.garden ? root.AuroraGardensArt.palette(z.phase) : root.AuroraVigia.palette(z.phase);
    g.globalAlpha = a; ellipse(g,o,z.x,z.y,z.r,p.light,3);
    ellipse(g,o,z.x,z.y,z.r-3,p.shadow,2); ellipse(g,o,z.x,z.y,z.r+3,p.white,1); g.globalAlpha = 1;
  }
  function portalBase(g, w, o, t) {
    const p = w.chapterPortal, k = clamp(p.t / 1.2);
    for (let i = 0; i < 3; i++) { const r = (10 + i * 7) * k + Math.sin(t * 3 + i) * 1.5; g.globalAlpha = .7 - i * .18; ellipse(g, o, p.x, p.y, r, i ? '#7ec8ff' : '#e6f6ff', 2); }
    g.globalAlpha = 1;
  }
  function portal(g, w, o, t) {
    const p = w.chapterPortal, k = clamp(p.t / 1.2), q = P(o, p.x, p.y);
    glow(g, q.x, q.y - 20, 46 * k, '#7ec8ff', .45);
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * tau + t * 1.2, r = 14 * k, h = (t * 30 + i * 7) % 44;
      dot(g, q.x + Math.cos(a) * r, q.y - h - 4 + Math.sin(a) * r * .4, i % 3 ? '#9fe0ff' : '#ffffff', 1, 2);
    }
    g.restore();
    dot(g, q.x - 1, q.y - 48 * k, '#ffffff', 2, 46 * k);
  }

  /* ---------- Selos das portas ---------- */
  function doorSeals(g, w, o, t, pass) {
    const open = w.doorAnim ?? 1;
    if (open >= 1) return;
    const a = 1 - open;
    for (const d of Object.keys(w.room.doors)) {
      const back = d === 'n' || d === 'w';
      if ((pass === 'back') !== back) continue;
      const pts = (u, z) => d === 'n' ? [256 + u, B.y0 + 1, z] : d === 'w' ? [B.x0 + 1, 192 + u, z] : d === 's' ? [256 + u, B.y1 - 1, z] : [B.x1 - 1, 192 + u, z];
      g.save();
      // Cortina de maré: fios de luz que sobem do chão, sem moldura — uma barreira mágica, não um vidro.
      g.globalAlpha = a * .16; poly(g, o, [pts(-23, 0), pts(23, 0), pts(23, 30), pts(-23, 30)], '#7fe6ff');
      for (let i = 0; i < 12; i++) {
        const u = -22 + i * 4, ph = t * 2.2 + i * 1.7, h = 26 + 14 * Math.sin(ph) + (i % 3) * 4;
        g.globalAlpha = a * (.35 + .25 * Math.sin(ph * 1.3)); ln(g, o, [pts(u, 0), pts(u, h * .55)], i % 4 ? '#8ff0ff' : '#e9fdff');
        g.globalAlpha = a * .18; ln(g, o, [pts(u, h * .55), pts(u, h)], '#8ff0ff');
      }
      g.globalAlpha = a;
      for (let i = 0; i < 6; i++) { const u = -20 + ((i * 9 + t * 7) % 40), z = (i * 11 + t * 22) % 44; const q = P(o, ...pts(u, z)); dot(g, q.x, q.y, i % 2 ? '#bff6ff' : '#ffe6a8', 1, 2); }
      ln(g, o, [pts(-24, 0), pts(24, 0)], '#e9fdff');
      const r = P(o, ...pts(0, 18)), k = 4 + Math.sin(t * 3);
      g.globalAlpha = a * .9; g.strokeStyle = '#ffe6a8'; g.lineWidth = 1; g.beginPath();
      g.moveTo(r.x, r.y - k * 1.6); g.lineTo(r.x + k, r.y); g.lineTo(r.x, r.y + k * 1.6); g.lineTo(r.x - k, r.y); g.closePath(); g.stroke();
      glow(g, r.x, r.y, 26, '#7fe6ff', .3 * a);
      g.restore();
    }
  }

  /* ---------- Criaturas ---------- */
  function shadow(g, x, y, rx) { g.fillStyle = 'rgba(4,13,24,.52)'; g.beginPath(); g.ellipse(x, y, rx, rx * .34, 0, 0, tau); g.fill(); }
  const tint = (flash, cold) => c => flash ? '#fff1cf' : cold ? mix(c, '#a5ddea', .45) : c;
  function mix(a, b, k) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  function enemy(g, e, q, w, reduced) {
    const fn = { cascudo, mariposa, ninho, larva }[e.type];
    if (!fn) return false;
    const death = e.dying < 0 ? 0 : clamp(e.dying / root.AuroraTuning.death.pale);
    g.save(); g.globalAlpha = 1 - death;
    fn(g, e, { x: q.x, y: q.y + Math.round(death * 4) }, w.time, reduced, tint(w.time - e.hitAt < .09, e.chilled > 0), death);
    g.restore();
    return true;
  }
  // Sprites em pixel art nativa (creatures.js); aqui só escolhemos o quadro e os efeitos por cima.
  const SP = () => root.AuroraCreatures.build();
  function sprite(g,type,img,x,y,flip,fx){
    const [ax,ay]=root.AuroraCreatures.anchors[type];
    root.AuroraCreatures.blit(g,img,x,y,ax,ay,flip,fx);
  }
  const fxOf = c => c('#000000') === '#fff1cf' ? 'flash' : c('#000000') !== '#000000' ? 'cold' : null;
  function cascudo(g, e, q, time, reduced, c) {
    const S = SP().cascudo, f = M.worldToScreen(e.face || { x: 0, y: 1 }), flip = f.x < 0, st = e.state;
    const cfg = root.AuroraTuning.enemies.cascudo, fx = fxOf(c);
    shadow(g, q.x, q.y, 15);
    let img = S.walk[0], dx = 0;
    if (st === 'tuck') { img = S.tuck; dx = reduced ? 0 : Math.round(Math.sin(time * 60) * clamp(e.t / cfg.tuck) * 1.5); }
    else if (st === 'roll') img = S.roll[reduced ? 0 : Math.floor(Math.abs(e.spin || 0) / 6) % S.roll.length];
    else if (st === 'windup') img = S.raise;
    else if (st === 'snap') img = S.snap;
    else if (st === 'dizzy') img = S.dizzy;
    else if (st === 'stagger' && e.t < 0) img = S.broken;
    else if (st === 'walk' && !reduced) img = S.walk[Math.floor(time * 9 + e.id) % 4];
    else if (!reduced) img = S.walk[Math.floor(time * 2 + e.id) % 2 ? 0 : 2];
    sprite(g,'cascudo',img,q.x+dx,q.y+1,flip,fx);
    if (st === 'tuck') glow(g, q.x, q.y - 10, 18, '#ff9a4a', .35 * clamp(e.t / cfg.tuck));
    if (st === 'dizzy' && !reduced) for (let i = 0; i < 3; i++) { const a = time * 5 + i * tau / 3; dot(g, q.x + Math.cos(a) * 10, q.y - 26 + Math.sin(a) * 3, '#ffe08a', 2, 2); }
  }
  function mothPose(e,q,time,reduced){
    const diving=e.state==='dive', tele=e.state==='telegraph', dir=M.worldToScreen(e.dir || {x:1,y:0});
    const bob=reduced?0:Math.round(Math.sin(time*4+e.id)*2);
    return {x:q.x,y:q.y-Math.round(e.fly??20)-8+bob,diving,tele,dir,flip:diving&&dir.x<0};
  }
  function mothEyes(g,e,q,time,reduced) {
    const p=mothPose(e,q,time,reduced), flip=p.flip?-1:1, shift=p.diving?5:0;
    const color=p.tele||p.diving?'#ff9d5f':'#ffcf72';
    glow(g,p.x+shift*flip,p.y-3,8,color,.36);
    for(const dx of [-3,2]){
      const x=p.x+(dx+shift)*flip+(p.flip?-1:0);
      dot(g,x,p.y-3,color,2,2);dot(g,x+(p.flip?1:0),p.y-3,'#fff1b4',1,1);
    }
  }
  function mariposa(g, e, q, time, reduced, c) {
    const S=SP().mariposa, p=mothPose(e,q,time,reduced);
    shadow(g,q.x,q.y,8);
    if(p.diving&&!reduced){
      g.save();
      for(let i=1;i<6;i++){
        g.globalAlpha*=1-i*.12;
        dot(g,p.x-p.dir.x*i*5,p.y-p.dir.y*i*3,'#c9b6e0',2,1);
      }
      g.restore();
    }
    if(p.tele)glow(g,p.x,p.y-2,16,'#ff8a4a',.5*clamp(e.t/root.AuroraTuning.enemies.mariposa.telegraph));
    const flap=Math.floor((e.flap??time*14)*4/tau)%S.flap.length;
    const img=p.tele?S.tele:p.diving?S.dive:S.flap[reduced?1:flap];
    sprite(g,'mariposa',img,p.x,p.y,p.flip,fxOf(c));
    if(e.burn>0&&!reduced)for(let i=0;i<3;i++)dot(g,p.x-4+i*4,p.y-10-((time*20+i*5)%8),'#ffb347',1,2);
  }
  function ninho(g, e, q, time, reduced, c) {
    const S=SP().ninho, pulsing=e.state==='pulse';
    const pulse=pulsing?clamp(e.t/root.AuroraTuning.enemies.ninho.pulse):0;
    shadow(g,q.x,q.y,18);
    const stage=reduced?S.pulse.length-1:Math.min(S.pulse.length-1,Math.floor(pulse*S.pulse.length));
    const img=pulsing?S.pulse[stage]:S.idle[reduced?0:Math.floor(time*1.6+e.id)%S.idle.length];
    sprite(g,'ninho',img,q.x,q.y+2,false,fxOf(c));
    glow(g,q.x,q.y-17,20+pulse*10,'#ff7ac0',.16+pulse*.34);
  }
  function larva(g, e, q, time, reduced, c) {
    const S=SP().larva, d=M.worldToScreen(e.dir||{x:1,y:0});
    shadow(g,q.x,q.y,7);
    const img=e.state==='windup'?S.rear:e.state==='lunge'?S.lunge:S.crawl[reduced?0:Math.floor(time*12+e.id)%S.crawl.length];
    sprite(g,'larva',img,q.x,q.y+1,d.x<0,fxOf(c));
  }
  function seg(g, x, y, xx, yy, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(xx - x), Math.abs(yy - y))));
    for (let i = 0; i <= n; i++) dot(g, x + (xx - x) * i / n, y + (yy - y) * i / n, col);
  }

  /* Avisos de ataque das criaturas novas, desenhados no piso. */
  function threats(g, w, o) {
    const C = root.AuroraCombat, D = root.AuroraDungeon;
    for (const e of w.enemies) {
      if (e.dying >= 0) continue;
      const cfg = C.enemyTuning(e);
      if (e.type === 'cascudo' && e.state === 'tuck') {
        const k = clamp(e.t / cfg.tuck), d = e.dir, end = D.sweep(w.room, e.x, e.y, d.x * 200, d.y * 200, cfg.radius - 2, false);
        g.globalAlpha = .2 + k * .5; ln(g, o, [[e.x, e.y, .5], [end.x, end.y, .5]], k > .7 ? '#fff5af' : '#ff995f');
        const nx = -d.y * 10, ny = d.x * 10;
        ln(g, o, [[e.x + nx, e.y + ny, .5], [end.x + nx, end.y + ny, .5]], '#ff995f'); ln(g, o, [[e.x - nx, e.y - ny, .5], [end.x - nx, end.y - ny, .5]], '#ff995f');
      }
      if (e.type === 'cascudo' && e.state === 'windup') {
        const k = clamp(e.t / cfg.windup), a = Math.atan2(e.face.y, e.face.x), span = cfg.snapArc * Math.PI / 180, pts = [[e.x, e.y, .5]];
        for (let i = 0; i <= 12; i++) { const b = a - span / 2 + span * i / 12; pts.push([e.x + Math.cos(b) * cfg.snapReach, e.y + Math.sin(b) * cfg.snapReach, .5]); }
        g.globalAlpha = .12 + k * .16; poly(g, o, pts, '#efb16c'); g.globalAlpha = .6 + k * .4; ln(g, o, [...pts, pts[0]], k > .7 ? '#fff5af' : '#ff995f');
      }
      if (e.type === 'mariposa' && e.state === 'telegraph') {
        const k = clamp(e.t / cfg.telegraph), d = e.dir, len = cfg.diveSpeed * cfg.dive;
        g.globalAlpha = .25 + k * .55;
        for (let r = 6; r < len; r += 6) { const q = P(o, e.x + d.x * r, e.y + d.y * r, .5); dot(g, q.x, q.y, k > .7 ? '#fff0c4' : '#ff9a6a', r % 12 ? 1 : 2, 1); }
      }
      if (e.type === 'larva' && e.state === 'windup') {
        const k = clamp(e.t / cfg.windup), d = e.dir, len = cfg.lungeSpeed * cfg.lunge;
        g.globalAlpha = .3 + k * .5; ln(g, o, [[e.x, e.y, .5], [e.x + d.x * len, e.y + d.y * len, .5]], k > .7 ? '#fff5af' : '#ff995f');
      }
      if (e.type === 'ninho' && e.state === 'pulse') { const k = clamp(e.t / cfg.pulse); g.globalAlpha = .7 * (1 - k); ellipse(g, o, e.x, e.y, 16 + k * 22, '#ff9ad0', 1); }
      g.globalAlpha = 1;
    }
  }

  // Usa o quadro real da criatura, ajustado à área do diário.
  function portrait(g,type,size){
    const sheets=SP();
    const img={cascudo:sheets.cascudo.walk[0],mariposa:sheets.mariposa.flap[1],
      ninho:sheets.ninho.idle[0],larva:sheets.larva.crawl[0]}[type];
    if(!img)return false;
    const [x,y,w,h]=root.AuroraCreatures.bounds(img), scale=Math.min(1.25,(size-5)/w,(size-5)/h);
    const width=Math.round(w*scale),height=Math.round(h*scale);
    g.save();
    g.imageSmoothingEnabled=false;
    g.drawImage(img,x,y,w,h,Math.floor((size-width)/2),Math.floor((size-height)/2),width,height);
    g.restore();
    return true;
  }

  root.AuroraChapterArt = { THEMES, bake, stubs, prop, floorFx, spikes, doorSeals, enemy, mothEyes, threats, portal, portrait };
})(window);

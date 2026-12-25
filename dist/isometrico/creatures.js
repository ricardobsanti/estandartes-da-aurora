/* Sprites originais do Capítulo I. Quadros nativos com luz e contornos pintados por camada. */
(function (root) {
  'use strict';
  const OUT = [26, 16, 38];
  const colors = new Map();
  function hex(value) {
    if (!colors.has(value)) colors.set(value, [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)));
    return colors.get(value);
  }
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

  /* ---------- Tela de pixels ---------- */
  function Canvas(w, h) {
    const px = new Array(w * h).fill(null);
    const inked = new Uint8Array(w * h);
    const api = {
      w, h, px,
      set(x, y, c, ink = false) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const i = y * w + x;
        px[i] = typeof c === 'string' ? hex(c) : c;
        inked[i] = ink;
      },
      get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : null; },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) api.set(x + i, y + j, c); },
      line(x0, y0, x1, y1, c, ink = false) {
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let e = dx + dy;
        for (;;) { api.set(x0, y0, c, ink); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
      },
      poly(pts, fill) {
        const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
        for (let y = y0; y <= y1; y++) {
          const xs = [];
          for (let i = 0; i < pts.length; i++) {
            const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
            if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay) / (by - ay) * (bx - ax));
          }
          xs.sort((a, b) => a - b);
          for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) api.set(x, y, fill);
        }
      },
      // Contorno seletivo: escuro embaixo/à direita, levemente colorido em cima/à esquerda.
      outline() {
        const add = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (px[y * w + x]) continue;
          const adjacent = [[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
          // A linha pintada já fecha a forma. Preencha só os trechos sem contorno.
          if (adjacent.some(([a,b]) => a>=0 && a<w && b>=0 && b<h && inked[b*w+a])) continue;
          const n = adjacent.map(([a,b]) => api.get(a,b)).find(Boolean);
          if (!n) continue;
          const lit = api.get(x + 1, y) || api.get(x, y + 1);
          add.push([x, y, mixc(n, OUT, lit ? .49 : .66)]);
        }
        for (const [x, y, c] of add) px[y * w + x] = c;
      },
      canvas() {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(w, h); // lido por bounds(): fica na CPU
        px.forEach((p, i) => { if (!p) return; im.data.set([p[0], p[1], p[2], 255], i * 4); });
        g.putImageData(im, 0, 0);
        return c;
      },
    };
    return api;
  }
  // O contorno e os recortes de luz usam a mesma escala de pixels do Eco.
  const shellInk = '#131e2b', shellDark = '#223841', shellMid = '#2c5861';
  const jade = '#367a7f', jadeLight = '#68afa1', jadeShine = '#a8dcc0';
  const brass = '#ad7549', gold = '#f0bf76', shine = '#fce3a6';
  const clayDark = '#593040', clay = '#a14c45', clayLight = '#dc7851', coralOrange = '#fcb06c';
  const aubergine = '#261b36';

  function panel(c, pts, color, edge) {
    c.poly(pts, color);
    if (!edge) return;
    for (let i = 0; i < pts.length; i++) c.line(...pts[i], ...pts[(i + 1) % pts.length], edge, true);
  }
  function path(c, pts, color) {
    for (let i = 1; i < pts.length; i++) c.line(...pts[i - 1], ...pts[i], color);
  }
  function dots(c, positions, color) {
    positions.forEach(([x, y]) => c.set(x, y, color));
  }
  const move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

  // Casco de bronze oxidado, seis patas e pinças de tamanhos diferentes.
  function crabClaw(c, x, y, gap, near) {
    const part = (pts, color, edge) => panel(c, move(pts, x, y), color, edge);
    const palm = near ? clayLight : clay;
    const trim = near ? coralOrange : '#cf795e';
    part([[-7,3],[-6,0],[-2,-2],[1,0],[-2,5],[-5,6]],clayDark,shellInk);
    part([[-4,1],[-1,-4],[4,-5],[9,-4-gap],[11,-5-gap],[11,-2-gap],[8,-gap],
      [5,1],[8,2+gap],[11,1+gap],[10,4+gap],[6,6],[1,6],[-3,4]],palm,shellInk);
    part([[-2,2],[1,1],[4,1],[5,3],[8,3+gap],[5,5],[1,5],[-2,4]],clay);
    path(c,move([[-1,-1],[1,-3],[4,-3],[8,-2-gap],[10,-4-gap]],x,y),trim);
    path(c,move([[1,4],[4,5],[6,4],[9,3+gap]],x,y),clayDark);
    dots(c,move([[1,-2],[2,-2],[9,-3-gap]],x,y),shine);
  }
  function shell(c, y, cracked) {
    const p = (pts, color, edge) => panel(c, move(pts, 0, y),color,edge);
    const s = (pts, color) => path(c,move(pts,0,y),color);
    p([[8,25],[8,18],[11,12],[16,7],[23,5],[30,6],[35,10],[38,16],[40,23],[37,27],[26,30],[15,29]],shellDark,'#253641');
    p([[9,20],[13,12],[17,8],[24,7],[31,8],[36,13],[38,18],[36,22],[28,24],[17,23]],jade);
    p([[15,15],[18,10],[24,8],[29,9],[31,12],[26,15],[20,16]],jadeLight);
    p([[13,17],[17,18],[19,22],[17,24],[10,22]],shellMid);
    p([[30,13],[34,11],[36,14],[38,18],[35,21],[29,22],[28,18]],shellMid);
    p([[19,18],[26,16],[29,15],[28,20],[24,23],[19,22]],'#4e8f89');
    // Placas curvas com bordas chanfradas e duas cracas de calcário.
    s([[13,15],[16,17],[22,18],[29,16],[34,13]],shellDark);
    s([[15,14],[17,15],[23,16],[28,14]],jadeShine);
    s([[12,20],[18,22],[26,22],[34,20],[37,18]],shellDark);
    s([[12,19],[18,21],[24,21]],jadeLight);
    s([[18,9],[22,7],[27,7],[31,8]],jadeShine);
    s([[9,23],[14,25],[22,26],[30,25],[36,23],[39,21]],gold);
    s([[9,24],[14,26],[23,27],[31,26],[38,23]],brass);
    dots(c,move([[11,23],[17,25],[23,25],[34,23]],0,y),shine);
    p([[28,12],[29,10],[31,10],[32,12],[31,13],[29,13]],'#87958b');
    p([[19,21],[20,19],[23,19],[23,21],[22,22],[20,22]],'#7f9e8d');
    dots(c,move([[29,10],[30,10],[20,19],[21,19],[18,12],[19,11]],0,y),'#e1e5ba');
    if (cracked) {
      const crack = [[27,7],[26,10],[28,13],[25,17],[26,21],[23,25]];
      s(move(crack,1,1),'#e1ba72');
      s(crack,shellInk);
      s([[25,17],[22,16],[20,17],[18,16]],shellInk);
      s([[26,21],[28,21],[31,19]],shellInk);
    }
  }
  function crab(c, pose) {
    const { step = 0, bob = 0, mode = 'walk' } = pose;
    const folded = mode === 'tuck';
    if (!folded) {
      const rail = [[15,24,8,27,5,33],[20,25,14,29,11,35],[26,27,22,30,19,36],[33,26,30,30,29,36]];
      rail.forEach(([x,y,kx,ky,fx,fy], i) => {
        const stride = (step+i)%4, offset = [-2,-1,1,2][stride];
        const pts = [[x,y+bob],[kx+offset,ky+bob],[fx+offset,fy-Math.abs(offset)/2]];
        path(c,move(pts,0,1),shellInk);
        path(c,pts,clay);
        path(c,[pts[1],pts[2]],i>1?coralOrange:clayLight);
        c.set(pts[2][0]-1,pts[2][1],gold);
      });
      crabClaw(c, 34+(mode==='snap'?4:0), 19+bob+(mode==='raise'?-4:0), mode==='raise'?3:0, false);
    }
    panel(c,move([[13,24],[23,19],[36,20],[42,24],[40,29],[36,32],[19,31],[13,28]],0,bob),
      folded?'#433646':clayDark,shellInk);
    if (!folded) {
      panel(c,move([[28,24],[33,18],[39,18],[43,21],[42,26],[39,29],[31,28]],0,bob),clay,shellInk);
      path(c,move([[35,24],[37,25],[40,24]],0,bob),shellInk);
      dots(c,move([[36,25],[38,25]],0,bob),gold);
    }
    shell(c,bob,mode==='broken');
    if (folded) {
      path(c,move([[14,27],[20,29],[28,29],[37,26]],0,bob),'#ad7560');
      return;
    }
    for (const [x,y] of [[34,15],[40,17]]) {
      const drop = mode === 'dizzy' ? 2 : 0;
      path(c,move([[x-1,y+6],[x-1,y+3],[x,y+1]],0,bob+drop),shellInk);
      c.set(x,y+3+bob+drop,clayLight);
      panel(c,move([[x-2,y],[x-1,y-2],[x+1,y-2],[x+2,y],[x+1,y+1],[x-1,y+1]],0,bob+drop),shine,shellInk);
      c.set(x+1,y+bob+drop,mode==='dizzy'?clayLight:shellInk);
      c.set(x-1,y-1+bob+drop,'#fff3ce');
    }
    const front = mode === 'raise' ? [39,19,4] : mode === 'snap' ? [44,25,0] : [40,27,1];
    crabClaw(c,front[0],front[1]+bob,front[2],true);
  }
  function rolled(c,k) {
    const cx=26,cy=23;
    const outline=[[15,21],[17,15],[23,12],[31,12],[37,16],[40,22],[39,28],[34,33],[26,35],[20,33],[15,28]];
    panel(c,outline,shellMid,shellInk);
    panel(c,[[16,23],[19,17],[23,14],[29,14],[35,17],[37,22],[34,28],[28,30],[19,28]],jade);
    panel(c,[[19,19],[23,15],[28,15],[32,17],[27,20],[22,23]],jadeLight);
    for(let n=0;n<4;n++) {
      const a=(k*.59+n*Math.PI/2),co=Math.cos(a),si=Math.sin(a);
      const curve=[[3,0],[6,1.5],[9,.4],[11,-1]].map(([u,v])=>[cx+u*co-v*si,cy+u*si+v*co]);
      path(c,curve,shellDark);
      path(c,move(curve,0,-1),n%2?jadeLight:gold);
    }
    path(c,[[16,24],[19,28],[26,31],[34,29],[38,25]],brass);
    dots(c,[[17,20],[21,16],[22,15],[24,14],[19,25],[31,30]],shine);
  }

  // Ocelos em âmbar, nervuras em cobre e pelo claro na cabeça.
  const ashDeep = '#322647', ash = '#4f3c68', plum = '#765782', silk = '#a282ae';
  const paleSilk = '#c7add0', fur = '#c4b497', furShade ='#7c6e77', ivory ='#f9e8bd';
  const wingShapes = [
    [[3,-2],[7,-9],[15,-15],[24,-19],[26,-16],[26,-10],[23,-4],[19,1],[16,4],[9,6]],
    [[3,-3],[10,-9],[19,-11],[26,-12],[27,-9],[26,-5],[22,1],[16,6],[12,8],[7,5]],
    [[3,-2],[10,-4],[17,-2],[24,1],[25,4],[23,8],[19,11],[13,13],[9,13],[5,6]],
  ];
  function mothWing(c, side, k, diving) {
    const transform = ([x,y]) => [
      30+side*x+(diving?Math.round(y*.22)-4:0),
      24+y+(side===1&&x>3?1:0)
    ];
    const plate=(pts,color,edge)=>panel(c,pts.map(transform),color,edge);
    const vein=(pts,color)=>path(c,pts.map(transform),color);
    const base = wingShapes[k];
    const bend = [-6,-2,4][k];
    const dy = k===0?-11:k===1?-6:4;
    plate([[2,0],[7,bend+7],[15,bend+4],[19,bend+6],[19,bend+11],[15,bend+14],
      [12,bend+14],[10,bend+17],[6,bend+12],[4,8]],'#573553',aubergine);
    plate([[5,3],[11,bend+7],[16,bend+7],[17,bend+10],[14,bend+12],[10,bend+12],[8,bend+10]],'#a26888');
    vein([[7,bend+8],[11,bend+9],[14,bend+8]],'#d397b3');
    plate(base,side===1?ash:plum,'#372b49');
    const tip = base[3];
    plate([[4,-2],[base[1][0],base[1][1]],[tip[0]-1,tip[1]+1],[tip[0]-2,tip[1]+5],
      [18,dy+4],[13,dy+3],[9,1]],side===1?plum:silk);
    vein([[7,-3],base[1],[tip[0]-2,tip[1]+1]],paleSilk);
    vein([[8,0],[12,dy+4],[17,dy+1],[tip[0]-3,tip[1]+4]],ashDeep);
    vein([[9,3],[14,dy+6],[20,dy+7],[tip[0]-1,tip[1]+5]],ash);
    // Cada mancha tem duas cores quentes, com o centro escuro.
    plate([[13,dy],[16,dy-2],[20,dy],[21,dy+3],[18,dy+6],[15,dy+5],[12,dy+3]],ashDeep);
    plate([[14,dy+1],[16,dy-1],[19,dy+1],[19,dy+3],[17,dy+4],[14,dy+3]],'#d18d65');
    plate([[15,dy+1],[17,dy],[18,dy+2],[16,dy+3]],'#4b304f');
    dots(c,[[15,dy],[19,dy+2],[23,dy+1],[22,dy+3]].map(transform),side===1?'#d6a8bb':ivory);
  }
  function moth(c,{ wing = 1, tele = false, dive = false } = {}) {
    for(const side of [-1,1]) mothWing(c,side,wing,dive);
    const shift=dive?5:0;
    const part=(pts,color,edge)=>panel(c,move(pts,shift,0),color,edge);
    const thread=(pts,color)=>path(c,move(pts,shift,0),color);
    part([[26,23],[28,28],[35,27],[35,32],[32,36],[29,36],[26,32]],furShade,aubergine);
    thread([[27,30],[31,31],[34,29]],'#997d84');
    thread([[28,33],[31,34],[33,33]],fur);
    for(const side of [-1,1]) {
      const xx=30+shift;
      path(c,[[xx+side,19],[xx+side*3,14],[xx+side*6,10],[xx+side*7,7]],aubergine);
      path(c,[[xx+side*2,17],[xx+side*4,12],[xx+side*6,9]],'#c79881');
      for(const i of [0,1,2]) {
        const x=xx+side*(4+i),y=12-i*2;
        path(c,[[x,y],[x+side*2,y],[x+side*2,y-1]],i===2?ivory:fur);
      }
    }
    part([[24,24],[25,20],[28,16],[32,16],[35,18],[37,21],[36,26],[33,29],[31,28],[28,29],[25,27]],furShade,aubergine);
    part([[25,22],[27,19],[30,17],[32,17],[35,19],[35,23],[33,25],[31,24],[29,26],[26,25]],fur);
    thread([[26,21],[28,19],[30,19],[31,18],[33,18]],ivory);
    part([[26,20],[28,18],[33,18],[35,20],[34,23],[31,24],[28,23]],'#604863',aubergine);
    for(const x of [27,32]) {
      c.rect(x+shift,20,2,2,tele?'#ff9d5f':'#ffcf72');
      c.set(x+shift,20,'#fff1b4');
    }
    if (tele) {
      thread([[28,23],[30,24],[32,23]],'#ef986a');
      c.set(30,23,aubergine);
    }
    dots(c,move([[25,24],[27,26],[34,26],[35,24]],shift,0),ivory);
  }

  // O berço de coral sustenta a bolsa, com raízes abertas perto do chão.
  const coralDark='#4c294b', coral='#915073', pink='#cc7295', blush='#f29ab1', coralLight='#ffd3cf';
  const rootDark='#284350', rootMid='#416878', sea='#69a6a0';
  function branch(c, pts, front) {
    path(c,move(pts,1,1),shellInk);
    path(c,pts,front?coral:pink);
    path(c,move(pts,-1,0),front?pink:coral);
    path(c,move(pts,-2,0),front?blush:coralDark);
    const tip=pts[pts.length-1];
    c.set(tip[0]-1,tip[1],coralLight);
  }
  function nest(c,{ swell = 0, open = 0 } = {}) {
    panel(c,[[6,43],[9,37],[14,34],[20,33],[29,33],[38,35],[43,39],[47,43],[44,47],[34,48],[23,47],[14,48],[6,46]],rootDark,shellInk);
    panel(c,[[8,43],[12,39],[20,38],[27,39],[34,37],[42,40],[45,44],[38,46],[30,44],[23,45],[16,46]],rootMid);
    path(c,[[10,42],[15,40],[22,41],[27,40],[35,40]],sea);
    path(c,[[25,45],[32,45],[34,44],[42,45]],'#4c7b86');
    const s=swell;
    branch(c,[[13,42],[15,38],[13,32],[10,27],[11,22],[9,18]],true);
    branch(c,[[13,31],[8,29],[7,25],[5,23]],false);
    branch(c,[[18,36],[17,29],[16,21],[18,15],[17-s,11]],false);
    branch(c,[[17,26],[13,23],[14,19]],false);
    branch(c,[[35,39],[37,34],[37,28],[41,24],[42,19],[40+s,15]],false);
    branch(c,[[40,27],[45,26],[46,22]],false);
    branch(c,[[34,36],[34,28],[36,21],[35+s,16],[36+s,12]],true);

    const cap=18-s;
    panel(c,[[14-s,35],[15-s,26],[18-s,20],[21-s,cap],[28,cap-3],[33+s,cap],[36+s,23],
      [38+s,30],[38+s,36],[34,42],[27,44],[20,42]],coralDark,aubergine);
    panel(c,[[15-s,33],[16-s,27],[19,22-s],[23,20-s],[29,19-s],[34+s,23],[36+s,29],
      [36,36],[32,40],[25,42],[19,38]],coral);
    panel(c,[[17,28],[19,24-s],[22,22-s],[27,22-s],[32,24-s],[34,29],[32,35],[28,39],[22,37],[19,34]],
      open?'#bb688f':'#85466f','#5e365a');
    // Nódulos sob a membrana, com uma sombra lateral no lugar de brilho uniforme.
    for(const [x,y,d] of [[22,27-s,2],[29,29,2],[25,34,2],[31,35,1]]) {
      panel(c,[[x-d,y],[x-1,y-d],[x+1,y-d],[x+d,y],[x+1,y+d],[x-1,y+d]],open?blush:pink);
      c.set(x-1,y-1,open?coralLight:blush);c.set(x+1,y+1,coralDark);
    }
    path(c,[[17-s,33],[16-s,29],[18-s,25],[19,23-s],[23,21-s]],blush);
    path(c,[[18-s,28],[19-s,26],[20-s,25]],coralLight);
    path(c,[[20,39],[24,41],[27,40],[30,40]],pink);

    const mouth=17-s;
    panel(c,[[19-s,mouth+4],[19-s,mouth+1],[22-s,mouth-1-open],[27,mouth-2-open],
      [32+s,mouth-open],[34+s,mouth+2],[32,mouth+5],[27,mouth+6],[22,mouth+5]],pink,coralDark);
    panel(c,[[21-s,mouth+2],[24,mouth-open],[29,mouth-open-1],[32+s,mouth+1],[29,mouth+3+open],[24,mouth+3+open]],
      '#342238',aubergine);
    path(c,[[20-s,mouth+1],[23,mouth-1-open],[27,mouth-2-open],[30,mouth-1-open]],coralLight);
    if (open) path(c,[[24,mouth+3],[27,mouth+4],[29,mouth+3]],'#ffad88');
    branch(c,[[7,44],[10,41],[12,37],[11,34]],true);
    branch(c,[[39,45],[42,41],[41,38],[44,36],[45,32]],true);
    dots(c,[[10,44],[13,45],[19,44],[35,45],[38,46]],sea);
  }

  // Pequenos anéis de quitina e patas curtas que se alternam no rastejo.
  function grub(c,{ step = 0, rear = 0, lunge = false } = {}) {
    const base=18, offsets = [0,-1,-2,-1];
    const segments = lunge ? [4,8,13,18] : [6,9,13,17];
    segments.forEach((x,i) => {
      const y=base-3+offsets[(step+i)%4]-(rear&&i>1?rear-1:0), top=i===0?-2:-4;
      panel(c,[[x-3,y],[x-2,y+top],[x+1,y+top-1],[x+4,y-2],[x+4,y+1],[x+2,y+3],[x-1,y+3]],
        i===0?coral:pink,aubergine);
      path(c,[[x-2,y+top+1],[x,y+top],[x+2,y+top+1]],i%2?coralLight:blush);
      path(c,[[x-2,y+1],[x,y+2],[x+2,y+1]],coralDark);
      c.set(x-1,base+(i+step)%2,clay);
    });
    const x=lunge?23:21, y=13-rear+(lunge?1:0);
    panel(c,move([[-4,-1],[-3,-4],[0,-5],[3,-4],[6,-1],[6,2],[3,4],[-1,4],[-4,2]],x,y),clay,aubergine);
    panel(c,move([[-3,-2],[-1,-4],[1,-4],[4,-3],[5,-1],[3,1],[0,2],[-2,0]],x,y),blush);
    path(c,move([[-2,-2],[0,-3],[2,-3]],x,y),coralLight);
    c.rect(x+2,y-1,2,2,'#41263d');c.set(x+2,y-1,shine);
    path(c,move([[4,1],[5,2],[4,3]],x,y),aubergine);
    c.set(x+5,y+2,ivory);
    path(c,move([[2,-4],[3,-6],[4,-6]],x,y),coral);
  }

  const anchors = { cascudo:[26,35], mariposa:[30,23], ninho:[26,46], larva:[16,18] };
  let sheets;
  function frame(w, h, painter) {
    const c=Canvas(w,h);
    painter(c);
    c.outline();
    return c.canvas();
  }
  function build() {
    if (sheets) return sheets;
    const crabFrame = opts => frame(58,42,c=>crab(c,opts));
    const mothFrame = opts => frame(62,44,c=>moth(c,opts));
    const nestFrame = opts => frame(52,52,c=>nest(c,opts));
    const larvaFrame = opts => frame(34,24,c=>grub(c,opts));
    sheets = {
      cascudo: {
        walk: [0,1,2,3].map(step=>crabFrame({step,bob:step%2?-1:0})),
        raise: crabFrame({mode:'raise',bob:-1}),
        snap: crabFrame({mode:'snap'}),
        dizzy: crabFrame({mode:'dizzy',bob:2}),
        broken: crabFrame({mode:'broken',bob:1}),
        tuck: crabFrame({mode:'tuck',bob:3}),
        roll:[0,1,2,3].map(k=>frame(58,42,c=>rolled(c,k))),
      },
      mariposa: {
        flap:[0,1,2,1].map(wing=>mothFrame({wing})),
        tele:mothFrame({wing:0,tele:true}),
        dive:mothFrame({wing:2,dive:true,tele:true}),
      },
      ninho: {
        idle:[0,1].map(swell=>nestFrame({swell})),
        pulse:[{swell:1,open:0},{swell:2,open:1},{swell:3,open:2}].map(nestFrame),
      },
      larva: {
        crawl:[0,1,2,3].map(step=>larvaFrame({step})),
        rear:larvaFrame({rear:3}),
        lunge:larvaFrame({lunge:true}),
      },
    };
    return sheets;
  }


  const tintCache = new WeakMap();
  function tinted(img, color) {
    let m = tintCache.get(img); if (!m) tintCache.set(img, m = new Map());
    if (m.has(color)) return m.get(color);
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    m.set(color, c); return c;
  }
  // Desenha o quadro com a âncora (ax, ay) do sprite sobre o ponto de tela (x, y).
  function blit(g, img, x, y, ax, ay, flip, fx) {
    if (fx === 'flash') img = tinted(img, '#fff1cf');
    g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
    g.drawImage(img, -ax, -ay);
    if (fx === 'cold') { g.globalAlpha *= .45; g.drawImage(tinted(img, '#a5ddea'), -ax, -ay); }
    g.restore();
  }
  const frames = new WeakMap();
  function bounds(img) {
    if (frames.has(img)) return frames.get(img);
    const {width,height}=img, data=img.getContext('2d').getImageData(0,0,width,height).data;
    let left=width, right=0, top=height, bottom=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if(!data[(y*width+x)*4+3])continue;
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const area=[left,top,right-left+1,bottom-top+1];
    frames.set(img,area);
    return area;
  }
  root.AuroraCreatures = { build, blit, anchors, bounds, pixels: { frame, panel, path, dots } };
})(window);

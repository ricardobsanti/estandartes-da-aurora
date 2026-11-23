/* Original crypt art and pixel effects. Reference studies: Moonlighter observation,
 * not its assets. Rendering only: no change to collisions, loot or combat rules. */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon;
  const { W, H, INNER, DOOR } = D;
  const sprites = [];
  const TAU = Math.PI * 2;
  const hash = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const pixel = (g, x, y, w = 1, h = 1) => g.fillRect(Math.round(x), Math.round(y), w, h);

  async function load(url) {
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('Arte da cripta indisponível')); image.src = url; });
    const cellW = image.width / 4, cellH = image.height / 2;
    for (let n = 0; n < 8; n++) {
      const c = document.createElement('canvas');
      c.width = Math.floor(cellW); c.height = Math.floor(cellH);
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, (n % 4) * cellW, Math.floor(n / 4) * cellH, cellW, cellH, 0, 0, c.width, c.height);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        if (data[(y * c.width + x) * 4 + 3] < 40) continue;
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      if (x1 < x0) throw new Error('Recorte vazio na arte da cripta');
      // Normalize once into the game's pixel grid; never interpolate at runtime.
      const sizes = [[28,66],[30,38],[44,48],[46,30],[44,46],[42,38],[22,28],[32,22]];
      const s = document.createElement('canvas'); [s.width, s.height] = sizes[n];
      const sg = s.getContext('2d'); sg.imageSmoothingEnabled = false; sg.filter = 'saturate(.4)';
      sg.drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, s.width, s.height);
      sprites[n] = s;
    }
  }

  function sprite(g, index, x, y, alpha = 1) {
    const s = sprites[index]; if (!s) return false;
    g.save(); g.globalAlpha = alpha;
    g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height));
    g.restore(); return true;
  }

  function paintFloor(g, room, rand) {
    if (root.AuroraSurfaces && root.AuroraSurfaces.floor(g, room, rand)) return;
    const theme = room.template === 'poco' ? 1 : room.template === 'ossuario' ? 2 : 0;
    const palettes = [['#293b40','#304249','#33474b','#2c3e43'],['#253d42','#2b454b','#304a4e','#293f46'],['#343c47','#3b4550','#35434d','#303d48']];
    const colors = palettes[theme];
    g.fillStyle = '#26383d'; g.fillRect(INNER.x0, INNER.y0, INNER.x1 - INNER.x0, INNER.y1 - INNER.y0);
    g.save(); g.beginPath(); g.rect(INNER.x0, INNER.y0, INNER.x1 - INNER.x0, INNER.y1 - INNER.y0); g.clip();
    // Broad offset flagstones: quiet surfaces leave room for actors and effects.
    for (let y = INNER.y0, row = 0; y < INNER.y1; y += 24, row++) {
      for (let x = INNER.x0 - (row % 2) * 16; x < INNER.x1; x += 32) {
        const v = rand();
        const chip=1+Math.floor(rand()*3);
        g.fillStyle = colors[Math.floor(v * colors.length)];
        g.beginPath();g.moveTo(x+chip,y+1);g.lineTo(x+30,y+1);g.lineTo(x+31,y+3);g.lineTo(x+31,y+21);g.lineTo(x+28,y+23);g.lineTo(x+2,y+23);g.lineTo(x+1,y+21);g.lineTo(x+1,y+chip);g.closePath();g.fill();
        g.fillStyle = 'rgba(141,172,169,.12)'; g.fillRect(x + chip, y + 1, 26, 1);
        g.fillStyle = 'rgba(5,16,23,.17)'; g.fillRect(x + 3, y + 23, 25, 1);
        if (v < 0.23) {
          g.strokeStyle = '#1c3037'; g.lineWidth = 1;
          g.beginPath(); g.moveTo(x + 8, y + 1); g.lineTo(x + 12, y + 6); g.lineTo(x + 10, y + 9); g.lineTo(x + 16, y + 13); g.stroke();
        }
        if (v > 0.76) { g.fillStyle = '#486060'; pixel(g, x + 8, y + 11, 3); pixel(g, x + 21, y + 17, 2); }
      }
    }
    // Eroded patches bridge selected joints, breaking the regular tile grid.
    for(let i=0;i<13;i++) {
      const x=INNER.x0+20+rand()*(INNER.x1-INNER.x0-40),y=INNER.y0+20+rand()*(INNER.y1-INNER.y0-40);
      const r=7+rand()*16;g.fillStyle=i%3?'rgba(25,47,48,.4)':'rgba(65,87,76,.35)';g.beginPath();
      for(let j=0;j<8;j++){const a=j*TAU/8,rr=r*(.65+rand()*.35);const xx=Math.round(x+Math.cos(a)*rr),yy=Math.round(y+Math.sin(a)*rr*.6);if(j)g.lineTo(xx,yy);else g.moveTo(xx,yy);}g.closePath();g.fill();
      g.fillStyle='#617269';for(let j=0;j<3;j++)pixel(g,x+(rand()-.5)*r,y+(rand()-.5)*r*.6,1+(j%2));
    }
    // Local wear and moss form patches, rather than uniform screen-wide noise.
    for (let i = 0; i < 60; i++) {
      const side = i % 2 ? INNER.x0 : INNER.x1;
      const x = side + (side === INNER.x0 ? 1 : -1) * (3 + rand() * 32), y = INNER.y0 + rand() * (INNER.y1 - INNER.y0);
      g.fillStyle = i % 3 ? '#28443f' : '#3a5850';
      pixel(g, x, y, 2 + Math.floor(rand() * 6), 1 + Math.floor(rand() * 3));
    }
    const cx = W / 2, cy = (INNER.y0 + INNER.y1) / 2;
    if (room.floorStyle.aisle) {
      g.fillStyle = '#1a2d33'; g.fillRect(cx - 33, INNER.y0, 66, INNER.y1 - INNER.y0);
      for (let y = INNER.y0; y < INNER.y1; y += 24) {
        g.fillStyle = y % 48 ? '#465351' : '#3e4d4d'; g.fillRect(cx - 29, y + 1, 58, 22);
        g.fillStyle = '#60716a'; g.fillRect(cx - 27, y + 1, 54, 1);
        g.fillStyle = '#8c805a'; pixel(g, cx - 32, y + 3, 1, 16); pixel(g, cx + 31, y + 3, 1, 16);
        g.fillStyle = '#273b3f'; g.strokeStyle = '#73816e';
        g.beginPath(); g.moveTo(cx, y + 7); g.lineTo(cx + 5, y + 12); g.lineTo(cx, y + 17); g.lineTo(cx - 5, y + 12); g.closePath(); g.stroke();
      }
    } else {
      // An engraved octagonal paving medallion, flat and fully walkable.
      for (const [rx,ry,color] of [[94,57,'#1b3036'],[90,54,'#6b7869'],[88,52,'#263d43'],[75,44,'#536a67'],[73,42,'#30494c']]) {
        g.fillStyle = color; g.beginPath();
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry); if (i) g.lineTo(x,y); else g.moveTo(x,y); } g.closePath(); g.fill();
      }
      g.strokeStyle = '#687c70';
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * 67, cy + Math.sin(a) * 38); g.lineTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 41); g.stroke(); }
    }
    g.restore();
    // Floor continues to the real exits, whose wall jambs are painted afterwards.
    for (const side of Object.keys(room.doors)) {
      const d = DOOR[side]; g.fillStyle = '#35484a';
      if (side === 's') g.fillRect(d.x - 24, INNER.y1, 48, H - INNER.y1);
      if (side === 'w') g.fillRect(0, d.y - 24, INNER.x0, 48);
      if (side === 'e') g.fillRect(INNER.x1, d.y - 24, W - INNER.x1, 48);
    }
    const edge = (x,y,w,h,ax,ay,bx,by) => { const gr=g.createLinearGradient(ax,ay,bx,by); gr.addColorStop(0,'rgba(3,12,20,.6)'); gr.addColorStop(1,'rgba(3,12,20,0)'); g.fillStyle=gr; g.fillRect(x,y,w,h); };
    edge(INNER.x0,INNER.y0,INNER.x1-INNER.x0,28,0,INNER.y0,0,INNER.y0+28);
    edge(INNER.x0,INNER.y0,20,INNER.y1-INNER.y0,INNER.x0,0,INNER.x0+20,0);
    edge(INNER.x1-20,INNER.y0,20,INNER.y1-INNER.y0,INNER.x1,0,INNER.x1-20,0);
    edge(INNER.x0,INNER.y1-12,INNER.x1-INNER.x0,12,0,INNER.y1,0,INNER.y1-12);
  }

  function prepare(room, seed) {
    const rand = D.rng(seed + room.gx * 73 + room.gy * 151 + 4001);
    const pools = [];
    for (let i = 0; i < (room.template === 'poco' ? 4 : 2); i++) {
      const x = INNER.x0 + 45 + rand() * (INNER.x1 - INNER.x0 - 90), y = INNER.y0 + 45 + rand() * (INNER.y1 - INNER.y0 - 70);
      if (!room.props.some(p=>Math.hypot(p.x-x,p.y-y)<28)) pools.push({x:Math.round(x),y:Math.round(y),rx:16+Math.round(rand()*12),ry:5+Math.round(rand()*5),phase:rand()*6});
    }
    const shaft = { x: room.doors.n ? 330 : 245, y: 42, width: 34, length: 150 };
    room.atmosphere = { pools, shaft, seed, revision: 1 };
    room.drips = pools.map(p=>({x:p.x,y:p.y,phase:p.phase,period:3.7+p.phase*.3}));
    for (const p of room.props) if (p.kind === 'pedestal') room.lights.push({x:p.x,y:p.y-28,r:85,color:'80,210,208',a:.75,pulse:true});
    room.lights.push({x:shaft.x+24,y:88,r:90,color:'112,176,211',a:.28});
    if (root.AuroraSurfaces) root.AuroraSurfaces.prepare(room, seed);
  }

  function ground(g, room, world, time, actors) {
    const a = room.atmosphere; if (!a) return;
    g.save(); g.globalCompositeOperation='screen';
    for(const l of room.lights||[])if(l.flicker){
      const r=l.torch?42:23,alpha=(l.torch?.08:.12)*(1+Math.sin(time*9+l.x)*.08);
      const gr=g.createRadialGradient(l.x,l.y+15,1,l.x,l.y+15,r);
      gr.addColorStop(0,`rgba(223,155,71,${alpha})`);gr.addColorStop(1,'rgba(223,155,71,0)');
      g.fillStyle=gr;g.fillRect(l.x-r,l.y+15-r,r*2,r*2);
    }
    g.restore();
    for (const p of a.pools) {
      g.save();
      g.beginPath();
      const pts=[[-1,-.1],[-.8,-.7],[-.25,-1],[.2,-.8],[.65,-1],[1,-.2],[.8,.55],[.3,.9],[-.5,.7]];
      pts.forEach(([x,y],i)=>{const xx=Math.round(p.x+x*p.rx), yy=Math.round(p.y+y*p.ry);if(i)g.lineTo(xx,yy);else g.moveTo(xx,yy)});g.closePath();
      g.fillStyle='#162f3a';g.fill();g.strokeStyle='#4a6870';g.lineWidth=1;g.stroke();g.clip();
      g.fillStyle='#223f48';g.fillRect(p.x-p.rx,p.y,p.rx*2,p.ry);
      // Narrow streaks catch actual torch colors without making the whole floor shiny.
      for(const l of room.lights || []) {
        if (!l.flicker || Math.hypot(l.x-p.x,l.y-p.y)>150) continue;
        for(let j=0;j<3;j++){g.fillStyle=`rgba(${l.color},${.12+j*.05})`;pixel(g,p.x-5+Math.sin(time*3+j+p.phase)*3,p.y-2+j*2,8-j*2);}
      }
      for(let i=0;i<3;i++){g.fillStyle=`rgba(121,180,192,${.12+.08*Math.sin(time*2+i)})`;pixel(g,p.x-p.rx+5+i*12+Math.sin(time+i)*2,p.y-2+i%2*3,6);}
      if (p.spout) {
        const ph=(time+p.phase)%1;g.globalAlpha=(1-ph)*.5;g.strokeStyle='#a9dddb';g.beginPath();g.ellipse(p.x,p.y,2+ph*9,1+ph*3,0,0,TAU);g.stroke();g.globalAlpha=1;
      }
      const hero=world.hero;
      if(actors && hero.moving && Math.abs(hero.x-p.x)<p.rx+5 && Math.abs(hero.y-p.y)<p.ry+5) {
        const k=(time*2)%1;g.globalAlpha=1-k;g.strokeStyle='#a3d2d4';g.beginPath();g.ellipse(hero.x,hero.y,3+k*16,1+k*5,0,0,TAU);g.stroke();
      }
      g.restore();
    }
  }

  function wall(g,room,time) {
    const a=room.atmosphere;if(!a)return;
    if (root.AuroraSurfaces) root.AuroraSurfaces.wall(g, room, time);
    // This is a wall relief, not a false doorway: all exits keep their real geometry.
    for(const x of [96,192,288,384]) sprite(g,0,x,65);
    if (!root.AuroraSurfaces || !root.AuroraSurfaces.ready) sprite(g,4,room.doors.n?144:W/2,59,.95);
    for(const p of room.props)if(p.kind==='pedestal') {
      g.save();g.globalCompositeOperation='lighter';g.fillStyle=`rgba(126,255,227,${.45+.2*Math.sin(time*2)})`;
      pixel(g,p.x,p.y-34+Math.sin(time*2)*2,2,3);g.restore();
    }
  }

  function foreground(g,room,time) {
    const a=room.atmosphere;if(!a)return;
    g.save();g.beginPath();g.rect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.clip();
    const s=a.shaft;
    g.globalCompositeOperation='screen';
    // Slow, narrow ceiling shafts and lit motes; no full-screen blur or bloom.
    for(let n=0;n<3;n++) {
      const x=s.x+n*12+Math.sin(time*.13+n)*2;
      const gr=g.createLinearGradient(x,s.y,x+28,s.y+s.length);
      gr.addColorStop(0,'rgba(133,193,217,.09)');gr.addColorStop(1,'rgba(133,193,217,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(x,s.y);g.lineTo(x+5,s.y);g.lineTo(x+60,s.y+s.length);g.lineTo(x+22,s.y+s.length);g.closePath();g.fill();
    }
    for(let i=0;i<20;i++) {
      const life=7+hash(i,4)*6,ph=(time/life+hash(i,1))%1;
      const x=s.x+hash(i,2)*70+Math.sin(time*.3+i)*7,y=INNER.y0+ph*155;
      g.globalAlpha=Math.sin(ph*Math.PI)*.55;g.fillStyle=i%3?'#b4d4d5':'#e3e4c5';pixel(g,x,y);
    }
    g.restore();
  }

  function prop(g,p,time) {
    const mapping={column:0,columnBroken:1,pedestal:2,sarc:3,grate:5};
    if (!(p.kind in mapping))return false;
    if(p.kind==='grate')return true; // baked into the floor, not painted over actors
    const drawn=sprite(g,mapping[p.kind],p.x,p.y);
    if(drawn && p.kind==='pedestal') {
      g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.3+.15*Math.sin(time*3);
      g.fillStyle='#b3ffec';pixel(g,p.x,p.y-33+Math.round(Math.sin(time*2)),1,5);pixel(g,p.x-2,p.y-31,5,1);g.restore();
    }
    return drawn;
  }

  // Clustered smoke and impact stars use the same logical pixel scale as actors.
  function effect(g,f) {
    const t=f.t;
    if(f.kind==='impact') {
      const k=Math.min(1,t/.18);g.save();g.translate(Math.round(f.x),Math.round(f.y));g.rotate(f.angle||0);g.globalAlpha=1-k;
      g.fillStyle=k<.4?'#fff9df':'#e9bd77';
      const r=10*(1-k*.55);g.beginPath();g.moveTo(-r,0);g.lineTo(-2,-2);g.lineTo(0,-r*.7);g.lineTo(2,-2);g.lineTo(r,0);g.lineTo(2,2);g.lineTo(0,r*.7);g.lineTo(-2,2);g.closePath();g.fill();
      for(let i=0;i<7;i++){const a=i*TAU/7,d=5+k*(13+i%3*4);g.fillStyle=i%2?'#fff4cb':'#dcad69';pixel(g,Math.cos(a)*d,Math.sin(a)*d*.7,i%3?1:2,1);}
      g.restore();return true;
    }
    if(f.kind==='dust'||f.kind==='puff') {
      const death=f.kind==='puff',life=death?root.AuroraTuning.death.puff+root.AuroraTuning.death.dust:.4;
      const k=Math.min(1,t/life);g.save();g.globalAlpha=(death?.9:.5)*(1-k);
      const cx=f.x,cy=f.y;
      for(let i=0;i<(death?8:5);i++) {
        const a=i*2.4,d=k*(death?25:16),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.4-k*9;
        const size=Math.max(1,Math.round((death?8:5)*(1-k)));
        g.fillStyle=death?(i%2?'#c3d1cc':'#819d9f'):'#718e91';
        pixel(g,x-size/2,y-size/2,size,size);pixel(g,x-size/2+1,y-size/2-1,Math.max(1,size-2),1);
        g.fillStyle=death?'#e5ece0':'#a0b2ac';pixel(g,x-size/2+1,y-size/2,Math.max(1,size-2),1);
      }
      g.restore();return true;
    }
    return false;
  }

  root.AuroraAtmosphere={load,paintFloor,prepare,ground,wall,foreground,prop,effect,sprite,get ready(){return sprites.length===8;}};
})(window);

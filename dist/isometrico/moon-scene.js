/* Fixed three-quarter presentation using the requested native Moonlighter environment.
 * Simulation, five-room progression and inventory remain the Aurora implementation. */
(function(root){
  'use strict';
  const V=root.AuroraVesperLight;
  const I=root.AuroraIso,D=root.AuroraDungeon,R=root.AuroraRender,C=root.AuroraCombat,{INNER,DOOR}=D;
  const images={},cache=new Map(),basePrepare=I.prepareWorld,baseFrame=I.onFrame;
  const point=d=>({...d}),base='assets/moonlighter/environment/';
  I.screenToWorld=point;I.worldToScreen=point;I.proj=(x,y)=>({x,y});I.unproj=(x,y)=>({x,y});
  I.title='As Criptas de Véspera';I.fog=!new URLSearchParams(location.search).has('nitido');
  document.querySelector('#intro section > p').textContent='Explore as criptas, encontre tesouros e consulte os registros deixados pelos antigos vigias. Vença os guardiões para abrir as passagens.';
  document.querySelector('#intro .credit').innerHTML='Cenários e objetos: Moonlighter / Digital Sun / 11 bit studios. <a href="../credits.html">Créditos e origem</a>';
  const oldLink=document.querySelector('#intro section > a');if(oldLink)oldLink.remove();
  I.load=async()=>{
    const own=root.AuroraRoomDetails.create();Object.assign(images,own);
    const response=await fetch(base+'manifest.json');if(!response.ok)throw new Error('Manifesto do cenário indisponível');
    const manifest=await response.json();
    await Promise.all(Object.entries(manifest.sprites).map(async([key,entry])=>{
      if(own[key])return;
      const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(new Error('Falha no cenário: '+key));im.src=base+entry.file;});images[key]=im;
    }));
    await root.AuroraTreasure.loadChests(new URL('assets/moonlighter/iron-chest-native.png',location.href).href);
  };
  I.prepareWorld=w=>{
    basePrepare(w);w.dirToWorld=point;cache.clear();
    for(const room of w.floor.rooms.values())for(const p of room.props){
      // Papers and loose surface detail cannot behave like solid furniture.
      if(p.kind==='plaque'){p.floor=true;p.blockers=[];p.r=0;}
    }
    for(const room of w.floor.rooms.values())for(const p of room.props.filter(p=>p.kind==='desk'||p.kind==='pedestal')){
      const x=p.x+24,y=p.y+8;
      if(!D.blockedLocal(room,x,y,6,true))room.props.push(D.piece('campChair',x,y,{blockers:[[0,-2,4]],r:4}));
    }
  };
  const M=root.AuroraIsoScenery.map;
  function blit(g,key,x,y){const im=images[key];if(im)g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height));}
  function opening(g,side){
    const p=DOOR[side],wall=images.walls,floor=images.background;
    if(side==='n'){
      g.fillStyle='#0b1821';g.fillRect(p.x-24,p.y-46,48,46);
      g.drawImage(floor,120,220,46,6,p.x-23,p.y-3,46,6);return;
    }
    if(side==='s'){
      const x=p.x-23,y=p.y;
      g.drawImage(floor,120,220,46,44,x,y,46,44);
      g.drawImage(wall,96,328,12,32,x-12,y,12,32);g.drawImage(wall,96,328,12,32,x+46,y,12,32);
      for(let n=0;n<3;n++){g.fillStyle=n%2?'#4d6367':'#253d44';g.fillRect(x,y+n*5+1,46,1);}
      const shade=g.createLinearGradient(0,y+12,0,y+44);shade.addColorStop(0,'rgba(8,18,26,0)');shade.addColorStop(1,'#111720');g.fillStyle=shade;g.fillRect(x,y+12,46,32);return;
    }
    const x=side==='w'?p.x-34:p.x,y=p.y-23;
    g.drawImage(floor,120,220,34,46,x,y,34,46);
    // Native brick jambs finish the opening above and below the passage.
    g.drawImage(wall,side==='w'?32:578,90,34,10,x,y-10,34,10);
    g.drawImage(wall,side==='w'?32:578,90,34,10,x,y+46,34,10);
    g.fillStyle='#78807c';g.fillRect(side==='w'?p.x-2:p.x,y,2,46);
    const shade=g.createLinearGradient(side==='w'?p.x:x,y,side==='w'?x:x+34,y);shade.addColorStop(0,'rgba(8,18,26,0)');shade.addColorStop(1,'#111720');g.fillStyle=shade;g.fillRect(x,y,34,46);
  }
  function bake(room){
    if(cache.has(room))return cache.get(room);
    const c=document.createElement('canvas');c.width=D.W+64;c.height=D.H+64;const g=c.getContext('2d');g.translate(32,32);g.imageSmoothingEnabled=false;
    g.fillStyle='#07060c';g.fillRect(-32,-32,c.width,c.height);
    g.save();g.beginPath();g.rect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.clip();
    // Original continuous floor texture: no generated grid and no perspective warping.
    const floor=images.background;
    g.drawImage(floor,48,48,484,268,INNER.x0-50,INNER.y0,484,268);
    if(INNER.y1-INNER.y0>268)g.drawImage(floor,48,284,484,32,INNER.x0-50,INNER.y0+268,484,32);
    V.paving(g,room);
    const water=room.isoTheme==='cistern'?[[154,160,13,9,.4],[112,210,17,10,2.1],[216,208,16,9,1.3],[251,160,12,8,2.7],[190,250,10,7,.8]].map(([x,y,rx,ry,phase])=>{const [mx,my]=M(x,y);return{x:mx,y:my,rx:rx*(INNER.x1-INNER.x0)/288,ry:ry*(INNER.y1-INNER.y0)/224,phase};}):[];
    room.isoEnvironment={water};
    for(const w of water){
      root.AuroraLumen.pool(g,Math.round(w.x),Math.round(w.y),Math.round(w.rx),Math.round(w.ry),w.phase);
    }
    g.restore();
    // Nine-slice the original wall surround with native crops, never stretching bricks.
    const wall=images.walls,width=INNER.x1-INNER.x0,height=INNER.y1-INNER.y0;
    for(let x=0;x<width;x+=128){const len=Math.min(128,width-x);g.drawImage(wall,80,0,len,48,INNER.x0+x,INNER.y0-48,len,48);g.drawImage(wall,80,316,len,48,INNER.x0+x,INNER.y1,len,48);}
    for(let y=0;y<height;y+=64){const len=Math.min(64,height-y);g.drawImage(wall,32,64,34,len,INNER.x0-34,INNER.y0+y,34,len);g.drawImage(wall,578,64,34,len,INNER.x1,INNER.y0+y,34,len);}
    for(const [sx,sy,dx,dy]of[[32,0,INNER.x0-34,INNER.y0-48],[578,0,INNER.x1,INNER.y0-48],[32,316,INNER.x0-34,INNER.y1],[578,316,INNER.x1,INNER.y1]])g.drawImage(wall,sx,sy,34,48,dx,dy,34,48);
    // Door apertures match the actual simulation exits; decorative shelving stays on walls.
    for(const side of Object.keys(room.doors))opening(g,side);
    const shelves=room.isoTheme==='ossuary'?['shelf3','shelf4']:room.isoTheme==='gallery'?['shelf4','shelf1']:['shelf1','shelf2'];
    for(const [x,key]of[[INNER.x0+58,shelves[0]],[INNER.x1-58,shelves[1]]]){
      if(room.isoTheme==='cistern'||room.isoTheme==='ossuary'||(room.doors.n&&Math.abs(x-DOOR.n.x)<55))continue;blit(g,key,x,INNER.y0+7);
    }
    for(const f of [.07,.3,.69,.92]){const x=INNER.x0+f*width;if(room.doors.n&&Math.abs(x-DOOR.n.x)<50)continue;g.globalAlpha=.75;blit(g,f<.5?'moss1':'moss2',x,INNER.y0+8);}g.globalAlpha=1;
    for(const [x,key]of[[INNER.x0+118,'crack1'],[INNER.x1-113,'crack2']])if(!room.doors.n||Math.abs(x-DOOR.n.x)>40)blit(g,key,x,INNER.y0-2);
    // Worn surfaces and timber fragments stay near supplies, away from the arena center.
    for(const p of room.props.filter(p=>p.kind==='box')){g.globalAlpha=.65;blit(g,'woodChips'+(p.x%2>1?2:1),p.x-10,p.y+6);g.globalAlpha=1;}
    room.moonDecals=[];
    // Group fallen notes at furniture rather than scattering isolated floating scraps.
    for(const p of room.props.filter(p=>p.kind==='desk'||p.kind==='pedestal')){
      room.moonDecals.push({key:'paper1',x:p.x+19,y:p.y+6},{key:'paper2',x:p.x+27,y:p.y+12});
    }
    for(const p of room.moonDecals){g.globalAlpha=.7;blit(g,p.key,p.x,p.y);}g.globalAlpha=1;
    // Fine shadow at the foot of masonry anchors the frame to the walkable floor.
    const shadow=g.createLinearGradient(0,INNER.y0,0,INNER.y0+12);shadow.addColorStop(0,'rgba(8,16,26,.28)');shadow.addColorStop(1,'rgba(8,16,26,0)');g.fillStyle=shadow;g.fillRect(INNER.x0,INNER.y0,width,12);
    V.walls(g,room);
    cache.set(room,c);return c;
  }
  function prop(g,p,time){
    if(p.pit)return;
    if(V.furniture(g,p,time))return;
    if(p.chest){root.AuroraTreasure.chest(g,p,{x:p.x,y:p.y},time);return;}
    if(p.broken){blit(g,p.kind==='box'?'woodChips4':'pebbles',p.x,p.y);return;}
    if(p.kind==='box'){blit(g,'barrel',p.x,p.y);return;}
    if(p.kind==='campChair'){blit(g,'campChair',p.x,p.y);return;}
    const map={column:'rock2',columnBroken:'rock1',rubble:'pebbles',urn:'rock1',urnSmall:'rockSmall',box:'rockSmall',sarc:'rock2',vault:'rock2',pedestal:'table',desk:'table',plaque:'paper2',fern:'moss2',brazier:'candles',lantern:'candles',spout:'fountain1',arch:'rock1'};
    const key=p.kind==='fountain'?'fountain'+(Math.floor(time*6)%4+1):p.kind==='spout'?'spout'+(Math.floor(time*6)%4+1):p.kind==='fern'?'grass'+(Math.floor(time*6)%8+1):map[p.kind]||'rock1';
    // Original sprites already contain their ground shading; don't add floating ovals.
    blit(g,key,p.x,p.y+(p.kind==='fern'?4:0));
  }
  function floorMist(g,room,time){
    if(!I.fog)return;
    const damp=room.isoTheme==='cistern',width=INNER.x1-INNER.x0,height=INNER.y1-INNER.y0;
    g.save();g.beginPath();g.rect(INNER.x0,INNER.y0,width,height);g.clip();
    // Moving translucent banks only; no filtering, resampling or blur of the scene pixels.
    for(let i=0;i<7;i++){
      const clock=I.reduced?0:time,x=INNER.x0+((i*83+clock*(i%2?1.8:-1.2)+width*20)%width),y=INNER.y0+30+(i*47)%(height-35)+Math.sin(clock*.17+i)*8;
      g.save();g.translate(x,y);g.scale(1,.27);
      const r=80+(i%3)*17,gr=g.createRadialGradient(0,0,8,0,0,r);
      gr.addColorStop(0,damp?'rgba(155,202,205,.16)':'rgba(166,184,201,.12)');gr.addColorStop(.55,'rgba(137,176,191,.065)');gr.addColorStop(1,'rgba(137,176,191,0)');
      g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore();
    }
    g.restore();
  }
  function life(g,w,time){
    const room=w.room,clock=I.reduced?0:time;
    g.save();g.beginPath();g.rect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.clip();
    for(const p of room.props){
      const fire=p.kind==='brazier'||p.kind==='lantern',water=p.kind==='fountain'||p.kind==='spout';if(!fire&&!water)continue;
      const radius=fire?58:38,flick=fire?1+Math.sin(clock*8+p.x)*.07:1;
      const gr=g.createRadialGradient(p.x,p.y-14,2,p.x,p.y-14,radius*flick);
      gr.addColorStop(0,fire?'rgba(246,163,79,.21)':'rgba(105,204,196,.12)');gr.addColorStop(1,fire?'rgba(246,163,79,0)':'rgba(105,204,196,0)');g.fillStyle=gr;g.fillRect(p.x-radius*1.1,p.y-14-radius*1.1,radius*2.2,radius*2.2);
      if(water){
        for(let i=0;i<3;i++)root.AuroraLumen.dot(g,p.x-4+i*4,p.y-4-(i%2)*3,'#5dcacf',2,2);
      }
      if(fire)for(let i=0;i<3;i++){const k=(clock*.45+i*.31+p.x*.01)%1;g.fillStyle=i%2?'#e6b77d':'#e6d7a1';g.globalAlpha=(1-k)*.7;g.fillRect(Math.round(p.x+Math.sin(i+clock)*4),Math.round(p.y-28-k*22),1,1);}g.globalAlpha=1;
    }
    for(let i=0;i<16;i++){const x=INNER.x0+12+(i*71)%420+Math.sin(clock*.23+i)*6,y=INNER.y0+12+((i*43-clock*1.7+2200)%200);g.fillStyle=room.isoTheme==='cistern'?'#9ac7bc':'#b4b69a';g.globalAlpha=.16+.25*Math.sin(clock+i)**2;g.fillRect(Math.round(x),Math.round(y),1,1);}
    g.restore();
  }
  function draw(g,w,view,time){
    if(!w.preview)baseFrame?.(w);
    const room=w.room,h=w.hero;
    const axis=(size,space,focus)=>size<=space?(space-size)/2:Math.max(space-size-8,Math.min(8,space/2-focus));
    const ox=Math.round(axis(D.W,view.w,h.x)),oy=Math.round(axis(D.H,view.h,h.y));
    g.save();g.imageSmoothingEnabled=false;g.translate(ox,oy);g.drawImage(bake(room),-32,-32);
    for(const water of room.isoEnvironment.water){const ph=((I.reduced?0:time)*.5+water.phase)%1;g.strokeStyle=`rgba(154,202,189,${.3*(1-ph)})`;g.lineWidth=1;g.beginPath();g.ellipse(water.x,water.y,2+ph*7,1+ph*3,0,0,Math.PI*2);g.stroke();}
    floorMist(g,room,time);
    if(room.doors.n)blit(g,w.doorsOpen?'doorOpen':'doorClosed',DOOR.n.x,INNER.y0+10);
    if(!w.doorsOpen){g.fillStyle='#7b9391';for(const side of Object.keys(room.doors)){if(side==='n')continue;const p=DOOR[side];for(let n=-18;n<=18;n+=6)g.fillRect(p.x+(side==='s'?n:0)-1,p.y+(side==='s'?0:n)-1,side==='s'?2:5,side==='s'?5:2);}}
    const actors=[h,...w.enemies.filter(e=>e.dying<0)];
    const list=room.props.map(p=>({y:p.y,draw:()=>{
      g.save();
      if(p.kind==='column'&&actors.some(a=>p.y>a.y&&p.y-a.y<50&&Math.abs(a.x-p.x)<20))g.globalAlpha=.32;
      prop(g,p,I.reduced&&!p.chest?0:time);
      g.restore();
    }}));
    for(const it of w.loot)list.push({y:it.y,draw:()=>R.drawLoot(g,it,time)});
    for(const e of w.enemies)list.push({y:e.y,draw:()=>R[e.type==='eco'?'drawEco':'drawSentinela'](g,e,time,w.time)});
    list.push({y:h.y,draw:()=>R.drawHero(g,h,time)});list.sort((a,b)=>a.y-b.y);for(const p of list)p.draw();
    I.depthFog(g,h);
    life(g,w,time);
    for(const p of w.projectiles)R.drawProjectile(g,p);for(const e of w.enemies)R.drawEnemyBar(g,e);for(const f of w.fx)R.drawFx(g,f);if(w.portal)R.drawPortal(g,w.portal,time);
    const labels=root.AuroraIsoScenery.labels;labels.length=0;
    const book=root.AuroraRoomRecords?.target(w);
    if(book&&w.doorsOpen&&['move','guard'].includes(h.state))labels.push({text:document.body.classList.contains('touch')?'Ler registro':'F · Ler registro',x:ox+book.x,y:oy+book.y+12});
    for(const side of Object.keys(room.doors)){const p=DOOR[side];if(!w.doorsOpen||Math.hypot(h.x-p.x,h.y-p.y)>75)continue;const next=D.neighbor(w.floor,room,side);if(next)labels.push({text:next.short,x:ox+p.x,y:oy+p.y-20});}
    g.restore();
  }
  I.drawRoom=draw;
  root.AuroraMoonScene={draw,cache,get count(){return Object.keys(images).length;},projection:'fixed-three-quarter'};
})(window);

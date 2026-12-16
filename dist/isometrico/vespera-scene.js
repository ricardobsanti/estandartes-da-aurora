/* Criptas de Véspera: authored room composition from the inspected OWL environment.
 * Fixed three-quarter camera; Aurora owns simulation, collision, actors and combat.
 */
(function(root){
  'use strict';
  const I=root.AuroraIso,D=root.AuroraDungeon,R=root.AuroraRender,{INNER,DOOR}=D;
  const basePrepare=I.prepareWorld,baseFrame=I.onFrame,images={},cache=new Map();
  const point=d=>({...d}),M=root.AuroraIsoScenery.map,TAU=Math.PI*2;
  I.screenToWorld=point;I.worldToScreen=point;I.proj=(x,y)=>({x,y});I.unproj=(x,y)=>({x,y});
  I.fog=!new URLSearchParams(location.search).has('nitido');
  document.querySelector('#intro section > p').textContent='Atravesse os salões da abadia, explore a cisterna e encontre o altar sob as criptas. As passagens se abrem quando os guardiões são vencidos.';
  document.querySelector('#intro .credit').innerHTML='Cenários: estudo de Otherworld Legends / ChillyRoom. Baú: Moonlighter. <a href="../credits.html">Créditos e origem</a>';
  document.querySelector('#intro section > a')?.remove();
  I.load=async()=>{
    const response=await fetch('assets/otherworld/manifest.json');if(!response.ok)throw new Error('Falha no manifesto do cenário');
    const data=await response.json();
    await Promise.all(Object.entries(data.sprites).map(async([key,entry])=>{const im=new Image();await new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(new Error('Falha no cenário: '+key));im.src='assets/otherworld/'+entry.file;});images[key]=im;}));
    await root.AuroraTreasure.loadChests(new URL('assets/moonlighter/iron-chest-native.png',location.href).href);
  };
  I.prepareWorld=w=>{
    basePrepare(w);w.dirToWorld=point;cache.clear();
    for(const room of w.floor.rooms.values())for(const p of room.props){
      if(p.kind==='plaque'){p.floor=true;p.blockers=[];p.r=0;}
      else if(p.kind==='box')p.blockers=p.ruinSprite==='barrel'?[[0,-4,10]]:[[-8,-4,7],[8,-4,7]];
      else if(p.kind==='desk'||p.kind==='pedestal')p.blockers=[[-12,-6,9],[12,-6,9]];
      else if(p.kind==='column')p.blockers=[[0,-4,10]];
      else if(p.kind==='fountain'||p.kind==='spout')p.blockers=[[-10,-8,9],[10,-8,9]];
    }
  };
  const themes={
    entry:{floor:'floor0',wall:['wall0','wall6','wall6','wall1'],runner:true,light:[228,165,88]},
    gallery:{floor:'floor1',wall:['wall1','wall8','wall8','wall0'],light:[220,150,77]},
    cistern:{floor:'floor0',wall:['wall7','wall6','wall6','wall7'],damp:true,light:[119,193,191]},
    ossuary:{floor:'floor2',wall:['wall0','wall1','wall0','wall1'],tombs:true,light:[181,168,208]},
    sanctum:{floor:'floor2',wall:['wall8','wall6','wall6','wall8'],runner:true,altar:true,light:[239,186,95]},
  };
  function blit(g,key,x,y){const im=images[key];if(im)g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height));}
  function floorTile(g,key,x,y,w,h){const im=images[key];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let yy=y;yy<y+h;yy+=64)for(let xx=x;xx<x+w;xx+=64)g.drawImage(im,xx,yy);g.restore();}
  function carpet(g,x,y,w,h){
    g.fillStyle='#241f2a';g.fillRect(x-2,y+2,w+4,h+2);g.fillStyle='#4c2538';g.fillRect(x,y,w,h);
    g.fillStyle='#77354b';g.fillRect(x+3,y+2,w-6,h-4);g.fillStyle='#aa8053';g.fillRect(x+2,y,1,h);g.fillRect(x+w-3,y,1,h);
    g.fillStyle='#d0aa70';for(let yy=y+4;yy<y+h-3;yy+=8){g.fillRect(x+5,yy,2,2);g.fillRect(x+w-7,yy,2,2);}
    for(let xx=x+4;xx<x+w-3;xx+=4){g.fillStyle=xx%8?'#b19063':'#5b3341';g.fillRect(xx,y+h,1,3);}
    g.fillStyle='#57263b';for(let yy=y+6;yy<y+h;yy+=8)g.fillRect(x+10,yy,w-20,1);
  }
  function threshold(g,room,side){
    const p=DOOR[side];
    if(side==='n'){
      // A pointed opening, finished in the same masonry as the adjoining wall.
      g.fillStyle='#263446';g.fillRect(p.x-40,p.y-82,80,82);
      g.fillStyle='#617082';g.fillRect(p.x-40,p.y-82,80,3);
      for(const dx of [-40,24]){g.drawImage(images.wall11,p.x+dx,p.y-96);}
      g.fillStyle='#0c141f';g.beginPath();g.moveTo(p.x-24,p.y);g.lineTo(p.x-24,p.y-48);g.lineTo(p.x-16,p.y-62);g.lineTo(p.x,p.y-72);g.lineTo(p.x+16,p.y-62);g.lineTo(p.x+24,p.y-48);g.lineTo(p.x+24,p.y);g.closePath();g.fill();
      floorTile(g,themes[room.isoTheme].floor,p.x-24,p.y-5,48,9);
      g.fillStyle='#7c7d80';g.fillRect(p.x-24,p.y-3,48,2);return;
    }
    const vertical=side!=='s',x=vertical?(side==='w'?p.x-20:p.x):p.x-24,y=vertical?p.y-24:p.y;
    floorTile(g,themes[room.isoTheme].floor,x,y,vertical?20:48,vertical?48:24);
    g.fillStyle='#202938';
    if(vertical){g.fillRect(x,y-5,20,5);g.fillRect(x,y+48,20,5);}else{g.fillRect(x-5,y,5,24);g.fillRect(x+48,y,5,24);}
    g.fillStyle='#808085';if(vertical)g.fillRect(side==='w'?p.x-1:p.x,y,1,48);else g.fillRect(x,y,48,1);
    const gradient=vertical?g.createLinearGradient(p.x,y,side==='w'?x:x+20,y):g.createLinearGradient(0,y,0,y+24);
    gradient.addColorStop(0,'rgba(8,12,21,0)');gradient.addColorStop(1,'#0b101c');g.fillStyle=gradient;g.fillRect(x,y,vertical?20:48,vertical?48:24);
  }
  function bake(room){
    if(cache.has(room))return cache.get(room);
    const c=document.createElement('canvas');c.width=D.W+128;c.height=D.H+128;const g=c.getContext('2d');g.translate(64,64);g.imageSmoothingEnabled=false;
    const t=themes[room.isoTheme],W=INNER.x1-INNER.x0,H=INNER.y1-INNER.y0,rand=D.rng(6203+room.gx*71-room.gy*139);
    g.fillStyle='#0b101c';g.fillRect(-64,-64,c.width,c.height);
    floorTile(g,t.floor,INNER.x0,INNER.y0,W,H);
    // Border courses make the arena read as one constructed room.
    g.fillStyle='#242b38';g.fillRect(INNER.x0,INNER.y0,W,7);g.fillRect(INNER.x0,INNER.y1-8,W,8);g.fillRect(INNER.x0,INNER.y0,7,H);g.fillRect(INNER.x1-7,INNER.y0,7,H);
    g.fillStyle='#73747c';for(let x=INNER.x0+8;x<INNER.x1-8;x+=16){g.fillRect(x,INNER.y0+6,14,1);g.fillRect(x,INNER.y1-8,14,1);}for(let y=INNER.y0+8;y<INNER.y1-8;y+=16){g.fillRect(INNER.x0+6,y,1,14);g.fillRect(INNER.x1-8,y,1,14);}
    if(t.runner)carpet(g,D.W/2-34,INNER.y0+20,68,H-43);
    if(t.altar){g.fillStyle='#b39258';for(let i=0;i<40;i++){const a=i*TAU/40;g.fillRect(Math.round(D.W/2+Math.cos(a)*50),Math.round(172+Math.sin(a)*27),2,1);}}
    // Small, authored clusters on the floor: chipped masonry and residue, no colliders.
    for(let n=0;n<95;n++){
      const edge=n<65,x=edge?(n%2?INNER.x0+10+rand()*42:INNER.x1-52+rand()*42):INNER.x0+rand()*W,y=INNER.y0+12+rand()*(H-26);
      if(t.runner&&Math.abs(x-D.W/2)<35)continue;
      g.fillStyle=t.damp?['#3a4e4e','#4c5b52','#697265'][n%3]:['#373c49','#777883','#444956'][n%3];g.fillRect(Math.round(x),Math.round(y),1+Math.floor(rand()*3),1);
    }
    // Continuous back wall, then selected niches and windows; never stretch sprite pixels.
    for(let x=INNER.x0;x<INNER.x1;x+=16)g.drawImage(images.wall13,x,INNER.y0-96);
    [INNER.x0+32,INNER.x0+112,INNER.x1-160,INNER.x1-80].forEach((x,i)=>blit(g,t.wall[i],x+24,INNER.y0));
    if(!room.doors.n)blit(g,'wall15',D.W/2,INNER.y0);
    for(let y=INNER.y0;y<INNER.y1;y+=16){
      g.drawImage(images.wall13,0,64,16,16,INNER.x0-16,y,16,16);g.drawImage(images.wall13,0,64,16,16,INNER.x1,y,16,16);
    }
    for(let x=INNER.x0-16;x<INNER.x1+16;x+=16)g.drawImage(images.wall13,0,64,16,32,x,INNER.y1,16,32);
    for(const side of Object.keys(room.doors))threshold(g,room,side);
    // Wall torch brackets, reliefs and candelabra define small readable vignettes.
    room.vesperaLights=[{x:INNER.x0+22,y:INNER.y0-22,wall:true},{x:INNER.x1-22,y:INNER.y0-22,wall:true},...room.props.filter(p=>p.kind==='brazier'||p.kind==='lantern').map(p=>({x:p.x,y:p.y-42,wall:false}))];
    for(const x of [INNER.x0+22,INNER.x1-22]){g.fillStyle='#131e2b';g.fillRect(x-6,INNER.y0-23,12,16);}
    if(t.tombs){for(const x of [INNER.x0+90,INNER.x1-90]){blit(g,'herald',x,INNER.y0-4);blit(g,'reliquary',x,INNER.y0+27);}}
    if(room.isoTheme==='gallery'){for(const x of [INNER.x0+92,INNER.x1-92])for(let yy=INNER.y0-61;yy<INNER.y0-6;yy+=5){g.fillStyle='#b08c57';g.fillRect(x,yy,2,3);g.fillStyle='#2a2930';g.fillRect(x+1,yy+1,2,3);}}
    const water=t.damp?[[154,160,13,9,.4],[112,210,17,10,2.1],[216,208,16,9,1.3],[251,160,12,8,2.7],[190,250,10,7,.8]].map(([x,y,rx,ry,phase])=>{const [mx,my]=M(x,y);return{x:mx,y:my,rx:rx*W/288,ry:ry*H/224,phase};}):[];
    room.isoEnvironment={water};
    for(const w of water){g.fillStyle='#314d58';g.beginPath();for(let i=0;i<18;i++){const a=i*Math.PI/9,r=1+.12*Math.sin(a*3+w.phase);g[i?'lineTo':'moveTo'](Math.round(w.x+Math.cos(a)*w.rx*r),Math.round(w.y+Math.sin(a)*w.ry*r));}g.closePath();g.fill();g.fillStyle='#80949b';g.fillRect(Math.round(w.x-w.rx*.5),Math.round(w.y-2),5,1);}
    const shade=g.createLinearGradient(0,INNER.y0,0,INNER.y0+18);shade.addColorStop(0,'rgba(6,12,23,.5)');shade.addColorStop(1,'rgba(6,12,23,0)');g.fillStyle=shade;g.fillRect(INNER.x0,INNER.y0,W,18);
    cache.set(room,c);return c;
  }
  function prop(g,p,time){
    if(p.pit)return;
    if(p.chest){root.AuroraTreasure.chest(g,p,{x:p.x,y:p.y},time);return;}
    if(p.broken||p.kind==='rubble'){
      for(let i=0;i<7;i++){g.fillStyle=['#363c4c','#71747c','#50576a'][i%3];g.fillRect(Math.round(p.x-9+(i*7)%19),Math.round(p.y-2+(i*3)%5),2+i%3,2);}return;
    }
    if(p.kind==='arch'){blit(g,'reliquary',p.x-20,p.y);blit(g,'reliquary',p.x+20,p.y);return;}
    if(p.kind==='brazier'||p.kind==='lantern'){blit(g,'torchStand',p.x,p.y);blit(g,'torch'+Math.floor(time*10+p.x)%16,p.x,p.y-22);return;}
    if(p.kind==='fountain'||p.kind==='spout'){
      blit(g,'basinFoot',p.x,p.y);blit(g,'basin',p.x,p.y-6);g.fillStyle='#8cb8ba';const yy=Math.round(p.y-24+Math.sin(time*3)*2);g.fillRect(Math.round(p.x-8),yy,6,1);g.fillRect(Math.round(p.x+2),yy+5,4,1);return;
    }
    if(p.kind==='fern'){
      for(let i=0;i<7;i++){g.fillStyle=i%2?'#72816a':'#455e58';g.fillRect(Math.round(p.x-6+i*2),Math.round(p.y-2-i%3),1,3+i%3);}return;
    }
    if(p.kind==='sarc'){
      const x=Math.round(p.x),y=Math.round(p.y);
      g.fillStyle='#1d2533';g.fillRect(x-24,y-4,50,6);
      g.fillStyle='#444c61';g.fillRect(x-23,y-21,46,20);g.fillStyle='#30394e';g.fillRect(x+17,y-21,6,20);
      g.fillStyle='#7c8290';g.fillRect(x-24,y-28,48,16);g.fillRect(x-21,y-31,42,3);
      g.fillStyle='#adb0b4';g.fillRect(x-21,y-29,42,1);g.fillRect(x-23,y-27,1,14);
      g.fillStyle='#535c70';g.fillRect(x-19,y-26,38,11);g.fillStyle='#8790a0';g.fillRect(x-18,y-25,36,1);
      // A native carved effigy rests on the lid, rotated by an exact quarter turn.
      const effigy=images.effigy6;g.save();g.translate(x,y-21);g.rotate(-Math.PI/2);g.drawImage(effigy,-effigy.width/2,-effigy.height/2);g.restore();
      for(const dx of [-17,13]){g.fillStyle='#252f41';g.fillRect(x+dx,y-9,4,6);g.fillStyle='#7f8794';g.fillRect(x+dx,y-9,4,1);}
      return;
    }
    if(p.kind==='plaque'){g.fillStyle='#aaa594';g.fillRect(Math.round(p.x-4),Math.round(p.y-2),8,3);g.fillStyle='#514b4c';g.fillRect(Math.round(p.x-2),Math.round(p.y-1),4,1);return;}
    const key=p.kind==='box'?(p.ruinSprite==='barrel'?'barrel':'crate'):({column:'guardian',columnBroken:'reliquary',pedestal:'altar',desk:'desk',vault:'stoneBase',urn:'urn',urnSmall:'urnSmall'})[p.kind]||'reliquary';
    blit(g,key,p.x,p.y);
  }
  function atmosphere(g,w,time){
    const room=w.room,t=themes[room.isoTheme];
    for(const l of room.vesperaLights)if(l.wall)blit(g,'torch'+Math.floor(time*10+l.x)%16,l.x,l.y);
    g.save();g.beginPath();g.rect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.clip();
    for(const l of room.vesperaLights){const gr=g.createRadialGradient(l.x,l.y+15,2,l.x,l.y+15,90);gr.addColorStop(0,'rgba(242,169,72,.13)');gr.addColorStop(1,'rgba(242,169,72,0)');g.fillStyle=gr;g.fillRect(l.x-90,l.y-75,180,180);}
    // Discrete stained-glass shafts, broken into pixel steps on the floor.
    for(const x of [INNER.x0+136,INNER.x1-136])for(let n=0;n<24;n++){g.fillStyle=`rgba(${t.light.join(',')},${.07*(1-n/24)})`;g.fillRect(Math.round(x+n*.65),INNER.y0+n*3,26+n,3);}
    if(I.fog)for(let i=0;i<7;i++){
      const width=INNER.x1-INNER.x0,x=INNER.x0+((i*83+time*(I.reduced?0:i%2?1.8:-1.2)+width*20)%width),y=INNER.y0+30+(i*47)%180;
      g.save();g.translate(x,y);g.scale(1,.27);const r=80+i%3*17,gr=g.createRadialGradient(0,0,8,0,0,r);gr.addColorStop(0,t.damp?'rgba(155,202,205,.18)':'rgba(166,184,201,.14)');gr.addColorStop(.55,'rgba(137,176,191,.065)');gr.addColorStop(1,'rgba(137,176,191,0)');g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore();
    }
    // A few drifting motes, kept out of the busy center of combat.
    for(let i=0;i<12;i++){const x=INNER.x0+((i*73+Math.sin(time*.2+i)*4)%(INNER.x1-INNER.x0)),y=INNER.y0+((i*41-time*1.3+2200)%220);g.globalAlpha=.15+.18*Math.sin(time+i)**2;g.fillStyle='#d9cfad';g.fillRect(Math.round(x),Math.round(y),1,1);}g.restore();
  }
  function gates(g,w){
    if(w.doorsOpen)return;g.fillStyle='#8f8d87';
    for(const side of Object.keys(w.room.doors)){const p=DOOR[side];if(side==='n'){for(let x=p.x-20;x<=p.x+20;x+=8){g.fillRect(x,p.y-44,2,44);}g.fillRect(p.x-24,p.y-16,48,2);}else for(let n=-18;n<=18;n+=6)g.fillRect(p.x+(side==='s'?n:0)-1,p.y+(side==='s'?0:n)-1,side==='s'?2:5,side==='s'?5:2);}
  }
  function draw(g,w,view,time){
    baseFrame?.(w);const room=w.room,h=w.hero;
    const axis=(size,space,focus)=>size<=space?(space-size)/2:Math.max(space-size-8,Math.min(8,space/2-focus));
    const ox=Math.round(axis(D.W,view.w,h.x)),oy=Math.round(axis(D.H,view.h,h.y));
    g.save();g.imageSmoothingEnabled=false;g.translate(ox,oy);g.drawImage(bake(room),-64,-64);
    for(const water of room.isoEnvironment.water){const k=(time*.5+water.phase)%1;g.strokeStyle=`rgba(154,202,205,${.25*(1-k)})`;g.lineWidth=1;g.beginPath();g.ellipse(water.x,water.y,2+k*7,1+k*3,0,0,TAU);g.stroke();}
    atmosphere(g,w,time);gates(g,w);
    const list=room.props.map(p=>({y:p.y,draw:()=>prop(g,p,time)}));
    for(const it of w.loot)list.push({y:it.y,draw:()=>R.drawLoot(g,it,time)});
    for(const e of w.enemies)list.push({y:e.y,draw:()=>R[e.type==='eco'?'drawEco':'drawSentinela'](g,e,time,w.time)});
    list.push({y:h.y,draw:()=>R.drawHero(g,h,time)});list.sort((a,b)=>a.y-b.y);for(const it of list)it.draw();
    I.depthFog(g,h);
    for(const p of w.projectiles)R.drawProjectile(g,p);for(const e of w.enemies)R.drawEnemyBar(g,e);for(const f of w.fx)R.drawFx(g,f);if(w.portal)R.drawPortal(g,w.portal,time);
    const labels=root.AuroraIsoScenery.labels;labels.length=0;
    for(const side of Object.keys(room.doors)){const p=DOOR[side];if(!w.doorsOpen||Math.hypot(h.x-p.x,h.y-p.y)>75)continue;const next=D.neighbor(w.floor,room,side);if(next)labels.push({text:next.short,x:ox+p.x,y:oy+p.y-20});}
    g.restore();
  }
  I.drawRoom=draw;
  root.AuroraVesperaScene={draw,cache,themes,get count(){return Object.keys(images).length;},projection:'fixed-three-quarter'};
})(window);

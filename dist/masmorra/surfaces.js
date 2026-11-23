/* Own surface atlas and environmental storytelling. Moonlighter reference:
 * border vegetation, worn paving, layered niches and local ambient movement.
 * These are decorative layers; room topology and collision data stay unchanged. */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon;
  const { W, H, INNER, DOOR, DOOR_HALF } = D;
  const tiles = [];
  const TAU = Math.PI * 2;
  const px = (g,x,y,w=1,h=1) => g.fillRect(Math.round(x),Math.round(y),w,h);
  const nearDoor = (room,x,y,pad=32) => Object.keys(room.doors).some(k=>Math.hypot(DOOR[k].x-x,DOOR[k].y-y)<pad);

  async function load(url) {
    const image = new Image();
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('Revestimento da cripta indisponível'));image.src=url;});
    // The authored sheet has a taller wall row. Crops match the inspected image,
    // not an assumed equal-height grid that would cut into the next surface.
    const split=Math.round(image.height*.47), cw=image.width/4;
    const sizes=[[64,64],[128,96],[64,64],[64,128],[64,64],[64,64],[64,64],[64,64]];
    for(let n=0;n<8;n++) {
      const c=document.createElement('canvas');[c.width,c.height]=sizes[n];
      const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.filter='saturate(.28) brightness(.88)';
      const sy=n<4?0:split,sh=n<4?split:image.height-split;
      g.drawImage(image,(n%4)*cw+2,sy+2,cw-4,sh-4,0,0,c.width,c.height);
      if(n===0) {
        // Dithered overlapping edges avoid a black square grid between irregular
        // paving patches, while every output pixel remains fully opaque or empty.
        const frame=g.getImageData(0,0,c.width,c.height),bayer=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
        for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++) {
          const edge=Math.min(x,y,c.width-1-x,c.height-1-y);
          if(edge<4 && edge/4 < bayer[y%4][x%4]/16)frame.data[(y*c.width+x)*4+3]=0;
        }
        g.putImageData(frame,0,0);
      }
      tiles[n]=c;
    }
  }

  function stone(g,x,y,variant) {
    g.save();g.translate(x+32,y+32);g.rotate(variant*Math.PI/2);g.drawImage(tiles[0],-32,-32);g.restore();
  }

  function floor(g,room,rand) {
    if(tiles.length!==8)return false;
    if(root.AuroraMasonry){root.AuroraMasonry.quietFloor(g,room,rand);return true;}
    g.save();g.imageSmoothingEnabled=false;
    g.beginPath();g.rect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.clip();
    g.fillStyle='#273c43';g.fillRect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);
    const offset=room.gx%2?32:0;
    for(let y=INNER.y0-32;y<INNER.y1;y+=56)for(let x=INNER.x0-offset-8;x<INNER.x1;x+=56)stone(g,x,y,Math.floor(rand()*4));
    // Lightly buried portions interrupt repetition while preserving authored texture.
    for(let i=0;i<17;i++) {
      const x=INNER.x0+rand()*(INNER.x1-INNER.x0),y=INNER.y0+rand()*(INNER.y1-INNER.y0),r=8+rand()*20;
      g.fillStyle=i%3?'rgba(32,59,60,.22)':'rgba(81,87,62,.16)';g.beginPath();
      for(let j=0;j<9;j++){const a=j*TAU/9,rr=r*(.6+rand()*.4),xx=Math.round(x+Math.cos(a)*rr),yy=Math.round(y+Math.sin(a)*rr*.55);if(j)g.lineTo(xx,yy);else g.moveTo(xx,yy);}g.closePath();g.fill();
    }
    const cx=W/2,cy=(INNER.y0+INNER.y1)/2;
    if(room.template==='capela') {
      // One continuous torn carpet, rather than repeated diamonds on rectangles.
      g.drawImage(tiles[3],cx-34,INNER.y0,68,INNER.y1-INNER.y0);
      g.fillStyle='rgba(23,28,31,.18)';g.fillRect(cx-34,INNER.y0,68,INNER.y1-INNER.y0);
    } else if(room.template==='salao'||room.template==='ossuario') {
      g.drawImage(tiles[1],cx-80,cy-54,160,108);
      g.fillStyle='rgba(26,44,48,.15)';g.fillRect(cx-80,cy-54,160,108);
    } else if(room.template==='deposito') {
      g.globalAlpha=.65;g.drawImage(tiles[3],INNER.x0+22,cy-34,48,96);g.globalAlpha=1;
    }
    // Root-bound paving only at the edges; central combat routes remain readable.
    for(const [x,y,flip] of [[INNER.x0,INNER.y0,true],[INNER.x1-64,INNER.y0,false],[INNER.x0,INNER.y1-55,false],[INNER.x1-64,INNER.y1-55,true]]) {
      if(nearDoor(room,x+32,y+24,44))continue;
      g.save();g.beginPath();
      const points=[[0,0],[64,0],[63,34],[48,47],[32,50],[15,62],[0,54]];
      points.forEach(([dx,dy],i)=>{if(i)g.lineTo(x+dx,y+dy);else g.moveTo(x+dx,y+dy)});g.closePath();g.clip();
      if(flip){g.translate(x+64,y);g.scale(-1,1);g.drawImage(tiles[2],0,0);}else g.drawImage(tiles[2],x,y);
      g.restore();
    }
    // Narrative traces: candle wax, broken pottery, bones and missing tesserae.
    for(let i=0;i<24;i++) {
      const side=i%2?INNER.x0:INNER.x1,sgn=i%2?1:-1;
      const x=side+sgn*(8+rand()*42),y=INNER.y0+8+rand()*(INNER.y1-INNER.y0-16);
      if(nearDoor(room,x,y,37))continue;
      g.fillStyle='#192d33';px(g,x-2,y,6,3);
      if(i%4===0){g.fillStyle='#aaa58a';px(g,x,y,4);px(g,x,y-1);px(g,x+3,y+1);}
      else if(i%4===1){g.fillStyle='#9b6956';px(g,x,y,3,2);g.fillStyle='#c59a70';px(g,x,y,2);}
      else{g.fillStyle='#637678';px(g,x,y,3,2);g.fillStyle='#8a9990';px(g,x,y,2);}
    }
    const shade=g.createLinearGradient(0,INNER.y0,0,INNER.y1);shade.addColorStop(0,'rgba(3,13,22,.42)');shade.addColorStop(.22,'rgba(3,13,22,0)');shade.addColorStop(.85,'rgba(3,13,22,0)');shade.addColorStop(1,'rgba(3,13,22,.3)');
    g.fillStyle=shade;g.fillRect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.restore();
    for(const side of Object.keys(room.doors)) {
      const d=DOOR[side];g.save();g.beginPath();
      if(side==='s')g.rect(d.x-DOOR_HALF,INNER.y1,DOOR_HALF*2,H-INNER.y1);
      if(side==='w')g.rect(0,d.y-DOOR_HALF,INNER.x0,DOOR_HALF*2);
      if(side==='e')g.rect(INNER.x1,d.y-DOOR_HALF,W-INNER.x1,DOOR_HALF*2);
      g.clip();g.drawImage(tiles[0],side==='e'?INNER.x1:side==='s'?d.x-32:0,side==='s'?INNER.y1:d.y-32);g.restore();
    }
    return true;
  }

  function prepare(room,seed) {
    if(!tiles.length)return;
    const rand=D.rng(seed+room.gx*479+room.gy*263+10277);
    const themes={capela:[null,null,4,null,7],ossuario:[5,null,null,5,null],salao:[null,6,null,null,7],poco:[7,null,null,null,7],deposito:[null,5,null,null,7]};
    const panels=themes[room.template]||themes.capela;
    const wall=document.createElement('canvas');wall.width=W;wall.height=64;
    const wg=wall.getContext('2d');wg.imageSmoothingEnabled=false;
    const spouts=[];
    [16,112,208,304,400].forEach((x,i)=>{
      if(i===2&&room.doors.n)return;
      if(panels[i]===null)return;
      wg.drawImage(tiles[panels[i]],x,0);
      if(panels[i]===7)spouts.push({x:x+32,y:38,phase:rand()*4});
    });
    const plants=[];
    for(let i=0;i<14;i++) {
      const side=i%2?INNER.x0:INNER.x1,dir=i%2?1:-1;
      const x=side+dir*(5+rand()*14),y=INNER.y0+14+rand()*(INNER.y1-INNER.y0-26);
      if(nearDoor(room,x,y,37))continue;
      plants.push({x:Math.round(x),y:Math.round(y),phase:rand()*6,glow:i%3===0,size:3+Math.floor(rand()*4),dir});
    }
    const cobwebs=[{x:INNER.x0+5,y:INNER.y0+2,dir:1},{x:INNER.x1-5,y:INNER.y0+2,dir:-1}];
    room.surfaceDetails={wall,panels:[...panels],spouts,plants,cobwebs,wetTrail:[],lastStep:null,wetSteps:0,revision:1};
    for(const p of plants)if(p.glow)room.lights.push({x:p.x,y:p.y-3,r:22,color:'83,187,149',a:.25,pulse:true});
    for(const s of spouts) {
      const y=INNER.y0+21;
      if(!room.props.some(p=>Math.hypot(p.x-s.x,p.y-y)<25))room.atmosphere.pools.push({x:s.x,y,rx:15,ry:5,phase:s.phase,spout:true});
    }
  }

  function border(g,room,rand,sheet) {
    if(root.AuroraMasonry){root.AuroraMasonry.paint(g,room,rand,sheet);return;}
    // Top-view coping stones acquire chips, mineral seams, roots and worn clamps.
    for(const side of ['w','e','s']) {
      const length=side==='s'?W:H-INNER.y0;
      for(let d=0;d<length;d+=16) {
        const x=side==='w'?INNER.x0-10:side==='e'?INNER.x1+3:d;
        const y=side==='s'?INNER.y1+4:INNER.y0+d;
        if(nearDoor(room,x,y,side==='s'?37:40))continue;
        g.fillStyle='#7c8273';px(g,x,y,side==='s'?8:2,side==='s'?1:6);
        g.fillStyle='#172c32';px(g,x+1,y+2,side==='s'?6:2,side==='s'?2:8);
        if(rand()<.5){g.fillStyle='#3f6251';px(g,x-2,y+4,4,3);g.fillStyle='#76916b';px(g,x-1,y+4,2);}
        if(d%48===0){g.fillStyle='#272d2b';px(g,x-1,y-2,6,5);g.fillStyle='#8c7952';px(g,x,y-1,4,2);g.fillStyle='#b5a373';px(g,x+1,y-1);}
      }
    }
    // Raised coping buttresses sit completely inside the existing solid walls.
    for(const dir of [-1,1])for(let y=INNER.y0+13;y<INNER.y1-20;y+=48) {
      const x=dir<0?INNER.x0-25:INNER.x1+4;
      if(nearDoor(room,dir<0?INNER.x0:INNER.x1,y+15,40))continue;
      g.fillStyle='#101e29';g.fillRect(x-1,y-2,23,34);
      g.fillStyle='#3d505d';g.fillRect(x,y,20,29);
      g.fillStyle='#687b7b';g.fillRect(x,y,20,2);g.fillRect(x+(dir<0?18:0),y,2,29);
      g.fillStyle='#263a45';g.fillRect(x+3,y+5,14,19);
      g.fillStyle='#8f835e';g.fillRect(x+2,y+5,16,2);g.fillRect(x+2,y+23,16,2);
      g.strokeStyle='#627673';g.beginPath();g.moveTo(x+10,y+10);g.lineTo(x+14,y+15);g.lineTo(x+10,y+20);g.lineTo(x+6,y+15);g.closePath();g.stroke();
      if(rand()<.6){g.fillStyle='#4d7153';px(g,x+2,y+26,5,2);g.fillStyle='#789164';px(g,x+3,y+26,2);}
    }
  }

  function wall(g,room,time) {
    const d=room.surfaceDetails;if(!d)return;
    g.drawImage(d.wall,0,0);
    // Water trickles are animated separately from the static mineral-stained wall.
    for(const s of d.spouts) {
      const tick=Math.floor(time*10),sway=Math.sin(time*2+s.phase);
      for(let i=0;i<5;i++) {
        const y=s.y+3+((i*11+tick*3)%45),a=.4+.15*Math.sin(time*3+i);
        g.fillStyle=`rgba(131,205,210,${a})`;px(g,s.x+sway,y,1,2+(i%2));
      }
      const ph=(time+s.phase)%1;
      g.strokeStyle=`rgba(169,221,219,${(1-ph)*.45})`;g.beginPath();g.ellipse(s.x,INNER.y0+21,2+ph*9,1+ph*3,0,0,TAU);g.stroke();
    }
    for(const w of d.cobwebs) {
      g.save();g.globalAlpha=.22;g.strokeStyle='#b3c2ba';
      for(let i=0;i<5;i++){g.beginPath();g.moveTo(w.x,w.y);g.lineTo(w.x+w.dir*(3+i*5),w.y+24-i*4);g.stroke();}
      for(let i=1;i<4;i++){g.beginPath();g.moveTo(w.x+w.dir*i*6,w.y+1);g.quadraticCurveTo(w.x+w.dir*i*6,w.y+i*6,w.x+1,w.y+i*6);g.stroke();}g.restore();
      const sy=w.y+6+Math.round((Math.sin(time*.7+w.x)+1)*6),sx=w.x+w.dir*10;
      g.strokeStyle='rgba(159,184,174,.35)';g.beginPath();g.moveTo(sx,w.y);g.lineTo(sx,sy);g.stroke();
      g.fillStyle='#101c24';px(g,sx-1,sy,3,2);
      g.strokeStyle='#4b655f';g.beginPath();g.moveTo(sx-3,sy-1);g.lineTo(sx,sy+1);g.lineTo(sx+3,sy-1);g.moveTo(sx-3,sy+3);g.lineTo(sx,sy+1);g.lineTo(sx+3,sy+3);g.stroke();
    }
  }

  function plant(g,p,time,hero) {
    const near=hero&&Math.hypot(hero.x-p.x,hero.y-p.y)<23&&hero.moving;
    const sway=Math.sin(time*(near?9:1.3)+p.phase)*(near?2:1);
    g.fillStyle='#132d2c';px(g,p.x-5,p.y,10,2);
    for(let i=0;i<3;i++) {
      const x=p.x+(i-1)*4,y=p.y-(i%2)*3;
      g.fillStyle='#a4a686';px(g,x,y-3,1,4);
      const dx=Math.round(sway*(i===1?.5:1));
      g.fillStyle=p.glow?'#3d927d':'#476c58';px(g,x-2+dx,y-5,5,2);px(g,x-1+dx,y-6,3,1);
      g.fillStyle=p.glow?'#9cd8b7':'#85a576';px(g,x-1+dx,y-6,2,1);
      g.fillStyle='#203c36';px(g,x+1+dx,y-4,2,1);
    }
    // Thin ferns rooted in the coping, with their tips moving, not their base.
    g.strokeStyle='#456e53';
    for(let j=0;j<2;j++) {
      const sign=j?1:-1;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+sign*3,p.y-5);g.lineTo(p.x+sign*5+sway,p.y-10);g.stroke();
      g.fillStyle='#65865d';px(g,p.x+sign*3,p.y-6,2);px(g,p.x+sign*5+sway,p.y-10,2);
    }
  }

  function actors(g,room,world,time,enabled) {
    const d=room.surfaceDetails;if(!d)return [];
    const hero=enabled?world.hero:null;
    return d.plants.map(p=>({y:p.y,draw:()=>plant(g,p,time,hero)}));
  }

  function ground(g,room,world,time,enabled) {
    const d=room.surfaceDetails;if(!d)return;
    if(enabled) {
      const h=world.hero;
      const wet=(room.atmosphere.pools||[]).some(p=>Math.abs(p.x-h.x)<p.rx&&Math.abs(p.y-h.y)<p.ry+2);
      if(wet)d.wetSteps=6;
      const last=d.lastStep;
      if(h.moving&&(!last||Math.hypot(h.x-last.x,h.y-last.y)>8)) {
        if(d.wetSteps>0){d.wetTrail.push({x:h.x+(d.wetSteps%2?2:-2),y:h.y,born:time});d.wetSteps--;}
        d.lastStep={x:h.x,y:h.y};
      }
      d.wetTrail=d.wetTrail.filter(p=>time-p.born<8).slice(-24);
    }
    g.save();
    for(const p of d.wetTrail){g.globalAlpha=Math.max(0,1-(time-p.born)/8)*.42;g.fillStyle='#87a6a7';px(g,p.x,p.y,2,3);px(g,p.x,p.y-1);}
    g.restore();
  }

  function air(g,room,world,time,enabled) {
    const d=room.surfaceDetails;if(!d)return;
    g.save();
    // Small moths have wing poses and orbit actual flames; they are not enemies.
    for(const t of (room.torches||[]).slice(0,3))for(let i=0;i<2;i++){
      const x=t.x+8+Math.sin(time*(1.2+i*.3)+i*3+t.x)*10,y=t.y-3+Math.cos(time*1.6+i*2)*7;
      const wing=Math.floor(time*12+i)%3;
      g.fillStyle='#c2b899';px(g,x,y);g.fillStyle='#8c9179';px(g,x-(wing===1?1:2),y+(wing===2?1:-1));px(g,x+(wing===1?1:2),y+(wing===2?1:-1));
    }
    // Damp walls exhale occasional wisps, localized to the spout instead of a haze.
    for(const s of d.spouts)for(let i=0;i<3;i++) {
      const ph=(time*.16+i*.33+s.phase)%1;
      g.globalAlpha=Math.sin(ph*Math.PI)*.075;g.fillStyle='#8db2ae';
      px(g,s.x+Math.sin(ph*5+i)*6-4,INNER.y0+17-ph*21,6+Math.floor(ph*4),2);
    }
    g.restore();
  }

  root.AuroraSurfaces={load,floor,prepare,border,wall,ground,actors,air,get ready(){return tiles.length===8;},get count(){return tiles.length;}};
})(window);

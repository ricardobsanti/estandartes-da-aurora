/* Room boundaries are masonry volumes, not a rectangular UI frame.
 * Own geometry informed by the installed Moonlighter reference captures.
 * All solid volumes remain inside the existing collision perimeter. */
(function(root){
  'use strict';
  const D=root.AuroraDungeon,{W,H,INNER,DOOR,DOOR_HALF}=D;
  let wallSheet=null;
  const px=(g,x,y,w=1,h=1)=>g.fillRect(Math.round(x),Math.round(y),w,h);
  const poly=(g,points,color)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();};
  function texture(g,points,x,y,w,h,cap){
    if(!wallSheet)return;
    g.save();g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();
    g.globalAlpha=cap?.35:.68;g.imageSmoothingEnabled=false;
    g.drawImage(wallSheet,80,cap?112:128,64,cap?16:48,Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));
    g.restore();
  }

  function side(g,room,rand,dir,start,end){
    g.save();if(dir>0){g.translate(W,0);g.scale(-1,1);}
    g.beginPath();g.rect(0,start,INNER.x0,end-start);g.clip();
    // Continuous mortar core joins the chipped blocks into one solid structure.
    g.fillStyle='#293140';g.fillRect(6,start,26,end-start);
    // Uneven exterior silhouette, stepped crowns and inward-facing stone faces.
    for(let y=start-3;y<end;){
      const len=19+Math.floor(rand()*15),outer=3+Math.floor(rand()*5),crown=20+Math.floor(rand()*4);
      const tone=rand();
      poly(g,[[outer,y+2],[crown-5,y],[crown+3,y+3],[31,y+7],[31,y+len-1],[crown,y+len+2],[outer-2,y+len-3]],'#293140');
      poly(g,[[outer,y+3],[crown-5,y+1],[crown+2,y+4],[crown+1,y+len-4],[crown-5,y+len-1],[outer-1,y+len-4]],tone<.4?'#454b5a':'#505867');
      poly(g,[[crown+2,y+4],[31,y+7],[31,y+len-1],[crown+1,y+len-4]],'#252f3d');
      texture(g,[[outer,y+3],[crown-5,y+1],[crown+2,y+4],[crown+1,y+len-4],[crown-5,y+len-1],[outer-1,y+len-4]],outer-1,y+1,crown-outer+4,len-1,true);
      texture(g,[[crown+2,y+4],[31,y+7],[31,y+len-1],[crown+1,y+len-4]],crown+1,y+4,31-crown,len-3,false);
      g.strokeStyle='#72787b';g.beginPath();g.moveTo(outer+1,y+4);g.lineTo(crown-5,y+2);g.lineTo(crown,y+5);g.stroke();
      g.strokeStyle='#343b4c';g.beginPath();g.moveTo(outer+3,y+len-5);g.lineTo(crown-6,y+len-3);g.stroke();
      // Chisel cuts and broken edges are local; no continuous ruler-straight rim.
      const crack=y+5+Math.floor(rand()*(len-10));
      if(rand()<.35){g.strokeStyle='#2d3443';g.beginPath();g.moveTo(outer+2,crack);g.lineTo(outer+8,crack+3);g.lineTo(outer+6,crack+6);g.lineTo(crown,crack+8);g.stroke();}
      g.fillStyle='#58616a';px(g,outer+5,y+9,3);g.fillStyle='#3d4553';px(g,outer+9,y+len-8,4,2);
      g.strokeStyle='#1e2836';g.beginPath();g.moveTo(crown+3,y+len*.5);g.lineTo(31,y+len*.5+2);g.stroke();
      g.fillStyle='#657071';px(g,outer+5,y+7,3);px(g,crown-4,y+len-6,2);
      if(rand()<.45){g.fillStyle='#354e49';px(g,outer+1,y+len-7,5,3);g.fillStyle='#536a58';px(g,outer+2,y+len-6,2);}
      y+=len+1;
    }
    g.restore();
  }

  function bottom(g,room,rand,start,end){
    g.save();g.beginPath();g.rect(start,INNER.y1,end-start,H-INNER.y1);g.clip();
    g.fillStyle='#293140';g.fillRect(start,INNER.y1+3,end-start,H-INNER.y1-6);
    for(let x=start-4;x<end;){
      const len=23+Math.floor(rand()*15),top=INNER.y1+Math.floor(rand()*3),front=top+9+Math.floor(rand()*4),low=H-2-Math.floor(rand()*5);
      poly(g,[[x+2,top],[x+len-4,top],[x+len,top+5],[x+len-1,low-2],[x+len-6,low+2],[x+3,low],[x,front]],'#293140');
      poly(g,[[x+3,top+1],[x+len-5,top+1],[x+len-1,top+5],[x+len-4,front],[x+3,front-1],[x+1,top+5]],'#535b68');
      poly(g,[[x+3,front-1],[x+len-4,front],[x+len-1,low-2],[x+len-6,low],[x+4,low-1]],'#2b3343');
      texture(g,[[x+3,top+1],[x+len-5,top+1],[x+len-1,top+5],[x+len-4,front],[x+3,front-1],[x+1,top+5]],x,top,len,front-top,true);
      texture(g,[[x+3,front-1],[x+len-4,front],[x+len-1,low-2],[x+len-6,low],[x+4,low-1]],x,front-1,len,low-front+1,false);
      g.strokeStyle='#7c8180';g.beginPath();g.moveTo(x+4,top+2);g.lineTo(x+len-7,top+2);g.lineTo(x+len-3,top+6);g.stroke();
      g.strokeStyle='#3d4857';g.beginPath();g.moveTo(x+4,front+3);g.lineTo(x+len-5,front+4);g.moveTo(x+6,low-4);g.lineTo(x+len-7,low-3);g.stroke();
      g.strokeStyle='#192432';g.beginPath();g.moveTo(x+3,front+7);g.lineTo(x+len-3,front+8);g.moveTo(x+Math.round(len*.45),front+8);g.lineTo(x+Math.round(len*.45),low);g.stroke();
      g.fillStyle='#424c5b';px(g,x+5,front+2,Math.max(3,Math.round(len*.35)));px(g,x+len-10,front+10,5);
      if(rand()<.28){g.strokeStyle='#28323f';g.beginPath();g.moveTo(x+8,top+1);g.lineTo(x+13,top+5);g.lineTo(x+11,front+3);g.stroke();}
      if(rand()<.4){g.fillStyle='#354d46';px(g,x+len-10,front-3,5,2);g.fillStyle='#566758';px(g,x+len-9,front-3,2);}
      x+=len+1;
    }
    g.restore();
  }

  function passage(g,side){
    const d=DOOR[side];g.save();
    const x=side==='s'?d.x-DOOR_HALF:side==='w'?0:INNER.x1;
    const y=side==='s'?INNER.y1:d.y-DOOR_HALF;
    const w=side==='s'?DOOR_HALF*2:INNER.x0,h=side==='s'?H-INNER.y1:DOOR_HALF*2;
    g.fillStyle='#293b40';g.fillRect(x,y,w,h);
    for(let j=0;j<4;j++){g.fillStyle=j%2?'#39494b':'#334448';const yy=y+j*12;g.fillRect(x+1,yy+1,w-2,10);}
    const gr=side==='s'?g.createLinearGradient(0,y,0,H):g.createLinearGradient(side==='w'?INNER.x0:INNER.x1,0,side==='w'?0:W,0);
    gr.addColorStop(0,'rgba(5,8,15,.05)');gr.addColorStop(1,'rgba(5,8,15,.95)');g.fillStyle=gr;g.fillRect(x,y,w,h);g.restore();
  }

  function paint(g,room,rand,sheet){
    wallSheet=sheet||null;
    // Erase the old flat frame. Transparent exterior reveals the dark world behind.
    g.clearRect(0,INNER.y0,INNER.x0,H-INNER.y0);
    g.clearRect(INNER.x1,INNER.y0,W-INNER.x1,H-INNER.y0);
    g.clearRect(0,INNER.y1,W,H-INNER.y1);
    for(const [key,dir]of[['w',-1],['e',1]]){
      if(room.doors[key]){
        side(g,room,rand,dir,INNER.y0,DOOR[key].y-DOOR_HALF);
        side(g,room,rand,dir,DOOR[key].y+DOOR_HALF,H);
        passage(g,key);
      }else side(g,room,rand,dir,INNER.y0,H);
    }
    if(room.doors.s){bottom(g,room,rand,INNER.x0,DOOR.s.x-DOOR_HALF);bottom(g,room,rand,DOOR.s.x+DOOR_HALF,INNER.x1);passage(g,'s');}
    else bottom(g,room,rand,INNER.x0,INNER.x1);
    // A few structural corbels establish architectural rhythm. Their wedge-shaped
    // crowns replace the old repeated rectangular gold-and-diamond panels.
    for(const [key,dir]of[['w',-1],['e',1]])for(const y of [INNER.y0+40,INNER.y1-31]){
      if(room.doors[key]&&Math.abs(y-DOOR[key].y)<DOOR_HALF+19)continue;
      g.save();if(dir>0){g.translate(W,0);g.scale(-1,1);}
      poly(g,[[2,y-13],[21,y-16],[30,y-8],[31,y+12],[23,y+17],[2,y+12]],'#252d3b');
      const cap=[[3,y-12],[20,y-15],[29,y-8],[18,y+4],[3,y+7]];
      poly(g,cap,'#636b76');texture(g,cap,3,y-15,26,22,true);
      poly(g,[[3,y+7],[18,y+4],[29,y-8],[30,y+10],[20,y+16],[3,y+12]],'#384353');
      g.strokeStyle='#8a8e8b';g.beginPath();g.moveTo(4,y-11);g.lineTo(19,y-13);g.lineTo(25,y-8);g.stroke();
      g.strokeStyle='#202c3c';g.beginPath();g.moveTo(5,y+9);g.lineTo(19,y+7);g.lineTo(27,y-1);g.moveTo(7,y-8);g.lineTo(15,y-5);g.lineTo(12,y-1);g.stroke();
      g.fillStyle='#4d6153';px(g,5,y+10,4,2);g.restore();
    }
    // Contact shadows give the inner wall height while leaving the walkable area clear.
    g.save();
    for(const [key,dir]of[['w',-1],['e',1]]){
      const edge=dir<0?INNER.x0:INNER.x1;
      const gr=g.createLinearGradient(edge,0,edge-dir*13,0);gr.addColorStop(0,'rgba(5,12,23,.35)');gr.addColorStop(1,'rgba(5,12,23,0)');
      g.fillStyle=gr;
      const x=dir<0?edge:edge-13;
      if(room.doors[key]){g.fillRect(x,INNER.y0,13,DOOR[key].y-DOOR_HALF-INNER.y0);g.fillRect(x,DOOR[key].y+DOOR_HALF,13,INNER.y1-DOOR[key].y-DOOR_HALF);}
      else g.fillRect(x,INNER.y0,13,INNER.y1-INNER.y0);
    }
    g.restore();
  }

  function quietFloor(g,room,rand){
    g.save();g.beginPath();g.rect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);g.clip();
    g.fillStyle='#2c4143';g.fillRect(INNER.x0,INNER.y0,INNER.x1-INNER.x0,INNER.y1-INNER.y0);
    // Broad, stepped wear patches instead of a screen-wide repeated stone texture.
    for(let i=0;i<32;i++){
      const x=INNER.x0+rand()*(INNER.x1-INNER.x0),y=INNER.y0+rand()*(INNER.y1-INNER.y0),r=10+rand()*24;
      const points=[];for(let j=0;j<12;j++){const a=j*Math.PI/6,rr=r*(.65+rand()*.35);points.push([Math.round((x+Math.cos(a)*rr)/2)*2,Math.round((y+Math.sin(a)*rr*.6)/2)*2]);}
      poly(g,points,i%3===0?'#33494a':i%3===1?'#283d40':'#304546');
    }
    // Embedded remnants of older paving are grouped; most of the floor stays quiet.
    for(let i=0;i<11;i++){
      const edge=i<7,x=edge?(i%2?INNER.x0+16:INNER.x1-25):INNER.x0+35+rand()*(INNER.x1-INNER.x0-70),y=INNER.y0+14+rand()*(INNER.y1-INNER.y0-30);
      if(nearDoor(room,x,y,35))continue;
      for(let j=0;j<2+Math.floor(rand()*3);j++){
        const xx=x+rand()*20-10,yy=y+rand()*12-6,w=7+rand()*13,h=5+rand()*7;
        const p=[[xx+2,yy],[xx+w-3,yy+1],[xx+w,yy+h-2],[xx+w-2,yy+h],[xx+1,yy+h-1],[xx,yy+2]];
        poly(g,p,'#23353c');poly(g,p.map(([a,b])=>[a,b-1]),j%2?'#435357':'#3b4d52');
        g.fillStyle='#637173';px(g,xx+3,yy-1,Math.max(2,Math.round(w*.45)));
        g.fillStyle='#2c4045';px(g,xx+Math.floor(w/2),yy+2,2,2);
      }
    }
    for(let i=0;i<100;i++){
      const x=INNER.x0+rand()*(INNER.x1-INNER.x0),y=INNER.y0+rand()*(INNER.y1-INNER.y0);
      g.fillStyle=i%3?'#344c4b':'#223b3d';px(g,x,y,i%5?1:2);
    }
    g.restore();
  }
  function nearDoor(room,x,y,pad){return Object.keys(room.doors).some(k=>Math.hypot(DOOR[k].x-x,DOOR[k].y-y)<pad);}
  root.AuroraMasonry={paint,quietFloor};
})(window);

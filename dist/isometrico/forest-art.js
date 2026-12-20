/* Floresta: terreno orgânico, pontes transitáveis, cachoeiras e atlas original em pixel art. */
(function(root){
 'use strict';
 const M=root.AuroraRoomModel,A=root.AuroraRoomArt,poly=A.polygon,P=A.point;
 const URLBASE=new URL('assets/forest/',document.currentScript.src).href;
 const types=['loboMusgo','javaliCasca','sapoRibeiro','vespaAmbar','tocoVivo','louvaOrquidea','guardiaoPonte','cervalAntigo'];
 const images={},sprites={};let ready;
 const hash=(a,b=0)=>{const v=Math.sin(a*71.13+b*37.19)*43758.545;return v-Math.floor(v)};
 function image(name){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[name]=im;resolve()};im.onerror=()=>reject(new Error('Arte da floresta indisponível: '+name));im.src=URLBASE+name+'.png';});}
 function sprite(sheet,index){
  const key=sheet+index;if(sprites[key])return sprites[key];const im=images[sheet];if(!im)return null;
  const c=document.createElement('canvas');c.width=128;c.height=86;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,(index%4)*384,Math.floor(index/4)*256,384,256,0,0,128,86);
  const d=g.getImageData(0,0,128,86),a=d.data;let x0=127,y0=85,x1=0,y1=0;
  for(let y=0;y<86;y++)for(let x=0;x<128;x++){const k=(y*128+x)*4;if(a[k+3]<100){a[k+3]=0;continue;}a[k+3]=255;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  g.putImageData(d,0,0);return sprites[key]={canvas:c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,anchor:(x0+x1)/2,bottom:y1};
 }
 function load(){return ready||(ready=Promise.all([image('props'),image('creatures')]));}
 function stamp(g,s,q,scale=1,flip=false,time=0,sway=false){
  if(!s)return;g.save();g.translate(Math.round(q.x),Math.round(q.y));if(flip)g.scale(-1,1);g.imageSmoothingEnabled=false;
  const w=Math.round(s.w*scale),h=Math.round(s.h*scale);if(sway){for(let y=0;y<h;y+=2){const k=1-y/h,dx=Math.round(Math.sin(time*1.5+y*.04)*k*1.4);g.drawImage(s.canvas,s.x,s.y+y/scale,s.w,Math.min(2/scale,s.h-y/scale),-Math.round(w/2)+dx,-h+y,w,Math.min(2,h-y));}}
  else g.drawImage(s.canvas,s.x,s.y,s.w,s.h,-Math.round(w/2),-h,w,h);g.restore();
 }
 function prop(g,o,p,time){
  if(!p.kind.startsWith('forest'))return false;const q=P(o,p.x,p.y),i=p.variant??0,tree=p.kind==='forestTree';
  g.save();if(p.broken)g.globalAlpha=.4;
  const scale=tree?1.05:p.kind==='forestFern'?.48:p.kind==='forestTotem'?.55:p.kind==='forestWaterfall'?1.1:p.kind==='forestSpring'?.55:.7;
  stamp(g,sprite('props',i),q,scale,!!p.flip,time,tree||p.kind==='forestFern');
  if(p.kind==='forestTotem'){
   const col=['#c9ac65','#7adbdc','#a5dc79'][p.symbol],y=q.y-22;g.fillStyle=p.lit?'#fff2b3':col;for(let n=0;n<=p.symbol;n++)g.fillRect(q.x-5+n*4,y,2,3);
   if(p.lit)root.AuroraLumen.glow(g,q.x,y,16,col,.3);
  }
  if(p.kind==='forestWaterfall'||p.kind==='forestSpring')waterfall(g,q,time,p.kind==='forestSpring'?.5:1);
  g.restore();return true;
 }
 function waterfall(g,q,t,scale=1){
  g.save();g.translate(q.x,q.y);g.globalAlpha=.7;g.fillStyle='#bafafa';for(let i=0;i<9;i++){const y=-55*scale+((t*37+i*9)%(49*scale));g.fillRect(Math.round((i%3-1)*7*scale),Math.round(y),2,Math.max(2,Math.round(6*scale)));}
  g.fillStyle='#edffff';for(let i=0;i<9;i++){const a=t*2+i*.8;g.fillRect(Math.round(Math.cos(a)*16*scale),Math.round(Math.sin(a)*4*scale)-2,2,1);}g.restore();
 }
 function bake(room){
  const c=document.createElement('canvas');c.width=700;c.height=430;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const o={x:325,y:106},f=room.forest,autumn=f.biome==='autumn';
  // The roots and canopy continue outside the walkable bounds, concealing the old square foundation.
  // The ground blends into the surrounding forest rather than a dark rectangular plinth.
  g.save();A.floorPath(g,o);g.clip();poly(g,o,[[40,72],[472,72],[472,312],[40,312]],f.biome==='cave'?'#51645a':autumn?'#6d6141':'#507249');
  for(let i=0;i<4200;i++){const x=43+hash(i,room.gx+11)*426,y=75+hash(i,room.gy+43)*234,q=P(o,x,y);g.fillStyle=['#64874c','#456a43','#7c9855','#537746'][i%4];g.fillRect(q.x|0,q.y|0,i%6===0?2:1,1);}
  // Loose patches of grass and irregular stepping stones follow a winding earth track.
  for(let x=room.doors.w?42:235;x<(room.doors.e?472:275);x+=5){const cy=191+Math.sin(x*.018+room.gy)*17;poly(g,o,[[x,cy-22-hash(x,3)*8],[x+7,cy-21],[x+7,cy+22],[x,cy+21+hash(x,9)*9]],hash(x,5)<.5?'#817b51':'#8b8359');}
  for(let y=room.doors.n?76:177;y<(room.doors.s?313:208);y+=5)poly(g,o,[[242,y],[270,y],[271,y+6],[241,y+6]],'#858058');
  for(let i=0;i<90;i++){const lo=room.doors.w?55:235,hi=room.doors.e?455:275,x=lo+hash(i,33)*(hi-lo),y=190+Math.sin(x*.018+room.gy)*17+(hash(i,24)-.5)*33;poly(g,o,[[x-5,y-4],[x+6,y-3],[x+8,y+3],[x+1,y+6],[x-6,y+3]],i%2?'#a1a384':'#899674');}
  for(let i=0;i<200;i++){const x=53+hash(i,17+room.gx)*406,y=87+hash(i,35+room.gy)*212;if(Math.abs(y-(191+Math.sin(x*.018+room.gy)*17))<27||Math.abs(x-256)<18)continue;const q=P(o,x,y);g.fillStyle=i%3?'#9eb96b':'#b9c582';g.fillRect(q.x|0,(q.y-2)|0,1,3);g.fillRect((q.x-2)|0,(q.y-1)|0,1,2);}
  if(['ruins','camp'].includes(f.biome))for(let y=118;y<279;y+=24)for(let x=128;x<401;x+=24){if(hash(x,y)<.25)continue;poly(g,o,[[x,y],[x+21,y],[x+21,y+20],[x,y+20]],hash(x,y)<.5?'#8c9478':'#727e68');}
  if(['river','bridge','falls'].includes(f.biome)){
   if(f.riverAxis==='x'){
    poly(g,o,[[214,72],[294,72],[294,312],[214,312]],'#246d73');poly(g,o,[[226,72],[285,72],[285,312],[226,312]],'#388e91');
    for(let x=202;x<305;x+=7)poly(g,o,[[x,170],[x+6,170],[x+6,214],[x,214]],x%3?'#b19c68':'#8d7c51');
    for(const y of [170,214]){A.line(g,o,[[201,y,8],[309,y,8]],'#59462e');for(const x of [205,237,273,307])A.box(g,o,x,y,3,3,12,0,['#a79361','#6d593f','#493c2c']);}
   }else{
    poly(g,o,[[40,155],[472,155],[472,227],[40,227]],'#246d73');poly(g,o,[[40,167],[472,167],[472,219],[40,219]],'#388e91');
    for(let y=145;y<239;y+=7)poly(g,o,[[232,y],[280,y],[280,y+6],[232,y+6]],y%3?'#ad9865':'#8a7951');
    for(const x of [232,280]){A.line(g,o,[[x,144,8],[x,240,8]],'#59462e');for(const y of [148,192,236])A.box(g,o,x,y,3,3,12,0,['#a79361','#6d593f','#493c2c']);}
   }

  }
  // Irregular grass banks and moss stones break the straight channel edges.
  if(['river','bridge','falls'].includes(f.biome))for(let n=0;n<58;n++){
   const along=76+hash(n,6)*232,edge=n%2?215:294;
   const x=f.riverAxis==='x'?edge:44+hash(n,8)*426,y=f.riverAxis==='x'?along:(n%2?155:227);
   if(f.riverAxis==='x'&&y>161&&y<223||f.riverAxis!=='x'&&x>226&&x<287)continue;
   const r=3+hash(n,9)*6;
   poly(g,o,[[x-r,y-3],[x+2,y-5],[x+r,y],[x+2,y+4],[x-r,y+2]],n%3?'#52784d':'#789276');
   const q=P(o,x,y);g.fillStyle='#b6c785';g.fillRect(q.x|0,(q.y-2)|0,2,1);
  }
  g.restore();
  // Broken arches mark exits; no dungeon walls or stained-glass windows remain.
  for(const dir of room.doors?Object.keys(room.doors):[]){const [x,y]=dir==='n'?[256,83]:dir==='s'?[256,301]:dir==='w'?[52,192]:[460,192];const q=P(o,x,y);if(dir==='n'||dir==='w')stamp(g,sprite('props',9),q,.52);else{g.fillStyle='#d3c78a';g.fillRect(q.x-3,q.y-2,6,2);}}
  return{canvas:c,origin:o};
 }
 const backgrounds=new Map();
 let stream=null,streamGain=null;
 function ambience(room){
  const e=root.KalandraAudio?.engine;if(!e?.live)return;
  if(!stream){stream=e.noise(true);streamGain=e.gainNode(0);stream.connect(e.filter('lowpass',1100,.5)).connect(streamGain).connect(e.buses.amb);stream.start();addEventListener('pagehide',()=>{try{stream.stop()}catch{}streamGain.disconnect();},{once:true});}
  const water=['river','bridge','falls','cave'].includes(room.forest.biome),level=water?(room.forest.biome==='falls'?.075:.045):.012;
  if(streamGain.target!==level){streamGain.target=level;streamGain.gain.setTargetAtTime(level,e.ctx.currentTime,.65);}
 }
 function backdrop(g,view,o,t,room){
  ambience(room);
  const cave=room.forest.biome==='cave',key=room.forest.biome+view.w+','+view.h;let c=backgrounds.get(key);
  if(!c){
   c=document.createElement('canvas');c.width=view.w;c.height=view.h;const b=c.getContext('2d');b.imageSmoothingEnabled=false;b.fillStyle=cave?'#354b43':'#425f3d';b.fillRect(0,0,view.w,view.h);
   for(let i=0;i<view.w*view.h/5;i++){const x=(hash(i,1)*view.w)|0,y=(hash(i,2)*view.h)|0;b.fillStyle=(cave?['#3e5149','#435b50','#52685a','#2e463d']:['#45663e','#3a573b','#506f43','#597948'])[i%4];b.fillRect(x,y,2,1);}
   // Real crowns, trunks and fern silhouettes form the surrounding woodland.
   for(let i=0;i<24;i++){
    const top=i<12,x=top?(i-1)*view.w/10:((i%2)?view.w-15:10),y=top?36+(i%3)*17:70+Math.floor((i-12)/2)*55;
    stamp(b,sprite('props',cave?(i%2?8:10):i%3),{x,y},1.25,false,0,false);
   }
   for(let i=0;i<16;i++){const x=hash(i,5)*view.w,y=view.h-5+hash(i,4)*20;stamp(b,sprite('props',i%2?4:5),{x,y},.7);}
   backgrounds.set(key,c);
  }
  g.drawImage(c,0,0);
  if(['falls','river','bridge'].includes(room.forest.biome)){
   const q=room.forest.riverAxis==='x'?P(o,256,314):P(o,473,192),h=Math.max(0,view.h-q.y);g.fillStyle='#267a82';g.fillRect(q.x-23,q.y,46,h);
   for(let n=0;n<18;n++){const y=q.y+((t*45+n*14)%Math.max(1,h)),x=q.x-21+hash(n,3)*42;g.fillStyle=n%2?'#73c7c3':'#d3efe1';g.fillRect(x|0,y|0,2,4+n%4);}
   g.fillStyle='#b0ded2';for(let i=0;i<15;i++)g.fillRect((q.x-28+i*4)|0,(q.y+4+Math.sin(t*2+i)*2)|0,2,1);
  }
 }
 function floorFx(g,w,o,t,reduced){
  if(!w.room.forest)return;const moving=reduced?0:t;
  if(['river','bridge','falls'].includes(w.room.forest.biome)){g.save();A.floorPath(g,o);g.clip();for(let i=0;i<32;i++){let x=222+hash(i,3)*65,y=75+(i*17+moving*32)%232;if(w.room.forest.riverAxis==='x'){if(y>168&&y<218)continue;}else{x=44+(i*19+moving*32)%424;y=166+hash(i,3)*50;if(x>229&&x<283)continue;}const q=P(o,x,y);g.fillStyle=i%3?'#a2dfd2':'#edffff';g.fillRect(q.x|0,q.y|0,4,1);}g.restore();}
  for(const z of w.hazards||[])if(z.kind==='forestGeyser'){
   const q=P(o,z.x,z.y),active=z.t>=z.warning,k=Math.max(0,Math.min(1,z.t/z.warning));
   g.fillStyle=active?'#b9fbef':'#e8c777';for(let i=0;i<28;i++){const a=i/28*Math.PI*2,p=P(o,z.x+Math.cos(a)*z.radius,z.y+Math.sin(a)*z.radius);if(active||i%3!==0)g.fillRect(p.x|0,p.y|0,2,1);}
   if(active){const h=Math.sin(Math.min(1,(z.t-z.warning)/.65)*Math.PI)*52;for(let i=0;i<6;i++){g.fillStyle=i%2?'#d8fff3':'#5ac3c6';g.fillRect((q.x-8+i*3)|0,(q.y-h)|0,2,Math.max(1,h));}}
   else if(k>.5){g.fillStyle='#e8c777';g.fillRect((q.x-1)|0,(q.y-3)|0,2,3);}
  }
  for(let i=0;i<13;i++){const x=55+hash(i+31,w.room.gx)*400,y=90+hash(i+73,w.room.gy)*200,q=P(o,x,y,8+Math.sin(moving+i)*3);g.globalAlpha=.25+.2*Math.sin(moving*1.8+i);g.fillStyle='#d4ef96';g.fillRect(q.x|0,q.y|0,1,2);}g.globalAlpha=1;
 }
 function projectile(g,o,p){
  if(!String(p.skin||'').startsWith('forest'))return false;
  const q=P(o,p.x,p.y),d=M.project(p.vx,p.vy),angle=Math.atan2(d.y,d.x);g.save();g.translate(q.x,q.y-9);g.rotate(angle);g.imageSmoothingEnabled=false;
  if(p.skin==='forestArrow'){g.fillStyle='#6c502f';g.fillRect(-11,-1,15,2);g.fillStyle='#e5d5a0';g.fillRect(2,-2,4,4);g.fillStyle='#cbd9a4';g.fillRect(-10,-3,3,6);}
  else{g.fillStyle=p.skin==='forestRain'?'#9be9e4':'#a9d37b';g.fillRect(-5,-2,9,4);g.fillStyle='#efffd9';g.fillRect(0,-1,4,2);g.fillStyle='#6a9971';g.fillRect(-9,-1,4,2);}
  g.restore();return true;
 }
 function enemy(g,e,q,w,reduced){
  const index=types.indexOf(e.type);if(index<0)return false;const action=['windup','lunge','telegraph','attack'].includes(e.state)||!!(e.boss&&w.bossState?.cast),s=sprite('creatures',index*2+(action?1:0));if(!s)return true;
  const boss=e.type==='cervalAntigo',mini=e.type==='guardiaoPonte',width=boss?97:mini?88:e.type==='louvaOrquidea'?48:e.type==='vespaAmbar'?42:49,scale=width/s.w;
  const death=e.dying<0?0:Math.min(1,e.dying/.5);g.save();g.globalAlpha*=1-death;
  g.fillStyle='rgba(8,23,19,.38)';g.beginPath();g.ellipse(q.x,q.y,boss?22:mini?19:11,boss?7:4,0,0,Math.PI*2);g.fill();
  const phase=w.bossState?.phase||1;
  if(action)root.AuroraLumen.glow(g,q.x,q.y-20,boss?33:14,boss?'#9feae2':'#f2c46f',.25);
  const fly=e.type==='vespaAmbar'?(reduced?15:15+Math.sin(w.time*9+e.id)*3):0,bob=reduced?0:Math.sin(w.time*(e.state==='chase'?10:3)+e.id)*(action?1:1.1);
  stamp(g,s,{x:q.x,y:q.y-fly+bob+death*8},scale,M.worldToScreen(e.dir).x<0,w.time,false);
  if(boss&&phase>1){g.globalAlpha=.35;root.AuroraLumen.glow(g,q.x,q.y-35,25,phase===2?'#80def5':'#ffda8c',.4);}
  g.restore();return true;
 }
 function portrait(g,type,size){const index=types.indexOf(type);if(index<0)return false;const s=sprite('creatures',index*2);if(!s)return false;const scale=Math.min((size-4)/s.w,(size-4)/s.h);stamp(g,s,{x:size/2,y:size-2},scale);return true;}
 root.AuroraForestArt={load,bake,backdrop,prop,floorFx,enemy,projectile,portrait,types,stamp,sprite};
})(window);

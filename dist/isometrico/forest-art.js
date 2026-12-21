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
 function load(){return ready||(ready=Promise.all([image('props')]));}
 function stamp(g,s,q,scale=1,flip=false,time=0,sway=false){
  if(!s)return;g.save();g.translate(Math.round(q.x),Math.round(q.y));if(flip)g.scale(-1,1);g.imageSmoothingEnabled=false;
  const w=Math.round(s.w*scale),h=Math.round(s.h*scale);if(sway){for(let y=0;y<h;y+=2){const k=1-y/h,dx=Math.round(Math.sin(time*1.5+y*.04)*k*1.4);g.drawImage(s.canvas,s.x,s.y+y/scale,s.w,Math.min(2/scale,s.h-y/scale),-Math.round(w/2)+dx,-h+y,w,Math.min(2,h-y));}}
  else g.drawImage(s.canvas,s.x,s.y,s.w,s.h,-Math.round(w/2),-h,w,h);g.restore();
 }
 function prop(g,o,p,time){
  if(!p.kind.startsWith('forest'))return false;const q=P(o,p.x,p.y),i=p.variant??0,tree=p.kind==='forestTree';
  g.save();if(p.broken)g.globalAlpha=.4;
  if(tree){g.fillStyle='rgba(17,37,33,.24)';g.beginPath();g.ellipse(q.x+7,q.y+1,25,9,-.3,0,Math.PI*2);g.fill();}
  const scale=tree?1.05:p.kind==='forestFern'?.48:p.kind==='forestTotem'?.55:p.kind==='forestWaterfall'?1.1:p.kind==='forestSpring'?.55:.7;
  if(p.kind==='forestSluice'){sluice(g,o,p,time);g.restore();return true;}
  stamp(g,sprite('props',i),q,scale,!!p.flip,time,tree||p.kind==='forestFern');
  if(p.kind==='forestTotem'){
   const col=['#c9ac65','#7adbdc','#a5dc79'][p.symbol],y=q.y-22;g.fillStyle=p.lit?'#fff2b3':col;for(let n=0;n<=p.symbol;n++)g.fillRect(q.x-5+n*4,y,2,3);
   if(p.lit)root.AuroraLumen.glow(g,q.x,y,16,col,.3);
  }
  if(p.kind==='forestWaterfall'||p.kind==='forestSpring'){g.save();g.globalAlpha*=p.kind==='forestSpring'?1:.25+.75*(root.auroraDungeon?.world?.room.forest.level??1);waterfall(g,q,time,p.kind==='forestSpring'?.5:1);g.restore();}
  g.restore();return true;
 }
 function sluice(g,o,p,t){
  const f=root.auroraDungeon?.world?.room.forest,level=f?.level??1,k=(1-level)/.88,raise=k*k*(3-2*k)*25;
  A.box(g,o,p.x,p.y,49,21,7,0,['#8b9887','#566b64','#3a514e']);
  for(const x of [p.x-21,p.x+21]){A.box(g,o,x,p.y,9,12,46,0,['#a4ae96','#667e71','#425c56']);for(let z=10;z<42;z+=9)A.line(g,o,[[x-4,p.y+6,z],[x+4,p.y+6,z]],'#394e48');}
  A.box(g,o,p.x,p.y,48,14,7,42,['#a9b297','#60786c','#415a52']);
  for(let i=0;i<7;i++){const x=p.x-17+i*5;A.box(g,o,x,p.y+2,4,5,29,7+raise,['#b99b6b','#826946','#584d39']);}
  for(const z of [14,32])A.line(g,o,[[p.x-18,p.y+6,z+raise],[p.x+18,p.y+6,z+raise]],'#334b49');
  const wheel=P(o,p.x,p.y+9,36),a=k*8*Math.PI;
  g.strokeStyle='#bc9860';g.lineWidth=2;g.beginPath();g.ellipse(wheel.x,wheel.y,9,11,0,0,Math.PI*2);g.stroke();
  for(let i=0;i<6;i++){const v=a+i/6*Math.PI*2;g.strokeStyle=i%2?'#d8be84':'#806641';g.lineWidth=1;g.beginPath();g.moveTo(wheel.x,wheel.y);g.lineTo(Math.round(wheel.x+Math.cos(v)*9),Math.round(wheel.y+Math.sin(v)*11));g.stroke();}
  g.fillStyle='#efe0b1';g.fillRect(wheel.x-1|0,wheel.y-1|0,3,3);
  if(k>0&&k<1){const q=P(o,p.x,p.y+14);for(let i=0;i<9;i++){g.fillStyle=i%2?'#b2d9ca':'#6ca9ab';g.fillRect(q.x-16+i*4|0,q.y-((t*23+i*7)%14)|0,2,2);}}
 }
 function waterfall(g,q,t,scale=1){
  g.save();g.translate(q.x,q.y);g.globalAlpha=.7;g.fillStyle='#bafafa';for(let i=0;i<9;i++){const y=-55*scale+((t*37+i*9)%(49*scale));g.fillRect(Math.round((i%3-1)*7*scale),Math.round(y),2,Math.max(2,Math.round(6*scale)));}
  g.fillStyle='#edffff';for(let i=0;i<9;i++){const a=t*2+i*.8;g.fillRect(Math.round(Math.cos(a)*16*scale),Math.round(Math.sin(a)*4*scale)-2,2,1);}g.restore();
 }
 function channel(g,o,room,level,bed=false){
  const f=room.forest,axis=f.riverAxis==='x',lo=axis?67:32,hi=axis?318:480,step=6;
  const at=(u,v,z=0)=>axis?[v,u,z]:[u,v,z];
  for(const [width,color]of bed?[[1.32,'#253e40'],[1.19,'#4d6252'],[1.06,'#898772'],[.96,'#67776c']]:[[1,'#294e5a'],[.91,'#326a74'],[.7,'#3a8590'],[.4,'#49949c']]){
   const left=[],right=[];
   for(let u=lo;u<=hi+step;u+=step){const r=root.AuroraForest.river(room,u,level),half=(bed?r.bed:r.half)*width;left.push(at(u,r.center-half));right.push(at(u,r.center+half));}
   poly(g,o,[...left,...right.reverse()],color);
  }
 }
 function bridge(g,o,room){
  const axis=room.forest.riverAxis==='x',at=(u,v,z=0)=>axis?[u,v,z]:[v,u,z],center=axis?256:191,near=axis?170:234,far=near+44;
  // Individually shaded planks, broken tips, grain, rope rails and contact shadows.
  poly(g,o,[at(center-57,near-2),at(center+57,near-2),at(center+57,far+7),at(center-57,far+7)],'#263e38');
  for(let n=0;n<18;n++){const x=center-56+n*6,len=40+hash(n,room.gx)*5,z=4+Math.sin(n/17*Math.PI)*2;
   poly(g,o,[at(x,near,z),at(x+5,near,z),at(x+5,near+len,z),at(x,near+len,z)],[ '#947750','#b29663','#a78b5c'][n%3]);
   A.line(g,o,[at(x+1,near+2,z),at(x+1,near+11+hash(n,2)*22,z)],'#d0b580');
   A.line(g,o,[at(x+3,near+14,z),at(x+3,far-7,z)],'#776344');
   for(const v of [near+4,far-7]){const q=P(o,...at(x+2,v,z));g.fillStyle='#45504a';g.fillRect(q.x|0,q.y|0,1,1);}
  }
  for(const y of [near-1,far+1]){
   for(let n=0;n<5;n++){const x=center-54+n*27,q=at(x,y);A.box(g,o,q[0],q[1],4,4,16,0,['#af9465','#69583e','#413d30']);}
   for(let n=0;n<12;n++){const x=center-54+n*9;A.line(g,o,[at(x,y,13-Math.sin(n/12*Math.PI)*3),at(x+9,y,13-Math.sin((n+1)/12*Math.PI)*3)],'#d2bc83');}
  }
 }
 function bake(room){
  const c=document.createElement('canvas');c.width=700;c.height=430;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const o={x:325,y:106},f=room.forest,autumn=f.biome==='autumn';
  const contour=[[22,78],[57,56],[144,62],[220,50],[307,59],[399,57],[473,67],[490,123],[482,196],[495,263],[477,322],[401,329],[328,322],[247,337],[163,324],[89,333],[27,316],[18,250],[25,173]];
  for(const [z,col]of [[-20,'#162e31'],[-15,'#293f3d'],[-8,'#3b5146'],[-3,'#52634b']])poly(g,o,contour.map(([x,y])=>[x,y,z]),col);
  poly(g,o,contour,autumn?'#625b3f':f.biome==='cave'?'#53645a':'#4b6249');
  // Broad painted clusters replace uniform speckled grass.
  for(let i=0;i<180;i++){
   const x=34+hash(i,room.gx+5)*445,y=67+hash(i,room.gy+11)*254,r=7+hash(i,4)*20,d=r*.55;
   poly(g,o,[[x-r,y],[x-r*.6,y-d],[x+r*.4,y-d*1.1],[x+r,y-d*.2],[x+r*.8,y+d],[x-r*.4,y+d*.8]],(autumn?['#776843','#6c6240','#7e744c','#56563b']:['#536e49','#59754b','#627c50','#435f45'])[i%4]);
  }
  for(let i=0;i<1200;i++){const x=32+hash(i,room.gx+11)*451,y=65+hash(i,room.gy+43)*260,q=P(o,x,y);g.fillStyle=['#7e935a','#3b5740','#8b9d67','#58734b'][i%4];g.fillRect(q.x|0,q.y|0,i%7===0?3:2,1);}
  // Authored paths bend between exits rather than making an orthogonal cross.
  for(const dir of Object.keys(room.doors)){
   const end=dir==='w'?[36,192]:dir==='e'?[480,192]:dir==='n'?[256,65]:[256,320];
   for(let n=0;n<30;n++){
    const u=n/29,v=Math.min(1,(n+1)/29),bend=Math.sin(u*Math.PI)*11,bend2=Math.sin(v*Math.PI)*11;
    const x=256+(end[0]-256)*u+(dir==='n'||dir==='s'?bend:0),y=192+(end[1]-192)*u+(dir==='w'||dir==='e'?bend:0),nx=256+(end[0]-256)*v+(dir==='n'||dir==='s'?bend2:0),ny=192+(end[1]-192)*v+(dir==='w'||dir==='e'?bend2:0),vertical=dir==='n'||dir==='s',r=14+hash(n,room.gx)*4;
    const rect=vertical?[[x-r,y],[x+r,y],[nx+r,ny],[nx-r,ny]]:[[x,y-r],[x,y+r],[nx,ny+r],[nx,ny-r]];
    poly(g,o,rect,n%3?'#7d7954':'#89825c');
    if(n%2===0){const px=x+(hash(n,18)-.5)*20,py=y+(hash(n,21)-.5)*18;poly(g,o,[[px-4,py-3],[px+3,py-4],[px+7,py],[px+3,py+4],[px-5,py+2]],n%4?'#9c9e7e':'#899279');A.line(g,o,[[px-3,py-3],[px+3,py-4]],'#b2b696');}
   }
  }
  if(['ruins','camp'].includes(f.biome)){
   for(let y=118;y<279;y+=22)for(let x=128;x<401;x+=25){if(hash(x,y)<.28)continue;const j=hash(x,y)*4;poly(g,o,[[x+1,y+j],[x+22,y+1],[x+23,y+19],[x+2,y+20]],hash(x,y)<.5?'#819183':'#697e74');A.line(g,o,[[x+2,y+j+1],[x+21,y+2]],'#a5ae94');if(hash(y,x)<.3)A.line(g,o,[[x+12,y+2],[x+8,y+8],[x+13,y+13]],'#435f55');}
   A.kit.wall(g,o,161,77,98,10,24,'n');A.kit.wall(g,o,426,86,10,29,18,'w');
  }
  if(f.water){channel(g,o,room,1,true);for(let i=0;i<55;i++){const axis=f.riverAxis==='x',u=(axis?77:43)+hash(i,9)*(axis?230:426),r=root.AuroraForest.river(room,u,1),side=i%2?1:-1,x=axis?r.center+side*(r.bed+4):u,y=axis?u:r.center+side*(r.bed+4);if(axis&&y>161&&y<223||!axis&&x>226&&x<287)continue;const q=P(o,x,y);g.fillStyle='#314e40';g.fillRect(q.x-3|0,q.y|0,7,3);poly(g,o,[[x-5,y],[x-2,y-5],[x+4,y-3],[x+6,y+2],[x+1,y+5]],i%3?'#849285':'#697d70');A.line(g,o,[[x-2,y-4],[x+3,y-3]],'#b0b79a');}}
  // Roots and moss spill over the front edge; no straight hanging water rectangle.
  for(let i=0;i<27;i++){const x=40+i*16,y=318+Math.sin(i*1.3)*5;A.line(g,o,[[x,y,0],[x+5,y+3,-6],[x+3,y+5,-13]],'#586648');const q=P(o,x,y);g.fillStyle='#849866';g.fillRect(q.x|0,q.y|0,3,2);}
  return{canvas:c,origin:o};
 }
 const backgrounds=new Map();
 let stream=null,streamGain=null;
 function ambience(room){
  const e=root.KalandraAudio?.engine;if(!e?.live)return;
  if(!stream){stream=e.noise(true);streamGain=e.gainNode(0);stream.connect(e.filter('lowpass',1100,.5)).connect(streamGain).connect(e.buses.amb);stream.start();addEventListener('pagehide',()=>{try{stream.stop()}catch{}streamGain.disconnect();},{once:true});}
  const water=room.forest.water||room.forest.biome==='cave',level=water?(.02+(room.forest.level??1)*(room.forest.biome==='falls'?.055:.025)):.009;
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

 }
 function floorFx(g,w,o,t,reduced){
  if(!w.room.forest)return;const moving=reduced?0:t;
  const room=w.room,f=room.forest,level=f.level??1;
  if(f.water){
   channel(g,o,room,level);const axis=f.riverAxis==='x';
   for(let i=0;i<50;i++){
    const u=(axis?75:40)+(i*19+moving*(20+level*18))%(axis?237:432),r=root.AuroraForest.river(room,u),across=(hash(i,4)-.5)*r.half*1.7,x=axis?r.center+across:u,y=axis?u:r.center+across;
    const q=P(o,x,y);g.fillStyle=i%5?'#78b4b0':'#c0ddd0';g.fillRect(q.x|0,q.y|0,2+i%3,1);
   }
   // Wet terraces, stones and a shallow residual stream remain after draining.
   if(level<.7)for(let i=0;i<40;i++){
    const u=(axis?84:49)+hash(i,6)*(axis?220:410),r=root.AuroraForest.river(room,u),offset=(i%2?1:-1)*(r.bed-9),x=axis?r.center+offset:u,y=axis?u:r.center+offset;
    const q=P(o,x,y);g.globalAlpha=Math.min(1,(.7-level)*3);poly(g,o,[[x-5,y-3],[x+3,y-4],[x+6,y+1],[x+2,y+5],[x-5,y+3]],i%3?'#9da390':'#7d9186');g.fillStyle='#c0c6a7';g.fillRect(q.x-2|0,q.y-2|0,3,1);
   }g.globalAlpha=1;bridge(g,o,room);
  }
  for(const [dir,locked]of Object.entries(room.exitLocks||{})){
   const d=dir==='n'?[256,76]:dir==='s'?[256,307]:dir==='w'?[44,192]:[468,192],q=P(o,...d);
   if(locked){
    g.save();g.globalAlpha=.7;for(let i=0;i<14;i++){const x=q.x-15+i*2,y=q.y-9+Math.sin(moving*2+i)*2;g.fillStyle=i%3?'#43808b':'#9ecdc7';g.fillRect(x|0,y|0,2,8+i%3);}g.restore();
   }else{for(let n=0;n<4;n++){const dx=dir==='e'?n*5:dir==='w'?-n*5:0,dy=dir==='s'?n*5:dir==='n'?-n*5:0;poly(g,o,[[d[0]+dx-8,d[1]+dy-5],[d[0]+dx+8,d[1]+dy-5],[d[0]+dx+8,d[1]+dy+4],[d[0]+dx-8,d[1]+dy+4]],n%2?'#899b8c':'#a7b19a');}root.AuroraLumen.glow(g,q.x,q.y,14,'#c7dca7',.13);}
  }
  for(const dir of Object.keys(room.doors))if(!room.exitLocks?.[dir]){
   const d=dir==='n'?[256,79]:dir==='s'?[256,303]:dir==='w'?[48,192]:[464,192],q=P(o,...d);
   if(dir==='n'||dir==='w')stamp(g,sprite('props',9),q,.52);else{g.fillStyle='#d0be83';g.fillRect(q.x-2|0,q.y-1|0,4,1);}
  }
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
 function enemy(g,e,q,w,reduced){return root.AuroraForestCreatures.enemy(g,e,q,w,reduced);}
 function portrait(g,type,size){return root.AuroraForestCreatures.portrait(g,type,size);}
 root.AuroraForestArt={load,bake,backdrop,prop,floorFx,enemy,projectile,portrait,types,stamp,sprite};
})(window);

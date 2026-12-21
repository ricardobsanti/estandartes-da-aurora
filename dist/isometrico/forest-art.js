/* Floresta: terreno orgânico, pontes transitáveis, cachoeiras e atlas original em pixel art. */
(function(root){
 'use strict';
 const M=root.AuroraRoomModel,A=root.AuroraRoomArt,poly=A.polygon,P=A.point;
 const types=['loboMusgo','javaliCasca','sapoRibeiro','vespaAmbar','tocoVivo','louvaOrquidea','guardiaoPonte','cervalAntigo'];
 const hash=(a,b=0)=>{const v=Math.sin(a*71.13+b*37.19)*43758.545;return v-Math.floor(v)};
 function sprite(sheet,index,time=0){return root.AuroraForestProps.sprite(index,time);}
 function load(){return Promise.all([root.AuroraForestProps.load(),root.AuroraForestCreatures.load()]);}
 function stamp(g,s,q,scale=1,flip=false){
  if(!s)return;g.save();g.translate(Math.round(q.x),Math.round(q.y));if(flip)g.scale(-1,1);g.imageSmoothingEnabled=false;
  g.drawImage(s.canvas,s.x,s.y,s.w,s.h,Math.round((s.x-s.anchor)*scale),Math.round((s.y-s.bottom)*scale),Math.round(s.w*scale),Math.round(s.h*scale));g.restore();
 }
 function prop(g,o,p,time){
  if(!p.kind.startsWith('forest'))return false;const q=P(o,p.x,p.y),i=p.variant??0,tree=p.kind==='forestTree';
  g.save();if(p.broken)g.globalAlpha=.4;
  if(tree){g.fillStyle='rgba(17,37,33,.24)';g.beginPath();g.ellipse(q.x+7,q.y+1,25,9,-.3,0,Math.PI*2);g.fill();}
  const scale=1;
  if(p.kind==='forestSluice'){sluice(g,o,p,time);g.restore();return true;}
  stamp(g,sprite('props',i,time),q,scale,!!p.flip);
  if(tree){const top=P(o,p.x,p.y,64);root.AuroraLumen.glow(g,top.x,top.y,31,'#75cbbf',.055);}
  if(p.kind==='forestLantern')root.AuroraLumen.glow(g,q.x+20,q.y-35,31,'#f6bf75',.22);
  if(p.kind==='forestFern'&&i===5)root.AuroraLumen.glow(g,q.x,q.y-16,14,'#86dad3',.11);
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
  const f=room.forest,axis=f.riverAxis==='x',lo=axis?M.B.y0:M.B.x0,hi=axis?M.B.y1:M.B.x1,step=6;
  const at=(u,v,z=0)=>axis?[v,u,z]:[u,v,z];
  for(const [width,color]of bed?[[1.32,'#253543'],[1.19,'#3f5358'],[1.06,'#748484'],[.96,'#526f71']]:[[1,'#193e54'],[.91,'#275f77'],[.7,'#347c92'],[.4,'#4c9ca7']]){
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
  const c=document.createElement('canvas');c.width=900;c.height=620;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const o={x:425,y:150},f=room.forest,autumn=f.biome==='autumn';
  const contour=room.boundary||root.AuroraForestLayout.outline(room),cx=256,cy=192;
  // Faceted rock, a tapered underside and dangling roots establish the edge against the void.
  for(let i=0;i<contour.length;i++){
   const p=contour[i],q=contour[(i+1)%contour.length],depth=35+hash(i,room.gx+7)*25,depth2=35+hash(i+1,room.gx+7)*25;
   poly(g,o,[[...p,0],[...q,0],[cx+(q[0]-cx)*.9,cy+(q[1]-cy)*.9,-depth2],[cx+(p[0]-cx)*.9,cy+(p[1]-cy)*.9,-depth]],['#15253b','#1d3044','#263e4d','#203145'][i%4]);
   for(const fz of [.25,.55])A.line(g,o,[[p[0]*.98+cx*.02,p[1]*.98+cy*.02,-depth*fz],[q[0]*.98+cx*.02,q[1]*.98+cy*.02,-depth2*fz]],fz<.3?'#405460':'#2e4056');
   if(i%4===0&&p[0]+p[1]>420){
    A.line(g,o,[[p[0],p[1],-4],[p[0]-3,p[1]+2,-24],[p[0]+2,p[1]+4,-depth-22]],'#4d4359');
    A.line(g,o,[[p[0],p[1],-12],[p[0]+8,p[1]+6,-31],[p[0]+12,p[1]+3,-44]],'#66516b');
    const a=P(o,p[0]+2,p[1]+4,-depth-18);g.fillStyle='#7fc6c7';g.fillRect(a.x|0,a.y|0,1,3);
   }
   if(i%5===0){const q=P(o,p[0]*.94+cx*.06,p[1]*.94+cy*.06,-20);g.fillStyle='#63aab8';g.fillRect(q.x|0,q.y|0,1,4);g.fillStyle='#b1d9d6';g.fillRect(q.x|0,q.y|0,1,1);}
  }
  g.save();poly(g,o,contour,autumn?'#484354':f.biome==='cave'?'#344451':'#344f4d');g.clip();
  // Native isometric textures replace the large flat polygon patches.
  for(let y=M.B.y0-48;y<M.B.y1+48;y+=48)for(let x=M.B.x0-48;x<M.B.x1+48;x+=48){
   const px=x+24,py=y+24,nearX=Math.abs(px-256)<38,nearY=Math.abs(py-192)<34,trail=(nearX&&(py<192?room.doors.n:room.doors.s))||(nearY&&(px<256?room.doors.w:room.doors.e));
   const ruins=['ruins','camp'].includes(f.biome)&&Math.abs(px-256)<130&&Math.abs(py-192)<86;
   const n=Math.floor(hash(x,room.gx+y)*4),index=ruins?8+n:trail?4+n:hash(x,y)>.85?12+n:n,im=root.AuroraForestProps.tile(index),q=P(o,px,py);
   if(im){g.save();g.globalAlpha=.88;g.drawImage(im,q.x-32,q.y-16);g.restore();}
  }
  for(let i=0;i<26;i++){
   const angle=i/26*Math.PI*2,r=.71+hash(i,room.gx+20)*.16,x=256+Math.cos(angle)*246*r,y=192+Math.sin(angle)*135*r;
   if(f.water&&root.AuroraForest.wet(room,x,y))continue;
   if(Object.keys(room.doors).some(d=>{const p=root.AuroraDungeon.DOOR[d];return Math.hypot(x-p.x,y-p.y)<50;}))continue;
   const q=P(o,x,y);stamp(g,root.AuroraForestProps.detail(i%4===0?3:0),q,1);
  }
  for(let i=0;i<9;i++){
   const a=i/9*Math.PI*2,x=256+Math.cos(a)*220,y=192+Math.sin(a)*124,dx=-Math.cos(a)*42,dy=-Math.sin(a)*25;
   A.line(g,o,[[x,y],[x+dx*.3,y+dy*.2],[x+dx*.5-5,y+dy*.65],[x+dx,y+dy]],'#243d42');
   A.line(g,o,[[x+1,y],[x+dx*.3+1,y+dy*.2],[x+dx*.5-4,y+dy*.65],[x+dx,y+dy]],'#647168');
   A.line(g,o,[[x+dx*.45,y+dy*.5],[x+dx*.6+9,y+dy*.8-4],[x+dx+10,y+dy-9]],'#3b4e48');
  }
  // Authored paths bend between exits rather than making an orthogonal cross.
  for(const dir of Object.keys(room.doors)){
   const end=dir==='w'?[M.B.x0,192]:dir==='e'?[M.B.x1,192]:dir==='n'?[256,M.B.y0]:[256,M.B.y1];
   for(let n=0;n<30;n++){
    const u=n/29,bend=Math.sin(u*Math.PI)*11;
    const x=256+(end[0]-256)*u+(dir==='n'||dir==='s'?bend:0),y=192+(end[1]-192)*u+(dir==='w'||dir==='e'?bend:0);
    if(n%5===2){g.save();g.globalAlpha=.6;A.kit.native(g,n%2?'moss':'split',P(o,x,y));g.restore();}
    if(n%2===0){const px=x+(hash(n,18)-.5)*20,py=y+(hash(n,21)-.5)*18;poly(g,o,[[px-4,py-3],[px+3,py-4],[px+7,py],[px+3,py+4],[px-5,py+2]],n%4?'#9da99b':'#7c938d');A.line(g,o,[[px-3,py-3],[px+3,py-4]],'#bcc6ae');}
   }
  }
  if(['ruins','camp'].includes(f.biome)){

   A.kit.wall(g,o,161,77,98,10,24,'n');A.kit.wall(g,o,426,86,10,29,18,'w');
  }
  if(f.water){channel(g,o,room,1,true);for(let i=0;i<55;i++){const axis=f.riverAxis==='x',u=(axis?M.B.y0:M.B.x0)+hash(i,9)*(axis?M.B.y1-M.B.y0:M.B.x1-M.B.x0),r=root.AuroraForest.river(room,u,1),side=i%2?1:-1,x=axis?r.center+side*(r.bed+4):u,y=axis?u:r.center+side*(r.bed+4);if(axis&&y>161&&y<223||!axis&&x>226&&x<287)continue;const q=P(o,x,y);g.fillStyle='#314e40';g.fillRect(q.x-3|0,q.y|0,7,3);poly(g,o,[[x-5,y],[x-2,y-5],[x+4,y-3],[x+6,y+2],[x+1,y+5]],i%3?'#849285':'#697d70');A.line(g,o,[[x-2,y-4],[x+3,y-3]],'#b0b79a');}}
  if(f.water)for(let i=0;i<18;i++){
   const axis=f.riverAxis==='x',lo=axis?M.B.y0:M.B.x0,span=axis?M.B.y1-M.B.y0:M.B.x1-M.B.x0,u=lo+16+hash(i,11)*(span-32),r=root.AuroraForest.river(room,u,1),across=r.center+(i%2?1:-1)*(r.bed+5),x=axis?across:u,y=axis?u:across;
   if(axis&&y>154&&y<230||!axis&&x>221&&x<290)continue;
   stamp(g,root.AuroraForestProps.detail(3),P(o,x,y),1);
  }
  g.restore();
  for(let i=0;i<contour.length;i++){
   const [x,y]=contour[i],[nx,ny]=contour[(i+1)%contour.length];
   A.line(g,o,[[x,y,.5],[nx,ny,.5]],i%4?'#7f9991':'#abc6b2');
   if(i%2===0){const q=P(o,x,y);g.fillStyle='#50776a';g.fillRect(q.x-1|0,q.y-2|0,3,3);g.fillStyle='#a0c2a5';g.fillRect(q.x|0,q.y-3|0,1,2);}
  }
  return{canvas:c,origin:o};
 }
 const backgrounds=new Map(),mist=[];
 let stream=null,streamGain=null;
 function ambience(room){
  const e=root.KalandraAudio?.engine;if(!e?.live)return;
  if(!stream){stream=e.noise(true);streamGain=e.gainNode(0);stream.connect(e.filter('lowpass',1100,.5)).connect(streamGain).connect(e.buses.amb);stream.start();addEventListener('pagehide',()=>{try{stream.stop()}catch{}streamGain.disconnect();},{once:true});}
  const water=room.forest.water||room.forest.biome==='cave',level=water?(.02+(room.forest.level??1)*(room.forest.biome==='falls'?.055:.025)):.009;
  if(streamGain.target!==level){streamGain.target=level;streamGain.gain.setTargetAtTime(level,e.ctx.currentTime,.65);}
 }
 function backdrop(g,view,o,t,room){
  ambience(room);const key=view.w+','+view.h;let c=backgrounds.get(key);
  if(!c){
   c=document.createElement('canvas');c.width=view.w;c.height=view.h;const b=c.getContext('2d');b.fillStyle='#080f21';b.fillRect(0,0,view.w,view.h);
   // Dithered nebula bands stay behind the island, never masquerading as floor.
   for(let y=0;y<view.h;y+=3)for(let x=0;x<view.w;x+=3){
    const k=Math.exp(-Math.pow((y-view.h*.3-Math.sin(x/view.w*5)*view.h*.16)/(view.h*.13),2))*.75+Math.exp(-Math.pow((y-view.h*.8+Math.sin(x/view.w*4)*view.h*.1)/(view.h*.09),2))*.45;
    if(hash(x,y)<k){b.fillStyle=['#101d33','#17253e','#202c48','#24364a'][Math.min(3,Math.floor(k*3))];b.fillRect(x,y,2,2);}
   }
   for(let i=0;i<150;i++){const x=hash(i,1)*view.w,y=hash(i,2)*view.h;b.fillStyle=['#314658','#53687a','#82a4ae'][i%3];b.fillRect(x|0,y|0,1,1);}
   // Sparse fragments at a different depth; no repeated wall of trees.
   for(const [i,[u,v,s]]of [[.08,.33,23],[.85,.22,30],[.12,.82,17],[.86,.83,21]].entries()){
    const x=u*view.w,y=v*view.h;
    b.fillStyle='#233447';b.beginPath();b.moveTo(x-s,y);b.lineTo(x-s*.6,y-6);b.lineTo(x+s*.4,y-9);b.lineTo(x+s,y);b.lineTo(x+s*.3,y+19);b.lineTo(x-s*.2,y+31);b.closePath();b.fill();
    b.fillStyle='#344e53';b.beginPath();b.moveTo(x-s,y);b.lineTo(x-s*.6,y-6);b.lineTo(x+s*.4,y-9);b.lineTo(x+s,y);b.lineTo(x,y+3);b.closePath();b.fill();
    root.AuroraLumen.line(b,x,y-5,x+2,y-20,'#3a4b62');root.AuroraLumen.line(b,x+2,y-17,x-7,y-24,'#3a4b62');root.AuroraLumen.line(b,x+2,y-13,x+12,y-22,'#3a4b62');
    b.fillStyle='#5a8191';b.fillRect(x-2|0,y-8|0,2,2);
   }
   backgrounds.set(key,c);
  }
  g.drawImage(c,0,0);
  // Layered mist belongs to the void. The opaque island is composited above it.
  for(let layer=0;layer<3;layer++){
   const y=view.h*(.4+layer*.2),drift=t*(layer+1)*1.8;
   for(let n=0;n<18;n++){
    const x=((n*39+drift)%(view.w+130))-65,py=y+Math.sin(n*.7+t*.09+layer)*13;
    if(!mist[layer]){const m=document.createElement('canvas');m.width=150;m.height=50;root.AuroraLumen.glow(m.getContext('2d'),75,25,45+layer*10,layer===1?'#7882ac':'#527f99',1,.25+layer*.035);mist[layer]=m;}
    g.save();g.globalAlpha=.04+layer*.012;g.drawImage(mist[layer],x-75|0,py-25|0);g.restore();
   }
  }
  // Short streaks cross the distant sky, with an idle interval between each meteor.
  if(t>0)for(let i=0;i<3;i++){
   const period=10+i*3,age=(t+i*4.7)%period;if(age>1.15)continue;
   const k=age/1.15,x=view.w*(.1+i*.27)+k*view.w*.36,y=view.h*(.08+i*.13)+k*view.h*.21;
   g.save();for(let n=0;n<19;n++){g.globalAlpha=(1-n/19)*Math.sin(k*Math.PI)*.8;g.fillStyle=n%2?'#8bbacb':'#b6b6e0';g.fillRect(x-n*2|0,y-n*.95|0,2,1);}g.globalAlpha=Math.sin(k*Math.PI);root.AuroraLumen.glint(g,x,y,'#dbf1e9');g.restore();
  }
  for(let i=0;i<12;i++){
   const x=hash(i,71)*view.w,y=hash(i,83)*view.h,a=.35+.25*Math.sin(t*.65+i*2);
   g.save();g.globalAlpha=a;root.AuroraLumen.glint(g,x,y,i%2?'#89c2d1':'#b9a3d3');g.restore();
  }
 }
 function outlet(room){
  const axis=room.forest.riverAxis==='x',end=axis?M.B.y1:M.B.x1,r=root.AuroraForest.river(room,end),points=[];
  for(let across=r.center-r.half;across<=r.center+r.half;across+=1.25){
   const u=root.AuroraForestLayout.shore(room,across,axis);if(Number.isFinite(u))points.push(axis?[across,u]:[u,across]);
  }return points;
 }
 function spill(g,o,room,t){
  if(!room.forest.water)return;const f=room.forest,points=outlet(room),length=75+(f.biome==='falls'?40:0);if(!points.length)return;
  const center=P(o,...points[Math.floor(points.length/2)]);root.AuroraLumen.glow(g,center.x,center.y+27,28,'#4a9fc0',.1);
  g.save();
  for(const [i,p]of points.entries()){
   const q=P(o,...p),drop=length*(.7+hash(i,4)*.3);
   for(let y=0;y<drop;y+=3){
    g.globalAlpha=(1-y/drop)**1.3*(i%3?.65:.9);const sway=Math.sin(t*1.4+y*.035+i)*Math.max(0,y-25)*.025,slide=(y+t*38+i*7)%17;
    g.fillStyle=slide<4?'#d0eeee':i%3?'#5faebf':'#86d8d6';g.fillRect(q.x+sway|0,q.y+y|0,1,3);
   }
   // Foam follows the same diagonal sill as the water and cliff.
   g.globalAlpha=.7;g.fillStyle=(i+Math.floor(t*8))%5?'#a8d9d5':'#e3f2df';g.fillRect(q.x|0,q.y|0,1,1);
  }
  for(let i=0;i<16;i++){
   const age=(t*.45+i*.113)%1,dx=(hash(i,3)-.5)*points.length*1.6,x=center.x+dx*age,y=center.y+length*.55+age*35;
   g.globalAlpha=(1-age)*.7;g.fillStyle=i%2?'#87d9d2':'#b2b7e4';g.fillRect(x|0,y|0,1,2);
  }g.restore();
 }
 let shade;
 function lighting(g,w,o,view,t){
  if(!shade||shade.width!==view.w||shade.height!==view.h){shade=document.createElement('canvas');shade.width=view.w;shade.height=view.h;}
  const s=shade.getContext('2d');s.clearRect(0,0,view.w,view.h);s.globalCompositeOperation='source-over';s.fillStyle='rgba(5,12,29,.23)';s.fillRect(0,0,view.w,view.h);s.globalCompositeOperation='destination-out';
  const lights=[{x:w.hero.x,y:w.hero.y,z:18,r:52,color:'#e9d8ac'},...w.room.props.filter(p=>p.kind==='forestLantern'||p.kind==='forestSluice'||p.kind==='forestSpring'||p.kind==='forestTotem').map(p=>({x:p.x,y:p.y,z:p.kind==='forestLantern'?31:18,r:p.kind==='forestLantern'?58:35,color:p.kind==='forestLantern'?'#f3bd78':'#86d6d3'}))];
  for(const p of lights){const q=P(o,p.x,p.y,p.z),v=s.createRadialGradient(q.x,q.y,3,q.x,q.y,p.r);v.addColorStop(0,'rgba(0,0,0,.95)');v.addColorStop(1,'rgba(0,0,0,0)');s.fillStyle=v;s.fillRect(q.x-p.r,q.y-p.r,p.r*2,p.r*2);}
  s.globalCompositeOperation='source-over';g.drawImage(shade,0,0);
  for(const p of lights.slice(1)){const q=P(o,p.x,p.y,p.z);root.AuroraLumen.glow(g,q.x,q.y,p.r*.7,p.color,.09+.01*Math.sin(t*2+p.x));}
  // Broken light shafts and sparse pollen give depth without hiding the combat area.
  g.save();g.globalAlpha=.035;poly(g,o,[[109,77,75],[126,77,75],[205,163,0],[174,176,0]],'#94c8cf');poly(g,o,[[340,74,105],[352,74,105],[414,185,0],[393,193,0]],'#b9acd9');g.restore();
  for(let i=0;i<w.room.boundary.length;i+=9){
   const [x,y]=w.room.boundary[i];if(x+y<400)continue;const q=P(o,x,y,-5);root.AuroraLumen.ivy(g,q.x,q.y,18+i%13,i,true);
  }
  spill(g,o,w.room,t);
 }
 function floorFx(g,w,o,t,reduced){
  if(!w.room.forest)return;const moving=reduced?0:t;
  const room=w.room,f=room.forest,level=f.level??1;
  if(['forestEntry','seedCircle','seasons','elder','spring'].includes(room.id)){const q=P(o,256,192);g.save();g.globalAlpha=.28;root.AuroraLumen.seal(g,q.x,q.y,32,.5,'#78b8b6','#aa9b83',5);g.restore();}
  if(f.water){
   g.save();A.floorPath(g,o);g.clip();channel(g,o,room,level);const axis=f.riverAxis==='x';
   for(let i=0;i<50;i++){
    const u=(axis?M.B.y0:M.B.x0)+(i*19+moving*(20+level*18))%(axis?M.B.y1-M.B.y0:M.B.x1-M.B.x0),r=root.AuroraForest.river(room,u),across=(hash(i,4)-.5)*r.half*1.7,x=axis?r.center+across:u,y=axis?u:r.center+across;
    const q=P(o,x,y);g.fillStyle=i%5?'#78b4b0':'#c0ddd0';g.fillRect(q.x|0,q.y|0,2+i%3,1);
   }
   // Wet terraces, stones and a shallow residual stream remain after draining.
   if(level<.7)for(let i=0;i<40;i++){
    const u=(axis?M.B.y0+8:M.B.x0+8)+hash(i,6)*(axis?M.B.y1-M.B.y0-16:M.B.x1-M.B.x0-16),r=root.AuroraForest.river(room,u),offset=(i%2?1:-1)*(r.bed-9),x=axis?r.center+offset:u,y=axis?u:r.center+offset;
    const q=P(o,x,y);g.globalAlpha=Math.min(1,(.7-level)*3);poly(g,o,[[x-5,y-3],[x+3,y-4],[x+6,y+1],[x+2,y+5],[x-5,y+3]],i%3?'#9da390':'#7d9186');g.fillStyle='#c0c6a7';g.fillRect(q.x-2|0,q.y-2|0,3,1);
   }g.globalAlpha=1;g.restore();bridge(g,o,room);
  }
  if(f.water){
   for(let i=0;i<9;i++){const axis=f.riverAxis==='x',u=(axis?M.B.y0:M.B.x0)+25+i*(axis?M.B.y1-M.B.y0-50:M.B.x1-M.B.x0-50)/8,r=root.AuroraForest.river(room,u),q=axis?P(o,r.center,u):P(o,u,r.center);root.AuroraLumen.glow(g,q.x,q.y,19,'#70c6ca',.035);}
  }
  for(const [dir,locked]of Object.entries(room.exitLocks||{})){
   const d=dir==='n'?[256,M.B.y0+4]:dir==='s'?[256,M.B.y1-4]:dir==='w'?[M.B.x0+4,192]:[M.B.x1-4,192],q=P(o,...d);
   if(locked){
    g.save();g.globalAlpha=.7;for(let i=0;i<14;i++){const x=q.x-15+i*2,y=q.y-9+Math.sin(moving*2+i)*2;g.fillStyle=i%3?'#43808b':'#9ecdc7';g.fillRect(x|0,y|0,2,8+i%3);}g.restore();
   }else{for(let n=0;n<4;n++){const dx=dir==='e'?n*5:dir==='w'?-n*5:0,dy=dir==='s'?n*5:dir==='n'?-n*5:0;poly(g,o,[[d[0]+dx-8,d[1]+dy-5],[d[0]+dx+8,d[1]+dy-5],[d[0]+dx+8,d[1]+dy+4],[d[0]+dx-8,d[1]+dy+4]],n%2?'#899b8c':'#a7b19a');}root.AuroraLumen.glow(g,q.x,q.y,14,'#c7dca7',.13);}
  }
  for(const dir of Object.keys(room.doors))if(!room.exitLocks?.[dir]){
   const d=dir==='n'?[256,M.B.y0+7]:dir==='s'?[256,M.B.y1-7]:dir==='w'?[M.B.x0+8,192]:[M.B.x1-8,192],q=P(o,...d);
   if(dir==='n'||dir==='w')stamp(g,sprite('props',9),q,1);else{g.fillStyle='#d0be83';g.fillRect(q.x-2|0,q.y-1|0,4,1);}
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
 root.AuroraForestArt={load,bake,backdrop,prop,floorFx,lighting,outlet,enemy,projectile,portrait,types,stamp,sprite};
})(window);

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
  if(p.kind==='forestDoorFrame'){exitArch(g,o,p.dir);g.restore();return true;}
  if(p.kind==='forestLandmark'){const art=root.AuroraForestProps.landmark(i,time);stamp(g,art,q);if(i===0&&art)campfire(g,q,art,time);if([1,11,15].includes(i))root.AuroraLumen.glow(g,q.x,q.y-24,24,i===11?'#75d5cc':'#e5b26e',.12);g.restore();return true;}
  if(p.kind==='forestSpring'||p.kind==='forestWaterfall'||p.kind==='forestSource'){spring(g,o,p,time);g.restore();return true;}
  if(p.kind==='forestSluice'){sluice(g,o,p,time);g.restore();return true;}
  stamp(g,sprite('props',i,time),q,scale,!!p.flip);
  if(tree){const top=P(o,p.x,p.y,64);root.AuroraLumen.glow(g,top.x,top.y,31,'#75cbbf',.055);}
  if(p.kind==='forestLantern')root.AuroraLumen.glow(g,q.x+20,q.y-35,31,'#f6bf75',.22);
  if(p.kind==='forestFern'&&i===5)root.AuroraLumen.glow(g,q.x,q.y-16,14,'#86dad3',.11);
  if(p.kind==='forestTotem'){
   const col=['#c9ac65','#7adbdc','#a5dc79'][p.symbol],y=q.y-22;g.fillStyle=p.lit?'#fff2b3':col;for(let n=0;n<=p.symbol;n++)g.fillRect(q.x-5+n*4,y,2,3);
   if(p.lit)root.AuroraLumen.glow(g,q.x,y,16,col,.3);
  }
  g.restore();return true;
 }
 function campfire(g,q,s,t){
  const x=Math.round(q.x+97-s.anchor),y=Math.round(q.y+73-s.bottom),step=Math.floor(t*9);
  g.save();root.AuroraLumen.glow(g,x,y-3,22,'#eba85f',.14);
  for(let n=0;n<5;n++){const h=3+(step+n*3)%5;g.fillStyle=n%2?'#e29a51':'#c76b3c';g.fillRect(x-4+n*2,y-h,2,h);}g.fillStyle='#f2d490';g.fillRect(x-1,y-4,3,3);
  for(let n=0;n<3;n++){const age=(t*.35+n*.33)%1;g.save();g.globalAlpha*=.18*(1-age);g.fillStyle='#b3b7af';g.fillRect(x+Math.round(Math.sin(age*6)*3),Math.round(y-10-age*16),2,2);g.restore();}g.restore();
 }
 function springGeometry(p){
  const s=root.AuroraForestProps.landmark(p.kind==='forestSpring'?2:10);if(!s)return null;
  // Coordinates belong to the painted mouth and receiving bowl in the native atlas.
  const mouth=p.kind==='forestSpring'?[64,43]:[64,44],basin=[64,70];
  return{sprite:s,mouth:{x:mouth[0]-s.anchor,y:mouth[1]-s.bottom},basin:{x:basin[0]-s.anchor,y:basin[1]-s.bottom}};
 }
 function spring(g,o,p,t){
  const q=P(o,p.x,p.y),geo=springGeometry(p);if(!geo)return;stamp(g,geo.sprite,q);
  const from={x:q.x+geo.mouth.x,y:q.y+geo.mouth.y},to={x:q.x+geo.basin.x,y:q.y+geo.basin.y},h=to.y-from.y;
  g.save();const level=p.kind==='forestSpring'?1:(root.auroraDungeon?.world?.room.forest.level??1),width=level>.5?3:1;
  g.globalAlpha*=.8;g.fillStyle='#377e8c';g.fillRect(Math.round(from.x-width/2),Math.round(from.y),width,Math.round(h));
  for(let i=0;i<6;i++){const progress=(t*29+i*7)%h;g.fillStyle=i%2?'#a8dcd2':'#66b8bd';g.fillRect(Math.round(from.x)+(i%2),Math.round(from.y+progress),1,Math.min(3,Math.ceil(h-progress)));}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*2;g.fillStyle=i%2?'#78bfc1':'#d0e6d5';g.fillRect(Math.round(to.x+Math.cos(a)*6),Math.round(to.y+Math.sin(a)*2),2,1);}
  const room=root.auroraDungeon?.world?.room;if(room&&hasBrook(room)&&['forestSpring','forestSource'].includes(p.kind)){g.fillStyle='#5b9fa5';g.fillRect(Math.round(to.x),Math.round(to.y+2),2,Math.max(1,Math.round(q.y-to.y-1)));}
  g.restore();
 }
 const shadowBank=new Map();
 function groundShadows(g,w,o,t){
  g.save();A.floorPath(g,o);g.clip();
  for(const p of w.room.props){
   if(p.broken||p.kind==='forestFern'||p.kind==='forestDoorFrame')continue;const q=P(o,p.x,p.y),tree=p.kind==='forestTree',radius=tree?17:Math.max(5,p.r||7);
   g.save();g.translate(q.x,q.y);g.scale(1,.45);const gradient=g.createRadialGradient(0,0,1,0,0,radius*1.5);gradient.addColorStop(0,'rgba(4,13,24,.65)');gradient.addColorStop(1,'rgba(4,13,24,0)');g.fillStyle=gradient;g.fillRect(-radius*1.5,-radius*1.5,radius*3,radius*3);g.restore();
   if(tree){
    const variant=p.variant??0,s=sprite('props',variant,0);if(!s)continue;let shadow=shadowBank.get(variant);
    if(!shadow){shadow=document.createElement('canvas');shadow.width=s.canvas.width;shadow.height=s.canvas.height;const z=shadow.getContext('2d');z.drawImage(s.canvas,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#07162c';z.fillRect(0,0,shadow.width,shadow.height);shadowBank.set(variant,shadow);}
    g.save();g.globalAlpha=.3;g.translate(q.x,q.y);g.transform(.85,.16,-.63,-.29,0,0);g.drawImage(shadow,-s.anchor,-s.bottom);g.restore();
    // Canopy penumbra is broken into overlapping lobes, rather than a straight wedge.
    g.save();g.fillStyle='rgba(8,22,35,.10)';for(let n=0;n<5;n++){g.beginPath();g.ellipse(Math.round(q.x+18+Math.cos(n*1.7)*16),Math.round(q.y+13+Math.sin(n*1.7)*6),17,7,0,0,Math.PI*2);g.fill();}g.restore();
   }else{
    const height=Math.min(36,p.height||14);g.save();g.fillStyle='rgba(7,20,32,.24)';poly(g,o,[[p.x-radius,p.y],[p.x+radius,p.y],[p.x+radius+height*.6,p.y+height*.3],[p.x-radius+height*.6,p.y+height*.3]],'rgba(7,20,32,.24)');g.restore();
   }
  }g.restore();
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
  const style=room.forest.design?.bridge||'rope';
  if(style==='stone'){
   poly(g,o,[at(center-59,near-4),at(center+59,near-4),at(center+59,far+5),at(center-59,far+5)],'#223c43');
   for(let n=0;n<12;n++)for(let row=0;row<3;row++){
    const x=center-57+n*9.5,y=near+row*15,z=4+Math.sin(n/11*Math.PI)*2,chip=hash(n,row)*2;
    poly(g,o,[at(x+chip,y,z),at(x+9,y+1,z),at(x+9,y+14,z),at(x,y+13,z)],[ '#82948a','#9aa493','#718b83'][(n+row)%3],'#3c555b');
    A.line(g,o,[at(x+2,y+2,z+.5),at(x+7,y+2,z+.5)],'#b3bba0');
    if((n+row)%4===0)A.line(g,o,[at(x+5,y+4,z+.5),at(x+3,y+8,z+.5),at(x+6,y+12,z+.5)],'#506c64');
   }
   for(const y of [near-3,far+4])for(let n=0;n<6;n++){const x=center-53+n*21,p=at(x,y);A.box(g,o,p[0],p[1],axis?17:7,axis?7:17,6+n%2*3,4,['#98a58a','#667f74','#3c555d']);}
   return;
  }
  // Individually shaded planks, broken tips, grain, rope rails and contact shadows.
  poly(g,o,[at(center-57,near-2),at(center+57,near-2),at(center+57,far+7),at(center-57,far+7)],'#263e38');
  for(let n=0;n<18;n++){const x=center-56+n*6,len=40+hash(n,room.gx)*5,z=4+Math.sin(n/17*Math.PI)*2;
   poly(g,o,[at(x,near,z),at(x+5,near,z),at(x+5,near+len,z),at(x,near+len,z)],(style==='root'?['#647950','#809163','#536d55']:['#947750','#b29663','#a78b5c'])[n%3]);
   A.line(g,o,[at(x+1,near+2,z),at(x+1,near+11+hash(n,2)*22,z)],'#d0b580');
   A.line(g,o,[at(x+3,near+14,z),at(x+3,far-7,z)],'#776344');
   for(const v of [near+4,far-7]){const q=P(o,...at(x+2,v,z));g.fillStyle='#45504a';g.fillRect(q.x|0,q.y|0,1,1);}
  }
  if(style==='root'){
   for(const y of [near-1,far+1])for(let n=0;n<27;n++){const x=center-57+n*4,a=at(x,y+Math.sin(n*.8)*3,8+Math.sin(n*.4)*3),b=at(x+5,y+Math.sin((n+1)*.8)*3,8+Math.sin((n+1)*.4)*3);A.line(g,o,[a,b],n%3?'#81986b':'#b1b98b');const q=P(o,...a);g.fillStyle='#92ad83';if(n%3===0)g.fillRect(q.x,q.y-2,2,2);}
  }
  for(const y of [near-1,far+1]){
   for(let n=0;n<5;n++){const x=center-54+n*27,q=at(x,y);A.box(g,o,q[0],q[1],4,4,16,0,['#af9465','#69583e','#413d30']);}
   for(let n=0;n<12;n++){const x=center-54+n*9;A.line(g,o,[at(x,y,13-Math.sin(n/12*Math.PI)*3),at(x+9,y,13-Math.sin((n+1)/12*Math.PI)*3)],'#d2bc83');}
  }
 }
 function composition(g,o,room){
  const d=room.forest.design;if(!d)return;const mode=d.ground;
  const ceremonial=['circle','seasons','crown','vault','moon'].includes(mode),ruins=['ruins','gate','arena','cistern','terrace'].includes(mode);
  if(ceremonial){
   for(let n=0;n<36;n++){if((n+room.gx)%7===0)continue;const a=n/36*Math.PI*2,b=(n+.8)/36*Math.PI*2,r=mode==='crown'?96:80;
    poly(g,o,[[256+Math.cos(a)*r,192+Math.sin(a)*r*.7],[256+Math.cos(b)*r,192+Math.sin(b)*r*.7],[256+Math.cos(b)*(r-10),192+Math.sin(b)*(r-10)*.7],[256+Math.cos(a)*(r-10),192+Math.sin(a)*(r-10)*.7]],n%3?'#667c79':'#99a492','#40575c');
   }
  }
  if(ruins){for(let y=98;y<296;y+=24)for(let x=129;x<408;x+=27){if(hash(x,y+room.gx)<.45)continue;const q=P(o,x+(y%48?9:0),y);g.save();g.globalAlpha=.48;A.kit.native(g,(x+y)%2?'crack':'moss2',q);g.restore();}}
  const autumn=['hollow','thorns','seasons','vault'].includes(mode),flowers=['arrival','grove','spring','moon'].includes(mode);
  for(let n=0;n<80;n++){
   const side=n%2?1:-1,angle=n*2.4+room.gx*.7,x=256+Math.cos(angle)*(130+hash(n,3)*100),y=192+Math.sin(angle)*(85+hash(n,7)*39);
   if(room.forest.water&&root.AuroraForest.wet(room,x,y))continue;
   const q=P(o,x,y);g.fillStyle=autumn?['#9a8165','#ae966e','#665e56'][n%3]:flowers?['#a3b8a1','#748f86','#ad9ba9'][n%3]:['#567a70','#718f73','#3f635f'][n%3];g.fillRect(q.x,q.y,n%3?2:3,1);if(n%5===0)g.fillRect(q.x+side,q.y-1,1,1);
  }
  if(['maze','roots','thorns','hollow'].includes(mode))for(let i=0;i<5;i++){
   const x=92+i*80,y=i%2?287:99;A.line(g,o,[[x,y],[x+15,y-4],[x+34,y+5],[x+52,y+2]],'#2b4549');A.line(g,o,[[x,y-1],[x+15,y-5],[x+34,y+4],[x+52,y+1]],'#7f8c70');
  }
 }
 function forestWalls(g,o,room){
  const B=M.B;
  for(const side of ['n','w']){
   const north=side==='n',lo=north?B.x0:B.y0,hi=north?B.x1:B.y1,center=north?256:192,door=room.doors[side],spans=door?[[lo,center-29],[center+29,hi]]:[[lo,hi]];
   for(const [start,end]of spans)for(let u=start;u<end;u+=24){
    const size=Math.min(24,end-u),v=u+size/2,near=door&&Math.abs(v-center)<65,h=near?57:52+Math.floor(hash(v,room.gx+room.gy)*4)*5;
    A.kit.wall(g,o,north?v:B.x0-4,north?B.y0-4:v,north?size:8,north?8:size,h,side);
    if(Math.floor(u/24)%2===0){const q=north?P(o,v,B.y0+1,h-4):P(o,B.x0+1,v,h-4);root.AuroraLumen.ivy(g,q.x,q.y,22+Math.floor(hash(u,3)*17),Math.floor(u),true);}
    if(Math.floor(u/24)%3===0){const at=(z)=>north?[v,B.y0+1,z]:[B.x0+1,v,z];A.line(g,o,[at(h-10),at(h-19),[...at(h-25).slice(0,2),h-25]],'#2a4550');}
   }
  }
  // Buttresses and roots join the two walls; their bases stay outside combat space.
  for(const [x,y]of [[B.x0,B.y0],[B.x1-4,B.y0],[B.x0,B.y1-5]]){
   A.box(g,o,x,y,14,14,62,0,['#8a9c8c','#55756f','#344e5c']);A.box(g,o,x,y,19,19,4,62,['#9eac96','#6f8880','#425f69']);const q=P(o,x,y+8,52);root.AuroraLumen.ivy(g,q.x,q.y,42,Math.floor(x+y),true);
  }
 }
 function bake(room){
  const c=document.createElement('canvas');c.width=900;c.height=620;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const o={x:425,y:150},f=room.forest,autumn=f.biome==='autumn';
  const contour=room.boundary||root.AuroraForestLayout.outline(room),cx=256,cy=192;
  // Rectangular soil shelf with vertical strata: the walkable edge never tapers inward.
  for(let i=0;i<contour.length;i++){
   const p=contour[i],q=contour[(i+1)%contour.length],front=i>=16&&i<48,depth=42+(i%5===0?3:0);
   poly(g,o,[[...p,0],[...q,0],[q[0],q[1],-depth],[p[0],p[1],-depth]],front?(i<32?'#293c4b':'#203443'):'#1c2d40');
   for(const [z,color]of [[-4,'#536659'],[-9,'#344d4e'],[-23,'#485962'],[-36,'#2b4050']]){
    A.line(g,o,[[p[0],p[1],z],[q[0],q[1],z+(i%3-1)]],color);
   }
   const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;
   if(front){A.line(g,o,[[mx,my,-10],[mx+2,my,-19],[mx-2,my,-30]],'#152d3d');if(i%3===0){A.line(g,o,[[mx,my,-4],[mx+3,my+2,-29],[mx-1,my+4,-54]],'#5b4b61');const a=P(o,mx,my,-12);root.AuroraLumen.ivy(g,a.x,a.y,22,i,true);}}
  }
  g.save();poly(g,o,contour,autumn?'#484354':f.biome==='cave'?'#344451':'#344f4d');g.clip();
  // Native isometric textures replace the large flat polygon patches.
  for(let y=M.B.y0-48;y<M.B.y1+48;y+=48)for(let x=M.B.x0-48;x<M.B.x1+48;x+=48){
   const px=x+24,py=y+24,nearX=Math.abs(px-256)<38,nearY=Math.abs(py-192)<34,trail=(nearX&&(py<192?room.doors.n:room.doors.s))||(nearY&&(px<256?room.doors.w:room.doors.e));
   const ruins=['ruins','camp'].includes(f.biome)&&Math.abs(px-256)<130&&Math.abs(py-192)<86;
   const n=Math.floor(hash(x,room.gx+y)*4),ground=f.design?.ground,weathered=['hollow','thorns','vault','landing','camp'].includes(ground)&&hash(x,y+room.gy)>.52,index=ruins?8+n:trail||weathered?4+n:hash(x,y)>.85?12+n:n,im=root.AuroraForestProps.tile(index),q=P(o,px,py);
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
  composition(g,o,room);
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
  forestWalls(g,o,room);
  return{canvas:c,origin:o};
 }
 const backgrounds=new Map(),mist=[];
 let stream=null,streamGain=null;
 function ambience(room){
  const e=root.KalandraAudio?.engine;if(!e?.live)return;
  if(!stream){stream=e.noise(true);streamGain=e.gainNode(0);stream.connect(e.filter('lowpass',1100,.5)).connect(streamGain).connect(e.buses.amb);stream.start();addEventListener('pagehide',()=>{try{stream.stop()}catch{}streamGain.disconnect();},{once:true});}
  const water=room.forest.water||room.forest.biome==='cave'||room.props.some(p=>['forestSpring','forestWaterfall','forestSource'].includes(p.kind)),level=water?(.02+(room.forest.level??1)*(room.forest.biome==='falls'?.055:.025)):.009;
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
   backgrounds.set(key,c);
  }
  g.drawImage(c,0,0);
  fragments(g,view,t);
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
 // Distant islands are cached pixel silhouettes with strata, roots and small cascades.
 const fragmentsSpec=[[.07,.29],[.89,.20],[.08,.84],[.91,.84]];
 function fragmentOffset(i,t){return Math.round(Math.sin(t*.48+i*1.7)*(3+i%2));}
 function fragments(g,view,t){
  fragmentsSpec.forEach(([u,v],i)=>{const im=root.AuroraForestProps.island(i);if(!im)return;const x=Math.round(u*view.w-64),y=Math.round(v*view.h-28)+fragmentOffset(i,t);g.save();g.globalAlpha=.62;g.drawImage(im,x,y);
   if(i===1||i===3){for(let n=0;n<2;n++){const age=(t*.3+n*.49)%1;g.globalAlpha=.5*(1-age);g.fillStyle='#81b8be';g.fillRect(x+101+n,y+51+Math.round(age*27),1,3);}}g.restore();});
 }
 // A small architectural arch built in the doorway's actual plane, never skewed by a sprite.
 function exitArch(g,o,dir){
  const north=dir==='n'||dir==='s',x=north?256:dir==='w'?M.B.x0+2:M.B.x1-10,y=north?(dir==='n'?M.B.y0+2:M.B.y1-10):192;
  const at=(u,v,z)=>north?[x+u,y+v,z]:[x+v,y+u,z],point=(u,v,z)=>P(o,...at(u,v,z));
  if(dir==='e'||dir==='s'){
   for(const side of [-1,1]){const p=at(side*23,0,0);A.box(g,o,p[0],p[1],12,12,15+side*2,0,['#8c9d8a','#5e7973','#3b535d']);const q=point(side*23,6,11);root.AuroraLumen.ivy(g,q.x,q.y,12,side+3,true);}
   for(let n=0;n<3;n++){const a=at(0,-n*8,0);A.box(g,o,a[0],a[1],north?34:8,north?8:34,2,0,['#94a48e','#657e75','#415b60']);}return;
  }
  for(const side of [-1,1])for(let n=0;n<4;n++){
   const p=at(side*23,0,0);A.box(g,o,p[0],p[1],north?11:12,north?12:11,9,n*10,['#8b9d8d','#647976','#394f5a']);
   const q=point(side*23,6,n*10+6);g.fillStyle=n%2?'#8b9c84':'#4d6c59';g.fillRect(q.x-2,q.y,4,2);g.fillStyle='#bbbea1';g.fillRect(q.x-2,q.y-4,2,1);g.fillStyle='#455c5c';g.fillRect(q.x+1,q.y-2,2,1);
  }
  for(let i=0;i<9;i++){
   const a=i/9*Math.PI,b=(i+1)/9*Math.PI,front=[at(Math.cos(a)*28,6,36+Math.sin(a)*19),at(Math.cos(b)*28,6,36+Math.sin(b)*19),at(Math.cos(b)*17,6,36+Math.sin(b)*9),at(Math.cos(a)*17,6,36+Math.sin(a)*9)];
   poly(g,o,front,i%2?'#83958a':'#72877e','#344c56');
   g.save();poly(g,o,front,'rgba(0,0,0,0)');g.clip();const mid=point(Math.cos((a+b)/2)*23,6,36+Math.sin((a+b)/2)*14);for(let n=0;n<8;n++){g.fillStyle=n%3?'#a2ad92':'#4d6964';g.fillRect(mid.x-5+Math.floor(hash(i,n)*10),mid.y-5+Math.floor(hash(n,i)*10),n%2?1:2,1);}g.restore();
   poly(g,o,[at(Math.cos(a)*28,-6,36+Math.sin(a)*19),at(Math.cos(b)*28,-6,36+Math.sin(b)*19),front[1],front[0]],'#a0ad95','#4c6665');
  }
  const q=point(0,6,51);g.fillStyle='#b1c4a6';g.fillRect(q.x-2,q.y-2,4,3);const ivy=point(-25,7,35);root.AuroraLumen.ivy(g,ivy.x,ivy.y,17,4,true);
 }
 // Decorative water is separate from the sluice simulation and never changes collision.
 function waterDetails(room){
  const seed=[...room.id].reduce((a,c)=>a+c.charCodeAt(0),0),pools=[];
  for(let i=0;i<4;i++){
   const x=100+hash(seed,i)*310,y=99+hash(i,seed)*175;
   if(room.forest.water&&root.AuroraForest.wet(room,x,y))continue;
   if(Math.abs(x-256)<44||Math.abs(y-192)<32||room.props.some(p=>Math.hypot(p.x-x,p.y-y)<29))continue;
   pools.push({x,y,r:11+hash(i,3)*9,seed:seed+i});
  }
  if(room.id==='moonPool')pools.push({x:354,y:159,r:34,seed:91});
  return pools;
 }
 function puddles(g,o,room,t){
  g.save();A.floorPath(g,o);g.clip();
  for(const p of waterDetails(room)){
   const ring=(r,z=0)=>Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,edge=1+Math.sin(i*2.7+p.seed)*.15;return[p.x+Math.cos(a)*r*edge,p.y+Math.sin(a)*r*.72*edge,z]});
   poly(g,o,ring(p.r+3),'#405b53');poly(g,o,ring(p.r+1),'#1d383e');poly(g,o,ring(p.r),'#294e59');poly(g,o,ring(p.r*.72),'#37646a');
   const q=P(o,p.x,p.y),k=(t*.36+p.seed*.13)%1;
   g.save();g.globalAlpha=(1-k)*.4;for(let i=0;i<14;i++){const a=i/14*Math.PI*2,v=P(o,p.x+Math.cos(a)*p.r*k*.8,p.y+Math.sin(a)*p.r*k*.5);g.fillStyle='#94c8bc';g.fillRect(v.x,v.y,1,1);}g.restore();
   g.fillStyle='#78a69c';g.fillRect(q.x-6,q.y-2,5,1);g.fillStyle='#7f9367';for(let i=0;i<3;i++)g.fillRect(q.x+4+i*3,q.y+i%2,2,1);
  }
  // Shallow rivulets meander through selected previously dry rooms.
  if(hasBrook(room)){
   const points=brookPoints(room);
   for(const [width,color]of [[8,'#314b47'],[5,'#244c5d'],[3,'#5a9093']])for(let n=0;n<points.length-1;n++){const a=points[n],b=points[n+1];poly(g,o,[[a[0]-width,a[1]],[b[0]-width,b[1]],[b[0]+width,b[1]],[a[0]+width,a[1]]],color);}
   for(let n=0;n<9;n++){const u=(n*5+t*2)%49,j=Math.floor(u),k=u-j,x=points[j][0]*(1-k)+points[j+1][0]*k,y=points[j][1]*(1-k)+points[j+1][1]*k,q=P(o,x,y);g.fillStyle='#a1c7bc';g.fillRect(q.x,q.y,3,1);}
  }
  g.restore();
 }
 function hasBrook(room){return ['spring','hollow','highCanopy','lanternCamp'].includes(room.id)&&room.props.some(p=>['forestSpring','forestSource'].includes(p.kind));}
 function brookPoints(room){
  const source=room.props.find(p=>['forestSpring','forestSource'].includes(p.kind));if(!source)return [];
  const sway=n=>(Math.sin(n*.2+room.gx)-Math.sin(room.gx))*11,endX=source.x+sway(49),end=root.AuroraForestLayout.shore(room,endX,true);
  return Array.from({length:50},(_,n)=>[source.x+sway(n),source.y+(end-source.y)*n/49]);
 }
 function drips(g,o,room,t){
  if(hasBrook(room)){const end=brookPoints(room).at(-1);for(let n=-4;n<=4;n++){const x=end[0]+n,y=root.AuroraForestLayout.shore(room,x,true),q=P(o,x,y);for(let k=0;k<42;k+=3){g.save();g.globalAlpha=(1-k/45)*.6;g.fillStyle=(k+t*31+n*2)%13<4?'#b8e5d7':'#579eae';g.fillRect(q.x,q.y+k,1,3);g.restore();}}}
  for(let i=1;i<room.boundary.length;i+=3){const p=room.boundary[i];if(p[0]+p[1]<430)continue;const q=P(o,...p),age=(t*.32+i*.137)%1,fall=age*age*85;
   g.save();g.globalAlpha=(1-age)*.65;g.fillStyle=i%2?'#8bc6c7':'#629da9';g.fillRect(q.x,Math.round(q.y+2+fall),1,age>.4?3:2);g.restore();
   if(age<.2){g.fillStyle='#8fbdab';g.fillRect(q.x-1,q.y,2,1);}
  }
 }
 function outlet(room){
  const axis=room.forest.riverAxis==='x',end=axis?M.B.y1:M.B.x1,r=root.AuroraForest.river(room,end),points=[];
  for(let across=r.center-r.half;across<=r.center+r.half;across+=1.25){
   const u=root.AuroraForestLayout.shore(room,across,axis);if(Number.isFinite(u))points.push(axis?[across,u]:[u,across]);
  }return points;
 }
 function spill(g,o,room,t){
  if(!room.forest.water)return;const f=room.forest,points=outlet(room),style=f.design?.fall||'ribbon',length=style==='veil'?132:style==='threads'?95:75+(f.biome==='falls'?40:0);if(!points.length)return;
  const center=P(o,...points[Math.floor(points.length/2)]);root.AuroraLumen.glow(g,center.x,center.y+27,28,'#4a9fc0',.1);
  g.save();
  for(const [i,p]of points.entries()){
   const q=P(o,...p),drop=length*(style==='split'?(.5+.5*Math.sin(i/points.length*Math.PI*3)**2):.7+hash(i,4)*.3);
   for(let y=0;y<drop;y+=3){
    g.globalAlpha=(1-y/drop)**1.3*(style==='threads'?(i%3===0?.85:.22):style==='veil'?.45:i%3?.65:.9);const sway=Math.sin(t*1.4+y*.035+i)*Math.max(0,y-25)*.025,slide=(y+t*38+i*7)%17;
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
  const lights=[{x:w.hero.x,y:w.hero.y,z:18,r:52,color:'#e9d8ac'},...w.room.props.filter(p=>p.kind==='forestLantern'||p.kind==='forestSluice'||p.kind==='forestSpring'||p.kind==='forestSource'||p.kind==='forestTotem'||p.kind==='forestLandmark'&&[1,11,15].includes(p.variant)).map(p=>({x:p.x,y:p.y,z:p.kind==='forestLantern'?31:18,r:p.kind==='forestLantern'?58:35,color:p.kind==='forestLantern'?'#f3bd78':'#86d6d3'}))];
  for(const p of lights){const q=P(o,p.x,p.y,p.z),v=s.createRadialGradient(q.x,q.y,3,q.x,q.y,p.r);v.addColorStop(0,'rgba(0,0,0,.95)');v.addColorStop(1,'rgba(0,0,0,0)');s.fillStyle=v;s.fillRect(q.x-p.r,q.y-p.r,p.r*2,p.r*2);}
  s.globalCompositeOperation='source-over';g.drawImage(shade,0,0);
  for(const p of lights.slice(1)){const q=P(o,p.x,p.y,p.z);root.AuroraLumen.glow(g,q.x,q.y,p.r*.7,p.color,.09+.01*Math.sin(t*2+p.x));}
  // Broken light shafts and sparse pollen give depth without hiding the combat area.
  g.save();g.globalAlpha=.035;poly(g,o,[[109,77,75],[126,77,75],[205,163,0],[174,176,0]],'#94c8cf');poly(g,o,[[340,74,105],[352,74,105],[414,185,0],[393,193,0]],'#b9acd9');g.restore();
  for(let i=0;i<w.room.boundary.length;i+=9){
   const [x,y]=w.room.boundary[i];if(x+y<400)continue;const q=P(o,x,y,-5);root.AuroraLumen.ivy(g,q.x,q.y,18+i%13,i,true);
  }
  spill(g,o,w.room,t);
  drips(g,o,w.room,t);
 }
 function floorFx(g,w,o,t,reduced){
  if(!w.room.forest)return;const moving=reduced?0:t;
  const room=w.room,f=room.forest,level=f.level??1;
  puddles(g,o,room,moving);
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
   g.fillStyle='#b3b88c';g.fillRect(q.x-2|0,q.y-1|0,4,1);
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
 root.AuroraForestArt={load,bake,backdrop,prop,floorFx,lighting,outlet,enemy,projectile,portrait,types,stamp,sprite,groundShadows,forestWalls,springGeometry,brookPoints,fragmentOffset,waterDetails,exitArch};
})(window);

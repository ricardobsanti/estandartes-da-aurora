/* Água contínua em coordenadas do rio; espuma e áudio compartilham a mesma geometria. */
(function(root){
 'use strict';
 const hash=(x,y=0)=>{const n=Math.sin(x*71.13+y*37.19)*43758.545;return n-Math.floor(n)},rocksCache=new WeakMap();
 function range(room){const b=root.AuroraForestLayout.bounds,axis=room.forest.riverAxis==='x';return{axis,lo:axis?b.y0:b.x0,hi:axis?b.y1:b.x1};}
 function sample(room,u,fraction=0,level=room.forest.level??1){const r=root.AuroraForest.river(room,u,level),axis=room.forest.riverAxis==='x',v=r.center+r.half*fraction;return axis?{x:v,y:u}:{x:u,y:v};}
 function rocks(room){
  if(rocksCache.has(room))return rocksCache.get(room);const {lo,hi,axis}=range(room),list=[];
  for(let i=0;i<5;i++){const u=lo+28+(hi-lo-56)*(i+.3)/5;if(Math.abs(u-(axis?192:256))<40)continue;list.push({...sample(room,u,(i%2?1:-1)*.74,1),u,r:4+i%2,seed:i});}
  rocksCache.set(room,list);return list;
 }
 const leitos=new WeakMap();
 function surface(g,o,w,t){
  const A=root.AuroraRoomArt,P=A.point,room=w.room,{axis,lo,hi}=range(room),level=room.forest.level??1,flow=23+level*19;
  g.save();
  // A mesma água dos outros cenários, no leito do rio; o recorte acompanha o nível da comporta em degraus.
  const Ag=root.AuroraAgua,L=Math.round(level*16),z=P(o,0,0);if(!leitos.has(room))leitos.set(room,new Map());const m=leitos.get(room);
  if(!m.has(L)){const a=[],b=[],E=root.AuroraRoomModel.B,ini=Math.min(lo,axis?E.y0:E.x0),fim=Math.max(hi,axis?E.y1:E.x1)+6;for(let u=ini;u<=fim;u+=5)for(const [l,f]of[[a,-1],[b,1]]){const p=sample(room,u,f,L/16),q=P(o,p.x,p.y);l.push([q.x-z.x,q.y-z.y]);}m.set(L,Ag.superficie([...a,...b.reverse()]));}
  Ag.pinta(g,m.get(L),z.x,z.y,t,{pal:'bosque',nitida:level>.3,corre:axis?[-flow,flow]:[flow,flow],anda:Ag.pisa(w,o,z,(x,y)=>root.AuroraForest.wet(room,x,y))});
  for(const rock of rocks(room)){
   const x=rock.x,y=rock.y,r=rock.r;A.polygon(g,o,[[x-r,y],[x-2,y-r],[x+r,y-r*.5],[x+r,y+2],[x,y+r]],'#4e7274','#244f5c');A.line(g,o,[[x-r+1,y],[x-2,y-r+1],[x+r-1,y-r*.5]],'#98aba0');
   const bed=root.AuroraForest.river(room,rock.u),distance=Math.abs((axis?x:y)-bed.center);if(distance>bed.half+r)continue;
   for(let n=0;n<5;n++){const age=(t*.8+n*.19+rock.seed*.1)%1,u=rock.u+r+age*24,across=(axis?x:y)-root.AuroraForest.river(room,rock.u).center+Math.sin(n*2)*age*5,p=axis?{x:root.AuroraForest.river(room,u).center+across,y:u}:{x:u,y:root.AuroraForest.river(room,u).center+across},q=P(o,p.x,p.y);g.save();g.globalAlpha=(1-age)*.75;g.fillStyle=n%2?'#aedbd0':'#d6e9d5';g.fillRect(q.x,q.y,2,1);g.restore();}
   const q=P(o,x,y);for(let n=0;n<3;n++){const age=(t*1.4+n*.33+rock.seed)%1;g.save();g.globalAlpha=(1-age)*.6;g.fillStyle='#c9e6d5';g.fillRect(Math.round(q.x+(n-1)*age*5),Math.round(q.y+age*4-Math.sin(age*Math.PI)*5),1,1);g.restore();}
  }
  g.restore();
 }
 /* Filetes da cachoeira: milhares de traços de 1 px, cada um com opacidade própria. Em vez de mandar
  * cada um à GPU, eles são compostos aqui (mesma regra "por cima" do canvas) num buffer de pixels e
  * enviados como uma imagem só por quadro. */
 const soft={c:null,q:null,img:null,w:0,h:0,x0:0,y0:0,R:null,G:null,B:null,A:null},rgb={};
 const hex=c=>rgb[c]||(rgb[c]=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]);
 function softBegin(x0,y0,w,h){
  if(!soft.c||soft.c.width<w||soft.c.height<h){soft.c=document.createElement('canvas');soft.c.width=Math.max(w,soft.c?.width||0);soft.c.height=Math.max(h,soft.c?.height||0);soft.q=soft.c.getContext('2d');}
  const n=w*h;if(!soft.A||soft.A.length<n){soft.R=new Float32Array(n);soft.G=new Float32Array(n);soft.B=new Float32Array(n);soft.A=new Float32Array(n);}
  soft.R.fill(0,0,n);soft.G.fill(0,0,n);soft.B.fill(0,0,n);soft.A.fill(0,0,n);
  if(!soft.img||soft.img.width!==w||soft.img.height!==h)soft.img=soft.q.createImageData(w,h);
  Object.assign(soft,{w,h,x0,y0});
 }
 function softRect(x,y,w,h,color,alpha){
  const a=Math.round(Math.max(0,Math.min(1,alpha))*255)/255;if(a<=0)return;
  const [r,gg,b]=hex(color),X0=Math.max(0,x-soft.x0),Y0=Math.max(0,y-soft.y0),X1=Math.min(soft.w,x-soft.x0+w),Y1=Math.min(soft.h,y-soft.y0+h),k=1-a;
  for(let yy=Y0;yy<Y1;yy++)for(let xx=X0;xx<X1;xx++){const i=yy*soft.w+xx;soft.R[i]=r*a+soft.R[i]*k;soft.G[i]=gg*a+soft.G[i]*k;soft.B[i]=b*a+soft.B[i]*k;soft.A[i]=a+soft.A[i]*k;}
 }
 function softEnd(g){
  const {w,h,R,G,B,A}=soft,d=soft.img.data;
  for(let i=0,n=w*h;i<n;i++){const a=A[i],o=i*4;if(a<=0){d[o+3]=0;continue;}d[o]=R[i]/a;d[o+1]=G[i]/a;d[o+2]=B[i]/a;d[o+3]=a*255;}
  soft.q.putImageData(soft.img,0,0);
  const sm=g.imageSmoothingEnabled;g.globalAlpha=1;g.imageSmoothingEnabled=false;g.drawImage(soft.c,0,0,w,h,soft.x0,soft.y0,w,h);g.imageSmoothingEnabled=sm;
 }
 function fall(g,o,room,t,points){
  if(!room.forest.water||!points.length)return;const A=root.AuroraRoomArt,P=A.point,L=root.AuroraLumen,style=room.forest.design?.fall||'ribbon',length=style==='veil'?132:style==='threads'?95:94,center=P(o,...points[Math.floor(points.length/2)]);
  g.save();
  // Lençol pintado (agua.js): cada coluna sai do seu ponto na soleira e se desfaz no vazio.
  const n=points.length,c=root.AuroraAgua.queda('bosque'+room.id+room.gx,n,length,t,{pal:'bosque',some:true,rasga:style==='veil'?.4:style==='threads'?1:.6,pe:0,veu:style==='veil'});
  for(const [i,p]of points.entries()){const q=P(o,...p),x=Math.round(q.x);g.drawImage(c,i,0,1,length,x,Math.round(q.y),1,length);if(i&&x-Math.round(P(o,...points[i-1]).x)>1)g.drawImage(c,i,0,1,length,x-1,Math.round(q.y),1,length);}
  g.globalAlpha=1;L.glow(g,center.x,center.y+length*.6,25,'#77bcc4',.07);
  for(let i=0;i<15;i++){const a=(t*.35+i*.067)%1;g.globalAlpha=(1-a)*.3;g.fillStyle='#8fc9d0';g.fillRect(Math.round(center.x+(hash(i,2)-.5)*points.length*1.2+a*Math.sin(i)*9),Math.round(center.y+length*.48+a*40),1,2);}
  g.restore();
 }
 function contacts(g,w,o,reduced){
  const A=root.AuroraRoomArt,F=root.AuroraForest;g.save();
  for(const ripple of w.fx){if(ripple.kind!=='forestRipple'||ripple.t>.65)continue;const k=ripple.t/.65,power=ripple.power||1,age=reduced?.4:k;
   g.globalAlpha=(1-k)*.65;g.fillStyle='#b3dbd0';
   for(const delay of [0,.14]){if(age<delay)continue;const radius=(2+(age-delay)*13)*power;for(let n=0;n<20;n++){const a=n/20*Math.PI*2,x=ripple.x+Math.cos(a)*radius,y=ripple.y+Math.sin(a)*radius;if(F.surface(w.room,x,y)!=='water')continue;const q=A.point(o,x,y);g.fillRect(q.x,q.y,n%3?1:2,1);}}
   if(!reduced&&k<.55)for(let n=0;n<5;n++){const a=n*2.4,x=ripple.x+Math.cos(a)*k*10,y=ripple.y+Math.sin(a)*k*10;if(F.surface(w.room,x,y)!=='water')continue;const q=A.point(o,x,y,Math.sin(k/.55*Math.PI)*5*power);g.fillStyle=n%2?'#cce5d7':'#84c6c5';g.fillRect(q.x,q.y,1,2);}
  }g.restore();
 }
 function profile(room,hero){
  if(room?.id==='hamlet'){const h=hero||{x:0,y:0},d=Math.min(Math.hypot(h.x-980,Math.max(0,Math.abs(h.y-370)-70)),Math.hypot(h.y-660,Math.max(0,Math.abs(h.x-470)-90)));return{flow:.008+.01*Math.exp(-Math.max(0,380-h.x)/90),foam:.01*Math.exp(-d/90),fall:.03*Math.exp(-d/170)};}
  if(room?.mata&&room.id!=='grove')return{flow:0,foam:0,fall:0};if(room?.mata){const R=root.AuroraGroveRoom.RAVINA,h=hero||{x:0,y:0},d=Math.max(0,R.x0-h.x,h.x-R.x1);return{flow:.012+.026*Math.exp(-d/110),foam:.012*Math.exp(-d/80),fall:.03*Math.exp(-Math.hypot(h.x-494,h.y-72)/240)};}
  if(!room?.forest)return{flow:0,foam:0,fall:0};const f=room.forest,level=f.level??1,source=room.props.some(p=>['forestSpring','forestSource','forestWaterfall'].includes(p.kind));
  if(!f.water)return{flow:source ? .014 : 0,foam:source ? .005 : 0,fall:0};
  const {axis,hi}=range(room),h=hero||{x:256,y:192},u=axis?h.y:h.x,r=root.AuroraForest.river(room,u),distance=Math.max(0,Math.abs((axis?h.x:h.y)-r.center)-r.half),near=Math.exp(-distance/90),lip=Math.exp(-Math.abs(hi-u)/160);
  return{flow:(.013+.023*level)*(.55+.45*near),foam:(.004+.013*level)*near,fall:(f.biome==='falls'?.05:.024)*(.25+.75*lip)*level};
 }
 let graph;
 function audio(room,hero){
  const e=root.KalandraAudio?.engine;if(!e?.live)return;const target=profile(room,hero);
  if(!graph||graph.ctx!==e.ctx){
   if(graph)stop();const layers=[['flow','lowpass',1050,.6],['foam','bandpass',1700,.8],['fall','lowpass',460,.6]].map(([key,kind,hz,q])=>{const source=e.noise(true),filter=e.filter(kind,hz,q),gain=e.gainNode(0);source.connect(filter).connect(gain).connect(e.buses.amb);source.start();return{key,source,filter,gain,value:-1}});graph={ctx:e.ctx,layers};
  }
  for(const p of graph.layers)if(Math.abs(p.value-target[p.key])>.001){p.value=target[p.key];p.gain.gain.setTargetAtTime(p.value,e.ctx.currentTime,.45);}
 }
 function stop(){if(!graph)return;for(const p of graph.layers){try{p.source.stop()}catch{}p.source.disconnect();p.filter.disconnect();p.gain.disconnect();}graph=null;}
 if(root.addEventListener)root.addEventListener('pagehide',stop);
 const api={sample,rocks,surface,fall,contacts,profile,audio,stop};root.AuroraForestWater=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Folhas de animação da floresta: pixels nativos, âncora fixa e marcha pela distância percorrida. */
(function(root){
 'use strict';
 const {blit,bounds}=root.AuroraCreatures,base=new URL('assets/forest/creatures-v3/',document.currentScript.src).href;
 const types=['loboMusgo','javaliCasca','sapoRibeiro','vespaAmbar','tocoVivo','louvaOrquidea','guardiaoPonte','cervalAntigo'];
 const sizes={loboMusgo:71,javaliCasca:70,sapoRibeiro:55,vespaAmbar:61,tocoVivo:60,louvaOrquidea:67,guardiaoPonte:93,cervalAntigo:102};
 const strides={loboMusgo:47,javaliCasca:54,sapoRibeiro:33,tocoVivo:38,louvaOrquidea:43,guardiaoPonte:45,cervalAntigo:38};
 // Os dois guardiões têm folhas pintadas próprias (tools/battle-frames/guardiao.py e cerval.py), com um clip por estado.
 const Boss=root.AuroraBossSheets,PAINTED={guardiaoPonte:'guardiao',cervalAntigo:'cerval'},TONES=[['#0e4a54','#1c96a0','#5ce0d4','#c0fff0','#eafff8','#ffffff'],['#0c3a7c','#1e7cd0','#58c4ff','#bceeff','#eefaff','#ffffff'],['#7a3410','#d07c1c','#ffc048','#fff0a0','#fffbe0','#ffffff']];
 const HOOVES={heart:34,shade:30,fist:22,top:96,wide:96,kit:[{el:'earth',bit:'pedra'},{el:'water',bit:null},{el:'earth',bit:'pedra'}]};
 function painted(type,phase){
  const id=PAINTED[type],a=Boss.ATLAS[id],p=id==='cerval'?phase:'';if(!Boss.cell(id,'idle'+p))return null;
  const f=clip=>Boss.frames(id,clip+p),boss=id==='cerval';
  return{anchor:[a.ax,a.ay],all:[...f('idle'),...f('walk')],idle:f('idle'),walk:f('walk'),windup:boss?f('aim'):f('windup'),telegraph:boss?f('aim'):f('windup'),lunge:boss?f('fire'):f('lunge'),recover:boss?f('fire'):f('recover'),stagger:boss?f('hurt'):f('stagger'),cast:boss?f('cast'):f('windup')};
 }
 const frames={idle:[0,1,2,3],walk:[4,5,6,7,8,9,10,11],windup:[0,12,13],telegraph:[0,12,13],lunge:[13,14],recover:[14,15,0],stagger:[15,12],cast:[12,13,14,15]};
 const images={},cache={},raw={};let ready;
 function load(){return ready||(ready=Promise.all(types.map(id=>PAINTED[id]?Boss.load(PAINTED[id]).done:images[id]?Promise.resolve():new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[id]=im;resolve();};im.onerror=()=>reject(new Error('Não foi possível carregar a animação: '+id));im.src=base+id+'.png';}))).catch(e=>{ready=null;throw e;}));}
 function clean(c){
  const g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,c.width,c.height),a=d.data,n=c.width*c.height,seen=new Uint8Array(n),parts=[];
  for(let i=0;i<n;i++)a[i*4+3]=a[i*4+3]<100?0:255;
  for(let i=0;i<n;i++)if(a[i*4+3]&&!seen[i]){
   const q=[i];seen[i]=1;let x0=c.width,y0=c.height,x1=0,y1=0;
   for(let h=0;h<q.length;h++){const p=q[h],x=p%c.width,y=Math.floor(p/c.width);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    for(const next of [x?p-1:-1,x<c.width-1?p+1:-1,p-c.width,p+c.width])if(next>=0&&next<n&&!seen[next]&&a[next*4+3]){seen[next]=1;q.push(next);}
   }parts.push({q,x0,y0,x1,y1});
  }
  parts.sort((a,b)=>b.q.length-a.q.length);const main=parts[0];
  // Detached painted arrows/seeds must not duplicate the game's real projectiles.
  for(const part of parts.slice(1))if(part.x0>main.x1+3||part.x1<main.x0-3||part.y1<main.y0-5||part.y0>main.y1+3)for(const p of part.q)a[p*4+3]=0;
  // Selective inside-edge moonlight improves separation without thickening the contour.
  for(let y=1;y<c.height-1;y++)for(let x=1;x<c.width-1;x++){
   const p=y*c.width+x,k=p*4;if(!a[k+3])continue;
   if((!a[(p-1)*4+3]||!a[(p-c.width)*4+3])&&(a[(p+1)*4+3]||a[(p+c.width)*4+3])){
    a[k]=Math.round(a[k]*.8+29);a[k+1]=Math.round(a[k+1]*.8+34);a[k+2]=Math.round(a[k+2]*.8+35);
   }
  }
  g.putImageData(d,0,0);return c;
 }
 function build(type){
  if(raw[type])return raw[type];const im=images[type];if(!im)return null;
  const large=type==='guardiaoPonte'||type==='cervalAntigo',W=large?128:96,H=large?86:64;
  const all=Array.from({length:16},(_,i)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,(i%4)*384,Math.floor(i/4)*256,384,256,0,0,W,H);return clean(c);});
  const boxes=all.map(bounds),max=Math.max(...boxes.map(b=>b[2])),scale=Math.min(1,sizes[type]/max),feet=boxes.slice(0,4).map(b=>b[1]+b[3]-1).sort((a,b)=>a-b),anchor=[W/2,Math.round((feet[1]+feet[2])/2)];
  const normalized=all.map(im=>{if(scale===1)return im;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(anchor[0]*(1-scale)),Math.round(anchor[1]*(1-scale)),Math.round(W*scale),Math.round(H*scale));return c;});
  return raw[type]={anchor,all:normalized};
 }
 function tint(im,phase){
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),a=d.data;
  for(let i=0;i<a.length;i+=4)if(a[i+3]&&a[i+1]>a[i]*1.28&&a[i+2]>a[i]*1.18&&a[i+1]>90){
   const k=Math.max(a[i],a[i+1],a[i+2]);if(phase===2){a[i]=Math.round(k*.55);a[i+1]=Math.round(k*.86);a[i+2]=k;}else{a[i]=k;a[i+1]=Math.round(k*.8);a[i+2]=Math.round(k*.45);}
  }g.putImageData(d,0,0);return c;
 }
 function sheet(type,phase=1){
  if(!types.includes(type))return null;const key=type+phase;if(cache[key])return cache[key];if(PAINTED[type]){const data=painted(type,phase);return data&&(cache[key]=data);}const src=build(type);if(!src)return null;
  const all=phase>1&&type==='cervalAntigo'?src.all.map(im=>tint(im,phase)):src.all,data={anchor:src.anchor,all};
  for(const [state,indices]of Object.entries(frames))data[state]=indices.map(i=>all[i]);return cache[key]=data;
 }
 function select(e,w,reduced){
  if(e.dying>=0&&e.forestLastPose)return e.forestLastPose;
  const castAge=w.time-e.forestCastAt,castRecover=e.boss&&!w.bossState?.cast&&castAge>=0&&castAge<.3;
  const data=sheet(e.type,e.boss?(w.bossState?.phase||1):1);if(!data)return null;
  let state=e.boss&&w.bossState?.cast?'cast':castRecover?'recover':e.state;
  if(state==='chase')state=e.forestMoving?'walk':'idle';if(!frames[state])state='idle';
  const hover=e.type==='vespaAmbar'&&['idle','walk','recover'].includes(state);if(hover)state='walk';
  const list=data[state],cfg=root.AuroraCombat.enemyTuning(e),duration=state==='cast'?.85:state==='stagger'?.28:cfg[state]||.55;
  let i=0;if(!reduced){
   if(state==='cast')i=Math.min(1,Math.floor(w.bossState.cast.t/.85*2));
   else if(castRecover)i=castAge<.15?0:1;
   else if(state==='windup'&&e.type!=='guardiaoPonte')i=Math.min(1,Math.floor(e.t/duration*2));
   else if(hover)i=Math.floor(w.time*18+e.id)%list.length;
   else if(state==='walk')i=Math.floor((e.forestTravel||0)/(strides[e.type]||45)*list.length)%list.length;
   else if(state==='idle')i=Math.floor(w.time*4+e.id)%list.length;
   else i=Math.min(list.length-1,Math.floor(Math.max(0,e.boss&&w.bossState?.cast?w.bossState.cast.t:e.t)/duration*list.length));
  }
  const selected={data,img:list[i],state,index:i};e.forestLastPose=selected;return selected;
 }
 // Integer offsets keep the pixel grid intact: anticipation, weight transfer, recoil.
 function motion(e,w,state){
  const c=root.AuroraCombat.enemyTuning(e),u=Math.max(0,Math.min(1,e.t/(c[state]||.55))),d=root.AuroraRoomModel.worldToScreen(e.dir),m=Math.hypot(d.x,d.y)||1,dx=d.x/m,dy=d.y/m;
  let push=0,lift=0;
  if(state==='windup'){push=-Math.sin(u*Math.PI)*3;lift=-Math.sin(u*Math.PI)*1;}
  if(state==='lunge'){push=Math.sin(u*Math.PI)*2;lift=Math.sin(u*Math.PI)*(e.type==='loboMusgo'?5:e.type==='vespaAmbar'?4:2);}
  if(state==='telegraph'||state==='cast')push=-Math.sin(u*Math.PI)*2;
  if(state==='recover'){const age=w.time-e.forestReleaseAt;if(age>=0&&age<.24)push=-Math.sin(age/.24*Math.PI)*3;}
  // Vespa: sobe na preparação, mergulha no bote quase até o chão e volta à altura de voo na recuperação.
  if(e.type==='vespaAmbar'&&['windup','lunge','recover'].includes(e.state)){
   const k=Math.max(0,Math.min(1,e.t/(c[e.state]||.55)));
   if(e.state==='windup'){lift=9*Math.sin(k*Math.PI/2);push=-Math.sin(k*Math.PI)*2;}
   else if(e.state==='lunge'){lift=9-19*k;push=Math.sin(k*Math.PI)*2;}
   else lift=-10*(1-k)*(1-k);
   return{x:Math.round(dx*push),y:Math.round(dy*push-lift),lift};
  }
  // Javali tonto depois de bater: balança de um lado para o outro.
  if(state==='stagger'&&e.forestDizzyUntil>w.time)return{x:Math.round(Math.sin(w.time*16)*2),y:0,lift:0};
  if(state==='stagger'){const hit=root.AuroraRoomModel.worldToScreen(e.forestHitDir||e.dir),hm=Math.hypot(hit.x,hit.y)||1,k=Math.sin(Math.min(1,e.t/.28)*Math.PI)*(2+(e.forestHitPower||0)*2);return{x:Math.round(hit.x/hm*k),y:Math.round(hit.y/hm*k),lift:0};}
  return{x:Math.round(dx*push),y:Math.round(dy*push-lift),lift};
 }
 function debris(g,e,q,w,reduced){
  if(reduced)return;const hit=w.time-e.hitAt,land=w.time-e.forestLandAt,wood=['tocoVivo','guardiaoPonte','cervalAntigo','javaliCasca'].includes(e.type),age=hit>=0&&hit<.28?hit:land>=0&&land<.3?land:-1;
  if(age<0)return;const hurt=age===hit,k=age/.3,originY=q.y-(hurt?(root.AuroraCombat.enemyTuning(e).impactZ||20):0);
  g.save();g.globalAlpha=1-k;
  for(let i=0;i<(wood?7:5);i++){const a=i*2.4+e.id,r=(6+i*2)*k;g.fillStyle=wood?['#c4ad79','#7d9273','#deccb0'][i%3]:['#9bd5bd','#c5e6d2','#6dafa6'][i%3];g.fillRect(Math.round(q.x+Math.cos(a)*r),Math.round(originY+Math.sin(a)*r*.45-Math.sin(k*Math.PI)*5),i%3===0?2:1,i%2?1:2);}
  g.restore();
 }
 function enemy(g,e,q,w,reduced){
  if(PAINTED[e.type]&&e.dying>=0){e.bossFlip=!!e.forestFace;Boss.fall(PAINTED[e.type],e,w);return true;} // a queda segue em boss-sheets.js
  if(e.type==='cervalAntigo'){
   const side=root.AuroraRoomModel.worldToScreen(e.dir).x;if(e.forestFace===undefined||Math.abs(side)>.22)e.forestFace=side<0;
   root.AuroraVigia.stage('cerval',g,e,q,w,reduced,TONES[(w.bossState?.phase||1)-1],HOOVES);return true;
  }
  const selected=select(e,w,reduced);if(!selected)return false;const{data,img,state,index}=selected,boss=e.type==='cervalAntigo',mini=e.type==='guardiaoPonte',dying=e.dying<0?0:Math.min(1,e.dying/.6);
  g.save();g.globalAlpha*=1-dying;
  const contact={loboMusgo:[18,6],javaliCasca:[20,7],sapoRibeiro:[13,4],vespaAmbar:[11,3],tocoVivo:[17,5],louvaOrquidea:[14,5],guardiaoPonte:[24,8],cervalAntigo:[28,9]}[e.type];
  g.fillStyle='rgba(7,17,28,.12)';g.beginPath();g.ellipse(q.x,q.y+1,contact[0]+4,contact[1]+2,0,0,Math.PI*2);g.fill();g.fillStyle=state==='lunge'?'rgba(7,17,28,.24)':'rgba(7,17,28,.36)';g.beginPath();g.ellipse(q.x,q.y,contact[0],contact[1],0,0,Math.PI*2);g.fill();
  const fly=e.type==='vespaAmbar'?13:0,sx=root.AuroraRoomModel.worldToScreen(e.dir).x;if(e.forestFace===undefined||Math.abs(sx)>.22)e.forestFace=sx<0;const flip=e.forestFace;
  if(['windup','telegraph','cast'].includes(state))root.AuroraLumen.glow(g,q.x,q.y-(boss?34:18),boss?28:14,boss?['#8acfa7','#71d7ec','#f3cc83'][(w.bossState?.phase||1)-1]:'#e5c187',.16);
  const pose=motion(e,w,state),hover=!reduced&&fly?Math.round(Math.sin(w.time*5+e.id)*2):0;
  const fx=w.time-e.hitAt<.065?'flash':e.chilled>0?'cold':null;
  if(!reduced&&state==='lunge'&&e.t>.03&&e.t<.19){const d=root.AuroraRoomModel.worldToScreen(e.dir),m=Math.hypot(d.x,d.y)||1;g.save();g.globalAlpha*=.11;blit(g,img,q.x+pose.x-d.x/m*5,q.y+pose.y-fly-d.y/m*5,...data.anchor,flip);g.restore();}
  if(mini){ // a luz própria e o baque da tora no chão, com terra e pedra
   const clip=Boss.ATLAS.guardiao.clips[{chase:state,telegraph:'windup',cast:'windup'}[state]||state]||Boss.ATLAS.guardiao.clips.idle;Boss.mark(w,'guardiao',clip[0]+index,q.x+(reduced?0:pose.x),q.y+(reduced?0:pose.y),flip,.26);
   root.AuroraStrikeFx?.load('earth');const v=state==='lunge'?e.t-.16:state==='recover'?e.t+.26:-1,K=root.AuroraStrikeFx?.kit;
   if(!reduced&&K&&v>=0&&v<1){const x=q.x+(flip?-58:58),y=q.y+4;K.burst(g,'earth',x,y,v,{n:12,v:58,flat:.38,rise:14,life:.75,seed:e.id+2});K.debris(g,'earth','pedra',x,y-3,v,{n:10,v:76,up:120,seed:e.id+4,life:.9});K.estrela(g,x,y-4,v,['#4a2c1c','#7e5230','#b8844a','#e6be7c','#fbe4b0','#ffffff'],1);}
  }
  blit(g,img,q.x+(reduced?0:pose.x),q.y-fly+hover+(reduced?0:pose.y)+dying*4,...data.anchor,flip,fx);debris(g,e,q,w,reduced);
  if(boss&&(w.bossState?.phase||1)>1){const color=w.bossState.phase===2?'#80dce9':'#f0cb84';root.AuroraLumen.glow(g,q.x,q.y-35,24,color,.12);if(!reduced)for(let i=0;i<5;i++){const a=w.time*.8+i*1.3;g.globalAlpha=.35;g.fillStyle=color;g.fillRect(q.x+Math.cos(a)*23|0,q.y-25+Math.sin(a)*8|0,1,2);}}
  g.restore();return true;
 }
 function portrait(g,type,size){const data=sheet(type);if(!data)return false;const im=data.idle[0],[x,y,w,h]=bounds(im),s=Math.min((size-5)/w,(size-5)/h);g.save();g.imageSmoothingEnabled=false;g.drawImage(im,x,y,w,h,Math.round((size-w*s)/2),Math.round((size-h*s)/2),Math.round(w*s),Math.round(h*s));g.restore();return true;}
 function barLift(type){const d=sheet(type);if(!d)return null;return d.anchor[1]-Math.min(...d.idle.map(im=>bounds(im)[1]))+7+(type==='vespaAmbar'?13:0);}
 root.AuroraForestCreatures={load,sheet,select,enemy,portrait,barLift,motion,types,cycles:Object.fromEntries(Object.entries(frames).map(([k,v])=>[k,v.length])),strides};
})(window);
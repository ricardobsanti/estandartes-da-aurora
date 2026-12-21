/* Vegetação do Limiar: quadros nativos, contornos seletivos e vento por galhos. */
(function(root){
 'use strict';
 const {frame,panel,path,dots}=root.AuroraCreatures.pixels,{bounds}=root.AuroraCreatures,bank=new Map();
 const ink='#142337',bark='#3d364b',wood='#675367',edge='#a08b8d',deep='#203f4b',leaf='#37665f',mid='#518b7b',tip='#94c4a3',cyan='#8fe4db',violet='#ad94cb';
 const atlasUrl=new URL('assets/forest/trees-void-v2.png',document.currentScript.src).href;
 let atlas,ready;const treeBases=new Map();
 function load(){return ready||(ready=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{atlas=im;bank.clear();resolve();};im.onerror=()=>{ready=null;reject(new Error('Não foi possível carregar as árvores do Limiar'));};im.src=atlasUrl;}));}
 function treeBase(index,pose){const key=index+':'+pose;if(treeBases.has(key))return treeBases.get(key);
  const cell=[0,4,2,6][index]+pose,c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(atlas,(cell%4)*384,Math.floor(cell/4)*512,384,512,0,0,96,128);
  const d=g.getImageData(0,0,96,128);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]<100?0:255;g.putImageData(d,0,0);treeBases.set(key,c);return c;
 }
 function paintedTree(index,step){
  const base=treeBase(index,0),wind=treeBase(index,[0,0,1,1,1,1,0,0][step]),c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  // The lower trunk and root anchor stay fixed; only the upper foliage receives wind.
  g.drawImage(base,0,67,96,61,0,67,96,61);
  for(let y=0;y<67;y+=8){const h=Math.min(8,67-y),dx=Math.round(Math.sin(step/8*Math.PI*2+y*.023)*(1-y/90));g.drawImage(wind,0,y,96,h,dx,y,96,h);}
  return c;
 }
 const rand=(x,y)=>{const n=Math.sin(x*37.3+y*71.7)*43758.5;return n-Math.floor(n)};
 function crown(c,x,y,rx,ry,kind=0){
  const colors=kind===3?['#302f50','#50506e','#777296','#b0a7be']:[deep,leaf,mid,tip];
  panel(c,[[x-rx,y],[x-rx*.82,y-ry*.7],[x-rx*.3,y-ry],[x+rx*.5,y-ry*.9],[x+rx,y-ry*.22],[x+rx*.8,y+ry*.55],[x+rx*.2,y+ry],[x-rx*.65,y+ry*.65]],colors[0],ink);
  panel(c,[[x-rx*.9,y-1],[x-rx*.58,y-ry*.7],[x-rx*.1,y-ry*.82],[x+rx*.56,y-ry*.67],[x+rx*.8,y-ry*.15],[x+rx*.44,y+ry*.32],[x-rx*.3,y+ry*.5]],colors[1]);
  panel(c,[[x-rx*.65,y-ry*.32],[x-rx*.35,y-ry*.7],[x+rx*.1,y-ry*.72],[x+rx*.48,y-ry*.45],[x+rx*.2,y-ry*.1],[x-rx*.25,y+ry*.1]],colors[2]);
  for(let i=0;i<25;i++){
   const a=i*2.4,u=.25+rand(i,x)*.62,px=Math.round(x+Math.cos(a)*rx*u),py=Math.round(y+Math.sin(a)*ry*u),r=2+Math.round(rand(i,y)*3);
   panel(c,[[px-r,py],[px-1,py-r*.6],[px+r,py-1],[px+1,py+2]],i%3?colors[1]:colors[2]);
   if(i%2===0)path(c,[[px-r,py],[px,py-r*.6],[px+2,py-1]],colors[2]);
  }
  for(let i=0;i<13;i++){const a=i*2.4,px=Math.round(x+Math.cos(a)*rx*(.2+rand(i,x)*.5)),py=Math.round(y+Math.sin(a)*ry*.7);if(i%3)path(c,[[px-2,py],[px,py-2],[px+2,py-1]],i%2?colors[2]:colors[3]);}
 }
 function tree(index,step){return frame(112,132,c=>{
  const w=Math.sin(step/8*Math.PI*2),shift=Math.round(w*2),kind=index%4;
  // Spread roots and a shaded trunk anchor the tree to one readable base.
  panel(c,[[49,78],[62,77],[65,106],[75,117],[90,122],[89,126],[70,124],[59,117],[53,125],[37,129],[29,126],[43,119],[48,106]],bark,ink);
  panel(c,[[52,80],[58,80],[58,105],[63,116],[75,121],[71,122],[56,114],[51,120],[42,123],[48,117]],wood);
  path(c,[[53,84],[54,103],[52,113],[43,121]],edge);path(c,[[60,93],[61,106],[68,116],[80,122]],'#806879');
  for(const [x,y,sign]of [[51,89,-1],[60,83,1],[51,68,-1],[61,59,1]]){
   panel(c,[[x-3,y+8],[x-3,y],[x+sign*16+shift,y-11],[x+sign*27+shift,y-15],[x+sign*22+shift,y-10],[x+sign*9,y],[x+3,y+12]],bark,ink);
   path(c,[[x,y+3],[x+sign*14+shift,y-8],[x+sign*24+shift,y-12]],wood);
  }
  // Foreground and background crowns sway independently, rather than warping the whole sprite.
  const groups=kind===1?[[56,20,14,13],[48,38,22,15],[66,53,27,17],[43,67,30,18],[64,82,32,19]]:[[34,55,26,20],[77,57,27,22],[53,30,29,23],[29,76,26,18],[61,62,31,23]];
  for(const [i,[x,y,rx,ry]]of groups.entries())crown(c,x+(i%2?shift:-shift),y+Math.round(w*(i%3)*.7),rx,ry,kind);
  if(kind===2)for(let i=0;i<14;i++){
   const x=16+i*6,top=54+(i%3)*8,len=20+(i%4)*6;
   const bend=Math.round(Math.sin(step/8*Math.PI*2+i*.4)*2);
   path(c,[[x,top],[x+bend,top+len*.6],[x+bend-1,top+len]],deep);
   for(let y=top+3;y<top+len;y+=5){path(c,[[x+bend-2,y-2],[x+bend,y],[x+bend+2,y-1]],y%2?mid:leaf);}
   if(i%4===0)c.rect(x+bend,top+len,1,2,cyan);
  }
  if(kind===3){panel(c,[[48,96],[51,89],[57,90],[61,99],[59,112],[51,115],[47,108]],ink);path(c,[[50,100],[53,95],[57,100],[55,110]],'#416a83');c.rect(52,101,2,5,cyan);}
  for(const [x,y]of [[39,91],[72,86],[61,48]]){const dx=Math.round(w*(y%3));path(c,[[x+dx,y],[x+dx,y+7]],wood);panel(c,[[x+dx,y+6],[x+dx+2,y+9],[x+dx,y+12],[x+dx-2,y+9]],cyan,deep);}
  path(c,[[43,121],[47,112],[48,102],[52,97]],leaf);dots(c,[[47,115],[48,110],[49,103],[52,98]],tip);
 });}
 function fern(index,step){return frame(66,53,c=>{
  const wave=Math.sin(step/8*Math.PI*2),flower=index===5||index===6,pal=index===6?['#4d3f66','#8f72a0','#c3a0ca']:index===5?['#294652','#4c8e8a',cyan]:[deep,leaf,tip];
  panel(c,[[15,47],[25,41],[42,41],[53,47],[39,52],[23,51]],'#273e42',ink);
  for(let i=0;i<7;i++){
   const sx=30+(i%3)*3,sy=47,dir=i%2?1:-1,h=18+(i%4)*7,dx=dir*(9+i*2)+Math.round(wave*(i%3+1)),ex=sx+dx,ey=sy-h;
   path(c,[[sx,sy],[sx+dx*.4,sy-h*.65],[ex,ey]],pal[1]);
   if(flower){const x=Math.round(ex),y=Math.round(ey);panel(c,[[x-5,y],[x-3,y-4],[x+2,y-5],[x+5,y],[x+2,y+3],[x-3,y+3]],pal[1],pal[0]);path(c,[[x-2,y-2],[x+1,y-3],[x+3,y]],pal[2]);c.rect(x,y,1,1,'#eadac0');}
   for(let n=1;n<5;n++){
    const t=n/5,x=sx+dx*t*.8,y=sy-h*t,span=(1-t)*7+1;
    path(c,[[x-span,y-4],[x,y],[x+span,y-3]],pal[1]);path(c,[[x-span+1,y-4],[x-1,y-1]],pal[2]);
   }
  }
 });}
 function object(index,step){return frame(90,84,c=>{
  const tick=step/8*Math.PI*2;
  if(index===7){
   panel(c,[[12,48],[20,39],[69,45],[77,56],[68,69],[23,66],[10,57]],bark,ink);panel(c,[[18,42],[29,39],[66,46],[70,53],[25,53]],wood);
   panel(c,[[10,50],[17,46],[26,50],[27,60],[20,65],[12,60]],edge,ink);path(c,[[15,51],[22,52],[23,58],[19,61],[15,58],[17,55],[20,56]],wood);
   for(let i=0;i<4;i++)path(c,[[30+i*8,49],[29+i*8,57],[34+i*8,64]],'#342d43');crown(c,49,42,21,8);
  }else if(index===8||index===13){
   for(const [x,y,w,h]of [[26,59,15,19],[53,48,21,25],[68,65,15,12]]){
    panel(c,[[x-w,y],[x-w*.6,y-h],[x+w*.3,y-h-3],[x+w,y-h*.4],[x+w*.8,y+5],[x,y+10]],'#384658',ink);
    panel(c,[[x-w*.6,y-h],[x+w*.3,y-h-3],[x+w*.75,y-h*.4],[x-2,y-h*.2]],'#718088');path(c,[[x-w*.5,y-h],[x+w*.2,y-h-2]],'#acb8b2');path(c,[[x,y-h+3],[x-3,y-h*.4],[x+3,y+3]],'#2d3d52');
    crown(c,x-3,y-h+2,w*.65,5);
   }
  }else if(index===9){
   for(const side of [-1,1]){
    const x=44+side*23;panel(c,[[x-8,69],[x-8,27],[x-side*8,15],[44,7],[44,17],[x-side*3,29],[x+8,69]],'#637b7a',ink);
    for(let y=32;y<68;y+=9)path(c,[[x-7,y],[x+7,y]],'#344e5a');path(c,[[x-7,66],[x-7,31]],'#9aac9d');
   }path(c,[[23,25],[32,15],[43,11],[54,16],[65,25]],'#b0b4a0');crown(c,24,29,15,6);crown(c,62,65,15,7);dots(c,[[43,17],[43,19]],cyan);
  }else if(index===10){
   for(let i=0;i<3;i++){const x=14+i*19,h=[33,49,26][i];panel(c,[[x,72],[x,72-h],[x+15,68-h],[x+18,71],[x+7,77]],'#536b70',ink);path(c,[[x+1,73-h],[x+14,70-h]],'#8e9f99');for(let y=77-h;y<71;y+=9)path(c,[[x+1,y],[x+14,y-2]],'#334b58');}crown(c,37,27,16,6);
  }else if(index===11){
   panel(c,[[32,73],[31,39],[35,25],[47,22],[55,32],[54,72],[43,78]],bark,ink);panel(c,[[34,37],[38,27],[46,25],[49,34],[46,67],[36,70]],wood);path(c,[[36,41],[35,64],[40,70]],edge);crown(c,38,27,13,6);c.rect(41,42,2,9,cyan);
  }else if(index===14){
   panel(c,[[20,74],[24,54],[24,43],[47,42],[56,49],[57,70],[43,79]],bark,ink);panel(c,[[25,45],[45,44],[50,49],[43,55],[29,53]],wood);path(c,[[28,57],[28,69],[36,75]],edge);
   path(c,[[43,47],[48,29],[59,23],[69,25],[72,32]],wood);path(c,[[44,47],[49,29],[60,24],[68,26]],edge);
   panel(c,[[65,34],[69,29],[75,34],[76,46],[71,51],[65,46]],'#493747',ink);panel(c,[[67,36],[73,35],[74,45],[70,48],[67,44]],'#bf8a50');c.rect(69,37+Math.round(Math.sin(tick)),2,8,'#ffe8a4');path(c,[[65,33],[75,33]],'#e2bd79');
   crown(c,27,62,14,6);
  }else if(index===15){
   panel(c,[[8,70],[14,45],[30,29],[52,27],[72,44],[80,70],[58,78],[27,80]],bark,ink);panel(c,[[23,71],[27,48],[40,39],[51,44],[59,68]],ink);crown(c,42,30,28,10);path(c,[[18,54],[23,39],[36,32]],wood);
  }
 });}
 function sprite(index,time=0){const step=index>=7&&index!==14?0:Math.floor(time*5)%8,key=index+':'+step;if(bank.has(key))return bank.get(key);
  const canvas=index<4&&atlas?paintedTree(index,step):index<4?tree(index,step):index<7?fern(index,step):object(index,step),[x,y,w,h]=bounds(canvas),s={canvas,x,y,w,h,anchor:canvas.width/2,bottom:index<4&&atlas?(()=>{const b=bounds(treeBase(index,0));return b[1]+b[3]-1;})():canvas.height-4};bank.set(key,s);return s;
 }
 root.AuroraForestProps={load,sprite,tree,fern};
})(window);
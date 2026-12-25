/* Arte da floresta: árvore ancorada, folhagem ao vento e adereços em pixels nativos. */
(function(root){
 'use strict';
 const {bounds}=root.AuroraCreatures,base=new URL('assets/forest/',document.currentScript.src).href;
 const bank=new Map(),source=new Map(),images={};let ready;
 const widths=[29,32,24,31,46,38,39,46,47,34,50,23,78,51,44,52];
 function load(){return ready||(ready=Promise.all([['trees','trees-void-v2.png'],['scenery','scenery-v3.png'],['ground','ground-v3.png'],['landmarks','landmarks-v5.png'],['islands','islands-v6.png']].map(([key,file])=>images[key]?Promise.resolve():new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{images[key]=im;bank.clear();resolve();};im.onerror=()=>reject(new Error('Não foi possível carregar: '+file));im.src=base+file;}))).catch(e=>{ready=null;throw e;}));}
 function cut(key,cell,w,h){
  const id=key+cell;if(source.has(id))return source.get(id);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;const sh=key==='trees'?512:256;
  g.drawImage(images[key],(cell%4)*384,Math.floor(cell/4)*sh,384,sh,0,0,w,h);const d=g.getImageData(0,0,w,h);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]<100?0:255;g.putImageData(d,0,0);source.set(id,c);return c;
 }
 function ground(im){const b=bounds(im),d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let sum=0,n=0;for(let y=b[1]+b[3]-5;y<b[1]+b[3];y++)for(let x=b[0];x<b[0]+b[2];x++)if(d[(y*im.width+x)*4+3]){sum+=x;n++;}return[n?sum/n:im.width/2,b[1]+b[3]-1];}
 const treeLayers=new Map();
 function foliage(index){
  if(treeLayers.has(index))return treeLayers.get(index);const fixed=cut('trees',[0,4,2,6][index],96,128),g=fixed.getContext('2d'),data=g.getImageData(0,0,96,128),base=document.createElement('canvas');base.width=96;base.height=128;
  const layers=Array.from({length:5},()=>{const c=document.createElement('canvas');c.width=96;c.height=128;return c;}),pixels=layers.map(c=>c.getContext('2d',{willReadFrequently:true}).createImageData(96,128)),anchors=[[24,23],[58,17],[75,40],[43,47],[18,56]];
  for(let y=0;y<88;y++)for(let x=0;x<96;x++){
   const k=(y*96+x)*4,r=data.data[k],green=data.data[k+1],blue=data.data[k+2];
   // Only green foliage separates; mauve bark, branches and roots never move.
   if(!(y>50&&Math.abs(x-48)<10)&&!(y>74&&Math.abs(x-48)<22)&&data.data[k+3]&&green>r*1.06&&green>blue*.91&&green>34){
    let best=0,d=Infinity;anchors.forEach(([a,b],i)=>{const q=(x-a)**2+(y-b)**2;if(q<d){d=q;best=i}});
    for(let ch=0;ch<4;ch++)pixels[best].data[k+ch]=data.data[k+ch];
    // A dark inner canopy remains behind the leaves, avoiding transparent tears.
    data.data[k]=Math.round(r*.72);data.data[k+1]=Math.round(green*.72);data.data[k+2]=Math.round(blue*.78);
   }
  }
  base.getContext('2d',{willReadFrequently:true}).putImageData(data,0,0);layers.forEach((c,i)=>c.getContext('2d').putImageData(pixels[i],0,0));
  const result={base,layers,bottom:ground(fixed)[1]};treeLayers.set(index,result);return result;
 }
 function tree(index,step){
  const art=foliage(index),c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(art.base,0,0);
  const phase=step/48*Math.PI*2;
  art.layers.forEach((leaf,i)=>{const wind=Math.sin(phase+i*.36),dx=Math.round(wind*(i===1?2:1.4)),dy=Math.round(Math.sin(phase+i*.36-.55)*.65);g.drawImage(leaf,dx,dy);});
  g.clearRect(0,88,96,40);g.drawImage(art.base,0,88,96,40,0,88,96,40);
  return{canvas:c,anchor:48,bottom:art.bottom};
 }
 function scenery(index,step=0){
  const raw=cut('scenery',index,96,64),b=bounds(raw),[ax,ay]=ground(raw),factor=Math.min(1,widths[index]/b[2]),c=document.createElement('canvas');c.width=96;c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(raw,Math.round(ax*(1-factor)),Math.round(ay*(1-factor)),Math.round(96*factor),Math.round(64*factor));
  if([0,2,4,5,6].includes(index)&&step){const fixed=document.createElement('canvas');fixed.width=96;fixed.height=64;fixed.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0);g.clearRect(0,0,96,64);const split=Math.round(ay-7);g.drawImage(fixed,0,split,96,64-split,0,split,96,64-split);for(let y=0;y<split;y+=6){const h=Math.min(6,split-y),dx=Math.round(Math.sin(step/8*Math.PI*2+y*.05)*(1-y/64)*1.5);g.drawImage(fixed,0,y,96,h,dx,y,96,h);}}
  return{canvas:c,anchor:ax,bottom:ay};
 }
 function make(treeIndex,index,time){const animated=treeIndex||[0,2,4,5,6].includes(index),step=treeIndex?Math.floor(time*16)%48:animated?Math.floor(time*5)%8:0,key=(treeIndex?'t':'s')+index+':'+step;if(bank.has(key))return bank.get(key);if(!images.trees||!images.scenery)return null;const d=treeIndex?tree(index,step):scenery(index,step),[x,y,w,h]=bounds(d.canvas),s={...d,x,y,w,h};bank.set(key,s);return s;}
 function sprite(index,time=0){return make(index<4,index,time);}
 function detail(index,time=0){return make(false,index,time);}
 function landmark(index,time=0){
  if(!images.landmarks)return null;const step=[0,13].includes(index)?Math.floor(time*4)%8:0,key='landmark:'+index+':'+step;if(bank.has(key))return bank.get(key);
  const im=cut('landmarks',index,128,86),[anchor,bottom]=ground(im),canvas=document.createElement('canvas');canvas.width=128;canvas.height=86;const g=canvas.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,0,0);
  // Cloth edge movement is localized; poles, stone, ropes and ground contacts stay fixed.
  if(step&&[0,13].includes(index))for(let y=29;y<55;y+=5){const dx=Math.round(Math.sin(step/8*Math.PI*2+y*.1));g.clearRect(30,y,42,5);g.drawImage(im,30,y,42,5,30+dx,y,42,5);}
  const [x,y,w,h]=bounds(canvas),out={canvas,anchor,bottom,x,y,w,h,source:index};bank.set(key,out);return out;
 }
 function island(index){
  const key='island:'+index;if(bank.has(key))return bank.get(key);if(!images.islands)return null;
  const c=document.createElement('canvas');c.width=128;c.height=86;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(images.islands,(index%2)*768,Math.floor(index/2)*512,768,512,0,0,128,86);
  const d=g.getImageData(0,0,128,86);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i+3]<100?0:255;d.data[i]=Math.round(d.data[i]*.74);d.data[i+1]=Math.round(d.data[i+1]*.85);d.data[i+2]=Math.min(255,Math.round(d.data[i+2]*.94+5));}g.putImageData(d,0,0);bank.set(key,c);return c;
 }
 function tile(index){
  const key='ground:'+index;if(bank.has(key))return bank.get(key);if(!images.ground)return null;
  const c=document.createElement('canvas');c.width=64;c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
  g.drawImage(images.ground,(index%4)*384+16,Math.floor(index/4)*256+24,352,208,0,0,64,32);
  const d=g.getImageData(0,0,64,32),a=d.data;
  for(let y=0;y<32;y++)for(let x=0;x<64;x++){
   const k=(y*64+x)*4,edge=1-(Math.abs(x-31.5)/32+Math.abs(y-15.5)/16);
   a[k+3]=a[k+3]<100||edge<0?0:Math.round(255*Math.min(1,edge*12));a[k]=Math.round(a[k]*.91+2);a[k+1]=Math.round(a[k+1]*.98);a[k+2]=Math.min(255,Math.round(a[k+2]*1.08+4));
  }g.putImageData(d,0,0);bank.set(key,c);return c;
 }
 root.AuroraForestProps={load,sprite,detail,tile,landmark,island};
})(window);
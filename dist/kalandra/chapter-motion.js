/* Local texture animation for the chapter illustrations. Native pixels remain unfiltered. */
(function(root){
 'use strict';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const wave=(t,y,amp,phase=0)=>Math.round(amp*(Math.sin(t*2.5+y*.019+phase)*.65+Math.sin(t*4.1-y*.032+phase)*.35));
 const region=(points,amp,phase=0)=>({points,amp,phase});
 const hair=(x,y,w,h,amp=2)=>region([[x,y+h*.24],[x+w*.3,y],[x+w*.8,y],[x+w,y+h*.36],[x+w*.77,y+h*.48],[x+w*.62,y+h*.3],[x+w*.44,y+h*.57],[x+w*.38,y+h],[x,y+h*.9]],amp);
 const cloth=(x,y,w,h,amp=2)=>region([[x+w*.35,y],[x+w*.74,y+h*.08],[x+w,y+h],[x,y+h*.9]],amp,1.7);
 const LAYOUTS={
  prologue:[
   {regions:[hair(.455,.335,.15,.16,.7),cloth(.545,.405,.16,.14,.6),{...region([[.55,.48],[.82,.47],[.98,.7],[.54,.76]],1),breath:true}]},
   {regions:[hair(.348,.135,.26,.265,2),cloth(.349,.4,.245,.415,1.5)],eyes:[[.483,.247,.039,.05],[.531,.247,.027,.05]],mouth:[.525,.339,.027,.035]},
   {regions:[hair(.561,.17,.185,.17,3),cloth(.482,.32,.24,.225,3),cloth(.273,.488,.385,.36,2)]},
   {regions:[hair(.292,.367,.205,.257,1.5),cloth(.346,.572,.266,.275,1)],eyes:[[.382,.46,.031,.044],[.427,.453,.024,.039]],mouth:[.423,.516,.026,.025]}],
  archive:[{regions:[hair(.13,.46,.15,.15,1),cloth(.03,.59,.29,.32,2)]},{regions:[{...region([[.1,.12],[.29,.12],[.32,.59],[.06,.59]],3),bell:true},{...region([[.34,.02],[.65,.02],[.75,.52],[.28,.52]],4),bell:true},{...region([[.73,.09],[.92,.09],[.98,.59],[.69,.59]],3),bell:true}]},
   {regions:[hair(.02,.12,.28,.49,2),cloth(.01,.55,.32,.45,2)]},
   {regions:[hair(.12,.19,.24,.31,2),hair(.64,.02,.3,.29,2),cloth(.12,.57,.3,.38,2)]}],
  glasshouse:[{regions:[hair(.22,.44,.07,.1,1),cloth(.15,.53,.16,.31,1)]},
   {regions:[hair(.4,.56,.21,.26,2),cloth(.37,.76,.28,.24,2)]},
   {regions:[cloth(.19,.4,.64,.6,2)],eyes:[]},
   {regions:[hair(.16,.23,.39,.37,3),cloth(.01,.67,.56,.33,3)]}],
  ending:[{regions:[hair(.15,.18,.28,.34,2),cloth(.02,.43,.46,.42,2),region([[.58,.37],[.84,.42],[.98,.86],[.57,.85]],1,2)],eyes:[[.334,.345,.034,.038],[.638,.304,.035,.038]],mouth:[.645,.397,.045,.025]},
   {regions:[hair(.11,.52,.065,.09,1),cloth(.01,.61,.19,.29,1)]},
   {regions:[hair(.02,.04,.36,.5,2),cloth(.01,.52,.39,.35,2),region([[.49,.42],[.8,.4],[.99,.86],[.52,.87]],1,2)],eyes:[[.636,.326,.038,.04]],mouth:[.637,.445,.05,.033]},
   {regions:[cloth(.69,.3,.26,.38,1)]}]
 };
 const cache=new WeakMap();
 function render(source,index,chapter,t,{reduced=false,talking=false}={}){
  if(!source)return null;
  let sheets=cache.get(source);if(!sheets){sheets=new Map();cache.set(source,sheets);}
  const key=chapter+index;let c=sheets.get(key);
  if(!c){const base=document.createElement('canvas');base.width=768;base.height=512;const ctx=base.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(source,(index%2)*768,Math.floor(index/2)*512,768,512,0,0,768,512);
   const frame=document.createElement('canvas');frame.width=768;frame.height=512;c={base,frame,g:frame.getContext('2d'),tick:-1};sheets.set(key,c);}
  const tick=reduced?0:Math.floor(t*18);if(c.tick===tick&&c.talking===talking&&c.reduced===reduced)return c.frame;c.tick=tick;c.talking=talking;c.reduced=reduced;
  const g=c.g;g.imageSmoothingEnabled=false;g.clearRect(0,0,768,512);g.drawImage(c.base,0,0);
  if(reduced)return c.frame;
  const layout=LAYOUTS[chapter]?.[index]||{},time=tick/18;
  for(const r of layout.regions||[]){
   const pts=r.points.map(([x,y])=>[Math.round(x*768),Math.round(y*512)]),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
   const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
   g.save();g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
   for(let y=top;y<bottom;y+=2){const edge=Math.sin(Math.PI*clamp((y-top)/(bottom-top))),ring=r.bell?Math.max(-1,Math.min(1,[.3,2.2].flatMap(start=>[0,.42,.84,1.26,1.68].map(d=>start+d)).reduce((v,start)=>v+(root.AuroraChapterTracks?.pulse(time,start,1.8)||0),0))):1,dx=wave(time,y,r.amp,r.phase)*edge*ring,dy=r.breath?Math.round(Math.sin(time*1.8)*edge):0;
    g.drawImage(c.base,left-4,y,right-left+8,Math.min(2,512-y),left-4+Math.round(dx),y+dy,right-left+8,Math.min(2,512-y));}
   g.restore();
  }
  // The original eye texture closes over a sampled skin tone; no generic replacement eyes.
  for(const [eyeIndex,[x,y,w,h]] of (layout.eyes||[]).entries()){
   const blink=clamp(1-Math.abs(((time+eyeIndex*.57)%4.2)-3.15)/.16);if(blink<=.02)continue;
   const X=Math.round(x*768),Y=Math.round(y*512),ww=Math.round(w*768),hh=Math.round(h*512),skin=c.base.getContext('2d').getImageData(X,Y+hh+3,1,1).data;
   g.save();g.beginPath();g.moveTo(X,Y+hh*.25);g.lineTo(X+ww*.5,Y);g.lineTo(X+ww,Y+hh*.25);g.lineTo(X+ww,Y+hh*.85);g.lineTo(X+ww*.45,Y+hh);g.lineTo(X,Y+hh*.7);g.closePath();g.clip();
   g.fillStyle=`rgb(${skin[0]},${skin[1]},${skin[2]})`;g.fillRect(X,Y,ww,hh);
   const open=Math.max(1,Math.round(hh*(1-blink)));g.drawImage(c.base,X,Y,ww,hh,X,Y+Math.round((hh-open)*.55),ww,open);g.restore();
  }
  if(talking&&layout.mouth){const [x,y,w,h]=layout.mouth.map((v,i)=>Math.round(v*(i%2?512:768))),open=Math.round(Math.sin(time*13)*1.2);
   g.drawImage(c.base,x,y,w,h,x,y,w,h+open);}
  return c.frame;
 }
 const api={render,LAYOUTS,wave};root.AuroraChapterMotion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

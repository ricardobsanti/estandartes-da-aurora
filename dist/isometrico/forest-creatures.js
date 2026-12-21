/* Quadros nativos: o mesmo pincel, contorno e escala dos capítulos I e II. */
(function(root){
 'use strict';
 const {frame,panel,path,dots}=root.AuroraCreatures.pixels,{blit,bounds}=root.AuroraCreatures;
 const ink='#17252e',dark='#294a43',green='#527858',jade='#77a67a',leaf='#b6cd8b',bark='#59463b',wood='#927054',gold='#d4ac70',cream='#eee4ba',teal='#5eb8bd';
 const types=['loboMusgo','javaliCasca','sapoRibeiro','vespaAmbar','tocoVivo','louvaOrquidea','guardiaoPonte','cervalAntigo'],cache={};
 const cycles={idle:4,walk:6,windup:4,telegraph:4,lunge:5,recover:4,stagger:2,cast:6};
 function pose(state,k){
  const motion=state==='walk'?Math.sin(k*Math.PI*2):0,breath=state==='idle'?Math.sin(k*Math.PI*2):0;
  const prep=['windup','telegraph'].includes(state)?k:0,hit=state==='lunge'?Math.sin(k*Math.PI):state==='cast'?Math.sin(k*Math.PI):0;
  return{step:motion,breath,prep,hit,recover:state==='recover'?1-k:0,cast:state==='cast'?hit:0,stagger:state==='stagger'?1-k:0,flap:Math.sin(k*Math.PI*2)};
 }
 function limb(c,x,y,dx,dy,color=bark,width=4){
  panel(c,[[x-width/2,y],[x+width/2,y],[x+dx+width/2,y+dy-2],[x+dx+2,y+dy],[x+dx-3,y+dy],[x-width/2,y+3]],color,ink);
  path(c,[[x-1,y+1],[x+dx-1,y+dy-2]],wood);
 }
 function wolf(c,p,boar){
  const b=boar?2:0,lean=-p.prep*3+p.hit*8-p.recover*2,dy=p.prep*3+p.recover*2+p.breath,step=p.step*4;
  for(const [x,s]of [[23,1],[42,-1]])limb(c,x,39,step*s,11,dark,4);
  panel(c,[[13+lean,31+dy],[15+lean,23+dy],[27+lean,19+dy],[41+lean,22+dy],[48+lean,31+dy],[43+lean,42+dy],[27+lean,43+dy],[17+lean,38+dy]],boar?bark:dark,ink);
  panel(c,[[17+lean,29+dy],[23+lean,22+dy],[37+lean,23+dy],[43+lean,29+dy],[38+lean,35+dy],[25+lean,36+dy]],boar?wood:green);
  path(c,[[18+lean,28+dy],[26+lean,24+dy],[33+lean,26+dy]],boar?gold:jade);
  panel(c,[[15+lean,30+dy],[8,28+step/2],[4,22+step/2],[9,24],[18+lean,24+dy]],boar?bark:green,ink);
  limb(c,23+lean,37+dy,-step,14-dy,boar?wood:green,5);limb(c,39+lean,38+dy,step,13-dy,boar?wood:green,5);
  const hx=45+lean,hy=24+dy+p.hit*2;
  panel(c,[[hx-11,hy+4],[hx-9,hy-6],[hx-3,hy-11-b],[hx,hy-5],[hx+5,hy-9],[hx+9,hy-2],[hx+9,hy+4],[hx+15,hy+7],[hx+12,hy+14],[hx+2,hy+15],[hx-8,hy+10]],boar?bark:green,ink);
  panel(c,[[hx-7,hy],[hx-2,hy-6],[hx+1,hy],[hx+7,hy],[hx+10,hy+6],[hx+2,hy+10],[hx-5,hy+7]],boar?wood:jade);
  c.rect(hx+4,hy+3,3,2,p.prep?cream:gold);c.rect(hx+12,hy+8,3,2,ink);
  if(boar){panel(c,[[hx+7,hy+11],[hx+11,hy+14],[hx+14,hy+10],[hx+12,hy+7],[hx+11,hy+11]],cream,ink);for(let i=0;i<4;i++)panel(c,[[19+i*5+lean,25+dy],[21+i*5+lean,16+(i%2)*3+dy],[25+i*5+lean,27+dy]],green,ink);}
  else{panel(c,[[hx-7,hy-4],[hx-10,hy-11],[hx-4,hy-9],[hx,hy-15],[hx+1,hy-7]],green,ink);path(c,[[hx-7,hy-7],[hx-4,hy-6],[hx-1,hy-10]],leaf);}
  dots(c,[[22+lean,29+dy],[28+lean,25+dy],[38+lean,30+dy]],boar?gold:leaf);
 }
 function frog(c,p){
  const dy=p.prep*3-p.hit*3+p.breath,reach=p.prep*5+p.hit*7;
  limb(c,24,42,p.step*3-7,10,green,6);limb(c,40,42,-p.step*3+7,10,green,6);
  panel(c,[[22,26+dy],[37,24+dy],[44,35+dy],[41,46+dy],[25,47+dy],[19,38+dy]],dark,ink);
  panel(c,[[25,29+dy],[35,28+dy],[39,36+dy],[36,43+dy],[25,42+dy]],jade);
  panel(c,[[15,23+dy],[17,14+dy],[23,11+dy],[28,15+dy],[35,10+dy],[43,14+dy],[46,24+dy],[41,29+dy],[22,30+dy]],green,ink);
  panel(c,[[19,20+dy],[23,14+dy],[27,20+dy],[35,14+dy],[41,17+dy],[42,25+dy],[24,27+dy]],jade);
  c.rect(23,17+dy,3,3,cream);c.rect(36,16+dy,3,3,cream);c.rect(25,18+dy,1,2,ink);c.rect(38,17+dy,1,2,ink);
  path(c,[[22,25+dy],[30,26+dy],[39,24+dy]],dark);
  panel(c,[[22,32+dy],[15,34+dy],[16,38+dy],[28,36+dy]],green,ink);
  panel(c,[[38,31+dy],[46+reach,29+dy],[48+reach,33+dy],[40,37+dy]],green,ink);
  path(c,[[17,35+dy],[47+reach,32+dy]],wood);path(c,[[46+reach,23+dy],[50+reach,28+dy],[50+reach,37+dy],[46+reach,41+dy]],gold);
  path(c,[[46+reach,23+dy],[43+reach-p.prep*3,32+dy],[46+reach,41+dy]],cream);path(c,[[33,32+dy],[56,32+dy]],bark);dots(c,[[21,22+dy],[40,21+dy],[32,38+dy]],leaf);
 }
 function wasp(c,p){
  const lift=p.flap*7,lean=p.hit*7-p.prep*2;
  for(const side of [-1,1]){
   panel(c,[[31,25],[31+side*12,14-lift],[31+side*21,12-lift],[31+side*24,17-lift],[31+side*18,25],[31+side*6,29]],'#6c9c9f',ink);
   panel(c,[[31,24],[31+side*12,17-lift],[31+side*20,16-lift],[31+side*15,22],[31+side*5,27]],'#c5dfc9');
   path(c,[[31,25],[31+side*12,19-lift],[31+side*20,16-lift]],'#eef2d1');
   path(c,[[29,33],[31+side*13,38+p.flap*2],[31+side*15,42]],bark);
  }
  panel(c,[[22+lean,32],[23+lean,23],[32+lean,19],[40+lean,24],[43+lean,34],[38+lean,41],[29+lean,43],[23+lean,38]],bark,ink);
  panel(c,[[25+lean,25],[32+lean,22],[37+lean,25],[38+lean,29],[27+lean,29]],gold);
  panel(c,[[26+lean,33],[39+lean,32],[38+lean,37],[30+lean,40]],gold);
  panel(c,[[31+lean,42],[35+lean,50+p.hit*3],[37+lean,40]],cream,ink);
  panel(c,[[26+lean,21],[27+lean,15],[33+lean,12],[40+lean,16],[41+lean,23],[34+lean,27]],wood,ink);
  c.rect(35+lean,18,4,3,p.prep?cream:teal);path(c,[[29+lean,15],[26+lean,9],[22+lean,8]],bark);path(c,[[36+lean,14],[38+lean,8],[42+lean,7]],bark);
 }
 function stump(c,p){
  const dy=p.breath+p.prep*3-p.hit*4,spread=p.prep*4;
  limb(c,23,41,-5+p.step*3,11,bark,7);limb(c,39,41,5-p.step*3,11,bark,7);
  panel(c,[[21,28+dy],[40,27+dy],[43,44+dy],[34,49+dy],[22,44+dy],[18,36+dy]],bark,ink);
  panel(c,[[25,29+dy],[36,30+dy],[37,40+dy],[28,44+dy]],wood);path(c,[[27,32+dy],[29,39+dy]],gold);
  for(const [x,sign]of [[21,-1],[40,1]])panel(c,[[x,32+dy],[x+sign*(8+spread),27+dy],[x+sign*(13+spread),30+dy],[x+sign*8,36+dy],[x,38+dy]],green,ink);
  panel(c,[[10,26+dy],[13,17+dy],[23,10+dy],[34,8+dy],[45,14+dy],[51,24+dy],[46,30+dy],[30,32+dy],[15,30+dy]],dark,ink);
  panel(c,[[12,23+dy],[18,16+dy],[29,11+dy],[36,12+dy],[45,19+dy],[47,24+dy],[35,22+dy],[24,27+dy]],green);
  panel(c,[[19,18+dy],[29,12+dy],[35,13+dy],[32,17+dy],[24,19+dy]],jade);
  c.rect(23,33+dy,3,3,gold);c.rect(35,33+dy,3,3,gold);const mouth=2+p.prep*4;c.rect(28,39+dy,5,mouth,p.prep?teal:ink);
  dots(c,[[18,24+dy],[22,19+dy],[38,18+dy],[43,23+dy],[31,15+dy]],leaf);
 }
 function mantis(c,p){
  const dy=p.breath+p.prep*2-p.hit*2,reach=p.hit*14-p.prep*6;
  for(const [x,sgn]of [[24,-1],[39,1]]){limb(c,x,40,sgn*8+p.step*sgn*5,14,dark,3);path(c,[[x,42],[x+sgn*9,49],[x+sgn*13+p.step*sgn*4,54]],jade);}
  panel(c,[[26,20+dy],[36,20+dy],[42,35+dy],[36,46+dy],[28,47+dy],[21,38+dy]],dark,ink);
  panel(c,[[26,24+dy],[33,22+dy],[38,34+dy],[32,43+dy],[26,37+dy]],green);
  panel(c,[[29,24+dy],[35,29+dy],[32,38+dy],[28,34+dy]],'#b77fa1');
  panel(c,[[24,27+dy],[14-reach/2,22+dy],[11-reach/2,29+dy],[19,38+dy],[23,34+dy]],green,ink);
  panel(c,[[37,26+dy],[47+reach,21+dy],[53+reach,25+dy],[46+reach,38+dy],[44+reach,29+dy],[38,33+dy]],jade,ink);
  path(c,[[47+reach,22+dy],[51+reach,25+dy],[46+reach,34+dy]],cream);
  panel(c,[[22,20+dy],[19,13+dy],[24,8+dy],[30,11+dy],[35,6+dy],[43,12+dy],[41,19+dy],[32,24+dy]],'#8d607d',ink);
  panel(c,[[23,13+dy],[27,11+dy],[31,14+dy],[35,10+dy],[40,13+dy],[37,18+dy],[29,19+dy]],'#d39cb4');
  c.rect(26,15+dy,3,2,cream);c.rect(36,14+dy,3,2,cream);path(c,[[25,9+dy],[24,3+dy],[20,1+dy]],jade);path(c,[[37,9+dy],[40,2+dy],[44,2+dy]],jade);
 }
 function guardian(c,p){
  const lean=p.hit*5-p.prep*3,dy=p.breath+p.prep*4+p.recover*3;
  limb(c,32,65,p.step*5-4,19,bark,12);limb(c,53,65,-p.step*5+4,19,bark,12);
  panel(c,[[24+lean,32+dy],[40+lean,25+dy],[60+lean,32+dy],[65+lean,57+dy],[56+lean,72+dy],[31+lean,73+dy],[20+lean,57+dy]],dark,ink);
  panel(c,[[30+lean,37+dy],[43+lean,30+dy],[57+lean,37+dy],[54+lean,57+dy],[43+lean,66+dy],[31+lean,57+dy]],wood);
  for(let i=0;i<3;i++)path(c,[[34+i*7+lean,40+dy],[32+i*7+lean,53+dy],[36+i*7+lean,61+dy]],gold);
  panel(c,[[24+lean,35+dy],[13+lean,38+dy],[9+lean,56+dy],[17+lean,68+dy],[25+lean,61+dy],[28+lean,45+dy]],green,ink);
  panel(c,[[57+lean,36+dy],[68+lean,34-p.prep*17+p.hit*25],[74+lean,41-p.prep*17+p.hit*25],[68+lean,56+dy],[60+lean,56+dy]],bark,ink);
  const cy=27-p.prep*16+p.hit*34;
  panel(c,[[65,cy-5],[78,cy-9],[85,cy-4],[85,cy+17],[75,cy+23],[64,cy+17]],bark,ink);panel(c,[[67,cy-4],[77,cy-6],[82,cy-2],[76,cy+2]],gold);path(c,[[70,cy+4],[70,cy+14],[77,cy+18]],wood);
  panel(c,[[28+lean,31+dy],[29+lean,18+dy],[36+lean,10+dy],[51+lean,12+dy],[59+lean,23+dy],[56+lean,36+dy],[43+lean,42+dy],[33+lean,38+dy]],bark,ink);
  panel(c,[[32+lean,22+dy],[37+lean,15+dy],[48+lean,16+dy],[53+lean,22+dy],[50+lean,26+dy],[36+lean,25+dy]],green);
  c.rect(35+lean,28+dy,5,3,gold);c.rect(47+lean,28+dy,5,3,gold);panel(c,[[39+lean,32+dy],[48+lean,32+dy],[49+lean,36+dy],[40+lean,37+dy]],wood);
  for(const [x,y]of [[16,43],[24,38],[33,18],[51,17],[52,62]]){panel(c,[[x-3+lean,y+dy],[x+lean,y-5+dy],[x+4+lean,y-1+dy],[x+1+lean,y+3+dy]],green,ink);dots(c,[[x+lean,y-2+dy]],leaf);}
 }
 function stag(c,p,phase){
  const dy=6+p.breath+p.prep*4-p.cast*5+p.recover*2,lean=p.hit*5-p.prep*2,glow=phase===1?jade:phase===2?'#75ccd9':'#f1c47d';
  for(const [x,sgn]of [[36,1],[62,-1]])limb(c,x,70,p.step*sgn*4,28,dark,5);
  panel(c,[[25+lean,44+dy],[38+lean,34+dy],[60+lean,36+dy],[70+lean,49+dy],[65+lean,72+dy],[52+lean,80+dy],[33+lean,74+dy],[22+lean,59+dy]],bark,ink);
  panel(c,[[29+lean,47+dy],[40+lean,39+dy],[57+lean,40+dy],[62+lean,52+dy],[52+lean,68+dy],[34+lean,64+dy]],wood);
  limb(c,32+lean,69+dy,-p.step*4,29-dy,bark,6);limb(c,56+lean,72+dy,p.step*4,26-dy,bark,6);
  panel(c,[[56+lean,44+dy],[59+lean,27+dy],[67+lean,19+dy],[77+lean,26+dy],[77+lean,39+dy],[68+lean,55+dy]],green,ink);
  panel(c,[[61+lean,34+dy],[67+lean,25+dy],[73+lean,28+dy],[72+lean,38+dy],[66+lean,46+dy]],jade);
  panel(c,[[60+lean,26+dy],[58+lean,17+dy],[65+lean,12+dy],[77+lean,15+dy],[81+lean,22+dy],[87+lean,28+dy],[84+lean,34+dy],[74+lean,32+dy],[68+lean,27+dy]],bark,ink);
  path(c,[[66+lean,18+dy],[75+lean,19+dy],[79+lean,25+dy]],gold);c.rect(76+lean,23+dy,4,2,glow);c.rect(84+lean,29+dy,3,2,ink);
  for(const [base,sign]of [[64,-1],[73,1]]){
   const sway=p.cast*sign*4;
   path(c,[[base+lean,18+dy],[base+sign*5+sway+lean,10+dy],[base+sign*11+sway+lean,6+dy],[base+sign*13+sway+lean,1+dy]],wood);
   path(c,[[base+sign*5+sway+lean,10+dy],[base+sign*5+sway+lean,2+dy],[base+sign*2+sway+lean,0+dy]],gold);
   path(c,[[base+sign*8+sway+lean,7+dy],[base+sign*16+sway+lean,7+dy],[base+sign*18+sway+lean,3+dy]],glow);
  }
  panel(c,[[39+lean,49+dy],[46+lean,43+dy],[53+lean,50+dy],[50+lean,61+dy],[43+lean,66+dy],[38+lean,59+dy]],dark,ink);
  panel(c,[[45+lean,47+dy],[49+lean,52+dy],[47+lean,59+dy],[43+lean,62+dy],[41+lean,56+dy]],glow);path(c,[[45+lean,50+dy],[44+lean,57+dy]],cream);
  for(let i=0;i<5;i++){const x=28+i*6+lean,y=42+(i%2)*3+dy;panel(c,[[x-4,y],[x,y-7-(phase-1)*2],[x+5,y-2],[x+2,y+5]],green,ink);path(c,[[x,y-4],[x+1,y]],glow);}
  if(phase>1)for(const [x,y]of [[27,58],[54,64],[65,39]])dots(c,[[x+lean,y+dy],[x+1+lean,y-2+dy]],glow);
 }
 function draw(type,state,k,phase){const p=pose(state,k);p.prep+=p.stagger*.4;p.recover+=p.stagger*.5;p.breath+=p.recover*3;p.step+=p.recover*.35;p.prep+=p.recover*.35;const boss=type==='cervalAntigo',mini=type==='guardiaoPonte';return frame(boss?104:mini?90:76,boss?114:mini?92:62,c=>{
  if(type==='loboMusgo'||type==='javaliCasca')wolf(c,p,type==='javaliCasca');
  else if(type==='sapoRibeiro')frog(c,p);else if(type==='vespaAmbar')wasp(c,p);else if(type==='tocoVivo')stump(c,p);else if(type==='louvaOrquidea')mantis(c,p);else if(mini)guardian(c,p);else stag(c,p,phase);
  const palette={[bark]:[wood,'#443e36'],[wood]:[gold,'#735b48'],[green]:[jade,'#3d604c'],[jade]:[leaf,'#609169'],[dark]:[green,'#203d38']};
  const material=new Map(Object.entries(palette).map(([col,v])=>[parseInt(col.slice(1),16),v]));
  for(let y=3;y<(boss?109:mini?87:57);y++)for(let x=3;x<(boss?100:mini?86:71);x++){
   const rgb=c.get(x,y);if(!rgb)continue;const colors=material.get((rgb[0]<<16)|(rgb[1]<<8)|rgb[2]);if(!colors)continue;
   const t=(x*17+Math.floor(y/3)*23)%47;
   const above=c.get(x,y-1),same=above&&above.every((v,i)=>v===rgb[i]);
   if(!same&&(x+y)%3===0)c.set(x,y,colors[0]);
   else if(t===3||t===4)c.set(x,y,colors[0]);
   else if(t===20&&y%3!==0)c.set(x,y,colors[1]);
  }
 });}
 function sheet(type,phase=1){if(!types.includes(type))return null;const key=type+phase;if(cache[key])return cache[key];const data={anchor:type==='cervalAntigo'?[51,106]:type==='guardiaoPonte'?[44,85]:[33,54]};for(const [state,n]of Object.entries(cycles))data[state]=Array.from({length:n},(_,i)=>draw(type,state,i/(n-1||1),phase));return cache[key]=data;}
 function select(e,w,reduced){
  const data=sheet(e.type,e.boss?(w.bossState?.phase||1):1);if(!data)return null;
  let state=e.boss&&w.bossState?.cast?'cast':e.state;
  if(state==='chase'||e.walking)state='walk';if(!cycles[state])state='idle';
  const frames=data[state],loop=state==='idle'||state==='walk';
  const cfg=root.AuroraCombat.enemyTuning(e),duration=state==='cast'?.85:state==='stagger'?.28:cfg[state]||.55;
  const i=reduced?0:loop?Math.floor(w.time*(state==='walk'?10:e.type==='vespaAmbar'?18:4)+e.id)%frames.length:Math.min(frames.length-1,Math.floor((e.boss&&w.bossState?.cast?w.bossState.cast.t:e.t)/duration*frames.length));
  return{data,img:frames[Math.max(0,i)],state};
 }
 function enemy(g,e,q,w,reduced){
  const selected=select(e,w,reduced);if(!selected)return false;const{data,img,state}=selected,boss=e.type==='cervalAntigo',mini=e.type==='guardiaoPonte';g.save();
  const death=e.dying<0?0:Math.min(1,e.dying/.6);g.globalAlpha*=1-death;
  g.fillStyle='rgba(8,16,25,.4)';g.beginPath();g.ellipse(q.x,q.y,boss?23:mini?20:12,boss?7:4,0,0,Math.PI*2);g.fill();
  const fly=e.type==='vespaAmbar'?13:0,flip=root.AuroraRoomModel.worldToScreen(e.dir).x<0;
  if(['telegraph','cast'].includes(state))root.AuroraLumen.glow(g,q.x,q.y-(boss?40:22),boss?29:14,boss?'#88d7d5':'#e6c98e',.25);
  const fx=w.time-e.hitAt<.09?'flash':e.chilled>0?'cold':null;blit(g,img,q.x,q.y-fly+death*4,...data.anchor,flip,fx);g.restore();return true;
 }
 function portrait(g,type,size){const data=sheet(type);if(!data)return false;const img=data.idle[0],[x,y,w,h]=bounds(img),s=Math.min((size-5)/w,(size-5)/h);g.save();g.imageSmoothingEnabled=false;g.drawImage(img,x,y,w,h,Math.round((size-w*s)/2),Math.round((size-h*s)/2),Math.round(w*s),Math.round(h*s));g.restore();return true;}
 root.AuroraForestCreatures={sheet,select,enemy,portrait,cycles,types};
})(window);
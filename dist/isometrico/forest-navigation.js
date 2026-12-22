/* Perseguição com caminho estável, direção amortecida e fila nas pontes. Sem teleporte. */
(function(root){
 'use strict';
 const D=root.AuroraDungeon||require('../masmorra/dungeon.js');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const data=e=>root.AuroraForest.enemyData[e.type];
 const live=e=>e.dying<0;
 function point(room,e){const axis=room.forest.riverAxis==='x';return {u:axis?e.x:e.y,v:axis?e.y:e.x,c:axis?256:191,lane:axis?192:256};}
 function bridgeNear(room,e,pad=22){return root.AuroraForest.onBridge(room,e.x,e.y,-pad);}
 function free(room,a,b,r,fly){const p=D.sweep(room,a.x,a.y,b.x-a.x,b.y-a.y,r,false,false,fly);return !p.hit;}
 function move(w,e,cfg,dt){
  const radius=cfg.radius-2,fly=!!cfg.fly,N=e.forestNav||(e.forestNav={timer:0,vx:0,vy:0,stalled:0,lastX:e.x,lastY:e.y}),h=w.hero;
  N.timer=Math.max(0,N.timer-dt);const traveled=Math.hypot(e.x-N.lastX,e.y-N.lastY);N.lastX=e.x;N.lastY=e.y;
  N.stalled=traveled<.06?N.stalled+dt:0;
  let target=h;
  if(free(w.room,e,h,radius,fly)){N.path=null;N.stalled=0;}
  else{
   if(!N.path||!N.timer||N.stalled>.6||Math.hypot(h.x-(N.goalX??h.x),h.y-(N.goalY??h.y))>30){
    N.path=D.findPath(w.room,e,h,radius,fly);N.timer=.42+(e.id%5)*.025;N.goalX=h.x;N.goalY=h.y;N.stalled=0;
   }
   if(N.path.length){
    while(N.path.length>1&&Math.hypot(N.path[0].x-e.x,N.path[0].y-e.y)<7)N.path.shift();
    for(let i=N.path.length-1;i>0;i--)if(free(w.room,e,N.path[i],radius,fly)){N.path.splice(0,i);break;}
    target=N.path[0];
   }
  }
  let dx=target.x-e.x,dy=target.y-e.y,length=Math.hypot(dx,dy)||1,sx=dx/length,sy=dy/length,speed=cfg.speed||cfg.moveSpeed||32;
  const onDeck=!fly&&root.AuroraForest.onBridge(w.room,e.x,e.y),nearDeck=!fly&&bridgeNear(w.room,e);
  let pace=1;
  if(nearDeck){
   const p=point(w.room,e),goal=point(w.room,target),direction=Math.sign(goal.u-p.u)||Math.sign(point(w.room,h).u-p.u)||1;
   if(onDeck){const correction=clamp((p.lane-p.v)*.1,-.5,.5);if(w.room.forest.riverAxis==='x')sy+=correction;else sx+=correction;}
   for(const other of w.enemies){
    if(other===e||!live(other)||data(other)?.fly||!bridgeNear(w.room,other,8))continue;
    const o=point(w.room,other),ahead=(o.u-p.u)*direction,gap=radius+(data(other)?.radius||10)-2+5;
    if(ahead>0&&ahead<gap+22&&Math.abs(o.v-p.v)<25)pace=Math.min(pace,clamp((ahead-gap)/18,0,1));
   }
  }else{
   // Soft local avoidance is perpendicular to travel, so it cannot cancel forward progress.
   for(const other of w.enemies){
    if(other===e||!live(other)||!!data(other)?.fly!==fly)continue;
    const ox=e.x-other.x,oy=e.y-other.y,d=Math.hypot(ox,oy),gap=radius+(data(other)?.radius||10)+5;
    if(d>0&&d<gap+10){const side=Math.sign(ox*(-sy)+oy*sx)||((e.id||0)<(other.id||0)?-1:1),force=(1-d/(gap+10))*.65;sx+=-dy/length*side*force;sy+=dx/length*side*force;}
   }
  }
  const m=Math.hypot(sx,sy)||1,blend=1-Math.exp(-dt*(pace<.1?25:12));
  N.vx+=(sx/m*speed*pace-N.vx)*blend;N.vy+=(sy/m*speed*pace-N.vy)*blend;
  const p=D.sweep(w.room,e.x,e.y,N.vx*dt,N.vy*dt,radius,false,false,fly);
  if(p.hit){const direct=D.sweep(w.room,e.x,e.y,sx/m*speed*pace*dt,sy/m*speed*pace*dt,radius,false,false,fly);if(Math.hypot(direct.x-e.x,direct.y-e.y)>Math.hypot(p.x-e.x,p.y-e.y)){p.x=direct.x;p.y=direct.y;}N.timer=Math.min(N.timer,.12);}
  e.x=p.x;e.y=p.y;
 }
 function separate(w,dt){
  const actors=w.enemies.filter(live);
  for(let pass=0;pass<2;pass++)for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
   const a=actors[i],b=actors[j],ac=data(a),bc=data(b);if(!ac||!bc||!!ac.fly!==!!bc.fly)continue;
   let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),gap=ac.radius+bc.radius-1;if(d>=gap)continue;
   if(!ac.fly&&(bridgeNear(w.room,a,0)||bridgeNear(w.room,b,0))){const x=w.room.forest.riverAxis==='x';dx=x?(Math.sign(dx)||1):0;dy=x?0:(Math.sign(dy)||1);d=Math.max(.01,x?Math.abs(b.x-a.x):Math.abs(b.y-a.y));}else{dx/=d||1;dy/=d||1;if(!d)dx=1;}
   const push=Math.min((gap-d)*.25,dt*38);
   for(const [e,cfg,sign]of [[a,ac,-1],[b,bc,1]]){const p=D.sweep(w.room,e.x,e.y,dx*push*sign,dy*push*sign,cfg.radius-2,false,false,!!cfg.fly);e.x=p.x;e.y=p.y;}
  }
 }
 const api={move,separate,point};root.AuroraForestNavigation=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

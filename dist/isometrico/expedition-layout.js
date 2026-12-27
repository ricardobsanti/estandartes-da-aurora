/* Salas de exploração mudam de posição; encontros e acessos dependentes mantêm seus vínculos. */
(function(root){
 'use strict';
 const D=root.AuroraDungeon||require('../masmorra/dungeon.js');
 const groups={archive:[['tide','lantern'],['coral','crypt'],['lantern','coral']],glasshouse:[['trellis','briar','nursery'],['vines','spores','antechamber']],forest:[['fernTrail','grove','hollow','oldRuins','riverBend','rootBridge','ferry'],['highCanopy','maze']]};
 function arrange(definitions,id,seed){
  const result=Object.fromEntries(Object.entries(definitions).map(([key,d])=>[key,{...d,doors:[...d.doors]}])),random=D.rng((seed>>>0)^Array.from(id).reduce((n,c)=>n*31+c.charCodeAt(0),17));
  for(const keys of groups[id]||[]){
   const ids=keys.filter(k=>result[k]),slots=ids.map(k=>({gx:result[k].gx,gy:result[k].gy,doors:[...result[k].doors]})),order=[...ids];
   for(let n=order.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[order[n],order[j]]=[order[j],order[n]];}
   // Avoid the fully unchanged exploration sequence for this expedition.
   if(order.every((key,n)=>key===ids[n])&&order.length>2)order.push(order.shift());
   order.forEach((key,n)=>Object.assign(result[key],slots[n]));
  }
  return result;
 }
 function clearEntrances(room){
  if(room.forest)return;
  const inward={n:[0,1],s:[0,-1],w:[1,0],e:[-1,0]};
  const touches=p=>Object.keys(room.doors).some(dir=>{const door=D.DOOR[dir],[dx,dy]=inward[dir];return [10,20,30,40].some(n=>D.blockedLocal({...room,props:[p],gap:null},door.x+dx*n,door.y+dy*n,8,true,true,true));});
  for(const p of room.props){if(p.broken||!(p.r||p.footprint||p.blockers?.length)||!touches(p))continue;
   const old={x:p.x,y:p.y},others={...room,props:room.props.filter(q=>q!==p)},radius=Math.max(8,p.r||8);
   for(const [dx,dy]of [[0,-38],[0,38],[-38,0],[38,0],[0,-64],[0,64],[-64,0],[64,0]]){
    p.x=old.x+dx;p.y=old.y+dy;
    if(!touches(p)&&!D.blockedLocal(others,p.x,p.y,radius,false,true,true)&&!room.spawns.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<radius+22))break;
    p.x=old.x;p.y=old.y;
   }
   for(const light of room.lights||[])if(light.x===old.x&&light.y===old.y){light.x=p.x;light.y=p.y;}
  }
 }
 const api={arrange,groups,clearEntrances};root.AuroraExpeditionLayout=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

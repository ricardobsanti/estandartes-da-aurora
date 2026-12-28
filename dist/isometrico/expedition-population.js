/* Sorteio por expedição: conserva encontros/recompensas e reserva a circulação. */
(function(root){
 'use strict';
 const D=root.AuroraDungeon||require('../masmorra/dungeon.js'),C=root.AuroraCombat||require('../masmorra/combat.js');
 const ARRIVAL={x:268,y:268};
 const hash=(s)=>Array.from(s).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);
 const rng=(room,key)=>D.rng((room.populationSeed||0)^hash(key));
 function segment(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a[0]-dx*t,p.y-a[1]-dy*t);}
 function reserved(room,p,radius=6){
  const F=root.AuroraForest,dirs=new Set([...Object.keys(room.doors),...(room.traversal?.platforms||[]).map(p=>p.secret).filter(Boolean)]);
  for(const dir of dirs){const d=D.DOOR[dir];if(Math.hypot(p.x-d.x,p.y-d.y)<radius+66)return true;}
  // Onde a Aurora chega pelo portal: um baú sorteado ali a prendia logo no começo (0.57.1).
  if(room.arrival&&Math.hypot(p.x-room.arrival.x,p.y-room.arrival.y)<radius+44)return true;
  if(room.forest&&F.onBridge(room,p.x,p.y,-radius-18))return true;
  if(room.gap&&p.y>room.gap.near-radius-14&&p.y<room.gap.far+radius+14)return true;
  for(const deck of room.traversal?.platforms||[])if(segment(p,deck.from,deck.to||deck.from)<Math.max(deck.w,deck.d)/2+radius+16)return true;
  for(const plate of room.garden?.plates||[])if(Math.hypot(p.x-plate.x,p.y-plate.y)<radius+28)return true;
  for(const plant of room.garden?.plants||[])if(Math.hypot(p.x-plant.x,p.y-plant.y)<radius+24)return true;
  for(const prop of room.props)if((prop.healing||prop.record||['forestTotem','forestSluice'].includes(prop.kind)||prop.kind.startsWith('light'))&&Math.hypot(p.x-prop.x,p.y-prop.y)<radius+34)return true;
  return false;
 }
 function safe(room,p,radius=6,{hazards=true,occupied=[]}={}){
  if(reserved(room,p,radius)||D.blockedLocal(room,p.x,p.y,radius+3,false))return false;
  if(hazards)for(const tr of room.traps||[])if(Math.abs(p.x-tr.x)<tr.w/2+radius+4&&Math.abs(p.y-tr.y)<tr.d/2+radius+4)return false;
  return !occupied.some(o=>Math.hypot(p.x-o.x,p.y-o.y)<radius+(o.radius||10)+12);
 }
 function candidates(room,key){const random=rng(room,key),points=[];for(let i=0;i<180;i++)points.push({x:D.INNER.x0+26+random()*(D.INNER.x1-D.INNER.x0-52),y:D.INNER.y0+26+random()*(D.INNER.y1-D.INNER.y0-52)});return points;}
 function region(room,original,p){
  if(room.gap&&Math.sign(original.y-(room.gap.near+room.gap.far)/2)!==Math.sign(p.y-(room.gap.near+room.gap.far)/2))return false;
  if(room.forest?.water){const F=root.AuroraForest,x=room.forest.riverAxis==='x',side=q=>Math.sign((x?q.x:q.y)-F.river(room,x?q.y:q.x).center);if(side(original)&&side(p)!==side(original))return false;}
  return true;
 }
 function choose(room,key,radius,options={}){
  const list=candidates(room,key),original=options.original;
  if(original)list.sort((a,b)=>Math.abs(Math.hypot(a.x-original.x,a.y-original.y)-55)-Math.abs(Math.hypot(b.x-original.x,b.y-original.y)-55));
  return list.find(p=>(!options.limit||Math.hypot(p.x-original.x,p.y-original.y)<=options.limit)&&(!original||region(room,original,p))&&safe(room,p,radius,options)&&(!options.accept||options.accept(p)));
 }
 function routeGuard(room){
  const base={...room,props:[...room.props]},pairs=[];
  for(const radius of [6,room.forest?15:12]){
   const anchors=Object.keys(room.doors).map(dir=>D.entryPoint(D.OPPOSITE[dir])).concat(room.arrival||[]).filter(p=>!D.blockedLocal(base,p.x,p.y,radius,false));
   for(let i=0;i<anchors.length;i++)for(let j=i+1;j<anchors.length;j++)if(D.findPath(base,anchors[i],anchors[j],radius).length)pairs.push([anchors[i],anchors[j],radius]);
  }
  return point=>{const trial={...base,props:[...base.props,{...point,footprint:{w:29,d:20}}]};return pairs.every(([a,b,radius])=>D.findPath(trial,a,b,radius).length>0);};
 }
 function prepare(w){
  const first=w.floor.start;if(first&&!first.bounds)first.arrival={...ARRIVAL};
  for(const room of w.floor.rooms.values()){
   if(room.populationReady)continue;room.populationSeed=(w.floor.seed>>>0)^hash(room.id);room.populationReady=true;room.populationReward=0;room.populationDrop=0;
   const occupied=[];
   for(const [i,chest]of room.props.filter(p=>p.chest).entries()){
    const index=room.props.indexOf(chest);room.props.splice(index,1);
    const point=choose(room,'chest:'+i,24,{occupied,accept:routeGuard(room)});
    if(point)Object.assign(chest,point);room.props.splice(index,0,chest);occupied.push({...chest,radius:22});
   }
   for(const [i,spawn]of room.spawns.entries()){
    const cfg=C.enemyTuning(spawn),radius=cfg.radius||10,original={x:spawn.x,y:spawn.y},limit=spawn.boss?(room.forest?.water?96:32):room.forest?.miniboss?46:0;
    let point=choose(room,'enemy:'+i,radius,{original,limit,occupied});
    // Dense trap rooms retain the authored hazard exposure only if no safe area fits the encounter.
    if(!point)point=choose(room,'enemy-fallback:'+i,radius,{original,limit,occupied,hazards:false});
    if(point)Object.assign(spawn,point);occupied.push({...spawn,radius});
   }
   room.populationManifest={enemies:room.spawns.map(s=>({type:s.type,x:s.x,y:s.y,boss:!!s.boss})),chests:room.props.filter(p=>p.chest).map(p=>({x:p.x,y:p.y,table:p.lootTable}))};
  }
 }
 function next(room,key){const n=room[key]||0;room[key]=n+1;return n;}
 // Na sala grande o prêmio aparece perto da Aurora, à vista.
 function rewardPoint(w){return choose(w.room,'reward:'+next(w.room,'populationReward'),24,{...(w.room.bounds?{original:{x:w.hero.x,y:w.hero.y},limit:170}:{}),occupied:[{...w.hero,radius:15}],accept:routeGuard(w.room)});}
 function settle(w,item){
  if(item.expeditionSettled)return;item.expeditionSettled=true;
  if(safe(w.room,item,3))return;
  const random=rng(w.room,'drop:'+next(w.room,'populationDrop')),origin={x:item.x,y:item.y};
  for(let radius=10;radius<=160;radius+=10)for(let i=0;i<18;i++){
   const angle=random()*Math.PI*2,p={x:origin.x+Math.cos(angle)*radius,y:origin.y+Math.sin(angle)*radius};if(safe(w.room,p,3)){Object.assign(item,p);item.vx=item.vy=0;return;}
  }
  const point=choose(w.room,'drop-safe:'+(w.room.populationDrop||0),3);if(point)Object.assign(item,point);item.vx=item.vy=0;
 }
 const api={ARRIVAL,prepare,reserved,safe,choose,rewardPoint,settle};root.AuroraExpeditionPopulation=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

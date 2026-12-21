/* Ponte: mola amortecida por carga; o mesmo perfil inteiro sustenta tábuas e pés. */
(function(root){
 'use strict';
 function active(room){return !!room?.forest?.water&&room.forest.design?.bridge!=='stone';}
 function state(room){return room.forest.bridgeMotion||(room.forest.bridgeMotion={sink:0,velocity:0,load:0,cooldown:0});}
 function across(room,x,y){return room.forest.riverAxis==='x'?x:y;}
 function envelope(room,u){const center=room.forest.riverAxis==='x'?256:191,t=Math.max(0,Math.min(1,(u-center+56)/112));return Math.sin(t*Math.PI);}
 function deck(room,u){const center=room.forest.riverAxis==='x'?256:191,n=Math.max(0,Math.min(17,Math.floor((u-center+56)/6)));return Math.round(4+Math.sin(n/17*Math.PI)*2+(active(room)?(room.forest.bridgeMotion?.sink||0)*Math.sin(n/17*Math.PI):0));}
 function height(room,x,y){return root.AuroraForest.onBridge(room,x,y)?deck(room,across(room,x,y)):0;}
 function mass(actor,hero){if(actor===hero)return 1;const cfg=root.AuroraForest.enemyData[actor.type];return !cfg||cfg.fly||actor.dying>=0?0:Math.max(.5,Math.min(2.7,(cfg.radius/9)**2*.6));}
 function creak(w,s,volume){if(s.cooldown>0)return;w.events.push({type:'forestBridgeCreak',volume:Math.min(.55,volume)});s.cooldown=.85;}
 function update(w,dt){
  if(!active(w.room))return;const s=state(w.room),F=root.AuroraForest;let load=0;
  for(const a of [w.hero,...w.enemies])if(!(a.lift>1)&&a.state!=='jump'&&a.state!=='dead'&&F.onBridge(w.room,a.x,a.y))load+=mass(a,w.hero)*envelope(w.room,across(w.room,a.x,a.y));
  s.cooldown=Math.max(0,s.cooldown-dt);if(load>.1&&s.load<.1)creak(w,s,.18+load*.08);
  s.load=load;const target=-Math.min(2.5,load*.85);
  if(root.AuroraIso?.reduced){s.sink=0;s.velocity=0;return;}
  const steps=Math.max(1,Math.ceil(dt/(1/120))),step=Math.min(.1,dt)/steps;
  for(let i=0;i<steps;i++){s.velocity+=((target-s.sink)*55-s.velocity*11)*step;s.sink+=s.velocity*step;s.sink=Math.max(-2.75,Math.min(.5,s.sink));}
  if(load===0&&Math.abs(s.sink)<.005&&Math.abs(s.velocity)<.01){s.sink=0;s.velocity=0;}
 }
 function foot(w,actor){if(!active(w.room)||!root.AuroraForest.onBridge(w.room,actor.x,actor.y))return;const s=state(w.room),weight=mass(actor,w.hero);if(!weight)return;s.velocity-=.7*weight*envelope(w.room,across(w.room,actor.x,actor.y));creak(w,s,.13+weight*.07);}
 const api={active,state,deck,height,envelope,mass,update,foot};root.AuroraForestBridge=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

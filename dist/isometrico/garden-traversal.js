/* Superfícies móveis e acessos elevados dos Jardins de Vidro. */
(function(root) {
  'use strict';
  const D = root.AuroraDungeon || require('../masmorra/dungeon.js');
  const contains = (p,x,y,cx=p.x,cy=p.y) => Math.abs(x-cx)<=p.w/2-1 && Math.abs(y-cy)<=p.d/2-1;
  const overGap = (room,y) => !!room.gap && y>room.gap.near && y<room.gap.far;
  const mix = (from,to,k) => from+(to-from)*k;
  const approach = (from,to,step) => from+Math.max(-step,Math.min(step,to-from));
  const recoveryTime=.38;
  const settlingTime=.16;
  const height = p => p ? p.z-1.5*Math.sin(Math.PI*p.settle/settlingTime) : 0;

  function setup(room, definition) {
    if (!definition) return;
    room.gap=definition.gap;
    room.traversal={
      clock:0, returnFrom:definition.returnFrom,
      platforms:definition.platforms.map(p=>({...p,x:p.from[0],y:p.from[1],vx:0,vy:0,settle:0})).sort((a,b)=>b.z-a.z),
    };
  }
  function enter(world,fromDir) {
    const h=world.hero;
    if (h.air || h.state==='sinking') Object.assign(h,{state:'move',t:0,lift:0});
    h.platform=null;h.air=null;
    world.secretExit=null;
    const area=world.room.traversal;
    if (!area) return;
    const point=area.returnFrom;
    if (point?.dir===fromDir) Object.assign(h,{x:point.x,y:point.y});
    area.bank=world.room.gap && h.y>=world.room.gap.far?'far':'near';
  }
  function position(p,time) {
    if (!p.to) return p.from;
    const dwell=.9,leg=dwell+p.travel,cycle=time%(2*leg);
    const k=Math.max(0,(cycle%leg-dwell)/p.travel);
    const motion=k*k*(3-2*k);
    const u=cycle<leg?motion:1-motion;
    return [mix(p.from[0],p.to[0],u),mix(p.from[1],p.to[1],u)];
  }
  function advance(world,dt,clockDt=dt) {
    const area=world.room.traversal;
    if (!area) return;
    area.clock+=clockDt;
    for (const p of area.platforms) {
      p.prevX=p.x;p.prevY=p.y;p.prevZ=height(p);
      p.settle=Math.max(0,p.settle-dt);
      const [x,y]=position(p,area.clock);
      const dx=x-p.x,dy=y-p.y;
      p.vx=dt?dx/dt:0;p.vy=dt?dy/dt:0;
      if (world.hero.platform===p) {
        world.hero.x+=dx;world.hero.y+=dy;
      }
      p.x=x;p.y=y;
    }
  }
  function launch(world,vx,vy,vz) {
    const h=world.hero,p=h.platform;
    h.air={x:vx+(p?.vx||0),y:vy+(p?.vy||0),z:height(p),vz};
    h.platform=null;
    h.state='jump';h.t=0;h.lift=h.air.z;
  }
  function leaveDeck(world,dx,dy,dt) {
    const h=world.hero,p=h.platform;
    if (p && !contains(p,h.x,h.y)) launch(world,dx/dt,dy/dt,0);
  }
  function land(world,p) {
    world.hero.platform=p;
    p.settle=settlingTime;
    world.events.push({type:'platformLand'});
    if (!p.secret) return;
    const next=D.neighbor(world.floor,world.room,p.secret);
    if (!next) return;
    if (!next.discovered) world.events.push({type:'gardenSecret'});
    next.discovered=true;
    world.secretExit=p.secret;
  }
  function catchDeck(world,x,y,z,nextZ) {
    const h=world.hero;
    for (const p of world.room.traversal.platforms) {
      if (p.secret&&!world.doorsOpen) continue;
      const prevZ=p.prevZ??height(p),top=height(p);
      const above=z-prevZ,below=top-nextZ;
      if (above<0||below<0||above+below<=0) continue;
      const k=above/(above+below);
      const px=mix(p.prevX??p.x,p.x,k),py=mix(p.prevY??p.y,p.y,k);
      const stepX=mix(x,h.x,k),stepY=mix(y,h.y,k);
      if (!contains(p,stepX,stepY,px,py)) continue;
      h.x=stepX+(p.x-px);h.y=stepY+(p.y-py);
      return p;
    }
    return null;
  }
  function beginFall(world) {
    const h=world.hero;
    h.air=null;h.platform=null;
    h.state='sinking';h.t=0;h.lift=0;
    h.invul=Math.max(h.invul,recoveryTime+.25);
    world.fx.push({kind:'splash',x:h.x,y:h.y,t:0,seed:1,material:'ichor',power:.8,dx:0,dy:0});
    world.events.push({type:'gardenSplash'});
  }
  function recover(world) {
    const {room,hero:h}=world;
    if (h.state!=='sinking') return false;
    h.lift=-14*Math.min(1,h.t/recoveryTime);
    if(h.t>=recoveryTime){
      const dock=room.traversal.bank==='far'?room.gap.far+12:room.gap.near-16;
      Object.assign(h,{x:room.gap.dockX,y:dock,lift:0,state:'move',t:0});
      world.events.push({type:'gardenRescue'});
    }
    return true;
  }
  function finish(world,p) {
    const h=world.hero;
    h.air=null;h.state='move';h.t=0;h.lift=0;
    if (p) land(world,p);
    world.events.push({type:'jumpLand'});
    world.fx.push({kind:'dust',x:h.x,y:h.y,t:0});
  }
  function airStep(world,move,dt,speed,gravity,moveHero) {
    const h=world.hero,air=h.air;
    const size=Math.max(1,Math.hypot(move.x,move.y)),accel=1250*dt;
    air.x=approach(air.x,move.x/size*speed,accel);
    air.y=approach(air.y,move.y/size*speed,accel);
    const {x,y}=h,z=air.z;
    const nextZ=z+(air.vz-gravity*dt/2)*dt;
    air.vz-=gravity*dt;
    moveHero(world,air.x*dt,air.y*dt,dt);
    h.lift=air.z=Math.max(0,nextZ);
    if (air.vz>=0) return;
    const p=catchDeck(world,x,y,z,nextZ);
    if (p) finish(world,p);
    else if (nextZ<=0 && overGap(world.room,h.y)) beginFall(world);
    else if (nextZ<=0) finish(world,null);
  }
  function footing(world) {
    const {room,hero:h}=world;
    if (!room.gap || h.state==='jump' || h.state==='sinking' || h.platform || h.state==='dead') return;
    if (overGap(room,h.y)) beginFall(world);
    else room.traversal.bank=h.y>=room.gap.far?'far':'near';
  }

  const api={setup,enter,advance,position,launch,leaveDeck,height,airStep,footing,recover};
  root.AuroraGardenTraversal=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

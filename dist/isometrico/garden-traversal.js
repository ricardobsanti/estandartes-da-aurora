/* Superfícies móveis e acessos elevados dos Jardins de Vidro, em coordenadas do mundo. */
(function(root) {
  'use strict';
  const D = root.AuroraDungeon || require('../masmorra/dungeon.js');
  const contains = (p, x, y) => Math.abs(x-p.x) <= p.w/2-2 && Math.abs(y-p.y) <= p.d/2-2;
  const overGap = (room, y) => !!room.gap && y > room.gap.near && y < room.gap.far;

  function setup(room, definition) {
    if (!definition) return;
    room.gap = definition.gap;
    room.traversal = {
      clock: 0, returnFrom: definition.returnFrom,
      platforms: definition.platforms.map(p => ({ ...p, x:p.from[0], y:p.from[1] })).sort((a,b)=>b.z-a.z),
    };
  }

  function enter(world, fromDir) {
    const h = world.hero;
    h.platform = null; h.jumpFromZ = 0;
    world.secretExit = null;
    const area = world.room.traversal;
    if (!area) return;
    const d = area.returnFrom;
    if (d && d.dir === fromDir) Object.assign(h,{x:d.x,y:d.y});
    area.bank = world.room.gap && h.y >= world.room.gap.far ? 'far' : 'near';
  }

  function position(p, time) {
    if (!p.to) return p.from;
    const dwell = .9, leg = dwell + p.travel;
    const cycle = time % (2*leg);
    const k = Math.max(0,(cycle % leg-dwell)/p.travel);
    const ease = k*k*(3-2*k);
    const u = cycle < leg ? ease : 1-ease;
    return p.from.map((n,i)=>n+(p.to[i]-n)*u);
  }

  function advance(world, dt) {
    const area = world.room.traversal;
    if (!area) return;
    area.clock += dt;
    for (const p of area.platforms) {
      if (!p.to) continue;
      const [x,y] = position(p,area.clock);
      if (world.hero.platform === p) {
        world.hero.x += x-p.x;
        world.hero.y += y-p.y;
      }
      p.x=x; p.y=y;
    }
  }

  // Um passageiro pode ajustar a posição no deque. Para sair, é preciso saltar.
  function constrain(world, result) {
    const h=world.hero;
    if (!h.platform || contains(h.platform,result.x,result.y)) return result;
    const p=h.platform;
    return {
      x:Math.max(p.x-p.w/2+2,Math.min(p.x+p.w/2-2,result.x)),
      y:Math.max(p.y-p.d/2+2,Math.min(p.y+p.d/2-2,result.y)),
      hit:true,
    };
  }

  function surface(world, before, after) {
    const h=world.hero, area=world.room.traversal;
    return area?.platforms.find(p=> before>=p.z && after<=p.z && contains(p,h.x,h.y) &&
      (!p.secret || world.doorsOpen));
  }

  function land(world, platform) {
    if (!platform) return;
    world.hero.platform=platform;
    world.events.push({type:'platformLand'});
    if (!platform.secret) return;
    const next=D.neighbor(world.floor,world.room,platform.secret);
    if (!next) return;
    if (!next.discovered) world.events.push({type:'gardenSecret'});
    next.discovered=true;
    world.secretExit=platform.secret;
  }

  function footing(world) {
    const {room,hero:h}=world;
    if (!room.gap || h.state==='jump' || h.platform || h.state==='dead') return;
    if (!overGap(room,h.y)) {
      room.traversal.bank=h.y>=room.gap.far?'far':'near';
      return;
    }
    const dock=room.traversal.bank==='far'?room.gap.far+12:room.gap.near-16;
    world.fx.push({kind:'splash',x:h.x,y:h.y,t:0,seed:1,material:'ichor',power:.7,dx:0,dy:0});
    Object.assign(h,{x:room.gap.dockX,y:dock,lift:0,state:'move',t:0,invul:Math.max(h.invul,.5)});
    world.events.push({type:'gardenRescue'});
  }

  const api={setup,enter,advance,constrain,position,surface,land,footing};
  root.AuroraGardenTraversal=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

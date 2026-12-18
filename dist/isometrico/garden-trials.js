/* Desafios dos Jardins: ondas rasteiras, globos de pólen e placas de ressonância. */
(function (root) {
  'use strict';
  const C = root.AuroraCombat || require('../masmorra/combat.js');
  const BOUNDS = { x:[46,465], y:[78,305] };
  function setup(room, definition) {
    if (!definition) return;
    room.garden = { ...definition, clock:0, waves:[], plants:[],
      plates:(definition.plates || []).map(([x,y]) => ({x,y,lit:false})) };
    room.garden.plants = (definition.plants || []).map(([x,y,phase]) => ({x,y,phase,hit:false}));
  }
  function enter(room) {
    if (room.garden) { room.garden.clock=0; room.garden.waves.length=0; }
  }
  function wave(axis, pos, direction, opts = {}) {
    return { axis, pos, direction, warning:opts.warning ?? .85, speed:opts.speed ?? 112,
      width:opts.width ?? 9, damage:opts.damage ?? 13, fixed:!!opts.fixed, life:opts.fixed ? .24 : 5, hit:false };
  }
  function regent(room, hero, phase) {
    const speed = 120 + phase * 8;
    const axis = phase === 1 || phase === 3 ? 'x' : 'y';
    const start = hero[axis] < (axis === 'x' ? 260 : 190) ? BOUNDS[axis][1] : BOUNDS[axis][0];
    room.garden.waves.push(wave(axis,start,start === BOUNDS[axis][0] ? 1 : -1,{speed,warning:.6,damage:17}));
    if (phase === 3) room.garden.waves.push(wave('y',hero.y,1,{fixed:true,warning:.95,width:13,damage:15}));
  }
  function update(w, dt) {
    const {garden} = w.room;
    if (!garden) return;
    const h = w.hero;
    const previous = garden.clock;
    garden.clock += dt;
    if (garden.period && Math.floor(previous/garden.period) < Math.floor(garden.clock/garden.period)) {
      const n = Math.floor(garden.clock/garden.period);
      const axis = garden.axis || (n % 2 ? 'x' : 'y'), direction = n % 2 ? 1 : -1;
      garden.waves.push(wave(axis, BOUNDS[axis][direction === 1 ? 0 : 1], direction, {speed:garden.speed}));
      w.events.push({type:'gardenWarning'});
    }
    for (const lane of garden.waves) {
      if (lane.warning > 0) { lane.warning -= dt; continue; }
      lane.life -= dt;
      const old = lane.pos;
      if (!lane.fixed) lane.pos += lane.speed * lane.direction * dt;
      if (lane.hit || h.lift + (h.platform?.z || 0) >= 10 || h[lane.axis]<Math.min(old,lane.pos)-lane.width ||
          h[lane.axis]>Math.max(old,lane.pos)+lane.width) continue;
      const source = {x:h.x, y:h.y};
      source[lane.axis] -= lane.direction * 18;
      lane.hit = !!C.hurtHero(w,lane.damage,source.x,source.y,null);
    }
    garden.waves = garden.waves.filter(lane => lane.life>0 && lane.pos>=BOUNDS[lane.axis][0]-14 && lane.pos<=BOUNDS[lane.axis][1]+14);
    for (const p of garden.plants) {
      const t = (garden.clock + p.phase) % 4.3;
      p.radius = t < 2.3 ? 0 : Math.min(40, 18 + (t-2.3)*25);
      p.alert = t > 1.55 && t < 2.3;
      p.bloom=Math.max(0,Math.min(1,(t-1.5)/.88,(4.3-t)/.48));
      if (!p.radius) p.hit = false;
      if (p.radius && !p.hit && Math.hypot(h.x-p.x,h.y-p.y)<p.radius) {
        p.hit = !!C.hurtHero(w,11,p.x,p.y,null);
      }
    }
    if (h.platform || !garden.plates.length || !w.room.sealed || !w.events.some(e=>e.type==='jumpLand')) return;
    const plate = garden.plates.find(p=>!p.lit && Math.hypot(p.x-h.x,p.y-h.y)<20);
    if (!plate) return;
    plate.lit = true;
    w.events.push({type:'gardenPlate'});
    if (garden.plates.every(p=>p.lit)) {
      w.room.sealed = false;
      w.events.push({type:'sealOpen'});
    }
  }
  const api={setup,enter,update,regent};
  root.AuroraGardenTrials=api;
  if (typeof module !== 'undefined') module.exports=api;
})(typeof window === 'undefined' ? globalThis : window);

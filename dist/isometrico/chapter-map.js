/* Shared exploration rules for the local HUD and the notebook map. */
(function(root){
  'use strict';
  const steps={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};
  function explored(floor,current){return [...floor.rooms.values()].filter(r=>r.visited||r===current);}
  function linked(a,b){
    return Object.entries(steps).some(([d,[x,y]])=>b.gx===a.gx+x&&b.gy===a.gy+y&&
      (a.doors?.[d]||a.props?.some(p=>p.secret===d)||a.traversal?.platforms?.some(p=>p.secret===d)));
  }
  function local(floor,current){return explored(floor,current).filter(r=>r===current||
    Math.abs(r.gx-current.gx)+Math.abs(r.gy-current.gy)===1);}
  function links(rooms){const out=[];for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++)
    if(linked(rooms[i],rooms[j])||linked(rooms[j],rooms[i]))out.push([rooms[i],rooms[j]]);return out;}
  function passage(world,from,to){
    const dir=Object.entries(steps).find(([,s])=>to.gx===from.gx+s[0]&&to.gy===from.gy+s[1])?.[0];
    const base={from,to,dir,blocked:true,reason:''};
    if(!linked(from,to))return {...base,reason:'Sem saída neste sentido'};
    if(from.exitLocks?.[dir])return {...base,reason:from.forest?'Passagem submersa':'Mecanismo bloqueado'};
    if(from.sealed)return {...base,reason:'Resolva o puzzle desta sala'};
    const open=from===world.room&&typeof world.doorsOpen==='boolean'?world.doorsOpen:!!from.cleared;
    if(!open)return {...base,reason:'Conclua o combate desta sala'};
    const jump=!from.doors?.[dir]&&!!from.traversal?.platforms?.some(p=>p.secret===dir);
    return {...base,blocked:false,reason:jump?'Travessia por salto':'',jump};
  }
  function connections(world){
    const known=[...world.floor.rooms.values()].filter(r=>r.visited);
    return links(known).map(([a,b])=>{const forward=passage(world,a,b),backward=passage(world,b,a);
      return {a,b,forward,backward,blocked:forward.blocked||backward.blocked};});
  }
  function passages(world,from){
    if(!from?.visited)return [];
    return connections(world).filter(c=>c.a===from||c.b===from).map(c=>c.a===from?c.forward:c.backward);
  }
  function markers(room){
    if(!room?.visited)return [];
    const props=room.props||[],chests=props.filter(p=>p.chest||p.kind==='chest'),out=[];
    if(chests.length)out.push({kind:'chest',label:chests.every(p=>p.opened)?'Baús abertos':'Baú encontrado',done:chests.every(p=>p.opened)});
    const puzzle=room.forest?.puzzle||room.garden?.plates?.length||room.id==='lantern';
    if(puzzle){
      const done=room.forest?.puzzle ? room.forest.solved===true : room.garden?.plates?.length ? room.garden.plates.every(p=>p.lit===true) : room.sealed===false;
      out.push({kind:'puzzle',glyph:done?'puzzleDone':'puzzlePending',label:done?'Puzzle resolvido':'Puzzle pendente',done});
    }
    if(room.boss||room.forest?.miniboss)out.push({kind:'boss',label:(room.forest?.miniboss?'Minichefe':'Chefe')+(room.cleared?' derrotado':' encontrado'),done:!!room.cleared});
    return out;
  }
  const glyphs={
    passageLocked:['000011110000','000122221000','000120021000','000120021000','001111111100','001222222100','001221122100','001221122100','001111111100'],
    passageOpen:['000000111100','000001222210','000001200210','000001200000','001111111100','001222222100','001221122100','001221122100','001111111100'],
    chest:['000000000000','001111111100','011222222110','011111111110','012221122210','012221122210','012222222210','011111111110','000000000000'],
    puzzle:['000011000000','000122100000','011122111100','012222222100','011112211100','000012100000','000011000000','000000000000','000000000000'],
    puzzlePending:['000111110000','001222221000','000111221000','000001210000','000012100000','000011100000','000000000000','000011100000','000011100000'],
    puzzleDone:['000000000000','000000000010','000000000121','000000001210','001000012100','012100121000','001211210000','000122100000','000011000000'],
    boss:['010001000010','012012100210','012222222210','011111111110','001222222100','001111111100','000000000000','000000000000','000000000000']
  };
  const api={explored,local,links,connections,passages,markers,glyphs};root.AuroraChapterMap=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

/* Shared exploration rules for the local HUD and the notebook map. */
(function(root){
  'use strict';
  const steps={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};
  function explored(floor,current){return [...floor.rooms.values()].filter(r=>r.visited||r===current);}
  function linked(a,b){
    return Object.entries(steps).some(([d,[x,y]])=>b.gx===a.gx+x&&b.gy===a.gy+y&&
      (a.doors?.[d]||a.props?.some(p=>p.secret===d)));
  }
  function local(floor,current){return explored(floor,current).filter(r=>r===current||
    Math.abs(r.gx-current.gx)+Math.abs(r.gy-current.gy)===1);}
  function links(rooms){const out=[];for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++)
    if(linked(rooms[i],rooms[j])||linked(rooms[j],rooms[i]))out.push([rooms[i],rooms[j]]);return out;}
  function markers(room){
    if(!room?.visited)return [];
    const props=room.props||[],chests=props.filter(p=>p.chest||p.kind==='chest'),out=[];
    if(chests.length)out.push({kind:'chest',label:chests.every(p=>p.opened)?'Baús abertos':'Baú encontrado',done:chests.every(p=>p.opened)});
    const puzzle=room.forest?.puzzle||room.garden?.plates?.length||room.id==='lantern';
    if(puzzle)out.push({kind:'puzzle',label:'Puzzle encontrado'});
    if(room.boss||room.forest?.miniboss)out.push({kind:'boss',label:(room.forest?.miniboss?'Minichefe':'Chefe')+(room.cleared?' derrotado':' encontrado'),done:!!room.cleared});
    return out;
  }
  const glyphs={
    chest:['000000000000','001111111100','011222222110','011111111110','012221122210','012221122210','012222222210','011111111110','000000000000'],
    puzzle:['000011000000','000122100000','011122111100','012222222100','011112211100','000012100000','000011000000','000000000000','000000000000'],
    boss:['010001000010','012012100210','012222222210','011111111110','001222222100','001111111100','000000000000','000000000000','000000000000']
  };
  const api={explored,local,links,markers,glyphs};root.AuroraChapterMap=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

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
  const api={explored,local,links};root.AuroraChapterMap=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

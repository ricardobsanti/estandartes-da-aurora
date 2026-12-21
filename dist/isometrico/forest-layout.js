/* Silhueta e colisão compartilhadas das ilhas da Floresta dos Ecos. */
(function(root){
 'use strict';
 const cache=new Map(),bounds={x0:-24,y0:36,x1:536,y1:348};
 function outline(room){
  const key=room.id||'forest';if(cache.has(key))return cache.get(key);
  // Four straight edges, sampled for cliff detail and water outlets.
  const pts=[],corners=[[bounds.x0,bounds.y0],[bounds.x1,bounds.y0],[bounds.x1,bounds.y1],[bounds.x0,bounds.y1]];
  for(let side=0;side<4;side++){const a=corners[side],b=corners[(side+1)%4];for(let i=0;i<16;i++)pts.push([a[0]+(b[0]-a[0])*i/16,a[1]+(b[1]-a[1])*i/16]);}
  pts.safeBox=[56,92,456,292];
  cache.set(key,pts);return pts;
 }
 function contains(poly,x,y,pad=0){
  // Room rectangles include their edge; the wall/door test owns passage beyond it.
  if(poly.safeBox)return x-pad>=bounds.x0-1e-7&&y-pad>=bounds.y0-1e-7&&x+pad<=bounds.x1+1e-7&&y+pad<=bounds.y1+1e-7;
  const inside=(x,y)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;
  }return hit;};
  return inside(x,y)&&(!pad||[[pad,0],[-pad,0],[0,pad],[0,-pad]].every(([dx,dy])=>inside(x+dx,y+dy)));
 }
 // Intersect the real shoreline, not a horizontal screen-space approximation.
 function shore(room,across,axis){
  const poly=outline(room);let end=-Infinity;
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],a=axis?p[0]:p[1],b=axis?q[0]:q[1];
   if(a===b||across<Math.min(a,b)||across>Math.max(a,b))continue;
   const t=(across-a)/(b-a),u=axis?p[1]+t*(q[1]-p[1]):p[0]+t*(q[0]-p[0]);end=Math.max(end,u);
  }return end;
 }
 const api={outline,contains,bounds,shore};root.AuroraForestLayout=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
/* Silhueta e colisão compartilhadas das ilhas da Floresta dos Ecos. */
(function(root){
 'use strict';
 const cache=new Map(),bounds={x0:-24,y0:36,x1:536,y1:348};
 function outline(room){
  const key=room.id||'forest';if(cache.has(key))return cache.get(key);
  const seed=[...key].reduce((n,c)=>n+c.charCodeAt(0),0),pts=[];
  for(let i=0;i<64;i++){
   const a=i/64*Math.PI*2,c=Math.cos(a),s=Math.sin(a),corner=Math.sin(a*2)**2;
   const wobble=(Math.sin(a*7+seed)*4+Math.sin(a*13+seed)*2)*corner;
   pts.push([Math.round(256+Math.sign(c)*Math.abs(c)**.46*(280+wobble)),Math.round(192+Math.sign(s)*Math.abs(s)**.46*(156+wobble*.55))]);
  }
  pts.safeBox=[56,92,456,292];
  cache.set(key,pts);return pts;
 }
 function contains(poly,x,y,pad=0){
  if(poly.safeBox&&x-pad>poly.safeBox[0]&&y-pad>poly.safeBox[1]&&x+pad<poly.safeBox[2]&&y+pad<poly.safeBox[3])return true;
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
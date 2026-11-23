(function(root){'use strict';
// Coordinates are traced on vespera-map.png at its 1920 x 1280 world scale.
const land=[[260,345],[550,300],[960,310],[1000,430],[1155,450],[1220,530],[1255,625],[1400,625],[1420,175],[1810,120],[1870,830],[1730,950],[1700,1110],[1570,1110],[1530,990],[1400,900],[1350,725],[1240,725],[1210,1060],[1050,1150],[800,1150],[790,1240],[610,1240],[600,1150],[480,1100],[260,1000],[270,800],[330,700],[270,610]];
const bridge=[[1550,1020],[1730,1040],[1740,1110],[1565,1105]];
const colliders=[
 {id:'home-west',type:'building',shape:'polygon',points:[[200,195],[245,95],[420,80],[530,210],[540,335],[450,365],[250,350],[200,300]]},
 {id:'home-north',type:'building',shape:'polygon',points:[[580,155],[620,65],[845,50],[940,180],[935,305],[590,315]]},
 {id:'home-east',type:'building',shape:'polygon',points:[[965,250],[1010,160],[1190,170],[1260,270],[1270,405],[1140,445],[980,410]]},
 {id:'forge',type:'building',shape:'polygon',points:[[120,840],[270,785],[480,850],[510,950],[460,1000],[255,1010],[130,970]]},
 {id:'market-north',type:'stall',shape:'polygon',points:[[65,430],[180,390],[335,455],[330,555],[170,590],[60,550]]},
 {id:'market-west',type:'stall',shape:'polygon',points:[[30,545],[155,500],[235,555],[230,635],[60,655],[30,615]]},
 {id:'market-south',type:'stall',shape:'polygon',points:[[125,680],[200,620],[315,670],[310,750],[165,770],[130,730]]},
 {id:'bell-tower',type:'monument',shape:'polygon',points:[[610,435],[675,350],[745,435],[740,595],[615,595]]},
 {id:'fountain',type:'water',shape:'ellipse',x:680,y:625,rx:172,ry:65},
 {id:'garden',type:'fence',shape:'polygon',points:[[945,750],[1130,710],[1190,770],[1170,1000],[1040,1030],[945,960]]},
 {id:'wall-east',type:'wall',shape:'segment',a:[1217,750],b:[1217,1085],r:19},
 {id:'gate-west-pier',type:'wall',shape:'ellipse',x:1190,y:690,rx:18,ry:15},
 {id:'gate-east-pier',type:'wall',shape:'ellipse',x:1320,y:636,rx:18,ry:15},
 {id:'wall-east-north',type:'wall',shape:'segment',a:[1270,420],b:[1260,515],r:18},
 {id:'wall-south-west',type:'wall',shape:'segment',a:[145,1055],b:[607,1120],r:27},
 {id:'wall-south-east',type:'wall',shape:'segment',a:[825,1125],b:[1185,1090],r:28},
 {id:'south-gate-left',type:'wall',shape:'segment',a:[635,1110],b:[635,1190],r:14},
 {id:'south-gate-right',type:'wall',shape:'segment',a:[795,1110],b:[795,1190],r:14},
 {id:'field-rock-west',type:'rock',shape:'ellipse',x:1450,y:505,rx:28,ry:19},
 {id:'field-rock-north',type:'rock',shape:'ellipse',x:1585,y:310,rx:30,ry:19},
 {id:'field-tree',type:'tree',shape:'ellipse',x:1840,y:480,rx:18,ry:14},
 {id:'river',type:'river',shape:'polygon',points:[[1440,1230],[1580,1110],[1700,1040],[1790,940],[1920,850],[1920,970],[1810,1020],[1760,1110],[1640,1165],[1500,1280]]}
];
function inside(x,y,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
function nearest(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return{x:a[0]+dx*t,y:a[1]+dy*t}}
function polygonHit(x,y,r,poly){let closest=null,dist=Infinity;for(let i=0;i<poly.length;i++){const q=nearest(x,y,poly[i],poly[(i+1)%poly.length]),d=Math.hypot(x-q.x,y-q.y);if(d<dist){dist=d;closest=q}}const within=inside(x,y,poly);if(!within&&dist>=r-.001)return null;let nx=(x-closest.x)/(dist||1),ny=(y-closest.y)/(dist||1);if(within){nx=-nx;ny=-ny}return{nx,ny}}
function hits(x,y,r=11){if(!inside(x,y,land)||[[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy])=>!inside(x+dx*r,y+dy*r,land)))return{id:'land-edge',nx:0,ny:0};for(const c of colliders){if(c.id==='river'&&inside(x,y,bridge)&&[[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dy])=>inside(x+dx,y+dy,bridge)))continue;let h=null;if(c.shape==='polygon')h=polygonHit(x,y,r,c.points);if(c.shape==='segment'){const q=nearest(x,y,c.a,c.b),d=Math.hypot(x-q.x,y-q.y);if(d<c.r+r-.001)h={nx:(x-q.x)/(d||1),ny:(y-q.y)/(d||1)}}if(c.shape==='ellipse'){const dx=x-c.x,dy=y-c.y;if((dx/(c.rx+r))**2+(dy/(c.ry+r))**2<1){const nx=dx/(c.rx*c.rx),ny=dy/(c.ry*c.ry),len=Math.hypot(nx,ny)||1;h={nx:nx/len,ny:ny/len}}}if(h)return{id:c.id,...h}}return null}
function free(x,y,r=11){return !hits(x,y,r)}
function sweep(x,y,dx,dy,r=11){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));let blocked=false;for(let i=0;i<n;i++){const sx=dx/n,sy=dy/n,hit=hits(x+sx,y+sy,r);if(!hit){x+=sx;y+=sy;continue}blocked=true;const dot=sx*hit.nx+sy*hit.ny,tx=sx-Math.min(0,dot)*hit.nx,ty=sy-Math.min(0,dot)*hit.ny;if(free(x+tx,y+ty,r)){x+=tx;y+=ty}else{if(free(x+sx,y,r))x+=sx;if(free(x,y+sy,r))y+=sy}}return{x,y,blocked}}
function segment(x0,y0,x1,y1,r=11){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/4));for(let i=0;i<=n;i++)if(!free(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,r))return false;return true}
function nearestFree(x,y,r=11){if(free(x,y,r))return{x,y};for(let d=5;d<400;d+=5)for(let a=0;a<48;a++){const px=x+Math.cos(a/48*Math.PI*2)*d,py=y+Math.sin(a/48*Math.PI*2)*d;if(free(px,py,r))return{x:px,y:py}}return{x:740,y:780}}
const api={land,bridge,colliders,inside,free,hits,sweep,segment,nearestFree};root.AuroraPhysics=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

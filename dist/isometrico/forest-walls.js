/* Ruínas: mesma projeção e limites da sala, blocos gastos e plantas ancoradas. */
(function(root){
 'use strict';
 const Layout=root.AuroraForestLayout||require('./forest-layout.js'),B=Layout.bounds,cache=new Map();
 const hash=(x,y=0)=>{const n=Math.sin(x*71.13+y*37.19)*43758.545;return n-Math.floor(n)};
 function plan(room){
  if(cache.has(room))return cache.get(room);const seed=[...room.id].reduce((n,c)=>n+c.charCodeAt(0),0),segments=[],vines=[],lights=[];
  for(const side of ['n','w']){
   const ns=side==='n',lo=ns?B.x0:B.y0,hi=ns?B.x1:B.y1,center=ns?256:192,spans=room.doors[side]?[[lo,center-29],[center+29,hi]]:[[lo,hi]];
   const breaks=[lo+(hi-lo)*(.22+hash(seed,1)*.13),lo+(hi-lo)*(.66+hash(seed,2)*.13)];
   for(const [start,end]of spans)for(let u=start;u<end;u+=24){
    const u1=Math.min(end,u+24),mid=(u+u1)/2,jamb=!!room.doors[side]&&Math.abs(mid-center)<52;
    const loss=Math.max(...breaks.map((b,i)=>Math.max(0,1-Math.abs(mid-b)/(i?62:48))*(i?34:46)));
    const height=jamb?57:Math.max(16,Math.round((62-loss)/8)*8+(Math.floor(hash(u,seed)*3)-1)*2);
    const s={side,u0:u,u1,mid,height,jamb};segments.push(s);
    if(u1-u>12&&hash(u,seed+3)>.31)vines.push({side,u:mid,z:height-3,length:Math.min(height-5,29+hash(u,4)*24),seed:Math.floor(u+seed)});
   }
   const allTall=segments.filter(s=>s.side===side&&s.height>=42&&!s.jamb&&s.u1-s.u0>17),clear=allTall.filter(s=>!room.props.some(p=>p.wall===side&&Math.abs((side==='n'?p.x:p.y)-s.mid)<43)),tall=clear.length?clear:allTall;if(tall.length){const s=tall[Math.floor(hash(seed,ns?8:9)*tall.length)],p=point(s.side,s.mid,2,s.height-15);lights.push({...p,side,u:s.mid,z:s.height-15,r:43,color:'#e6b274'});}
  }
  const result={segments,vines,lights,seed};cache.set(room,result);return result;
 }
 function point(side,u,v=0,z=0){return side==='n'?{x:u,y:B.y0+v,z}:{x:B.x0+v,y:u,z};}
 function coords(side,u,v,z){const p=point(side,u,v,z);return[p.x,p.y,p.z];}
 function stone(g,o,side,a,b,z,h,seed){
  const A=root.AuroraRoomArt,P=A.point,poly=A.polygon,at=(u,v,k)=>coords(side,u,v,k),top=z+h;
  const face=[at(a+.6,0,z+.4),at(b-.8,0,z),at(b,0,top-1.3),at(b-1.5,0,top),at(a+1.8,0,top-.5),at(a,0,top-1.5)],shade=side==='n'?['#6d817d','#5c7573','#73877f']:['#4e6c70','#597574','#45636b'];
  poly(g,o,[at(b,-8,z),at(b,0,z),at(b,0,top-1),at(b,-8,top-1)],'#334e58');poly(g,o,face,shade[Math.floor(hash(a,z+seed)*3)],'#2c4750');
  poly(g,o,[at(a+1,-8,top-1),at(b-1,-8,top-1),at(b-1.5,0,top),at(a+1.8,0,top-.5)],'#899780','#516c69');
  g.save();poly(g,o,face,'rgba(0,0,0,0)');g.clip();const q=P(o,...at((a+b)/2,0,z+h/2));
  for(let n=0;n<7;n++){g.fillStyle=['#9aa88c','#415d61','#78957b','#a0aa91'][n%4];g.fillRect(q.x-6+Math.floor(hash(n+a,seed)*12),q.y-4+Math.floor(hash(n,z)*8),n%3?1:2,1);}
  if(hash(a,seed+z)>.68){A.line(g,o,[at(a+(b-a)*.4,0,top-1),at(a+(b-a)*.48,0,z+h*.5),at(a+(b-a)*.7,0,z+1)],'#314f55');}
  g.restore();
 }
 function bake(g,o,room){
  const A=root.AuroraRoomArt,L=root.AuroraLumen,{segments,vines,lights,seed}=plan(room);
  for(const s of segments){
   const at=(u,v,z=0)=>coords(s.side,u,v,z),ns=s.side==='n';
   // Contact darkness is on the actual floor, aligned with the wall foot.
   A.polygon(g,o,[at(s.u0,0),at(s.u1,0),at(s.u1,14),at(s.u0,14)],'rgba(8,27,34,.23)');
   const b=point(s.side,s.mid,-4);A.box(g,o,b.x,b.y,ns?s.u1-s.u0:8,ns?8:s.u1-s.u0,s.height-2,0,['#516c64','#304b53','#2a414e']);
   for(let z=0,row=0;z<s.height;z+=8,row++){
    const width=19,offset=row%2?9:0;for(let u=Math.floor(s.u0/width)*width-offset;u<s.u1;u+=width){const a=Math.max(s.u0,u)+.5,b=Math.min(s.u1,u+width)-.5;if(b-a<2)continue;stone(g,o,s.side,a,b,z,Math.min(7,s.height-z),seed);}
   }
   // Patches of moss rest on the broken cap rather than floating above it.
   for(let n=0;n<4;n++){const u=s.u0+2+hash(n,seed+s.mid)*Math.max(0,s.u1-s.u0-4),q=A.point(o,...at(u,-3,s.height));g.fillStyle=n%2?'#7b986b':'#4d795e';g.fillRect(q.x-2,q.y-1,4,2);g.fillStyle='#a0b58a';g.fillRect(q.x,q.y-2,1,1);}
   if(s.height<39){const p=point(s.side,s.mid,12);if(!root.AuroraForest.wet(room,p.x,p.y)){A.kit.native(g,'gravel',A.point(o,p.x,p.y));for(let n=0;n<3;n++){const u=s.u0+hash(n,seed)*20,v=9+n*5;A.polygon(g,o,[at(u-3,v),at(u+3,v-2),at(u+4,v+3),at(u-2,v+4)],n%2?'#81917c':'#617d75','#3d5a5e');}}}
  }
  for(const [i,v]of vines.entries()){
   const at=(u,z)=>coords(v.side,u,1,z),bottom=Math.max(2,v.z-v.length),points=[at(v.u,v.z),at(v.u-2,v.z-8),at(v.u+2,bottom+9),at(v.u-1,bottom)];
   g.save();g.lineWidth=3;g.strokeStyle='#34474b';g.beginPath();points.forEach((a,n)=>{const q=A.point(o,...a);g[n?'lineTo':'moveTo'](q.x,q.y)});g.stroke();g.restore();A.line(g,o,points,'#8b8c6c');
   if(i%3===0){const p=point(v.side,v.u-1,1,bottom);A.line(g,o,[[p.x,p.y,p.z],[p.x+4,p.y+5,0],[p.x+13,p.y+12,0]],'#5e7663');}
  }
  for(const p of lights){const q=A.point(o,p.x,p.y,p.z);g.fillStyle='#34454d';g.fillRect(q.x-1,q.y-6,2,14);g.fillStyle='#a98b5d';g.fillRect(q.x-4,q.y-4,8,2);g.fillRect(q.x-4,q.y+6,8,2);g.fillStyle='#554f41';g.fillRect(q.x-4,q.y-2,1,8);g.fillRect(q.x+3,q.y-2,1,8);}
 }
 function motion(g,o,room,t){
  const A=root.AuroraRoomArt,L=root.AuroraLumen,{vines,lights}=plan(room),phase=Math.floor(t*16)/16;
  for(const v of vines){const start=A.point(o,...coords(v.side,v.u,2,v.z-2));
   for(let i=0;i<6;i++){
    const k=i/5,drop=k*v.length,wind=Math.round(Math.sin(phase*1.8+v.seed*.13-k*.8)*k*1.5),x=Math.round(start.x+Math.sin(k*4+v.seed)*2+wind),y=Math.round(start.y+drop),color=['#4f8067','#779775','#a0b58a'][i%3];
    const side=i%2?1:-1;L.baked(g,'folha|'+side+'|'+color,x,y,10,(q,X,Y)=>{L.line(q,X,Y-2,X+side*4,Y,color);q.fillStyle=color;q.beginPath();q.moveTo(X+side,Y);q.lineTo(X+side*4,Y-3);q.lineTo(X+side*6,Y-1);q.lineTo(X+side*4,Y+2);q.closePath();q.fill();q.fillStyle='#a9bc91';q.fillRect(X+side*3,Y-1,2,1);});
    if(i===0){g.fillStyle='#6f946f';g.fillRect(x-3,y-4,5,2);g.fillStyle='#a2b78a';g.fillRect(x-2,y-5,2,1);}
   }
  }
  for(const p of lights){const q=A.point(o,p.x,p.y,p.z),f=Math.floor(t*9+p.u)%3;g.fillStyle='#d18d4c';g.fillRect(q.x-2,q.y-2-f,4,8+f);g.fillStyle='#f1ca7f';g.fillRect(q.x-1,q.y-f,2,5+f);g.fillStyle='#fae3aa';g.fillRect(q.x,q.y+2,1,3);}
 }
 const api={plan,point,bake,motion};root.AuroraForestWalls=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

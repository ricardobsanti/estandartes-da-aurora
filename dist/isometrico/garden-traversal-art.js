/* Vidro, seiva e pequenos animais dos Jardins, desenhados na escala da cena. */
(function(root){
  'use strict';
  const A=root.AuroraRoomArt,L=root.AuroraLumen;
  const P=A.point,line=A.line,poly=A.polygon;
  const B=root.AuroraRoomModel.B, Terrain=root.AuroraGardenTraversal;
  const tau=Math.PI*2;
  const families={
    glass:['#8bd4b0','#e8cf84'],
    nursery:['#f3adcb','#f7d17b'],
    prism:['#caadf1','#9af5d5'],
    canopy:['#85e0e6','#fff1ac'],
    dew:['#abdcc8','#b3b4fa'],
  };
  function dot(g,x,y,color,w=1,h=1){
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function patch(g,o,x0,y0,x1,y1,z,color,stroke){
    poly(g,o,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],color,stroke);
  }
  const canais=new Map();
  function channel(g,o,info,t) {
    const {near,far,dockX}=info;
    patch(g,o,B.x0,near,B.x1,far,0,'#152738');
    patch(g,o,B.x0,near+5,B.x1,far-4,-1,'#213e4c');
    for (const [side,ink] of [[near,'#95a8a0'],[far,'#628792']]) {
      line(g,o,[[B.x0,side,0],[B.x1,side,0]],ink);
      line(g,o,[[B.x0,side+2,0],[B.x1,side+2,0]],'#293c42');
    }
    const z=P(o,0,near,-1),key=near+'|'+far,Ag=root.AuroraAgua;if(!canais.has(key))canais.set(key,Ag.superficie([[B.x0,near+5],[B.x1,near+5],[B.x1,far-4],[B.x0,far-4]].map(([x,y])=>{const q=P(o,x,y,-1);return[q.x-z.x,q.y-z.y];})));
    Ag.pinta(g,canais.get(key),z.x,z.y,t,{pal:'jardim',corre:[24,24],nitida:true});
    // Nervuras e faróis nos dois pontos em que a plataforma espera.
    for (const [y,side] of [[near,-1],[far,1]]) {
      patch(g,o,dockX-33,Math.min(y,y+side*13),dockX+33,Math.max(y,y+side*13),1,'#38727a','#a8c7bd');
      for(const x of [dockX-27,dockX+27]){
        const p=P(o,x,y+side*5,2);
        dot(g,p.x-2,p.y-1,'#faf0bf',4,2);
        L.glow(g,p.x,p.y,12,'#a3f4d8',.17+.05*Math.sin(t*4+x));
      }
      line(g,o,[[dockX-7,y+side*7,1],[dockX,y+side*3,1],[dockX+7,y+side*7,1]],'#d6f2d2');
    }
  }
  function rail(g,o,p,t) {
    if(!p.to)return;
    const [ax,ay]=p.from,[bx,by]=p.to,len=Math.hypot(bx-ax,by-ay);
    const dx=(bx-ax)/len,dy=(by-ay)/len,nx=-dy*6,ny=dx*6;
    for(const side of [-1,1]){
      const u=nx*side,v=ny*side;
      line(g,o,[[ax+u-dx*5,ay+v-dy*5,1],[bx+u+dx*5,by+v+dy*5,1]],'#213746');
      line(g,o,[[ax+u-dx*5,ay+v-dy*5,2],[bx+u+dx*5,by+v+dy*5,2]],'#668f97');
    }
    for(let i=0;i<6;i++){
      const k=i/5,x=ax+(bx-ax)*k,y=ay+(by-ay)*k;
      line(g,o,[[x-nx,y-ny,1],[x+nx,y+ny,1]],'#9aabb0');
    }
    for(const [x,y] of [p.from,p.to]){
      const q=P(o,x,y,3),glow=.2+.1*Math.sin(t*4+x);
      A.kit.box(g,o,x,y,13,13,3,0,['#718b8d','#354d5e','#304451']);
      dot(g,q.x-2,q.y-1,'#d4ddad',3,1);
      L.glow(g,q.x,q.y,12,'#89d7da',glow);
    }
  }
  function platform(g,o,p,time,active) {
    const x=p.x,y=p.y,z=Terrain.height(p), w=p.w/2,d=p.d/2;
    const theme=p.secret?['#666894','#3e3f61','#34344d']:['#527b83','#375b62','#2c4b58'];
    const q=P(o,x,y,0);
    g.save();
    const air=Math.min(1,z/36);
    g.fillStyle='rgba(5,20,29,'+(.41-air*.16)+')';
    g.beginPath();g.ellipse(q.x,q.y,w*.89+3+air*3,d*.41+air*2,0,0,tau);g.fill();
    if(p.secret){
      for(const sx of [-1,1]){
        A.kit.box(g,o,x+sx*(w-7),y-d+5,6,8,z-5,0,['#656981','#484966','#333549']);
      }
    }else{
      A.kit.box(g,o,x,y,p.w*.67,p.d*.7,4,z-8,['#57717b','#344756','#273b49']);
      if(Math.abs(p.vx)+Math.abs(p.vy)>2){
        const v=Math.hypot(p.vx,p.vy),j=P(o,x-p.vx/v*9,y-p.vy/v*9,z-4);
        L.glow(g,j.x,j.y,15,'#5ee4dc',.2);
        for(let i=0;i<4;i++){
          const k=(time*4+i/4)%1;
          dot(g,j.x+Math.sin(i+time)*6,j.y+k*11,'#8bdccb',1);
        }
      }
    }
    A.kit.box(g,o,x,y,p.w,p.d,6,z-6,theme);
    patch(g,o,x-w+4,y-d+4,x+w-4,y+d-4,z,'#416975',active?'#c3f5dd':'#86adae');
    for(let i=0;i<4;i++) {
      const u=x-w+7+i*(p.w-14)/4;
      line(g,o,[[u,y-d+5,z],[u,y+d-5,z]],'#577f85');
    }
    root.AuroraObjectPolish?.platform(g,o,p,time,active);
    const sparkle=active?'#fff2ae':p.secret?'#e1b6ff':'#96eacc';
    poly(g,o,[[x-6,y,z],[x,y-5,z],[x+6,y,z],[x,y+5,z]],sparkle,'#284c53');
    for(const a of [-1,1]){
      const f=P(o,x+a*(w-3),y+d-3,z+1);
      dot(g,f.x,f.y,sparkle,2,1);
    }
    if(p.secret) {
      L.glow(g,q.x,q.y-z-5,21,sparkle,.19+.04*Math.sin(time*3));
      for(let i=0;i<3;i++){
        const yy=q.y-z-5-((time*8+i*7)%19), xx=q.x+Math.sin(i+time*1.3)*7;
        dot(g,xx,yy,i===1?'#fbf0bc':sparkle,i===1?2:1);
      }
    }
    g.restore();
  }
  function floor(g,o,w,time,reduced) {
    const t=reduced?0:time, room=w.room;
    g.save();A.floorPath(g,o);g.clip();
    if(room.gap)channel(g,o,room.gap,t);
    for(const p of room.traversal?.platforms||[])rail(g,o,p,t);
    g.restore();
  }
  function decks(g,o,w,time,reduced,list) {
    const h=w.hero,t=reduced?0:time;
    for(const p of w.room.traversal?.platforms||[]){
      const overlap=Math.abs(h.x-p.x)<p.w/2+4 && Math.abs(h.y-p.y)<p.d/2+4;
      const above=h.lift+Terrain.height(h.platform)>=Terrain.height(p)-1;
      const inFront=h.x+h.y > p.x+p.y+3;
      const nearSurface=h.platform===p || (overlap && (above || inFront));
      const depth=nearSurface ? h.x+h.y-.4 : p.x+p.y;
      list.push({depth,draw:()=>platform(g,o,p,t,h.platform===p)});
    }
  }
  function life(g,o,w,time,reduced) {
    if(w.floor.id!=='glasshouse')return;
    const room=w.room, [cool,warm]=families[room.theme] || families.glass, t=reduced?0:time;
    g.save();
    for(let i=0;i<18;i++){
      const x=65+(i*53+t*(2+i%4))%379,y=90+(i*69)%194;
      const p=P(o,x,y,5+(i*11+t*3.1)%28);
      g.globalAlpha=.23+.24*Math.sin(i+t*1.65)**2;
      dot(g,p.x,p.y,i%3?cool:warm,i%5===0?2:1);
    }
    for(let i=0;i<3;i++){
      const a=t*(.56+i*.13)+i*2.1;
      const x=100+i*124+Math.cos(a)*25, y=120+i*47+Math.sin(a*1.25)*21;
      const p=P(o,x,y,21+Math.round(Math.cos(a*1.8)*7));
      const flap=reduced?2:Math.round(2+2*Math.sin(t*16+i));
      g.globalAlpha=.86;
      dot(g,p.x,p.y,'#2a3940',2,2);
      dot(g,p.x-2,p.y-flap,i%2?warm:cool,2,Math.max(1,flap));
      dot(g,p.x+2,p.y-flap,i%2?warm:cool,2,Math.max(1,flap));
      dot(g,p.x+1,p.y-1,'#fff4c5',1,1);
    }
    g.restore();
  }
  root.AuroraGardenTraversalArt={floor,decks,life};
})(window);

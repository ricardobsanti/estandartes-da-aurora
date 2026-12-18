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
  function channel(g,o,info,t) {
    const {near,far,dockX}=info;
    patch(g,o,B.x0,near,B.x1,far,0,'#152738');
    patch(g,o,B.x0,near+5,B.x1,far-4,-1,'#213e4c');
    for (const [side,ink] of [[near,'#95a8a0'],[far,'#628792']]) {
      line(g,o,[[B.x0,side,0],[B.x1,side,0]],ink);
      line(g,o,[[B.x0,side+2,0],[B.x1,side+2,0]],'#293c42');
    }
    for(let i=0;i<28;i++){
      const x=B.x0+8+(i*47+t*(i%3+7))%412;
      const y=near+9+(i*19%59);
      const glow=.23+.2*Math.sin(t*2+i);
      g.globalAlpha=glow;
      line(g,o,[[x,y,0],[Math.min(x+8+(i%5)*3,B.x1-2),y,0]],i%3?'#5098a7':'#9bd3c7');
    }
    g.globalAlpha=1;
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
  function platform(g,o,p,time,active) {
    const x=p.x,y=p.y,z=Terrain.height(p), w=p.w/2,d=p.d/2;
    const theme=p.secret?['#666894','#3e3f61','#34344d']:['#527b83','#375b62','#2c4b58'];
    const q=P(o,x,y,0);
    g.save();
    g.fillStyle='rgba(5,20,29,.26)';g.beginPath();g.ellipse(q.x,q.y,w*.8,d*.35,0,0,tau);g.fill();
    A.kit.box(g,o,x,y,p.w,p.d,6,z-6,theme);
    patch(g,o,x-w+4,y-d+4,x+w-4,y+d-4,z,'#416975',active?'#c3f5dd':'#86adae');
    for(let i=0;i<4;i++) {
      const u=x-w+7+i*(p.w-14)/4;
      line(g,o,[[u,y-d+5,z],[u,y+d-5,z]],'#577f85');
    }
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
    g.restore();
  }
  function decks(g,o,w,time,reduced,list) {
    const h=w.hero,t=reduced?0:time;
    for(const p of w.room.traversal?.platforms||[]){
      const overlap=Math.abs(h.x-p.x)<p.w/2+4 && Math.abs(h.y-p.y)<p.d/2+4;
      const above=h.platform===p || h.lift+Terrain.height(h.platform)>=Terrain.height(p);
      const depth=overlap?h.x+h.y+(above?-.5:.5):p.x+p.y;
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

/* Environmental layers for the five authored rooms: shallow water, wall niches,
 * worn floor inlays and localized motion. All floor decoration stays walkable. */
(function(root){
  'use strict';
  const D=root.AuroraDungeon,{INNER,DOOR}=D;
  const TAU=Math.PI*2;
  const labels=[];
  // As salas foram desenhadas em 288×224; M() leva as coordenadas para o tamanho atual.
  const SX=(INNER.x1-INNER.x0)/288,SY=(INNER.y1-INNER.y0)/224;
  const M=(x,y)=>[INNER.x0+(x-32)*SX,INNER.y0+(y-64)*SY];
  const point=(o,x,y)=>{const q=root.AuroraIso.proj(x,y);return {x:q.x+o.x,y:q.y+o.y};};
  function polygon(g,o,points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>{const p=point(o,x,y);if(i)g.lineTo(Math.round(p.x),Math.round(p.y));else g.moveTo(Math.round(p.x),Math.round(p.y));});g.closePath();g.fill();}
  function patch(x,y,rx,ry){return [[x-rx,y-ry*.3],[x-rx*.6,y-ry],[x+rx*.3,y-ry*.8],[x+rx,y-ry*.2],[x+rx*.7,y+ry*.65],[x,y+ry],[x-rx*.7,y+ry*.7]];}
  function waterOutline(w,k=1){
    return Array.from({length:40},(_,i)=>{
      const a=i*TAU/40,r=1+.15*Math.sin(a*3+w.phase)+.09*Math.cos(a*5-w.phase);
      return [w.x+Math.cos(a)*w.rx*r*k,w.y+Math.sin(a)*w.ry*r*k];
    });
  }
  function waterPath(g,o,w,k=1){g.beginPath();waterOutline(w,k).forEach(([x,y],i)=>{const p=point(o,x,y);g[i?'lineTo':'moveTo'](Math.round(p.x),Math.round(p.y));});g.closePath();}
  function bakeWater(g,o,w,rand){
    const q=point(o,w.x,w.y),width=(w.rx+w.ry)*.7,height=width*.55;
    waterPath(g,o,w,1.08);g.fillStyle='rgba(17,39,40,.65)';g.fill();
    waterPath(g,o,w,1.025);g.fillStyle='rgba(83,111,105,.4)';g.fill();
    g.save();waterPath(g,o,w);g.clip();
    const gr=g.createLinearGradient(q.x,q.y-height,q.x,q.y+height);
    gr.addColorStop(0,'#2b444c');gr.addColorStop(.4,'#34565e');gr.addColorStop(.72,'#3e646a');gr.addColorStop(1,'#4d7372');
    g.fillStyle=gr;g.fillRect(q.x-width-4,q.y-height-4,width*2+8,height*2+8);
    // Submerged grit and broken tile silhouettes make the water feel translucent.
    for(let i=0;i<65;i++){
      const p=point(o,w.x+(rand()-.5)*w.rx*2,w.y+(rand()-.5)*w.ry*2);
      g.fillStyle=i%3?'rgba(170,198,166,.13)':'rgba(15,44,49,.28)';g.fillRect(Math.round(p.x),Math.round(p.y),1+Math.floor(rand()*3),1);
    }
    const reflection=g.createRadialGradient(q.x-width*.2,q.y-height*.25,1,q.x,q.y,width*.85);
    reflection.addColorStop(0,'rgba(164,207,202,.17)');reflection.addColorStop(1,'rgba(164,207,202,0)');
    g.fillStyle=reflection;g.fillRect(q.x-width,q.y-height,width*2,height*2);
    g.restore();
    // A fine wet lip follows the shore, rather than a stack of solid polygons.
    g.save();waterPath(g,o,w);g.strokeStyle='rgba(142,184,174,.25)';g.lineWidth=1;g.stroke();g.restore();
  }
  function onWall(g,o,side,t,height,fn){
    const q=point(o,side==='n'?t:INNER.x0,side==='n'?INNER.y0:t);
    g.save();g.translate(Math.round(q.x),Math.round(q.y-height));g.transform(1,side==='n'?.5:-.5,0,1,0,0);fn();g.restore();
  }
  function bake(g,room,seed,api){
    if(root.AuroraIsoRuins)root.AuroraIsoRuins.bake(g,room,seed,{x:api.ox,y:api.oy});
    if(root.AuroraIsoLife)root.AuroraIsoLife.bake(g,room,seed,{x:api.ox,y:api.oy});
    if(!room.isoTheme)return;
    const o={x:api.ox,y:api.oy},rand=D.rng(seed+813);
    const env={water:[],flags:[],fireflies:[],theme:room.isoTheme};
    if(room.isoTheme==='cistern'){
      // Small separate seepage stains, deliberately outside furniture footprints.
      env.water=[[154,160,13,9,.4],[112,210,17,10,2.1],[216,208,16,9,1.3],[251,160,12,8,2.7],[190,250,10,7,.8]].map(([x,y,rx,ry,phase])=>{const [mx,my]=M(x,y);return {x:mx,y:my,rx:rx*SX,ry:ry*SY,phase};});
      for(const p of env.water){
        bakeWater(g,o,p,rand);
      }
      // The fountain rests on its own dry, inset stone paving.
      const fountain=room.props.find(p=>p.kind==='fountain');
      if(fountain){
        const x=fountain.x,y=fountain.y;
        polygon(g,o,[[x-24,y-22],[x+24,y-22],[x+24,y+22],[x-24,y+22]],'#293b3e');
        for(const dx of [-22,0])for(const dy of [-20,0])polygon(g,o,[[x+dx,y+dy],[x+dx+20,y+dy],[x+dx+20,y+dy+18],[x+dx,y+dy+18]],dx===dy?'#596967':'#4c5c5d');
      }
      for(let i=0;i<20;i++){
        const side=i%2?INNER.x0+8:INNER.x1-12,wy=INNER.y0+12+rand()*(INNER.y1-INNER.y0-24),p=point(o,side,wy);
        g.fillStyle=i%3?'#3b5749':'#526b51';g.fillRect(Math.round(p.x),Math.round(p.y),2+Math.floor(rand()*3),1);
      }
      for(let i=0;i<6;i++)env.fireflies.push({x:INNER.x0+28+rand()*(INNER.x1-INNER.x0-56),y:INNER.y0+30+rand()*(INNER.y1-INNER.y0-60),phase:rand()*6});
    }
    if(room.isoTheme==='sanctum'){
      const cx=(INNER.x0+INNER.x1)/2,cy=(INNER.y0+INNER.y1)/2;
      for(const [r,c]of[[49,'#263a42'],[46,'#627070'],[43,'#394e54'],[34,'#516467'],[31,'#354c53']]){
        const points=[];for(let i=0;i<12;i++)points.push([cx+Math.cos(i*TAU/12)*r,cy+Math.sin(i*TAU/12)*r]);polygon(g,o,points,c);
      }
      g.strokeStyle='#81918a';g.lineWidth=1;
      for(let i=0;i<8;i++){const a=i*TAU/8,p=point(o,cx+Math.cos(a)*35,cy+Math.sin(a)*35),q=point(o,cx+Math.cos(a)*40,cy+Math.sin(a)*40);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();}
    }
    if(room.isoTheme==='gallery'){
      for(const x of [92,256].map(v=>M(v,64)[0]))if(!room.doors.n||Math.abs(x-DOOR.n.x)>48)env.flags.push({side:'n',t:x,height:54,phase:x*.01});
      // Chains gathered along the base of a former portcullis.
      const a=point(o,...M(142,169)),b=point(o,...M(205,169));g.strokeStyle='#65716e';
      for(let i=0;i<11;i++){const t=i/10,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t+Math.sin(t*Math.PI)*2;g.beginPath();g.ellipse(x,y,1.7,1,0,0,TAU);g.stroke();}
    }
    if(room.isoTheme==='ossuary'){
      for(const side of ['n','w'])for(let t=side==='n'?INNER.x0+28:INNER.y0+28;t<(side==='n'?INNER.x1:INNER.y1)-20;t+=43){
        const door=side==='n'?DOOR.n.x:DOOR.w.y;if(room.doors[side]&&Math.abs(t-door)<45)continue;
        onWall(g,o,side,t,46,()=>{
          for(let row=0;row<2;row++){
            const y=row*18;g.fillStyle='#293640';g.fillRect(-9,y,19,15);g.fillStyle='#172731';g.fillRect(-7,y+2,15,10);g.fillStyle='#69716c';g.fillRect(-10,y+14,21,2);
            g.fillStyle='#b4b7a0';g.fillRect(-3,y+6,4,3);g.fillRect(-5,y+8,8,1);g.fillStyle='#4d5c59';g.fillRect(-2,y+7,1,1);g.fillRect(0,y+7,1,1);
          }
        });
      }
    }
    for(const p of room.props){
      const q=root.AuroraIso.proj(p.x,p.y);
      if(p.kind==='lantern')room.isoLights.push({x:q.x,y:q.y-25,r:54,color:'242,184,104',a:.65,flicker:1,fixture:'lantern'});
      if(p.kind==='pedestal')room.isoLights.push({x:q.x,y:q.y-30,r:65,color:'113,203,200',a:.5,pulse:true});
      if(p.kind==='desk')room.isoLights.push({x:q.x-8,y:q.y-20,r:36,color:'241,185,107',a:.5,flicker:1,fixture:'lantern'});
    }
    if(root.AuroraIsoDressing)root.AuroraIsoDressing.bake(g,room,seed,o);
    room.isoEnvironment=env;
  }
  function ground(g,world,room,o,time){
    if(root.AuroraIsoLife)root.AuroraIsoLife.ground(g,world,room,o,time);
    const env=room.isoEnvironment;if(!env)return;
    drawFlags(g,env,o,time);
    for(const water of env.water){
      g.save();waterPath(g,o,water);g.clip();
      const q=point(o,water.x,water.y);
      const width=(water.rx+water.ry)*.7,height=width*.5;
      // Broken ribbons of reflected light drift across the whole surface.
      for(let i=0;i<5;i++){
        const y=q.y-height+(i+.5)*height*2/5,x=q.x+Math.sin(i*3.7+water.phase)*width*.65+Math.sin(time*.8+i)*1.5;
        g.fillStyle=`rgba(187,225,216,${.12+.1*Math.sin(time*1.3+i)**2})`;
        g.fillRect(Math.round(x),Math.round(y),2+(i*3)%5,1);
      }
      for(let i=0;i<1;i++){
        const ph=(time*.3+i*.33+water.phase)%1;g.strokeStyle=`rgba(172,217,211,${Math.sin(ph*Math.PI)*.38})`;g.lineWidth=1;
        const x=q.x+Math.sin(i*4+water.phase)*width*.42,y=q.y+Math.cos(i*3)*height*.35;
        g.beginPath();g.ellipse(x,y,1+ph*width*.4,.5+ph*height*.4,0,.15,TAU*.88);g.stroke();
      }
      const h=world.hero;
      if(h.moving&&Math.abs(h.x-water.x)<water.rx&&Math.abs(h.y-water.y)<water.ry){
        const p=point(o,h.x,h.y),ph=(time*2)%1;g.globalAlpha=1-ph;g.strokeStyle='#a5c3c2';g.beginPath();g.ellipse(p.x,p.y,2+ph*13,1+ph*6,0,0,TAU);g.stroke();
      }
      g.restore();
    }
  }
  function drawFlags(g,env,o,time){
    for(const flag of env.flags)onWall(g,o,flag.side,flag.t,flag.height,()=>{
      g.fillStyle='#777e77';g.fillRect(-8,-2,17,2);
      for(let y=0;y<24;y+=3){const sway=Math.round(Math.sin(time*1.6+flag.phase+y*.15)*y*.05);g.fillStyle=y%2?'#34494d':'#3e5152';g.fillRect(-7+sway,y,14,3);}
      g.fillStyle='#7c8781';g.fillRect(-1,6,3,9);g.fillRect(-4,9,9,2);
    });
  }
  function ambient(g,world,room,o,time){
    if(root.AuroraIsoLife)root.AuroraIsoLife.ambient(g,world,room,o,time);
    const env=room.isoEnvironment;if(!env)return;
    for(const fly of env.fireflies){const p=point(o,fly.x,fly.y),a=.15+.2*Math.sin(time*2+fly.phase);g.save();g.globalAlpha=Math.max(0,a);g.fillStyle='#aed2b9';g.fillRect(Math.round(p.x+Math.sin(time+fly.phase)*6),Math.round(p.y-5+Math.cos(time*.6+fly.phase)*5),1,1);g.restore();}
  }
  function directions(g,world,room,o,time){
    labels.length=0;
    if(!world.adventure||!world.doorsOpen)return;
    const h=world.hero;
    for(const side of Object.keys(room.doors)){
      const d=DOOR[side];if(Math.hypot(h.x-d.x,h.y-d.y)>75)continue;
      const next=D.neighbor(world.floor,room,side);if(!next)continue;
      const p=point(o,d.x,d.y),screen=g.getTransform().transformPoint(new DOMPoint(p.x,p.y-19));
      labels.push({text:next.short,x:screen.x,y:screen.y});
    }
  }
  function glow(g,world,room,o,time){if(root.AuroraIsoLife)root.AuroraIsoLife.glow(g,world,room,o,time);}
  root.AuroraIsoScenery={bake,ground,ambient,glow,directions,map:M,labels};
})(window);

/* Cena isométrica do Capítulo I: sete salas, mecânicas e criaturas novas, luz por sala. */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,A=root.AuroraRoomArt,D=root.AuroraDungeon,R=root.AuroraRender,B=M.B,V=root.AuroraRoomMotion,C=root.AuroraCombat,P=root.AuroraRoomProgression,Ch=root.AuroraChapter,CA=root.AuroraChapterArt,Vigia=root.AuroraVigia,Gardens=root.AuroraGardensArt;
  Object.assign(D.INNER,B);Object.assign(D.DOOR.n,{x:256,y:B.y0});Object.assign(D.DOOR.s,{x:256,y:B.y1});Object.assign(D.DOOR.w,{x:B.x0,y:192});Object.assign(D.DOOR.e,{x:B.x1,y:192});
  const cache=new Map(),lightCanvas=document.createElement('canvas');
  const I={isSaga:true,proj:M.project,unproj:M.unproject,screenToWorld:M.screenToWorld,worldToScreen:M.worldToScreen,cache,isAdventure:true,isTrial:true,crispEffects:true,title:'Arquivo das Marés',playLabel:'Entrar no arquivo',fog:true,load:A.load};
  root.AuroraIso=I;root.AuroraIsoScenery={labels:[]};
  I.afterStep=(w,dt)=>{V.advance(w,dt,I.reduced);Ch.update(w,dt);P.afterStep(w);if(w.leaving&&!w.left){w.left=true;leave(w);}};
  I.collect=P.collect;
  I.interact=Ch.interact;
  I.interactionTarget=Ch.target;
  I.scrollTarget=P.target;
  const Campaign=root.AuroraCampaign, params=new URLSearchParams(location.search), fromKalandra=params.get('jornada')==='kalandra';
  const state=Campaign.read(), wanted=params.get('capitulo');
  const chapter=fromKalandra&&state.prologue&&Campaign.unlocked(state,wanted)?wanted:'archive';
  const displayTitle=Campaign.CHAPTERS[chapter].title;
  I.title=displayTitle;
  I.portalArrival=fromKalandra&&params.get('entrada')==='portal';
  I.returnToHub=fromKalandra&&!state.mantle;
  I.autoStart=I.portalArrival&&!I.returnToHub;
  if(chapter==='glasshouse')I.playLabel='Entrar nos Jardins';
  I.prepareWorld=w=>{
    M.prepare(w,chapter);
    if(fromKalandra&&!w.preview)Campaign.enterChapter(w);
    cache.clear();
  };
  const point=(o,x,y,z=0)=>A.point(o,x,y,z);
  function origin(view){
    // Leave room for the right thumb on narrower landscape screens.
    const shift=document.body.classList.contains('touch')?Math.min(62,Math.max(0,(890-view.w)*.35)):0;
    return{x:Math.round(view.w/2-42.7-shift),y:Math.round(view.h/2-121)};
  }
  I.screenPoint=(x,y,z=0)=>point(I.lastOrigin,x,y,z);
  function castShadow(g,o,p,l,mask=false){
    const flat=M.shadow(p,l).map(([x,y])=>point(o,x,y,M.elevation(x,y)));
    const a={x:(flat[0].x+flat[1].x)/2,y:(flat[0].y+flat[1].y)/2};
    const b={x:(flat[2].x+flat[3].x)/2,y:(flat[2].y+flat[3].y)/2};
    const dx=(b.x-a.x)*.76,dy=(b.y-a.y)*.76,length=Math.hypot(dx,dy);
    if(length<3)return;
    const w=Math.max(3,Math.hypot(flat[0].x-flat[1].x,flat[0].y-flat[1].y)*.54);
    g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(dy,dx));
    const color=mask?'0,0,0':'8,16,28', grad=g.createLinearGradient(0,0,length+w,0);
    grad.addColorStop(0,'rgba('+color+','+(mask ? .47 : .21)+')');
    grad.addColorStop(.55,'rgba('+color+','+(mask ? .23 : .10)+')');
    grad.addColorStop(1,'rgba('+color+',0)');
    g.fillStyle=grad;
    for(const [spread,alpha] of [[1.2,.32],[.88,.64]]){
      g.globalAlpha=alpha;
      const b=w*spread;
      g.beginPath();g.moveTo(-2,-b*.74);
      g.bezierCurveTo(length*.34,-b*.95,length*.71,-b*.62,length,-b*.47);
      g.quadraticCurveTo(length+b,0,length,b*.47);
      g.bezierCurveTo(length*.7,b*.64,length*.26,b*.95,-2,b*.74);
      g.quadraticCurveTo(-b,0,-2,-b*.74);g.fill();
    }
    g.restore();
  }
  function shadows(g,w,o){
    g.save();A.floorPath(g,o);g.clip();
    for(const p of w.room.props){if(p.broken)continue;const q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      const r=Math.max(3,p.r);
      g.save();g.translate(q.x,q.y);g.scale(1,.56);
      const contact=g.createRadialGradient(0,0,r*.25,0,0,r*1.25);
      contact.addColorStop(0,'rgba(4,12,23,.43)');contact.addColorStop(1,'rgba(4,12,23,0)');
      g.fillStyle=contact;g.fillRect(-r*1.25,-r*1.25,r*2.5,r*2.5);g.restore();
      if(p.kind==='brazier'||p.kind==='fountain')continue;
      const l=w.studyLights.filter(l=>l.fire||l.hero).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];
      if(l)castShadow(g,o,p,l);
    }
    g.restore();
  }
  // Sala escura: a luz suaviza a máscara em torno de Aurora e dos braseiros.
  function darkness(g,w,o,view,time){
    g.save();g.globalCompositeOperation='multiply';g.fillStyle='#9aa3bf';g.fillRect(0,0,view.w,view.h);g.restore();
    if(lightCanvas.width!==view.w||lightCanvas.height!==view.h){lightCanvas.width=view.w;lightCanvas.height=view.h;}
    const lg=lightCanvas.getContext('2d');lg.imageSmoothingEnabled=false;
    lg.globalCompositeOperation='source-over';lg.clearRect(0,0,view.w,view.h);lg.fillStyle='rgba(6,8,20,.8)';lg.fillRect(0,0,view.w,view.h);
    lg.globalCompositeOperation='destination-out';
    const step=I.reduced?0:Math.floor(time*6);
    for(const l of w.studyLights){
      const q=point(o,l.x,l.y),flick=l.fire&&!I.reduced?((step+Math.round(l.x))%3)*1.5:0,r=Math.round(l.radius*M.K*1.3+flick);
      lg.save();lg.translate(q.x,q.y-10);lg.scale(1,.66);
      const falloff=lg.createRadialGradient(0,0,0,0,0,r);
      for(const [at,alpha] of [[0,1],[.38,1],[.53,.81],[.68,.55],[.85,.23],[1,0]]){
        falloff.addColorStop(at,'rgba(0,0,0,'+alpha+')');
      }
      lg.fillStyle=falloff;lg.fillRect(-r,-r,r*2,r*2);lg.restore();
      if(l.fire){const top=point(o,l.x,l.y,M.elevation(l.x,l.y)+l.z);lg.globalAlpha=1;lg.beginPath();lg.arc(top.x,top.y,14,0,Math.PI*2);lg.fill();}
    }
    lg.globalAlpha=1;lg.globalCompositeOperation='source-over';
    g.drawImage(lightCanvas,0,0);
    for(const l of w.studyLights.filter(l=>l.fire)){const top=point(o,l.x,l.y,M.elevation(l.x,l.y)+l.z);root.AuroraLumen.glow(g,top.x,top.y+3,20,'#ff8621',.3);}
    // Braseiros apagados pulsam no escuro para guiar o jogador.
    const pulse=I.reduced?.6:.45+.35*Math.sin(time*3.2);
    for(const p of w.room.props){
      if(p.kind!=='brazier'||p.lit!==false)continue;
      const top=point(o,p.x,p.y,M.elevation(p.x,p.y)+36);
      root.AuroraLumen.glow(g,top.x,top.y,16,'#ff7a2a',.25*pulse+.1);
      g.fillStyle='#ff9a3c';g.globalAlpha=.55+.45*pulse;g.fillRect(top.x-2,top.y,2,1);g.fillRect(top.x+1,top.y-1,1,1);g.fillStyle='#ffd27a';g.fillRect(top.x,top.y-1,1,1);
      g.globalAlpha=.35+.35*pulse;g.strokeStyle='#ffb35a';g.lineWidth=1;g.setLineDash([2,3]);const f=point(o,p.x,p.y,M.elevation(p.x,p.y));g.beginPath();g.ellipse(f.x,f.y,16,8,0,0,Math.PI*2);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    }
    // Olhos das mariposas brilham mesmo fora da luz.
    for(const e of w.enemies){
      if(e.type!=='mariposa'||e.dying>=0)continue;
      CA.mothEyes(g,e,point(o,e.x,e.y,M.elevation(e.x,e.y)),w.time,I.reduced);
    }
  }
  function lighting(g,w,o,view,time){
    if(w.room.dark)return darkness(g,w,o,view,time);
    g.save();g.globalCompositeOperation='multiply';g.fillStyle=w.room.ambient||'#9bb5da';g.fillRect(0,0,view.w,view.h);g.restore();
    if(lightCanvas.width!==view.w||lightCanvas.height!==view.h){lightCanvas.width=view.w;lightCanvas.height=view.h;}
    const lg=lightCanvas.getContext('2d');lg.imageSmoothingEnabled=false;
    for(const l of w.studyLights){
      lg.globalCompositeOperation='source-over';lg.clearRect(0,0,view.w,view.h);
      const q=point(o,l.x,l.y),top=point(o,l.x,l.y,M.elevation(l.x,l.y)+l.z),f=I.reduced?1:1+Math.sin(time*7+l.x)*.035;
      lg.save();lg.translate(q.x,q.y);lg.scale(1,.5);const r=l.radius*M.K*1.414*f,gr=lg.createRadialGradient(0,0,1,0,0,r);
      gr.addColorStop(0,'rgba('+l.color.join(',')+',.32)');gr.addColorStop(.45,'rgba('+l.color.join(',')+',.10)');gr.addColorStop(1,'rgba('+l.color.join(',')+',0)');lg.fillStyle=gr;lg.fillRect(-r,-r,r*2,r*2);lg.restore();
      // Each light loses its own cast shadows, so other lights can still fill them.
      lg.globalCompositeOperation='destination-out';
      if(l.fire||l.hero)for(const p of w.room.props){if(p.broken||p.kind==='brazier'||p.kind==='fountain')continue;if(Math.hypot(p.x-l.x,p.y-l.y)<4)continue;castShadow(lg,o,p,l,true);}
      lg.globalCompositeOperation='source-over';const halo=lg.createRadialGradient(top.x,top.y,1,top.x,top.y,29);halo.addColorStop(0,'rgba('+l.color.join(',')+',.42)');halo.addColorStop(1,'rgba('+l.color.join(',')+',0)');lg.fillStyle=halo;lg.fillRect(top.x-29,top.y-29,58,58);
      g.save();g.globalCompositeOperation='screen';g.drawImage(lightCanvas,0,0);g.restore();
      if(l.fire)root.AuroraLumen.glow(g,top.x,top.y+3,17,'#ff8621',.24);
    }
  }
  function atmosphere(g,w,o,time){
    const t=I.reduced?0:time;
    g.save();A.floorPath(g,o);g.clip();
    if(I.fog&&!w.room.dark)for(let i=0;i<6;i++){
      const x=B.x0+20+((i*69+t*1.6)%(B.x1-B.x0-40)),y=B.y0+20+((i*43)%(B.y1-B.y0-40)),q=point(o,x,y),far=Math.hypot(x-w.hero.x,y-w.hero.y)>100;
      g.save();g.translate(q.x,q.y);g.scale(1,.45);const gr=g.createRadialGradient(0,0,5,0,0,68);gr.addColorStop(0,far?'rgba(135,177,188,.13)':'rgba(135,177,188,.035)');gr.addColorStop(1,'rgba(135,177,188,0)');g.fillStyle=gr;g.fillRect(-68,-68,136,136);g.restore();
    }
    if(w.room.id==='archive')for(const [x,y,rx,ry]of V.puddles){
      const k=(t*.38+x*.03)%1,pts=[];for(let i=0;i<22;i++){const a=i*Math.PI/11;pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k,.2]);}g.globalAlpha=(1-k)*.45;A.line(g,o,pts,'#92bbb2');
    }
    g.globalAlpha=1;g.restore();
    for(const l of w.studyLights.filter(l=>l.fire))for(let n=0;n<4;n++){const k=(t*.37+n*.24)%1,q=point(o,l.x+Math.sin(n+t)*3,l.y,M.elevation(l.x,l.y)+l.z+3+k*15);g.globalAlpha=(1-k)*.75;g.fillStyle=n%2?'#e4c38a':'#e89e67';g.fillRect(q.x,q.y,1,1);}g.globalAlpha=1;
    for(let i=0;i<12;i++){const x=B.x0+20+(i*77)%390,y=B.y0+15+(i*39)%200,q=point(o,x+Math.sin(t*.2+i)*4,y,8+Math.sin(t+i)*4);g.globalAlpha=.2+.2*Math.sin(t+i)**2;g.fillStyle='#c4c8ab';g.fillRect(q.x,q.y,1,1);}g.globalAlpha=1;
  }
  function arc(g,o,x,y,r,angle,span,color,z=1){
    const pts=[];for(let i=0;i<=64;i++){const a=angle-span/2+span*i/64,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;pts.push([xx,yy,M.elevation(xx,yy)+z]);}A.line(g,o,pts,color);
  }
  function skillEffect(g,w,o,f){
    const s=root.AuroraTuning.skills[f.skill],k=Math.min(1,f.t/.4),a=Math.atan2(f.dir.y,f.dir.x),y=f.y+8;
    g.save();g.globalAlpha=1-k;A.floorPath(g,o);g.clip();
    if(f.skill==='whirlwind')for(let i=0;i<4;i++)arc(g,o,f.x,y,s.reach*(.65+.35*Math.min(1,f.t/.13))-i,a+k*9,3.8,['#fff3c2','#e9bf79','#be8a55','#765b47'][i],12);
    else for(let i=0;i<15;i++){
      const ang=a+(i/14-.5)*s.arc*Math.PI/180,len=s.reach*Math.min(1,f.t/.15)*(.77+(i*7%4)*.05),pts=[];
      for(let r=12;r<len;r+=4){const x=f.x+Math.cos(ang)*r,yy=y+Math.sin(ang)*r;pts.push([x,yy,M.elevation(x,yy)+10]);}A.line(g,o,pts,i%2?'#c0f5ee':'#6eb6ca');
    }
    g.restore();
  }
  function effect(g,w,o,f){
    if(f.kind==='dawn'){root.AuroraDawnArt.blast(g,o,f,I.reduced);return;}
    if (['step','dust','shards'].includes(f.kind)) return;
    if (f.kind==='pop' && f.shot) {V.shotImpact(g,o,f,I.reduced);return;}
    if (['impact','block','parry','pop','puff','chestOpen','splash'].includes(f.kind)) {
      V.burst(g,o,f,I.reduced);return;
    }
    if(f.kind==='skillBurst'){skillEffect(g,w,o,f);return;}
    if(f.kind==='shock'){g.save();g.globalAlpha=Math.max(0,1-f.t/.4);arc(g,o,f.x,f.y,10+f.t*65,0,Math.PI*2,'#b6bd9f',.5);g.restore();return;}
    if(f.kind==='nova'){g.save();g.globalAlpha=Math.max(0,1-f.t/.55);for(let i=0;i<3;i++)arc(g,o,f.x,f.y+10,Math.min(1,f.t/.3)*root.AuroraTuning.special.radius-i*4,0,Math.PI*2,'#eed7a3',2);g.restore();return;}
    const lifts={number:f.color==='hero'?30:34,heal:26,impact:10,puff:10,label:48,cross:14,splash:12,shards:6,chestOpen:10,chestAppear:10};
    const lift=lifts[f.kind]||0,q=point(o,f.x,f.y+lift,M.elevation(f.x,f.y+lift)),out={...f,x:q.x,y:q.y-lift};
    if(f.angle!==undefined){const d=M.worldToScreen({x:Math.cos(f.angle),y:Math.sin(f.angle)});out.angle=Math.atan2(d.y,d.x);}
    if(f.dx!==undefined){const d=M.worldToScreen({x:f.dx,y:f.dy});out.dx=d.x;out.dy=d.y;}
    R.drawFx(g,out);
  }
  // Telegraphs share world coordinates with the collision simulation, then project onto the floor.
  function threats(g,w,o){
    g.save(); A.floorPath(g,o); g.clip();
    for(const e of w.enemies){
      if(e.dying>=0)continue;
      const cfg=C.enemyTuning(e);
      if(['eco','espinheiro'].includes(e.type) && e.state==='windup'){
        const k=Math.min(1,e.t/cfg.windup),d=e.dir;
        const end=D.sweep(w.room,e.x,e.y,d.x*cfg.lungeSpeed*cfg.lunge,d.y*cfg.lungeSpeed*cfg.lunge,e.radius-2,false);
        const nx=-d.y*cfg.contactRadius,ny=d.x*cfg.contactRadius;
        const pts=[[e.x+nx,e.y+ny],[end.x+nx,end.y+ny],[end.x-nx,end.y-ny],[e.x-nx,e.y-ny]].map(([x,y])=>[x,y,M.elevation(x,y)+.5]);
        g.globalAlpha=.13+k*.14;A.polygon(g,o,pts,'#efb16c');
        g.globalAlpha=.65+k*.35;A.line(g,o,[...pts,pts[0]],k>=.7?'#fff5af':'#ff995f');
        const tip=[end.x,end.y,M.elevation(end.x,end.y)+1];
        A.line(g,o,[[end.x-d.x*7+nx*.4,end.y-d.y*7+ny*.4,tip[2]],tip,[end.x-d.x*7-nx*.4,end.y-d.y*7-ny*.4,tip[2]]],'#ffe1a0');
      }
      if(cfg.projectileSpeed && e.state==='telegraph' && e.aim){
        const k=Math.min(1,e.t/cfg.telegraph), end=k>.7;
        const shot = { boss:e.boss, bossPhase:e.boss?w.bossState?.phase:null, skin:cfg.shot };
        const color=shot.skin==='glass'?Gardens.palette(shot.bossPhase).light:
          e.boss?Vigia.palette(shot.bossPhase).light:shot.skin==='spore'?'#efb68f':'#84cabc';
        g.globalAlpha=.30+k*.58;
        for(const d of C.sentinelVolley(e)){
          for(let r=8;r<cfg.range;r+=4){
            const x=e.x+d.x*r,y=e.y-22+d.y*r;
            if(D.blockedLocal({doors:{},props:[]},x,y+8,0,false)||D.solidAt(w.room,x,y+8,0))break;
            if(!end&&r%8===0)continue;
            const p=V.shotPosition(o,x,y,r/cfg.projectileSpeed,shot);
            g.fillStyle=end?'#fff0c4':color;
            g.fillRect(Math.round(p.x),Math.round(p.y),end&&r%8===0?2:1,1);
          }
        }
      }
    }
    g.restore();
  }
  function covered(p,q,h){return p.x+p.y>h.x+h.y&&Math.abs(q.x-h.screen.x)<21&&h.screen.y-20<q.y-8&&h.screen.y-20>q.y-(p.height||30);}
  function draw(g,w,view,time){
    g.imageSmoothingEnabled=false;g.filter='none';
    const o=origin(view);I.lastOrigin=o;
    M.setRoom(w.room);w.studyLights=Ch.lights(w);
    const archive=w.room.id==='archive',t=I.reduced?0:time;
    root.AuroraTides.backdrop(g,view,o,t);
    if(!cache.has(w.room))cache.set(w.room,archive?bakeArchive(w.room):CA.bake(w.room));const b=cache.get(w.room);g.drawImage(b.canvas,o.x-b.origin.x,o.y-b.origin.y);
    shadows(g,w,o);
    root.AuroraGardenTraversalArt.floor(g,o,w,time,I.reduced);
    CA.floorFx(g,w,o,time,I.reduced);

    V.effects(g,w,o,I.reduced,'floor');
    if(archive){A.vegetation(g,o,time,I.reduced,(x,y)=>V.foliage(w,x,y,I.reduced));root.AuroraTides.beams(g,o,t);}
    CA.doorSeals(g,w,o,t,'back');
    threats(g,w,o);
    g.save();A.floorPath(g,o);g.clip();CA.threats(g,w,o);g.restore();
    if(w.room.traps)for(const tr of w.room.traps)CA.spikes(g,w,o,tr,t);
    if(w.hero.state==='skill'&&!w.hero.skillReleased){const h=w.hero,s=root.AuroraTuning.skills[h.skill];g.save();A.floorPath(g,o);g.clip();arc(g,o,h.x,h.y,s.reach,Math.atan2(h.attackDir.y,h.attackDir.x),s.arc*Math.PI/180,h.skill==='frost'?'#a9ded8':'#d6bd83');g.restore();}
    const hero={...w.hero,screen:point(o,w.hero.x,w.hero.y,M.elevation(w.hero.x,w.hero.y)+root.AuroraGardenTraversal.height(w.hero.platform))},list=[];
    const actors=[hero,...w.enemies.filter(e=>e.dying<0).map(e=>({...e,screen:point(o,e.x,e.y,M.elevation(e.x,e.y))}))];
    root.AuroraGardenTraversalArt.decks(g,o,w,time,I.reduced,list);
    for(const p of w.room.garden?.plants||[]) {
      list.push({depth:p.x+p.y,draw:()=>root.AuroraGardenFlora.hazard(g,o,p,t)});
    }
    for(const p of w.room.props){
      const q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      list.push({depth:p.x+p.y,draw:()=>{
        g.save();
        if((p.kind==='column'||p.kind==='glassstalk')&&actors.some(actor=>covered(p,q,actor)))g.globalAlpha=.28;
        A.prop(g,o,p,I.reduced&&!p.chest?0:time);
        g.restore();
      }});
    }
    for(const it of w.loot){const q=point(o,it.x,it.y,M.elevation(it.x,it.y));list.push({depth:it.x+it.y,draw:()=>R.drawLoot(g,{...it,x:q.x,y:q.y},time)});}
    for (const e of w.enemies) {
      const q=point(o,e.x,e.y,M.elevation(e.x,e.y));
      list.push({depth:e.x+e.y,draw:()=>{
        if(!Gardens.enemy(g,e,q,w,I.reduced)){
          if(e.boss) Vigia.draw(g,e,q,w,I.reduced);
          else if(!CA.enemy(g,e,q,w,I.reduced)) V[e.type==='eco'?'echo':'sentinel'](g,e,q,w,I.reduced);
        }
      }});
    }
    if(w.chapterPortal&&w.room.boss)list.push({depth:w.chapterPortal.x+w.chapterPortal.y,draw:()=>CA.portal(g,w,o,t)});
    const scroll=w.progression.scroll;
    if(scroll&&(!scroll.room||scroll.room===w.room))list.push({depth:scroll.x+scroll.y,draw:()=>V.scroll(g,o,scroll,w.time,I.reduced)});
    list.push({depth:w.hero.x+w.hero.y,draw:()=>{
      g.save();
      if(w.hero.state==='sinking')g.globalAlpha=Math.max(0,1-w.hero.t/.33);
      const h={...w.hero,x:hero.screen.x,y:hero.screen.y,attackDir:M.worldToScreen(w.hero.attackDir),aimDir:w.hero.aimDir?M.worldToScreen(w.hero.aimDir):null,groundProjection:true,archivePose:V.heroPose(w,w.hero,I.reduced)};
      const dawn=w.fx.find(f=>f.kind==='dawn');
      if(dawn && dawn.t<.44 && !I.reduced)root.AuroraDawnArt.echoes(g,h,dawn.t,time);
      R.drawHero(g,h,I.reduced?w.time:time);
      g.restore();
    }});
    list.sort((a,b)=>a.depth-b.depth);for(const it of list)it.draw();
    A.rim(g,w,o);CA.doorSeals(g,w,o,t,'front');lighting(g,w,o,view,time);atmosphere(g,w,o,time);
    // A gentle warm rim keeps the explorer readable in the blue ambient pass.
    root.AuroraLumen.glow(g,hero.screen.x,hero.screen.y-19,24,'#ffd790',.12);
    V.blade(g,w,o);
    root.AuroraDawnArt.charge(g,o,w.hero,I.reduced);
    V.effects(g,w,o,I.reduced,'air');
    root.AuroraGardenTraversalArt.life(g,o,w,time,I.reduced);
    for(const p of w.projectiles)V.projectile(g,o,p,I.reduced);
    for(const e of w.enemies){
      if(e.boss)continue;
      const q=point(o,e.x,e.y,M.elevation(e.x,e.y));
      R.drawEnemyBar(g,{...e,x:q.x,y:q.y,barLift:{sentinela:51,cascudo:39,mariposa:54,ninho:43,larva:22}[e.type]||46});
    }
    for(const f of w.fx)effect(g,w,o,f);
    const labels=root.AuroraIsoScenery.labels;labels.length=0;
    if(w.chapterPortal&&w.room.boss){const q=point(o,w.chapterPortal.x,w.chapterPortal.y);labels.push({text:'Portal para Kalandra',x:q.x,y:q.y+14});}
    if(scroll&&!P.target(w)){
      const q=point(o,scroll.x,scroll.y,M.elevation(scroll.x,scroll.y));
      labels.push({text:w.floor.encounter?.scroll||'Pergaminho do Selo',x:q.x,y:q.y+12});
    }
    const boss=w.enemies.find(e=>e.boss&&e.dying<0);
    bossBar.hidden=!boss;
    if(boss){
      const p=boss.type==='regente'?Gardens.palette(w.bossState?.phase):Vigia.palette(w.bossState?.phase);
      const name=w.floor.encounter?.title||P.TITLE;
      if(bossTitle.textContent!==name)bossTitle.textContent=name;
      if(bossPhase.textContent!==p.name)bossPhase.textContent=p.name;
      bossBar.style.setProperty('--boss-seal',p.light);
      bossMeter.max=boss.maxHp;
      bossMeter.value=boss.hp;
    }
    const phase=w.progression.phase,count=actors.length-1,room=w.room;
    let text;
    if(w.campaignRun?.conflict)text='O progresso mudou em outra aba';
    else if(phase==='reward')text='Recolha o pergaminho';
    else if(phase==='mastered'&&room.boss)text='Capítulo concluído · entre no portal';
    else if(room.sealed&&!count)text=room.garden?.plates.length?
      'Salte sobre as placas · '+room.garden.plates.filter(p=>p.lit).length+'/'+room.garden.plates.length:
      'Acenda os braseiros para abrir o selo';
    else if(count&&room.boss)text='Derrote o '+(w.floor.encounter?.title||P.TITLE);
    else if(count)text=count===1?'1 inimigo na sala':count+' inimigos na sala';
    else if(room.gap)text=w.hero.platform?'Salte do deque quando chegar à margem':
      w.hero.y>=room.gap.far?'Siga pela saída ao sul':'Embarque no deque móvel com um salto';
    else text=room.dark&&!room.sealed?'O selo cedeu: o caminho está livre':room.subtitle||'Explore';
    if(statusLine.textContent!==text)statusLine.textContent=text;
    if(roomTitle.textContent!==room.title)roomTitle.textContent=room.title;
    const back=Campaign.canReturn(w);
    fight.hidden=!back;fight.disabled=!back;
    if(back&&fight.textContent!=='Voltar a Kalandra')fight.textContent='Voltar a Kalandra';
  }
  I.drawRoom=draw;
  document.title=displayTitle+' — Estandartes da Aurora';document.getElementById('again').textContent='Recomeçar capítulo';
  const bar=document.createElement('div');bar.id='roomStudyBar';bar.innerHTML='<div><strong id="roomTitle"></strong><small id="roomState"></small></div><button id="roomFight" hidden>Voltar a Kalandra</button>';document.getElementById('stage').append(bar);
  const statusLine=document.getElementById('roomState'),fight=document.getElementById('roomFight'),roomTitle=document.getElementById('roomTitle');
  const bossBar=document.createElement('div');
  bossBar.id='roomBossBar';
  bossBar.hidden=true;
  bossBar.innerHTML=`<span id="roomBossTitle">${P.TITLE}</span><small id="roomBossPhase"></small><meter aria-labelledby="roomBossTitle" min="0"></meter>`;
  document.getElementById('stage').append(bossBar);
  const bossMeter=bossBar.querySelector('meter'),bossPhase=bossBar.querySelector('#roomBossPhase'),bossTitle=bossBar.querySelector('#roomBossTitle');
  // Itens ainda no chão (inclusive o ovo) vão para a mochila antes do retorno.
  function goHome(w){
    for(const it of w.loot.splice(0)){if(it.id==='coin')w.bag.gold+=it.qty;else root.SanctuaryBag.add(w.bag,it.id,it.qty);}
    if(Campaign.returnFromChapter(w))location.assign('../#retorno');
    else if(w.campaignRun)w.campaignRun.conflict=true;
  }
  fight.onclick=()=>{const w=root.auroraDungeon.world;if(Campaign.canReturn(w))goHome(w);};
  // Portal do santuário: com a jornada de Kalandra volta ao Pátio; sem ela, encerra a expedição.
  function leave(w){
    if(Campaign.canReturn(w)){root.AuroraSound?.events([{type:'portalOpen'}]);setTimeout(()=>goHome(w),350);}
    else w.events.push({type:'floorComplete'});
  }
  // O Arquivo assado pelo módulo antigo ganha a escada da porta leste.
  function bakeArchive(room){const b=A.bake();const g=b.canvas.getContext('2d');CA.stubs(g,b.origin,room,true);CA.stubs(g,b.origin,room,false);return b;}
  if(fromKalandra){
    const back=document.createElement('a');
    back.href='../#patio';back.textContent='Voltar a Kalandra';
    document.getElementById('again').after(back);
  }
  I.drawHud=(hg,w,hud)=>root.AuroraChapterHud?.draw(hg,w,hud);
  root.AuroraIsometricRoom={model:M,art:A,draw,origin,effect,threats,cache};
})(window);

/* Single-room isometric assessment. No camera switch and no change to the five-room expedition. */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,A=root.AuroraRoomArt,D=root.AuroraDungeon,R=root.AuroraRender,B=M.B,V=root.AuroraRoomMotion,C=root.AuroraCombat,P=root.AuroraRoomProgression;
  Object.assign(D.INNER,B);Object.assign(D.DOOR.n,{x:256,y:B.y0});Object.assign(D.DOOR.s,{x:256,y:B.y1});Object.assign(D.DOOR.w,{x:B.x0,y:192});Object.assign(D.DOOR.e,{x:B.x1,y:192});
  const cache=new Map(),lightCanvas=document.createElement('canvas');
  const I={proj:M.project,unproj:M.unproject,screenToWorld:M.screenToWorld,worldToScreen:M.worldToScreen,cache,isAdventure:true,isTrial:true,crispEffects:true,title:'Arquivo das Marés',playLabel:'Entrar no arquivo',fog:true,load:A.load};
  root.AuroraIso=I;root.AuroraIsoScenery={labels:[]};
  I.afterStep=(w,dt)=>{V.advance(w,dt,I.reduced);P.afterStep(w);};
  I.collect=P.collect;
  I.scrollTarget=P.target;
  const Campaign=root.AuroraCampaign, fromKalandra=new URLSearchParams(location.search).get('jornada')==='kalandra';
  I.prepareWorld=w=>{
    M.prepare(w);
    if(fromKalandra&&!w.preview)Campaign.enterChapter(w);
    cache.clear();
  };
  const point=(o,x,y,z=0)=>A.point(o,x,y,z);
  function origin(view){
    // Leave room for the right thumb on narrower landscape screens.
    const shift=document.body.classList.contains('touch')?Math.min(62,Math.max(0,(890-view.w)*.35)):0;
    return{x:Math.round(view.w/2-42.7-shift),y:Math.round(view.h/2-121)};
  }
  function shadows(g,w,o){
    g.save();A.floorPath(g,o);g.clip();
    for(const p of w.room.props){if(p.broken)continue;const q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      g.fillStyle='rgba(4,18,27,.45)';g.beginPath();g.ellipse(q.x,q.y,p.r*.94,Math.max(2,p.r*.47),0,0,Math.PI*2);g.fill();
      if(p.kind==='brazier'||p.kind==='fountain')continue;
      const l=w.studyLights.slice(0,2).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];
      A.polygon(g,o,M.shadow(p,l).map(([x,y])=>[x,y,M.elevation(x,y)]),'rgba(6,20,30,.32)');
    }
    g.restore();
  }
  function lighting(g,w,o,view,time){
    g.save();g.globalCompositeOperation='multiply';g.fillStyle='#9bb5da';g.fillRect(0,0,view.w,view.h);g.restore();
    if(lightCanvas.width!==view.w||lightCanvas.height!==view.h){lightCanvas.width=view.w;lightCanvas.height=view.h;}
    const lg=lightCanvas.getContext('2d');lg.imageSmoothingEnabled=false;
    for(const l of w.studyLights){
      lg.globalCompositeOperation='source-over';lg.clearRect(0,0,view.w,view.h);
      const q=point(o,l.x,l.y),top=point(o,l.x,l.y,M.elevation(l.x,l.y)+l.z),f=I.reduced?1:1+Math.sin(time*7+l.x)*.035;
      lg.save();lg.translate(q.x,q.y);lg.scale(1,.5);const r=l.radius*M.K*1.414*f,gr=lg.createRadialGradient(0,0,1,0,0,r);
      gr.addColorStop(0,'rgba('+l.color.join(',')+',.32)');gr.addColorStop(.45,'rgba('+l.color.join(',')+',.10)');gr.addColorStop(1,'rgba('+l.color.join(',')+',0)');lg.fillStyle=gr;lg.fillRect(-r,-r,r*2,r*2);lg.restore();
      // Each light loses its own cast shadows, so other lights can still fill them.
      lg.globalCompositeOperation='destination-out';
      for(const p of w.room.props){if(p.broken||p.kind==='brazier'||p.kind==='fountain')continue;A.polygon(lg,o,M.shadow(p,l).map(([x,y])=>[x,y,M.elevation(x,y)]),'rgba(0,0,0,.8)');}
      lg.globalCompositeOperation='source-over';const halo=lg.createRadialGradient(top.x,top.y,1,top.x,top.y,29);halo.addColorStop(0,'rgba('+l.color.join(',')+',.42)');halo.addColorStop(1,'rgba('+l.color.join(',')+',0)');lg.fillStyle=halo;lg.fillRect(top.x-29,top.y-29,58,58);
      g.save();g.globalCompositeOperation='screen';g.drawImage(lightCanvas,0,0);g.restore();
      if(l.z>30)root.AuroraLumen.glow(g,top.x,top.y+3,17,'#ff8621',.24);
    }
  }
  function atmosphere(g,w,o,time){
    const t=I.reduced?0:time;
    g.save();A.floorPath(g,o);g.clip();
    if(I.fog)for(let i=0;i<6;i++){
      const x=B.x0+20+((i*69+t*1.6)%(B.x1-B.x0-40)),y=B.y0+20+((i*43)%(B.y1-B.y0-40)),q=point(o,x,y),far=Math.hypot(x-w.hero.x,y-w.hero.y)>100;
      g.save();g.translate(q.x,q.y);g.scale(1,.45);const gr=g.createRadialGradient(0,0,5,0,0,68);gr.addColorStop(0,far?'rgba(135,177,188,.13)':'rgba(135,177,188,.035)');gr.addColorStop(1,'rgba(135,177,188,0)');g.fillStyle=gr;g.fillRect(-68,-68,136,136);g.restore();
    }
    for(const [x,y,rx,ry]of V.puddles){
      const k=(t*.38+x*.03)%1,pts=[];for(let i=0;i<22;i++){const a=i*Math.PI/11;pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k,.2]);}g.globalAlpha=(1-k)*.45;A.line(g,o,pts,'#92bbb2');
    }
    g.globalAlpha=1;g.restore();
    for(const l of w.studyLights.slice(0,2))for(let n=0;n<4;n++){const k=(t*.37+n*.24)%1,q=point(o,l.x+Math.sin(n+t)*3,l.y,M.elevation(l.x,l.y)+l.z+3+k*15);g.globalAlpha=(1-k)*.75;g.fillStyle=n%2?'#e4c38a':'#e89e67';g.fillRect(q.x,q.y,1,1);}g.globalAlpha=1;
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
      if(e.type==='eco' && e.state==='windup'){
        const k=Math.min(1,e.t/cfg.windup),d=e.dir;
        const end=D.sweep(w.room,e.x,e.y,d.x*cfg.lungeSpeed*cfg.lunge,d.y*cfg.lungeSpeed*cfg.lunge,e.radius-2,false);
        const nx=-d.y*cfg.contactRadius,ny=d.x*cfg.contactRadius;
        const pts=[[e.x+nx,e.y+ny],[end.x+nx,end.y+ny],[end.x-nx,end.y-ny],[e.x-nx,e.y-ny]].map(([x,y])=>[x,y,M.elevation(x,y)+.5]);
        g.globalAlpha=.13+k*.14;A.polygon(g,o,pts,'#efb16c');
        g.globalAlpha=.65+k*.35;A.line(g,o,[...pts,pts[0]],k>=.7?'#fff5af':'#ff995f');
        const tip=[end.x,end.y,M.elevation(end.x,end.y)+1];
        A.line(g,o,[[end.x-d.x*7+nx*.4,end.y-d.y*7+ny*.4,tip[2]],tip,[end.x-d.x*7-nx*.4,end.y-d.y*7-ny*.4,tip[2]]],'#ffe1a0');
      }
      if(e.type==='sentinela' && e.state==='telegraph' && e.aim){
        const k=Math.min(1,e.t/cfg.telegraph), end=k>.7;
        g.globalAlpha=.30+k*.58;
        for(const d of C.sentinelVolley(e)){
          for(let r=8;r<cfg.range;r+=4){
            const x=e.x+d.x*r,y=e.y-22+d.y*r;
            if(D.blockedLocal({doors:{},props:[]},x,y+8,0,false)||D.solidAt(w.room,x,y+8,0))break;
            if(!end&&r%8===0)continue;
            const z=V.shotHeight(r/cfg.projectileSpeed,e);
            const p=point(o,x,y+z,M.elevation(x,y+z)+z);
            g.fillStyle=end?'#fff0c4':e.boss?'#c98ccc':'#84cabc';
            g.fillRect(p.x,p.y,end&&r%8===0?2:1,1);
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
    root.AuroraTides.backdrop(g,view,o,I.reduced?0:time);
    if(!cache.has(w.room))cache.set(w.room,A.bake());const b=cache.get(w.room);g.drawImage(b.canvas,o.x-b.origin.x,o.y-b.origin.y);
    shadows(g,w,o);
    V.effects(g,w,o,I.reduced,'floor');
    A.vegetation(g,o,time,I.reduced,(x,y)=>V.foliage(w,x,y,I.reduced));
    root.AuroraTides.beams(g,o,I.reduced?0:time);
    threats(g,w,o);
    if(w.hero.state==='skill'&&!w.hero.skillReleased){const h=w.hero,s=root.AuroraTuning.skills[h.skill];g.save();A.floorPath(g,o);g.clip();arc(g,o,h.x,h.y,s.reach,Math.atan2(h.attackDir.y,h.attackDir.x),s.arc*Math.PI/180,h.skill==='frost'?'#a9ded8':'#d6bd83');g.restore();}
    const hero={...w.hero,screen:point(o,w.hero.x,w.hero.y,M.elevation(w.hero.x,w.hero.y))},list=[];
    const actors=[hero,...w.enemies.filter(e=>e.dying<0).map(e=>({...e,screen:point(o,e.x,e.y,M.elevation(e.x,e.y))}))];
    for(const p of w.room.props){
      const q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      list.push({depth:p.x+p.y,draw:()=>{
        g.save();
        if(p.kind==='column'&&actors.some(actor=>covered(p,q,actor)))g.globalAlpha=.28;
        A.prop(g,o,p,I.reduced&&!p.chest?0:time);
        g.restore();
      }});
    }
    for(const it of w.loot){const q=point(o,it.x,it.y,M.elevation(it.x,it.y));list.push({depth:it.x+it.y,draw:()=>R.drawLoot(g,{...it,x:q.x,y:q.y},time)});}
    for (const e of w.enemies) {
      const q=point(o,e.x,e.y,M.elevation(e.x,e.y));
      list.push({depth:e.x+e.y,draw:()=>V[e.type==='eco'?'echo':'sentinel'](g,e,q,w,I.reduced)});
    }
    const scroll=w.progression.scroll;
    if(scroll)list.push({depth:scroll.x+scroll.y,draw:()=>V.scroll(g,o,scroll,w.time,I.reduced)});
    list.push({depth:w.hero.x+w.hero.y,draw:()=>R.drawHero(g,{...w.hero,x:hero.screen.x,y:hero.screen.y,attackDir:M.worldToScreen(w.hero.attackDir),aimDir:w.hero.aimDir?M.worldToScreen(w.hero.aimDir):null,groundProjection:true,archivePose:V.heroPose(w,w.hero,I.reduced)},I.reduced?w.time:time)});
    list.sort((a,b)=>a.depth-b.depth);for(const it of list)it.draw();
    A.rim(g,w,o);lighting(g,w,o,view,time);atmosphere(g,w,o,time);
    // A gentle warm rim keeps the explorer readable in the blue ambient pass.
    root.AuroraLumen.glow(g,hero.screen.x,hero.screen.y-19,24,'#ffd790',.12);
    V.blade(g,w,o);
    V.effects(g,w,o,I.reduced,'air');
    for(const p of w.projectiles)V.projectile(g,o,p,I.reduced);
    for(const e of w.enemies){
      if(e.boss)continue;
      const q=point(o,e.x,e.y,M.elevation(e.x,e.y));
      R.drawEnemyBar(g,{...e,x:q.x,y:q.y,barLift:e.type==='sentinela'?51:46});
    }
    for(const f of w.fx)effect(g,w,o,f);
    const labels=root.AuroraIsoScenery.labels;labels.length=0;const book=root.AuroraRoomRecords.target(w);
    if(book&&w.doorsOpen&&['move','guard'].includes(w.hero.state)){const q=point(o,book.x,book.y,M.elevation(book.x,book.y));labels.push({text:document.body.classList.contains('touch')?'Ler registro':'F · Ler registro',x:q.x,y:q.y+14});}
    if(scroll){
      const q=point(o,scroll.x,scroll.y,M.elevation(scroll.x,scroll.y));
      const near=P.target(w),touch=document.body.classList.contains('touch');
      labels.push({text:near&&!touch?'F · Recolher pergaminho':'Pergaminho do Selo',x:q.x,y:q.y+12});
    }
    const boss=w.enemies.find(e=>e.boss&&e.dying<0);
    bossBar.hidden=!boss;
    if(boss){
      bossMeter.max=boss.maxHp;
      bossMeter.value=boss.hp;
    }
    const phase=w.progression.phase, count=actors.length-1;
    const status={
      explore:'Explore o arquivo',guards:count+' guardiões',challenge:'O selo se abriu',
      boss:'O selo despertou',reward:'Recolha o pergaminho',mastered:w.campaignRun?'Capítulo concluído':'Sala liberada',training:'Treino em curso',
    }[phase];
    const action=Campaign.canReturn(w)?'Voltar a Kalandra':{explore:'Iniciar combate',challenge:'Desafiar o Vigia',mastered:'Treinar combate'}[phase];
    let text=w.campaignRun?.conflict?'O progresso mudou em outra aba':status;
    // Ao concluir o capítulo, Aurora volta sozinha ao Lobby de Kalandra (o diário e a pausa seguram a contagem).
    if(Campaign.canReturn(w)&&!w.campaignRun.conflict){
      const now=performance.now(),busy=document.body.classList.contains('game-paused')||root.AuroraMenu?.isOpen;
      if(!autoReturn||autoReturn.world!==w)autoReturn={world:w,left:AUTO_RETURN,last:now};
      else if(!busy)autoReturn.left-=(now-autoReturn.last)/1000;
      autoReturn.last=now;
      if(autoReturn.left<=0){autoReturn=null;goHome(w);}
      else text=`Capítulo concluído · ${w.progression.points>0?'I: escolher técnica · ':''}volta a Kalandra em ${Math.ceil(autoReturn.left)}`;
    }else autoReturn=null;
    if(statusLine.textContent!==text)statusLine.textContent=text;
    fight.disabled=!action||w.enemies.length>0||w.hero.hp<=0;
    if(action&&fight.textContent!==action)fight.textContent=action;
  }
  I.drawRoom=draw;
  document.title='Arquivo das Marés — Estandartes da Aurora';document.querySelector('#intro h1').textContent='Arquivo das Marés';document.querySelector('#intro section > p').textContent='Leia o registro dos vigias e procure o baú entre as ruínas. Quando estiver pronto, enfrente os guardiões para abrir o selo do Vigia.';
  document.querySelector('#intro .credit').innerHTML='Pedras e ruínas: MRPI. Arquitetura, móveis e composição: Aurora. <a href="../credits.html">Créditos</a>';document.querySelector('#intro section > a')?.remove();document.getElementById('again').textContent='Recomeçar sala';
  const bar=document.createElement('div');bar.id='roomStudyBar';bar.innerHTML='<div><strong>Arquivo das Marés</strong><small id="roomState">Explore o arquivo</small></div><button id="roomFight">Iniciar combate</button><button id="roomReset">Recomeçar sala</button>';document.getElementById('stage').append(bar);
  const statusLine=document.getElementById('roomState'),fight=document.getElementById('roomFight');
  const bossBar=document.createElement('div');
  bossBar.id='roomBossBar';
  bossBar.hidden=true;
  bossBar.innerHTML=`<span id="roomBossTitle">${P.TITLE}</span><meter aria-labelledby="roomBossTitle" min="0"></meter>`;
  document.getElementById('stage').append(bossBar);
  const bossMeter=bossBar.querySelector('meter');
  const AUTO_RETURN=8;let autoReturn=null;
  // Itens ainda no chão (inclusive o ovo) vão para a mochila antes do retorno.
  function goHome(w){
    for(const it of w.loot.splice(0)){if(it.id==='coin')w.bag.gold+=it.qty;else root.SanctuaryBag.add(w.bag,it.id,it.qty);}
    if(Campaign.returnFromChapter(w))location.assign('../#retorno');
    else if(w.campaignRun)w.campaignRun.conflict=true;
  }
  fight.onclick=()=>{
    const w=root.auroraDungeon.world;
    if(Campaign.canReturn(w))goHome(w);
    else M.encounter(w);
  };
  document.getElementById('roomReset').onclick=()=>root.auroraDungeon.start();
  if(fromKalandra){
    const back=document.createElement('a');
    back.href='../#patio';back.textContent='Voltar a Kalandra';
    document.getElementById('again').after(back);
  }
  root.AuroraIsometricRoom={model:M,art:A,draw,origin,effect,threats,cache};
})(window);

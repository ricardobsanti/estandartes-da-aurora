/* Cena isométrica do Capítulo I: sete salas, mecânicas e criaturas novas, luz por sala. */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,A=root.AuroraRoomArt,D=root.AuroraDungeon,R=root.AuroraRender,B=M.B,V=root.AuroraRoomMotion,C=root.AuroraCombat,P=root.AuroraRoomProgression,Ch=root.AuroraChapter,CA=root.AuroraChapterArt,Vigia=root.AuroraVigia,Gardens=root.AuroraGardensArt;
  const OPEN_ROOM=Object.freeze({doors:Object.freeze({}),props:Object.freeze([])}); // sala vazia: testa só os limites, sem alocar por quadro
  Object.assign(D.INNER,B);Object.assign(D.DOOR.n,{x:256,y:B.y0});Object.assign(D.DOOR.s,{x:256,y:B.y1});Object.assign(D.DOOR.w,{x:B.x0,y:192});Object.assign(D.DOOR.e,{x:B.x1,y:192});
  const cache=new Map(),lightCanvas=document.createElement('canvas');
  const I={isSaga:true,proj:M.project,unproj:M.unproject,screenToWorld:M.screenToWorld,worldToScreen:M.worldToScreen,cache,isAdventure:true,isTrial:true,crispEffects:true,title:'Arquivo das Marés',playLabel:'Entrar no arquivo',fog:true,load:A.load};
  root.AuroraIso=I;root.AuroraIsoScenery={labels:[]};
  I.afterStep=(w,dt)=>{V.advance(w,dt,I.reduced);Ch.update(w,dt);root.AuroraCompanion?.update(w,dt);P.afterStep(w);if(w.leaving&&!w.left){w.left=true;leave(w);}root.AuroraTurnBattle?.check(w);};
  // Batalha por turnos (turn-battle.js): o mundo para e só a luta anda; as poses seguem animadas.
  I.battle=w=>!!root.AuroraTurnBattle?.active(w);
  I.battleStep=(w,input,dt)=>{root.AuroraTurnBattle.step(w,input,dt);V.advance(w,dt,I.reduced);};
  I.collect=P.collect;
  I.interact=Ch.interact;
  I.interactionTarget=Ch.target;
  I.scrollTarget=P.target;
  const Campaign=root.AuroraCampaign, params=new URLSearchParams(location.search), fromKalandra=params.get('jornada')==='kalandra';
  const state=Campaign.read(), wanted=params.get('capitulo');
  const chapter=fromKalandra&&state.prologue&&Campaign.unlocked(state,wanted)?wanted:['clareira','carvoaria','aldeia','acampamento'].includes(params.get('prototipo'))?'forest':'archive';
  const displayTitle=Campaign.CHAPTERS[chapter].title;
  I.title=displayTitle;
  I.portalArrival=fromKalandra&&params.get('entrada')==='portal';
  I.returnToHub=fromKalandra&&!state.mantle;
  I.autoStart=I.portalArrival&&!I.returnToHub;
  if(chapter==='glasshouse')I.playLabel='Entrar nos Jardins';
  if(chapter==='mountain')I.playLabel='Subir a Montanha';
  if(chapter==='lab')I.playLabel='Entrar no Labirinto';
  if(chapter==='forest'){I.playLabel='Entrar na Floresta';I.load=()=>Promise.all([A.load(),root.AuroraForestArt.load(),root.AuroraMonsterArt.load()]).then(warmForest);}
  else{const first=I.load;I.load=()=>Promise.all([first?.(),root.AuroraMonsterArt.load()]);}
  /* Aquecimento (0.42.1): as folhas das criaturas são montadas na tela do portal; os quadros de vento das
   * árvores, plantas e marcos (e os pontos das faíscas de cada um) também, antes de a floresta abrir.
   * Antes isso acontecia no meio do jogo, com leituras de pixel que travavam a troca de sala. */
  function warmForest(){
    const C=root.AuroraForestCreatures,F=root.AuroraForestProps,O=root.AuroraObjectPolish;
    for(const t of C.types)C.sheet(t);
    const sway=[0,2,4,5,6],jobs=[];
    for(let s=0;s<48;s++)for(let i=0;i<4;i++)jobs.push(()=>F.sprite(i,s/16));
    for(let i=0;i<16;i++)for(let s=0;s<([0,13].includes(i)?8:1);s++)jobs.push(()=>F.landmark(i,s/4));
    for(let i=0;i<16;i++)for(let s=0;s<(sway.includes(i)?8:1);s++)jobs.push(()=>F.detail(i,s/5));
    // Feito durante o carregamento, em fatias de 10 ms (a tela de entrada continua animada); o jogo só
    // começa quando tudo está pronto. Fica registrado em AuroraForestWarm para os testes de desempenho.
    const begin=performance.now();
    return new Promise(done=>{
      const run=()=>{const start=performance.now();
        do{try{const s=jobs.shift()();if(s&&O?.specks)O.specks(s);}catch(e){console.warn("aquecimento da floresta",e);}}while(jobs.length&&performance.now()-start<10);
        if(jobs.length)setTimeout(run,0);else{root.AuroraForestWarm={ms:Math.round(performance.now()-begin)};done();}
      };
      setTimeout(run,0);
    });
  }
  I.prepareWorld=w=>{
    const trial=params.get('prototipo');if(['salao','cisterna','orquidario','adega','guarda','clareira','carvoaria','aldeia','acampamento','estufa','vila','montanha','ninho','campanario','labirinto'].includes(trial))w.prototype=trial;if(['montanha','labirinto'].includes(trial))w.lugar=params.get('sala'); // andares de teste das salas grandes (long-hall.js)
    M.prepare(w,chapter);
    if(fromKalandra&&!w.preview&&!w.prototype)Campaign.enterChapter(w);
    // ?pet=nivea nos andares de teste; no capítulo, o companheiro escolhido no Ninho.
    root.AuroraCompanion?.attach(w,w.campaignRun?.companion||(w.prototype?params.get('pet'):null));if(w.floor?.id==='lab')root.AuroraCompanion.equipe(w,w.campaignRun?.equipe||(params.get('pets')||'').split(','));if(w.pet)root.AuroraCompanionArt?.load();
    w.testBond=!!w.prototype&&params.has('laco'); // ?laco: nos andares de teste, o Laço fica sempre cheio
    cache.clear();
  };
  const point=(o,x,y,z=0)=>A.point(o,x,y,z);
  const camera=root.AuroraRoomCamera?.create();
  function origin(view,w,time){
    // Sala grande: a câmera acompanha a Aurora (room-camera.js). O salto não mexe a câmera, só o chão.
    if(w?.room?.bounds&&camera){
      // Na batalha a câmera vai para o centro da cena (a aproximação é o zoom de main.js).
      const b=w.battle,c=b?.camera;
      if(c)return root.AuroraRoomCamera.follow(camera,w.room,view,{x:c.x,y:c.y,z:0},time,true,view.w/2*(1-1/(1+(root.AuroraTurnBattleArt.zoomFor(view)-1)*b.zoom)));
      const h=w.hero,g=w.room.boss&&w.room.neve?root.AuroraPeakBoss.vivo(w):null,k=g?.26:0; // com a Guardiã em pé, a câmera olha um pouco para ela e deixa ar acima da coroa
      return root.AuroraRoomCamera.follow(camera,w.room,view,{x:h.x+(k?(g.x-h.x)*k:0),y:h.y+(k?(g.y-h.y)*k:0),z:M.elevation(h.x,h.y)+(k?46:0)},time,I.reduced);
    }
    // Leave room for the right thumb on narrower landscape screens.
    const shift=document.body.classList.contains('touch')?Math.min(62,Math.max(0,(890-view.w)*.35)):0;
    if(w?.room.forest){const narrow=view.w<650,dx=narrow?Math.max(-48,Math.min(48,((w.hero.x-w.hero.y)-64)*M.K*.2)):0,dy=narrow?Math.max(-20,Math.min(20,(w.hero.x+w.hero.y-448)*M.K/3*.18)):0;return{x:Math.round(view.w/2-42.7-shift*.35-dx),y:Math.round(view.h/2-123-dy)};}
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
  // Luz e sombra em faixas pontilhadas (0.41.4), no lugar dos degradês lisos.
  const LU=root.AuroraLumen,SHADE=[4,12,23],BLACK=[0,0,0],CONTACT=[[0,.43],[.2,.43],[1,0]],
    FALLOFF=[[0,1],[.38,1],[.53,.81],[.68,.55],[.85,.23],[1,0]],POOL=[[0,.32],[.45,.10],[1,0]],HALO=[[0,.42],[1,0]];
  function shadows(g,w,o){
    g.save();A.floorPath(g,o);g.clip();
    for(const p of w.room.props){if(p.broken||p.kind==='decor'&&!p.canvas)continue;const q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      const r=Math.max(3,p.r);
      LU.drawDisc(g,q.x,q.y,LU.disc(SHADE,r*1.25,r*1.25*.56,CONTACT));
      if(p.kind==='brazier'||p.kind==='fountain'||p.kind==='decor')continue;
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
    lg.globalCompositeOperation='source-over';lg.clearRect(0,0,view.w,view.h);lg.fillStyle=w.room.lab?'rgba(5,6,16,.9)':'rgba(6,8,20,.8)';lg.fillRect(0,0,view.w,view.h);
    lg.globalCompositeOperation='destination-out';
    const step=I.reduced?0:Math.floor(time*6);
    for(const l of w.studyLights){
      const q=point(o,l.x,l.y),flick=l.fire&&!I.reduced?((step+Math.round(l.x))%3)*1.5:0,r=Math.round(l.radius*M.K*1.3+flick);
      LU.drawDisc(lg,q.x,q.y-10,LU.disc(BLACK,r,r*.66,FALLOFF,5));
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
      root.AuroraMonsterArt.eyes(g,e,point(o,e.x,e.y,M.elevation(e.x,e.y)),w.time,I.reduced);
    }
  }
  // Na batalha o salão escurece por trás (turn-battle-art) e as figuras ganham luz própria.
  const mix=(a,b,k)=>{const c=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=c(a||'#9bb5da'),q=c(b);return'rgb('+p.map((v,i)=>Math.round(v+(q[i]-v)*k)).join(',')+')';};
  function lighting(g,w,o,view,time){
    if(w.room.dark)return darkness(g,w,o,view,time);
    if(w.room.ilha)return root.AuroraCampArt.luz(g,w,o,view,I.reduced?0:time);
    g.save();g.globalCompositeOperation='multiply';g.fillStyle=w.room.recede?mix(w.room.ambient,'#dcdce6',Math.max(.5,w.battle?.zoom||0)):w.room.ambient||'#9bb5da';g.fillRect(0,0,view.w,view.h);g.restore();
    if(lightCanvas.width!==view.w||lightCanvas.height!==view.h){lightCanvas.width=view.w;lightCanvas.height=view.h;}
    const lg=lightCanvas.getContext('2d');lg.imageSmoothingEnabled=false;
    for(const l of w.studyLights){
      const q=point(o,l.x,l.y),top=point(o,l.x,l.y,M.elevation(l.x,l.y)+l.z),f=I.reduced?1:1+Math.sin(time*7+l.x)*.035;
      const r=l.radius*M.K*1.414*f;
      // Luz inteira fora da tela (sala grande) não acrescenta nada: pula a composição.
      if(Math.max(q.x+r,top.x+33)<0||Math.min(q.x-r,top.x-33)>view.w||Math.max(q.y+r*.5,top.y+33)<0||Math.min(q.y-r*.5,top.y-33)>view.h)continue;
      lg.globalCompositeOperation='source-over';lg.clearRect(0,0,view.w,view.h);LU.drawDisc(lg,q.x,q.y,LU.disc(l.color,r,r*.5,POOL,6));
      // Each light loses its own cast shadows, so other lights can still fill them.
      lg.globalCompositeOperation='destination-out';
      if(l.fire||l.hero)for(const p of w.room.props){if(p.broken||p.kind==='brazier'||p.kind==='fountain'||p.kind==='decor')continue;if(Math.hypot(p.x-l.x,p.y-l.y)<4)continue;castShadow(lg,o,p,l,true);}
      lg.globalCompositeOperation='source-over';if(!l.soft)LU.drawDisc(lg,top.x,top.y,LU.disc(l.color,29,29,HALO));
      g.save();g.globalCompositeOperation='screen';g.drawImage(lightCanvas,0,0);g.restore();
      if(l.fire)root.AuroraLumen.glow(g,top.x,top.y+3,17,'#ff8621',.24);
    }
  }
  const ROOM_MIST = {
    archive: '135,177,188',
    tide: '104,174,186',
    hall: '108,170,188',
    snowbound: '142,166,200', slope: '142,166,200', mine: '104,116,176',
    coral: '164,116,162',
    vault: '198,176,128',
    sanctum: '146,118,196',
    traps: '136,144,142',
    lantern: '82,92,132',
    mirror: '92,88,132',
    crypt: '132,124,170',
    cistern: '98,168,184',
    deep: '86,150,164',
    palm: '110,160,134',
  };
  const ROOM_MOTES = {
    tide: ['#8de4e8', '#c8f8f5', '#68b4c4'],
    coral: ['#f29ad0', '#80e6d8', '#ffd8ee'],
    vault: ['#ffe6a4', '#f2cf88', '#a8e2de'],
    sanctum: ['#d3aaff', '#ffe6a8', '#9c78e0'],
    lantern: ['#ffd27a', '#ffaa55', '#e4d4ff'],
    traps: ['#d4cab2', '#a89f8c', '#829496'],
    mirror: ['#ffe2a0', '#fff3cf', '#c8b0ff'],
    crypt: ['#d8c8ff', '#b8a98a', '#9c78e0'],
    cistern: ['#8de4e8', '#c8f8f5', '#68b4c4'],
    deep: ['#8de4e8', '#c8f8f5', '#68b4c4'],
    palm: ['#c8f0a8', '#f0ffd8', '#7fc49a'],
  };
  function atmosphere(g,w,o,time){
    const t=I.reduced?0:time;
    const theme=w.room.theme||'archive';
    const mistRgb=ROOM_MIST[theme]||ROOM_MIST.archive;
    const damp=w.floor.id!=='glasshouse'&&!w.room.dark&&['archive','tide','coral','vault','traps','crypt','cistern','hall','deep'].includes(theme);
    g.save();
    try {
      A.floorPath(g,o);g.clip();
      // Névoa rasteira muito sutil (reduzida em 75% do nível anterior).
      const area=(B.x1-B.x0)*(B.y1-B.y0)/103680; // 1 na sala de uma tela
      if(I.fog&&!w.room.dark){
        const layers=Math.round((theme==='tide'?10:8)*area);
        for(let i=0;i<layers;i++){
          const speed=1.4+(i%3)*.85;
          const x=B.x0+20+((i*69+t*speed)%(B.x1-B.x0-40));
          const y=B.y0+20+((i*43+Math.sin(t*.25+i)*12)%(B.y1-B.y0-40));
          const q=point(o,x,y),far=Math.hypot(x-w.hero.x,y-w.hero.y)>95;
          const rad=64+(i%3)*18;
          g.save();g.translate(q.x,q.y);g.scale(1,.46);
          const gr=g.createRadialGradient(0,0,5,0,0,rad);
          const peak=theme==='tide'?(far?.05:.014):(far?.035:.01);
          gr.addColorStop(0,`rgba(${mistRgb},${peak})`);
          gr.addColorStop(1,`rgba(${mistRgb},0)`);
          g.fillStyle=gr;g.fillRect(-rad,-rad,rad*2,rad*2);g.restore();
        }
      }
      if(w.room.id==='archive')for(const [x,y,rx,ry]of V.puddles){
        const k=(t*.38+x*.03)%1,pts=[];for(let i=0;i<22;i++){const a=i*Math.PI/11;pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k,.2]);}g.globalAlpha=(1-k)*.45;A.line(g,o,pts,'#92bbb2');
      }
      // Ondulações dos pingos que caem do teto nas salas úmidas do Capítulo I.
      if(damp&&!I.reduced){
        const drips=Math.round((theme==='tide'?6:4)*area);
        for(let i=0;i<drips;i++){
          const period=2.6+(i%3)*.75;
          const phase=(t+i*1.17)%period;
          const dx=B.x0+46+((i*97+w.room.gx*31)%(B.x1-B.x0-92));
          const dy=B.y0+34+((i*61+w.room.gy*29)%(B.y1-B.y0-68));
          const impactAt=period*.72;
          if(phase>=impactAt){
            const k=(phase-impactAt)/(period-impactAt);
            const r=2+k*(theme==='tide'?12:9);
            const pts=[];for(let a=0;a<=16;a++){const ang=a/16*Math.PI*2;pts.push([dx+Math.cos(ang)*r,dy+Math.sin(ang)*r,.3]);}
            g.globalAlpha=(1-k)*.52;
            A.line(g,o,pts,'#c2f2ee');
          }
        }
      }
      g.globalAlpha=1;
    } finally {
      g.restore();
    }
    // Pingos visíveis caindo verticalmente do teto antes do impacto no piso.
    if(damp&&!I.reduced){
      const drips=theme==='tide'?6:4;
      for(let i=0;i<drips;i++){
        const period=2.6+(i%3)*.75;
        const phase=(t+i*1.17)%period;
        const dx=B.x0+46+((i*97+w.room.gx*31)%(B.x1-B.x0-92));
        const dy=B.y0+34+((i*61+w.room.gy*29)%(B.y1-B.y0-68));
        const impactAt=period*.72;
        if(phase<impactAt){
          const k=phase/impactAt;
          const fall=(1-k*k)*135;
          const q=point(o,dx,dy,fall);
          g.globalAlpha=.28+k*.58;
          g.fillStyle='#dffcfb';
          g.fillRect(q.x,q.y-5,1,6);
          g.fillStyle='#9ad8de';
          g.fillRect(q.x,q.y,1,2);
        }else{
          const k=(phase-impactAt)/(period-impactAt);
          if(k<.35){
            const q=point(o,dx,dy,k*10);
            g.globalAlpha=(1-k/.35)*.7;
            g.fillStyle='#e2fffc';
            g.fillRect(q.x-3,q.y-2,1,1);
            g.fillRect(q.x+3,q.y-2,1,1);
          }
        }
      }
      g.globalAlpha=1;
    }
    // Brasas e fagulhas subindo das tochas e braseiros.
    for(const l of w.studyLights.filter(l=>l.fire))for(let n=0;n<6;n++){const k=(t*.42+n*.17)%1,q=point(o,l.x+Math.sin(n*1.7+t*1.6)*4,l.y,M.elevation(l.x,l.y)+l.z+3+k*20);g.globalAlpha=(1-k)*.82;g.fillStyle=n%3===0?'#fff2b8':n%2?'#e4c38a':'#ff8a42';g.fillRect(q.x,q.y,n%3===0?2:1,n%3===0?2:1);}g.globalAlpha=1;
    if(w.room.pools&&!I.reduced)for(const [x0,y0,x1,y1]of w.room.pools)for(let i=0;i<3;i++){const k=(t*.28+i*.33+x0*.01)%1,px=x0+((i*41+17)%Math.max(12,x1-x0)),py=y0+((i*23+9)%Math.max(10,y1-y0)),q=point(o,px,py,3+k*14);g.globalAlpha=(1-k)*.38;g.fillStyle='#c4f6f2';g.fillRect(q.x,q.y,i===0?2:1,1);}g.globalAlpha=1;
    // Partículas temáticas derivando pelo ar (poeira dourada, esporos, brilhos d'água ou centelhas arcanas).
    const palette=ROOM_MOTES[theme]||['#8de4e8','#ffe2a4','#c4c8ab'];
    for(let i=0;i<24;i++){const drift=t*(2.5+(i%3)*1.4),x=B.x0+20+((i*77+drift)%390),y=B.y0+15+((i*39+drift*.35)%200),q=point(o,x+Math.sin(t*.3+i)*6,y,8+Math.sin(t*1.2+i)*5);const tw=.2+.34*Math.sin(t*1.5+i)**2;g.globalAlpha=tw;g.fillStyle=palette[i%palette.length];g.fillRect(q.x,q.y,i%5===0?2:1,1);}g.globalAlpha=1;
  }
  function arc(g,o,x,y,r,angle,span,color,z=1){
    const pts=[];for(let i=0;i<=64;i++){const a=angle-span/2+span*i/64,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;pts.push([xx,yy,M.elevation(xx,yy)+z]);}A.line(g,o,pts,color);
  }
  function skillPixel(g,o,x,y,z,color,size=1) {
    const q=point(o,x,y,M.elevation(x,y)+z);
    g.fillStyle=color;g.fillRect(Math.round(q.x),Math.round(q.y),size,size);
  }
  function skillLine(g,o,pts,color,size=1) {
    g.fillStyle=color;
    for(let i=1;i<pts.length;i++) {
      const a=point(o,...pts[i-1]),b=point(o,...pts[i]),n=Math.max(1,Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))));
      for(let j=0;j<=n;j++)g.fillRect(Math.round(a.x+(b.x-a.x)*j/n),Math.round(a.y+(b.y-a.y)*j/n),size,size);
    }
  }
  function skillFacet(g,o,pts,color) {
    const v=pts.map(p=>point(o,...p));g.fillStyle=color;
    for(let y=Math.ceil(Math.min(...v.map(p=>p.y)));y<=Math.max(...v.map(p=>p.y));y++) {
      const xs=[];
      for(let i=0;i<v.length;i++) {
        const a=v[i],b=v[(i+1)%v.length];
        if((a.y<=y&&b.y>y)||(b.y<=y&&a.y>y))xs.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y));
      }
      if(xs.length>=2)g.fillRect(Math.floor(Math.min(...xs)),y,Math.ceil(Math.max(...xs))-Math.floor(Math.min(...xs))+1,1);
    }
  }
  // ---------- Sopro Boreal (0.38): vento espiralado, onda de cristais e chão congelado ----------
  const frostHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  const ICE={ink:'#17304f',deep:'#3f7fb7',mid:'#7cc7e6',light:'#c4f1fb',white:'#f4ffff'};
  // Cristal facetado desenhado linha a linha em pixels: face clara à esquerda, sombra à direita, contorno escuro.
  function iceSpike(g,x,y,height,width,lean,alpha){
    if(height<2)return;
    x=Math.round(x);y=Math.round(y);g.globalAlpha=alpha;
    const shoulder=Math.max(1,Math.round(height*.22));
    for(let r=0;r<=height;r++){
      const k=r<shoulder?.72+.28*r/shoulder:1-(r-shoulder)/(height-shoulder+1);
      const hw=Math.max(0,Math.round(width*k)),cx=x+Math.round(lean*r),yy=y-r;
      g.fillStyle=ICE.ink;g.fillRect(cx-hw-1,yy,hw*2+3,1);
      if(hw>0){g.fillStyle=ICE.mid;g.fillRect(cx-hw,yy,hw,1);g.fillStyle=ICE.deep;g.fillRect(cx+1,yy,hw,1);}
      g.fillStyle=r>height*.35?ICE.white:ICE.light;g.fillRect(cx,yy,1,1);
      if(hw>2&&r%4===1){g.fillStyle=ICE.light;g.fillRect(cx-hw,yy,1,1);}
    }
    const tip=x+Math.round(lean*(height+1));g.fillStyle=ICE.ink;g.fillRect(tip,y-height-1,1,1);
    g.fillStyle=ICE.ink;g.fillRect(x-width-1,y+1,width*2+3,1);
  }
  function flake(g,x,y,color,big){
    x=Math.round(x);y=Math.round(y);g.fillStyle=color;
    if(!big){g.fillRect(x,y,1,1);return;}
    g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);g.fillStyle=ICE.white;g.fillRect(x,y,1,1);
  }
  function frostCharge(g,w,o){
    const h=w.hero,s=root.AuroraTuning.skills.frost,k=Math.min(1,h.t/s.windup),t=w.time;
    const angle=Math.atan2(h.attackDir.y,h.attackDir.x),fan=s.arc*Math.PI/180;
    // Prévia do cone: pontos gelados acendendo no chão, do herói para fora.
    g.save();A.floorPath(g,o);g.clip();
    for(let ring=1;ring<=5;ring++)for(let j=-3;j<=3;j++){
      const d=ring*s.reach/5.4,a=angle+j/6*fan,grow=Math.max(0,Math.min(1,k*1.6-ring*.18));
      if(!grow)continue;
      const q=point(o,h.x+Math.cos(a)*d,h.y+Math.sin(a)*d,M.elevation(h.x+Math.cos(a)*d,h.y+Math.sin(a)*d)+1);
      g.globalAlpha=grow*.55*(1-ring/7);g.fillStyle=(ring+j)%2?ICE.mid:ICE.light;g.fillRect(Math.round(q.x),Math.round(q.y),(ring+j)%3?1:2,1);
    }
    g.restore();
    // Flocos espiralando para a mão e uma esfera fria crescendo.
    const hand={x:h.x+Math.cos(angle)*7,y:h.y+Math.sin(angle)*7};
    const count=I.reduced?6:16;
    for(let i=0;i<count;i++){
      const a=i*2.399+t*5,r=(1-((k+i/count)%1))*26+3,q=point(o,hand.x+Math.cos(a)*r,hand.y+Math.sin(a)*r*.7,M.elevation(hand.x,hand.y)+10+Math.sin(a*2)*5);
      g.globalAlpha=.4+.6*k;flake(g,q.x,q.y,i%3?ICE.light:ICE.mid,i%5===0);
    }
    const c=point(o,hand.x,hand.y,M.elevation(hand.x,hand.y)+10),r=Math.round(1+k*3);
    g.globalAlpha=.35*k;g.fillStyle=ICE.mid;g.fillRect(Math.round(c.x)-r-1,Math.round(c.y)-r-1,r*2+3,r*2+3);
    g.globalAlpha=.9;g.fillStyle=ICE.light;g.fillRect(Math.round(c.x)-r,Math.round(c.y)-r+1,r*2+1,r*2-1);g.fillRect(Math.round(c.x)-r+1,Math.round(c.y)-r,r*2-1,r*2+1);
    g.fillStyle=ICE.white;g.fillRect(Math.round(c.x)-1,Math.round(c.y)-1,2,2);
    g.globalAlpha=1;
  }
  function frostEffect(g,w,o,f){
    const s=root.AuroraTuning.skills.frost,t=f.t;
    if(t>=s.fxLife)return;
    const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
    const angle=Math.atan2(f.dir.y,f.dir.x),fan=s.arc*Math.PI/180,y=f.y+8,reach=s.reach;
    const front=reach*1.04*ease(t/.22),fade=1-ease((t-.46)/.3);
    const seed=(f.cast||1)*17.3;
    const at=(a,d)=>({x:f.x+Math.cos(a)*d,y:y+Math.sin(a)*d});
    // 1) Chão congelado: geada pontilhada que avança com a onda e derrete no fim.
    g.save();A.floorPath(g,o);g.clip();
    for(let d=12;d<reach;d+=4.5){
      const steps=Math.max(2,Math.round(d*fan/5));
      for(let j=0;j<=steps;j++){
        const a=angle+(j/steps-.5)*fan,p=at(a,d);
        if(d>front)continue;
        const n=frostHash(seed+d*7.1+j*3.3),edge=1-Math.abs(j/steps-.5)*2;
        if(n>.35+edge*.45)continue;
        const q=point(o,p.x,p.y,M.elevation(p.x,p.y)+1),fresh=Math.max(0,1-(front-d)/24);
        g.globalAlpha=fade*(.32+.4*fresh)*(1-d/reach*.45);
        g.fillStyle=fresh>.5?ICE.white:n<.12?ICE.light:ICE.mid;
        g.fillRect(Math.round(q.x),Math.round(q.y),n<.08?2:1,1);
      }
    }
    // Trincas de gelo partindo dos pés.
    if(!I.reduced)for(let c=0;c<5;c++){
      let a=angle+(c/4-.5)*fan*.8,d=6,p=at(a,d),len=Math.min(front,reach*(.55+frostHash(seed+c)*.35));
      g.globalAlpha=fade*.7;g.fillStyle=ICE.light;
      while(d<len){d+=2;a+=(frostHash(seed+c*13+d)-.5)*.22;p=at(a,d);const q=point(o,p.x,p.y,M.elevation(p.x,p.y)+1);g.fillRect(Math.round(q.x),Math.round(q.y),1,1);}
    }
    g.restore();
    // 2) Cristais: brotam quando a frente da onda passa e estilhaçam em sequência.
    const crystals=[];
    const rows=I.reduced?3:4;
    for(let r=0;r<rows;r++){
      const d=reach*(.34+.64*r/(rows-1)),n=2+r;
      for(let j=0;j<n;j++){
        const id=r*11+j,h0=frostHash(seed+id*1.7);
        const a=angle+((j+.5)/n-.5)*fan*.92+(h0-.5)*.12,dd=d+(frostHash(seed+id*2.9)-.5)*9;
        const born=.03+.17*dd/reach+h0*.02,shatter=.32+.15*dd/reach+h0*.05;
        crystals.push({a,d:dd,born,shatter,size:1-r/(rows+1.5),id,h0});
      }
    }
    crystals.sort((p,q)=>at(p.a,p.d).y-at(q.a,q.d).y);
    for(const c of crystals){
      if(t<c.born)continue;
      const p=at(c.a,c.d),q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      const grow=Math.min(1,(t-c.born)/.07),spring=grow<1?ease(grow)*1.18:1+.18*Math.exp(-(t-c.born-.07)*30)*Math.cos((t-c.born-.07)*40);
      const height=Math.round((9+c.h0*10)*(.6+c.size*.55)*spring),width=Math.max(1,Math.round((2+c.h0*1.6)*(.65+c.size*.45)));
      const lean=(q.x-point(o,f.x,y,0).x)>0?.2:-.2;
      if(t<c.shatter){
        // Pequenas pontas laterais formam um aglomerado.
        iceSpike(g,q.x,q.y,height,width,lean,1);
        if(c.h0>.55){iceSpike(g,q.x-width-2,q.y+1,Math.round(height*.55),Math.max(1,width-1),lean-.25,1);iceSpike(g,q.x+width+2,q.y+1,Math.round(height*.45),Math.max(1,width-1),lean+.25,1);}
        if(t-c.born<.07){const k=(t-c.born)/.07;g.globalAlpha=1-k;g.fillStyle=ICE.white;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<=2+Math.round(k*3);n++)g.fillRect(Math.round(q.x)+dx*n*2,Math.round(q.y-height*.6)+dy*n,1,1);}
      } else {
        const k=(t-c.shatter);
        const sink=Math.max(0,1-k/.08);
        if(sink>0)iceSpike(g,q.x,q.y,Math.round(height*sink),width,lean,1);
        const shards=I.reduced?3:6;
        for(let i=0;i<shards;i++){
          const a=frostHash(c.id*5+i)*Math.PI*2,v=22+frostHash(c.id*9+i)*30;
          const sx=q.x+Math.cos(a)*v*k,sy=q.y-height*.5+(-38-frostHash(c.id+i)*24)*k+150*k*k;
          if(sy>q.y+2)continue;
          g.globalAlpha=Math.max(0,1-k/.3);g.fillStyle=i%3?ICE.light:ICE.white;
          g.fillRect(Math.round(sx),Math.round(sy),i%2?2:1,i%2?1:2);
        }
        if(k<.05){g.globalAlpha=1-k/.05;flake(g,q.x,q.y-height*.5,ICE.white,true);}
      }
    }
    // 3) Correntes de vento em hélice: cada fita gira em volta do próprio eixo enquanto avança.
    const ribbons=I.reduced?2:4,head=reach*1.08*ease(t/.24),tail=Math.max(6,head-reach*.75+Math.max(0,t-.2)*200);
    for(let i=0;i<ribbons;i++){
      const base=angle+(i/(ribbons-1||1)-.5)*fan*.7;
      for(let d=tail;d<=head;d+=1.4){
        const rel=(d-tail)/Math.max(1,head-tail),amp=2.5+d/reach*7;
        const phase=d*.19-t*26+i*2.2,side=Math.cos(phase)*amp,lift=Math.sin(phase)*amp*.75;
        const a=base+side/Math.max(16,d),p=at(a,d),z=10-d/reach*4+lift;
        const q=point(o,p.x,p.y,M.elevation(p.x,p.y)+z);
        const front=Math.sin(phase)>0;
        g.globalAlpha=fade*Math.min(1,rel*2.4)*(front?.95:.4);
        g.fillStyle=rel>.82?ICE.white:front?ICE.light:ICE.deep;
        const size=rel>.82&&front?2:1;
        g.fillRect(Math.round(q.x),Math.round(q.y),size,size);
      }
    }
    // A névoa da nevasca, em novelos pintados, e lascas que correm no meio dela.
    root.AuroraStrikeFx?.sopro(g,(u,lado,z)=>{const a=angle+lado*fan*.42,d=8+reach*.98*u,p=at(a,d);return point(o,p.x,p.y,M.elevation(p.x,p.y)+z);},t,seed,I.reduced);
    // 4) Flocos carregados pela rajada, com redemoinho e brilho.
    const flakes=I.reduced?8:30;
    for(let i=0;i<flakes;i++){
      const h0=frostHash(seed+i*3.7),a=angle+(h0-.5)*fan*1.05,speed=150+frostHash(i*7.1)*120;
      const d=8+Math.min(reach*1.15,(t-h0*.08)*speed);
      if(t<h0*.08)continue;
      const swirl=Math.sin(t*16+i)*5,p=at(a+swirl/Math.max(20,d),d);
      const z=9+Math.sin(i*2.1+t*9)*5+t*10*(h0-.3);
      const q=point(o,p.x,p.y,M.elevation(p.x,p.y)+z);
      g.globalAlpha=fade*(.45+.55*Math.abs(Math.sin(t*20+i)));
      flake(g,q.x,q.y,i%3?ICE.light:ICE.white,i%6===0);
    }
    // 5) Bafo gelado na mão no instante do disparo.
    if(t<.22){
      const c=point(o,f.x+Math.cos(angle)*9,y+Math.sin(angle)*9,M.elevation(f.x,y)+10),k=t/.22;
      for(let n=0;n<10;n++){const a=angle+(n/9-.5)*1.6,r=3+k*14*(.6+frostHash(n)*.6);g.globalAlpha=(1-k)*.8;g.fillStyle=n%2?ICE.light:ICE.white;g.fillRect(Math.round(c.x+Math.cos(a)*r),Math.round(c.y+Math.sin(a)*r*.6),2,2);}
    }
    g.globalAlpha=1;
  }
  function skillCharge(g,w,o) {
    root.AuroraStrikeFx?.load(w.hero.skill==='frost'?'water':'fire');
    if(w.hero.skill==='frost')return frostCharge(g,w,o);
    const h=w.hero,s=root.AuroraTuning.skills[h.skill];
    const k=Math.min(1,h.t/s.windup),fire=h.skill==='whirlwind';
    const colors=fire?['#ffe4a2','#f4a047','#c75c32']:['#e7ffff','#8edee9','#559cbe'];
    g.save();A.floorPath(g,o);g.clip();
    g.globalAlpha=.15+k*.38;
    const angle=Math.atan2(h.attackDir.y,h.attackDir.x);
    arc(g,o,h.x,h.y,s.reach*(fire?.5+k*.2:1),angle,s.arc*Math.PI/180,colors[1]);
    const count=I.reduced?4:10;
    for(let i=0;i<count;i++) {
      const a=angle+i*2.4+k*.7,r=(1-k)*(15+i%4*4)+7;
      skillPixel(g,o,h.x+Math.cos(a)*r,h.y+Math.sin(a)*r,7+k*9,colors[i%3],i%3?1:2);
    }
    g.restore();
  }
  function skillEffect(g,w,o,f) {
    if(f.skill==='frost')return frostEffect(g,w,o,f);
    const s=root.AuroraTuning.skills[f.skill],k=Math.min(1,f.t/s.fxLife);
    if(k>=1)return;
    if(f.skill==='whirlwind'&&root.AuroraStrikeFx?.anel(g,w.hero,point(o,f.x,f.y+8,M.elevation(f.x,f.y+8)),f.t,s.recover,I.reduced))return;
    const angle=Math.atan2(f.dir.y,f.dir.x),y=f.y+8;
    const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
    g.save();A.floorPath(g,o);g.clip();
    if(f.skill==='whirlwind') { // reserva, enquanto o anel pintado não carregou
      const strength=ease(f.t/.12)*(1-ease((f.t-(s.recover-.14))/.25));
      const radius=s.reach*(.28+.72*ease(f.t/.18));
      const turn=angle+f.t*13;
      const count=I.reduced?1:3;
      for(let band=0;band<count;band++) {
        let last=null;
        for(let n=0;n<32;n++) {
          const tail=n/31,a=turn+band*Math.PI*2/count-tail*2.4;
          const r=radius*(1-tail*.16),x=f.x+Math.cos(a)*r,yy=y+Math.sin(a)*r;
          const z=9+Math.sin(a*2+f.t*12)*3+band*3+tail*4;
          g.globalAlpha=strength*(1-tail*.8);
          if(last)skillLine(g,o,[last,[x,yy,M.elevation(x,yy)+z]],tail<.28?'#ffe5a1':tail<.65?'#ee963e':'#bd4e31',tail<.3?2:1);
          skillPixel(g,o,x,yy,z,tail<.22?'#fff2bd':'#f88735',tail<.4?2:1);
          if(n%6===0) {
            const q=point(o,x,yy,M.elevation(x,yy)+z);
            const flame=3+Math.round((.5+.5*Math.sin(f.t*24+n+band))*7);
            g.fillStyle='#c74f2c';g.fillRect(q.x-1,q.y-flame+2,3,flame);
            g.fillStyle='#ff9e3d';g.fillRect(q.x,q.y-flame,2,flame-1);
            g.fillStyle='#ffe7a2';g.fillRect(q.x,q.y-flame-2,1,3);
          }
          if(n%5===0&&!I.reduced)skillPixel(g,o,x+Math.cos(a)*f.t*9,yy+Math.sin(a)*f.t*9,z+tail*12,'#ffbb5c',1);
          last=[x,yy,M.elevation(x,yy)+z];
        }
      }
      for(let i=0;i<(I.reduced?5:22);i++) {
        const age=(f.t*1.5+i*.047)%1,a=i*2.4+turn*.35,r=radius*(.65+age*.5);
        g.globalAlpha=strength*(1-age);
        skillPixel(g,o,f.x+Math.cos(a)*r,y+Math.sin(a)*r,5+age*27,
          i%3?'#f39b41':'#ffe6a4',i%4?1:2);
      }
    }
    g.restore();
  }
  function emberTrail(g,o,f) {
    const k=Math.min(1,f.t/.5);g.save();g.globalAlpha=(1-k)*.65;
    for(let i=0;i<(I.reduced?3:6);i++) {
      const x=f.x+Math.sin(i*2.4)*5,y=f.y+Math.cos(i*2.4)*4;
      skillPixel(g,o,x,y,1,'#ac482e',2);
      skillPixel(g,o,x,y,2+Math.sin(k*Math.PI)*6+i%2*2,k<.35?'#ffd486':'#e78737',1);
    }
    g.restore();
  }
  function effect(g,w,o,f){
    if(w.equipe&&root.AuroraLabArt.fx(g,w,o,f))return;
    if(f.kind==='emberTrail'){emberTrail(g,o,f);return;}
    if(f.kind==='dawn'){root.AuroraDawnArt.blast(g,o,f,I.reduced);return;}
    if (['step','dust','shards'].includes(f.kind)) return;
    if (f.kind==='pop' && f.shot) {V.shotImpact(g,o,f,I.reduced);return;}
    if (['impact','block','parry','pop','puff','chestOpen','splash'].includes(f.kind)) {
      V.burst(g,o,f,I.reduced);return;
    }
    if(f.kind==='skillBurst'){skillEffect(g,w,o,f);return;}
    if(f.kind==='shock'){
      const k=Math.min(1,f.t/.42);
      g.save();
      g.globalAlpha=Math.max(0,1-k);
      const outer=f.dodge?'#8ef5f0':f.parry?'#ffe28a':'#ffd08a';
      const inner=f.dodge?'#e4fffd':f.parry?'#fff9d6':'#fff0c2';
      arc(g,o,f.x,f.y,10+f.t*(f.dodge?90:f.parry?95:78),0,Math.PI*2,outer,.8);
      if(k<.65){g.globalAlpha=(1-k/.65)*.8;arc(g,o,f.x,f.y,5+f.t*(f.dodge?52:f.parry?56:44),0,Math.PI*2,inner,.8);}
      g.restore();return;
    }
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
      if(e.dying>=0||w.battle&&!e.battle)continue;
      const cfg=C.enemyTuning(e);
      // Todo bote corpo a corpo mostra sua faixa no chão (os da Floresta também: Lobo, Javali, Vespa, Louva, Guardião).
      const lunger=['eco','espinheiro','caramujo','escudeiro'].includes(e.type)||((w.room.forest||w.room.mata)&&cfg.lungeSpeed&&!cfg.idle);
      if(cfg.quills&&e.quill&&e.state==='windup'&&!w.battle){ // leque de espinhos do ouriço
        const k=Math.min(1,e.t/cfg.windup),a=Math.atan2(e.dir.y,e.dir.x);g.globalAlpha=.7+k*.3;const cor=k>=.7?'#fff5af':'#ff995f';
        for(const i of [-1,0,1])for(let r=14;r<14+136*Math.min(1,k*2.5);r+=7){const x=e.x+Math.cos(a+i*cfg.quills.fan)*r,y=e.y+Math.sin(a+i*cfg.quills.fan)*r;if(D.solidAt(w.room,x,y,0))break;const p=point(o,x,y,M.elevation(x,y)+.5);g.fillStyle='rgba(12,8,16,.6)';g.fillRect(Math.round(p.x)-1,Math.round(p.y),4,2);g.fillStyle=cor;g.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,k>=.7?4:3,2);}
      }
      else if(lunger && e.state==='windup'){
        const k=Math.min(1,e.t/cfg.windup),dm=Math.hypot(e.dir.x,e.dir.y)||1,d={x:e.dir.x/dm,y:e.dir.y/dm};
        // A investida do javali segue até bater: a faixa vai até onde ele vai parar.
        // Na batalha a faixa termina na Aurora, sem passar por cima da mureta.
        const reach=w.battle?Math.max(8,Math.hypot(w.battle.home.x-e.x,w.battle.home.y-e.y)-8):cfg.lungeSpeed*cfg.lunge*(cfg.charge?cfg.charge*1.1:1);
        const end=D.sweep(w.room,e.x,e.y,d.x*reach,d.y*reach,e.radius-2,false,false,!!cfg.fly);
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
            if(D.blockedLocal(OPEN_ROOM,x,y+8,0,false)||D.solidAt(w.room,x,y+8,0))break;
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
  function covered(p,q,h){
    if(p.x+p.y<=h.x+h.y)return false;
    if(p.kind==='forestDoorFrame')return Math.abs(q.x-h.screen.x)<23&&h.screen.y-16<q.y-4&&h.screen.y-16>q.y-58;
    if(p.kind==='forestTree'||p.kind==='forestLandmark'||['forestSpring','forestWaterfall','forestSource'].includes(p.kind)){
      const s=p.kind==='forestTree'?root.AuroraForestProps.sprite(p.variant??0,0):p.kind==='forestLandmark'?root.AuroraForestProps.landmark(p.variant??0):root.AuroraForestArt.springGeometry(p)?.sprite;
      if(s){
        // Test the painted silhouette, including mirrored monuments, rather than the empty atlas rectangle.
        const sx=h.screen.x-q.x,sy=h.screen.y-q.y-(h.lift||0)-16;
        const x=Math.round(s.anchor+(p.flip?-sx:sx)),y=Math.round(s.bottom+sy);
        if(x<0||x>=s.canvas.width||y<0||y>=s.canvas.height)return false;
        const pixels=s.occlusionPixels||(s.occlusionPixels=s.canvas.getContext('2d').getImageData(0,0,s.canvas.width,s.canvas.height).data);
        return [-4,0,4].some(dx=>x+dx>=0&&x+dx<s.canvas.width&&pixels[(y*s.canvas.width+x+dx)*4+3]>100);
      }
    }
    return Math.abs(q.x-h.screen.x)<21&&h.screen.y-20<q.y-8&&h.screen.y-20>q.y-(p.height||30);
  }
  function forestOpacity(p,q,hero,time,reduced=false){
    const fades=['forestTree','forestLandmark','forestDoorFrame','forestSpring','forestWaterfall','forestSource'].includes(p.kind);
    const target=fades&&covered(p,q,hero)?.58:1;
    const dt=Math.max(0,Math.min(.1,time-(p.forestOpacityAt??time-1/60)));
    p.forestOpacity=reduced?target:(p.forestOpacity??1)+(target-(p.forestOpacity??1))*(1-Math.exp(-14*dt));
    p.forestOpacityAt=time;return Math.max(.58,Math.min(1,p.forestOpacity));
  }
  // A fada (ou o companheiro, na batalha) clareia um pouco o que está em volta.
  function companionLight(g,w,o,t){
    const p=w.pet;if(!p||p.room!==w.room&&!w.battle)return;
    if(p.fairy&&['dead','sinking'].includes(w.hero.state))return;
    const q=point(o,p.x,p.y,M.elevation(p.x,p.y)+(p.fairy&&!w.battle?root.AuroraGardenTraversal.height(w.hero.platform):0)),pulse=Math.sin(t*2.2)*.02;
    if(p.fairy)root.AuroraLumen.glow(g,q.x+p.ox,q.y-p.oy,24,root.AuroraPets.PETS[p.id].light[1],.24+pulse);
    else root.AuroraLumen.glow(g,q.x,q.y-12,20,root.AuroraPets.ELEMENTS[p.element].tones[3],.2+pulse);
  }
  function draw(g,w,view,time){
    g.imageSmoothingEnabled=false;g.filter='none';
    M.setRoom(w.room);
    const o=origin(view,w,time);I.lastOrigin=o;w.studyLights=[...Ch.lights(w),...(root.AuroraDesafioArt?.luzes(w)||[])];if(root.AuroraHall?.plan(w.room)?.calm&&!w.room.dark&&!w.battle&&w.hero.state!=='dead')w.studyLights=[...w.studyLights,{x:w.hero.x,y:w.hero.y,z:18,radius:78,color:[118,94,62],soft:true}];if(w.room.miniboss&&!w.room.minibossDone)w.studyLights=[...w.studyLights,...(root.AuroraTurnBattleArt?.lights(w)||[])];root.AuroraLightPuzzleArt?.frame(w,I.reduced);if(w.room.boss)w.studyLights=[...w.studyLights,...root.AuroraBossSheets.light(w)];
    const archive=w.room.id==='archive',t=I.reduced?0:time;
    const forest=!!w.room.forest;
    const mata=!!w.room.mata; // sala grande da Floresta: o fundo é o do capítulo, o resto segue as salas grandes
    const ilha=!!w.room.ilha; // planetinha do acampamento: céu, globo e pontes são todos de camp-art.js
    if(ilha)root.AuroraCampArt.ceu(g,view,o,t,w.room);else if(forest||mata)root.AuroraForestArt.backdrop(g,view,o,t,w.room);if(w.room.neve)root.AuroraSnowbound.ceu(g,view,o,t);if(w.room.theme==='peak')root.AuroraPeak.ceu(g,view,o,t);if(w.room.lab)root.AuroraLabArt.ceu(g,view,o,t,w.room);if(mata||w.room.neve||w.room.lab)root.AuroraFloating.keel(g,o,w.room,t,I.reduced);else if(!forest&&!ilha){root.AuroraTides.backdrop(g,view,o,t);root.AuroraFloating.backdrop(g,view,t,w.room);root.AuroraFloating.keel(g,o,w.room,t,I.reduced);}
    if(!cache.has(w.room))cache.set(w.room,ilha?root.AuroraCampArt.bake(w.room):forest?root.AuroraForestArt.bake(w.room):archive?bakeArchive(w.room):CA.bake(w.room));const b=cache.get(w.room);g.drawImage(b.canvas,o.x-b.origin.x,o.y-b.origin.y);
    if(forest)root.AuroraForestScenery.live(g,o,w.room,t);
    if(!forest)shadows(g,w,o);
    if(w.room.theme==='hall'||root.AuroraHall?.big(w.room))root.AuroraHall?.floorLive(g,w,o,t,view);root.AuroraMec?.chao(g,w,o,t,view);
    root.AuroraGardenTraversalArt.floor(g,o,w,time,I.reduced);
    if(forest)root.AuroraForestArt.floorFx(g,w,o,time,I.reduced);else CA.floorFx(g,w,o,time,I.reduced);

    if(forest)root.AuroraForestArt.groundShadows(g,w,o,t);
    V.effects(g,w,o,I.reduced,'floor');
    if(archive)A.vegetation(g,o,time,I.reduced,(x,y)=>V.foliage(w,x,y,I.reduced));
    if(!root.AuroraHall?.plan(w.room)?.calm&&(archive||['tide','vault','sanctum','cistern'].includes(w.room.theme)))root.AuroraTides.beams(g,o,t);
    if(!forest)CA.doorSeals(g,w,o,t,'back');
    threats(g,w,o);
    g.save();
    try {
      A.floorPath(g, o); g.clip();
      CA.threats(g, w, o);
    } finally {
      g.restore();
    }
    // Capítulo I: o cenário recua para a sombra e os seres e objetos ficam mais claros que ele.
    const calm=!!(forest||root.AuroraHall?.plan(w.room)?.calm)&&!w.room.dark;w.room.recede=calm;
    if(calm&&!w.battle){g.fillStyle=forest?'rgba(6,9,26,.16)':'rgba(6,9,26,.3)';g.fillRect(-20,-20,view.w+40,view.h+40);}
    root.AuroraDesafioArt?.chao(g,w,o,t,I.reduced);
    root.AuroraTurnBattleArt?.under(g,w,o,view,I.reduced);
    if(w.hero.state==='skill'&&!w.hero.skillReleased&&!w.battle?.act?.cena)skillCharge(g,w,o);
    const hero={...w.hero,screen:point(o,w.hero.x,w.hero.y,M.elevation(w.hero.x,w.hero.y)+root.AuroraGardenTraversal.height(w.hero.platform))},list=[];
    const actors=[hero,...w.enemies.filter(e=>e.dying<0).map(e=>({...e,screen:point(o,e.x,e.y,M.elevation(e.x,e.y))}))];
    const corpos=I.corpos=new Map(); // na luta: como redesenhar cada figura, para o que gira passar por trás dela
    root.AuroraGardenTraversalArt.decks(g,o,w,time,I.reduced,list);
    for(const p of w.room.garden?.plants||[]) {
      list.push({depth:p.x+p.y,draw:()=>root.AuroraGardenFlora.hazard(g,o,p,t)});
    }
    root.AuroraDressing?.furnish(w.room);
    for(const p of w.room.props){
      const q=point(o,p.x,p.y,M.elevation(p.x,p.y));
      if(p.kind==='decor'){if(p.canvas)list.push({depth:p.x+p.y,draw:()=>{const over=actors.some(a=>root.AuroraDressing.covers(p,q,a));if(over)g.globalAlpha=.42;root.AuroraDressing.prop(g,q,p,time,I.reduced);g.globalAlpha=1;}});continue;}
      list.push({depth:p.x+p.y,draw:()=>{
        g.save();
        if(p.kind==='hallCasca')p.perto=actors.filter(a=>root.AuroraHall.covers(p,q,a)).map(a=>a.screen);else if(p.kind.startsWith('forest'))g.globalAlpha=forestOpacity(p,q,hero,time,I.reduced);else if((p.kind.startsWith('hall')&&actors.some(actor=>root.AuroraHall.covers(p,q,actor)))||(p.kind==='column'||p.kind==='glassstalk')&&actors.some(actor=>covered(p,q,actor)))g.globalAlpha=.28;
        if(p.kind.startsWith('hall'))root.AuroraHall.prop(g,o,p,t);else A.prop(g,o,p,I.reduced&&!p.chest?0:time);
        g.restore();
      }});
    }
    root.AuroraLightPuzzleArt?.beams(g,o,w,t,list);
    root.AuroraTrapArt?.spears(list,g,w,o,t,I.reduced);
    for(const it of w.loot){const q=point(o,it.x,it.y,M.elevation(it.x,it.y));list.push({depth:it.x+it.y,draw:()=>R.drawLoot(g,{...it,x:q.x,y:q.y},time)});}
    for (const e of w.enemies) {
      // Quem não luta some logo que a câmera se aproxima da arena (caindo ou não).
      const some=w.battle&&!e.battle?1-Math.min(1,w.battle.zoom/root.AuroraTurnBattle.SOME):1;if(some<.04)continue;
      const q=point(o,e.x,e.y,M.elevation(e.x,e.y));
      const corpo=g=>{
        if(e.type==='breu')return root.AuroraLabArt.breu(g,e,q,w,I.reduced);
        if(e.type==='sombra')return root.AuroraDesafioArt.sombra(g,e,q,w,t,I.reduced);
        if(root.AuroraTurnBattleArt?.draw(g,e,q,w,I.reduced))return;
        if(root.AuroraMonsterArt.draw(g,e,q,w,I.reduced)||root.AuroraForestArt.enemy(g,e,q,w,I.reduced)||Gardens.enemy(g,e,q,w,I.reduced))return;
        if(e.type==='guardia')return root.AuroraGuardia.draw(g,e,q,w,I.reduced);
        if(e.boss)Vigia.draw(g,e,q,w,I.reduced);
      };
      if(w.battle)corpos.set(e,corpo);
      for(const z of root.AuroraMonsterArt.falsos(e,w))list.push({depth:z.x+z.y,draw:()=>z.draw(g,point(o,z.x,z.y,M.elevation(z.x,z.y)))});
      list.push({depth:e.x+e.y,draw:()=>{if(e.marca||e.aberto>0){root.AuroraDesafioArt.tras(g,q,e,w,t);corpo(g);root.AuroraDesafioArt.frente(g,q,e,w,t);return;}if(some===1){corpo(g);if(w.equipe)root.AuroraLabArt.estado(g,e,q,w,t);return;}g.save();g.globalAlpha=some;corpo(g);g.restore();}});
    }
    // O chefe vencido cai e fica um instante no chão antes de se desfazer.
    const downed=root.AuroraBossSheets.corpse(w);
    if(downed){const q=point(o,downed.x,downed.y,M.elevation(downed.x,downed.y));list.push({depth:downed.x+downed.y,draw:()=>root.AuroraBossSheets.drawCorpse(g,q,w,downed,I.reduced)});}
    for(const c of root.AuroraMonsterArt.fallen(w)){const q=point(o,c.x,c.y,M.elevation(c.x,c.y));list.push({depth:c.x+c.y-.4,draw:()=>root.AuroraMonsterArt.drawFallen(g,q,w,c,I.reduced)});}
    if(w.pet&&(w.pet.room===w.room||w.battle)){const p=w.pet,gone=p.fairy&&['dead','sinking'].includes(w.hero.state);if(!gone){const q=point(o,p.x,p.y,M.elevation(p.x,p.y));const corpo=g=>root.AuroraCompanionArt?.draw(g,p,p.fairy&&!w.battle?hero.screen.x:q.x,p.fairy&&!w.battle?hero.screen.y:q.y,time,I.reduced,w.battle?(x,y)=>point(o,x,y,M.elevation(x,y)):null);if(w.battle)corpos.set(p,corpo);list.push({depth:p.x+p.y+(p.fairy&&!p.behind?.6:-.6),draw:()=>corpo(g)});}}
    if(w.chapterPortal&&w.room.boss)list.push({depth:w.chapterPortal.x+w.chapterPortal.y,draw:()=>CA.portal(g,w,o,t)});
    const scroll=w.progression.scroll;
    if(scroll&&(!scroll.room||scroll.room===w.room))list.push({depth:scroll.x+scroll.y,draw:()=>V.scroll(g,o,scroll,w.time,I.reduced)});
    list.push({depth:w.hero.x+w.hero.y,draw:()=>{
      // Passo-relâmpago: a Aurora esmaece no lampejo e some enquanto cruza o caminho.
      // Golpe conjunto: a Aurora salta (hop), some e reaparece (hide) e deixa vultos por onde passa depressa.
      if(w.battle&&!I.reduced)for(const e of w.hero.echo||[]){const q=point(o,e.x,e.y,M.elevation(e.x,e.y)),h={...w.hero,...e,x:q.x,y:q.y,echo:true,groundProjection:true,attackDir:e.attackDir?M.worldToScreen(e.attackDir):null};
        h.archivePose={x:0,y:0,lift:Math.round(e.hop),width:0,height:0,moving:e.moving};g.save();g.globalAlpha=.34*(1-e.age/.2);R.drawHero(g,h,time,R.runeOf(w));g.restore();}
      if(w.battle&&w.hero.hide)return;
      const dashStep=w.hero.state==='attack'&&w.hero.attackStep?.dash&&w.hero.attackStep.travel?w.hero.attackStep:null;
      if(dashStep&&w.hero.t>=dashStep.windup&&w.hero.t<dashStep.windup+dashStep.travel)return;
      g.save();
      if(dashStep&&w.hero.t<dashStep.windup)g.globalAlpha=1-.65*w.hero.t/dashStep.windup;
      if(w.hero.state==='sinking')g.globalAlpha=Math.max(0,1-w.hero.t/.33);
      const h={...w.hero,x:hero.screen.x,y:hero.screen.y,attackDir:M.worldToScreen(w.hero.attackDir),aimDir:w.hero.aimDir?M.worldToScreen(w.hero.aimDir):null,groundProjection:true,archivePose:V.heroPose(w,w.hero,I.reduced),corpoDoAr:root.AuroraMec?.pose(w)};
      if(w.battle&&w.hero.hop){h.archivePose.lift+=Math.round(w.hero.hop);h.archivePose.moving=false;}
      const dawn=w.fx.find(f=>f.kind==='dawn');
      if(dawn && dawn.t<.44 && !I.reduced)root.AuroraDawnArt.echoes(g,h,dawn.t,time);
      R.drawHero(g,h,I.reduced?w.time:time,R.runeOf(w));
      g.restore();
      if(!['dead','sinking'].includes(w.hero.state)){lit=h;if(w.battle||['skill','attack'].includes(w.hero.state)||w.fx.some(f=>f.kind==='armaCorte'||f.kind==='arma'))corpos.set(w.hero,g=>R.drawHero(g,{...h,echo:true},I.reduced?w.time:time,R.runeOf(w)));}
    }});
    let lit=null;
    root.AuroraMec?.lista(w,list,g,o);
    list.sort((a,b)=>a.depth-b.depth);for(const it of list)it.draw();
    if(!forest){if(!mata&&!ilha&&!w.room.neve&&!w.room.lab)A.rim(g,w,o);CA.doorSeals(g,w,o,t,'front');lighting(g,w,o,view,time);root.AuroraBossSheets.relight(g,w);root.AuroraLightPuzzleArt?.bloom(g,o,w,t);atmosphere(g,w,o,time);}else root.AuroraForestArt.lighting(g,w,o,view,t);
    // Como os chefes, a Aurora recebe de volta um pouco da própria cor depois da sombra do salão.
    if(lit){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=w.battle?.12:.24;R.drawHero(g,{...lit,echo:true},I.reduced?w.time:time,R.runeOf(w));g.restore();}
    // A gentle breathing warm rim keeps Aurora readable in the blue ambient pass.
    const heroPulse = I.reduced ? 0 : Math.sin(t * 2.6) * .025;
    const fallen=w.hero.state==='dead'?R.fallState(w.hero).p:0;
    root.AuroraLumen.glow(g,hero.screen.x,hero.screen.y-19,26,'#ffd790',(.14 + heroPulse)*(1-fallen));
    if(w.hero.state==='dead')R.fallGlow(g,{...w.hero,x:hero.screen.x,y:hero.screen.y},I.reduced?w.time:time);
    companionLight(g,w,o,t);
    V.blade(g,w,o,I.reduced);
    root.AuroraDawnArt.charge(g,o,w.hero,I.reduced);
    V.effects(g,w,o,I.reduced,'air');
    root.AuroraDesafioArt?.cima(g,w,o,t,I.reduced);
    root.AuroraGardenTraversalArt.life(g,o,w,time,I.reduced);
    root.AuroraDressing?.live(g,w,o,view,time,I.reduced);if(!I.reduced)root.AuroraMec?.ar(g,w,o,view,t);
    for(const p of w.projectiles)if(!(forest||mata)||!root.AuroraForestArt.projectile(g,o,p))V.projectile(g,o,p,I.reduced);
    for(const e of w.enemies){
      if(e.boss||w.battle||e.tres||e.lift>40||root.AuroraTurnBattle?.isBoss(e.type))continue; // a barra não pode dizer qual das três é a verdadeira
      const q=point(o,e.x,e.y,M.elevation(e.x,e.y));
      R.drawEnemyBar(g,{...e,x:q.x,y:q.y,barLift:root.AuroraForestCreatures.barLift(e.type)||{guardiaoPonte:96,louvaOrquidea:65,loboMusgo:44,javaliCasca:51,sapoRibeiro:57,vespaAmbar:62,tocoVivo:57,sentinela:51,cascudo:39,ourico:41,fagulha:62,cincerro:56,boneco:64,apagavelas:78,lebre:44,calado:80,sincelo:62,fiandeira:72,novico:82,badalo:56,coruja:62,flamula:62,estrela:58,nevoa:68,mariposa:54,mariposaoca:66,carregador:62,semrosto:70,breu:52,ninho:43,larva:22}[e.type]||46});
    }
    // Na câmera próxima os textos ficam para depois da lente (battleText), nítidos.
    root.AuroraWeaponFx?.draw(g,w,o,I.reduced);
    const TEXT=['number','label','heal'],close=!!w.battle&&I.closeUp;
    for(const f of w.fx)if(!close||!TEXT.includes(f.kind))effect(g,w,o,f);
    root.AuroraTurnBattleArt?.overlay(g,w,o,time,I.reduced,close?'fx':undefined);
    I.battleText=close?(tg)=>{for(const f of w.fx)if(TEXT.includes(f.kind))effect(tg,w,o,f);root.AuroraTurnBattleArt.overlay(tg,w,o,time,I.reduced,'tags');}:null;
    const labels=root.AuroraIsoScenery.labels;labels.length=0;
    if(w.chapterPortal&&w.room.boss){const q=point(o,w.chapterPortal.x,w.chapterPortal.y);labels.push({text:'Portal para Kalandra',x:q.x,y:q.y+14});}
    if(scroll&&!P.target(w)){
      const q=point(o,scroll.x,scroll.y,M.elevation(scroll.x,scroll.y));
      labels.push({text:w.floor.encounter?.scroll||'Pergaminho do Selo',x:q.x,y:q.y+12});
    }
    const boss=w.enemies.find(e=>e.boss&&e.dying<0);
    if(bossBar.hidden!==!boss)bossBar.hidden=!boss;
    if(boss){
      const p=boss.type==='cervalAntigo'?root.AuroraForest.encounter.phases[(w.bossState?.phase||1)-1]:boss.type==='regente'?Gardens.palette(w.bossState?.phase):boss.type==='guardia'?root.AuroraGuardia.palette(w.bossState?.phase):Vigia.palette(w.bossState?.phase);
      const name=w.floor.encounter?.title||P.TITLE;
      if(bossTitle.textContent!==name)bossTitle.textContent=name;
      if(bossPhase.textContent!==p.name)bossPhase.textContent=p.name;
      if(bossBar.dataset.seal!==p.light){bossBar.dataset.seal=p.light;bossBar.style.setProperty('--boss-seal',p.light);}
      if(bossMeter.max!==boss.maxHp)bossMeter.max=boss.maxHp;
      if(bossMeter.value!==boss.hp)bossMeter.value=boss.hp;
      // Postura: enche a cada acerto; cheia, o chefe fica um instante de guarda aberta.
      const open=boss.aberto>0,fill=Math.round(100*(open?boss.aberto/(boss.abertoTotal||1):Math.min(1,(boss.poise||0)/(root.AuroraDesafio.limite(boss)||1))))+'%';
      if(bossPoise.firstChild.style.width!==fill)bossPoise.firstChild.style.width=fill;
      if(bossPoise.classList.contains('open')!==open)bossPoise.classList.toggle('open',open);
    }
    const phase=w.progression.phase,room=w.room;
    // Na sala do chefe, baixa em segundo plano o filme de encerramento (só na primeira conclusão).
    if(room.boss&&w.campaignRun?.id&&cinePrefetched!==w.campaignRun.id){cinePrefetched=w.campaignRun.id;if(!Campaign.read().completed.includes(cinePrefetched))root[cinePrefetched==='lab'?'AuroraFilme':'AuroraChapterCine']?.prefetch?.(cinePrefetched==='lab'?'final':cinePrefetched);}
    // Só a frase da sala: o que fazer nela, quem joga descobre.
    const text=w.campaignRun?.conflict?'O progresso mudou em outra aba':phase==='mastered'&&room.boss?'Capítulo concluído':room.subtitle||'';
    if(statusLine.textContent!==text)statusLine.textContent=text;
    if(roomTitle.textContent!==room.title)roomTitle.textContent=room.title;
    const back=Campaign.canReturn(w);
    if(fight.hidden!==!back){fight.hidden=!back;fight.disabled=!back;}
    if(back&&fight.textContent!=='Voltar a Kalandra')fight.textContent='Voltar a Kalandra';
  }
  I.drawRoom=draw;
  document.title=displayTitle+' — Aurora';document.getElementById('again').textContent='Recomeçar capítulo';
  const bar=document.createElement('div');bar.id='roomStudyBar';bar.innerHTML='<div><strong id="roomTitle"></strong><small id="roomState"></small></div><button id="roomFight" hidden>Voltar a Kalandra</button>';document.getElementById('stage').append(bar);
  const statusLine=document.getElementById('roomState'),fight=document.getElementById('roomFight'),roomTitle=document.getElementById('roomTitle');
  let cinePrefetched=null;
  const bossBar=document.createElement('div');
  bossBar.id='roomBossBar';
  bossBar.hidden=true;
  bossBar.innerHTML=`<span id="roomBossTitle">${P.TITLE}</span><small id="roomBossPhase"></small><meter aria-labelledby="roomBossTitle" min="0"></meter><i id="roomBossPoise" aria-hidden="true"><b></b></i>`;
  document.getElementById('stage').append(bossBar);
  const bossMeter=bossBar.querySelector('meter'),bossPhase=bossBar.querySelector('#roomBossPhase'),bossTitle=bossBar.querySelector('#roomBossTitle'),bossPoise=bossBar.querySelector('#roomBossPoise');
  // Itens ainda no chão (inclusive o ovo) vão para a mochila antes do retorno.
  function goHome(w){
    // Com a mochila cheia, materiais e ovos ainda chegam ao Pátio (viram estoque) em vez de sumir.
    const over=[];for(const it of w.loot.splice(0)){if(it.id==='coin')w.bag.gold+=it.qty;else if(!root.SanctuaryBag.add(w.bag,it.id,it.qty))over.push({id:it.id,qty:it.qty});}
    w.campaignOverflow=over;
    const id=w.campaignRun?.id,first=!!id&&!Campaign.read().completed.includes(id);
    if(Campaign.returnFromChapter(w)){
      const home=()=>location.assign(first&&id==='lab'?'../#creditos':'../#retorno'),cine=root.AuroraChapterCine;
      // Fim do jogo: o filme final e, já no Pátio, os créditos.
      if(first&&id==='lab'){if(!root.AuroraFilme?.running&&!root.AuroraFilme?.play('final',{onDone:home}))home();return;}
      // Primeira conclusão: a história continua numa cena antes de voltar ao Pátio.
      if(first&&cine?.has(id)&&!cine.running){root.AuroraSound?.stop?.();cine.play(id,{onDone:home});}
      else if(!cine?.running)home();
    }
    else if(w.campaignRun)w.campaignRun.conflict=true;
  }
  fight.onclick=()=>{const w=root.auroraDungeon.world;if(Campaign.canReturn(w))goHome(w);};
  // Portal do santuário: com a jornada de Kalandra volta ao Pátio; sem ela, encerra a expedição.
  function leave(w){
    if(Campaign.canReturn(w)){root.AuroraSound?.events([{type:'portalOpen'}]);setTimeout(()=>goHome(w),350);}
    else w.events.push({type:'floorComplete'});
  }
  // O Arquivo assado pelo módulo antigo ganha a escada da porta leste.
  function bakeArchive(room){const b=A.bake(room);const g=b.canvas.getContext('2d');CA.stubs(g,b.origin,room,true);CA.stubs(g,b.origin,room,false);return b;}
  if(fromKalandra){
    const back=document.createElement('a');
    back.href='../#patio';back.textContent='Voltar a Kalandra';
    document.getElementById('again').after(back);
  }
  I.drawHud=(hg,w,hud)=>root.AuroraChapterHud?.draw(hg,w,hud);
  root.AuroraIsometricRoom={model:M,art:A,draw,origin,effect,threats,cache,covered,forestOpacity};
})(window);

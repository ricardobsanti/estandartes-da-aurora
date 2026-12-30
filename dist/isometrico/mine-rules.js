/* Regras das minas (mine-rooms.js) e as duas criaturas que moram no escuro. chapter-mountain.js chama estas funções a cada quadro.
 *  - Calado: só anda onde não há luz. A chama (num braseiro ou na mão da Aurora) o vira em pedra, e pedra nenhum golpe fere;
 *  - Sincelo: pende do teto, segue a Aurora pela sombra e cai de ponta. Preso no chão, fica à mercê; o que ele acerta, até pedra, racha. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const S=root.AuroraMineRooms||require('./mine-rooms.js'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e});

  /* ---------- Criaturas ---------- */
  const dados={
    calado:{label:'Calados',hp:132,radius:10,speed:82,sight:420,attackRange:44,windup:.46,lunge:.24,lungeSpeed:215,recover:.7,damage:24,contactRadius:12,knockResist:.35,impactZ:28,material:'stone',luz:98,mao:88,desperta:.42},
    sincelo:{label:'Sincelos',hp:92,radius:9,speed:66,sight:230,attackRange:-1,windup:.5,lunge:.2,lungeSpeed:0,recover:1,damage:26,contactRadius:14,knockResist:1,impactZ:20,material:'stone',alto:128,treme:.58,cai:.2,preso:1.75,sobe:.62,raio:25},
  };
  Object.assign(T.enemies,dados);
  const levando=w=>w.hero.chama&&w.hero.chama.room===w.room;
  const iluminado=(w,e)=>w.room.props.some(p=>p.kind==='hallBraseiro'&&p.lit&&Math.hypot(p.x-e.x,p.y-e.y)<dados.calado.luz)||!!levando(w)&&Math.hypot(w.hero.x-e.x,w.hero.y-e.y)<dados.calado.mao;
  C.registerEnemy('calado',{
    update(w,e,c,dt){
      const x=e.x,y=e.y,h=w.hero,luz=iluminado(w,e);
      if(luz&&e.state!=='pedra'){e.pose=e.state==='windup'?2:['lunge','recover'].includes(e.state)?3:e.state==='chase'?1:0;e.state='pedra';e.t=0;e.path=null;ev(w,'caladoPedra');}
      else if(e.state==='pedra'){
        if(!luz){e.state='desperta';e.t=0;ev(w,'caladoAcorda');}
        else{const dx=h.x-e.x,dy=h.y-e.y,m=Math.hypot(dx,dy)||1,r=c.radius+T.hero.radius;if(m<r&&(h.lift||0)<8&&h.state!=='dead'){const p=D.sweep(w.room,h.x,h.y,dx/m*(r-m),dy/m*(r-m),T.hero.radius,true);h.x=p.x;h.y=p.y;}}} // de pedra, ele ocupa lugar
      else if(e.state==='desperta'){if(e.t>=c.desperta){e.state='chase';e.t=0;}}
      else C.updateEco(w,e,c,dt);
      const m=Math.hypot(e.x-x,e.y-y);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){if(e.rachado){e.rachado=false;return amount;}if(e.state!=='pedra')return amount;ev(w,'caladoToca');return null;},
    hurt(w,e){if(e.state==='pedra')return;e.state='stagger';e.t=0;},
    parried(w,e,away){e.state='stagger';e.t=-.6;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  C.registerEnemy('sincelo',{
    spawn(e){e.state='pende';e.lift=dados.sincelo.alto;e.folego=1;e.dir={x:1,y:0};},
    update(w,e,c,dt){
      const h=w.hero,dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1;
      if(e.state==='idle'||e.state==='chase'||e.state==='stagger'&&e.t>.3){e.state='pende';e.t=0;}
      if(e.state==='pende'){
        e.lift=c.alto;e.folego-=dt;
        if(d>6&&d<c.sight){const k=Math.min(d,c.speed*dt),X=clamp(e.x+dx/d*k,D.INNER.x0+10,D.INNER.x1-10),Y=clamp(e.y+dy/d*k,D.INNER.y0+10,D.INNER.y1-10);e.x=X;e.y=Y;} // pelo teto, nada no chão o detém
        if(d<17&&e.folego<=0&&!D.blockedLocal(w.room,e.x,e.y,5,false)){e.state='treme';e.t=0;ev(w,'sinceloTreme');}}
      else if(e.state==='treme'){if(e.t>=c.treme){e.state='cai';e.t=0;}}
      else if(e.state==='cai'){
        e.lift=c.alto*(1-clamp(e.t/c.cai)**2);
        if(e.t>=c.cai){e.lift=0;e.state='preso';e.t=0;w.fx.push({kind:'dust',x:e.x,y:e.y,t:0});ev(w,'sinceloCrava');
          if((h.lift||0)<12&&d<c.raio)C.hurtHero(w,c.damage,e.x,e.y,e);
          for(const o of w.enemies)if(o!==e&&o.dying<0&&(o.lift||0)<20&&Math.hypot(o.x-e.x,o.y-e.y)<c.raio+6){if(o.type==='calado')o.rachado=true;C.damageEnemy(w,o,96,120,{x:(o.x-e.x)/30,y:(o.y-e.y)/30},{hitstop:0,ambient:true});}}}
      else if(e.state==='preso'){if(e.t>=c.preso){e.state='sobe';e.t=0;ev(w,'sinceloSobe');}}
      else if(e.state==='sobe'){e.lift=c.alto*clamp(e.t/c.sobe)**2;if(e.t>=c.sobe){e.state='pende';e.t=0;e.folego=1.1;}}
    },
    hit(w,e,amount){if((e.lift||0)>16)return null;return e.state==='preso'?Math.round(amount*1.3):amount;},
    hurt(){},parried(w,e){if(e.state==='preso')e.t=-.8;}
  });
  Items.TABLES.calado=[['coin',1,4,12],['ore',.5],['tonic',.08]];Items.TABLES.sincelo=[['coin',1,3,10],['ore',.6],['ember',.2]];

  /* ---------- Lago do Gelo Negro ---------- */
  const placasNovas=()=>Array.from({length:S.PLACAS.w*S.PLACAS.h},(_,k)=>S.existe(k)?{t:0,foi:false}:null);
  function setup(room){
    room.vazio=(x,y,r)=>room.neve.poco?Po.vazio(room,x,y,r):S.vazio(room,x,y,r);
    for(const p of room.props)if(p.tranca)(room.exitLocks||(room.exitLocks={}))[p.tranca]=true;
    V.setup(room);Ni.setup(room);Po.setup(room);
    if(room.neve.placas)room.props.push(D.piece('hallMargem',-400,-400,{r:0,blockers:[],height:0,movel:'inteiro'}));
    return room;
  }
  const V=root.AuroraRailRules||require('./rail-rules.js'),Ni=root.AuroraNestRules||require('./nest-rules.js'),Po=root.AuroraShaftRules||require('./shaft-rules.js');Object.assign(dados,Ni.dados);
  const malha=room=>{const m=room.props.find(p=>p.kind==='hallMargem');if(m)m.movel='g'+(m.n=(m.n||0)+1);};
  const abre=(w,p)=>{p.broken=true;if(D.neighbor(w.floor,w.room,p.tranca))delete w.room.exitLocks[p.tranca];ev(w,'trancaAbre',{grade:true});};
  // Onde a Aurora chega depois de sair do fundo: a margem por onde entrou.
  const MARGEM={x:300,y:452};
  function refaz(w){const N=w.room.neve;N.gelo=placasNovas();N.onde=-1;N.passos=0;N.voltaAt=w.time;malha(w.room);}
  function parte(room){room.neve.gelo=placasNovas();room.neve.quebrou=true;room.neve.onde=-1;room.neve.passos=0;malha(room);}
  function mergulha(w){ // caiu na água: volta à margem, molhada, e o gelo se refaz
    const h=w.hero;w.fx.push({kind:'splash',x:h.x,y:h.y,t:0});ev(w,'geloAgua');Object.assign(h,MARGEM);h.gelo=null;if(h.state!=='dead'){h.state='move';h.t=0;}C.freeHero(w);C.hurtHero(w,14,h.x,h.y+1,null);refaz(w);
  }
  function negro(w,dt){
    const N=w.room.neve,h=w.hero;if(!N.placas||h.state==='dead')return;
    if(!N.quebrou){ // ida: cada passo no gelo o deixa mais fraco, e perto do meio ele cede
      const k=S.naPlaca(h.x,h.y);
      if(N.racha===undefined){if(k>=0&&(h.lift||0)<6){const passo=Math.hypot(h.x-(N.px??h.x),h.y-(N.py??h.y));N.trinca=Math.min(1,(N.trinca||0)+passo/230);if(F(N.trinca*5)>(N.estalo||0)){N.estalo=F(N.trinca*5);N.trincas=[...(N.trincas||[]),{x:h.x,y:h.y,at:w.time}];ev(w,'geloEstala',{n:N.estalo});}
          if(N.trinca>.55&&h.y<S.PLACAS.y+S.PLACAS.c*4||N.trinca>=1){N.racha=0;N.foco={x:h.x,y:h.y};ev(w,'geloCede');}}
        N.px=h.x;N.py=h.y;return;}
      N.racha+=dt;h.slow=Math.min(h.slow??1,.12);h.invul=Math.max(h.invul||0,.3);w.enemies.length=0;
      if(N.racha>=1.7&&!N.caiu){N.caiu=true;ev(w,'geloQuebra');w.viagem={sala:'fundo',onde:{x:112,y:382},filme:'queda'};}
      return;
    }
    const G=N.gelo;let mudou=false;
    for(const q of G)if(q&&q.afunda&&q.t<1){const a=q.t<.62;q.t=Math.min(1,q.t+dt/.62*.62);if(a&&q.t>=.62)mudou=true;}
    if(mudou)malha(w.room);
    const k=S.naPlaca(h.x,h.y),ar=(h.lift||0)>5||h.state==='jump';
    if(!N.resolvido&&k!==N.onde&&!ar){
      const de=N.onde>=0?G[N.onde]:null;if(de&&!de.afunda){de.afunda=true;ev(w,'placaAfunda');}
      N.onde=k;if(k>=0&&G[k]&&!G[k].foi){G[k].foi=true;N.passos++;ev(w,'placaPisa',{n:N.passos});if(N.passos===G.filter(Boolean).length)N.todas=true;}
      if(k<0){if(N.todas){N.resolvido=true;ev(w,'seloBloco');}else if(N.passos)N.espera=.7;}}
    if(k>=0&&!ar&&!(G[k]&&G[k].t<.62)){mergulha(w);return;}
    // Sem placa vizinha para onde ir, a última cede também.
    if(k>=0&&G[k]&&!N.todas){const L=S.PLACAS,i=k%L.w,j=F(k/L.w),sai=j===L.h-1||j===0,viz=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const x=i+a,y=j+b;return x>=0&&y>=0&&x<L.w&&y<L.h&&G[y*L.w+x]&&!G[y*L.w+x].afunda;});
      N.so=viz||sai?0:(N.so||0)+dt;if(N.so>1.3&&!G[k].afunda){G[k].afunda=true;ev(w,'placaAfunda');}}
    if(N.espera>0&&k<0&&!N.resolvido){N.espera-=dt;if(N.espera<=0)refaz(w);}
    const g=w.room.props.find(p=>p.kind==='hallGrade');if(g&&!g.broken&&N.resolvido){g.h=[Math.min(1,(g.h?.[0]||0)+dt/1.6)];if(!g.subiu){g.subiu=true;ev(w,'gradeSobe');}if(g.h[0]>=1)abre(w,g);}
  }
  const F=Math.floor;

  /* ---------- O Fundo: a laje que pesa ---------- */
  const sobre=(L,a)=>Math.hypot(a.x-L.x,a.y-L.y)<L.r;
  function laje(w,dt){
    const N=w.room.neve,L=N.laje;if(!L)return;const g=w.room.props.find(p=>p.kind==='hallGrade'),h=w.hero;
    const pedra=w.enemies.some(e=>e.type==='calado'&&e.dying<0&&e.state==='pedra'&&sobre(L,e)),leve=(h.lift||0)<4&&h.state!=='dead'&&sobre(L,h)||w.enemies.some(e=>e.type==='calado'&&e.dying<0&&sobre(L,e));
    const quer=pedra?1:leve?.42:0,antes=N.peso||0;N.peso=quer;if(quer&&!antes)ev(w,'lajeDesce');else if(!quer&&antes)ev(w,'lajeSobe');
    if(!g||g.broken)return;const v=g.h?.[0]||0;g.h=[v<quer?Math.min(quer,v+dt/1.5):Math.max(quer,v-dt/.7)];
    if(pedra&&g.h[0]>=1){abre(w,g);ev(w,'seloBloco');}
    // Sem nenhum Calado a grade não teria quem a segurasse: outro sai do escuro.
    if(!w.enemies.some(e=>e.type==='calado'&&e.dying<0)){N.falta=(N.falta||0)+dt;if(N.falta>4){N.falta=0;brota(w,'calado',longe(w));}}else N.falta=0;
  }
  function longe(w){const O=[[430,150],[560,190],[330,360],[250,160],[560,340]].filter(([x,y])=>!D.blockedLocal(w.room,x,y,9,false));return O.sort((a,b)=>Math.hypot(b[0]-w.hero.x,b[1]-w.hero.y)-Math.hypot(a[0]-w.hero.x,a[1]-w.hero.y))[0];}
  function brota(w,type,[x,y]){const e=C.spawnEnemy({type,x,y},700+(w.brota=(w.brota||0)+1));e.t=0;if(type==='calado'){e.state='desperta';e.t=-.6;}w.enemies.push(e);w.fx.push({kind:'puff',x,y:y-20,t:0});ev(w,'caladoAcorda');return e;}

  /* ---------- Sala do que Foi Guardado ---------- */
  function guardado(w,dt){
    const N=w.room.neve,O=N.ondas,h=w.hero;if(!O||N.venceu||h.state==='dead')return;
    if(N.onda===undefined){if(Math.hypot(h.x-N.centro[0],h.y-N.centro[1])>150)return;N.onda=0;N.pausa=.7;ev(w,'lembrancasPiscam');}
    if(N.pausa>0){N.pausa-=dt;if(N.pausa<=0)for(const [t,x,y]of O[N.onda])brota(w,t,[x,y]);return;}
    if(w.enemies.some(e=>e.dying<0))return;
    if(N.onda<O.length-1){N.onda++;N.pausa=1.5;ev(w,'lembrancasPiscam');return;}
    N.fim=(N.fim||0)+dt;if(N.fim>1.5){N.venceu=true;w.room.cleared=true;w.viagem={sala:'negro',onde:{...MARGEM},filme:'guardado',chega(w){parte(w.room);}};}
  }

  function enter(w){const N=w.room?.neve;if(!N)return;V.enter(w);Ni.enter(w);Po.enter(w);
    if(N.ondas&&!N.venceu){N.onda=undefined;N.pausa=0;N.fim=0;} // sair no meio da luta a recomeça
    if(N.placas&&!N.quebrou)Object.assign(N,{trinca:0,estalo:0,trincas:[],racha:undefined,caiu:false,px:undefined,py:undefined});
    if(N.gelo&&!N.resolvido)refaz(w);}
  function update(w,dt,k){V.update(w,dt,{...k,abre,brota});Ni.update(w,dt,{...k,brota,golpe:V.golpe});Po.update(w,dt,{...k,abre,brota});negro(w,dt);laje(w,dt);guardado(w,dt);}
  const api={dados,setup,enter,update,target:V.target,iluminado,parte,refaz,MARGEM,brota,abre};
  root.AuroraMineRules=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

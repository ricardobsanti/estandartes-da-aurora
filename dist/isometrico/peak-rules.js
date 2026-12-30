/* Regras do cume (peak-room.js) e as criaturas dele. chapter-mountain.js chama estas funções a cada quadro.
 *  - Flâmula: uma bandeira de oração que perdeu o mastro. Nada no ar em volta da Aurora, enrosca-se e atravessa; se acerta, amarra os passos
 *    dela. Depois do bote, cai no chão como pano;
 *  - Estrela Caída: salta para o céu e desce onde a Aurora está. Cravada, conta o tempo e estoura; um golpe a arremessa antes disso;
 *  - Névoa de Três: ferida, reparte-se em três corpos em volta da Aurora, que fazem tudo ao mesmo tempo. Só a verdadeira tem sombra. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const S=root.AuroraPeakRooms||require('./peak-room.js'),V=root.AuroraRailRules||require('./rail-rules.js'),Chefe=root.AuroraPeakBoss||require('./peak-boss.js');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

  /* ---------- Criaturas ---------- */
  const dados={
    flamula:{label:'Flâmulas',hp:132,radius:8,speed:96,sight:340,attackRange:-1,windup:.62,lunge:.46,lungeSpeed:0,recover:1.15,damage:23,contactRadius:12,knockResist:.1,impactZ:20,material:'ichor',
      ronda:92,longe:176,espera:[1.3,2.2],amarra:1.7,no:.55},
    estrela:{label:'Estrelas Caídas',hp:108,radius:9,speed:52,sight:330,attackRange:-1,windup:.5,lunge:.4,lungeSpeed:0,recover:1.3,damage:27,contactRadius:12,knockResist:.5,impactZ:14,material:'stone',
      sobe:.42,paira:.75,cai:.24,alto:170,impacto:34,pavio:1.7,estouro:62,espera:1.5,voa:300,apaga:1.5},
    nevoa:{label:'Névoas de Três',hp:140,radius:9,speed:72,sight:340,attackRange:54,windup:.66,lunge:.3,lungeSpeed:230,recover:.85,damage:24,contactRadius:12,knockResist:.2,impactZ:26,material:'ichor',
      divide:6,junta:.45,descanso:2.4},
  };
  Object.assign(T.enemies,dados);
  const vira=(w,e)=>{const x=w.hero.x-e.x,y=w.hero.y-e.y,m=Math.hypot(x,y)||1;e.dir={x:x/m,y:y/m};return m;};
  const livre=(w,x,y,r)=>{for(let a=0;a<60;a+=8)for(let i=0;i<8;i++){const p={x:x+Math.cos(i*.785)*a,y:y+Math.sin(i*.785)*a};if(!D.blockedLocal(w.room,p.x,p.y,r,false)&&D.lineFree(w.room,p,w.hero))return p;}return null;};
  C.registerEnemy('flamula',{
    spawn(e){e.fome=1+(e.id%4)*.35;e.giro=e.id%2?1:-1;e.pano=[];},
    update(w,e,c,dt){
      const h=w.hero,x=e.x,y=e.y;e.fome-=dt;
      if(e.state==='arma'){if(e.t<c.windup*.7)vira(w,e);if(e.t>=c.windup){e.voo={x:e.x,y:e.y,dx:e.dir.x,dy:e.dir.y,s:0};e.state='bote';e.t=0;e.dealt=false;ev(w,'flamulaBote');}}
      else if(e.state==='bote'){const k=clamp(e.t/c.lunge),alvo=c.longe*(1-(1-k)**2.2),p=D.sweep(w.room,e.x,e.y,e.voo.dx*(alvo-e.voo.s),e.voo.dy*(alvo-e.voo.s),c.radius-2,false,false,true);e.voo.s=alvo;e.x=p.x;e.y=p.y;
        if(!e.dealt&&(h.lift||0)<16&&dist(e,h)<c.contactRadius+T.hero.radius){const r=C.hurtHero(w,c.damage,e.x-e.voo.dx*6,e.y-e.voo.dy*6,e);if(r){e.dealt=true;if(r===true&&!w.battle){h.amarrada=c.amarra;ev(w,'flamulaAmarra');}}}
        if(e.state==='bote'&&(k>=1||p.hit)){e.state='pano';e.t=0;ev(w,'flamulaCai');}}
      else if(e.state==='pano'){if(e.t>=c.recover){e.state='chase';e.t=0;e.fome=c.espera[0]+(e.id*.41%1)*(c.espera[1]-c.espera[0]);}}
      else if(e.state==='stagger'){if(e.t>=.36){e.state='chase';e.t=0;}}
      else if(e.state!=='chase')C.updateEco(w,e,c,dt);
      else{ // nada em volta dela, subindo e descendo como pano no vento
        const a=Math.atan2(e.y-h.y,e.x-h.x)+e.giro*.6,r=c.ronda+16*Math.sin(w.time*2.1+e.id),tx=h.x+Math.cos(a)*r,ty=h.y+Math.sin(a)*r,m=Math.hypot(tx-e.x,ty-e.y)||1,v=Math.min(m,c.speed*dt),p=D.sweep(w.room,e.x,e.y,(tx-e.x)/m*v,(ty-e.y)/m*v,c.radius-2,false,false,true);
        if(p.hit){e.giro=-e.giro;if(!D.lineFree(w.room,e,h))C.updateEco(w,e,{...c,attackRange:-1},dt);}e.x=p.x;e.y=p.y;
        if(e.fome<=0&&dist(e,h)<c.longe*.8&&D.lineFree(w.room,e,h)&&h.state!=='dead'){vira(w,e);e.state='arma';e.t=0;ev(w,'flamulaArma');}}
      const m=dist({x,y},e);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
      e.lift=e.state==='pano'?0:e.state==='bote'?12:e.state==='stagger'?6:20+5*Math.sin(w.time*3+e.id);
    },
    hit(w,e,amount){return e.state==='pano'?Math.round(amount*1.35):amount;},
    hurt(w,e){if(e.state==='pano'||e.state==='bote')return;e.state='stagger';e.t=0;e.fome=Math.max(e.fome,.6);},
    parried(w,e){e.state='pano';e.t=-.7;}
  });
  // Estrela Caída: chase → sobe → paira (só a sombra segue a Aurora) → cai → cravada → apagada. No ar, nada a alcança.
  const NOAR=['sobe','paira','cai'];
  function estoura(w,e,c){
    const h=w.hero;e.state='apagada';e.t=0;e.lift=0;e.estourou=w.time;e.arremesso=null;ev(w,'estrelaEstoura');
    if((h.lift||0)<14&&dist(e,h)<c.estouro&&D.lineFree(w.room,e,h))C.hurtHero(w,Math.round(c.damage*1.1),e.x,e.y+(e.y===h.y&&e.x===h.x?1:0),e);
    for(const o of w.enemies)if(o!==e&&o.dying<0&&!o.boss&&dist(o,e)<c.estouro)C.damageEnemy(w,o,58,170,{x:(o.x-e.x)/40,y:(o.y-e.y)/40},{hitstop:0,ambient:true});
  }
  C.registerEnemy('estrela',{
    spawn(e){e.fome=.8+(e.id%3)*.5;},
    update(w,e,c,dt){
      const h=w.hero,x=e.x,y=e.y;e.fome-=dt;
      if(e.state==='sobe'){e.lift=c.alto*clamp(e.t/c.sobe)**2;if(e.t>=c.sobe){e.state='paira';e.t=0;}}
      else if(e.state==='paira'){e.lift=c.alto;const k=1-Math.exp(-5.5*dt*(1-clamp(e.t/c.paira)*.8));if(e.t<c.paira*.82){e.x+=(h.x-e.x)*k;e.y+=(h.y-e.y)*k;}
        if(e.t>=c.paira){if(D.blockedLocal(w.room,e.x,e.y,c.radius-2,false)){const p=livre(w,e.x,e.y,c.radius);if(p)Object.assign(e,p);}e.state='cai';e.t=0;ev(w,'estrelaDesce');}}
      else if(e.state==='cai'){e.lift=c.alto*(1-clamp(e.t/c.cai)**1.6);if(e.t>=c.cai){e.lift=0;e.state='cravada';e.t=0;e.caiuAt=w.time;w.fx.push({kind:'dust',x:e.x,y:e.y,t:0});ev(w,'estrelaCrava');if((h.lift||0)<10&&dist(e,h)<c.impacto)C.hurtHero(w,c.damage,e.x,e.y+(e.y===h.y&&e.x===h.x?1:0),e);}}
      else if(e.state==='cravada'){
        const q=e.arremesso;if(q){q.t+=dt;const p=D.sweep(w.room,e.x,e.y,q.x*c.voa*dt,q.y*c.voa*dt,c.radius-2,false);e.x=p.x;e.y=p.y;const bate=w.enemies.find(o=>o!==e&&o.dying<0&&dist(o,e)<(T.enemies[o.type]?.radius||9)+c.radius);if(p.hit||bate||q.t>.55)estoura(w,e,c);}
        else if(e.t>=c.pavio)estoura(w,e,c);}
      else if(e.state==='apagada'){if(e.t>=c.apaga){e.state='chase';e.t=0;e.fome=c.espera;}}
      else if(e.state==='stagger'){if(e.t>=.32){e.state='chase';e.t=0;}}
      else if(e.state==='chase'&&e.fome<=0&&e.t>.2&&dist(e,h)<230&&!w.battle){e.state='sobe';e.t=0;ev(w,'estrelaSobe');}
      else{C.updateEco(w,e,c,dt);e.lift=e.state==='chase'?Math.abs(Math.sin(w.time*7+e.id))*5:0;}
      const m=dist({x,y},e);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){
      if(NOAR.includes(e.state))return null;
      if(e.state==='cravada'&&!w.battle){if(!e.arremesso){const h=w.hero,x=e.x-h.x,y=e.y-h.y,m=Math.hypot(x,y)||1;e.arremesso={x:x/m,y:y/m,t:0};ev(w,'estrelaVoa');}return Math.max(1,Math.round(amount*.3));}
      return e.state==='apagada'?Math.round(amount*1.5):amount;},
    hurt(w,e){if(['cravada','apagada',...NOAR].includes(e.state))return;e.lift=0;e.state='stagger';e.t=0;},
    parried(w,e){e.lift=0;e.state='apagada';e.t=-.4;}
  });
  // Névoa de Três: os outros dois corpos são o mesmo, girado de 120 graus em volta da Aurora.
  const copias=(w,e)=>{if(!e.tres)return[];const h=e.meio||w.hero,x=e.x-h.x,y=e.y-h.y;return[1,2].map(i=>{const a=i*Math.PI*2/3,c=Math.cos(a),s=Math.sin(a);return{x:h.x+x*c-y*s,y:h.y+x*s+y*c,dir:{x:e.dir.x*c-e.dir.y*s,y:e.dir.x*s+e.dir.y*c}};});};
  C.registerEnemy('nevoa',{
    spawn(e){e.folga=0;},
    update(w,e,c,dt){
      const x=e.x,y=e.y,h=w.hero;e.folga-=dt;
      if(e.state==='parte'){if(e.t>=c.junta){ // some e volta em três, a verdadeira num lugar qualquer do anel
          const a0=e.sorte*Math.PI*2;for(let i=0;i<12;i++){const a=a0+i*.5236,p={x:h.x+Math.cos(a)*78,y:h.y+Math.sin(a)*78};if(!D.blockedLocal(w.room,p.x,p.y,c.radius,false)&&D.lineFree(w.room,p,h)){Object.assign(e,p);break;}}
          e.tres=c.divide;e.state='chase';e.t=0;e.partiu=w.time;ev(w,'nevoaTres');vira(w,e);}}
      else{const antes=e.state;C.updateEco(w,e,c,dt);if(e.tres>0){e.tres-=dt;if(['windup','lunge'].includes(e.state)){e.meio??={x:h.x,y:h.y};}else e.meio=null;if(e.tres<=0||antes==='lunge'&&e.state==='recover'){e.tres=0;e.meio=null;e.folga=c.descanso;e.juntou=w.time;ev(w,'nevoaJunta');}}}
      const m=dist({x,y},e);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){if(e.state==='parte')return null;
      if(e.tres){amount=Math.round(amount*1.3);e.tres=0;e.meio=null;e.folga=C.enemyTuning(e).descanso;e.juntou=w.time;}
      else if(e.folga<=0&&!w.battle&&e.hp-amount>0){e.state='parte';e.t=0;e.sorte=((w.time*7.31+e.id*.37)%1+1)%1;ev(w,'nevoaParte');}
      return amount;},
    hurt(w,e){if(e.state==='parte')return;e.state='stagger';e.t=0;},
    parried(w,e,away){e.tres=0;e.meio=null;e.state='stagger';e.t=-.7;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  Items.TABLES.flamula=[['coin',1,5,13],['ember',.3],['tonic',.1]];Items.TABLES.estrela=[['coin',1,5,13],['ore',.6],['tonic',.08]];Items.TABLES.nevoa=[['coin',1,5,13],['ember',.4],['tonic',.1]];

  /* ---------- Comum ---------- */
  const doTipo=(room,k)=>room.props.filter(p=>p.kind===k),um=(room,k,n)=>room.props.find(p=>p.kind===k&&(n===undefined||p.n===n));
  const malha=room=>{const m=um(room,'hallMargem');if(m)m.movel='p'+(m.n=(m.n||0)+1);};
  function setup(room){
    const N=room.neve;room.vazio=(x,y,r)=>S.vazio(room,x,y,r);for(const p of room.props)if(p.tranca)(room.exitLocks||(room.exitLocks={}))[p.tranca]=true;
    room.props.push(D.piece('hallMargem',-400,-400,{r:0,blockers:[],height:0,movel:'p'}));
    if(N.corda)N.fio=null;                                                      // {piv,x,y}: a corda na mão; preso: amarrada na argola
    if(N.ceu)Object.assign(N,{figura:0,tracos:[],ponta:-1});
    if(N.rastro)Object.assign(N,{grava:null,rastros:[null,null],lajes:[0,0,0],portas:[0,0]}),[0,1].forEach(n=>room.props.push(D.piece('hallRastroCorpo',-500,-500,{n,r:0,blockers:[],height:0})));
    if(N.rostos)for(const p of doTipo(room,'hallSemRosto'))Object.assign(p,{estado:'espera',t:0,casa:[p.x,p.y]});
    if(N.arena)Chefe.setup(room);
    return room;
  }
  // Uma laje de gelo na saída: desce para dentro do chão e a passagem fica livre.
  function desce(w,dt,k){const g=um(w.room,'hallLajeGelo');if(!g||g.broken)return;if(!g.desceu){g.desceu=true;ev(w,'seloBloco');ev(w,'gradeSobe');}g.abre=Math.min(1,(g.abre||0)+dt/1.5);if(g.abre>=1){k.abre(w,g);malha(w.room);}}

  /* ---------- Crista das Cordas ---------- */
  const K=S.CORDA;
  function crista(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.corda)return;
    if(N.preso){desce(w,dt,k);return;}
    const f=N.fio;if(!f)return;if(h.state==='dead'){solta(w);return;}
    const antes=f.piv.length;let B=[h.x,h.y];
    S.enrola(f.piv,[f.x,f.y],B);let l=S.gasta(f.piv,B);
    if(l>K.L){ // a corda acabou: ela não vai além do que resta
      const P=f.piv.length?K.estacas[f.piv[f.piv.length-1][0]]:K.rolo,sobra=Math.max(6,K.L-(l-S.reta(P,B))),d=S.reta(P,B)||1,x=P[0]+(B[0]-P[0])/d*sobra,y=P[1]+(B[1]-P[1])/d*sobra,m=Math.hypot(x-B[0],y-B[1]);
      if(m>14){solta(w);return;}
      const p=D.sweep(w.room,h.x,h.y,x-h.x,y-h.y,T.hero.radius,true);h.x=p.x;h.y=p.y;S.enrola(f.piv,B,[h.x,h.y]);B=[h.x,h.y];
      if(!(f.puxao>w.time-.7)){f.puxao=w.time;ev(w,'cordaAcaba');}}
    f.x=B[0];f.y=B[1];f.gasta=S.gasta(f.piv,B);if(f.piv.length>antes){f.pegou=w.time;ev(w,'cordaEnrola');}
  }
  function solta(w){const N=w.room.neve;if(!N.fio)return;N.voltou={piv:N.fio.piv,x:N.fio.x,y:N.fio.y,at:w.time};N.fio=null;ev(w,'cordaSolta');}
  const abraca=piv=>K.estacas.every((_,i)=>piv.some(q=>q[0]===i));
  function alvoCorda(w){
    const N=w.room.neve,h=w.hero;if(N.preso)return null;const dr=Math.hypot(h.x-K.rolo[0],h.y-K.rolo[1]),da=Math.hypot(h.x-K.argola[0],h.y-K.argola[1]);
    if(!N.fio)return dr<K.perto?{d:dr,text:'Pegar a corda',act(){N.fio={piv:[],x:h.x,y:h.y,gasta:dr};ev(w,'cordaPega');return true;}}:null;
    if(da<K.perto)return{d:da,text:'Amarrar a corda',act(){if(!abraca(N.fio.piv)){N.frouxa=w.time;ev(w,'cordaFrouxa');solta(w);return true;}N.preso={piv:N.fio.piv,at:w.time};N.fio=null;ev(w,'cordaPrende');return true;}};
    if(dr<K.perto)return{d:dr,text:'Guardar a corda',act(){solta(w);return true;}};return null;
  }

  /* ---------- Mirante das Estrelas ---------- */
  const mesmo=(a,b)=>a[0]===b[0]&&a[1]===b[1]||a[0]===b[1]&&a[1]===b[0];
  function mirante(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.ceu)return;const Q=S.CEU.figuras[N.figura];if(!Q){desce(w,dt,k);V.golpe(w,[],0);return;}
    if(N.meteoro){N.meteoro.t+=dt;if(N.meteoro.t>=1.05){const q=N.meteoro;N.meteoro=null;N.caiu={x:q.x,y:q.y,at:w.time};ev(w,'estrelaCrava');if(Math.hypot(h.x-q.x,h.y-q.y)<36&&(h.lift||0)<12)C.hurtHero(w,24,q.x,q.y+(h.x===q.x&&h.y===q.y?1:0),null);
        if(w.enemies.filter(e=>e.type==='estrela'&&e.dying<0).length<2&&!D.blockedLocal(w.room,q.x,q.y,9,false)){const e=k.brota(w,'estrela',[q.x,q.y]);if(e){e.awake=true;e.state='cravada';e.t=0;}}}}
    if(N.acerto!==undefined&&w.time-N.acerto<1.5){V.golpe(w,[],0);return;}
    const m=V.golpe(w,doTipo(w.room,'hallEstrela'),15);if(!m)return;const n=m.p.n;m.p.bate=w.time;
    if(N.ponta<0){N.ponta=n;ev(w,'estrelaToca',{n});return;}
    if(N.ponta===n){N.ponta=-1;ev(w,'estrelaLarga');return;}
    const t=[N.ponta,n];if(N.tracos.some(q=>mesmo(q,t))){N.ponta=n;ev(w,'estrelaToca',{n});return;}
    if(!Q.some(q=>mesmo(q,t))){N.erro={tracos:[...N.tracos,t],at:w.time};N.tracos=[];N.ponta=-1;N.meteoro={x:h.x,y:h.y,t:0};ev(w,'ceuErra');return;}
    N.tracos.push(t);N.ultimo=w.time;N.ponta=n;ev(w,'estrelaLiga',{n:N.tracos.length});
    if(N.tracos.length===Q.length){N.feitas=[...(N.feitas||[]),{tracos:N.tracos,at:w.time}];N.tracos=[];N.ponta=-1;N.figura++;N.acerto=w.time;ev(w,'ceuFigura',{n:N.figura});}
  }

  /* ---------- Sala do Rastro ---------- */
  const R=S.RASTRO;
  // Onde o rastro está agora. Depois do último passo ele espera parado e recomeça.
  function onde(w,r){if(!r)return null;const T0=r.passos.length*R.passo,u=(w.time-r.at)%(T0+R.espera),i=Math.min(r.passos.length-1,Math.floor(u/R.passo)),q=r.passos[i];return{...q,u,parado:u>=T0,volta:Math.floor((w.time-r.at)/(T0+R.espera))};}
  function termina(w){const N=w.room.neve,g=N.grava;if(!g)return;N.grava=null;if(g.passos.length<8){ev(w,'rastroFalha');return;}N.rastros[g.n]={passos:g.passos,at:w.time};ev(w,'rastroNasce',{n:g.n});}
  function rastro(w,dt){
    const N=w.room.neve,h=w.hero;if(!N.rastro)return;
    const m=V.golpe(w,doTipo(w.room,'hallCristalRastro'),14);
    if(m){m.p.bate=w.time;const era=N.grava;if(era)termina(w);if(!era||era.n!==m.p.n){N.rastros[m.p.n]=null;N.grava={n:m.p.n,passos:[],t:0,resto:0};ev(w,'rastroGrava',{n:m.p.n});}}
    const g=N.grava;if(g){g.t+=dt;g.resto+=dt;while(g.resto>=R.passo){g.resto-=R.passo;g.passos.push({x:h.x,y:h.y,face:h.face,anda:!!h.moving,state:h.state,lift:h.lift||0});}if(g.t>=R.grava||h.state==='dead')termina(w);}
    N.corpos=N.rastros.map(r=>onde(w,r));N.corpos.forEach((c,i)=>{const p=um(w.room,'hallRastroCorpo',i);p.x=c?c.x:-500;p.y=c?c.y:-500;});
    N.lajes=R.lajes.map(([x,y],i)=>{const pisa=[h,...N.corpos].some(q=>q&&!(q.lift>6)&&Math.hypot(q.x-x,q.y-y)<R.raio),v=N.lajes[i];if(pisa&&v===0)ev(w,'lajePisa');return clamp(v+(pisa?dt/.12:-dt/.2));});
    const quer=[N.lajes[0]>=1,N.trava||N.lajes[1]>=1&&N.lajes[2]>=1];
    quer.forEach((q,i)=>{const p=um(w.room,'hallComporta',i),v=N.portas[i],dentro=[h,...w.enemies.filter(e=>e.dying<0)].some(a=>Math.abs(a.x-p.x)<38&&Math.abs(a.y-p.y)<16);
      N.portas[i]=clamp(v+(q?dt/.45:dentro?0:-dt/.6));if(v===0&&N.portas[i]>0)ev(w,'comportaMexe');const aberta=N.portas[i]>=.8;if(!!p.broken!==aberta){p.broken=aberta;malha(w.room);}p.abre=N.portas[i];if(i===1&&N.portas[1]>=1&&!N.trava){N.trava=true;ev(w,'seloBloco');}});
  }

  /* ---------- Galeria dos Rostos ---------- */
  const Q=S.ROSTOS;
  // Ela enxerga para onde está virada; o que há entre as duas não importa, só os olhos.
  function vista(w,p){const h=w.hero,d=h.aimDir||{x:0,y:1},x=p.x-h.x,y=p.y-h.y,m=Math.hypot(x,y)||1,k=Math.hypot(d.x,d.y)||1;return(x*d.x+y*d.y)/(m*k)>Math.cos(Q.visto*Math.PI/180);}
  function rostos(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.rostos)return;const E=doTipo(w.room,'hallSemRosto'),sem={...w.room,props:w.room.props.filter(p=>p.kind!=='hallSemRosto')};let andou=false;
    if(N.completa){desce(w,dt,k);return;}
    for(const p of E){
      p.t+=dt;p.visto=vista(w,p);if(p.estado==='nicho')continue;
      const perto=dist(p,h),dorme=p.estado==='espera'&&perto>170;if(dorme)continue;if(p.estado==='espera'){p.estado='segue';p.t=0;}
      const volta=p.estado==='volta',alvo=volta?{x:p.casa[0],y:p.casa[1]}:h;p.anda=false;
      if(volta&&p.t>.5&&dist(p,alvo)<6||volta&&p.t>7){p.estado='espera';continue;}
      if(!volta&&(p.visto||p.t<0||perto>Q.longe||h.state==='dead'))continue;
      if(volta&&p.t<=.5)continue;
      let T1=alvo;if(!D.lineFree(sem,p,alvo)){if(!(p.rota?.at>w.time-.35))p.rota={at:w.time,L:D.findPath(sem,p,alvo,7)};const L=p.rota.L;T1=L.find(q=>Math.hypot(q.x-p.x,q.y-p.y)>12)||L[L.length-1]||p;}
      const m=dist(p,T1)||1,v=Math.min(m,Q.v*(volta?1.15:1)*dt),r=D.sweep(sem,p.x,p.y,(T1.x-p.x)/m*v,(T1.y-p.y)/m*v,8,false);let nx=r.x,ny=r.y;
      for(const o of E)if(o!==p){const a=nx-o.x,b=ny-o.y,l=Math.hypot(a,b)||1;if(l<20){nx=o.x+a/l*20;ny=o.y+b/l*20;}}
      if(D.blockedLocal(sem,nx,ny,7,false)){nx=p.x;ny=p.y;}
      if(Math.hypot(nx-p.x,ny-p.y)>.05){p.dir={x:nx-p.x,y:ny-p.y};p.anda=true;p.passo=(p.passo||0)+Math.hypot(nx-p.x,ny-p.y);andou=true;}p.x=nx;p.y=ny;
      const i=volta?-1:Q.nichos.findIndex(([x,y],j)=>!E.some(o=>o.nicho===j)&&Math.hypot(x-p.x,y-p.y)<Q.raio-4);
      if(i>=0){p.estado='nicho';p.nicho=i;p.anda=false;[p.x,p.y]=Q.nichos[i];p.chegou=w.time;ev(w,'rostoNicho',{n:i});malha(w.room);C.freeHero(w);if(E.filter(o=>o.estado==='nicho').length===Q.nichos.length){N.completa=w.time;for(const o of E)if(o.estado!=='nicho'){o.estado='espera';o.anda=false;}}continue;}
      if(!volta&&dist(p,h)<Q.toca){C.hurtHero(w,20,p.x,p.y,null);p.estado='volta';p.t=0;p.tocou=w.time;ev(w,'rostoToca');}
    }
    if(andou){malha(w.room);N.rangeu=(N.rangeu||0)-dt;if(N.rangeu<=0){N.rangeu=.42;ev(w,'rostoAnda');}
      for(const p of E){const x=h.x-p.x,y=h.y-p.y,m=Math.hypot(x,y)||1,r=p.r+T.hero.radius+.5;if(m<r){const q=D.sweep(sem,h.x,h.y,x/m*(r-m),y/m*(r-m),T.hero.radius,true);h.x=q.x;h.y=q.y;}}}
  }

  /* ---------- Quadro ---------- */
  function target(w){const N=w.room?.neve;return N?.corda?alvoCorda(w):N?.arena?Chefe.target?.(w)||null:null;}
  function enter(w){const N=w.room?.neve;w.hero.amarrada=0;if(!N||w.room.theme!=='peak')return;
    if(N.corda)N.fio=null;if(N.ceu&&S.CEU.figuras[N.figura])Object.assign(N,{tracos:[],ponta:-1,meteoro:null});if(N.rastro){N.grava=null;N.rastros=[null,null];N.lajes=[0,0,0];}
    if(N.rostos&&!N.completa)for(const p of doTipo(w.room,'hallSemRosto'))if(p.estado!=='nicho'){[p.x,p.y]=p.casa;p.estado='espera';}
    if(N.arena)Chefe.enter(w);malha(w.room);C.freeHero(w);
  }
  function update(w,dt,k){crista(w,dt,k);mirante(w,dt,k);rastro(w,dt);rostos(w,dt,k);if(w.room.neve.arena)Chefe.update(w,dt,k);}
  function luzes(w){
    const N=w.room.neve,O=[];if(N.corda)K.estacas.forEach(([x,y],i)=>{const P=N.preso?.piv||N.fio?.piv;if(P?.some(q=>q[0]===i))O.push({x,y,z:30,radius:74,color:[214,150,84],soft:true});});
    if(N.ceu){(N.feitas||[]).forEach(()=>{});for(const p of doTipo(w.room,'hallEstrela'))O.push({x:p.x,y:p.y,z:34,radius:N.ponta===p.n?96:N.tracos.some(q=>q.includes(p.n))||!S.CEU.figuras[N.figura]?80:52,color:[110,170,240],soft:true});}
    for(const c of N.corpos||[])if(c)O.push({x:c.x,y:c.y,z:18,radius:70,color:[90,170,220],soft:true});
    if(N.rostos)for(const p of doTipo(w.room,'hallSemRosto'))if(p.estado==='nicho')O.push({x:p.x,y:p.y,z:30,radius:92,color:[210,150,92],soft:true});
    if(N.arena)O.push(...Chefe.luzes(w));
    for(const e of w.enemies)if(e.type==='estrela'&&e.dying<0&&e.state!=='apagada')O.push({x:e.x,y:e.y,z:18,radius:64,color:[250,190,110],soft:true});
    return O;
  }
  const api={dados:{...dados,...Chefe.dados},setup,enter,update,target,luzes,onde,vista,copias,abraca,solta,NOAR};
  root.AuroraPeakRules=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

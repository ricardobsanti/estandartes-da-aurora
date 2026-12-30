/* Regras do Mosteiro do Silêncio (abbey-room.js) e as criaturas dele. chapter-mountain.js chama estas funções a cada quadro.
 *  - Noviço Oco: um hábito vazio com uma sineta. O anel que ela solta rouba a voz da Aurora, e sem voz não há técnica. Ferido, o hábito cai
 *    no chão e se ergue às costas dela;
 *  - Badalo: um sino que perdeu a torre. Anda aos saltos, cada queda treme o chão, e o bronze não sente a espada; depois de cair ele tomba e
 *    mostra o que tem dentro;
 *  - Coruja-Muda: ronda no escuro sem fazer barulho, e só a sombra dela aparece. A espada só a encontra na luz da lamparina ou quando ela
 *    pousa; se acerta a Aurora, derruba a lamparina da mão dela. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const S=root.AuroraAbbeyRooms||require('./abbey-room.js'),V=root.AuroraRailRules||require('./rail-rules.js');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

  /* ---------- Criaturas ---------- */
  const dados={
    novico:{label:'Noviços Ocos',hp:138,radius:9,speed:70,sight:360,attackRange:40,windup:.5,lunge:.24,lungeSpeed:200,recover:.75,damage:22,contactRadius:12,knockResist:.2,impactZ:28,material:'ichor',
      ergue:.82,anel:{vel:172,ate:138,grossura:9,dano:13,espera:4.2,perto:128},mudo:2.6,desaba:.5,some:.55,volta:.62},
    badalo:{label:'Badalos',hp:104,radius:10,speed:60,sight:340,attackRange:-1,windup:.4,lunge:.4,lungeSpeed:0,recover:1,damage:24,contactRadius:14,knockResist:.8,impactZ:16,material:'stone',
      agacha:.42,salta:.5,passo:86,alto:44,onda:50,tomba:1.35,levanta:.4},
    coruja:{label:'Corujas-Mudas',hp:96,radius:9,speed:128,sight:340,attackRange:-1,windup:.5,lunge:.4,lungeSpeed:0,recover:1,damage:23,contactRadius:12,knockResist:.1,impactZ:22,material:'ichor',fly:true,
      ronda:104,alto:46,espera:[1.5,2.6],mira:.7,rasante:.5,sobra:46,pousa:.28,chao:1.25,levanta:.45},
  };
  Object.assign(T.enemies,dados);
  const vira=(w,e)=>{const x=w.hero.x-e.x,y=w.hero.y-e.y,m=Math.hypot(x,y)||1;e.dir={x:x/m,y:y/m};return m;};
  const livrePerto=(w,x,y,r)=>{for(let a=0;a<44;a+=8)for(let i=0;i<8;i++){const p={x:x+Math.cos(i*.785)*a,y:y+Math.sin(i*.785)*a};if(!D.blockedLocal(w.room,p.x,p.y,r,false)&&D.lineFree(w.room,p,w.hero))return p;}return null;};
  C.registerEnemy('novico',{
    spawn(e){e.toca=1.6;e.feridas=0;},
    update(w,e,c,dt){
      const h=w.hero,x=e.x,y=e.y,A=c.anel;e.toca-=dt;
      if(e.feridas>=3&&!w.battle&&!(e.aberto>0)&&['chase','stagger','recover'].includes(e.state)){e.feridas=0;e.state='desaba';e.t=0;ev(w,'novicoCai');}
      if(e.state==='ergue'){vira(w,e);if(e.t>=c.ergue){e.aneis=[...(e.aneis||[]),{x:e.x,y:e.y,r:8,bateu:false}];e.state='recover';e.t=0;e.toca=A.espera;ev(w,'novicoToca');}}
      else if(e.state==='desaba'){if(e.t>=c.desaba){e.state='sumido';e.t=0;}}
      else if(e.state==='sumido'){if(e.t>=c.some){const d=h.attackDir||h.aimDir||{x:0,y:1},m=Math.hypot(d.x,d.y)||1,p=livrePerto(w,h.x-d.x/m*38,h.y-d.y/m*38,c.radius);if(p){e.x=p.x;e.y=p.y;}vira(w,e);e.state='surge';e.t=0;ev(w,'novicoSurge');w.fx.push({kind:'puff',x:e.x,y:e.y-10,t:0});}}
      else if(e.state==='surge'){if(e.t>=c.volta){e.state='windup';e.t=c.windup*.35;vira(w,e);}}
      else if(e.state==='chase'&&e.toca<=0&&e.t>.2&&dist(e,h)<A.perto&&D.lineFree(w.room,e,h)){vira(w,e);e.state='ergue';e.t=0;ev(w,'novicoErgue');}
      else C.updateEco(w,e,c,dt);
      for(const a of e.aneis||[]){a.r+=A.vel*dt;const d=Math.hypot(h.x-a.x,h.y-a.y);
        if(!a.bateu&&Math.abs(d-a.r)<A.grossura&&(h.lift||0)<8&&!['jump','roll','dead'].includes(h.state)&&D.lineFree(w.room,a,h)){a.bateu=true;const r=C.hurtHero(w,A.dano,a.x,a.y,e);if(r===true){h.mudo=c.mudo;ev(w,'vozRouba');}}}
      if(e.aneis)e.aneis=e.aneis.filter(a=>a.r<A.ate);
      const m=Math.hypot(e.x-x,e.y-y);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){return e.state==='sumido'||e.state==='desaba'&&e.t>.12||e.state==='surge'&&e.t<.2?null:(e.feridas++,amount);},
    hurt(w,e){if(['desaba','sumido','surge'].includes(e.state))return;e.state='stagger';e.t=0;},
    parried(w,e,away){e.state='stagger';e.t=-.7;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  C.registerEnemy('badalo',{
    spawn(e){e.folego=.3;},
    update(w,e,c,dt){
      const h=w.hero,d=dist(e,h);e.folego-=dt;
      if(e.state==='agacha'){if(e.t<c.agacha*.7)vira(w,e);if(e.t>=c.agacha){const m=Math.min(c.passo,Math.max(24,e.alvo?Math.hypot(e.alvo.x-e.x,e.alvo.y-e.y):d));const v=e.alvo?{x:(e.alvo.x-e.x)/m,y:(e.alvo.y-e.y)/m}:e.dir,k=Math.hypot(v.x,v.y)||1;e.pulo={vx:v.x/k*m/c.salta,vy:v.y/k*m/c.salta,forte:d<c.passo+20};e.state='salta';e.t=0;ev(w,'badaloSalta');}}
      else if(e.state==='salta'){const p=D.sweep(w.room,e.x,e.y,e.pulo.vx*dt,e.pulo.vy*dt,c.radius-2,false);e.x=p.x;e.y=p.y;const k=clamp(e.t/c.salta);e.lift=c.alto*4*k*(1-k);
        if(k>=1){e.lift=0;e.t=0;e.ondaAt=w.time;w.fx.push({kind:'dust',x:e.x,y:e.y,t:0});ev(w,'badaloCai',{forte:e.pulo.forte});
          if((h.lift||0)<8&&!['jump','dead'].includes(h.state)&&dist(e,h)<(e.pulo.forte?c.onda:c.contactRadius+8))C.hurtHero(w,c.damage,e.x,e.y,e);
          if(e.pulo.forte)e.state='tomba';else{e.state='chase';e.folego=.28;}}}
      else if(e.state==='tomba'){if(e.t>=c.tomba){e.state='levanta';e.t=0;}}
      else if(e.state==='levanta'){if(e.t>=c.levanta){e.state='chase';e.t=0;e.folego=.35;}}
      else if(e.state==='chase'&&e.folego<=0){ // salta na direção do caminho, não através das paredes
        e.alvo=null;if(!D.lineFree(w.room,e,h)){const P=D.findPath(w.room,e,h,c.radius-2),q=P[Math.min(P.length-1,3)];if(q)e.alvo={x:q.x,y:q.y};}
        e.state='agacha';e.t=0;}
      else if(e.state!=='chase')C.updateEco(w,e,c,dt);
      if(e.state!=='salta')e.lift=0;
    },
    hit(w,e,amount){if(e.state==='tomba')return Math.round(amount*1.35);if(e.state==='stagger')return amount;ev(w,'badaloTine');e.tiniu=w.time;return Math.max(1,Math.round(amount*.18));},
    hurt(){},parried(w,e){e.lift=0;e.state='tomba';e.t=-.8;}
  });
  // Coruja-Muda: ronda → mira (só os olhos) → rasante → pousa → chao → levanta. clara diz se dá para vê-la e feri-la.
  const NOCHAO=['pousa','chao','levanta','stagger'];
  const claro=(w,x,y)=>{const L=w.room.neve?.lamp;return !!L&&Math.hypot(L.x-x,L.y-y)<S.LUZ;},clara=(w,e)=>!!w.battle||NOCHAO.includes(e.state)||claro(w,e.x,e.y);
  C.registerEnemy('coruja',{
    spawn(e){e.state='chase';e.fome=1.2+(e.id%5)*.35;e.giro=e.id%2?1:-1;e.lift=0;},
    update(w,e,c,dt){
      const h=w.hero,B=w.room.bounds||D.INNER,x=e.x,y=e.y;e.fome-=dt;e.clara=clara(w,e);e.voa=clamp((e.voa||0)+dt*(NOCHAO.includes(e.state)?-3:2.4));
      if(e.state==='mira'){if(e.t<c.mira*.72)vira(w,e);if(e.t>=c.mira){const m=dist(e,h),p=D.sweep(w.room,h.x,h.y,e.dir.x*c.sobra,e.dir.y*c.sobra,c.radius,false);e.voo={x:e.x,y:e.y,tx:p.x,ty:p.y,m};e.state='rasante';e.t=0;e.dealt=false;ev(w,'corujaRasante');}}
      else if(e.state==='rasante'){const k=clamp(e.t/c.rasante),v=e.voo;e.x=v.x+(v.tx-v.x)*k;e.y=v.y+(v.ty-v.y)*k;
        if(!e.dealt&&k>.2&&dist(e,h)<c.contactRadius+T.hero.radius&&(h.lift||0)<16){const r=C.hurtHero(w,c.damage,e.x-e.dir.x*8,e.y-e.dir.y*8,e);if(r){e.dealt=true;if(r===true)derruba(w);}}
        if(e.state==='rasante'&&k>=1){e.state='pousa';e.t=0;ev(w,'corujaPousa');}}
      else if(e.state==='pousa'){if(e.t>=c.pousa){e.state='chao';e.t=0;}}
      else if(e.state==='chao'){vira(w,e);if(e.t>=c.chao){e.state='levanta';e.t=0;}}
      else if(e.state==='levanta'){if(e.t>=c.levanta){e.state='chase';e.t=0;e.fome=c.espera[0]+(e.id*.37%1)*(c.espera[1]-c.espera[0]);}}
      else if(e.state==='stagger'){if(e.t>=.5){e.state='chao';e.t=c.chao*.5;}}
      else{ // ronda por fora da luz; as estantes não a seguram
        const a=Math.atan2(e.y-h.y,e.x-h.x)+e.giro*.55,r=Math.max(c.ronda,w.room.neve?.lamp&&claro(w,h.x,h.y)?S.LUZ+30:0),tx=clamp(h.x+Math.cos(a)*r,B.x0+16,B.x1-16),ty=clamp(h.y+Math.sin(a)*r,B.y0+16,B.y1-16),m=Math.hypot(tx-e.x,ty-e.y)||1,v=Math.min(m,c.speed*dt);
        e.x+=(tx-e.x)/m*v;e.y+=(ty-e.y)/m*v;if(m<6)e.giro=-e.giro;e.dir={x:(tx-e.x)/m,y:(ty-e.y)/m};
        if(e.fome<=0&&e.voa>=1&&dist(e,h)<c.ronda*1.7&&h.state!=='dead'){vira(w,e);e.state='mira';e.t=0;ev(w,'corujaMira');}}
      const k=e.state==='rasante'?clamp(e.t/c.rasante):0;e.lift=e.state==='rasante'?c.alto*Math.max(0,1-k*1.9)+(k>.53?6*(1-k):0):NOCHAO.includes(e.state)?(e.state==='levanta'?c.alto*clamp(e.t/c.levanta)**2:0):c.alto*Math.max(e.voa,.2);
    },
    hit(w,e,amount){if(!clara(w,e))return null;return e.state==='rasante'?Math.round(amount*1.3):amount;},
    hurt(w,e){e.lift=0;if(e.state==='rasante'||e.state==='mira'||e.state==='chase'){const p=livrePerto(w,e.x,e.y,8);if(p)Object.assign(e,p);}e.state='stagger';e.t=0;},
    parried(w,e,away){e.lift=0;const p=livrePerto(w,e.x,e.y,8);if(p)Object.assign(e,p);e.state='stagger';e.t=-.8;}
  });
  Items.TABLES.coruja=[['coin',1,4,12],['ember',.3],['tonic',.1]];
  Items.TABLES.novico=[['coin',1,4,12],['ember',.4],['tonic',.1]];Items.TABLES.badalo=[['coin',1,4,12],['ore',.6],['tonic',.06]];

  /* ---------- Comum ---------- */
  const doTipo=(room,k)=>room.props.filter(p=>p.kind===k),fogo=(room,id)=>room.props.find(p=>p.kind==='hallBraseiro'&&p.fogo===id);
  const malha=room=>{const m=room.props.find(p=>p.kind==='hallMargem');if(m)m.movel='q'+(m.n=(m.n||0)+1);};
  function setup(room){
    const N=room.neve;for(const p of room.props)if(p.tranca)(room.exitLocks||(room.exitLocks={}))[p.tranca]=true;
    room.props.push(D.piece('hallMargem',-400,-400,{r:0,blockers:[],height:0,movel:'q'}));
    if(N.sombra)N.olhos=S.SOMBRA.olhos.map(()=>({s:0,sono:0}));
    if(N.irmaos)Object.assign(N,novoToque(),{toque:0});
    if(N.tempos){N.monges.forEach(([x,y],i)=>room.props.push(D.piece('hallSentado',x,y,{v:[0,0,0,0,0,1,1,0,0][i],era:'antes',r:0,blockers:[],height:0})));N.tempo='agora';N.tropa=[];N.livre=false;(room.exitLocks||(room.exitLocks={})).w=true;arruma(room);}
    if(N.horas){N.tempo='agora';lampada(N,0);for(const p of room.props)if(p.era){p.broken=p.era==='antes';p.ap=p.broken?0:1;}room.exitLocks||={};}
    if(N.torre)Object.assign(N,{selos:S.SELOS.map(()=>({quebra:0,t:0})),queda:null,espera:1.5,sino:5,boca:0,passo:0,passou:false});
    if(N.procissao){S.VOLTAS.forEach((L,volta)=>{for(let i=0;i<L.n;i++)if(!L.vagas.includes(i))room.props.push(D.piece('hallMonge',...S.lugar(L,i,0).slice(0,2),{volta,i,r:0,blockers:[],height:0}));});Object.assign(N,{rel:S.VOLTAS.map(()=>0),sent:1,sino:9,frio:0,ilha:0});(room.exitLocks||(room.exitLocks={})).n=true;}
    return room;
  }
  const derrete=(w,g,dt,k)=>{if(!g||g.broken)return;if(!g.derrete)ev(w,'neveDerrete');g.derrete=Math.min(1,(g.derrete||0)+dt/2.6);if(g.derrete>=1)k.abre(w,g);};

  /* ---------- Portão dos Penitentes ---------- */
  const SONO=1.1,DESLIZA=.55;
  // Quem projeta sombra agora: o braseiro aceso (firme) ou a chama na mão da Aurora (treme, e nenhum olho confia nela).
  function fonte(w){const f=w.room.props.find(p=>p.kind==='hallBraseiro'&&p.lit);if(f)return{x:f.x,y:f.y,firme:true};const h=w.hero;return h.chama&&h.chama.room===w.room?{x:h.x,y:h.y,firme:false}:null;}
  function penitentes(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.sombra)return;const E=doTipo(w.room,'hallPenitente'),g=w.room.props.find(p=>p.kind==='hallCortina');
    if(!N.dormem){const m=V.golpe(w,E.filter(p=>!p.vai),18);if(m){const p=m.p,de=[p.x,p.y];p.em=1-p.em;p.vai={de,para:S.SOMBRA.encaixes[p.n][p.em],t:0};ev(w,'estatuaArrasta');}}
    for(const p of E)if(p.vai){const v=p.vai;v.t=Math.min(1,v.t+dt/DESLIZA);const u=v.t*v.t*(3-2*v.t);p.x=v.de[0]+(v.para[0]-v.de[0])*u;p.y=v.de[1]+(v.para[1]-v.de[1])*u;
      for(const a of[h,...w.enemies]){const x=a.x-p.x,y=a.y-p.y,m=Math.hypot(x,y)||1,r=p.r+(a===h?T.hero.radius:9)+1;if(m<r&&(a.dying===undefined||a.dying<0)){a.x=p.x+x/m*r;a.y=p.y+y/m*r;}}
      if(v.t>=1){p.vai=null;malha(w.room);C.freeHero(w);ev(w,'blocoPara');}else malha(w.room);}
    const L=fonte(w);N.luz=L;N.olhos.forEach((o,i)=>{const c=!!L&&E.some(p=>S.coberto([L.x,L.y],[p.x,p.y],S.SOMBRA.olhos[i]));o.coberto=c;const quer=N.dormem||c&&L.firme?1:c?.5:0;const antes=o.s;o.s=o.s<quer?Math.min(quer,o.s+dt/.5):Math.max(quer,o.s-dt/.3);if(o.s>=1&&antes<1)ev(w,'olhoFecha');});
    if(!N.dormem){N.sono=N.olhos.every(o=>o.s>=1)?(N.sono||0)+dt:0;if(N.sono>=SONO){N.dormem=w.time;ev(w,'seloBloco');}}
    else derrete(w,g,dt,k);
  }

  /* ---------- Claustro dos Sinos Irmãos ---------- */
  const novoToque=()=>({conta:{},soou:{},abre:undefined});
  function irmaos(w,dt,k){
    const N=w.room.neve;if(!N.irmaos)return;const g=w.room.props.find(p=>p.kind==='hallGrade'),B=doTipo(w.room,'hallSinoIrmao');
    if(N.toque>=S.TOQUES.length){if(g&&!g.broken){g.h=[Math.min(1,(g.h?.[0]||0)+dt/1.6)];if(!g.subiu){g.subiu=true;ev(w,'gradeSobe');}if(g.h[0]>=1)k.abre(w,g);}V.golpe(w,[],0);return;}
    const Q=S.TOQUES[N.toque],m=V.golpe(w,B,14);
    if(m){const q=Q.find(([n])=>n===m.p.n);m.p.bate=w.time;if(!q||N.conta[m.p.n]!==undefined||N.soou[m.p.n]!==undefined)ev(w,'sinoSurdo');else{N.conta[m.p.n]={t:0,ate:q[1]};ev(w,'sinoBate',{n:m.p.n});}}
    for(const n in N.conta){const c=N.conta[n];c.t+=dt;if(c.t>=c.ate){delete N.conta[n];N.soou[n]=w.time;B[n].soou=w.time;ev(w,'sinoSoa',{n:+n});N.abre??=w.time;}}
    if(N.abre===undefined)return;const todos=Q.every(([n])=>N.soou[n]!==undefined);
    if(todos){N.toque++;Object.assign(N,novoToque());N.juntos=w.time;ev(w,'sinosJuntos',{n:N.toque});if(N.toque>=S.TOQUES.length)ev(w,'seloBloco');}
    else if(w.time-N.abre>S.JUNTO){Object.assign(N,novoToque());N.erro=w.time;ev(w,'sinosErram');
      const vivos=w.enemies.filter(e=>e.dying<0).length,O=N.ninhos.slice().sort((a,b)=>Math.hypot(b[0]-w.hero.x,b[1]-w.hero.y)-Math.hypot(a[0]-w.hero.x,a[1]-w.hero.y));
      if(vivos<3){const e=k.brota(w,vivos===1?'novico':'badalo',O[vivos%2]);e.awake=true;}}
  }

  /* ---------- Refeitório de Ontem ---------- */
  // O que é de um tempo só existe para a Aurora enquanto ela está nele.
  function arruma(room){const N=room.neve;for(const p of room.props){if(!p.era)continue;p.cx??=p.x;p.x=p.era===N.tempo&&!(p.kind==='hallCortina'&&N.livre)?p.cx:-900;}
    malha(room);const s=fogo(room,'saida');if(N.tempo==='agora'&&s?.lit)N.livre=true;if(N.livre)for(const p of room.props)if(p.kind==='hallCortina')p.x=-900;
    if(room.exitLocks){if(N.livre&&N.tempo==='agora')delete room.exitLocks.w;else room.exitLocks.w=true;}}
  function solta(w,zona=S.zona){const h=w.hero,r=T.hero.radius,z=zona(h.x,h.y);if(!D.blockedLocal(w.room,h.x,h.y,r,false))return;for(let a=4;a<90;a+=4)for(let i=0;i<24;i++){const x=h.x+Math.cos(i*.2618)*a,y=h.y+Math.sin(i*.2618)*a;if(zona(x,y)===z&&!D.blockedLocal(w.room,x,y,r+1,false)){h.x=x;h.y=y;return;}}}
  function troca(w){
    const N=w.room.neve,h=w.hero,livre=N.livre;N.tempo=N.tempo==='agora'?'antes':'agora';N.trocaAt=w.time;N.deOnde={x:h.x,y:h.y};
    if(h.chama){h.chama.casa.lit=true;h.chama=null;w.fx.push({kind:'puff',x:h.x,y:h.y-22,t:0});} // chama de lembrança não atravessa o tempo
    if(N.tempo==='antes'){N.tropa=w.enemies.filter(e=>e.dying<0);w.enemies=[];}else{w.enemies=N.tropa;N.tropa=[];}
    arruma(w.room);solta(w);for(const e of w.enemies){e.aneis=null;if(D.blockedLocal(w.room,e.x,e.y,6,false)){const p=livrePerto(w,e.x,e.y,8);if(p)Object.assign(e,p);}}
    ev(w,'tempoTroca',{antes:N.tempo==='antes'});if(N.livre&&!livre)ev(w,'seloBloco');
  }
  function ontem(w,dt){
    const N=w.room.neve;if(!N.tempos)return;const m=V.golpe(w,doTipo(w.room,'hallSinoTempo'),14);if(m){m.p.soou=w.time;troca(w);}
    portinha(w,dt);
  }
  function target(w){
    const N=w.room.neve,h=w.hero;if(N?.horas)return alvoHoras(w);if(!N?.tempos)return null;const p=w.room.props.find(p=>p.kind==='hallAlavanca'),d=dist(p,h);if(d>34||S.zona(h.x,h.y)!=='cela')return null;
    const porta=w.room.props.find(p=>p.kind==='hallPortinha');if(porta.abre!==undefined)return null;
    return{d,text:'Puxar a alavanca',act(){p.puxou=w.time;if(N.tempo==='agora'){ev(w,'alavancaPresa');return true;}p.pos=1;porta.abre=0;ev(w,'alavanca');ev(w,'gradeSobe');return true;}};
  }

  /* ---------- Livraria das Duas Horas ---------- */
  // lamp: onde está a lamparina (na mão, no chão ou num suporte) e o meio do círculo de antigamente.
  const lampada=(N,s)=>{N.lamp={s,mao:false,x:S.SUPORTES[s][0],y:S.SUPORTES[s][1]};};
  function derruba(w){const L=w.room.neve?.lamp;if(!L?.mao)return;L.mao=false;L.s=-1;L.x=w.hero.x;L.y=w.hero.y;L.caiu=w.time;ev(w,'lampadaCai');}
  function alvoHoras(w){
    const N=w.room.neve,h=w.hero,L=N.lamp,O=[];
    const p=w.room.props.find(p=>p.kind==='hallAlavanca'),porta=w.room.props.find(p=>p.kind==='hallPortinha');
    if(!p.broken&&porta.abre===undefined)O.push({d:dist(p,h),text:'Puxar a alavanca',act(){p.puxou=w.time;p.pos=1;porta.abre=0;ev(w,'alavanca');ev(w,'gradeSobe');return true;}});
    if(L.mao)S.SUPORTES.forEach(([x,y],s)=>O.push({d:Math.hypot(x-h.x,y-h.y),text:'Deixar a lamparina',act(){lampada(N,s);ev(w,'chamaDeixa');return true;}}));
    else O.push({d:dist(L,h),text:'Levar a lamparina',act(){L.mao=true;L.s=-1;ev(w,'chamaPega');return true;}});
    return O.filter(q=>q.d<36).sort((a,b)=>a.d-b.d)[0]||null;
  }
  function horas(w,dt){
    const N=w.room.neve;if(!N.horas)return;const L=N.lamp,h=w.hero;if(L.mao){L.x=h.x;L.y=h.y;}
    let mudou=false;for(const p of w.room.props){if(!p.era)continue;const tem=(Math.hypot(p.x-L.x,p.y-L.y)<S.LUZ)===(p.era==='antes');if(p.broken===tem){p.broken=!tem;p.virou=w.time;mudou=true;}p.ap=clamp((p.ap||0)+(tem?dt:-dt)/.28);}
    if(mudou){ev(w,'horaVira');solta(w,S.cela);C.freeHero(w);for(const e of w.enemies)if(e.dying<0&&e.type!=='coruja'&&D.blockedLocal(w.room,e.x,e.y,6,false)){const p=livrePerto(w,e.x,e.y,8);if(p)Object.assign(e,p);}}
    portinha(w,dt);
  }
  function portinha(w,dt){for(const q of w.room.props)if(q.kind==='hallAlavanca')q.k=q.pos||q.puxou!==undefined&&w.time-q.puxou<.18?1:0;
    const p=w.room.props.find(p=>p.kind==='hallPortinha');if(p&&p.abre!==undefined&&!p.broken){p.abre=Math.min(1,p.abre+dt/.9);if(p.abre>=1){p.broken=true;malha(w.room);}}}

  /* ---------- Corredor da Procissão ---------- */
  const PASSA=.95,PAUSA=1.1;
  const abrigo=(N,x,y)=>S.ILHAS.findIndex(([a,b,r])=>Math.hypot(x-a,y-b)<r),vaga=(N,x,y)=>S.VOLTAS.findIndex((L,j)=>L.vagas.some(i=>{const [a,b]=S.lugar(L,i,N.rel[j]);return Math.hypot(x-a,y-b)<S.COBRE;}));
  function procissao(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.procissao||h.state==='dead')return;
    N.sino-=dt;if(N.sino<=0&&N.pausa===undefined){N.pausa=PAUSA;ev(w,'procissaoSino');}
    if(N.pausa!==undefined){N.pausa-=dt;if(N.pausa<=0){N.pausa=undefined;N.sent=-N.sent;N.sino=8+(N.giros=(N.giros||0)+1)*3.7%6;}}
    else S.VOLTAS.forEach((L,j)=>{N.rel[j]+=L.v*N.sent*(j===1?-1:1)*dt;});
    for(const p of doTipo(w.room,'hallMonge')){const [x,y,dx,dy]=S.lugar(S.VOLTAS[p.volta],p.i,N.rel[p.volta]),s=N.sent*(p.volta===1?-1:1);p.x=x;p.y=y;p.dx=dx*s;p.dy=dy*s;}
    const i=abrigo(N,h.x,h.y);N.vaga=vaga(N,h.x,h.y);if(i>=0){if(i!==N.ilha){N.ilha=i;N.ilhaAt=w.time;}if(i===2&&!N.chegou){N.chegou=true;ev(w,'seloBloco');if(D.neighbor(w.floor,w.room,'n'))delete w.room.exitLocks.n;}}
    if(i>=0||N.vaga>=0){N.frio=Math.max(0,N.frio-dt*3);N.tremeu=false;}
    else{N.frio=Math.min(1,N.frio+dt/PASSA);if(N.frio>.35&&!N.tremeu){N.tremeu=true;ev(w,'procissaoFrio');}}
    if(N.frio>=1){const [x,y]=S.ILHAS[N.ilha];N.levou={x:h.x,y:h.y,at:w.time};h.x=x;h.y=y;N.frio=0;if(h.state!=='dead'){h.state='move';h.t=0;}C.freeHero(w);C.hurtHero(w,12,h.x,h.y+1,null);ev(w,'procissaoLeva');}
  }

  /* ---------- Campanário do Grande Silêncio ---------- */
  const BARULHO=['attack','roll','skill','special','jump'],Q=S.QUEDA;
  // Onde o som sai: junto de uma trompa, na outra boca dela; longe delas, onde foi feito.
  function eco(N,x,y){const i=S.TROMPAS.findIndex(({p:[a,b]})=>Math.hypot(x-a,y-b)<Q.ouve);if(i<0)return[x,y,-1];const L=S.TROMPAS[i].para,n=L[N.boca%L.length];return n<0?[x,y,-1]:[...S.SELOS[n],i];}
  const abafado=(w,N)=>N.dobrou!==undefined&&w.time-N.dobrou<Q.abafa;
  function campanario(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.torre)return;const P=w.room.props,cai=P.find(p=>p.kind==='hallSinoCai'),porta=P.find(p=>p.kind==='hallPortao');
    N.sino-=dt;if(N.sino<=0){N.sino=Q.dobre;N.dobrou=w.time;N.boca++;ev(w,'dobreMor');}
    if(h.x>Q.muro+12&&!N.passou){N.passou=true;} // quem já está do outro lado nunca fica sem volta
    if(N.passou){if(!porta.broken){porta.abre=Math.min(1,(porta.abre||0)+dt/1.5);if(porta.abre>=1){porta.broken=true;malha(w.room);}}}
    else for(const s of N.selos)if(s.t>0){s.t-=dt;if(s.t<=0){s.quebra=0;s.voltou=w.time;ev(w,'seloVolta');}}
    // Passos de corrida só contam depois de um instante; espada, rolamento e técnica contam na hora.
    const forte=BARULHO.includes(h.state),corre=h.state==='move'&&h.running&&h.moving;N.passo=corre?N.passo+dt:0;N.espera-=dt;
    if((forte||N.passo>.32)&&!N.queda&&N.espera<=0&&!abafado(w,N)&&h.x<Q.muro){const [x,y,trompa]=eco(N,h.x,h.y);N.queda={x,y,t:0};N.ouviu={x:h.x,y:h.y,at:w.time,trompa};ev(w,'sinoSolta');}
    const q=N.queda;if(!q)return;q.t+=dt;if(q.t<Q.cai)return;
    N.queda=null;N.espera=Q.pausa;let ficou=true;cai.x=q.x;cai.y=q.y;cai.caiu=w.time;
    if(dist(q,h)<Q.raio&&(h.lift||0)<20)C.hurtHero(w,26,q.x,q.y+(h.y===q.y?1:0),null);
    for(const e of w.enemies)if(e.dying<0&&e.type!=='monge'&&!e.lift&&dist(q,e)<Q.raio+8){ficou=false;C.damageEnemy(w,e,70,120,{x:(e.x-q.x)/30||0,y:(e.y-q.y)/30||1},{hitstop:0,ambient:true});}
    N.selos.forEach((s,i)=>{const [x,y]=S.SELOS[i];if(Math.hypot(x-q.x,y-q.y)>=Q.quebra)return;ficou=false;if(s.t>0||N.passou)return;s.t=Q.volta;s.quebra=w.time;ev(w,'seloParte');});
    if(!N.passou&&N.selos.every(s=>s.t>0)){N.passou=true;ev(w,'seloBloco');ev(w,'gradeSobe');}
    ficou=ficou&&w.enemies.filter(e=>e.type==='badalo'&&e.dying<0).length<2&&!D.blockedLocal(w.room,q.x,q.y,9,false);cai.vive=ficou;ev(w,'sinoDespenca',{vive:ficou});w.fx.push({kind:'dust',x:q.x,y:q.y,t:0});
    if(ficou){const e=k.brota(w,'badalo',[q.x,q.y]);if(e){e.awake=true;e.state='levanta';e.t=-.45;}}
  }

  function enter(w){const N=w.room?.neve;if(!N||w.room.theme!=='abbey')return;
    if(N.irmaos&&N.toque<S.TOQUES.length)Object.assign(N,novoToque());
    if(N.tempos){N.tropa=[];if(N.tempo==='antes'){N.tropa=w.enemies.filter(e=>e.dying<0);w.enemies=[];}arruma(w.room);solta(w);}
    if(N.torre){N.queda=null;N.espera=1.5;N.passo=0;}
    if(N.horas){lampada(N,0);horas(w,0);}
    if(N.procissao){N.frio=0;N.ilha=w.hero.y<130?2:0;}
    if(N.sombra)for(const p of doTipo(w.room,'hallPenitente'))if(p.vai){[p.x,p.y]=p.vai.para;p.vai=null;malha(w.room);}
  }
  function update(w,dt,k){penitentes(w,dt,k);irmaos(w,dt,k);ontem(w,dt);procissao(w,dt,k);horas(w,dt);campanario(w,dt,k);}
  function luzes(w){ // o lugar vago de cada fila é a única luz quente do corredor; os olhos abertos alumiam o próprio chão
    const N=w.room.neve,O=[];if(N.procissao)S.VOLTAS.forEach((L,j)=>L.vagas.forEach(i=>{const [x,y]=S.lugar(L,i,N.rel[j]);O.push({x,y,z:10,radius:66,color:[255,196,112],soft:true});}));
    if(N.lamp)O.push({x:N.lamp.x,y:N.lamp.y,z:24,radius:S.LUZ*(N.lamp.mao?1.7:2.1),color:N.lamp.mao?[214,146,84]:[255,186,104],soft:true});
    if(N.sombra)N.olhos.forEach((o,i)=>{if(o.s<.9)O.push({x:S.SOMBRA.olhos[i][0],y:S.SOMBRA.olhos[i][1],z:4,radius:58,color:[96,176,220],soft:true});});
    return O;
  }
  const api={dados,claro,clara,luzes,setup,enter,update,target,eco,troca,fonte,abrigo,vaga,PASSA};
  root.AuroraAbbeyRules=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

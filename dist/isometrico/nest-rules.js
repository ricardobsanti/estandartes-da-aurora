/* Regras do Ninho da Aranha-Cristal (nest-room.js) e a Fiandeira, que mora nele: um carretel com cabeça de dedal. Ela laça a Aurora de longe,
 * puxa-a para perto e fecha a tesoura. O laço se parte se a Aurora rolar, se algo ficar no meio ou se a Fiandeira levar um golpe. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const S=root.AuroraNestRoom||require('./nest-room.js'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e});

  /* ---------- Fiandeira ---------- */
  const dados={fiandeira:{label:'Fiandeiras',hp:122,radius:9,speed:66,sight:350,attackRange:46,windup:.46,lunge:.22,lungeSpeed:215,recover:.72,damage:21,contactRadius:12,knockResist:.2,impactZ:24,material:'stone',
    laco:{perto:66,longe:176,joga:.55,vel:380,puxa:185,dura:1.05,espera:3.2,dano:.35}}};
  Object.assign(T.enemies,dados);
  const vira=(w,e)=>{const x=w.hero.x-e.x,y=w.hero.y-e.y,m=Math.hypot(x,y)||1;e.dir={x:x/m,y:y/m};return m;};
  const rompe=(w,e,espera)=>{if(e.linha){e.rompeu={x:e.linha.x,y:e.linha.y,at:w.time};ev(w,'fioParte');}e.linha=null;e.folego=espera;};
  C.registerEnemy('fiandeira',{
    spawn(e){e.folego=.8;},
    update(w,e,c,dt){
      const x=e.x,y=e.y,h=w.hero,L=c.laco;e.folego-=dt;
      if(e.state==='joga'){
        const d=e.t<L.joga*.6?vira(w,e):Math.hypot(h.x-e.x,h.y-e.y);
        if(e.t>=L.joga&&!e.linha){e.linha={x:e.x,y:e.y,dx:e.dir.x,dy:e.dir.y,s:0};ev(w,'fioLanca');}
        const l=e.linha;if(l){const m=L.vel*dt;l.x+=l.dx*m;l.y+=l.dy*m;l.s+=m;
          if((h.lift||0)<14&&h.state!=='dead'&&Math.hypot(h.x-l.x,h.y-l.y)<9+T.hero.radius){const r=C.hurtHero(w,Math.round(c.damage*L.dano),e.x,e.y,e);if(r===true){e.state='puxa';e.t=0;l.x=h.x;l.y=h.y;ev(w,'fioPrende');}else if(r==='parried')rompe(w,e,L.espera);else if(l.s>d+30){rompe(w,e,L.espera);e.state='recover';e.t=0;}}
          else if(l.s>L.longe+24||D.solidAt(w.room,l.x,l.y,2)){rompe(w,e,L.espera);e.state='recover';e.t=0;}}}
      else if(e.state==='puxa'){
        const d=vira(w,e),l=e.linha;if(!l||h.state==='roll'||h.state==='dead'||e.t>L.dura||!D.lineFree(w.room,e,h)){rompe(w,e,L.espera);e.state='recover';e.t=0;}
        else{const k=Math.min(d-24,L.puxa*dt*clamp(e.t/.18));if(k>0){const p=D.sweep(w.room,h.x,h.y,-e.dir.x*k,-e.dir.y*k,T.hero.radius,true);h.x=p.x;h.y=p.y;}l.x=h.x;l.y=h.y;
          if(d<32){e.linha=null;e.folego=L.espera;e.state='windup';e.t=c.windup*.35;}}}
      else{
        const d=Math.hypot(h.x-e.x,h.y-e.y);
        if(e.state==='chase'&&e.folego<=0&&e.t>.2&&d>L.perto&&d<L.longe&&D.lineFree(w.room,e,h)){vira(w,e);e.state='joga';e.t=0;e.linha=null;ev(w,'fioGira');}
        else C.updateEco(w,e,c,dt);
      }
      const m=Math.hypot(e.x-x,e.y-y);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){if(e.hp-amount<=0)rompe(w,e,9);return amount;},
    hurt(w,e){rompe(w,e,Math.max(e.folego,1.2));e.state='stagger';e.t=0;},
    parried(w,e,away){rompe(w,e,2);e.state='stagger';e.t=-.6;e.vx=-away.x*140;e.vy=-away.y*140;}
  });
  Items.TABLES.fiandeira=[['coin',1,4,12],['ore',.4],['ember',.2],['tonic',.08]];Items.TABLES.aranha=[['coin',12,20,1]];

  /* ---------- Os oito fios ---------- */
  const novo=()=>S.FIOS.map(()=>({v:1,at:-9}));
  const vivos=N=>N.fios.flatMap((f,i)=>f.v?[i]:[]);
  function setup(room){
    if(!room.neve.ninho)return;room.neve.fios=novo();room.neve.laje=0;room.neve.versao=0;
    const v=room.props.find(p=>p.vao);if(v)v.movel='alto';
  }
  function enter(w){const N=w.room.neve;if(N.ninho&&!N.ponte&&vivos(N).length<S.FIOS.length)tece(w,true);}
  function tece(w,quieto){const N=w.room.neve;N.fios=novo();N.versao++;N.teceAt=w.time;if(!quieto)N.susto=w.time;}
  function corta(w,n){ // n: estaca golpeada
    const N=w.room.neve,i=S.FIOS.findIndex(f=>f.includes(n));if(N.ponte||i<0||!N.fios[i].v)return null;
    const p=w.room.props.find(q=>q.n===n&&q.kind==='hallAgulhaOsso');p.bateu=w.time;
    if(S.tampado(vivos(N),i)){N.errou={i,at:w.time};N.volta=.5;ev(w,'fioErra');return false;}
    N.fios[i]={v:0,at:w.time,de:n};N.versao++;ev(w,'fioCorta',{n:S.FIOS.length-vivos(N).length});return true;
  }
  function update(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.ninho)return;
    // Ninguém fica no vazio: um golpe ou o laço que a empurrem para lá a deixam na beira.
    const A=S.ABISMO,passa=N.ponte&&h.y>S.PONTE[1]-2&&h.y<S.PONTE[3]+2;if(h.x>A[0]+2&&h.x<A[2]-2&&!passa&&!(h.lift>4)&&h.state!=='jump')h.x=h.x<(A[0]+A[2])/2?A[0]-10:A[2]+10;
    if(N.ponte)return;
    if(N.volta>0){N.volta-=dt;if(N.volta<=0){tece(w);const n=w.enemies.filter(e=>e.dying<0&&e.type==='fiandeira').length;
      if(n<3&&k?.brota){const O=[[180,220],[420,220],[180,450],[420,450],[300,336]].filter(([x,y])=>!D.blockedLocal(w.room,x,y,9,false)).sort((a,b)=>Math.hypot(b[0]-h.x,b[1]-h.y)-Math.hypot(a[0]-h.x,a[1]-h.y));const e=k.brota(w,'fiandeira',O[1]||O[0]);e.awake=true;}}}
    else{const m=k?.golpe?.(w,w.room.props.filter(p=>p.kind==='hallAgulhaOsso'&&N.fios[S.FIOS.findIndex(f=>f.includes(p.n))]?.v),14);if(m)corta(w,m.p.n);}
    // A laje desce um pouco a cada fio; sem nenhum, cai e encaixa.
    const falta=vivos(N).length,quer=falta?(S.FIOS.length-falta)/S.FIOS.length*.72:1;
    if(N.laje<quer){N.queda=falta?0:(N.queda||0)+dt*5;N.laje=Math.min(quer,N.laje+dt*(falta?.32:.4+N.queda));}else if(N.laje>quer)N.laje=Math.max(quer,N.laje-dt*.6);
    if(!falta&&N.laje>=1){N.ponte=true;N.ponteAt=w.time;const v=w.room.props.find(p=>p.vao);v.broken=true;ev(w,'lajeEncaixa');}
  }
  const api={dados,setup,enter,update,corta,vivos,tece};
  root.AuroraNestRules=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

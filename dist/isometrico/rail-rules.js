/* Regras de três salas das minas (mine-rooms.js): a Galeria dos Trilhos, a Câmara dos Ecos e o Salão dos Reflexos. mine-rules.js chama estas funções.
 *  - trilhos: um golpe empurra o vagonete até a próxima parada; as alavancas mudam os desvios. Onde já há um, o outro bate e volta. A chama só
 *    atravessa a água dentro do vagonete coberto, e os dois canos que jorram sobre a saída só se fecham com pedra sobre as duas placas;
 *  - ecos: a pedra canta, os cristais respondem de trás para a frente. Cada erro derruba Sincelos do teto.
 *  - reflexos: a imagem repete cada passo ao contrário, para nas pedras do lado dela e se desfaz perto das velas. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e});
  const carros=room=>room.props.filter(p=>p.kind==='hallCarro'),chama=room=>carros(room).find(p=>p.leva==='chama');
  // Um golpe da Aurora acerta uma só coisa de cada vez: a mais próxima à frente dela.
  function golpe(w,lista,folga){
    const h=w.hero,s=h.attackStep,N=w.room.neve;if(h.state!=='attack'||!s||h.t<s.windup||h.t>s.windup+s.active){N.batido=false;return null;}
    if(N.batido)return null;let m=null;
    for(const p of lista){const x=p.x-h.x,y=p.y-h.y,d=Math.hypot(x,y);if(d>s.reach+folga||(x*h.attackDir.x+y*h.attackDir.y)/(d||1)<.4)continue;if(!m||d<m.d)m={p,d,x,y};}
    if(m)N.batido=true;return m;
  }

  /* ---------- Trilhos ---------- */
  const pontos=(V,r)=>[V.paradas[r.de],...(r.por||[]),V.paradas[r.para]];
  function rota(room,em,lado){ // lado 1: para o leste; -1: para o oeste
    const N=room.neve,V=N.via,L=V.ramos.filter(r=>lado>0?r.de===em:r.para===em);if(!L.length)return null;
    const r=L.length>1?L.find(q=>N.chaves[q.chave]===q.pos):L[0],p=pontos(V,r);return{r,pts:lado>0?p:p.slice().reverse(),para:lado>0?r.para:r.de};
  }
  const compr=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
  function ponto(p,s){for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(s<=l||i===p.length-1){const u=clamp(s/l);return[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u];}s-=l;}}
  function empurra(w,c,lado){
    const N=w.room.neve,q=rota(w.room,c.em,lado);if(!q||c.vai||carros(w.room).some(o=>o.vai)){if(!c.vai){c.treme=w.time;ev(w,'blocoPara',{leve:true});}return false;}
    const cheio=carros(w.room).some(o=>o!==c&&o.em===q.para),total=compr(q.pts);
    if(N.chaves[q.r.chave]!==q.r.pos){N.chaves[q.r.chave]=q.r.pos;ev(w,'alavanca');} // quem vem do ramal empurra a agulha com as rodas
    c.vai={...q,total,ate:cheio?total-42:total,s:0,v:60,volta:false,cheio,feridos:new Set()};ev(w,'vagoneteRola');return true;
  }
  function rolam(w,dt){
    const N=w.room.neve,h=w.hero;
    for(const c of carros(w.room)){const g=c.vai;if(!g)continue;const x=c.x,y=c.y;
      g.v=g.volta?Math.max(70,g.v-60*dt):Math.min(270,g.v+330*dt);g.s+=(g.volta?-1:1)*g.v*dt;let fim=false;
      if(!g.volta&&g.s>=g.ate){g.s=g.ate;if(g.cheio){g.volta=true;g.v=170;ev(w,'vagoneteBate');for(const o of carros(w.room))if(o.em===g.para)o.treme=w.time;}else{c.em=g.para;fim=true;}}
      if(g.volta&&g.s<=0){g.s=0;fim=true;}
      [c.x,c.y]=ponto(g.pts,g.s);const dx=c.x-x,dy=c.y-y,m=Math.hypot(dx,dy)||1;c.dir=[dx/m,dy/m];
      for(const e of w.enemies)if(e.dying<0&&(e.lift||0)<16&&!g.feridos.has(e)&&Math.abs(e.x-c.x)<27&&Math.abs(e.y-c.y)<23){g.feridos.add(e);C.damageEnemy(w,e,58,210,{x:dx/m,y:dy/m},{hitstop:0,ambient:true});}
      if(Math.abs(h.x-c.x)<25&&Math.abs(h.y-c.y)<20&&(h.x-c.x)*dx+(h.y-c.y)*dy>0&&(h.lift||0)<12){const p=D.sweep({...w.room,props:w.room.props.filter(q=>q!==c)},h.x,h.y,dy?-dy/m*4+dx:dx,dx?dx/m*4*(h.y<c.y?-1:1)+dy:dy,T.hero.radius,false);h.x=p.x;h.y=p.y;if(!g.feridos.has(h)){g.feridos.add(h);C.hurtHero(w,18,c.x,c.y,null);}}
      if(fim){[c.x,c.y]=N.via.paradas[c.em];c.vai=null;c.movel=c.em+(N.mexeu=(N.mexeu||0)+1);c.parou=w.time;ev(w,'blocoPara');if(D.blockedLocal(w.room,h.x,h.y,T.hero.radius,true))C.freeHero(w);}
    }
  }
  const pesado=(room,em)=>carros(room).some(c=>c.leva==='pedra'&&c.em===em&&!c.vai);
  function trilhos(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.via)return;
    const m=golpe(w,carros(w.room).filter(c=>!c.vai),24);if(m&&Math.abs(m.x)>4)empurra(w,m.p,Math.sign(m.x));
    rolam(w,dt);
    for(const p of w.room.props)if(p.kind==='hallAlavanca'){const q=N.chaves[p.chave];p.k=q?Math.min(1,(p.k||0)+dt*7):Math.max(0,(p.k||0)-dt*7);}
    if(k.levando(w)&&Math.abs(h.x-N.via.agua)<13){const p=h.chama.casa;if(p.kind==='hallCarro')p.lit=true;else k.devolve(p);p.litAt=w.time;h.chama=null;w.fx.push({kind:'puff',x:h.x,y:h.y-24,t:0});ev(w,'chamaVento');}
    N.canos=N.via.pesos.map((q,i)=>{const on=pesado(w.room,q),a=N.canos?.[i]??1;if(on&&!N.pisou?.[q])ev(w,'lajeDesce');else if(!on&&N.pisou?.[q])ev(w,'lajeSobe');(N.pisou||(N.pisou={}))[q]=on;return on?Math.max(0,a-dt*1.3):Math.min(1,a+dt*2);});
    const p=w.room.props.find(p=>p.kind==='hallCortina');if(!p||p.broken)return;
    const fogo=w.room.props.some(q=>q.kind==='hallBraseiro'&&q.fogo===p.fogo&&q.lit),seco=N.canos.every(v=>v<=0);
    if(fogo&&seco){if(!p.derrete)ev(w,'neveDerrete');p.derrete=Math.min(1,(p.derrete||0)+dt/2.6);if(p.derrete>=1)k.abre(w,p);}else if(p.derrete)p.derrete=Math.max(0,p.derrete-dt/3);
  }

  /* ---------- Ecos ---------- */
  const sinos=room=>room.props.filter(p=>p.kind==='hallSino');
  function soa(w,n,eco){const p=sinos(w.room).find(q=>q.n===n);p.soou=w.time;p.eco=!!eco;ev(w,'ecoNota',{n,eco:!!eco});}
  function canta(w,espera=.35){const N=w.room.neve;N.canto={i:0,t:-espera};N.resposta=[];}
  function toca(w,n){
    const N=w.room.neve;if(N.canto||N.frase>=N.frases.length)return false;soa(w,n);const F=N.frases[N.frase],i=N.resposta.length;
    if(F[F.length-1-i]===n){N.resposta.push(n);if(N.resposta.length===F.length){N.frase++;N.acertouAt=w.time;ev(w,'seloBloco');if(N.frase<N.frases.length)canta(w,1.5);}return true;}
    N.errouAt=w.time;N.resposta=[];N.castigo=.55;ev(w,'ecoErra');return false;
  }
  function ecos(w,dt,k){
    const N=w.room.neve,h=w.hero;if(!N.sinos)return;const pedra=w.room.props.find(p=>p.kind==='hallOuvido');
    const m=golpe(w,[...sinos(w.room),pedra],16);if(m){if(m.p===pedra){if(!N.canto&&N.frase<N.frases.length){pedra.soou=w.time;canta(w);}}else toca(w,m.p.n);}
    if(N.canto){const c=N.canto,F=N.frases[N.frase];c.t+=dt;if(c.t>=c.i*.62){if(c.i<F.length)soa(w,F[c.i++],true);else N.canto=null;}}
    if(N.castigo>0){N.castigo-=dt;if(N.castigo<=0){const vivos=w.enemies.filter(e=>e.dying<0).length;for(let i=vivos;i<Math.min(4,vivos+2);i++){const a=i*2.1,e=k.brota(w,'sincelo',[clamp(h.x+Math.cos(a)*46,70,530),clamp(h.y+Math.sin(a)*46,100,430)]);e.awake=true;}}}
    const g=w.room.props.find(p=>p.kind==='hallGrade');
    if(g&&!g.broken&&N.frase>=N.frases.length){g.h=[Math.min(1,(g.h?.[0]||0)+dt/1.6)];if(!g.subiu){g.subiu=true;ev(w,'gradeSobe');}if(g.h[0]>=1)k.abre(w,g);}
  }

  /* ---------- Reflexos ---------- */
  const dentro=(E,x,y,ox)=>x>=ox&&x<=ox+E.c*E.w&&y>=E.y&&y<=E.y+E.c*E.h,oxR=E=>2*E.eixo-E.x-E.c*E.w;
  // A imagem ocupa um disco de raio 6 no campo dela; '#' a detém e '*' a desfaz.
  function toca2(E,x,y,c,r){const ox=oxR(E);for(const [a,b]of[[r,r],[r,-r],[-r,r],[-r,-r]]){const i=Math.floor((x+a-ox)/E.c),j=Math.floor((y+b-E.y)/E.c);if(i<0||j<0||i>=E.w||j>=E.h){if(c==='#')return true;}else if(E.outra[j][i]===c)return true;}return false;}
  function some(w,susto){const N=w.room.neve,p=w.room.props.find(p=>p.kind==='hallReflexo');if(N.imagem&&susto){N.sumiu={x:p.x,y:p.y,at:w.time};ev(w,'imagemSome');}N.imagem=null;p.x=p.y=-400;}
  function reflexos(w,dt,k){
    const N=w.room.neve,E=N.espelho,h=w.hero;if(!E)return;const p=w.room.props.find(p=>p.kind==='hallReflexo'),em=dentro(E,h.x,h.y,E.x)&&h.state!=='dead';
    if(!em){if(N.imagem)some(w);N.veto=false;N.junto=0;}
    else if(!N.imagem){const x=2*E.eixo-h.x,y=h.y;if(!N.veto){if(toca2(E,x,y,'#',5)||toca2(E,x,y,'*',0))N.veto=true;else{N.imagem={x,y,desde:w.time,px:h.x,py:h.y};ev(w,'imagemSurge');}}}
    const m=N.imagem;
    if(m){let dx=-(h.x-m.px),dy=h.y-m.py;m.px=h.x;m.py=h.y;const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));dx/=n;dy/=n;
      for(let i=0;i<n;i++){if(!toca2(E,m.x+dx,m.y,'#',5.5))m.x+=dx;if(!toca2(E,m.x,m.y+dy,'#',5.5))m.y+=dy;}
      p.x=m.x;p.y=m.y;if(toca2(E,m.x,m.y,'*',1)){some(w,true);N.veto=true;}}
    if(N.par<E.pares.length){const [a,b]=E.pares[N.par],A=N.casaE(a),B=N.casaE(b,true),ela=em&&Math.hypot(h.x-A[0],h.y-A[1])<14,outra=!!N.imagem&&Math.hypot(N.imagem.x-B[0],N.imagem.y-B[1])<14;
      if(ela&&!N.ela||outra&&!N.outra)ev(w,'placaPisa',{n:N.par*3+(outra?2:0)});N.ela=ela;N.outra=outra;N.junto=ela&&outra?(N.junto||0)+dt:0;
      if(N.junto>.3){N.par++;N.junto=0;N.parAt=w.time;ev(w,'seloBloco');if(N.par<E.pares.length)k.brota(w,'sincelo',[E.eixo-10,E.y+60+N.par*40]);}}
    const g=w.room.props.find(p=>p.kind==='hallCortina');if(g&&!g.broken&&N.par>=E.pares.length){if(!g.derrete)ev(w,'neveDerrete');g.derrete=Math.min(1,(g.derrete||0)+dt/2);if(g.derrete>=1)k.abre(w,g);}
  }

  function setup(room){if(room.neve.espelho)Object.assign(room.neve,{par:0,imagem:null,casaE:(root.AuroraMineRooms||require('./mine-rooms.js')).casaE});const N=room.neve;if(N.via)Object.assign(N,{chaves:N.via.chaves.map(()=>0),canos:[1,1]});if(N.sinos)Object.assign(N,{frase:0,resposta:[]});}
  function enter(w){const N=w.room.neve;if(N.espelho)some(w);if(N.sinos){N.canto=null;N.resposta=[];N.castigo=0;}}
  function target(w,k){
    const h=w.hero,N=w.room.neve;if(!N.via)return null;let q=null;const vale=(d,o)=>{if(d<38&&(!q||d<q.d))q={...o,d};};
    for(const p of w.room.props)if(p.kind==='hallAlavanca')vale(Math.hypot(p.x-h.x,p.y-h.y),{text:'Mudar o trilho',act(){N.chaves[p.chave]^=1;ev(w,'alavanca');return true;}});
    const c=chama(w.room);if(c&&!c.vai){const d=Math.hypot(c.x-h.x,c.y-h.y)-8;
      if(k.levando(w)&&!c.lit)vale(d,{text:'Deixar a chama',act(){c.lit=true;c.litAt=w.time;h.chama=null;ev(w,'chamaDeixa');return true;}});
      else if(!k.levando(w)&&c.lit)vale(d,{text:'Levar a chama',act(){c.lit=false;h.chama={room:w.room,casa:c};ev(w,'chamaPega');return true;}});}
    return q;
  }
  function update(w,dt,k){trilhos(w,dt,k);ecos(w,dt,k);reflexos(w,dt,k);}
  const api={setup,enter,update,target,empurra,rota,toca,canta,carros,sinos,ponto,pontos,pesado,golpe};
  root.AuroraRailRules=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Regras dos enigmas da encosta (slope-rooms.js): riachos que correm com fogo e gelam sem ele, cortinas de gelo, rajadas que apagam a chama,
 * blocos que deslizam, lampiões na mesma corda, o frio e as rodas da mina. chapter-mountain.js chama estas funções a cada quadro. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js');
  const S=root.AuroraSlopeRooms||require('./slope-rooms.js'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const fogos=room=>room.props.filter(p=>p.kind==='hallBraseiro'),aceso=(room,id)=>!!fogos(room).find(p=>p.fogo===id)?.lit;
  const ev=(w,type,e={})=>w.events.push({type,...e});

  function setup(room){
    const N=room.neve;N.agua={};room.vazio=(x,y,r)=>S.vazio(room,x,y,r);
    for(const q of N.rios||[]){const on=aceso(room,q.fogo);N.agua[q.id]={q:on?1:0,f:on?1:0};
      // Muda de estado junto com a água: avisa a malha de caminhos (dungeon.js) que ela precisa ser refeita.
      room.props.push(D.piece('hallMargem',-400,-400,{rio:q.id,r:0,blockers:[],height:0,broken:!on}));}
    for(const p of room.props)if(p.tranca)(room.exitLocks||(room.exitLocks={}))[p.tranca]=true;
    if(N.vento)N.vento={...N.vento,t:0,fase:'calma',f:0};
    if(N.rodas)N.rodas=N.rodas.map((r,i)=>({...r,a:0,v:0,k:i*.35}));
    if(N.lago)for(const p of room.props)if(p.kind==='hallBloco')p.casa=[...p.casa];
    if(N.lampioes)for(const p of room.props)if(p.kind==='hallLampiaoNeve')p.inicio=!!p.lit;
    return room;
  }

  /* ---------- Água, cortinas e rodas ---------- */
  function agua(w,dt){
    const room=w.room,N=room.neve;
    for(const q of N.rios||[]){const s=N.agua[q.id],on=aceso(room,q.fogo),antes=S.corre(room,q);
      if(on){s.q=Math.min(1,s.q+dt*2.2);s.f=Math.min(1,s.f+dt*.9);}else{s.q=Math.max(0,s.q-dt*2);if(!s.q)s.f=0;}
      const agora=S.corre(room,q);if(antes!==agora){ev(w,agora?'neveAgua':'neveCongela');const m=room.props.find(p=>p.rio===q.id);if(m)m.broken=!agora;if(agora)margem(w,q);}}
  }
  // Quem está sobre o gelo quando ele cede volta para a margem mais próxima.
  function margem(w,q){
    for(const a of [w.hero,...w.enemies.filter(e=>e.dying<0)]){if(S.dist(q.L,a.x,a.y)>q.larg/2+8)continue;
      let best=null;for(let i=0;i<24;i++)for(const r of [22,30,40]){const t=i/24*Math.PI*2,x=a.x+Math.cos(t)*r,y=a.y+Math.sin(t)*r;if(!D.blockedLocal(w.room,x,y,a===w.hero?T.hero.radius:9,false)&&(!best||r<best.r))best={x,y,r};}
      if(best){a.x=best.x;a.y=best.y;w.fx.push({kind:'puff',x:a.x,y:a.y-6,t:0});}}
  }
  function abre(w,p){p.broken=true;if(D.neighbor(w.floor,w.room,p.tranca))delete w.room.exitLocks[p.tranca]; // sem sala do outro lado, ninguém passa
    ev(w,'trancaAbre',{grade:p.kind==='hallGrade'});}
  function cortinas(w,dt){
    for(const p of w.room.props){if(p.broken||p.kind!=='hallCortina')continue;
      const quente=p.fogo?aceso(w.room,p.fogo):p.lampioes&&w.room.props.every(q=>q.kind!=='hallLampiaoNeve'||q.lit);
      if(quente){if(!p.derrete)ev(w,'neveDerrete');p.derrete=Math.min(1,(p.derrete||0)+dt/2.6);if(p.derrete>=1)abre(w,p);}
      else if(p.derrete)p.derrete=Math.max(0,p.derrete-dt/3);}
  }
  function casulos(w,dt){
    const c=w.room.props.find(p=>p.kind==='hallCasulo');
    if(c&&!c.broken&&aceso(w.room,'bau')){if(!c.derrete)ev(w,'neveDerrete');c.derrete=Math.min(1,(c.derrete||0)+dt/2.6);if(c.derrete>=1){c.broken=true;w.room.props.push(w.room.neve.bau);}}
  }
  // Cada roda ergue a sua grade e, na volta seguinte, a deixa cair. Paradas as duas no alto, a corrente trava e a passagem fica aberta.
  const altura=k=>{const u=((k%1)+1)%1;return u<.5?u*2:2-u*2;};
  function rodas(w,dt){
    const N=w.room.neve,g=w.room.props.find(p=>p.kind==='hallGrade'&&p.dupla);if(!g)return;
    const forca=clamp((N.agua.levada.q-.45)/.4)*(N.agua.levada.f>=.9?1:0);
    if(g.broken){for(const r of N.rodas){r.v+=(forca*2.2-r.v)*Math.min(1,dt*5);r.a+=r.v*dt;}return;}
    let gira=false;
    for(const r of N.rodas){r.v+=(forca-r.v)*Math.min(1,dt*9);if(r.v<.03&&!forca)r.v=0;r.k+=r.v*dt/r.passo;r.a+=r.v*dt*2.2;gira=gira||r.v>.05;}
    g.h=N.rodas.map(r=>altura(r.k));
    if(gira&&!N.girou)ev(w,'rodaGira');N.girou=gira;
    if(!gira&&!aceso(w.room,'nascente')&&N.rodas.every(r=>altura(r.k)>.66)){g.h=[1,1];abre(w,g);}
  }

  /* ---------- Vento ---------- */
  const abrigado=(w,a)=>w.room.props.some(p=>p.abrigo&&a.y>p.y-4&&a.y-p.y<64&&Math.abs(a.x-p.x)<p.r+7);
  function vento(w,dt,k){
    const V=w.room.neve.vento;if(!V)return;const h=w.hero;V.t+=dt;
    if(V.fase==='calma'&&V.t>=V.calma){V.fase='aviso';V.t=0;ev(w,'ventoAviso');}
    else if(V.fase==='aviso'&&V.t>=V.aviso){V.fase='sopro';V.t=0;ev(w,'ventoSopra');}
    else if(V.fase==='sopro'&&V.t>=V.sopro){V.fase='calma';V.t=0;}
    V.f=V.fase==='sopro'?clamp(V.t/.2)*clamp((V.sopro-V.t)/.35):0;if(!V.f)return;
    const empurra=(a,r,m)=>{const p=D.sweep(w.room,a.x,a.y,V.dir[0]*V.forca*V.f*m*dt,V.dir[1]*V.forca*V.f*m*dt,r,true);a.x=p.x;a.y=p.y;};
    h.abrigo=abrigado(w,h);
    if(!h.abrigo&&h.state!=='dead'){if((h.y<w.room.bounds.y1-26))empurra(h,T.hero.radius,1);if(V.f>.5&&k.levando(w)){const p=h.chama.casa;k.devolve(p);p.litAt=w.time;h.chama=null;w.fx.push({kind:'puff',x:h.x,y:h.y-24,t:0});ev(w,'chamaVento');}}
    for(const e of w.enemies)if(e.dying<0&&!e.miniboss&&e.state!=='toca'&&!abrigado(w,e))empurra(e,7,.45);
  }

  /* ---------- Blocos no lago ---------- */
  const blocos=room=>room.props.filter(p=>p.kind==='hallBloco');
  const livre=(room,i,j,b)=>{const N=room.neve,L=N.lago;return i>=0&&j>=0&&i<L.w&&j<L.h&&!N.pedras.some(q=>q[0]===i&&q[1]===j)&&!blocos(room).some(q=>q!==b&&q.casa[0]===i&&q.casa[1]===j);};
  function empurra(w,b,d){
    let [i,j]=b.casa;while(livre(w.room,i+d[0],j+d[1],b)){i+=d[0];j+=d[1];}
    if(i===b.casa[0]&&j===b.casa[1]){b.treme=w.time;ev(w,'blocoPara',{leve:true});return false;}
    b.casa=[i,j];b.vai={d,v:90,feridos:new Set()};ev(w,'blocoDesliza');return true;
  }
  function golpeia(w){
    const h=w.hero,s=h.attackStep,N=w.room.neve;if(h.state!=='attack'||!s||h.t<s.windup||h.t>s.windup+s.active){N.batido=false;return;}
    if(N.batido||N.resolvido)return;
    let melhor=null;for(const b of blocos(w.room)){if(b.vai)continue;const x=b.x-h.x,y=b.y-h.y,m=Math.hypot(x,y),ax=Math.abs(x)>=Math.abs(y);if(m>s.reach+22||Math.min(Math.abs(x),Math.abs(y))>19)continue;
      if((x*h.attackDir.x+y*h.attackDir.y)/(m||1)<.45)continue;if(!melhor||m<melhor.m)melhor={b,m,d:ax?[Math.sign(x),0]:[0,Math.sign(y)]};}
    if(melhor){N.batido=true;empurra(w,melhor.b,melhor.d);}
  }
  function deslizam(w,dt){
    const N=w.room.neve,h=w.hero;
    for(const b of blocos(w.room)){const g=b.vai;if(!g)continue;const [X,Y]=S.casa(b.casa),[dx,dy]=g.d;
      g.v=Math.min(300,g.v+520*dt);const falta=(X-b.x)*dx+(Y-b.y)*dy,anda=Math.min(falta,g.v*dt);b.x+=dx*anda;b.y+=dy*anda;
      for(const e of w.enemies)if(e.dying<0&&!g.feridos.has(e)&&Math.abs(e.x-b.x)<25&&Math.abs(e.y-b.y)<25){g.feridos.add(e);C.damageEnemy(w,e,46,190,{x:dx,y:dy},{hitstop:0,ambient:true});}
      if(Math.abs(h.x-b.x)<23&&Math.abs(h.y-b.y)<23&&(h.x-b.x)*dx+(h.y-b.y)*dy>0){const p=D.sweep({...w.room,props:w.room.props.filter(q=>q!==b)},h.x,h.y,dx*(24-Math.abs((h.x-b.x)*dx)),dy*(24-Math.abs((h.y-b.y)*dy)),T.hero.radius,false);h.x=p.x;h.y=p.y;
        if(!g.feridos.has(h)){g.feridos.add(h);C.hurtHero(w,18,b.x,b.y,null);}}
      if(falta-anda<.01){b.x=X;b.y=Y;b.vai=null;b.movel=b.casa.join('_');b.parou=w.time;w.fx.push({kind:'dust',x:X+dx*16,y:Y+dy*16,t:0});ev(w,'blocoPara');if(D.blockedLocal(w.room,h.x,h.y,T.hero.radius,true))C.freeHero(w);confere(w);}}
  }
  const cheio=(room,q)=>blocos(room).some(b=>!b.vai&&b.casa[0]===q[0]&&b.casa[1]===q[1]);
  function confere(w){
    const N=w.room.neve,n=N.selos.filter(q=>cheio(w.room,q)).length;if(n>(N.selados||0))ev(w,'seloBloco');N.selados=n;
    if(n===N.selos.length&&!N.resolvido){N.resolvido=true;N.resolvidoAt=w.time;}
  }
  function recoloca(w,room=w.room){
    const N=room.neve;if(N.resolvido)return false;blocos(room).forEach((b,i)=>{b.casa=[...N.blocos[i]];[b.x,b.y]=S.casa(b.casa);b.vai=null;b.movel=b.casa.join('_')+'r';b.parou=undefined;});N.selados=0;
    if(room===w.room){const h=w.hero;for(const b of blocos(room))w.fx.push({kind:'puff',x:b.x,y:b.y-10,t:0});if(D.blockedLocal(room,h.x,h.y,T.hero.radius,true))C.freeHero(w);}return true;
  }
  function lago(w,dt){
    const N=w.room.neve;if(!N.lago)return;golpeia(w);deslizam(w,dt);
    const g=w.room.props.find(p=>p.kind==='hallGrade');if(g&&!g.broken&&N.resolvido){g.h=[Math.min(1,(g.h?.[0]||0)+dt/1.6)];if(!g.subiu){g.subiu=true;ev(w,'gradeSobe');}if(g.h[0]>=1)abre(w,g);}
    for(const p of w.room.props)if(p.kind==='hallAlavanca')p.k=Math.max(0,(p.k||0)-dt*1.4);
  }

  /* ---------- Lampiões e frio ---------- */
  function balanca(w,p){
    const N=w.room.neve,L=w.room.props.filter(q=>q.kind==='hallLampiaoNeve');if(N.resolvido)return false;
    const muda=q=>{q.lit=!q.lit;q.litAt=w.time;q.balanco=w.time;};
    muda(p);for(const [a,b]of N.cordas){const o=a===p.n?b:b===p.n?a:-1;if(o>=0)muda(L.find(q=>q.n===o));}
    N.corda={n:p.n,at:w.time};ev(w,'lampiao',{lit:p.lit});if(L.every(q=>q.lit)){N.resolvido=true;ev(w,'seloBloco');}return true;
  }
  const calor=w=>{const h=w.hero;return w.room.props.some(p=>(p.kind==='hallLampiaoNeve'||p.kind==='hallBraseiro')&&p.lit&&Math.hypot(p.x-h.x,p.y-h.y)<92||p.kind==='hallPoste'&&Math.hypot(p.x-h.x,p.y-h.y)<74);};
  function frio(w,dt){
    const h=w.hero;if(!w.room.neve.frio){h.gelado=Math.max(0,(h.gelado||0)-dt*.8);return;}
    h.gelado=clamp((h.gelado||0)+(calor(w)?-dt*.75:dt/7));if(h.gelado>.35)h.slow=Math.min(h.slow??1,1-.42*clamp((h.gelado-.35)/.65));
  }

  function target(w){
    const h=w.hero,N=w.room.neve;let best=null,bd=36;
    for(const p of w.room.props)if(p.kind==='hallLampiaoNeve'||p.kind==='hallAlavanca'){const d=Math.hypot(p.x-h.x,p.y-h.y);if(d<bd){bd=d;best=p;}}
    if(!best||N.resolvido)return null;
    if(best.kind==='hallLampiaoNeve')return{text:'Balançar o lampião',act:()=>balanca(w,best)};
    return{text:'Puxar a alavanca',act(){best.k=1;ev(w,'alavanca');return recoloca(w);}};
  }
  function enter(w){const h=w.hero;h.gelado=0;h.abrigo=false;const N=w.room?.neve;if(N?.vento)Object.assign(N.vento,{t:0,fase:'calma',f:0});}
  function update(w,dt,k){agua(w,dt);vento(w,dt,k);cortinas(w,dt);casulos(w,dt);rodas(w,dt);lago(w,dt);frio(w,dt);}
  const api={setup,update,target,enter,empurra,recoloca,balanca,altura,abrigado,blocos,cheio};
  root.AuroraSlopeRules=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

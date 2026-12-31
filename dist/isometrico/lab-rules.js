/* Regras do Labirinto sem Luz (lab-room.js). Os quatro companheiros viajam juntos e a Aurora troca de elemento quando quer.
 *  - aplica(): o elemento em uso age no objeto mais próximo, pelo golpe da arma ou a pedido (F);
 *  - a sala lembra: gelo, raiz, pedra e chama continuam ali depois da troca;
 *  - golpe(): na luta, um elemento deixa marca na criatura e o seguinte pode reagir com ela;
 *  - Breu: só tem corpo onde há luz. No escuro nenhum golpe o fere, e é a luz que o chama. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const S=root.AuroraLabRooms||require('./lab-room.js'),Cia=root.AuroraCompanion||require('./companion.js'),Pets=root.AuroraPets||require('../kalandra/pets.js');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e}),lado=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const usa=w=>w.pet?.element||null,vence=Pets.VENCE,vencido=e=>Pets.perde(e),lab=w=>w.room?.lab;
  const TEMPO={brota:.9,queima:.8,pega:.55,gelo:9,enche:1.6,esporos:9,vela:5,sobe:7,desce:16,pulso:.9};

  /* ---------- Estado das salas ---------- */
  const REGRAS={}; // salas com arquivo próprio (lab-arena.js e os seguintes)
  function setup(room,seed=0){
    const N=room.lab;if(!N)return; // o acampamento não tem enigma
    if(N.lugar==='estufa')Object.assign(N,{raizes:S.RAIZES.map(r=>({id:r.id,mae:r.mae,L:r.L,estado:'semente',k:0,quente:0})),esporos:{q:1,volta:0,queimou:false}});
    if(N.lugar==='moinho')Object.assign(N,{fonte:false,pedra:false,nivel:[0,0],gelo:[null,null],vela:0,giro:0,roda:0});
    if(N.lugar==='estatuas')Object.assign(N,{vao:((seed%4)+4)%4,acesas:[false,false,false,false],tampa:null,pulsos:[],feito:false,errou:0});
    REGRAS[N.lugar]?.setup?.(room,seed);
    for(const p of room.props){if(p.tranca){(room.exitLocks||(room.exitLocks={}))[p.tranca]=true;p.broken=false;p.sobe=0;}if(p.kind==='hallLabPira')p.lit=false;}
    room.sealed=room.props.some(p=>p.tranca);room.vazio=(x,y,r)=>vazio(room,x,y,r);return room;
  }
  const raiz=(N,id)=>N.raizes.find(r=>r.id===id),firme=r=>(r.estado==='viva'||r.estado==='pedra')&&r.k>=1;
  const correndo=N=>!N.fonte?-1:N.pedra?1:0; // por qual canal o rio corre agora
  function chao(room,x,y){
    const N=room.lab;
    if(N.lugar==='estufa')return S.ILHAS.some(q=>S.dentro(q,x,y))||N.raizes.some(r=>firme(r)&&S.perto(r.L,x,y)<S.LARGO);
    if(N.lugar==='moinho'){if(S.dentro(S.TRAVESSA,x,y))return false;const c=S.CANAL.findIndex(q=>S.dentro(q,x,y));if(c>=0)return!!N.gelo[c]&&Math.abs(y-N.gelo[c].y)<30;return!(x>310&&x<500&&y<120);}
    return REGRAS[N.lugar]?.chao?.(room,x,y)??true;
  }
  function vazio(room,x,y,r){const m=Math.min(4,r*.5);return![[m,m],[m,-m],[-m,m],[-m,-m]].every(([a,b])=>{const X=clamp(x+a,D.INNER.x0,D.INNER.x1),Y=clamp(y+b,D.INNER.y0,D.INNER.y1);return chao(room,X,Y);});}

  /* ---------- Luz ---------- */
  const COR={fire:[243,169,88],water:[104,190,224],wind:[140,226,180],earth:[206,170,96]};
  function luzes(w){
    const N=lab(w),out=[];if(!N)return out;const h=w.hero,el=usa(w);
    for(const p of w.room.props){
      if(p.kind==='hallLabPira'&&p.lit){const k=clamp((w.time-(p.litAt??-9))/.6);out.push({x:p.x,y:p.y,z:34,radius:150*(.3+.7*k),color:COR.fire,fire:true});}
      if(p.kind==='hallLabLanterna')out.push({x:p.x,y:p.y,z:44,radius:128,color:COR.fire,fire:true});
      if(p.kind==='hallLabEstatua'&&N.acesas?.[p.i])out.push({x:p.x,y:p.y,z:30,radius:132,color:COR[p.el]});
    }
    if(el&&h.state!=='dead'&&w.room.dark)out.push({x:h.x,y:h.y,z:20,radius:el==='fire'&&!w.battle?176:74,color:COR[el],hero:true});
    REGRAS[N.lugar]?.luzes?.(w,out);
    for(const r of N.raizes||[])if(r.estado==='viva'&&r.k>=1){const m=r.L[r.L.length>>1];out.push({x:m[0],y:m[1],z:4,radius:58,color:[92,196,150],soft:true});}
    return out;
  }
  // Onde um Breu ganha corpo.
  function claro(w,x,y){return luzes(w).some(l=>!(l.hero&&usa(w)!=='fire')&&!l.soft&&Math.hypot(l.x-x,l.y-y)<l.radius*.86);}

  /* ---------- Breu ---------- */
  const dados={breu:{label:'Breus',hp:104,radius:10,speed:70,sight:86,attackRange:42,windup:.5,lunge:.26,lungeSpeed:225,recover:.75,damage:21,contactRadius:12,knockResist:.2,impactZ:22,material:'ichor',fareja:430,corpo:.35},
    mariposaoca:{label:'Mariposas Ocas',hp:92,radius:9,speed:74,damage:19,contactRadius:12,knockResist:.1,impactZ:30,material:'ichor',alto:20,fareja:340,ronda:78,espera:[1.3,2.6],mira:.55,mergulha:.36,sobra:52,bebe:1.7,chao:2.6,no_ar:.38}};
  Object.assign(T.enemies,dados);
  C.registerEnemy('breu',{
    spawn(e){e.corpo=0;e.dir={x:1,y:0};e.casa={x:e.x,y:e.y};},
    update(w,e,c,dt){
      const h=w.hero,x=e.x,y=e.y,luz=claro(w,e.x,e.y),chama=usa(w)==='fire'||claro(w,h.x,h.y),d=lado(e,h);
      const antes=e.corpo;e.corpo=clamp(e.corpo+(luz?dt/c.corpo:-dt/.6));if(luz&&antes<.5&&e.corpo>=.5)ev(w,'breuCorpo');
      e.acorda=d<(chama?c.fareja:c.sight)||e.hp<e.maxHp&&d<240;
      if(!e.acorda&&['idle','chase'].includes(e.state)){ // sem luz por perto, ele só vagueia em volta de onde nasceu
        e.state='idle';const a=w.time*.5+e.casa.x,p=D.sweep(w.room,e.x,e.y,(e.casa.x+Math.cos(a)*26-e.x)*dt*.8,(e.casa.y+Math.sin(a*1.3)*18-e.y)*dt*.8,c.radius-2,false);e.x=p.x;e.y=p.y;
      }else C.updateEco(w,e,{...c,sight:999,speed:luz?c.speed*.72:c.speed},dt);
      const m=Math.hypot(e.x-x,e.y-y);if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){if(e.corpo<.5){ev(w,'breuVaza');w.fx.push({kind:'puff',x:e.x,y:e.y-16,t:0});return null;}return amount;},
    hurt(w,e){if(e.state!=='stagger'){e.state='stagger';e.t=0;}},
    parried(w,e,away){e.state='stagger';e.t=-.6;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  /* ---------- Mariposa Oca ----------
   * Vazia por dentro: vai atrás de qualquer chama e a bebe. No ar, os golpes mal a alcançam; o vento a derruba. */
  const chamas=w=>[...w.room.props.filter(p=>p.kind==='hallLabPira'&&p.lit).map(p=>({x:p.x,y:p.y,apaga:()=>pira(w,p,'water')})),...(REGRAS[lab(w)?.lugar]?.chamas?.(w)||[])];
  const mira=(e,q)=>{const m=lado(e,q)||1;e.dir={x:(q.x-e.x)/m,y:(q.y-e.y)/m};},derruba=(w,e)=>{e.state='caida';e.t=0;e.bebendo=null;ev(w,'ocaCai');};
  C.registerEnemy('mariposaoca',{
    spawn(e){e.state='chase';e.fome=1+(e.id%5)*.3;e.giro=e.id%2?1:-1;e.lift=0;e.cheia=0;e.casa={x:e.x,y:e.y};},
    update(w,e,c,dt){
      const h=w.hero,B=w.room.bounds||D.INNER;e.fome-=dt;
      const vai=(x,y,v)=>{const m=Math.hypot(x-e.x,y-e.y)||1,k=Math.min(m,v*dt);e.x=clamp(e.x+(x-e.x)/m*k,B.x0+12,B.x1-12);e.y=clamp(e.y+(y-e.y)/m*k,B.y0+12,B.y1-12);return m;};
      if(e.state==='caida'){if(e.t>=c.chao){e.state='chase';e.t=0;e.fome=1;}return;}
      if(e.state==='stagger'){if(e.t>=.4){e.state='chase';e.t=0;}return;}
      if(e.state==='bebe'){const q=e.bebendo;if(!q||!chamas(w).some(f=>f.x===q.x&&f.y===q.y)){e.state='chase';e.t=0;return;}vai(q.x+4,q.y+4,60);if(e.t>=c.bebe){chamas(w).find(f=>f.x===q.x&&f.y===q.y)?.apaga();e.cheia=9;e.bebendo=null;e.state='chase';e.t=0;e.fome=.8;}return;}
      if(e.state==='mira'){if(e.t<c.mira*.7)mira(e,h);if(e.t>=c.mira){e.voo={x:e.x,y:e.y,tx:clamp(h.x+e.dir.x*c.sobra,B.x0+12,B.x1-12),ty:clamp(h.y+e.dir.y*c.sobra,B.y0+12,B.y1-12)};e.state='mergulha';e.t=0;e.dealt=false;ev(w,'ocaMergulha');}return;}
      if(e.state==='mergulha'){const k=clamp(e.t/c.mergulha),v=e.voo;e.x=v.x+(v.tx-v.x)*k;e.y=v.y+(v.ty-v.y)*k;e.lift=-14*Math.sin(Math.PI*k);
        if(!e.dealt&&lado(e,h)<c.contactRadius+T.hero.radius&&(h.lift||0)<14){const r=C.hurtHero(w,c.damage,e.x-e.dir.x*8,e.y-e.dir.y*8,e);if(r)e.dealt=true;}
        if(e.state==='mergulha'&&k>=1){e.state='chase';e.t=0;e.lift=0;e.fome=c.espera[0]+(e.id*.37%1)*(c.espera[1]-c.espera[0]);}return;}
      e.cheia=Math.max(0,e.cheia-dt);
      const f=e.cheia?null:chamas(w).map(q=>({...q,d:lado(e,q)})).filter(q=>q.d<c.fareja).sort((a,b)=>a.d-b.d)[0];
      if(f&&!(usa(w)==='fire'&&lado(e,h)<f.d*.6)){mira(e,f);if(vai(f.x+4,f.y+4,c.speed)<9){e.bebendo={x:f.x,y:f.y};e.state='bebe';e.t=0;ev(w,'ocaBebe');}return;}
      const quer=h.state!=='dead'&&(usa(w)==='fire'||e.cheia||e.hp<e.maxHp||lado(e,h)<110)&&lado(e,h)<c.fareja,o=quer?h:e.casa,r=quer?c.ronda:26,a=Math.atan2(e.y-o.y,e.x-o.x)+e.giro*.6;
      vai(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r,quer?c.speed:c.speed*.45);mira(e,quer?h:{x:o.x+Math.cos(a)*r,y:o.y+Math.sin(a)*r});
      if(quer&&e.fome<=0&&lado(e,h)<c.ronda*1.5){e.state='mira';e.t=0;ev(w,'ocaMira');}
    },
    hit(w,e,amount){if(e.state==='caida')return Math.round(amount*1.35);if(usa(w)==='wind'){derruba(w,e);return amount;}ev(w,'ocaEsquiva');return Math.max(1,Math.round(amount*dados.mariposaoca.no_ar));},
    hurt(w,e){if(e.state==='caida')return;e.lift=0;if(e.state!=='bebe'){e.state='stagger';e.t=0;}},
    parried(w,e){e.lift=0;derruba(w,e);}
  });
  Items.TABLES.mariposaoca=[['coin',1,4,11],['ember',.35],['tonic',.06]];
  Items.TABLES.breu=[['coin',1,4,12],['ember',.3],['tonic',.08]];
  function brota(w,[x,y]){
    const livre=()=>{for(let r=0;r<90;r+=12)for(let i=0;i<8;i++){const X=x+Math.cos(i*.785)*r,Y=y+Math.sin(i*.785)*r;if(!D.blockedLocal(w.room,X,Y,10,false))return[X,Y];}return null;},q=livre();if(!q)return null;
    const e=C.spawnEnemy({type:'breu',x:q[0],y:q[1]},900+(w.brota=(w.brota||0)+1));e.state='chase';e.t=-.5;w.enemies.push(e);w.room.cleared=false;w.fx.push({kind:'puff',x:q[0],y:q[1]-20,t:0});ev(w,'breuNasce');return e;
  }

  /* ---------- Reações na luta ---------- */
  // Marca deixada pelo primeiro elemento + segundo golpe = reação.
  const REAGE={'water+wind':'congela','fire+wind':'espalha','water+fire':'vapor','fire+water':'vapor','earth+water':'raizes'};
  const vizinhos=(w,e,r)=>w.enemies.filter(o=>o!==e&&o.dying<0&&lado(o,e)<r);
  const fere=(w,e,n,el)=>{const a=w.reagindo;w.reagindo=true;C.damageEnemy(w,e,n,40,{x:0,y:1},{hitstop:0,ambient:true,elemento:el});w.reagindo=a;};
  function golpe(w,e,opts){
    if(!w.equipe||w.reagindo||opts?.ambient||!lab(w))return null;const el=opts?.elemento||{ember:'fire',frost:'water'}[opts?.element]||usa(w);if(!el)return null;
    if(e.preso?.tipo==='gelo'&&el==='earth'){e.preso=null;e.marcaEl=null;reacao(w,e,'estilhaca');if(e.dying<0)fere(w,e,Math.round(e.maxHp*.34),'water');for(const o of vizinhos(w,e,62))fere(w,o,22,'water');return'estilhaca';}
    if(e.preso?.tipo==='gelo'&&el==='fire')e.preso=null;
    const m=e.marcaEl,r=m&&REAGE[m.el+'+'+el];if(!r){if(e.dying<0)e.marcaEl={el,t:4.5};return null;}
    e.marcaEl=null;reacao(w,e,r);
    if(r==='congela'&&e.dying<0)e.preso={tipo:'gelo',t:2.2};
    if(r==='raizes'&&e.dying<0)e.preso={tipo:'raiz',t:2.6};
    if(r==='vapor')for(const o of[e,...vizinhos(w,e,78)])if(o.dying<0){o.state='stagger';o.t=-1;fere(w,o,12,'water');}
    if(r==='espalha'){for(const o of vizinhos(w,e,130)){o.marcaEl={el:'fire',t:4.5};fere(w,o,26,'fire');}if(e.dying<0)fere(w,e,18,'fire');}
    return r;
  }
  function reacao(w,e,nome){w.fx.push({kind:'labReage',nome,x:e.x,y:e.y,t:0});ev(w,'reacao',{nome});}
  // Quem está preso não age. combat.js pergunta aqui antes de mover cada criatura.
  function preso(w,e,dt){
    if(e.marcaEl){e.marcaEl.t-=dt;if(e.marcaEl.el==='fire'){const n=Math.floor(e.marcaEl.t);if(n!==e.marcaEl.n){if(e.marcaEl.n!==undefined)fere(w,e,4,'fire');if(e.marcaEl)e.marcaEl.n=n;}}if(e.marcaEl?.t<=0)e.marcaEl=null;}
    if(!e.preso)return false;e.preso.t-=dt;if(e.preso.t<=0){e.preso=null;return false;}
    if(['windup','lunge'].includes(e.state)){e.state='chase';e.t=0;}return true;
  }

  /* ---------- Objetos ---------- */
  function alvos(w){ // o que o elemento em uso pode tocar, com a distância até a Aurora
    const N=lab(w),h=w.hero,out=[],por=(x,y,alcance,act,id,nota)=>{const d=Math.hypot(x-h.x,y-h.y);if(d<alcance)out.push({x,y,d:nota??d/alcance,act,id});};
    if(!N)return out;
    for(const p of w.room.props)if(p.kind==='hallLabPira')por(p.x,p.y,46,el=>pira(w,p,el),p);
    if(N.raizes)for(const r of N.raizes)for(const q of[r.L[0],r.L[r.L.length-1]])por(q[0],q[1],42,el=>naRaiz(w,r,el),r);
    if(N.esporos&&!N.esporos.queimou&&N.esporos.q>.2)por(S.ESPOROS.x,S.ESPOROS.y,S.ESPOROS.r+14,el=>esporos(w,el),'esporos');
    if(N.lugar==='moinho'){
      por(...S.FONTE,76,el=>fonte(w,el),'fonte');por(...S.PEDRA,72,el=>pedra(w,el),'pedra');por(...S.VELAS,72,el=>velas(w,el),'velas');
      S.CANAL.forEach((q,c)=>{const cx=(q[0]+q[2])/2,[a,b]=S.GELO_Y[c];if(h.y>a-24&&h.y<b+40)por(cx,h.y,62,el=>agua(w,c,clamp(h.y,a,b),el),'canal'+c);});
    }
    if(N.lugar==='estatuas'&&!N.feito){for(const s of S.ESTATUAS)por(s.x,s.y,56,el=>estatua(w,s.i,el),s.el);por(...S.noArco(N.vao,.5),40,el=>tampa(w,el),'vao');}
    REGRAS[N.lugar]?.alvos?.(w,por);
    return out.sort((a,b)=>a.d-b.d);
  }
  const nada=(w,q)=>{ev(w,'labNada');w.fx.push({kind:'labNada',x:q.x,y:q.y,el:usa(w),t:0});return false;};
  function aplica(w,alvo){const el=usa(w);if(!el||!alvo)return false;w.fx.push({kind:'labToque',x:alvo.x,y:alvo.y,el,de:{x:w.hero.x,y:w.hero.y},t:0});ev(w,'petToca',{element:el});return alvo.act(el)||nada(w,alvo);}

  function pira(w,p,el){
    if(el==='fire'&&!p.lit){p.lit=true;p.litAt=w.time;ev(w,'brazierLit');const N=lab(w);if(N.esporos&&p.n===1&&N.esporos.q>.2)explode(w);else if(N.esporos&&p.n===1)N.esporos.queimou=true;return true;}
    if(el==='water'&&p.lit){p.lit=false;w.fx.push({kind:'puff',x:p.x,y:p.y-26,t:0});ev(w,'chamaApaga');return true;}
    return false;
  }
  function naRaiz(w,r,el){
    const N=lab(w);
    if(el==='water'){
      if(r.estado==='pedra'){r.estado='semente';r.k=0;ev(w,'raizDesfaz');return true;}
      if(r.estado!=='semente')return false;
      if(r.mae&&!(raiz(N,r.mae).estado==='viva'&&raiz(N,r.mae).k>=1)){r.seca=w.time;ev(w,'raizSeca');return true;}
      r.estado='viva';r.k=0;r.quente=0;ev(w,'raizBrota');return true;}
    if(el==='earth'&&r.estado==='viva'&&r.k>=1){r.estado='pedra';r.virou=w.time;ev(w,'raizPedra');return true;}
    if(el==='fire'&&r.estado==='viva'){queima(w,r);return true;}
    return false;
  }
  function queima(w,r){if(r.estado!=='viva')return;r.estado='queima';r.k=1;r.em=w.time;ev(w,'raizQueima');}
  function esporos(w,el){const E=lab(w).esporos;if(el==='wind'){E.volta=TEMPO.esporos;E.sopro=w.time;ev(w,'esporosVoam');return true;}if(el==='fire'){explode(w);return true;}return false;}
  function explode(w){const E=lab(w).esporos,h=w.hero;E.q=0;E.volta=TEMPO.esporos;w.fx.push({kind:'labExplode',x:S.ESPOROS.x,y:S.ESPOROS.y,r:S.ESPOROS.r,t:0});ev(w,'esporosExplodem');
    for(const p of w.room.props)if(p.kind==='hallLabPira'&&p.n===1&&p.lit){p.lit=false;}for(const r of lab(w).raizes)if(S.perto(r.L,S.ESPOROS.x,S.ESPOROS.y)<S.ESPOROS.r+26)queima(w,r);
    if(Math.hypot(h.x-S.ESPOROS.x,h.y-S.ESPOROS.y)<S.ESPOROS.r+16)C.hurtHero(w,24,S.ESPOROS.x,S.ESPOROS.y,null);for(const e of w.enemies)if(e.dying<0&&Math.hypot(e.x-S.ESPOROS.x,e.y-S.ESPOROS.y)<S.ESPOROS.r+16)fere(w,e,70,'fire');}
  function fonte(w,el){const N=lab(w);if(el!=='fire'||N.fonte)return false;N.fonte=true;N.fonteAt=w.time;ev(w,'neveDerrete');return true;}
  function pedra(w,el){const N=lab(w);if(el!=='earth')return false;N.pedra=!N.pedra;N.pedraAt=w.time;ev(w,'pedraSobe',{sobe:N.pedra});return true;}
  function velas(w,el){const N=lab(w);if(el!=='wind')return false;N.vela=TEMPO.vela;ev(w,'velasGiram');return true;}
  function agua(w,c,y,el){const N=lab(w);if(el==='water'&&!N.gelo[c]&&N.nivel[c]>.8){N.gelo[c]={y,t:TEMPO.gelo,at:w.time};ev(w,'neveCongela');return true;}if(el==='fire'&&N.gelo[c]){derrete(w,c);return true;}return false;}
  function derrete(w,c){const N=lab(w),h=w.hero,q=S.CANAL[c];N.gelo[c]=null;ev(w,'neveDerrete');
    if(S.dentro(q,h.x,h.y)&&h.state!=='dead')volta(w,h.x>(q[0]+q[2])/2?q[2]+14:q[0]-14,h.y);
    for(const e of w.enemies)if(e.dying<0&&S.dentro(q,e.x,e.y))e.x=e.x>(q[0]+q[2])/2?q[2]+14:q[0]-14;}
  function estatua(w,i,el){
    const N=lab(w),s=S.ESTATUAS[i];
    if(el===s.el&&!N.acesas[i]){N.acesas[i]=true;N.pulsos.push({de:i,t:0});N.tocou=[i,w.time];ev(w,'estatuaAcende',{element:el});return true;}
    if(el===vencido(s.el)&&N.acesas[i]){apaga(w,i,false);return true;}
    return false;
  }
  function apaga(w,i,castigo=true){const N=lab(w),s=S.ESTATUAS[i];if(!N.acesas[i])return;N.acesas[i]=false;w.fx.push({kind:'puff',x:s.x,y:s.y-46,t:0});ev(w,'estatuaApaga',{element:s.el});
    if(castigo&&w.enemies.filter(e=>e.dying<0).length<3){N.errou++;brota(w,[s.x+(S.CENTRO[0]-s.x)*.45,s.y+(S.CENTRO[1]-s.y)*.45]);}}
  // Só segura a corrente a tampa do elemento que vence quem a manda.
  function tampa(w,el){const N=lab(w);if(N.tampa){if(vencido(N.tampa)===el){N.tampa=null;ev(w,'tampaCai');return true;}return false;}N.tampa=el;N.tampaAt=w.time;ev(w,'tampaPoe',{element:el});return true;}
  function chega(w,p){
    const N=lab(w),i=p.de,j=(i+1)%4,el=S.RODA4[i];
    if(N.tampa&&vence[el]===N.tampa&&N.vao!==i){N.tampa=null;ev(w,'tampaCai');}
    if(N.vao===i&&N.tampa){if(vence[N.tampa]===el){ev(w,'tampaSegura');return;}N.tampa=null;ev(w,'tampaCai');}
    apaga(w,j);
  }

  /* ---------- Quadro ---------- */
  function volta(w,x,y){const h=w.hero;w.fx.push({kind:'splash',x:h.x,y:h.y,t:0});if(h.state!=='dead'){h.state='move';h.t=0;}h.x=x;h.y=y;C.freeHero(w);C.hurtHero(w,14,x,y+1,null);ev(w,'labCai');}
  function abre(w){const p=w.room.props.find(p=>p.tranca);if(!p||p.abrindo||p.broken)return;p.abrindo=true;ev(w,'gradeSobe');ev(w,'seloBloco');}
  function grade(w,dt){const p=w.room.props.find(p=>p.tranca);if(!p?.abrindo||p.broken)return;p.sobe=Math.min(1,p.sobe+dt/1.4);if(p.sobe<1)return;p.broken=true;p.abrindo=false;w.room.sealed=false;if(D.neighbor(w.floor,w.room,p.tranca))delete w.room.exitLocks[p.tranca];ev(w,'trancaAbre',{grade:true});}
  function estufa(w,dt){
    const N=lab(w),h=w.hero,E=N.esporos,piras=w.room.props.filter(p=>p.kind==='hallLabPira');
    for(const r of N.raizes){
      if(r.estado==='viva'){r.k=Math.min(1,r.k+dt/TEMPO.brota);
        const calor=usa(w)==='fire'&&h.state!=='dead'&&S.perto(r.L,h.x,h.y)<54||piras.some(p=>p.lit&&S.perto(r.L,p.x,p.y)<96);
        r.quente=clamp(r.quente+(calor?dt/TEMPO.pega:-dt/.8));if(r.quente>=1)queima(w,r);}
      else if(r.estado==='queima'){r.k-=dt/TEMPO.queima;if(r.k<=0){r.estado='semente';r.k=0;r.quente=0;}}
    }
    if(!E.queimou){if(E.volta>0){E.volta-=dt;E.q=Math.max(0,E.q-dt*1.6);}else E.q=Math.min(1,E.q+dt/2.4);
      if(E.q>.45&&usa(w)==='fire'&&Math.hypot(h.x-S.ESPOROS.x,h.y-S.ESPOROS.y)<S.ESPOROS.r-6&&h.state!=='dead'){E.arde=(E.arde||0)+dt;if(E.arde>.35){E.arde=0;explode(w);}}else E.arde=0;}
    else E.q=Math.max(0,E.q-dt);
    if(piras.every(p=>p.lit))abre(w);
  }
  function moinho(w,dt){
    const N=lab(w),c=correndo(N);
    for(const i of[0,1]){const quer=c===i?1:0;N.nivel[i]=N.gelo[i]?N.nivel[i]:clamp(N.nivel[i]+(quer?dt:-dt)/TEMPO.enche);
      const g=N.gelo[i];if(g&&c===i){g.t-=dt;if(g.t<2&&!g.avisou){g.avisou=true;ev(w,'geloEstala',{n:3});}if(g.t<=0)derrete(w,i);}} // só a água que corre por baixo desfaz o gelo
    N.anda=c===0&&!N.gelo[0]&&N.nivel[0]>.8;N.roda+=dt*(N.anda?1.6:0);
    N.vela=Math.max(0,N.vela-dt);N.giro+=dt*(N.vela>0?1.2+N.vela*.5:0);
    const p=w.room.props.find(p=>p.tranca);if(p&&!p.broken&&!p.abrindo){const antes=p.sobe;p.sobe=clamp(p.sobe+(N.anda&&N.vela>0?dt/TEMPO.sobe:-dt/TEMPO.desce));if(!antes&&p.sobe)ev(w,'gradeSobe');if(p.sobe>=1)abre(w);}
  }
  function quatro(w,dt){
    const N=lab(w);for(const p of N.pulsos){p.t+=dt/TEMPO.pulso;if(p.t>=1&&!p.foi){p.foi=true;chega(w,p);}}N.pulsos=N.pulsos.filter(p=>p.t<1.25);
    if(!N.feito&&N.acesas.every(Boolean)&&!N.pulsos.length){N.feito=true;N.feitoAt=w.time;for(const e of w.enemies)if(e.dying<0){e.corpo=1;fere(w,e,999,'fire');}abre(w);}
  }
  // O mapa por onde as criaturas andam muda com as raízes e com o gelo (dungeon.js refaz a grade quando `movel` muda).
  function caminhos(w){const N=lab(w),p=w.room.props.find(p=>p.kind==='hallGradeLab')||w.room.props[0];p.movel=REGRAS[N.lugar]?.movel?REGRAS[N.lugar].movel(N,w):N.raizes?N.raizes.map(r=>firme(r)?'r':'-').join(''):N.gelo?N.gelo.map(g=>g?'g'+Math.round(g.y):'-').join(''):'';}
  // A arma toca o que estiver ao alcance, uma vez por golpe.
  function arma(w){const h=w.hero,s=h.attackStep;if(h.state!=='attack'||!s){w.tocou=null;return;}if(h.t<s.windup||w.tocou===s)return;w.tocou=s;
    const a=alvos(w).find(q=>{if(q.id==='esporos'||String(q.id).startsWith('canal'))return false;const d=Math.hypot(q.x-h.x,q.y-h.y),g=Math.atan2(q.y-h.y,q.x-h.x)-Math.atan2(h.attackDir.y,h.attackDir.x);return d<s.reach+22&&Math.abs(Math.atan2(Math.sin(g),Math.cos(g)))<1;});
    if(a)aplicaQuieto(w,a);}
  const aplicaQuieto=(w,a)=>{const el=usa(w);if(el&&a.act(el))w.fx.push({kind:'labToque',x:a.x,y:a.y,el,de:{x:w.hero.x,y:w.hero.y},t:0});};
  function entrada(w){const h=w.hero;w.lab={x:h.x,y:h.y};}
  function enter(w){if(!lab(w))return;entrada(w);REGRAS[lab(w).lugar]?.enter?.(w);w.enemies.length&&w.enemies.forEach(e=>{e.awake=true;});}
  function update(w,dt){
    const N=lab(w);if(!N||w.battle)return;arma(w);
    if(N.lugar==='estufa')estufa(w,dt);if(N.lugar==='moinho')moinho(w,dt);if(N.lugar==='estatuas')quatro(w,dt);REGRAS[N.lugar]?.update?.(w,dt);grade(w,dt);caminhos(w);
    const h=w.hero;if(h.state!=='dead'&&!chao(w.room,clamp(h.x,D.INNER.x0,D.INNER.x1),clamp(h.y,D.INNER.y0,D.INNER.y1))&&h.state!=='jump'&&(h.lift||0)<3)volta(w,w.lab?.x??h.x,w.lab?.y??h.y);
  }
  function target(w){if(!lab(w)||!w.equipe)return null;const x=REGRAS[lab(w).lugar]?.acao?.(w);if(x)return x;const a=alvos(w)[0];return a?{text:'Chamar '+Pets.PETS[w.pet.id].pet,at:{x:a.x,y:a.y},act:()=>aplica(w,a)}:null;}
  // Recomeça só a sala: tudo volta ao lugar e a Aurora, à porta por onde entrou.
  function recomeca(w){const R=w.room;if(!R?.lab||w.hero.state==='dead')return false;for(const p of R.props){p.abrindo=false;}setup(R,w.floor.seed);w.projectiles&&(w.projectiles.length=0);R.cleared=false;
    w.enemies=R.spawns.map((s,i)=>C.spawnEnemy({...s},950+i));Object.assign(w.hero,{x:w.lab.x,y:w.lab.y,state:'move',t:0});C.freeHero(w);Cia.troca(w,w.pet.element);return true;}

  function build(w){
    const Ch=root.AuroraChapter||require('./chapter.js'),mapa=new Map(),seed=w.expeditionSeed??w.floor?.seed??Math.floor(Math.random()*1e6);
    for(const [id,def]of Object.entries(S.SALAS)){const r=Ch.makeRoom(id,{...def,props:def.props.map(([k,x,y,e])=>typeof e?.record==='string'?[k,x,y,{...e,record:S.REGISTROS[e.record]}]:[k,x,y,e])});mapa.set(D.key(def.gx,def.gy),r);setup(r,seed);}
    const quer=w.lugar&&S.SALAS[w.lugar]?w.lugar:'estufa';
    w.floor={id:'lab',seed,randomized:false,rooms:mapa,start:[...mapa.values()].find(r=>r.id===quer),exit:null,label:'Labirinto sem Luz · Capítulo V',chapter:true,difficulty:Ch.DIFFICULTY.lab,prototype:w.prototype};
    w.recordCatalog=Object.values(S.REGISTROS||{});w.hazards=[];w.tide={level:0,phase:'low',t:0,wet:()=>false};
  }
  const kit={chamas,clamp,ev,lado,usa,vence,vencido,volta,abre,fere,brota,vizinhos,reacao,nada,claro,COR};
  const api={REGRAS,kit,setup,enter,update,target,lights:luzes,claro,golpe,preso,recomeca,build,alvos,aplica,brota,chao,correndo,dados,TEMPO,REAGE,COR};
  root.AuroraLab=api;if(typeof module!=='undefined'){module.exports=api;for(const f of['./lab-arena.js','./lab-bridge.js','./lab-forge.js','./lab-gallery.js','./lab-loom.js','./lab-clock.js','./lab-bedroom.js','./lab-stairs.js','./lab-throne.js'])require(f);}
})(typeof window==='undefined'?globalThis:window);

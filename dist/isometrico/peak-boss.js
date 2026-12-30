/* A Guardiã da Geleira, chefe do Capítulo IV (sala geleira de peak-room.js). Desenho em guardia-art.js.
 *  1ª fase: lanças que descem do alto e ficam cravadas; a mão que entra no gelo e o racha até a Aurora.
 *  2ª fase: ela se veste de uma casca que só a chama desfaz, e abre o véu: o vento empurra e gela tudo o que não estiver atrás de alguma coisa.
 *  3ª fase: o Grande Frio. Ela apaga um braseiro e congela a sala; só há vida junto do fogo que restou.
 * Entre um golpe e outro ela afunda no gelo e sobe em outro lugar. As lanças cravadas servem de abrigo, e o chão que racha as parte. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const S=root.AuroraPeakRooms||require('./peak-room.js'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const G={
    lanca:{prepara:.9,entre:.34,aviso:.85,raio:24,dano:25,dura:18,max:7,n:[3,4,5]},
    fenda:{prepara:.95,vel:300,brota:.34,larg:17,dano:27,presa:1.75,ramos:[1,3,3],longe:430,abre:.42},
    veu:{prepara:1.1,sopra:3.5,fecha:.6,empurra:74,enche:1.25,dano:15,abrigo:64},
    frio:{prepara:.9,fecha:3.1,calor:86,dano:58,fim:.8},
    afunda:.62,emerge:.72,onda:40,descanso:[1.05,.8,.62],muda:1.9,casca:{aguenta:.28,derrete:.85,volta:13,perto:56}};
  const LUGARES=[[350,190],[236,262],[464,262],[350,340],[250,390],[450,390]];
  const dados={guardia:{label:'Guardiã da Geleira',hp:900,radius:18,speed:0,sight:900,attackRange:-1,windup:1,lunge:.4,lungeSpeed:0,recover:1,damage:27,contactRadius:20,knockResist:1,impactZ:44,material:'stone'}};
  Object.assign(T.enemies,dados);(T.bosses||(T.bosses={})).guardia=dados.guardia;
  const fogos=room=>room.props.filter(p=>p.kind==='hallBraseiro'),lancas=room=>room.props.filter(p=>p.kind==='hallLanca'&&!p.broken);
  const malha=room=>{const m=room.props.find(p=>p.kind==='hallMargem');if(m)m.movel='g'+(m.n=(m.n||0)+1);};
  const vira=(w,e)=>{const x=w.hero.x-e.x,y=w.hero.y-e.y,m=Math.hypot(x,y)||1;e.dir={x:x/m,y:y/m};return m;};
  const fere=(w,dano,x,y,e)=>{const h=w.hero;return C.hurtHero(w,dano,x,y+(h.x===x&&h.y===y?1:0),e);};
  const vivo=w=>w.enemies.find(e=>e.type==='guardia'&&e.dying<0);

  function setup(room){Object.assign(room.neve,{cai:[],rachas:[],casca:0,calor:0,gelado:0,vento:null,frio:null});}
  function enter(w){const N=w.room.neve;Object.assign(N,{cai:[],rachas:[],casca:0,calor:0,gelado:0,vento:null,frio:null});w.room.props=w.room.props.filter(p=>p.kind!=='hallLanca');for(const p of fogos(w.room))p.lit=true;}
  function solta(w){const N=w.room.neve;N.vento=null;N.frio=null;N.cai=N.cai.filter(q=>q.t>.4);}

  // A ordem dos golpes de cada fase. O véu só se abre quando há onde se abrigar.
  const ROTEIRO=[['lanca','fenda','some'],['lanca','veu','fenda','some'],['frio','lanca','fenda','some','lanca','veu','fenda','some']];
  function escolhe(w,e){
    const N=w.room.neve,ph=w.bossState?.phase||1,L=ROTEIRO[ph-1];let g=L[e.passo%L.length];e.passo++;
    if(g==='veu'&&lancas(w.room).length+N.cai.length<2){e.passo--;g='lanca';}
    if(g==='frio'&&!fogos(w.room).some(p=>p.lit)&&!w.hero.chama)g='lanca';
    e.t=0;e.fez=0;vira(w,e);e.golpe=g;
    if(g==='some'){e.state='afunda';ev(w,'guardiaAfunda');}
    else{e.state='p'+g;ev(w,{lanca:'guardiaErgue',fenda:'guardiaMao',veu:'guardiaVeu',frio:'guardiaChama'}[g]);}
  }
  function crava(w,q){
    const room=w.room,h=w.hero;ev(w,'lancaCrava');w.fx.push({kind:'dust',x:q.x,y:q.y,t:0});if(Math.hypot(h.x-q.x,h.y-q.y)<G.lanca.raio&&(h.lift||0)<14)fere(w,G.lanca.dano,q.x,q.y,vivo(w));
    const perto=room.props.some(p=>!p.broken&&p.r&&Math.hypot(p.x-q.x,p.y-q.y)<p.r+16)||Math.hypot(h.x-q.x,h.y-q.y)<17;if(perto)return; // nunca prende a Aurora: em cima dela, a lança se parte
    const L=lancas(room);if(L.length>=G.lanca.max)parte(w,L[0]);
    room.props.push(D.piece('hallLanca',q.x,q.y,{r:8,height:54,v:q.v,cravou:w.time,ate:w.time+G.lanca.dura}));malha(room);
  }
  function parte(w,p){p.broken=true;p.partiu=w.time;w.room.neve.cacos=[...(w.room.neve.cacos||[]).filter(c=>w.time-c.at<1.2),{x:p.x,y:p.y,at:w.time}];malha(w.room);ev(w,'lancaParte');if(Math.hypot(w.hero.x-p.x,w.hero.y-p.y)<32&&(w.hero.lift||0)<12)fere(w,14,p.x,p.y,vivo(w));}
  // Racha: anda pelo chão em linha quebrada e, um instante depois, brota em pontas.
  function racha(w,e,desvio){
    const a=Math.atan2(w.hero.y-e.y,w.hero.x-e.x)+desvio,P=[[e.x,e.y]];let b=a,x=e.x,y=e.y,s=0,n=0;const B=w.room.bounds;
    while(s<G.fenda.longe){const l=26;b=a+Math.sin(n*2.3+desvio*5+w.time)*.32;x+=Math.cos(b)*l;y+=Math.sin(b)*l;s+=l;n++;if(x<B.x0+6||y<B.y0+6||x>B.x1-6||y>B.y1-6)break;P.push([x,y]);}
    w.room.neve.rachas.push({P,t:0,l:(P.length-1)*26,feriu:false,at:w.time});
  }
  // Abrigado: há alguma coisa em pé entre ela e o vento, perto das costas dele.
  function abrigado(w,e,h=w.hero){return w.room.props.some(p=>{if(p.broken||!['hallLanca','hallAgulha'].includes(p.kind))return false;const dx=h.x-e.x,dy=h.y-e.y,m=Math.hypot(dx,dy)||1,a=((p.x-e.x)*dx+(p.y-e.y)*dy)/m,b=Math.abs((p.x-e.x)*dy-(p.y-e.y)*dx)/m;return a>10&&a<m+2&&m-a<G.veu.abrigo&&b<(p.r||8)+7;});}
  const aquecido=w=>{const h=w.hero;return !!(h.chama&&h.chama.room===w.room)||fogos(w.room).some(p=>p.lit&&Math.hypot(p.x-h.x,p.y-h.y)<G.frio.calor);};

  C.registerEnemy('guardia',{
    spawn(e){e.passo=0;e.fez=0;e.showBar=false;},
    update(w,e,c,dt){
      const h=w.hero,N=w.room.neve,st=w.bossState,ph=st?.phase||1,L=G.lanca,F=G.fenda;if(!st||!N?.cai)return;
      if(ph<3&&e.hp/e.maxHp<=(3-ph)/3&&!['afunda','sumida','emerge'].includes(e.state)&&!(e.aberto>0)){
        st.phase++;st.phaseAt=w.time;e.state='muda';e.t=0;e.passo=0;solta(w);N.casca=1;N.calor=0;ev(w,'bossPhase',{phase:st.phase,enemy:'guardia'});return;}
      switch(e.state){
        case'idle':case'chase':vira(w,e);if(e.t>=G.descanso[ph-1]&&h.state!=='dead')escolhe(w,e);break;
        case'stagger':if(!(e.aberto>0)&&e.t>.45){e.state='idle';e.t=0;}break;
        case'muda':if(e.t>=G.muda){e.state='idle';e.t=G.descanso[ph-1]*.5;}break;
        case'planca':if(e.t>=L.prepara){e.state='lanca';e.t=0;}break;
        case'lanca':{const n=L.n[ph-1];while(e.fez<n&&e.t>=e.fez*L.entre){const k=e.fez++,v=h.moving?h.aimDir||{x:0,y:0}:{x:0,y:0},a=k*2.4+w.time,r=k%2?46:0,B=w.room.bounds;
            N.cai.push({x:clamp(h.x+v.x*42*(k%3)+Math.cos(a)*r,B.x0+18,B.x1-18),y:clamp(h.y+v.y*42*(k%3)+Math.sin(a)*r,B.y0+18,B.y1-18),t:0,v:k%3});ev(w,'lancaAviso');}
          if(e.t>=n*L.entre+.5){e.state='idle';e.t=0;}break;}
        case'pfenda':if(e.t<F.prepara*.75)vira(w,e);if(e.t>=F.prepara){e.state='presa';e.t=0;ev(w,'guardiaRacha');const n=F.ramos[ph-1];for(let i=0;i<n;i++)racha(w,e,(i-(n-1)/2)*F.abre);if(dist(e,h)<44&&(h.lift||0)<10)fere(w,18,e.x,e.y,e);}break;
        case'presa': // a mão ficou presa no gelo: é a hora
          if(ph===3&&!e.fez&&e.t>.7){e.fez=1;for(const d of[-.2,.2])racha(w,e,d);ev(w,'guardiaRacha');}
          if(e.t>=F.presa+(ph===3?.5:0)){e.state='idle';e.t=0;}break;
        case'pveu':vira(w,e);if(e.t>=G.veu.prepara){e.state='veu';e.t=0;N.vento={t:0,f:0};N.gelado=0;ev(w,'guardiaSopra');}break;
        case'veu':vira(w,e);if(e.t>=G.veu.sopra){e.state='fveu';e.t=0;N.vento=null;}break;
        case'fveu':if(e.t>=G.veu.fecha){e.state='idle';e.t=0;}break;
        case'pfrio':if(e.t>=G.frio.prepara){const A=fogos(w.room).filter(p=>p.lit).sort((a,b)=>dist(a,h)-dist(b,h));if(A.length>1||h.chama&&A.length){A[0].lit=false;w.fx.push({kind:'puff',x:A[0].x,y:A[0].y-26,t:0});}N.frio={t:0};e.state='frio';e.t=0;ev(w,'guardiaFrio');}break;
        case'frio':if(e.t>=G.frio.fecha){const q=aquecido(w);N.congelou=w.time;ev(w,'guardiaCongela',{salva:q});if(!q){fere(w,G.frio.dano,e.x,e.y,null);h.frio=2.2;}N.frio=null;e.state='ffrio';e.t=0;}break;
        case'ffrio':if(e.t>=G.frio.fim){e.state='idle';e.t=0;}break;
        case'afunda':if(e.t>=G.afunda){e.state='sumida';e.t=0;const O=LUGARES.filter(([x,y])=>Math.hypot(x-e.x,y-e.y)>60).sort((a,b)=>Math.abs(Math.hypot(a[0]-h.x,a[1]-h.y)-130)-Math.abs(Math.hypot(b[0]-h.x,b[1]-h.y)-130)),q=O[e.passo%2];e.vai=q;for(const p of lancas(w.room))if(Math.hypot(p.x-q[0],p.y-q[1])<34)parte(w,p);}break;
        case'sumida':if(e.t>=.55){[e.x,e.y]=e.vai;}if(e.t>=.75){e.state='emerge';e.t=0;vira(w,e);ev(w,'guardiaEmerge');if(dist(e,h)<G.onda&&(h.lift||0)<10)fere(w,22,e.x,e.y,e);C.freeHero(w);}break;
        case'emerge':if(e.t>=G.emerge){e.state='idle';e.t=G.descanso[ph-1]*.4;}break;
        default:e.state='idle';e.t=0;
      }
    },
    hit(w,e,amount){
      if(['afunda','sumida','muda'].includes(e.state))return null;const N=w.room.neve;
      if(N.casca>0){N.tiniu=w.time;ev(w,'cascaTine');return Math.max(1,Math.round(amount*G.casca.aguenta));}
      return e.state==='presa'?Math.round(amount*1.3):amount;},
    hurt(){},parried(){}
  });
  Items.TABLES.guardia=[['coin',1,60,90],['gem',1],['tonic',1],['veuGeleira',1]];

  function update(w,dt,k){
    const N=w.room.neve,h=w.hero,e=vivo(w),ph=w.bossState?.phase||1;
    if(!e){if(N.vento||N.frio||N.cai.length||N.rachas.length){solta(w);N.cai=[];N.rachas=[];}N.casca=0;for(const p of lancas(w.room))parte(w,p);return;}
    for(const q of N.cai){q.t+=dt;if(q.t>=G.lanca.aviso){q.foi=true;crava(w,q);}}N.cai=N.cai.filter(q=>!q.foi);
    for(const p of lancas(w.room))if(w.time>p.ate)parte(w,p);
    for(const r of N.rachas){r.t+=dt;const s=r.t*G.fenda.vel;for(const p of lancas(w.room))for(let i=1;i<r.P.length;i++)if((i-1)*26<s&&Math.hypot(r.P[i][0]-p.x,r.P[i][1]-p.y)<20){parte(w,p);break;}
      if(!r.feriu&&(h.lift||0)<8&&!['jump','dead'].includes(h.state)){for(let i=1;i<r.P.length;i++){const u=r.t-(i*26/G.fenda.vel+G.fenda.brota);if(u<0||u>.3)continue;if(S.dist([r.P[i-1],r.P[i]],h.x,h.y)<G.fenda.larg){if(fere(w,G.fenda.dano,r.P[i][0],r.P[i][1],e))r.feriu=true;break;}}}}
    N.rachas=N.rachas.filter(r=>r.t<r.l/G.fenda.vel+G.fenda.brota+1.1);
    if(N.vento){const V=N.vento;V.t+=dt;V.f=clamp(V.t/.4)*clamp((G.veu.sopra-V.t)/.4);N.abrigo=abrigado(w,e);const dx=h.x-e.x,dy=h.y-e.y,m=Math.hypot(dx,dy)||1;
      if(!N.abrigo&&h.state!=='dead'){const p=D.sweep(w.room,h.x,h.y,dx/m*G.veu.empurra*V.f*dt,dy/m*G.veu.empurra*V.f*dt,T.hero.radius,false);h.x=p.x;h.y=p.y;N.gelado=Math.min(1,N.gelado+dt*V.f/G.veu.enche);h.slow=Math.min(h.slow??1,.7);
        if(h.chama&&N.gelado>.4){h.chama.casa.lit=true;h.chama=null;ev(w,'chamaVento');}
        if(N.gelado>=1){fere(w,G.veu.dano,e.x,e.y,null);h.frio=1.4;N.gelado=.35;}}
      else N.gelado=Math.max(0,N.gelado-dt*1.6);}
    else N.gelado=Math.max(0,(N.gelado||0)-dt*1.4);
    if(N.frio)N.frio.t+=dt;
    // A chama na mão desfaz a casca. Ela se gasta nisso e volta ao braseiro.
    if(N.casca>0){const quente=k.levando(w)&&dist(e,h)<G.casca.perto&&!['afunda','sumida'].includes(e.state);if(quente&&!N.calor)ev(w,'neveDerrete');N.calor=clamp(N.calor+(quente?dt/G.casca.derrete:-dt/2));
      if(N.calor>=1){N.casca=0;N.calor=0;N.cascaFoi=w.time;N.cascaVolta=w.time+G.casca.volta;h.chama.casa.lit=true;h.chama.casa.litAt=w.time;h.chama=null;ev(w,'cascaParte');}}
    else if(ph>1&&N.cascaVolta&&w.time>N.cascaVolta&&['idle','emerge'].includes(e.state)){N.casca=1;N.calor=0;N.cascaVolta=0;N.cascaVeio=w.time;ev(w,'cascaVolta');}
  }
  function luzes(w){const e=vivo(w),N=w.room.neve,ph=w.bossState?.phase||1,O=[];if(e&&e.state!=='sumida')O.push({x:e.x,y:e.y,z:40,radius:e.state==='presa'?110:130,color:[[58,96,140],[76,64,140],[140,100,68]][ph-1],soft:true});
    for(const r of N.rachas||[]){const i=Math.min(r.P.length-1,Math.floor(r.t*G.fenda.vel/26));O.push({x:r.P[i][0],y:r.P[i][1],z:6,radius:60,color:[130,210,250],soft:true});}return O;}
  const api={dados,G,LUGARES,ROTEIRO,setup,enter,update,luzes,abrigado,aquecido,lancas,vivo,parte};
  root.AuroraPeakBoss=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

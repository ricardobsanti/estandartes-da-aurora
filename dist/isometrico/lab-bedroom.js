/* Quarto sem Fundo (Capítulo V, fase 8): um quarto de criança em pedaços sobre o vazio. O escuro leva um dos quatro companheiros, sorteado a
 * cada jornada, e a sala tem de ser vencida sem ele.
 *  - quatro travessias, e cada uma aceita dois elementos: a que falta nunca fecha o caminho, só o muda;
 *  - três nós seguram a gaiola. Cada um cede ao elemento que vence o dele, e os três têm de ceder quase juntos: o primeiro se refaz depressa;
 *  - elemento errado num nó aperta todos de novo;
 *  - Bicho de Debaixo: espia sob os móveis e estica o braço. Só a mão é de bater, a não ser que o fogo o faça sair. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js'),Cia=root.AuroraCompanion||require('./companion.js'),{clamp,ev,abre,lado,usa,vence,vencido,COR}=L.kit;
  const ELS=['fire','water','wind','earth'],ILHAS=[[40,236,214,436],[320,72,530,206],[318,482,506,600],[640,236,800,436]],GAIOLA=[424,344],LARGO=17;
  // Quanto dura cada passagem; sem número, fica.
  const TIPOS={raiz:{dura:0},tapete:{dura:15},armario:{dura:0},degraus:{dura:18},gelo:{dura:11},luas:{dura:16},estrelas:{dura:13}};
  const TRAVESSIAS=[
    {id:'q0',por:{water:'raiz',wind:'tapete'},L:[[190,258],[232,250],[262,232],[296,214],[346,184]]},
    {id:'q1',por:{fire:'armario',earth:'degraus'},L:[[190,416],[232,432],[270,460],[300,480],[344,504]]},
    {id:'q2',por:{water:'gelo',earth:'degraus'},L:[[484,502],[530,490],[572,462],[612,436],[664,414]]},
    {id:'q3',por:{fire:'luas',wind:'estrelas'},L:[[506,182],[548,196],[584,222],[616,238],[664,258]]}];
  const NOS=[[448,132],[398,548],[712,286]],TEMPO={abre:.6,junto:13,rapto:.9,pega:.8};
  const TOCAS=[{x:92,y:270,dx:0,dy:1},{x:384,y:117,dx:0,dy:1},{x:470,y:532,dx:-1,dy:0},{x:768,y:404,dx:-1,dy:0}];
  const vela=(x,y)=>['hallLabAbajur',x,y,{r:7,height:34}],movel=(k,x,y,w,d,height,e={})=>[k,x,y,{v:0,r:0,footprint:{w,d},height,...e}];
  S.SALAS.quarto={roam:true,fixed:true,wallTop:126,theme:'lab',gx:9,gy:-1,doors:['w','e'],title:'Quarto sem Fundo',subtitle:'Alguém dormia aqui de luz acesa',
    ambient:'#8a94ac',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:600},doorAt:{w:336,e:336},lab:{lugar:'quarto'},
    props:[['hallGradeLab',790,336,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],movel('hallLabComoda',92,250,56,22,34),movel('hallLabCama',392,90,70,30,40),movel('hallLabBauzao',492,532,26,40,22),movel('hallLabBonecas',782,404,24,42,56),
      ['hallLabArmario',146,408,{r:0,footprint:{w:30,d:24},height:84}],['hallLabCavalinho',344,572,{r:12,height:30}],['hallLabBlocos',500,96,{r:11,height:20}],['hallLabBlocos',62,420,{r:9,height:18}],...NOS.map(([x,y],i)=>['hallLabNo',x,y,{i,r:0,blockers:[],height:0}]),
      vela(150,248),vela(476,88),vela(454,586),vela(772,252),['pedestal',60,376,{record:'lab-quarto'}]],
    lights:[],spawns:[['debaixo',384,117],['breu',430,560],['breu',742,262]]};
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-quarto':{id:'lab-quarto',title:'Riscos no batente',place:'Quarto sem Fundo',
    text:'Cada risco na madeira traz uma data. Eles sobem um dedo por ano e, de repente, param. Acima do último, alguém continuou riscando, sempre na mesma noite, medindo uma altura que ninguém chegou a ter.'}});

  /* ---------- Travessias ---------- */
  const firme=c=>!!c.tipo&&c.k>=.75&&!c.queima,ilha=(x,y)=>ILHAS.findIndex(q=>S.dentro(q,x,y));
  function passa(w,i,el){
    const N=w.room.lab,c=N.trav[i],tipo=TRAVESSIAS[i].por[el];
    if(c.tipo==='raiz'&&el==='fire'){c.queima=true;ev(w,'raizQueima');return true;}
    if(!tipo||c.tipo&&!(c.tipo===tipo&&TIPOS[tipo].dura))return false;
    if(!c.tipo)c.k=0;Object.assign(c,{tipo,t:TIPOS[tipo].dura,at:w.time,quente:0,queima:false,avisou:false});
    ev(w,{raiz:'raizBrota',tapete:'tapeteAbre',armario:'armarioCai',degraus:'pedraSobe',gelo:'neveCongela',luas:'luasAcendem',estrelas:'estrelasDescem'}[tipo],{sobe:true});return true;
  }
  /* ---------- Nós ---------- */
  function aperta(w,como){const N=w.room.lab;for(const n of N.nos)if(!n.preso){n.preso=true;n.at=w.time;}N.prazo=0;N.apertou=w.time;ev(w,como);}
  function corta(w,i,el){
    const N=w.room.lab,n=N.nos[i];if(!N.preso||N.feito||!n.preso)return false;
    if(vence[el]!==n.el){aperta(w,'noAperta');for(const e of w.enemies)if(e.type==='debaixo'&&e.dying<0&&e.state==='escondido')e.prazo=0;return true;}
    n.preso=false;n.at=w.time;if(!N.prazo)N.prazo=TEMPO.junto;const k=N.nos.filter(n=>!n.preso).length;ev(w,'noCede',{n:k});
    if(k===3){N.feito=true;N.feitoAt=w.time;abre(w);ev(w,'gaiolaQuebra',{element:N.refem});Cia.troca(w,N.refem);w.fx.push({kind:'petSolto',x:GAIOLA[0],y:GAIOLA[1],el:N.refem,t:0});}
    return true;
  }
  L.REGRAS.quarto={
    setup(room,seed){const s=Math.abs(Math.floor(seed)),refem=ELS[s%4],outros=ELS.filter(e=>e!==refem),P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][Math.floor(s/4)%6];
      Object.assign(room.lab,{refem,preso:false,visto:0,feito:false,feitoAt:-9,prazo:0,apertou:-9,trav:TRAVESSIAS.map(()=>({tipo:null,k:0,t:0,at:-9})),nos:NOS.map(([x,y],i)=>({x,y,el:vence[outros[P[i]]],preso:true,at:-9}))});},
    chao(room,x,y){const N=room.lab;return ilha(x,y)>=0||!!N.trav&&N.trav.some((c,i)=>firme(c)&&S.perto(TRAVESSIAS[i].L,x,y)<LARGO);},
    luzes(w,out){const N=w.room.lab;for(const p of w.room.props)if(p.kind==='hallLabAbajur')out.push({x:p.x,y:p.y,z:30,radius:118,color:[250,214,160],soft:true});
      ILHAS.forEach(q=>out.push({x:(q[0]+q[2])/2,y:(q[1]+q[3])/2,z:4,radius:150,color:[150,172,214],soft:true},{x:(q[0]+q[2])/2,y:(q[1]+q[3])/2,z:4,radius:112,color:[176,190,222],soft:true}));
      const c=COR[N.refem];out.push({x:GAIOLA[0],y:GAIOLA[1],z:40,radius:N.feito?60:110,color:c,soft:true});for(const n of N.nos)out.push({x:n.x,y:n.y,z:8,radius:n.preso?64:84,color:COR[n.el],soft:true});
      N.trav.forEach((t,i)=>{if(t.tipo){const l=TRAVESSIAS[i].L;for(const m of[l[1],l[3]])out.push({x:m[0],y:m[1],z:4,radius:74,color:t.tipo==='luas'?[250,214,150]:[164,196,226],soft:true});}});},
    alvos(w,por){const N=w.room.lab,h=w.hero,em=ilha(h.x,h.y);TRAVESSIAS.forEach((c,i)=>{for(const q of[c.L[0],c.L[c.L.length-1]])por(q[0],q[1],50,el=>passa(w,i,el),'canalPassa'+i);});if(N.preso&&!N.feito)N.nos.forEach((n,i)=>{if(n.preso&&em>=0)por(n.x,n.y,54,el=>corta(w,i,el),'canalNo'+i);});},
    movel:N=>N.trav.map(c=>firme(c)?c.tipo[0]:'-').join(''),
    update(w,dt){
      const N=w.room.lab,h=w.hero;N.visto+=dt;
      if(!N.preso&&!N.feito&&N.visto>TEMPO.rapto){N.preso=true;N.raptoAt=w.time;ev(w,'escuroPega',{element:N.refem});w.fx.push({kind:'petRapto',x:h.x,y:h.y,el:N.refem,t:0});if(w.pet?.element===N.refem)Cia.troca(w,ELS[(ELS.indexOf(N.refem)+1)%4]);}
      N.trav.forEach((c,i)=>{if(!c.tipo)return;
        if(c.queima){c.k-=dt/.7;if(c.k<=0){c.tipo=null;c.k=0;}return;}
        c.k=Math.min(1,c.k+dt/TEMPO.abre);
        if(c.tipo==='raiz'){const calor=usa(w)==='fire'&&h.state!=='dead'&&S.perto(TRAVESSIAS[i].L,h.x,h.y)<34;c.quente=clamp(c.quente+(calor?dt/TEMPO.pega:-dt/.8));if(c.quente>=1){c.queima=true;ev(w,'raizQueima');}}
        if(TIPOS[c.tipo].dura){c.t-=dt;if(c.t<2.6&&!c.avisou){c.avisou=true;ev(w,'passagemTreme');}if(c.t<=0){ev(w,'passagemSome');c.tipo=null;c.k=0;}}});
      if(N.prazo&&!N.feito){N.prazo-=dt;if(N.prazo<=0)aperta(w,'noRefaz');}
    }
  };
  // Quem está na gaiola não atende ao chamado, nesta sala ou em qualquer outra, até ser salvo.
  L.refem=w=>{if(w.floor?.id!=='lab')return null;const f=w.floor;f.quarto=f.quarto||[...f.rooms.values()].find(r=>r.lab?.lugar==='quarto')||{};const N=f.quarto.lab;return N?.preso&&!N.feito?N.refem:null;};

  /* ---------- Bicho de Debaixo ---------- */
  T.enemies.debaixo={label:'Bicho de Debaixo',hp:260,radius:11,speed:0,sight:999,attackRange:0,windup:.75,lunge:0,lungeSpeed:0,recover:0,damage:19,contactRadius:14,knockResist:1,impactZ:10,material:'cloth',alcance:208,braco:470,volta:120,expulso:2.6,espera:[1.4,2.6],arrasta:78};
  Items.TABLES.debaixo=[['coin',1,14,26],['ember',.6],['tonic',.25]];
  const toca=e=>TOCAS[e.toca],recolhe=(w,e)=>{e.state='recolhe';e.t=0;e.peso=1;ev(w,'debaixoRecolhe');};
  C.registerEnemy('debaixo',{
    spawn(e){e.toca=TOCAS.reduce((m,q,i)=>Math.hypot(q.x-e.x,q.y-e.y)<Math.hypot(TOCAS[m].x-e.x,TOCAS[m].y-e.y)?i:m,0);e.state='escondido';e.t=0;e.prazo=2;e.dir={x:0,y:1};e.lento=0;},
    update(w,e,c,dt){
      const h=w.hero,q=toca(e),na=ilha(h.x,h.y);e.lento=Math.max(0,(e.lento||0)-dt);if(['idle','chase','stagger'].includes(e.state)){e.state='escondido';e.t=0;}
      if(e.state==='escondido'){e.x=q.x;e.y=q.y;
        if(na>=0&&na!==e.toca){e.longe=(e.longe||0)+dt;if(e.longe>1.1){e.toca=na;e.longe=0;e.t=0;e.prazo=1.2;const p=toca(e);e.x=p.x;e.y=p.y;ev(w,'debaixoMuda');}return;}e.longe=0;
        if(e.t>=e.prazo&&h.state!=='dead'&&na===e.toca&&Math.hypot(h.x-q.x,h.y-q.y)<c.alcance){e.state='mira';e.t=0;ev(w,'debaixoMira');}return;}
      if(e.state==='mira'){const m=Math.hypot(h.x-q.x,h.y-q.y)||1;if(e.t<c.windup*.72)e.dir={x:(h.x-q.x)/m,y:(h.y-q.y)/m};e.x=q.x+e.dir.x*8;e.y=q.y+e.dir.y*8;if(e.t>=c.windup){e.state='estica';e.t=0;e.dealt=false;ev(w,'debaixoEstica');}return;}
      if(e.state==='estica'){const d=8+c.braco*e.t,m=Math.min(d,c.alcance);e.x=q.x+e.dir.x*m;e.y=q.y+e.dir.y*m;
        if(!e.dealt&&lado(e,h)<c.contactRadius+T.hero.radius-3&&(h.lift||0)<6){const r=C.hurtHero(w,c.damage,e.x+e.dir.x*10,e.y+e.dir.y*10,e);if(e.state!=='estica')return;if(r){e.dealt=true;e.state='puxa';e.t=0;e.puxou=0;ev(w,'debaixoPega');return;}}
        if(m>=c.alcance||ilha(e.x,e.y)<0)recolhe(w,e);return;}
      if(e.state==='puxa'){const v=Math.min(c.arrasta-e.puxou,170*dt);e.puxou+=v;e.x-=e.dir.x*v;e.y-=e.dir.y*v;if(h.state!=='dead'&&h.state!=='roll'&&h.state!=='jump'){const p=D.sweep(w.room,h.x,h.y,-e.dir.x*v,-e.dir.y*v,T.hero.radius-2,true);if(ilha(p.x,p.y)>=0){h.x=p.x;h.y=p.y;}}if(e.puxou>=c.arrasta-.01||Math.hypot(e.x-q.x,e.y-q.y)<20)recolhe(w,e);return;}
      if(e.state==='recolhe'){if(e.preso2>0){e.preso2-=dt;return;}const m=Math.hypot(q.x-e.x,q.y-e.y),v=Math.min(m,c.volta*(e.lento>0?.4:1)*dt);if(m>2){e.x+=(q.x-e.x)/m*v;e.y+=(q.y-e.y)/m*v;}else{e.state='escondido';e.t=0;e.prazo=c.espera[0]+(e.id*.37+w.time*.17)%1*(c.espera[1]-c.espera[0]);}return;}
      if(e.state==='expulso'){const k=clamp(e.t/.35);e.x=q.x+q.dx*30*k;e.y=q.y+q.dy*30*k;if(e.t>=c.expulso){e.state='escondido';e.t=0;e.prazo=2.4;}}
    },
    hit(w,e,amount){const el=usa(w);
      if(e.state==='escondido'){if(el!=='fire')return null;e.state='expulso';e.t=0;ev(w,'debaixoSai');return Math.round(amount*.5);}
      if(e.state==='expulso')return Math.round(amount*1.3);
      if(el==='water')e.lento=2.5;if(el==='earth'&&e.state==='recolhe'&&!(e.preso2>0)&&e.peso){e.preso2=1.3;e.peso=0;ev(w,'debaixoPesa');}
      if(e.state==='estica'||e.state==='mira')return Math.max(1,Math.round(amount*.6));return amount;},
    hurt(w,e){if(e.state==='puxa')recolhe(w,e);},
    parried(w,e){recolhe(w,e);e.preso2=1.4;e.peso=0;}
  });

  const api={ILHAS,GAIOLA,TRAVESSIAS,TIPOS,NOS,TOCAS,TEMPO,LARGO,firme,ilha,passa,corta,vencido};
  root.AuroraLabBedroom=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

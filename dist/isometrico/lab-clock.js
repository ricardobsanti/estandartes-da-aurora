/* Relógio Parado (Capítulo V, fase 7): quatro engrenagens nos cantos, quatro ponteiros no chão.
 *  - o fogo solta a ferrugem, o vento dá corda, a água gela e freia, a terra crava uma pedra nos dentes;
 *  - pedra em engrenagem rápida é moída; e cada roda travada passa a força dela às outras, que apressam;
 *  - das doze velas em volta do mostrador, uma está acesa, e a cada jornada é outra: os quatro ponteiros têm de parar nela;
 *  - a pedra se esfarela depois de um tempo, e o ponteiro que corre bate em quem estiver no mostrador;
 *  - Cuco Sem Hora: mora nas casinhas da parede, atravessa a sala num voo só e, no chão, precisa de um tempo para levantar. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js'),{clamp,ev,abre,lado,usa,vence}=L.kit,TAU=Math.PI*2;
  const CENTRO=[420,336],RAIO=150,CUBO=20;
  // Voltas por segundo, quanto dura o gelo, quanto dura a corda e o tamanho do ponteiro. A do vento é a mais arisca; a da água guarda o frio.
  const RODAS=[{el:'fire',x:150,y:190,v:.115,gelo:6,corda:40,L:92},{el:'water',x:690,y:180,v:.1,gelo:13,corda:34,L:118},{el:'wind',x:150,y:506,v:.15,gelo:9,corda:46,L:140},{el:'earth',x:686,y:512,v:.085,gelo:9,corda:40,L:66}];
  const TEMPO={pedra:38,vento:4,freio:.32,sopro:2.1,carga:1.14,limiar:.075,folga:.042,bate:12},R=52;
  const lugarDe=(turno,r)=>{const a=-Math.PI*.75+turno*TAU;return[CENTRO[0]+Math.cos(a)*r,CENTRO[1]+Math.sin(a)*r];},volta1=t=>((t%1)+1)%1,longe=(a,b)=>{const d=volta1(a-b);return Math.min(d,1-d);};
  const CASINHAS=[{x:276,y:74,px:276,py:112,lado:'n'},{x:568,y:74,px:568,py:112,lado:'n'},{x:42,y:336,px:80,py:336,lado:'w'}];
  const lanterna=(x,y)=>['hallLabLanterna',x,y,{r:6,height:56}],caixa=(x,y,v)=>['hallLabPendulo',x,y,{v,r:0,footprint:{w:34,d:22},height:84}],sucata=(x,y,v)=>['hallLabSucata',x,y,{v,r:13,height:20}];
  S.SALAS.relogio={roam:true,fixed:true,wallTop:126,theme:'lab',gx:8,gy:-1,doors:['s','e'],title:'Relógio Parado',subtitle:'Doze velas, e só uma tem hora',
    ambient:'#8c9490',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:600},doorAt:{s:420,e:336},lab:{lugar:'relogio'},
    props:[['hallGradeLab',790,336,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],...RODAS.map((q,i)=>['hallLabEngrenagem',q.x,q.y,{i,r:34,height:16}]),...CASINHAS.map((q,i)=>['hallLabCasinha',q.x,q.y,{i,r:0,blockers:[],height:0}]),
      ...Array.from({length:12},(_,n)=>{const [x,y]=lugarDe(n/12,RAIO+17);return['hallLabVelaHora',Math.round(x),Math.round(y),{hora:n,r:5,height:16}];}),
      caixa(420,96,0),caixa(716,98,1),sucata(66,110,0),sucata(300,566,1),sucata(764,420,0),sucata(560,566,2),lanterna(250,96),lanterna(66,424),lanterna(770,258),lanterna(76,574),lanterna(784,470),['pedestal',640,96,{record:'lab-relogio'}]],
    lights:[],spawns:[['cuco',276,112],['cuco',568,112],['cuco',80,336]]};
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-relogio':{id:'lab-relogio',title:'Bilhete do relojoeiro',place:'Relógio Parado',
    text:'O patrão não quis conserto. Mandou parar tudo na hora em que a vela aparecia na janela e disse que, enquanto não passasse daquela hora, ele ainda chegaria a tempo.'}});

  /* ---------- Engrenagens ---------- */
  const travadas=N=>N.rodas.filter(r=>r.estado==='pedra').length;
  function vel(N,i){const q=N.rodas[i],b=RODAS[i];return q.estado!=='gira'?0:b.v*q.lado*(q.gelo>0?TEMPO.freio:1)*(q.vento>0?TEMPO.sopro:1)*TEMPO.carga**travadas(N);}
  const certa=(N,i)=>N.rodas[i].estado==='pedra'&&longe(N.rodas[i].turno,N.hora/12)<=TEMPO.folga;
  function toca(w,i,el){
    const N=w.room.lab,q=N.rodas[i],b=RODAS[i],fx=(kind,e)=>w.fx.push({kind,x:b.x,y:b.y,t:0,...e});if(N.feito)return false;
    if(el==='fire'){
      if(q.estado==='ferrugem'){q.estado='solta';q.at=w.time;ev(w,'engSolta');return true;}
      if(q.estado==='pedra'){q.estado=q.corda>0?'gira':'solta';q.at=w.time;ev(w,'engRacha');return true;}
      if(q.gelo>0){q.gelo=0;fx('puff');ev(w,'engDegela');return true;}return false;}
    if(el==='wind'){if(q.estado!=='solta'&&q.estado!=='gira')return false;const nova=q.estado==='solta';q.estado='gira';q.corda=b.corda;q.vento=TEMPO.vento;q.gelo=0;q.at=w.time;ev(w,'engCorda',{nova});return true;}
    if(el==='water'){if(q.estado!=='gira')return false;q.gelo=b.gelo;q.vento=0;q.at=w.time;ev(w,'engGela');return true;}
    if(q.estado!=='gira'&&q.estado!=='solta')return false;
    if(Math.abs(vel(N,i))>TEMPO.limiar){q.vento=TEMPO.vento;q.gelo=0;q.moeu=w.time;ev(w,'engMoi');return true;} // rápida demais: a pedra vira pó
    q.estado='pedra';q.pedra=TEMPO.pedra;q.gelo=0;q.vento=0;q.at=w.time;ev(w,certa(N,i)?'engCerta':'engSurda',{n:N.rodas.filter((_,j)=>certa(N,j)).length});
    if(N.rodas.every((_,j)=>certa(N,j))){N.feito=true;N.feitoAt=w.time;N.badaladas=0;abre(w);}
    return true;
  }
  L.REGRAS.relogio={
    setup(room,seed){const s=Math.abs(Math.floor(seed)),hora=(s*7+3)%12;
      Object.assign(room.lab,{hora,feito:false,feitoAt:-9,badaladas:0,rodas:RODAS.map((_,i)=>({estado:'ferrugem',turno:volta1(hora/12+.16+(((s&4?3-i:i)+s)%4+((s*(i+3)+i*5)%13)/26)*.17),lado:(s>>i)&1?-1:1,corda:0,gelo:0,vento:0,pedra:0,giro:0,at:-9}))});
      for(const p of room.props)if(p.kind==='hallLabVelaHora')p.acesa=p.hora===hora;},
    luzes(w,out){const N=w.room.lab,[x,y]=lugarDe(N.hora/12,RAIO+17);out.push({x:CENTRO[0],y:CENTRO[1],z:4,radius:N.feito?250:200,color:N.feito?[250,206,130]:[150,168,160],soft:true},{x,y,z:24,radius:78,color:[250,200,120],soft:true});
      if(N.feito)for(let n=0;n<Math.min(12,N.badaladas);n++){const [a,b]=lugarDe(n/12,RAIO+17);if(n!==N.hora)out.push({x:a,y:b,z:24,radius:60,color:[250,200,120],soft:true});}
      N.rodas.forEach((q,i)=>{const b=RODAS[i],c=L.COR[b.el];out.push({x:b.x,y:b.y,z:22,radius:q.estado==='ferrugem'?96:126,color:c.map(v=>Math.round(v*.55+90)),soft:true});});
      for(const q of CASINHAS)out.push({x:q.x-112,y:q.y-112,z:0,radius:84,color:[250,226,184],soft:true},{x:q.x-60,y:q.y-60,z:0,radius:70,color:[244,214,166],soft:true});/* a luz do escuro não conhece altura: recuada, cai sobre a casinha */},
    alvos(w,por){if(!w.room.lab.feito)RODAS.forEach((b,i)=>por(b.x,b.y,74,el=>toca(w,i,el),'canalRoda'+i));}, // só a pedido: golpe de arma não dá corda
    update(w,dt){
      const N=w.room.lab,h=w.hero,dx=h.x-CENTRO[0],dy=h.y-CENTRO[1],d=Math.hypot(dx,dy);
      if(N.feito){const t=w.time-N.feitoAt,b=Math.min(12,Math.floor((t-1.1)/.42)+1);if(b>N.badaladas){N.badaladas=b;ev(w,'relogioBate',{n:b});}
        for(const [i,q]of N.rodas.entries()){q.giro+=dt*.12*q.lado;if(t>1.1)q.turno=volta1(q.turno+dt*[.02,.05,.1,.008][i]);}return;}
      N.rodas.forEach((q,i)=>{
        const b=RODAS[i],v=vel(N,i),antes=q.turno;q.gelo=Math.max(0,q.gelo-dt);q.vento=Math.max(0,q.vento-dt);
        if(q.estado==='pedra'){q.pedra-=dt;if(q.pedra<4&&!q.avisou){q.avisou=true;ev(w,'engTreme');}if(q.pedra<=0){q.estado=q.corda>0?'gira':'solta';q.at=w.time;q.avisou=false;ev(w,'engEsfarela');}return;}
        q.avisou=false;if(!v)return;q.turno=volta1(q.turno+v*dt);q.giro+=v*dt*2;if(!(q.gelo>0))q.corda-=dt;if(q.corda<=0){q.corda=0;q.estado='solta';q.vento=0;ev(w,'engPara');}
        if(Math.floor(antes*12)!==Math.floor(q.turno*12))ev(w,'tique',{i,longe:Math.hypot(h.x-b.x,h.y-b.y)});
        if(Math.abs(v)>TEMPO.limiar&&h.state!=='dead'&&(h.lift||0)<4&&d>CUBO&&d<b.L){ // o ponteiro varre o mostrador
          const [px,py]=lugarDe(q.turno,1),ux=px-CENTRO[0],uy=py-CENTRO[1],s=dx*uy-dy*ux;if(Math.abs(s)<9&&dx*ux+dy*uy>0){const g=Math.sign(v),r=C.hurtHero(w,TEMPO.bate,h.x+uy*g*12,h.y-ux*g*12,null);if(r)ev(w,'ponteiroBate');}}
      });
    }
  };

  /* ---------- Cuco Sem Hora ---------- */
  T.enemies.cuco={label:'Cucos Sem Hora',hp:128,radius:10,speed:0,sight:999,attackRange:0,windup:.7,lunge:0,lungeSpeed:0,recover:0,damage:22,contactRadius:15,knockResist:1,impactZ:20,material:'wood',espera:[1.6,3.4],voo:430,volta:210,chao:1.9,sobra:70};
  Items.TABLES.cuco=[['coin',1,6,15],['ember',.35],['tonic',.1]];
  const casa=e=>CASINHAS[e.casa];
  C.registerEnemy('cuco',{
    spawn(e){e.casa=CASINHAS.reduce((m,q,i)=>Math.hypot(q.px-e.x,q.py-e.y)<Math.hypot(CASINHAS[m].px-e.x,CASINHAS[m].py-e.y)?i:m,0);e.state='dentro';e.t=0;e.prazo=2.2+e.casa*1.1;e.dir={x:0,y:1};e.lift=0;e.frio=0;},
    update(w,e,c,dt){
      const h=w.hero,q=casa(e),B=w.room.bounds;e.frio=Math.max(0,(e.frio||0)-dt);const lento=e.frio>0?.62:1;
      if(e.state==='stagger'||e.state==='idle'||e.state==='chase'){e.state='pousa';e.t=Math.min(e.t,.5);}
      if(e.state==='dentro'){e.x=q.px;e.y=q.py;e.lift=0;if(e.t>=e.prazo&&h.state!=='dead'&&!w.room.lab?.feito&&!w.enemies.some(o=>o!==e&&o.type==='cuco'&&o.dying<0&&o.state==='abre')){e.state='abre';e.t=0;ev(w,'cucoAbre');}return;}
      if(e.state==='abre'){const m=lado(e,h)||1;if(e.t<c.windup*.75)e.dir={x:(h.x-e.x)/m,y:(h.y-e.y)/m};if(e.t>=c.windup){const d=Math.min(620,m+c.sobra);e.voando={x:e.x,y:e.y,tx:clamp(e.x+e.dir.x*d,B.x0+16,B.x1-16),ty:clamp(e.y+e.dir.y*d,B.y0+16,B.y1-16)};e.voando.d=Math.hypot(e.voando.tx-e.x,e.voando.ty-e.y);e.state='voa';e.t=0;e.dealt=false;ev(w,'cucoVoa');}return;}
      if(e.state==='voa'){const v=e.voando,k=clamp(e.t*c.voo*lento/v.d);e.x=v.x+(v.tx-v.x)*k;e.y=v.y+(v.ty-v.y)*k;e.lift=-34*(1-k)-6*Math.sin(k*Math.PI);
        if(!e.dealt&&k>.12&&lado(e,h)<c.contactRadius+T.hero.radius&&(h.lift||0)<20){const r=C.hurtHero(w,c.damage,e.x-e.dir.x*8,e.y-e.dir.y*8,e);if(r)e.dealt=true;}
        if(e.state==='voa'&&k>=1)pousa(w,e);return;}
      if(e.state==='pousa'){e.lift=0;if(e.t>=c.chao+(e.areia||0)){e.areia=0;e.state='volta';e.t=0;ev(w,'cucoVolta');}return;}
      if(e.state==='volta'){const m=Math.hypot(q.px-e.x,q.py-e.y),v=Math.min(m,c.volta*lento*dt);if(m>1){e.dir={x:(q.px-e.x)/m,y:(q.py-e.y)/m};e.x+=e.dir.x*v;e.y+=e.dir.y*v;}e.lift=-Math.min(30,e.t*70);
        if(m<=2){e.state='dentro';e.t=0;e.lift=0;e.prazo=c.espera[0]+(e.id*.41+w.time*.13)%1*(c.espera[1]-c.espera[0]);if(!e.queimou&&e.hp<e.maxHp){e.hp=Math.min(e.maxHp,e.hp+18);ev(w,'cucoCorda');}e.queimou=false;}}
    },
    // Na casinha ninguém o alcança. No ar, só o vento o derruba; no chão, a terra entope a corda, o gelo a deixa lenta e o fogo não o deixa se consertar.
    hit(w,e,amount){const el=usa(w);if(e.state==='dentro'||e.state==='abre'&&e.t<.3)return null;if(el==='water')e.frio=5;if(el==='fire')e.queimou=true;
      if(e.state==='voa'||e.state==='volta'){if(el==='wind'){pousa(w,e);return amount;}return Math.max(1,Math.round(amount*.4));}
      if(el==='earth'&&!e.areia)e.areia=1.3;return Math.round(amount*1.15);},
    hurt(){},
    parried(w,e){pousa(w,e);e.areia=1;}
  });
  function pousa(w,e){e.state='pousa';e.t=0;e.lift=0;e.voando=null;ev(w,'cucoPousa');w.fx.push({kind:'puff',x:e.x,y:e.y,t:0});}

  const api={RODAS,CENTRO,RAIO,CUBO,TEMPO,CASINHAS,R,lugarDe,longe,volta1,vel,certa,toca,pousa,travadas};
  root.AuroraLabClock=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Capítulo IV — Montanha do Silêncio. A Vila Soterrada fica em snowbound-room.js, as outras salas da
 * encosta em slope-rooms.js (enigmas em slope-rules.js) e as minas em mine-rooms.js (mine-rules.js). Para testar: sala.html?prototipo=montanha (desde o sopé) ou =vila.
 *
 * O que é próprio da montanha:
 *  - chamas contadas: um braseiro só acende com a chama tirada de outro, e a Aurora leva uma de cada vez;
 *  - água que corre onde há fogo e congela onde não há (calhas, ponte de gelo, casulo do baú);
 *  - gelo que escorrega, para ela e para os monstros;
 *  - Boneco Esquecido: arremessa a própria cabeça, que volta; abatido, vira um monte de neve e se refaz se ninguém desfizer o monte;
 *  - Lebre-Nevasca: corre por baixo da neve, onde nada a fere, e salta; no gelo e na pedra ela não cava e, se bater neles, fica tonta;
 *  - Apaga-Velas: persegue o fogo, engole a chama e sopra frio; vencido, devolve a chama ao braseiro de onde ela saiu. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
  const Vila=root.AuroraSnowboundRoom||require('./snowbound-room.js'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const Encosta=root.AuroraSlopeRooms||require('./slope-rooms.js'),Regras=root.AuroraSlopeRules||require('./slope-rules.js');
  const Minas=root.AuroraMineRooms||require('./mine-rooms.js'),Escuro=root.AuroraMineRules||require('./mine-rules.js');
  const Abadia=root.AuroraAbbeyRooms||require('./abbey-room.js'),Sino=root.AuroraAbbeyRules||require('./abbey-rules.js');
  const Cume=root.AuroraPeakRooms||require('./peak-room.js'),Alto=root.AuroraPeakRules||require('./peak-rules.js');
  const records={village:Vila.record,...Encosta.records,...Minas.records,...Abadia.records,...Cume.records};
  const rooms={snowbound:Vila.VILA,...Encosta.ROOMS,...Minas.ROOMS,...Abadia.SALAS,...Cume.SALAS},vila=room=>room?.theme==='snowbound',mina=room=>room?.theme==='mine',abadia=room=>room?.theme==='abbey',cume=room=>room?.theme==='peak';
  for(const [a,b]of[...Abadia.LIGA,...Cume.LIGA]){const p=rooms[a],q=rooms[b],d=q.gx>p.gx?'e':q.gx<p.gx?'w':q.gy>p.gy?'s':'n';p.doors=[...new Set([...p.doors,d])];q.doors=[...new Set([...q.doors,{e:'w',w:'e',n:'s',s:'n'}[d]])];}
  const gelo=(room,x,y)=>vila(room)?Vila.gelo(room,x,y):mina(room)?Minas.gelo(room,x,y):abadia(room)?false:cume(room)?Cume.gelo(room,x,y):Encosta.gelo(room,x,y),surface=(room,x,y)=>vila(room)?Vila.surface(x,y,room):mina(room)?Minas.surface(x,y,room):abadia(room)?'stone':cume(room)?Cume.surface(room,x,y):Encosta.surface(x,y,room);
  const isFire=p=>p.kind==='hallBraseiro',fogos=room=>room.props.filter(isFire);

  /* ---------- Chamas e água ---------- */
  function setup(room){
    if(!room.neve)return room;
    if(vila(room))room.vazio=(x,y,r)=>Vila.vazio(room,x,y,r);
    if(vila(room))room.neve={...room.neve,ponte:0,agua:Object.fromEntries(Object.keys(Vila.CALHAS).map(k=>[k,{f:0,q:0}]))};
    const c=room.props.find(p=>p.kind==='hallCasulo');if(c){room.neve.bau=D.piece('chest',c.x,c.y,{lootTable:'mountainChest'});(root.AuroraChapter||require('./chapter.js')).configure(room.neve.bau);}
    if(mina(room))Escuro.setup(room);else if(abadia(room))Sino.setup(room);else if(cume(room))Alto.setup(room);else if(!vila(room))Regras.setup(room);
    return room;
  }
  const aceso=(room,id)=>!!fogos(room).find(p=>p.fogo===id)?.lit;
  function corre(s,quer,dt,vel){if(quer){s.q=Math.min(1,s.q+dt*4);s.f=Math.min(1,s.f+dt*vel);}else{s.q=Math.max(0,s.q-dt*1.4);if(!s.q)s.f=0;}return quer&&s.f>=1;}
  function agua(w,dt){
    const room=w.room,N=room.neve,A=N.agua,b=aceso(room,'b');
    const antes=N.correndo;
    const a0=corre(A.fonte,true,dt,1.6),a1=corre(A.a,a0&&aceso(room,'a'),dt,1.1);
    corre(A.ralo,a1&&b,dt,1.8);const c=corre(A.c,a1&&!b,dt,1.8),v=corre(A.vao,c&&aceso(room,'c'),dt,.75);
    N.correndo=A.a.q>0||A.vao.q>0;if(N.correndo&&!antes)w.events.push({type:'neveAgua'});
    const d=aceso(room,'d'),old=N.ponte;
    if(v&&!d)N.ponte=Math.min(1,N.ponte+dt/2.4);else if(d&&N.ponte>0)N.ponte=Math.max(0,N.ponte-dt/1.6);
    if(old<1&&N.ponte>=1)w.events.push({type:'nevePonte'});if(old===0&&N.ponte>0)w.events.push({type:'neveCongela'});
    const vao=room.props.find(p=>p.vao);if(vao)vao.broken=N.ponte>=1;
    const casulo=room.props.find(p=>p.kind==='hallCasulo');
    if(casulo&&!casulo.broken&&aceso(room,'bau')){if(!casulo.derrete)w.events.push({type:'neveDerrete'});casulo.derrete=Math.min(1,(casulo.derrete||0)+dt/2.6);if(casulo.derrete>=1){casulo.broken=true;room.props.push(N.bau);}}
  }
  const levando=w=>w.hero.chama&&w.hero.chama.room===w.room;
  function apaga(w,p){p.lit=false;w.fx.push({kind:'puff',x:p.x,y:p.y-26,t:0});}
  function acende(w,p){p.lit=true;p.litAt=w.time;w.fx.push({kind:'chestOpen',x:p.x,y:p.y-30,t:0});}
  function target(w){
    const h=w.hero;if(!w.room?.neve)return null;
    let best=null,bd=38;for(const p of fogos(w.room)){const d=Math.hypot(p.x-h.x,p.y-h.y);if(d<bd){bd=d;best=p;}}
    if(mina(w.room)){const q=Escuro.target(w,{levando,apaga});if(q&&(!best||q.d<bd))return q;}
    if(abadia(w.room)){const q=Sino.target(w);if(q&&(!best||q.d<bd))return q;}
    if(cume(w.room)){const q=Alto.target(w);if(q&&(!best||q.d<bd))return q;}
    if(!best)return vila(w.room)||mina(w.room)||abadia(w.room)||cume(w.room)?null:Regras.target(w);
    if(levando(w)&&!best.lit)return{text:'Deixar a chama',act(){acende(w,best);h.chama=null;w.events.push({type:'chamaDeixa'});return true;}};
    if(!levando(w)&&best.lit)return{text:'Levar a chama',act(){apaga(w,best);h.chama={room:w.room,casa:best};w.events.push({type:'chamaPega'});return true;}};
    return null;
  }
  // Quem sai da sala com a chama (ou o Apaga-Velas que a engoliu) deixa a luz voltar ao braseiro de onde ela saiu.
  function devolve(p){if(p)p.lit=true;}
  function enter(w){
    if(mina(w.room))Escuro.enter(w);if(abadia(w.room))Sino.enter(w);Alto.enter(w);Regras.enter(w);
    const h=w.hero;if(h.chama&&h.chama.room!==w.room){devolve(h.chama.casa);h.chama=null;}
    for(const q of w.floor?.rooms?.values?.()||[])if(q.neve)for(const p of fogos(q))if(p.engolida){p.engolida=false;devolve(p);}
  }

  /* ---------- Gelo ---------- */
  function escorrega(w,dt){
    if(w.battle||!(dt>0))return;
    const move=(e,r,pega,solto)=>{
      const v=e.gelo;if(!v||v.room!==w.room||Math.hypot(e.x-v.x,e.y-v.y)>30){e.gelo={room:w.room,x:e.x,y:e.y,vx:0,vy:0};return;}
      const ax=(e.x-v.x)/dt,ay=(e.y-v.y)/dt,sobre=!solto&&gelo(w.room,e.x,e.y);v.qx=ax;v.qy=ay;
      if(!sobre){v.vx=ax;v.vy=ay;}
      else{const k=1-Math.exp(-pega*dt);v.vx+=(ax-v.vx)*k;v.vy+=(ay-v.vy)*k;const m=Math.hypot(v.vx,v.vy);if(m>330){v.vx*=330/m;v.vy*=330/m;}if(m<2&&Math.hypot(ax,ay)<1)v.vx=v.vy=0;
        const p=D.sweep(w.room,e.x,e.y,v.vx*dt-(e.x-v.x),v.vy*dt-(e.y-v.y),r,true);if(p.hit){v.vx*=.4;v.vy*=.4;}e.x=p.x;e.y=p.y;}
      v.x=e.x;v.y=e.y;
    };
    const h=w.hero;move(h,T.hero.radius,2.1,h.state==='jump'||h.state==='dead'||(h.lift||0)>4);
    for(const e of w.enemies)if(e.dying<0&&dados[e.type]&&!e.miniboss&&e.state!=='salta')move(e,(dados[e.type].radius||9)-2,1.6,!!dados[e.type].fly);
  }

  /* ---------- Monstros ---------- */
  const dados={
    boneco:{label:'Bonecos Esquecidos',hp:128,radius:10,speed:50,sight:320,attackRange:46,windup:.6,lunge:.24,lungeSpeed:190,recover:.75,damage:21,contactRadius:12,knockResist:.35,impactZ:22,material:'stone',
      arremesso:{perto:78,longe:210,tira:.62,volta:.4,alcance:190,vel:250,espera:2.6,raio:9},monte:2.6},
    apagavelas:{label:'Apaga-Velas',hp:112,radius:9,speed:64,sight:360,attackRange:58,windup:.62,lunge:.28,lungeSpeed:265,recover:.8,damage:20,contactRadius:12,knockResist:.15,impactZ:30,material:'ichor',
      abre:.7,sopra:.62,sopro:96,frio:2.4},
    lebre:{label:'Lebres-Nevasca',hp:104,radius:9,speed:74,sight:330,attackRange:-1,windup:.5,lunge:.4,lungeSpeed:200,recover:1.05,damage:23,contactRadius:12,knockResist:.1,impactZ:16,material:'stone',
      mergulha:.42,toca:128,treme:.52,salta:.56,alcance:150,raio:24,tonta:1.5},
  };
  Object.assign(T.enemies,dados);
  const vira=(w,e)=>{const x=w.hero.x-e.x,y=w.hero.y-e.y,m=Math.hypot(x,y)||1;e.dir={x:x/m,y:y/m};return m;};
  const rumo=(w,e,c,alvo,dt)=>{const p=Object.create(w);p.hero=alvo;C.updateEco(p,e,{...c,attackRange:-1},dt);};
  function anda(e,x,y){const m=Math.hypot(e.x-x,e.y-y);e.andou=m>.01;if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};}
  const pertoDoFogo=(w,e)=>fogos(w.room).some(p=>p.lit&&Math.hypot(p.x-e.x,p.y-e.y)<58)||!!levando(w)&&Math.hypot(w.hero.x-e.x,w.hero.y-e.y)<40;
  C.registerEnemy('boneco',{
    spawn(e){e.arremessa=1.2;},
    update(w,e,c,dt){
      const x=e.x,y=e.y,A=c.arremesso;e.arremessa-=dt;
      if(e.state==='desfaz'){if(e.t>=.45){e.state='monte';e.t=0;}}
      else if(e.state==='monte'){ // o monte treme antes de se levantar; perto do fogo ele derrete de vez
        if(pertoDoFogo(w,e)){e.derrete=true;C.damageEnemy(w,e,999,0,{x:0,y:1},{hitstop:0,ambient:true});return;}
        if(e.t>=c.monte){e.state='refaz';e.t=0;e.hp=e.chip=Math.round(e.maxHp*.5);w.events.push({type:'bonecoRefaz'});}}
      else if(e.state==='refaz'){if(e.t>=.75){e.state='chase';e.t=0;e.arremessa=1;}}
      else if(e.state==='tira'){vira(w,e);if(e.t>=A.tira){const d=e.dir;e.state='sem';e.t=0;e.cabeca={x:e.x,y:e.y,ox:e.x,oy:e.y,dx:d.x,dy:d.y,s:0,volta:false,hit:false,at:w.time};w.events.push({type:'shot',skin:'boneco'});}}
      else if(e.state==='sem'){if(!e.cabeca){e.state='volta';e.t=0;}}
      else if(e.state==='volta'){if(e.t>=A.volta){e.state='chase';e.t=0;e.arremessa=A.espera;}}
      else{
        const d=Math.hypot(w.hero.x-e.x,w.hero.y-e.y);
        if(e.state==='chase'&&e.arremessa<=0&&e.t>.2&&d>A.perto&&d<A.longe&&D.lineFree(w.room,e,w.hero)){vira(w,e);e.state='tira';e.t=0;}
        else C.updateEco(w,e,c,dt);
      }
      cabeca(w,e,c,dt);anda(e,x,y);
    },
    hit(w,e,amount){
      if(e.state==='monte')return e.hp;                                   // o monte se desfaz com um golpe só
      if(e.state==='desfaz'||e.state==='refaz')return e.state==='desfaz'?null:amount;
      if(e.state==='sem')amount=Math.round(amount*1.5);                      // sem a cabeça ele não vê o golpe chegar
      if(e.hp-amount<=0&&!e.refeito&&!pertoDoFogo(w,e)&&!w.battle){e.refeito=true;e.cai=true;return e.hp-1;}
      return amount;
    },
    hurt(w,e,knock){
      if(e.cai){e.cai=false;e.state='desfaz';e.t=0;e.cabeca=null;w.events.push({type:'bonecoCai'});return;}
      if(['monte','desfaz','refaz','sem','stagger'].includes(e.state)||e.state==='tira'&&(knock||0)<150)return;e.state='stagger';e.t=0;},
    parried(w,e,away){e.state='stagger';e.t=-.6;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  // A cabeça vai em linha reta, desacelera e volta para o dono; fere uma vez em cada sentido.
  function cabeca(w,e,c,dt){
    const k=e.cabeca;if(!k)return;const A=c.arremesso,h=w.hero;k.at+=dt;
    if(!k.volta){const v=A.vel*(1-.62*(k.s/A.alcance));k.x+=k.dx*v*dt;k.y+=k.dy*v*dt;k.s+=v*dt;if(k.s>=A.alcance||D.solidAt(w.room,k.x,k.y,3)){k.volta=true;k.hit=false;}}
    else{const dx=e.x-k.x,dy=e.y-k.y,m=Math.hypot(dx,dy)||1;k.v=Math.min(A.vel*1.15,(k.v||60)+420*dt);if(m<=k.v*dt+6){e.cabeca=null;return;}k.x+=dx/m*k.v*dt;k.y+=dy/m*k.v*dt;}
    if(!k.hit&&(h.lift||0)<12&&Math.hypot(h.x-k.x,h.y-k.y)<A.raio+T.hero.radius){const r=C.hurtHero(w,Math.round(c.damage*.85),k.x,k.y,e);if(r){k.hit=true;if(r==='parried'){k.volta=true;e.state='stagger';e.t=-.9;e.cabeca=null;}}}
  }
  function larga(w,e){if(!e.chama)return;const p=e.chama;e.chama=null;p.engolida=false;p.lit=true;p.litAt=w.time;w.fx.push({kind:'chestOpen',x:p.x,y:p.y-30,t:0});w.events.push({type:'chamaVolta'});}
  C.registerEnemy('apagavelas',{
    spawn(e){e.fome=1;},
    update(w,e,c,dt){
      const x=e.x,y=e.y,h=w.hero;e.fome-=dt;
      const alvo=!e.chama&&e.fome<=0?(levando(w)?h:fogos(w.room).filter(p=>p.lit&&Math.hypot(p.x-e.x,p.y-e.y)<260&&!D.blockedLocal(w.room,p.x+18,p.y+18,7,false)).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0]):null;
      if(e.state==='come'){ // cobre o braseiro com o cone; um golpe nessa hora interrompe
        if(!e.presa?.lit){e.state='chase';e.t=0;}
        else if(e.t>=.85){e.presa.lit=false;e.presa.engolida=true;e.chama=e.presa;e.state='recover';e.t=0;e.fome=4;w.fx.push({kind:'puff',x:e.presa.x,y:e.presa.y-26,t:0});w.events.push({type:'chamaRouba'});}}
      else if(e.state==='abre'){vira(w,e);if(e.t>=c.abre){e.state='sopra';e.t=0;e.soprou=false;w.events.push({type:'apagaSopra'});}}
      else if(e.state==='sopra'){
        const dx=h.x-e.x,dy=h.y-e.y,m=Math.hypot(dx,dy)||1,frente=(dx*e.dir.x+dy*e.dir.y)/m;
        if(!e.soprou&&m<c.sopro*clamp(e.t/.22)&&frente>.8&&D.lineFree(w.room,e,h)&&C.hurtHero(w,Math.round(c.damage*.9),e.x,e.y,e)===true){e.soprou=true;h.frio=c.frio;}
        if(e.t>=c.sopra){e.state='recover';e.t=0;}}
      else if(e.state==='chase'&&alvo&&alvo!==h){
        const d=Math.hypot(alvo.x-e.x,alvo.y-e.y);if(d<30){e.presa=alvo;e.state='come';e.t=0;e.dir={x:(alvo.x-e.x)/(d||1),y:(alvo.y-e.y)/(d||1)};}
        else rumo(w,e,c,{x:alvo.x+18,y:alvo.y+18},dt);}
      else if(e.state==='chase'&&e.chama&&e.t>.3&&Math.hypot(h.x-e.x,h.y-e.y)<c.sopro*.85&&D.lineFree(w.room,e,h)){vira(w,e);e.state='abre';e.t=0;}
      else{
        const antes=e.dealt;C.updateEco(w,e,c,dt);
        if(e.state==='lunge'&&e.dealt&&!antes&&levando(w)&&!e.chama){const p=h.chama.casa;h.chama=null;p.engolida=true;e.chama=p;e.fome=4;w.events.push({type:'chamaRouba'});}
      }
      anda(e,x,y);
    },
    hit(w,e,amount){if(e.hp-amount<=0)larga(w,e);return amount;},
    hurt(w,e){if(e.state==='stagger')return;e.state='stagger';e.t=0;e.presa=null;e.fome=Math.max(e.fome,.8);},
    parried(w,e,away){e.state='stagger';e.t=-.6;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  // Lebre-Nevasca: chase → mergulha → toca (sob a neve) → treme → salta → recover. Só a neve lhe dá passagem.
  const naNeve=(w,e)=>surface(w.room,e.x,e.y)==='snow';
  C.registerEnemy('lebre',{
    spawn(e){e.folego=.5;},
    update(w,e,c,dt){
      const x=e.x,y=e.y,h=w.hero,d=Math.hypot(h.x-e.x,h.y-e.y);e.folego-=dt;
      if(e.state==='mergulha'){if(e.t>=c.mergulha){e.state='toca';e.t=0;}}
      else if(e.state==='toca'){
        if(!naNeve(w,e)){e.state='tonta';e.t=0;w.events.push({type:'lebreBate'});w.fx.push({kind:'dust',x:e.x,y:e.y,t:0});}
        else if((d<74&&e.t>.35||e.t>4.5)&&D.lineFree(w.room,e,h)){vira(w,e);e.state='treme';e.t=0;w.events.push({type:'lebreTreme'});}
        else{e.state='chase';const t=e.t;e.t=.1;C.updateEco(w,e,{...c,speed:c.toca,attackRange:-1},dt);e.state='toca';e.t=t;}}
      else if(e.state==='treme'){if(e.t<c.treme*.75)vira(w,e);if(e.t>=c.treme){const m=Math.min(c.alcance,d+12);e.pulo={vx:e.dir.x*m/c.salta,vy:e.dir.y*m/c.salta};e.state='salta';e.t=0;e.dealt=false;w.events.push({type:'lebreSalta'});}}
      else if(e.state==='salta'){
        const p=D.sweep(w.room,e.x,e.y,e.pulo.vx*dt,e.pulo.vy*dt,c.radius-2,false);e.x=p.x;e.y=p.y;const k=clamp(e.t/c.salta);e.lift=34*4*k*(1-k)/1.6;
        if(!e.dealt&&k>.45&&(h.lift||0)<14&&Math.hypot(h.x-e.x,h.y-e.y)<c.contactRadius+T.hero.radius){const r=C.hurtHero(w,c.damage,e.x,e.y,e);if(r)e.dealt=true;}
        if(e.state==='salta'&&k>=1){e.lift=0;e.state='recover';e.t=0;e.folego=1.4;w.fx.push({kind:'dust',x:e.x,y:e.y,t:0});w.events.push({type:'lebreCai'});
          if(!e.dealt&&(h.lift||0)<8&&Math.hypot(h.x-e.x,h.y-e.y)<c.raio)C.hurtHero(w,Math.round(c.damage*.6),e.x,e.y,e);}}
      else if(e.state==='recover'){if(e.t>=c.recover){e.state='chase';e.t=0;}}
      else if(e.state==='tonta'){if(e.t>=c.tonta){e.state='chase';e.t=0;e.folego=1;}}
      else if(e.state==='chase'&&e.folego<=0&&e.t>.2&&naNeve(w,e)){e.state='mergulha';e.t=0;w.events.push({type:'lebreMergulha'});}
      else if(e.state==='chase'&&!naNeve(w,e)&&d<70&&e.folego<=0){vira(w,e);e.state='treme';e.t=0;e.folego=1.5;}
      else C.updateEco(w,e,c,dt);
      if(e.state!=='salta')e.lift=0;
      const m=Math.hypot(e.x-x,e.y-y);if(m>.01&&['chase','toca'].includes(e.state))e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){if(e.state==='toca'||e.state==='mergulha'&&e.t>.2)return null;if(e.state==='tonta')amount=Math.round(amount*1.4);return amount;},
    hurt(w,e){e.lift=0;if(e.state==='tonta')return;e.state='stagger';e.t=0;e.folego=Math.max(e.folego,.5);},
    parried(w,e,away){e.lift=0;e.state='stagger';e.t=-.7;e.vx=-away.x*150;e.vy=-away.y*150;}
  });
  Items.TABLES.lebre=[['coin',1,3,10],['ore',.4],['tonic',.08]];Items.TABLES.boneco=[['coin',1,4,11],['ore',.5],['tonic',.08]];Items.TABLES.apagavelas=[['coin',1,4,11],['ember',.5],['tonic',.08]];

  /* ---------- Quadro ---------- */
  function update(w,dt){
    if(!w.room?.neve||w.battle)return;const h=w.hero;
    if(mina(w.room))Escuro.update(w,dt,{levando,devolve});else if(abadia(w.room))Sino.update(w,dt,{levando,devolve,brota:Escuro.brota,abre:Escuro.abre});else if(cume(w.room))Alto.update(w,dt,{levando,devolve,brota:Escuro.brota,abre:Escuro.abre});else if(vila(w.room))agua(w,dt);else Regras.update(w,dt,{levando,devolve});
    escorrega(w,dt);
    if(h.amarrada>0){h.amarrada-=dt;h.slow=Math.min(h.slow??1,.45);if(h.state==='roll')h.amarrada-=dt*3;}
    if(h.frio>0){h.frio-=dt;h.slow=Math.min(h.slow??1,.62);}
    if(!vila(w.room))return;
    // A ponte some debaixo dos pés de quem a derrete: volta-se para a margem mais próxima.
    if(w.room.neve.ponte<1&&Vila.vazio(w.room,h.x,h.y,2)&&Vila.dentro(Vila.VAO,h.x,h.y))h.x=h.x>640?Vila.VAO[2]+14:Vila.VAO[0]-14;
    for(const e of w.enemies)if(e.dying<0&&w.room.neve.ponte<1&&Vila.dentro(Vila.VAO,e.x,e.y)&&Vila.vazio(w.room,e.x,e.y,1))e.x=e.x>640?Vila.VAO[2]+16:Vila.VAO[0]-16;
  }
  function lights(w){
    const out=[];if(!w.room?.neve)return out;const F=[243,169,88];
    for(const p of fogos(w.room))if(p.lit){const k=p.litAt!==undefined?clamp((w.time-p.litAt)/.6):1;out.push({x:p.x,y:p.y,z:34,radius:150*(.3+.7*k),color:F,fire:true});}
    for(const p of w.room.props)if(p.kind==='hallLampiaoNeve'&&p.lit){const k=p.litAt!==undefined?clamp((w.time-p.litAt)/.5):1;out.push({x:p.x+8,y:p.y,z:50,radius:170*(.3+.7*k),color:F,fire:true});}
    for(const p of w.room.props)if(p.kind==='hallCarro'&&p.lit)out.push({x:p.x,y:p.y,z:28,radius:130,color:F,fire:true});
    if(abadia(w.room))out.push(...Sino.luzes(w));if(cume(w.room))out.push(...Alto.luzes(w));
    if(levando(w))out.push({x:w.hero.x,y:w.hero.y,z:20,radius:118,color:F,hero:true});
    for(const e of w.enemies)if(e.chama&&e.dying<0)out.push({x:e.x,y:e.y,z:30,radius:74,color:F,soft:true});
    return out;
  }
  function build(w){ // o capítulo inteiro, do sopé ao coração da geleira; ?prototipo=vila e outros começam no meio, com as passagens dos mini-chefes abertas
    const Ch=root.AuroraChapter||require('./chapter.js'),mapa=new Map();
    for(const [id,def]of Object.entries(rooms)){
      const luta=w.prototype&&def.miniboss&&{...def,spawns:def.spawns.filter(s=>!['carneiro','aranha','monge'].includes(s[0])||root.AuroraTurnBattle?.isBoss(s[0])),miniboss:{...def.miniboss,gate:def.miniboss.gate==='n'?null:'w'}};
      mapa.set(D.key(def.gx,def.gy),Ch.makeRoom(id,{...(luta||def),props:def.props.map(([k,x,y,e])=>e?.record?[k,x,y,{...e,record:records[e.record]}]:[k,x,y,e])}));
    }
    const lugar=w.prototype==='vila'?'snowbound':['ninho','campanario'].includes(w.prototype)?w.prototype:rooms[w.lugar]?w.lugar:'sope';
    w.floor={id:'mountain',seed:4804,randomized:false,rooms:mapa,start:[...mapa.values()].find(r=>r.id===lugar),exit:[...mapa.values()].find(r=>r.boss),label:'Montanha do Silêncio · Capítulo IV',chapter:true,encounter,difficulty:Ch.DIFFICULTY.mountain,prototype:w.prototype};
    w.recordCatalog=Object.values(records);w.hazards=[];w.tide={level:0,phase:'low',t:0,wet:()=>false};
  }
  const encounter={title:'Guardiã da Geleira',caption:'A que prometeu esperar',scroll:'Pergaminho do Silêncio',phases:[{name:'Vigília',light:'#8ad4f4',white:'#eafcff'},{name:'Véu Aberto',light:'#b8a0ff',white:'#f8f0ff'},{name:'Grande Frio',light:'#ffc07c',white:'#fff0b8'}]};
  const api={id:'mountain',title:'Montanha do Silêncio',guardian:encounter.title,encounter,rooms,records,enemyData:{...dados,...Escuro.dados,...Sino.dados,...Alto.dados},setup,enter,target,update,lights,surface,build,levando,fogos,aceso};
  root.AuroraMountain=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

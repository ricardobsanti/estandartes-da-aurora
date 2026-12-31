/* Escadaria das Velas (Capítulo V, fase 9): nove lances e uma chama só, levada na mão.
 *  - vento e água perto da chama a apagam, e o companheiro de vento ou de água também: cada lance se prepara antes e se atravessa depois;
 *  - sopro: a terra tapa a boca da pedra por um tempo; bica: a água a congela por um tempo;
 *  - vão: a semente vira raiz com água e pedra com terra, e a chama queima a raiz viva; balsa: o vento dá corda e ela parte pouco depois;
 *  - treva: onde ela mora, corre atrás de quem leva a luz; com o fogo por perto, hesita;
 *  - a vela acesa fica acesa, e dela se pode buscar a chama outra vez. Vela que não receber essa chama não aceita outra. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),{clamp,ev,abre,lado,usa,brota}=L.kit;
  const M=58,LARG=26,PATAMAR=[[120,690],[340,690],[560,690],[780,690],[780,420],[560,420],[340,420],[120,420],[120,150],[780,150]],LARGO=17;
  const TEMPO={sopra:3.1,cala:.7,muro:15,gelo:11,corda:4.2,vai:2.2,fica:4.5,brota:.9,pega:1,treva:[92,66],atraso:120,recusa:1.4};
  const PERM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],BAIXO=[['sopro'],['bica'],['vao']],MEIO=[['balsa'],['bica','sopro'],['vao','treva']];
  // O último lance é comprido e junta tudo, um perigo a cada trecho.
  const lances=s=>[...PERM[s%6].map(i=>BAIXO[i]),['treva','sopro'],...PERM[Math.floor(s/6)%6].map(i=>MEIO[i]),['balsa','sopro'],['sopro','vao','bica','treva']];
  const cirio=([x,y],i)=>['hallLabCirio',x,y,{i,r:9,height:i===0||i===9?52:44}],toco=(x,y,v)=>['hallLabCotos',x,y,{v,r:0,blockers:[],height:16}];
  S.SALAS.escadaria={roam:true,fixed:true,wallTop:126,theme:'lab',gx:10,gy:-1,doors:['w','e'],title:'Escadaria das Velas',subtitle:'Uma chama só, e ela tem de chegar inteira',
    ambient:'#988e88',dark:true,breu:true,bounds:{x0:40,y0:72,x1:860,y1:770},doorAt:{w:690,e:150},lab:{lugar:'escadaria'},
    props:[['hallGradeLab',850,150,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],...PATAMAR.map(cirio),...PATAMAR.slice(1).flatMap((_,i)=>[0,1].map(n=>['hallLabPerigo',0,0,{i,n,r:0,blockers:[],height:0}])),
      toco(76,744,0),toco(168,742,1),toco(296,646,2),toco(384,738,0),toco(516,646,1),toco(826,738,2),toco(826,646,0),toco(826,466,1),toco(600,374,2),toco(516,466,0),toco(296,374,1),toco(74,374,2),toco(74,108,0),toco(166,108,1),toco(738,108,2),['pedestal',76,642,{record:'lab-escadaria'}]],
    lights:[],spawns:[['breu',590,720],['breu',812,452],['mariposaoca',530,390],['mariposaoca',370,450],['semrosto',150,452],['breu',88,182]]};
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-escadaria':{id:'lab-escadaria',title:'Conta de velas',place:'Escadaria das Velas',
    text:'Uma por noite, desde a primeira. Quem as contava escreveu ao lado de cada número a mesma palavra, "hoje", e no dia seguinte a riscou. A última não está riscada.'}});

  /* ---------- Geometria ---------- */
  // Lance i vai do patamar i ao i+1; u é a distância desde a beira do primeiro.
  function trecho(i){const a=PATAMAR[i],b=PATAMAR[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d;return{a,b,ux,uy,d,L:d-M*2,em:(u,v=0)=>[a[0]+ux*(M+u)-uy*v,a[1]+uy*(M+u)+ux*v]};}
  const costas=q=>q.ux<0?1:-1; // de que lado do lance fica a parede de onde vêm o sopro e a água
  const TRECHO=PATAMAR.slice(1).map((_,i)=>trecho(i)),local=(i,x,y)=>{const q=TRECHO[i],dx=x-q.a[0],dy=y-q.a[1];return[dx*q.ux+dy*q.uy-M,-dx*q.uy+dy*q.ux];};
  const patamar=(x,y)=>PATAMAR.findIndex(([a,b])=>Math.abs(x-a)<=M&&Math.abs(y-b)<=M);
  // Onde cada perigo fica no lance.
  function lugares(tipos,l){const n=tipos.filter(t=>t!=='treva'),faixa=l/n.length;return tipos.map(t=>{if(t==='treva')return{tipo:t};const k=n.indexOf(t),m=faixa*(k+.5);return t==='vao'||t==='balsa'?{tipo:t,de:n.length>1&&t==='vao'?m-44:t==='balsa'&&n.length>1?0:m-l*.5+2,ate:n.length>1&&t==='vao'?m+44:t==='balsa'&&n.length>1?l*.62:m+l*.5-2}:{tipo:t,m:t==='sopro'&&tipos.includes('balsa')?l*.84:m,meia:t==='sopro'?17:11};});}
  const balsaU=(p)=>{const k=clamp(p.k||0),e=k*k*(3-2*k);return p.de+22+(p.ate-p.de-44)*e;};
  const firme=p=>(p.estado==='viva'||p.estado==='pedra')&&p.k>=1;
  const linha=(i,p)=>{const q=TRECHO[i];return[q.em(p.de-14),q.em(p.de+(p.ate-p.de)*.33,6),q.em(p.de+(p.ate-p.de)*.66,-6),q.em(p.ate+14)];};

  /* ---------- Chama ---------- */
  function apaga(w,como='chamaMorre'){const N=w.room.lab;if(!N.leva)return;N.leva=false;N.treva=null;N.apagou=w.time;w.fx.push({kind:'puff',x:w.hero.x,y:w.hero.y-20,t:0});ev(w,como);}
  function acende(w,i){const N=w.room.lab;N.velas[i]=true;N.acendeu[i]=w.time;N.leva=false;N.treva=null;N.ultima=Math.max(N.ultima,i);const n=N.velas.filter(Boolean).length-1;ev(w,'cirioAcende',{n});
    if(i===9){N.feito=true;N.feitoAt=w.time;abre(w);}else if((i===3||i===6)&&!N.veio[i]){N.veio[i]=true;brota(w,TRECHO[i].em(-30,30));brota(w,TRECHO[i].em(-30,-30));}}
  function junto(w){const h=w.hero,i=PATAMAR.findIndex(([x,y])=>Math.hypot(x-h.x,y-h.y)<34);return i;}

  L.REGRAS.escadaria={
    setup(room,seed){const s=Math.abs(Math.floor(seed)),N=room.lab;Object.assign(N,{lances:lances(s).map((t,i)=>lugares(t,TRECHO[i].L).map((p,k)=>Object.assign(p,{estado:p.tipo==='vao'?'semente':null,k:0,t:0,at:-9,fase:(s*3+i*5+k*7)%4}))),velas:PATAMAR.map((_,i)=>i===0),acendeu:PATAMAR.map(()=>-9),recusa:PATAMAR.map(()=>-9),veio:{},leva:false,apagou:-9,treva:null,ultima:0,feito:false,feitoAt:-9});
      N.lances.forEach((L0,i)=>L0.forEach(p=>{if(p.tipo==='vao'){p.id='e'+i+'s'+s%36;p.L=linha(i,p);}}));
      for(const p of room.props)if(p.kind==='hallLabPerigo'){const l=N.lances[p.i].filter(q=>q.tipo==='sopro'||q.tipo==='bica')[p.n];p.qual=l||null;[p.x,p.y]=l?TRECHO[p.i].em(l.m):[-900,-900];}},
    chao(room,x,y){if(patamar(x,y)>=0)return true;const N=room.lab;for(let i=0;i<9;i++){const [u,v]=local(i,x,y);if(u<-1||u>TRECHO[i].L+1||Math.abs(v)>LARG+8)continue;const p=N.lances?.[i].find(p=>(p.tipo==='vao'||p.tipo==='balsa')&&u>p.de&&u<p.ate);if(!p)return Math.abs(v)<=LARG;
        if(p.tipo==='balsa')return Math.abs(v)<=LARG&&Math.abs(u-balsaU(p))<=23;return firme(p)&&S.perto(p.L,x,y)<LARGO;}return false;},
    luzes(w,out){const N=w.room.lab,h=w.hero;PATAMAR.forEach(([x,y],i)=>{const k=N.velas[i]?clamp((w.time-N.acendeu[i])/.8):0;out.push({x,y,z:4,radius:92,color:[150,140,150],soft:true});if(k)out.push({x,y,z:40,radius:132*(.4+.6*k),color:[250,206,140],fire:true});});
      if(N.leva)out.push({x:h.x,y:h.y,z:30,radius:usa(w)==='fire'?168:120,color:[250,200,120],fire:true});
      N.lances.forEach((L0,i)=>{const [x,y]=TRECHO[i].em(TRECHO[i].L/2);out.push({x,y,z:4,radius:i===8?120:84,color:[132,130,150],soft:true});if(i===8)for(const u of[.2,.8]){const [a,b]=TRECHO[i].em(TRECHO[i].L*u);out.push({x:a,y:b,z:4,radius:110,color:[132,130,150],soft:true});}});},
    alvos(w,por){const N=w.room.lab;
      N.lances.forEach((L0,i)=>{const q=TRECHO[i],n=L0.filter(p=>p.tipo!=='treva').length;L0.forEach(p=>{if(p.tipo==='treva')return;const act=el=>age(w,i,p,el),id='canal'+p.tipo+i;
        if(p.tipo==='vao'){for(const m of[p.L[0],p.L[3]])por(m[0],m[1],40,act,id);return;}
        if(p.tipo==='balsa'){for(const [x,y]of[q.em(p.de-10),q.em(p.ate+10)])por(x,y,46,act,id);return;}
        const v=n>1?p.tipo==='sopro'?-20:20:0;for(const s of[-1,1]){const [x,y]=q.em(p.m+s*(p.meia+26),v);por(x,y,42,act,id);}});});
      if(!N.feito)PATAMAR.forEach(([x,y],i)=>{if(!N.velas[i]&&usa(w)==='fire'&&!N.leva)por(x,y,34,()=>{N.recusa[i]=w.time;ev(w,'velaRecusa');return true;},'canalCirio'+i);});},
    acao(w){const N=w.room.lab,h=w.hero,i=junto(w);if(i<0||N.feito||h.state==='dead')return null;const [x,y]=PATAMAR[i],at={x,y};
      if(!N.leva&&N.velas[i]&&(i===N.ultima||usa(w)==='fire'||usa(w)==='earth'))return{text:'Pegar a chama',at,act:()=>{N.leva=true;N.pegouAt=w.time;ev(w,'chamaPega');if(['wind','water'].includes(usa(w)))apaga(w);return true;}};
      if(N.leva&&!N.velas[i])return{text:'Acender a vela',at,act:()=>{acende(w,i);return true;}};return null;},
    chamas:()=>[],
    movel:N=>N.lances.map(L0=>L0.map(p=>p.tipo==='vao'?(firme(p)?'r':'-'):p.tipo==='balsa'?Math.round(balsaU(p)/8):'').join('')).join('|'),
    enter(w){const N=w.room.lab;N.leva=false;N.treva=null;},
    update(w,dt){
      const N=w.room.lab,h=w.hero,em=patamar(h.x,h.y),el=usa(w),vivo=h.state!=='dead';if(em>=0&&vivo&&h.state==='move')w.lab={x:PATAMAR[em][0]+(PATAMAR[em][0]>400?-24:24),y:PATAMAR[em][1]+20};
      if(!vivo||N.leva&&(el==='wind'||el==='water'))apaga(w);if(N.leva&&N.vida!==undefined&&h.hp<N.vida)apaga(w);N.vida=h.hp;
      N.lances.forEach((L0,i)=>{const q=TRECHO[i],[u,v]=local(i,h.x,h.y),no=em<0&&Math.abs(v)<=LARG+8&&u>-4&&u<q.L+4;for(const p of L0){
        if(p.tipo==='sopro'){p.muro=Math.max(0,(p.muro||0)-dt);if(p.muro>0&&p.muro<3&&!p.avisou){p.avisou=true;ev(w,'passagemTreme');}if(!(p.muro>0))p.avisou=false;p.fase=(p.fase+dt)%(TEMPO.sopra+TEMPO.cala);p.on=!(p.muro>0)&&p.fase<TEMPO.sopra;
          if(p.on&&no&&Math.abs(u-p.m)<p.meia){if(N.leva)apaga(w);if(vivo&&h.state!=='roll'&&h.state!=='jump'){const s=costas(q),nv=v-s*30*dt;if(Math.abs(nv)<LARG-7){const [a,b]=q.em(u,nv);h.x=a;h.y=b;}}}}
        if(p.tipo==='bica'){if(p.gelo>0){p.gelo-=dt*(N.leva&&Math.hypot(...sub(q.em(p.m),h))<46?2.2:1);if(p.gelo<2.6&&!p.avisou){p.avisou=true;ev(w,'geloEstala',{n:3});}if(p.gelo<=0){p.gelo=0;p.at=w.time;ev(w,'bicaSolta');}}else{p.avisou=false;if(N.leva&&no&&Math.abs(u-p.m)<p.meia)apaga(w);}}
        if(p.tipo==='vao'){
          if(p.estado==='viva'){p.k=Math.min(1,p.k+dt/TEMPO.brota);const calor=(N.leva||el==='fire')&&vivo&&S.perto(p.L,h.x,h.y)<36;p.quente=clamp((p.quente||0)+(calor?dt/TEMPO.pega:-dt/.8));if(p.quente>=1){p.estado='queima';ev(w,'raizQueima');}}
          else if(p.estado==='queima'){p.k-=dt/.7;if(p.k<=0){p.k=0;p.quente=0;p.estado='semente';}}}
        if(p.tipo==='balsa'&&p.vai){const antes=balsaU(p),em2=no&&Math.abs(u-antes)<=23;p.t+=dt;const f=p.vai;
          if(f==='corda'&&p.t>=TEMPO.corda){p.vai='anda';p.t=0;p.de0=p.k>.5?1:0;ev(w,'ponteAnda');}
          else if(f==='anda'){p.k=p.de0?1-clamp(p.t/TEMPO.vai):clamp(p.t/TEMPO.vai);const d=balsaU(p)-antes;if(em2&&vivo){h.x+=q.ux*d;h.y+=q.uy*d;}for(const e of w.enemies){if(e.dying>=0)continue;const [a,b]=local(i,e.x,e.y);if(Math.abs(b)<=LARG&&Math.abs(a-antes)<=23){e.x+=q.ux*d;e.y+=q.uy*d;}}if(p.t>=TEMPO.vai){p.k=p.de0?0:1;p.vai=null;p.t=0;p.at=w.time;ev(w,'pontePara');}}}
      }
      // A treva acorda quando a chama entra no lance dela e só some quando a perde ou quando a vela a espanta.
      if(N.leva&&no&&!N.treva&&L0.some(p=>p.tipo==='treva')&&!N.velas[i+1]){N.treva={i,s:Math.max(-M*2,u-TEMPO.atraso),at:w.time};ev(w,'trevaAcorda');}});
      const t=N.treva;if(t){if(!N.leva){N.treva=null;return;}t.s+=TEMPO.treva[el==='fire'?1:0]*dt;const [u]=local(t.i,h.x,h.y);if(t.s>=u-6){C.hurtHero(w,14,...TRECHO[t.i].em(t.s-20),null);ev(w,'trevaPega');apaga(w);}}
    }
  };
  const sub=([x,y],h)=>[x-h.x,y-h.y];
  function age(w,i,p,el){
    if(p.tipo==='sopro'&&el==='earth'){p.muro=TEMPO.muro;p.at=w.time;p.avisou=false;ev(w,'pedraSobe',{sobe:true});return true;}
    if(p.tipo==='bica'){if(el==='water'){p.gelo=TEMPO.gelo;p.at=w.time;p.avisou=false;ev(w,'neveCongela');return true;}if(el==='fire'&&p.gelo>0){p.gelo=.01;return true;}}
    if(p.tipo==='vao'){
      if(el==='water'){if(p.estado==='pedra'){p.estado='semente';p.k=0;ev(w,'raizDesfaz');return true;}if(p.estado!=='semente')return false;p.estado='viva';p.k=0;p.quente=0;ev(w,'raizBrota');return true;}
      if(el==='earth'&&p.estado==='viva'&&p.k>=1){p.estado='pedra';ev(w,'raizPedra');return true;}
      if(el==='fire'&&p.estado==='viva'){p.estado='queima';ev(w,'raizQueima');return true;}}
    if(p.tipo==='balsa'&&el==='wind'&&!p.vai){p.vai='corda';p.t=0;p.at=w.time;ev(w,'velasGiram');return true;}
    return false;
  }
  const api={PATAMAR,M,LARG,TRECHO,TEMPO,PERM,lances,local,patamar,balsaU,firme,acende,apaga,age,costas};
  root.AuroraLabStairs=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

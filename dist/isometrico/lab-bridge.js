/* Ponte dos Sussurros (Capítulo V, fase 4): quatro pedaços de ponte soltos no vazio, cada um no seu trilho de corda.
 *  - vento: empurra o pedaço até a próxima parada (na ponta do trilho, ele volta); quem estiver em cima vai junto;
 *  - terra: enche o pedaço de pedra e ele não sai mais do lugar. Só há peso para dois: o terceiro solta o mais antigo;
 *  - a rajada da sala leva de volta para casa tudo o que ficou solto;
 *  - a grade só sobe enquanto os dois sinos estiverem presos debaixo de um pedaço pesado, e fica aberta quando ela chega à outra margem. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),{clamp,ev,abre}=L.kit;
  const X0=200,LARG=100,Y=[150,336,522],MEIO=44,CASA=[2,0,2,0],ABERTO=[[2],[0],[2]],MARGEM=1; // ABERTO[i]: a linha em que se passa do pedaço i para o seguinte
  // Onde pendem os dois sinos; a cada jornada, um par (todos conferidos por busca: 21 ou 22 passos, nenhum estado sem saída).
  const SINOS=[[[0,0],[1,2]],[[0,0],[2,0]],[[1,2],[2,0]],[[0,1],[1,2]]];
  const TERRA=[[40,72,146,600],[40,262,200,410],[654,72,760,600],[600,262,760,410]],TEMPO={anda:.95,rajada:13,aviso:2.1,volta:1.1,sobe:2.6,desce:1.2};
  const luz=(x,y,r,c,z=20)=>({x,y,z,radius:r,color:c,soft:true}),pilares=[];
  ABERTO.forEach((ab,i)=>{for(const l of[0,1,2])if(!ab.includes(l))pilares.push(['hallLabPilar',X0+LARG*(i+1),Y[l],{v:(i+l)%3,r:0,footprint:{w:12,d:MEIO*2+4},height:58}]);});
  const ponte={roam:true,fixed:true,wallTop:126,theme:'lab',gx:4,gy:0,doors:['w','e'],title:'Ponte dos Sussurros',subtitle:'Ela repete o que disseram antes de cair',
    ambient:'#8fa8a4',dark:true,breu:true,bounds:{x0:40,y0:72,x1:760,y1:600},doorAt:{w:336,e:336},lab:{lugar:'ponte'},
    props:[['hallGradeLab',750,336,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],...pilares,
      ['hallLabTrombeta',84,176,{v:0,r:13,height:58}],['hallLabTrombeta',712,496,{v:1,r:13,height:58}],['hallLabCarretel',96,508,{v:0,r:17,height:34}],['hallLabCarretel',704,170,{v:1,r:17,height:34}],
      ['hallLabFeixe',70,430,{r:0,footprint:{w:26,d:60},height:18}],['hallLabCandeeiro',124,266,{r:6,height:52}],['hallLabCandeeiro',674,414,{r:6,height:52}],['hallLabCandeeiro',74,576,{r:6,height:52}],['hallLabCandeeiro',726,96,{r:6,height:52}],
      ['pedestal',84,110,{record:'lab-ponte'}],['chest',706,566]],
    lights:[],spawns:[['mariposaoca',110,560],['mariposaoca',700,240],['breu',704,540]]};
  S.SALAS.ponte=ponte;
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-ponte':{id:'lab-ponte',title:'O que a ponte repete',place:'Ponte dos Sussurros',
    text:'"Pai, segura do outro lado?" "Seguro." "Promete?" (A voz grossa demora.) "Prometo. Olha para mim, não para baixo." Depois disso há só vento, e a ponte começa de novo.'}});

  const x0=c=>X0+LARG*c,meio=c=>x0(c)+LARG/2,sentido=l=>l===2?-1:1,anda=p=>!!p.vai;
  const sobre=(N,x,y)=>N.pedacos.findIndex(p=>x>=x0(p.c)&&x<=x0(p.c)+LARG&&Math.abs(y-p.y)<=MEIO);
  const firme=(x,y)=>TERRA.some(q=>S.dentro(q,x,y));
  // Em que pedaços o companheiro alcança: o de baixo dela e os dois vizinhos.
  function coluna(N,h){const c=sobre(N,h.x,h.y);return c>=0?c:Math.abs(h.y-336)>96?null:h.x<X0+LARG*2?h.x>126?-1:null:h.x<674?4:null;}
  function manda(w,p,linha,dur){p.vai={de:p.y,para:Y[linha],t:0,dur};p.l=linha;if(linha!==1)p.d=sentido(linha);}
  function empurra(w,p){if(p.peso||anda(p))return false;let l=p.l+p.d;if(l<0||l>2){p.d*=-1;l=p.l+p.d;}manda(w,p,l,TEMPO.anda);ev(w,'ponteAnda');return true;}
  function solta(w,p){p.peso=false;p.em=w.time;w.room.lab.pesos=w.room.lab.pesos.filter(c=>c!==p.c);ev(w,'ponteSolta');}
  function pesa(w,p){const N=w.room.lab;if(anda(p))return false;if(p.peso){solta(w,p);return true;}if(N.pesos.length>=2)solta(w,N.pedacos[N.pesos[0]]);p.peso=true;p.em=w.time;N.pesos.push(p.c);ev(w,'pontePesa');return true;}
  const toca=(w,c,el)=>{const p=w.room.lab.pedacos[c];return el==='wind'?empurra(w,p):el==='earth'?pesa(w,p):false;};
  // Leva junto quem está em cima, sem encostar nos pilares por onde o pedaço passa.
  function leva(w,p,dy){
    const h=w.hero;if(h.state!=='dead'&&p.dentro){h.y=clamp(h.y+dy,p.y-MEIO+8,p.y+MEIO-8);h.x=clamp(h.x,x0(p.c)+15,x0(p.c)+LARG-15);}
    for(const e of w.enemies)if(e.dying<0&&e.type!=='mariposaoca'&&e.sobre===p.c)e.y+=dy;
  }
  const presos=N=>N.sinos.filter(([c,l])=>{const p=N.pedacos[c];return p.peso&&!p.vai&&p.l===l;}).length;

  L.REGRAS.ponte={
    setup(room,seed){Object.assign(room.lab,{pedacos:CASA.map((l,c)=>({c,l,y:Y[l],d:sentido(l),peso:false,vai:null,em:-9})),pesos:[],sinos:SINOS[((seed%4)+4)%4],toques:[-9,-9],presos:0,rajada:TEMPO.rajada+3,avisou:false,sopro:-9});},
    chao(room,x,y){const N=room.lab;return firme(x,y)||!!N.pedacos&&sobre(N,x,y)>=0;},
    luzes(w,out){const N=w.room.lab,k=clamp((w.time-N.sopro)/1.2);for(const p of w.room.props)if(p.kind==='hallLabCandeeiro')out.push({x:p.x,y:p.y,z:44,radius:112,color:[150,214,184],fire:false});
      for(const p of N.pedacos)out.push({x:meio(p.c),y:p.y,z:10,radius:p.peso?104:100+14*k,color:p.peso?[206,178,118]:[122,208,176],soft:true});
      N.sinos.forEach(([c,l],i)=>out.push({x:meio(c),y:Y[l]-MEIO,z:30,radius:w.time-N.toques[i]<9e8&&N.tocando?.[i]?92:40,color:[226,196,120],soft:true}));},
    alvos(w,por){
      const N=w.room.lab,h=w.hero,c=coluna(N,h),olha=c!==null&&h.aimDir||{x:c<0?1:-1,y:0};
      if(c===null)return;
      for(const q of[c-1,c,c+1]){if(q<0||q>3)continue;const p=N.pedacos[q],dx=meio(q)-h.x,dy=p.y-h.y,m=Math.hypot(dx,dy)||1;
        const cos=(dx*olha.x+dy*olha.y)/m,nota=q===c?.5:cos>.55?.4-cos*.3:.8;por(meio(q),p.y,1e9,el=>toca(w,q,el),'canalPonte'+q,nota);}
    },
    movel:N=>N.pedacos.map(p=>Math.round(p.y/6)).join('.'),
    update(w,dt){
      const N=w.room.lab,h=w.hero,g=w.room.props.find(p=>p.tranca);
      for(const p of N.pedacos)p.dentro=h.x>=x0(p.c)&&h.x<=x0(p.c)+LARG&&Math.abs(h.y-p.y)<=MEIO;
      for(const e of w.enemies)e.sobre=firme(e.x,e.y)?-1:sobre(N,e.x,e.y);
      for(const p of N.pedacos){const v=p.vai;if(!v)continue;v.t+=dt;const k=clamp(v.t/v.dur),y=v.de+(v.para-v.de)*k*k*(3-2*k),dy=y-p.y;p.y=y;leva(w,p,dy);if(k>=1){p.vai=null;p.y=v.para;p.chegou=w.time;ev(w,'pontePara');}}
      // Rajada: primeiro o sussurro, depois tudo o que está solto volta.
      N.rajada-=dt;if(N.rajada<TEMPO.aviso&&!N.avisou){N.avisou=true;ev(w,'ponteSussurro');}
      if(N.rajada<=0&&!N.pedacos.some(anda)){N.rajada=TEMPO.rajada;N.avisou=false;N.sopro=w.time;ev(w,'ponteRajada');for(const p of N.pedacos)if(!p.peso&&p.l!==CASA[p.c])manda(w,p,CASA[p.c],TEMPO.volta);else if(!p.peso)p.d=sentido(p.l);}
      // Sinos.
      N.tocando=N.sinos.map(([c,l])=>{const p=N.pedacos[c];return p.peso&&!p.vai&&p.l===l;});N.tocando.forEach((on,i)=>{if(on&&!N.antes?.[i]){N.toques[i]=w.time;ev(w,'ponteSino',{n:presos(N)});}});N.antes=N.tocando;N.presos=presos(N);
      if(g&&!g.broken&&!g.abrindo){const antes=g.sobe,ok=N.presos===2;g.sobe=clamp(g.sobe+(ok?dt/TEMPO.sobe:-dt/TEMPO.desce),0,.9);if(!antes&&g.sobe)ev(w,'gradeSobe');if(ok&&g.sobe>=.9&&h.x>606&&h.state!=='dead')abre(w);}
      // A mariposa derrubada sobre o vazio não tem onde cair.
      for(const e of w.enemies)if(e.type==='mariposaoca'&&e.state==='caida'&&!firme(e.x,e.y)&&sobre(N,e.x,e.y)<0){const a=[...N.pedacos.map(p=>({x:meio(p.c),y:p.y})),{x:120,y:clamp(e.y,90,580)},{x:680,y:clamp(e.y,90,580)}].sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0],m=Math.hypot(a.x-e.x,a.y-e.y)||1;e.x+=(a.x-e.x)/m*150*dt;e.y+=(a.y-e.y)/m*150*dt;}
    }
  };
  const api={X0,LARG,Y,MEIO,CASA,ABERTO,MARGEM,SINOS,TERRA,TEMPO,x0,meio,sobre,firme,toca,presos};
  root.AuroraLabBridge=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Forja Adormecida (Capítulo V, fase 5): três moldes, três peças de uma chave.
 *  - fogo derrete, água endurece: cedo racha, tarde escorre. A cor do metal é o único relógio;
 *  - o ferro só passa do laranja com vento; um dos moldes está rachado e pede terra antes do fogo;
 *  - com a forja acesa a escória do rio derrete e corta a sala; a água faz crosta por alguns segundos;
 *  - cada peça tem uma ponta e um encaixe, e a fechadura só aceita a ponta que combina com o que já está nela;
 *  - Carregador: leva para a toca a peça que ficar sozinha. Só a terra ou o gelo param a corrida dele. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js'),{clamp,ev,abre,lado,usa,brota,COR}=L.kit;
  const MOLDES=[[180,158],[396,158],[250,500]],RIO=[512,572],TRAVA=[676,250],TOCA=[474,560],FORMAS=['triangulo','quadrado','redondo'];
  const PERM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],METAL={cobre:{ritmo:1/7,teto:9},prata:{ritmo:1/10,teto:9},ferro:{ritmo:1/10,teto:.6}};
  const PONTO=[.78,1.02],TRANSBORDA=1.14,TEMPO={vento:3.6,crosta:7.5,poca:4,esquenta:8,esfria:15,sozinha:2.4,pega:.6,caido:3.2,descanso:9};
  const lanterna=(x,y)=>['hallLabLanterna',x,y,{r:6,height:56}],carvao=(x,y,v)=>['hallLabCarvao',x,y,{v,r:15,height:20}];
  const forja={roam:true,fixed:true,wallTop:126,theme:'lab',gx:5,gy:0,doors:['w','e'],title:'Forja Adormecida',subtitle:'Uma chave que ninguém veio buscar',
    ambient:'#a08a84',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:600},doorAt:{w:336,e:336},lab:{lugar:'forja'},
    props:[['hallGradeLab',790,336,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],...MOLDES.map(([x,y],i)=>['hallLabMolde',x,y,{i,r:0,footprint:{w:58,d:44},height:26}]),
      ['hallLabFechadura',TRAVA[0],TRAVA[1],{r:20,height:72}],['hallLabToca',TOCA[0],TOCA[1],{r:0,blockers:[],height:0}],['hallLabBigorna',316,322,{r:15,height:26}],
      ['hallLabFornalha',290,96,{r:0,footprint:{w:62,d:30},height:80}],carvao(76,560,0),carvao(446,96,1),carvao(748,566,0),carvao(90,232,1),['hallLabFerramentas',90,110,{r:12,height:54}],['hallLabFerramentas',756,110,{r:12,height:54}],['hallLabTina',130,452,{r:16,height:26}],
      lanterna(92,268),lanterna(744,440),['pedestal',630,540,{record:'lab-forja'}],['chest',738,186]],
    lights:[],spawns:[['mariposaoca',440,470],['mariposaoca',620,150],['breu',400,430],['carregador',TOCA[0],TOCA[1]]]};
  S.SALAS.forja=forja;
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-forja':{id:'lab-forja',title:'Caderno de encomendas',place:'Forja Adormecida',
    text:'Uma chave pequena, para mão de criança. O freguês quer que ela abra por dentro, nunca por fora: "Assim ela sai quando quiser, e eu não a prendo nem por medo." Pagou adiantado. Não voltou para buscar.'}});

  /* ---------- Peças ---------- */
  const noRio=x=>x>RIO[0]-10&&x<RIO[1]+10;
  const molde=(N,i)=>N.moldes[i],pecaLivre=(w,p)=>p.estado==='molde'||p.estado==='chao',onde=p=>p.estado==='molde'?{x:MOLDES[p.k][0],y:MOLDES[p.k][1]+36}:{x:p.x,y:p.y};
  const naMao=N=>N.pecas.find(p=>p.estado==='mao'),aceita=N=>N.ordem[N.postas];
  function perde(w,p){p.estado='nada';p.ladrao=null;ev(w,'forjaPerde');}
  function larga(w,p,x,y){for(const [a,b]of[[0,20],[20,0],[-20,0],[0,-20]])if(!D.blockedLocal(w.room,x+a,y+b,8,false)&&!noRio(x+a)){x+=a;y+=b;break;}Object.assign(p,{estado:'chao',x,y,em:w.time,ladrao:null});ev(w,'forjaLarga');}
  const forma=(N,k)=>{const o=N.ordem.indexOf(k);return{ponta:N.formas[o],encaixe:o<2?N.formas[o+1]:null};};

  /* ---------- Moldes ---------- */
  function apaga(w,m,como){m.fogo=false;m.t=0;m.vento=0;m.fim=[como,w.time];}
  function escorre(w,m){apaga(w,m,'escorre');m.poca=TEMPO.poca;w.fx.push({kind:'puff',x:m.x,y:m.y,t:0});ev(w,'forjaEscorre');}
  function racha(w,m){apaga(w,m,'racha');ev(w,'forjaRacha');}
  function toca(w,m,el){
    const N=w.room.lab,p=N.pecas[m.i];
    if(el==='fire'){if(m.fogo||p.estado!=='nada')return false;m.fogo=true;m.em=w.time;m.t=0;ev(w,'brazierLit');return true;}
    if(el==='wind'){if(!m.fogo)return false;m.vento=TEMPO.vento;m.sopro=w.time;ev(w,'forjaSopro');return true;}
    if(el==='earth'){if(!m.rachado||m.selado||m.fogo)return false;m.selado=true;m.seloEm=w.time;ev(w,'tampaPoe',{element:'earth'});return true;}
    if(el==='water'){if(!m.fogo)return false;
      if(m.t<.3){apaga(w,m,'frio');ev(w,'chamaApaga');return true;}
      if(m.t<PONTO[0]){racha(w,m);return true;}
      apaga(w,m,'pronta');Object.assign(p,{estado:'molde',em:w.time});ev(w,'forjaPronta');return true;}
    return false;
  }
  function crosta(w,y,el){const N=w.room.lab;if(el==='water'&&N.liquida&&!N.crosta){N.crosta={y,t:TEMPO.crosta,at:w.time};ev(w,'forjaCrosta');return true;}if(el==='fire'&&N.crosta){N.crosta=null;ev(w,'forjaEscorre');return true;}return false;}

  /* ---------- Fechadura ---------- */
  function encaixa(w,p){
    const N=w.room.lab;N.tentou=w.time;
    if(aceita(N)===p.k){p.estado='trava';N.postas++;N.posta=w.time;ev(w,'forjaEncaixa',{n:N.postas});if(N.postas===3)abre(w);return true;}
    N.erro=w.time;larga(w,p,TRAVA[0]-52,TRAVA[1]+38);ev(w,'forjaErra');if(w.enemies.filter(e=>e.dying<0&&e.type==='breu').length<3)brota(w,[TRAVA[0]+34,TRAVA[1]+70]);return true;
  }
  function para(w,e){ // pedra ou gelo no caminho: ele tropeça e solta o que levava
    if(!['vai','pega','foge','volta'].includes(e.state))return false;const N=w.room.lab,p=N?.pecas?.find(p=>p.ladrao===e.id);if(p)larga(w,p,e.x,e.y);e.state='caido';e.t=0;e.rota=null;ev(w,'carregaCai');return true;}

  L.REGRAS.forja={
    setup(room,seed){const s=Math.abs(seed),metais=PERM[Math.floor(s/6)%6].map(i=>['cobre','prata','ferro'][i]);
      Object.assign(room.lab,{moldes:MOLDES.map(([x,y],i)=>({i,x,y,metal:metais[i],rachado:Math.floor(s/36+s)%3===i,selado:false,fogo:false,t:0,vento:0,poca:0,fim:null})),
        pecas:[0,1,2].map(k=>({k,estado:'nada'})),ordem:PERM[s%6],formas:PERM[Math.floor(s/3)%6].map(i=>FORMAS[i]),postas:0,calor:0,liquida:false,crosta:null,posta:-9,erro:-9});},
    chao(room,x,y){const N=room.lab;return x<=RIO[0]||x>=RIO[1]||!N.liquida||!!N.crosta&&Math.abs(y-N.crosta.y)<28;},
    luzes(w,out){const N=w.room.lab;for(const m of N.moldes){if(m.fogo)out.push({x:m.x,y:m.y,z:24,radius:92+70*clamp(m.t),color:COR.fire,fire:true});else if(N.pecas[m.i].estado==='molde')out.push({x:m.x,y:m.y,z:20,radius:62,color:[214,170,130],soft:true});}
      if(N.calor>.12)for(let y=110;y<600;y+=96)out.push({x:542,y,z:2,radius:40+66*N.calor,color:[226,92,44],soft:true});
      out.push({x:TRAVA[0],y:TRAVA[1],z:40,radius:88,color:[196,150,110],soft:true});for(const p of N.pecas)if(p.estado==='chao')out.push({x:p.x,y:p.y,z:8,radius:50,color:[214,170,130],soft:true});},
    chamas:w=>w.room.lab.moldes.filter(m=>m.fogo).map(m=>({x:m.x,y:m.y,apaga:()=>m.t>.3?racha(w,m):apaga(w,m,'frio')})),
    alvos(w,por){const N=w.room.lab,h=w.hero;for(const m of N.moldes)por(m.x,m.y,66,el=>toca(w,m,el),'molde'+m.i);
      if(N.liquida&&Math.abs(h.x-542)<70)por(542,h.y,74,el=>crosta(w,clamp(h.y,100,572),el),'canalEscoria');
      for(const e of w.enemies)if(e.type==='carregador'&&e.dying<0&&['pega','foge','vai'].includes(e.state))por(e.x,e.y,132,el=>(el==='earth'||el==='water')&&para(w,e),'canalLadrao');},
    acao(w){const N=w.room.lab,h=w.hero,p=naMao(N);if(p)return Math.hypot(h.x-TRAVA[0],h.y-TRAVA[1])<62?{text:'Encaixar',at:{x:TRAVA[0],y:TRAVA[1]},act:()=>encaixa(w,p)}:null;
      const q=N.pecas.filter(p=>pecaLivre(w,p)).map(p=>({p,o:onde(p)})).map(q=>({...q,d:Math.hypot(q.o.x-h.x,q.o.y-h.y)})).filter(q=>q.d<44).sort((a,b)=>a.d-b.d)[0];
      return q?{text:'Pegar',at:q.o,act(){q.p.estado='mao';q.p.em=w.time;ev(w,'forjaPega');return true;}}:null;},
    movel:N=>(N.liquida?'L':'-')+(N.crosta?Math.round(N.crosta.y):''),
    update(w,dt){
      const N=w.room.lab,h=w.hero,mao=naMao(N);
      if(mao&&!L.chao(w.room,h.x,h.y)&&(h.lift||0)<3&&h.state!=='jump')perde(w,mao);
      else if(mao&&(h.hp<N.vida||h.state==='dead'))larga(w,mao,h.x,h.y);N.vida=h.hp;
      for(const m of N.moldes){
        if(m.poca>0){m.poca-=dt;m.queima=(m.queima||0)-dt;if(m.queima<=0&&Math.hypot(h.x-m.x,(h.y-m.y-14)*1.2)<58&&h.state!=='dead'&&(h.lift||0)<6){m.queima=.9;C.hurtHero(w,15,m.x,m.y,null);}}
        if(!m.fogo)continue;const M=METAL[m.metal],v=m.vento>0;m.vento=Math.max(0,m.vento-dt);
        if(m.metal==='ferro'&&!v){m.t+=m.t<M.teto?Math.min(M.teto-m.t,M.ritmo*dt):-Math.min(m.t-M.teto,.12*dt);}else m.t+=M.ritmo*dt*(v?m.metal==='ferro'?1.55:2.2:1);
        if(m.rachado&&!m.selado&&m.t>.46){m.vazou=w.time;escorre(w,m);}else if(m.t>=TRANSBORDA)escorre(w,m);
        else if(m.t>=PONTO[0]&&!m.avisou){m.avisou=true;ev(w,'forjaPonto');}if(m.t<PONTO[0])m.avisou=false;
      }
      const acesa=N.moldes.some(m=>m.fogo);N.calor=clamp(N.calor+(acesa?dt/TEMPO.esquenta:-dt/TEMPO.esfria));
      if(!N.liquida&&N.calor>.62){N.liquida=true;ev(w,'forjaDerrete');}else if(N.liquida&&N.calor<.22){N.liquida=false;N.crosta=null;ev(w,'forjaCrosta');}
      if(N.crosta){N.crosta.t-=dt;if(N.crosta.t<2&&!N.crosta.avisou){N.crosta.avisou=true;ev(w,'geloEstala',{n:3});}if(N.crosta.t<=0){N.crosta=null;ev(w,'forjaEscorre');}}
      for(const e of w.enemies)if(e.dying<0&&e.type!=='mariposaoca'&&!L.chao(w.room,e.x,e.y))e.x=e.x>542?RIO[1]+12:RIO[0]-12;
      for(const p of N.pecas)if(p.estado==='levada'){const e=w.enemies.find(e=>e.id===p.ladrao);if(!e||e.dying>=0||e.preso)larga(w,p,e?.x??TOCA[0],e?.y??TOCA[1]);else{p.x=e.x;p.y=e.y;}}
    }
  };

  /* ---------- Carregador ---------- */
  T.enemies.carregador={label:'Carregadores',hp:168,radius:9,speed:86,foge:101,damage:0,contactRadius:0,knockResist:.75,impactZ:20,material:'cloth'};
  Items.TABLES.carregador=[['coin',1,9,22],['ember',.5],['tonic',.2]];
  C.registerEnemy('carregador',{
    spawn(e){e.state='toca';e.casa={x:e.x,y:e.y};e.espera=0;e.dir={x:0,y:-1};e.passo=0;},
    update(w,e,c,dt){
      const N=w.room.lab;if(!N?.pecas)return;const meu=N.pecas.find(p=>p.ladrao===e.id&&p.estado==='levada'),h=w.hero;
      const anda=(q,v)=>{e.refaz=(e.refaz||0)-dt;if(!e.rota||e.refaz<=0||e.para!==q.x+q.y){e.rota=D.findPath(w.room,{x:e.x,y:e.y},q,7);e.refaz=.5;e.para=q.x+q.y;}
        let falta=v*dt;while(falta>0&&e.rota.length){const a=e.rota[0],m=Math.hypot(a.x-e.x,a.y-e.y);if(m<2.5){e.rota.shift();continue;}const k=Math.min(m,falta);e.dir={x:(a.x-e.x)/m,y:(a.y-e.y)/m};e.x+=e.dir.x*k;e.y+=e.dir.y*k;falta-=k;e.passo+=k;if(k===m)e.rota.shift();}return Math.hypot(q.x-e.x,q.y-e.y);};
      if(e.state==='toca'){e.espera-=dt;e.hp=Math.min(e.maxHp,e.hp+dt*12);e.showBar=false;if(e.espera>0)return;
        const p=N.pecas.filter(p=>pecaLivre(w,p)&&w.time-p.em>TEMPO.sozinha&&onde(p).x<RIO[0]&&D.findPath(w.room,{x:e.x,y:e.y},onde(p),7).length).sort((a,b)=>lado(e,onde(a))-lado(e,onde(b)))[0];
        if(p){e.alvo=p.k;e.state='vai';e.t=0;ev(w,'carregaSai');}return;}
      if(e.state==='caido'){if(e.t>=TEMPO.caido){e.state='volta';e.t=0;}return;}
      if(e.state==='stagger'){if(e.t>.22){e.state=meu?'foge':'volta';e.t=0;}return;}
      if(e.state==='vai'){const p=N.pecas[e.alvo];if(!pecaLivre(w,p)){e.state='volta';e.t=0;return;}if(anda(onde(p),c.speed)<12||!e.rota.length&&lado(e,onde(p))<26){e.state='pega';e.t=0;}else if(!e.rota.length){e.state='volta';e.t=0;}return;}
      if(e.state==='pega'){const p=N.pecas[e.alvo];if(!pecaLivre(w,p)||lado(e,onde(p))>30){e.state='volta';e.t=0;return;}if(e.t>=TEMPO.pega){Object.assign(p,{estado:'levada',ladrao:e.id,x:e.x,y:e.y});e.state='foge';e.t=0;ev(w,'carregaPega');}return;}
      if(e.state==='foge'||e.state==='volta'){if(anda(e.casa,e.state==='foge'?c.foge:c.speed)<10||!e.rota.length){if(meu)perde(w,meu);e.x=e.casa.x;e.y=e.casa.y;e.state='toca';e.t=0;e.espera=TEMPO.descanso;ev(w,'carregaEntra');}return;}
      e.state='volta';
    },
    hit(w,e,amount){if(e.state==='toca')return null;if(['earth','water'].includes(usa(w)))para(w,e);return amount;},
    hurt(){},parried(w,e){para(w,e);}
  });
  const api={MOLDES,RIO,TRAVA,TOCA,FORMAS,PERM,METAL,PONTO,TRANSBORDA,TEMPO,toca,forma,aceita,naMao,onde,encaixa,para,noRio};
  root.AuroraLabForge=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

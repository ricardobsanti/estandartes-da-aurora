/* Galeria dos Retratos (Capítulo V, fase 6): quatro guardiões sem rosto, um por moldura.
 *  - cada pintura perdeu duas coisas do lugar dela. A primeira está à vista; a segunda só aparece quando a primeira volta;
 *  - tinta fresca seca: sem a segunda, a primeira se apaga;
 *  - elemento errado: o Sem-Rosto daquela moldura sai e luta, e ela fica vazia até ele cair;
 *  - cada rosto devolvido acorda quem ainda está em branco, e um Sem-Rosto solto procura um rosto pronto para vestir;
 *  - Sem-Rosto: muda de elemento quando apanha, e o elemento repetido o fortalece. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js'),{clamp,ev,abre,lado,usa,vence,COR}=L.kit;
  // O que cada lugar perdeu, na ordem em que faz falta.
  const QUADROS={vigia:['fire','earth'],regente:['earth','water'],cerval:['wind','water'],guardia:['wind','fire']},IDS=Object.keys(QUADROS);
  const LUGAR=[{x:218,y:74,px:218,py:100,lado:'n'},{x:478,y:74,px:478,py:100,lado:'n'},{x:42,y:196,px:68,py:196,lado:'w'},{x:42,y:486,px:68,py:486,lado:'w'}];
  const TEMPO={seca:8,veste:2.6,combo:.9,sai:.7},MAX=3,ELS=['fire','water','wind','earth'];
  const lanterna=(x,y)=>['hallLabLanterna',x,y,{r:6,height:56}],busto=(x,y,v)=>['hallLabBusto',x,y,{v,r:13,height:52}],banco=(x,y)=>['hallLabBanqueta',x,y,{r:0,footprint:{w:64,d:22},height:16}],cavalete=(x,y,v)=>['hallLabCavalete',x,y,{v,r:11,height:56}];
  S.SALAS.galeria={roam:true,fixed:true,wallTop:126,theme:'lab',gx:6,gy:0,doors:['w','e'],title:'Galeria dos Retratos',subtitle:'Alguém pediu que os rostos fossem cobertos',
    ambient:'#9688a0',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:600},doorAt:{w:336,e:336},lab:{lugar:'galeria'},
    props:[['hallGradeLab',790,336,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],...LUGAR.map((q,i)=>['hallLabRetrato',q.x,q.y,{i,r:0,blockers:[],height:0}]),['hallLabCoberto',686,74,{r:0,blockers:[],height:0}],
      banco(330,262),banco(330,420),banco(584,262),busto(456,340,0),busto(620,470,1),busto(752,232,2),busto(196,560,1),cavalete(560,560,0),cavalete(730,556,1),cavalete(366,560,1),
      lanterna(346,112),lanterna(760,440),lanterna(72,104),['pedestal',690,150,{record:'lab-galeria'}]],
    lights:[],spawns:[['semrosto',560,400],['breu',300,520],['breu',660,300]]};
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-galeria':{id:'lab-galeria',title:'Catálogo da galeria',place:'Galeria dos Retratos',
    text:'Do primeiro ao quarto: guardiões, em óleo sobre linho. O quinto não tem número. É o menor de todos: uma menina com uma luva só. O dono mandou cobri-lo e, mesmo assim, todas as noites vem perguntar quem é.'}});

  /* ---------- Quadros ---------- */
  const vivos=w=>w.enemies.filter(e=>e.dying<0&&e.type==='semrosto'),fora=(w,i)=>w.enemies.some(e=>e.dying<0&&e.moldura===i);
  function zera(w,q,como){q.antes=q.etapa;q.etapa=0;q.at=w.time;q.fim=como;}
  function sai(w,i,el){ // o que ficou em branco deixa a moldura
    if(fora(w,i)||vivos(w).length>=MAX)return null;const p=LUGAR[i],e=C.spawnEnemy({type:'semrosto',x:p.px,y:p.py},600+(w.semrosto=(w.semrosto||0)+1));
    Object.assign(e,{moldura:i,el,state:'sai',t:0,awake:true});w.enemies.push(e);w.room.cleared=false;w.fx.push({kind:'puff',x:p.px,y:p.py-20,t:0});ev(w,'semRostoSai');return e;
  }
  function toca(w,i,el){
    const N=w.room.lab,q=N.quadros[i];if(N.feito||q.etapa===2||fora(w,i))return false;
    if(QUADROS[q.id][q.etapa]!==el){zera(w,q,'erra');ev(w,'retratoErra');sai(w,i,el);return true;}
    q.antes=q.etapa;q.etapa++;q.at=w.time;q.t=TEMPO.seca;q.fim=null;
    if(q.etapa===1){ev(w,'retratoCor',{element:el});return true;}
    N.prontos=N.quadros.filter(q=>q.etapa===2).length;ev(w,'retratoVolta',{n:N.prontos});
    if(N.prontos===4){N.feito=true;N.feitoAt=w.time;abre(w);return true;}
    const j=[1,2,3].map(k=>(i+k)%4).find(j=>N.quadros[j].etapa===0&&!fora(w,j));if(j!==undefined)sai(w,j,ELS[(i+j+N.prontos)%4]);return true;
  }
  L.REGRAS.galeria={
    setup(room,seed){const s=Math.abs(seed),livre=[...IDS],ordem=[];for(let n=4,k=s%24;n>0;n--){ordem.push(livre.splice(k%n,1)[0]);k=Math.floor(k/n);}
      Object.assign(room.lab,{quadros:ordem.map(id=>({id,etapa:0,antes:0,at:-9,t:0,fim:null})),prontos:0,feito:false});},
    luzes(w,out){const N=w.room.lab;N.quadros.forEach((q,i)=>{const p=LUGAR[i];out.push({x:p.px,y:p.py,z:60,radius:q.etapa===2?150:132,color:q.etapa===2?[250,214,150]:q.etapa?[236,214,190]:[214,196,226],soft:true},{x:p.px,y:p.py,z:88,radius:q.etapa===2?104:92,color:[244,226,200],soft:true});});
      out.push({x:686,y:92,z:40,radius:52,color:[190,120,130],soft:true});for(const e of vivos(w))out.push({x:e.x,y:e.y,z:26,radius:58,color:COR[e.el],soft:true});},
    alvos(w,por){const N=w.room.lab;if(!N.feito)LUGAR.forEach((p,i)=>{if(N.quadros[i].etapa<2&&!fora(w,i))por(p.px,p.py,68,el=>toca(w,i,el),'canalRetrato'+i);});}, // só a pedido: um golpe perdido não pinta
    update(w,dt){const N=w.room.lab;for(const q of N.quadros)if(q.etapa===1&&!N.feito){q.t-=dt;if(q.t<=0){zera(w,q,'seca');ev(w,'retratoSeca');}}N.prontos=N.quadros.filter(q=>q.etapa===2).length;}
  };

  /* ---------- Sem-Rosto ---------- */
  T.enemies.semrosto={label:'Sem-Rostos',hp:176,radius:10,speed:78,sight:999,attackRange:50,windup:.55,lunge:.24,lungeSpeed:235,recover:.7,damage:23,contactRadius:15,knockResist:.35,impactZ:26,material:'cloth',vista:150};
  Items.TABLES.semrosto=[['coin',1,7,16],['ember',.4],['tonic',.12]];
  const outro=(e,el)=>{const o=ELS.filter(k=>k!==el&&k!==e.el);return o[(e.id*7+(e.mudou=(e.mudou||0)+1)*5)%o.length];};
  C.registerEnemy('semrosto',{
    spawn(e){e.el=ELS[e.id%4];e.forca=0;e.dir={x:0,y:1};e.ultimo=null;e.ultimoAt=-9;e.mudaAt=-9;e.passo=0;},
    update(w,e,c,dt){
      const N=w.room.lab,h=w.hero,x=e.x,y=e.y;if(e.state==='sai'){if(e.t>=TEMPO.sai){e.state='chase';e.t=0;}return;}
      const k=N?.quadros&&!N.feito&&['chase','idle','veste'].includes(e.state)&&(lado(e,h)>c.vista||h.state==='dead'||e.state==='veste')?N.quadros.map((q,i)=>({q,i,d:Math.hypot(LUGAR[i].px-e.x,LUGAR[i].py-e.y)})).filter(a=>a.q.etapa===2).sort((a,b)=>a.d-b.d)[0]:null;
      if(k){ // procura um rosto pronto
        const p=LUGAR[k.i];
        if(e.state==='veste'){e.quer=k.i;if(e.t>=TEMPO.veste){zera(w,k.q,'rouba');e.forca=Math.min(3,e.forca+1);e.hp=e.maxHp;e.state='chase';e.t=0;ev(w,'retratoRouba');}return;}
        e.refaz=(e.refaz||0)-dt;if(!e.rota||e.refaz<=0||e.para!==k.i){e.rota=D.findPath(w.room,{x:e.x,y:e.y},{x:p.px,y:p.py},8);e.refaz=.6;e.para=k.i;}
        let falta=c.speed*dt;while(falta>0&&e.rota.length){const a=e.rota[0],m=Math.hypot(a.x-e.x,a.y-e.y);if(m<2){e.rota.shift();continue;}const v=Math.min(m,falta);e.dir={x:(a.x-e.x)/m,y:(a.y-e.y)/m};e.x+=e.dir.x*v;e.y+=e.dir.y*v;falta-=v;e.passo+=v;if(v===m)e.rota.shift();}
        if(Math.hypot(p.px-e.x,p.py-e.y)<16){e.state='veste';e.t=0;e.quer=k.i;ev(w,'semRostoVeste');}return;
      }
      if(e.state==='veste'){e.state='chase';e.t=0;}
      C.updateEco(w,e,{...c,speed:c.speed*(1+e.forca*.14),windup:c.windup*(1-e.forca*.1),damage:c.damage+e.forca*5},dt);
      const m=Math.hypot(e.x-x,e.y-y);e.passo+=m;if(m>.01&&e.state==='chase')e.dir={x:(e.x-x)/m,y:(e.y-y)/m};
    },
    hit(w,e,amount){
      const el=usa(w);if(e.state==='sai')return null;if(!el)return Math.round(amount*.6);
      if(e.ultimo===el&&w.time-e.ultimoAt>TEMPO.combo){ // o mesmo elemento de novo: ele o bebe
        e.ultimoAt=w.time-TEMPO.combo*2;if(e.forca<3)e.forca++;e.hp=Math.min(e.maxHp,e.hp+26);e.forteAt=w.time;ev(w,'semRostoForte',{n:e.forca});return null;}
      if(e.ultimo===el)return Math.round(amount*(e.peso||1)); // o resto da mesma sequência de golpes
      e.peso=vence[el]===e.el?1.5:vence[e.el]===el?.45:.85;e.ultimo=el;e.ultimoAt=w.time;e.antes=e.el;e.el=outro(e,el);e.mudaAt=w.time;ev(w,'semRostoMuda',{element:e.el});return Math.round(amount*e.peso);
    },
    hurt(w,e){if(e.state==='veste'||e.forca<2&&e.state!=='stagger'&&e.state!=='lunge'){e.state='stagger';e.t=0;}},
    parried(w,e,away){e.state='stagger';e.t=-.6;e.forca=Math.max(0,e.forca-1);e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  const api={QUADROS,IDS,LUGAR,TEMPO,MAX,toca,sai,fora,vivos};
  root.AuroraLabGallery=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

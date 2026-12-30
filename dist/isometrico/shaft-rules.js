/* Regras do Poço do Elevador e do Veio Adormecido (shaft-room.js). mine-rules.js chama estas funções a cada quadro. */
(function(root){
  'use strict';
  const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js');
  const S=root.AuroraShaftRooms||require('./shaft-room.js'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ev=(w,type,e={})=>w.events.push({type,...e});

  /* ---------- Poço do Elevador ---------- */
  const SOBE=.076,DESCE=.1,LIVRE=.6,deCima=N=>N.alt>S.TOPO-.02,deBaixo=N=>N.alt<.02;
  const fogos=room=>room.props.filter(p=>p.lift),aceso=room=>fogos(room).find(p=>p.lit);
  function vazio(room,x,y,r){ // fora da plataforma só há chão enquanto ela encosta numa das duas lajes
    const N=room.neve;if(N.alt===undefined)return false;const m=Math.min(3,r*.5);
    return![[m,m],[m,-m],[-m,m],[-m,-m]].every(([a,b])=>S.noDisco(x+a,y+b)||deBaixo(N)&&S.naLaje(S.BAIXO,x+a,y+b)||deCima(N)&&S.naLaje(S.ALTO,x+a,y+b));
  }
  function esconde(room){ // o que fica numa laje só existe para a Aurora quando a plataforma está lá
    const N=room.neve;for(const p of room.props)if(p.anda){p.cx??=p.x;p.x=(p.anda==='alto'?deCima(N):deBaixo(N))?p.cx:-900;}
    const m=room.props.find(p=>p.kind==='hallMargem'),q=deBaixo(N)?'baixo':deCima(N)?'alto':'meio';if(m&&m.movel!==q)m.movel=q;
  }
  function setup(room){const N=room.neve;if(N.poco){Object.assign(N,{alt:0,piso:0,onda:0,espera:0,anda:0,avisou:0,feito:false,brasa:null,choque:null,vista:undefined});esconde(room);}if(N.nos)Object.assign(N,novoVeio(),{sonha:0,px:undefined,pegou:undefined});}
  function chega(w,type){ // cai na beira mais longe dela, na escuridão
    const h=w.hero,O=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=S.DISCO.x+Math.cos(a)*158,y=S.DISCO.y+Math.sin(a)*158;if(!D.blockedLocal(w.room,x,y,9,false))O.push([x,y]);}
    O.sort((a,b)=>Math.hypot(b[0]-h.x,b[1]-h.y)-Math.hypot(a[0]-h.x,a[1]-h.y));const e=w.k.brota(w,type,O[w.enemies.length%2]||O[0]);e.awake=true;return e;
  }
  function choque(w,k){
    const N=w.room.neve,h=w.hero,f=aceso(w.room),salvo=S.sob(k,0,f.x,f.y);N.choque={k,at:w.time,furos:S.furos(k,0)};ev(w,'tetoQuebra',{salvo});
    if((h.state!=='dead')&&!S.sob(k,0,h.x,h.y))C.hurtHero(w,26,h.x,h.y-1,null);
    for(const e of w.enemies)if(e.dying<0&&!S.sob(k,0,e.x,e.y))C.damageEnemy(w,e,110,80,{x:0,y:1},{hitstop:0,ambient:true});
    if(salvo){N.piso=k;N.onda=k;N.espera=.9;return;}
    f.lit=false;N.brasa={p:f,t:1.5};N.queda=k-.62;N.alt=k-.01;w.fx.push({kind:'puff',x:f.x,y:f.y-26,t:0});ev(w,'elevadorCai');
  }
  function poco(w,dt){
    const N=w.room.neve,h=w.hero;if(!N.poco||h.state==='dead')return;const f=aceso(w.room),antes=N.alt,em=S.noDisco(h.x,h.y,2);
    if(N.brasa){ // o fogo não morre de todo: a brasa volta no mesmo lugar, um pouco mais embaixo
      N.brasa.t-=dt;N.alt=Math.max(N.queda,N.alt-dt*.9);if(N.brasa.t<=0){N.brasa.p.lit=true;N.brasa.p.litAt=w.time;N.brasa=null;ev(w,'chamaDeixa');}}
    else if(em||h.state==='jump'){
      const vivo=N.feito?LIVRE:SOBE,alvo=f?S.TOPO:N.feito?0:Math.min(N.alt,N.piso?N.piso+.06:0);
      if(f)N.alt=Math.min(alvo,N.alt+vivo*dt);else N.alt=Math.max(alvo,N.alt-(N.feito?LIVRE:DESCE)*dt);
      const k=Math.floor(N.alt);if(!N.feito&&k>Math.floor(antes)&&k<=S.TETOS.length)choque(w,k);
      const prox=Math.floor(N.alt)+1;if(!N.feito&&f&&prox<=S.TETOS.length&&prox-N.alt<.8&&N.avisou!==prox){N.avisou=prox;ev(w,'tetoVem');}
    }
    const anda=Math.sign(+(N.alt-antes).toFixed(5));if(anda!==(N.anda||0)){N.anda=anda;ev(w,anda?'elevadorAnda':'elevadorPara',{sobe:anda>0});}
    if(!N.feito&&N.alt>.12&&N.onda!==undefined){ // depois de cada teto, o que mora no poço desce
      if(N.espera>0)N.espera-=dt;else{const vivos=w.enemies.filter(e=>e.dying<0).length;for(const t of(S.ondas[N.onda]||[]).slice(0,3-vivos))chega(w,t);N.onda=undefined;}}
    if(!N.feito&&N.alt>=S.TOPO){N.feito=true;for(const e of w.enemies)if(e.dying<0)C.damageEnemy(w,e,999,60,{x:0,y:1},{hitstop:0,ambient:true});w.k.abre(w,w.room.props.find(p=>p.kind==='hallMargem'&&p.tranca));ev(w,'lajeEncaixa');}
    if(N.alt!==antes||N.vista===undefined){N.vista=1;esconde(w.room);}
    // Ninguém cai: quem é empurrado para fora fica agarrado à beira.
    for(const a of[h,...w.enemies]){if(a.dying>=0||!vazio(w.room,a.x,a.y,2))continue;const x=a.x-S.DISCO.x,y=a.y-S.DISCO.y,m=Math.hypot(x,y)||1;if(a===h&&h.state==='jump'&&m<S.DISCO.r+10)continue;a.x=S.DISCO.x+x/m*(S.DISCO.r-6);a.y=S.DISCO.y+y/m*(S.DISCO.r-6);}
  }

  /* ---------- Veio Adormecido ---------- */
  const SONO=[3.2,2.5,3.9,2.2,3.1],ENCHE=.85,OUVE=[1.7,2.1,1.5],PERTO=50;
  const novoVeio=()=>({fase:'dorme',ft:0,ciclo:0,acesos:[false,false,false],solta:0});
  const muda=(N,f)=>{N.fase=f;N.ft=0;};
  function acorda(w){
    const N=w.room.neve,h=w.hero;muda(N,'desperta');N.pegou=w.time;ev(w,'veioPega');const i=N.acesos.lastIndexOf(true);if(i>=0)N.acesos[i]=false;
    const L=N.ninhos.map(p=>[p,Math.hypot(p[0]-h.x,p[1]-h.y)]).sort((a,b)=>a[1]-b[1]).slice(0,2),livre=([x,y])=>{for(let r=0;r<70;r+=10)for(let i=0;i<8;i++){const p=[x+Math.cos(i*.785)*r,y+Math.sin(i*.785)*r];if(!D.blockedLocal(w.room,...p,9,false))return p;}return null;};
    for(const [p]of L){const q=livre(p);if(q)w.k.brota(w,'calado',q).awake=true;}const q=livre([h.x+40,h.y-30]);if(q)w.k.brota(w,'sincelo',q).awake=true;
  }
  function veio(w,dt){
    const N=w.room.neve,h=w.hero;if(!N.nos||h.state==='dead')return;
    const v=N.px===undefined?0:Math.hypot(h.x-N.px,h.y-N.py)/Math.max(dt,.001);N.px=h.x;N.py=h.y;
    const g=w.room.props.find(p=>p.kind==='hallCortina');
    if(N.sonha){if(g&&!g.broken){if(!g.derrete)ev(w,'neveDerrete');g.derrete=Math.min(1,(g.derrete||0)+dt/2.6);if(g.derrete>=1)w.k.abre(w,g);}return;}
    N.ft+=dt;
    if(N.fase==='dorme'){if(N.ft>=SONO[N.ciclo%SONO.length]){muda(N,'enche');ev(w,'veioEnche');}}
    else if(N.fase==='enche'){if(N.ft>=ENCHE){muda(N,'ouve');ev(w,'veioOuve');}}
    else if(N.fase==='ouve'){
      if(N.ft>.12&&(v>12||['roll','attack','jump','skill','special'].includes(h.state))){acorda(w);return;}
      if(N.ft>=OUVE[N.ciclo%OUVE.length]){N.ciclo++;muda(N,'dorme');const i=N.nos.findIndex(([x,y],i)=>!N.acesos[i]&&Math.hypot(x-h.x,y-h.y)<PERTO);
        if(i>=0){N.acesos[i]=true;N.nos[i].at=w.time;ev(w,'veioNo',{n:N.acesos.filter(Boolean).length});if(N.acesos.every(Boolean)){N.sonha=w.time;ev(w,'seloBloco');}}}}
    else if(w.enemies.some(e=>e.dying<0))N.ft=0; // desperta, não volta a dormir enquanto houver luta
    else if(N.ft>1.8)muda(N,'dorme');
  }

  function enter(w){const N=w.room.neve;
    if(N.poco){const alto=w.hero.y<S.DISCO.y&&N.feito;N.anda=0;N.vista=undefined;
      if(!N.feito){N.alt=0;N.piso=0;N.onda=0;N.espera=0;N.brasa=null;N.avisou=0;N.choque=null;w.enemies.length=0;for(const p of w.room.props)if(p.kind==='hallBraseiro'){p.lit=p.fogo==='casa';p.engolida=false;}}else N.alt=alto?S.TOPO:0;esconde(w.room);}
    if(N.nos&&!N.sonha){Object.assign(N,novoVeio(),{px:undefined});w.enemies.length=0;}}
  function update(w,dt,k){w.k=k;poco(w,dt);veio(w,dt);w.k=null;}
  const api={setup,enter,update,vazio,SOBE,ENCHE,PERTO,aceso};
  root.AuroraShaftRules=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

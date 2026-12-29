/* Encenação dos companheiros na batalha por turnos (0.52): quem vai para onde, em que quadro, e o que a câmera
 * olha a cada instante. Um roteiro por companheiro (golpe) e um por elemento (golpe conjunto com a Aurora).
 *  - Quadros: linha do companheiro em assets/companheiros-golpes.png, 0 a 15 do golpe e 16 a 25 do apoio;
 *  - cada ação devolve { end, strikes, cues, pose(w,t), cam(t), tempo(t), cine(t) }: cam diz o ponto do chão, a
 *    altura e a aproximação; tempo, a velocidade do relógio (câmera lenta); cine, se as tarjas estão fechadas;
 *  - os efeitos são uma "cena" (strike-fx.js) presa ao relógio da ação: param junto com ela no impacto.
 * Só lógica, sem desenho: turn-battle.js entrega as ferramentas em create(). */
(function(root){
  'use strict';
  const T=root.AuroraTuning||require('../masmorra/tuning.js');
  const Pets=root.AuroraPets||require('../kalandra/pets.js');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
  const smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,entra=k=>clamp(k)**2;
  const arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z;
  const span=(t,a,b)=>clamp((t-a)/(b-a));
  // Quadro da vez: lista [instante, quadro].
  const quadro=(t,list)=>{let n=list[0][1];for(const [at,f] of list)if(t>=at)n=f;return n;};
  const filme=(list)=>t=>quadro(t,list);
  const APOIO=t=>16+(t<.07?0:t<.14?1:t<.21?2:3+Math.floor((t-.21)*9)%4); // ergue-se e sustenta
  const APOIO_FIM=t=>t<.08?23:t<.16?24:25;
  // Instantes de cada golpe, usados também pela cena.
  const TIMES={
    emberling:{rel:[.5],hit:[.8]},fuligem:{rel:[.84],hit:[1.06]},nivea:{rel:[.3],hit:[.62]},espira:{rel:[.58,.92],hit:[.74,1.08]},
    brisa:{rel:[.34,.84],hit:[.5,1.]},rajada:{rel:[.3],hit:[.8]},seixo:{rel:[.62],hit:[.84]},musgo:{rel:[.55],hit:[1.02]},
  };
  const JOINT={fire:{ready:.95,go:1.31,hit:[1.81,2.26,3.05]},water:{ready:.95,wave:.85,hit:[1.96,3.02],freeze:2.12,snap:2.94},
    wind:{ready:.95,hit:[1.35,1.6,1.85,2.1,2.86]},earth:{ready:.95,slam:1.76,hit:[1.98,2.56]}};

  function create(K){
    const {strike,cue,heroAt,heroIdle,petAt,petIdle,sideOf,faceToward,fromScreen,alive,dry,unit}=K;
    const mid=list=>list.reduce((o,f)=>({x:o.x+f.e.x/list.length,y:o.y+f.e.y/list.length}),{x:0,y:0});
    const push=(b,data)=>b.fx.push({kind:'scene',clock:b.act,t:0,life:b.act.end+.2,...data});
    const zOf=f=>f.def.hit?.[1]??16;

    /* ---------- Golpes do companheiro ---------- */
    function petStrike(w,b,foe){
      const a=b.ally,p=a.p,S=a.def.strike,home=a.home,id=a.def.id,el=a.def.element,X=TIMES[id];
      const list=S.reach==='all'?alive(b):[foe],c=mid(list),e=list[0].e,face=sideOf(home,c),dir=unit(home.x-e.x,home.y-e.y);
      const near=list[0].def.approach*.9,stop={x:e.x+dir.x*near,y:e.y+dir.y*near},far={x:e.x-dir.x*46,y:e.y-dir.y*46};
      const at=(x,y,z,frame,side=face,blur=false)=>{petAt(b,x,y,side);p.moving=false;p.state='strike';p.frame=frame;p.z=z;p.blur=blur;};
      const go=(P,Q,k)=>[lerp(P.x,Q.x,k),lerp(P.y,Q.y,k)];
      const pet=zoom=>({x:p.x,y:p.y,z:14+p.z*.7,zoom,rate:5}),alvo=(zoom,rate=9)=>({x:c.x,y:c.y,z:zOf(list[0])*.7,zoom,rate});
      const R=ROTEIRO[id]({w,b,a,p,home,stop,far,dir,face,e,c,at,go,pet,alvo,X});
      const strikes=S.power.map((power,i)=>strike('hit',X.hit[i],{foes:list,type:S.type,breaks:1,power,chill:!!S.chill,heavy:power>.6||S.power.length>1&&i===S.power.length-1,energy:!i&&S.energy||0,pet:el}));
      const cues=[cue(0,()=>{push(b,{id,element:el,foe:list[0],list,home:{...home},stop,face,T:X});w.events.push({type:'petWindup',element:el});}),
        ...X.rel.map(t=>cue(t,()=>w.events.push({type:'petStrike',element:el,battle:true}))),
        ...X.hit.map((t,i)=>cue(t,()=>w.events.push({type:'strikeBurst',element:el,big:i===X.hit.length-1}))),...(R.cues||[])];
      return{kind:'petStrike',end:R.end,strikes,cues,pose(w,t){if(t>=R.end-.06)return petIdle(b);R.pose(t);},cam:R.cam};
    }
    const ROTEIRO={
      // Fagulha: enche o peito de brasa, joga a cabeça para trás e cospe; o tranco a arrasta para trás.
      emberling:({home,at,pet,alvo})=>{
        const F=filme([[0,0],[.06,1],[.14,2],[.23,3],[.32,4],[.42,5],[.5,6],[.55,7],[.65,8],[.76,9],[.9,10],[1.02,11],[1.14,12],[1.26,13],[1.4,14],[1.5,15]]);
        return{end:1.62,pose:t=>at(home.x,home.y,0,F(t)),cam:t=>t<.56?pet(1.3):t<1.24?alvo(1.2):null};
      },
      // Fuligem: sobe batendo as asas, arma um leque de penas em brasa e varre tudo para baixo.
      fuligem:({home,at,pet,alvo})=>{
        const F=filme([[0,0],[.08,1],[.16,2],[.25,3],[.34,4],[.43,5],[.52,6],[.6,7],[.68,8],[.75,9],[.82,10],[.87,11],[1.,12],[1.16,13],[1.3,5],[1.4,4],[1.5,14],[1.62,15]]);
        return{end:1.78,pose:t=>at(home.x,home.y,34*smooth(t/.5)*(1-smooth((t-1.24)/.42)),F(t)),cam:t=>t<.86?pet(1.24):t<1.4?alvo(1.08):null};
      },
      // Nívea: agacha, dispara num salto, morde e volta num mortal para trás.
      nivea:({home,stop,at,go,pet,alvo})=>{
        const F=filme([[0,0],[.07,1],[.15,2],[.24,3],[.3,4],[.37,5],[.45,6],[.53,7],[.61,8],[.7,9],[.88,10],[.95,11],[1.02,12],[1.1,13],[1.2,14],[1.32,15]]);
        return{end:1.5,pose:t=>{const k=span(t,.3,.6),v=span(t,.86,1.2);if(v>0)at(...go(stop,home,smooth(v)),arco(v,40),F(t),undefined,v<1);else at(...go(home,stop,k),arco(k,34),F(t),undefined,k>0&&k<1);},
          cam:t=>t<.3?pet(1.26):t<1.?alvo(1.26):null};
      },
      // Espira: recolhe-se na concha, gira juntando a maré e dispara dois jatos, com tranco.
      espira:({home,at,pet,alvo})=>{
        const F=t=>t<.1?quadro(t,[[0,0],[.05,1]]):t<.5?2+Math.floor((t-.1)*(10+t*34))%5:quadro(t,[[.5,7],[.58,8],[.7,9],[.82,10],[.92,11],[1.06,12],[1.2,13],[1.34,14],[1.46,15]]);
        return{end:1.62,pose:t=>at(home.x,home.y,16*smooth(t/.4)*(1-smooth((t-1.2)/.34)),F(t)),cam:t=>t<.58?pet(1.28):t<1.34?alvo(1.16,7):null};
      },
      // Brisa: sobe num arco, mergulha atravessando o inimigo, vira no ar e corta de volta.
      brisa:({home,far,e,face,at,go,pet,alvo})=>{
        const F=filme([[0,0],[.06,1],[.13,2],[.2,3],[.28,4],[.34,5],[.4,6],[.45,7],[.5,8],[.57,9],[.64,10],[.7,11],[.77,4],[.84,5],[.9,6],[.95,7],[1.,8],[1.08,9],[1.16,12],[1.26,13],[1.38,14],[1.5,15]]);
        const s=fromScreen(-face*14,-10),top={x:home.x+s.x,y:home.y+s.y};
        return{end:1.64,pose:t=>{
          if(t<.34)return at(...go(home,top,smooth(t/.34)),50*smooth(t/.34),F(t));
          if(t<.62){const k=span(t,.34,.62);return at(...go(top,far,k),50-36*Math.sin(Math.PI*Math.min(1,k*.9)),F(t),face,true);}
          if(t<.84){const k=span(t,.62,.84);return at(far.x,far.y,26+26*Math.sin(k*Math.PI*.5),F(t),k<.5?face:-face,true);}
          if(t<1.16){const k=span(t,.84,1.16);return at(...go(far,top,k),52-38*Math.sin(Math.PI*Math.min(1,k*.95)),F(t),-face,true);}
          const k=smooth(span(t,1.16,1.5));at(...go(top,home,k),46*(1-k),F(t),t<1.28?-face:face);
        },cam:t=>t<.36?pet(1.2):t<1.2?alvo(1.2,8):null};
      },
      // Rajada: raspa o chão, corre em zigue-zague, vira no ar e dá o coice; volta num mortal e aos pulos.
      rajada:({home,stop,face,at,go,pet,alvo})=>{
        const F=filme([[0,0],[.06,1],[.13,2],[.2,3],[.3,4],[.38,5],[.44,6],[.52,5],[.57,4],[.63,7],[.72,8],[.77,9],[.92,10],[.98,11],[1.06,12],[1.14,13],[1.22,14],[1.32,4],[1.44,14],[1.54,15]]);
        const at2=(k,side)=>{const [x,y]=go(home,stop,k),d=fromScreen(0,side);return{x:x+d.x,y:y+d.y};},P=[home,at2(.34,-26),at2(.68,24),stop],meio=at2(.45,0);
        return{end:1.68,pose:t=>{
          if(t<.3)return at(home.x,home.y,0,F(t));
          if(t<.63){const k=span(t,.3,.63)*3,i=Math.min(2,Math.floor(k));return at(...go(P[i],P[i+1],k-i),arco(k-i,7),F(t),face,true);}
          if(t<.92)return at(stop.x,stop.y,18*sai(span(t,.63,.77)),F(t),t<.7?face:-face,t<.77);
          if(t<1.22){const k=span(t,.92,1.22);return at(...go(stop,meio,k),18*(1-k)+arco(k,36),F(t),face,true);}
          const k=span(t,1.3,1.44);at(...go(meio,home,smooth(k)),arco(k,14),F(t));
        },cam:t=>t<.32?pet(1.28):t<1.08?alvo(1.26,8):null};
      },
      // Seixo: ergue-se, fecha-se, gira parado até soltar poeira, rola, bate e volta quicando.
      seixo:({home,stop,face,at,go,pet,alvo})=>{
        const bola=t=>3+((Math.floor(t)%8)+8)%8,volta=(k=>({x:lerp(stop.x,home.x,k),y:lerp(stop.y,home.y,k)}))(.72);
        return{end:1.8,pose:t=>{
          if(t<.26)return at(home.x,home.y,0,quadro(t,[[0,0],[.08,1],[.2,2]]));
          if(t<.62){const u=t-.26;return at(home.x+(Math.floor(t*40)%2?.8:-.8),home.y,arco(span(t,.26,.36),9),bola(u*u*120));}
          if(t<.84)return at(...go(home,stop,entra(span(t,.62,.84))*.6+span(t,.62,.84)*.4),0,bola(t*42),face,true);
          if(t<1.28){const k=span(t,.84,1.28);return at(...go(stop,volta,k),arco(k,58),bola(-t*26),face,true);}
          if(t<1.48){const k=span(t,1.28,1.48);return at(...go(volta,home,k),arco(k,16),bola(-t*18));}
          at(home.x,home.y,0,quadro(t,[[1.48,11],[1.57,12],[1.66,13],[1.74,14]]));
        },cam:t=>t<.62?pet(1.28):t<1.2?alvo(1.2,10):null};
      },
      // Musgo: infla o papo, cospe a semente bem alto e pula para acordá-la com o tombo.
      musgo:({home,at,pet,alvo})=>{
        const F=filme([[0,0],[.08,1],[.18,2],[.28,3],[.42,4],[.55,5],[.61,6],[.68,7],[.76,8],[.8,9],[.86,10],[.94,11],[1.,12],[1.18,13],[1.36,14],[1.5,15]]);
        return{end:1.86,pose:t=>at(home.x,home.y,arco(span(t,.86,1.),20),F(t)),cam:t=>t<.62?pet(1.28):t<1.6?alvo(1.18,5):null};
      },
    };

    /* ---------- Apoio ---------- */
    function petAid(w,b){
      const a=b.ally,p=a.p,el=a.def.element,end=1.5;
      const cues=[cue(0,()=>push(b,{id:'aid',aid:a.def.aid.id,element:el,home:{...b.home},pet:{...a.home},T:{hit:[.55]}})),cue(.05,()=>w.events.push({type:'petAid',element:el}))];
      return{end,cues,pose(w,t){petIdle(b);if(t>1.32)return;p.face=sideOf(a.home,b.home);p.state='strike';p.frame=t<1.12?APOIO(t):APOIO_FIM(t-1.12);},
        cam:t=>t<1.2?{x:(a.home.x+b.home.x)/2,y:(a.home.y+b.home.y)/2,z:18,zoom:1.26,rate:5}:null};
    }

    /* ---------- Golpe conjunto ---------- */
    const hold=(h,skill,t)=>{h.state='skill';h.skill=skill;h.skillReleased=false;h.t=Math.min(T.skills[skill].windup-.01,t);};
    const livre=h=>{h.state='move';h.skill=null;h.skillReleased=false;h.attackStep=null;h.t=0;};
    function golpear(h,step,n,t,dir){h.skill=null;h.skillReleased=false;h.state='attack';h.attackStep=step;h.combo=n;h.t=clamp(t,.01,step.duration-.01);h.attackDir=dir;}
    function petJoint(w,b,foe){
      const a=b.ally,p=a.p,h=w.hero,id=a.def.id,el=a.def.element,X=JOINT[el],list=el==='wind'?[foe]:alive(b),step=T.combo[2];
      const c0=el==='wind'?foe.e:mid(list),u=unit(b.home.x-c0.x,b.home.y-c0.y),c=dry(b,{x:c0.x,y:c0.y}),dir=unit(c0.x-b.home.x,c0.y-b.home.y);
      const A=dry(b,{x:c.x+u.x*18,y:c.y+u.y*18}),B=dry(b,{x:c.x+u.x*34+u.y*30,y:c.y+u.y*34-u.x*30}),face=faceToward(b.home,c0),side=sideOf(a.home,c0);
      const hero=(x,y,hop=0,blur=false,f=face)=>{const q=dry(b,{x,y});heroAt(w,q.x,q.y,f,false);h.moving=false;h.hop=hop;h.blur=blur;h.hide=false;};
      const pet=(x,y,z,frame,s=side,blur=false)=>{const q=dry(b,{x,y});petAt(b,q.x,q.y,s);p.moving=false;p.state='strike';p.frame=frame;p.z=z;p.blur=blur;p.hide=false;};
      const par={x:(b.home.x+a.home.x)/2,y:(b.home.y+a.home.y)/2},chefe=b.boss.dead?list[0].e:b.boss.e;
      // Abertura: a câmera fecha nos dois; o companheiro entrega a própria luz e a Aurora a recebe.
      const abre=(t,skill)=>{hero(b.home.x,b.home.y);h.attackDir=dir;hold(h,skill,t*.3);pet(a.home.x,a.home.y,FLOAT[id]?6*smooth(t/.4):0,APOIO(t));};
      const volta=(t,run,P,Q)=>{const k=smooth(t/run);if(t>=run){heroIdle(w,b);petIdle(b);h.state='move';return;}
        livre(h);hero(lerp(P.x,b.home.x,k),lerp(P.y,b.home.y,k),arco(k,26),k<.95);pet(lerp(Q.x,a.home.x,k),lerp(Q.y,a.home.y,k),arco(k,30),SALTO[id](t/run),side,k<.95);};
      const perto=(zoom,rate)=>({...par,z:18,zoom,rate}),arena=(zoom,rate=6,z=22)=>({x:c0.x,y:c0.y,z,zoom,rate});
      const hit=(t,data)=>strike('hit',t,{type:'corte',breaks:1,energy:0,pet:el,joint:true,foes:list,...data}),big=t=>cue(t,()=>w.events.push({type:'strikeBurst',element:el,big:true,joint:true}));
      const C={w,b,a,p,h,id,X,c0,c,A,B,u,dir,face,side,list,foe,step,hero,pet,abre,volta,perto,arena,hit,chefe,par};
      const R=DUO[el](C);
      const last=X.hit.at(-1);
      R.cues.unshift(cue(0,()=>{push(b,{id:'joint_'+el,element:el,foe:el==='wind'?foe:null,list,home:{...b.home},pet:{...a.home},c,boss:{x:chefe.x,y:chefe.y},T:X});if(!b.act?.film)w.events.push({type:'jointStart',element:el});}),
        cue(.78,()=>w.events.push({type:'specialReady',battle:true})),big(last));
      return{...R,cam:t=>t<X.ready?perto(1.42,4):R.cam(t),cine:t=>t<last+.62};
    }
    const FLOAT={fuligem:1,espira:1,brisa:1};
    // Quadros do salto de volta de cada um.
    const SALTO={emberling:k=>k<.8?12:14,fuligem:k=>[3,4,5][Math.floor(k*9)%3],nivea:k=>k<.2?10:k<.42?11:k<.64?12:k<.85?13:14,espira:k=>2+Math.floor(k*10)%5,brisa:k=>[12,13,14][Math.floor(k*6)%3],
      rajada:k=>k<.3?11:k<.6?12:k<.85?13:14,seixo:k=>3+Math.floor(k*12)%8,musgo:k=>k<.85?10:12};
    const DUO={
      // Fogo: os dois correm para o meio, giram até erguer um ciclone, sobem com ele e descem numa explosão.
      fire({b,h,id,X,c,A,B,u,side,step,hero,pet,abre,volta,perto,arena,hit}){
        const a=b.ally,boom=X.hit[2],up=2.56,top={x:c.x+u.x*6,y:c.y+u.y*6},base=Math.atan2(B.y-c.y,B.x-c.x);
        const strikes=[hit(X.hit[0],{type:'brasa',power:.55}),hit(X.hit[1],{type:'brasa',power:.6}),hit(boom,{type:'brasa',power:1,heavy:true})];
        const giro=v=>{const s=T.skills.whirlwind;return v<s.windup?v:s.windup+(v-s.windup)%(s.recover*.8);};
        const cues=[cue(X.go,e=>{h.skillSerial=(h.skillSerial||0)+1;e.events.push({type:'skillStart',skill:'whirlwind'});}),...[X.go+.2,X.go+.7].map(t=>cue(t,e=>e.events.push({type:'skillRelease',skill:'whirlwind'}))),cue(boom,()=>{b.freeze=Math.max(b.freeze,.11);})];
        return{end:4.2,strikes,cues,tempo:t=>t>2.74&&t<2.97?.42:1,pose(w,t){
          if(t<X.ready)return abre(t,'whirlwind');
          if(t<X.go){const k=smooth(span(t,X.ready,X.go));h.state='move';h.skill=null;hero(lerp(b.home.x,A.x,k),lerp(b.home.y,A.y,k),0,true);h.moving=h.running=true;pet(lerp(a.home.x,B.x,k),lerp(a.home.y,B.y,k),arco(k,16),SALTO[id](k*.2),side,true);return;}
          if(t<up){const v=t-X.go;hero(A.x,A.y);h.state='skill';h.skill='whirlwind';h.t=giro(v);h.skillReleased=h.t>=T.skills.whirlwind.windup;h.attackDir=unit(Math.cos(v*9),Math.sin(v*9));
            // O companheiro corre em volta, subindo com o fogo.
            const g=base+v*7,r=34;pet(c.x+Math.cos(g)*r,c.y+Math.sin(g)*r,30*smooth(v/1.2),id==='fuligem'?10+Math.floor(v*12)%3:6+Math.floor(v*12)%3,Math.cos(g+Math.PI/2)-Math.sin(g+Math.PI/2)>0?1:-1,true);return;}
          if(t<boom){const k=span(t,up,2.86),q=entra(span(t,2.94,boom)),z=78*sai(k)*(1-q);
            hero(lerp(A.x,top.x,k),lerp(A.y,top.y,k),z,true);golpear(h,step,2,q?step.windup:.02,unit(c.x-b.home.x,c.y-b.home.y));
            pet(top.x+u.y*20,top.y-u.x*20,z*.9,q?6:5,side,true);return;}
          if(t<boom+.28){hero(top.x,top.y);golpear(h,step,2,step.windup+(t-boom),unit(c.x-b.home.x,c.y-b.home.y));pet(top.x+u.y*20,top.y-u.x*20,0,8);return;}
          volta(t-boom-.28,.44,top,{x:top.x+u.y*20,y:top.y-u.x*20});
        },cam:t=>t<X.go+.3?arena(1.12,5):t<up?arena(.98,4,34):t<2.94?arena(1.24,6,64):t<boom+.5?arena(1.02,16):null};
      },
      // Água: erguem a maré, a onda varre a arena, congela inteira no ar e a Aurora a estilhaça com um corte.
      water({b,h,X,dir,step,hero,pet,abre,arena,hit}){
        const a=b.ally,s=T.skills.frost;
        const strikes=[hit(X.hit[0],{type:'gelo',power:.85}),hit(X.hit[1],{type:'gelo',power:1,chill:true,heavy:true})];
        const cues=[cue(X.wave,w=>w.events.push({type:'tideRise'},{type:'waveHit',battle:true})),cue(X.hit[0]-.1,w=>w.events.push({type:'waveHit',battle:true},{type:'heavy'})),
          cue(X.freeze,w=>w.events.push({type:'skillRelease',skill:'frost'})),cue(X.snap,w=>w.events.push({type:'swing',combo:2})),cue(X.hit[1],()=>{b.freeze=Math.max(b.freeze,.1);})];
        return{end:4.15,strikes,cues,tempo:t=>t>X.snap+.02&&t<X.hit[1]?.5:1,pose(w,t){
          if(t<X.ready)return abre(t,'frost');
          hero(b.home.x,b.home.y);
          pet(a.home.x,a.home.y,FLOAT[a.def.id]?6*(1-smooth((t-3.4)/.3)):0,t<2.5?APOIO(.3+t):t<2.66?23+Math.floor((t-2.5)*12):t<X.snap?25:t<3.5?quadro(t-X.snap,[[0,8],[.3,9],[.44,14]]):15);
          if(t<2.5){h.state='skill';h.skill='frost';h.t=Math.min(s.windup+s.recover-.02,s.windup+(t-X.ready)*.2);h.skillReleased=true;h.attackDir=dir;}
          else if(t<X.snap+.4)golpear(h,step,2,t<X.snap?.02+Math.min(step.windup-.03,(t-2.6)*.4):step.windup+(t-X.snap),dir);
          else{heroIdle(w,b);h.state='move';if(t>3.7)petIdle(b);}
        },cam:t=>t<X.hit[0]?arena(1.02,2.6,30):t<X.freeze+.5?arena(1.12,3,36):t<X.snap?arena(1.3,2.4,36):t<X.hit[1]+.6?arena(1.06,14,30):null};
      },
      // Vento: somem; quatro cortes cruzados vindos do nada; os dois pousam de costas e só então vem o quinto.
      wind({b,p,h,id,X,foe,u,side,step,hero,pet,abre,volta,arena,hit,face}){
        const e=foe.e,base=Math.atan2(u.y,u.x),r=Math.max(foe.def.approach,40),pt=(g,d=r)=>({x:e.x+Math.cos(base+g)*d,y:e.y+Math.sin(base+g)*d}),A1=pt(-.62,r+16),B1=pt(.62,r+16);
        const strikes=X.hit.map((t,i)=>hit(t,{power:i<4?.46:1.1,breaks:i%2===0?1:0,heavy:i===4}));
        const cues=[cue(X.ready,w=>w.events.push({type:'dashAttack'})),...X.hit.slice(0,4).map((t,i)=>cue(t-.05,w=>w.events.push({type:'swing',combo:i%2},{type:'petStrike',element:'wind',battle:true}))),
          cue(2.3,w=>w.events.push({type:'dashArrive'})),cue(X.hit[4],w=>{b.freeze=Math.max(b.freeze,.13);w.events.push({type:'swing',combo:2});})];
        const G=[[-1.5,.9],[1.5,-.9],[2.3,.4],[-2.3,-.4]],away={up:'down',down:'up',left:'right',right:'left'}[face];
        const F={brisa:v=>v<0?7:8,rajada:v=>v<0?6:9}[id]||(()=>8);
        return{end:3.95,strikes,cues,tempo:t=>t>2.56&&t<2.84?.7:1,pose(w,t){
          if(t<X.ready)return abre(t,'whirlwind');
          if(t<2.24){
            // Só quem corta aparece, e só por um instante.
            const i=Math.min(3,Math.max(0,Math.round((t-X.hit[0])/.25))),v=t-X.hit[i],on=t>X.ready+.1&&v>-.1&&v<.09,k=span(v,-.1,.07),[g0,g1]=G[i],q=pt(lerp(g0,g1,k)),z=id==='brisa'?18:arco(k,10);
            livre(h);
            if(i%2===0){hero(q.x,q.y,arco(k,12),true,faceToward(q,e));golpear(h,T.combo[i?1:0],i?1:0,T.combo[0].windup+v+.04,unit(e.x-q.x,e.y-q.y));h.hide=!on;pet(B1.x,B1.y,0,14);p.hide=true;}
            else{pet(q.x,q.y,z,F(v),sideOf(q,e),true);p.hide=!on;hero(A1.x,A1.y);h.hide=true;}
            return;
          }
          if(t<X.hit[4]+.34){const k=sai(span(t,2.24,2.42));livre(h);hero(A1.x,A1.y,0,false,away);if(k<1)golpear(h,step,2,step.windup+step.active+.05,unit(-u.x,-u.y));h.hide=false;
            pet(B1.x,B1.y,id==='brisa'?8:arco(k,10)*(1-k),id==='brisa'?13+Math.floor(t*7)%3:k<1?14:15,-side);return;}
          volta(t-X.hit[4]-.34,.42,A1,B1);
        },cam:t=>t<2.3?arena(1.26,7):t<X.hit[4]?arena(1.4,2.6):t<X.hit[4]+.55?arena(1.12,16):null};
      },
      // Terra: uma coluna os lança para o alto; caem juntos, o piso racha e a montanha se ergue sob os inimigos.
      earth({b,h,id,X,A,B,u,dir,side,step,hero,pet,abre,volta,perto,arena,hit}){
        const a=b.ally,slam=X.slam,bola=t=>3+Math.floor(t*30)%8;
        const strikes=[hit(X.hit[0],{type:'any',power:.8}),hit(X.hit[1],{type:'any',power:1.1,breaks:2,heavy:true})];
        const P={x:A.x+u.x*16,y:A.y+u.y*16},Q={x:B.x+u.x*16,y:B.y+u.y*16};
        const cues=[cue(X.ready,w=>w.events.push({type:'shellCrash'},{type:'heavy'})),cue(slam,w=>{b.freeze=Math.max(b.freeze,.12);w.events.push({type:'shellCrash'},{type:'heavy'});}),
          cue(X.hit[1]-.4,w=>w.events.push({type:'rumble'})),cue(X.hit[1],()=>{b.freeze=Math.max(b.freeze,.1);b.guard={kind:'quake',element:'earth',mult:.5,uses:1};})];
        return{end:4.3,strikes,cues,tempo:t=>t>1.36&&t<1.58?.5:1,pose(w,t){
          if(t<X.ready)return abre(t,'whirlwind');
          if(t<slam){const k=span(t,X.ready,1.42),q=entra(span(t,1.56,slam)),z=(112*sai(k))*(1-q),m=smooth(span(t,X.ready,slam));
            hero(lerp(b.home.x,P.x,m),lerp(b.home.y,P.y,m),z,true);golpear(h,step,2,q?step.windup*.9:.02,dir);
            pet(lerp(a.home.x,Q.x,m),lerp(a.home.y,Q.y,m),z*.92,id==='seixo'?bola(t):q?11:10,side,true);return;}
          if(t<3.14){hero(P.x,P.y);golpear(h,step,2,Math.min(step.windup+(t-slam)*.5,step.duration-.05),dir);
            pet(Q.x,Q.y,id==='seixo'&&t<slam+.3?arco(span(t,slam,slam+.3),16):0,id==='seixo'?(t<slam+.3?bola(t):quadro(t-slam-.3,[[0,11],[.1,12],[.4,13],[.6,15]])):quadro(t-slam,[[0,12],[.35,13],[.6,14],[.8,15]]));return;}
          volta(t-3.14,.44,P,Q);
        },cam:t=>t<1.62?{...perto(1.06,8),x:lerp(b.home.x,P.x,.5),y:lerp(b.home.y,P.y,.5),z:92}:t<X.hit[1]-.1?arena(1.12,12,14):t<3.3?arena(1.,8,38):null};
      },
    };
    return{petStrike,petAid,petJoint};
  }
  const api={create,TIMES,JOINT,quadro};
  root.AuroraCompanionMoves=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

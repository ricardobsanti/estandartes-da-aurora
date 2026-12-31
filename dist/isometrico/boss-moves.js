/* Encenação dos golpes dos mini-chefes e da guarda deles na batalha por turnos (0.53), no mesmo molde de
 * companion-moves.js: cada golpe é uma cena, com preparo, silêncio curto, impacto e volta.
 *  - quem luta aqui usa state 'cena' com clip [nome, 0 a 1] e lift (altura do chão), lidos por ceifeira-art.js, caracol-art.js, cavaleiro-art.js, urutau-art.js, fornalha-art.js, sineiro-art.js, carneiro-art.js, aranha-art.js e monge-art.js;
 *  - cam diz o ponto do chão que a câmera olha; cine, se as tarjas fecham;
 *  - os efeitos são uma "cena" de strike-fx.js presa ao relógio da ação.
 * Só lógica, sem desenho: turn-battle.js entrega as ferramentas em create(). */
(function(root){
  'use strict';
  const Escort=root.AuroraEscortMoves||require('./escort-moves.js'),Lab=root.AuroraLabMoves||require('./lab-moves.js'),Regente=root.AuroraRegentMoves||require('./lab-regent-moves.js');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
  const smooth=k=>{k=clamp(k);return k*k*(3-2*k);},entra=k=>clamp(k)**2,sai=k=>1-(1-clamp(k))**3;
  const span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z;
  // Instantes de cada golpe da Ceifeira; os impactos são os mesmos de MOVES em turn-battle.js.
  const TIMES={
    tesoura:{go:.46,raise:.5,cut:[.92,1.28],hit:[.98,1.34],back:1.74,home:2.16,end:2.3},
    salto:{up:.46,gone:.76,dive:1.34,hit:[1.5],back:2.02,home:2.46,end:2.6},
    florada:{rel:[.74,1.04,1.34],hit:[.95,1.25,1.55,2.3],flor:1.66,cut:2.2,end:3.05},
    broto:{hit:[.5],end:1.5},
    esporo:{rel:[.66],hit:[1.04],end:1.55},
    // Caracol-Vitral
    rolagem:{tuck:.4,go:.82,hit:[1.1,1.84],back:2.1,home:2.72,end:3.05},
    mosto:{rel:[.6,.94,1.28],hit:[1,1.34,1.68],back:1.46,end:2.05},
    vitral:{beam:[.9,1.24,1.58],hit:[1.06,1.4,1.74,2.72],roda:1.86,end:3.5},
    casca:{spin:.12,hit:[.78,1.36],open:1.62,end:2.2},
    // Cavaleiro Roseira
    investida:{ready:.5,go:.64,hit:[1.06,1.66],raise:1.2,cut:1.54,back:2,home:2.6,end:2.74},
    chicote:{rel:[.52,.94,1.38],hit:[.64,1.06,1.52],end:2.16},
    roseiral:{hit:[.84,1.14,1.44,2.56],gaiola:1.6,end:3.4},
    juramento:{hit:[.92],end:1.9},
    // Mãe-da-Lua
    rapina:{go:.36,hit:[.94,1.42],slap:1.3,back:1.7,home:2.44,end:2.62},
    canto:{rel:[.6,.94],hit:[1,1.34,1.86,2.2],volta:1.43,end:2.9},
    noite:{up:.34,gone:.84,rel:[.9,1.22,1.54],hit:[1.16,1.48,1.8,2.7],dive:2.42,back:3.14,home:3.84,end:4.02},
    toco:{solta:.5,hit:[.98],end:2},
    // Serpente-Fornalha
    rastro:{sink:.34,near:1,up:1.2,hit:[1.5,2.08],tail:1.74,dive:2.34,out:2.56,home:3.14,end:3.4},
    olhos:{rel:[.5,.62,.74,.86],roda:1.3,hit:[1.72,2,2.28,2.66],end:3.2},
    anel:{sopro:.3,fecha:.74,hit:[1.1,1.46,1.82,2.72],ergue:2.1,end:3.5},
    engole:{lumes:.12,fecha:.92,desce:1.02,ergue:1.52,solta:1.84,hit:[2.02,2.5],end:3.3},
    // Sapo-Sineiro
    badalada:{toca:[.52,.94,1.62],hit:[.86,1.28,2.02],incha:1.16,end:2.76},
    lingua:{arma:.34,solta:.44,volta:.72,hit:[.78,1.42],puxa:1.1,larga:1.66,end:2.24},
    mergulho:{up:.4,gone:.74,dive:1.3,hit:[1.48,2],toca:1.92,back:2.36,home:2.98,end:3.2},
    dobre:{desce:.16,roda:.86,hit:[1.2,1.58,1.96,3.06],some:2.1,cai:2.66,end:3.96},
    hora:{abre:.12,toca:.62,hit:[.84,1.24,1.64,2.04,2.6],end:3.5},
    // Carneiro-Avalanche
    marrada:{risca:.7,go:.7,hit:[1.12,1.56],ergue:1.34,back:2,home:2.7,end:2.86},
    cascos:{toca:[.56,1.04,1.7],hit:[.86,1.34,2.04],end:2.8},
    lascas:{solta:.52,hit:[1.36,1.62,1.88,2.3],end:3},
    avalanche:{urra:.1,chega:.62,hit:[1,1.36,1.72,2.7],cobre:1.86,end:3.7},
    bola:{go:.42,hit:[1.04,2],recua:1.5,home:2.6,end:3.1},
    agulhada:{go:.3,hit:[1.02,1.3,1.86],ergue:1.44,back:2.16,home:2.86,end:2.96},
    fio:{tece:.06,lanca:.6,pega:.86,hit:[1.26,1.92],solta:2.02,end:2.6},
    teia:{tece:.3,hit:[1.02,1.32,1.62,2.7],fecha:1.86,end:3.6},
    descida:{sobe:.4,some:.98,sombra:.86,cai:1.7,hit:[1.92,2.44],back:2.74,home:3.4,end:3.5},
    geodo:{abre:.36,hit:[1.16,1.38,1.6,2.06],end:2.9},
    // Monge do Sino Mudo
    martelo:{go:.4,hit:[1.12,1.5,2.16],vira:1.26,ergue:1.66,back:2.5,home:3.24,end:3.36},
    corda:{pega:.08,puxa:[.86,1.28,1.74],hit:[1.2,1.62,2.14],solta:2.3,end:2.8},
    voto:{cala:.2,vai:.62,hit:[1.14],end:2.2},
    dobreMudo:{abre:.1,cai:.92,hit:[1.02,1.54,1.94,2.94],bate:2.6,end:3.9},
    silencio:{reza:.1,apaga:.5,hit:[1.14,1.5,1.86,2.86],junta:2.02,end:3.8},
    ...Escort.TIMES, // a guarda dos mini-chefes
  };
  function create(K){
    const {strike,cue,foeAt,idleFoe,unit,MOVES,caidos,erguer,efeito={}}=K;
    const push=(b,data)=>b.fx.push({kind:'scene',clock:b.act,element:'glass',t:0,life:b.act.end+.2,...data});
    const sfx=(w,id)=>w.events.push({type:'foeCue',id});
    const blocks=(f,move,scale=1)=>MOVES[move].hits.map((at,i)=>strike('block',at,{foe:f,damage:MOVES[move].damage[i],scale,rouba:MOVES[move].rouba,tome:MOVES[move].ranged?i:undefined,heavy:i===MOVES[move].hits.length-1&&!!(MOVES[move].heavy||MOVES[move].cast)}));
    const cena=(f,name,k,lift=0)=>{const e=f.e;e.state='cena';e.clip=[name,clamp(k,0,.999)];e.lift=lift;e.hide=false;};
    const scene=(w,b,f,id,X,extra={})=>push(b,{id,home:{...f.home},c:{...b.home},T:X,seed:b.turn+1,...extra});

    const M={
      // Tesoura de Pétalas: desliza com as asas abertas, ergue as foices, corta num sentido e no outro.
      tesoura(w,b,f){
        const X=TIMES.tesoura,home=f.home,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward=unit(h.x-home.x,h.y-home.y),stop={x:h.x+dir.x*f.def.approach,y:h.y+dir.y*f.def.approach};
        const cues=[cue(0,()=>{scene(w,b,f,'ceifeira_tesoura',X,{stop});sfx(w,'glide');}),cue(X.raise,()=>sfx(w,'draw')),cue(X.cut[0],()=>sfx(w,'cut')),cue(X.cut[1],()=>sfx(w,'cut2')),cue(X.back,()=>sfx(w,'glide'))];
        return{end:X.end,strikes:blocks(f,'tesoura'),cues,pose(w,t){
          if(t<X.go){const k=smooth(t/X.go);foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);return cena(f,'fly',(t*2.6)%1,arco(t/X.go,16));}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);
            if(t<X.cut[0])return cena(f,'raise',span(t,X.go,X.go+.24));
            if(t<X.cut[1])return cena(f,'cut1',span(t,X.cut[0],X.cut[0]+.14));
            if(t<X.back-.24)return cena(f,'cut2',span(t,X.cut[1],X.cut[1]+.16));
            return cena(f,'back',span(t,X.back-.24,X.back));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);return cena(f,'fly',(t*2.6)%1,arco(span(t,X.back,X.home),30));}
          idleFoe(w,b,f);
        },cam:t=>t<X.raise?{x:f.e.x,y:f.e.y,z:30,zoom:1.1,rate:5}:t<X.back?{x:lerp(h.x,stop.x,.4),y:lerp(h.y,stop.y,.4),z:26,zoom:t<X.cut[0]?1.26:1.2,rate:7}:null};
      },
      // Salto da Ceifeira: some pela cúpula, a sombra procura a Aurora e ela desce com as duas foices.
      salto(w,b,f){
        const X=TIMES.salto,home=f.home,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward=unit(h.x-home.x,h.y-home.y),stop={x:h.x+dir.x*40,y:h.y+dir.y*40};
        const cues=[cue(0,()=>{scene(w,b,f,'ceifeira_salto',X,{stop});sfx(w,'crouch');}),cue(X.up,()=>sfx(w,'leap')),cue(X.dive-.12,()=>sfx(w,'dive')),cue(X.back,()=>sfx(w,'glide'))];
        return{end:X.end,strikes:blocks(f,'salto'),cues,pose(w,t){
          if(t<X.up){foeAt(f,home.x,home.y,toward);return cena(f,'squat',t/(X.up-.06));}
          if(t<X.dive){const k=smooth(span(t,X.up+.1,X.dive-.1));foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);return cena(f,'fly',(t*3)%1,340*entra(span(t,X.up,X.gone+.1)));}
          if(t<X.hit[0]){foeAt(f,stop.x,stop.y,toward);const k=span(t,X.dive,X.hit[0]);return cena(f,'dive',k,340*(1-k));}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);return cena(f,'land',span(t,X.hit[0],X.back-.06));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);return cena(f,'fly',(t*2.6)%1,arco(span(t,X.back,X.home),46));}
          idleFoe(w,b,f);
        },cam:t=>t<X.up+.1?{x:home.x,y:home.y,z:26+70*span(t,X.up,X.up+.1),zoom:1.16,rate:6}:t<X.dive?{x:h.x,y:h.y,z:46,zoom:1.12,rate:5}:t<X.back?{x:h.x,y:h.y,z:18,zoom:1.28,rate:11}:null};
      },
      // Florada Cortante (golpe em preparo): três rajadas de pétalas e uma flor de vidro que se fecha e estoura.
      florada(w,b,f,scale){
        const X=TIMES.florada,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'ceifeira_florada',X);sfx(w,'petals');}),...X.rel.map(t=>cue(t,()=>sfx(w,'volley'))),cue(X.flor,()=>sfx(w,'grow')),cue(X.cut,()=>sfx(w,'cut2'))];
        return{end:X.end,strikes:blocks(f,'florada',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);const lift=24*smooth(t/.6)*(1-smooth(span(t,2.5,2.9)));
          if(t<X.rel[0])return cena(f,'release',t/X.rel[0],lift);
          if(t<X.flor){const u=(t-X.rel[0])%.3;return cena(f,'release',.55+.44*sai(u/.16),lift);}
          if(t<X.cut)return cena(f,'raise',span(t,X.flor,X.flor+.3),lift);
          if(t<X.cut+.34)return cena(f,'cut2',span(t,X.cut,X.cut+.16),lift);
          if(t<2.86)return cena(f,'casting',(t*1.1)%1,lift);
          idleFoe(w,b,f);
        },cam:t=>t<.62?{x:home.x,y:home.y,z:44,zoom:1.24,rate:5}:t<X.flor?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:26,zoom:1.06,rate:5}:t<2.7?{x:h.x,y:h.y,z:24,zoom:t<X.hit[3]?1.34:1.22,rate:t<X.hit[3]?4:10}:null,cine:t=>t<2.6};
      },
      // Botão Dormente: o botão se abre e devolve vida a ela; cada trava quebrada leva parte da cura.
      broto(w,b,f,scale){
        const X=TIMES.broto,e=f.e,home=f.home,toward=unit(b.home.x-home.x,b.home.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'ceifeira_broto',X,{c:{...home}});sfx(w,'petals');}),cue(X.hit[0],()=>{const n=Math.min(e.maxHp-e.hp,Math.round(e.maxHp*.13*scale));e.hp+=n;e.chip=Math.max(e.chip,e.hp);if(n>0)w.fx.push({kind:'heal',x:e.x-52,y:e.y-78,value:n,t:0});sfx(w,'bloom');})];
        return{end:X.end,strikes:[],cues,pose(w,t){foeAt(f,home.x,home.y,toward);t<1.1?cena(f,'bloom',t/1.1):idleFoe(w,b,f);},cam:t=>t<1.2?{x:home.x,y:home.y,z:34,zoom:1.26,rate:6}:null};
      },
      /* ----- Caracol-Vitral ----- */
      // Rolagem: fecha-se, gira no lugar até soltar fagulhas, atropela, sobe com o baque e cai por cima.
      rolagem(w,b,f){
        const X=TIMES.rolagem,home=f.home,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward=unit(h.x-home.x,h.y-home.y),stop={x:h.x+dir.x*f.def.approach,y:h.y+dir.y*f.def.approach},near={x:h.x+dir.x*30,y:h.y+dir.y*30};
        const gira=v=>((v%1)+1)%1; // voltas da casca: para a frente ao atacar, para trás ao voltar
        const cues=[cue(0,()=>{scene(w,b,f,'caracol_rolagem',X,{stop,near,element:'wine'});sfx(w,'shut');}),cue(X.tuck,()=>sfx(w,'rev')),cue(X.go,()=>sfx(w,'roll')),cue(X.hit[0]+.04,()=>sfx(w,'bounce')),cue(X.back,()=>sfx(w,'roll'))];
        return{end:X.end,strikes:blocks(f,'rolagem'),cues,pose(w,t){
          if(t<X.tuck){foeAt(f,home.x,home.y,toward);return cena(f,'tuck',t/X.tuck);}
          if(t<X.go){const k=span(t,X.tuck,X.go),p={x:home.x+dir.x*10*k,y:home.y+dir.y*10*k};foeAt(f,p.x,p.y,toward);return cena(f,'roll',gira(k*k*3.4),Math.abs(Math.sin(k*16))*2*k);}
          if(t<X.hit[0]){const k=entra(span(t,X.go,X.hit[0]));foeAt(f,lerp(home.x+dir.x*10,stop.x,k),lerp(home.y+dir.y*10,stop.y,k),toward);return cena(f,'roll',gira(.4+span(t,X.go,X.hit[0])*2.6));}
          if(t<X.hit[1]){const k=span(t,X.hit[0],X.hit[1]);foeAt(f,lerp(stop.x,near.x,smooth(k)),lerp(stop.y,near.y,smooth(k)),toward);return cena(f,'roll',gira(k*3.2),k<.5?96*sai(k*2):96*(1-entra(k*2-1)));}
          if(t<X.back){foeAt(f,near.x,near.y,toward);const k=span(t,X.hit[1],X.back);return cena(f,'roll',gira(.2+k*.12),arco(k,12));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(near.x,home.x,k),lerp(near.y,home.y,k),toward);return cena(f,'roll',gira(.32-k*3.32));}
          foeAt(f,home.x,home.y,toward);if(t<X.end-.04)return cena(f,'unroll',span(t,X.home,X.end-.04));
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:26,zoom:1.18,rate:5}:t<X.hit[0]?{x:lerp(f.e.x,h.x,.4),y:lerp(f.e.y,h.y,.4),z:22,zoom:1.1,rate:9}:t<X.back?{x:h.x,y:h.y,z:20+(f.e.lift||0)*.3,zoom:1.24,rate:10}:null};
      },
      // Mosto: recua o pescoço, incha e cospe três bolas de vinho em arco.
      mosto(w,b,f){
        const X=TIMES.mosto,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'caracol_mosto',X,{element:'wine'});sfx(w,'gulp');}),...X.rel.map(t=>cue(t,()=>sfx(w,'spit')))];
        return{end:X.end,strikes:blocks(f,'mosto'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t>=X.back)return t<X.end-.12?cena(f,'back',span(t,X.back,X.end-.12)):idleFoe(w,b,f);
          const i=X.rel.filter(r=>t>=r-.05).length;if(!i)return cena(f,'rear',t/.48);
          const u=t-X.rel[i-1]+.05;if(u<.16||i===X.rel.length)return cena(f,'spit',u/.14);
          return cena(f,'rear',.35+.6*span(u,.16,.29));
        },cam:t=>t<.5?{x:home.x,y:home.y,z:34,zoom:1.16,rate:5}:t<1.95?{x:lerp(home.x,h.x,.72),y:lerp(home.y,h.y,.72),z:22,zoom:1.12,rate:6}:null};
      },
      // Luz do Vitral (golpe em preparo): três feixes de cor varrem o pátio e a espiral se fecha em volta da Aurora.
      vitral(w,b,f,scale){
        const X=TIMES.vitral,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'caracol_vitral',X,{element:'wine'});sfx(w,'petals');}),...X.beam.map(t=>cue(t-.06,()=>sfx(w,'beam'))),cue(X.roda,()=>sfx(w,'spiral')),cue(X.hit[3],()=>sfx(w,'burst'))];
        return{end:X.end,strikes:blocks(f,'vitral',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.beam[0])return cena(f,'casting',(t*1.1)%1);
          if(t<X.roda)return cena(f,'release',.36+.3*(((t-X.beam[0])%.34)/.34));
          if(t<X.hit[3]-.1)return cena(f,'casting',(t*1.4)%1);
          if(t<X.hit[3]+.5)return cena(f,'release',.4+.58*span(t,X.hit[3]-.1,X.hit[3]+.5));
          idleFoe(w,b,f);
        },cam:t=>t<.8?{x:home.x,y:home.y,z:40,zoom:1.24,rate:5}:t<X.roda?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:24,zoom:1.08,rate:6}:t<X.hit[3]+.45?{x:h.x,y:h.y,z:22,zoom:t<X.hit[3]?1.34:1.22,rate:t<X.hit[3]?3.5:10}:null,cine:t=>t<X.hit[3]+.3};
      },
      // Casca Fechada (golpe em preparo): enquanto está fechado, sente metade; se abrir, a casca gira e solta os cacos.
      casca(w,b,f,scale){
        const X=TIMES.casca,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'caracol_casca',X,{element:'wine'});sfx(w,'rev');}),cue(X.hit[0]-.2,()=>sfx(w,'volley')),cue(X.hit[1]-.12,()=>sfx(w,'burst'))];
        return{end:X.end,strikes:blocks(f,'casca',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.open)return cena(f,'roll',(t*(1.4+2.6*span(t,X.spin,X.hit[0])))%1,7*smooth(span(t,X.spin,.5))*(1-smooth(span(t,X.hit[1]+.06,X.open))));
          if(t<X.end-.06)return cena(f,'open',span(t,X.open,X.end-.06));
          idleFoe(w,b,f);
        },cam:t=>t<.5?{x:home.x,y:home.y,z:28,zoom:1.18,rate:6}:t<X.open?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:22,zoom:1.1,rate:7}:null};
      },
      /* ----- Cavaleiro Roseira ----- */
      // Investida: deita a lança, corre em linha reta, atravessa a guarda e fecha com uma varrida larga.
      investida(w,b,f){
        const X=TIMES.investida,home=f.home,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward=unit(h.x-home.x,h.y-home.y),away={x:-toward.x,y:-toward.y},stop={x:h.x+dir.x*100,y:h.y+dir.y*100},near={x:h.x+dir.x*72,y:h.y+dir.y*72};
        const cues=[cue(0,()=>{scene(w,b,f,'cavaleiro_investida',X,{stop,near,element:'rose'});sfx(w,'lower');}),cue(X.go,()=>sfx(w,'gallop')),cue(X.hit[0]-.05,()=>sfx(w,'pierce')),cue(X.raise,()=>sfx(w,'draw')),cue(X.cut,()=>sfx(w,'sweep'))];
        return{end:X.end,strikes:blocks(f,'investida'),cues,pose(w,t){
          if(t<X.go){foeAt(f,home.x,home.y,toward);return cena(f,'ready',t/X.ready);}
          if(t<X.hit[0]){const k=entra(span(t,X.go,X.hit[0]));foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);return t<X.hit[0]-.07?cena(f,'charge',(t*3.4)%1):cena(f,'thrust',span(t,X.hit[0]-.07,X.hit[0]+.02));}
          if(t<X.raise){foeAt(f,stop.x,stop.y,toward);return cena(f,'thrust',1);}
          if(t<X.cut){const k=smooth(span(t,X.raise,X.cut));foeAt(f,lerp(stop.x,near.x,k),lerp(stop.y,near.y,k),toward);return cena(f,'raise',span(t,X.raise,X.cut-.08));}
          if(t<X.back){foeAt(f,near.x,near.y,toward);return t<X.back-.2?cena(f,'sweep',span(t,X.cut,X.cut+.16)):cena(f,'back',span(t,X.back-.2,X.back));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(near.x,home.x,k),lerp(near.y,home.y,k),away);return cena(f,'walk',(t*1.7)%1);}
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:34,zoom:1.18,rate:5}:t<X.hit[0]?{x:lerp(f.e.x,h.x,.45),y:lerp(f.e.y,h.y,.45),z:24,zoom:1.08,rate:9}:t<X.back?{x:lerp(h.x,f.e.x,.25),y:lerp(h.y,f.e.y,.25),z:24,zoom:t<X.cut?1.22:1.28,rate:9}:null};
      },
      // Chicote de Espinhos: solta a mão da lança, ergue um ramo vivo e o estala três vezes, cada vez de um lado.
      chicote(w,b,f){
        const X=TIMES.chicote,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'cavaleiro_chicote',X,{element:'rose'});sfx(w,'vines');}),...X.rel.map(t=>cue(t,()=>sfx(w,'whip')))];
        return{end:X.end,strikes:blocks(f,'chicote'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);const i=X.rel.filter(r=>t>=r).length;
          if(!i)return cena(f,'whip0',t/(X.rel[0]-.1));
          const u=t-X.rel[i-1];if(u<.2||i===X.rel.length&&u<.46)return cena(f,'whip1',u/.12);
          if(i<X.rel.length)return cena(f,'whip0',.3+.7*span(u,.2,X.rel[i]-X.rel[i-1]-.06));
          idleFoe(w,b,f);
        },cam:t=>t<.46?{x:home.x,y:home.y,z:42,zoom:1.18,rate:5}:t<2?{x:lerp(home.x,h.x,.4),y:lerp(home.y,h.y,.4),z:24,zoom:1.04,rate:7}:null};
      },
      // Jardim de Espinhos (golpe em preparo): a fenda corre da lança cravada, as moitas brotam e a gaiola se fecha em rosa.
      roseiral(w,b,f,scale){
        const X=TIMES.roseiral,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'cavaleiro_roseiral',X,{element:'rose'});sfx(w,'crack');}),...X.hit.slice(0,3).map(t=>cue(t-.1,()=>sfx(w,'thorn'))),cue(X.gaiola,()=>sfx(w,'cage')),cue(X.hit[3]-.02,()=>sfx(w,'rosebloom'))];
        return{end:X.end,strikes:blocks(f,'roseiral',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.hit[3]+.1)return cena(f,'casting',(t*1.1)%1);
          if(t<X.hit[3]+.3)return cena(f,'plant',.6-.6*span(t,X.hit[3]+.1,X.hit[3]+.3));
          if(t<X.hit[3]+.54)return cena(f,'lift',1-span(t,X.hit[3]+.3,X.hit[3]+.54));
          idleFoe(w,b,f);
        },cam:t=>t<.3?{x:home.x,y:home.y,z:26,zoom:1.2,rate:5}:t<X.gaiola?{x:lerp(home.x,h.x,.7),y:lerp(home.y,h.y,.7),z:20,zoom:1.12,rate:6}:t<X.hit[3]+.6?{x:h.x,y:h.y,z:30,zoom:t<X.hit[3]?1.34:1.22,rate:t<X.hit[3]?3.5:10}:null,cine:t=>t<X.hit[3]+.3};
      },
      // Juramento da Guarda (golpe em preparo): de joelhos, chama os caídos; se terminar, eles voltam com metade da vida.
      juramento(w,b,f,scale){
        const X=TIMES.juramento,home=f.home,toward=unit(b.home.x-home.x,b.home.y-home.y),list=caidos(b),n=Math.max(1,list.length),alvo=list.length?{x:list.reduce((s,o)=>s+o.home.x,0)/n,y:list.reduce((s,o)=>s+o.home.y,0)/n}:b.focus;
        const cues=[cue(0,()=>{scene(w,b,f,'cavaleiro_juramento',X,{element:'rose',list});sfx(w,'vines');}),cue(.34,()=>sfx(w,'oath')),cue(X.hit[0],()=>{erguer(w,b,scale);sfx(w,'rosebloom');})];
        return{end:X.end,strikes:[],cues,pose(w,t){foeAt(f,home.x,home.y,toward);t<1.3?cena(f,'rise',t/1.3):idleFoe(w,b,f);},cam:t=>t<.36?{x:home.x,y:home.y,z:44,zoom:1.2,rate:6}:t<1.6?{x:lerp(home.x,alvo.x,.7),y:lerp(home.y,alvo.y,.7),z:22,zoom:1.1,rate:8}:null};
      },
      /* ----- Mãe-da-Lua ----- */
      // Voo de Rapina: encolhe-se no galho, plana baixo com as garras à frente e bate a asa antes de voltar.
      rapina(w,b,f){
        const X=TIMES.rapina,home=f.home,Z=f.def.perch,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward=unit(h.x-home.x,h.y-home.y),away={x:-toward.x,y:-toward.y},stop={x:h.x+dir.x*f.def.approach,y:h.y+dir.y*f.def.approach};
        const cues=[cue(0,()=>{scene(w,b,f,'urutau_rapina',X,{stop,element:'moon'});sfx(w,'hunch');}),cue(X.go,()=>sfx(w,'swoop')),cue(X.hit[0]-.05,()=>sfx(w,'claws')),cue(X.slap,()=>sfx(w,'wing')),cue(X.back,()=>sfx(w,'swoop'))];
        return{end:X.end,strikes:blocks(f,'rapina'),cues,pose(w,t){
          if(t<X.go){foeAt(f,home.x,home.y,toward);return cena(f,'crouch',t/(X.go-.04),Z);}
          if(t<X.hit[0]){const u=span(t,X.go,X.hit[0]),k=lerp(u,entra(u),.6);foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);const z=lerp(Z+8*sai(u*3),12,smooth(u));return u<.2?cena(f,'fly',.3+u*2,z):t<X.hit[0]-.1?cena(f,'glide',(t*3)%1,z):cena(f,'claw',span(t,X.hit[0]-.1,X.hit[0]+.06),z);}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);const z=12+arco(span(t,X.hit[0],X.back),9);
            if(t<X.hit[0]+.14)return cena(f,'claw',1,z);
            return t<X.slap?cena(f,'hover',((t-X.hit[0])*4)%1,z):cena(f,'slap',span(t,X.slap,X.slap+.2),z);}
          if(t<X.home){const u=span(t,X.back,X.home),k=smooth(u);foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),u<.86?away:toward);const z=lerp(12,Z,smooth(u*1.2))+arco(u,26);return u<.86?cena(f,'fly',(t*2.8)%1,z):cena(f,'land',span(u,.86,1)*.6,z);}
          if(t<X.end-.02){foeAt(f,home.x,home.y,toward);return cena(f,'land',.6+.4*span(t,X.home,X.end),Z);}
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:74,zoom:1.16,rate:5}:t<X.hit[0]?{x:lerp(f.e.x,h.x,.45),y:lerp(f.e.y,h.y,.45),z:36,zoom:1.08,rate:8}:t<X.back?{x:h.x,y:h.y,z:30,zoom:1.24,rate:9}:null};
      },
      // Canto que Volta: duas ondas de som passam pela Aurora, batem na mata e voltam pelas costas dela.
      canto(w,b,f){
        const X=TIMES.canto,home=f.home,Z=f.def.perch,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'urutau_canto',X,{element:'moon'});sfx(w,'inhale');}),...X.rel.map((t,i)=>cue(t,()=>sfx(w,i?'moan2':'moan'))),cue(X.volta,()=>sfx(w,'echo'))];
        return{end:X.end,strikes:blocks(f,'canto'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.rel[0])return cena(f,'sing0',t/X.rel[0],Z);
          if(t<X.rel[1]+.36)return cena(f,'sing1',((t-X.rel[0])*2.94)%1,Z);
          if(t<X.rel[1]+.62)return cena(f,'back',span(t,X.rel[1]+.36,X.rel[1]+.62),Z);
          idleFoe(w,b,f);
        },cam:t=>t<X.rel[0]?{x:home.x,y:home.y,z:84,zoom:1.24,rate:4}:t<X.volta?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:36,zoom:1.06,rate:6}:t<X.hit[3]+.35?{x:h.x-toward.x*-26,y:h.y-toward.y*-26,z:26,zoom:1.16,rate:5}:null};
      },
      // Noite Fechada (golpe em preparo): ela tapa a lua, as penas caem no escuro e só os olhos avisam o mergulho.
      noite(w,b,f,scale){
        const X=TIMES.noite,home=f.home,Z=f.def.perch,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward=unit(h.x-home.x,h.y-home.y),away={x:-toward.x,y:-toward.y},stop={x:h.x+dir.x*30,y:h.y+dir.y*30};
        const cues=[cue(0,()=>{scene(w,b,f,'urutau_noite',X,{stop,element:'moon'});sfx(w,'hunch');}),cue(X.up,()=>sfx(w,'soar')),cue(X.gone,()=>sfx(w,'hush')),...X.rel.map(t=>cue(t,()=>sfx(w,'feathers'))),cue(X.dive-.3,()=>sfx(w,'moan2')),cue(X.dive,()=>sfx(w,'swoop')),cue(X.back,()=>sfx(w,'swoop'))];
        return{end:X.end,strikes:blocks(f,'noite',scale),cues,pose(w,t){
          if(t<X.up){foeAt(f,home.x,home.y,toward);return cena(f,'crouch',t/(X.up-.03),Z);}
          if(t<X.dive){const k=smooth(span(t,X.up+.1,X.dive-.4));foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);return cena(f,'fly',(t*3)%1,Z+330*entra(span(t,X.up,X.gone+.1)));}
          if(t<X.hit[3]){foeAt(f,stop.x,stop.y,toward);const k=span(t,X.dive,X.hit[3]);return cena(f,k<.7?'glide':'claw',k<.7?(t*4)%1:span(k,.7,1),12+330*(1-k)**1.2);}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);return t<X.hit[3]+.16?cena(f,'claw',1,12):cena(f,'hover',(t*3.6)%1,12+8*smooth(span(t,X.hit[3]+.16,X.back)));}
          if(t<X.home){const u=span(t,X.back,X.home),k=smooth(u);foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),u<.86?away:toward);const z=lerp(20,Z,smooth(u*1.2))+arco(u,30);return u<.86?cena(f,'fly',(t*2.8)%1,z):cena(f,'land',span(u,.86,1)*.6,z);}
          if(t<X.end-.02){foeAt(f,home.x,home.y,toward);return cena(f,'land',.6+.4*span(t,X.home,X.end),Z);}
          idleFoe(w,b,f);
        },cam:t=>t<X.up+.14?{x:home.x,y:home.y,z:80+50*span(t,X.up,X.up+.14),zoom:1.16,rate:5}:t<X.dive-.5?{x:h.x,y:h.y,z:34,zoom:1.14,rate:4}:t<X.back?{x:h.x,y:h.y,z:t<X.dive?66:26,zoom:t<X.hit[3]?1.3:1.24,rate:t<X.dive?6:11}:null,cine:t=>t<X.back};
      },
      // Vira Toco (golpe em preparo): imóvel, sente metade e guarda na memória; se a deixarem, devolve de uma vez.
      toco(w,b,f,scale){
        const X=TIMES.toco,home=f.home,Z=f.def.perch,h=b.home,toward=unit(h.x-home.x,h.y-home.y),[part,min,max]=MOVES.toco.echo,forca=clamp(Math.round((f.eco||0)*part),min,max);
        const cues=[cue(0,()=>{scene(w,b,f,'urutau_toco',X,{element:'moon',forca:(forca-min)/(max-min)});sfx(w,'crackle');}),cue(X.solta,()=>sfx(w,'echo')),cue(X.hit[0]-.04,()=>sfx(w,'burst'))];f.eco=0;
        return{end:X.end,strikes:[strike('block',X.hit[0],{foe:f,damage:forca,scale,tome:0,heavy:true})],cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.solta-.1)return cena(f,'frozen',(t*3)%1,Z);
          if(t<1.5)return cena(f,'echo',span(t,X.solta-.1,1.3),Z);
          idleFoe(w,b,f);
        },cam:t=>t<X.solta?{x:home.x,y:home.y,z:78,zoom:1.24,rate:4}:t<1.5?{x:lerp(home.x,h.x,.75),y:lerp(home.y,h.y,.75),z:28,zoom:1.12,rate:9}:null,cine:t=>t<1.3};
      },
      /* ----- Serpente-Fornalha ----- */
      // Rastro de Brasa: afunda nas próprias chamas, corre em curvas pelo chão, ergue-se ao lado da Aurora, morde e varre com a cauda.
      rastro(w,b,f){
        const X=TIMES.rastro,home=f.home,h=b.home,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,stop={x:h.x+s*39-2,y:h.y-s*39-2},toward=unit(h.x-stop.x,h.y-stop.y),casa=unit(h.x-home.x,h.y-home.y);
        const d=unit(stop.x-home.x,stop.y-home.y),rota=(k,l)=>{const c=Math.sin(k*Math.PI*3)*l*Math.sin(Math.PI*k)**.5;return{x:lerp(home.x,stop.x,k)-d.y*c,y:lerp(home.y,stop.y,k)+d.x*c};};
        const via=[0,1].map(v=>Array.from({length:41},(_,i)=>v?rota(1-i/40,-15):rota(i/40,24))),em=(p,k)=>p[Math.round(clamp(k)*40)];
        const some=p=>{foeAt(f,p.x,p.y,toward);cena(f,'sink',.99);f.e.hide=true;};
        const cues=[cue(0,()=>{scene(w,b,f,'fornalha_rastro',X,{stop,via,element:'fire'});sfx(w,'emberSink');}),cue(X.sink,()=>sfx(w,'emberRun')),cue(X.near,()=>sfx(w,'emberRise')),cue(X.hit[0]-.05,()=>sfx(w,'emberBite')),cue(X.tail,()=>sfx(w,'emberTail')),cue(X.dive,()=>sfx(w,'emberSink')),cue(X.home,()=>sfx(w,'emberRise'))];
        return{end:X.end,strikes:blocks(f,'rastro'),cues,pose(w,t){
          if(t<X.sink){foeAt(f,home.x,home.y,casa);return cena(f,'sink',t/X.sink);}
          if(t<X.near)return some(em(via[0],smooth(span(t,X.sink,X.near))));
          if(t<X.dive){foeAt(f,stop.x,stop.y,toward);
            if(t<X.up)return cena(f,'sink',1-span(t,X.near,X.up));
            if(t<X.hit[0]-.08)return cena(f,'raise',span(t,X.up,X.hit[0]-.1));
            if(t<X.tail)return cena(f,'strike',span(t,X.hit[0]-.08,X.tail));
            return cena(f,'tail',span(t,X.tail-.06,X.dive));}
          if(t<X.out){foeAt(f,stop.x,stop.y,toward);return cena(f,'sink',span(t,X.dive,X.out));}
          if(t<X.home)return some(em(via[1],smooth(span(t,X.out,X.home))));
          if(t<X.end-.02){foeAt(f,home.x,home.y,casa);return cena(f,'sink',1-span(t,X.home,X.end-.02));}
          idleFoe(w,b,f);
        },cam:t=>t<X.sink?{x:home.x,y:home.y,z:30,zoom:1.18,rate:5}:t<X.near?{x:lerp(f.e.x,h.x,.4),y:lerp(f.e.y,h.y,.4),z:14,zoom:1.12,rate:8}:t<X.dive+.1?{x:lerp(h.x,stop.x,.4),y:lerp(h.y,stop.y,.4),z:32,zoom:t<X.hit[0]?1.26:1.2,rate:8}:null};
      },
      // Cem Olhos: quatro olhos se soltam do corpo, rodeiam a Aurora por trás e pela frente e caem sobre ela um a um.
      olhos(w,b,f){
        const X=TIMES.olhos,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'fornalha_olhos',X,{element:'fire'});sfx(w,'eyesOpen');}),...X.rel.map(t=>cue(t,()=>sfx(w,'eyeFly'))),...X.hit.map(t=>cue(t-.16,()=>sfx(w,'eyeDart')))];
        return{end:X.end,strikes:blocks(f,'olhos'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.rel[0])return cena(f,'open',t/X.rel[0]);
          if(t<X.hit[3]+.1)return cena(f,'gaze',(t*1.25)%1);
          if(t<X.hit[3]+.4)return cena(f,'open',1-span(t,X.hit[3]+.1,X.hit[3]+.4));
          idleFoe(w,b,f);
        },cam:t=>t<X.rel[0]?{x:home.x,y:home.y,z:44,zoom:1.24,rate:4}:t<X.roda?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:32,zoom:1.08,rate:6}:t<X.hit[3]+.3?{x:h.x,y:h.y,z:28,zoom:t<X.hit[2]+.1?1.22:1.3,rate:6}:null};
      },
      // Anel de Fogo (golpe em preparo): uma cobra de chamas dá voltas na Aurora, aperta três vezes e se ergue de uma vez.
      anel(w,b,f,scale){
        const X=TIMES.anel,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'fornalha_anel',X,{element:'fire'});sfx(w,'emberBreath');}),cue(X.sopro,()=>sfx(w,'emberRun')),...X.hit.slice(0,3).map(t=>cue(t-.06,()=>sfx(w,'ringTight'))),cue(X.ergue,()=>sfx(w,'emberBreath')),cue(X.hit[3]-.05,()=>sfx(w,'emberBurst'))];
        return{end:X.end,strikes:blocks(f,'anel',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<.86)return cena(f,'release',t/.86);
          if(t<X.ergue)return cena(f,'casting',(t*1.1)%1);
          if(t<X.hit[3]-.1)return cena(f,'raise',span(t,X.ergue,X.hit[3]-.14));
          if(t<X.hit[3]+.5)return cena(f,'release',.2+.8*span(t,X.hit[3]-.1,X.hit[3]+.5));
          idleFoe(w,b,f);
        },cam:t=>t<X.sopro?{x:home.x,y:home.y,z:40,zoom:1.18,rate:6}:t<X.fecha?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:24,zoom:1.08,rate:6}:t<X.hit[3]+.6?{x:h.x,y:h.y,z:t<X.ergue?22:46,zoom:t<X.ergue?1.24:t<X.hit[3]?1.32:1.18,rate:t<X.hit[3]?4:11}:null,cine:t=>t<X.hit[3]+.4};
      },
      // Engole a Luz (golpe em preparo): bebe os lumes que a Aurora guardou, e o que bebeu volta em fogo.
      engole(w,b,f,scale){
        const X=TIMES.engole,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y),n=b.lumes,[d0,d1]=MOVES.engole.damage,[m0,m1]=MOVES.engole.lume;
        const cues=[cue(0,()=>{scene(w,b,f,'fornalha_engole',X,{element:'fire',lumes:n});sfx(w,'lightDrink');}),cue(X.lumes,()=>{b.lumes=0;b.boost=0;}),cue(X.desce,()=>sfx(w,'lightGulp')),cue(X.solta,()=>sfx(w,'emberBreath')),cue(X.hit[1]-.05,()=>sfx(w,'emberBurst'))];
        return{end:X.end,strikes:[d0+m0*n,d1+m1*n].map((damage,i)=>strike('block',X.hit[i],{foe:f,damage,scale,tome:i,heavy:!!i})),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.desce-.08)return cena(f,'maw',(t*1.6)%1);
          if(t<X.ergue)return cena(f,'gulp',span(t,X.desce-.08,X.ergue));
          if(t<X.solta)return cena(f,'raise',span(t,X.ergue,X.solta-.04));
          if(t<X.hit[1]+.5)return cena(f,'release',t<X.hit[1]?.12+.4*span(t,X.solta,X.hit[1]):.52+.48*span(t,X.hit[1],X.hit[1]+.5));
          idleFoe(w,b,f);
        },cam:t=>t<X.fecha?{x:lerp(home.x,h.x,.55),y:lerp(home.y,h.y,.55),z:34,zoom:1.08,rate:4}:t<X.solta?{x:home.x,y:home.y,z:40,zoom:1.32,rate:4}:t<X.hit[1]+.5?{x:h.x,y:h.y,z:24,zoom:1.16,rate:10}:null,cine:t=>t<X.hit[1]+.3};
      },
      // Esporeira da guarda: finca os pés, incha e cospe um esporo em arco.
      esporo(w,b,f){
        const X=TIMES.esporo,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>scene(w,b,f,'esporo',X)),cue(X.rel[0],()=>w.events.push({type:'bolt',battle:true}))];
        return{end:X.end,strikes:blocks(f,'esporo'),cues,pose(w,t){foeAt(f,home.x,home.y,toward);f.e.state=t<X.rel[0]?'telegraph':t<1.1?'recover':'idle';}};
      },
    };
    Object.assign(M,Escort.create({cue,foeAt,idleFoe,unit,blocks,cena,scene,sfx}));
    // Fecha-se em botão: dobra as asas e fica assim (hold) até florescer ou ser interrompida.
    const extra={
      /* ----- Sapo-Sineiro ----- */
      // Badalada: incha o papo e toca três vezes, a última depois de um fôlego comprido; o som vem pelo chão e levanta a água.
      badalada(w,b,f){
        const X=TIMES.badalada,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'sineiro_badalada',X,{element:'water'});sfx(w,'croak');}),cue(X.incha,()=>sfx(w,'croakLong')),...X.toca.map((t,i)=>cue(t,()=>sfx(w,i===2?'tollBig':'toll')))];
        return{end:X.end,strikes:blocks(f,'badalada'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.toca[0])return cena(f,'croak',t/X.toca[0]);
          for(const i of[0,1])if(t<X.toca[i]+.3)return cena(f,'toll',span(t,X.toca[i],X.toca[i]+.3));
            else if(i===0&&t<X.toca[1])return cena(f,'croak',.6+.4*span(t,X.toca[0]+.3,X.toca[1]));
          if(t<X.toca[2])return cena(f,'croak',span(t,X.incha,X.toca[2]-.1));
          if(t<X.toca[2]+.42)return cena(f,'toll',span(t,X.toca[2],X.toca[2]+.42));
          if(t<X.end-.16)return cena(f,'calm',span(t,X.toca[2]+.42,X.end-.16));
          idleFoe(w,b,f);
        },cam:t=>t<X.toca[0]?{x:home.x,y:home.y,z:30,zoom:1.22,rate:5}:t<X.incha?{x:lerp(home.x,h.x,.6),y:lerp(home.y,h.y,.6),z:22,zoom:1.08,rate:6}:t<X.toca[2]?{x:lerp(home.x,h.x,.32),y:lerp(home.y,h.y,.32),z:28,zoom:1.2,rate:4}:t<X.hit[2]+.4?{x:lerp(home.x,h.x,.75),y:lerp(home.y,h.y,.75),z:20,zoom:1.12,rate:9}:null};
      },
      // Língua de Corda: a corda do sino dá duas voltas na Aurora, estica e bate com o peso do sapo.
      lingua(w,b,f){
        const X=TIMES.lingua,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'sineiro_lingua',X,{element:'water'});sfx(w,'croak');}),cue(X.solta,()=>sfx(w,'ropeOut')),cue(X.hit[0]-.03,()=>sfx(w,'ropeCoil')),cue(X.puxa,()=>sfx(w,'ropePull')),cue(X.hit[1]-.02,()=>sfx(w,'toll')),cue(X.larga,()=>sfx(w,'ropeOut'))];
        return{end:X.end,strikes:blocks(f,'lingua'),cues,pose(w,t){
          const puxa=t>X.puxa&&t<X.larga?span(t,X.puxa,X.hit[1])*7:0;foeAt(f,home.x-toward.x*puxa,home.y-toward.y*puxa,toward);
          if(t<X.arma+.06)return cena(f,'back',t/(X.arma+.06));
          if(t<X.puxa)return cena(f,'lash',Math.min(.42,span(t,X.arma+.06,X.solta+.16)*.42));
          if(t<X.larga)return cena(f,'lash',.45+.1*Math.sin(t*40));
          if(t<X.end-.1)return cena(f,'lash',span(t,X.larga,X.end-.1)*.42+.57);
          idleFoe(w,b,f);
        },cam:t=>t<X.solta?{x:home.x,y:home.y,z:34,zoom:1.2,rate:6}:t<X.larga+.1?{x:lerp(h.x,home.x,.3),y:lerp(h.y,home.y,.3),z:24,zoom:t<X.puxa?1.18:1.26,rate:7}:null};
      },
      // Salto do Campanário: some no alto, a sombra cresce, cai ao lado da Aurora com a água toda e, já no chão, o sino toca.
      mergulho(w,b,f){
        const X=TIMES.mergulho,home=f.home,h=b.home,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,stop={x:h.x+s*55,y:h.y-s*55},toward=unit(h.x-stop.x,h.y-stop.y),casa=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'sineiro_mergulho',X,{stop,element:'water'});sfx(w,'crouch');}),cue(X.up,()=>sfx(w,'frogLeap')),cue(X.dive-.1,()=>sfx(w,'dive')),cue(X.hit[0]-.02,()=>sfx(w,'frogLand')),cue(X.toca,()=>sfx(w,'tollBig')),cue(X.back,()=>sfx(w,'frogLeap')),cue(X.home,()=>sfx(w,'frogStep'))];
        return{end:X.end,strikes:blocks(f,'mergulho'),cues,pose(w,t){
          if(t<X.up){foeAt(f,home.x,home.y,casa);return cena(f,'crouch',t/(X.up-.04));}
          if(t<X.dive){const k=smooth(span(t,X.up+.1,X.dive-.1));foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),casa);return cena(f,'leap',span(t,X.up,X.gone),360*entra(span(t,X.up-.05,X.gone+.1)));}
          if(t<X.hit[0]){foeAt(f,stop.x,stop.y,toward);const k=span(t,X.dive,X.hit[0]);return cena(f,'drop',k,360*(1-k));}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);if(t<X.toca-.14)return cena(f,'land',span(t,X.hit[0],X.toca-.14));if(t<X.toca)return cena(f,'croak',.4+.6*span(t,X.toca-.14,X.toca));return t<X.back-.12?cena(f,'toll',span(t,X.toca,X.back-.12)):cena(f,'crouch',span(t,X.back-.12,X.back));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),casa);return k<.62?cena(f,'leap',k/.62,arco(k,74)):cena(f,'drop',(k-.62)/.38,arco(k,74));}
          foeAt(f,home.x,home.y,casa);if(t<X.end-.02)return cena(f,'land',.4+.6*span(t,X.home,X.end));
          idleFoe(w,b,f);
        },cam:t=>t<X.up+.1?{x:home.x,y:home.y,z:26+60*span(t,X.up,X.up+.1),zoom:1.16,rate:6}:t<X.dive?{x:h.x,y:h.y,z:40,zoom:1.12,rate:5}:t<X.back?{x:lerp(h.x,stop.x,.4),y:lerp(h.y,stop.y,.4),z:20,zoom:t<X.toca?1.26:1.18,rate:11}:null};
      },
      // Dobre Fúnebre (golpe em preparo): quatro sinos de névoa rodeiam a Aurora por trás e pela frente e tocam; por fim, um grande cai sobre ela.
      dobre(w,b,f,scale){
        const X=TIMES.dobre,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'sineiro_dobre',X,{element:'water'});sfx(w,'toll');}),cue(X.desce+.1,()=>sfx(w,'ghostBells')),...X.hit.slice(0,3).map((t,i)=>cue(t-.03,()=>sfx(w,'ghostToll'+i))),cue(X.some,()=>sfx(w,'croakLong')),cue(X.cai,()=>sfx(w,'dive')),cue(X.hit[3]-.02,()=>sfx(w,'tollHuge'))];
        return{end:X.end,strikes:blocks(f,'dobre',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<.36)return cena(f,'toll',t/.36);
          if(t<X.some)return cena(f,'casting',(t*1.1)%1);
          if(t<X.hit[3]-.1)return cena(f,'croak',span(t,X.some,X.cai));
          if(t<X.hit[3]+.34)return cena(f,'toll',span(t,X.hit[3]-.1,X.hit[3]+.34));
          if(t<X.end-.1)return cena(f,'calm',span(t,X.hit[3]+.34,X.end-.1));
          idleFoe(w,b,f);
        },cam:t=>t<X.desce+.2?{x:home.x,y:home.y,z:34,zoom:1.18,rate:6}:t<X.hit[3]+.5?{x:h.x,y:h.y,z:t<X.some?26:t<X.hit[3]?44:26,zoom:t<X.some?1.2:t<X.hit[3]?1.12:1.3,rate:t<X.hit[3]?5:12}:null,cine:t=>t<X.hit[3]+.5};
      },
      // Hora Cheia (golpe em preparo): bate uma vez para cada golpe que levou enquanto esperava, até cinco.
      hora(w,b,f,scale){
        const X=TIMES.hora,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y),n=clamp(f.toques||0,1,X.hit.length),D=MOVES.hora.damage,hit=X.hit.slice(0,n),end=hit[n-1]+.95;f.toques=0;
        const cues=[cue(0,()=>{scene(w,b,f,'sineiro_hora',{...X,hit},{element:'water',n});sfx(w,'croakLong');}),...hit.map((t,i)=>cue(t-.2,()=>sfx(w,i===n-1?'tollBig':'hour'+i)))];
        return{end,strikes:hit.map((at,i)=>strike('block',at,{foe:f,damage:D[i],scale,tome:i,heavy:i===n-1&&n>2})),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<hit[0]-.22)return cena(f,'still',(t*2)%1);
          const i=hit.filter(x=>t>=x-.22).length-1,v=t-hit[i]+.22;
          if(v<.3)return cena(f,'toll',v/.3);
          if(i<n-1)return cena(f,'still',(t*2)%1);
          if(t<end-.08)return cena(f,'calm',span(t,hit[i]+.08,end-.08));
          idleFoe(w,b,f);
        },cam:t=>t<hit[0]-.24?{x:home.x,y:home.y,z:32,zoom:1.24,rate:5}:t<hit[n-1]+.4?{x:lerp(h.x,home.x,.22),y:lerp(h.y,home.y,.22),z:24,zoom:1.12+.03*hit.filter(x=>t>=x).length,rate:6}:null,cine:t=>t<hit[n-1]+.4};
      },
      /* ----- Carneiro-Avalanche ----- */
      // Marrada: risca o chão duas vezes, corre de cabeça baixa, bate e, com ela presa nos chifres, joga a cabeça para cima.
      marrada(w,b,f){
        const X=TIMES.marrada,home=f.home,h=b.home,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,stop={x:h.x+s*43,y:h.y-s*43},toward=unit(h.x-home.x,h.y-home.y),bate=unit(h.x-stop.x,h.y-stop.y),volta=unit(home.x-stop.x,home.y-stop.y);
        const cues=[cue(0,()=>{scene(w,b,f,'carneiro_marrada',X,{element:'water',stop});sfx(w,'bleat');}),cue(.16,()=>sfx(w,'hoofPaw')),cue(.46,()=>sfx(w,'hoofPaw')),cue(X.go,()=>sfx(w,'hoofRun')),cue(X.hit[0]-.03,()=>sfx(w,'ramHit')),cue(X.hit[1]-.05,()=>sfx(w,'ramToss')),cue(X.back,()=>sfx(w,'hoofRun'))];
        return{end:X.end,strikes:blocks(f,'marrada'),cues,pose(w,t){
          if(t<X.go){const r=smooth(span(t,.1,X.go))*9;foeAt(f,home.x-toward.x*r,home.y-toward.y*r,toward);return cena(f,'paw',(t/(X.go/2))%1);}
          if(t<X.hit[0]-.04){const u=span(t,X.go,X.hit[0]-.04),k=lerp(entra(u),u,.45);foeAt(f,lerp(home.x-toward.x*9,stop.x,k),lerp(home.y-toward.y*9,stop.y,k),toward);return cena(f,'run',(t*4.2)%1);}
          if(t<X.back){const a=span(t,X.hit[0]-.04,X.hit[0]+.03),z=span(t,X.ergue,X.hit[1]),r=7*a*(1-span(t,X.hit[1]+.1,X.back));foeAt(f,stop.x+bate.x*r,stop.y+bate.y*r,bate);
            if(t<X.ergue)return cena(f,'butt',a*.6+.39*span(t,X.hit[0]+.03,X.ergue));
            return cena(f,'toss',t<X.hit[1]?z*.45:.45+.54*span(t,X.hit[1],X.back));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),volta);return cena(f,'run',(t*2.8)%1);}
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:28,zoom:1.24,rate:5}:t<X.hit[0]-.1?{x:lerp(f.e.x,h.x,.4),y:lerp(f.e.y,h.y,.4),z:24,zoom:1.1,rate:8}:t<X.back?{x:lerp(h.x,stop.x,.4),y:lerp(h.y,stop.y,.4),z:t<X.ergue?22:34,zoom:1.24,rate:11}:null};
      },
      // Cascos de Gelo: empina e pisa três vezes; de cada pisada sai uma fileira de gelo que corre pelo chão até a Aurora.
      cascos(w,b,f){
        const X=TIMES.cascos,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'carneiro_cascos',X,{element:'water'});sfx(w,'bleat');}),...X.toca.map((t,i)=>cue(t-.02,()=>sfx(w,i===2?'hoofStompBig':'hoofStomp'))),...X.toca.map(t=>cue(t+.05,()=>sfx(w,'iceRun'))),...X.hit.map((t,i)=>cue(t-.03,()=>sfx(w,i===2?'iceBig':'iceUp')))];
        return{end:X.end,strikes:blocks(f,'cascos'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          let i=X.toca.findIndex(a=>t<a+(a===X.toca[2]?.6:.2));if(i<0){if(t<X.end-.05)return cena(f,'stomp',.99);return idleFoe(w,b,f);}
          const a=X.toca[i],de=i?X.toca[i-1]+.2:0,D=[.05,.05,.1][i];
          if(t<a-D)return cena(f,'rear',Math.min(.99,span(t,de,a-D)*1.25),arco(span(t,de+.1,a+.04),i===2?12:7));
          return cena(f,'stomp',span(t,a-D,a+(i===2?.6:.2)));
        },cam:t=>t<X.toca[0]?{x:home.x,y:home.y,z:32,zoom:1.18,rate:5}:t<X.toca[1]+.34?{x:lerp(home.x,h.x,.62),y:lerp(home.y,h.y,.62),z:20,zoom:1.08,rate:7}:t<X.toca[2]?{x:lerp(home.x,h.x,.3),y:lerp(home.y,h.y,.3),z:30,zoom:1.18,rate:5}:t<X.hit[2]+.45?{x:lerp(home.x,h.x,.86),y:lerp(home.y,h.y,.86),z:22,zoom:1.18,rate:10}:null};
      },
      // Chuva de Sincelos: sacode a lã, os sincelos sobem todos juntos, somem no alto e voltam de ponta.
      lascas(w,b,f){
        const X=TIMES.lascas,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'carneiro_lascas',X,{element:'water'});sfx(w,'woolShake');}),cue(X.solta-.03,()=>sfx(w,'iciclesUp')),...X.hit.map((t,i)=>cue(t-.05,()=>sfx(w,i===3?'icicleBig':'icicleHit')))];
        return{end:X.end,strikes:blocks(f,'lascas'),cues,pose(w,t){
          const treme=t<X.solta?Math.sin(t*64)*1.3*span(t,.06,.4):0;foeAt(f,home.x+treme,home.y-treme,toward);
          if(t<X.solta)return cena(f,'shake',(t*3.2)%1);
          if(t<X.solta+.3)return cena(f,'shake',.5+.49*span(t,X.solta,X.solta+.3));
          if(t<X.hit[3]-.3)return cena(f,'cast',.9);
          if(t<X.hit[3]+.2)return cena(f,'stomp',span(t,X.hit[3]-.3,X.hit[3]+.2));
          idleFoe(w,b,f);
        },cam:t=>t<X.solta+.12?{x:home.x,y:home.y,z:30+46*span(t,X.solta,X.solta+.12),zoom:1.2,rate:6}:t<X.hit[3]+.45?{x:h.x,y:h.y,z:t<X.hit[0]-.2?52:30,zoom:t<X.hit[0]-.2?1.1:1.2,rate:7}:null};
      },
      // Avalanche (golpe em preparo): o berro solta a neve da encosta; ela atravessa a praça, cobre a Aurora e, por fim, o monte estoura.
      avalanche(w,b,f,scale){
        const X=TIMES.avalanche,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'carneiro_avalanche',X,{element:'water'});sfx(w,'bleatHuge');}),cue(X.urra+.2,()=>sfx(w,'avalanche')),...X.hit.slice(0,3).map(t=>cue(t-.03,()=>sfx(w,'snowHit'))),cue(X.cobre,()=>sfx(w,'snowHush')),cue(X.hit[3]-.34,()=>sfx(w,'iceRun')),cue(X.hit[3]-.02,()=>sfx(w,'snowBurst'))];
        return{end:X.end,strikes:blocks(f,'avalanche',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.hit[2])return cena(f,'casting',(t*1.3)%1);
          if(t<X.hit[3]-.12)return cena(f,'rear',Math.min(.99,span(t,X.hit[2]+.3,X.hit[3]-.3)));
          if(t<X.hit[3]+.42)return cena(f,'stomp',span(t,X.hit[3]-.12,X.hit[3]+.42));
          idleFoe(w,b,f);
        },cam:t=>t<X.urra+.3?{x:home.x,y:home.y,z:40,zoom:1.22,rate:6}:t<X.cobre?{x:lerp(h.x,home.x,.28),y:lerp(h.y,home.y,.28),z:30,zoom:1.02,rate:7}:t<X.hit[3]+.5?{x:h.x,y:h.y,z:t<X.hit[3]?16:28,zoom:t<X.hit[3]?1.3:1.16,rate:t<X.hit[3]?3:13}:null,cine:t=>t<X.hit[3]+.5};
      },
      // Bola de Neve (golpe em preparo): rola em curva, bate, recua pelo mesmo rastro, toma embalo e volta em linha reta. neve: camadas que os golpes de gelo puseram.
      bola(w,b,f,scale){
        const X=TIMES.bola,home=f.home,h=b.home,n=clamp(f.neve||0,0,3),[c0,c1]=MOVES.bola.cresce,[d0,d1]=MOVES.bola.damage,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,toward=unit(h.x-home.x,h.y-home.y),r=33+n*2,stop={x:h.x+s*r,y:h.y-s*r};f.neve=0;
        const lado=-1,curva=k=>{const c=Math.sin(Math.PI*k)*62;return{x:lerp(home.x,stop.x,k)+lado*c*.7,y:lerp(home.y,stop.y,k)+lado*c*.7};},longe=curva(.34),gira=v=>((v%1)+1)%1;
        const cues=[cue(0,()=>{scene(w,b,f,'carneiro_bola',X,{element:'water',stop,longe,n,curva:[...Array(25)].map((_,i)=>curva(i/24))});sfx(w,'ballSpin');}),cue(X.go,()=>sfx(w,'ballRoll')),cue(X.hit[0]-.03,()=>sfx(w,'ballHit')),cue(X.recua,()=>sfx(w,'ballRoll')),cue(X.hit[1]-.03,()=>sfx(w,'ballHitBig')),cue(X.home,()=>sfx(w,'snowBreak'))];
        return{end:X.end,strikes:[strike('block',X.hit[0],{foe:f,damage:d0+n*c0,scale}),strike('block',X.hit[1],{foe:f,damage:d1+n*c1,scale,heavy:true})],cues,pose(w,t){
          f.e.neve=n;
          if(t<X.go){foeAt(f,home.x,home.y,toward);return cena(f,'ball',gira(t*t*5),Math.abs(Math.sin(t*22))*2);}
          if(t<X.hit[0]){const u=span(t,X.go,X.hit[0]),p=curva(lerp(entra(u),u,.35));foeAt(f,p.x,p.y,toward);return cena(f,'ball',gira(u*2.4));}
          if(t<X.recua){const u=span(t,X.hit[0],X.recua),k=sai(u);foeAt(f,lerp(stop.x,longe.x,k),lerp(stop.y,longe.y,k),toward);return cena(f,'ball',gira(-u*1.6),arco(u*1.7,26)*(u<.59));}
          if(t<X.hit[1]){const u=span(t,X.recua,X.hit[1]),k=entra(u);foeAt(f,lerp(longe.x,stop.x,k),lerp(longe.y,stop.y,k),toward);return cena(f,'ball',gira(-.6+k*3));}
          if(t<X.home){const u=span(t,X.hit[1],X.home);foeAt(f,lerp(stop.x,home.x,u),lerp(stop.y,home.y,u),toward);return cena(f,'ball',gira(-u*1.8),u<.7?arco(u/.7,64):arco((u-.7)/.3,14));}
          f.e.neve=0;foeAt(f,home.x,home.y,toward);if(t<X.end-.04)return cena(f,'open',span(t,X.home,X.end-.04));
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:28,zoom:1.2,rate:6}:t<X.hit[0]-.08?{x:lerp(f.e.x,h.x,.5),y:lerp(f.e.y,h.y,.5),z:20,zoom:1.08,rate:8}:t<X.recua+.1?{x:lerp(h.x,f.e.x,.4),y:lerp(h.y,f.e.y,.4),z:26,zoom:1.12,rate:7}:t<X.hit[1]+.35?{x:h.x,y:h.y,z:24,zoom:1.24,rate:9}:null,cine:t=>t<X.hit[1]+.4};
      },
      /* ----- Aranha-Cristal ----- */
      // Agulhada: corre na ponta das patas, espeta duas vezes, ergue as duas da frente juntas e crava.
      agulhada(w,b,f){
        const X=TIMES.agulhada,home=f.home,h=b.home,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,stop={x:h.x+s*40,y:h.y-s*40},toward=unit(h.x-home.x,h.y-home.y),bate=unit(h.x-stop.x,h.y-stop.y);
        const cues=[cue(0,()=>{scene(w,b,f,'aranha_agulhada',X,{stop});sfx(w,'spiderHiss');}),cue(X.go,()=>sfx(w,'spiderRun')),...X.hit.map((t,i)=>cue(t-.05,()=>sfx(w,i===2?'glassStabBig':'glassStab'))),cue(X.back,()=>sfx(w,'spiderRun'))];
        return{end:X.end,strikes:blocks(f,'agulhada'),cues,pose(w,t){
          if(t<X.go){foeAt(f,home.x-toward.x*6*smooth(t/X.go),home.y-toward.y*6*smooth(t/X.go),toward);return cena(f,'raise',t/X.go*.7);}
          const chega=X.hit[0]-.2;
          if(t<chega){const k=smooth(span(t,X.go,chega));foeAt(f,lerp(home.x-toward.x*6,stop.x,k),lerp(home.y-toward.y*6,stop.y,k),toward);return cena(f,'run',(t*4.4)%1);}
          if(t<X.back){const r=5*[0,1,2].reduce((v,i)=>Math.max(v,arco(span(t,X.hit[i]-.05,X.hit[i]+.2),1)),0);foeAt(f,stop.x+bate.x*r,stop.y+bate.y*r,bate);
            if(t<X.hit[1]-.12)return cena(f,'stab',span(t,X.hit[0]-.16,X.hit[0]+.12));
            if(t<X.ergue)return cena(f,'stab',span(t,X.hit[1]-.12,X.hit[1]+.14));
            if(t<X.hit[2]-.08)return cena(f,'raise',span(t,X.ergue,X.hit[2]-.16));
            return cena(f,'both',span(t,X.hit[2]-.08,X.back));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);return cena(f,'run',1-(t*3.4)%1);}
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:30,zoom:1.2,rate:5}:t<X.hit[0]-.25?{x:lerp(f.e.x,h.x,.4),y:lerp(f.e.y,h.y,.4),z:24,zoom:1.1,rate:8}:t<X.back?{x:lerp(h.x,stop.x,.4),y:lerp(h.y,stop.y,.4),z:t<X.ergue?24:34,zoom:t<X.ergue?1.2:1.26,rate:9}:null};
      },
      // Fio de Vidro: vira a boca do geodo, laça a Aurora de longe e manda a luz do lampião pelo fio.
      fio(w,b,f){
        const X=TIMES.fio,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'aranha_fio',X,{});sfx(w,'glassGather');}),cue(X.lanca,()=>sfx(w,'threadShot')),cue(X.pega,()=>sfx(w,'threadWrap')),cue(X.hit[0]-.04,()=>sfx(w,'threadPulse')),cue(X.hit[1]-.34,()=>sfx(w,'threadRise')),cue(X.hit[1]-.03,()=>sfx(w,'threadBurst'))];
        return{end:X.end,strikes:blocks(f,'fio'),cues,pose(w,t){
          const puxa=t>X.pega?2.5*Math.sin(Math.min(1,(t-X.pega)*5)*Math.PI/2)*(1-span(t,X.solta,X.solta+.2)):0;foeAt(f,home.x-toward.x*puxa,home.y-toward.y*puxa,toward);
          if(t<X.lanca)return cena(f,'spin',span(t,X.tece,X.lanca-.1));
          if(t<X.solta+.1)return cena(f,'spin',.999);
          if(t<X.end-.05)return cena(f,'spin',1-span(t,X.solta+.1,X.end-.05));
          idleFoe(w,b,f);
        },cam:t=>t<X.lanca?{x:home.x,y:home.y,z:40,zoom:1.24,rate:5}:t<X.pega?{x:lerp(home.x,h.x,.5),y:lerp(home.y,h.y,.5),z:30,zoom:1.04,rate:8}:t<X.hit[1]+.4?{x:lerp(home.x,h.x,.86),y:lerp(home.y,h.y,.86),z:26,zoom:1.2,rate:t<X.hit[1]?5:12}:null};
      },
      // Descida: encolhe as patas, some pelo fio, a sombra procura a Aurora, ela cai ao lado e ainda varre com as patas da frente.
      descida(w,b,f){
        const X=TIMES.descida,home=f.home,h=b.home,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,stop={x:h.x+s*33,y:h.y-s*33},toward=unit(h.x-home.x,h.y-home.y),bate=unit(h.x-stop.x,h.y-stop.y),ALTO=340;
        const cues=[cue(0,()=>{scene(w,b,f,'aranha_descida',X,{stop});sfx(w,'spiderHiss');}),cue(X.sobe,()=>sfx(w,'threadClimb')),cue(X.sombra+.2,()=>sfx(w,'glassTick')),cue(X.cai,()=>sfx(w,'threadDrop')),cue(X.hit[0]-.03,()=>sfx(w,'spiderLand')),cue(X.hit[1]-.06,()=>sfx(w,'glassStabBig')),cue(X.back,()=>sfx(w,'spiderRun'))];
        return{end:X.end,strikes:blocks(f,'descida'),cues,pose(w,t){
          if(t<X.sobe){foeAt(f,home.x,home.y,toward);return cena(f,'curl',t/X.sobe);}
          if(t<X.some){foeAt(f,home.x,home.y,toward);return cena(f,'hang',(t*1.6)%1,ALTO*entra(span(t,X.sobe,X.some)));}
          if(t<X.cai){foeAt(f,stop.x,stop.y,bate);f.e.state='cena';f.e.clip=['hang',0];f.e.lift=ALTO;f.e.hide=true;return;}
          if(t<X.hit[0]){foeAt(f,stop.x,stop.y,bate);return cena(f,'hang',.3,ALTO*(1-entra(span(t,X.cai,X.hit[0]))));}
          if(t<X.back){foeAt(f,stop.x,stop.y,bate);if(t<X.hit[0]+.2)return cena(f,'shut',.55*(1-span(t,X.hit[0],X.hit[0]+.2)));return t<X.hit[1]-.08?cena(f,'raise',span(t,X.hit[0]+.2,X.hit[1]-.14)):cena(f,'both',span(t,X.hit[1]-.08,X.back));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);return cena(f,'run',1-(t*3.4)%1);}
          idleFoe(w,b,f);
        },cam:t=>t<X.sobe?{x:home.x,y:home.y,z:30,zoom:1.2,rate:5}:t<X.some?{x:home.x,y:home.y,z:30+80*span(t,X.sobe,X.some),zoom:1.12,rate:6}:t<X.cai?{x:h.x,y:h.y,z:44,zoom:1.12,rate:4}:t<X.back?{x:lerp(h.x,stop.x,.35),y:lerp(h.y,stop.y,.35),z:24,zoom:1.26,rate:12}:null};
      },
      // Teia Fechada (golpe em preparo): a teia se abre no chão, três fios estalam, a borda sobe e o casulo estoura.
      teia(w,b,f,scale){
        const X=TIMES.teia,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'aranha_teia',X,{});sfx(w,'webCast');}),...X.hit.slice(0,3).map(t=>cue(t-.03,()=>sfx(w,'webSnap'))),cue(X.fecha,()=>sfx(w,'webClose')),cue(X.hit[3]-.03,()=>sfx(w,'webBurst'))];
        return{end:X.end,strikes:blocks(f,'teia',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.fecha)return cena(f,'weave',(t*1.9)%1);
          if(t<X.hit[3]-.1)return cena(f,'raise',span(t,X.fecha,X.hit[3]-.3));
          if(t<X.hit[3]+.4)return cena(f,'both',span(t,X.hit[3]-.1,X.hit[3]+.4));
          idleFoe(w,b,f);
        },cam:t=>t<X.tece?{x:home.x,y:home.y,z:38,zoom:1.22,rate:6}:t<X.fecha?{x:lerp(h.x,home.x,.1),y:lerp(h.y,home.y,.1),z:22,zoom:1.12,rate:6}:t<X.hit[3]+.5?{x:h.x,y:h.y,z:28,zoom:t<X.hit[3]?1.3:1.16,rate:t<X.hit[3]?3:13}:null,cine:t=>t<X.hit[3]+.5};
      },
      // Geodo (golpe em preparo): fechada, o cristal guarda a cor do último golpe; ao abrir, devolve lascas dessa cor.
      geodo(w,b,f,scale){
        const X=TIMES.geodo,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y),tom=f.tom;
        const cues=[cue(0,()=>{scene(w,b,f,'aranha_geodo',X,{tom});sfx(w,'glassGather');}),cue(X.abre,()=>sfx(w,'geodeOpen')),...X.hit.map((t,i)=>cue(t-.04,()=>sfx(w,i===3?'glassStabBig':'glassStab')))];
        return{end:X.end,strikes:blocks(f,'geodo',scale),cues,pose(w,t){
          const treme=t<X.abre?Math.sin(t*66)*1.4*(t/X.abre):0;foeAt(f,home.x+treme,home.y-treme,toward);
          if(t<X.abre)return cena(f,'shut',.999);
          if(t<X.abre+.34)return cena(f,'shut',1-span(t,X.abre,X.abre+.34));
          if(t<X.hit[3]-.2)return cena(f,'weave',(t*1.6)%1);
          if(t<X.hit[3]+.3)return cena(f,'both',span(t,X.hit[3]-.1,X.hit[3]+.3));
          f.e.tom=null;idleFoe(w,b,f);
        },cam:t=>t<X.abre+.5?{x:home.x,y:home.y,z:52,zoom:1.16,rate:6}:t<X.hit[3]+.4?{x:lerp(h.x,home.x,.12),y:lerp(h.y,home.y,.12),z:30,zoom:1.16,rate:8}:null,cine:t=>t<X.hit[3]+.4};
      },
      // Três golpes com o badalo arrancado: varre, volta varrendo pelo outro lado e desce com o peso todo.
      martelo(w,b,f){
        const X=TIMES.martelo,home=f.home,h=b.home,s=(home.x-home.y)-(h.x-h.y)<0?-1:1,stop={x:h.x+s*35,y:h.y-s*35},toward=unit(h.x-home.x,h.y-home.y),bate=unit(h.x-stop.x,h.y-stop.y);
        const cues=[cue(0,()=>{scene(w,b,f,'monge_martelo',X,{stop});sfx(w,'monkHum');}),cue(X.go,()=>sfx(w,'monkSteps')),cue(X.hit[0]-.12,()=>sfx(w,'clapperSwing')),cue(X.hit[1]-.12,()=>sfx(w,'clapperSwing')),cue(X.hit[2]-.03,()=>sfx(w,'clapperSlam')),cue(X.back,()=>sfx(w,'monkSteps'))];
        return{end:X.end,strikes:blocks(f,'martelo'),cues,pose(w,t){
          if(t<X.go){const k=smooth(t/X.go);foeAt(f,home.x-toward.x*7*k,home.y-toward.y*7*k,toward);return cena(f,'arma',t/X.go*.8);}
          const chega=X.hit[0]-.24;
          if(t<chega){const k=smooth(span(t,X.go,chega));foeAt(f,lerp(home.x-toward.x*7,stop.x,k),lerp(home.y-toward.y*7,stop.y,k),toward);return cena(f,'walk',(t*2.6)%1,arco((k*2)%1,5));}
          if(t<X.back){const r=6*[0,1,2].reduce((v,i)=>Math.max(v,arco(span(t,X.hit[i]-.06,X.hit[i]+.22),1)),0);foeAt(f,stop.x+bate.x*r,stop.y+bate.y*r,bate);
            if(t<X.vira)return cena(f,'varre',span(t,chega,X.hit[0]+.14));
            if(t<X.ergue)return cena(f,'varre',1-span(t,X.vira+.06,X.hit[1]+.12)*.9);
            if(t<X.hit[2]-.12)return cena(f,'ergue',span(t,X.ergue,X.hit[2]-.16),2*span(t,X.ergue,X.hit[2]-.16));
            return cena(f,'bate',span(t,X.hit[2]-.12,X.back)**.8);}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);return cena(f,'walk',1-(t*2.2)%1);}
          idleFoe(w,b,f);
        },cam:t=>t<X.go?{x:home.x,y:home.y,z:34,zoom:1.2,rate:5}:t<X.hit[0]-.25?{x:lerp(f.e.x,h.x,.4),y:lerp(f.e.y,h.y,.4),z:26,zoom:1.1,rate:8}:t<X.back?{x:lerp(h.x,stop.x,.4),y:lerp(h.y,stop.y,.4),z:t<X.ergue?26:38,zoom:t<X.ergue?1.2:1.28,rate:9}:null};
      },
      // Uma corda desce do escuro; ele a puxa três vezes, e três sinos respondem por cima da Aurora.
      corda(w,b,f){
        const X=TIMES.corda,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'monge_corda',X,{});sfx(w,'ropeGrab');}),...X.puxa.map(t=>cue(t-.06,()=>sfx(w,'ropePull'))),...X.hit.map((t,i)=>cue(t-.04,()=>sfx(w,'skyBell'+i)))];
        return{end:X.end,strikes:blocks(f,'corda'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.puxa[0]-.28)return cena(f,'pega',span(t,X.pega,X.puxa[0]-.3));
          if(t<X.solta){const i=Math.max(0,X.puxa.filter(p=>t>=p-.28).length-1);return cena(f,'puxa',span(t,X.puxa[i]-.28,(X.puxa[i+1]??X.solta+.28)-.28));}
          if(t<X.end-.05)return cena(f,'pega',1-span(t,X.solta,X.end-.05));
          idleFoe(w,b,f);
        },cam:t=>t<X.puxa[0]-.1?{x:home.x,y:home.y,z:58,zoom:1.14,rate:5}:t<X.hit[2]+.4?{x:lerp(home.x,h.x,.82),y:lerp(home.y,h.y,.82),z:46,zoom:1.12,rate:6}:null};
      },
      // Pede silêncio: o que a Aurora fez por último perde a voz, a não ser que ela se defenda no instante certo.
      voto(w,b,f){
        const X=TIMES.voto,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'monge_voto',X,{});}),cue(X.cala,()=>sfx(w,'hushSign')),cue(X.vai,()=>sfx(w,'hushGo')),cue(X.hit[0]-.03,()=>sfx(w,'hushHit'))];
        return{cala:true,end:X.end,strikes:blocks(f,'voto'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.hit[0]+.45)return cena(f,'cala',span(t,X.cala*.4,X.vai)*.92);
          if(t<X.end-.1)return cena(f,'cala',.92*(1-span(t,X.hit[0]+.45,X.end-.1)));
          idleFoe(w,b,f);
        },cam:t=>t<X.vai?{x:home.x,y:home.y,z:56,zoom:1.32,rate:5}:t<X.hit[0]+.5?{x:h.x,y:h.y,z:26,zoom:1.26,rate:6}:null};
      },
      // Dobre Mudo (golpe em preparo): um sino enorme cai por cima dela e toca com ela dentro; o último golpe o parte.
      dobreMudo(w,b,f,scale){
        const X=TIMES.dobreMudo,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'monge_dobre',X,{});sfx(w,'monkHum');}),cue(X.cai-.4,()=>sfx(w,'giantFall')),cue(X.hit[0]-.03,()=>sfx(w,'giantLand')),cue(X.hit[1]-.03,()=>sfx(w,'giantRing')),cue(X.hit[2]-.03,()=>sfx(w,'giantRing')),cue(X.bate,()=>sfx(w,'clapperSwing')),cue(X.hit[3]-.03,()=>sfx(w,'giantBreak'))];
        return{end:X.end,strikes:blocks(f,'dobreMudo',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.cai)return cena(f,'abre',span(t,X.abre,X.cai-.1));
          if(t<X.hit[2]+.3)return cena(f,'casting',(t*1.3)%1);
          if(t<X.hit[3]-.14)return cena(f,'ergue',span(t,X.hit[2]+.3,X.hit[3]-.2));
          if(t<X.hit[3]+.5)return cena(f,'bate',span(t,X.hit[3]-.14,X.hit[3]+.5)**.8);
          idleFoe(w,b,f);
        },cam:t=>t<X.abre+.4?{x:home.x,y:home.y,z:54,zoom:1.2,rate:6}:t<X.hit[3]+.5?{x:lerp(h.x,home.x,.08),y:lerp(h.y,home.y,.08),z:36,zoom:t<X.hit[2]+.2?1.2:t<X.hit[3]?1.32:1.14,rate:t<X.hit[3]?4:13}:null,cine:t=>t<X.hit[3]+.5};
      },
      // Grande Silêncio (golpe em preparo): enquanto ele reza, cada comando usado perde a voz. No fim, o som todo volta de uma vez.
      silencio(w,b,f,scale){
        const X=TIMES.silencio,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>{scene(w,b,f,'monge_silencio',X,{});sfx(w,'silenceFall');}),...X.hit.slice(0,3).map(t=>cue(t-.03,()=>sfx(w,'silencePulse'))),cue(X.junta,()=>sfx(w,'silenceGather')),cue(X.hit[3]-.03,()=>sfx(w,'silenceEnd'))];
        return{end:X.end,strikes:blocks(f,'silencio',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.apaga)return cena(f,'reza',1-.4*span(t,0,X.apaga));
          if(t<X.junta)return cena(f,'cala',.3+.62*arco(((t-X.hit[0]+.18)/.36%1+1)%1,1));
          if(t<X.hit[3]-.2)return cena(f,'reza',span(t,X.junta,X.junta+.4)*.9);
          if(t<X.hit[3]+.5)return cena(f,'abre',span(t,X.hit[3]-.2,X.hit[3]+.12));
          idleFoe(w,b,f);
        },cam:t=>t<X.apaga?{x:home.x,y:home.y,z:44,zoom:1.24,rate:6}:t<X.hit[3]+.5?{x:lerp(h.x,home.x,.12),y:lerp(h.y,home.y,.12),z:28,zoom:t<X.junta?1.18:t<X.hit[3]?1.32:1.12,rate:t<X.hit[3]?4:13}:null,cine:t=>t<X.hit[3]+.5};
      },
    };Object.assign(M,extra,Lab.create({cue,foeAt,idleFoe,unit,blocks,cena,scene,sfx,MOVES}),Regente.create({cue,foeAt,idleFoe,unit,blocks,cena,scene,sfx,efeito}));
    const PREP={...Lab.PREP,...Regente.PREP,dobreMudo:t=>t<.6?['abre',t/.6]:['casting',(t*1.1)%1],silencio:t=>t<.6?['reza',t/.6]:['still',(t*.8)%1],teia:t=>['weave',(t*1.2)%1],geodo:t=>['shut',t/.6],avalanche:t=>t<.5?['cast',t/.5]:['casting',(t*1.1)%1],bola:t=>t<.55?['tuck',t/.55]:['ball',(t*1.4)%1],dobre:t=>t<.5?['cast',t/.5]:['casting',(t*1.1)%1],hora:t=>['still',(t*.9)%1],anel:t=>t<.5?['cast',t/.5]:['casting',(t*1.1)%1],engole:t=>t<.55?['inhale',t/.55]:['maw',(t*1.1)%1],
      toco:t=>t<.7?['freeze',t/.7]:['frozen',(t*.8)%1],broto:t=>t<.7?['fold',t/.7]:['bud',(t*.8)%1],casca:t=>t<.5?['tuck',t/.5]:['shut',(t*.8)%1],
      juramento:t=>t<.6?['kneel',t/.6]:['vow',(t*1.1)%1],roseiral:t=>t<.3?['lift',t/.3]:t<.6?['plant',(t-.3)/.3]:['casting',(t*1.1)%1]};
    // Câmera de quem não traz a sua: mostra quem ataca e desliza até a Aurora na hora do golpe.
    function camera(b,f,act){
      const h=b.home,s=act.strikes,first=s[0]?.at??9,last=s.at(-1)?.at??0,z=(f.def.perch||0)+Math.min(44,f.def.height*.45);
      return t=>!s.length?(t<act.end*.8?{x:f.home.x,y:f.home.y,z,zoom:1.16,rate:5}:null):t<first-.34?{x:f.e.x,y:f.e.y,z,zoom:1.12,rate:5}:t<last+.3?{x:h.x,y:h.y,z:20,zoom:1.18,rate:7}:null;
    }
    return{has:id=>id in M,run:(id,...a)=>M[id](...a),prep:PREP,camera};
  }
  Object.assign(TIMES,Lab.TIMES,Regente.TIMES);
  const api={create,TIMES};
  root.AuroraBossMoves=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

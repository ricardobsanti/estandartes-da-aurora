/* Encenação dos golpes dos mini-chefes e da guarda deles na batalha por turnos (0.53), no mesmo molde de
 * companion-moves.js: cada golpe é uma cena, com preparo, silêncio curto, impacto e volta.
 *  - quem luta aqui usa state 'cena' com clip [nome, 0 a 1] e lift (altura do chão), lidos por ceifeira-art.js;
 *  - cam diz o ponto do chão que a câmera olha; cine, se as tarjas fecham;
 *  - os efeitos são uma "cena" de strike-fx.js presa ao relógio da ação.
 * Só lógica, sem desenho: turn-battle.js entrega as ferramentas em create(). */
(function(root){
  'use strict';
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
  };
  function create(K){
    const {strike,cue,foeAt,idleFoe,unit,MOVES,heroLabel}=K;
    const push=(b,data)=>b.fx.push({kind:'scene',clock:b.act,element:'glass',t:0,life:b.act.end+.2,...data});
    const sfx=(w,id)=>w.events.push({type:'foeCue',id});
    const blocks=(f,move,scale=1)=>MOVES[move].hits.map((at,i)=>strike('block',at,{foe:f,damage:MOVES[move].damage[i],scale,tome:MOVES[move].ranged?i:undefined,heavy:i===MOVES[move].hits.length-1&&!!(MOVES[move].heavy||MOVES[move].cast)}));
    const cena=(f,name,k,lift=0)=>{const e=f.e;e.state='cena';e.clip=[name,clamp(k,0,.999)];e.lift=lift;};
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
      // Esporeira da guarda: finca os pés, incha e cospe um esporo em arco.
      esporo(w,b,f){
        const X=TIMES.esporo,home=f.home,h=b.home,toward=unit(h.x-home.x,h.y-home.y);
        const cues=[cue(0,()=>scene(w,b,f,'esporo',X)),cue(X.rel[0],()=>w.events.push({type:'bolt',battle:true}))];
        return{end:X.end,strikes:blocks(f,'esporo'),cues,pose(w,t){foeAt(f,home.x,home.y,toward);f.e.state=t<X.rel[0]?'telegraph':t<1.1?'recover':'idle';}};
      },
    };
    // Fecha-se em botão: dobra as asas e fica assim (hold) até florescer ou ser interrompida.
    const PREP={broto:t=>t<.7?['fold',t/.7]:['bud',(t*.8)%1]};
    // Câmera de quem não traz a sua: mostra quem ataca e desliza até a Aurora na hora do golpe.
    function camera(b,f,act){
      const h=b.home,s=act.strikes,first=s[0]?.at??9,last=s.at(-1)?.at??0,z=Math.min(44,f.def.height*.45);
      return t=>!s.length?(t<act.end*.8?{x:f.home.x,y:f.home.y,z,zoom:1.16,rate:5}:null):t<first-.34?{x:f.e.x,y:f.e.y,z,zoom:1.12,rate:5}:t<last+.3?{x:h.x,y:h.y,z:20,zoom:1.18,rate:7}:null;
    }
    return{has:id=>id in M,run:(id,...a)=>M[id](...a),prep:PREP,camera};
  }
  const api={create,TIMES};
  root.AuroraBossMoves=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

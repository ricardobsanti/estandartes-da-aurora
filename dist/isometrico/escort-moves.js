/* Golpes de quem acompanha os mini-chefes (0.56): cada monstro comum tem dois, com caminho, ritmo e efeito só dele.
 *  - cascudo: anda de lado e fecha a pinça; ou se fecha no casco e rola em curva;
 *  - mariposa: sobe em espiral e mergulha; ou paira e sacode o pó das asas;
 *  - espinheiro: corre em zigue-zague pelos dois lados; ou manda uma raiz por baixo do piso;
 *  - esporeira: cospe o esporo (boss-moves.js); ou solta uma névoa que se fecha em roda;
 *  - caramujo: vira pião em volta da Aurora; ou sopra uma bolha de mosto;
 *  - ouriço: some numa toca de folhas e rompe ao lado dela; ou atira os espinhos, que caem do alto;
 *  - escudeiro: três estocadas curtas; ou salta e desce com a lança.
 *  - cincerro: repica o badalo em ondas; ou pula e cai de boca na cabeça da Aurora, como um chapéu.
 *  - fagulha: pula de um pé no outro, dá uma cabeçada, quica por cima dela e volta; ou incha e cospe brasas que quicam.
 *  - boneco: três bolas de neve, a última por cima; ou atira a própria cabeça, que bate, dá a volta e bate de novo ao retornar.
 *  - apaga-velas: apaga tudo, espreita no escuro e surge ao lado dela; ou abre o cone e sopra um fogo frio que congela o ar.
 *  - fiandeira: laça a Aurora, desliza pelo próprio fio e fecha a tesoura; ou atira três agulhas que a costuram ao chão e puxa a linha.
 *  - noviço oco: toca a sineta três vezes; ou o hábito cai vazio e se ergue às costas da Aurora.
 *  - badalo: pula em cima dela e quica; ou pula no lugar, e cada queda solta um sino do teto.
 * Só lógica: os quadros são os de monster-art.js (state 'cena') e os efeitos, os de escort-fx.js. */
(function(root){
  'use strict';
  const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
  const smooth=k=>{k=clamp(k);return k*k*(3-2*k);},entra=k=>clamp(k)**2,sai=k=>1-(1-clamp(k))**3;
  const span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z,mix=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)});
  const TIMES={
    pincada:{passo:[0,.32,.64],dur:.24,raise:.92,hit:[1.3],back:1.56,home:2.06,end:2.16},
    casco:{tuck:.34,go:.76,hit:[1.12],home:1.72,end:2.1},
    espiral:{giro:.46,dive:1.42,hit:[1.66],back:1.86,home:2.42,end:2.5},
    po:{over:.6,rel:[.66,1,1.42],hit:[1.02,1.36,1.84],back:2.12,home:2.68,end:2.76},
    zigue:{paw:.44,hit:[.94,1.62],vira:1.26,home:2.2,end:2.3},
    raiz:{dig:.4,corre:.46,sobe:1.2,hit:[1.6],end:2.24},
    nevoa:{rel:.6,fecha:1.14,hit:[1.42,1.82],end:2.4},
    piao:{tuck:.42,go:.7,hit:[1.06,1.72],home:2.36,end:2.72},
    bolha:{sopra:.3,rel:.86,hit:[2.02],end:2.6},
    toca:{dig:.3,gone:.62,near:1.36,hit:[1.6],land:1.96,dive:2.1,out:2.24,home:2.74,end:3.02},
    outono:{curl:.36,rel:.66,hit:[1.22,1.46,1.86],open:1.98,end:2.36},
    pulo:{passo:[0,.32,.64],dur:.3,arma:.96,hit:[1.26,1.7],cai:1.7,back:1.94,home:2.5,end:2.58},
    brasas:{rel:[.58,.74,.9],quica:.36,hit:[1.22,1.44,1.84],end:2.4},
    repique:{toca:[.5,.82,1.22],hit:[.8,1.12,1.6],end:2.2},
    emborca:{arma:.36,cai:1.02,hit:[1.02,1.5],toca:1.46,back:1.72,home:2.28,end:2.44},
    bolada:{rel:[.5,.86,1.36],hit:[.78,1.14,1.9],end:2.4},
    cabecada:{tira:.62,hit:[.98,1.76],roda:1.04,pega:2.08,end:2.6},
    apagao:{sopra:.3,some:.5,olhos:[.72,1.02,1.32],surge:1.56,hit:[1.8],vai:2.14,home:2.34,end:2.7},
    geada:{abre:.56,hit:[.94,1.2,1.52],fim:1.72,end:2.24},
    laco:{prende:.62,vai:.8,chega:1.22,hit:[.62,1.5],solta:1.62,back:1.78,home:2.3,end:2.4},
    costura:{rel:[.42,.66,.9],hit:[.72,.96,1.62],aperta:1.3,end:2.26},
    sineta:{toca:[.5,.86,1.32],hit:[.86,1.22,1.72],end:2.4},
    habito:{cai:.5,some:.86,surge:1.36,hit:[1.62,2],desce:2.24,volta:2.74,end:3.2},
    bigorna:{passo:[.1,.6],dur:.38,arma:1.06,hit:[1.62,2.02],tomba:2.2,back:2.6,home:3.3,end:3.5},
    carrilhao:{pula:[.3,.82,1.42],dur:.34,hit:[1,1.52,2.16],end:2.7},
    trinca:{go:.56,hit:[.98,1.2,1.68],back:1.94,home:2.48,end:2.56},
    queda:{crouch:.42,dive:1.02,hit:[1.26],back:1.62,home:2.1,end:2.2},
  };
  // Nome, dano e tipo de cada golpe; os instantes são os de TIMES.
  const MOVES={
    pincada:{name:'Pinçada de Lado',damage:[9]},casco:{name:'Casco Rolante',damage:[9]},
    espiral:{name:'Espiral e Mergulho',damage:[8]},po:{name:'Pó das Asas',ranged:true,damage:[3,3,3]},
    zigue:{name:'Zigue-Zague',damage:[4,6]},raiz:{name:'Raiz Traiçoeira',ranged:true,damage:[9]},
    nevoa:{name:'Névoa de Pólen',ranged:true,damage:[4,5]},
    piao:{name:'Pião de Casca',damage:[4,6]},bolha:{name:'Bolha de Mosto',ranged:true,damage:[10]},
    toca:{name:'Toca de Folhas',damage:[10]},outono:{name:'Rajada de Outono',ranged:true,damage:[3,3,4]},
    pulo:{name:'Pulo de Brasa',damage:[4,7]},brasas:{name:'Cuspe de Fagulhas',ranged:true,damage:[3,3,4]},
    repique:{name:'Repique',ranged:true,damage:[3,3,4]},emborca:{name:'Queda de Bronze',damage:[5,6]},
    bolada:{name:'Guerra de Neve',ranged:true,damage:[3,3,6]},cabecada:{name:'Cabeça Voadora',ranged:true,damage:[5,6]},
    apagao:{name:'Apagão',damage:[12]},geada:{name:'Fogo Frio',ranged:true,damage:[3,4,4]},
    laco:{name:'Laço e Tesoura',damage:[5,8]},costura:{name:'Costura às Pressas',ranged:true,damage:[4,4,6]},
    sineta:{name:'Sineta do Noviço',ranged:true,damage:[4,4,6]},habito:{name:'Hábito Vazio',damage:[6,8]},
    bigorna:{name:'Bigorna',damage:[7,8]},carrilhao:{name:'Carrilhão',ranged:true,damage:[4,5,6]},
    trinca:{name:'Três Estocadas',damage:[3,3,5]},queda:{name:'Queda de Lança',damage:[11]},
  };
  for(const id in MOVES)MOVES[id].hits=TIMES[id].hit;

  function create({cue,foeAt,idleFoe,unit,blocks,cena,scene:monta,sfx}){
    const scene=(w,b,f,id,X,extra)=>monta(w,b,f,id,X,{element:'wild',quem:f.e,...extra});
    // Lugares da cena: a casa do monstro, a Aurora, o ponto onde ele para e as direções entre os dois.
    function palco(b,f,longe=f.def.approach){
      const home=f.home,h=b.home,dir=unit(home.x-h.x,home.y-h.y),toward={x:-dir.x,y:-dir.y};
      return{home,h,dir,toward,lado:{x:-dir.y,y:dir.x},stop:{x:h.x+dir.x*longe,y:h.y+dir.y*longe},a0:Math.atan2(dir.y,dir.x)};
    }
    // Ao lado da Aurora na tela, na mesma altura: a pinça e a lança são desenhadas deitadas e precisam alcançá-la.
    const aoLado=(home,h,px)=>{const s=(home.x-home.y)-(h.x-h.y)<0?-1:1;return{x:h.x+s*px*.75-1.5,y:h.y-s*px*.75-1.5};};
    const anda=(f,p,face)=>{foeAt(f,p.x,p.y,face);Object.assign(f.e,{state:'walk',lift:0,hide:false});};
    const ato=(f,id,cues,pose,cam)=>({end:TIMES[id].end,strikes:blocks(f,id),cues,pose,cam});
    // Segue uma rota (função de 0 a 1) olhando para onde vai.
    const segue=(f,rota,k)=>{const p=rota(k),q=rota(Math.min(1,k+.02)),r=rota(k-.02),v=unit(q.x-r.x,q.y-r.y);foeAt(f,p.x,p.y,v);return p;};

    return{
      // Três corridinhas de caranguejo, cada uma para um lado, com paradas; então ergue a pinça e fecha.
      pincada(w,b,f){
        const X=TIMES.pincada,{home,h,toward,lado}=palco(b,f),stop=aoLado(home,h,40),pts=[home,mix(home,stop,.36),mix(home,stop,.72),stop];
        for(const [i,s]of[[1,26],[2,-24]])pts[i]={x:pts[i].x+lado.x*s,y:pts[i].y+lado.y*s};
        return ato(f,'pincada',[cue(0,()=>scene(w,b,f,'pincada',X,{stop,pts})),...X.passo.map(t=>cue(t,()=>sfx(w,'scuttle'))),cue(X.raise,()=>sfx(w,'draw')),cue(X.hit[0]-.05,()=>sfx(w,'snapclaw')),cue(X.back,()=>sfx(w,'scuttle'))],(w,t)=>{
          if(t<X.raise){const i=X.passo.filter(p=>t>=p).length-1,p=mix(pts[i],pts[i+1],smooth(span(t,X.passo[i],X.passo[i]+X.dur)));return anda(f,p,toward);}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);if(t<X.hit[0]-.06)return cena(f,'raise',span(t,X.raise,X.raise+.24));return t<X.hit[0]+.12?cena(f,'snap',span(t,X.hit[0]-.06,X.hit[0]+.02)):cena(f,'recover',span(t,X.hit[0]+.12,X.back));}
          if(t<X.home)return anda(f,mix(stop,home,smooth(span(t,X.back,X.home))),toward);
          idleFoe(w,b,f);
        });
      },
      // Fecha-se no casco, gira no lugar, rola numa curva larga, bate e volta quicando.
      casco(w,b,f){
        const X=TIMES.casco,{home,toward,lado,stop}=palco(b,f,24),ida=k=>{const p=mix(home,stop,k),c=Math.sin(Math.PI*k)*38;return{x:p.x+lado.x*c,y:p.y+lado.y*c};};
        const gira=v=>((v%1)+1)%1;
        return ato(f,'casco',[cue(0,()=>{scene(w,b,f,'casco',X,{stop});sfx(w,'shut');}),cue(X.tuck,()=>sfx(w,'rev')),cue(X.go,()=>sfx(w,'roll')),cue(X.hit[0]+.03,()=>sfx(w,'bounce')),cue(X.hit[0]+.36,()=>sfx(w,'stomp'))],(w,t)=>{
          if(t<X.tuck){foeAt(f,home.x,home.y,toward);return cena(f,'tuck',t/X.tuck);}
          if(t<X.go){foeAt(f,home.x,home.y,toward);const k=span(t,X.tuck,X.go);return cena(f,'roll',gira(k*k*3.2),Math.abs(Math.sin(k*15))*2);}
          if(t<X.hit[0]){const k=entra(span(t,X.go,X.hit[0]))*.5+span(t,X.go,X.hit[0])*.5;segue(f,ida,k);return cena(f,'roll',gira(.2+k*3));}
          if(t<X.home){const u=span(t,X.hit[0],X.home),p=mix(stop,home,u);foeAt(f,p.x,p.y,toward);return cena(f,'roll',gira(.4-u*2.2),u<.6?arco(u/.6,46):arco((u-.6)/.4,13));}
          foeAt(f,home.x,home.y,toward);if(t<X.end-.04)return cena(f,'tuck',1-span(t,X.home,X.end-.04));
          idleFoe(w,b,f);
        });
      },
      // Sobe em espiral em volta da Aurora, passando por trás e pela frente, e mergulha de asas fechadas.
      espiral(w,b,f){
        const X=TIMES.espiral,{home,h,toward,stop,a0}=palco(b,f,14),volta=k=>{const a=a0+TAU*1.5*k,r=lerp(48,24,k);return{x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r};},topo=volta(1);
        return ato(f,'espiral',[cue(0,()=>{scene(w,b,f,'espiral',X,{stop,a0});sfx(w,'glide');}),cue(X.giro,()=>sfx(w,'flutter')),cue(X.giro+.5,()=>sfx(w,'flutter')),cue(X.dive,()=>sfx(w,'dive')),cue(X.back,()=>sfx(w,'glide'))],(w,t)=>{
          const bate=v=>((t*v)%1+1)%1;
          if(t<X.giro){const u=t/X.giro,p=mix(home,volta(0),smooth(u));foeAt(f,p.x,p.y,toward);return cena(f,'flap',bate(3),10*smooth(u));}
          if(t<X.dive){const k=span(t,X.giro,X.dive);segue(f,volta,k);return t>X.dive-.22?cena(f,'tele',span(t,X.dive-.22,X.dive-.02),10+58*smooth(k)):cena(f,'flap',bate(4),10+58*smooth(k));}
          if(t<X.back){const u=entra(span(t,X.dive,X.hit[0])),p=mix(topo,stop,u);foeAt(f,p.x,p.y,toward);return cena(f,'dive',bate(4),68*(1-u)+arco(span(t,X.hit[0],X.back),8));}
          if(t<X.home){const u=span(t,X.back,X.home),p=mix(stop,home,smooth(u));foeAt(f,p.x,p.y,toward);return cena(f,'flap',bate(3),arco(u,22));}
          idleFoe(w,b,f);
        });
      },
      // Paira por cima da Aurora e bate as asas três vezes: a cada batida cai uma cortina de pó.
      po(w,b,f){
        const X=TIMES.po,{home,h,dir,toward}=palco(b,f),alto={x:h.x+dir.x*5,y:h.y+dir.y*5};
        return ato(f,'po',[cue(0,()=>{scene(w,b,f,'po',X,{stop:alto});sfx(w,'glide');}),...X.rel.map(t=>cue(t-.04,()=>sfx(w,'wingdust'))),cue(X.back,()=>sfx(w,'glide'))],(w,t)=>{
          const z=66;
          if(t<X.over){const u=smooth(t/X.over),p=mix(home,alto,u);foeAt(f,p.x,p.y,toward);return cena(f,'flap',(t*3)%1,z*u);}
          if(t<X.back){foeAt(f,alto.x+Math.sin(t*5)*2,alto.y-Math.sin(t*5)*2,toward);const i=X.rel.filter(r=>t>=r-.12).length,u=i?t-X.rel[i-1]+.12:9;return u<.34?cena(f,'flap',(u/.34)*.999,z+arco(u/.34,7)):cena(f,'flap',(t*2.2)%1,z);}
          if(t<X.home){const u=smooth(span(t,X.back,X.home)),p=mix(alto,home,u);foeAt(f,p.x,p.y,toward);return cena(f,'flap',(t*3)%1,z*(1-u));}
          idleFoe(w,b,f);
        },t=>t<X.over*.6?{x:home.x,y:home.y,z:20,zoom:1.1,rate:5}:t<X.back?{x:h.x,y:h.y,z:44,zoom:1.18,rate:6}:null);
      },
      // Raspa o piso e corre raspando a crista por um lado; derrapa lá atrás e volta pelo outro.
      zigue(w,b,f){
        const X=TIMES.zigue,{home,h,toward,lado}=palco(b,f),P=(d,l)=>({x:h.x+toward.x*d+lado.x*l,y:h.y+toward.y*d+lado.y*l});
        const pts=[home,P(-58,26),P(0,30),P(50,14),P(54,-12),P(0,-30),P(-58,-26),home],ts=[X.paw,X.paw+.3,X.hit[0],X.vira-.12,X.vira,X.hit[1],X.hit[1]+.26,X.home];
        const em=t=>{let i=0;while(i<ts.length-2&&t>=ts[i+1])i++;const k=span(t,ts[i],ts[i+1]),[a,p,q,c]=[-1,0,1,2].map(j=>pts[Math.max(0,Math.min(pts.length-1,i+j))]),g=v=>.5*(2*p[v]+(q[v]-a[v])*k+(2*a[v]-5*p[v]+4*q[v]-c[v])*k*k+(3*p[v]-a[v]-3*q[v]+c[v])*k**3);return{x:g('x'),y:g('y')};};
        return ato(f,'zigue',[cue(0,()=>{scene(w,b,f,'zigue',X,{pts});sfx(w,'paw');}),cue(X.paw,()=>sfx(w,'trot')),cue(X.hit[0]-.05,()=>sfx(w,'pierce')),cue(X.vira-.1,()=>sfx(w,'skid')),cue(X.hit[1]-.05,()=>sfx(w,'pierce'))],(w,t)=>{
          if(t<X.paw){const u=span(t,.06,X.paw);foeAt(f,home.x-toward.x*7*smooth(u),home.y-toward.y*7*smooth(u),toward);return cena(f,'windup',u);}
          if(t<X.home){const p=em(t),q=em(t+.02),r=em(t-.02),v=unit(q.x-r.x,q.y-r.y);if(X.hit.some(x=>Math.abs(t-x)<.09)){foeAt(f,p.x,p.y,v);return cena(f,'lunge',.8);}return anda(f,p,v);}
          idleFoe(w,b,f);
        });
      },
      // Finca o focinho no piso; a raiz corre por baixo, dá a volta por trás da Aurora e chicoteia dali.
      raiz(w,b,f){
        const X=TIMES.raiz,{home,toward,a0}=palco(b,f);
        return ato(f,'raiz',[cue(0,()=>{scene(w,b,f,'raiz',X,{a0});sfx(w,'paw');}),cue(X.dig-.06,()=>sfx(w,'crack')),cue(X.corre+.1,()=>sfx(w,'vines')),cue(X.sobe,()=>sfx(w,'thorn')),cue(X.hit[0]-.08,()=>sfx(w,'whip'))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          if(t<X.dig-.08)return cena(f,'windup',t/(X.dig-.08));
          if(t<X.hit[0]+.1)return cena(f,'lunge',span(t,X.dig-.08,X.dig+.02));
          if(t<X.end-.06)return cena(f,'recover',span(t,X.hit[0]+.1,X.end-.06));
          idleFoe(w,b,f);
        });
      },
      // Incha e solta uma névoa rasteira, que chega de mansinho, fecha a roda e estala duas vezes.
      nevoa(w,b,f){
        const X=TIMES.nevoa,{home,toward,a0}=palco(b,f);
        return ato(f,'nevoa',[cue(0,()=>{scene(w,b,f,'nevoa',X,{a0});sfx(w,'gulp');}),cue(X.rel,()=>sfx(w,'puff')),...X.hit.map(t=>cue(t-.03,()=>sfx(w,'puff')))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          if(t<X.rel)return cena(f,'telegraph',t/X.rel);
          if(t<X.fecha)return cena(f,'recover',span(t,X.rel,X.fecha));
          idleFoe(w,b,f);
        });
      },
      // Recolhe-se e vira pião: dá uma volta inteira em torno da Aurora, por trás e pela frente, e bate nas duas pontas.
      piao(w,b,f){
        const X=TIMES.piao,R=35,{home,h,toward,stop,a0}=palco(b,f,R),roda=k=>{const a=a0+TAU*k;return{x:h.x+Math.cos(a)*R,y:h.y+Math.sin(a)*R};},gira=v=>((v%1)+1)%1;
        return ato(f,'piao',[cue(0,()=>{scene(w,b,f,'piao',X,{stop,a0,R});sfx(w,'shut');}),cue(X.tuck,()=>sfx(w,'rev')),cue(X.go,()=>sfx(w,'spintop')),cue(X.hit[0]+.05,()=>sfx(w,'spintop')),cue(X.hit[1]+.04,()=>sfx(w,'bounce'))],(w,t)=>{
          if(t<X.tuck){foeAt(f,home.x,home.y,toward);return cena(f,'windup',t/X.tuck);}
          if(t<X.go){foeAt(f,home.x,home.y,toward);const k=span(t,X.tuck,X.go);return cena(f,'lunge',gira(k*k*2.4),3*k);}
          if(t<X.hit[0]){const k=smooth(span(t,X.go,X.hit[0])),p=mix(home,stop,k);foeAt(f,p.x,p.y,toward);return cena(f,'lunge',gira(t*5),3);}
          if(t<X.hit[1]){segue(f,roda,span(t,X.hit[0]+.03,X.hit[1]));return cena(f,'lunge',gira(t*6),3+Math.abs(Math.sin(t*13))*3);}
          if(t<X.home){const u=span(t,X.hit[1],X.home),p=mix(stop,home,sai(u));foeAt(f,p.x,p.y,toward);return cena(f,'lunge',gira(-t*lerp(4,1.4,u)),arco(u*1.6,18)*(u<.63));}
          foeAt(f,home.x,home.y,toward);if(t<X.end-.04)return cena(f,'recover',span(t,X.home,X.end-.04));
          idleFoe(w,b,f);
        });
      },
      // Sopra uma bolha de mosto que flutua devagar, balança em cima da Aurora e só então estoura.
      bolha(w,b,f){
        const X=TIMES.bolha,{home,h,toward}=palco(b,f);
        return ato(f,'bolha',[cue(0,()=>{scene(w,b,f,'bolha',X);sfx(w,'gulp');}),cue(X.sopra,()=>sfx(w,'bubble')),cue(X.hit[0]-.02,()=>sfx(w,'pop'))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          if(t<X.sopra)return cena(f,'stagger',t/X.sopra);
          if(t<X.rel+.2)return cena(f,'walk',((t-X.sopra)*1.2)%1);
          idleFoe(w,b,f);
        },t=>t<X.rel?{x:home.x,y:home.y,z:24,zoom:1.16,rate:5}:t<X.hit[0]+.3?{x:lerp(home.x,h.x,.4+.6*span(t,X.rel,X.hit[0]-.3)),y:lerp(home.y,h.y,.4+.6*span(t,X.rel,X.hit[0]-.3)),z:28,zoom:1.16,rate:5}:null);
      },
      // Some num monte de folhas, corre por baixo dele em volta da Aurora, rompe ao lado dela e volta pela toca.
      toca(w,b,f){
        const X=TIMES.toca,{home,toward,stop,a0}=palco(b,f,26);
        const some=()=>{f.e.state='cena';f.e.clip=['lunge',0];f.e.lift=0;f.e.hide=true;};
        return ato(f,'toca',[cue(0,()=>{scene(w,b,f,'toca',X,{stop,a0});sfx(w,'leaves');}),cue(X.dig,()=>sfx(w,'dig')),cue(X.gone,()=>sfx(w,'leaves')),cue(X.near-.3,()=>sfx(w,'leaves')),cue(X.hit[0]-.1,()=>sfx(w,'leafburst')),cue(X.dive,()=>sfx(w,'dig')),cue(X.home-.04,()=>sfx(w,'leafburst'))],(w,t)=>{
          if(t<X.dig){foeAt(f,home.x,home.y,toward);return cena(f,'windup',.8*t/X.dig);}
          if(t<X.gone){foeAt(f,home.x,home.y,toward);const u=span(t,X.dig,X.gone);if(u>.8)return some();return cena(f,'lunge',(u*1.4)%1,arco(u*1.25,24));}
          if(t<X.hit[0]-.1){foeAt(f,stop.x,stop.y,toward);return some();}
          if(t<X.land){foeAt(f,stop.x,stop.y,toward);return cena(f,'lunge',(t*3.4)%1,arco(span(t,X.hit[0]-.14,X.land),40));}
          if(t<X.dive){foeAt(f,stop.x,stop.y,toward);return cena(f,'recover',.3);}
          if(t<X.out){foeAt(f,stop.x,stop.y,toward);const u=span(t,X.dive,X.out);return u>.7?some():cena(f,'lunge',u,arco(u*1.3,12));}
          foeAt(f,home.x,home.y,toward);if(t<X.home)return some();
          if(t<X.end-.04){const u=span(t,X.home,X.end-.04);return cena(f,'recover',u,arco(u*1.8,12)*(u<.55));}
          idleFoe(w,b,f);
        });
      },
      // Enrola-se, treme e atira os espinhos para o alto; eles voltam girando, em três levas.
      outono(w,b,f){
        const X=TIMES.outono,{home,h,toward}=palco(b,f);
        return ato(f,'outono',[cue(0,()=>{scene(w,b,f,'outono',X);sfx(w,'leaves');}),cue(X.rel,()=>sfx(w,'quills')),...X.hit.map(t=>cue(t-.06,()=>sfx(w,'quillhit')))],(w,t)=>{
          foeAt(f,home.x+(t>X.curl&&t<X.rel?Math.sin(t*70)*1.1:0),home.y-(t>X.curl&&t<X.rel?Math.sin(t*70)*1.1:0),toward);
          if(t<X.curl)return cena(f,'windup',t/X.curl);
          if(t<X.open)return cena(f,'lunge',t<X.rel?0:((t-X.rel)*(t<X.rel+.4?2.6:.8))%1,t<X.rel?0:arco(span(t,X.rel,X.rel+.3),11));
          if(t<X.end-.04)return cena(f,'recover',span(t,X.open,X.end-.04));
          idleFoe(w,b,f);
        },t=>t<X.rel+.16?{x:home.x,y:home.y,z:22+30*span(t,X.rel,X.rel+.16),zoom:1.16,rate:6}:t<X.hit[2]+.3?{x:h.x,y:h.y,z:34,zoom:1.18,rate:6}:null);
      },
      // Três pulos em zigue-zague, a cabeçada, e o quique por cima da Aurora: cai do outro lado e bate de novo.
      pulo(w,b,f){
        const X=TIMES.pulo,{home,h,toward,lado}=palco(b,f),perto=aoLado(home,h,34),d=unit(h.x-perto.x,h.y-perto.y),la={x:h.x+d.x*30,y:h.y+d.y*30},de={x:-d.x,y:-d.y};
        const pts=[home,mix(home,perto,.36),mix(home,perto,.7),perto];for(const [i,s]of[[1,24],[2,-22]])pts[i]={x:pts[i].x+lado.x*s,y:pts[i].y+lado.y*s};
        const volta=[la,{x:h.x+lado.x*44,y:h.y+lado.y*44},mix(perto,home,.5),home];
        return ato(f,'pulo',[cue(0,()=>scene(w,b,f,'pulo',X,{pts,la,volta,element:'fire'})),...X.passo.map(t=>cue(t,()=>sfx(w,'emberHop'))),cue(X.arma,()=>sfx(w,'crouch')),cue(X.hit[0]-.04,()=>sfx(w,'emberBite')),cue(X.hit[0]+.06,()=>sfx(w,'bounce')),cue(X.cai-.03,()=>sfx(w,'emberPop')),...[0,1,2].map(i=>cue(X.back+i*.187,()=>sfx(w,'emberHop')))],(w,t)=>{
          const pula=(a,c,u,z,face)=>{const p=mix(a,c,smooth(u));foeAt(f,p.x,p.y,face);cena(f,'walk',(u+.1)%1,arco(u,z));};
          if(t<X.arma){const i=X.passo.filter(p=>t>=p).length-1;return pula(pts[i],pts[i+1],span(t,X.passo[i],X.passo[i]+X.dur),20,toward);}
          if(t<X.hit[0]-.12){foeAt(f,perto.x,perto.y,d);return cena(f,'windup',span(t,X.arma,X.hit[0]-.14));}
          if(t<X.hit[0]+.04){const u=span(t,X.hit[0]-.12,X.hit[0]);foeAt(f,perto.x+d.x*13*u,perto.y+d.y*13*u,d);return cena(f,'lunge',u);}
          if(t<X.cai){const u=span(t,X.hit[0]+.04,X.cai),a={x:perto.x+d.x*13,y:perto.y+d.y*13},p=mix(a,la,u);foeAt(f,p.x,p.y,u<.55?d:de);return cena(f,u<.7?'recover':'lunge',u<.7?.2+u*.5:(u-.7)*3,arco(u,74));}
          if(t<X.back){foeAt(f,la.x,la.y,de);return cena(f,'recover',.3+.6*span(t,X.cai,X.back));}
          if(t<X.home){const k=span(t,X.back,X.home)*3,i=Math.min(2,Math.floor(k));return pula(volta[i],volta[i+1],k-i,18,toward);}
          idleFoe(w,b,f);
        },t=>t<X.arma?{x:lerp(f.e.x,h.x,.4),y:lerp(f.e.y,h.y,.4),z:16,zoom:1.1,rate:6}:t<X.back?{x:h.x,y:h.y,z:28,zoom:1.18,rate:7}:null);
      },
      // Ergue a sineta e a toca três vezes: o som anda pelo chão.
      sineta(w,b,f){
        const X=TIMES.sineta,{home,h,toward}=palco(b,f);
        return ato(f,'sineta',[cue(0,()=>scene(w,b,f,'sineta',X)),...X.toca.map((t,i)=>cue(t,()=>sfx(w,'hollowBell'+i)))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);const i=Math.max(0,X.toca.filter(x=>t>=x-.3).length-1);
          if(t<X.toca[2]+.4)return cena(f,'ergue',i?.45+.54*span(t,X.toca[i]-.3,X.toca[i]+.12):span(t,.05,X.toca[0]+.1));
          if(t<X.end-.05)return cena(f,'ergue',1-span(t,X.toca[2]+.4,X.end-.05));
          idleFoe(w,b,f);
        },t=>t<X.toca[0]?{x:home.x,y:home.y,z:32,zoom:1.18,rate:5}:t<X.hit[2]+.25?{x:lerp(home.x,h.x,.7),y:lerp(home.y,h.y,.7),z:22,zoom:1.14,rate:6}:null);
      },
      // O hábito cai no chão, a sombra corre, e ele se ergue do outro lado da Aurora.
      habito(w,b,f){
        const X=TIMES.habito,{home,h,dir,toward}=palco(b,f),tras={x:h.x-dir.x*36,y:h.y-dir.y*36},de={x:dir.x,y:dir.y},C2=.98;
        return ato(f,'habito',[cue(0,()=>{scene(w,b,f,'habito',X,{stop:tras});sfx(w,'clothDrop');}),cue(X.some,()=>sfx(w,'clothRise')),cue(X.hit[0]-.05,()=>sfx(w,'clothHit')),cue(X.hit[1]-.05,()=>sfx(w,'clothHit')),cue(X.desce,()=>sfx(w,'clothDrop')),cue(X.volta,()=>sfx(w,'clothRise'))],(w,t)=>{
          if(t<X.cai){foeAt(f,home.x,home.y,toward);return cena(f,'desaba',t/X.cai);}
          if(t<X.some){foeAt(f,home.x,home.y,toward);cena(f,'desaba',C2);f.e.hide=true;return;}
          if(t<X.desce){foeAt(f,tras.x,tras.y,de);if(t<X.surge)return cena(f,'surge',span(t,X.some,X.surge));
            if(t<X.hit[0]-.08)return cena(f,'windup',.3+.7*span(t,X.surge,X.hit[0]-.08));if(t<X.hit[0]+.12)return cena(f,'lunge',span(t,X.hit[0]-.08,X.hit[0]+.1));
            if(t<X.hit[1]-.08)return cena(f,'windup',.4+.6*span(t,X.hit[0]+.12,X.hit[1]-.08));return t<X.hit[1]+.12?cena(f,'lunge',span(t,X.hit[1]-.08,X.hit[1]+.1)):cena(f,'recover',.2+.6*span(t,X.hit[1]+.12,X.desce));}
          if(t<X.volta-.1){foeAt(f,tras.x,tras.y,de);cena(f,'desaba',span(t,X.desce,X.volta-.14));return;}
          foeAt(f,home.x,home.y,toward);if(t<X.volta){cena(f,'desaba',C2);f.e.hide=true;return;}
          if(t<X.end-.05)return cena(f,'surge',span(t,X.volta,X.end-.05));
          idleFoe(w,b,f);
        },t=>t<X.cai?{x:home.x,y:home.y,z:26,zoom:1.16,rate:5}:t<X.desce?{x:h.x,y:h.y,z:26,zoom:1.24,rate:6}:null);
      },
      // Dois saltos de aproximação, um bem alto, e desce de boca em cima dela; quica e cai outra vez.
      bigorna(w,b,f){
        const X=TIMES.bigorna,{home,h,toward,stop,lado}=palco(b,f,20),a={x:lerp(home.x,stop.x,.34)+lado.x*14,y:lerp(home.y,stop.y,.34)+lado.y*14},c={x:lerp(home.x,stop.x,.66)-lado.x*10,y:lerp(home.y,stop.y,.66)-lado.y*10},P=[home,a,c];
        return ato(f,'bigorna',[cue(0,()=>scene(w,b,f,'bigorna',X,{stop,pts:P})),...X.passo.map(t=>cue(t+X.dur,()=>sfx(w,'bellHop'))),cue(X.arma,()=>sfx(w,'crouch')),...X.hit.map(t=>cue(t-.02,()=>sfx(w,'bellSlam'))),cue(X.back+.35,()=>sfx(w,'bellHop')),cue(X.home,()=>sfx(w,'bellHop'))],(w,t)=>{
          for(let i=0;i<2;i++)if(t<X.passo[i]+X.dur){const u=span(t,X.passo[i],X.passo[i]+X.dur),p=mix(P[i],P[i+1],u);foeAt(f,p.x,p.y,toward);return u<=0?cena(f,'agacha',.5):cena(f,'salta',u,arco(u,22));}
          if(t<X.arma+.16){foeAt(f,c.x,c.y,toward);return cena(f,'agacha',span(t,X.passo[1]+X.dur,X.arma+.16));}
          if(t<X.hit[0]){const u=span(t,X.arma+.16,X.hit[0]),p=mix(c,stop,smooth(Math.min(1,u*1.3)));foeAt(f,p.x,p.y,toward);return cena(f,'salta',u*.9,u<.6?84*sai(u/.6):84*(1-entra((u-.6)/.4)));}
          if(t<X.hit[1]){const u=span(t,X.hit[0],X.hit[1]);foeAt(f,stop.x,stop.y,toward);return cena(f,'salta',.2+u*.7,arco(u,34));}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);return t<X.tomba?cena(f,'agacha',1-span(t,X.hit[1],X.tomba)):cena(f,'tomba',.1+.3*span(t,X.tomba,X.back));}
          if(t<X.home){const v=span(t,X.back,X.home)*2,i=v<1?0:1,p=i?mix(mix(stop,home,.5),home,v-1):mix(stop,home,v*.5);foeAt(f,p.x,p.y,toward);return cena(f,'salta',v-i,arco(v-i,24));}
          foeAt(f,home.x,home.y,toward);if(t<X.end-.04)return cena(f,'agacha',1-span(t,X.home,X.end-.04));
          idleFoe(w,b,f);
        },t=>t<X.arma?{x:lerp(f.e.x,h.x,.35),y:lerp(f.e.y,h.y,.35),z:22,zoom:1.12,rate:6}:t<X.back?{x:h.x,y:h.y,z:38,zoom:1.2,rate:7}:null);
      },
      // Pula três vezes no lugar, cada vez mais alto: a cada queda, um sino pequeno se solta por cima dela.
      carrilhao(w,b,f){
        const X=TIMES.carrilhao,{home,h,toward}=palco(b,f);
        return ato(f,'carrilhao',[cue(0,()=>scene(w,b,f,'carrilhao',X)),...X.pula.map(t=>cue(t+X.dur,()=>sfx(w,'bellHop'))),...X.hit.map((t,i)=>cue(t-.03,()=>sfx(w,'skyBell'+i)))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          for(let i=0;i<3;i++){const p=X.pula[i];if(t<p)return cena(f,'agacha',i?.4+.6*span(t,X.pula[i-1]+X.dur,p):t/p);if(t<p+X.dur){const u=span(t,p,p+X.dur);return cena(f,'salta',u,arco(u,18+i*10));}}
          if(t<X.end-.05)return cena(f,'agacha',1-span(t,X.pula[2]+X.dur,X.end-.05));
          idleFoe(w,b,f);
        },t=>t<X.pula[1]?{x:home.x,y:home.y,z:26,zoom:1.14,rate:5}:t<X.hit[2]+.3?{x:lerp(home.x,h.x,.75),y:lerp(home.y,h.y,.75),z:30,zoom:1.14,rate:6}:null);
      },
      // Sacode o badalo três vezes: cada toque solta uma onda pequena, a última mais aberta.
      repique(w,b,f){
        const X=TIMES.repique,{home,h,toward}=palco(b,f);
        return ato(f,'repique',[cue(0,()=>scene(w,b,f,'repique',X,{element:'water'})),...X.toca.map((t,i)=>cue(t,()=>sfx(w,'ding'+i)))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          if(t<X.toca[0])return cena(f,'windup',t/X.toca[0]);
          const i=X.toca.filter(x=>t>=x).length-1;if(t<X.toca[2]+.4)return cena(f,'toca',Math.min(.99,(t-X.toca[i])/.34),arco((t-X.toca[i])/.2,5));
          if(t<X.end-.06)return cena(f,'recover',span(t,X.toca[2]+.4,X.end-.06));
          idleFoe(w,b,f);
        },t=>t<X.toca[0]?{x:home.x,y:home.y,z:24,zoom:1.18,rate:5}:t<X.hit[2]+.25?{x:lerp(home.x,h.x,.7),y:lerp(home.y,h.y,.7),z:20,zoom:1.14,rate:6}:null);
      },
      // Pula bem alto, vira a boca para baixo e cai de chapéu na cabeça da Aurora; então o badalo toca lá dentro.
      emborca(w,b,f){
        const X=TIMES.emborca,{home,h,dir,toward}=palco(b,f),TOPO=27,cima={x:h.x+1.2,y:h.y+1.2},fim={x:h.x+dir.x*36,y:h.y+dir.y*36};
        return ato(f,'emborca',[cue(0,()=>{scene(w,b,f,'emborca',X,{element:'water',topo:TOPO});sfx(w,'crouch');}),cue(X.arma,()=>sfx(w,'bounce')),cue(X.cai-.02,()=>sfx(w,'bonk')),cue(X.toca,()=>sfx(w,'ding2')),cue(X.back,()=>sfx(w,'bounce')),cue(X.home,()=>sfx(w,'ding0'))],(w,t)=>{
          if(t<X.arma){foeAt(f,home.x,home.y,toward);return cena(f,'windup',t/X.arma);}
          if(t<X.cai){const u=span(t,X.arma,X.cai),p=mix(home,cima,smooth(Math.min(1,u*1.25)));foeAt(f,p.x,p.y,toward);return cena(f,u<.5?'lunge':'fecha',u<.5?u*2:(u-.5)*2*.7,u<.62?96*sai(u/.62):lerp(96,TOPO,entra((u-.62)/.38)));}
          if(t<X.back){const v=t-X.cai,z=t-X.toca;foeAt(f,cima.x,cima.y,toward);return cena(f,'fecha',.72+.27*Math.abs(Math.sin(t*22)),TOPO+(v<.16?5*Math.sin(v/.16*Math.PI):z>0&&z<.2?3*Math.sin(z/.2*Math.PI):0));}
          if(t<X.home){const u=span(t,X.back,X.home),k=u<.5?u*2:(u-.5)*2,p=u<.5?mix(cima,fim,k):mix(fim,home,k);foeAt(f,p.x,p.y,toward);return cena(f,'recover',u<.5?k*.5:.5+k*.49,u<.5?lerp(TOPO,0,k)+arco(k,22):arco(k,26));}
          foeAt(f,home.x,home.y,toward);if(t<X.end-.02)return cena(f,'recover',.9);
          idleFoe(w,b,f);
        },t=>t<X.arma?{x:home.x,y:home.y,z:26,zoom:1.16,rate:5}:t<X.back?{x:h.x,y:h.y,z:36,zoom:1.24,rate:7}:null);
      },
      // Enche as bochechas até quase rachar e cospe três brasas: cada uma quica no chão antes de chegar.
      brasas(w,b,f){
        const X=TIMES.brasas,{home,h,toward}=palco(b,f);
        return ato(f,'brasas',[cue(0,()=>{scene(w,b,f,'brasas',X,{element:'fire'});sfx(w,'puff');}),...X.rel.map(t=>cue(t,()=>sfx(w,'emberSpit'))),...X.rel.map(t=>cue(t+X.quica,()=>sfx(w,'emberHop'))),...X.hit.map(t=>cue(t-.03,()=>sfx(w,'emberPop')))],(w,t)=>{
          const k=span(t,.3,X.rel[0]),treme=t<X.rel[0]?Math.sin(t*66)*1.4*k:0;foeAt(f,home.x+treme,home.y-treme,toward);
          if(t<X.rel[0]-.02)return cena(f,'incha',t/(X.rel[0]-.02));
          if(t<X.rel[2]+.24){const u=(t-X.rel[0]+.02)%.16/.16;return cena(f,'cuspe',t<X.rel[2]+.14?u*.6:.6+.39*span(t,X.rel[2]+.14,X.rel[2]+.24));}
          if(t<X.rel[2]+.7)return cena(f,'recover',span(t,X.rel[2]+.24,X.rel[2]+.7));
          idleFoe(w,b,f);
        },t=>t<X.rel[0]?{x:home.x,y:home.y,z:28,zoom:1.18,rate:5}:t<X.hit[2]+.25?{x:h.x,y:h.y,z:20,zoom:1.14,rate:6}:null);
      },
      // Laça, corre pendurada no próprio fio e chega com a tesoura aberta.
      laco(w,b,f){
        const X=TIMES.laco,{home,h,toward}=palco(b,f),stop=aoLado(home,h,40);
        return ato(f,'laco',[cue(0,()=>{scene(w,b,f,'laco',X,{stop});sfx(w,'threadWhirl');}),cue(X.prende-.16,()=>sfx(w,'threadShot')),cue(X.vai,()=>sfx(w,'threadZip')),cue(X.hit[1]-.06,()=>sfx(w,'snipBig')),cue(X.back,()=>sfx(w,'spoolHop'))],(w,t)=>{
          if(t<X.vai){foeAt(f,home.x,home.y,toward);return t<X.prende?cena(f,'joga',t/X.prende):cena(f,'puxa',(t*3)%1);}
          if(t<X.chega){const u=span(t,X.vai,X.chega),p=mix(home,stop,entra(u)*.5+u*.5);foeAt(f,p.x,p.y,toward);return cena(f,'puxa',(t*3)%1,arco(u,26));}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);return t<X.hit[1]-.08?cena(f,'windup',span(t,X.chega,X.hit[1]-.1)):t<X.solta?cena(f,'lunge',span(t,X.hit[1]-.08,X.solta)):cena(f,'recover',.5*span(t,X.solta,X.back));}
          if(t<X.home){const u=span(t,X.back,X.home),p=mix(stop,home,smooth(u));foeAt(f,p.x,p.y,toward);return cena(f,'recover',.5+.49*u,arco(u,30));}
          idleFoe(w,b,f);
        },t=>t<X.vai?{x:lerp(home.x,h.x,.5),y:lerp(home.y,h.y,.5),z:28,zoom:1.12,rate:5}:t<X.back?{x:h.x,y:h.y,z:26,zoom:1.2,rate:8}:null);
      },
      // Três agulhas passam por trás e pela frente da Aurora, levando a linha; no fim ela puxa tudo de uma vez.
      costura(w,b,f){
        const X=TIMES.costura,{home,h,toward}=palco(b,f);
        return ato(f,'costura',[cue(0,()=>{scene(w,b,f,'costura',X,{});sfx(w,'snipSmall');}),...X.rel.map(t=>cue(t,()=>sfx(w,'needleThrow'))),cue(X.aperta,()=>sfx(w,'threadWhirl')),cue(X.hit[2]-.04,()=>sfx(w,'threadYank'))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);const i=X.rel.findIndex(r=>t<r+.1);
          if(i>=0){const r=X.rel[i],de=i?X.rel[i-1]+.1:0;return t<r-.05?cena(f,'windup',span(t,de,r-.06)):cena(f,'lunge',span(t,r-.05,r+.1));}
          if(t<X.hit[2])return cena(f,'puxa',(t*2.4)%1,t>X.hit[2]-.12?5:0);
          if(t<X.end-.1)return cena(f,'recover',span(t,X.hit[2],X.end-.1));
          idleFoe(w,b,f);
        },t=>t<X.rel[0]?{x:home.x,y:home.y,z:28,zoom:1.18,rate:5}:t<X.hit[2]+.3?{x:h.x,y:h.y,z:22,zoom:1.16,rate:6}:null);
      },
      // Duas bolas de neve diretas e uma terceira maior, que sobe e cai bem depois do que parece.
      bolada(w,b,f){
        const X=TIMES.bolada,{home,h,toward}=palco(b,f);
        return ato(f,'bolada',[cue(0,()=>{scene(w,b,f,'bolada',X,{element:'water'});sfx(w,'snowPack');}),...X.rel.map(t=>cue(t,()=>sfx(w,'snowThrow'))),cue(X.rel[1]+.12,()=>sfx(w,'snowPack')),...X.hit.map((t,i)=>cue(t-.02,()=>sfx(w,i===2?'snowHit':'snowPop')))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          const i=X.rel.findIndex(r=>t<r+.16),r=X.rel[i],de=i>0?X.rel[i-1]+.16:0;
          if(i>=0)return t<r-.05?cena(f,'windup',span(t,de,r-.08)):cena(f,'lunge',span(t,r-.05,r+.16),arco(span(t,r-.05,r+.1),i===2?9:4));
          if(t<X.rel[2]+.6)return cena(f,'recover',span(t,X.rel[2]+.16,X.rel[2]+.6));
          idleFoe(w,b,f);
        },t=>t<X.rel[0]?{x:home.x,y:home.y,z:28,zoom:1.18,rate:5}:t<X.hit[2]+.25?{x:lerp(home.x,h.x,.74),y:lerp(home.y,h.y,.74),z:t>X.rel[2]&&t<X.hit[2]-.16?46:24,zoom:1.12,rate:6}:null);
      },
      // Tira a cabeça e a arremessa: ela bate, dá uma volta em torno da Aurora, por trás e pela frente, bate de novo e volta para o dono.
      cabecada(w,b,f){
        const X=TIMES.cabecada,{home,h,toward}=palco(b,f);
        return ato(f,'cabecada',[cue(0,()=>{scene(w,b,f,'cabecada',X,{element:'water'});sfx(w,'headOff');}),cue(X.tira,()=>sfx(w,'headFly')),cue(X.hit[0]-.02,()=>sfx(w,'bonkSoft')),cue(X.roda+.2,()=>sfx(w,'headFly')),cue(X.hit[1]-.02,()=>sfx(w,'bonkSoft')),cue(X.pega,()=>sfx(w,'headOn'))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          if(t<X.tira)return cena(f,'tira',t/X.tira);
          if(t<X.pega)return cena(f,'sem',(t*1.3)%1);
          if(t<X.end-.05)return cena(f,'volta',span(t,X.pega,X.end-.05));
          idleFoe(w,b,f);
        },t=>t<X.tira?{x:home.x,y:home.y,z:34,zoom:1.24,rate:5}:t<X.hit[1]+.2?{x:h.x,y:h.y,z:26,zoom:1.18,rate:7}:null);
      },
      // Sopra as luzes: no escuro só se veem os olhos dele, ora de um lado, ora de outro. Surge ao lado da Aurora e bate com a vara.
      apagao(w,b,f){
        const X=TIMES.apagao,{home,h,toward}=palco(b,f),stop=aoLado(home,h,46),de=unit(h.x-stop.x,h.y-stop.y);
        const some=()=>{f.e.state='cena';f.e.clip=['idle',0];f.e.lift=0;f.e.hide=true;};
        return ato(f,'apagao',[cue(0,()=>{scene(w,b,f,'apagao',X,{element:'water',stop});sfx(w,'coldInhale');}),cue(X.sopra,()=>sfx(w,'lightsOut')),...X.olhos.map((t,i)=>cue(t,()=>sfx(w,'eyeBlink'+i))),cue(X.hit[0]-.05,()=>sfx(w,'snuffHit')),cue(X.home,()=>sfx(w,'lightsOn'))],(w,t)=>{
          if(t<X.some){foeAt(f,home.x,home.y,toward);return t<X.sopra?cena(f,'abre',t/X.sopra):cena(f,'sopra',.5*span(t,X.sopra,X.some));}
          if(t<X.surge){foeAt(f,stop.x,stop.y,de);return some();}
          if(t<X.vai){const v=t-X.hit[0]+.1,r=v>0?6*sai(v/.1)*(1-span(t,X.hit[0]+.12,X.vai)):0;foeAt(f,stop.x+de.x*r,stop.y+de.y*r,de);return v<0?cena(f,'windup',.4+.59*span(t,X.surge,X.hit[0]-.1)):v<.24?cena(f,'lunge',v/.24):cena(f,'recover',span(t,X.hit[0]+.14,X.vai));}
          foeAt(f,home.x,home.y,toward);if(t<X.home)return some();if(t<X.end-.05)return cena(f,'recover',span(t,X.home,X.end-.05));
          idleFoe(w,b,f);
        },t=>t<X.some?{x:home.x,y:home.y,z:34,zoom:1.18,rate:5}:t<X.vai?{x:h.x,y:h.y,z:28,zoom:t<X.surge?1.14:1.26,rate:t<X.surge?4:11}:null);
      },
      // Abre o cone e sopra: uma língua de fogo azul que não queima, gela. Bate três vezes, a última mais funda.
      geada(w,b,f){
        const X=TIMES.geada,{home,h,toward}=palco(b,f);
        return ato(f,'geada',[cue(0,()=>{scene(w,b,f,'geada',X,{element:'water'});sfx(w,'coldInhale');}),cue(X.abre,()=>sfx(w,'coldBreath')),cue(X.hit[2]-.03,()=>sfx(w,'iceUp'))],(w,t)=>{
          foeAt(f,home.x,home.y,toward);
          if(t<X.abre)return cena(f,'abre',t/X.abre);
          if(t<X.fim)return cena(f,'sopra',.2+.5*((t*1.7)%1));
          if(t<X.end-.05)return cena(f,'recover',span(t,X.fim,X.end-.05));
          idleFoe(w,b,f);
        },t=>t<X.abre?{x:home.x,y:home.y,z:36,zoom:1.18,rate:5}:t<X.hit[2]+.25?{x:lerp(home.x,h.x,.72),y:lerp(home.y,h.y,.72),z:26,zoom:1.14,rate:6}:null);
      },
      // Chega em guarda e dá três estocadas: duas rápidas, uma pausa que engana e a última com o corpo todo.
      trinca(w,b,f){
        const X=TIMES.trinca,{home,h,toward}=palco(b,f),stop=aoLado(home,h,54),dir=unit(stop.x-h.x,stop.y-h.y);
        return ato(f,'trinca',[cue(0,()=>{scene(w,b,f,'trinca',X,{stop});sfx(w,'march');}),cue(X.go,()=>sfx(w,'draw')),...X.hit.map(t=>cue(t-.05,()=>sfx(w,'stab'))),cue(X.back,()=>sfx(w,'march'))],(w,t)=>{
          if(t<X.go)return anda(f,mix(home,stop,smooth(t/X.go)),toward);
          if(t<X.back){const i=X.hit.filter(x=>t>=x-.08).length,u=i?t-X.hit[i-1]+.08:0,avanca=i?[0,3,3,9][i]*sai(u/.08)*(i===3?1-span(u,.2,.34)*.5:1-span(u,.1,.2)):0;
            foeAt(f,stop.x-dir.x*avanca,stop.y-dir.y*avanca,toward);
            if(!i)return cena(f,'windup',.6+.4*span(t,X.go,X.hit[0]-.1));
            if(u<.16||i===3)return cena(f,'lunge',.2+.79*clamp(u/.08));
            return i===2?cena(f,'windup',.84+.15*Math.sin(t*26)):cena(f,'lunge',.2);}
          if(t<X.home)return anda(f,mix(stop,home,smooth(span(t,X.back,X.home))),toward);
          idleFoe(w,b,f);
        });
      },
      // Agacha, salta com a lança virada para baixo e a crava rente à Aurora.
      queda(w,b,f){
        const X=TIMES.queda,{home,h,toward,stop}=palco(b,f,27);
        return ato(f,'queda',[cue(0,()=>{scene(w,b,f,'queda',X,{stop});sfx(w,'crouch');}),cue(X.crouch,()=>sfx(w,'leap')),cue(X.dive,()=>sfx(w,'dive')),cue(X.hit[0]-.02,()=>sfx(w,'stomp')),cue(X.back,()=>sfx(w,'leap'))],(w,t)=>{
          if(t<X.crouch){foeAt(f,home.x,home.y,toward);return cena(f,'dying',.26*smooth(t/X.crouch));}
          if(t<X.dive){const u=span(t,X.crouch,X.dive),p=mix(home,stop,smooth(u));foeAt(f,p.x,p.y,toward);return cena(f,'windup',.34+.3*u,132*sai(u));}
          if(t<X.hit[0]){foeAt(f,stop.x,stop.y,toward);return cena(f,'windup',.6,132*(1-entra(span(t,X.dive,X.hit[0]))));}
          if(t<X.back){foeAt(f,stop.x,stop.y,toward);return cena(f,'recover',.18+.1*Math.sin((t-X.hit[0])*40)*Math.max(0,1-(t-X.hit[0])*6));}
          if(t<X.home){const u=span(t,X.back,X.home),p=mix(stop,home,smooth(u));foeAt(f,p.x,p.y,toward);return cena(f,'recover',.3+.6*u,arco(u,34));}
          idleFoe(w,b,f);
        },t=>t<X.crouch+.1?{x:home.x,y:home.y,z:26+50*span(t,X.crouch,X.crouch+.1),zoom:1.14,rate:6}:t<X.back?{x:h.x,y:h.y,z:t<X.dive?52:20,zoom:t<X.dive?1.1:1.2,rate:9}:null);
      },
    };
  }
  root.AuroraEscortMoves={TIMES,MOVES,create};
  if(typeof module!=='undefined')module.exports=root.AuroraEscortMoves;
})(typeof window==='undefined'?globalThis:window);

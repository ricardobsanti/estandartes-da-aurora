/* Golpes dos chefes do Labirinto sem Luz e de quem os acompanha, no molde de boss-moves.js. Só lógica: o corpo está nas folhas (assets/) e os
 * efeitos em lab-boss-art.js.
 *  - Acendedor: apagador (a vara alcança de longe), cinzas (gira a vara e a cinza cai), passo (some e surge ao lado), última luz (recolhe os
 *    lampiões do campo e devolve tudo num clarão), chama presa (a luz roubada incha dentro da cabeça e estoura);
 *  - Tecelã: retece (estende os fios), agulhas (salva e uma grande), lançadeira (dá a volta na Aurora e retorna), mortalha (o pano a embrulha
 *    e aperta);
 *  - Mariposa Oca: bebe a luz em espiral; ou sacode a cinza das asas. */
(function(root){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},entra=k=>clamp(k)**2,sai=k=>1-(1-clamp(k))**3;
  const span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z,TAU=Math.PI*2;
  const TIMES={
    apagador:{arma:.62,hit:[.98,1.62],puxa:1.3,back:2,home:2.5,end:2.62},
    cinzas:{gira:.18,crava:1.2,hit:[1.42,1.66,1.9,2.3],end:2.9},
    passo:{apaga:.34,some:.62,olhos:[.86,1.16],surge:1.42,hit:[1.72,2.34],ergue:1.86,vai:2.72,volta:2.96,end:3.36},
    ultimaLuz:{abre:.1,suga:.2,junta:1.24,hit:[1.5,1.76,2.02,2.86],fecha:2.16,end:3.9},
    chamaPresa:{treme:.1,hit:[.98,1.9],sopra:.8,junta:1.24,end:2.9},
    retece:{prende:1,hit:[1.26],end:2.05},
    agulhas:{ergue:.46,solta:.7,hit:[1.04,1.22,1.4,1.98],grande:1.52,end:2.75},
    lancadeira:{arma:.46,solta:.58,hit:[.94,1.62],volta:2,end:2.5},
    mortalha:{voa:.26,cobre:.88,hit:[1.12,1.46,1.8,2.66],fecha:2.2,end:3.8},
    bebeLuz:{sobe:.4,giro:.46,desce:1.2,hit:[1.42,1.78],back:1.96,home:2.5,end:2.6},
    cinzaAsas:{over:.52,rel:[.62,.9,1.2],hit:[.98,1.26,1.66],back:1.9,home:2.42,end:2.5},
  };
  const MOVES={ // Mariposa Oca; os dos chefes ficam em turn-battle.js
    bebeLuz:{name:'Bebe a Luz',apaga:1,damage:[5,8]},cinzaAsas:{name:'Cinza das Asas',ranged:true,damage:[4,4,6]},
  };
  for(const id in MOVES)MOVES[id].hits=TIMES[id].hit;

  function create({cue,foeAt,idleFoe,unit,blocks,cena,scene,sfx,MOVES:TODOS}){
    const palco=(b,f,longe=f.def.approach)=>{const home=f.home,h=b.home,dir=unit(home.x-h.x,home.y-h.y);return{home,h,dir,toward:{x:-dir.x,y:-dir.y},stop:{x:h.x+dir.x*longe,y:h.y+dir.y*longe}};};
    // Ponto ao lado da Aurora na mesma linha da tela, do lado de quem ataca.
    const lado=(home,h,r)=>{const s=(home.x-home.y)-(h.x-h.y)<0?-1:1;return{x:h.x+s*r,y:h.y-s*r};};
    const cor=el=>({element:el});
    return{
      apagador(w,b,f){
        const X=TIMES.apagador,{home,h,toward}=palco(b,f),stop=lado(home,h,48),bate=unit(h.x-stop.x,h.y-stop.y);
        const cues=[cue(0,()=>{scene(w,b,f,'acende_apagador',X,{stop,...cor('fire')});sfx(w,'lampSteps');}),cue(X.hit[0]-.16,()=>sfx(w,'poleReach')),cue(X.puxa,()=>sfx(w,'poleHook')),cue(X.hit[1]-.14,()=>sfx(w,'poleSlam')),cue(X.back,()=>sfx(w,'lampSteps'))];
        return{end:X.end,strikes:blocks(f,'apagador'),cues,pose(w,t){
          if(t<X.arma){const k=smooth(t/X.arma);foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);return cena(f,'walk',(t*2.2)%1);}
          if(t<X.back){foeAt(f,stop.x,stop.y,bate);
            if(t<X.hit[0]-.16)return cena(f,'arma',span(t,X.arma,X.hit[0]-.18));
            if(t<X.puxa)return cena(f,'estica',span(t,X.hit[0]-.16,X.puxa)*.52);
            if(t<X.hit[1]-.14)return cena(f,'ergue',span(t,X.puxa,X.hit[1]-.18));
            return cena(f,'desce',span(t,X.hit[1]-.14,X.back)*.8);}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);return cena(f,'walk',1-(t*2)%1);}
          idleFoe(w,b,f);
        },cam:t=>t<X.arma?{x:lerp(f.e.x,h.x,.35),y:lerp(f.e.y,h.y,.35),z:30,zoom:1.1,rate:6}:t<X.back?{x:lerp(h.x,stop.x,.42),y:lerp(h.y,stop.y,.42),z:30,zoom:t<X.puxa?1.2:1.28,rate:8}:null};
      },
      cinzas(w,b,f){
        const X=TIMES.cinzas,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'acende_cinzas',X,cor('fire'));}),...[0,.32,.64].map(d=>cue(X.gira+d,()=>sfx(w,'poleWhirl'))),cue(X.crava,()=>sfx(w,'polePlant')),...X.hit.map((t,i)=>cue(t-.04,()=>sfx(w,i===3?'ashHitBig':'ashHit')))];
        return{end:X.end,strikes:blocks(f,'cinzas'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.gira)return cena(f,'arma',t/X.gira*.6);
          if(t<X.crava-.08)return cena(f,'roda',((t-X.gira)*(1.3+t))%1,2);
          if(t<X.hit[3]+.1)return cena(f,'crava',span(t,X.crava-.08,X.crava+.24)*.48);
          if(t<X.end-.06)return cena(f,'crava',.5+.5*span(t,X.hit[3]+.1,X.end-.06));
          idleFoe(w,b,f);
        },cam:t=>t<X.crava?{x:home.x,y:home.y,z:52,zoom:1.18,rate:6}:t<X.hit[3]+.4?{x:lerp(home.x,h.x,.88),y:lerp(home.y,h.y,.88),z:36,zoom:1.16,rate:7}:null};
      },
      // Sopra o próprio vulto e some; só os olhos se abrem no escuro, em lugares errados, antes de ele surgir.
      passo(w,b,f){
        const X=TIMES.passo,{home,h,toward}=palco(b,f),stop={x:h.x-(home.x-h.x)*.24+14,y:h.y-(home.y-h.y)*.24-14},frente=lado(home,h,44),b0=unit(h.x-stop.x,h.y-stop.y),b1=unit(h.x-frente.x,h.y-frente.y);
        const cues=[cue(0,()=>{scene(w,b,f,'acende_passo',X,{stop,frente,...cor('fire')});}),cue(X.apaga,()=>sfx(w,'lightsOut')),...X.olhos.map((t,i)=>cue(t,()=>sfx(w,'eyeBlink'+i))),cue(X.surge,()=>sfx(w,'eyeBlink2')),cue(X.hit[0]-.14,()=>sfx(w,'poleReach')),cue(X.hit[1]-.14,()=>sfx(w,'poleSlam')),cue(X.vai,()=>sfx(w,'coldInhale'))];
        return{end:X.end,strikes:blocks(f,'passo'),cues,pose(w,t){
          const e=f.e,some=k=>{e.vulto=clamp(k);};
          if(t<X.apaga){some(0);foeAt(f,home.x,home.y,toward);return cena(f,'junta',t/X.apaga*.7);}
          if(t<X.some){some(span(t,X.apaga,X.some));foeAt(f,home.x,home.y,toward);return cena(f,'junta',.8);}
          if(t<X.surge){some(1);foeAt(f,stop.x,stop.y,b0);return cena(f,'arma',.5);}
          if(t<X.ergue){some(1-span(t,X.surge,X.surge+.2));foeAt(f,stop.x,stop.y,b0);return t<X.hit[0]-.14?cena(f,'arma',.6+.4*span(t,X.surge,X.hit[0]-.14)):cena(f,'estica',span(t,X.hit[0]-.14,X.ergue)*.5);}
          if(t<X.vai){const k=span(t,X.ergue,X.ergue+.16);some(k<.5?k*2:2-k*2);const p=k<.5?stop:frente;foeAt(f,p.x,p.y,k<.5?b0:b1);return t<X.hit[1]-.14?cena(f,'ergue',span(t,X.ergue+.08,X.hit[1]-.16)):cena(f,'desce',span(t,X.hit[1]-.14,X.vai)*.55);}
          const k=span(t,X.vai,X.volta);some(t<X.volta?k:1-span(t,X.volta,X.volta+.26));if(t<X.volta){foeAt(f,frente.x,frente.y,b1);return cena(f,'desce',.6);}
          foeAt(f,home.x,home.y,toward);if(t<X.end-.05)return cena(f,'idle',.1);some(0);idleFoe(w,b,f);
        },cam:t=>t<X.some?{x:home.x,y:home.y,z:44,zoom:1.24,rate:5}:t<X.vai?{x:h.x,y:h.y,z:32,zoom:t<X.surge?1.18:1.3,rate:7}:null,cine:t=>t<X.surge};
      },
      // Golpe em preparo: as chamas dos lampiões atravessam o campo e entram na cabeça dele; a última devolve tudo.
      ultimaLuz(w,b,f,scale){
        const X=TIMES.ultimaLuz,{home,h,toward}=palco(b,f),n=f.luzes||0,forte=scale*(.7+(TODOS.ultimaLuz.colhe||0)*n);
        const de=(b.postes||[]).filter(p=>p.on).map(p=>({x:p.x,y:p.y}));
        const cues=[cue(0,()=>{scene(w,b,f,'acende_ultima',X,{de,n,...cor('fire')});sfx(w,'lampOpen');}),cue(X.suga,()=>sfx(w,'lightDraw')),cue(X.junta,()=>sfx(w,'lightHold')),...X.hit.slice(0,3).map(t=>cue(t-.03,()=>sfx(w,'lightLash'))),cue(X.fecha,()=>sfx(w,'lightGather')),cue(X.hit[3]-.04,()=>sfx(w,'lastLight'))];
        return{end:X.end,strikes:blocks(f,'ultimaLuz',forte),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.suga+.1)return cena(f,'abre',1-.2*span(t,X.abre,X.suga));
          if(t<X.junta)return cena(f,'suga',(t*1.4)%1);
          if(t<X.fecha)return cena(f,'cheio',(t*1.7)%1);
          if(t<X.hit[3]-.12)return cena(f,'junta',span(t,X.fecha,X.fecha+.4));
          if(t<X.end-.1)return cena(f,'estoura',span(t,X.hit[3]-.12,X.end-.1)**.8);
          idleFoe(w,b,f);
        },cam:t=>t<X.junta?{x:home.x,y:home.y,z:56,zoom:1.16,rate:6}:t<X.hit[3]+.5?{x:lerp(h.x,home.x,.14),y:lerp(h.y,home.y,.14),z:34,zoom:t<X.fecha?1.16:t<X.hit[3]?1.3:1.1,rate:t<X.hit[3]?4:13}:null,cine:t=>t<X.hit[3]+.4};
      },
      // Golpe em preparo da fúria. neve: quantas vezes a brasa a alimentou.
      chamaPresa(w,b,f,scale){
        const X=TIMES.chamaPresa,{home,h,toward}=palco(b,f),n=clamp(f.neve||0,0,3),[c0,c1]=TODOS.chamaPresa.cresce,[d0,d1]=TODOS.chamaPresa.damage;f.neve=0;
        const strikes=blocks(f,'chamaPresa',scale);strikes[0].damage=d0+c0*n;strikes[1].damage=d1+c1*n;
        const cues=[cue(0,()=>{scene(w,b,f,'acende_chama',X,{n,...cor('fire')});sfx(w,'lightHold');}),cue(X.sopra,()=>sfx(w,'flameBreath')),cue(X.junta,()=>sfx(w,'lightGather')),cue(X.hit[1]-.04,()=>sfx(w,'flameBurst'))];
        return{end:X.end,strikes,cues,pose(w,t){
          const treme=t<X.sopra||t>X.junta&&t<X.hit[1]?Math.sin(t*60)*1.3:0;foeAt(f,home.x+treme,home.y-treme,toward);
          if(t<X.sopra)return cena(f,'junta',t/X.sopra);
          if(t<X.junta)return cena(f,'cheio',(t*2)%1);
          if(t<X.hit[1]-.12)return cena(f,'junta',span(t,X.junta,X.junta+.3));
          if(t<X.end-.1)return cena(f,'estoura',span(t,X.hit[1]-.12,X.end-.1)**.8);
          f.e.neve=0;idleFoe(w,b,f);
        },cam:t=>t<X.sopra?{x:home.x,y:home.y,z:56,zoom:1.28,rate:5}:t<X.hit[1]+.4?{x:lerp(h.x,home.x,.2),y:lerp(h.y,home.y,.2),z:32,zoom:1.18,rate:8}:null,cine:t=>t<X.hit[1]+.3};
      },
      retece(w,b,f){
        const X=TIMES.retece,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'tece_retece',X,cor('moon'));sfx(w,'loomRun');}),cue(X.prende,()=>sfx(w,'threadPull')),cue(X.hit[0]-.04,()=>sfx(w,'threadLash'))];
        return{end:X.end,strikes:blocks(f,'retece'),cues,pose(w,t){foeAt(f,home.x,home.y,toward);if(t<X.end-.3)return cena(f,'tece',(t*1.5)%1);idleFoe(w,b,f);},
          cam:t=>t<X.prende+.2?{x:home.x,y:home.y,z:48,zoom:1.16,rate:5}:null};
      },
      agulhas(w,b,f){
        const X=TIMES.agulhas,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'tece_agulhas',X,cor('moon'));sfx(w,'needleRise');}),cue(X.solta,()=>sfx(w,'needleFly')),cue(X.grande,()=>sfx(w,'needleRise')),...X.hit.map((t,i)=>cue(t-.03,()=>sfx(w,i===3?'needleBig':'needleHit')))];
        return{end:X.end,strikes:blocks(f,'agulhas'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.ergue)return cena(f,'ergue',t/X.ergue);
          if(t<X.solta+.34)return cena(f,'crava',span(t,X.solta-.1,X.solta+.34));
          if(t<X.hit[3]-.3)return cena(f,'ergue',.5+.5*span(t,X.solta+.34,X.grande));
          if(t<X.hit[3]+.3)return cena(f,'crava',span(t,X.hit[3]-.3,X.hit[3]+.3)*.6);
          if(t<X.end-.08)return cena(f,'desce',span(t,X.hit[3]+.3,X.end-.08));
          idleFoe(w,b,f);
        },cam:t=>t<X.solta?{x:home.x,y:home.y,z:58,zoom:1.18,rate:6}:t<X.hit[3]+.3?{x:lerp(h.x,home.x,.12),y:lerp(h.y,home.y,.12),z:42,zoom:1.14,rate:7}:null};
      },
      lancadeira(w,b,f){
        const X=TIMES.lancadeira,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'tece_lancadeira',X,cor('moon'));sfx(w,'shuttleWind');}),cue(X.solta,()=>sfx(w,'shuttleFly')),...X.hit.map((t,i)=>cue(t-.03,()=>sfx(w,i?'shuttleBig':'shuttleHit'))),cue(X.volta,()=>sfx(w,'shuttleCatch'))];
        return{end:X.end,strikes:blocks(f,'lancadeira'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.solta-.08)return cena(f,'arma',span(t,0,X.arma));
          if(t<X.volta-.04)return cena(f,'lanca',span(t,X.solta-.08,X.solta+.5));
          if(t<X.end-.05)return cena(f,'pega',span(t,X.volta-.04,X.end-.05));
          idleFoe(w,b,f);
        },cam:t=>t<X.solta?{x:home.x,y:home.y,z:44,zoom:1.16,rate:6}:t<X.volta?{x:lerp(h.x,home.x,.2),y:lerp(h.y,home.y,.2),z:30,zoom:1.16,rate:8}:null};
      },
      // Golpe em preparo: o pano sai das mãos dela, embrulha a Aurora e fecha. Quanto mais fios esticados, mais aperta.
      mortalha(w,b,f,scale){
        const X=TIMES.mortalha,{home,h,toward}=palco(b,f),n=f.fios||0;
        const cues=[cue(0,()=>{scene(w,b,f,'tece_mortalha',X,{n,...cor('moon')});sfx(w,'shroudOpen');}),cue(X.voa,()=>sfx(w,'shroudFly')),cue(X.cobre,()=>sfx(w,'shroudWrap')),...X.hit.slice(0,3).map((t,i)=>cue(t-.03,()=>sfx(w,'nameWhisper'+i))),cue(X.fecha,()=>sfx(w,'shroudPull')),cue(X.hit[3]-.04,()=>sfx(w,'shroudTear'))];
        return{end:X.end,strikes:blocks(f,'mortalha',scale*(1+(TODOS.mortalha.fios||0)*n)),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.voa)return cena(f,'mostra',(t*1.2)%1);
          if(t<X.voa+.3)return cena(f,'lanca',span(t,X.voa,X.voa+.3)*.7);
          if(t<X.fecha)return cena(f,'tece',(t*1.9)%1);
          if(t<X.hit[3]-.14)return cena(f,'ergue',span(t,X.fecha,X.hit[3]-.2));
          if(t<X.end-.1)return cena(f,'fecha',.15+.85*span(t,X.hit[3]-.14,X.end-.1));
          idleFoe(w,b,f);
        },cam:t=>t<X.voa?{x:home.x,y:home.y,z:52,zoom:1.16,rate:6}:t<X.hit[3]+.5?{x:lerp(h.x,home.x,.1),y:lerp(h.y,home.y,.1),z:32,zoom:t<X.fecha?1.2:t<X.hit[3]?1.32:1.12,rate:t<X.hit[3]?4:12}:null,cine:t=>t<X.hit[3]+.4};
      },
      bebeLuz(w,b,f){
        const X=TIMES.bebeLuz,{home,h,toward,stop,dir}=palco(b,f,20),a0=Math.atan2(dir.y,dir.x);
        const cues=[cue(0,()=>{scene(w,b,f,'oca_bebe',X,{stop,...cor('moon')});sfx(w,'wingDry');}),cue(X.desce,()=>sfx(w,'wingDry')),...X.hit.map(t=>cue(t-.02,()=>sfx(w,'mothBite')))];
        return{end:X.end,strikes:blocks(f,'bebeLuz'),cues,pose(w,t){
          if(t<X.giro){foeAt(f,home.x,home.y,toward);return cena(f,'voa',(t*4)%1,14*sai(t/X.sobe));}
          if(t<X.desce){const k=span(t,X.giro,X.desce),a=a0+k*TAU*1.25,r=lerp(Math.hypot(home.x-h.x,home.y-h.y),30,smooth(k));foeAt(f,h.x+Math.cos(a)*r,h.y+Math.sin(a)*r,unit(h.x-f.e.x,h.y-f.e.y));return cena(f,'voa',(t*5)%1,14+30*arco(k,1));}
          if(t<X.back){const k=span(t,X.desce,X.hit[0]),a=a0+TAU*1.25,q={x:h.x+Math.cos(a)*30,y:h.y+Math.sin(a)*30},p=lado(home,h,13);foeAt(f,lerp(q.x,p.x,k),lerp(q.y,p.y,k),unit(h.x-p.x,h.y-p.y));return cena(f,'bebe',span(t,X.desce,X.back),lerp(14,8,k));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home)),p=lado(home,h,13);foeAt(f,lerp(p.x,home.x,k),lerp(p.y,home.y,k),toward);return cena(f,'voa',(t*4)%1,8+arco(k,22));}
          idleFoe(w,b,f);
        },cam:t=>t<X.giro?{x:home.x,y:home.y,z:36,zoom:1.14,rate:5}:t<X.back?{x:h.x,y:h.y,z:30,zoom:1.18,rate:7}:null};
      },
      cinzaAsas(w,b,f){
        const X=TIMES.cinzaAsas,{home,h,toward,dir}=palco(b,f),alto={x:h.x+dir.x*34,y:h.y+dir.y*34};
        const cues=[cue(0,()=>{scene(w,b,f,'oca_cinza',X,{alto,...cor('moon')});sfx(w,'wingDry');}),...X.rel.map(t=>cue(t,()=>sfx(w,'wingDry'))),...X.hit.map(t=>cue(t-.02,()=>sfx(w,'ashHit')))];
        return{end:X.end,strikes:blocks(f,'cinzaAsas'),cues,pose(w,t){
          if(t<X.over){const k=smooth(t/X.over);foeAt(f,lerp(home.x,alto.x,k),lerp(home.y,alto.y,k),toward);return cena(f,'voa',(t*4)%1,30*k);}
          if(t<X.back){foeAt(f,alto.x,alto.y,toward);const i=X.rel.filter(r=>t>=r-.12).length;return cena(f,'sacode',i?((t-X.rel[i-1]+.12)/.28)%1:(t*3)%1,30+2*Math.sin(t*9));}
          if(t<X.home){const k=smooth(span(t,X.back,X.home));foeAt(f,lerp(alto.x,home.x,k),lerp(alto.y,home.y,k),toward);return cena(f,'voa',(t*4)%1,30*(1-k));}
          idleFoe(w,b,f);
        },cam:t=>t<X.over?null:t<X.back?{x:h.x,y:h.y,z:38,zoom:1.16,rate:6}:null};
      },
    };
  }
  const PREP={mortalha:t=>t<.6?['abre',t/.6]:['mostra',(t*1.1)%1],ultimaLuz:t=>t<.6?['abre',t/.6]:['suga',(t*1.1)%1],chamaPresa:t=>t<.5?['junta',1-t/.5]:['cheio',(t*1.1)%1]};
  const api={TIMES,MOVES,create,PREP};
  root.AuroraLabMoves=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Golpes de Orven, o Regente Vazio (chefe final), no molde de lab-moves.js. Só lógica: o corpo está em assets/orven.png e as cenas em
 * lab-regent-art.js. A luta tem três partes, conduzidas por turn-battle.js (b.orven):
 *  - O Regente: usa o que tirou dos outros. Cada herança é o golpe de um guardião e só o elemento que vence o dele a desfaz;
 *  - O Vazio: apaga os companheiros, um a um. Quem interrompe "Que Ninguém se Lembre" traz de volta o último;
 *  - A Vela: sem coroa, ele protege a chama com o corpo. Bater só prolonga; quem não bate vê a chama crescer e os quatro voltarem. */
(function(root){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},span=(t,a,b)=>clamp((t-a)/(b-a));
  const TIMES={
    hVigia:{chama:.1,cai:.5,hit:[.98,1.46,1.94,2.72],fecha:2.3,some:2.9,end:3.7},
    hRegente:{chama:.1,brota:.42,hit:[.96,1.26,1.56,2.36],fecha:1.8,some:2.6,end:3.4},
    hCervo:{chama:.1,corre:.72,hit:[1.1,2.04],vira:1.46,some:2.3,end:3.1},
    hGuardia:{chama:.1,ergue:.4,hit:[.94,1.24,1.54,2.4],fecha:1.8,some:2.6,end:3.5},
    maoVazia:{abre:.24,hit:[.92,1.86],fecha:1.1,larga:2,end:2.7},
    coroaOca:{arma:.36,solta:.5,hit:[.92,1.5,2],volta:2.36,end:2.9},
    apagar:{estende:.3,toca:.86,apaga:1.42,hit:[2.02],end:2.8},
    ninguem:{abre:.1,suga:.2,hit:[1.3,1.72,2.14,3.16],fecha:2.4,end:4.3},
    fraca:{ergue:.2,hit:[1.16],cresce:1.7,end:2.8},
    lembra:{ergue:.2,desiste:1,cresce:1.4,hit:[],end:3},
    desespero:{hit:[.72,1.06,1.62],end:2.5},
    quedaOrven:{treme:.2,racha:1,coroa:1.7,cai:2.1,quebra:2.62,joelhos:2.7,vela:3.9,hit:[],end:5.8},
  };
  // guarda: o elemento do guardião lembrado; as travas (selo) só cedem ao elemento que vence o dele, e o que ele vence o alimenta.
  const MOVES={
    hVigia:{name:'Sinos do Vigia',note:'Sinos',cast:1,ranged:true,guarda:'earth',damage:[9,9,9,23]},
    hRegente:{name:'Jardim do Regente',note:'Jardim',cast:1,ranged:true,guarda:'wind',damage:[9,9,9,21]},
    hCervo:{name:'Corrida do Cervo',note:'Corrida',cast:1,ranged:true,guarda:'fire',damage:[16,25],heavy:true},
    hGuardia:{name:'Inverno da Guardiã',note:'Inverno',cast:1,ranged:true,guarda:'water',damage:[9,9,9,22]},
    maoVazia:{name:'Mão Vazia',ranged:true,rouba:1,damage:[12,17],heavy:true}, // leva um lume a cada golpe que não se defende
    coroaOca:{name:'Coroa Oca',note:'Coroa',ranged:true,damage:[9,9,14]},
    apagar:{name:'Apaga um Nome',note:'Nome',ranged:true,some:true,or:'maoVazia',damage:[13]},
    // Cada companheiro que falta deixa mais espaço para o vazio (falta: dano a mais por ausente).
    ninguem:{name:'Que Ninguém se Lembre',note:'Ninguém',cast:2,ranged:true,falta:.1,devolve:true,locks:['corte','luz','corte'],damage:[10,10,10,30]},
    calado:{name:'',damage:[]},fraca:{name:'',ranged:true,damage:[8]},lembra:{name:'',damage:[]},
    desespero:{name:'Mãos no Escuro',ranged:true,damage:[11,11,18],heavy:true},quedaOrven:{name:'',damage:[]},
  };
  for(const id in MOVES)MOVES[id].hits=TIMES[id]?.hit||[];
  const HERDEIROS=['hVigia','hRegente','hCervo','hGuardia'];
  // Cada volta traz as quatro heranças em outra ordem, com um golpe dele mesmo entre uma e outra.
  function roteiro(voltas=5,sorte=Math.random){const out=[];let ultima=null;for(let v=0;v<voltas;v++){const L=[...HERDEIROS];for(let i=3;i>0;i--){const j=Math.floor(sorte()*(i+1));[L[i],L[j]]=[L[j],L[i]];}if(L[0]===ultima)L.push(L.shift());ultima=L[3];L.forEach((h,i)=>out.push(h,(i+v)%2?'coroaOca':'maoVazia'));}return out;}

  function create({cue,foeAt,idleFoe,unit,blocks,cena,scene,sfx,efeito}){
    const palco=(b,f)=>{const home=f.home,h=b.home,d=unit(home.x-h.x,home.y-h.y);return{home,h,toward:{x:-d.x,y:-d.y}};};
    // Uma herança: ele ergue a mão com os anéis, o vulto do guardião se levanta atrás dele e golpeia por ele.
    const heranca=(id,el,sons)=>(w,b,f,scale=1)=>{
      const X=TIMES[id],{home,h,toward}=palco(b,f),U=X.hit.at(-1);
      const cues=[cue(0,()=>{scene(w,b,f,'orven_'+id,X,{element:el});sfx(w,'heirRise');}),...sons(X).map(([t,s])=>cue(t,()=>sfx(w,s))),cue(X.some,()=>sfx(w,'heirFade'))];
      return{end:X.end,strikes:blocks(f,id,scale),cues,pose(w,t){
        foeAt(f,home.x,home.y,toward);
        if(t<X.chama+.3)return cena(f,'chama',.5+.5*span(t,0,X.chama+.3));
        if(t<U-.34)return cena(f,'comanda',(t*1.3)%1);
        if(t<U+.4)return cena(f,'ordena',span(t,U-.3,U+.4));
        if(t<X.end-.06)return cena(f,'recolhe',span(t,U+.4,X.end-.1));
        idleFoe(w,b,f);
      },cam:t=>t<X.hit[0]-.3?{x:home.x,y:home.y,z:62,zoom:1.04,rate:5}:t<U+.4?{x:lerp(h.x,home.x,.2),y:lerp(h.y,home.y,.2),z:34,zoom:t<U-.3?1.12:1.2,rate:7}:null,cine:t=>t<U+.3};
    };
    return{
      hVigia:heranca('hVigia','earth',X=>[[X.cai,'bellFall'],...X.hit.slice(0,3).map((t,i)=>[t-.03,'heirBell'+i]),[X.hit[3]-.04,'bellCrush']]),
      hRegente:heranca('hRegente','wind',X=>[[X.brota,'roseRise'],...X.hit.slice(0,3).map(t=>[t-.03,'thornLash']),[X.fecha,'roseClose'],[X.hit[3]-.04,'roseBurst']]),
      hCervo:heranca('hCervo','fire',X=>[[X.corre,'hoofRun'],[X.hit[0]-.03,'antlerHit'],[X.vira,'hoofRun'],[X.hit[1]-.03,'antlerBig']]),
      hGuardia:heranca('hGuardia','water',X=>[[X.ergue,'iceRaise'],...X.hit.slice(0,3).map(t=>[t-.03,'iceSpear']),[X.fecha,'iceRaise'],[X.hit[3]-.04,'iceTomb']]),
      maoVazia(w,b,f){
        const X=TIMES.maoVazia,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'orven_mao',X,{element:'moon'});sfx(w,'voidHand');}),cue(X.hit[0]-.05,()=>sfx(w,'voidGrab')),cue(X.fecha,()=>sfx(w,'voidSqueeze')),cue(X.hit[1]-.04,()=>sfx(w,'voidCrush'))];
        return{end:X.end,strikes:blocks(f,'maoVazia'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.hit[0])return cena(f,'estende',span(t,.05,X.hit[0]));
          if(t<X.larga)return cena(f,'aperta',span(t,X.fecha,X.hit[1]));
          if(t<X.end-.06)return cena(f,'recolhe',span(t,X.larga,X.end-.1));
          idleFoe(w,b,f);
        },cam:t=>t<X.abre+.2?{x:home.x,y:home.y,z:54,zoom:1.14,rate:6}:t<X.larga+.2?{x:h.x,y:h.y,z:36,zoom:t<X.fecha?1.12:1.26,rate:6}:null};
      },
      coroaOca(w,b,f){
        const X=TIMES.coroaOca,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'orven_coroa',X,{element:'moon'});f.e.semCoroa=true;sfx(w,'crownLift');}),cue(X.solta,()=>sfx(w,'crownThrow')),...X.hit.map((t,i)=>cue(t-.03,()=>sfx(w,i===2?'crownBig':'crownHit'))),cue(X.volta,()=>{f.e.semCoroa=false;sfx(w,'crownBack');})];
        return{end:X.end,strikes:blocks(f,'coroaOca'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.solta-.06)return cena(f,'arma',span(t,0,X.arma));
          if(t<X.volta-.1)return cena(f,'lanca',span(t,X.solta-.06,X.solta+.5));
          if(t<X.end-.05)return cena(f,'pega',span(t,X.volta-.1,X.end-.08));
          idleFoe(w,b,f);
        },cam:t=>t<X.solta?{x:home.x,y:home.y,z:60,zoom:1.14,rate:6}:t<X.volta?{x:lerp(h.x,home.x,.2),y:lerp(h.y,home.y,.2),z:32,zoom:1.14,rate:7}:null};
      },
      // Estende a mão para o companheiro que estiver em campo e o apaga. A Aurora ainda leva o sopro que sobra.
      apagar(w,b,f){
        const X=TIMES.apagar,{home,h,toward}=palco(b,f),a=b.ally,alvo=a?{...a.home}:h,el=a?.def.element||'moon';
        const cues=[cue(0,()=>{scene(w,b,f,'orven_apaga',X,{alvo,el,element:'moon'});sfx(w,'voidHand');}),cue(X.toca,()=>sfx(w,'nameTouch')),cue(X.apaga,()=>{efeito.apagaPet(w,b);sfx(w,'nameGone');}),cue(X.hit[0]-.04,()=>sfx(w,'voidCrush'))];
        return{end:X.end,strikes:blocks(f,'apagar'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.toca)return cena(f,'estende',span(t,.05,X.toca));
          if(t<X.apaga+.2)return cena(f,'aperta',span(t,X.toca,X.apaga+.1));
          if(t<X.hit[0]+.24)return cena(f,'ordena',span(t,X.hit[0]-.3,X.hit[0]+.24));
          if(t<X.end-.05)return cena(f,'recolhe',span(t,X.hit[0]+.24,X.end-.08));
          idleFoe(w,b,f);
        },cam:t=>t<X.apaga+.3?{x:lerp(alvo.x,home.x,.12),y:lerp(alvo.y,home.y,.12),z:22,zoom:t<X.toca?1.14:1.34,rate:5}:t<X.hit[0]+.3?{x:h.x,y:h.y,z:28,zoom:1.16,rate:7}:null,cine:t=>t<X.apaga+.4};
      },
      // Golpe forte: a sala perde a cor, os nomes saem do lugar e o vazio se fecha de uma vez.
      ninguem(w,b,f,scale=1){
        const X=TIMES.ninguem,{home,h,toward}=palco(b,f),n=b.orven?.foram.length||0;
        const cues=[cue(0,()=>{scene(w,b,f,'orven_ninguem',X,{n,element:'moon'});sfx(w,'nobodyOpen');}),...X.hit.slice(0,3).map((t,i)=>cue(t-.03,()=>sfx(w,'nobodyHit'+i))),cue(X.fecha,()=>sfx(w,'nobodyHush')),cue(X.hit[3]-.04,()=>sfx(w,'nobodyFall'))];
        return{end:X.end,strikes:blocks(f,'ninguem',scale*(1+MOVES.ninguem.falta*n)),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.fecha)return cena(f,'mostra',(t*1.2)%1);
          if(t<X.hit[3]+.4)return cena(f,'solta',span(t,X.fecha,X.hit[3]+.4));
          if(t<X.end-.06)return cena(f,'recolhe',span(t,X.hit[3]+.4,X.end-.1));
          idleFoe(w,b,f);
        },cam:t=>t<X.hit[0]-.3?{x:home.x,y:home.y,z:58,zoom:1.12,rate:5}:t<X.hit[3]+.5?{x:lerp(h.x,home.x,.14),y:lerp(h.y,home.y,.14),z:34,zoom:t<X.fecha?1.14:t<X.hit[3]?1.34:1.08,rate:t<X.hit[3]?4:12}:null,cine:t=>t<X.hit[3]+.5};
      },

      /* ---------- A Vela ---------- */
      // Sem forças: ergue a mão contra ela, e o golpe sai fraco. A chama, sem ninguém batendo, cresce.
      fraca(w,b,f){
        const X=TIMES.fraca,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'orven_fraca',X,{element:'moon'});sfx(w,'weakReach');}),cue(X.hit[0]-.03,()=>sfx(w,'weakHit')),cue(X.cresce,()=>efeito.cresce(w,b))];
        return{end:X.end,strikes:blocks(f,'fraca'),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.hit[0]+.2)return cena(f,'treme',span(t,X.ergue,X.hit[0]+.2)*.62);
          if(t<X.cresce)return cena(f,'treme',.62+.38*span(t,X.hit[0]+.2,X.cresce));
          idleFoe(w,b,f);
        },cam:t=>t<X.hit[0]+.2?{x:lerp(home.x,h.x,.4),y:lerp(home.y,h.y,.4),z:24,zoom:1.16,rate:4}:t<X.end-.2?{x:home.x,y:home.y,z:22,zoom:1.4,rate:3}:null};
      },
      // Ergue a mão e não consegue: abaixa os dedos e olha a chama.
      lembra(w,b,f){
        const X=TIMES.lembra,{home,toward}=palco(b,f);
        const cues=[cue(0,()=>sfx(w,'weakReach')),cue(X.cresce,()=>efeito.cresce(w,b))];
        return{end:X.end,strikes:[],cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.desiste)return cena(f,'treme',.42*Math.sin(Math.PI*span(t,X.ergue,X.desiste+.2)));
          idleFoe(w,b,f);
        },cam:t=>t<X.end-.2?{x:home.x,y:home.y,z:22,zoom:1.42,rate:3}:null};
      },
      desespero(w,b,f,scale=1){
        const X=TIMES.desespero,{home,h,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'orven_desespero',X,{element:'moon'});efeito.mingua(w,b);sfx(w,'voidHand');}),...X.hit.map((t,i)=>cue(t-.03,()=>sfx(w,i===2?'voidCrush':'voidGrab')))];
        return{end:X.end,strikes:blocks(f,'desespero',scale),cues,pose(w,t){
          foeAt(f,home.x,home.y,toward);
          if(t<X.hit[2]+.3)return cena(f,'grita',span(t,0,X.hit[2]+.3));
          idleFoe(w,b,f);
        },cam:t=>t<X.hit[0]-.2?{x:home.x,y:home.y,z:26,zoom:1.24,rate:6}:t<X.hit[2]+.3?{x:h.x,y:h.y,z:30,zoom:1.16,rate:7}:null};
      },
      // A coroa racha e cai, o capuz escorrega, e o que sobra é um homem de joelhos em volta de uma vela.
      quedaOrven(w,b,f){
        const X=TIMES.quedaOrven,{home,toward}=palco(b,f);
        const cues=[cue(0,()=>{scene(w,b,f,'orven_queda',X,{element:'moon'});w.events.push({type:'orvenCai'});sfx(w,'crownCrack');}),cue(X.racha,()=>sfx(w,'crownCrack')),cue(X.coroa,()=>{f.e.semCoroa=true;}),cue(X.quebra,()=>{sfx(w,'crownBreak');efeito.levaTodos(w,b);}),cue(X.joelhos+.3,()=>sfx(w,'kneeFall')),cue(X.vela,()=>sfx(w,'candleSmall'))];
        return{end:X.end,strikes:[],cues,pose(w,t){
          const treme=t<X.coroa?Math.sin(t*58)*(t<X.racha?.7:1.4):0;foeAt(f,home.x+treme,home.y-treme,toward);
          if(t<X.coroa)return cena(f,'racha',span(t,X.treme,X.coroa));
          if(t<X.vela)return cena(f,'cai',span(t,X.coroa,X.vela));
          idleFoe(w,b,f);
        },cam:t=>t<X.coroa?{x:home.x,y:home.y,z:74,zoom:1.44,rate:3}:t<X.joelhos?{x:home.x,y:home.y,z:40,zoom:1.3,rate:5}:t<X.end-.3?{x:home.x,y:home.y,z:20,zoom:1.5,rate:2.4}:null,cine:t=>t<X.end-.25};
      },
    };
  }
  const chamando=t=>t<.6?['chama',t/.6*.8]:['comanda',(t*1.1)%1];
  const PREP={hVigia:chamando,hRegente:chamando,hCervo:chamando,hGuardia:chamando,ninguem:t=>t<.6?['abre',t/.6]:['mostra',(t*1.1)%1]};
  const api={TIMES,MOVES,HERDEIROS,roteiro,create,PREP};
  root.AuroraRegentMoves=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

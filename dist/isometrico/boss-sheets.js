/* Chefes em tempo real (0.53): as folhas pintadas por tools/battle-frames (vigia.py, regente.py, …), a escolha do quadro
 * pelo estado do combate e a queda, que fica em cena depois que o chefe sai da lista de inimigos. Nada aqui muda a luta. */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,V='?v=0.65.1',R=Math.round,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ATLAS=root.AuroraBossAtlas,loaded={},cells={},hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);};
  function load(type){
    if(loaded[type])return loaded[type];
    const L=loaded[type]={ready:false,sheet:new Image(),white:null,cold:null};
    L.done=new Promise((resolve,reject)=>{L.sheet.onload=()=>{
      const tint=(color,alpha)=>{const c=document.createElement('canvas');c.width=L.sheet.width;c.height=L.sheet.height;const g=c.getContext('2d');g.drawImage(L.sheet,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(0,0,c.width,c.height);return c;};
      if(ATLAS[type].leve){L.white=L.cold=L.sheet;L.ready=true;return resolve(L);} // folha grande: sem as cópias tingidas, quem a desenha faz o próprio clarão
      L.white=tint('#fff6dc',1);L.cold=tint('#9fdcff',.34);L.ready=true;resolve(L);
    };L.sheet.onerror=()=>reject(new Error('Não foi possível carregar o chefe: '+type));});
    L.done.catch(()=>{});
    L.sheet.src=new URL(ATLAS[type].src+V,base).href;
    return L;
  }
  const base=document.currentScript.src;
  // Um quadro solto (retratos e filmes): null enquanto a folha não chega.
  function cell(type,clip,i=0){
    const a=ATLAS[type],L=load(type),key=type+clip+i;if(!L.ready)return null;
    if(cells[key])return cells[key];
    const n=a.clips[clip][0]+i,c=document.createElement('canvas');c.width=a.w;c.height=a.h;c.getContext('2d').drawImage(L.sheet,n%a.cols*a.w,Math.floor(n/a.cols)*a.h,a.w,a.h,0,0,a.w,a.h);
    c.anchor=[a.ax,a.ay];return cells[key]=c;
  }
  function blit(g,type,n,x,y,flip,kind='sheet'){
    const a=ATLAS[type],img=load(type)[kind];
    g.save();g.imageSmoothingEnabled=false;g.translate(R(x),R(y));if(flip)g.scale(-1,1);
    g.drawImage(img,n%a.cols*a.w,Math.floor(n/a.cols)*a.h,a.w,a.h,-a.ax,-a.ay,a.w,a.h);g.restore();
  }
  // Quadro de um chefe plantado: respira, mira, dispara, ergue os braços, golpeia o chão, muda de fase.
  function pick(type,e,w,reduced){
    const C=ATLAS[type].clips,st=w.bossState||{},ph=st.phase||1,cfg=root.AuroraCombat.enemyTuning(e),time=w.time;
    const id=k=>C[k+ph]?k+ph:C[k]?k:'idle'+ph,at=(k,u)=>{const [a,n]=C[id(k)];return a+Math.min(n-1,Math.floor(clamp(u)*n));};
    const wave=time-(st.waveAt??-9),shift=ph>1?time-(st.phaseAt??-9):9;
    if(shift<.9&&!st.cast)return at('shift',shift/.9);
    if(st.cast){const t=st.cast.t;return t<.5?at('cast',t/.5):t<.77?at('hold',((t-.5)*14%4)/4):at('slam',0);}
    if(ph===3&&C.slamL3&&wave>=.27&&wave<.46)return at('slamL',(wave-.27)/.1);
    if(wave<.36)return at('slam',wave<.09?.4:.9);
    if(wave<.66&&e.state!=='telegraph')return at('back',(wave-.36)/.3);
    if(e.state==='telegraph')return at('aim',e.t/((cfg.telegraph||.6)*.92));
    if(e.state==='recover')return at('fire',e.t/Math.min(.5,cfg.recover||.5));
    if(time-e.hitAt<.13&&!reduced)return at('hurt',0);
    if(e.forestMoving&&C['walk'+ph]&&!reduced){const [a,n]=C['walk'+ph];return a+Math.floor((e.forestTravel||0)/38*n)%n;}
    return reduced?C['idle'+ph][0]:C['idle'+ph][0]+Math.floor(time*(6+ph))%C['idle'+ph][1];
  }
  function draw(type,g,e,q,w,reduced){
    if(e.dying>=0){fall(type,e,w);return false;}
    const L=load(type),st=w.bossState||{};
    // O lado da mira só muda quando ele começa a mirar: parado, o corpo não fica virando no lugar.
    if(e.forestFace!==undefined)e.bossFlip=e.forestFace;
    else if(e.aim&&(e.state==='telegraph'||e.bossFlip===undefined))e.bossFlip=M.worldToScreen({x:e.aim.x-e.x,y:e.aim.y-e.y+22}).x>0;
    if(!L.ready)return false;
    const n=pick(type,e,w,reduced),flash=w.time-e.hitAt<.085;
    const hold=st.cast&&!reduced&&st.cast.t>.5&&st.cast.t<.77?(Math.floor(w.time*40)%2):0;
    blit(g,type,n,q.x+hold,q.y,!!e.bossFlip,flash?'white':e.chilled>0?'cold':'sheet');
    mark(w,type,n,q.x+hold,q.y,!!e.bossFlip,st.cast?.44:.3);
    return true;
  }
  // Depois da sombra do salão, o chefe recebe a própria luz de volta: o mesmo quadro somado, ponto sobre ponto.
  const marks=[];
  function mark(w,type,n,x,y,flip,k=.3){if(marks.length&&marks[0].w!==w)marks.length=0;marks.push({type,n,x,y,flip,k,w});}
  function relight(g,w){const list=marks.splice(0).filter(l=>l.w===w);if(!list.length)return;g.save();g.globalCompositeOperation='lighter';for(const l of list){g.globalAlpha=l.k;if(l.pinta){l.pinta(g,l.k);continue;}blit(g,l.type,l.n,l.x,l.y,l.flip);}g.restore();}
  const GLOWS={vigia:[[96,190,178],[150,112,220],[232,104,92]],regente:[[90,190,130],[214,110,180],[236,140,64]],cervalAntigo:[[96,196,170],[84,160,236],[240,176,84]]};
  function light(w){const e=w.enemies.find(e=>e.boss&&e.dying<0),t=e&&(e.type==='sentinela'?'vigia':e.type),c=GLOWS[t];if(!c)return[];
    return[{x:e.x,y:e.y,z:34,radius:w.bossState?.cast?136:112,color:c[(w.bossState?.phase||1)-1],soft:true}];}
  /* ---------- A queda ---------- */
  const DOWN=1.25,REST=2.7,GONE=3.9;
  function fall(type,e,w){if(w.bossFall?.id!==e.id||w.bossFall.room!==w.room)w.bossFall={type,id:e.id,phase:w.bossState?.phase,x:e.x,y:e.y,flip:!!e.bossFlip,at:w.time,room:w.room};}
  function corpse(w){const c=w.bossFall;return c&&c.room===w.room&&w.time-c.at<GONE&&w.time>=c.at?c:null;}
  const EMBER={vigia:['#ff8068','#ffcc98','#cc3a58','#c49a4c'],regente:['#ff9a34','#ffe08a','#8c3428','#d49c68'],guardia:['#ffffff','#b8e8f4','#70b8dc','#ffd890'],cerval:['#ffc048','#fff0a0','#d47c34','#dcb478'],guardiao:['#7ce4e0','#a4a650','#b8834c','#808c8c']};
  function drawCorpse(g,q,w,c,reduced,dots=EMBER[c.type]){
    const t=w.time-c.at,a=ATLAS[c.type],[from,count]=a.clips.dying3||a.clips.dying,L=load(c.type);if(!L.ready)return;
    const n=from+Math.min(count-1,Math.floor(t/DOWN*count)),gone=clamp((t-REST)/(GONE-REST));
    const jolt=!reduced&&t<.4?(Math.floor(t*36)%2?1:-1):0;
    root.AuroraTurnBattleArt?.shadow(g,q.x,q.y-2,R(32*(1-gone)));
    if(!gone){blit(g,c.type,n,q.x+jolt,q.y,c.flip,t<.07?'white':'sheet');}
    else{ // some de cima para baixo, solto em fagulhas
      const cut=R(a.h*(.35+.65*gone));g.save();g.beginPath();g.rect(q.x-a.w,q.y-a.ay+cut,a.w*2,a.h-cut);g.clip();g.globalAlpha=1-gone*.5;blit(g,c.type,n,q.x,q.y,c.flip);g.restore();
      if(!reduced)for(let i=0;i<46;i++){const b=hash(i)*.8,v=gone-b;if(v<0||v>.32)continue;const k=v/.32;g.globalAlpha=1-k;g.fillStyle=dots[i%dots.length];g.fillRect(R(q.x+(hash(i*3)-.5)*a.w*.62+Math.sin(i+v*20)*3),R(q.y-a.ay+a.h*(.35+.65*b)-k*34),i%4?1:2,i%4?1:2);}
      g.globalAlpha=1;
    }
  }
  // Quadros de um estado, no formato que as criaturas da floresta usam.
  function frames(type,clip){const n=ATLAS[type].clips[clip][1];return Array.from({length:n},(_,i)=>cell(type,clip,i));}
  function portrait(g,type,size,clip='idle1'){
    const im=cell(type,clip);if(!im)return false;
    const [x,y,w,h]=root.AuroraCreatures.bounds(im),s=Math.min((size-4)/w,(size-4)/h);g.imageSmoothingEnabled=false;
    g.drawImage(im,x,y,w,h,R((size-w*s)/2),R((size-h*s)/2),R(w*s),R(h*s));return true;
  }
  // Quem tem folha própria (Orven) pede de volta a sua luz com a própria pintura.
  function marca(w,pinta,k){marks.push({w,pinta,k});}
  root.AuroraBossSheets={marca,relight,mark,light,load,frames,fall,cell,blit,draw,pick,corpse,drawCorpse,portrait,ATLAS};
})(window);

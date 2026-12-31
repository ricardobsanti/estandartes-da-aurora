/* Arte da batalha por turnos (0.50).
 *  - O Ermitão do Arquivo: caranguejo que carrega uma torre de biblioteca, em quadros de pixel art
 *    pintados um a um (tools/battle-frames → assets/ermitao.png);
 *  - A Moreia-Lanterna, que mora no poço da cisterna (tools/battle-frames/moreia.py → assets/moreia.png);
 *  - Embaixo dos personagens: salão que escurece nas técnicas e círculos de runas; luzes próprias da luta;
 *  - Sobre a cena: travas do golpe em preparo, cursor do alvo, lumes e os
 *    efeitos de battle-fx.js;
 *  - Na tela: bordas escurecidas em pontilhado (Bayer). */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,TB=root.AuroraTurnBattle;
  const P=(o,x,y,z=0)=>root.AuroraRoomArt.point(o,x,y,z);
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ink='#131e2b',inkSoft='#2b2234';
  const gold='#f0bf76';
  const GLOW=[['#c9673e','#ffb45c'],['#5c86c9','#9fd0ff'],['#86b24f','#d2f08a'],['#d8a64a','#ffe49a'],['#8a6fc4','#cdb4ff'],['#4fb3a8','#a8f2e0']];

  /* ---------- Folhas de quadros dos mini-chefes, pintadas por tools/battle-frames ----------
   * head: placa das travas; hold: até onde vai a sombra; lamp: centro do lampião em cada quadro. */
  const SHEET={w:114,h:104,cols:10,ax:69,ay:93,clips:{sleep:[0,6],wake:[6,11],idle:[17,10],fury:[27,8],walk:[35,8],raise:[43,4],snap:[47,3],heave:[50,7],slam:[57,5],cast:[62,5],casting:[67,8],release:[75,6],stagger:[81,6],hurt:[87,1],dying:[88,7]}};
  const Fx=root.AuroraBattleFx;
  const EEL={w:140,h:140,cols:10,ax:93,ay:139,clips:{sleep:[0,8],wake:[8,10],idle:[18,10],fury:[28,8],raise:[36,5],snap:[41,6],spit:[47,6],cast:[53,5],casting:[58,8],release:[66,6],stagger:[72,6],hurt:[78,1],dying:[79,8]},
    lamp:[[77,112],[78,113],[79,113],[80,113],[79,112],[78,111],[77,111],[77,111],[77,129],[77,146],[77,135],[76,109],[74,78],[73,53],[72,42],[66,46],[54,52],[47,56],[47,55],[49,56],[50,57],[51,57],[51,57],[49,57],[47,56],[46,55],[45,55],[46,55],[45,57],[48,58],[50,60],[49,60],[47,60],[44,58],[42,57],[43,56],[50,55],[56,51],[64,47],[70,43],[72,42],[51,63],[29,85],[28,88],[33,80],[42,64],[47,56],[51,54],[60,49],[69,45],[73,42],[47,55],[47,55],[50,54],[57,49],[65,43],[72,38],[75,36],[71,40],[73,41],[75,42],[74,42],[73,42],[71,41],[69,40],[69,40],[73,39],[75,36],[64,44],[54,52],[62,46],[71,41],[42,77],[45,79],[46,80],[44,80],[41,78],[40,77],[57,54],[57,60],[72,42],[72,57],[73,71],[73,87],[73,107],[73,128],[73,150]]};
  // Bote do poço: folha larga, porque o corpo passa em arco por cima da mureta. steps: [quadros, duração] de cada fase
  // (encolhe, tensiona, lança, morde, recua), no mesmo compasso de MOVES.bote.
  const LUNGE={src:'assets/moreia-bote.png?v=0.51.1',w:308,h:168,cols:8,ax:261,ay:139,steps:[[6,.42],[4,.3],[7,.28],[4,.28],[11,.82]],
    lamp:[[219,55],[226,53],[233,52],[239,50],[244,49],[246,49],[245,49],[243,49],[244,49],[242,49],[227,49],[192,48],[142,48],[95,61],[63,82],[39,98],[21,110],[21,110],[21,110],[21,110],[21,110],[28,105],[45,95],[69,79],[97,61],[134,48],[175,48],[212,48],[242,49],[232,52],[224,54],[218,55]]};
  const SHEETS={ermitao:{...SHEET,src:'assets/ermitao.png?v=0.50.3',head:[-36,-61],face:[34,59]},moreia:{...EEL,src:'assets/moreia.png?v=0.51.1',head:[-30,-112],face:[47,55]},bote:LUNGE};
  // Mini-chefes com arquivo próprio: folha (com head e face), draw e light. Ver ceifeira-art.js.
  const ACTORS={};
  // Quem é pintado por código não tem folha: rosto(g) faz o retrato de 24 pontos e head, a placa das travas.
  function register(type,{sheet,draw,light,rosto,head}){if(sheet)SHEETS[type]=sheet;ACTORS[type]={draw,light,rosto,head};}
  const loaded={};
  function build(type='ermitao'){
    if(loaded[type])return loaded[type];
    const L=loaded[type]={sheet:new Image(),white:null,ready:false},sheet=L.sheet;sheet.onload=()=>{
      // Silhueta clara para o clarão do golpe (feita uma vez, na chegada da folha).
      const white=L.white=document.createElement('canvas');white.width=sheet.width;white.height=sheet.height;
      const c=white.getContext('2d');c.drawImage(sheet,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff1cf';c.fillRect(0,0,white.width,white.height);L.ready=true;};
    sheet.src=SHEETS[type].src;
    return L;
  }

  function shadow(g,x,y,rx){ // sombra em degraus pontilhados
    for(let r=0;r<2;r++){g.fillStyle=r?'rgba(4,10,22,.34)':'rgba(4,10,22,.26)';const w=rx-r*7,h=w*.34;for(let j=-Math.round(h);j<=h;j++){const s=Math.round(w*Math.sqrt(Math.max(0,1-(j/h)**2)));g.fillRect(x-s,y+j,s*2,1);}}
  }
  // Quadro da folha para o estado: golpes tocam uma vez, repouso em ciclo.
  function pick(e,f,time,reduced){
    const C=SHEET.clips,t=e.t||0,once=(id,d)=>C[id][0]+Math.min(C[id][1]-1,Math.floor(clamp(t/d)*C[id][1])),loop=(id,fps)=>C[id][0]+(reduced?0:Math.floor(time*fps)%C[id][1]);
    if(e.dying>=0)return C.dying[0]+Math.min(C.dying[1]-1,Math.floor(e.dying*9));
    const st=e.state;
    if(st==='sleep')return loop('sleep',3.2);
    if(st==='wake')return once('wake',1.15);
    if(st==='walk')return loop('walk',13);
    if(st==='raise'||st==='windup')return once('raise',.26);
    if(st==='snap')return once('snap',.13);
    if(st==='heave')return once('heave',.66);
    if(st==='slam')return once('slam',.34);
    if(f?.recoil>0&&!['cast','release'].includes(st))return C.hurt[0];
    if(st==='cast')return t<.6?once('cast',.6):loop('casting',9);
    if(st==='casting')return loop('casting',9);
    if(st==='release')return t<.7?once('release',.7):loop('casting',9);
    if(st==='stagger'||st==='dizzy')return loop('stagger',9);
    return loop(f?.fury?'fury':'idle',f?.fury?11:8);
  }
  let ghost=null;
  function draw(g,e,q,w,reduced){
    if(ACTORS[e.type]){ACTORS[e.type].draw(g,e,q,w,reduced);return true;}
    if(e.type==='moreia'){eel(g,e,q,w,reduced);return true;}
    if(e.type!=='ermitao')return false;
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0;
    const {sheet,white,ready}=build();
    let dx=0,dy=0;
    if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=Math.round(d.x*5*f.recoil/.18);dy=Math.round(d.y*3*f.recoil/.18);}
    const death=e.dying>=0?clamp((e.dying-.55)/.95):0;
    shadow(g,q.x-3,q.y-4,Math.round(38*(1-death)));
    if(!ready)return true;
    const n=pick(e,f,time,reduced),sx=n%SHEET.cols*SHEET.w,sy=Math.floor(n/SHEET.cols)*SHEET.h;
    const flash=w.time-(e.hitAt??-9)<.07,img=flash?white:sheet;
    g.save();g.translate(Math.round(q.x+dx),Math.round(q.y+dy));if(flip)g.scale(-1,1);
    if(death>0){
      // Dissolve em luz de baixo para cima, por uma trama fixa de pontos.
      if(!ghost){ghost=document.createElement('canvas');ghost.width=SHEET.w;ghost.height=SHEET.h;}
      const c=ghost.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,SHEET.w,SHEET.h);c.drawImage(sheet,sx,sy,SHEET.w,SHEET.h,0,0,SHEET.w,SHEET.h);
      c.globalCompositeOperation='destination-out';c.fillStyle='#000';
      const edge=SHEET.h-death*(SHEET.h+50);
      for(let y=Math.max(0,Math.floor(edge));y<SHEET.h;y+=2)for(let x=(y>>1)%2;x<SHEET.w;x+=2)if(y>edge+50*Fx.hash(x*1.7+y*13.3))c.fillRect(x,y,2,2);
      c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,226,150,'+(.25+.5*death)+')';c.fillRect(0,0,SHEET.w,SHEET.h);
      g.drawImage(ghost,-SHEET.ax,-SHEET.ay);
    }else{
      g.drawImage(img,sx,sy,SHEET.w,SHEET.h,-SHEET.ax,-SHEET.ay,SHEET.w,SHEET.h);
      if(e.chilled>0&&!flash){g.globalAlpha=.13;g.drawImage(white,sx,sy,SHEET.w,SHEET.h,-SHEET.ax,-SHEET.ay,SHEET.w,SHEET.h);}
    }
    g.restore();
    if(e.state==='sleep'&&!reduced)for(let i=0;i<4;i++){
      const k=(time*.36+i/4)%1,x=q.x-29+Math.round(Math.sin(k*6+i)*3)+(i-1)*3,y=q.y-19-Math.round(k*24),r=i%2?3:2;
      g.globalAlpha=Math.sin(k*Math.PI);Fx.ring(g,x,y,r,r,'#c8f4f2');Fx.dot(g,x-1,y-1,'#ffffff');
    }
    g.globalAlpha=1;
    // Fúria: brasas que sobem do casco. Conjurando: tomos em órbita com rastro.
    if(f?.fury&&e.dying<0&&!reduced)for(let i=0;i<14;i++){const k=(time*.9+Fx.hash(i))%1;Fx.dot(g,q.x-38+Fx.hash(i*3)*76+Math.sin(time*5+i)*3,q.y-12-k*62,Fx.FIRE[k<.3?5:k<.6?3:1],i%4?1:2);}
    if(['cast','casting','release'].includes(e.state)&&e.dying<0){
      const n=6,grow=e.state==='cast'?clamp((e.t||0)/.7):e.state==='release'?clamp(1-(e.t||0)/.8):1;
      for(let i=0;i<n;i++){
        const a=(reduced?0:time*1.7)+i*Math.PI*2/n,at=b=>[q.x-2+Math.cos(b)*50*grow,q.y-44+Math.sin(b)*12*grow+Math.sin(b*2+i)*4];
        if(grow<.05)continue;
        for(let j=8;j>0;j--){const [x,y]=at(a-j*.045);Fx.dot(g,x,y,Fx.ARC[j<3?4:j<6?3:2],j<4?2:1);}
        const [x,y]=at(a);tome(g,Math.round(x)-4,Math.round(y)-3,i,true);
      }
    }
    return true;
  }
  /* ---------- Moreia-Lanterna ---------- */
  const once=(C,id,t,d)=>C[id][0]+Math.min(C[id][1]-1,Math.floor(clamp(t/d)*C[id][1]));
  function eelFrame(e,f,time,reduced){
    const C=EEL.clips,t=e.t||0,st=e.state,loop=(id,fps)=>C[id][0]+(reduced?0:Math.floor(time*fps)%C[id][1]);
    if(e.dying>=0)return once(C,'dying',e.dying,1.15);
    if(st==='sleep')return loop('sleep',5);
    if(st==='wake')return once(C,'wake',t,1.15);
    if(st==='raise')return once(C,'raise',t,.4);
    if(st==='snap')return once(C,'snap',t,.44);
    if(st==='spit')return once(C,'spit',t,.56);
    if(f?.recoil>0&&!['cast','release'].includes(st))return C.hurt[0];
    if(st==='cast')return t<.6?once(C,'cast',t,.6):loop('casting',9);
    if(st==='casting')return loop('casting',9);
    if(st==='release')return t<.9?once(C,'release',t,.9):loop('casting',9);
    if(st==='stagger')return loop('stagger',9);
    return loop(f?.fury?'fury':'idle',f?.fury?12:9);
  }
  // Onde está o lampião na tela, a partir da linha d'água do corpo.
  function lungeFrame(t){let at=0,n=0;for(const [count,d] of LUNGE.steps){if(t<at+d)return n+Math.floor((t-at)/d*count);at+=d;n+=count;}return n-1;}
  const eelSheet=e=>e.state==='bote'&&!(e.dying>=0)?LUNGE:EEL,eelPose=(e,f,time,reduced)=>eelSheet(e)===LUNGE?lungeFrame(e.t||0):eelFrame(e,f,time,reduced);
  function lampOf(e,f,time,reduced){const S=eelSheet(e),[x,y]=S.lamp[eelPose(e,f,time,reduced)];return{dx:x-S.ax+(S===EEL&&eelPose(e,f,time,reduced)<10?6:0),z:S.ay-y};}
  // Espuma em volta do que sai da água: metade de trás antes do corpo, metade da frente depois.
  function foam(g,x,y,rx,t,front,seed=0,rings=3,inside=()=>true){
    for(let r=0;r<rings;r++){
      const k=r?((t*.55+r*.5+seed)%1):0,a=rx+k*17,b=a*.42,n=Math.round(a*3);
      for(let i=0;i<n;i++){const v=i/n*Math.PI*2,s=Math.sin(v);if((s>0)!==front)continue;
        if(r&&Fx.hash(i*1.7+r*9)<.32+k*.6)continue;
        const j=r?0:Math.round(Math.sin(v*7+t*6)*.8);
        const px=x+Math.cos(v)*(a+j),py=y+s*(b+j*.5);if(!inside(px,py))continue;
        Fx.dot(g,px,py,r?(k<.5?'#7fc4c6':'#417c88'):Math.sin(v*5-t*5)>.1?'#f2fffa':'#a9e2de',r?1:2,1);}
    }
  }
  function eel(g,e,q,w,reduced){
    const time=w.time,t=reduced?0:time,f=w.battle?.foes.find(x=>x.e===e),low=e.state==='sleep';
    const S=eelSheet(e),reach=S===LUNGE,L=build(reach?'bote':'moreia'),n=eelPose(e,f,time,reduced),bob=reduced?0:Math.round(Math.sin(time*2.1));
    let dx=0,dy=0;
    if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=Math.round(d.x*4*f.recoil/.18);dy=Math.round(d.y*2*f.recoil/.18);}
    // Deitada na água (dormindo e no começo do despertar), fica no meio da boca, sem encostar na pedra.
    if(!reach&&n<10)dx+=6;
    const x=Math.round(q.x+dx),y=Math.round(q.y+dy),gone=e.dying>=0?clamp((e.dying-1)/.4):0,rx=(e.state==='sleep'?24:low?27:19)*(1-gone);
    // A mureta é de pedra: espuma, vulto e ondas só existem dentro da boca do poço.
    const inside=(px,py)=>Math.hypot((px-q.x)/Fx.WELL.rx,(py-q.y+3)/Fx.WELL.ry)<1;
    // Vulto do corpo debaixo da água.
    for(let j=-9;j<=9;j++){const s=Math.round(34*Math.sqrt(1-(j/9.5)**2));for(let i=-s;i<s;i++)if(((i+j&1)||Math.abs(i)<s*.62&&j%2)&&inside(x+4+i,y-2+j))Fx.dot(g,x+4+i,y-2+j,'#06141f');}
    foam(g,x+(low?-6:0),y-4,rx,t,false,e.id,e.state==='sleep'?1:3,inside);
    if(!L.ready)return;
    const [lx,ly]=S.lamp[n],ax=x-S.ax+lx,ay=y-S.ay+ly;
    // Sombra do corpo em arco: corre pela mureta e pela bacia, do poço até embaixo da cabeça.
    if(reach){const from=x-14,to=ax+16,drop=28/240;for(let sx=from;sx>to;sx--){const k=(from-sx)/Math.max(1,from-to),half=Math.round(7*Math.sqrt(Math.min(1,k*5,(1-k)*9+.2))),cy=Math.round(y+4+(from-sx)*drop);
      for(let j=-half;j<=half;j++)if((sx+cy+j&1)||Math.abs(j)<half*.6)Fx.dot(g,sx,cy+j,'rgba(3,9,18,.66)');}}
    const sx=n%S.cols*S.w,sy=Math.floor(n/S.cols)*S.h,flash=w.time-(e.hitAt??-9)<.07;
    if(gone<1)g.drawImage(flash?L.white:L.sheet,sx,sy,S.w,S.h,x-S.ax,y-S.ay+(low?bob:0),S.w,S.h);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;g.drawImage(L.white,sx,sy,S.w,S.h,x-S.ax,y-S.ay,S.w,S.h);g.globalAlpha=1;}
    foam(g,x+(low?-6:0),y-4,rx,t,true,e.id,e.state==='sleep'?1:3,inside);
    // Pingos que escorrem de quem acabou de sair da água.
    if(!low&&e.dying<0&&!reduced)for(let i=0;i<7;i++){const k=(time*1.3+Fx.hash(i+e.id))%1,z=70*Fx.hash(i*3.3);Fx.dot(g,x-14+Fx.hash(i*5.1)*34,y-6-z*(1-k*k),k<.7?'#c8f4f2':'#6fb7c4',1,2);}
    // No bote, a água do poço escorre do arco e pinga na bacia.
    if(reach&&!reduced)for(let i=0;i<16;i++){const u=Fx.hash(i*2.3+e.id),px=x-20+(ax-x+30)*u,k=(time*1.6+Fx.hash(i))%1,top=y-104+90*(2*u-.85)**2*(u>.42?1:.3);if(px<x-30)Fx.dot(g,px,top+(y+8-top)*k*k,k<.7?'#c8f4f2':'#6fb7c4',1,k>.4?3:2);}
    if(gone<1){
      // Conjurando, o lampião puxa gotas de luz da cisterna inteira e solta anéis.
      if(['cast','casting','release'].includes(e.state)&&e.dying<0){
        const grow=e.state==='cast'?clamp((e.t||0)/.7):1;
        for(let i=0;i<26;i++){const k=(t*.8+Fx.hash(i))%1,a=Fx.hash(i*3.1)*Math.PI*2+k*1.6,r=(1-k)*(52+20*Fx.hash(i*7))*grow;if(r>5)Fx.dot(g,ax+Math.cos(a)*r,ay+Math.sin(a)*r*.7,Fx.SUN[k<.4?2:k<.75?3:4],k>.6?2:1);}
        for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*.7,l=(i%2?9:15)*grow+Math.sin(t*9+i)*2;Fx.ray(g,ax,ay,a,8,8+l,2.2,[Fx.SUN[1],Fx.SUN[3],Fx.SUN[4]]);}
      }
      if(f?.fury&&e.dying<0&&!reduced)for(let i=0;i<8;i++){const k=(time*.9+Fx.hash(i))%1;Fx.dot(g,ax-7+Fx.hash(i*3)*14+Math.sin(time*5+i)*2,ay-6-k*26,Fx.FIRE[k<.3?5:k<.6?3:1],i%3?1:2);}
    }
  }
  // O que as cenas dos golpes precisam: do chão para a tela, a Aurora e o companheiro.
  const palco=(w,o)=>({p:e=>P(o,e.x,e.y,M.elevation(e.x,e.y)),hero:w.hero,pet:w.battle.ally?.p,boss:w.battle.boss.e});
  // O que se pinta no chão termina na mureta: recorta pelas duas beiras da frente da sala.
  function beira(g,w,o){
    const c=w.room.bounds;if(!c)return;const a=P(o,c.x0,c.y1),m=P(o,c.x1,c.y1),d=P(o,c.x1,c.y0);
    g.beginPath();g.moveTo(a.x-40,-400);g.lineTo(a.x-40,a.y);g.lineTo(a.x,a.y);g.lineTo(m.x,m.y);g.lineTo(d.x,d.y);g.lineTo(d.x+40,d.y);g.lineTo(d.x+40,-400);g.closePath();g.clip();
  }
  // Embaixo dos personagens: escurece o salão nas técnicas e acende os círculos do chão.
  let dim=0;
  function under(g,w,o,view,reduced){
    const b=w.battle;if(!b){dim=0;return;}
    const h=w.hero,cast=b.foes.find(f=>f.cast&&!f.dead),deep=b.act?.duo?.62*clamp(b.act.t/.3):h.state==='special'?.6:h.state==='skill'?.5:b.boss.e.state==='cast'||b.boss.e.state==='release'?.46:cast?.34:.22;
    dim+=((b.phase==='victory'||b.phase==='outro'?0:deep)-dim)*.12;
    if(dim>.01){g.fillStyle='rgba(6,8,28,'+dim.toFixed(3)+')';g.fillRect(-20,-20,view.w+40,view.h+40);}
    const t=reduced?0:w.time;
    for(const f of b.foes)if(!f.dead&&(['cast','casting','release'].includes(f.e.state)||f.cast)){
      const q=P(o,f.e.x,f.e.y,M.elevation(f.e.x,f.e.y)),k=f.e.state==='cast'?clamp((f.e.t||0)/.6):f.e.state==='release'?clamp(1.6-(f.e.t||0)):1;
      Fx.circle(g,{x:q.x-4,y:q.y-4},f.def.boss?54:28,t,k*(2-k),['ceifeira','caracol','cavaleiro','urutau','fornalha','sineiro','carneiro','aranha','monge','acendedor','tecela','orven'].includes(f.type)?root.AuroraStrikeFx.tones({caracol:'wine',cavaleiro:'rose',urutau:'moon',fornalha:'fire',sineiro:'wild',carneiro:'water',aranha:'glass',monge:'wild',acendedor:'fire',tecela:'glass',orven:'moon'}[f.type]||'glass').slice(1):f.fury?Fx.FIRE.slice(1):f.def.swims?Fx.SUN:Fx.ARC);
    }
    g.save();beira(g,w,o);for(const f of b.fx)if(f.kind==='scene')root.AuroraStrikeFx.scene(g,f,palco(w,o),'under');g.restore();
    const one=b.phase==='command'&&b.who==='pet'&&b.ally?b.ally.p:h,q=P(o,one.x,one.y,M.elevation(one.x,one.y));
    if(b.phase==='command'){Fx.ring(g,q.x,q.y+1,17+Math.sin(t*4),6.5,'#ffe9a0',.35,Math.floor(t*5));Fx.ring(g,q.x,q.y+1,13,5,'#c98a3a',.5,3);}
    if(h.state==='special'||h.state==='skill'&&!(b.act?.cena&&h.skillReleased))Fx.circle(g,{x:q.x,y:q.y+1},h.state==='special'?62:44,t*1.6,clamp((h.t||0)/.3),b.act?.duo?root.AuroraPets.ELEMENTS[b.act.element].tones.slice(1):h.state==='special'?Fx.SUN:h.skill==='frost'?Fx.ICE:Fx.FIRE.slice(1));
  }
  // Luzes de verdade: lampiões da torre, conjuração, técnicas e explosões clareiam o salão.
  function lights(w){
    const b=w.battle,out=[],boss=b?b.boss.e:w.enemies.find(e=>TB.isBoss(e.type));
    if(!boss||boss.dying>.8)return out;
    const at=(e,sx,z,radius,color)=>{const d=TB.fromScreen(sx,0);out.push({x:e.x+d.x,y:e.y+d.y,z,radius,color,soft:true});};
    const cast=['cast','casting','release'].includes(boss.state),n=Math.sin(w.time*9)*2;
    if(ACTORS[boss.type])ACTORS[boss.type].light(at,boss,b,w.time);
    else if(boss.type==='moreia'){
      const f=b?.boss,l=lampOf(boss,f,w.time,false),flare=boss.state==='release'?1:0;
      at(boss,l.dx,l.z,cast?138+flare*46+n*2:104+n,f?.fury?[190,70,50]:cast?[255,214,130]:[176,132,72]);
    }else at(boss,-20,25,cast?120:92+n,cast?[104,74,170]:[112,76,40]);
    if(b){const h=w.hero;
      if(b.ally&&!b.ally.p.fairy)at(b.ally.p,0,16,84,[164,146,112]);
      const j=b.fx.find(f=>f.kind==='scene');
      out.push({x:b.focus.x,y:b.focus.y,z:4,radius:200,color:b.orven&&!b.boss.dead&&(b.orven.parte>1)&&!j?b.orven.parte===3?[34,28,44]:[70,50,118]:j?.id==='orven_ninguem'?[22,14,44]:j?.id==='orven_queda'?[34,26,52]:j?.id==='giro'?[26,24,34]:j?.id==='urutau_noite'?[16,20,40]:j?.id==='fornalha_engole'?[22,16,26]:b.boss.fury&&!b.boss.dead?[96,44,48]:[52,74,104],soft:true}); // o chão da arena aceso; dentro do anel de fogo, mais baixo, para não lavar a Aurora
      if(j){const l=root.AuroraStrikeFx.light(j);at(l.at,0,24,l.radius,l.color);}
      const f=j?null:b.fx.find(f=>['blaze','ice','pillar','tome'].includes(f.kind)&&(f.kind!=='tome'||f.t>f.hit*.6));
      if(f){const e=f.foe?f.foe.e:f;at(e,0,24,150,f.kind==='blaze'||f.kind==='tome'?[255,140,60]:f.kind==='ice'?[120,210,255]:[255,226,140]);}
      else if(h.state==='skill'||h.state==='special')at(h,0,20,130,h.state==='special'?[255,224,140]:h.skill==='frost'?[120,210,255]:[255,140,60]);
      else at(h,0,20,96,[150,120,78]);
    }
    return out;
  }
  function tome(g,x,y,k,big){
    const [dark,light]=GLOW[k%6],w=big?9:6,h=big?6:4;
    g.fillStyle=ink;g.fillRect(x-1,y-1,w+2,h+2);
    g.fillStyle=dark;g.fillRect(x,y,w,h);
    g.fillStyle=light;g.fillRect(x,y,w,1);
    g.fillStyle='#efe2c4';g.fillRect(x+w-2,y+1,1,h-1);
    g.fillStyle=gold;g.fillRect(x+1,y+Math.floor(h/2),w-3,1);
  }

  /* ---------- Sobre a cena ---------- */
  // Placa escura das travas; vermelha quando o golpe sai no próximo turno.
  function plate(g,x,y,w,urgent){
    g.fillStyle='#0a0d1c';g.fillRect(x-1,y,w+2,15);g.fillRect(x,y-1,w,17);
    g.fillStyle=urgent?'#a8443a':'#6f86a8';g.fillRect(x,y,w,15);g.fillStyle=urgent?'#4a1a24':'#182140';g.fillRect(x+1,y+1,w-2,13);g.fillStyle=urgent?'#6a2630':'#24305a';g.fillRect(x+1,y+1,w-2,1);
  }
  const LOCK_COLORS={corte:['#2a3442','#dfe7ea'],brasa:['#3d1f1c','#ffb45c'],gelo:['#1c2f3d','#a8ecff'],luz:['#3b3020','#ffe49a'],selo:['#241a40','#cdb8ff']};
  function lockIcon(g,x,y,type,broken){
    const [bg,fg]=LOCK_COLORS[type];
    g.fillStyle=inkSoft;g.fillRect(x,y+1,9,7);g.fillRect(x+1,y,7,9);
    g.fillStyle=broken?'#3a3a42':bg;g.fillRect(x+1,y+1,7,7);
    g.fillStyle=broken?'#77737a':fg;
    const dot=(a,b)=>g.fillRect(x+a,y+b,1,1);
    if(type==='corte'){for(let i=0;i<5;i++)dot(2+i,6-i);dot(2,7);dot(7,2);g.fillStyle=broken?'#5c5960':'#8fa2ad';dot(3,6);dot(4,5);}
    else if(type==='brasa'){dot(4,2);dot(3,3);dot(5,3);dot(3,4);dot(4,4);dot(5,4);dot(2,5);dot(3,5);dot(4,5);dot(5,5);dot(6,5);dot(3,6);dot(4,6);dot(5,6);g.fillStyle=broken?'#5c5960':'#fff1b4';dot(4,5);}
    else if(type==='gelo'){for(let i=2;i<=6;i++){dot(4,i);dot(i,4);}dot(2,2);dot(6,6);dot(6,2);dot(2,6);}
    else if(type==='selo'){for(let i=0;i<=2;i++){dot(4-i,2+i);dot(4+i,2+i);dot(4-i,6-i);dot(4+i,6-i);}g.fillStyle=broken?'#5c5960':'#ffffff';dot(4,4);} /* um losango: há um nome ali, não se diz qual */
    else{dot(4,1);dot(4,7);dot(1,4);dot(7,4);dot(2,2);dot(6,2);dot(2,6);dot(6,6);g.fillRect(x+3,y+3,3,3);g.fillStyle=broken?'#5c5960':'#fffbe4';dot(4,4);}
    if(broken){g.fillStyle=ink;dot(2,1);dot(3,2);dot(4,3);dot(4,4);dot(5,5);dot(6,6);dot(6,7);}
  }
  function lumeOrb(g,x,y,strong){
    g.fillStyle=strong?'rgba(255,214,120,.35)':'rgba(255,214,120,.18)';g.fillRect(x-2,y-1,5,3);g.fillRect(x-1,y-2,3,5);
    g.fillStyle=strong?'#ffe08a':'#f3c66b';g.fillRect(x-1,y-1,3,3);
    g.fillStyle='#fff7d6';g.fillRect(x,y,1,1);
  }
  function headOf(o,f){const e=f.e,q=P(o,e.x,e.y,M.elevation(e.x,e.y)),h=(SHEETS[f.type]||ACTORS[f.type])?.head;return h?{x:q.x+h[0],y:q.y+h[1]}:{x:q.x,y:q.y-f.def.height-12};}
  // part: 'fx' desenha os efeitos dentro da cena; 'tags', as etiquetas por cima da lente (texto nítido); sem part, tudo.
  function overlay(g,w,o,time,reduced,part){
    const b=w.battle;if(!b)return;
    const t=reduced?0:time,show=b.zoom>.6&&b.phase!=='victory'&&b.phase!=='outro';
    g.save();g.imageSmoothingEnabled=false;
    const h=w.hero,hq=P(o,h.x,h.y,M.elevation(h.x,h.y));
    if(part!=='tags'&&(b.shield>0||b.guard))Fx.volta(g,h,hq.x,hq.y,(k,frente)=>guards(k,b,hq,t,frente));
    // Lumes guardados giram em volta da Aurora; os escolhidos para o reforço brilham mais.
    if(part!=='tags'&&b.lumes)Fx.volta(g,h,hq.x,hq.y,(k,frente)=>{for(let i=0;i<b.lumes;i++){
      const a=t*2.2+i*Math.PI*2/Math.max(1,b.lumes),strong=i<b.boost;if((Math.sin(a)>=0)!==frente)continue;
      lumeOrb(k,Math.round(hq.x+Math.cos(a)*(strong?13:16)),Math.round(hq.y-17+Math.sin(a)*5),strong);
    }});
    if(show&&part!=='fx'){
      const list=TB.targets(b),target=b.phase==='command'&&b.menu.level==='target'?list[b.menu.target]:null;
      for(const f of b.foes){
        if(f.dead||f.e.dying>=0)continue;
        const head=headOf(o,f);
        // A ordem dos turnos fica na fila do painel; aqui em cima, só as travas de quem prepara um golpe forte.
        const locks=f.cast?.locks||[],wide=locks.length*10+5,x0=Math.round(head.x-wide/2),y0=head.y-13;
        if(locks.length)plate(g,x0,y0,wide,f.cast.turns<=1);
        locks.forEach((l,i)=>lockIcon(g,x0+3+i*10,y0+3,l.type,l.broken));
        if(f===target){
          const y=head.y+(locks.length?-22:f.def.boss?8:-2)+(reduced?0:Math.round(Math.sin(time*6)*1.5));
          g.fillStyle=inkSoft;g.fillRect(head.x-4,y-1,9,3);g.fillRect(head.x-3,y+2,7,1);g.fillRect(head.x-2,y+3,5,1);g.fillRect(head.x-1,y+4,3,1);
          g.fillStyle='#ffe9b4';g.fillRect(head.x-3,y,7,1);g.fillRect(head.x-2,y+1,5,1);g.fillRect(head.x-1,y+2,3,1);g.fillRect(head.x,y+3,1,1);
        }
      }
    }
    if(part!=='tags')for(const fx of b.fx)effect(g,w,o,b,fx,time,reduced);
    g.restore();
  }
  // Proteção que o companheiro deixou na Aurora: cristais (escudo), fuligem (véu) ou pedras (carapaça).
  function guards(g,b,q,t,frente){
    const kind=b.shield>0?'shield':b.guard?.kind;if(!kind)return;
    const n=kind==='veil'?16:kind==='shell'?6:5;
    for(let i=0;i<n;i++){
      const a=t*(kind==='veil'?2.6:1.3)+i/n*Math.PI*2,r=kind==='veil'?13+Fx.hash(i)*8:19,x=Math.round(q.x+Math.cos(a)*r),y=Math.round(q.y-(kind==='veil'?6+Fx.hash(i*3)*34:18)+Math.sin(a)*r*.36);
      if((Math.sin(a)>=0)!==frente)continue;
      if(kind==='shield')Fx.crystal(g,x,y+5,12,2.4,0);
      else if(kind==='veil'){Fx.dot(g,x,y,i%4?'#2a1d2a':'#0e0a12',i%3?2:3);if(i%5===0)Fx.dot(g,x,y-1,'#ff9a3c');}
      else{Fx.dot(g,x-3,y-3,'#1a1220',7,6);Fx.dot(g,x-2,y-2,'#6f7884',5,4);Fx.dot(g,x-2,y-2,'#aab4b8',4,1);Fx.dot(g,x,y-3,'#7da24a',3,1);}
    }
  }
  function effect(g,w,o,b,f,time,reduced){
    if(f.t<0)return;
    const C=root.AuroraCompanionArt;
    if(f.kind==='scene'){root.AuroraStrikeFx.scene(g,f,palco(w,o),'over');return;}
    if(f.kind==='petAura'){const h=f.pet?b.ally.p:w.hero,q=P(o,h.x,h.y,M.elevation(h.x,h.y));g.globalAlpha=Math.min(1,(f.life-f.t)/.3);Fx.volta(g,h,q.x,q.y,(k,frente)=>{C?.aura(k,f.element,q.x,q.y+2,f.t,19,46,26,frente);Fx.meia(k,q.y+1,frente,()=>Fx.ring(k,q.x,q.y+1,8+26*Math.min(1,f.t*2.2),3+10*Math.min(1,f.t*2.2),root.AuroraPets.ELEMENTS[f.element].tones[3],f.t,3,2));});g.globalAlpha=1;return;}
    if(f.kind==='petBloom'){const q=P(o,f.x,f.y,M.elevation(f.x,f.y)),T=root.AuroraPets.ELEMENTS[f.element].tones,u=Math.min(1,f.t/.4);if(f.t<.06){Fx.dot(g,q.x-10,q.y-24,'#ffffff',20,22);}C?.shot(g,f.element,{x:q.x,y:q.y-14},{x:q.x,y:q.y-14},1,Math.min(.29,f.t*.6+.01),f.seed,2);Fx.ring(g,q.x,q.y+1,6+24*u,2+9*u,T[3],f.t*1.4,f.seed,2);return;}
    if(f.kind==='petGuard'){const q=P(o,f.x,f.y,20);C?.shot(g,'water',q,q,1,Math.min(.29,f.t*.75+.01),f.seed,f.broke?2.4:1.6);return;}
    const k=f.t/(f.life||1);
    if(f.kind==='lume'){
      const e=clamp(f.t/f.life),s=P(o,f.x,f.y,22),d=P(o,f.tx,f.ty,22),arc=Math.sin(e*Math.PI)*26;
      lumeOrb(g,Math.round(s.x+(d.x-s.x)*e),Math.round(s.y+(d.y-s.y)*e-arc),true);
      return;
    }
    if(f.kind==='glint'){
      const q=P(o,f.x,f.y,f.z),r=Math.round(2+Math.sin(clamp(k)*Math.PI)*6);
      g.fillStyle='#fff6d2';g.globalAlpha=1-k*.6;
      g.fillRect(q.x-r,q.y,r*2+1,1);g.fillRect(q.x,q.y-r,1,r*2+1);
      g.fillStyle='#ffd27a';g.fillRect(q.x-1,q.y-1,3,3);g.globalAlpha=1;
      return;
    }
    if(f.kind==='lockBreak'){
      const foe=f.foe;if(!foe||foe.dead)return;
      const head=headOf(o,foe),n=foe.cast?.locks.length||1;
      Fx.FX.shatter(g,{x:Math.round(head.x-(n*10+5)/2+3+f.lock*10+4),y:head.y-6},f,f.t);return;
    }
    const paint=Fx.FX[f.kind];if(!paint)return;
    const e=f.foe?f.foe.e:f,p=(x,y)=>P(o,x,y,M.elevation(x,y)),q=p(e.x,e.y);
    if(f.z){q.y-=f.z;q.x+=f.dx||0;}
    paint(g,q,f,f.t,p,tome);
  }

  /* ---------- Na tela: bordas em pontilhado ---------- */
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let veil=null;
  function vignette(w,h){
    if(veil&&veil.width===w&&veil.height===h)return veil;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=(x-w/2)/(w/2),v=(y-h*.47)/(h/2),r=Math.hypot(u*.92,v*1.05);
      const k=clamp((r-.8)/.55)*.62;
      if(k*16>BAYER[(y&3)*4+(x&3)]+.5){const i=(y*w+x)*4;d[i]=4;d[i+1]=8;d[i+2]=16;d[i+3]=255;}
    }
    g.putImageData(im,0,0);veil=c;return c;
  }
  function screen(g,view,w,reduced){
    const b=w?.battle;if(!b||b.zoom<=0||(root.AuroraLens?.ready&&!root.AuroraLens.off))return; // com a lente, ela mesma fecha as bordas
    g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.55*b.zoom*b.zoom;
    g.drawImage(vignette(view.w,view.h),0,0);
    g.restore();
  }
  /* ---------- Retratos da fila de turnos (24 px), recortados dos próprios desenhos do jogo ---------- */
  const faces=new Map();
  function face(type){
    if(root.AuroraPets?.has(type))return root.AuroraCompanionArt.face(type);
    let c=faces.get(type);if(c?.done)return c;
    if(!c){c=document.createElement('canvas');c.width=c.height=24;faces.set(type,c);}
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const [deep,mid]={aurora:['#17343c','#24525a'],moreia:['#0f2c38','#1d4a56'],mariposa:['#2c2140','#46356a'],ermitao:['#3a1a2c','#5c2a38'],ceifeira:['#1c3430','#2e5448'],caracol:['#2c1830','#4c2a4a'],caramujo:['#2c1830','#4c2a4a'],cavaleiro:['#2a1424','#4c2234'],escudeiro:['#2a1424','#4c2234'],urutau:['#1a2038','#34406a'],fornalha:['#2a1a20','#4c2a2a'],fagulha:['#2a1a20','#4c2a2a'],sineiro:['#14282a','#2c4a40'],cincerro:['#14282a','#2c4a40'],carneiro:['#16233e','#33527c'],boneco:['#16233e','#33527c'],aranha:['#241a40','#46347a'],fiandeira:['#241a40','#46347a'],monge:['#1c1a34','#44406a'],acendedor:['#1a1416','#4e3b30'],tecela:['#1c1430','#4a3868'],orven:['#120c22','#3a2c62'],orvenVela:['#2a1c22','#5c4240'],mariposaoca:['#1a1416','#4e3b30'],escuro:['#07070f','#0f1020'],novico:['#16223e','#33527c'],badalo:['#2a1c18','#54402a'],apagavelas:['#1a1a34','#5a4a50'],ourico:['#1a2038','#34406a'],espinheiro:['#2a2440','#443a62'],esporeira:['#2a2440','#443a62']}[type]||['#1a2444','#2a3a62'];
    const back=()=>{g.fillStyle=deep;g.fillRect(0,0,24,24);g.fillStyle=mid;for(let y=0;y<24;y++)for(let x=(y&1);x<24;x+=2)if(Math.hypot(x-12,y-11)<10)g.fillRect(x,y,1,1);for(let y=5;y<18;y++){const s=Math.round(Math.sqrt(49-(y-11)**2));if(s>0)g.fillRect(12-s,y,s*2,1);}};
    const H=SHEETS[type];
    if(type==='escuro'){back();for(const x of[8,14]){g.fillStyle='#ffd27a';g.fillRect(x,10,2,3);}}
    else if(ACTORS[type]?.rosto){back();ACTORS[type].rosto(g);}
    else if(H){const L=build(type),n=H.clips.idle[0];if(!L.ready)return c;back();g.drawImage(L.sheet,n%H.cols*H.w+H.face[0],Math.floor(n/H.cols)*H.h+H.face[1],24,24,0,0,24,24);}
    else if(type==='aurora'){const im=root.AuroraRender?.assets?.aurora;if(!im?.width)return c;back();g.drawImage(im,44,50,24,24,0,0,24,24);}
    else{if(!root.AuroraMonsterArt?.has(type)||!root.AuroraBossSheets.load(type).ready)return c;back();root.AuroraMonsterArt.face(g,type);}
    c.done=true;return c;
  }
  // Câmera da batalha: perto o bastante para ver os golpes, longe o bastante para sobrar chão entre todos.
  const zoomFor=view=>view.w>=560?1.5:clamp(view.w/360,1.2,1.5);

  /* Direção de câmera: cada golpe diz o ponto do chão que importa (act.cam) e a câmera desliza até ele, sem
   * mostrar nada fora do quadro. Devolve o ponto fixo da aproximação, como o resto do jogo espera. */
  const cam={x:0,y:0,zoom:1,at:0,b:null};
  function director(w,view,near,reduced){
    const b=w.battle,half={x:view.w/2,y:view.h/2},now=performance.now()/1000,dt=Math.min(.05,Math.max(0,now-cam.at));cam.at=now;
    if(cam.b!==b){cam.b=b;cam.x=half.x;cam.y=half.y;cam.zoom=1;}
    const want=!reduced&&(b.phase==='act'||b.phase==='enemy')&&b.act?.cam?.(b.act.t)||null,small=view.w<560?.6:1;
    let fx=half.x,fy=half.y,z=1,rate=5.5;
    if(want){const q=root.AuroraIso.screenPoint(want.x,want.y,want.z||0);fx=q.x;fy=q.y;z=1+(want.zoom-1)*small;rate=want.rate||5;}
    const k=1-Math.exp(-rate*dt),Z=Math.max(1,near*(cam.zoom+=(z-cam.zoom)*k)),lim=(v,s)=>Math.max(s/2/Z,Math.min(s-s/2/Z,v));
    cam.x+=(lim(fx,view.w)-cam.x)*k;cam.y+=(lim(fy,view.h)-cam.y)*k;
    if(!want&&Math.abs(cam.zoom-1)<.004&&Math.hypot(cam.x-half.x,cam.y-half.y)<.6){cam.zoom=1;cam.x=half.x;cam.y=half.y;}
    if(Z<1.01)return{...half,zoom:Z};
    const x=lim(cam.x,view.w),y=lim(cam.y,view.h);
    return{x:(x*Z-half.x)/(Z-1),y:(y*Z-half.y)/(Z-1),zoom:Z};
  }

  // Aquece a vinheta do tamanho da tela antes da luta (montá-la custa ~10 ms): só em salas com mini-chefe.
  function warm(view,type){for(const el of['fire','water','earth','wild','wine','rose'])root.AuroraStrikeFx.load(el);if(!veil||veil.width!==view.w||veil.height!==view.h)vignette(view.w,view.h);build(type);if(type==='moreia')build('bote');const el={ceifeira:'glass',urutau:'moon'}[type];if(el)root.AuroraStrikeFx.load(el);}
  const api={register,shadow,face,build,draw,under,lights,overlay,screen,zoomFor,director,tome,lockIcon,warm,SHEET};
  root.AuroraTurnBattleArt=api;
})(window);

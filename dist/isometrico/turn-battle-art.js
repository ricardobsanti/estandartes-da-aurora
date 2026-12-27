/* Arte da batalha por turnos (0.50).
 *  - O Ermitão do Arquivo: caranguejo que carrega uma torre de biblioteca, em quadros de pixel art
 *    pintados um a um (tools/battle-frames → assets/ermitao.png);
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

  /* ---------- Ermitão: folha de quadros pintada por tools/battle-frames ---------- */
  const SHEET={w:114,h:104,cols:10,ax:69,ay:93,clips:{sleep:[0,6],wake:[6,11],idle:[17,10],fury:[27,8],walk:[35,8],raise:[43,4],snap:[47,3],heave:[50,7],slam:[57,5],cast:[62,5],casting:[67,8],release:[75,6],stagger:[81,6],hurt:[87,1],dying:[88,7]}};
  const Fx=root.AuroraBattleFx;
  let sheet=null,ready=false,white=null;
  function build(){
    if(sheet)return sheet;
    sheet=new Image();sheet.onload=()=>{
      // Silhueta clara para o clarão do golpe (feita uma vez, na chegada da folha).
      white=document.createElement('canvas');white.width=sheet.width;white.height=sheet.height;
      const c=white.getContext('2d');c.drawImage(sheet,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff1cf';c.fillRect(0,0,white.width,white.height);ready=true;};
    sheet.src='assets/ermitao.png?v=0.50.3';
    return sheet;
  }
  if(/prototipo=salao/.test(location.search))build();

  function shadow(g,x,y,rx){ // sombra em degraus pontilhados
    for(let r=0;r<2;r++){g.fillStyle=r?'rgba(4,10,22,.34)':'rgba(4,10,22,.26)';const w=rx-r*7,h=w*.34;for(let j=-Math.round(h);j<=h;j++){const s=Math.round(w*Math.sqrt(1-(j/h)**2));g.fillRect(x-s,y+j,s*2,1);}}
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
    if(e.type!=='ermitao')return false;
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0;
    build();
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
  // Embaixo dos personagens: escurece o salão nas técnicas e acende os círculos do chão.
  let dim=0;
  function under(g,w,o,view,reduced){
    const b=w.battle;if(!b){dim=0;return;}
    const h=w.hero,cast=b.foes.find(f=>f.cast&&!f.dead),deep=h.state==='special'?.6:h.state==='skill'?.5:b.boss.e.state==='cast'||b.boss.e.state==='release'?.46:cast?.34:.22;
    dim+=((b.phase==='victory'||b.phase==='outro'?0:deep)-dim)*.12;
    if(dim>.01){g.fillStyle='rgba(6,8,28,'+dim.toFixed(3)+')';g.fillRect(-20,-20,view.w+40,view.h+40);}
    const t=reduced?0:w.time;
    for(const f of b.foes)if(!f.dead&&['cast','casting','release'].includes(f.e.state)){
      const q=P(o,f.e.x,f.e.y,M.elevation(f.e.x,f.e.y)),k=f.e.state==='cast'?clamp((f.e.t||0)/.6):f.e.state==='release'?clamp(1.6-(f.e.t||0)):1;
      Fx.circle(g,{x:q.x-4,y:q.y-4},f.def.boss?54:28,t,k*(2-k),f.fury?Fx.FIRE.slice(1):Fx.ARC);
    }
    const q=P(o,h.x,h.y,M.elevation(h.x,h.y));
    if(b.phase==='command'){Fx.ring(g,q.x,q.y+1,17+Math.sin(t*4),6.5,'#ffe9a0',.35,Math.floor(t*5));Fx.ring(g,q.x,q.y+1,13,5,'#c98a3a',.5,3);}
    if(h.state==='special'||h.state==='skill')Fx.circle(g,{x:q.x,y:q.y+1},h.state==='special'?62:44,t*1.6,clamp((h.t||0)/.3),h.state==='special'?Fx.SUN:h.skill==='frost'?Fx.ICE:Fx.FIRE.slice(1));
  }
  // Luzes de verdade: lampiões da torre, conjuração, técnicas e explosões clareiam o salão.
  function lights(w){
    const b=w.battle,out=[],boss=b?b.boss.e:w.enemies.find(e=>e.type==='ermitao');
    if(!boss||boss.dying>.8)return out;
    const at=(e,sx,z,radius,color)=>{const d=TB.fromScreen(sx,0);out.push({x:e.x+d.x,y:e.y+d.y,z,radius,color,soft:true});};
    const cast=['cast','casting','release'].includes(boss.state),n=Math.sin(w.time*9)*2;
    at(boss,-20,25,cast?120:92+n,cast?[104,74,170]:[112,76,40]);
    if(b){const h=w.hero;
      out.push({x:b.focus.x,y:b.focus.y,z:4,radius:200,color:b.boss.fury&&!b.boss.dead?[96,44,48]:[52,74,104],soft:true}); // o chão da arena aceso
      const f=b.fx.find(f=>['blaze','ice','pillar','tome'].includes(f.kind)&&(f.kind!=='tome'||f.t>f.hit*.6));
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
  const LOCK_COLORS={corte:['#2a3442','#dfe7ea'],brasa:['#3d1f1c','#ffb45c'],gelo:['#1c2f3d','#a8ecff'],luz:['#3b3020','#ffe49a']};
  function lockIcon(g,x,y,type,broken){
    const [bg,fg]=LOCK_COLORS[type];
    g.fillStyle=inkSoft;g.fillRect(x,y+1,9,7);g.fillRect(x+1,y,7,9);
    g.fillStyle=broken?'#3a3a42':bg;g.fillRect(x+1,y+1,7,7);
    g.fillStyle=broken?'#77737a':fg;
    const dot=(a,b)=>g.fillRect(x+a,y+b,1,1);
    if(type==='corte'){for(let i=0;i<5;i++)dot(2+i,6-i);dot(2,7);dot(7,2);g.fillStyle=broken?'#5c5960':'#8fa2ad';dot(3,6);dot(4,5);}
    else if(type==='brasa'){dot(4,2);dot(3,3);dot(5,3);dot(3,4);dot(4,4);dot(5,4);dot(2,5);dot(3,5);dot(4,5);dot(5,5);dot(6,5);dot(3,6);dot(4,6);dot(5,6);g.fillStyle=broken?'#5c5960':'#fff1b4';dot(4,5);}
    else if(type==='gelo'){for(let i=2;i<=6;i++){dot(4,i);dot(i,4);}dot(2,2);dot(6,6);dot(6,2);dot(2,6);}
    else{dot(4,1);dot(4,7);dot(1,4);dot(7,4);dot(2,2);dot(6,2);dot(2,6);dot(6,6);g.fillRect(x+3,y+3,3,3);g.fillStyle=broken?'#5c5960':'#fffbe4';dot(4,4);}
    if(broken){g.fillStyle=ink;dot(2,1);dot(3,2);dot(4,3);dot(4,4);dot(5,5);dot(6,6);dot(6,7);}
  }
  function lumeOrb(g,x,y,strong){
    g.fillStyle=strong?'rgba(255,214,120,.35)':'rgba(255,214,120,.18)';g.fillRect(x-2,y-1,5,3);g.fillRect(x-1,y-2,3,5);
    g.fillStyle=strong?'#ffe08a':'#f3c66b';g.fillRect(x-1,y-1,3,3);
    g.fillStyle='#fff7d6';g.fillRect(x,y,1,1);
  }
  function headOf(o,f){const e=f.e,q=P(o,e.x,e.y,M.elevation(e.x,e.y));return f.def.boss?{x:q.x-36,y:q.y-61}:{x:q.x,y:q.y-f.def.height-12};}
  // part: 'fx' desenha os efeitos dentro da cena; 'tags', as etiquetas por cima da lente (texto nítido); sem part, tudo.
  function overlay(g,w,o,time,reduced,part){
    const b=w.battle;if(!b)return;
    const t=reduced?0:time,show=b.zoom>.6&&b.phase!=='victory'&&b.phase!=='outro';
    g.save();g.imageSmoothingEnabled=false;
    const h=w.hero,hq=P(o,h.x,h.y,M.elevation(h.x,h.y));
    // Lumes guardados giram em volta da Aurora; os escolhidos para o reforço brilham mais.
    if(part!=='tags')for(let i=0;i<b.lumes;i++){
      const a=t*2.2+i*Math.PI*2/Math.max(1,b.lumes),strong=i<b.boost;
      lumeOrb(g,Math.round(hq.x+Math.cos(a)*(strong?10:15)),Math.round(hq.y-22+Math.sin(a)*(strong?3:5)-(strong?6:0)),strong);
    }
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
  function effect(g,w,o,b,f,time,reduced){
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
    let c=faces.get(type);if(c?.done)return c;
    if(!c){c=document.createElement('canvas');c.width=c.height=24;faces.set(type,c);}
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const [deep,mid]={aurora:['#17343c','#24525a'],ermitao:['#3a1a2c','#5c2a38']}[type]||['#1a2444','#2a3a62'];
    const back=()=>{g.fillStyle=deep;g.fillRect(0,0,24,24);g.fillStyle=mid;for(let y=0;y<24;y++)for(let x=(y&1);x<24;x+=2)if(Math.hypot(x-12,y-11)<10)g.fillRect(x,y,1,1);for(let y=5;y<18;y++){const s=Math.round(Math.sqrt(49-(y-11)**2));if(s>0)g.fillRect(12-s,y,s*2,1);}};
    if(type==='ermitao'){build();if(!ready)return c;back();g.drawImage(sheet,SHEET.clips.idle[0]%SHEET.cols*SHEET.w+34,Math.floor(SHEET.clips.idle[0]/SHEET.cols)*SHEET.h+59,24,24,0,0,24,24);}
    else if(type==='aurora'){const im=root.AuroraRender?.assets?.idle;if(!im?.width)return c;back();g.drawImage(im,12,8,24,24,0,0,24,24);}
    else{const im=root.AuroraCreatures?.build()[type]?.walk?.[0];if(!im)return c;back();
      const [x,y,w,h]=root.AuroraCreatures.bounds(im);g.save();g.translate(24,0);g.scale(-1,1);g.drawImage(im,x+w-27,y-1,24,24,0,0,24,24);g.restore();}
    c.done=true;return c;
  }
  // Câmera da batalha: perto o bastante para ver os golpes, longe o bastante para sobrar chão entre todos.
  const zoomFor=view=>view.w>=560?1.5:clamp(view.w/360,1.2,1.5);

  // Aquece a vinheta do tamanho da tela antes da luta (montá-la custa ~10 ms): só em salas com mini-chefe.
  function warm(view){if(!veil||veil.width!==view.w||veil.height!==view.h)vignette(view.w,view.h);build();}
  const api={face,build,draw,under,lights,overlay,screen,zoomFor,tome,lockIcon,warm,SHEET};
  root.AuroraTurnBattleArt=api;
})(window);

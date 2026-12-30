/*
 * Cenas de fim de capítulo (0.38) — continuam a história do prólogo no formato de quadrinho
 * animado da intro: texturas animadas, legendas de cinema, câmera e letterbox.
 *
 * DOIS MODOS
 *  1. Folha ilustrada (preferido, mesma qualidade da intro): se existir
 *     kalandra/assets/capitulo-<id>.png (1536×1024, 2×2 quadros de 768×512, igual a prologo.png),
 *     os quatro primeiros planos usam esses quadros com câmera (zoom/foco), como em intro.js.
 *     A folha capitulos-epilogos.png completa o diálogo da Iara e o plano de conclusão.
 *     Os prompts de cada quadro estão em docs/CENAS-DE-CAPITULO.md.
 *  2. Reserva procedural: sem a folha, cada plano é pintado em pixel art de baixa resolução
 *     com os sprites do jogo (Vigia, Regente, Aurora, Iara).
 *
 * NOTA PARA QUEM FOR MELHORAR (registrada a pedido do autor do jogo):
 *  - O modo 2 ficou aquém da intro. Os cenários (salão do Arquivo, estufa, quarto, cidade,
 *    Orven) são desenhados por código e não têm o acabamento de uma ilustração; o autor
 *    achou estas animações fracas. O caminho recomendado é gerar as folhas do modo 1.
 *  - Pontos fracos conhecidos do modo 2: Orven é uma silhueta simples; a dissolução dos chefes
 *    é um efeito de partículas genérico; os sinos e o domo do título são formas básicas;
 *    não há animação de personagem além da respiração (Aurora não reage, não anda).
 *  - No modo ilustrado, capitulos-epilogos.png completa a conversa e o encerramento dos dois capítulos.
 *    Todos os seis planos permanecem ilustrados; a reserva procedural só é usada sem a folha principal.
 */
(function(root){
  'use strict';
  const LH=180,TAU=Math.PI*2;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
  const out=k=>1-(1-clamp(k,0,1))**3;
  const lerp=(a,b,k)=>a+(b-a)*k;
  const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  const K=()=>root.KalandraAudio,E=()=>root.KalandraAudio?.engine;

  let el,pix,pg,view,g,buf,b,W=0,H=0,dpr=1,raf=0,last=0,clock=0,running=false,story=null,shot=-1,shotAt=0,onDone=null;
  let typed={},lastBlip=0,shake=0,hold=0,holding=false,pressAt=0,padPrev=false,padHold=0,cues=new Set(),motes=[];

  let sceneBus=null;
  function stopSceneSound(){if(!sceneBus)return;const bus=sceneBus,e=E();sceneBus=null;if(e?.ctx){const at=e.ctx.currentTime;bus.gain.cancelScheduledValues(at);bus.gain.setValueAtTime(bus.gain.value,at);bus.gain.linearRampToValueAtTime(0,at+.035);}setTimeout(()=>bus.disconnect(),50);}
  /* ---------- Som: sinos, zumbidos e amostras do jogo ---------- */
  function sound(kind){
    const e=E();if(!e?.live||film)return;
    const at=e.ctx.currentTime;if(!sceneBus){sceneBus=e.gainNode(1);sceneBus.connect(e.buses.sfx);}const bus=sceneBus;
    if(kind==='bells')[57,64,69,64,72].forEach((m,i)=>e.bell(bus,m,at+i*.42,.07,i%2?.4:-.4,3.2));
    else if(kind==='chime')[76,81,84,88].forEach((m,i)=>e.bell(bus,m,at+i*.11,.035,0,1.8));
    else if(kind==='low'){e.tone(bus,{f:55,end:41,at,a:.3,d:2.6,v:.09});e.tone(bus,{f:82.4,end:61,at,a:.4,d:2.4,v:.05,type:'triangle'});}
    else if(kind==='crack'){e.play('casco-racha',{dest:bus,v:.55})||e.burst(bus,{at,type:'highpass',f:2500,to:900,q:.8,a:.002,d:.4,v:.2});e.tone(bus,{f:70,end:30,at,a:.002,d:.6,v:.12});}
    else if(kind==='title'){[60,67,72,76,79].forEach((m,i)=>e.bell(bus,m,at+i*.16,.05,0,3.5));e.play('vinheta-sucesso',{dest:bus,v:.4});}
    else e.play(kind,{dest:bus,v:.45});
  }
  function cue(id,t,at,kind){if(t>=at&&!cues.has(id)){cues.add(id);sound(kind);if(el){el.dataset.cue=kind;el.dataset.cueAt=at;el.dispatchEvent(new CustomEvent('cine-cue',{detail:{id,kind,at,shot}}));}}}

  /* ---------- Pixel art no quadro lógico ---------- */
  // LW acompanha a proporção da faixa visível (entre as barras de cinema); CX é o centro da cena.
  let LW=320,CX=160;
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function px(x,y,c,w=1,h=1){b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),w,h);}
  // Céu em faixas com transição pontilhada (Bayer 4×4), guardado em cache por paleta e largura.
  const skyCache=new Map();
  function sky(...stops){
    const key=LW+stops.join();let c=skyCache.get(key);
    if(!c){c=mk(LW,LH);const q=c.getContext('2d'),img=q.createImageData(LW,LH),cols=stops.map(rgb),n=stops.length-1;
      for(let y=0;y<LH;y++){const v=y/(LH-1)*n,i0=Math.min(n-1,Math.floor(v)),f=v-i0;
        for(let x=0;x<LW;x++){const col=cols[f>BAYER[(y&3)*4+(x&3)]?i0+1:i0],o=(y*LW+x)*4;img.data[o]=col[0];img.data[o+1]=col[1];img.data[o+2]=col[2];img.data[o+3]=255;}}
      q.putImageData(img,0,0);skyCache.set(key,c);}
    b.drawImage(c,0,0);
  }
  // Preenchimento pontilhado entre duas cores (k = proporção da segunda).
  function dither(x,y,w,h,c1,c2,k){for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const X=x+xx,Y=y+yy;px(X,Y,k>BAYER[(Y&3)*4+(X&3)]?c2:c1);}}
  function glowDot(x,y,r,c,a=.35){for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){const d=Math.hypot(xx,yy)/r;if(d>1)continue;const X=Math.round(x+xx),Y=Math.round(y+yy);
    if((1-d)*a*1.6>BAYER[(Y&3)*4+(X&3)])px(X,Y,c);}}
  function starfield(t,n=60,color='#cfe8ff',maxY=.7){
    for(let i=0;i<n;i++){const x=hash(i)*LW,y=hash(i+50)*LH*maxY,tw=.5+.5*Math.sin(t*1.3+i*2.1);
      if(tw<.25)continue;px(x,y,i%9?color:'#ffffff');if(i%13===0&&tw>.8){px(x-1,y,color);px(x+1,y,color);px(x,y-1,color);px(x,y+1,color);}}
  }
  // Linha contínua de 1 px (Bresenham).
  function line(x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
    for(let i=0;i<400;i++){px(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
  // Rachaduras de vidro: ramos fixos (semente) que crescem de k=0 a 1, com borda clara.
  function cracks(cx,cy,k,seed,box){
    for(let n=0;n<9;n++){let x=cx,y=cy,a=n/9*TAU+hash(seed+n)*.5;const len=(40+hash(seed+n*3)*50)*k;
      for(let s2=0;s2<len;s2+=4){a+=(hash(seed+n*17+s2)-.5)*.7;const nx=x+Math.cos(a)*4,ny=y+Math.sin(a)*4;
        if(box&&(nx<box[0]||nx>box[2]||ny<box[1]||ny>box[3]))break;
        line(x+1,y+1,nx+1,ny+1,'#6fa9b4');line(x,y,nx,ny,'#f4ffff');
        if(hash(seed+n*5+s2)>.86){const ba=a+(hash(s2+n)>.5?.9:-.9);line(nx,ny,nx+Math.cos(ba)*7,ny+Math.sin(ba)*7,'#cdeff2');}
        x=nx;y=ny;}}
  }
  // Libera os pixels de um sprite como faíscas, de cima para baixo, com borda irregular.
  const dissolveCache=new WeakMap();
  function dissolve(img,x,y,k,light){
    let data=dissolveCache.get(img);
    if(!data){
      const c=mk(img.width,img.height),q=c.getContext('2d');q.drawImage(img,0,0);
      const d=q.getImageData(0,0,img.width,img.height).data;data=[];
      for(let yy=0;yy<img.height;yy++)for(let xx=0;xx<img.width;xx++){const i=(yy*img.width+xx)*4;if(d[i+3]<128)continue;
        data.push([xx,yy,`rgb(${d[i]},${d[i+1]},${d[i+2]})`,(yy/img.height)*.82+hash(xx*7.3+yy*1.9)*.18]);}
      dissolveCache.set(img,data);
    }
    for(const [xx,yy,c,thr] of data){
      const age=k-thr;
      if(age<=0){b.fillStyle=age>-.04?light:c;b.fillRect(x+xx,y+yy,1,1);continue;}
      if(age>.2||hash(xx*3.1+yy*5.7)>.45)continue;
      const f=age/.2;b.globalAlpha=1-f;b.fillStyle=f<.3?'#ffffff':light;
      b.fillRect(Math.round(x+xx+Math.sin(yy+age*20)*3*f),Math.round(y+yy-f*f*26),1,1);
    }
    b.globalAlpha=1;
  }
  function flashSprite(img,x,y){const c=mk(img.width,img.height),q=c.getContext('2d');q.drawImage(img,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#ffffff';q.fillRect(0,0,c.width,c.height);b.drawImage(c,x,y);}
  function aurora(x,y,face,t){root.KalandraArrivalArt?.teen(b,x,y,face,t,null,'idle',reduced.matches);}
  function iara(x,y,t,flip){root.KalandraArrivalArt?.mentor(b,x,y,t,'talk',flip,reduced.matches);}
  function vigiaSprite(){try{return root.AuroraVigia?.sprite();}catch{return null;}}
  function regentSprite(){try{return root.AuroraBossSheets?.cell('regente','idle3');}catch{return null;}}
  function updateMotes(dt){for(const m of motes){m.age+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy+=(m.g||0)*dt;}motes=motes.filter(m=>m.age<m.life);
    for(const m of motes){b.globalAlpha=Math.min(1,2*(1-m.age/m.life));px(m.x,m.y,m.c,m.s||1,m.s||1);}b.globalAlpha=1;}

  /* ---------- Cenários ---------- */
  // Salão do Arquivo: arcos com luar, colunas entalhadas com runas, estandartes e piso molhado.
  function archiveHall(t,floorY=140,glowX=null){
    sky('#03070d','#071320','#0b1e2c','#0f2a36','#12323c');
    const span=78;
    for(let x=CX-span*2;x<LW+span;x+=span){
      const ax=Math.round(x+span/2);
      // Janela ogival com luar pontilhado
      for(let y=24;y<floorY-18;y++){const top=y<48?Math.round(Math.sqrt(Math.max(0,1-((48-y)/24)**2))*16):16;
        if(top<=0)continue;dither(ax-top,y,top*2,1,'#0c2230','#1c4654',.15+.5*(y-24)/(floorY-42));}
      line(ax,24,ax,floorY-18,'#071019');line(ax-16,62,ax+16,62,'#071019');
      // Feixe de luar no chão
      b.globalAlpha=.10;for(let y=floorY-18;y<floorY+30;y++)px(ax-14+(y-floorY+18)*.6,y,'#9fe8e0',28,1);b.globalAlpha=1;
    }
    for(let x=CX-span*2.5;x<LW+span;x+=span){
      const cx=Math.round(x+span/2);
      px(cx-10,0,'#050b12',20,floorY);px(cx-9,0,'#10232e',18,floorY);px(cx-9,0,'#2b5560',1,floorY);px(cx+8,0,'#08141c',1,floorY);
      for(const yy of [14,floorY-12]){px(cx-12,yy,'#050b12',24,6);px(cx-11,yy+1,'#1d3e48',22,4);px(cx-11,yy+1,'#3d7680',22,1);}
      for(let r=0;r<4;r++){const y=40+r*18,on=.5+.5*Math.sin(t*2+r+cx);px(cx-2,y,on>.5?'#8ff0e0':'#2f6a6c',4,1);px(cx-1,y-1,on>.5?'#c6fff4':'#2f6a6c',2,3);}
    }
    // Estandartes teal pendurados
    for(let x=CX-span*2;x<LW+span;x+=span){const bx=Math.round(x+span/2)-6,sway=Math.round(Math.sin(t*1.2+x)*1);
      px(bx-2,6,'#3a2a20',16,2);for(let y=0;y<34;y++){const cut=y>28?Math.abs(6-(y-28)*1.2):0;px(bx+sway*(y/34)+cut,8+y,'#0a1a20',12-cut*2,1);px(bx+1+sway*(y/34)+cut,8+y,y%9===0?'#4fb0a4':'#2a7a72',10-cut*2,1);}
      px(bx+4+sway*.5,18,'#f2cf88',4,4);px(bx+5+sway*.5,17,'#fff2c0',2,6);}
    // Piso: lajotas com reflexo
    for(let y=floorY;y<LH;y++){const k=(y-floorY)/(LH-floorY);dither(0,y,LW,1,'#0c1c24','#16303a',.55-.4*k);}
    px(0,floorY,'#4f9a92',LW,1);px(0,floorY+1,'#24474e',LW,1);
    for(let y=floorY+6,i=0;y<LH;y+=6+i,i++)px(0,y,'#0a171e',LW,1);
    for(let i=-20;i<30;i++){const x0=CX+i*26;for(let y=floorY+2;y<LH;y++){const x=x0+(x0-CX)*(y-floorY)/40;if(x>=0&&x<LW)px(x,y,'#0a171e');}}
    if(glowX!=null){b.globalAlpha=.35;for(let y=floorY+1;y<LH;y++)if(y%2)px(glowX-6+Math.sin(y*.7+t*5)*2,y,'#8ff0e0',12,1);b.globalAlpha=1;}
  }
  // Estufa dos Jardins: arcos de vidro com caixilhos, trepadeiras e piso de pedra com musgo.
  function glassHall(t,floorY=140){
    sky('#030a07','#06140e','#0b2218','#113024','#16392a');
    const span=70;
    for(let x=CX-span*2.5;x<LW+span;x+=span){const ax=Math.round(x+span/2);
      for(let y=10;y<floorY;y++){const top=y<40?Math.round(Math.sqrt(Math.max(0,1-((40-y)/30)**2))*30):30;if(top<=0)continue;
        dither(ax-top,y,top*2,1,'#0d241a','#1a4430',.2+.35*Math.sin((y+ax)*.05)**2);}
      for(const dx of [-15,0,15])line(ax+dx,y0arc(dx),ax+dx,floorY,'#06110c');
      for(const yy of [56,92])line(ax-30,yy,ax+30,yy,'#06110c');
      b.globalAlpha=.18;for(let s2=0;s2<2;s2++){const sx=ax-26+((t*14+s2*30+ax)%52);line(sx,44,sx+8,30,'#d6ffe8');}b.globalAlpha=1;
      px(ax-31,floorY-4,'#06110c',62,4);
    }
    function y0arc(dx){return Math.round(40-Math.sqrt(Math.max(0,1-(dx/30)**2))*30);}
    for(let x=CX-span*2.5;x<LW+span;x+=span){const cx=Math.round(x);px(cx-4,0,'#040c08',8,floorY);px(cx-3,0,'#1d3a2a',6,floorY);px(cx-3,0,'#3f7050',1,floorY);}
    // Trepadeiras penduradas
    for(let i=0;i<Math.ceil(LW/24);i++){const vx=i*24+8,len=18+hash(i)*30;for(let y=0;y<len;y++){const x=vx+Math.sin(y*.25+t*1.4+i)*2;px(x,y,'#1f5a32');
      if(y%5===0){px(x-2,y,'#3f8f4a',2,2);px(x+1,y+1,'#5fbf62',2,1);}}
      if(hash(i*7)>.55){const fy=len;px(vx-1,fy,'#e59fb2',3,2);px(vx,fy-1,'#ffd0dc');}}
    for(let y=floorY;y<LH;y++){const k=(y-floorY)/(LH-floorY);dither(0,y,LW,1,'#0e1d14','#1b3424',.6-.45*k);}
    px(0,floorY,'#7fcf8a',LW,1);px(0,floorY+1,'#2f5a3c',LW,1);
    for(let i=0;i<LW;i+=7){if(hash(i)>.5){px(i,floorY-1,'#5fbf62');px(i+1,floorY-2,'#7fcf8a');}}
  }
  // Quarto da Aurora na Terra (lembrança), pintado à mão em 132×90.
  let bedroomC=null;
  function bedroom(){
    if(bedroomC)return bedroomC;
    const c=mk(132,90),q=c.getContext('2d'),R=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h);};
    R(0,0,132,62,'#2b2f5c');for(let y=4;y<60;y+=8)for(let x=(y/8%2)*6;x<132;x+=12){R(x,y,1,1,'#3c4280');R(x+1,y+1,1,1,'#343a72');}
    R(0,62,132,28,'#5a3b2e');for(let y=62;y<90;y+=5){R(0,y,132,1,'#4a2f25');for(let x=(y*7)%23;x<132;x+=23)R(x,y,1,5,'#4a2f25');}
    R(0,60,132,3,'#1d1b3a');R(0,60,132,1,'#4a4a7a');
    // Janela com cortinas e lua
    R(77,7,43,39,'#151832');for(let y=9;y<44;y++)for(let x=79;x<118;x++)R(x,y,1,1,(y-9)/35>BAYER[(y&3)*4+(x&3)]?'#2a3f7a':'#1a2656');
    for(let yy=-5;yy<=5;yy++)for(let xx=-5;xx<=5;xx++)if(xx*xx+yy*yy<=25)R(108+xx,18+yy,1,1,xx*xx+yy*yy>16?'#cfc8a8':'#f4f0d8');R(106,16,2,2,'#d8d2b8');R(110,20,1,1,'#d8d2b8');
    for(const [x,y] of [[84,13],[92,22],[86,34],[114,34],[100,12]])R(x,y,1,1,'#ffffff');
    R(98,9,1,35,'#151832');R(79,26,39,1,'#151832');R(75,45,47,3,'#c9b8a0');R(75,48,47,1,'#7a6a58');
    R(70,4,57,2,'#8a6a4a');
    for(const [cx2,dir] of [[71,1],[118,-1]])for(let y=5;y<50;y++){const w=8+Math.round(Math.sin(y*.18)*1)+(y>40?(y-40)*.3*dir:0);R(cx2,y,w,1,'#c4567a');R(cx2+2,y,1,1,'#9a3a5c');R(cx2+5,y,1,1,'#e07a9a');}
    // Pôsteres e estante
    R(9,9,20,26,'#1a1a30');R(10,10,18,24,'#e8c86a');R(12,12,14,14,'#3a5a9a');R(18,14,2,10,'#fff2c0');R(14,18,10,2,'#fff2c0');R(12,28,14,1,'#7a5a2a');R(12,30,9,1,'#7a5a2a');
    R(33,13,16,13,'#1a1a30');R(34,14,14,11,'#5fb7cf');R(36,20,10,4,'#3a8a5a');R(40,16,4,4,'#ffd77a');
    R(6,40,44,2,'#7a5236');R(6,42,44,1,'#4a2f25');
    [['#c44a4a',4,10],['#4a7ac4',3,9],['#e8c86a',5,11],['#5ab45a',3,8],['#9a5ac4',4,10],['#e88a4a',3,9],['#f2ecd8',4,7]].reduce((x,[col,w,h])=>{R(x,40-h,w,h,col);R(x,40-h,1,h,'#00000040');return x+w+1;},9);
    // Mesa, luminária e caderno
    for(let y=36;y<62;y++)for(let x=20;x<70;x++){const d=Math.hypot(x-46,(y-48)*1.4)/26;if(d<1&&(1-d)*.5>BAYER[(y&3)*4+(x&3)])R(x,y,1,1,y<52?'#5a4a6a':'#7a5a3a');}
    R(4,52,56,3,'#8a5a3a');R(4,52,56,1,'#b07a4a');R(6,55,3,22,'#6a4028');R(54,55,3,22,'#6a4028');R(36,55,16,9,'#7a4a2e');R(43,58,2,2,'#e8c86a');
    R(44,49,8,3,'#4a4a5a');R(47,41,2,8,'#6a6a7a');R(42,38,12,4,'#e8d27a');R(43,37,10,1,'#fff2b0');R(44,42,8,1,'#fff6d0');
    R(12,49,22,3,'#f2ecd8');R(22,49,1,3,'#c8bfa8');for(const y of [50])R(13,y,8,1,'#a8b8d8');R(25,50,7,1,'#a8b8d8');R(30,48,6,1,'#e8a84a');
    R(10,60,14,2,'#3a2a3a');R(12,44,2,16,'#3a2a3a');
    // Cama com colcha xadrez e pelúcia de estrela
    R(124,36,6,40,'#5a3a2a');R(124,36,6,1,'#8a5a3a');
    R(68,56,58,18,'#3a2030');R(70,54,56,10,'#6a3a6a');for(let y=54;y<64;y+=3)for(let x=70+(y%2)*3;x<126;x+=6)R(x,y,3,2,'#82508a');
    R(70,64,56,2,'#4a2a4a');R(110,49,14,6,'#e8e0f0');R(110,54,14,1,'#b8a8c8');
    R(96,49,6,6,'#ffd77a');R(98,47,2,2,'#ffd77a');R(95,51,1,2,'#ffd77a');R(102,51,1,2,'#ffd77a');R(97,51,1,1,'#3a2a3a');R(100,51,1,1,'#3a2a3a');
    // Tapete
    for(let y=72;y<86;y++){const hw=Math.round(30*Math.sqrt(1-((y-79)/7.5)**2));R(66-hw,y,hw*2,1,y===72||y===85?'#2a4a5a':'#3f6a7a');R(66-hw,y,2,1,'#2a4a5a');R(64+hw,y,2,1,'#2a4a5a');}
    return(bedroomC=c);
  }
  // Orven, o Regente Vazio: capuz, manto rasgado, coroa oca e uma mão espalmada no vidro.
  let orvenC=null;
  function orven(){
    if(orvenC)return orvenC;
    const W2=72,H2=112,c=mk(W2,H2),q=c.getContext('2d'),m=new Uint8Array(W2*H2),cx=36;
    const set=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W2&&y<H2)m[y*W2+x]=1;};
    for(let y=10;y<H2;y++){let hw;
      if(y<26)hw=8*Math.sqrt(Math.max(0,1-((y-18)/8.5)**2))+1;
      else if(y<36)hw=8+(y-26)*1;
      else hw=18+(y-36)*.26+Math.sin(y*.45)*.6;
      const hem=y>H2-14?hash(Math.floor(y))*0:0;void hem;
      for(let x=-hw;x<=hw;x++){const X=cx+x;if(y>H2-12&&hash(Math.round(X)*1.7)*12>H2-y)continue;set(X,y);}}
    // Braço erguido até o vidro, com dedos longos
    for(let k=0;k<=1;k+=.02){const x=cx+14+k*16,y=34-k*26;for(let w=-2;w<=2;w++)set(x+w,y);}
    for(let f=0;f<4;f++)for(let k=0;k<9;k++)set(cx+27+f*2.4+k*.25*(f-1.5),8-k);
    const pal={void:'#06030b',deep:'#120a20',rim:'#5b4a8a',hi:'#a48ae0'};
    for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){if(!m[y*W2+x])continue;
      const L=x>0&&!m[y*W2+x-1],T=y>0&&!m[(y-1)*W2+x];
      let col=pal.void;if((x+y)%4===0&&y>40&&Math.abs(x-cx)<10)col=pal.deep;
      if(L)col=y<40?pal.hi:pal.rim;else if(T)col=pal.hi;
      q.fillStyle=col;q.fillRect(x,y,1,1);}
    // Coroa oca: só o contorno dourado apagado
    q.fillStyle='#8a7444';for(let i=0;i<5;i++){const x=cx-9+i*4.5,h=i%2?4:8;q.fillRect(Math.round(x),10-h,1,h);q.fillRect(Math.round(x)+2,10-h,1,h);q.fillRect(Math.round(x),10-h,3,1);}
    q.fillRect(cx-10,9,21,1);q.fillRect(cx-10,11,21,1);q.fillStyle='#c8a860';q.fillRect(cx-9,9,1,1);q.fillRect(cx+6,9,1,1);
    return(orvenC=c);
  }
  // Painel de vidro com uma cidade da Terra (e a escola de Aurora) refletida.
  function cityGlass(t,x0,y0,w,h,lightsOn){
    sky('#030a07','#06140e','#0b2218','#113024');
    for(let y=0;y<h;y++){const k=y/h;dither(x0,y0+y,w,1,'#141a3e','#2a2850',k*.9);}
    for(let i=0;i<Math.ceil(w/14);i++){const bx=x0+2+i*14,bh=24+hash(i)*56;if(i===Math.floor(w/28))continue;
      px(bx,y0+h-bh,'#0b0f22',12,bh);px(bx,y0+h-bh,'#20284a',12,1);
      for(let wy=4;wy<bh-4;wy+=6)for(let wx=2;wx<10;wx+=4)if(hash(i*31+wy+wx)>.42&&hash(i*7+wy*3+wx)<lightsOn)px(bx+wx,y0+h-bh+wy,'#ffd77a',2,2);}
    // Escola: prédio largo, relógio e bandeira
    const sx=Math.round(x0+w/2-22),sy=y0+h-44;
    px(sx,sy,'#141c3a',44,44);px(sx,sy,'#2a3a6a',44,1);px(sx+15,sy-14,'#141c3a',14,14);px(sx+15,sy-14,'#2a3a6a',14,1);
    for(let yy=0;yy<5;yy++)for(let xx=-3;xx<=3;xx++)if(xx*xx+(yy-2)**2<=9)px(sx+22+xx,sy-9+yy,lightsOn>.5?'#f2ecd8':'#4a4a5a');px(sx+22,sy-9,'#141c3a',1,3);
    px(sx+28,sy-26,'#8a8a9a',1,12);px(sx+29,sy-26+Math.round(Math.sin(t*3)),'#c44a4a',6,3);
    for(let r=0;r<3;r++)for(let c2=0;c2<5;c2++)if(hash(r*5+c2)<lightsOn)px(sx+4+c2*8,sy+6+r*10,'#ffe8a0',4,5);
    px(sx+18,sy+32,'#0b0f22',8,12);
    // Reflexos diagonais no vidro
    b.globalAlpha=.16;for(let s2=0;s2<3;s2++){const rx=x0+((t*30+s2*90)%(w+60))-30;for(let y=0;y<h;y++)px(rx+y*.45,y0+y,'#ffffff',3,1);}b.globalAlpha=1;
  }
  function glassFrame(x0,y0,w,h){
    const cols=4,rows=2;for(let i=0;i<=cols;i++){const x=Math.round(x0+i*w/cols);px(x-1,y0,'#040c08',3,h);px(x,y0,'#2f5a3c',1,h);}
    for(let j=0;j<=rows;j++){const y=Math.round(y0+j*h/rows);px(x0,y-1,'#040c08',w+1,3);px(x0,y,'#2f5a3c',w+1,1);}
    px(x0-6,0,'#040c08',6,y0+h+4);px(x0+w+1,0,'#040c08',6,y0+h+4);
  }
  function island(t,cy=116){
    for(let y=0;y<52;y++){const hw=Math.round(Math.min(CX*1.1,170)*(1-Math.pow(y/52,1.5)));
      const col=y<2?'#6fcf6a':y<4?'#3f8f4a':y%7===0?'#2a1f30':y<20?'#4a3a4e':'#3a2c40';px(CX-hw,cy+y,col,hw*2,1);if(y>4){px(CX-hw,cy+y,'#2a1f30',2,1);px(CX+hw-2,cy+y,'#2a1f30',2,1);}}
    for(let i=0;i<40;i++){const x=CX-150+i*7.5+hash(i)*4,sway=Math.round(Math.sin(t*2+i)*.6);px(x+sway,cy-2,'#7fdf7a');px(x,cy-1,'#5fbf62');}
    for(let i=0;i<10;i++){const a=t*.6+i*1.7,x=CX+Math.cos(a)*(60+i*8),y=cy-20-Math.sin(a*1.3)*14-i;px(x,y,(Math.sin(t*4+i)>0)?'#fff2a0':'#c8d870');}
  }
  function auroraRibbon(t){for(let x=0;x<LW;x+=1){const h=10+14*(.5+.5*Math.sin(x*.035+t*.5)),y0=Math.round(14+Math.sin(x*.018+t*.3)*8);
    px(x,y0,'#bff8e4');px(x,y0+1,'#6fe3c4');
    for(let y=2;y<h;y++){const Y=y0+y;if(.85*(1-y/h)>BAYER[(Y&3)*4+(x&3)])px(x,Y,y<6?'#3fae94':'#1f6a6a');}}}
  function dome(t,glow){
    const cx=CX,base=180,rx=64,ry=36;
    for(let y=base-ry;y<base;y++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-((base-y)/ry)**2)));
      for(let x=cx-hw;x<cx+hw;x++){const lit=glow*(.25+.55*((base-y)/ry)),pl=Math.sin((x-cx)*.3+y*.2+t)>.6&&y>base-14;px(x,y,pl?'#1f5a32':lit>BAYER[(y&3)*4+(x&3)]?'#57c08a':'#123a26');}
      px(cx-hw-1,y,'#040c08',2,1);px(cx+hw-1,y,'#040c08',2,1);}
    for(const dx of [-48,-24,0,24,48]){const top=base-Math.round(ry*Math.sqrt(Math.max(0,1-(dx/rx)**2)));line(cx+dx,top,cx+dx,base,'#06150e');}
    for(const k of [.35,.7]){const yy=Math.round(base-ry*k),hw=Math.round(rx*Math.sqrt(1-k*k));line(cx-hw,yy,cx+hw,yy,'#06150e');}
    px(cx-1,base-ry-14,'#06150e',3,14);px(cx-3,base-ry-4,'#06150e',7,4);glowDot(cx,base-ry-14,3,'#d6ffb0',glow);
  }

  /* ---------- Texto na resolução da tela ---------- */
  function stageScale(){return Math.min(W/1600,H/900);}
  const font=s=>`${Math.round(s)}px Pixelify, monospace`;
  function bars(){return Math.max(H*.06,(H-W*9/16)/2);}
  // Subtitles are laid out once on the DOM layer after the scene draw.
  function caption(){}
  function scale(){return Math.max(W/LW,(H-2*bars())/LH);}
  function at(x,y){const sc=scale(),ox=(W-LW*sc)/2,oy=(H-LH*sc)/2;return{x:ox+x*sc,y:oy+y*sc};}
  function balloon(){}
  function sfxText(text,t,x,y,size,opts={}){
    if(t<=0)return;const s=stageScale()*size,k=out(t/.28),fade=opts.life?1-ease((t-opts.life)/.5):1;if(fade<=0)return;
    g.save();g.translate(x,y);g.rotate(opts.rot??-.1);const sc=lerp(2.2,1,k);g.scale(sc,sc);g.globalAlpha=Math.min(1,k*1.5)*fade;
    g.font=font(120*s);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.lineWidth=24*s;g.strokeStyle='#120d16';g.strokeText(text,8*s,10*s);
    g.lineWidth=18*s;g.strokeStyle=opts.edge||'#2b5d70';g.strokeText(text,0,0);
    const grad=g.createLinearGradient(0,-60*s,0,60*s);grad.addColorStop(0,opts.top||'#ffffff');grad.addColorStop(1,opts.bottom||'#8fe6ff');
    g.fillStyle=grad;g.fillText(text,0,0);g.restore();
  }
  function iaraDialog(){}
  function filmSubtitle(t){
    const index=art||film?shot:chapterId==='forest'||chapterId==='mountain'?5:shot>=3?shot+1:shot;
    const cue=root.AuroraChapterTracks?.current(trackId(),index,t),box=el.querySelector('.cine-subtitle');
    box.hidden=!cue;
    if(!cue){box.textContent='';box.removeAttribute('data-speaker');return;}
    if(box.textContent!==cue.text){box.textContent=cue.text;box.dataset.speaker=cue.speaker;box.setAttribute('aria-label',(cue.speaker?cue.speaker+': ':'')+cue.text);}
  }
  function titleCard(t,line1,line2,line3){
    const s=stageScale(),k=out(t/.6);
    g.save();g.textAlign='center';g.textBaseline='middle';g.globalAlpha=k;
    g.font=font(30*s);g.fillStyle='#a6ded8';g.fillText(line1,W/2,H*.3);
    g.font=font(86*s);g.lineJoin='round';g.lineWidth=14*s;g.strokeStyle='#120d16';g.strokeText(line2,W/2,H*.41);
    const grad=g.createLinearGradient(0,H*.36,0,H*.46);grad.addColorStop(0,'#fff4c8');grad.addColorStop(.55,'#f2aa3c');grad.addColorStop(1,'#ffe08e');
    g.fillStyle=grad;g.fillText(line2,W/2,H*.41);
    const lw=Math.min(W*.32,420*s)*ease((t-.3)/.6);g.fillStyle='#f2cf88';g.fillRect(W/2-lw,H*.48,lw*2,3*s);g.fillRect(W/2-5*s,H*.48-4*s,10*s,10*s);
    if(line3){g.globalAlpha=ease((t-1.4)/.6);g.font=font(32*s);g.fillStyle='#e9dcc0';g.fillText(line3,W/2,H*.54);}
    g.restore();
  }

  /* ---------- Roteiros ---------- */
  function spawn(dt,rate,f){if(Math.random()<dt*rate)motes.push(f());}
  const STORIES={
    archive:[
      {dur:6.4,draw(t,dt){
        const k=clamp((t-1.6)/3.2,0,1.25);
        archiveHall(t,140,k>0?CX:null);
        if(k>0){const w=Math.round(3+Math.min(1,k)*9);
          for(let y=0;y<140;y++){const ww=w+Math.round(Math.sin(y*.15-t*6)*1.5);for(let xx=-ww;xx<=ww;xx++){const a=(1-Math.abs(xx)/(ww+1))*Math.min(1,k*2)*.9;if(a>BAYER[(y&3)*4+((CX+xx)&3)])px(CX+xx,y,Math.abs(xx)<ww*.35?'#c6fff4':'#4fb0a4');}}
          px(CX,0,'#ffffff',1,140);}
        const v=vigiaSprite();
        if(v){const [ax,ay]=v.anchor||[52,96],x=CX-ax,y=140-ay;
          if(t<1.6){b.drawImage(v,x+(t>1&&!reduced.matches?Math.round(Math.sin(t*60)):0),y);if(t>1.05&&Math.floor(t*12)%2)flashSprite(v,x,y);}
          else dissolve(v,x,y,k,'#a6fff0');}
        aurora(CX-96,152,'right',clock);
        spawn(dt,k>0&&k<1.1?40:0,()=>({x:CX-30+Math.random()*60,y:60+Math.random()*80,vx:(Math.random()-.5)*8,vy:-14-Math.random()*20,life:2.2,age:0,c:Math.random()<.3?'#ffffff':'#8ff0e0'}));
        updateMotes(dt);
        cue('a0',t,1.05,'vigia-rugido');cue('a1',t,1.6,'vigia-fase');cue('a2',t,2.4,'magia');
        if(t>1.55&&t<1.75)shake=.7;
        caption('a1','O Vigia do Selo enfim descansou.',t-2.6);
      }},
      {dur:6.4,draw(t,dt){
        archiveHall(t,140);
        const ring=(1-ease((t-4.6)/1.2));
        [[CX-80,.0],[CX,.7],[CX+80,1.4]].forEach(([x,ph],i)=>{
          const a=Math.sin(t*3.1+ph)*.32*ease(t/.8)*ring,len=36;
          const bx=x+Math.sin(a)*len,by=4+Math.cos(a)*len;
          line(x,4,bx,by,'#4a3424');px(x-3,2,'#2a1a10',7,3);
          for(let r=0;r<20;r++){const hw=Math.round(4+r*.5+(r>15?(r-15)*.8:0)),ox=Math.round(Math.sin(a)*r);
            px(bx+ox-hw-1,by+r,'#140a08',hw*2+3,1);px(bx+ox-hw,by+r,r<3?'#ffe9a8':r<11?'#e0a650':'#a8692c',hw*2+1,1);
            px(bx+ox-hw+1,by+r,'#fff4c8');px(bx+ox+hw-1,by+r,'#7a4a1e');}
          px(bx+Math.round(Math.sin(a)*20)-14,by+20,'#140a08',29,2);px(bx+Math.round(Math.sin(a)*22)-1,by+21,'#5a3a1a',3,3);
          if(ring>.1&&Math.abs(Math.sin(t*3.1+ph))>.96)glowDot(bx,by+12,12,'#ffe9a8',.4);
        });
        // A maré recua e revela as lajotas
        const water=lerp(132,176,ease((t-1.4)/3.6));
        for(let y=Math.round(water);y<LH;y++){const k=(y-water)/30;dither(0,y,LW,1,'#1c5a78','#2f84a4',.5-k*.3);}
        for(let i=0;i<LW;i+=3){const yy=Math.round(water+Math.sin(i*.2+t*4));px(i,yy,'#bfe8f4',2,1);}
        for(let i=0;i<12;i++){const yy=water+4+(i*5)%30,xx=(hash(i)*LW+t*12*(i%2?1:-1))%LW;if(yy<LH)px(xx,yy,'#7fc4dc',6,1);}
        spawn(dt,16,()=>({x:Math.random()*LW,y:-2,vx:0,vy:22+Math.random()*10,life:6,age:0,c:'#6a8a8e'}));
        updateMotes(dt);
        cue('b1',t,.3,'bells');cue('b2',t,2.2,'bells');cue('b3',t,1.4,'bolhas');
        sfxText('DONG!',t-.35,W*.7,H*.34,.9,{life:1.4,rot:.1,top:'#fff7d6',bottom:'#ffb347',edge:'#7a4b1d'});
        sfxText('DONG!',t-2.25,W*.3,H*.4,.75,{life:1.3,rot:-.12,top:'#fff7d6',bottom:'#ffb347',edge:'#7a4b1d'});
        caption('b1','Os sinos do Arquivo voltaram a tocar. A maré recuou.',t-3.4,'bottom');
      }},
      {dur:7.4,draw(t,dt){
        archiveHall(t,150);
        b.globalAlpha=.55;px(0,0,'#020409',LW,LH);b.globalAlpha=1;
        const cx=CX,cy=74,open=ease(t/1.3),rx=Math.round(64*open),ry=Math.round(44*open),room=bedroom();
        const broke=t>4.6,fall=ease((t-5.4)/1.6);
        for(let y=-ry;y<=ry;y++){const hw=Math.round(rx*Math.sqrt(1-(y/(ry||1))**2));if(hw<=0)continue;
          const sy=Math.round(45+y*44/(ry||1)),wob=reduced.matches?0:Math.round(Math.sin(y*.35+t*3)*(broke?2:.8));
          b.globalAlpha=1-fall;b.drawImage(room,66-hw*66/64,sy,hw*2*66/64,1,cx-hw+wob,cy+y,hw*2,1);b.globalAlpha=1;
          if(!broke||fall<1){px(cx-hw-2+wob,cy+y,'#e8fffb',2,1);px(cx+hw+wob,cy+y,'#e8fffb',2,1);px(cx-hw-3+wob,cy+y,'#4fb0c4');px(cx+hw+2+wob,cy+y,'#4fb0c4');}}
        if(open>.9&&!broke)for(let i=0;i<10;i++){const a=t*1.2+i/10*TAU;px(cx+Math.cos(a)*(rx+6),cy+Math.sin(a)*(ry+5),i%3?'#9ff0e6':'#ffffff');}
        if(broke){cracks(cx+12,cy-6,ease((t-4.6)/.35),21,[cx-rx,cy-ry,cx+rx,cy+ry]);
          if(t<4.7)glowDot(cx,cy,60,'#ffffff',.8);}
        spawn(dt,broke&&t<5.6?60:0,()=>({x:cx+(Math.random()-.5)*rx*2,y:cy+(Math.random()-.5)*ry*2,vx:(Math.random()-.5)*30,vy:-10,g:90,life:1.6,age:0,c:Math.random()<.5?'#e8fffb':'#6fa9b4',s:2}));
        updateMotes(dt);
        aurora(cx,178,'up',clock);
        cue('c1',t,.1,'chime');cue('c2',t,4.6,'crack');
        if(t>4.6&&t<4.85)shake=.8;
        const head=at(cx,128);
        balloon('c1','Esse... é o meu quarto?',t-1.8,{x:head.x+W*.2,y:head.y-H*.04},head,{alpha:1-ease((t-4.4)/.3)});
        sfxText('KRAC!',t-4.65,W*.5,H*.42,.9,{life:1.3,rot:-.08,top:'#ffffff',bottom:'#b8fff0',edge:'#2b4a5a'});
        caption('c1','Por um instante, a Terra pareceu perto demais.',t-5.7,'top');
      }},
      {dur:8.5,draw(t,dt){
        sky('#03061a','#081430','#0c1f3c','#132c48','#1a3650');starfield(t,90,'#cfe8ff',.75);auroraRibbon(t);
        island(t,118);
        aurora(CX-42,118,'right',clock);iara(CX+40,118,clock,true);
        cue('d1',t,.3,'low');
        iaraDialog('d1','Cada selo guarda uma lembrança da sua travessia, Aurora. Mas alguém está apagando os outros... um por um.',t-.5);
      }},
      {dur:6.2,draw(t){
        sky('#020409','#050c16','#08161c','#0b2018');starfield(t,70,'#d6ffe0',.6);
        dome(t,ease((t-1.6)/1.6));
        cue('e1',t,.2,'title');
        titleCard(t,'CAPÍTULO I CONCLUÍDO','Arquivo das Marés','Próximo destino: os Jardins de Vidro');
      }},
    ],
    glasshouse:[
      {dur:6.4,draw(t,dt){
        glassHall(t,140);
        const k=clamp((t-1.6)/3.2,0,1.25),v=regentSprite(),[ax,ay]=v?.anchor||[45,84],x=CX-ax,y=140-ay;
        // Raízes grossas recolhendo para dentro do Regente
        const rl=1-ease((t-1.6)/2.6);
        for(let i=0;i<6;i++){const dir=i<3?-1:1,len=Math.round((30+i%3*16)*rl);let rx=CX+dir*8,ry=138;
          for(let s2=0;s2<len;s2++){rx+=dir*1.2;ry+=Math.sin(s2*.2+i)*.5;px(rx,ry,'#2a1a12',3,3);px(rx,ry,'#6a4a2e',2,2);px(rx,ry,'#9a6a3e');}}
        if(v){if(t<1.6){b.drawImage(v,x+(t>1&&!reduced.matches?Math.round(Math.sin(t*60)):0),y);if(t>1.05&&Math.floor(t*12)%2)flashSprite(v,x,y);}
          else dissolve(v,x,y,k,'#d6ffb0');}
        spawn(dt,k>0&&k<1.1?30:0,()=>({x:CX-30+Math.random()*60,y:70+Math.random()*60,vx:(Math.random()-.5)*24,vy:-12-Math.random()*16,g:6,life:2.6,age:0,c:Math.random()<.4?'#e59fb2':'#d6ffb0',s:Math.random()<.4?2:1}));
        updateMotes(dt);
        aurora(CX-96,152,'right',clock);
        cue('a0',t,1.05,'vigia-rugido');cue('a1',t,1.6,'vigia-fase');cue('a2',t,2.4,'magia');
        if(t>1.55&&t<1.75)shake=.7;
        caption('a1','As raízes soltaram o Regente. As sementes voltaram a brilhar.',t-2.6);
      }},
      {dur:6.6,draw(t,dt){
        const x0=Math.round(CX-110),w=220,y0=8,h=124;
        cityGlass(t,x0,y0,w,h,1);glassFrame(x0,y0,w,h);
        for(let y=132;y<LH;y++)dither(0,y,LW,1,'#0e1d14','#1b3424',.5);px(0,132,'#7fcf8a',LW,1);
        aurora(CX,178,'up',clock);
        cue('b1',t,.4,'chime');
        balloon('b1','É a minha cidade... a minha escola!',t-1.6,{x:at(CX+70,40).x,y:at(CX+70,40).y},at(CX,128));
        caption('b1','No vidro, a Terra apareceu outra vez.',t-.4,'bottom');
      }},
      {dur:7.4,draw(t,dt){
        const x0=Math.round(CX-110),w=220,y0=8,h=124,lights=1-ease((t-.6)/2.6);
        cityGlass(t,x0,y0,w,h,lights);
        const o=orven(),rise=ease((t-.4)/2.2);
        b.globalAlpha=rise;b.drawImage(o,CX-36,y0+h-o.height+Math.round((1-rise)*20));b.globalAlpha=1;
        const blink=(t%3.4)>3.3,ey=y0+h-o.height+18+Math.round((1-rise)*20);
        if(rise>.6&&!blink){for(const ex of [CX-4,CX+2]){px(ex,ey,'#ffffff',2,1);glowDot(ex+1,ey,3,'#c9b8ff',.5);}}
        const broke=t>4.8;
        if(broke)cracks(CX+22,y0+16,ease((t-4.8)/.3),57,[x0,y0,x0+w,y0+h]);
        glassFrame(x0,y0,w,h);
        for(let y=132;y<LH;y++)dither(0,y,LW,1,'#08120c','#122418',.5);px(0,132,'#2f5a40',LW,1);
        spawn(dt,broke&&t<5.8?50:0,()=>({x:x0+Math.random()*w,y:y0+Math.random()*h,vx:(Math.random()-.5)*20,vy:0,g:120,life:1.4,age:0,c:Math.random()<.5?'#e8fffb':'#6fa9b4',s:2}));
        updateMotes(dt);
        aurora(CX,178,'up',clock);
        cue('c0',t,.2,'low');cue('c1',t,4.8,'crack');
        if(t>4.8&&t<5.05)shake=1;
        balloon('c1','Lembrar só prolonga a dor, pequena estrangeira.',t-2,{x:at(CX-70,30).x,y:at(CX-70,30).y},at(CX-6,y0+30),{dark:true,alpha:1-ease((t-4.6)/.3)});
        sfxText('KRAC!',t-4.85,W*.5,H*.42,1.1,{life:1.6,rot:-.06,top:'#ffffff',bottom:'#b8fff0',edge:'#2b4a3a'});
      }},
      {dur:9.4,draw(t,dt){
        sky('#03061a','#081430','#0c1f3c','#132c48','#1a3650');starfield(t,90,'#cfe8ff',.75);auroraRibbon(t);
        island(t,118);
        aurora(CX-42,118,'right',clock);iara(CX+40,118,clock,true);
        cue('d1',t,.3,'low');
        iaraDialog('d1','Aquele era Orven, o Regente Vazio. Ele apaga lembranças para que ninguém sinta falta de nada. Se já sabe o seu nome... precisamos erguer os Estandartes.',t-.5);
      }},
      {dur:6.8,draw(t){
        sky('#020409','#06081a','#0c0a22','#140c26');starfield(t,80,'#d8ccff',.8);
        const ey=40,blink=(t%4)>3.85;
        if(t>2.4&&!blink){b.globalAlpha=ease((t-2.4)/1.5)*.8;for(const ex of [CX-6,CX+4]){px(ex,ey,'#ffffff',3,1);glowDot(ex+1,ey,4,'#8b6cc8',.4);}b.globalAlpha=1;}
        cue('e1',t,.2,'title');
        titleCard(t,'CAPÍTULO II CONCLUÍDO','Jardins de Vidro','Continua…');
      }},
    ],
  };

  // A Floresta nasceu como filme: sem filme nem folha, resta só o cartão de conclusão.
  STORIES.forest=[{dur:6.8,draw(t){sky('#020409','#06081a','#0c0a22','#140c26');starfield(t,80,'#d8ccff',.8);cue('e1',t,.2,'title');titleCard(t,...TITLE.forest);}}];

  STORIES.mountain=[{dur:6.8,draw(t){sky('#020409','#06102a','#0a1c3c','#12304c');starfield(t,90,'#dff4ff',.85);auroraRibbon(t);cue('e1',t,.2,'title');titleCard(t,...TITLE.mountain);}}];

  /* ---------- Modo folha ilustrada (igual à intro) ---------- */
  const PW=768,PH=512,PANEL=[[0,0],[768,0],[0,512],[768,512]];
  const BASE=(document.currentScript?.src||location.href).replace(/[^/]*$/,'')+'assets/';
  let art=null,endingArt=null,chapterId=null,sceneTime=0,finishing=false;
  /* Filme animado (desenho por partes sobre os painéis, com som próprio), igual ao prólogo.
   * O vídeo é o relógio: imagem, som e legenda nunca se desencontram. Os planos ilustrados acima
   * continuam valendo para movimento reduzido e como reserva se o vídeo falhar ou travar. */
  const FILM={
    archive:{src:'capitulo-archive.mp4?v=0.64.0',start:[0, 4.6, 9.8, 12.8, 15.6, 21.4, 26.6, 31.0, 36.6, 41.6, 46.6, 52.2],end:66.8,focus:[0.2, 0.3, 0.3, 0.5, 0.1, 0.3, 0.2, 0.4, 0.3, 0.5, 0.2, 0.15],still:[0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5],title:[3.2, 9]},
    glasshouse:{src:'capitulo-glasshouse.mp4?v=0.64.0',start:[0, 5.0, 9.4, 14.0, 19.4, 24.0, 29.0, 34.8, 38.4, 47.0, 52.2],end:66.8,focus:[0.5, 0.3, 0.7, 0.6, 0.2, 0.1, 0, 0.1, 0.2, 0.6, 0.4],still:[0, 0, 0, 1, 1, 2, 2, 3, 4, 4, 5],title:[3.2, 9]},
    forest:{src:'capitulo-forest.mp4?v=0.64.0',start:[0.0, 5.0, 11.0, 15.2, 20.8, 24.8, 28.0, 36.0, 41.4, 45.0, 50.4, 54.4, 60.8, 68.4, 70.8],end:89.6,focus:[0.5, 0.2, 0.2, 0.5, 0.5, 0.5, 0.5, 0.3, 0.5, 0.7, 0.95, 0, 0.2, 0.9, 0.5],still:[0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5, 5],title:[3.6, 15.2]},
    mountain:{src:'capitulo-mountain.mp4?v=0.64.0',start:[0, 6.0, 11.6, 18.2, 27.2, 33.0, 41.0, 48.4, 55.4, 61.4, 66.6, 75.6, 81.6, 87.0],end:107,focus:[0.8, 0.3, 0.3, 0.4, 0.7, 0.4, 0.6, 0.9, 0.6, 0.2, 0.4, 0.3, 0.5, 1],still:[0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 4, 4, 5],title:[6, 16.5]},
  };
  const TITLE={
    archive:['CAPÍTULO I CONCLUÍDO','Arquivo das Marés','Próximo destino: os Jardins de Vidro'],
    glasshouse:['CAPÍTULO II CONCLUÍDO','Jardins de Vidro','Continua…'],
    forest:['CAPÍTULO III CONCLUÍDO','Floresta dos Ecos','Continua…'],
    mountain:['CAPÍTULO IV CONCLUÍDO','Montanha do Silêncio','Continua…'],
  };
  const endingFile=id=>id==='forest'||id==='mountain'?'capitulo-'+id+'-fim.png?v=0.64.0':'capitulos-epilogos.png?v=0.38.10';
  // Planos do filme: `focus` escolhe o que fica no quadro em telas largas; `still` é o plano ilustrado equivalente.
  function filmStory(id){
    const F=FILM[id],last=F.start.length-1;
    return F.start.map((at,i)=>({dur:(F.start[i+1]??F.end)-at,sheet:true,kind:i===last?'conclusion':TRACK(id+'_video',i)?.some(c=>c.speaker==='Iara')?'dialogue':'story',draw(t){filmFrame(F.focus[i]);if(i===last)filmTitle(t>=F.title[0]&&t<F.title[1]);}}));
  }
  const TRACK=(id,i)=>root.AuroraChapterTracks?.TRACKS[id]?.[i];
  const trackId=()=>film?chapterId+'_video':chapterId;
  function filmTitle(on){const box=el?.querySelector('.cine-title');if(box&&box.classList.contains('is-on')!==on)box.classList.toggle('is-on',on);}
  let video=null,film=false,vLast=-1,vStall=0;
  const ready={};
  // Pré-carregamento (sala do chefe): o filme e as folhas já estão no cache quando o capítulo termina.
  function prefetch(id){
    if(!FILM[id]||reduced.matches||ready[id]||running)return;
    const v=document.createElement('video');v.preload='auto';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.src=BASE+FILM[id].src;v.load?.();
    ready[id]={video:v,art:loadArt('capitulo-'+id+'.png'),ending:loadArt(endingFile(id))};
  }
  function filmVideo(id){
    const pre=ready[id];delete ready[id];
    if(pre?.video){video=pre.video;video.addEventListener('error',()=>{if(running&&film)toIllustrated();});return video;}
    video=document.createElement('video');
    video.preload='auto';video.playsInline=true;video.setAttribute('playsinline','');video.disablePictureInPicture=true;
    video.addEventListener('error',()=>{if(running&&film)toIllustrated();});
    video.src=BASE+FILM[id].src;
    return video;
  }
  function startFilm(){
    try{video.muted=K()?.enabled===false;}catch{}
    video.play()?.catch(()=>{
      // sem permissão para som: segue mudo; se nem assim tocar, volta aos planos ilustrados
      if(!running||!film)return;
      video.muted=true;video.play()?.catch(()=>toIllustrated());
    });
  }
  function stopFilm(){if(!video)return;try{video.pause();video.removeAttribute('src');video.load();}catch{}video=null;}
  function toIllustrated(){
    if(!film)return;
    const still=FILM[chapterId].still[Math.max(0,shot)]||0;
    film=false;stopFilm();filmTitle(false);
    if(!running)return;
    if(loading)return; // a arte ainda está chegando: start() decide
    if(art){story=[...SHEETS[chapterId],...endingPlans(chapterId)];go(still);}
    else{story=STORIES[chapterId];go(0);}
    try{K()?.startMusic?.(2.5,'musica-patio',14,.8);}catch{}
  }
  // O filme preenche a tela sem as faixas; o corte nunca passa de 16% da altura (ou da largura, em telas altas).
  function filmFrame(focus=.5){
    if(!video||video.readyState<2)return;
    const fit=Math.min(W/1536,H/1024),sc=Math.min(Math.max(W/1536,H/1024),fit*1.19),w=1536*sc,h=1024*sc;
    pg.fillStyle='#000';pg.fillRect(0,0,W,H);
    pg.imageSmoothingEnabled=true;pg.drawImage(video,(W-w)/2,h>H?(H-h)*focus:(H-h)/2,w,h);pg.imageSmoothingEnabled=false;
  }
  // Quadro com câmera (zoom, foco, inclinação) na camada de baixo; devolve o mapeador para a tela.
  function panel(i,z,fx,fy,rot=0,source=art){
    if(reduced.matches){z=1.04;fx=.5;fy=.5;rot=0;}
    const [sx0,sy0]=PANEL[i],sc=Math.max(W/PW,(H-2*bars())/PH)*z;
    let tx=W/2-fx*PW*sc,ty=H/2-fy*PH*sc;tx=clamp(tx,W-PW*sc,0);ty=clamp(ty,H-bars()-PH*sc,bars());
    const m=reduced.matches?0:Math.min(W,H)*.022*shake,ox=(Math.random()*2-1)*m,oy=(Math.random()*2-1)*m;
    pg.save();pg.imageSmoothingEnabled=false;pg.translate(W/2+ox,H/2+oy);pg.rotate(rot);pg.translate(-W/2,-H/2);
    const track=root.AuroraChapterTracks?.current(chapterId,shot,sceneTime);
    const animated=root.AuroraChapterMotion?.render(source,i,source===endingArt?'ending':chapterId,sceneTime,{reduced:reduced.matches,talking:track?.speaker==='Iara'});
    pg.drawImage(animated||source,animated?0:sx0,animated?0:sy0,PW,PH,tx,ty,PW*sc,PH*sc);pg.restore();
    return(x,y)=>({x:tx+x*PW*sc+ox,y:ty+y*PH*sc+oy});
  }
  function screenGlow(x,y,r,color,alpha){if(film)return;pg.save();pg.globalCompositeOperation='lighter';pg.globalAlpha=alpha;const gr=pg.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'transparent');pg.fillStyle=gr;pg.fillRect(x-r,y-r,r*2,r*2);pg.restore();}
  function screenSparks(dt,rate,box,color,up=true){
    if(reduced.matches||film)return;
    if(Math.random()<dt*rate)motes.push({x:box[0]+Math.random()*(box[2]-box[0]),y:box[1]+Math.random()*(box[3]-box[1]),vx:(Math.random()-.5)*40,vy:up?-40-Math.random()*60:20,life:1.6,age:0,c:color,s:Math.max(2,Math.round(W/320))});
    for(const m of motes){m.age+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;}motes=motes.filter(m=>m.age<m.life);
    pg.save();pg.globalCompositeOperation='lighter';for(const m of motes){pg.globalAlpha=1-m.age/m.life;pg.fillStyle=m.c;pg.fillRect(m.x,m.y,m.s,m.s);}pg.restore();
  }
  function vignette(){const gr=pg.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(3,4,12,.7)');pg.fillStyle=gr;pg.fillRect(0,0,W,H);}
  // Roteiro dos quadros: as posições (x,y de 0 a 1) seguem a composição pedida em docs/CENAS-DE-CAPITULO.md.
  const SHEETS={
    archive:[
      {dur:6.6,sheet:true,draw(t,dt){
        const at=panel(0,lerp(1.05,1.28,ease(t/6.6)),.5,.45);
        screenGlow(at(.5,.4).x,at(.5,.4).y,W*.25,'#8ff0e0',.25+.15*Math.sin(t*3));
        screenSparks(dt,40,[at(.35,.15).x,at(.35,.15).y,at(.65,.75).x,at(.65,.75).y],'#c6fff4');
        cue('a1',t,.3,'vigia-fase');cue('a2',t,1.4,'magia');
        const rise=Math.max(0,1-Math.abs(t-1.4)/.65);screenGlow(W*.5,H*.42,W*.25,'#a8ffe8',rise*.28);
      }},
      {dur:6.4,sheet:true,draw(t,dt){
        const at=panel(1,1.12,.5,lerp(.3,.62,ease(t/6.4)));
        cue('b1',t,.3,'bells');cue('b2',t,2.2,'bells');cue('b3',t,3,'bolhas');
        for(const start of [.3,2.2]){const a=t-start;if(a>=0&&a<1.5)screenGlow(W*.5,H*.4,W*(.09+a*.2),'#ffdb9b',Math.max(0,1-a/1.5)*.13);}
        if(t>.3&&t<.5||t>2.2&&t<2.4)shake=.25;
      }},
      {dur:7,sheet:true,draw(t,dt){
        const at=panel(2,lerp(1.08,1.32,ease(t/7)),lerp(.45,.62,ease(t/7)),.45);
        screenGlow(at(.68,.45).x,at(.68,.45).y,W*.22,'#9ff0e6',.2+.1*Math.sin(t*2));
        cue('c1',t,.2,'chime');
      }},
      {dur:5.6,sheet:true,draw(t,dt){
        const at=panel(3,lerp(1.3,1.1,out(t/1.2)),.5,.5,reduced.matches?0:Math.sin(t*1.4)*.01);
        cue('d1',t,.25,'crack');if(t>.25&&t<.5)shake=1;
        if(t>=.25&&t<.55&&!reduced.matches&&!film){pg.save();pg.globalAlpha=.65*(1-(t-.25)/.3);pg.fillStyle='#ffffff';pg.fillRect(0,0,W,H);pg.restore();}
        screenSparks(dt,t>=.25&&t<1.8?90:0,[0,0,W,H*.6],'#e8fffb',false);
      }},
    ],
    glasshouse:[
      {dur:6.6,sheet:true,draw(t,dt){
        const at=panel(0,lerp(1.05,1.25,ease(t/6.6)),.5,.45);
        screenSparks(dt,36,[at(.3,.2).x,at(.3,.2).y,at(.7,.8).x,at(.7,.8).y],Math.random()<.4?'#ffc8d8':'#d6ffb0');
        cue('a1',t,.3,'vigia-fase');cue('a2',t,1.4,'magia');
        const rise=Math.max(0,1-Math.abs(t-1.4)/.65);screenGlow(W*.5,H*.42,W*.25,'#a8ffe8',rise*.28);
      }},
      {dur:6.6,sheet:true,draw(t,dt){
        const at=panel(1,lerp(1.05,1.2,ease(t/6.6)),.5,lerp(.55,.4,ease(t/6.6)));
        cue('b1',t,.4,'chime');
      }},
      {dur:7,sheet:true,draw(t,dt){
        const at=panel(2,lerp(1.1,1.35,ease(t/7)),.5,.35);
        if(!film){pg.save();pg.globalCompositeOperation='multiply';pg.globalAlpha=.25+.2*ease(t/3);pg.fillStyle='#2a1a4a';pg.fillRect(0,0,W,H);pg.restore();}
        cue('c0',t,.2,'low');
      }},
      {dur:5.6,sheet:true,draw(t,dt){
        const at=panel(3,lerp(1.3,1.1,out(t/1.2)),.5,.5);void at;
        cue('d1',t,.25,'crack');if(t>.25&&t<.5)shake=1;
        if(t>=.25&&t<.55&&!reduced.matches&&!film){pg.save();pg.globalAlpha=.65*(1-(t-.25)/.3);pg.fillStyle='#ffffff';pg.fillRect(0,0,W,H);pg.restore();}
        screenSparks(dt,t>=.25&&t<1.8?90:0,[0,0,W,H*.6],'#e8fffb',false);
      }},
    ],
  };
  SHEETS.forest=[8,7.2,7.2,6.4].map((dur,i)=>({dur,sheet:true,draw(t,dt){
    panel(i,lerp(1.02,1.14,ease(t/dur)),.5,i===3?.3:.5);
    if(i===1)screenSparks(dt,20,[0,0,W,H*.6],'#bfeaf0',false);
    cue('f'+i,t,.3,['vigia-fase','bolhas','chime','low'][i]);
  }}));
  SHEETS.mountain=[13.4,8,8,7.4].map((dur,i)=>({dur,sheet:true,draw(t,dt){
    panel(i,lerp(1.02,1.14,ease(t/dur)),.5,[.4,.4,.5,.5][i]);
    if(i===0||i===3)screenSparks(dt,i?9:16,[0,0,W,H*.7],i?'#ffce7a':'#dcecff',false);
    cue('m'+i,t,.3,['chime','bolhas','low','vigia-fase'][i]);
  }}));
  function endingPlans(id){
    const index=id==='glasshouse'?2:0;
    return [
      {dur:id==='archive'?9:id==='forest'||id==='mountain'?8:11,sheet:true,kind:'dialogue',draw(t,dt){
        const map=endingArt?panel(index,lerp(1.01,1.07,ease(t/11)),.5,.49,0,endingArt):panel(3,1.02,.5,.5);
        screenSparks(dt,reduced.matches?0:7,[W*.12,H*.12,W*.88,H*.6],'#aee8dc');
        cue('iara',t,.3,'low');
      }},
      {dur:id==='archive'?6.2:6.8,sheet:true,kind:'conclusion',draw(t,dt){
        if(endingArt)panel(index+1,lerp(1.01,1.08,ease(t/7)),.5,.49,0,endingArt);else panel(3,1.02,.5,.5);
        if(!film){pg.save();pg.fillStyle='#060919';pg.globalAlpha=.38;pg.fillRect(0,0,W,H);pg.restore();}
        screenSparks(dt,reduced.matches?0:5,[W*.1,H*.15,W*.9,H*.8],id==='archive'?'#b7ffd2':'#cab9ff');
        cue('end-title',t,.2,'title');
        titleCard(t,...TITLE[id]);
      }}
    ];
  }
  function loadArt(file){
    return new Promise(done=>{
      const img=new Image(),timer=setTimeout(()=>done(null),6000);
      img.onload=()=>{clearTimeout(timer);done(img.naturalWidth===1536&&img.naturalHeight===1024?img:null);};
      img.onerror=()=>{clearTimeout(timer);done(null);};img.src=BASE+file;
    });
  }

  /* ---------- Laço ---------- */
  function resize(){
    dpr=Math.min(2,root.devicePixelRatio||1);W=el.clientWidth;H=el.clientHeight;
    for(const c of [pix,view]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
    const band=Math.max(1,H-2*bars());LW=clamp(Math.round(LH*W/band),280,440);CX=Math.round(LW/2);
    buf.width=LW;buf.height=LH;b.imageSmoothingEnabled=false;
  }
  function go(i){
    if(i>=story.length){finish();return;}
    stopSceneSound();shot=i;shotAt=clock;typed={};cues=new Set();motes=[];
    const subtitle=el?.querySelector('.cine-subtitle');if(subtitle){subtitle.hidden=true;subtitle.textContent='';}
    if(el){el.dataset.shot=String(i);el.dataset.render=film?'film':story[i].sheet?'illustrated':'procedural';el.dataset.kind=story[i].kind||'story';}
  }
  // Avançar: no filme, pula o vídeo para o começo do próximo plano.
  function advance(){
    if(!running||loading)return;const next=shot+1;
    if(film&&next<story.length){video.currentTime=FILM[chapterId].start[next]+.001;vLast=-1;vStall=0;}
    go(next);
  }
  function frame(now){
    if(!running)return;
    const dt=Math.min(.05,(now-last)/1000||0);last=now;clock+=dt;
    pollPad(dt);
    if(!running)return;
    if(holding){hold+=dt;if(hold>.9){finish();return;}}else hold=Math.max(0,hold-dt*3);
    const ring=el.querySelector('.cine-skip');ring.style.setProperty('--hold',Math.min(1,hold/.9).toFixed(3));ring.classList.toggle('is-holding',hold>.05);
    let t;
    if(film){
      const ct=video.currentTime,F=FILM[chapterId];
      if(ct===vLast&&!video.ended){vStall+=dt;if(vStall>12)toIllustrated();}else vStall=0;
      vLast=ct;
      if(film){
        if(video.ended||ct>=F.end-.04){finish();return;}
        let idx=0;while(idx<story.length-1&&ct>=F.start[idx+1])idx++;
        while(shot<idx)go(shot+1);
        t=Math.max(0,ct-F.start[shot]);
      }else{if(!running)return;t=clock-shotAt;}
    }else{
      t=clock-shotAt;
      if(t>=story[shot].dur){go(shot+1);if(!running)return;t=0;}
    }
    sceneTime=t;
    // Camada de cima (texto) é limpa e recebe as faixas de cinema; o quadro pinta pixels em b e texto em g.
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    const bar=film?0:bars();g.fillStyle='#000';g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);
    pg.setTransform(dpr,0,0,dpr,0,0);if(!film){pg.fillStyle='#000';pg.fillRect(0,0,W,H);} // esperando dados, o último quadro do filme fica na tela
    shake=Math.max(0,shake-dt*2);
    const fade=film?0:1-ease(t/.45);
    if(story[shot].sheet){
      story[shot].draw(t,dt);if(!film)vignette();
      if(fade>0){pg.globalAlpha=fade;pg.fillStyle='#000';pg.fillRect(0,0,W,H);pg.globalAlpha=1;}
    }else{
      b.globalAlpha=1;b.fillStyle='#000';b.fillRect(0,0,LW,LH);
      story[shot].draw(t,dt);
      if(fade>0){b.globalAlpha=fade;b.fillStyle='#000';b.fillRect(0,0,LW,LH);b.globalAlpha=1;}
      const sc=scale(),sx=reduced.matches?0:(Math.random()-.5)*shake*14,sy=reduced.matches?0:(Math.random()-.5)*shake*14;
      pg.imageSmoothingEnabled=false;pg.drawImage(buf,(W-LW*sc)/2+sx,(H-LH*sc)/2+sy,LW*sc,LH*sc);
    }
    filmSubtitle(t);
    raf=requestAnimationFrame(frame);
  }
  function pollPad(dt){
    const pads=navigator.getGamepads?.()||[];let a=false,bHeld=false;
    for(const p of pads){if(!p)continue;a=a||!!p.buttons[0]?.pressed;bHeld=bHeld||!!p.buttons[1]?.pressed;}
    if(a&&!padPrev)advance();padPrev=a;
    if(bHeld){padHold+=dt;holding=true;}else if(padHold){padHold=0;holding=false;}
  }
  function finish(){
    if(!running)return;running=false;finishing=true;cancelAnimationFrame(raf);stopSceneSound();film=false;stopFilm();
    removeEventListener('resize',resize);removeEventListener('keydown',onKey,true);removeEventListener('keyup',onKeyUp,true);
    const closing=el,done=onDone;closing.classList.add('is-leaving');
    setTimeout(()=>{closing.remove();finishing=false;onDone=null;done?.();},350);
  }
  function onKey(e){
    if(!running||/^F([1-9]|1[0-2])$/.test(e.code))return; // F5, F11 e afins continuam com o navegador
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(['Space','Enter','Escape','NumpadEnter'].includes(e.code)){holding=true;pressAt=clock;}
    else if(e.code==='ArrowRight')advance();
  }
  function onKeyUp(e){
    if(!running)return;e.preventDefault();e.stopImmediatePropagation();
    if(['Space','Enter','Escape','NumpadEnter'].includes(e.code)){holding=false;if(clock-pressAt<.3)advance();}
  }
  function play(id,opts={}){
    if(!STORIES[id]||running||finishing)return false;
    onDone=opts.onDone;story=STORIES[id];chapterId=id;
    running=true;
    // o vídeo nasce dentro do gesto do jogador, para poder tocar com som
    film=!!FILM[id]&&!reduced.matches&&!!document.createElement('video').canPlayType?.('video/mp4');
    const pre=ready[id],token=++playToken;
    if(film){filmVideo(id);story=filmStory(id);}
    // A cena aparece na hora (tela preta com "segure para pular") e já aceita pular enquanto a arte carrega.
    mount();loading=true;clock=0;hold=0;holding=false;padPrev=true;padHold=0;last=performance.now();raf=requestAnimationFrame(waitFrame);
    Promise.all([pre?.art||loadArt('capitulo-'+id+'.png'),pre?.ending||loadArt(endingFile(id))]).then(([img,ending])=>{
      if(!running||token!==playToken)return;
      art=img;endingArt=ending;story=film?filmStory(id):img?[...SHEETS[id],...endingPlans(id)]:STORIES[id];
      loading=false;cancelAnimationFrame(raf);start();
    });
    return true;
  }
  let loading=false,playToken=0;
  function waitFrame(now){
    if(!running||!loading)return;
    const dt=Math.min(.05,(now-last)/1000||0);last=now;
    let bHeld=false;for(const p of navigator.getGamepads?.()||[])if(p)bHeld=bHeld||!!p.buttons[1]?.pressed;
    if(bHeld){padHold+=dt;holding=true;}else if(padHold){padHold=0;holding=false;}
    if(holding){hold+=dt;if(hold>.9){loading=false;finish();return;}}else hold=Math.max(0,hold-dt*3);
    const ring=el.querySelector('.cine-skip');ring.style.setProperty('--hold',Math.min(1,hold/.9).toFixed(3));ring.classList.toggle('is-holding',hold>.05);
    raf=requestAnimationFrame(waitFrame);
  }
  function mount(){
    el=document.createElement('section');el.className='chapter-cine';el.setAttribute('aria-label','Cena de encerramento do capítulo');
    el.innerHTML='<canvas class="cine-pix"></canvas><canvas class="cine-text"></canvas><p class="sr-only" aria-live="polite"></p><p class="cine-subtitle" aria-live="polite" hidden></p>'+(film?'<div class="cine-title" data-chapter="'+chapterId+'"><small></small><strong></strong><i></i><span></span></div>':'')+'<div class="cine-skip"><span class="cine-ring"></span><span class="cine-hint">Segure para pular</span></div>';
    if(film){const box=el.querySelector('.cine-title');['small','strong','span'].forEach((q,i)=>{box.querySelector(q).textContent=TITLE[chapterId][i];});}
    document.body.append(el);
    pix=el.querySelector('.cine-pix');pg=pix.getContext('2d');
    view=el.querySelector('.cine-text');g=view.getContext('2d');
    // A Pixelify junta "fi"/"fl" numa ligadura que parece outra letra: um ZWNJ separa os pares.
    const nolig=v=>String(v).replace(/f([ijlf])/g,'f\u200C$1');
    for(const fn of ['fillText','strokeText','measureText']){const orig=g[fn].bind(g);g[fn]=(text,...rest)=>orig(nolig(text),...rest);}
    buf=document.createElement('canvas');b=buf.getContext('2d');
    resize();addEventListener('resize',resize);
    addEventListener('keydown',onKey,true);addEventListener('keyup',onKeyUp,true);
    el.addEventListener('pointerdown',()=>{if(running){holding=true;pressAt=clock;}});
    el.addEventListener('pointerup',()=>{if(!running||!holding)return;holding=false;if(clock-pressAt<.3)advance();});
    el.addEventListener('pointercancel',()=>{holding=false;});
  }
  function start(){
    root.AuroraSound?.stop?.();
    if(film){try{K()?.stopMusic?.(.6);}catch{}vLast=-1;vStall=0;}
    else try{K()?.startMusic?.(2.5,'musica-patio',14,.8);}catch{}
    clock=0;shake=0;last=performance.now(); // quem já segurava para pular durante o carregamento continua segurando
    go(0);if(film){try{video.currentTime=0;}catch{}startFilm();}raf=requestAnimationFrame(frame);
  }
  root.AuroraChapterCine={play,has:id=>!!STORIES[id],get running(){return running||finishing;},get sheet(){return !!art;},get illustratedEnding(){return !!endingArt;},get film(){return film;},prefetch,STORIES,SHEETS};
})(window);

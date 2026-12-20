/*
 * Tela de título 0.38 — "a travessia entre dimensões" em pixel art, em laço.
 * Tudo é desenhado num canvas de baixa resolução (um pixel lógico = 2–4 px de tela) e ampliado
 * sem suavização: túnel dimensional que atravessa quatro mundos (Terra, Kalandra, Marés, Jardins),
 * estrelas em dobra, anéis de runas, raios, fragmentos de mundos e Aurora com o estandarte.
 * O logo é composto em pixels a partir da fonte Cinzel, no idioma da capa ilustrada (0.38.2): pedra
 * entalhada como o portal, luz teal do vórtice, anel armilar com gema, trepadeiras e "DA AURORA" em runas.
 *
 * 0.38.1 — Capa ilustrada: quando kalandra/capa-animada.js carrega as imagens de kalandra/assets/capa/
 * (portal animado, Aurora ao vento, estrelas cadentes), ela vira o fundo (#title-cover) e esta cena
 * passa a desenhar só o logo, num canvas transparente. Em telas deitadas o logo e o caderno vão para o
 * terço esquerdo (zona calma da arte); em pé ficam centralizados. Se a capa falhar, o túnel volta.
 */
(function(root){
  'use strict';
  const BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
  const TAU=Math.PI*2;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Paletas do túnel, do mais escuro ao mais claro. A cena passa por elas em sequência.
  const WORLDS=[
    {name:'Terra',pal:['#06040c','#170b26','#331542','#5f2656','#b2524c','#ffbf78','#fff1cf'],ring:'#ffd59a'},
    {name:'Kalandra',pal:['#04070f','#0a182b','#0e3044','#135c66','#2b9e9a','#86ecd8','#f0fff6'],ring:'#a6fff0'},
    {name:'Marés',pal:['#03050d','#08132c','#0f2856','#1d4a92','#4889dc','#b6defe','#f4fbff'],ring:'#c6e6ff'},
    {name:'Jardins',pal:['#030806','#091d15','#113824','#1e6338','#55a456','#cff29a','#fbffe6'],ring:'#e2ffb0'},
  ];
  const STAGE=7.5,BLEND=1.4,LOOP=STAGE*WORLDS.length;
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
  const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const PALS=WORLDS.map(w=>w.pal.map(rgb));
  const smooth=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
  const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};

  // ---------- Textura do túnel: ruído de valor periódico (128×128), gerado uma vez ----------
  const TEX=128,tex=new Float32Array(TEX*TEX);
  (function(){
    const lattice=(s,x,y)=>hash(((x%s+s)%s)*157+((y%s+s)%s)*311+s*7);
    const value=(s,x,y)=>{const x0=Math.floor(x),y0=Math.floor(y),fx=smooth(x-x0),fy=smooth(y-y0);
      const a=lattice(s,x0,y0),b=lattice(s,x0+1,y0),c=lattice(s,x0,y0+1),d=lattice(s,x0+1,y0+1);
      return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;};
    for(let y=0;y<TEX;y++)for(let x=0;x<TEX;x++){
      let v=0,amp=.55,norm=0;
      for(const s of [4,8,16,32]){v+=value(s,x*s/TEX,y*s/TEX)*amp;norm+=amp;amp*=.5;}
      v/=norm;
      // Faixas de nebulosa: realça cristas para formar filamentos.
      tex[y*TEX+x]=Math.pow(Math.max(0,Math.min(1,(v-.28)*1.9)),1.35);
    }
  })();

  // ---------- Utilitários de pixel ----------
  function px(g,x,y,c,w=1,h=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
  // Desenha com o canvas comum e devolve uma máscara binária (sem antialias) para pintar em pixels.
  function maskOf(w,h,draw,cut=110){
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g);
    const d=g.getImageData(0,0,w,h).data,m=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++)m[i]=d[i*4+3]>cut?1:0;return m;
  }
  function dilate(m,w,h,r){
    const o=new Uint8Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(m[y*w+x]){o[y*w+x]=1;continue;}
      let hit=0;for(let dy=-r;dy<=r&&!hit;dy++)for(let dx=-r;dx<=r;dx++){
        if(Math.abs(dx)+Math.abs(dy)>r+ (r>1?1:0))continue;const xx=x+dx,yy=y+dy;
        if(xx>=0&&yy>=0&&xx<w&&yy<h&&m[yy*w+xx]){hit=1;break;}
      }
      o[y*w+x]=hit;
    }
    return o;
  }

  // ---------- Logo (0.38.2) — no idioma da capa ilustrada ----------
  // Letras em pedra entalhada como as colunas do portal, com luz de borda teal vinda do vórtice
  // (à direita). Acima, um arco de bronze com o anel armilar e a gema; trepadeiras pelo arco;
  // abaixo, "DA AURORA" em runas acesas entre filetes de bronze. Tudo pintado pixel a pixel.
  function buildLogo(W,H,fontReady,fit=.78){
    const font=fontReady?'AuroraCinzel':'Georgia';
    const probe=document.createElement('canvas').getContext('2d');
    const track=s=>Math.max(0,Math.round(s*.05));
    const measure=(wt,s,txt,tr)=>{probe.font=`${wt} ${s}px ${font}`;probe.letterSpacing=tr+'px';return probe.measureText(txt).width;};
    let size=Math.round(Math.min(H*(H<230?.13:.16),46));
    for(;size>12;size--)if(measure(900,size,'ESTANDARTES',track(size))+size*.6<=W*fit)break;
    const tr=track(size),textW=Math.ceil(measure(900,size,'ESTANDARTES',tr))+4;
    const ss=Math.max(8,Math.round(size*.4)),str=Math.max(1,Math.round(ss*.28));
    const subFont=`400 ${ss}px ${fontReady?'AuroraPixel':'monospace'}`;probe.font=subFont;probe.letterSpacing=str+'px';const subW=Math.ceil(probe.measureText('DA AURORA').width);
    const ringR=Math.max(6,Math.round(size*.5));
    const pad=Math.round(size*.45),LW=textW+pad*2;
    const capTop=ringR*2+4,base=capTop+Math.round(size*.8);
    const subY=base+Math.round(size*.22)+Math.ceil(ss*.7),LH=subY+Math.ceil(ss*.7)+6;
    const cx=Math.round(LW/2);
    const letters=maskOf(LW,LH,g=>{g.font=`900 ${size}px ${font}`;g.letterSpacing=tr+'px';g.textAlign='center';g.textBaseline='alphabetic';
      g.fillStyle='#fff';g.fillText('ESTANDARTES',cx+tr/2,base);});
    let y0=LH,y1=0;for(let y=0;y<LH;y++)for(let x=0;x<LW;x++)if(letters[y*LW+x]){y0=Math.min(y0,y);y1=Math.max(y1,y);}
    // Anel armilar com gema, apoiado no alto do arco
    const rcy=Math.max(ringR+2,y0-Math.round(ringR*.9)),ringW=Math.max(2,Math.round(ringR*.24));
    const ring=maskOf(LW,LH,g=>{g.strokeStyle='#fff';g.lineWidth=ringW;g.beginPath();g.arc(cx,rcy,ringR-ringW/2,0,TAU);g.stroke();
      g.lineWidth=1;g.beginPath();g.arc(cx,rcy,ringR*.6,0,TAU);g.stroke();
      g.lineWidth=Math.max(1,Math.round(ringW*.6));
      for(let k=0;k<4;k++){const a=k*TAU/4+TAU/8;g.beginPath();g.moveTo(cx+Math.cos(a)*ringR*.6,rcy+Math.sin(a)*ringR*.6);g.lineTo(cx+Math.cos(a)*(ringR-1),rcy+Math.sin(a)*(ringR-1));g.stroke();}});
    const gemR=Math.max(2,Math.round(ringR*.34));
    const gem=maskOf(LW,LH,g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(cx,rcy-gemR*1.3);g.lineTo(cx+gemR,rcy);g.lineTo(cx,rcy+gemR*1.3);g.lineTo(cx-gemR,rcy);g.closePath();g.fill();});
    // Arco de bronze (o contorno do portal) por trás das letras
    // Arco de bronze: só a parte que fica acima das letras, com remates de gema nas pontas
    const ay=Math.round(y0+size*.5),arx=Math.round(textW/2-size*.1),ary=ay-rcy,archW=Math.max(2,Math.round(size*.08));
    const a0=Math.PI+Math.asin(Math.min(.98,(ay-y0+archW+3)/ary)),a1=TAU-(a0-Math.PI);
    const capR=Math.max(2,Math.round(size*.1)),caps=[a0,a1].map(a=>[Math.round(cx+Math.cos(a)*arx),Math.round(ay+Math.sin(a)*ary)]);
    const arch=maskOf(LW,LH,g=>{g.strokeStyle='#fff';g.lineWidth=archW;g.beginPath();g.ellipse(cx,ay,arx,ary,0,a0,a1);g.stroke();
      g.fillStyle='#fff';for(const [qx,qy] of caps){g.beginPath();g.moveTo(qx,qy-capR);g.lineTo(qx+capR,qy);g.lineTo(qx,qy+capR);g.lineTo(qx-capR,qy);g.closePath();g.fill();}});
    // Subtítulo e filetes
    const sub=maskOf(LW,LH,g=>{g.font=subFont;g.letterSpacing=str+'px';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('DA AURORA',cx+str/2,subY+1);},90);
    const gap=Math.round(ss*.8),lineL=Math.max(6,Math.round((textW*.8-subW)/2-gap)),th=size>=30?2:1,dd=Math.max(2,Math.round(ss*.32));
    const filet=maskOf(LW,LH,g=>{g.fillStyle='#fff';for(const s of [-1,1]){const x0=cx+s*(subW/2+gap),x1=x0+s*lineL;
      g.fillRect(Math.min(x0,x1),subY,Math.abs(x1-x0),th);}});
    const ends=[-1,1].map(s=>[Math.round(cx+s*(subW/2+gap+lineL+dd*.6)),subY+(th>1?1:0)]);
    const studs=maskOf(LW,LH,g=>{g.fillStyle='#fff';for(const [ex,ey] of ends){g.beginPath();g.moveTo(ex,ey-dd);g.lineTo(ex+dd,ey);g.lineTo(ex,ey+dd);g.lineTo(ex-dd,ey);g.closePath();g.fill();}});
    // Trepadeiras: caule que serpenteia pelo arco, folhas e uma ponta que pende sobre as letras
    const vine=new Uint8Array(LW*LH);
    const setV=(x,y,v)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<LW&&y<LH&&vine[y*LW+x]<v)vine[y*LW+x]=v;};
    const leaf=(x,y,d)=>{setV(x,y,2);setV(x+d,y,2);setV(x,y-1,2);setV(x+d,y-1,3);setV(x+d*2,y-1,3);setV(x+d,y-2,3);};
    const step=Math.max(5,Math.round(size*.24)),amp=Math.max(1.5,size*.06);
    const along=(a0,a1,seed)=>{const n=Math.ceil(Math.abs(a1-a0)*Math.max(arx,ary)*1.2);let last=[0,0];
      for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,nx=Math.cos(a),ny=Math.sin(a),w=Math.sin(i*.3+seed)*amp-archW*.5-1;
        const ex=cx+nx*(arx+w),ey=ay+ny*(ary+w);setV(ex,ey,1);last=[ex,ey];
        if(i>2&&i%step===0)leaf(ex+nx*2,ey+ny*2,hash(i+seed)>.5?1:-1);}
      return last;};
    const hang=(x,y,len,seed)=>{for(let i=0;i<len;i++){const xx=x+Math.sin(i*.35+seed)*1.4;setV(xx,y+i,1);if(i>2&&i%Math.max(4,step-1)===0)leaf(xx,y+i,i%2?1:-1);}};
    const span_=a1-a0,vl=along(a0+span_*.36,a0+span_*.04,1.3),vr=along(a1-span_*.3,a1-span_*.06,4.1);
    hang(vl[0]-1,vl[1]+1,Math.max(3,Math.round(size*.16)),.7);hang(vr[0]+1,vr[1]+1,Math.max(2,Math.round(size*.12)),2.2);
    // Composição
    const img=new ImageData(LW,LH),D=img.data;
    const put=(i,c,a=255)=>{D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];D[i*4+3]=a;};
    const INK=rgb('#1c1322'),SUBINK=rgb('#0d3442');
    const BR=['#fbe7b4','#e6bf7c','#c69353','#9a6834','#62401f','#3c2614'].map(rgb);
    const TEAL=['#f0ffff','#a6f6f8','#5fdbe6','#2aa0b8','#156078'].map(rgb);
    const LEAF=['#24401f','#4b7a35','#86b552'].map(rgb);
    const all=new Uint8Array(LW*LH);
    for(let i=0;i<all.length;i++)all[i]=letters[i]|ring[i]|gem[i]|arch[i]|sub[i]|filet[i]|studs[i]|(vine[i]?1:0);
    // Contorno fino (1 px) em tom quente e uma sombra curta; o subtítulo tem contorno teal escuro.
    const o1=dilate(all,LW,LH,1),os=dilate(sub,LW,LH,1);
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=y*LW+x;
      if(o1[i]&&!all[i])put(i,os[i]&&!dilate1(i)?SUBINK:INK);
      else if(y>0&&o1[(y-1)*LW+x]&&!o1[i])put(i,INK,120);
    }
    function dilate1(i){const x=i%LW;return (all[i-LW]&&!sub[i-LW])||(all[i+LW]&&!sub[i+LW])||(x>0&&all[i-1]&&!sub[i-1])||(x<LW-1&&all[i+1]&&!sub[i+1]);}
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=y*LW+x;
      if(arch[i]){const cap=caps.some(([qx,qy])=>Math.abs(x-qx)+Math.abs(y-qy)<=capR);
        put(i,cap?(y<caps[0][1]?TEAL[1]:TEAL[3]):!arch[i-LW]?BR[1]:!arch[i+LW]?BR[5]:BR[3]);}
      if(ring[i]){const dx=x-cx,dy=y-rcy,d=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)+TAU)%TAU;
        if(d>ringR-ringW-.5){const tick=Math.abs(((a/(TAU/12))%1)-.5)>.42;put(i,tick?BR[4]:dy<-ringR*.3?BR[0]:dy<ringR*.25?BR[2]:BR[3]);}
        else put(i,dy<0?BR[1]:BR[3]);}
      if(gem[i]){const k=((x-cx)+(y-rcy))/(gemR*1.6);put(i,k<-.45?TEAL[0]:k<-.05?TEAL[1]:k<.35?TEAL[2]:TEAL[3]);}
      if(filet[i])put(i,y===subY?BR[1]:BR[3]);
      if(studs[i]){const k=((x-ends[0][0])*0+(y-subY))/dd;put(i,k<-.2?TEAL[0]:k<.3?TEAL[2]:TEAL[3]);}
      if(sub[i])put(i,!sub[i-LW]?TEAL[0]:y<subY?TEAL[1]:TEAL[2]);
    }
    // Letras de pedra entalhada, como as colunas do portal: cinza-azulado com grão em blocos 2×2,
    // bisel claro no alto, rachaduras, musgo nas bordas de cima e luz teal do vórtice na borda direita.
    const ST=['#e2e9ea','#bfc9cc','#9eabb1','#808e96','#64727c','#4a5661','#333c47'].map(rgb),MOSS=['#7fae4c','#4f7f38','#335a2a'].map(rgb);
    const span=Math.max(1,y1-y0),rim=[],crack=new Uint8Array(LW*LH);
    // Rachaduras: caminhadas curtas que descem em zigue-zague a partir de pontos fixos
    for(let n=0,cn=Math.round(textW/size*2.2);n<cn;n++){let x=Math.round(pad+hash(n*3.1)*textW),y=Math.round(y0+hash(n*5.7)*span*.6);
      for(let k=0,len=Math.round(size*(.18+hash(n*9.2)*.3));k<len;k++){if(letters[y*LW+x])crack[y*LW+x]=1;y++;if(hash(n*31+k)>.55)x+=hash(n*17+k*3)>.5?1:-1;}}
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=y*LW+x;if(!letters[i])continue;
      const k=(y-y0)/span,grain=hash((x>>1)*7.3+(y>>1)*13.7)+hash((x>>2)*3.1+(y>>2)*5.9)*.6;
      let t=1+k*3.1+(grain-.8)*1.3;            // 1 (claro) … 5 (escuro)
      let c=ST[Math.max(1,Math.min(5,Math.round(t)))];
      if(crack[i])c=ST[6];else if(crack[i-1]&&!crack[i+1])c=ST[1];
      if(!letters[i-LW]){c=ST[0];if(hash(x*1.9+y)>.8)c=MOSS[0];}
      else if(!letters[i-LW*2]&&hash((x-0)*1.9+y-1)>.8)c=MOSS[1];
      else if(!letters[i+LW])c=ST[6];
      else if(!letters[i-1])c=ST[1];
      if(!letters[i+1]&&letters[i-LW]){c=k<.55?TEAL[2]:TEAL[3];rim.push([x,y]);}
      put(i,c);
    }
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const i=y*LW+x,v=vine[i];if(v)put(i,LEAF[v-1]);}
    const canvas=document.createElement('canvas');canvas.width=LW;canvas.height=LH;canvas.getContext('2d').putImageData(img,0,0);
    const tips=[];for(let y=1;y<LH-1;y++)for(let x=1;x<LW-1;x++){const i=y*LW+x;if(letters[i]&&!letters[i-LW]&&!letters[i-1]&&!letters[i+1])tips.push([x,y]);}
    return {canvas,W:LW,H:LH,letters,y0,y1,size,ring:{x:cx,y:rcy,r:ringR},sub:{y:subY,h:Math.ceil(ss*.7)+2,w:subW},rim,tips:tips.filter((_,i)=>i%3===0)};
  }

  // ---------- Fragmentos de mundos que escapam do portal ----------
  function sprite(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g);return c;}
  const FRAGMENTS=[
    // Ilhota com torre de Kalandra
    ()=>sprite(26,26,g=>{
      px(g,4,14,'#140a18',18,1);px(g,3,15,'#140a18',20,4);px(g,5,19,'#140a18',16,2);px(g,8,21,'#140a18',10,2);px(g,11,23,'#140a18',4,2);
      px(g,4,15,'#5b4a5e',18,3);px(g,6,18,'#43344a',14,2);px(g,9,20,'#33263a',8,2);px(g,12,22,'#2a1f30',2,2);
      px(g,4,14,'#5fae5a',18,1);px(g,5,13,'#87d36b',4,1);px(g,15,13,'#87d36b',5,1);
      px(g,11,3,'#140a18',6,11);px(g,12,4,'#d9cdb4',4,10);px(g,15,4,'#9c8c7a',1,10);px(g,12,6,'#3f6f8f',2,2);px(g,13,10,'#ffd27a',1,2);
      px(g,10,2,'#140a18',8,2);px(g,11,1,'#b1513f',6,2);px(g,13,0,'#e07a52',2,1);
    }),
    // Livro aberto (o caderno da Terra)
    ()=>sprite(22,14,g=>{
      px(g,1,3,'#140a18',20,9);px(g,2,4,'#f6ecd2',8,7);px(g,12,4,'#f6ecd2',8,7);px(g,10,4,'#a5584a',2,8);
      px(g,3,6,'#9d8a74',5,1);px(g,3,8,'#9d8a74',6,1);px(g,13,6,'#9d8a74',6,1);px(g,13,8,'#9d8a74',4,1);
      px(g,2,11,'#7a3a32',8,1);px(g,12,11,'#7a3a32',8,1);px(g,2,4,'#fffaf0',8,1);
    }),
    // Lanterna do Arquivo
    ()=>sprite(12,18,g=>{
      px(g,5,0,'#140a18',2,3);px(g,2,3,'#140a18',8,13);px(g,3,4,'#c78a3a',6,1);px(g,3,5,'#ffe9a8',6,9);px(g,4,6,'#ffffff',2,4);
      px(g,3,14,'#7a4a24',6,1);px(g,2,16,'#140a18',8,2);px(g,3,16,'#c78a3a',6,1);px(g,8,5,'#f0b25a',1,9);
    }),
    // Cristal dos Jardins
    ()=>sprite(14,20,g=>{
      px(g,6,0,'#140a18',2,1);px(g,5,1,'#140a18',4,1);
      for(let y=2;y<18;y++){const hw=y<6?y-1:y>13?18-y:4;px(g,7-hw-1,y,'#140a18',hw*2+2,1);px(g,7-hw,y,'#8ff0c0',hw,1);px(g,7,y,'#2fa37a',hw,1);px(g,7,y,'#e8fff4',1,1);}
      px(g,4,18,'#140a18',6,2);
    }),
    // Lasca de rocha com raízes
    ()=>sprite(18,16,g=>{
      px(g,2,2,'#140a18',14,8);px(g,4,10,'#140a18',10,3);px(g,7,13,'#140a18',4,3);
      px(g,3,3,'#6d5c70',12,3);px(g,3,6,'#4b3d52',12,3);px(g,5,9,'#3a2d40',8,3);px(g,8,12,'#2d2234',2,3);
      px(g,3,2,'#4f9a52',12,1);px(g,12,10,'#7a5a3c',1,5);px(g,5,10,'#7a5a3c',1,4);
    }),
  ];

  // ---------- Aurora de costas, com o estandarte (pixel a pixel) ----------
  const AURORA_MAP=[
    '......oooooo......',
    '....ooLLLhhhoo....',
    '...oLLLhhhhhhho...',
    '..oLLhhhhhhhhhho..',
    '..oLhhhhhhhhhhHo..',
    '..ohhhhhhhhhhhHo..',
    '..ohhhhhhhhhhHHo..',
    '..oHhhhhhhhhhHHo..',
    '.ooyYYyhhhhyYYyoo.',
    'oBBBByhhhhhhyCCCCo',
    'oBBBBchhhhhhcCCCCo',
    'oBBBccHhhhhHcCCCCo',
    'oBBccccHhhHccCCCCo',
    'oBBcccccHHcccCCCCo',
    'oBBccccccccccCCCCo',
    'oBBccccccccccCCCCo',
    'oBccccccccccccCCCo',
    'oBccccccccccccCCCo',
    'oBcccccCccccccCCCo',
    'oBcccccCcccccccCCo',
    'oBcccccCcccccccCCo',
    'oBccccCCcccccccCCo',
    'oyyyyyyYyyyyyyyyyo',
    '.ooooppoooppoooo..',
    '....oppo..oppo....',
    '....oppo..oppo....',
    '....obbo..obbo....',
    '....obbo..obbo....',
    '...obnbo.obnbo....',
    '...ooooo.ooooo....',
  ];
  const AURORA_PAL={o:'#120a16',H:'#8e3320',h:'#c8552e',L:'#ec8e4c',C:'#143459',c:'#1f4a7a',B:'#2f6fa8',y:'#d39a3c',Y:'#ffd76a',p:'#3c3050',b:'#3a2418',n:'#6a4630'};
  function drawAurora(g,x,y,t,light){
    const rows=AURORA_MAP.length,w=AURORA_MAP[0].length;
    const ox=Math.round(x-w/2),oy=Math.round(y-rows);
    for(let r=0;r<rows;r++){
      const line=AURORA_MAP[r];
      // O manto e as mechas tremulam com o vento que sai do portal (para a esquerda).
      const flap=r>=13&&r<=22?Math.round(Math.sin(t*2.6+r*.55)*((r-12)/10)*2.2+((r-12)/10)*1.5):0;
      const hair=r<=8?Math.round(Math.sin(t*3.4+r*.7)*.6):0;
      const dx=-(flap+hair);
      let lastSolid=-1;
      for(let c=0;c<w;c++){const ch=line[c];if(ch==='.')continue;px(g,ox+c+dx,oy+r,AURORA_PAL[ch]);if(ch!=='o')lastSolid=c;}
      // Borda de luz do portal no lado direito de cada linha.
      if(lastSolid>=0)px(g,ox+lastSolid+dx,oy+r,light);
      // Barra do manto se alonga para trás quando o vento bate.
      if(flap>0&&r>=14&&r<=22)for(let k=1;k<=flap;k++)px(g,ox+dx-k+1,oy+r,r===22?AURORA_PAL.y:AURORA_PAL.C),px(g,ox+dx-flap,oy+r,AURORA_PAL.o);
    }
    // Mechas soltas ao vento
    for(let i=0;i<4;i++){const k=Math.round(Math.sin(t*4.2+i*1.3)*1.2);px(g,ox-1-i*2,oy+3+i*2+k,AURORA_PAL.h,2,1);px(g,ox-1-i*2,oy+2+i*2+k,AURORA_PAL.o,2,1);}
    // Mão e haste do estandarte
    const hx=ox+w-1,hy=oy+11;
    px(g,hx,hy,AURORA_PAL.o,3,3);px(g,hx+1,hy+1,'#f0c09a');
    const poleX=hx+1,poleTop=oy-30;
    px(g,poleX-1,poleTop,AURORA_PAL.o,4,rows+26);px(g,poleX,poleTop+1,'#9a6a36',1,rows+24);px(g,poleX+1,poleTop+1,'#d9a85a',1,rows+24);
    for(let k=0;k<rows+24;k+=3)px(g,poleX+1,poleTop+1+k,light);
    px(g,poleX-2,poleTop-3,AURORA_PAL.o,5,4);px(g,poleX-1,poleTop-2,'#ffd76a',3,2);px(g,poleX-1,poleTop-2,'#fff6cf',1,1);
    // Bandeira: tremula em colunas, vento para a esquerda
    const FW=26,FH=15;
    for(let i=0;i<FW;i++){
      const k=i/FW,wave=Math.round(Math.sin(t*5.2-i*.38)*k*3),cx=poleX-1-i,ty=poleTop+1+wave;
      const h=FH-Math.round(k*k*3)-(i>FW-5?(i-(FW-5))*2:0);
      if(h<2)continue;
      px(g,cx,ty-1,AURORA_PAL.o,1,h+2);
      const fold=Math.sin(t*5.2-i*.38+.7);
      px(g,cx,ty,fold>.35?'#35b0ad':fold<-.5?'#155a63':'#1d7a80',1,h);px(g,cx,ty,'#ffd76a',1,1);px(g,cx,ty+h-1,'#e0a23a',1,1);
    }
    const ex=poleX-12,ey=poleTop+1+Math.round(Math.sin(t*5.2-11*.38)*.45*3)+7;
    px(g,ex-1,ey-3,'#fff4cf',2,7);px(g,ex-3,ey-1,'#fff4cf',6,2);px(g,ex,ey,'#ffd76a',1,1);
  }

  // ---------- Cena ----------
  function create(canvas,opts={}){
    let cover=!!opts.cover,left=false,LX=0;
    let g=canvas.getContext('2d',{alpha:cover});
    let CY=.34,logoBottom=-1,W=0,H=0,P=3,image=null,lookU=null,lookV=null,shade=null,logo=null,fontReady=false;
    let stars=[],frags=[],bolts=[],last=0,running=false,frame=0,time0=performance.now();
    let revealAt=0,revealDur=0;   // entrada após a abertura do estúdio: o logo se materializa em pixels
    function resize(){
      const cw=canvas.clientWidth||innerWidth,ch=canvas.clientHeight||innerHeight;
      P=Math.max(2,Math.round(Math.min(ch/270,cw/400)));
      const w=Math.ceil(cw/P),h=Math.ceil(ch/P);
      if(w===W&&h===H)return;
      W=w;H=h;CY=H<230?.27:.31;canvas.width=W;canvas.height=H;
      // Capa ilustrada em tela deitada: logo no terço esquerdo, centrado em ~21% da largura.
      const wasLeft=left;left=cover&&cw/ch>=1.25;
      if(left!==wasLeft)opts.onLayout?.(left);
      logo=buildLogo(W,H,fontReady,left?.42:.78);
      LX=left?Math.max(Math.ceil(logo.W/2)+4,Math.round(W*.21)):W/2;
      canvas.parentElement?.style.setProperty('--logo-cx',Math.round(LX*P)+'px');
      if(cover)return; // o túnel (tabelas abaixo) só existe sem a capa
      image=g.createImageData(W,H);
      lookU=new Uint8Array(W*H);lookV=new Float32Array(W*H);shade=new Float32Array(W*H);
      const cx=W*.5,cy=H*CY;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const dx=x-cx,dy=(y-cy)*1.25,r=Math.hypot(dx,dy)+.001,i=y*W+x;
        lookU[i]=Math.floor(((Math.atan2(dy,dx)/TAU)+1)*TEX)%TEX;
        lookV[i]=TEX*7/(r*.12+1.6);
        const near=r/(H*.9),vig=Math.hypot(x/W-.5,(y/H-.5)*1.1);
        shade[i]=(.5+.75*Math.exp(-r/(H*.3))+.5*Math.exp(-r/(H*.08)))*(1-smooth((vig-.42)/.4)*.75);void near;
      }
      stars=Array.from({length:Math.round(W*H/520)},(_,i)=>({a:hash(i)*TAU,d:hash(i+99)*H*.8,s:.6+hash(i+7)}));
    }
    function palette(t){
      const k=((t%LOOP)+LOOP)%LOOP,stage=Math.floor(k/STAGE),local=k-stage*STAGE;
      const a=PALS[stage],b=PALS[(stage+1)%PALS.length],m=smooth((local-(STAGE-BLEND))/BLEND);
      return {pal:a.map((c,i)=>c.map((v,j)=>v+(b[i][j]-v)*m)),mix:m,stage,local,world:m>.5?WORLDS[(stage+1)%WORLDS.length]:WORLDS[stage],
        shift:local>STAGE-BLEND*.55&&local<STAGE-BLEND*.55+.5?1-(local-(STAGE-BLEND*.55))/.5:0};
    }
    function drawTunnel(t,info){
      const D=image.data,pal=info.pal,n=pal.length-1;
      const du=Math.floor(t*5)%TEX,dv=t*26,twist=t*.0;
      for(let y=0;y<H;y++){const by=(y&3)*4;for(let x=0;x<W;x++){
        const i=y*W+x,v=lookV[i];
        const u=(lookU[i]+du+Math.floor(v*.35))&(TEX-1),vv=Math.floor(v+dv)&(TEX-1);
        let val=tex[vv*TEX+u]*shade[i]*1.25+shade[i]*.16+info.shift*.35*shade[i];
        val=Math.min(n-.001,val*n+BAYER[by+(x&3)]-.5);
        const c=pal[Math.max(0,Math.floor(val))];D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];D[i*4+3]=255;
      }}
      g.putImageData(image,0,0);
      void twist;
    }
    function drawCore(t,info){
      const cx=Math.round(W*.5),cy=Math.round(H*CY),light=WORLDS.map(w=>w.pal[6]);
      const col=info.world.pal;
      // Núcleo do portal: círculos concêntricos em degraus de pixel.
      const pulse=1+.08*Math.sin(t*3);
      [[H*.075,col[4]],[H*.05,col[5]],[H*.028,col[6]]].forEach(([r,c])=>{r*=pulse;
        for(let y=-Math.ceil(r);y<=r;y++){const hw=Math.floor(Math.sqrt(Math.max(0,r*r-y*y))*1.25);px(g,cx-hw,cy+y,c,hw*2+1,1);}});
      // Raios de luz girando.
      for(let k=0;k<12;k++){const a=k*TAU/12+t*.25,len=H*(.16+.06*Math.sin(t*2+k));
        for(let d=H*.08;d<len;d+=1.6){g.globalAlpha=.55*(1-(d/len));px(g,cx+Math.cos(a)*d*1.25,cy+Math.sin(a)*d,col[6]);}}
      g.globalAlpha=1;void light;
    }
    function drawRings(t,info){
      const cx=W*.5,cy=H*CY,col=info.world.ring;
      for(const [rx,ry,spin,count,width] of [[H*.36,H*.115,.22,36,2],[H*.27,H*.085,-.34,24,1]]){
        // Arco elíptico em pixels; a metade de trás fica mais fraca.
        for(let n=0;n<220;n++){const a=n/220*TAU,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
          g.globalAlpha=Math.sin(a)>0?.85:.35;px(g,x,y,col,width,1);}
        for(let k=0;k<count;k++){const a=k/count*TAU+t*spin,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry,front=Math.sin(a)>0;
          g.globalAlpha=front?1:.4;
          const glyph=k%4;px(g,x-1,y-2,'#140a18',3,5);
          if(glyph===0)px(g,x,y-1,col,1,3);else if(glyph===1){px(g,x-1,y,col,3,1);px(g,x,y-1,col,1,1);}
          else if(glyph===2){px(g,x-1,y-1,col,1,1);px(g,x+1,y+1,col,1,1);px(g,x,y,col,1,1);}else{px(g,x-1,y-1,col,3,1);px(g,x,y,col,1,2);}
        }
      }
      g.globalAlpha=1;
    }
    function drawStars(t,dt,info){
      const cx=W*.5,cy=H*CY,col=info.world.pal;
      for(const s of stars){
        s.d+=(s.d*.9+6)*dt*s.s*(1+info.shift*3);
        if(s.d>H*1.1){s.d=2+Math.random()*8;s.a=Math.random()*TAU;s.s=.6+Math.random();}
        const len=Math.min(14,s.d*.06*s.s*(1+info.shift*4));
        const ca=Math.cos(s.a)*1.25,sa=Math.sin(s.a);
        g.globalAlpha=Math.min(1,s.d/(H*.25));
        for(let k=0;k<len;k+=1){px(g,cx+ca*(s.d-k),cy+sa*(s.d-k),k<1?col[6]:k<len*.5?col[5]:col[4]);}
      }
      g.globalAlpha=1;
    }
    function drawFragments(t,dt){
      if(frags.length<4&&Math.random()<dt*.7)frags.push({kind:Math.floor(Math.random()*FRAGMENTS.length),a:Math.random()*TAU,age:0,life:5+Math.random()*3});
      const cx=W*.5,cy=H*CY;
      frags=frags.filter(f=>(f.age+=dt)<f.life);
      for(const f of frags){
        const k=f.age/f.life,scale=Math.max(.25,Math.round((.15+k*k*2.6)*4)/4);
        const sp=FRAGMENTS[f.kind].img||(FRAGMENTS[f.kind].img=FRAGMENTS[f.kind]());
        const d=Math.pow(k,1.7)*H*1.05,x=cx+Math.cos(f.a)*d*1.3,y=cy+Math.sin(f.a)*d;
        g.globalAlpha=Math.min(1,k*5)*(1-smooth((k-.85)/.15));
        g.drawImage(sp,Math.round(x-sp.width*scale/2),Math.round(y-sp.height*scale/2),Math.round(sp.width*scale),Math.round(sp.height*scale));
      }
      g.globalAlpha=1;
    }
    function drawBolts(t,info){
      const cx=W*.5,cy=H*CY,col=info.world.pal;
      if(Math.random()<.025||info.shift>.95)bolts.push({a:Math.random()*TAU,t:0,seed:Math.random()*999});
      bolts=bolts.filter(b=>(b.t+=1/30)<.16);
      for(const b of bolts){let x=cx+Math.cos(b.a)*H*.36,y=cy+Math.sin(b.a)*H*.115;g.globalAlpha=1-b.t/.16;
        for(let n=0;n<14;n++){const a=b.a+(hash(b.seed+n)-.5)*1.2,step=H*.03;const nx=x+Math.cos(a)*step*1.3,ny=y+Math.sin(a)*step;
          const m=Math.max(Math.abs(nx-x),Math.abs(ny-y));for(let s=0;s<m;s++)px(g,x+(nx-x)*s/m,y+(ny-y)*s/m,s%3?col[6]:col[5]);x=nx;y=ny;}}
      g.globalAlpha=1;
    }
    function drawAurora_(t,info){
      // Poeira estelar lenta em camadas, na cor do mundo atual.
      const col=info.world.pal;
      for(let i=0;i<70;i++){const x=(hash(i)*W+t*(4+i%5*2))%W,y=(hash(i+40)*H+Math.sin(t*.5+i)*6+H)%H;
        g.globalAlpha=.25+.55*Math.abs(Math.sin(t*1.3+i));px(g,x,y,i%4?col[5]:col[6],i%9?1:2,1);}
      g.globalAlpha=1;
    }
    function drawShock(info){
      if(info.shift<=0)return;
      const cx=W*.5,cy=H*CY,k=1-info.shift,r=k*H*1.1,col=info.world.pal;
      for(let n=0;n<260;n++){const a=n/260*TAU;g.globalAlpha=info.shift;px(g,cx+Math.cos(a)*r*1.25,cy+Math.sin(a)*r,col[6],2,1);}
      g.globalAlpha=info.shift*.45;g.fillStyle=col[6];g.fillRect(0,0,W,H);g.globalAlpha=1;
    }
    function drawForeground(t,info){foreground(t,info);}
    function foreground(t,info){
      const bx=Math.round(W*.17),by=Math.round(H*.86+Math.sin(t*.9)*1),light=info.world.pal[5];
      const O='#120a16',w2=Math.round(Math.max(30,W*.1));
      const depth=Math.round(Math.max(34,H*.2)),STONE=['#6b5a70','#584862','#463852','#382c44','#2b2236'];
      for(let y=0;y<depth;y++){
        const k=y/depth,jag=y>3?Math.round((hash(y*3.1)-.5)*3):0,hw=Math.round(w2*(1-Math.pow(k,1.25)))+jag;if(hw<1)break;
        const hwL=hw+(y>3?Math.round((hash(y*7.7)-.5)*3):0);
        px(g,bx-hwL-1,by+y,O,hwL+hw+3,1);
        for(let x=-hwL;x<=hw;x++){
          let c;
          if(y<2)c=y===0?'#7fcf6a':'#4f9a52';
          else if(y<4)c=hash(x*1.3)>.55?'#3f7a44':'#5b4a5e';
          else{const band=Math.floor((y+hash(x*.7+Math.floor(y/4))*3)/5)%3,ramp=Math.min(4,Math.floor(k*4.2)+(band===2?1:0));
            c=((x+y)&1)&&hash(x*13+y*7)>.7?STONE[Math.min(4,ramp+1)]:STONE[ramp];}
          px(g,bx+x,by+y,c);
        }
        px(g,bx+hw,by+y,y<2?'#c8f5a0':light);
      }
      // Tufos de grama sobre a borda
      for(let i=0;i<9;i++){const x=bx-w2+4+Math.round(hash(i*5.3)*(w2*2-8)),hgt=1+Math.round(hash(i*2.7)*2),sw=Math.round(Math.sin(t*2+i)*.6);
        for(let k=1;k<=hgt;k++)px(g,x+(k===hgt?sw:0),by-k,k===hgt?'#9ee08a':'#5fae5a');}
      // Raízes pendentes
      for(let i=0;i<7;i++){const rx=bx-w2*.7+i*w2*.24,len=5+((i*7)%11),ry=by+depth*(.25+((i*3)%4)*.12);
        for(let k=0;k<len;k++)px(g,rx+Math.round(Math.sin(t*1.2+i+k*.3)*(k/len)*2),ry+k,k%3?'#2a1f30':'#4a3a2a',1,1);}
      // Cristais na rocha
      [[-w2*.62,0,6],[-w2*.5,1,4],[w2*.6,0,5]].forEach(([dx,dy,hgt],i)=>{const x=Math.round(bx+dx),y=by+dy;
        for(let r=0;r<hgt;r++){const hw=r===hgt-1?0:1;px(g,x-hw-1,y-r,O,hw*2+3,1);px(g,x-hw,y-r,r>hgt*.5?info.world.pal[6]:info.world.pal[5],hw*2+1,1);}
        px(g,x,y-hgt,O);px(g,x-1,y-hgt+1,info.world.pal[6]);
        g.globalAlpha=.35+.3*Math.sin(t*3+i);px(g,x,y-hgt-2,info.world.pal[6]);px(g,x-2,y-hgt,info.world.pal[6]);px(g,x+2,y-hgt+1,info.world.pal[6]);g.globalAlpha=1;});
      drawAurora(g,bx,by,t,light);
    }
    // Halo pontilhado (sem desfoque) em volta de um ponto
    function halo(hx,hy,rx,ry,color,alpha,seed){
      g.fillStyle=color;
      for(let r=1;r>.45;r-=.08){const n=Math.round((rx+ry)*r*2.4);g.globalAlpha=alpha*(1.15-r);
        for(let k=0;k<n;k++){if(hash(k*1.7+r*53+seed)>.4)continue;const a=k/n*TAU;g.fillRect(Math.round(hx+Math.cos(a)*rx*r),Math.round(hy+Math.sin(a)*ry*r),1,1);}}
      g.globalAlpha=1;
    }
    function drawLogo(t){
      if(!logo)return;
      // Sem balanço aqui: em pixels lógicos ele andaria aos saltos (1 px lógico = P px de tela).
      // A flutuação suave é feita no render, movendo o canvas em pixels de tela.
      const bob=0,x=Math.round(LX-logo.W/2);
      const y=Math.max(2,Math.round(H*CY-(logo.y0+logo.y1)/2));
      const pulse=.5+.5*Math.sin(t*2.2),R=logo.ring.r,gx=x+logo.ring.x,gy=y+logo.ring.y;
      // Brilho do portal atrás da gema e do subtítulo
      halo(gx,gy,R*(1.7+pulse*.3),R*(1.7+pulse*.3),'#8ff2f6',.35+.2*pulse,1);
      halo(x+logo.ring.x,y+logo.sub.y,logo.sub.w*.62,logo.sub.h*1.1,'#5fdbe6',.22+.12*pulse,2);
      g.drawImage(logo.canvas,x,y);
      // A borda teal das letras pulsa com o vórtice
      g.fillStyle='#d8ffff';g.globalAlpha=.15+.5*pulse;
      for(const [rx,ry] of logo.rim)g.fillRect(x+rx,y+ry,1,1);
      g.globalAlpha=1;
      // Núcleo da gema
      g.fillStyle='#ffffff';g.globalAlpha=.5+.5*pulse;g.fillRect(gx-1,gy-1,2,2);g.globalAlpha=1;
      // Centelhas que sobem da gema
      if(!reduced.matches)for(let i=0;i<7;i++){const k=(t*.3+hash(i))%1,mx=gx+Math.round((hash(i+3)-.5)*R*2.4+Math.sin(k*6+i)*2),my=gy-Math.round(R*.4+k*R*2.6);
        g.globalAlpha=1-k;px(g,mx,my,k<.35?'#e8ffff':'#6fe3ec');}
      g.globalAlpha=1;
      // Informa ao menu (caderno) onde o logo termina, em pixels de tela.
      const bottom=Math.round((y-bob+logo.sub.y+logo.sub.h+3)*P);
      if(bottom!==logoBottom){logoBottom=bottom;canvas.parentElement?.style.setProperty('--logo-bottom',bottom+'px');}
      // Reflexo que atravessa o bronze na diagonal
      const sweep=((t*.28)%1.8)*(logo.W+logo.H)-logo.H;
      g.fillStyle='#e8ffff';
      for(let yy=logo.y0;yy<=logo.y1;yy++){for(let k=0;k<3;k++){const xx=Math.round(sweep+k-(yy-logo.y0)*.6);
        if(xx>=0&&xx<logo.W&&logo.letters[yy*logo.W+xx]){g.globalAlpha=k===1?.55:.25;g.fillRect(x+xx,y+yy,1,1);}}}
      g.globalAlpha=1;
      logo.tips.forEach(([tx,ty],i)=>{const k=(t*.7+hash(i)*6)%6;if(k>.35)return;const s=Math.round(1+Math.sin(k/.35*Math.PI)*2);
        g.fillStyle='#c8fdff';g.fillRect(x+tx-s,y+ty,s*2+1,1);g.fillRect(x+tx,y+ty-s,1,s*2+1);});
    }
    // Revela o logo da esquerda para a direita com pontilhado Bayer; a frente da varredura brilha em teal.
    function materialize(now){
      const k=(now-revealAt)/1000/revealDur;
      if(k>=1.12||reduced.matches){revealDur=0;return;}
      if(k<=0||!logo){g.clearRect(0,0,W,H);return;}
      const x0=Math.round(LX-logo.W/2),span=logo.W*1.05,im=g.getImageData(0,0,W,H),d=im.data;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const o=(y*W+x)*4;if(!d[o+3])continue;
        const th=(x-x0)/span*.78+BAYER4[(y&3)*4+(x&3)]*.22;
        if(th>k)d[o+3]=0;
        else if(th>k-.07){d[o]=216;d[o+1]=255;d[o+2]=255;d[o+3]=255;}
      }
      g.putImageData(im,0,0);
    }
    function render(now){
      if(!running)return;
      requestAnimationFrame(render);
      if(document.hidden)return;
      // Capa ilustrada: o canvas só tem o logo, então ele flutua inteiro com subpixel de tela a cada
      // quadro (seno com respiração lenta), e o logo é redesenhado a 60 fps por ser leve.
      if(cover&&!reduced.matches){
        const ft=(now-time0)/1000,float=Math.sin(ft*1.15)*1.6+Math.sin(ft*.53+1.3)*.6;
        canvas.style.transform=`translate3d(0,${Math.round(float*P)}px,0)`;
      }else if(canvas.style.transform)canvas.style.transform='';
      if(now-last<1000/(cover?60:30)-2&&!reduced.matches)return;
      const dt=Math.min(.1,(now-last)/1000||0);last=now;
      resize();
      const t=reduced.matches?2.2:(now-time0)/1000,info=palette(t);
      if(cover){g.clearRect(0,0,W,H);drawLogo(t);if(revealDur)materialize(now);}
      else{
        drawTunnel(t,info);drawAurora_(t,info);drawStars(t,reduced.matches?0:dt,info);drawRings(t,info);drawCore(t,info);
        drawBolts(t,info);if(!reduced.matches)drawFragments(t,dt);drawShock(info);drawLogo(t);drawForeground(t,info);
      }
      canvas.dataset.frames=String(++frame);canvas.dataset.world=info.world.name;
      if(reduced.matches)running=false;
    }
    try{
      const face=new FontFace('AuroraCinzel','url(assets/fonts/cinzel.ttf)',{weight:'400 900'});
      const pix=new FontFace('AuroraPixel','url(assets/fonts/pixelify.ttf)');
      Promise.all([face.load(),pix.load()]).then(([f,pf])=>{document.fonts.add(f);document.fonts.add(pf);fontReady=true;W=0;if(reduced.matches&&!running){running=true;requestAnimationFrame(render);}}).catch(()=>{});
    }catch{}
    addEventListener('resize',()=>{if(reduced.matches&&!running){running=true;requestAnimationFrame(render);}});
    return {
      start(){if(running)return;running=true;last=0;requestAnimationFrame(render);},
      stop(){running=false;},
      // A capa não carregou: volta ao túnel procedural (W=0 força refazer tabelas e logo).
      reveal(delay=0,dur=1.4){revealAt=performance.now()+delay*1000;revealDur=dur;},
      setCover(v){cover=!!v;W=0;if(reduced.matches&&!running){running=true;requestAnimationFrame(render);}},
      get cover(){return cover;},
      get running(){return running;},
    };
  }
  root.KalandraTitle={create};
  // Liga a cena ao menu principal: só anima enquanto o título está visível.
  function mount(){
    const menu=document.getElementById('main-menu'),canvas=document.getElementById('title-canvas');
    if(!menu||!canvas)return;
    const art=document.getElementById('title-cover'),Cover=root.KalandraAnimatedCover;
    const useCover=!!(art&&Cover);
    menu.classList.toggle('has-cover',useCover);
    const scene=root.KalandraTitle.scene=create(canvas,{cover:useCover,onLayout:l=>menu.classList.toggle('cover-left',l)});
    let bg=null;
    if(useCover){
      bg=root.KalandraTitle.cover=Cover.mount(art,{assetBase:'kalandra/assets/capa',fit:'cover',focusX:.62,
        onError(){bg.stop();bg=null;menu.classList.remove('has-cover','cover-left');scene.setCover(false);}});
    }
    const sync=()=>{if(menu.hidden){scene.stop();bg?.stop();}else{scene.start();bg?.start();}};
    new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['hidden']});
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})(window);

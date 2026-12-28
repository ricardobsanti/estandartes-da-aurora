/* Arte da Antessala do Regente (0.55): quartel de pedra fria, em azul de aço. Só três coisas têm cor: o tapete gasto,
 * as rosas e as chamas. O luar entra pelas três lancetas da parede norte e se deita no pátio de armas.
 * As peças são pintadas por tools/battle-frames/guarda.py (assets/guarda.png, recortes em guard-atlas.js).
 * Completa hall-art.js: mesma parede, mesmo piso ponto a ponto, mesmo tom contido. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraGuardRoom,Atlas=root.AuroraGuardAtlas,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit,{GOLD,IRON,clamp}=Hall.kit;
  const {RING,CARPET,WINDOW,YARD}=Room,src=document.currentScript?.src||location.href;
  const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];};
  const STONE=['#121826','#222c40','#364358','#526174','#738290','#9aa8ae','#c4ccca'],RUG=['#1c0814','#3a0f22','#5c1a30','#7c2c3c','#a04c4c'],ROSE=['#300a1c','#5c152a','#902838','#c04a4a','#e89078'],STEEL=['#151a2c','#283149','#45546e','#6d7f94','#a0b0b8','#d8e0da'],GRAVEL=['#10151f','#1c2532','#2b3646','#3f4c5c'],OAK=['#16121e','#2a2130','#45333e','#634a4e','#866660'];
  const S=STONE.map(hex),C=RUG.map(hex),G=GOLD.map(hex),V=GRAVEL.map(hex),A=STEEL.map(hex),grain=(x,y)=>h(F(x/3),F(y/3),9);
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/guarda.png?v=0.55.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const [sx,sy,w,hh,dx,dy]=Atlas[name][i];g.drawImage(sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}
  let world=null; // a sala em curso: as armaduras olham para a Aurora

  /* ---------- Piso ---------- */
  // Lajes de cantos cortados com um cravo de pedra escura em cada encontro.
  function flag(x,y){
    const s=46,i=F(x/s),j=F(y/s),u=x-i*s,v=y-j*s,a=Math.min(u,s-u),b=Math.min(v,s-v);
    if(a+b<11)return a+b>9.6?S[0]:S[a+b<5&&u<s/2?2:1];if(a<.9||b<.9)return S[0];
    const n=h(i,j,4),crack=h(i,j,8)>.76&&Math.abs(v-s/2-Math.sin(u*.21+i)*8)<.8;if(crack)return S[0];
    return S[clamp((n>.7?3:2)+(u<3||v<3||a+b<13?1:0)-(u>s-3||v>s-3?1:0)-(grain(x,y)>.93?1:0),1,5)];
  }
  // Chão batido da armaria: pedra miúda e pisada, com o círculo de treino riscado em volta dos bonecos.
  function yard(x,y){
    const d=Math.hypot(x-876,y-508);if(Math.abs(d-70)<1.6&&h(F(x/5),F(y/5))>.25)return S[4];
    const s=19,i=F(x/s),j=F(y/s);let a=9e9,b=9e9,id=0,dx=0,dy=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const X=(i+m+.2+h(i+m,j+n,5)*.6)*s,Y=(j+n+.2+h(i+m,j+n,6)*.6)*s,q=Math.hypot(x-X,y-Y);if(q<a){b=a;a=q;id=h(i+m,j+n,7);dx=x-X;dy=y-Y;}else if(q<b)b=q;}
    if(Math.sin(x*.023+1)*Math.cos(y*.031)+h(F(x/4),F(y/4))*.22>.52)return V[grain(x,y)>.8?2:1];
    const e=b-a;return e<1.7?V[0]:S[clamp((id>.72?3:id>.3?2:1)+(e<4?(dx+dy<0?1:-1):0),0,4)];
  }
  // Tapete: borda de ouro gasto, losangos bordados e buracos por onde as raízes passaram.
  function rug(across,along,x,y){
    const e=CARPET.half-Math.abs(across);if(e<0)return null;
    const fray=h(F(along/3),across>0?1:2)*3;if(e<fray*.7)return null;
    if(Math.sin(along*.031+2)*Math.sin(along*.013+across*.06)+h(F(x/4),F(y/4),2)*.3>1.02)return null; // rasgos
    const weave=(F(x)+F(y)&1)?0:1,worn=grain(x,y)>.86||Math.abs(across)<7&&h(F(along/2),F(across/2))>.55;
    if(e<4)return C[1];if(e<6.4)return worn?C[2]:G[1];if(e<8)return C[0];
    const q=((along%52)+52)%52-26,r=Math.abs(q)*.62+Math.abs(across);
    if(Math.abs(r-14)<1.5)return worn?C[3]:G[1];if(r<5)return G[r<2?2:1];if(r>14&&Math.abs(Math.abs(q)-26)<2.4&&Math.abs(across)<3)return G[1];
    return C[clamp((r<14?3:2)-(worn?0:weave)+(worn?1:0),1,4)];
  }
  // Pátio de armas: a rosa de cinco pétalas dentro da roda de lanças, em pedra e aço, sem cor.
  function court(dx,dy,d,x,y){
    const r=RING.r,a=Math.atan2(dy,dx);
    if(d>r-1.5||Math.abs(d-(r-15))<1.4||Math.abs(d-62)<1.3)return S[0];
    if(d>r-15){const f=(a/TAU*36+36)%1,k=F(a/TAU*36+36);return f<.05?S[0]:k%3===0&&Math.hypot((f-.5)*24,d-r+8)<3.4?A[(f-.5)*24+d-r+8<0?4:2]:S[(k%2?3:4)-(grain(x,y)>.93?1:0)];}
    if(d<62){
      const w=Math.cos(a*2.5+.6),outer=60*(.62+.36*Math.abs(w)),inner=36*(.6+.4*Math.abs(Math.sin(a*2.5+.6)));
      if(d<8)return A[d<3?4:3];if(Math.abs(d-8)<1||Math.abs(d-inner)<1.2&&d<37)return S[0];if(d<inner)return A[clamp(3-(d<15?1:0)+(dx+dy<0?0:-1),1,4)];
      if(Math.abs(d-outer)<1.4)return S[0];if(d<outer)return A[Math.abs(w)<.12?1:dx+dy<0?3:2];return S[1];
    }
    const n=12,f=(a/TAU*n+n)%1,k=F(a/TAU*n+n),off=(f-.5)*d*TAU/n,o=Math.abs(off),t=d-62; // lanças que apontam para fora
    if(o<(t<44?1.9:Math.max(0,(73-t)*.24)))return t<44?A[off<0?3:1]:A[off<0?4:2];if(o<(t<44?3:Math.max(0,(75-t)*.27)+1))return S[0];if(t>40&&t<45&&o<8)return A[2];
    if(f<.5/d*2||f>1-.5/d*2)return S[0];return S[clamp((h(k,F(d/36),3)>.5?3:2)-(grain(x,y)>.92?1:0)+(Math.abs(d-98)<1?-2:0),0,4)];
  }
  function tone(x,y){
    const dx=x-RING.x,dy=y-RING.y,d=Math.hypot(dx,dy);if(d<RING.r)return court(dx,dy,d,x,y);
    if(x>YARD[0]&&y>YARD[1]){const e=Math.min(x-YARD[0],y-YARD[1]);return e<9?(e<1||e>7.6?S[0]:((F((x-YARD[0]<y-YARD[1]?y:x)/24)+400)%2?S[3]:S[4])):yard(x,y);}
    return flag(x,y);
  }
  // As três lancetas deitadas no chão: devolve a força da luz e o vidro em que o ponto cai.
  function pane(x,y){
    const v=(y-(WINDOW.y-WINDOW.h/2))/WINDOW.h,lean=(x-WINDOW.x)-(v-.5)*34;if(v<0||v>1)return null;
    for(const s of[-1,0,1]){const u=lean-s*46,top=s?.12:0,half=18;if(Math.abs(u)>half||v>1-top*.4)continue;const k=(v-top)*WINDOW.h;if(k<0||k<24&&Math.abs(u)>half*Math.sqrt(k/24))continue;
      if(Math.abs(u)<1.2||Math.abs(((k%30)+30)%30-15)<1.1)return{lead:true};return{s,u,k,red:s===0&&Math.hypot(u,(k-62)*.8)<13};}
    return null;
  }
  function light(x,y){
    const d=Math.hypot(x-RING.x,(y-RING.y));let m=1+.2*clamp(1.15-d/210,0,1);const p=pane(x,y);if(p)m+=p.lead?.06:.36;
    m+=.2*clamp(1-Math.hypot(x-700,y-604)/120,0,1);return m;
  }
  function floor(g,o){
    // O tapete guarda a cor (o resto do piso recebe o tom frio da sala); em cima dele, a sombra das paredes e a luz.
    for(let x=CARPET.x-CARPET.half;x<960;x+=.75)for(let y=CARPET.y-CARPET.half;y<660;y+=.75){
      const a=x>CARPET.end&&Math.abs(y-CARPET.y)<CARPET.half,b=!a&&Math.abs(x-CARPET.x)<CARPET.half;if(!a&&!b){if(x>CARPET.x+CARPET.half&&y>CARPET.y+CARPET.half)break;continue;}
      if(Math.hypot(x-RING.x,y-RING.y)<RING.r+1)continue;const c=a?rug(y-CARPET.y,x,x,y):rug(x-CARPET.x,y,x,y);if(!c)continue;const q=P(o,x,y),m=.86*light(x,y);dot(g,q.x,q.y,'rgb('+c.map(v=>R(Math.min(255,v*m+3)))+')');}
    // O vidro rubro do meio tinge o luar.
    for(let x=WINDOW.x-90;x<WINDOW.x+90;x+=.75)for(let y=WINDOW.y-90;y<WINDOW.y+90;y+=.75){const p=pane(x,y);if(!p?.red)continue;const q=P(o,x,y);if((R(q.x)+R(q.y))%2){g.globalAlpha=.3;dot(g,q.x,q.y,ROSE[3]);}}
    g.globalAlpha=1;
    // Raízes que correm rente ao chão, do nó da armaria até o pátio e por baixo do tapete.
    for(const [pts,w0]of[[[[700,604],[610,560],[520,500],[452,470],[400,392]],5],[[[700,604],[760,540],[752,420],[770,300],[742,214],[700,152]],4.4],[[[700,604],[660,640],[560,650],[470,640],[390,600]],4]]){
      let prev=null;const N=170;for(let i=0;i<=N;i++){const u=i/N*(pts.length-1),k=Math.min(pts.length-2,F(u)),f=u-k,a=pts[Math.max(0,k-1)],b=pts[k],c=pts[k+1],d=pts[Math.min(pts.length-1,k+2)],q=z=>.5*(2*b[z]+(c[z]-a[z])*f+(2*a[z]-5*b[z]+4*c[z]-d[z])*f*f+(3*b[z]-a[z]-3*c[z]+d[z])*f**3),X=q(0)+Math.sin(i*.22)*5,Y=q(1)+Math.cos(i*.17)*5,w=w0*(1-i/N*.75),p=P(o,X,Y);
        if(prev){const L=Math.max(1,R(Math.hypot(p.x-prev.x,p.y-prev.y)));for(let z=0;z<L;z++){const x=prev.x+(p.x-prev.x)*z/L,y=prev.y+(p.y-prev.y)*z/L;dot(g,x-w/2-1,y-w/2,INK,R(w)+2,R(w)+2);}for(let z=0;z<L;z++){const x=prev.x+(p.x-prev.x)*z/L,y=prev.y+(p.y-prev.y)*z/L;dot(g,x-w/2,y-w/2,'#38232b',R(w),R(w));dot(g,x-w/2,y-w/2,'#5c3d3c',Math.max(1,R(w)-1));if(i%5===0&&z===0)dot(g,x-w/2,y-w/2-1,'#86604e',2);}}
        if(i%9===4){const s=i%2?1:-1;dot(g,p.x+s*(w/2+1),p.y-2,INK,3,3);dot(g,p.x+s*(w/2+1),p.y-2,i%27===4?ROSE[3]:'#3d6446',2,2);}prev=p;}}
    // Folhas secas e pétalas espalhadas.
    for(let i=0;i<120;i++){const x=56+h(i,5)*890,y=88+h(i,6)*560,q=P(o,x,y);if(i%3){dot(g,q.x,q.y,i%2?'#24413a':'#33303a',3);dot(g,q.x+1,q.y-1,i%2?'#3d6446':'#4a424a',2);}else{dot(g,q.x,q.y,ROSE[1],3,2);dot(g,q.x,q.y,ROSE[2],2);}}
    // Marcas de botas em volta dos bonecos.
    for(let i=0;i<22;i++){const a=h(i)*TAU,r=36+h(i,2)*50,q=P(o,876+Math.cos(a)*r,508+Math.sin(a)*r);dot(g,q.x,q.y,GRAVEL[0],4,2);dot(g,q.x+(i%2?4:-3),q.y+1,GRAVEL[0],2,1);}
  }
  function dress(g,o,room,flames){const K=root.AuroraDressing.kit;K.papers(g,o,604,486,3,4);void flames;}

  /* ---------- Vãos do quartel ---------- */
  function bay(px,a,b,type){
    const m=(a+b)/2;
    if(type==='lancetas'){ // três janelas estreitas; na do meio, a rosa da guarda
      for(const s of[-1,0,1]){const c=R(m+s*34),half=12,spring=s?66:76;
        for(let u=-half-5;u<=half+5;u++)for(let v=16;v<spring+half+10;v++){
          const e=v<spring?half-Math.abs(u):half-Math.hypot(u,(v-spring)*.72);
          if(e<0||v<20){if(e>-5&&v>=16)px(c+u,v,1,1,e>-1||e<-4||v===16?INK:STONE[(F(v/9)%2?4:3)+(u<0?1:0)]);continue;}
          let k=v>74?'#8aa0c8':v>50?'#6a80ac':'#4c6090';if((u+v*2)%7===0)k='#a8bcdc';if(h(c+u,v)>.97)k='#e4eef6';
          const y=v-56,d=Math.hypot(u,y);
          if(!s&&d<10.5){const w=9*(.7+.35*Math.abs(Math.cos(Math.atan2(y,u)*2.5+1.6)));k=d<2.6?'#ffd890':d<w?(d<w-2&&u-y<0?'#f08a7c':'#c04048'):d<w+1.2?INK:k;}
          else if(!s&&v<46&&(Math.abs(u)<1||v>30&&v<40&&Math.abs(Math.abs(u)-(v-30)*.6)<1.2))k='#3d7a5c';
          else if(s&&Math.abs(u)<3.4&&v>30&&v<72)k=v>62?(Math.abs(u)<(72-v)*.36?'#e4eef6':k):Math.abs(u)<1.2?'#c8a878':k; // lança de vidro
          if(u===0&&(s||d>10.5)&&!(s&&v>30&&v<72)||v%15===0)k='#0e1420';if(e<1.6)k=IRON[2];
          px(c+u,v,1,1,k);}
        for(let u=-half-6;u<=half+6;u++){px(c+u,13,1,3,STONE[u<0?6:4]);px(c+u,12,1,1,INK);}}
      return;
    }
    if(type==='tapete'){ // tapeçaria: um cavaleiro de joelhos entrega a lança a uma roseira
      const w=R((b-a)/2-14),top=90,bot=22;
      for(let u=-w-4;u<=w+4;u++){px(m+u,top+2,1,3,Math.abs(u)>w+2?GOLD[3]:OAK[3]);px(m+u,top+1,1,1,INK);}
      for(let u=-w;u<=w;u++){const sag=R(Math.sin(u*.21)*1.6),end=bot+(h(F(u/5),3)>.7?F(h(u,4)*7):0)+(Math.abs(u%6)<2?0:-3);
        for(let v=end;v<=top;v++){const e=Math.min(w-Math.abs(u),top-v,v-bot),fold=Math.sin(u*.21+v*.02);let c=RUG[fold>.6?3:fold<-.6?1:2];
          if(e<2)c=INK;else if(e<6)c=(u+v)%6<3?GOLD[fold<0?1:2]:RUG[1];else if(e<7.5)c=RUG[0];
          else{ const y=v+sag;
            if(y<36)c=(u+y)%5?'#2a3c3c':'#3d5a4c';                       // chão de relva
            const tx=u-w*.42,ty=y-58,crown=Math.hypot(tx,ty*1.1);           // roseira
            if(Math.abs(tx+Math.sin(y*.3)*1.6)<2.4&&y>34&&y<56)c='#6a4a40';
            if(crown<17+3*Math.sin(Math.atan2(ty,tx)*7)){c=h(F(u/2),F(y/2),5)>.5?'#33584a':'#24413a';if(h(F(u/4),F(y/4),8)>.7&&Math.hypot(((u%4)+4)%4-2,((y%4)+4)%4-2)<2)c=ROSE[4];}
            const kx=u+w*.38;                                              // cavaleiro
            if(Math.hypot(kx+1,y-63)<5)c=kx<1?STEEL[4]:STEEL[3];if(Math.hypot(kx+1,y-63)<5&&Math.abs(y-62)<1&&kx>0)c=INK;
            if(y>42&&y<59&&kx>-7+(y<48?-3:0)&&kx<5)c=STEEL[kx<-2?4:3];if(y>=36&&y<=43&&kx>-11&&kx<9)c=STEEL[y>40?3:2];
            if(Math.abs(y-52-(kx-4)*.1)<1.6&&kx>=4&&kx<14)c=STEEL[4];if(Math.abs(kx-14)<1&&y>35&&y<80)c=OAK[4];if(y>=78&&y<87&&Math.abs(kx-14)<(87-y)*.35)c='#d4c8c0';
            if(crown>24&&y>70&&h(F(u/3),F(y/3),2)>.93)c=GOLD[2];
          }
          if(h(u,v,6)>.985&&v<50)continue;px(m+u,v,1,1,c);}}
      return;
    }
    // Panóplia: duas lanças cruzadas e o escudo da guarda.
    const cy=58;for(const s of[-1,1])for(let i=-44;i<=44;i++){const u=m+s*i*.62,v=cy+i*.72,k=i>28;if(k){const w=Math.max(0,(44-i)*.28);for(let q=-R(w)-1;q<=R(w)+1;q++)px(u+q,v,1,1,Math.abs(q)>w?INK:STEEL[q<0?4:3]);}else{px(u-1,v-1,4,3,INK);px(u,v,2,1,OAK[i%9===0?2:4]);}if(i===28)px(u-3,v,7,2,GOLD[3]);}
    for(let u=-17;u<=17;u++)for(let v=-24;v<=19;v++){const w=v>2?17:17*Math.sqrt(Math.max(0,1-((v-2)/26)**2)),e=w-Math.abs(u);if(e<0||v>17)continue;const d=Math.hypot(u,v),q=9*(.62+.4*Math.abs(Math.cos(Math.atan2(v,u)*2.5+1.6)));
      px(m+u,cy+v,1,1,e<1||v===17?INK:e<4||v>13?STEEL[u<0?4:2]:d<2.4?GOLD[4]:d<q?GOLD[u<0?3:2]:d<q+1?GOLD[0]:RUG[u+v*.3<0?3:2]);}
  }

  /* ---------- Peças ---------- */
  const sway=(p,t,fps=5)=>((F(t*fps+(p.sway||0))%8)+8)%8,D=Hall.DRAW,glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);
  // Chama pequena de vela, com o miolo claro.
  function flame(g,x,y,t,seed){const s=Math.sin(t*9+seed*2.7)>.2?1:0,l=Math.sin(t*5+seed)>.5?1:0;dot(g,x-1,y-3-l,'#e8762c',3,3);dot(g,x,y-5-l,'#f0a040',1,2);dot(g,x-(s?0:1),y-3,'#ffd878',2,2);dot(g,x,y-1,'#fff4c8',1);}
  D.hallArmor=(g,q,p,t)=>{
    const gone=p.leaves&&(world?.battle||world?.room.minibossDone);put(g,'armadura',gone?4:p.v,q.x,q.y);if(gone||p.v===4||!world)return;
    // Um brilho acende dentro do elmo quando a Aurora passa perto. Depois que o cavaleiro cai, nada mais olha.
    const d=Math.hypot(world.hero.x-p.x,world.hero.y-p.y),k=world.room.minibossDone?0:clamp((150-d)/60,0,1),e=p.eye=(p.eye||0)+(k-(p.eye||0))*.05;if(e<.12)return;
    const [x,y]=p.v===3?[q.x-3,q.y-78]:p.v===2?[q.x-11,q.y-91]:p.v===1?[q.x-6,q.y-91]:[q.x-8,q.y-92],a=e*(.75+.25*Math.sin(t*6+p.x));g.globalAlpha=a;dot(g,x-2,y,'#ffb050',2,1);dot(g,x+3,y,'#ffb050',2,1);g.globalAlpha=1;glow(g,x,y,12,'#ff7a3c',.4*a);
  };
  // Corrente presa nos cantos de dois pedestais vizinhos, com um raminho de roseira enroscado no meio.
  function corrente(g,q,ax,ay,bx,by,seed){
    const a=[q.x+(ax-ay)*2/3,q.y+(ax+ay)/3-13],b=[q.x+(bx-by)*2/3,q.y+(bx+by)/3-13],N=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3),at=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+Math.sin(k*Math.PI)*7];
    for(let i=0;i<=N;i++){const [x,y]=at(i/N);g.globalAlpha=.35;dot(g,x-1,y+12,INK,3,1);g.globalAlpha=1;dot(g,x-2,y-1,INK,4,i%2?3:4);}
    for(let i=0;i<=N;i++){const [x,y]=at(i/N);if(i%2)dot(g,x-1,y,STEEL[3],2,1);else{dot(g,x-1,y,STEEL[4],2,1);dot(g,x-1,y+1,STEEL[2],2,1);}}
    for(const [x,y]of[a,b]){dot(g,x-2,y-3,INK,5,6);dot(g,x-1,y-2,GOLD[2],3,4);dot(g,x-1,y-2,GOLD[4],2,1);}
    for(let i=0;i<5;i++){const [x,y]=at(.36+i*.07+h(seed)*.1);dot(g,x-1,y-2+(i%2)*3,'#24413a',4,2);dot(g,x,y-2+(i%2)*3,'#4f7a4c',2,1);}
    const [x,y]=at(.5+h(seed)*.1);dot(g,x-2,y-2,INK,5,5);dot(g,x-1,y-1,ROSE[2],3,3);dot(g,x-1,y-1,ROSE[4],2,1);
  }
  const fecho=(g,q,p)=>p.chain==='x'?corrente(g,q,-25,43,25,43,p.x):p.chain==='y'&&corrente(g,q,40,-25,40,25,p.y);
  D.hallBanner=(g,q,p,t)=>{put(g,'pendao'+p.v,sway(p,t),q.x,q.y);fecho(g,q,p);};
  D.hallRoses=(g,q,p,t)=>put(g,'roseiral'+p.v,sway(p,t,4),q.x,q.y);
  D.hallBriar=(g,q,p)=>put(g,'rasteira',p.v,q.x,q.y);
  D.hallScrap=(g,q,p)=>put(g,'sucata',p.v,q.x,q.y);
  D.hallRack=(g,q)=>put(g,'cavalete',0,q.x,q.y);
  D.hallDummy=(g,q)=>put(g,'boneco',0,q.x,q.y);
  D.hallWar=(g,q,p,t)=>{put(g,'mesa',0,q.x,q.y);glow(g,q.x+45,q.y-24,24,'#ffc880',.32+.05*Math.sin(t*7+Math.sin(t*3)));};
  D.hallTomb=(g,q,p,t)=>{put(g,'tumulo',0,q.x,q.y);glow(g,q.x-74,q.y-28,26,'#ffc880',.32+.05*Math.sin(t*6));glow(g,q.x+24,q.y+4,30,'#ffc880',.34+.05*Math.sin(t*7+2));};
  D.hallCandles=(g,q,p,t)=>{put(g,'candelabro',0,q.x,q.y);fecho(g,q,p);for(let a=-3;a<=3;a++){const n=3-Math.abs(a),z=120+6*n+(a?0:4)+13;flame(g,q.x+R(a*13*.56),q.y-R(z*.56),t,a+p.x);}glow(g,q.x,q.y-78,44,'#ffb870',.34+.04*Math.sin(t*6+p.x)+.03*Math.sin(t*13));};
  D.hallKnot=(g,q,p,t)=>{const i=((F(t*4)%8)+8)%8,b=.5-.5*Math.cos(t*Math.PI);put(g,'no',i,q.x,q.y);glow(g,q.x,q.y-30,46,'#ff6a5c',.16+.14*b);
    for(let n=0;n<12;n++){const k=(t*.26+h(n,3))%1;g.globalAlpha=Math.sin(k*Math.PI)*.8;dot(g,q.x-16+h(n,5)*32+Math.sin(t*1.4+n)*5,q.y-22-k*54,n%3?'#ff9c98':'#ffe0d4',n%4?1:2);}g.globalAlpha=1;};
  Object.assign(Hall.COVER,{hallArmor:[34,124],hallBanner:[26,166],hallRoses:[34,52],hallRack:[46,130],hallDummy:[22,86],hallWar:[60,46],hallTomb:[74,56],hallCandles:[26,86],hallKnot:[44,72]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  function floorLive(g,w,o,t,view){
    world=w;
    // Seiva rubra que pulsa nas raízes do chão, do nó para o pátio.
    if(w.room.minibossDone)return;
    const pts=[[700,604],[610,560],[520,500],[452,470],[400,392]];for(let i=0;i<60;i++){const k=i/59,wave=Math.max(0,Math.sin(k*9-t*2.2))**8;if(wave<.15)continue;const u=k*4,n=Math.min(3,F(u)),f=u-n,q=P(o,pts[n][0]+(pts[n+1][0]-pts[n][0])*f,pts[n][1]+(pts[n+1][1]-pts[n][1])*f);if(!seen(q,view,4))continue;g.globalAlpha=wave*.7;dot(g,q.x-1+Math.sin(i)*3,q.y-1,'#ff8c84',2,1);}
    g.globalAlpha=1;
  }
  function live(g,w,o,view,t){
    world=w;
    // Luar das três lancetas: três lâminas de luz que descem até o pátio, com poeira dentro.
    const c=P(o,WINDOW.x,WINDOW.y);
    if(seen(c,view,300)){
      const H=206,lean=.3;
      for(let s=-1;s<=1;s++)for(let j=0;j<2;j++){const al=(.06+.014*Math.sin(t*.5+s*1.9))*(j?.8:.5),q=P(o,WINDOW.x+s*46,WINDOW.y+30);g.fillStyle=s?'#b8ccf0':'#e8b8c0';
        for(let v=0;v<H;v+=2){const k=v/H,x=q.x+v*lean,y=R(q.y-v),ww=R((j?7:13)*(1-k*.45));if(y<-2||y>view.h+2)continue;g.globalAlpha=al*(1-k*.75);g.fillRect(R(x-ww),y,ww*2,1);g.globalAlpha=al*.5*(1-k*.75);g.fillRect(R(x-ww+2),y+1,ww*2-4,1);}}
      for(let i=0;i<28;i++){const k=(h(i)+t*.022*(1+h(i,3)))%1,v=(1-k)*H*.86,x=c.x+(h(i,4)-.5)*130*(1-v/H*.4)+v*lean+Math.sin(t*.6+i)*5;g.globalAlpha=.2+.5*Math.max(0,Math.sin(t*1.4+i));dot(g,x,c.y+16-v,i%4?'#c8d8f0':'#f4d0c8',i%6?1:2);}
      g.globalAlpha=1;
    }
    // Pétalas que caem devagar pela sala inteira (na luta, só poucas).
    const N=w.battle?7:16;for(let i=0;i<N;i++){const u=(t*(.07+h(i)*.05)+h(i,2))%1,x=w.battle?200+h(i,3)*300:70+h(i,3)*860,y=w.battle?300+h(i,4)*200:100+h(i,4)*520,q=P(o,x+u*34+Math.sin(t*1.3+i)*8,y,120*(1-u));if(!seen(q,view,10))continue;g.globalAlpha=u>.9?(1-u)*10:Math.min(1,u*8);const s=Math.sin(t*2.6+i*2);dot(g,q.x,q.y,ROSE[s>0?3:2],s>.4?3:2,s<-.5?2:1);if(s>.6)dot(g,q.x,q.y,ROSE[4]);}
    g.globalAlpha=1;
  }
  root.AuroraGuard={tone,floor,dress,bay,floorLive,live,light,put};
})(window);

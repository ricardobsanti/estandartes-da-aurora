/* Arte da Galeria das Vinhas (0.54): adega de pedra e madeira, em vinho escuro. Quem acende a cena é o que ficou preso
 * no vidro: os garrafões, o rastro do caracol e o luar que entra pelo buraco do vitral e desenha a espiral no pátio.
 * As peças são pintadas por tools/battle-frames/adega.py (assets/adega.png, recortes em cellar-atlas.js).
 * Completa hall-art.js: mesma parede, mesmo piso ponto a ponto, mesmo tom contido. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraCellarRoom,Atlas=root.AuroraCellarAtlas,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit,{GOLD,IRON,KELP,clamp}=Hall.kit;
  const {VAT,LID,WINDOW,TRAIL,BEDS}=Room,src=document.currentScript?.src||location.href;
  const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];};
  const STONE=['#17131f','#2a2434','#443b50','#64596e','#857a8c','#aca2b0','#d0c6cc'],CLAY=['#1c1220','#38222e','#54343c','#744c4c','#946a60'],SOIL=['#120d18','#20161e','#2e2028','#3e2c30'],OAK=['#1a1018','#33202a','#523538','#754e44','#9c7054'],WINE=['#160814','#2c0e20','#541a34','#8a3048','#d07068','#ffd0b8'];
  const S=STONE.map(hex),C=CLAY.map(hex),E=SOIL.map(hex),O=OAK.map(hex),I=IRON.map(hex),grain=(x,y)=>h(F(x/3),F(y/3),9);
  const JEWEL=[['#5a1a32','#b8445a','#ffc0a8'],['#6a3a20','#dc9a40','#ffe8a8'],['#3c1c58','#9058b4','#e8ccff'],['#144a50','#44a89c','#c8fff0']];
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/adega.png?v=0.62.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const [sx,sy,w,hh,dx,dy]=Atlas[name][i];g.drawImage(sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}

  /* ---------- A espiral do vitral ----------
   * A mesma conta da casca (tools/battle-frames/caracol.py): devolve a placa em que o ponto cai, ou null no chumbo. */
  const TURN=.6,B=-Math.log(TURN)/TAU,OPEN=2.58;
  function pane(dx,dy,r0,rot=0){
    const r=Math.hypot(dx,dy)+1e-6,phi=(((Math.atan2(dy,dx)-rot-OPEN)%TAU)+TAU)%TAU;if(r>r0*Math.exp(-B*phi))return null;
    if(r<r0*.13)return{i:0,k:1,hub:true};
    const n=F((-Math.log(r/r0)/B-phi)/TAU),s=phi+TAU*n,out=r0*Math.exp(-B*s),inn=out*TURN,v=(out-r)/(out-inn),seg=[.6,.78,1.05,1.57][Math.min(n,3)],i=F(s/seg),f=s/seg-i;
    if(Math.min(f,1-f)*seg*r<2.2||v*(out-inn)<2.6)return null;
    return{i:i+n*31,k:r/r0,f,v};
  }

  /* ---------- Piso ---------- */
  function brick(x,y,p){const s=11,a=F(x/s),b=F(y/s),k=((a-b)%4+4)%4,hor=k<2,u=x-a*s,v=y-b*s,id=hor?[a-k,b]:[a,b-(3-k)],n=h(...id,3),edge=hor?(v<1||(k===0&&u<1)):(u<1||(k===3&&v<1));return edge?p[0]:p[clamp((n>.78?3:n>.26?2:1)+((hor?v:u)<2.2?1:0)-(grain(x,y)>.93?1:0),1,p.length-1)];}
  function slab(x,y){const j=F(y/44),off=h(j,5)*60,w=62,i=F((x+off)/w),u=x+off-i*w,v=y-j*44,n=h(i,j,4);if(u<1.4||v<1.4)return S[0];const crack=h(i,j,8)>.72&&Math.abs(v-22-Math.sin(u*.17+i)*7)<.8;return crack?S[0]:S[clamp((n>.66?3:2)+(u<3.4||v<3.4?1:0)-(u>w-3||v>41?1:0)-(grain(x,y)>.93?1:0),1,5)];}
  function pebble(x,y){const s=24,i=F(x/s),j=F(y/s);let a=9e9,b=9e9,id=0,dx=0,dy=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const X=(i+m+.2+h(i+m,j+n,5)*.6)*s,Y=(j+n+.2+h(i+m,j+n,6)*.6)*s,d=Math.hypot(x-X,y-Y);if(d<a){b=a;a=d;id=h(i+m,j+n,7);dx=x-X;dy=y-Y;}else if(d<b)b=d;}const e=b-a;return e<1.8?S[0]:S[clamp((id>.7?3:id>.28?2:1)+(e<4.4?(dx+dy<0?1:-1):0)-(grain(x,y)>.95?1:0),0,5)];}
  // Terra arada: sulcos ao longo das fileiras, com pedrinhas.
  function soil(x,y,b){const v=y-b[1],w=Math.sin(v*.42+Math.sin(x*.05)*.7),n=grain(x,y);return n>.975?S[3]:E[clamp((w>.35?2:w<-.45?0:1)+(n>.86?1:n<.1?-1:0),0,3)];}
  // O pátio é o tampo de um tonel gigante: tábuas, dois arcos de ferro e o cacho entalhado no meio.
  function lid(dx,dy,d,x,y){
    const r=LID.r;if(d>r-2)return I[0];if(d>r-9){const a=Math.atan2(dy,dx)/TAU*40;return Math.hypot((a-F(a)-.5)*24,d-r+5.5)<2?I[4]:I[d>r-4?3:2];}if(d>r-11)return O[0];
    if(Math.abs(d-104)<3.4)return I[Math.abs(d-104)>2.4?1:d<104?3:2];
    const s=23,j=F((dx-dy)*.7071/s+50),u=(dx-dy)*.7071-(j-50)*s,v=(dx+dy)*.7071;if(u<1.3)return O[0];
    const cut=((v+h(j,2)*220)%128+128)%128;if(cut<1.6)return O[0];if(cut<9&&cut>4&&Math.hypot(cut-6,Math.min(Math.abs(u-6),Math.abs(u-17)))<1.7)return I[3];
    // Cacho e folha entalhados.
    const gx=(dx-dy)*.7071,gy=(dx+dy)*.7071;for(const [a,b]of[[-17,-4],[0,-6],[17,-4],[-9,11],[9,11],[0,26]]){const q=Math.hypot(gx-a,gy-b);if(q<8.4)return q>7?O[0]:G[q<3&&gx<a?3:gx+gy<a+b?2:1];}
    if(Math.hypot(gx,(gy+25)*1.3)<13&&Math.abs(Math.sin(Math.atan2(gy+25,gx)*2.5))>.2)return G[1];
    const w=Math.sin(v*.07+Math.sin(u*.8+j)*1.6+j*5)+h(F(v/11),F(u/2),j)*.8;return O[clamp(2+(h(j,9)>.6?1:h(j,9)<.25?-1:0)+(w>1.3?1:w<-.6?-1:0)+(u<3?1:0),1,4)];
  }
  const G=GOLD.map(hex),EDGE_X=500;
  function tone(x,y){
    { const [a,b,c,d]=VAT,o=Math.max(a-x,x-c,b-y,y-d);if(o<=10){if(o<=0)return hex(WINE[0]);const along=o===a-x||o===x-c?y:x;return o<1.2||o>8.8?S[0]:((along%28)+28)%28<1.3?S[1]:S[h(F(along/28),a)>.5?5:4];} }
    const dx=x-LID.x,dy=y-LID.y,d=Math.hypot(dx,dy);if(d<LID.r)return lid(dx,dy,d,x,y);if(d<LID.r+16){const a=Math.atan2(dy,dx)/TAU*44,f=a-F(a);return f<.07||d<LID.r+1.4||d>LID.r+14.6?S[0]:S[h(F(a),3)>.5?4:3];}
    for(const b of BEDS){const o=Math.max(b[0]-x,x-b[2],b[1]-y,y-b[3]);if(o<=7){if(o<=0)return soil(x,y,b);const along=o===b[0]-x||o===x-b[2]?y:x;return o<1||o>6?S[0]:((along%22)+22)%22<1.2?S[0]:S[h(F(along/22),b[1])>.55?4:3];}}
    if(Math.abs(x-EDGE_X)<7&&y<452){const e=Math.abs(x-EDGE_X);return e>6?S[0]:e>4?S[4]:((y%20)+20)%20<1.4?S[1]:S[3];}
    if(x<EDGE_X)return y<420?brick(x,y,C):pebble(x,y);
    return slab(x,y);
  }
  // Pontos do rastro, já suavizados, um a cada passo.
  const PATH=(()=>{const out=[];for(let i=0;i<TRAIL.length-1;i++){const a=TRAIL[Math.max(0,i-1)],b=TRAIL[i],c=TRAIL[i+1],d=TRAIL[Math.min(TRAIL.length-1,i+2)];for(let t=0;t<1;t+=.03){const q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3);out.push([q(0),q(1)]);}}return out;})();
  // Clarão das janelas ao pé da parede e a luz do luar no pátio.
  function light(x,y){
    const d=Math.hypot(x-WINDOW.x,y-WINDOW.y);let m=1;if(d<WINDOW.r+30)m+=.34*clamp(1.2-d/(WINDOW.r+30),0,1);
    return m;
  }
  function floor(g,o){
    // Vinho do lagar: escuro, com a parede de dentro à vista só nos lados do fundo.
    const [a,b,c,d]=VAT;
    for(let x=a;x<c;x+=.7)for(let y=b;y<d;y+=.7){const q=P(o,x,y),w=Math.sin(x*.07+Math.sin(y*.08)*2)+Math.sin(y*.11+Math.sin(x*.05)*2),e=Math.min(x-a,y-b);
      dot(g,q.x,q.y,e<11?(F((x-a<y-b?y:x)/14)+(e>5?1:0))%2?STONE[e<2?1:2]:STONE[1]:Math.abs(w)<.05?WINE[3]:Math.abs(w)<.15&&(R(q.x)+R(q.y))%2?WINE[2]:e<17||w>1.4?WINE[2]:WINE[1],1);}
    for(let x=a+11;x<c;x+=1){const q=P(o,x,b+11);if(h(x>>2)>.3)dot(g,q.x,q.y,WINE[4]);}for(let y=b+11;y<d;y+=1){const q=P(o,a+11,y);if(h(y>>2,3)>.3)dot(g,q.x,q.y,WINE[4]);}
    // Canaleta da prensa até o lagar, com um fio de mosto.
    for(let x=680;x<VAT[0]-8;x+=.5)for(let k=-6;k<=6;k+=.5){const q=P(o,x,166+k),e=Math.abs(k);dot(g,q.x,q.y,e>5?STONE[0]:e>3?STONE[k<0?5:3]:e>2?WINE[0]:Math.sin(x*.2+k)>.5?WINE[3]:WINE[2]);}
    // Manchas de vinho pisado em volta da prensa e do lagar, sempre no tom do chão.
    for(const [x,y,r,s]of[[700,226,26,1],[624,262,20,2],[790,220,22,3],[330,496,22,4],[250,588,16,5]])for(let i=-r;i<=r;i+=.7)for(let j=-r;j<=r;j+=.7){const e=Math.hypot(i,j)+6*Math.sin(Math.atan2(j,i)*3+s)+4*Math.sin(Math.atan2(j,i)*7+s*2);if(e>r)continue;const q=P(o,x+i,y+j);if(e>r-2.4)dot(g,q.x,q.y,'rgba(96,30,52,.5)');else if((R(q.x)+R(q.y))%2)dot(g,q.x,q.y,'rgba(66,18,42,.55)');}
    // A espiral do vitral desenhada pelo luar no pátio: placas de cor contida, e branco onde o vidro falta.
    for(let x=WINDOW.x-WINDOW.r;x<WINDOW.x+WINDOW.r;x+=.75)for(let y=WINDOW.y-WINDOW.r;y<WINDOW.y+WINDOW.r;y+=.75){
      const p=pane(x-WINDOW.x,y-WINDOW.y,WINDOW.r,-.5);if(!p)continue;const n=h(p.i,5),q=P(o,x,y),miss=h(p.i,11)>.62;if(p.hub||!((R(q.x)+R(q.y))&1)||p.k<.7){const pal=JEWEL[n<.42?0:n<.72?1:n<.92?2:3];g.globalAlpha=(miss?.1:.19)*(1.1-p.k*.5);dot(g,q.x,q.y,miss?'#e8dcf4':pal[1]);}}
    g.globalAlpha=1;
    // Rastro do caracol: baba seca, larga e quase apagada; o brilho que anda vem em floorLive.
    PATH.forEach(([x,y],i)=>{const w=10+3*Math.sin(i*.21);for(let k=-w;k<=w;k+=.8){const q=P(o,x+k*.35+h(i,k)*2,y+k),e=Math.abs(k)/w;if(h(i,R(k),2)<.35+e*.3)continue;g.globalAlpha=e>.8?.4:.2;dot(g,q.x,q.y,e>.8?'#c89aa8':'#9c7a9c',2,1);}});g.globalAlpha=1;
    for(let i=0;i<90;i++){const x=60+h(i,5)*880,y=90+h(i,6)*550;if(x>a-8&&x<c+8&&y>b-8&&y<d+8||Math.hypot(x-LID.x,y-LID.y)<LID.r)continue;const q=P(o,x,y),k=i%5===0?'#7a3444':KELP[i%3?1:2];dot(g,q.x,q.y,k,3);dot(g,q.x+1,q.y-1,k,2);}
  }
  function dress(g,o,room,flames){const K=root.AuroraDressing.kit;K.candles(g,P(o,612,94),flames,4,4);K.candles(g,P(o,214,640),flames,3,6);K.papers(g,o,586,292,3,5);}

  /* ---------- Vãos da adega ---------- */
  const ARCH=(half,spring)=>(u,v,g=0)=>{const d=Math.abs(u+.5);return v>=10-g&&d<half+g&&(v<spring||Math.hypot(d,v-spring)<half+g);};
  function bay(px,a,b,type){
    const m=(a+b)/2,half=type==='vitral'?46:Math.min(37,(b-a)/2-12),spring=type==='vitral'?52:46,inside=ARCH(half,spring);
    for(let u=-half-7;u<=half+7;u++)for(let v=6;v<spring+half+8;v++){
      if(!inside(u,v)){if(inside(u,v,6)){const e=v<spring?Math.abs(u+.5)-half:Math.hypot(u+.5,v-spring)-half,s=v<spring?F(v/9):F(Math.atan2(v-spring,u)*7);px(m+u,v,1,1,e>4.6||e<.8?INK:STONE[(s%2?4:3)+(u<0?1:0)]);}continue;}
      const e=v<spring?half-Math.abs(u+.5):half-Math.hypot(u+.5,v-spring);let c;
      if(type==='garrafas'){ // losangos de madeira com o fundo das garrafas deitadas
        const s=13,p=(u+v+400)/s,q=(u-v+400)/s,i=F(p),j=F(q),x=(p-i-.5)*s,y=(q-j-.5)*s,r=Math.hypot(x,y)*.74,n=h(i,j,a);
        c=Math.min(p-i,1-(p-i),q-j,1-(q-j))<.1?OAK[(p-i<.1||q-j<.1)?4:2]:n<.2?'#120c18':r<4.3?r<1.4?(n>.86?'#ffd890':STONE[4]):r>3.3?INK:(n>.62?['#26443c','#4c7a64']:['#4a1c34','#8a3c50'])[x+y<0?1:0]:'#120c18';
        if(e<3)c='#0c0812';
      }else{ // o vitral comido: a espiral de chumbo, umas poucas placas e a noite atrás
        const D=Math.hypot(u-12,v-66);c=v>78?'#2a2444':v>50?'#221c38':'#1a152c';if(D<17)c=D>15.6?'#a894bc':Math.hypot(u-7,v-70)<4||Math.hypot(u-17,v-61)<3?'#c8b8d0':'#f4ecf0';else if(D<26)c=(u+v)%2?'#5a4c74':'#443a5e';else if(D<36&&(u+v*2)%4===0)c='#443a5e';
        if(h(u,v,7)>.994)c='#d8ccec';
        const w=pane(u,-(v-54),half*1.42,-.5),lead=!w&&Math.hypot(u,v-54)<half*1.36;
        if(lead)c=(u+v)%5?'#0e0a16':IRON[2];else if(w&&h(w.i,11)<=.62){const n=h(w.i,5),pal=JEWEL[n<.42?0:n<.72?1:n<.92?2:3];c=pal[w.v<.4&&w.f<.5?2:(w.f+w.v)<1?1:0];}
        if(e<2)c=IRON[3];
      }
      px(m+u,v,1,1,c);}
    if(type==='vitral')for(const s of[-1,1])for(let i=0;i<3;i++){let u=m+s*(half+4-i*5);const l=18+h(i,a+s)*34;for(let v=0;v<l;v++){if(h(v,i,a)>.75)u+=h(v,i)>.5?1:-1;const y=spring+half-4-i*3-v;px(u,y,1,1,KELP[1]);if(v%3===0){px(u+(v%2?1:-2),y,2,1,KELP[3]);px(u+(v%2?1:-2),y-1,1,1,KELP[2]);}}}
  }

  /* ---------- Peças ---------- */
  const sway=(p,t,n=8)=>((F(t*3.8+(p.sway||0))%n)+n)%n,D=Hall.DRAW,glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);
  D.hallVine=(g,q,p,t)=>put(g,'parreira'+p.v,sway(p,t),q.x,q.y);
  D.hallTun=(g,q,p,t)=>{put(g,'tonel',p.v,q.x,q.y);
    // Uma gota por vez cai da torneira e abre um anel no chão.
    const k=(t*.42+h(p.x,p.y))%1,s=p.v?1:-1,x=q.x+s*30,y0=q.y+(p.v?6:6),y1=q.y+20;if(k<.3)dot(g,x,y0+(y1-y0)*(k/.3)**2,WINE[4],1,2);else if(k<.6){const r=(k-.3)*22;for(let i=0;i<14;i++){const a=i/14*TAU;if(h(i,3)>k)dot(g,x+Math.cos(a)*r,y1+Math.sin(a)*r*.45,WINE[3]);}}};
  D.hallCaskPile=(g,q)=>put(g,'pilha',0,q.x,q.y);
  D.hallCask=(g,q,p)=>put(g,'barril',p.v,q.x,q.y);
  D.hallBasket=(g,q)=>put(g,'cesto',0,q.x,q.y);
  D.hallHusk=(g,q,p)=>put(g,'cascas',p.v,q.x,q.y);
  D.hallVineLeaf=(g,q,p)=>put(g,'moita',p.v,q.x,q.y);
  D.hallTasting=(g,q,p,t)=>{put(g,'mesa',0,q.x,q.y);glow(g,q.x+41,q.y-27,22,'#ffd89a',.3+.04*Math.sin(t*7+Math.sin(t*3)));};
  D.hallPress=(g,q,p,t)=>{put(g,'prensa',0,q.x,q.y);
    for(let i=0;i<5;i++){const k=(t*.9+i/5)%1;dot(g,q.x-43,q.y+15+k*k*9,WINE[k<.5?4:3],i%2?1:2,2);}};
  const CORE=['#ffc878','#ff8c84','#c898f0'];
  D.hallDemi=(g,q,p,t)=>{put(g,'garrafao',p.v,q.x,q.y);glow(g,q.x,q.y-20,27,CORE[p.v],.3+.05*Math.sin(t*1.5+p.x));
    // Borbulhas sobem no vidro; mosquitinhos de luz rondam o gargalo.
    for(let i=0;i<4;i++){const k=(t*.35+h(i,p.x))%1;dot(g,q.x-8+h(i,p.y)*16+Math.sin(t*2+i)*1.5,q.y-14-k*18,'#fff4dc',1);}
    for(let i=0;i<3;i++){const a=t*(1.3+i*.3)+i*2.1;dot(g,q.x+Math.cos(a)*(9+i*3),q.y-50+Math.sin(a*1.3)*6,i%2?CORE[p.v]:'#fff4dc');}};
  Object.assign(Hall.COVER,{hallVine:[42,58],hallTun:[46,84],hallPress:[44,128],hallCaskPile:[40,72],hallCask:[16,44],hallDemi:[16,58],hallTasting:[56,52]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  function floorLive(g,w,o,t,view){
    const [a,b,c,d]=VAT;
    for(let i=0;i<34;i++){const x=a+20+h(i)*(c-a-34)+Math.sin(t*.4+i)*4,y=b+18+h(i,5)*(d-b-26),k=Math.sin(t*1.1+i*2.1);if(k<.1)continue;const q=P(o,x,y);if(!seen(q,view,8))continue;g.globalAlpha=.2+.45*k;dot(g,q.x-3-i%4,q.y,i%6?WINE[3]:WINE[5],5+i%5,1);}
    // O rastro cintila em ondas que correm na direção do pátio: é ele que aponta o caminho.
    const calm=w.room.minibossDone?.45:1,N=PATH.length;
    for(let i=0;i<N;i++){const wave=Math.max(0,Math.sin(i*.075-t*1.9))**6;for(let j=0;j<3;j++){const s=h(i,j,4),tw=Math.max(0,Math.sin(t*(1.6+s*2)+s*40+i));const al=(.1+.24*tw+.62*wave)*calm;if(al<.16)continue;const q=P(o,PATH[i][0]+(h(i,j)-.5)*6,PATH[i][1]+(h(i,j,2)-.5)*19);if(!seen(q,view,4))continue;g.globalAlpha=al;dot(g,q.x,q.y,wave>.55?'#fff0dc':['#f0a898','#f0c888','#c8a4e4'][(i+j)%3],wave>.7&&s>.6?2:1,1);}}
    g.globalAlpha=1;
  }
  function live(g,w,o,view,t){
    // Feixe de luar que entra pelo buraco do vitral e desce até o pátio, com poeira dentro.
    const c=P(o,WINDOW.x,WINDOW.y);
    if(seen(c,view,280)){
      const H=214,lean=.42;
      for(let s=-3;s<=3;s++){const al=(.042+.014*Math.sin(t*.5+s*1.9))*(1-Math.abs(s)*.12);g.fillStyle=s%3===0?'#f4e0f4':s%2?'#f0b8a8':'#d0b0ec';
        for(let v=0;v<H;v+=2){const k=v/H,x=c.x+s*22*(1-k*.5)+v*lean,y=R(c.y+14-Math.abs(s)*4-v),ww=R(8*(1-k*.45));if(y<-2||y>view.h+2)continue;g.globalAlpha=al*(1-k*.7);g.fillRect(R(x-ww),y,ww*2,1);g.globalAlpha=al*.5*(1-k*.7);g.fillRect(R(x-ww+2),y+1,ww*2-4,1);}}
      for(let i=0;i<30;i++){const k=(h(i)+t*.024*(1+h(i,3)))%1,v=(1-k)*H*.86,x=c.x+(h(i,4)-.5)*140*(1-v/H*.45)+v*lean+Math.sin(t*.6+i)*5;g.globalAlpha=.2+.55*Math.max(0,Math.sin(t*1.4+i));dot(g,x,c.y+10-v,i%4?'#f0d8e0':'#ffe8b8',i%6?1:2);}
      g.globalAlpha=1;
    }
    if(w.battle)return;
    // Folhas secas que se soltam das parreiras.
    for(let i=0;i<10;i++){const u=(t*(.09+h(i)*.05)+h(i,2))%1,x=110+h(i,3)*350,y=130+h(i,4)*240,q=P(o,x+u*30,y,44*(1-u));if(!seen(q,view,10))continue;g.globalAlpha=u>.9?(1-u)*10:1;const s=Math.sin(t*3+i*2);dot(g,q.x+s*7,q.y,i%3?'#8a4a4c':'#6c7a4c',s>0?3:2,s>.5?1:2);}
    g.globalAlpha=1;
  }
  root.AuroraCellar={tone,floor,dress,bay,floorLive,live,light,put,pane,JEWEL};
})(window);

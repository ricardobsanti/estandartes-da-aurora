/* Arte do Labirinto sem Luz (lab-room.js): ruínas fundas, quase pretas, com uma cor por sala. Verde-água na Estufa, azul-petróleo no Moinho,
 * violeta nas Estátuas. Tudo é pintado ponto a ponto aqui: chão, paredes, peças, raízes, gelo e os Breus. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraLabRooms,M=root.AuroraRoomModel,Px=root.AuroraPixels,Neve=root.AuroraSnowbound,Pets=root.AuroraPets,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit,{smooth}=Px;
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];}),css=c=>'rgb('+c+')',ease=k=>k*k*(3-2*k);
  const tela=(w,hh)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;return c;},glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),mundo=()=>root.auroraDungeon?.world,seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  const FUNDO=ramp('020309 05070f 090c18 0e1324'),FERRO=ramp('0b0c16 1c1f30 343a50 565e78 868fa8 c0c8da'),PAU=ramp('120d12 281c20 43302e 62483e 866656 ac8a70');
  const TERRA=ramp('0b0d14 191c24 2a2c32 3f3f40 5a5650 7c7464'),MUSGO=ramp('08161a 0f282a 184040 28605a 48907c 8cc8a0'),LIMO=ramp('0a1420 142436 20384c 305268 4c7688 82a8b0'),ROXO=ramp('0c0b1a 1a1830 2c2848 443e68 645e90 9690bc');
  const GELO=ramp('12304e 1f5478 3a84a8 6cb8d0 b0e4ee f0fcff'),EL={};for(const e of['fire','water','wind','earth'])EL[e]=Pets.ELEMENTS[e].tones;
  const TEMA={estufa:MUSGO,moinho:LIMO,estatuas:ROXO};
  // Salas que têm arquivo próprio (lab-arena-art.js e os seguintes): paleta, chão, paredes e vida de cada uma.
  const SALAS={},da_=()=>SALAS[N?.lugar];
  let N=null,sala=null;const da=room=>{sala=room;N=room.lab;return tone;};

  /* ---------- Chão ---------- */
  // Bloco de pedra irregular: distância até a junta e um número por bloco.
  function laje(x,y,e,s){const j=F(y/e+.25*Math.sin(x*.03)),ox=h(j,s)*30,w=e*(1.2+.6*h(j,s+1)),i=F((x+ox)/w),a=(x+ox)/w-i,b=y/e+.25*Math.sin(x*.03)-j;return{m:Math.min(a*w,(1-a)*w,b*e,(1-b)*e),q:h(i,j,s+2),sol:a+b<.8};}
  function pedra(x,y,e,p,s=5,esc=24){const l=laje(x,y,esc,s),n=smooth(x,y,17,s+3),g=smooth(x,y,60,s);if(l.m<1.1)return p[0];const t=1.1+l.q*1.15+(g-.5)*1.5+(n-.5)*.9+e*.6+(l.m<2.6?l.sol?.9:-.7:0);if(l.q>.8&&Math.abs(Math.sin(x*.16+n*7)+Math.sin(y*.13-n*5))<.07)return p[0];return p[clamp(F(t),0,4)];}
  const beira=(q,x,y)=>Math.min(x-q[0],q[2]-x,y-q[1],q[3]-y);
  const ilha=(x,y)=>{const n=(smooth(x,y,13,21)-.5)*7+(smooth(x,y,37,4)-.5)*8;let m=-99;for(const q of S.ILHAS){const b=[q[0]<=M.BASE.x0?-99:q[0],q[1]<=M.BASE.y0?-99:q[1],q[2]>=800?1e4:q[2],q[3]>=600?1e4:q[3]];const cx=clamp(x,b[0]+26,b[2]-26),cy=clamp(y,b[1]+26,b[3]-26);m=Math.max(m,30-Math.hypot(x-cx,y-cy));}return m+n;};
  function toneEstufa(x,y,e){
    const m=ilha(x,y);
    if(m>0){if(m<1.6)return MUSGO[4];const v=smooth(x,y,34,9),f=smooth(x,y,9,12);
      if(v+(8-Math.min(8,m))*.03>.6){const t=1+f*2+e*.7+(v-.6)*2;return h(F(x/2),F(y/2),3)>.988?MUSGO[5]:MUSGO[clamp(F(t),1,4)];} // tapete de musgo
      if(v<.2)return TERRA[clamp(F(.6+f*2.2+e*.5),0,3)];return pedra(x,y,e,TERRA,7,27);}
    for(let z=1;z<54;z+=1.5)if(ilha(x-1.5*z,y-1.5*z)>0){const u=x-y,c=smooth(u,z*3,12,15),k=1-z/54;const fio=smooth(u,z*.3,7,33);if(fio>.7&&z<34+20*h(F(u/5),2))return MUSGO[clamp(F(k*3.4+e*.6),0,4)];return z<3?TERRA[4]:TERRA[clamp(F(k*3.2+(c-.5)*1.8+e*.4),0,4)];}
    return FUNDO[clamp(F(smooth(x,y,70,2)*2.4+e*.8),0,3)];
  }
  const LEITO=17,canal=(x,y)=>S.CANAL.find(q=>x>=q[0]&&x<=q[2]&&y>=q[1]-40)||(S.dentro(S.TRAVESSA,x,y)?S.TRAVESSA:null);
  function toneMoinho(x,y,e){
    if(!canal(x,y)){let b=99;for(const q of S.CANAL)b=Math.min(b,Math.abs(x-q[0]),Math.abs(x-q[2]));if(x>300&&x<510)b=Math.min(b,Math.abs(y-S.TRAVESSA[1]),Math.abs(y-S.TRAVESSA[3]));
      if(b<15){const k=F(y/27),j=(y/27-k)*27;if(b<1.2)return LIMO[5];if(b>13.6||j<1.2)return LIMO[0];return LIMO[clamp(F(2.4+h(k,F(x/90))*1.3+e*.6+(b<3?1:0)),1,5)];}
      if(x>560&&Math.hypot(x-S.VELAS[0],y-S.VELAS[1])<74){const d=Math.hypot(x-S.VELAS[0],y-S.VELAS[1]);if(d>72)return LIMO[0];const v=((x+400)%19),k=F((x+400)/19),g=Math.sin(y*.09+k*3)+h(k,F(y/50))*1.2;return v<1.1||((y+k*31)%74)<1.2?PAU[0]:PAU[clamp(F(1.4+g+e*.6),1,4)];}
      const p=smooth(x,y,30,19);if(p>.72)return LIMO[clamp(F(.4+e+(p-.72)*3),0,2)];return pedra(x,y,e,LIMO,3,21);}
    for(let z=1;z<LEITO;z+=.75){const u=x-1.5*z,v=y-1.5*z;if(!canal(u,v)){const k=1-z/LEITO,b=F(z/6),i=F((u-v)/15+b*.5);return z%6<1?LIMO[0]:LIMO[clamp(F(k*2.4+h(i,b)*1.4+e*.4),0,4)];}}
    const s=smooth(x,y,11,6);return h(F(x/4),F(y/4),2)>.95?LIMO[2]:FUNDO[clamp(F(1.4+s*2+e*.6),1,3)];
  }
  const CX=S.CENTRO[0],CY=S.CENTRO[1];
  function toneEstatuas(x,y,e){
    const dx=x-CX,dy=y-CY,d=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)+TAU)%TAU;
    for(const s of S.ESTATUAS){const q=Math.hypot(x-s.x,y-s.y);if(q<33)return q>31.6?ROXO[0]:q>28?ROXO[4]:q>26.6?ROXO[0]:ROXO[clamp(F(1.6+h(F(((Math.atan2(y-s.y,x-s.x)+TAU)/TAU)*10),s.i)*1.4+e*.6),1,4)];}
    const c=Math.abs(d-S.ARCO);if(c<11){if(c>9.6)return ROXO[5];if(c>7.8)return ROXO[0];return FUNDO[clamp(F(.6+e+smooth(x,y,8,5)),0,2)];} // o canal que liga as quatro
    if(d<S.ARCO){if(Math.abs(d-54)<1.2||Math.abs(d-150)<1||Math.abs(d-22)<1)return ROXO[0];if(Math.abs(d-100)<5){const k=(a/TAU*48)%1;return k<.12?ROXO[0]:ROXO[clamp(F(3+h(F(a/TAU*48),1)*1.2+e*.5),2,4)];}
      const s=(a/TAU*8+.5)%1,q=Math.abs(s-.5)*2,l=(1-q)*(d-54)/50;if(d>54&&d<96&&l>.42)return l<.5?ROXO[0]:ROXO[clamp(F(2.6+(s>.5?1:0)+e*.6),1,4)]; // rosa de oito pontas
      const n=d<54?8:d<100?16:28,k=a/TAU*n,f=k-F(k);if(f*d*TAU/n<1.3)return ROXO[0];return ROXO[clamp(F(1+h(F(k),F(d/25),4)*1.3+e*.7+smooth(x,y,22,8)*.8),0,3)];}
    return pedra(x,y,e,ROXO,11,30);
  }
  function tone(x,y){const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4;const X=da_();if(X)return X.tone(x,y,e);return N.lugar==='estufa'?toneEstufa(x,y,e):N.lugar==='moinho'?toneMoinho(x,y,e):toneEstatuas(x,y,e);}
  function light(x,y){let m=.95;for(const l of sala.lights){const d=Math.hypot(x-l.x,y-l.y)/(l.radius*1.1);if(d<1)m+=.3*(1-d*d);}for(const p of sala.props)if(p.kind==='hallLabLanterna'){const d=Math.hypot(x-p.x,y-p.y)/120;if(d<1)m+=.5*(1-d*d);}return m;}
  function floor(g,o,room){
    if(da_()){da_().floor?.(g,o,room);return;}
    const B=M.B,A=(B.x1-B.x0)*(B.y1-B.y0);
    for(let i=0;i<A/900;i++){const x=B.x0+8+h(i,71)*(B.x1-B.x0-16),y=B.y0+8+h(i,72)*(B.y1-B.y0-16),q=P(o,x,y),k=h(i,73);
      if(N.lugar==='estufa'){if(ilha(x,y)<8||smooth(x,y,34,9)<.5)continue;
        if(k<.62)for(let b=0;b<5;b++){const l=4+F(h(i,b)*8),s=(b-2)*.4;for(let v=0;v<l;v++)dot(g,q.x+(b-2)*2+s*v,q.y-v,css(MUSGO[clamp(1+F(v/l*3)+(b&1),1,4)]));}
        else if(k<.82){dot(g,q.x,q.y-5,css(TERRA[4]),2,5);dot(g,q.x-3,q.y-8,css(MUSGO[3]),8,3);dot(g,q.x-2,q.y-9,css(MUSGO[5]),5,1);dot(g,q.x-1,q.y-6,css(MUSGO[4]),4,1);}
        else{dot(g,q.x-3,q.y-2,css(TERRA[0]),8,4);dot(g,q.x-3,q.y-3,css(TERRA[3]),7,3);dot(g,q.x-2,q.y-3,css(TERRA[5]),3,1);}}
      else if(N.lugar==='moinho'){if(canal(x,y)||canal(x-12,y-12)||canal(x+12,y+12))continue;
        if(k<.4){for(let b=0;b<4;b++)dot(g,q.x+b*3-6,q.y+(b&1),css(k<.2?PAU[4]:PAU[3]),3,1);}else if(k<.62){dot(g,q.x-3,q.y-1,css(LIMO[0]),8,3);dot(g,q.x-2,q.y-3,css(LIMO[3]),6,3);dot(g,q.x-2,q.y-3,css(LIMO[5]),3,1);}else if(k<.8)for(let b=0;b<3;b++)dot(g,q.x+b*2,q.y-3-b%2*2,css(MUSGO[3]),1,4);}
      else{const d=Math.hypot(x-CX,y-CY);if(Math.abs(d-S.ARCO)<16||S.ESTATUAS.some(s=>Math.hypot(x-s.x,y-s.y)<38))continue;if(k<.3){dot(g,q.x-3,q.y-1,css(ROXO[0]),8,3);dot(g,q.x-2,q.y-4,css(ROXO[3]),6,4);dot(g,q.x-2,q.y-4,css(ROXO[5]),3,1);}else if(k<.5)for(let b=0;b<3;b++)dot(g,q.x+b*3-3,q.y+(b&1),css(ROXO[4]),2,1);}}
    if(N.lugar==='moinho')for(let i=0;i<34;i++){ // tábuas e trapos no fundo dos canais
      const c=S.CANAL[i%2],x=c[0]+14+h(i,8)*34,y=100+h(i,9)*440,q=P(o,x,y,-LEITO+1);if(h(i,3)>.5)for(let v=0;v<10;v++)dot(g,q.x+v,q.y+v*.5,css(PAU[1+(v>7?1:0)]),2,2);else{dot(g,q.x-3,q.y,css(LIMO[0]),7,3);dot(g,q.x-2,q.y-1,css(LIMO[2]),5,2);}}
  }

  /* ---------- Paredes ---------- */
  const ALTO=168;
  function muro(len,s0,porta){
    const X=da_(),s=Px.buffer(len,ALTO),p=TEMA[N.lugar],tipo=N.lugar,W=X?.alto||(tipo==='estatuas'?118:104),topo=u=>{const g=smooth(u,s0,58,s0);return W-(g>.6?F((g-.6)*90):0)-F(smooth(u,3,9,s0)*7);};
    const vao=X?.vao||(tipo==='estufa'?86:tipo==='moinho'?96:104);
    for(let u=0;u<len;u++){const T=topo(u),m=((u+vao/2)%vao)-vao/2,i=F((u+vao/2)/vao),longe=porta===null||Math.abs(i*vao-porta)>62&&i*vao>30&&i*vao<len-30;
      for(let v=0;v<T;v++){
        const j=F(v/13),off=j%2*13+h(j,s0)*8,w=26,k=F((u+off)/w),f=(u+off)-k*w,b=v-j*13;
        let t=1.3+h(k,j,s0)*1.3+(smooth(u,v,15,s0+2)-.5)*1.5+(b>10?.8:0)-(v<14?.9:0)-(v>T-3?-.8:0);if(b<1||f<1)t=0;let c=p[clamp(F(t),0,4)];
        const d=Math.abs(m);
        if(longe&&tipo==='estufa'&&d<30&&v>16&&v<88){ // janela em ogiva, vidro quebrado e trepadeira seca
          const top=54+Math.sqrt(Math.max(0,30*30-d*d))*1.05;if(v<top){const fr=d>27||v<19||v>top-3||Math.abs(m)<1.2||Math.abs(v-44)<1;const vid=h(F((m+v*.3)/11),F((v-m*.2)/15),i+s0);c=fr?FERRO[d>27&&m<0?3:2]:vid>.62?FUNDO[0]:vid>.4?MUSGO[1]:(m+v)%17<2?MUSGO[3]:MUSGO[2];}}
        else if(longe&&tipo==='estatuas'&&d<25&&v>12&&v<92){const top=62+Math.sqrt(Math.max(0,25*25-d*d));if(v<top){ // nicho com o relevo de uma figura
          if(d>22||v>top-3||v<15)c=ROXO[m<0?4:3];else{const y=(v-15)/60,cab=Math.hypot(m,(y-.86)*58)<8,cor=Math.abs(m)<7+9*Math.max(0,.62-y)&&y<.74,br=Math.abs(Math.abs(m)-9+(y-.5)*8)<2.4&&y>.3&&y<.66;c=cab||cor||br?ROXO[clamp(F(3.1-(m+10)/9+smooth(u,v,6,3)),1,4)]:ROXO[0];if(cab&&Math.abs(v-66)<1&&Math.abs(Math.abs(m)-3)<1.5)c=ROXO[0];}}}
        else if(tipo==='moinho'&&(d<5||Math.abs(v-70)<5||longe&&Math.abs(d-(v-22)*.42)<3.2&&v<70)){const l=d<5?m+5:Math.abs(v-70)<5?v-65:d-(v-22)*.42+3;c=l<1||l>8.8?PAU[0]:PAU[clamp(F(1.6+(smooth(u*(d<5?3:.4),v*(d<5?.4:3),7,s0)-.5)*2.6+(l<3.2?1:0)),1,4)];}
        if(X?.muro)c=X.muro({u,v,m,d,i,longe,s0,T,c})||c;
        s.px(u,v,c);}
      const mg=5+9*smooth(u,7,8,s0+5);if(smooth(u,2,40,s0+7)>.4)for(let v=0;v<mg;v++)s.px(u,T-v,MUSGO[clamp(F(4-v*.5+h(u,v)-.5),1,4)]);
      if(h(u>>1,s0+11)>.86){const l=10+34*h(u>>1,s0+12);for(let v=0;v<l;v++)s.px(u+Math.sin(v*.2+u)*1.4,T-v,MUSGO[v%5<2?3:2]);}}
    if(porta!==null)for(let v=0;v<78;v++)for(let x=-34;x<=34;x++){const a=Math.abs(x),arco=v<38?20:v<60?Math.sqrt(Math.max(0,20*20-(v-38)**2*.86)):0;if(a<arco){s.px(porta+x,v,v<3?p[1]:FUNDO[v<20?1:0]);continue;}if(a>30&&v>64)continue;
      const j=F(v<38?v/12:12+(Math.atan2(v-38,x)/Math.PI*9)),f=v<38?v%12:(Math.atan2(v-38,x)/Math.PI*9%1)*12;s.px(porta+x,v,a-arco<2?p[5]:f<1||a>32?p[0]:p[clamp(F(2.3+h(j,x>0?1:2)*1.4+(x<0?.5:-.4)),1,4)]);}
    return s.done();
  }
  function walls(g,o,room){
    da(room);const B=M.B,q=P(o,B.x0,B.y0),at=d=>room.doors[d]?R((room.doorAt[d]-(d==='n'?B.x0:B.y0))*2/3):null,n=muro(R((B.x1-B.x0)*2/3),7,at('n')),w=muro(R((B.y1-B.y0)*2/3),23,at('w'));
    for(let u=0;u<w.width;u++)g.drawImage(w,u,0,1,ALTO,q.x-u-1,q.y+F(u/2)-ALTO,1,ALTO);for(let u=0;u<n.width;u++)g.drawImage(n,u,0,1,ALTO,q.x+u,q.y+F(u/2)-ALTO,1,ALTO);
    for(let v=0;v<100;v++)dot(g,q.x-1,q.y-v,css(FUNDO[1]),2);
  }
  function borda(g,o,room){const B=M.B,p=TEMA[N.lugar];for(const [n,ax]of[[B.x1-B.x0,0],[B.y1-B.y0,1]])for(let i=0;i<n;i++){const x=ax?B.x1:B.x0+i,y=ax?B.y0+i:B.y1;if(ax&&Math.abs(y-room.doorAt.e)<27||!ax&&room.doors.s&&Math.abs(x-room.doorAt.s)<27)continue;if(N.lugar==='estufa'&&ilha(x,y)<1||N.lugar==='moinho'&&canal(x,y)||da_()?.fora?.(x,y))continue;const q=P(o,x,y),l=3+8*smooth(i,ax*50,11,33);for(let v=-2;v<l;v++)dot(g,q.x,q.y+v,css(p[clamp(F(3.8-v*.45+h(F(i/3),F(v/3))-.5),0,4)]));}}

  /* ---------- Peças ---------- */
  const D=Hall.DRAW,keep=Hall.kit.keep;
  const elipse=(g,x,y,rx,ry,c)=>{g.fillStyle=c;for(let j=-F(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2)+1,1);}};
  // Cilindro de pedra: raio por altura, com luz da esquerda e grão.
  function torno(g,x,y,H,raio,p,{chato=.45,s=1,faixa=()=>0}={}){for(let v=0;v<H;v++){const r=raio(v/H,v);for(let u=-R(r);u<=r;u++){const k=u/(r+.6),c=Math.sqrt(Math.max(0,1-k*k)),b=.5-k*.55;dot(g,x+u,y-v+R(c*r*chato),Math.abs(k)>.97?css(p[0]):css(p[clamp(F(b*4.2+(smooth(u+90,v,6,s)-.5)*1.5+faixa(v,u)),0,5)]));}}const r=raio(1,H);elipse(g,x,y-H,r,r*chato,css(p[4]));elipse(g,x,y-H,r-2,(r-2)*chato,css(p[2]));}
  const peca=(chave,w,hh,ax,ay,fn)=>(g,q,k='')=>{const c=keep('lab'+chave+k,w,hh,z=>fn(z,ax,ay,k));g.drawImage(c,R(q.x)-ax,R(q.y)-ay);};
  D.hallGradeLab=(g,q,p,t)=>{const s=p.sobe||0,H=62;for(const e of[-1,1]){const x=q.x-e*21,y=q.y+e*10.5,c=keep('labposte',22,96,z=>torno(z,11,84,74,(k,v)=>v<8||v>66?9:7,TEMA[N?.lugar||'estufa'],{s:4}));g.drawImage(c,R(x)-11,R(y)-84);if(e<0)for(let i=-20;i<=20;i++){const X=q.x-i,Y=q.y+i*.5,b=H*(1-s);if(b<2)break;const v=(i+20)%8;if(v<3){dot(g,X,Y-H,css(FERRO[v===0?4:v===1?3:1]),1,R(b));dot(g,X,Y-H+b,css(FERRO[2]),1,v===1?5:2);}for(const z of[14,34,54])if(z<b)dot(g,X,Y-H+z,css(FERRO[(i+20)%8<3?4:2]),1,3);}}
    if(s>0&&s<1){for(let i=0;i<6;i++){const k=(t*2+h(i))%1;g.globalAlpha=1-k;dot(g,q.x+(h(i,2)-.5)*40,q.y-58+k*40,css(FERRO[4]),1,2);}g.globalAlpha=1;}};
  const pira=peca('pira',40,54,20,44,(z,x,y)=>{torno(z,x,y,6,()=>12,TERRA,{s:2});torno(z,x,y-6,14,k=>6+2*Math.abs(k-.5),TERRA,{s:3});torno(z,x,y-20,11,k=>7+8*k**.7,TERRA,{s:5,faixa:v=>v>7?.8:0});elipse(z,x,y-31,12,5,css(FUNDO[1]));for(let i=0;i<12;i++)dot(z,x-9+h(i)*17,y-33+h(i,2)*4,css(PAU[1+i%3]),4,2);});
  D.hallLabPira=(g,q,p,t)=>{pira(g,q);if(p.lit){const f=.5+.5*Math.sin(t*8+p.x);glow(g,q.x,q.y-42,44,'#ff9a3c',.32+.06*f);Neve.chama(g,q.x,q.y-32,t+p.x);}};
  const vaso=peca('vaso',70,90,35,76,(z,x,y,v)=>{
    if(v==='1'){torno(z,x,y,16,k=>6+3*Math.sin(k*2.6),TERRA,{s:8});for(let i=0;i<7;i++){const a=(i-3)*.33;for(let j=0;j<12+h(i)*8;j++)dot(z,x+Math.sin(a+j*.03*(i-3))*j,y-17-Math.cos(a)*j,css(PAU[j<4?2:3]),1);}return;}
    if(v==='2'){torno(z,x,y,14,k=>9+2*k,TERRA,{s:6});for(const [d,H,l]of[[-5,44,-8],[1,56,3],[6,36,11]]){for(let j=0;j<H;j++){const X=x+d+l*(j/H)**2;dot(z,X,y-14-j,css(MUSGO[j%6<2?3:2]),2);}const X=x+d+l,Y=y-14-H;for(let i=0;i<8;i++){const a=i/8*TAU;dot(z,X+Math.cos(a)*5,Y+Math.sin(a)*3,css(MUSGO[i<4?4:3]),3,2);}dot(z,X-1,Y-2,css(MUSGO[5]),4,4);}return;}
    torno(z,x,y,22,k=>10+4*Math.sin(k*2.3),TERRA,{s:9,faixa:v=>v>17?.9:v===9||v===10?-1:0});for(let i=0;i<11;i++){const s=(i-5)*.3,L=20+h(i,4)*14;for(let j=0;j<L;j++){const X=x+s*j*1.1,Y=y-22-j*1.15+(j/L)**2*L*(.4+Math.abs(s)*.5);dot(z,X,Y,css(MUSGO[j>L*.6?4:2]),2,1);if(j%3===0&&j>5){dot(z,X-3,Y+1,css(MUSGO[3]),3);dot(z,X+2,Y-1,css(MUSGO[2]),3);}}}});
  D.hallLabVaso=(g,q,p)=>vaso(g,q,String(p.v));
  const poste=peca('lampiao',44,84,16,74,(z,x,y)=>{torno(z,x,y,5,()=>7,LIMO,{s:2});for(let v=5;v<62;v++)for(let u=-2;u<=2;u++)dot(z,x+u,y-v,css(u===-2||u===2?PAU[0]:PAU[u<0?4:h(v>>3,1)>.5?2:3]));for(let u=0;u<16;u++)dot(z,x+u,y-60+(u>12?1:0),css(PAU[u%5?3:4]),1,3);dot(z,x+13,y-57,css(FERRO[3]),1,6);dot(z,x+9,y-51,css(FERRO[1]),9,14);dot(z,x+10,y-49,'#ffc870',7,9);dot(z,x+12,y-47,'#fff0bc',3,6);dot(z,x+13,y-50,css(FERRO[2]),1,12);dot(z,x+8,y-52,css(FERRO[4]),11,2);dot(z,x+8,y-38,css(FERRO[3]),11,2);});
  D.hallLabLanterna=(g,q,p,t)=>{poste(g,q);const f=.5+.5*Math.sin(t*6+Math.sin(t*2.7+p.x)*2);glow(g,q.x+13,q.y-45,44,'#ffb45c',.28+.05*f);glow(g,q.x+13,q.y-45,14,'#ffe2a0',.34);};
  const sacos=peca('sacos',60,50,30,36,(z,x,y,v)=>{const L=v==='0'?[[-10,2,11],[9,3,11],[0,-8,10]]:[[-7,2,11],[8,0,9]];for(const [a,b,r]of L){for(let j=-R(r*.9);j<=r*.7;j++){const w=r*Math.sqrt(Math.max(0,1-(j/r)**2));for(let i=-R(w);i<=w;i++){const k=.6-i/r*.4-j/r*.35;dot(z,x+a+i,y+b-7+j,css(Math.abs(i)>w-1?PAU[0]:PAU[clamp(F(1.4+k*3+(h(i>>1,j>>1,a)-.5)),1,5)]));}}dot(z,x+a-3,y+b-7-r,css(PAU[2]),6,3);dot(z,x+a-4,y+b-9-r,css(PAU[4]),8,2);}});
  D.hallLabSacos=(g,q,p)=>sacos(g,q,String(p.v));
  const mo=peca('mo',60,46,30,34,(z,x,y)=>{torno(z,x,y,11,()=>19,LIMO,{s:7});for(let i=0;i<14;i++){const a=i/14*TAU;for(let r=6;r<16;r++)dot(z,x+Math.cos(a+r*.03)*r,y-11+Math.sin(a+r*.03)*r*.45,css(LIMO[1]));}elipse(z,x,y-11,4,2,css(LIMO[0]));});D.hallLabMo=(g,q)=>mo(g,q);
  const coluna=peca('coluna',44,120,22,106,(z,x,y,v)=>{const H=v==='0'?84:50;torno(z,x,y,8,()=>15,ROXO,{s:1});torno(z,x,y-8,H,()=>10,ROXO,{s:2,faixa:(v,u)=>((u+40)%5<1?-1.2:0)});if(v==='0'){torno(z,x,y-H-8,7,k=>10+5*k,ROXO,{s:3});}else for(let i=-10;i<=10;i++)dot(z,x+i,y-H-8-h(i>>1,4)*10,css(ROXO[i<0?4:2]),1,9);});D.hallLabColuna=(g,q,p)=>coluna(g,q,String(p.v));
  // Estátua: o próprio companheiro, esculpido. Acesa, a cor do elemento sobe pela pedra.
  const MARMORE=ramp('16142c 3e3a62 6c6896 9894bc c4c0dc f0ecfa'),DONO={fire:'emberling',water:'nivea',wind:'brisa',earth:'seixo'},esculpe=new Map();
  function escultura(el,on){const k=el+on;if(esculpe.has(k))return esculpe.get(k);const A=root.AuroraCompanionArt;if(!A.ready){A.load();return null;}const c=tela(A.W,A.H),g=c.getContext('2d',{willReadFrequently:true});A.draw(g,{id:DONO[el],state:'idle',t:0,face:1,z:0},A.AX,A.AY,0,true);
    const im=g.getImageData(0,0,A.W,A.H),d=im.data;let lo=1,hi=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;lo=Math.min(lo,l);hi=Math.max(hi,l);}for(let i=0;i<d.length;i+=4){if(d[i+3]<200){d[i+3]=0;continue;}const l=((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255-lo)/(hi-lo),n=i/4,x=n%A.W,y=F(n/A.W),t=clamp(F(l**.62*5.6+(h(x>>1,y>>1,3)-.5)*.7+.7),0,5),q=on?Px.hex(EL[el][t]):MARMORE[t];d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];}g.putImageData(im,0,0);esculpe.set(k,c);return c;}
  const base=peca('base',76,60,38,44,(z,x,y)=>{torno(z,x,y,7,()=>24,ROXO,{s:2});torno(z,x,y-7,20,k=>18-2*Math.sin(k*3.1),ROXO,{s:3,faixa:v=>v>16?1:v===4?-1:0});torno(z,x,y-27,5,()=>22,ROXO,{s:4});});
  D.hallLabEstatua=(g,q,p,t)=>{const n=mundo()?.room.lab,on=!!n?.acesas?.[p.i],T=EL[p.el],A=root.AuroraCompanionArt;base(g,q);const c=escultura(p.el,on?1:0);if(c)g.drawImage(c,R(q.x)-A.AX,R(q.y)-32-A.AY);
    sinal(g,q.x,q.y-14,p.el,on?T[5]:css(ROXO[5]));if(on){const f=.5+.5*Math.sin(t*2.4+p.i);glow(g,q.x,q.y-50,58,T[3],.34+.07*f);for(let i=0;i<9;i++){const k=(t*.5+h(i,p.i))%1;g.globalAlpha=Math.sin(k*Math.PI);dot(g,q.x+Math.sin(k*5+i*2)*20,q.y-30-k*50,T[3+i%3],k<.5?2:1);}g.globalAlpha=1;}};
  const SINAL={
    fire:['....x....','...xx....','...xxx.x.','.x.xxx.xx','xx.xx.xxx','xxxx..xxx','xxx...xxx','.xx...xx.','..xx.xx..'],
    water:['....x....','....x....','...xxx...','..xxxxx..','.xxxxxxx.','.xx.xxxx.','.xx.xxxx.','..x..xx..','...xxx...'],
    wind:['....xxx..','...x...x.','.......x.','xxxxxxx..','.........','xxxxxx...','......xx.','......xx.','...xxx...'],
    earth:['.........','....x....','...xxx...','..xx.xx..','.xx...xx.','xx..x..xx','x..xxx..x','..xxxxx..','xxxxxxxxx']};
  function sinal(g,x,y,el,c){SINAL[el].forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='x')dot(g,x-4+i,y-4+j,c);});}

  /* ---------- Moinho: velas, roda, nascente e comporta ---------- */
  const torre=peca('torre',96,104,48,86,(z,x,y)=>{torno(z,x,y,60,k=>31-10*k,LIMO,{s:6,faixa:(v,u)=>v%10<1||((u+60+F(v/10)*7)%14)<1?-1.6:0});for(let j=0;j<20;j++){const w=24-j*1.15;for(let i=-F(w);i<=w;i++)dot(z,x+i,y-58-j+R(Math.sqrt(Math.max(0,1-(i/w)**2))*w*.35),css(j%5===0?PAU[0]:PAU[clamp(F(3.4-(i+w)/(w*2)*2.6+h(i>>2,j)),0,5)]));}
    for(let v=0;v<30;v++)for(let u=-8;u<=8;u++){if(v>20&&Math.hypot(u,v-20)>8.5)continue;dot(z,x-9+u,y+9-v+F(u*.25),css(Math.abs(u)>6?PAU[4]:u%4===0?PAU[0]:PAU[2]));}});
  D.hallLabVelas=(g,q,p,t)=>{const n=mundo()?.room.lab||{},a0=n.giro||0,cobre=g.globalAlpha<1;if(cobre)g.globalAlpha=.42;torre(g,q);g.globalAlpha=cobre?.7:1; // com a Aurora atrás, some a torre; as velas ficam
    const X=q.x+2,Y=q.y-60;
    for(let i=0;i<4;i++){const a=a0+i*TAU/4+.4,c=Math.cos(a),s=Math.sin(a),pt=(r,w)=>[X+(c*r-s*w)*.92,Y+(s*r+c*w)+(c*r-s*w)*.25];
      for(let r=12;r<50;r+=1){for(let w=2;w<13;w++){const furo=h(F(r/7),F(w/5),i+3)>.8,ripa=r%9===3||w===12||w===2;if(furo&&!ripa)continue;const [u,v]=pt(r,w);dot(g,u,v,ripa?css(PAU[3]):css((r+w)%7<1?LIMO[4]:r>40?LIMO[3]:h(F(r/5),F(w/4),i)>.5?LIMO[5]:LIMO[4]),2);}}
      for(let r=0;r<52;r++){const [u,v]=pt(r,0);dot(g,u-1,v-1,css(PAU[r%6?2:4]),3);}}
    for(let i=0;i<20;i++){const a=i/20*TAU;dot(g,X+Math.cos(a)*5-1,Y+Math.sin(a)*5-1,css(FERRO[i<10?1:4]),3);}dot(g,X-3,Y-3,css(FERRO[3]),6);dot(g,X-2,Y-2,css(FERRO[5]),2);
    if(n.vela>0)for(let i=0;i<14;i++){const k=(t*1.3+h(i))%1,a=h(i,2)*TAU+k*3,r=20+k*42;g.globalAlpha=(1-k)*clamp(n.vela);dot(g,X+Math.cos(a)*r,Y+Math.sin(a)*r*.8,EL.wind[4],R(8*(1-k))+2,1);}g.globalAlpha=1;};
  D.hallLabRoda=(g,q,p,t)=>{const n=mundo()?.room.lab||{},a0=n.roda||0,r=33,z0=14,pt=(dx,a,rr)=>{const y=Math.cos(a)*rr,z=Math.sin(a)*rr+z0;return[q.x+(dx-y)*2/3,q.y+(dx+y)/3-z];};
    for(const dx of[-13,13]){for(let i=0;i<120;i++){const a=i/120*TAU,[x,y]=pt(dx,a,r);dot(g,x-1,y-1,css(PAU[0]),4);}for(let i=0;i<150;i++){const a=i/150*TAU,[x,y]=pt(dx,a,r);dot(g,x,y,css(PAU[dx<0?2:F(i/6)%4?4:3]),2);const [u,v]=pt(dx,a,r-6);dot(g,u,v,css(PAU[dx<0?1:3]),1);}
      for(let i=0;i<8;i++)for(let s=3;s<r;s++){const [x,y]=pt(dx,a0+i*TAU/8,s);dot(g,x,y,css(PAU[dx<0?1:3]),2);}
      if(dx<0)for(let i=0;i<16;i++){const a=a0+i*TAU/16;for(let e=-13;e<=13;e++)for(const s of[0,3,6]){const [x,y]=pt(e,a,r+s-1);dot(g,x,y,css(PAU[s===6?5:Math.sin(a)>0?3:1]),2,1);}}}
    const [x,y]=pt(13,0,0);dot(g,x-3,y-3,css(FERRO[1]),7);dot(g,x-2,y-2,css(FERRO[4]),4);
    if(n.anda)for(let i=0;i<16;i++){const k=(t*1.5+h(i))%1,[u,v]=pt((h(i,2)-.5)*26,-.4-k*2.4,r+3);g.globalAlpha=1-k;dot(g,u,v+k*8,i%3?'#aee8e4':'#f0fffa',i%4?1:2,2);}g.globalAlpha=1;};
  let gelada=null;
  D.hallLabNascente=(g,q,p,t)=>{const n=mundo()?.room.lab||{},W=40,H=78,k=n.fonte?clamp((mundo().time-n.fonteAt)/1.4):0,o={x:q.x-W/2,y:q.y-12};
    const cola=(c,a)=>{if(a<=0)return;g.globalAlpha=a;for(let u=0;u<W;u++)g.drawImage(c,u,0,1,H,R(o.x+u),R(o.y+(u-W/2)*.5)-H+6,1,H);g.globalAlpha=1;};
    if(k>0)cola(root.AuroraAgua.queda('labnasc',W,H,t,{pal:'mare',rasga:.4,pe:10}),k);
    if(k<1){if(!gelada){gelada=tela(W,H);const z=gelada.getContext('2d');for(let u=0;u<W;u++){const l=H-6*h(u>>1,4)-(Math.abs(u-W/2)>15?16*h(u>>2):0);for(let v=0;v<l;v++){const w=smooth(u+Math.sin(v*.08)*2,v*.13,4,8);dot(z,u,v,css(GELO[clamp(F(.8+w*4.6+(u<4||u>W-5?-1:0)+(v<4?1:0)),0,5)]));}}}cola(gelada,1-k);glow(g,q.x,q.y-46,34,'#7cc4e4',.2*(1-k));}
    if(k>0&&k<1)for(let i=0;i<16;i++){const v=(t*1.4+h(i))%1;g.globalAlpha=(1-v)*(1-k);dot(g,q.x+(h(i,2)-.5)*50,q.y-20-v*50,'#c8dce8',3,2);}g.globalAlpha=1;for(const e of[-1,1])for(let v=0;v<82;v++)for(let u=0;u<7;u++)dot(g,q.x+e*(W/2+3)+u-3,q.y-v+e*10-6,css(u<1||u>5||v%13<1?LIMO[0]:LIMO[clamp(3-(u>>1)+(h(F(v/13),e)>.5?1:0),1,5)]));};
  D.hallLabComporta=(g,q,p,t)=>{const w=mundo(),n=w?.room.lab||{},k=n.pedraAt===undefined?0:clamp((w.time-n.pedraAt)/.6),alt=n.pedra?ease(k):1-ease(k),z=n.pedraAt===undefined?0:alt;
    for(const e of[-1,1]){const x=q.x+e*26,y=q.y+e*13;for(let v=0;v<17;v++)for(let u=-6;u<=6;u++)dot(g,x+u,y-v+R(Math.sqrt(1-(u/7)**2)*3),css(Math.abs(u)>5?LIMO[0]:LIMO[clamp(F(3.6-u*.24+(v>13?1:0)),1,5)]));sinal(g,x,y-6,'earth',z>.5?EL.earth[4]:css(LIMO[1]));}
    if(z>.02)for(const [f,s]of[[0,1],[1,2]])for(let i=0;i<5;i++){const d=(i-2)*(f?9.4:8.8),X=q.x+d+(f?2:-1),Y=q.y+d*.5+LEITO*.8-(f?2:6),H=(26+9*h(i,s))*z,r=6;for(let v=0;v<H;v++){const w=r*(v>H-5?Math.sqrt(Math.max(0,1-((v-H+5)/5)**2)):1);for(let u=-R(w);u<=w;u++)dot(g,X+u,Y-v,css(Math.abs(u)>w-1?TERRA[0]:TERRA[clamp(F(3.4-u*.3+(h(u>>1,v>>2,i+s)-.5)*1.8+(v>H-4?1.2:0)),1,5)]));}}
    if(k<1&&n.pedraAt!==undefined)for(let i=0;i<14;i++){const v=k;g.globalAlpha=1-v;dot(g,q.x+(h(i)-.5)*60*(1+v),q.y+4-Math.sin(v*3)*(10+18*h(i,3)),css(TERRA[3+i%3]),3,2);}g.globalAlpha=1;};
  Object.assign(Hall.COVER,{hallLabVelas:[34,96],hallLabColuna:[16,100],hallLabEstatua:[26,80],hallLabVaso:[20,50],hallLabRoda:[24,52],hallLabLanterna:[8,64]});

  /* ---------- Raízes ---------- */
  const curvas=new Map();
  function curva(r){let c=curvas.get(r.id);if(c)return c;const L=r.L,out=[];for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],d=L[i+1],e=L[Math.min(L.length-1,i+2)],n=Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/2);for(let k=0;k<n;k++){const u=k/n,f=j=>.5*(2*b[j]+(d[j]-a[j])*u+(2*a[j]-5*b[j]+4*d[j]-e[j])*u*u+(3*b[j]-a[j]-3*d[j]+e[j])*u*u*u);out.push([f(0),f(1)]);}}curvas.set(r.id,out);return out;}
  const assadas=new Map();
  function trama(g,o,r,p,ate){ // feixe de cinco raízes trançadas, com contorno, corpo e fio de luz
    const C=curva(r),n=F(C.length*ate),fios=[];for(let f=0;f<5;f++)fios.push({f,z:h(f,r.id.charCodeAt(0))});
    for(const {f}of[...fios].sort((a,b)=>a.z-b.z))for(const [e,cor]of[[2,0],[1,2],[0,4]])for(let i=0;i<n;i++){const [x,y]=C[i],[a,b]=C[Math.min(C.length-1,i+1)],l=Math.hypot(a-x,b-y)||1,s=Math.sin(i*.13+f*1.26)*8+(f-2)*4.2,w=(3.2+1.6*Math.sin(i*.07+f))*Math.min(1,(n-i)/7+.35),q=P(o,x-(b-y)/l*s,y+(a-x)/l*s),z=2.5+1.8*Math.cos(i*.13+f*1.26);
        if(e===2)dot(g,q.x-w-1,q.y-z-w*.5-1,css(p[0]),R(w*2)+3,R(w)+4);else if(e===1)dot(g,q.x-w,q.y-z-w*.5,css(p[h(i>>2,f)>.7?1:2]),R(w*2)+1,R(w)+2);else{dot(g,q.x-w*.6,q.y-z-w*.5,css(p[h(i>>1,f)>.6?4:3]),R(w)+1,1);if(i%23===f*4&&p===VIVA){dot(g,q.x-5,q.y-z-5,css(MUSGO[4]),4,2);dot(g,q.x-6,q.y-z-6,css(MUSGO[5]),2,1);}}}
  }
  const VIVA=ramp('06120f 1d3a30 2f5c48 54906a 92cc94 d8f8c8'),PETREA=ramp('0c0d14 2a2c36 45485a 666a7c 9498a4 c8c8c8'),CINZA=ramp('050406 140c0e 281414 5a2218 c05020 ffc060');
  function raiz(g,o,r,t,w){
    if(r.estado==='semente'||r.k<=0)return;const inteira=r.k>=1&&r.estado!=='queima',z=P(o,0,0);
    if(inteira){const ch=r.id+r.estado;let q=assadas.get(ch);if(!q){const O={x:0,y:0},C=curva(r).map(([x,y])=>P(O,x,y)),x0=Math.min(...C.map(c=>c.x))-30,y0=Math.min(...C.map(c=>c.y))-26,c=tela(Math.max(...C.map(c=>c.x))-x0+30,Math.max(...C.map(c=>c.y))-y0+26);trama(c.getContext('2d'),{x:-x0,y:-y0},r,r.estado==='pedra'?PETREA:VIVA,1);q={c,x0,y0};assadas.set(ch,q);}g.drawImage(q.c,z.x+q.x0,z.y+q.y0);}
    else trama(g,o,r,r.estado==='queima'?CINZA:VIVA,r.estado==='queima'?1:ease(r.k));
    const C=curva(r);if(r.estado==='queima'){for(let i=0;i<50;i++){const k=(t*1.6+h(i))%1,[x,y]=C[F(h(i,2)*(C.length-1))],q=P(o,x+(h(i,4)-.5)*22,y+(h(i,5)-.5)*22);g.globalAlpha=(1-k)*clamp(r.k*2);dot(g,q.x,q.y-k*26,['#fff4c8','#ffc45c','#f08a2c','#a8401c'][F(k*4)],k<.5?3:2,k<.5?4:2);}g.globalAlpha=1;}
  }
  // O que se vê mesmo no escuro: a seiva, as sementes e o calor chegando.
  function seiva(g,o,r,t,w){
    const C=curva(r),viva=r.estado==='viva';if(viva)for(let j=0;j<5;j++){const i=F(((t*.22+j/5)%1)*C.length*ease(r.k)),[x,y]=C[Math.min(i,C.length-1)],q=P(o,x,y,4);glow(g,q.x,q.y,13,'#9cf0b4',.4);dot(g,q.x-1,q.y-1,'#eaffd8',2);}
    if(viva&&r.quente>.05)for(let i=0;i<20;i++){const [x,y]=C[F(h(i,F(t*9))*(C.length-1))],q=P(o,x,y,4);g.globalAlpha=r.quente;dot(g,q.x,q.y,i%2?'#ffc45c':'#f08a2c',2);}g.globalAlpha=1;
    if(!viva&&r.estado!=='queima'||r.k<1)for(const e of[0,C.length-1]){const q=P(o,...C[e]),pe=r.estado==='pedra',f=.5+.5*Math.sin(t*1.8+e),seca=r.seca!==undefined&&w.time-r.seca<.9;if(pe){glow(g,q.x,q.y-3,12,'#c8c8d8',.12);continue;}
      const x=q.x+(seca?Math.sin(t*40)*1.5:0),y=q.y;elipse(g,x,y+1,9,4,css(TERRA[1]));for(const [a,b,c,n]of[[7,6,VIVA[0],0],[6,5,VIVA[2],0],[4,3,VIVA[3],-1]])elipse(g,x+n,y-4+n,a,b,css(c));dot(g,x-3,y-8,css(VIVA[5]),2,1);dot(g,x,y-12,css(VIVA[4]),1,4);dot(g,x+1,y-13,css(VIVA[4]),3,1);glow(g,x,y-5,20,seca?'#8a7a60':'#8cf0b0',.2+.12*f);}
  }

  /* ---------- Esporos ---------- */
  function esporos(g,o,E,t){if(E.q<=.02)return;const S0=S.ESPOROS;for(let i=0;i<90;i++){const a=h(i,3)*TAU+t*(.1+.1*h(i,4)),r=S0.r*Math.sqrt(h(i,5))*(1+(1-E.q)*1.4),q=P(o,S0.x+Math.cos(a)*r,S0.y+Math.sin(a)*r,6+28*h(i,6)+Math.sin(t*.8+i)*5);g.globalAlpha=E.q*(.35+.5*Math.sin(t*1.3+i)**2);dot(g,q.x,q.y,['#e0a0d8','#b46cc0','#ffd8f4'][i%3],i%4?1:2);}g.globalAlpha=1;for(let i=0;i<9;i++){const a=i*.7+t*.06,q=P(o,S0.x+Math.cos(a)*S0.r*.6,S0.y+Math.sin(a)*S0.r*.6,14);glow(g,q.x,q.y,46,'#a05cb0',.13*E.q);}}

  /* ---------- Canais ---------- */
  let aguas=null,placas=new Map();
  function faz(){const Ag=root.AuroraAgua,O={x:0,y:0},ret=(x0,y0,x1,y1)=>Ag.superficie([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>{const q=P(O,x,y);return[q.x,q.y];}));
    const tira=(c,a,b)=>{const out=[];for(let y=a;y<b;y+=82)out.push({x:(c[0]+c[2])/2,y:y+41,s:ret(c[0]+1,y,c[2]-1,Math.min(b,y+83))});return out;};
    aguas={alto:tira(S.CANAL[0],72,204),baixo:tira(S.CANAL[0],204,560),leste:tira(S.CANAL[1],118,560),trav:[310,405].map(x=>({x:x+47,y:144,s:ret(x-1,S.TRAVESSA[1]+1,x+96,S.TRAVESSA[3]-1)}))};}
  function rio(g,o,L,q,t,corre,view){if(q<=.02)return;const z=P(o,0,0,-LEITO+LEITO*.72*q);g.globalAlpha=clamp(q*1.6);for(const p of L){const c=P(o,p.x,p.y);if(seen(c,view,110))root.AuroraAgua.pinta(g,p.s,z.x,z.y,t,{pal:'mare',nitida:true,corre,rede:.5,espuma:.7});}g.globalAlpha=1;}
  function gelo(g,o,w,c,G){
    const chave=c;let q=placas.get(chave);const L=S.CANAL[c],T=66;
    if(!q){const O={x:0,y:0},A=P(O,L[0],T),B=P(O,L[2],0),X=A.x-2,Y=P(O,L[0],0).y-2,W=B.x-X+4,H=P(O,L[2],T).y-Y+10,k=tela(W,H),z=k.getContext('2d');const ha=(x,y)=>x>=L[0]-1&&x<=L[2]+1&&Math.abs(y-T/2)<31+(h(F(x/5),y>T/2?1:2)-.5)*6;
      for(let j=0;j<H;j++)for(let i=0;i<W;i++){const sx=i+X+.5,sy=j+Y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(ha(x,y)){const v=smooth(x,y,18,c+4),r=Math.abs(Math.sin(x*.09+Math.sin(y*.07)*2)+Math.sin(y*.11-x*.04)*.9),e=((i&1)*2+(j&1)*3)%4/4;dot(z,i,j,css(!ha(x-2.4,y-2.4)?GELO[5]:r<.05?GELO[5]:r<.13?GELO[1]:GELO[clamp(F(1.4+v*2.4+e*.7),1,4)]));}else for(let v=1;v<8;v++)if(ha(x-1.5*v,y-1.5*v)){dot(z,i,j,css(GELO[v<2?3:v<5?1:0]));break;}}
      q={k,X,Y};placas.set(chave,q);}
    const p=P(o,0,G.y-T/2),n=clamp((w.time-G.at)/.4),x=p.x+q.X,y=p.y+q.Y;g.save();if(n<1){const m=P(o,(L[0]+L[2])/2,G.y);g.beginPath();g.ellipse(m.x,m.y,70*n,40*n,0,0,TAU);g.clip();}g.drawImage(q.k,R(x),R(y));g.restore();
    if(G.t<4){const f=1-G.t/4;for(let i=0;i<F(26*f);i++){const a=P(o,L[0]+6+h(i,1)*48,G.y-26+h(i,2)*52);for(let j=0;j<7;j++)dot(g,a.x+j*(h(i,3)>.5?1:-1),a.y+j*.5+(h(i,j)>.6?1:0),css(GELO[j%3?5:0]),2,1);}} // trinca antes de ceder
  }

  /* ---------- Anel das estátuas ---------- */
  function anel(g,o,n,t,w){
    for(let i=0;i<4;i++){const el=S.RODA4[i],T=EL[el],on=n.acesas[i],tapado=n.vao===i;
      for(let k=0;k<60;k++){const u=.13+k/60*.74,[x,y]=S.noArco(i,u),q=P(o,x,y,-2);if(tapado&&n.tampa&&u>.5&&on)continue;if(!on){if(k%4===0)dot(g,q.x,q.y,css(ROXO[2]),2,1);continue;}const f=.5+.5*Math.sin(u*26-t*5);g.globalAlpha=.35+.5*f;dot(g,q.x-2,q.y-1,T[f>.8?5:f>.4?4:3],4,2);}g.globalAlpha=1;
      // Seta de pedra no canal: para que lado a força corre.
      for(const u of[.27,.73]){const [x,y]=S.noArco(i,u),a=S.ang(i+u)+Math.PI/2;for(let j=0;j<6;j++)for(const s of[-1,1]){const q=P(o,x+Math.cos(a)*(4-j)-Math.sin(a)*s*j,y+Math.sin(a)*(4-j)+Math.cos(a)*s*j);dot(g,q.x,q.y,on?T[4]:css(ROXO[4]),2,1);}}}
    for(const p of n.pulsos){const T=EL[S.RODA4[p.de]],fim=n.vao===p.de&&n.tampa?.5:.9;for(let j=0;j<9;j++){const u=clamp(.1+ease(clamp(p.t))*.8-j*.02,.1,fim),[x,y]=S.noArco(p.de,u),q=P(o,x,y,4);if(!j)glow(g,q.x,q.y,38,T[3],.7);dot(g,q.x-4+j*.3,q.y-3,T[clamp(5-(j>>1),2,5)],8-(j>>1),6-(j>>2));}}
    const [x,y]=S.noArco(n.vao,.5),q=P(o,x,y);for(let i=0;i<44;i++){const a=i/44*TAU,s=P(o,x+Math.cos(a)*19,y+Math.sin(a)*19);dot(g,s.x-1,s.y-1,css(ROXO[i%11<1?0:Math.sin(a)>0?5:3]),3,2);}elipse(g,q.x,q.y,15,7.5,css(FUNDO[0]));for(let i=0;i<4;i++){const s=P(o,x+Math.cos(i*TAU/4)*24,y+Math.sin(i*TAU/4)*24);dot(g,s.x-2,s.y-4,css(ROXO[4]),4,5);dot(g,s.x-2,s.y-5,css(ROXO[5]),4,1);}
    if(n.feito){const k=clamp((w.time-n.feitoAt)/1.2),c=P(o,CX,CY);for(let i=0;i<4;i++)for(let r=0;r<S.ARCO*k;r+=4){const a=S.ang(i),p=P(o,CX+Math.cos(a)*(S.ARCO-r),CY+Math.sin(a)*(S.ARCO-r));g.globalAlpha=.5+.3*Math.sin(r*.2-t*6);dot(g,p.x-1,p.y,EL[S.RODA4[i]][4],3,2);}g.globalAlpha=1;glow(g,c.x,c.y-10,90*k,'#efe6ff',.35*k);}
  }
  // A tampa é o próprio elemento de pé no vão: pedra, gelo, chama ou redemoinho.
  function tampa(g,q,el,t,k){const T=EL[el];glow(g,q.x,q.y-10,30,T[3],.35);
    if(el==='fire'){Neve.chama(g,q.x,q.y+2,t,1.1*k);return;}
    if(el==='wind'){for(let j=0;j<26*k;j++){const r=5+j*.4;for(let i=0;i<3;i++){const a=t*9+j*.35+i*2.1;dot(g,q.x+Math.cos(a)*r,q.y-j+Math.sin(a)*r*.4,T[Math.sin(a)>0?5:3],3,1);}}return;}
    for(const [d,H,r]of[[-7,18,5],[7,15,5],[0,27,6]])for(let v=0;v<H*k;v++){const w=el==='water'?r*(1-v/H*.9):v>H-4?r-2:r;for(let u=-R(w);u<=w;u++)dot(g,q.x+d+u,q.y+3-v,Math.abs(u)>w-1?T[0]:el==='water'?(u<0?T[4]:T[2]):css(TERRA[clamp(F(3.6-u*.3+h(u>>1,v>>2,d)),1,5)]));}}

  /* ---------- Vida ---------- */
  function floorLive(g,w,o,t,view){
    const n=w.room.lab;N=n;sala=w.room;
    da_()?.floorLive?.(g,w,o,t,view);
    if(n.lugar==='estufa')for(const r of n.raizes)raiz(g,o,r,t,w);
    if(n.lugar==='moinho'){if(!aguas)faz();const cf=n.fonte?clamp((w.time-n.fonteAt-.5)/1.2):0;rio(g,o,aguas.alto,cf,t,[-26,26],view);rio(g,o,aguas.trav,n.nivel[1],t,[26,26],view);rio(g,o,aguas.leste,n.nivel[1],t,[-26,26],view);rio(g,o,aguas.baixo,n.nivel[0],t,[-26,26],view);
      n.gelo.forEach((G,c)=>{if(G)gelo(g,o,w,c,G);});for(const c of[0,1])if(n.nivel[c]>.1&&!n.gelo[c]){const L=S.CANAL[c];for(let i=0;i<8;i++){const k=(t*.35+h(i,c))%1,q=P(o,L[0]+8+h(i,3)*44,240+k*300,-3);g.globalAlpha=n.nivel[c]*Math.sin(k*3.14)*.8;dot(g,q.x,q.y,'#d8fff4',4,1);}g.globalAlpha=1;}}
    if(n.lugar==='estatuas')anel(g,o,n,t,w);
  }
  function live(g,w,o,view,t){ // por cima da sombra: o que tem luz própria
    const n=w.room.lab;
    if(w.room.dark)for(const l of w.studyLights||[])if(l.fire||l.hero){const q=P(o,l.x,l.y),c=l.fire||w.pet?.element==='fire'?'#ff9440':EL[w.pet.element][3],f=.5+.5*Math.sin(t*7+l.x);glow(g,q.x,q.y-10,l.radius*.8,c,(l.hero?w.pet?.element==='fire'?.1:.06:.17)+.015*f);if(!l.hero)glow(g,q.x,q.y-10,l.radius*.4,c,.1);}
    if(n.lugar==='estufa'){for(const r of n.raizes)seiva(g,o,r,t,w);esporos(g,o,n.esporos,t);
      for(const p of w.room.props)if(p.kind==='hallLabPira'&&!p.lit){const q=P(o,p.x,p.y),f=.5+.5*Math.sin(t*2+p.n);glow(g,q.x,q.y-32,13,'#ff7a2a',.16+.1*f);for(let i=0;i<4;i++)dot(g,q.x-5+i*3,q.y-33+(i&1),f>.5?'#c85a24':'#8a3a1c',2,1);}
      for(const p of w.room.props)if(p.kind==='hallLabVaso'&&p.v===2){const q=P(o,p.x,p.y);for(const [x,y]of[[-13,-58],[4,-70],[17,-50]])glow(g,q.x+x,q.y+y,14,'#7cd8b4',.17+.07*Math.sin(t+x));}}
    N=n;da_()?.live?.(g,w,o,view,t);
    if(n.tampa){const [x,y]=S.noArco(n.vao,.5);tampa(g,P(o,x,y),n.tampa,t,clamp((w.time-n.tampaAt)/.35));}
    for(const e of w.enemies)if(e.type==='breu'&&e.dying<0)olhos(g,e,P(o,e.x,e.y),t);
    for(let i=0;i<24;i++){const W=view.w+30,H=view.h+30,x=(((h(i,3)*W+o.x*.8+Math.sin(t*.3+i)*12)%W)+W)%W-15,y=(((h(i,7)*H+o.y*.8-t*(3+4*h(i,5)))%H)+H)%H-15;g.globalAlpha=.2+.25*Math.sin(t*.9+i)**2;dot(g,x,y,css(TEMA[n.lugar][5]),1);}g.globalAlpha=1;
  }
  const ceus=new Map();
  function ceu(g,view,o,t,room){ // sem céu: um poço sem fundo, com colunas que somem na distância
    const k=view.w+'|'+view.h+room.lab.lugar;let c=ceus.get(k);if(!c){c=tela(view.w+80,view.h);const z=c.getContext('2d'),p=TEMA[room.lab.lugar];for(let y=0;y<view.h;y+=2)for(let x=0;x<c.width;x+=2){const n=smooth(x,y,90,4)*.6+smooth(x,y,34,5)*.4;z.fillStyle=css(FUNDO[clamp(F(n*2.6+((x>>1&1)*2+(y>>1&1)*3)%4/5),0,2)]);z.fillRect(x,y,2,2);}
      for(let i=0;i<11;i++){const x=h(i,31)*c.width,w=10+h(i,32)*26,y=h(i,33)*view.h*.5;for(let u=0;u<w;u++)for(let v=y+4*h(u>>2,i);v<view.h;v++){const f=clamp((v-y)/view.h*1.7);if(h(F(x)+u>>1,v>>1)>1-f)continue;z.fillStyle=css(u<3?[p[1][0]*.8,p[1][1]*.8,p[1][2]*.8].map(F):v%22<1?FUNDO[1]:FUNDO[3]);z.fillRect(R(x+u),v,1,1);}}ceus.set(k,c);}
    g.drawImage(c,-40+clamp(R((o.x-view.w/2)*.05),-40,40),0);
  }

  /* ---------- Breu ---------- */
  const NOITE=ramp('030308 0b0a18 191630 322a58 6050a0 b8a4f0');
  function breu(g,e,q,w,reduced){
    const t=reduced?0:w.time,c=e.corpo??1,cai=e.dying>=0?clamp(e.dying/.45):0,s=e.state,T=e.t||0,cfg=root.AuroraTuning.enemies.breu;
    const ergue=s==='windup'?ease(clamp(T/cfg.windup)):s==='lunge'?1-clamp(T/cfg.lunge):0,d=M.worldToScreen(e.dir||{x:1,y:0}),vai=s==='lunge'?1:s==='windup'?-ergue*.5:s==='stagger'?-.6:.25,H=R(42+ergue*9-(s==='recover'?6:0)),bate=w.time-e.hitAt<.1,x=R(q.x),y=R(q.y);
    elipse(g,x,y,15,6,'rgba(2,2,8,.5)');g.save();g.globalAlpha=(.34+.66*c)*(1-cai);
    const larg=k=>k>.86?7*Math.sqrt(Math.max(0,1-((k-.86)/.14)**2))+1:k>.66?6.5+(.86-k)*8:8+(.66-k)*11+Math.sin(k*9+t*3+e.id)*1.4,eixo=k=>d.x*vai*k*k*11+Math.sin(k*4-t*2.6+e.id)*1.8;
    for(let v=-3;v<H;v++){const k=clamp(v/H),W=larg(k)*(1+cai*.6),X=x+eixo(k),up=cai*h(v,3)*22;
      for(let u=-R(W);u<=W;u++){if(v<9&&h(F((u+40)/3),F(t*5+e.id))*10>v+4)continue;const b=(u+W)/(2*W+1),r=Math.min(u+W,W-u),n=smooth(u+40+t*6,v*1.2-t*16,7,e.id%9);let m=r<1.2?(u<0?4:3):F(2.3-b*1.7+n*1.1);if(c<.6&&((u+v)&1)&&r>1.2)m=0;dot(g,X+u,y-v-up,bate?'#fff':css(NOITE[clamp(m,0,5)]));}}
    // Braços compridos: pendem, erguem-se antes do golpe e varrem para a frente.
    for(const l of[-1,1]){const ox=x+eixo(.66)+l*9,oy=y-H*.68,a=l<0?2.0-ergue*2.6*(d.x<0?1:.6):1.14+ergue*2.4*(d.x>0?-1:-.6)+(ergue?0:0),L=21;for(let i=0;i<L;i++){const k=i/L,aa=a+Math.sin(k*2+t*2+l)*.18,X=ox+Math.cos(aa)*i,Y=oy+Math.sin(aa)*i;dot(g,X-2,Y-2,css(NOITE[0]),5-(k>.7?1:0));dot(g,X-1,Y-1,css(NOITE[k>.75?4:2]),k>.7?2:3);if(i===L-1)for(const z of[-1,0,1])for(let j=0;j<6;j++)dot(g,X+Math.cos(aa+z*.5)*j,Y+Math.sin(aa+z*.5)*j,css(NOITE[j>3?5:4]),1);}}
    if(c>.5)for(let i=0;i<4;i++){const v=H*(.2+i*.13),X=x+eixo(v/H)+(h(i,e.id)-.5)*9;for(let j=0;j<5;j++)dot(g,X+(j%2),y-v+j,css(NOITE[4]));}
    for(let i=0;i<9;i++){const k=(t*.6+h(i,e.id%7))%1;g.globalAlpha=(1-k)*.6*(1-cai);dot(g,x+(h(i,2)-.5)*34+Math.sin(k*5+i)*4,y-6-k*44,css(NOITE[i%3?2:3]),k<.5?3:2);}g.restore();
    return true;
  }
  function olhos(g,e,q,t){const cfg=root.AuroraTuning.enemies.breu,er=e.state==='windup'?ease(clamp(e.t/cfg.windup)):0,H=42+er*9,d=M.worldToScreen(e.dir||{x:1,y:0}),x=R(q.x+d.x*3+Math.sin(.9*4-t*2.6+e.id)*1.8+d.x*(e.state==='lunge'?9:-er*4)),y=R(q.y-H*.88),pisca=Math.sin(t*1.1+e.id*2)>.97,c=er>.1||e.state==='lunge'?'#ff9a8a':e.acorda?'#f0e4ff':'#8c7ccc';
    glow(g,x,y,er?18:12,c,.3+.3*er);if(pisca)return;for(const s of[-1,1]){dot(g,x+s*3-1,y,c,2,er>.1?3:2);dot(g,x+s*3-(s<0?2:-1),y-1,c,1,1);}}
  // Marca, gelo e raízes por cima de quem luta.
  function estado(g,e,q,w,t){
    if(!w.equipe||e.dying>=0)return;if(e.marcaEl){const T=EL[e.marcaEl.el],a=clamp(e.marcaEl.t);for(let i=0;i<7;i++){const k=(t*.9+i/7)%1,an=i*2.4+t*(e.marcaEl.el==='wind'?4:.8);g.globalAlpha=a*Math.sin(k*Math.PI);dot(g,q.x+Math.cos(an)*13,q.y-6-(e.marcaEl.el==='water'?1-k:k)*34+Math.sin(an)*3,T[3+i%3],e.marcaEl.el==='wind'?4:2,e.marcaEl.el==='water'?3:2);}g.globalAlpha=1;}
    if(e.preso?.tipo==='gelo'){const k=clamp((2.2-e.preso.t)/.18),treme=e.preso.t<.5?Math.sin(t*50):0;for(const [dx,H,W]of[[-11,26,6],[11,30,6],[0,50,9],[-5,16,5],[7,14,5]]){for(let v=0;v<H*k;v++){const w2=W*(1-Math.max(0,v/H-.55)/.45);for(let u=-R(w2);u<=w2;u++){g.globalAlpha=Math.abs(u)>w2-1?.95:.5;dot(g,q.x+dx+u+treme,q.y+4-v,css(GELO[Math.abs(u)>w2-1?5:u<0?4:2]));}}}g.globalAlpha=1;}
    if(e.preso?.tipo==='raiz'){const k=clamp((2.6-e.preso.t)/.3);for(let f=0;f<4;f++)for(let i=0;i<44*k;i++){const a=f*1.57+i*.16,r=16-i*.12,z=i*.72,fr=Math.sin(a)>0;if(!fr&&i%2)continue;dot(g,q.x+Math.cos(a)*r-1,q.y+Math.sin(a)*r*.42-z,css(VIVA[fr?3:1]),4,3);if(fr)dot(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.42-z,css(VIVA[4]),2,1);}}
  }

  /* ---------- Efeitos ---------- */
  const VIDA={labToque:.55,labNada:.5,labReage:.8,labExplode:.8,petTroca:.6};
  function fx(g,w,o,f){
    const X=root.AuroraLabArt.fxExtra?.[f.kind];if(X){const k=f.t/X.dura;if(k<1)X.draw(g,w,o,f,k);return true;}const L=VIDA[f.kind];if(!L)return false;const k=f.t/L;if(k>=1)return true;const T=EL[f.el]||EL.fire;
    if(f.kind==='labToque'){const a=P(o,f.de.x,f.de.y,28),b=P(o,f.x,f.y,8);root.AuroraCompanionArt.shot(g,f.el,a,b,Math.min(1,k*2.2),Math.max(0,f.t-L/2.2),3,1.1);}
    if(f.kind==='labNada'){const q=P(o,f.x,f.y,10);g.globalAlpha=1-k;for(let i=0;i<9;i++)dot(g,q.x+(h(i)-.5)*22*(1+k),q.y-k*12*h(i,2)+k*k*10,'#8a8494',2);g.globalAlpha=1;}
    if(f.kind==='petTroca'){const q=P(o,w.hero.x,w.hero.y);g.globalAlpha=1-k;for(let i=0;i<34;i++){const a=i/34*TAU+k*3,r=12+ease(k)*24;dot(g,q.x+Math.cos(a)*r,q.y-4+Math.sin(a)*r*.5-(i%3)*k*18,T[3+i%3],i%3?2:3,2);}g.globalAlpha=1;if(k<.4)glow(g,q.x,q.y-18,44,T[3],.55*(1-k/.4));}
    if(f.kind==='labExplode'){const q=P(o,f.x,f.y);if(k<.3)glow(g,q.x,q.y-14,150,'#ffd890',.9*(1-k/.3));for(let i=0;i<120;i++){const a=h(i)*TAU,r=f.r*(1-(1-k)**3)*(.35+.75*h(i,2)),s=P(o,f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,10+36*h(i,3)*Math.sin(k*3)),e=k+h(i,4)*.3;if(e>1)continue;dot(g,s.x,s.y,['#fffbe0','#ffdf7e','#ffa53c','#ee6b2c','#7a3a5c'][F(e*5)],R(6*(1-e))+1);}}
    if(f.kind==='labReage'){const q=P(o,f.x,f.y,16),C={congela:EL.water,espalha:EL.fire,vapor:['#4a5468','#6c788c','#93a0b2','#bcc8d4','#e0e8f0','#ffffff'],raizes:EL.earth,estilhaca:EL.water}[f.nome];if(k<.3)glow(g,q.x,q.y,60,C[4],.6*(1-k/.3));
      for(let i=0;i<46;i++){const a=h(i)*TAU,r=(f.nome==='vapor'?70:50)*(1-(1-k)**2)*(.3+.8*h(i,2)),x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r*.6-(f.nome==='vapor'?k*20:0)+(f.nome==='estilhaca'?k*k*40:0);g.globalAlpha=1-k*k;if(f.nome==='vapor'){const s=R(3+7*k*h(i,5));dot(g,x-s/2,y-s/2,C[3+i%3],s,R(s*.7));}else dot(g,x,y,C[2+i%4],f.nome==='estilhaca'?3:2,f.nome==='estilhaca'?R(5*(1-k))+1:2);}g.globalAlpha=1;}
    return true;
  }
  /* ---------- Os quatro na margem da tela ---------- */
  const retratos=new Map();
  function retrato(id){let c=retratos.get(id);if(c)return c;const A=root.AuroraCompanionArt,full=tela(A.W,A.H),z=full.getContext('2d',{willReadFrequently:true});A.draw(z,{id,state:'idle',t:0,face:1,z:0},A.AX,A.AY,0,true);const d=z.getImageData(0,0,A.W,A.H).data;let x0=99,x1=0,y0=99,y1=0;for(let y=0;y<A.H;y++)for(let x=0;x<A.W;x++)if(d[(y*A.W+x)*4+3]>200){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    c=tela(46,46);const g=c.getContext('2d');g.fillStyle='#171c30';g.fillRect(0,0,46,46);for(let i=0;i<260;i++){const x=F(h(i,1)*46),y=F(h(i,2)*46);dot(g,x,y,h(i,3)>.5?'#1e2540':'#12172a',2,1);}g.drawImage(full,R(23-(x0+x1)/2),R(23-(y0+y1)/2));retratos.set(id,c);return c;}
  // Teclado: uma fileira na ordem das teclas. Controle: uma cruz, cada um na direção do analógico direito.
  function hud(g,w,hud){
    if(!w.equipe||w.room?.velaAt!==undefined||w.battle&&w.battle.phase!=='command'||!root.AuroraCompanionArt?.ready)return;const u=Math.max(.8,Math.min(hud.w/960,hud.h/540)),pad=root.AuroraGamepad?.active,touch=document.body.classList.contains('touch'),ordem=['fire','water','wind','earth'],sobe=w.battle?106:0,CRUZ={fire:[0,-1],wind:[1,0],earth:[0,1],water:[-1,0]};
    g.save();g.imageSmoothingEnabled=false;g.textAlign='center';g.textBaseline='middle';
    [...ordem].sort((a,b)=>(w.equipe[a]===w.pet?.id)-(w.equipe[b]===w.pet?.id)).forEach(el=>{const i=ordem.indexOf(el),id=w.equipe[el],on=w.pet?.id===id,since=on&&w.pet.trocou!==undefined?w.time-w.pet.trocou:9,salta=on?Math.max(0,1-since/.25)*6*u:0,s=(on?46:36)*u,x=pad?(88+CRUZ[el][0]*38)*u:(44+i*49)*u,Y=(pad?192+CRUZ[el][1]*34:158)*u-sobe*u-salta,T=EL[el],preso=root.AuroraLab?.refem?.(w)===el||!!w.battle?.orven?.foram.some(q=>q.el===el);
      const roda=()=>{g.beginPath();for(let k=0;k<=30;k++){const a=k/30*TAU*1.04-1.2,r=s*.5+Math.sin(k*1.9+i*2)*u;g[k?'lineTo':'moveTo'](x+Math.cos(a)*r,Y+Math.sin(a)*r);}};
      g.globalAlpha=1;g.save();roda();g.clip();g.drawImage(retrato(id),x-s/2,Y-s/2,s,s);if(preso){g.globalAlpha=.72;g.fillStyle='#05040c';g.fillRect(x-s,Y-s,s*2,s*2);g.globalAlpha=1;for(let k=0;k<5;k++)for(let v=-10;v<=10;v++){g.fillStyle=v%4?'#322a58':'#6050a0';g.fillRect(x+(k-2)*s*.2+Math.sin(v*.5+k+w.time*2)*s*.05-u,Y+v*s*.05,2.4*u,s*.06);}}if(!on){g.globalAlpha=.18;g.fillStyle='#070a16';g.fillRect(x-s,Y-s,s*2,s*2);}g.restore();
      g.lineCap='round';for(const [c,l]of[['#050810',on?6.5:5],[on?T[4]:'#77728a',on?2.8:1.7]]){g.strokeStyle=c;g.lineWidth=l*u;roda();g.stroke();}
      if(!pad&&!touch){g.font=R(12*u)+'px Pixelify, monospace';g.lineWidth=4*u;g.strokeStyle='#050810';g.lineJoin='round';g.strokeText(String(i+1),x+s*.4,Y+s*.44);g.fillStyle=on?T[5]:'#c9c2d0';g.fillText(String(i+1),x+s*.4,Y+s*.44);}});g.restore();
  }
  function registra(lugar,X){SALAS[lugar]=X;TEMA[lugar]=X.pal;}
  const kit={clamp,ramp,ease,css,tela,glow,mundo,seen,elipse,torno,peca,poste,pira,sinal,pedra,laje,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU,TERRA,MUSGO,LIMO,ROXO,GELO,Neve,M,retrato:id=>retrato(id),raiz:(...a)=>raiz(...a),NOITE};
  root.AuroraLabArt={registra,kit,da,tone,floor,light,walls,borda,dress(){},floorLive,live,ceu,breu,estado,fx,hud};
})(window);

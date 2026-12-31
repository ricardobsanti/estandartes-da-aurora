/* Arte da Casa dos Teares (lab-loom.js): anil e osso. Lajes frias riscadas por fios que correm dos teares até o bastidor do meio, onde um bordado
 * ficou pela metade; paredes de carretéis e panos sem rosto. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabLoom,Hall=root.AuroraHall,K=Lab.kit,{cubo,ripa,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,css,tela,glow,mundo,elipse,torno,peca,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU}=K;
  const ANIL=ramp('080a14 121830 1e284a 32406c 566494 8c9cc4'),MALVA=ramp('180c1c 321a36 543056 7c4c78 a8749c d0a4c0'),OSSO=ramp('2c2834 544c58 847a78 b0a494 d8ccb4 f8f0dc'),NOV=ramp('140e20 2c1f40 4a3868 705894 9c84bc c8b8dc'),LAS=[NOV,MALVA,OSSO,ANIL];
  const [CX,CY]=A.FOCO,RB=86,FIOS=[];for(const [x,y]of A.TEARES)for(const k of[-22,-8,8,22])FIOS.push([x+k,y+18,CX+k*1.6+(x-CX)*.12,CY+(y-CY)*.32,k]);

  /* ---------- Chão ---------- */
  function perto([a,b,c,d,k],x,y){const u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)),s=Math.sin(u*Math.PI)*k*.7;return[Math.hypot(x-a-u*(c-a)-s,y-b-u*(d-b)),u];}
  function bordado(x,y,e){ // linho esticado: uma casa, a lua e uma menina que ainda não tem cabeça
    const u=x-CX,v=y-CY,X=(u-v)/1.414,Y=(u+v)/1.414,ponto=((F(X/2)+F(Y/2))&1)*.7,base=OSSO[clamp(F(1.5+(smooth(x,y,18,4)-.5)*1.6+((F(x/1.5)+F(y/1.5))&1)*.4+e*.4),1,3)],nu=Math.hypot(X-26,Y+36);
    if(nu<13&&Math.hypot(X-31,Y+39)>11)return OSSO[4+(ponto>.3?1:0)];
    if(Math.abs(X+16)<20&&Y>-10&&Y<26)return Math.abs(X+16)<4.5&&Y>2&&Y<12?LATAO[4]:MALVA[clamp(F(1.6+ponto*1.6),1,3)];
    if(Y<=-10&&Y>-32&&Math.abs(X+16)<(Y+32)*1.12)return ANIL[clamp(F(1.6+ponto*2),1,4)];
    const m=Y-6;if(m>0&&m<20&&Math.abs(X-26)<2+m*.38)return Y>21?NOV[2]:NOV[clamp(F(3+ponto),3,4)];
    if(Y>=26&&Y<29)return NOV[2];if(Math.hypot(X-26,Y+1)<6&&Math.hypot(X-26,Y+1)>4.8&&(F((Math.atan2(Y+1,X-26)+4)*4)&1))return OSSO[0]; // só o risco a lápis
    for(const [a,b]of[[-44,-30],[-30,-46],[2,-50],[46,-14],[-52,4]])if(Math.abs(X-a)+Math.abs(Y-b)<2.6)return OSSO[5];return base;}
  function tone(x,y,e){
    const d=Math.hypot(x-CX,y-CY);
    if(d<RB){if(d>RB-1.4)return PAU[0];if(d>RB-9){const a=(Math.atan2(y-CY,x-CX)+TAU)%TAU;return Math.abs(d-RB+5)<.7?PAU[1]:PAU[clamp(F(2.6+(smooth(a*30,d*3,8,2)-.5)*2+e*.6+(x+y<CX+CY?.9:-.4)),1,5)];}if(d>RB-10.4)return PAU[0];return bordado(x,y,e);}
    for(const f of FIOS){const [q,u]=perto(f,x,y);if(q<1.1&&u<.97)return LAS[(f[4]>0?1:0)+(f[0]>300?1:0)][q<.6?4:2];if(q<2.2&&u<.97)return ANIL[0];}
    const j=F(y/34),X=x+(j&1)*30,i=F(X/60),a=X-i*60,b=y-j*34;if(a<1.4||b<1.4)return ANIL[0];return ANIL[clamp(F(.9+h(i,j,3)*1.1+(smooth(x,y,21,6)-.5)*1.7+e*.6+(a<3.4||b<3.4?.7:a>57||b>31?-.6:0)),0,4)];
  }
  function floor(g,o,room){const B=room.bounds;for(let i=0;i<130;i++){const x=B.x0+10+h(i,71)*(B.x1-B.x0-20),y=B.y0+10+h(i,72)*(B.y1-B.y0-20),q=P(o,x,y),k=h(i,73),T=LAS[i%3];if(Math.hypot(x-CX,y-CY)<RB+4)continue;
      if(k<.55){const n=8+F(h(i,4)*12);for(let v=0;v<n;v++)dot(g,q.x+v-n/2,q.y+Math.sin(v*.6+i)*2.4,css(T[v%4?3:4]),1,1);}
      else if(k<.8){dot(g,q.x-3,q.y-1,css(ANIL[0]),7,4);for(let v=0;v<5;v++)dot(g,q.x-2+v,q.y-3,css(T[v%2?4:2]),1,4);dot(g,q.x-3,q.y-3,css(PAU[4]),1,4);dot(g,q.x+3,q.y-3,css(PAU[2]),1,4);}
      else{dot(g,q.x-4,q.y,css(FERRO[5]),8,1);dot(g,q.x+4,q.y-1,css(OSSO[5]),1,1);}}
    const q=P(o,CX+44,CY-20);for(let k=0;k<46;k++){const X=q.x+k*.34,Y=q.y-k*.94;dot(g,X-1,Y,css(FERRO[0]),4,1);dot(g,X,Y,css(FERRO[k%11<3?5:4]),2,1);}} // uma agulha do tamanho de uma lança, cravada no linho
  function muro({u,v,m,d,i,longe,s0,T}){
    if(v>T-7)return PAU[v>T-3?4:v>T-5?3:1];if(v<9)return v>7?PAU[4]:PAU[clamp(F(1+h(F(u/24),s0)*1.6),0,2)];
    if(longe&&i%2===0&&d<30&&v>18&&v<T-14){const b=v-18,al=T-32;if(v>T-18)return PAU[v>T-16?4:2];if(d>28)return MALVA[1];if(b<8&&(F(m/2)&1))return null;const j=F(b/30),y0=b-j*30,x0=(m+60+(j&1)*14)%28-14,cab=Math.hypot(x0,(y0-20)*.8),fundo=NOV[clamp(F(.9+(smooth(u,v,9,5)-.5)*1.6+(Math.sin(m*.5)>.5?.7:0)),0,3)];
      if(y0<2)return OSSO[2];if(cab<5)return OSSO[3];if(y0<15&&y0>3&&Math.abs(x0)<3+(15-y0)*.35)return (j+i&1?MALVA:ANIL)[3];return fundo;} // tapeçaria de gente sem rosto
    if(longe&&i%2&&d<33&&v>24&&v<T-16){const l=(v-24)%19,c=(m+66)%13;if(l<2)return PAU[l<1?1:4];if(c<1.5||l>14)return FUNDO[1];const n=F((m+66)/13),j=F((v-24)/19);if(h(n,j,i)>.84)return FUNDO[1];const T2=LAS[F(h(n,j,s0)*3.99)];return l<4||l>12?PAU[c<4?4:2]:T2[clamp(F(1.4+(c<5?1.4:c>10?-.6:.6)+(l&1)*.6),0,4)];} // prateleiras de carretéis
    const f=u%6;return f<1?ANIL[2]:f<2?ANIL[1]:ANIL[clamp(F(.3+(smooth(u,v,18,7)-.5)*1.4+(f>4?.4:0)),0,1)]; // urdidura escura cobrindo a pedra
  }

  /* ---------- Mobília ---------- */
  const tear=peca('ltear',130,150,65,132,(z,x,y,v)=>{const s=+v;elipse(z,x,y+8,54,22,'rgba(4,4,12,.45)');
    const at=(a,b,H)=>[x+a-b,y+(a+b)/2-H],barra=(a0,a1,b,H,w)=>{for(let a=a0;a<=a1;a+=.5){const [X,Y]=at(a,b,H);dot(z,X,Y,css(PAU[0]),1,w+1);dot(z,X,Y,css(PAU[clamp(F(3.4+(h(F(a/5),s)-.5)*1.4),2,5)]),1,w-1);}},pe=(a,b,H)=>{const [X,Y]=at(a,b,0);for(let k=0;k<H;k++){dot(z,X-3,Y-k,css(PAU[0]),7,1);dot(z,X-2,Y-k,css(PAU[k%19<2?1:4]),2,1);dot(z,X,Y-k,css(PAU[k%19<2?1:2]),3,1);}};
    pe(-26,-9,96);pe(26,-9,96);barra(-27,27,-9,96,6);barra(-27,27,-9,84,4);
    for(let a=-23;a<=23;a++){const [X,Y]=at(a,-9,84),[X2,Y2]=at(a,6,26),c=LAS[s][a%3?3:4],n=Y2-Y;for(let k=0;k<n;k++)if(a&1||k%9<7)dot(z,lerp(X,X2,k/n),Y+k,css(c),1,1);} // urdidura
    for(let a=-23;a<=23;a++){const [X,Y]=at(a,5,40),T=LAS[(s+1)%3];for(let k=0;k<26;k++){const l=F(k/7),q=Math.abs((a+40)%16-8)+Math.abs(k%14-7);dot(z,X+k*.12,Y+k*.95,css(k>23?OSSO[3]:q<4?OSSO[4]:T[clamp(F(1.6+(l&1)*1+((a+k)&1)*.6),1,4)]),1,1);}} // o pano começado
    barra(-27,27,7,16,6);pe(-26,9,34);pe(26,9,34);barra(-24,24,0,56,3);for(let k=0;k<14;k++)dot(z,x+17+k*.9,y-22+k*.45,css(PAU[k<2||k>11?5:3]),2,3);});D.hallLabTear=(g,q,p,t)=>{tear(g,q,String(p.v));for(let i=0;i<3;i++){const u=(t*.18+i/3+p.v*.2)%1;g.globalAlpha=Math.sin(u*Math.PI)*.7;dot(g,q.x-20+i*17+Math.sin(u*7+i)*3,q.y-78+u*58,css(OSSO[5]),1,2);}g.globalAlpha=1;};
  const lerp=(a,b,k)=>a+(b-a)*k;
  const carretel=peca('lcarretel',56,64,28,54,(z,x,y,v)=>{const T=LAS[+v],s=+v+3;elipse(z,x,y+2,20,8,'rgba(4,4,12,.5)');torno(z,x,y,5,()=>17,PAU,{s});torno(z,x,y-5,26,k=>12+1.6*Math.sin(k*3.1),T,{s,faixa:(k,u)=>(k+F((u+40)*.12))%3===0?-1.2:.3});torno(z,x,y-31,5,()=>17,PAU,{s:s+2});elipse(z,x,y-37,16,6.4,css(PAU[4]));elipse(z,x,y-37,4,1.8,css(FUNDO[0]));for(let i=0;i<24;i++)dot(z,x+12+i*.4,y-16+i*.72,css(T[4]),1);});D.hallLabCarreteis=(g,q,p)=>carretel(g,q,String(p.v));
  const manequim=peca('lmanequim',56,92,28,82,(z,x,y,v)=>{const T=LAS[+v];elipse(z,x,y+1,15,6,'rgba(4,4,12,.5)');for(const s of[-1,0,1])for(let k=0;k<13;k++)dot(z,x+s*k*.8,y-13+k-(s?0:2),css(PAU[s<0?4:2]),2,1);for(let k=0;k<22;k++)dot(z,x-1,y-12-k,css(PAU[k%7?3:1]),3,1);
    const L=j=>j<9?6+j*.95:j<22?14.4-(j-9)*.42:j<28?9+(j-22)*.2:10+(j-28)*.62;for(let j=0;j<43;j++){const w=L(j);for(let i=-R(w);i<=w;i++){const saia=v==='2'&&j>26,c=clamp(F(3.2-i/w*1.5+(smooth(i+40,j,6,+v)-.5)*1.2+(Math.abs(i)<1?-.9:0)),0,5);dot(z,x+i,y-74+j,css(Math.abs(i)>w-1?T[0]:saia?MALVA[c]:v==='1'&&i>1&&j<30?OSSO[c]:T[c]));}}
    torno(z,x,y-73,7,k=>5-1.4*k,PAU,{s:3});dot(z,x-1,y-83,css(LATAO[4]),3,3);for(let i=0;i<7;i++)dot(z,x-6+i*2,y-60+i*2.6,css(i&1?OSSO[5]:LATAO[4]),1,1);});D.hallLabManequim=(g,q,p)=>manequim(g,q,String(p.v)); // o fio de alfinetes mostra onde cortar
  const novelos=peca('lnovelos',64,46,32,34,(z,x,y,v)=>{elipse(z,x,y+2,23,9,'rgba(4,4,12,.5)');if(v!=='2')torno(z,x,y,11,k=>17+3*k,PAU,{s:7,faixa:(k,u)=>((k>>1)+((u+40)>>2))&1?-1.3:0});for(const [i,[a,b,r]]of[[-10,-13,8],[8,-14,9],[-1,-21,8],[17,-4,6]].entries()){const T=LAS[(i+ +v)%3];for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){const q=Math.hypot(j,k);if(q>r)continue;const f=Math.sin((i&1?j+k:j-k*.6)*1.3+q*.3);dot(z,x+a+k,y+b+j,css(q>r-1?T[0]:T[clamp(F(2.8-(k+j)*.12+f*.8),1,5)]));}}for(let i=0;i<22;i++)dot(z,x+18+i*.5,y+1+Math.sin(i*.5)*3,css(LAS[+v][4]),1);});D.hallLabNovelos=(g,q,p)=>novelos(g,q,String(p.v));
  Object.assign(Hall.COVER,{hallLabTear:[46,108],hallLabCarreteis:[18,46],hallLabManequim:[16,80]});

  /* ---------- Vida ---------- */
  function floorLive(g,w,o,t){for(const [n,f]of FIOS.entries()){const u=(t*.16+h(n))%1,[a,b,c,d,k]=f,s=Math.sin(u*Math.PI)*k*.7,q=P(o,a+(c-a)*u+s,b+(d-b)*u);g.globalAlpha=Math.sin(u*Math.PI);dot(g,q.x-1,q.y-1,css(OSSO[5]),3,1);glow(g,q.x,q.y,9,'#c8b8f0',.3);}g.globalAlpha=1;} // um brilho corre por cada fio até o bordado
  function live(g,w,o,view,t){ // fios que descem do escuro e balançam, uns com agulha na ponta
    for(let i=0;i<16;i++){const x=70+h(i,3)*700,y=90+h(i,4)*520;if(Math.hypot(x-CX,y-CY)<150)continue;const q=P(o,x,y,58+h(i,5)*46);if(q.x<-20||q.x>view.w+20)continue;const L=200,b=Math.sin(t*.7+i)*3;for(let v=0;v<L;v+=2){g.globalAlpha=.42*(1-v/L);dot(g,q.x+b*(1-v/L),q.y-v,css(LAS[i%3][4]),1,2);}g.globalAlpha=.8;if(i%2){for(let v=0;v<9;v++)dot(g,q.x+b,q.y+v,css(FERRO[v<3?5:4]),1,1);if(Math.sin(t*1.7+i*2)>.93)dot(g,q.x+b-1,q.y+2,'#ffffff',3,1);}else dot(g,q.x+b-1,q.y,css(LAS[i%3][3]),3,3);}g.globalAlpha=1;
    for(let i=0;i<14;i++){const k=(t*.04+h(i,8))%1,x=((h(i,9)*view.w+t*6+o.x*.9)%(view.w+40)+view.w+40)%(view.w+40)-20;g.globalAlpha=.35*Math.sin(k*Math.PI);dot(g,x+Math.sin(t*.8+i)*9,k*view.h,css(OSSO[4]),2,1);}g.globalAlpha=1;}
  Lab.registra('tear',{pal:ANIL,alto:122,vao:96,tone,floor,muro,floorLive,live});
})(window);

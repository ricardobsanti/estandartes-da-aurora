/* Arte das arenas do Labirinto sem Luz (lab-arena.js), pelas ferramentas de lab-art.js.
 *  - Largo dos Lampiões: praça de uma cidade que apagaram. Calçada em leque, um sol de mosaico no meio, vitrines fechadas e quatro lampiões. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabArena,Hall=root.AuroraHall,K=Lab.kit,{clamp,ramp,ease,css,glow,mundo,elipse,torno,peca,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU,Neve}=K;
  const SEPIA=ramp('0d0a0c 1d1716 332723 4e3b30 705541 a07e5c'),LATAO=ramp('1c1010 3c2418 6c4424 a47034 d8a852 ffe8a0'),CERA=ramp('2a2024 57463f 8c7660 c0a884 e6d4ac fff4d4'),VINHO=ramp('14080e 2c101a 4c1c28 702e36 98484a c07468'),VIDRO=ramp('07080e 10131c 1a202c 28323e 3e4c56 687c80');

  /* ---------- Chão ---------- */
  const [CX,CY]=A.FOCO,SOL=78,fio=(a,n)=>{const k=a/TAU*n;return Math.abs(k-F(k)-.5)*2;};
  // Calçada em leque: escamas de pedrinhas, cada fiada um arco.
  function leque(x,y,e){
    const W=84,H=42,j=F(y/H),fila=(j,dx=(j&1)*W/2)=>{const i=R((x-dx)/W);return[x-i*W-dx,y-j*H,i,j];};
    let [dx,dy,i,l]=fila(j),d=Math.hypot(dx,dy);if(d>H){[dx,dy,i,l]=fila(j+1);d=Math.hypot(dx,dy);}
    const a=F(d/7),r=d-a*7,n=Math.max(4,R((a+.5)*7*TAU/9)),k=(Math.atan2(dy,dx)+Math.PI)/TAU*n,f=(k-F(k))*(a+.5)*7*TAU/n;
    if(r<1||f<1.1)return SEPIA[0];
    const g=smooth(x,y,74,3),m=smooth(x,y,19,8);if(m>.8)return SEPIA[r<3?1:0];
    return SEPIA[clamp(F(.75+h(F(k),a,i*7+l)*1.25+(g-.5)*1.9+e*.55+(r<2.4?.7:r>5.6?-.6:0)+(a===5?.5:0)),0,4)];
  }
  function sol(x,y,d,e){
    const a=(Math.atan2(y-CY,x-CX)+TAU)%TAU,g=smooth(x,y,16,4);
    if(d>SOL-2.2)return SEPIA[0];if(d>SOL-9){const f=fio(a,46);return f<.16?SEPIA[0]:SEPIA[clamp(F(2.7+h(F(a/TAU*46),2)*1.4+e*.5),2,5)];}
    if(d>SOL-10.4||Math.abs(d-23)<1)return SEPIA[0];
    if(d<23){ // o rosto do sol, de olhos fechados
      const u=x-CX,v=y-CY,X=(u-v)/1.414,Y=(u+v)/1.414;if(Math.abs(Math.abs(X)-8)<5&&Math.abs(Y+2-Math.sqrt(Math.max(0,25-(Math.abs(X)-8)**2))*.5)<1.1)return LATAO[0];if(Math.abs(X)<5&&Math.abs(Y-10+Math.abs(X)*.25)<1)return LATAO[0];
      return LATAO[clamp(F(1.6+g*1.7+e*.6+(X+Y<-8?.7:X+Y>14?-.7:0)),1,3)];}
    const n=8,k=(a/TAU*n+.5)%1,q=Math.abs(k-.5)*2,al=1-(d-23)/(SOL-34),big=F(a/TAU*n+.5)%2===0,l=big?q<al*.95:q<al*.55;
    if(l){const b=(big?al*.95:al*.55)-q;return b<.05?SEPIA[0]:LATAO[clamp(F(1.1+(k>.5?.9:0)+g*1.2+e*.5),0,3)];}
    const s=F(d/6);return fio(a,s*4+8)<.13||d%6<.9?SEPIA[0]:SEPIA[clamp(F(.5+h(s,F(a/TAU*(s*4+8)),9)*1.3+e*.6),0,2)];
  }
  function tone(x,y,e){
    const d=Math.hypot(x-CX,y-CY);if(d<SOL)return sol(x,y,d,e);
    for(const [px,py]of A.POSTES){const q=Math.hypot(x-px,y-py);if(q<21)return q>19.6?SEPIA[0]:q>14?SEPIA[clamp(F(2.4+h(F((Math.atan2(y-py,x-px)+TAU)/TAU*12),px)*1.5+e*.5),2,4)]:q>13?SEPIA[0]:SEPIA[1];}
    const b=y<112;if(b||x<74){const c=b?y:x+38,o=b?x:y;if(b?y>109:x>71)return SEPIA[0];if(b?y>105:x>67)return SEPIA[4];const k=F(o/34);return o-k*34<1?SEPIA[0]:SEPIA[clamp(F(1.5+h(k,F(c/40),5)*1.3+e*.6+(smooth(x,y,13,2)-.5)*1.4),1,3)];} // passeio rente às casas
    return leque(x,y,e);
  }
  function floor(g,o,room){
    const B=room.bounds;
    for(let i=0;i<150;i++){const x=B.x0+10+h(i,71)*(B.x1-B.x0-20),y=B.y0+10+h(i,72)*(B.y1-B.y0-20),q=P(o,x,y),k=h(i,73);if(Math.hypot(x-CX,y-CY)<SOL+4)continue;
      if(k<.3)for(let b=0;b<4;b++)dot(g,q.x+b*2-3,q.y-(b&1),css(SEPIA[b%2?4:5]),1,2);                                  // fósforos riscados
      else if(k<.55){const w=4+F(h(i,4)*4);for(let v=0;v<w;v++)dot(g,q.x-w+v*2,q.y+(v*.5|0)-2,css(CERA[v===0?3:2]),3,1);dot(g,q.x-w+2,q.y-1,css(CERA[1]),w,1);} // avisos arrancados
      else if(k<.8){elipse(g,q.x,q.y,5+h(i,5)*6,2.5+h(i,6)*2,css(CERA[1]));elipse(g,q.x-1,q.y,3+h(i,5)*3,1.6,css(CERA[2]));}
      else{dot(g,q.x-2,q.y-1,css(SEPIA[0]),6,3);dot(g,q.x-1,q.y-2,css(SEPIA[3]),4,2);dot(g,q.x-1,q.y-2,css(SEPIA[5]),2,1);}}
    // Poças rasas: um caco do escuro de cima.
    for(const [x,y,r]of[[150,360,26],[540,430,20],[660,230,24],[300,580,22],[470,176,17]]){const q=P(o,x,y);for(let j=-r/2;j<=r/2;j++){const w=r*Math.sqrt(1-(j/(r/2+.6))**2)*(1+.12*Math.sin(j*1.3+x));dot(g,q.x-w,q.y+j,css(FUNDO[1]),R(w*2),1);if(j<-r/2+3)dot(g,q.x-w*.7,q.y+j,css(SEPIA[3]),R(w*1.2),1);else if(F(j)%4===0)dot(g,q.x-w*.4,q.y+j,css(FUNDO[3]),R(w*.7),1);}}
  }

  /* ---------- Paredes: a rua fechada ---------- */
  const TIPOS=['vitrine','porta','janelas','oficina'];
  function muro({u,v,m,d,i,longe,s0,T,c}){
    const tab=(a,b,n=7)=>{const k=F(a/n),f=a-k*n;return f<1?PAU[0]:PAU[clamp(F(1.2+h(k,s0+i)*1.3+(smooth(a*3,b*.5,7,s0)-.5)*2+(f<2.4?.8:0)),1,4)];};
    if(v>T-9&&v<=T-3&&smooth(u,2,40,s0)<.62)return SEPIA[v>T-5?5:v>T-7?3:1]; // cornija
    if(!longe){return null;}
    const tipo=TIPOS[(i*3+(s0>10?1:0))%4&3];
    if(tipo==='vitrine'&&d<43){
      if(v<16)return d>41||v>14?SEPIA[0]:tab(u,v,11);
      if(v<60){const mont=d>40||Math.abs(d-20)<1.6||v<18||v>57;if(mont)return PAU[d>40&&m<0?4:v>57?1:3];const q=F((m+43)/21),z=h(q,i,s0);if(z>.55){const f=v%5;return f<1?VINHO[0]:VINHO[clamp(F(1.4+h(F(v/5),q)*.9+(f<2?.9:0)),1,3)];}
        const e=(m+v*.7+90)%34;if(v<29&&Math.abs(((m+43)%21)-10)<4+((29-v)*.12)&&v<20+h(q,i,7)*9)return VIDRO[0];return VIDRO[e<4?4:e<6?3:v>44?1:2];}
      if(v<74){const k=F((m+43)/8),a=(v-60)/14;return v<61+((m+43)%8<4?1:0)?VINHO[0]:(k&1?CERA:VINHO)[clamp(F(k&1?1+a*1.2:1.6+a*1.6),1,3)];}          // toldo listrado, desbotado
      if(v<88&&d<34){if(v<75||v>86||d>32.6)return LATAO[0];if(Math.abs(v-81)<2.6&&h(F((m+40)/4),i)>.3&&(m+40)%4>1)return LATAO[3];return PAU[1];}       // letreiro
    }
    if(tipo==='porta'&&d<27){
      if(v<5)return SEPIA[v>3.4?5:3];if(d<17&&v<62){const l=v<44?17:Math.sqrt(Math.max(0,17*17-(v-44)**2*1.02));if(d<l){if(d>l-2.4)return SEPIA[m<0?5:3];if(Math.abs(Math.abs(m)-7)<4.6&&(v>12&&v<27||v>31&&v<43))return tab(m+60,v,20);if(Math.hypot(m-9,v-29)<1.7)return LATAO[4];return v>45?VIDRO[1]:VINHO[clamp(F(1.3+(smooth(m*3,v*.6,8,i)-.5)*1.8+(m<-10?.8:0)),1,3)];}}
      if(d<24&&v>66&&v<73)return SEPIA[v>71?5:v<67.6?0:3];
      if(Math.abs(m-22)<2.4&&v>36&&v<48)return LATAO[v>46||v<38?3:1];                                                                               // campainha
    }
    if(tipo==='janelas'&&(Math.abs(d-23)<17)&&v>30&&v<76){const x=(d-23)*Math.sign(m||1),q=m<0?0:1;if(v<33)return SEPIA[v>31.6?5:2];const fr=Math.abs(x)>15||v>73.4||v<34;if(fr)return PAU[x<0?4:2];const aberta=h(i,q,s0)>.6;
      if(aberta){if(Math.abs(x)<1||Math.abs(v-54)<1)return PAU[2];return VIDRO[(x+v+60)%23<3?4:v>60?1:2];}if(Math.abs(x)<1)return PAU[0];const f=v%4;return f<1?PAU[0]:PAU[clamp(F(1.3+h(F(v/4),i,q)*1+(f<2?1:0)+(x<0?.4:0)),1,4)];}
    if(tipo==='oficina'&&d<36){
      if(v<58){if(d>33.5||v>55.5)return SEPIA[m<0||v>55.5?5:3];const a=Math.min(Math.abs(m-(v-27)*1.15),Math.abs(m+(v-27)*1.15));if(a<2.6&&v>3)return PAU[a<1?4:2];return tab(m+60,v,9);}                                     // porta pregada com tábuas
      if(v>62&&v<82&&d<17){const r=Math.hypot(m,(v-72)*1.6);return r<16?r>14.4?LATAO[2]:Math.abs(m)<2.6&&v<72+4||r<5?LATAO[4]:LATAO[0]:null;}                                                           // placa redonda: uma vela
    }
    if(v<15&&d<60)return SEPIA[v>13.4?4:v<1?0:clamp(F(1+h(F(u/22+(v>7?.5:0)),v>7?1:0,s0)*1.4),0,2)];
    return null;
  }

  /* ---------- Peças ---------- */
  // Caixote em perspectiva da sala: A e B são meias medidas nos dois eixos; tex(face, ao longo, altura) desloca o tom.
  function cubo(g,x,y,A,B,H,p,tex=()=>0){
    for(let v=0;v<H;v++){for(let u=-A;u<=A;u++)dot(g,x+u-B,y+(u+B)/2-v,css(p[clamp(F(3+tex(0,u+A,v)),0,5)]),1);for(let u=-B;u<=B;u++)dot(g,x+A-u,y+(u+A)/2-v,css(p[clamp(F(1.8+tex(1,u+B,v)),0,5)]),1);}
    for(let j=-(A+B)/2;j<=(A+B)/2;j+=.5)for(let i=-(A+B);i<=A+B;i++){const a=(i+2*j)/2,b=(2*j-i)/2;if(Math.abs(a)<=A&&Math.abs(b)<=B)dot(g,x+i,y+j-H,css(p[clamp(F(3.9+tex(2,a+A,b+B)),0,5)]),1);}
  }
  const ripa=(n,s=0)=>(f,u,v)=>(f===2?v:v)%n<1?-2.2:(h(F(v/n),f,s)-.5)*1.1+(smooth(u*.7,v*2,6,s)-.5)*1.1;
  // Haste de ferro fundido com anéis; o topo é a lanterna.
  function haste(z,x,y,H){torno(z,x,y,6,()=>8,FERRO,{s:3});torno(z,x,y-6,7,k=>6-2.4*k,FERRO,{s:4});for(let v=13;v<H;v++){const a=v===24||v===25||v===H-9||v===H-8,w=a?4:v<24?3:2;for(let u=-w;u<=w;u++)dot(z,x+u,y-v,css(FERRO[a?(u<0?5:3):u===-w||u===w?0:u<0?4:2]));}}
  const lampiao=peca('poste',44,112,22,102,(z,x,y)=>{
    haste(z,x,y,66);for(const s of[-1,1])for(let i=0;i<13;i++){const a=i/12*Math.PI;dot(z,x+s*(3+6*Math.sin(a)),y-52-i*1.1,css(FERRO[s<0?4:2]),2,1);} // voluta
    for(let v=0;v<5;v++)dot(z,x-3-v,y-66-v,css(FERRO[2]),7+v*2,1);
    for(let v=0;v<20;v++){const w=7+v*.22;dot(z,x-w,y-71-v,css(VIDRO[1]),R(w*2)+1,1);dot(z,x-w,y-71-v,css(FERRO[4]),2,1);dot(z,x+w-1,y-71-v,css(FERRO[2]),2,1);dot(z,x-1,y-71-v,css(FERRO[1]),1,1);if(v>3&&v<15)dot(z,x-w+3,y-71-v,css(VIDRO[4]),1,1);}
    dot(z,x-13,y-92,css(FERRO[4]),27,2);dot(z,x-13,y-90,css(FERRO[1]),27,1);for(let v=0;v<8;v++)dot(z,x-10+v,y-93-v,css(FERRO[v<2?3:2]),21-v*2,1);dot(z,x-8,y-94,css(FERRO[5]),6,1);dot(z,x-1,y-105,css(FERRO[4]),3,5);dot(z,x-1,y-106,css(LATAO[4]),2,2);});
  D.hallLabPoste=(g,q,p,t)=>{
    lampiao(g,q);const w=mundo(),l=w&&A.postes(w)[p.i];if(!l)return;const v=w.time-l.at,x=R(q.x),y=R(q.y);
    if(l.on){const f=.5+.5*Math.sin(t*7+p.i*3+Math.sin(t*3.1+p.i)*2),k=clamp(v/.45);
      dot(g,x-6,y-88,'#ff9a3c',6,16);dot(g,x+1,y-88,'#e07a2c',6,16);dot(g,x-5,y-86,'#ffc868',11,13);dot(g,x-7,y-71,css(FERRO[3]),15,1);Neve.chama(g,x,y-73,t+p.i*1.7,.72*k);
      glow(g,x,y-80,58,'#ff9c40',(.34+.05*f)*k);glow(g,x,y-80,22,'#ffe2a0',.42*k);if(v<.5)glow(g,x,y-80,90,'#ffd890',.8*(1-v/.5));
      for(let i=0;i<3;i++){const u=(t*.4+i/3)%1,a=t*1.1+i*2.1;dot(g,x+Math.cos(a)*(10+7*u),y-82+Math.sin(a*1.3)*7,i?'#c8a878':'#f0d8a8',i?1:2,1);} // bichinhos em volta da luz
    }else{dot(g,x-1,y-75,'#2a1810',2,4);if(v<3){g.globalAlpha=clamp(1-v/3);dot(g,x-1,y-76,v<1.2?'#ff7a34':'#8a3a20',2,2);g.globalAlpha=1;}
      for(let i=0;i<9;i++){const u=(t*.32+i/9)%1;g.globalAlpha=(1-u)*(v<2.5?.6:.2);dot(g,x+Math.sin(u*6+i+t)*4*u,y-94-u*30,i%2?'#6a6270':'#4a4454',u<.5?2:3,2);}g.globalAlpha=1;}};
  D.hallLabPosteMorto=peca('postemorto',60,100,28,88,(z,x,y,v)=>{
    haste(z,x,y,v==='0'?46:30);if(v==='0'){let X=x,Y=y-46;for(let i=0;i<26;i++){X+=Math.min(1,i*.06);Y-=Math.max(-.7,1-i*.07);dot(z,X-2,Y,css(FERRO[0]),5,2);dot(z,X-1,Y,css(FERRO[i%7<1?5:3]),2,2);}for(let j=0;j<17;j++){const w=5+j*.2;dot(z,X-w,Y+2+j,css(VIDRO[1]),R(w*2),1);dot(z,X-w,Y+2+j,css(FERRO[4]),1);dot(z,X+w-1,Y+2+j,css(FERRO[1]),1);if(h(j,3)>.6)dot(z,X-2,Y+2+j,css(VIDRO[4]),3,1);}dot(z,X-7,Y+1,css(FERRO[4]),14,2);dot(z,X-9,Y+19,css(FERRO[2]),18,2);}
    else{for(let u=-3;u<4;u++)dot(z,x+u,y-30-h(u+5)*6,css(FERRO[u<0?5:2]),1,5);for(let i=0;i<20;i++)dot(z,x-22+i,y-1+i*.35,css(FERRO[i%8<1?5:3]),2,2);for(let j=0;j<10;j++)dot(z,x-27+j*.4,y-7+j,css(j%3?VIDRO[2]:FERRO[3]),9-(j>7?3:0),1);}});
  const poste=D.hallLabPosteMorto;D.hallLabPosteMorto=(g,q,p)=>poste(g,q,String(p.v));
  const tocos=peca('tocos',44,34,22,26,(z,x,y,v)=>{elipse(z,x,y,14,5,css(CERA[1]));elipse(z,x-2,y-1,10,3.4,css(CERA[2]));for(const [a,b,H,r]of[[[-7,0,11,3],[2,2,6,4],[8,-1,14,3]],[[-4,1,16,3],[5,1,8,3]],[[-8,1,5,3],[-1,-2,18,3],[6,2,9,4]]][v]){for(let j=0;j<H;j++)for(let u=-r;u<=r;u++)dot(z,x+a+u,y+b-j,css(CERA[clamp(F(3.4-u*.55+h(u,j,a)-.5+(j>H-2?1:0)),1,5)]));dot(z,x+a-1,y+b-H,css(CERA[5]),3,1);dot(z,x+a,y+b-H-3,css(PAU[0]),1,3);dot(z,x+a-r-1,y+b-3,css(CERA[3]),2,3);}});
  D.hallLabTocos=(g,q,p,t)=>{tocos(g,q,String(p.v));const f=.5+.5*Math.sin(t*1.3+p.x);if(f>.4){const [a,b]=[[8,-16],[-4,-18],[-1,-23]][p.v];dot(g,q.x+a,q.y+b,f>.8?'#d8662c':'#8a3a20',1,1);}};
  const carrinho=peca('carrinho',116,96,58,70,(z,x,y)=>{
    elipse(z,x,y+7,40,14,'rgba(4,3,8,.5)');
    const roda=(X,Y)=>{for(let i=0;i<56;i++){const a=i/56*TAU;dot(z,X+Math.cos(a)*9,Y+Math.sin(a)*12,css(PAU[0]),4,4);}for(let i=0;i<56;i++){const a=i/56*TAU;dot(z,X+Math.cos(a)*9+1,Y+Math.sin(a)*12+1,css(PAU[Math.sin(a)<0?4:2]),2,2);}for(let i=0;i<4;i++)for(let r=-10;r<=10;r++){const a=i*Math.PI/4;dot(z,X+Math.cos(a)*r*.75+1,Y+Math.sin(a)*r+1,css(PAU[3]),1);}dot(z,X,Y,css(LATAO[3]),4,4);};
    roda(x+20,y-9);cubo(z,x,y-14,26,13,14,PAU,ripa(5,3));for(const s of[-13,13])for(let i=0;i<26;i++)dot(z,x-26-i-s+0,y-24-i*.5+s*.5+13,css(PAU[i>21?4:s<0?3:2]),2,2);
    for(const [a,b,H,r]of[[-9,-2,17,6],[4,3,13,6],[13,11,18,5]]){torno(z,x+a,y-30+b,H,()=>r,LATAO,{s:a+20,faixa:v=>v===3||v===H-4?-1.4:0});dot(z,x+a-1,y-34+b-H,css(LATAO[4]),3,3);}                                                       // latas de óleo
    for(let i=0;i<40;i++){const X=x-22+i*1.1,Y=y-46+i*.55-14*Math.sin(i/40*3);if(i%6<2)dot(z,X,Y+2,css(PAU[3]),1,7);dot(z,X,Y,css(PAU[4]),2,2);dot(z,X,Y+9,css(PAU[2]),2,2);}                                                                                  // escada curta por cima
    roda(x-15,y-2);});
  D.hallLabCarrinho=(g,q)=>carrinho(g,q);
  const banco=peca('banco',84,66,42,46,(z,x,y,v)=>{const s=v==='1'?1:-1,at=(a,b,H)=>[x+(a+b*-1)*s,y+(a+b)/2-H],p=(a,b,H,c,w=2,t=2)=>{const [X,Y]=at(a,b,H);dot(z,X,Y,css(c),w,t);};
    for(let a=-20;a<=20;a++){p(a,8,0,FUNDO[0],2,2);for(const [i,H]of[[-6,14],[-6,19],[-6,24]])p(a,i,H+9,PAU[a%14===0?1:H>20?4:3],2,3);}
    for(const a of[-17,17]){for(let H=0;H<16;H++){p(a,6,H,FERRO[3]);p(a,-6,H,FERRO[1]);}for(let H=14;H<36;H++)p(a,-6-(H-14)*.12,H,FERRO[H%6<2?4:2]);for(let b=-6;b<=6;b++)p(a,b,16,FERRO[3]);}
    for(let b=-5;b<=6;b+=3.4)for(let a=-20;a<=20;a++)p(a,b,14,PAU[clamp(F(3+h(a>>2,F(b))*1.4-(b<-3?1:0)),2,4)],2,2);
    if(v==='1')for(let i=0;i<9;i++)p(-7+i,1,16+(i%3),VINHO[i<2?3:2],3,3);});                                                                                                // um cachecol esquecido
  D.hallLabBanco=(g,q,p)=>banco(g,q,String(p.v||0));
  const escada=peca('escada',50,112,24,100,(z,x,y)=>{for(let v=0;v<92;v++){const u=v*.13;for(const s of[-8,8]){dot(z,x+s-u,y-v+s*.5,css(PAU[0]),4,1);dot(z,x+s-u+1,y-v+s*.5,css(PAU[s<0?4:3]),2,1);}if(v%11===6)for(let i=-7;i<=8;i++){dot(z,x+i-u,y-v+i*.5,css(PAU[i<0?4:3]),1,2);dot(z,x+i-u,y-v+i*.5+2,css(PAU[0]),1,1);}}});
  D.hallLabEscada=(g,q)=>escada(g,q);
  const caixas=peca('caixas',76,82,38,62,(z,x,y,v)=>{const L=v==='0'?[[-9,-6,13,13,18],[12,3,11,11,15],[-7,-24,10,10,14]]:[[0,0,15,13,17],[3,-17,9,10,13]];elipse(z,x,y+4,30,11,'rgba(4,3,8,.5)');
    for(const [a,b,A,B,H]of L)cubo(z,x+a,y+b,A,B,H,PAU,(f,u,q)=>{const W=f===0?A*2:f===1?B*2:0;if(f<2&&(u<2||u>W-2||q<2||q>H-3))return.9-(u===2||q===2?1:0);return ripa(5,a+20)(f,u,q)-(f<2?.4:0);});
    const [a,b,,,H]=L.at(-1);for(let i=0;i<7;i++){const X=x+a-8+i*2.6,Y=y+b-H-1+(i%3);dot(z,X,Y-6,css(CERA[4]),2,7);dot(z,X+1,Y-6,css(CERA[2]),1,7);dot(z,X,Y-8,css(PAU[0]),1,2);}});                                // velas novas, nunca acesas
  D.hallLabCaixas=(g,q,p)=>caixas(g,q,String(p.v||0));
  Object.assign(Hall.COVER,{hallLabPoste:[13,94],hallLabPosteMorto:[14,78],hallLabCarrinho:[38,56],hallLabBanco:[26,30],hallLabCaixas:[28,46]});

  /* ---------- Vida ---------- */
  // O sol do chão acende um raio por lampião aceso.
  function floorLive(g,w,o,t){
    const L=A.postes(w);L.forEach((l,i)=>{const v=clamp((w.time-l.at)/.7),k=l.on?v:1-v;if(k<=0)return;const a0=[2,3,1,0][i]*Math.PI/2;for(let r=26;r<66;r+=3){const W=(1-(r-23)/(SOL-34))*.34;for(let a=-W;a<=W;a+=.075){const x=CX+Math.cos(a0+a)*r,y=CY+Math.sin(a0+a)*r,q=P(o,x,y);g.globalAlpha=k*(.2+.16*Math.sin(t*2-r*.1+i));dot(g,q.x-1,q.y,'#ffc25c',3,2);}}g.globalAlpha=1;});
  }
  function live(g,w,o,view,t){
    for(const [i,l]of A.postes(w).entries()){const v=w.time-l.at;if(l.on||!l.de||v>.75)continue; // a chama é arrancada e atravessa o campo até a cabeça dele
      const a=P(o,l.x,l.y),b=P(o,l.de.x,l.de.y);for(const [tom,m]of[[1,1.3],[2,1],[3,.7],[5,.34]])for(let j=63;j>=0;j--){const k=clamp(v/.62-j*.0052);if(k<=0||k>=1)continue;const e=k*k*(3-2*k),x=a.x+(b.x-a.x)*e+Math.sin(k*9+i)*7,y=a.y-80+(b.y-a.y+14)*e-Math.sin(k*Math.PI)*34,s=R(8*m*(1-j/70)*(.8+.4*h(j>>2,i)));if(s>0)dot(g,x-s/2,y-s/2,EL.fire[tom],s,s);if(!j&&tom===5)glow(g,x,y,40,'#ffa040',.7);}}
    for(let i=0;i<10;i++){const k=(t*.05+h(i,8))%1,x=((h(i,9)*view.w+t*9+o.x*.9)%(view.w+40)+view.w+40)%(view.w+40)-20;g.globalAlpha=.3*Math.sin(k*Math.PI);dot(g,x+Math.sin(t+i)*6,k*view.h,'#8a7a70',2,1);}g.globalAlpha=1; // cinza que nunca acaba de cair
  }
  Lab.registra('largo',{pal:SEPIA,alto:122,vao:104,tone,floor,muro,floorLive,live});
  root.AuroraLabArenaArt={SEPIA,LATAO,CERA,VINHO,VIDRO,cubo,ripa,haste};
})(window);

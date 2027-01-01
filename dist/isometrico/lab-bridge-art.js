/* Arte da Ponte dos Sussurros (lab-bridge.js): jade frio sobre o vazio. Duas margens de pedra com tablado, quatro pedaços de ponte em trilhos de corda,
 * pilares partidos, trombetas de latão que repetem vozes e dois sinos pendurados no escuro. As fitas de cada pedaço apontam para onde o vento o levará. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,B=root.AuroraLabBridge,S=root.AuroraLabRooms,Hall=root.AuroraHall,K=Lab.kit,{Mec,EP}=K,{cubo,ripa,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,ease,css,tela,glow,mundo,elipse,torno,peca,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU,TERRA}=K;
  const JADE=ramp('0a1213 15231f 243a35 3a564e 5a7c70 94b8a6'),CORDA=ramp('14100e 2e241c 54432e 80694a b09870 dcc89c'),NEBLINA='#8fd8c0';

  /* ---------- Chão ---------- */
  const cais=(x,y)=>Math.abs(y-336)<74&&(x>146&&x<=200||x>=600&&x<654);
  function margem(x,y){ // positivo dentro da margem; só o tablado tem a beira reta
    const n=(smooth(x,y,12,31)-.5)*8+(smooth(x,y,34,8)-.5)*10;let m=-99;
    for(const [a,b,c,d]of[[-99,-99,146,999],[654,-99,999,999]])m=Math.max(m,Math.min(x-a,c-x,y-b,d-y)+n);
    for(const [a,b,c,d]of[[-99,262,200,410],[600,262,999,410]])m=Math.max(m,Math.min(x-a,c-x,y-b,d-y));return m;
  }
  const tabua=(k,a,b,s,e)=>PAU[clamp(F(1.3+h(k,s)*1.5+(smooth(a*3,b*.4,7,s)-.5)*2+e*.6),1,4)];
  function tone(x,y,e){
    const m=margem(x,y);
    if(m>0){
      if(cais(x,y)){const c=x<400?x-146:x-600,k=F(c/9),f=c-k*9;if(Math.abs(Math.abs(y-336)-66)<4)return Math.abs(Math.abs(y-336)-66)>3?PAU[0]:tabua(9,y,x,5,e+.9);return f<1?PAU[0]:h(k,F(y/3),7)>.985?PAU[0]:tabua(k,y,f,3,e);}
      if(m<1.7)return JADE[5];const v=smooth(x,y,28,14);if(v>.68&&m<26){const f=smooth(x,y,6,3);return JADE[clamp(F(1.4+f*2.3+e*.6),1,4)];}return K.pedra(x,y,e,JADE,17,28);}
    for(let z=1;z<60;z+=1.5)if(margem(x-1.5*z,y-1.5*z)>0){const u=x-y,k=1-z/60,c=smooth(u,z*2.4,11,19);if(cais(x-1.5*z,y-1.5*z)&&z>7){if(((u%34)+34)%34<5)return PAU[clamp(F(k*3),0,3)];if(z>9)continue;}return z<3?JADE[4]:JADE[clamp(F(k*3+(c-.5)*2+e*.4),0,4)];}
    return FUNDO[clamp(F(smooth(x,y,80,6)*2.3+e*.8),0,3)];
  }
  function floor(g,o,room){
    // Trilhos: duas cordas por coluna, com um nó de latão em cada parada.
    for(let c=0;c<4;c++)for(const s of[-26,26]){for(let y=74;y<598;y+=1.5){const q=P(o,B.meio(c)+s,y,-9+Math.sin(y*.024)*3),k=F(y/4)&1;dot(g,q.x,q.y+1,css(CORDA[0]),2,1);dot(g,q.x,q.y,css(CORDA[k?3:2]),2,1);}
      for(const Y of B.Y){const q=P(o,B.meio(c)+s,Y,-8);dot(g,q.x-3,q.y-3,css(LATAO[0]),7,6);dot(g,q.x-2,q.y-2,css(LATAO[2]),5,4);dot(g,q.x-2,q.y-2,css(LATAO[4]),2,1);}}
    for(let i=0;i<120;i++){const x=(h(i,71)>.5?44:660)+h(i,72)*96,y=80+h(i,73)*510,q=P(o,x,y),k=h(i,74);if(margem(x,y)<9||cais(x,y))continue;
      if(k<.4)for(let b=0;b<4;b++){const l=4+F(h(i,b)*7);for(let v=0;v<l;v++)dot(g,q.x+(b-1.5)*2+(b-1.5)*.3*v,q.y-v,css(JADE[clamp(2+F(v/l*3),1,5)]));}
      else if(k<.7){dot(g,q.x-3,q.y-1,css(JADE[0]),8,3);dot(g,q.x-2,q.y-3,css(JADE[3]),6,3);dot(g,q.x-2,q.y-3,css(JADE[5]),3,1);}
      else for(let v=0;v<12;v++)dot(g,q.x+v-6,q.y+Math.sin(v*.7+i)*2,css(CORDA[v%3?3:4]),2,1);}
  }

  /* ---------- Pedaços de ponte ---------- */
  const feitos=new Map();
  function pedaco(c,peso){
    const chave=c+(peso?'p':'');let q=feitos.get(chave);if(q)return q;const W=B.LARG,H=B.MEIO*2,O={x:0,y:0},a=P(O,0,H),b=P(O,W,0),x0=a.x-8,y0=-10,k=tela(b.x-x0+12,P(O,W,H).y+64),z=k.getContext('2d'),s=c*7+3;
    const ha=(x,y)=>x>=(h(F(y/9),s)>.72&&y>12&&y<H-12?3:0)&&x<=W-(h(F(y/9),s+1)>.72&&y>12&&y<H-12?3:0)&&y>=-(h(F(x/9),s+2)*4)&&y<=H+h(F(x/9),s+3)*4&&!(h(F(x/9),s+4)>.86&&(y<13||y>H-9));
    const cor=(x,y,e)=>{
      const canto=Math.min(...[[8,8],[W-8,8],[8,H-8],[W-8,H-8]].map(([u,v])=>Math.hypot(x-u,y-v)))+(smooth(x,y,9,s)-.5)*14;
      if(peso&&canto<27){const l=K.laje(x+40,y+30,13,s);return l.m<1?TERRA[0]:TERRA[clamp(F(1.6+l.q*1.8+(l.sol?.7:-.4)+e*.6+(canto>22?-1:0)),1,5)];}
      if(Math.abs(y-10)<3.4||Math.abs(y-H+10)<3.4){const m=Math.min(Math.abs(y-10),Math.abs(y-H+10));return m>2.6?PAU[0]:PAU[clamp(F(3+h(F(x/23),y>40?1:2)*1.2+e*.5-(m>1.6?1:0)),1,5)];} // vigas por cima das tábuas
      const i=F(x/9),f=x-i*9;if(f<1)return PAU[0];if(f>3&&f<5&&(Math.abs(y-16)<1||Math.abs(y-H+16)<1))return FERRO[4];const mg=smooth(x,y,13,s+6);if(mg>.74)return JADE[clamp(F(1.6+(mg-.7)*9+e*.7),1,4)];return PAU[clamp(F(1.5+h(i,s)*1.6+(smooth(x*.5,y*3,8,s)-.5)*1.6+e*.6+(f<2.2?.8:0)),1,5)];};
    for(let j=0;j<k.height;j++)for(let i=0;i<k.width;i++){const sx=i+x0+.5,sy=j+y0+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75,e=((i&1)*2+(j&1)*3)%4/4;
      if(ha(x,y)){dot(z,i,j,css(cor(x,y,e)));continue;}
      for(let v=1;v<46;v++){const X=x-1.5*v,Y=y-1.5*v;if(!ha(X,Y))continue;const face=Y>H-6?0:1;
        if(v<6)dot(z,i,j,css(PAU[v<2?face?3:4:F(X/9)*9+1>X||v===5?0:face?1:2]));
        else if(v<13&&(face?Math.abs(Y-10)<6||Math.abs(Y-H+10)<6:true))dot(z,i,j,css(peso?TERRA[clamp(3-(v>>2)+(h(F(X/8),F(v/4))>.5?1:0),0,4)]:PAU[v>11?0:face?2:v<8?3:1]));
        else if(face===0&&v<13+h(F(X/3),s+8)**3*(peso?26:34)&&F(X)%3!==2)dot(z,i,j,css((peso?TERRA:F(X/3)%3?JADE:CORDA)[clamp(F(3.2-v*.06),0,4)]));break;}}
    if(!peso)for(const [u,v]of[[10,10],[W-10,10],[10,H-10],[W-10,H-10]]){const p=P(O,u,v),X=p.x-x0,Y=p.y-y0;dot(z,X-3,Y-7,css(PAU[0]),7,9);dot(z,X-2,Y-7,css(PAU[4]),3,8);dot(z,X+1,Y-7,css(PAU[2]),2,8);dot(z,X-3,Y-5,css(CORDA[4]),7,2);dot(z,X-3,Y-3,css(CORDA[2]),7,1);} // cabeços onde a corda se prende
    else for(const [u,v,r]of[[9,9,9],[W-10,8,7],[8,H-10,7],[W-9,H-9,9]]){const p=P(O,u,v),X=p.x-x0,Y=p.y-y0;for(const [dx,H2,w]of[[-r*.6,8,r*.6],[r*.5,11,r*.55],[0,6,r*.6]])for(let t=0;t<H2;t++)for(let n=-R(w);n<=w;n++)dot(z,X+dx+n,Y+3-t,css(Math.abs(n)>w-1?TERRA[0]:TERRA[clamp(F(3.4-n*.35+(t>H2-3?1:0)+h(R(n)>>1,t>>1,u)-.5),1,5)]));}
    q={k,x0,y0};feitos.set(chave,q);return q;
  }
  const ALT=(p,t)=>p.peso?-3:Math.sin(t*1.1+p.c*1.9)*1.6;
  function fitas(g,o,p,t,vento,brilho=false){ // saem pela beira para a qual o próximo sopro o empurra
    const T=EL.wind,s=p.l+p.d>2||p.l+p.d<0?-p.d:p.d,z=ALT(p,t);
    for(const [i,dx]of[14,36,64,86].entries()){const y0=p.y+s*(B.MEIO+1),L=i%3?30:22;const em=k=>{const u=k/L,x=B.x0(p.c)+dx+Math.sin(k*.28-t*(4+vento*7)+i*1.7)*(1+u*4);return P(o,x,y0+s*k*(.72+vento*.35),z-2-u*u*5*(1-vento));};for(let k=0;k<L;k++){const u=k/L,a=em(k),b=em(k+1),n=Math.max(1,Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))));for(let j=0;j<n;j++){const X=a.x+(b.x-a.x)*j/n,Y=a.y+(b.y-a.y)*j/n;if(brilho){g.globalAlpha=.16+.3*u;dot(g,X-1,Y-1,T[i%2?5:4],2,1);continue;}dot(g,X-1,Y-1,T[1],3,3);dot(g,X-1,Y-1,T[(k%9===0)?5:i%2?4:3],2,u>.8?1:2);}}}g.globalAlpha=1; // pano inteiro, sem falhas entre um ponto e outro
  }
  const viu=(q,v)=>q.x>-120&&q.y>-110&&q.x<v.w+120&&q.y<v.h+120;
  function floorLive(g,w,o,t,view){
    const N=w.room.lab,av=clamp((B.TEMPO.aviso-N.rajada)/.6),sp=Math.max(av*.45,1-clamp((w.time-N.sopro)/1.4));
    for(let i=0;i<16;i++){const x=190+h(i,3)*420,y=90+h(i,4)*500,q=P(o,x+Math.sin(t*.16+i)*26,y,-34);g.globalAlpha=.035+.02*Math.sin(t*.4+i);elipse(g,q.x,q.y,46+34*h(i,5),9+6*h(i,6),NEBLINA);}g.globalAlpha=1;
    N.sinos.forEach(([c,l],i)=>{const on=N.tocando?.[i],f=.5+.5*Math.sin(t*1.8+i);for(let k=0;k<40;k++){const a=k/40*TAU+t*.12;if(k%5>2)continue;const q=P(o,B.meio(c)+Math.cos(a)*34,B.Y[l]+Math.sin(a)*34,-8);dot(g,q.x,q.y,css(LATAO[on?5:f>.6?4:3]),2,1);}});
    for(const p of [...N.pedacos].sort((a,b)=>a.c*100+a.y-b.c*100-b.y)){
      const base=P(o,B.x0(p.c),p.y-B.MEIO);if(!viu(P(o,B.meio(p.c),p.y),view))continue;const z=ALT(p,t),k=clamp((w.time-p.em)/.45),Q=pedaco(p.c,p.peso);if(!p.peso)fitas(g,o,p,t,p.vai?1:sp);
      const cai=p.peso?Math.sin(clamp(k)*Math.PI)*4:0;if(p.peso&&k<1)g.drawImage(pedaco(p.c,false).k,R(base.x+Q.x0),R(base.y+Q.y0-z+cai));g.globalAlpha=p.peso?k:1;g.drawImage(Q.k,R(base.x+Q.x0),R(base.y+Q.y0-z+cai));g.globalAlpha=1;
      if(w.time-p.em<.8){const v=(w.time-p.em)/.8;for(let i=0;i<8;i++){const x=B.x0(p.c)+(i%2?6:94),y=p.y+(i%4<2?-32:32)+(i>3?(i%4<2?22:-22):0),q=P(o,x,y),u=v*1.25-h(i)*.2;Mec.em(g,'leque'+(i>>1)%2,u,q.x,q.y+2,{pal:'terra',flip:i%2<1});}if(p.peso)for(let i=0;i<2;i++){const q=P(o,B.x0(p.c)+30+i*40,p.y+(i?20:-16));Mec.em(g,'estilhaco'+i,v*1.1-i*.06,q.x,q.y,{pal:'terra'});}}
      if(p.vai){const s=Math.sign(p.vai.para-p.vai.de);for(let i=0;i<7;i++){const u=t*1.7+h(i,p.c),c=F(u),x0=B.x0(p.c)+8+h(i,c,2)*84,z1=-4+h(i,c,3)*16;Mec.fita(g,v=>{const q=P(o,x0+Math.sin(v*5+i)*7,p.y-s*(B.MEIO+72-v*(B.MEIO*1.2+72)),z1);return[q.x,q.y];},u-c,{larg:i%3?3:4.6,pal:'vento',comp:.45,passos:28});}}
    }
  }

  /* ---------- Peças ---------- */
  const FUNDURA=50;
  const pilar=peca('pilar',104,150,52,86,(z,x,y,v)=>{ // mureta partida: comprida no sentido do trilho, com o pé perdido no escuro
    const A=5,L=31,s=+v,topo=u=>30+8*Math.sin((u+L)*.11+s*2)-(h(F(u/6),s+4)>.7?9:0)-(Math.abs(u)>L-5?-9:0);
    const tex=(f,u,a)=>{const j=F(a/9),i=F((u+(j&1)*8)/16);return a%9<1||(u+(j&1)*8)%16<1?-2.4:(h(i,j,s+f)-.5)*1.7+(smooth(u,a,7,s+f)-.5)*1.4;};
    for(let a=-FUNDURA;a<44;a++){const f=a<0?1+a/FUNDURA:1,some=(X,Y)=>a<0&&h(X,Y,3)>f;
      for(let u=-L;u<=L;u++)if(a<topo(u)){const X=R(x+A-u),Y=R(y+(u+A)/2-a);if(!some(X,Y))dot(z,X,Y,css(JADE[clamp(F((2.2+tex(1,u+L,a+90))*(.45+.55*f)),0,5)]));}
      for(let u=-A;u<=A;u++)if(a<topo(L)){const X=R(x+u-L),Y=R(y+(u+L)/2-a);if(!some(X,Y))dot(z,X,Y,css(JADE[clamp(F((3.4+tex(0,u+A,a+90))*(.45+.55*f)),0,5)]));}}
    for(let u=-L;u<=L;u++){const H=topo(u);for(let a=-A;a<=A;a++)dot(z,x+a-u,y+(u+a)/2-H,css(JADE[clamp(F(4+(h(F(u/6),s)-.5)*1.6-(a>3?1:0)),2,5)]),1,1);}
    for(let i=0;i<3;i++){const u=-20+i*18,X=x+A-u,Y=y+(u+A)/2-topo(u);for(let k=0;k<14+i*5;k++)dot(z,X+Math.sin(k*.3+i)*1.5,Y+k,css(JADE[k%4<2?4:3]),2,1);}});
  D.hallLabPilar=(g,q,p)=>pilar(g,q,String(p.v));
  const trombeta=peca('trombeta',100,96,50,76,(z,x,y,v)=>{ // corneta de latão num cavalete: a boca vira para a ponte
    const s=v==='1'?-1:1;elipse(z,x,y+2,22,8,'rgba(3,5,6,.5)');for(const [a,b]of[[-10,-3],[9,-5],[-1,6]])for(let k=0;k<34;k++)dot(z,x+a*(1-k/36)-1,y+b*(1-k/36)-k,css(PAU[k%11<1?1:a<0?4:2]),3,1);
    for(let k=0;k<54;k++){const u=k/54,r=3+18*u**2.6,X=x+s*(-22+k*.9),Y=y-36+k*.18*1;for(let j=-R(r);j<=r;j++){const l=j/r;dot(z,X,Y+j,css(Math.abs(l)>.96?LATAO[0]:LATAO[clamp(F(3.4-l*2-(Math.abs(l+.4)<.12?-1.2:0)+(k%17<2?-1.4:0)),1,5)]),2,1);}}
    const X=x+s*27,Y=y-26;for(let i=0;i<80;i++){const a=i/80*TAU;dot(z,X+Math.cos(a)*8,Y+Math.sin(a)*21,css(LATAO[Math.sin(a)<0?5:3]),3,2);}for(let j=-19;j<=19;j++){const w=7*Math.sqrt(1-(j/20)**2);dot(z,X-w,Y+j,css(LATAO[0]),R(w*2),1);dot(z,X-w*.5,Y+j,css(FUNDO[0]),R(w*1.1),1);}
    dot(z,x-s*24-2,y-40,css(LATAO[4]),4,6);for(let k=0;k<9;k++)dot(z,x-s*(24+k*.4),y-34+k,css(CORDA[k%2?3:4]),2,1);});
  D.hallLabTrombeta=(g,q,p,t)=>{trombeta(g,q,String(p.v));const w=mundo(),N=w?.room.lab;if(!N)return;const s=p.v?-1:1,av=clamp((B.TEMPO.aviso-N.rajada)/.5),n=av>0?5:2; // os sussurros saem dela em arcos
    for(let i=0;i<n;i++){const k=(t*(av?1:.35)+i/n)%1,r=6+k*30,l=av?3:2;g.globalAlpha=Math.sin(k*Math.PI)*(av?.85:.32);for(let j=-22;j<=22;j++){const a=j*.037,w=Math.max(1,l*Math.cos(j/22*1.45));dot(g,q.x+s*(30+Math.cos(a)*r),q.y-26+Math.sin(a)*r,EL.wind[3],w,2);dot(g,q.x+s*(30+Math.cos(a)*r)+(s>0?w-1:0),q.y-26+Math.sin(a)*r,'#f0fff6',1,2);}}g.globalAlpha=1;if(av>0)for(let i=0;i<3;i++)Mec.fita(g,v=>[q.x+s*(26+v*90),q.y-26+Math.sin(v*6+i*2)*(5+v*14)],(t*1.5+i/3)%1,{larg:3.6,pal:'vento',comp:.5,passos:26,alpha:av});};
  const carretel=peca('carretel',70,66,35,48,(z,x,y,v)=>{elipse(z,x,y+3,22,9,'rgba(3,5,6,.5)');torno(z,x,y,5,()=>19,PAU,{s:3,faixa:(a,u)=>(u+40)%8<1?-1.6:0});torno(z,x,y-5,18,()=>13,CORDA,{s:4,faixa:a=>a%3<1?-1.5:.4});torno(z,x,y-23,5,()=>19,PAU,{s:5,faixa:(a,u)=>(u+40)%8<1?-1.6:0});elipse(z,x,y-28,4,2,css(PAU[0]));
    if(v==='1'){for(let i=0;i<34;i++){const a=i*.35;dot(z,x+16+Math.cos(a)*7,y+6+Math.sin(a)*3-(i>>4),css(CORDA[i%3?3:4]),2,1);}}else for(let i=0;i<26;i++)dot(z,x+12+i*.5,y-14+i*.7+Math.sin(i*.4)*2,css(CORDA[i%3?3:4]),2,2);});
  D.hallLabCarretel=(g,q,p)=>carretel(g,q,String(p.v));
  const feixe=peca('feixe',90,66,45,44,(z,x,y)=>{elipse(z,x,y+4,30,12,'rgba(3,5,6,.5)');for(const [a,b,H]of[[-3,3,0],[5,1,0],[1,0,7]])cubo(z,x+a,y+b-H,5,21,7,PAU,(f,u,v)=>(smooth(u*(f===1?.5:1),v*2,5,a+f)-.5)*2+(f===0&&Math.hypot(u-5,v-3)<1.6?-1.6:0));for(const u of[-12,12])for(let k=-9;k<=9;k++)dot(z,x+k-u,y+(k+u)/2-14+(Math.abs(k)>6?4:0),css(CORDA[k%3?3:4]),2,2);});
  D.hallLabFeixe=(g,q)=>feixe(g,q);
  const candeeiro=peca('candeeiro',40,84,20,74,(z,x,y)=>{torno(z,x,y,4,()=>6,JADE,{s:3});for(let v=4;v<56;v++)for(let u=-1;u<=1;u++)dot(z,x+u+Math.sin(v*.09)*1.4,y-v,css(PAU[u<0?4:u?1:2]));for(let i=0;i<9;i++)dot(z,x+i,y-56+(i>6?1:0),css(PAU[4]),1,2);
    for(let v=0;v<16;v++){const w=3+3.6*Math.sin((v+1)/17*Math.PI);dot(z,x+8-w,y-37-v,css(CORDA[v%4<1?1:5]),R(w*2),1);if(v%4>0){dot(z,x+8-w+1,y-37-v,'#d8f4d4',R(w),1);dot(z,x+8+w-2,y-37-v,'#7cb898',2,1);}}dot(z,x+5,y-54,css(PAU[1]),7,2);dot(z,x+5,y-37,css(PAU[1]),7,2);dot(z,x+8,y-35,css(CORDA[3]),1,5);});
  D.hallLabCandeeiro=(g,q,p,t)=>{candeeiro(g,q);const f=.5+.5*Math.sin(t*2.2+p.x);glow(g,q.x+8,q.y-45,40,'#9ce4bc',.24+.05*f);glow(g,q.x+8,q.y-45,13,'#ecffe4',.3);};
  Object.assign(Hall.COVER,{hallLabPilar:[36,46],hallLabTrombeta:[34,58],hallLabCarretel:[20,34]});

  /* ---------- Paredes: ouvidos de latão ---------- */
  function muro({u,v,m,d,longe,s0,T,c}){
    if(v>T-7&&v<T-2)return JADE[v>T-4?4:2];
    if(longe&&d<30){const r=Math.hypot(m,v-54);if(r<29){if(r>27)return JADE[0];if(r>23)return JADE[m+(v-54)*-1<0?4:3];if(r>21.6)return LATAO[0];const a=F(r/3.4),l=(m*-.6+(v-54)*.8)/r;return r<6?FUNDO[0]:LATAO[clamp(F((r%3.4<1?.2:1.5+l*1.3)*(r/20)+.4+(smooth(u,v,6,a+s0)-.5)*.8),0,4)];}}
    if(longe&&d<4&&v<26)return v>23?LATAO[3]:JADE[m<0?3:1];
    return null;
  }

  /* ---------- Sinos e vento ---------- */
  const sino=peca('sinoponte',44,48,22,42,(z,x,y)=>{torno(z,x,y,26,k=>13-1.6*Math.sin(k*2.2)*2-6*k**3,LATAO,{s:3,chato:.35,faixa:v=>v===4||v===5?-1.6:v===6?1:v>9&&v<12?.8:0});elipse(z,x,y+1,11,4,css(LATAO[0]));dot(z,x-2,y+1,css(FERRO[3]),4,6);dot(z,x-2,y-31,css(LATAO[4]),5,5);dot(z,x-1,y-30,css(LATAO[0]),2,2);});
  function live(g,w,o,view,t){
    const N=w.room.lab,sopra=Math.max(clamp((B.TEMPO.aviso-N.rajada)/.6)*.45,1-clamp((w.time-N.sopro)/1.4));for(const p of N.pedacos)if(!p.peso&&viu(P(o,B.meio(p.c),p.y),view))fitas(g,o,p,t,p.vai?1:sopra,true);
    N.sinos.forEach(([c,l],i)=>{const q=P(o,B.meio(c),B.Y[l],66);if(!viu(q,view))return;const on=N.tocando?.[i],v=w.time-N.toques[i],bal=(on?3.4:0)*Math.exp(-Math.max(0,v)*.5)*Math.sin(v*7)+Math.sin(t*1.1+i)*.7;
      for(let k=0;k<78;k++){g.globalAlpha=1-k/80;dot(g,q.x-1+bal*(1-k/78),q.y-34-k*1.6,css(FERRO[k%3?3:4]),2,1);}g.globalAlpha=1;sino(g,{x:q.x+bal,y:q.y});
      if(on){glow(g,q.x,q.y-14,54,'#ffd890',.4+.06*Math.sin(t*3));for(let r=0;r<2;r++){const k=(t*.55+r/2)%1;Mec.onda(g,q.x,q.y-12,14+k*50,k,{pal:'bronze',larg:9,alpha:.8});}if(v<1)Mec.ondas(g,q.x,q.y-12,v,.9,84,3,{pal:'ouro',larg:14});}else glow(g,q.x,q.y-14,30,'#e8c070',.12+.04*Math.sin(t*1.8+i));});
    N.sinos.forEach(([c,l],i)=>{const q=P(o,B.meio(c),B.Y[l],-6);if(!viu(q,view))return;const on=N.tocando?.[i];for(let k=0;k<(on?3:2);k++)Mec.fita(g,v=>[q.x+Math.sin(v*7+k*2.1+t)*(on?7:4),q.y-v*62],(t*(on?.55:.32)+k/3)%1,{larg:on?3:2,pal:'bronze',comp:.35,passos:24,alpha:on?.9:.5});}); // poeira dourada: do sino à parada
    const s=w.time-N.sopro,av=clamp((B.TEMPO.aviso-N.rajada)/B.TEMPO.aviso),f=s<1.5?Math.sin(clamp(s/1.5)*Math.PI):av*.28; // a rajada atravessa a tela em riscos compridos
    if(s<1.5&&f>.2&&!w.battle)w.hero.sopro={x:1,y:-.45,f,at:w.time};
    if(f>.02)for(let i=0;i<30;i++){const u=t/(.55+.3*h(i,3))+h(i),c=F(u),x0=h(i,c,4)*view.w*1.2-view.w*.35,y0=h(i,c,5)*view.h*1.1-30,L=170+h(i,c,6)*190;if(i>30*Math.min(1,f*1.3))break;if(i%3===0)Mec.em(g,'rajada'+(c+i)%3,u-c,x0+L*.6,y0+20,{pal:'vento',flip:true,alpha:f*.8});Mec.fita(g,v=>[x0+v*L,y0+v*L*.18+Math.sin(v*6+i)*7],u-c,{larg:i%4?3.2:5.6,pal:'vento',comp:.5,passos:40,alpha:f*.85});}
  }
  Lab.registra('ponte',{pal:JADE,alto:116,vao:112,tone,floor,muro,floorLive,live,fora:(x,y)=>margem(x,y)<1});
})(window);

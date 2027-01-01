/* Arte da Escadaria das Velas (lab-stairs.js): carvão e marfim. Dez patamares sobre pilares que se perdem no escuro, degraus lambidos de cera e
 * duas paredes inteiras de velas apagadas; a cada círio que a Aurora acende, mais uma parte delas acorda. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabStairs,Hall=root.AuroraHall,M=root.AuroraRoomModel,K=Lab.kit,{Mec,EP}=K,{cubo,ripa,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,ease,css,tela,glow,mundo,elipse,torno,peca,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU,GELO,TERRA,Neve}=K;
  const CARVAO=ramp('0c0b0e 1b191b 2e2a2a 4a4341 6e645c 9a8e7e'),MARFIM=ramp('3a302a 6a5a4a 9a876c c8b48e e8d8b0 fff6d8'),SOMBRA=ramp('030308 0b0a18 191630 322a58 6050a0 b8a4f0'),AGUA=['#1c3a58','#3c7ca4','#74b8d4','#c4ecf4'];
  const tom=(r,v)=>r[clamp(F(v),0,5)],lab=()=>{const w=mundo();return w?.room?.lab?.lugar==='escadaria'?w.room.lab:null;};

  /* ---------- Chão ---------- */
  const PM=A.M,LG=A.LARG,cera=(x,y)=>smooth(x,y,17,41)*.6+smooth(x,y,7,42)*.4;
  function onde(x,y){ // patamar oitavado ou degrau; devolve a distância até a beira
    let b=null;A.PATAMAR.forEach(([a,c],i)=>{const u=Math.abs(x-a),v=Math.abs(y-c),m=Math.min(PM-u,PM-v,(PM*1.62-u-v)*.707);if(!b||m>b.m)b={m,i,p:1,u:x-a,v:y-c};});if(b.m>0)return b;
    const N=lab();for(let i=0;i<9;i++){const q=A.TRECHO[i],[u,v]=A.local(i,x,y);if(u<-14||u>q.L+14)continue;const m=LG+3-Math.abs(v);if(m<=0)continue;const vao=N?.lances[i].find(p=>p.tipo==='vao'||p.tipo==='balsa');if(vao){const e=(smooth(v*2,i*40,9,5)-.5)*9;if(u>vao.de+e&&u<vao.ate+e)continue;return{m:Math.min(m,u<vao.de+20?vao.de+e-u+.1:u-vao.ate-e+.1),i,p:0,u,v};}return{m,i,p:0,u,v};}
    return null;}
  function tone(x,y,e){
    const q=onde(x,y);
    if(q){
      if(q.p){const d=Math.hypot(q.u,q.v),a=Math.atan2(q.v,q.u),c=cera(x,y);if(q.m<1.6)return CARVAO[5];if(d<34&&c+(34-d)*.016>.72)return tom(MARFIM,1.6+(c-.6)*7+e*.7);
        if(Math.abs(d-40)<1.2||Math.abs(d-24)<.9)return CARVAO[0];if(d>24&&d<40){const k=(a/TAU*16+16)%1;return k<.07?CARVAO[0]:tom(CARVAO,2.4+((F(a/TAU*16+16)&1)?.8:0)+(smooth(x,y,9,3)-.5)*1.4+e*.5);}
        if(d<=24){const k=Math.abs((((a/TAU*9)%1)+1)%1-.5)*2;return d<21*(.35+.65*k)?tom(MARFIM,1.1+(smooth(x,y,7,4)-.5)*1.4+e*.6):CARVAO[1];} // estrela de nove pontas, uma por lance
        const l=K.laje(x,y,24,q.i+3);return l.m<1.1?CARVAO[0]:tom(CARVAO,1.5+l.q*1.1+(smooth(x,y,24,8)-.5)*1.7+e*.6);}
      const s=((q.u%13)+13)%13,k=F(q.u/13),c=cera(x*1.2,y*1.2);if(q.m<2.4)return tom(CARVAO,3.4+e);if(s<1.3)return CARVAO[5];if(s>11.4)return CARVAO[0];if(LG-Math.abs(q.v)<9&&c>.58)return tom(MARFIM,1.5+(c-.5)*5+(s<4?.9:0)+e*.5);return tom(CARVAO,2.6-s*.1+h(k,q.i)*.7+(smooth(x,y,10,2)-.5)*1.4+e*.5);}
    for(let z=1;z<96;z+=1.5){const X=x-1.5*z,Y=y-1.5*z,b=onde(X,Y);if(!b)continue;const k=1-z/96;if(!b.p){if(z>13+5*h(F((x-y)/7),3))continue;return z<2?CARVAO[4]:tom(CARVAO,k*2.7+(smooth(x-y,z*4,9,3)-.5)*1.4);}
      if(z>20&&Math.abs(b.u-b.v)>54)continue;const pil=(x-y),j=F(z/11),f=z-j*11;if(z<11&&cera(pil*.8,3)>.42+z*.03)return tom(MARFIM,3.4-z*.18+(h(F(pil/2),1)-.5));if(f<1.4)return CARVAO[z<4?4:0];return tom(CARVAO,k*k*3.1+(h(F(pil/17+j*.5),j)-.5)*.9+(smooth(pil,z*3,12,5)-.5)*1.1+(b.u>b.v?-.5:.3));}
    return FUNDO[clamp(F(smooth(x,y,90,6)*2+e*.8),0,3)];
  }
  function floor(g,o){for(let i=0;i<110;i++){const a=A.PATAMAR[i%10],r=30+h(i,71)*24,w=h(i,72)*TAU,x=a[0]+Math.cos(w)*r,y=a[1]+Math.sin(w)*r,q=P(o,x,y),k=h(i,73);if(!onde(x,y)?.p||onde(x,y).m<7)continue;
      if(k<.5){const l=2+F(h(i,3)*5);elipse(g,q.x,q.y+1,4,2,css(MARFIM[1]));for(let v=0;v<l;v++)dot(g,q.x-2,q.y-v,css(MARFIM[3]),4,1);dot(g,q.x-2,q.y-l,css(MARFIM[4]),4,1);dot(g,q.x,q.y-l-1,css(FUNDO[0]));}
      else if(k<.8)for(let v=0;v<5;v++)dot(g,q.x+(h(i,v)-.5)*13,q.y+(h(i,v+9)-.5)*6,css(MARFIM[2+v%2]),2,1);
      else{dot(g,q.x-3,q.y,css(PAU[1]),7,1);dot(g,q.x+4,q.y-1,css(FUNDO[1]),2,2);}}} // tocos, pingos e fósforos

  /* ---------- Paredes ---------- */
  const NICHO=[36,60,84],PASSO=15,alt=(i,j,s)=>5+F(h(i,j,s)*8);
  function muro({u,v,d,longe,s0,T}){
    if(v>T-6)return tom(CARVAO,v>T-2?2:4);if(v<14)return v>12?CARVAO[4]:tom(CARVAO,.9+h(F(u/20),s0)*1.2);
    const j=NICHO.findIndex(n=>v>=n-3&&v<n+19);if(j>=0){const y=v-NICHO[j],i=F(u/PASSO),x=u-i*PASSO-PASSO/2+.5,H=alt(i,j,s0),l=1.6+h(i,j,s0+1)*1.2;if(y<0)return tom(CARVAO,y>-2?4:1);if(Math.abs(x)<l&&y<H)return tom(MARFIM,y>H-1.2?4:3-(x+l)*.55-(H-y)*.06);if(Math.abs(x)<.8&&y<H+2)return FUNDO[0];if(y<2.4&&Math.abs(x)<l+2)return MARFIM[1];return FUNDO[y>14?2:1];}
    if(NICHO.some(n=>v>=n-10&&v<n-3)&&cera(u*1.7,v*.35)>.6)return tom(MARFIM,2.4+(smooth(u*2,v*.4,5,3)-.5)*2); // cera escorrida da prateleira
    const l=K.laje(u+200,v*1.3+60,18,s0+3);return l.m<1?CARVAO[0]:tom(CARVAO,.7+l.q*1.1+(smooth(u,v,16,5)-.5)*1.5);
  }

  /* ---------- Peças ---------- */
  const cirio=peca('scirio',60,100,30,84,(z,x,y,v)=>{const n=+v,H=n===0||n===9?50:40;elipse(z,x,y+2,20,8,'rgba(4,3,6,.5)');torno(z,x,y,5,()=>14,CARVAO,{s:2});torno(z,x,y-5,4,()=>11,LATAO,{s:3});torno(z,x,y-9,H,k=>7.4-.8*k+Math.sin(k*9+n)*.4,MARFIM,{s:n+4,faixa:(k,u)=>(k>H-4?.8:0)+((u+n*3+40)%7<1.4?.7:0)});
    for(let i=0;i<7;i++){const a=-6+i*2,l=6+h(i,n)*20;for(let k=0;k<l;k++)dot(z,x+a,y-5-H+k+R(Math.sqrt(Math.max(0,1-(a/7)**2))*3),css(MARFIM[k>l-3?5:4]),k>l-4?3:2,1);}for(let i=0;i<8;i++)dot(z,x-11+i*3,y-7+h(i,n)*4,css(MARFIM[3]),3,2);
    const m=y-9-H*.42;for(let i=-8;i<=8;i++){const c=R(Math.sqrt(Math.max(0,1-(i/8.5)**2))*3.4);dot(z,x+i,m+c,css(LATAO[i<0?4:2]),1,5);dot(z,x+i,m+c+5,css(LATAO[0]));}for(let i=0;i<n;i++)dot(z,x-n+i*2,m+4,css(LATAO[0]),1,3); // tantos riscos quantos lances
    dot(z,x,y-13-H,css(FUNDO[0]),1,4);});
  const topo=i=>i===0||i===9?63:53;
  D.hallLabCirio=(g,q,p,t)=>{const w=mundo(),N=lab();cirio(g,q,String(p.i));if(!N)return;const y=q.y-topo(p.i)+1,on=N.velas[p.i],v=w.time-N.acendeu[p.i],r=w.time-N.recusa[p.i];
    if(on||r>=A.TEMPO.recusa)Mec.fogo(g,q.x,y+2,p,t,on,{tipo:1});
    if(on){const k=clamp(v/.5),f=.5+.5*Math.sin(t*7+p.i*2);glow(g,q.x,y-8,54,'#ff9c40',(.3+.05*f)*k);glow(g,q.x,y-8,18,'#ffe8b0',.45*k);if(v<1.1){glow(g,q.x,y,110,'#ffd890',.7*(1-v/1.1));Mec.ondas(g,q.x,q.y,v,1,78,2,{pal:'ouro',larg:18});for(let i=0;i<4;i++)Mec.fita(g,z=>{const a=i*TAU/4+z*4;return[q.x+Math.cos(a)*(10+z*16),q.y-z*80+Math.sin(a)*(5+z*6)];},v/1.1,{larg:3.4,pal:'ouro',comp:.4,passos:30});}}
    else if(r<A.TEMPO.recusa){const u=r/A.TEMPO.recusa;if(u<.35)Mec.em(g,'acende',u/.35*.6,q.x,y+2,{pal:'noite'});else Mec.em(g,'apaga',.1+(u-.35)/.65*.9,q.x,y+2,{pal:'fumo'});glow(g,q.x,y-4,26,'#88a8ff',.4*(1-u));}
    else if(N.acendeu[p.i]>-9)0;};
  Object.assign(Hall.COVER,{hallLabCirio:[11,70]});
  const tocos=peca('stocos',56,44,28,32,(z,x,y,v)=>{elipse(z,x,y+2,20,8,css(MARFIM[1]));elipse(z,x-1,y+1,17,6.4,css(MARFIM[2]));for(const [i,[a,b]]of[[-10,-1],[8,-3],[-2,-7],[1,3],[13,2]].entries()){const H=5+h(i,+v)*12;torno(z,x+a,y+b,H,()=>3.6,MARFIM,{s:i+ +v*5});dot(z,x+a,y+b-H-2,css(FUNDO[0]),1,2);}});
  D.hallLabCotos=(g,q,p,t)=>{tocos(g,q,String(p.v));const N=lab(),n=N?N.velas.filter(Boolean).length:0;[[-10,-1],[8,-3],[-2,-7],[1,3],[13,2]].forEach(([a,b],i)=>{if(h(i,p.x|0)*9.4<n-1){const y=q.y+b-(5+h(i,p.v)*12)-1;Neve.chama(g,q.x+a,y,t+i,.32);glow(g,q.x+a,y-3,13,'#ffb45c',.3);}});};
  // Sopro: uma cara de pedra com a boca aberta. Bica: um cano rachado que despeja uma cortina de água sobre os degraus.
  const cara=peca('scara',70,96,35,80,(z,x,y)=>{torno(z,x,y+10,30,()=>15,CARVAO,{s:5});for(let j=-24;j<=22;j++)for(let i=-20;i<=20;i++){const q=(i/19)**2+(j/23)**2;if(q>1)continue;const boca=(i/8.5)**2+((j-9)/8)**2,olho=Math.min(((i+8)/5)**2+((j+6)/3.4)**2,((i-8)/5)**2+((j+6)/3.4)**2),nz=Math.abs(i)<2.6&&j>-8&&j<1;let v=3-i*.05-j*.05+(smooth(i+40,j+40,6,2)-.5)*1.5;if(q>.88)v=.9;if(boca<1)v=boca<.72?-1:.6;else if(boca<1.6)v+=.9;if(olho<1)v=olho<.4?0:1;else if(olho<1.9&&j<-6)v+=1;if(nz)v+=1-(i>0?1.6:0);if(j>14&&Math.abs(i)<13&&(i&3)===0)v-=1.2;dot(z,x+i,y-36+j+R(i*.18),css(v<0?FUNDO[0]:tom(CARVAO,v)));}});
  // A cortina gelada: véu de gelo em fios, com o vão por onde ela passa e as pontas que pendem dele.
  const gelada=new Map();
  function cortina(W,H,m){const ch=W+'|'+(m>0?1:0);let c=gelada.get(ch);if(c)return c;const sobe=m<0?Math.ceil(-m*W):0;c=tela(W,H+Math.ceil(Math.abs(m)*W)+2);c.sobe=sobe;const z=c.getContext('2d');
    for(let u=0;u<W;u++){const d=Math.abs(u-W/2)/(W*.5),ponta=14*h(u>>1,7)+9*h(u>>2,3),vao=d<.66?H*.34+ponta-(d>.52?10:0):H-2*h(u,4),y0=sobe+R(u*m);for(let v=0;v<vao;v++){const n=smooth(u*1.5+Math.sin(v*.07)*2,v*.16,4,9),b=vao-v;dot(z,u,y0+v,css(GELO[clamp(F(.7+n*4.4+(v<3?1.4:0)+(d>.94?-1.4:0)+(b<5&&d<.66?1:0)),0,5)]));}}
    gelada.set(ch,c);return c;}
  D.hallLabPerigo=(g,q,p,t)=>{const N=lab(),l=p.qual;if(!N||!l)return;const tr=A.TRECHO[p.i],s=A.costas(tr),w=mundo(),to=(u,v,z=0)=>{const d=P({x:0,y:0},tr.ux*u-tr.uy*v,tr.uy*u+tr.ux*v);return{x:q.x+d.x,y:q.y+d.y-z};},c=to(0,s*(LG+22));
    if(l.tipo==='sopro'){cara(g,{x:c.x,y:c.y+6});const b={x:c.x,y:c.y-20},v=w.time-l.at;if(l.muro>0){const k=ease(clamp(v/.25)),tr2=l.muro<3?R(Math.sin(t*46)):0;for(let j=-9;j<=9;j++)for(let i=-10;i<=10;i++){const z=(i/10)**2+(j/9)**2;if(z>k)continue;dot(g,b.x+i+tr2,b.y+j,css(z>.86?TERRA[0]:tom(TERRA,3.5-i*.1-j*.1+(h((i+20)>>1,(j+20)>>1,4)-.5)*1.5)));}for(let i=0;i<F((1-l.muro/A.TEMPO.muro)*14);i++)dot(g,b.x-7+h(i)*14,b.y-6+h(i,2)*11,css(TERRA[0]),1,3);}
      else if(l.on){for(let i=0;i<9;i++){const u=t*(1.25+h(i,3)*.5)+h(i),c=F(u),lado=(h(i,c,2)-.5)*2*l.meia,alto=10+h(i,c,4)*16;Mec.fita(g,z=>{const a=to(lado*(.35+z*.9),s*(LG+16)-s*z*(LG*2+38),alto+8*(1-z)+Math.sin(z*7+i)*3);return[a.x,a.y];},u-c,{larg:i%3?3.4:5.4,pal:'neve',comp:.5,passos:30,alpha:i%3?.75:.95});}for(let i=0;i<3;i++){const u=t*1.9+i/3,c=F(u),a=to((h(i,c)-.5)*l.meia,s*(LG-4)-s*(u-c)*LG*1.4);Mec.em(g,'leque'+(c&1),u-c,a.x,a.y,{pal:'cinza',flip:h(c,i)>.5,alpha:.7});}const e=w.hero,m=tr.ux*(e.x-p.x)+tr.uy*(e.y-p.y),n=-tr.uy*(e.x-p.x)+tr.ux*(e.y-p.y);if(Math.abs(m)<l.meia&&Math.abs(n)<LG+4&&!w.battle)e.sopro={x:tr.uy*s,y:-tr.ux*s,f:.9,at:w.time};}
      else Mec.vapor(g,b.x,b.y+8,t,1,4,.3,'cinza');return;}
    // Dois pilares e um cano por cima.
    const a0=to(0,s*(LG+10)),a1=to(0,-s*(LG+10)),Z=74,X0=R(Math.min(a0.x,a1.x))-8,Y0=R(Math.min(a0.y,a1.y))-Z-10;let por=PORTICO.get(p.i);if(!por){por=tela(R(Math.abs(a1.x-a0.x))+20,R(Math.abs(a1.y-a0.y))+Z+42);const z=por.getContext('2d'),f0=R(a0.x)-X0,f1=R(a1.x)-X0,e0=R(a0.y)-Y0,e1=R(a1.y)-Y0;for(const [x,y]of[[f0,e0],[f1,e1]])for(let v=-26;v<Z;v++)for(let u=-4;u<=4;u++)dot(z,x+u,y-v,css(Math.abs(u)>3?CARVAO[0]:tom(CARVAO,3-u*.3-(v%17<1?2:0)-(v<0?1.4:0))));
    for(let k=0;k<=1;k+=.012){const x=f0+(f1-f0)*k,y=e0+(e1-e0)*k-Z;for(let v=-5;v<=5;v++)dot(z,x,y+v,css(Math.abs(v)>4?FERRO[0]:tom(FERRO,3.4-v*.4-(F(k*16)%5===0?1:0))),2,1);}PORTICO.set(p.i,por);}g.drawImage(por,X0,Y0);
    const gel=l.gelo>0,congela=gel?clamp((w.time-l.at)/.5):0;
    const veu=()=>{const xa=a0.x+(a1.x-a0.x)*.1,xb=a0.x+(a1.x-a0.x)*.9,W=Math.max(8,R(Math.abs(xb-xa))),m=(a1.y-a0.y)/(a1.x-a0.x),c=cortina(W,Z-4,m),X=R(Math.min(xa,xb)),Y=R(a0.y+(X-a0.x)*m-(Z-4))-c.sobe,kk=congela,fr=l.gelo<2.6?R(Math.sin(t*50)*.8):0;if(kk<1)Mec.desfaz(g,c,X,Y,1-kk,'gelo');else g.drawImage(c,X+fr,Y);Mec.brilhos(g,X+W/2,a0.y+(X+W/2-a0.x)*m-6,t,2,W,50);};
    // A água só some depois que o gelo fecha por cima dela.
    if(!gel||congela<1){const xa=a0.x+(a1.x-a0.x)*.12,xb=a0.x+(a1.x-a0.x)*.88,W=Math.max(8,R(Math.abs(xb-xa))),H=Z-5,c=root.AuroraAgua.queda('bica'+W,W,H,t,{pal:'mare',rasga:.5,pe:12}),m=(a1.y-a0.y)/(a1.x-a0.x),X=R(Math.min(xa,xb));g.globalAlpha=.88;for(let u=0;u<W;u++)g.drawImage(c,u,0,1,H,X+u,R(a0.y+(X+u-a0.x)*m)-H,1,H);g.globalAlpha=1;for(let i=0;i<4;i++){const u=t*2+i/4,c=F(u),x=X+h(i,c)*W;Mec.em(g,i%2?'respingo':'leque'+(c&1),u-c,x,a0.y+(x-a0.x)*m+3,{pal:'agua',flip:h(c,i)>.5,alpha:.85});}}
    if(gel)veu();
    const mu=Mec.muda(l,'gel',gel,t),meiox=(a0.x+a1.x)/2,meioy=(a0.y+a1.y)/2;if(mu<.8)for(let i=0;i<3;i++){const k=(i-1)*.27,x=meiox+(a1.x-a0.x)*k,y=meioy+(a1.y-a0.y)*k;if(gel)Mec.em(g,'brota'+i%2,Math.min(.5,Math.min(mu/.8,1-mu/.8)*1.6),x,y+2,{flip:i%2>0});else Mec.em(g,'estilhaco'+i%2,mu/.8-h(i)*.1,x,y-14);}
    if(gel)glow(g,(a0.x+a1.x)/2,(a0.y+a1.y)/2-40,44,'#8cd8f0',.2);};

  /* ---------- O que se move no chão ---------- */
  let jangada=null;function balsa(){if(jangada)return jangada;const W=46,H=LG*2+4,O={x:0,y:0},pint=vert=>{const w=vert?H:W,d=vert?W:H,a=P(O,0,d),b=P(O,w,0),c=tela(b.x-a.x+6,P(O,w,d).y+22),z=c.getContext('2d');for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const sx=i+a.x-2.5,sy=j+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75,e=((i&1)*2+(j&1)*3)%4/4,ha=(x,y)=>x>=0&&x<=w&&y>=0&&y<=d,cor=(x,y)=>{const u=vert?y:x,v=vert?x:y,k=F(u/7.8);if(u-k*7.8<1)return PAU[0];if(Math.min(v,H-v)<5)return Math.min(v,H-v)<1?PAU[1]:FERRO[3];return tom(PAU,1.7+h(k,3)*1.4+(smooth(u*2,v*.3,6,2)-.5)*1.6+e*.6);};if(ha(x,y)){dot(z,i,j,css(cor(x,y)));continue;}for(let v=1;v<11;v++)if(ha(x-1.5*v,y-1.5*v)){dot(z,i,j,css(v<2?PAU[4]:v>8?PAU[0]:PAU[1+(F((i+j)/9)&1)]));break;}}return{c,x:a.x-3};};return jangada=[pint(false),pint(true)];}
  function cata(g,x,y,a,T){for(let v=0;v<20;v++)dot(g,x,y-v,css(PAU[v%6?3:1]),2,1);for(let i=0;i<4;i++){const b=a+i*TAU/4;for(let r=2;r<11;r++)for(let k=0;k<r*.42;k++)dot(g,x+Math.cos(b)*r-Math.sin(b)*k,y-21+(Math.sin(b)*r+Math.cos(b)*k)*.92,T[k<1?4:3],2,1);}dot(g,x-1,y-22,css(LATAO[4]),3,3);} // catavento de papel que dá corda à balsa
  const RAIZES=new WeakMap(),PORTICO=new Map();
  function floorLive(g,w,o,t){
    const N=w.room.lab;N.lances.forEach((L0,i)=>{const q=A.TRECHO[i];for(const p of L0){
      if(p.tipo==='vao'){let r=RAIZES.get(p);if(!r)RAIZES.set(p,r={id:p.id,L:p.L});Object.assign(r,{estado:p.estado,k:p.k,quente:p.quente||0});K.raiz(g,o,r,t,w);if(p.estado==='semente')for(const e of[p.L[0],p.L[3]]){const s=P(o,...e);elipse(g,s.x,s.y+1,8,4,css(TERRA[1]));elipse(g,s.x,s.y-3,5.4,4.6,'#2f5c48');dot(g,s.x-3,s.y-6,'#d8f8c8',2,1);dot(g,s.x,s.y-11,'#92cc94',1,4);dot(g,s.x+1,s.y-12,'#92cc94',3,1);glow(g,s.x,s.y-4,17,'#8cf0b0',.18+.1*Math.sin(t*2+i));}}
      if(p.tipo==='balsa'){for(const s of[-LG+3,LG-3])for(let u=p.de-6;u<p.ate+6;u+=1.6){const a=P(o,...q.em(u,s),-7+Math.sin((u-p.de)/(p.ate-p.de)*Math.PI)*-4);dot(g,a.x,a.y,css(PAU[F(u/4)&1?4:2]),2,2);}
        const u=A.balsaU(p),vert=Math.abs(q.uy)>.5,b=balsa()[vert?1:0],[cx,cy]=q.em(u),W=vert?LG*2+4:46,H=vert?46:LG*2+4,a=P(o,cx-W/2,cy-H/2),z=Math.sin(t*1.6+i)*1.4+(p.vai==='corda'?Math.sin(t*30)*.7:0);g.drawImage(b.c,R(a.x+b.x),R(a.y+z));
        const gira=p.vai==='corda'?t*(4+p.t*4):p.vai==='anda'?t*16:t*.4;for(const [x,y]of[q.em(p.de-10,A.costas(q)*(LG-2)),q.em(p.ate+10,A.costas(q)*(LG-2))]){const c=P(o,x,y);cata(g,c.x,c.y,gira,EL.wind);}if(p.vai==='corda'){const c=P(o,cx,cy);g.globalAlpha=.5;for(let k=0;k<12*(p.t/A.TEMPO.corda);k++){const a=k/12*TAU-1.57;dot(g,c.x+Math.cos(a)*15,c.y+z+Math.sin(a)*7,EL.wind[5],3,2);}g.globalAlpha=1;}}}});
  }

  /* ---------- Vida ---------- */
  function treva(g,w,o,t){const N=w.room.lab,T=N.treva;if(!T)return;const q=A.TRECHO[T.i],n=clamp((w.time-T.at)/.6);
    for(let c=9;c>=0;c--){const s=T.s-c*13;if(s<-A.M*2)continue;for(let k=0;k<9;k++){const v=(k-4)*(LG+8)/4+Math.sin(t*3+c+k)*3,[x,y]=q.em(s+Math.sin(t*4+k*1.7)*6,v),a=P(o,x,y),H=(19+13*h(k,c)+Math.sin(t*3.4+k+c)*4)*(1-c/15)*n,W=11+3*Math.sin(t*2+k*2+c);if(H<3)continue;g.globalAlpha=.86*(1-c/11);
        elipse(g,a.x,a.y-H*.8,W,H,css(SOMBRA[c<2&&k%3===1?1:0]));if(c<2)for(let b=0;b<3;b++){const u=(t*.9+h(k,b,c))%1;elipse(g,a.x+(h(b,k)-.5)*20,a.y-H*1.5-u*16,4*(1-u)+1,4*(1-u)+1,css(SOMBRA[b?0:2]));}}}g.globalAlpha=1; // novelos de fumaça que se empurram uns aos outros
    for(let i=0;i<5;i++){const [x,y]=q.em(T.s-4-(i%2)*16,(i-2)*LG*.5),a=P(o,x,y);Mec.vapor(g,a.x,a.y+2,t*1.2+i*1.7,2,9,.7*n,'noite');}for(let i=0;i<3;i++){const [x,y]=q.em(T.s-20-i*26,0),a=P(o,x,y);Mec.ciclo(g,'nevoa'+i%2,t+i,9,a.x,a.y+6,{pal:'noite',alpha:.6*n});}
    for(let i=0;i<9;i++){const [x,y]=q.em(T.s-6-h(i,2)*40,(h(i,3)-.5)*LG*2),a=P(o,x,y,16+h(i,4)*30),p=Math.sin(t*1.7+i*2)>.9;if(p)continue;glow(g,a.x,a.y,12,'#b8a4f0',.3*n);dot(g,a.x-4,a.y,'#f0e4ff',2,2);dot(g,a.x+2,a.y,'#f0e4ff',2,2);}
    for(let i=0;i<5;i++){const [x,y]=q.em(T.s,(i-2)*LG*.45),[x2,y2]=q.em(T.s+22+Math.sin(t*6+i*2)*9,(i-2)*LG*.4),a=P(o,x,y,18),b=P(o,x2,y2,10);for(let k=0;k<14;k++){const u=k/13;dot(g,a.x+(b.x-a.x)*u-1,a.y+(b.y-a.y)*u-Math.sin(u*3)*7,css(SOMBRA[u>.8?4:1]),4-F(u*2),3);}}}
  function live(g,w,o,view,t){
    const N=w.room.lab,B=M.B,n=(N.velas.filter(Boolean).length-1)/9;
    if(n>0)for(const [s0,len,px]of[[7,(B.x1-B.x0)*2/3,u=>[B.x0+(u+.5)*1.5,B.y0]],[23,(B.y1-B.y0)*2/3,u=>[B.x0,B.y0+(u+.5)*1.5]]])for(let i=0;i<F(len/PASSO);i++)for(let j=0;j<3;j++){if(h(i,j,s0+9)>n*1.02)continue;const u=i*PASSO+PASSO/2,q=P(o,...px(u),NICHO[j]+alt(i,j,s0)+2);if(q.x<-20||q.y<-20||q.x>view.w+20||q.y>view.h+20)continue;const f=Math.sin(t*6+i*2.1+j)>.2;dot(g,q.x-1,q.y-3-(f?1:0),'#ff9c40',2,f?5:4);dot(g,q.x-1,q.y-2,'#ffe8b0',1,2);if((i+j)%3===0)glow(g,q.x,q.y-3,26,'#ffa048',.2);}
    treva(g,w,o,t);
    if(N.leva){const h0=w.hero,q=P(o,h0.x,h0.y,h0.lift||0),x=q.x+(h0.face==='left'?-9:h0.face==='up'?6:9),y=q.y-15;glow(g,x,y-6,46,'#ffa448',.32+.04*Math.sin(t*9));Neve.chama(g,x,y,t,w.pet?.element==='fire'?.72:.5);dot(g,x-3,y,css(MARFIM[3]),6,2);dot(g,x-2,y+2,css(LATAO[3]),4,1);
      Mec.brilhos(g,x,y-10,t,1,10,18,{pal:'fogo'});}
    for(let i=0;i<30;i++){const u=(t*(.04+.03*h(i,2))+h(i))%1,q=P(o,60+h(i,3)*780,90+h(i,4)*660,-20+u*110);if(q.x<0||q.y<0||q.x>view.w||q.y>view.h)continue;g.globalAlpha=Math.sin(u*Math.PI)*.45;dot(g,q.x+Math.sin(t*.6+i)*8,q.y,i%3<2*n?'#ffb860':css(CARVAO[5]),1);}g.globalAlpha=1;}
  Lab.registra('escadaria',{pal:CARVAO,alto:116,vao:90,tone,floor,muro,floorLive,live,fora:(x,y)=>!onde(x,y)});
})(window);

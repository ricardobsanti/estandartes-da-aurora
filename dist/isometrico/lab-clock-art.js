/* Arte do Relógio Parado (lab-clock.js): latão velho sobre pedra grafite. Um mostrador no chão, quatro engrenagens ligadas a ele por eixos
 * enterrados e paredes de relógios, todos na mesma hora. A poeira fica suspensa no ar até o tempo voltar a correr. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabClock,Hall=root.AuroraHall,Art=root.AuroraTurnBattleArt,M=root.AuroraRoomModel,K=Lab.kit,{Mec,EP}=K,{cubo,ripa,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,ease,css,tela,glow,mundo,elipse,torno,peca,smooth,sinal,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU,GELO,Neve}=K;
  const GRAFITE=ramp('0a0d10 151b1e 232c2e 354140 525f59 82907f'),BRONZE=ramp('140f10 2c2018 4c3822 78582e a8823e dcc070'),FERRUGEM=ramp('180c0c 341812 5a2a18 843e1e ac5c2c d08848'),NOGAL=ramp('120b0c 24161 3e2619 5e3b24 84582f b08448'.replace('24161 ','241614 ')),MARFIM=ramp('2a2826 58544a 88806c b4a88c d8ceaa f6eecb'),CERA=ramp('4a3a30 8c745a c0a47c e4d0a4 fff2cc'),PEDRA=ramp('101318 252a30 3f464a 5e6664 848a80 b2b4a2');
  const COR1=ramp('101a1c 1e3434 335452 507a70 84aa92 c4dcb8'),COR2=ramp('2c0f10 5a1e1a 90382a c0603c e09a60 f8d4a0');
  const [CX,CY]=A.CENTRO,RD=A.RAIO,tom=(r,v)=>r[clamp(F(v),0,5)],px=(z,x,y,c)=>{z.fillStyle=css(c);z.fillRect(x,y,1,1);};
  const lab=()=>{const w=mundo();return w?.room?.lab?.lugar==='relogio'?w.room.lab:null;},sala=()=>{for(const r of mundo()?.floor?.rooms?.values?.()||[])if(r.lab?.lugar==='relogio')return r.lab;return null;};

  /* ---------- Chão ---------- */
  const ROM=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'],LARG={I:5,V:11,X:11};
  function numeral(n,u,v){let w=0;for(const c of ROM[n])w+=LARG[c];let a=u+w/2;if(a<0||a>=w||v<0||v>18)return false;for(const c of ROM[n]){const l=LARG[c];if(a<l){const m=a-l/2,k=v/18;if(c==='I')return Math.abs(m)<1.35;if(c==='V')return Math.abs(Math.abs(m)-k*4.2)<1.5;return Math.abs(Math.abs(m)-Math.abs(k-.5)*8.4)<1.5;}a-=l;}return false;}
  const EIXOS=A.RODAS.map(b=>{const d=Math.hypot(CX-b.x,CY-b.y);return{b,ux:(CX-b.x)/d,uy:(CY-b.y)/d,d};});
  function eixo(x,y){for(const q of EIXOS){const s=(x-q.b.x)*q.ux+(y-q.b.y)*q.uy,t=(x-q.b.x)*-q.uy+(y-q.b.y)*q.ux;if(s>0&&s<q.d-RD-8&&Math.abs(t)<9)return{s,t,q};}return null;}
  function tone(x,y,e){
    const dx=x-CX,dy=y-CY,d=Math.hypot(dx,dy),n0=smooth(x,y,16,4);
    if(d<RD+8){
      if(d>RD+6.4)return BRONZE[0];if(d>RD)return tom(BRONZE,2.7+(dx+dy<0?1.1:-.5)+(smooth(x,y,7,3)-.5)*1.6+e*.5);if(d>RD-1.6)return BRONZE[0];
      const t=((Math.atan2(dy,dx)+Math.PI*.75)/TAU+2)%1,g=t*12,n=R(g)%12,off=(g-R(g))/12*TAU,racha=Math.abs(smooth(x*.7,y*1.3,34,9)-.5)<.012&&d>30;if(racha)return GRAFITE[0];
      if(d>RD-9){const m=t*60;const q=Math.abs(m-R(m))/60*TAU*d;if(q<(R(m)%5?1:2.2))return BRONZE[4];return tom(MARFIM,1.5+(n0-.5)*1.5+e*.5);}if(d>RD-10.4)return BRONZE[1];
      if(d>RD-34){const v=d-(RD-31);if(numeral(n,off*d,v))return FUNDO[1];return tom(MARFIM,1.9+(n0-.5)*2+e*.6-(smooth(x,y,40,2)>.66?.9:0));}
      if(d>RD-35.4)return BRONZE[1];if(d>RD-38)return BRONZE[3];
      if(d<22)return d>20.4?BRONZE[0]:d>17?BRONZE[4]:tom(BRONZE,1.4+e);
      const a=(t*16)%1,q=Math.abs(a-.5)*2,r=(d-22)/(RD-60),raio=q>r*.95; // sol de dezesseis pontas gravado no meio
      if(Math.abs(q-r*.95)<.05*60/d)return BRONZE[2];const z=Math.abs(d-68);if(z<1)return BRONZE[2];if(z<4)return GRAFITE[0];
      return raio?tom(NOGAL,1.7+(a>.5?.9:0)+(smooth(x*2,y*.5,8,6)-.5)*1.6+e*.5):tom(GRAFITE,1+(n0-.5)*1.8+e*.6);
    }
    const q=eixo(x,y);if(q){const t=q.t;if(Math.abs(t)>7.6)return BRONZE[t<0?3:1];if(Math.abs(t)>6)return BRONZE[0];return FUNDO[clamp(F(1+e),0,2)];}
    for(const b of A.RODAS){const r=Math.hypot(x-b.x,y-b.y);if(r<62){if(r>60.4)return BRONZE[0];if(r>57)return tom(BRONZE,2+(x-b.x+y-b.y<0?1:0)+e*.5);if(r>55.4)return BRONZE[0];return tom(FUNDO,.9+(n0-.5)*2+e);}} // poço raso onde a engrenagem gira
    const l=K.laje(x,y,33,6);if(l.m<1.2)return GRAFITE[0];const o=smooth(x,y,54,8);
    return tom(GRAFITE,1+l.q*1.1+(o-.5)*1.4+(n0-.5)*1+e*.6+(l.m<2.8?(l.sol?.8:-.6):0));
  }
  function floor(g,o,room){const b=room.bounds;for(let i=0;i<150;i++){const x=b.x0+12+h(i,71)*(b.x1-b.x0-24),y=b.y0+12+h(i,72)*(b.y1-b.y0-24),k=h(i,73),q=P(o,x,y);if(Math.hypot(x-CX,y-CY)<RD+10||eixo(x,y)||A.RODAS.some(r=>Math.hypot(x-r.x,y-r.y)<66))continue;
      if(k<.42){const r=2.5+h(i,4)*2.5,p=k<.2?FERRUGEM:BRONZE;for(let a=0;a<10;a++)dot(g,q.x+Math.cos(a/10*TAU)*(r+1.6),q.y+Math.sin(a/10*TAU)*(r+1.6)*.5,css(p[a%2?3:1]),1);elipse(g,q.x,q.y,r,r*.5,css(p[2]));dot(g,q.x-r,q.y-1,css(p[4]),R(r),1);dot(g,q.x,q.y,css(GRAFITE[0]));}
      else if(k<.62)for(let v=0;v<12;v++)dot(g,q.x+v-6,q.y+Math.sin(v*1.5+i)*2,css(FERRO[v%3?3:5]),1,1); // molas
      else if(k<.8){dot(g,q.x-2,q.y,css(FERRO[1]),5,2);dot(g,q.x-2,q.y-1,css(FERRO[4]),3,1);}
      else for(let v=0;v<5;v++)dot(g,q.x+(h(i,v)-.5)*16,q.y+(h(i,v+9)-.5)*8,css(GRAFITE[4]),2,1);}}
  // Doze horas possíveis; todos os relógios da casa pararam na mesma.
  function mostrador(m,v,r,hora){const d=Math.hypot(m,v);if(d>r)return null;if(d>r-1.2)return BRONZE[0];if(d>r-4)return tom(BRONZE,3.2-(m-v)/r*1.1);if(d>r-5)return BRONZE[0];
    const a=((Math.atan2(m,v)/TAU)+1)%1,k=a*12;if(d>r-8&&Math.abs(k-R(k))<.12)return FUNDO[0];const H=hora/12*TAU,s=(L,w,g)=>{const u=m*Math.sin(g)+v*Math.cos(g),t=m*Math.cos(g)-v*Math.sin(g);return u>-3&&u<L&&Math.abs(t)<w;};
    if(d<2||s(r*.48,1.2,H)||s(r*.7,.8,0))return FUNDO[0];return tom(MARFIM,2.3-(m-v)*.02+(smooth(m+60,v+60,7,3)-.5)*1.8);}
  const CASAS_U={n:[],w:[]};for(const q of A.CASINHAS)CASAS_U[q.lado].push(((q.lado==='n'?q.x-M.BASE.x0:q.y-M.BASE.y0))*2/3);
  function muro({u,v,m,d,i,longe,s0,T}){
    const hora=sala()?.hora||0;if(CASAS_U[s0===7?'n':'w'].some(c=>Math.abs(c-u)<52))longe=false;if(v>T-8)return v>T-2?BRONZE[1]:v>T-4?BRONZE[4]:v>T-6?BRONZE[2]:NOGAL[0];
    if(v<26){if(v>23)return NOGAL[4];if(v<3)return NOGAL[1];const a=u%22;return a<1.4?NOGAL[0]:a<3?NOGAL[3]:tom(NOGAL,1.3+(smooth(u*2,v*.4,7,s0)-.5)*2.2);}
    if(longe&&i%2===0){const c=mostrador(m,v-70,28,hora);if(c)return c;const r=Math.hypot(m,v-70);if(r<31)return NOGAL[r>29.6?1:3];}
    if(longe&&i%2){for(const [a,b,r]of[[-16,82,15],[14,62,17],[-20,48,10]]){const c=mostrador(m-a,v-b,r,hora);if(c)return c;}for(const [a,b,r,n]of[[20,90,9,9],[2,40,8,8]]){const x=m-a,y=v-b,q=Math.hypot(x,y),t=r+((Math.atan2(y,x)/TAU*n+9)%1<.5?1.6:-1);if(q<t)return q<2?NOGAL[0]:q>r-3?tom(FERRUGEM,3-(x-y)*.12):Math.abs(x)<1.3||Math.abs(y)<1.3?FERRUGEM[3]:null;}}
    const cano=u%44;if(cano<4&&v>25)return tom(BRONZE,[1,3.4,2.4,1][F(cano)]-(v%23<2?-1:0));
    const l=K.laje(u+300,v*1.2+80,21,s0+3);return l.m<1?GRAFITE[0]:tom(GRAFITE,.7+l.q*1.2+(smooth(u,v,17,5)-.5)*1.5);
  }

  /* ---------- Engrenagens ---------- */
  // Pintadas de cima e deitadas no plano do chão pela mesma conta da sala; oito cópias escuras dão a espessura.
  const TAM=108,folhas=new Map();
  function folha(chave,fn,w=TAM,hh=TAM){let c=folhas.get(chave);if(!c){c=tela(w,hh);fn(c.getContext('2d'));folhas.set(chave,c);}return c;}
  const PALE={normal:BRONZE,ferrugem:FERRUGEM,gelo:GELO};
  function roda(r,n,tipo,lado){return folha([r,n,tipo,lado].join(),z=>{const p=PALE[tipo],s=TAM/2;for(let y=0;y<TAM;y++)for(let x=0;x<TAM;x++){const a=x-s+.5,b=y-s+.5,d=Math.hypot(a,b),k=(Math.atan2(b,a)/TAU*n+n)%1,dente=k>.24&&k<.76,R0=dente?r:r-6;if(d>R0)continue;const vao=d>r*.36&&d<r*.68&&Math.abs(((Math.atan2(b,a)/TAU*5+5)%1)-.5)<.5-3.2/d*5/TAU*1.4;if(vao)continue;
        if(lado){px(z,x,y,p[dente&&d>r-6?1:0]);continue;}
        let v=2.5+(smooth(x,y,9,r)-.5)*1.5;if(d>R0-1.3||d>r-6&&Math.min(k-.24,.76-k)*TAU*d/n<1.1)v=4.3;else if(Math.abs(d-r*.72)<1||Math.abs(d-r*.32)<1)v=1;else if(d>r*.72&&d<r*.76)v=3.7;if(Math.abs(d-(r-9))<1.7&&(k*2%1)<.16)v=1;
        if(tipo==='ferrugem'){const f=smooth(x,y,6,21);if(f>.66)v=1;else if(f<.27)v=4.4;}if(tipo==='gelo')v+=(h(x>>1,y>>1)>.86?1.5:0)+.4;px(z,x,y,tom(p,v));}},TAM,TAM);}
  // Desenha uma folha deitada no chão em torno de (x,y) da tela, girada; z é a altura.
  function deita(g,c,x,y,z,ang,esc=1){g.save();g.translate(R(x),R(y-z));g.transform(2/3,1/3,-2/3,1/3,0,0);g.rotate(ang);g.scale(esc,esc);g.imageSmoothingEnabled=false;g.drawImage(c,-c.width/2,-c.height/2);g.restore();}
  const passo=t=>R(t*240)/240*TAU;
  function pilha(g,r,n,tipo,x,y,ang,alt){for(let z=0;z<alt;z+=2)deita(g,roda(r,n,tipo,true),x,y,z,ang);deita(g,roda(r,n,tipo,false),x,y,alt,ang);}
  D.hallLabEngrenagem=(g,q,p,t)=>{
    const w=mundo(),N=lab(),r=N?.rodas[p.i],b=A.RODAS[p.i];if(!r)return;const T=EL[b.el],e=r.estado,tipo=e==='ferrugem'?'ferrugem':r.gelo>0?'gelo':'normal',treme=e==='pedra'&&r.pedra<4?R(Math.sin(t*46)):0,x=R(q.x)+treme,y=R(q.y),v=w.time-r.at,s=e==='ferrugem'||v>.35?0:Math.sin(v*40)*(1-v/.35)*1.6;
    elipse(g,x+3,y+4,58,28,'rgba(4,5,8,.5)');pilha(g,49,14,tipo,x+s,y,passo(r.giro),10);
    // Miolo: um cubo de latão com o sinal do companheiro que manda no ponteiro da mesma cor.
    for(let k=0;k<9;k++)elipse(g,x+s,y-10-k,14,7,css(BRONZE[k<1?0:k<3?1:2]));elipse(g,x+s,y-19,14,7,css(BRONZE[4]));elipse(g,x+s,y-19,12,6,css(FUNDO[1]));const viva=e!=='ferrugem';sinal(g,x+s,y-19,b.el,viva?T[4]:css(FERRUGEM[3]));if(viva)glow(g,x,y-19,22,T[3],.26+.06*Math.sin(t*2+p.i));
    if(e==='ferrugem')for(let i=0;i<11;i++){const a=i/11*TAU+.3;dot(g,x+Math.cos(a)*41,y-11+Math.sin(a)*20,css(FERRUGEM[i%3?1:4]),4,3+i%2);}
    if(r.gelo>0){const k=clamp(r.gelo/2);for(let i=0;i<9;i++){const a=i/9*TAU+.5,X=x+Math.cos(a)*40,Y=y-9+Math.sin(a)*19,H=(5+h(i,p.i)*12)*k;for(let v=0;v<H;v++){const l=R(3*(1-v/H));dot(g,X-l,Y-v,css(GELO[v%4<1?5:3]),l*2+1);dot(g,X-l,Y-v,css(GELO[5]));}}glow(g,x,y-10,54,'#8cd4ec',.18*k);}
    if(r.vento>0)for(let i=0;i<5;i++){const a0=i*TAU/5+t*1.4*r.lado,r0=40+(i%3)*9;Mec.fita(g,k=>{const a=a0+k*3.1*r.lado,rr=r0+k*9;return[x+Math.cos(a)*rr,y-13-k*9+Math.sin(a)*rr*.5];},(t*1.2+i/5)%1,{larg:i%2?3:4.4,pal:'vento',comp:.45,passos:30,alpha:clamp(r.vento)});}
    if(e==='pedra'){const f=clamp(v/.18),q2=EIXOS[p.i],o=P({x:0,y:0},q2.ux*46,q2.uy*46),X=x+R(o.x),Y=y+R(o.y)-6-R((1-ease(f))*34);for(const [a,c,l]of[[-9,2,9],[9,1,8],[0,-3,12]])for(let j=-l;j<=l*.7;j++){const m=l*Math.sqrt(Math.max(0,1-(j/l)**2))*(1+.12*Math.sin(j*2+a));for(let i=-R(m);i<=m;i++)dot(g,X+a+i,Y+c+j-3,css(Math.abs(i)>m-1.2||j>l*.7-1?PEDRA[0]:tom(PEDRA,3.4-i/l*1.3-j/l*1.2+(h((i+20)>>1,(j+20)>>1,l)-.5)*1.3)));}
      sinal(g,X,Y-5,'earth',EL.earth[A.certa(N,p.i)?5:2]);if(A.certa(N,p.i))glow(g,X,Y-6,26,EL.earth[4],.4);
      const m=clamp(1-r.pedra/A.TEMPO.pedra);for(let i=0;i<F(m*18);i++)dot(g,X-14+h(i,3)*28,Y-10+h(i,4)*14,css(PEDRA[0]),1,2+F(h(i)*4)); // racha enquanto o tempo passa
      if(r.pedra<4)for(const e of[-1,1]){const u=t*2.3+(e>0?.5:0),c=F(u);Mec.em(g,'leque'+(c&1),u-c,X+e*11,Y+6,{pal:'pedra',flip:e<0,alpha:.8});}if(v<.5)for(const e of[-1,1])Mec.em(g,'leque'+(e>0?1:0),(v-.14)/.36,X+e*9,Y+7,{pal:'terra',flip:e<0});}
    const mo=w.time-(r.moeu??-9);if(mo<.9){const u=mo/.9;for(const [a,b,i]of[[-22,2,0],[24,-3,1],[2,8,0]])Mec.em(g,'estilhaco'+i,u*1.15-Math.abs(a)*.002,x+a,y-8+b,{pal:'pedra'});Mec.onda(g,x,y-10,62*ease(clamp(u*1.4)),u,{pal:'bronze',larg:15});Mec.brilhos(g,x,y-10,t*2,3,80,20,{pal:'ouro',al:1-u});}
    if(e!=='pedra'&&e!=='ferrugem'&&v<.7&&!(r.gelo>0)&&!(r.vento>0))for(let i=0;i<9;i++){const a=i/9*TAU+.4;Mec.em(g,'respingo',v/.6-h(i)*.2,x+Math.cos(a)*44,y-3+Math.sin(a)*20,{pal:'bronze',flip:Math.cos(a)<0});}
  };
  Object.assign(Hall.COVER,{hallLabPendulo:[20,92]});

  /* ---------- Ponteiros ---------- */
  function ponteiro(i){const L=A.RODAS[i].L,p=EL[A.RODAS[i].el].map(c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];}),W=(L+16)*2;return folha('p'+i,z=>{const m=11;for(let x=0;x<W;x++)for(let y=0;y<22;y++){const a=x-W/2+.5,b=Math.abs(y-m+.5);if(a<-16||a>L)continue;const k=a/L;let l=a<0?(Math.hypot(a+9,b)<7?7:3.2):i%2?3+4.2*Math.sin(clamp((k-.45)/.5)*Math.PI):2.6+5*Math.max(0,Math.sin(clamp((k-.6)/.26)*Math.PI));if(k>.9)l=Math.min(l,(L-a)*.32+.4);if(b>l)continue;const furo=l>4&&b<l-2.4&&k>0;
        px(z,x,y,b>l-1?p[1]:furo?p[b<1.2?5:3]:y<m?BRONZE[5]:BRONZE[3]);}},W,22);}
  const sombra=c=>folha('s'+c.width+c.height,z=>{z.drawImage(c,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#050608';z.fillRect(0,0,c.width,c.height);},c.width,c.height);
  function floorLive(g,w,o,t){
    const N=w.room.lab,C=P(o,CX,CY);
    for(const [i,q]of EIXOS.entries()){const r=N.rodas[i],v=N.feito?.12:A.vel(N,i),T=EL[q.b.el],n=q.d-RD-8;for(let s=62;s<n;s+=5){const m=P(o,q.b.x+q.ux*s,q.b.y+q.uy*s,1),f=((s/5+R(r.giro*60))%4+4)%4;dot(g,m.x-3,m.y-2,css(BRONZE[f<1?4:f<2?3:2]),7,4);dot(g,m.x-3,m.y-2,css(BRONZE[f<1?5:3]),5,1);}
      if(v){const s=62+(((r.giro*160)%(n-62))+(n-62))%(n-62),m=P(o,q.b.x+q.ux*s,q.b.y+q.uy*s,3);glow(g,m.x,m.y,13,T[3],.5);dot(g,m.x-1,m.y-1,T[5],3,2);}}
    const ordem=[2,1,0,3];for(const [k,i]of ordem.entries()){const r=N.rodas[i],c=ponteiro(i),a=-Math.PI*.75+R(r.turno*720)/720*TAU,z=2+k*2;g.globalAlpha=.5;deita(g,sombra(c),C.x+2,C.y+3,0,a);g.globalAlpha=1;deita(g,c,C.x,C.y,z,a);
      const v=N.feito?0:Math.abs(A.vel(N,i));if(v>A.TEMPO.limiar)for(let j=1;j<5;j++){const b=r.turno-Math.sign(A.vel(N,i))*j*.012,[X,Y]=A.lugarDe(b,A.RODAS[i].L-4),m=P(o,X,Y,z);g.globalAlpha=.4-j*.08;dot(g,m.x-3,m.y,EL[A.RODAS[i].el][4],7,2);}g.globalAlpha=1;
      const [X,Y]=A.lugarDe(r.turno,A.RODAS[i].L-6),m=P(o,X,Y,z),ok=N.feito||A.certa(N,i);glow(g,m.x,m.y,ok?20:10,EL[A.RODAS[i].el][4],ok?.6:.3);}
    for(let k=0;k<6;k++)elipse(g,C.x,C.y-8-k,11-k*.8,5.5-k*.4,css(BRONZE[k===5?5:1+(k>>1)]));
    if(N.feito){const u=w.time-N.feitoAt;if(u<2.4){Mec.ondas(g,C.x,C.y-4,u,1.9,RD*.95,3,{pal:'ouro',larg:26});}Mec.brilhos(g,C.x,C.y-4,t,4,150,50,{pal:'ouro'});glow(g,C.x,C.y,120,'#ffcf78',.16+.03*Math.sin(t*2));}
  }

  /* ---------- Velas das horas ---------- */
  const vela=peca('rvela',28,34,14,26,(z,x,y,v)=>{const n=+v,H=5+F(h(n,3)*7);elipse(z,x,y,8,4,css(BRONZE[0]));elipse(z,x,y-1,7,3.4,css(BRONZE[3]));elipse(z,x,y-2,5,2.4,css(BRONZE[1]));for(let v=0;v<H;v++)for(let u=-3;u<=3;u++)dot(z,x+u,y-3-v,css(CERA[clamp(F(3.2-u*.5-(H-v)*.05),0,4)]));for(let i=0;i<4;i++)dot(z,x-3+i*2,y-3-F(h(n,i)*3),css(CERA[4]),1,2);dot(z,x,y-4-H,css(FUNDO[0]),1,2);});
  D.hallLabVelaHora=(g,q,p,t)=>{const N=lab(),acesa=p.acesa||N?.feito&&p.hora<N.badaladas;vela(g,q,String(p.hora));const H=5+F(h(p.hora,3)*7);if(!acesa)return;const y=R(q.y)-4-H;Neve.chama(g,R(q.x),y,t+p.hora,.45);glow(g,q.x,y-4,30,'#ffb45c',.36+.05*Math.sin(t*7+p.hora));glow(g,q.x,y-4,11,'#ffe8b0',.45);};

  /* ---------- Relógios de pé, sucata e casinhas ---------- */
  const pendulo=peca('rpendulo',64,130,32,112,(z,x,y,v)=>{const s=+v+4,hora=sala()?.hora||0;elipse(z,x,y+4,26,12,'rgba(4,5,8,.5)');cubo(z,x,y,14,9,12,NOGAL,ripa(6,s));
    cubo(z,x,y-12,11,7,50,NOGAL,(f,u,k)=>f===0?(u>3&&u<19&&k>4&&k<46?(u<5||u>17||k<6||k>44?1.4:-3):(smooth(u*3,k*.5,6,s)-.5)*1.6):(smooth(u*3,k*.5,6,s)-.5)*1.4);
    cubo(z,x,y-62,14,9,27,NOGAL,(f,u,k)=>k<2||k>24?1.2:(smooth(u*2,k,6,s)-.5)*1.2);for(let j=0;j<8;j++)for(let i=-14+j*2;i<=14-j*2;i++)dot(z,x+i-7,y-89-j+R((i+7)/2),css(tom(NOGAL,4-j*.25)),1,2);
    for(let v=-11;v<=11;v++)for(let m=-11;m<=11;m++){const c=mostrador(m,v,11,hora);if(c)dot(z,x+m-7,y-73-v+R((m+7)/2)-1,css(c));}});
  D.hallLabPendulo=(g,q,p,t)=>{pendulo(g,q,String(p.v));const N=lab(),a=N?.feito?Math.sin((mundo().time-N.feitoAt)*3.2)*.34:.12,x=R(q.x)-7,y=R(q.y)-54;for(let k=0;k<27;k++){const X=x+Math.sin(a)*k;dot(g,X,y+k+Math.sin(a)*k/2,css(BRONZE[3]));}const X=x+Math.sin(a)*27,Y=y+27+Math.sin(a)*13;elipse(g,X,Y,4,4,css(BRONZE[1]));elipse(g,X,Y,3,3,css(BRONZE[4]));dot(g,X-2,Y-2,css(BRONZE[5]),2);};
  const sucata=peca('rsucata',64,54,32,38,(z,x,y,v)=>{elipse(z,x,y+3,24,10,'rgba(4,5,8,.5)');const eng=(a,b,r,p,n)=>{for(let j=-r;j<=r;j++)for(let i=-r*1.6;i<=r*1.6;i++){const d=Math.hypot(i/1.6,j),k=(Math.atan2(j,i/1.6)/TAU*n+n)%1;if(d>(k>.5?r:r-1.7)||d<r*.24)continue;dot(z,x+a+i,y+b+j+2,css(p[0]));dot(z,x+a+i,y+b+j,css(d>r*.36&&d<r*.62&&k>.25?p[0]:tom(p,3-(i/1.6+j)/r*1.2)));}};
    if(v==='2'){for(const s of[-1,1]){for(let j=0;j<15;j++){const w=2+9*Math.sqrt(j/15);for(let i=-R(w);i<=w;i++){const areia=s<0?j>9:j>5;dot(z,x+i,y-17-s*j*-1*-1+ (s<0?0:0),css(Math.abs(i)>w-1?GELO[3]:areia?tom(BRONZE,3.6-i*.1):GRAFITE[2]));}}}torno(z,x,y,4,()=>14,NOGAL,{s:3});torno(z,x,y-33,4,()=>14,NOGAL,{s:4});for(const s of[-1,1])for(let k=0;k<32;k++)dot(z,x+s*13,y-3-k,css(NOGAL[s<0?4:2]),2,1);return;}
    eng(-9,-3,8,FERRUGEM,10);eng(9,-1,7,BRONZE,9);if(v==='0'){eng(1,-10,8,BRONZE,11);for(let i=0;i<34;i++)dot(z,x+6+Math.cos(i*.7)*(3+i*.1),y-14-i*.45,css(FERRO[i%4?3:5]),2,1);}else{for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){const c=mostrador(i,-j,13,sala()?.hora||0);if(c)dot(z,x-1+i,y-12+j*.8+i*.3,css(c));}}});D.hallLabSucata=(g,q,p)=>sucata(g,q,String(p.v));
  // Casinha de cuco: telhado de duas águas, folhas entalhadas e a portinhola em cima do mostrador. est: fechada, aberta ou quebrada.
  const LC=62,HC=78;
  function casinha(est,lado){return folha('casa'+est+lado+(sala()?.hora||0),z=>{const c=tela(LC,HC),f=c.getContext('2d'),m=LC/2;for(let y=0;y<HC;y++)for(let x=0;x<LC;x++){const a=x-m+.5,b=Math.abs(a),telha=y-(b*.78+2);if(telha<0||b>29)continue;if(telha<6){px(f,x,y,telha<1?NOGAL[5]:telha>5?NOGAL[0]:tom(COR2,2.4-a*.03+((b+telha)%7<1?-1.4:0)));continue;}if(b>21||y>70)continue;let k=tom(NOGAL,2.7-a*.03+(smooth(x*.5,y*3,6,2)-.5)*1.6);if(b>19)k=NOGAL[a<0?4:1];if(y>67)k=NOGAL[y>69?0:4];
        const pv=Math.hypot(a,Math.max(0,24-y));if(b<9&&y<37&&pv<9.4){k=pv>8||b>7.6||y>35?BRONZE[3]:est==='fechada'?(b<.7?NOGAL[0]:tom(FERRUGEM,2.4+(y%5<1?-1:0)-(a<0?0:.6))):FUNDO[0];}
        const d=mostrador(a,53-y,13,sala()?.hora||0);if(d)k=d;px(f,x,y,k);}
      for(const s of[-1,1])for(let i=0;i<11;i++){const X=m+s*(23-i*.4),Y=30+i*3.4;for(let j=-3;j<=3;j++)px(f,R(X+s*j*.6),R(Y-Math.abs(j)),j<0?[74,92,62]:[46,64,50]);}
      if(est!=='fechada')for(const s of[-1,1])for(let y=18;y<36;y++)for(let i=0;i<4;i++)px(f,R(m+s*(10+i))-1,y+(est==='quebrada'&&s>0?5+i:i>>1),FERRUGEM[i?3:4]);if(est==='quebrada')for(let i=0;i<22;i++)px(f,R(m+Math.sin(i*1.4)*3),30+i,FERRO[i%3?4:5]);
      for(let i=0;i<LC;i++)z.drawImage(c,i,0,1,HC,i,16+(lado==='n'?1:-1)*F((i-m)/2),1,HC);},LC,HC+34);}
  D.hallLabCasinha=(g,q,p,t)=>{const w=mundo(),lado=A.CASINHAS[p.i].lado,e=w?.enemies.find(e=>e.type==='cuco'&&e.casa===p.i),morto=!e||e.dying>=0,abre=e&&e.state==='abre',est=morto?'quebrada':e.state==='dentro'?'fechada':'aberta',tr=abre?R(Math.sin(t*50)):0,x=R(q.x)-(LC>>1)+tr,y=R(q.y)-40-HC-16;
    g.globalAlpha=.42;g.fillStyle='#04060a';g.fillRect(x+12,y+34,44,62);g.globalAlpha=1;
    const balanca=lab()?.feito||!morto?Math.sin(t*(abre?9:2.2)+p.i)*(abre?.2:.08):0;for(const [s,L]of[[-1,30],[1,38]]){const X=x+31+s*8,Y=y+88+(lado==='n'?s*4:-s*4);for(let k=0;k<L;k+=2)dot(g,X+balanca*k,Y+k,css(BRONZE[k%4?2:4]));for(let j=0;j<13;j++){const l=1+3.4*Math.sin((j+1)/14*Math.PI);for(let i=-R(l);i<=l;i++)dot(g,X+balanca*L+i,Y+L+j,css(tom(FERRUGEM,3-i*.5+((i+j)%3?0:-1.4))));}}
    g.drawImage(casinha(est,lado),x,y);if(!morto&&est==='fechada')glow(g,x+31,y+42,12,'#c88850',.16);};

  /* ---------- Cuco Sem Hora ---------- */
  // Pássaro de madeira pintada: bico comprido, um olho de botão, chave de corda nas costas e uma mola no lugar das pernas.
  const corpo=peca('cucocorpo',64,56,32,40,(z,x,y)=>{
    for(let j=0;j<11;j++)for(let i=-3;i<=3;i++)dot(z,x-15-j+R(i*.3),y-12+i+R(j*.55),css(Math.abs(i)>2?COR1[0]:COR1[i<0?4:2])); // cauda
    for(let j=-9;j<=9;j++){const l=13*Math.sqrt(Math.max(0,1-(j/9.4)**2));for(let i=-R(l);i<=l;i++){const b=j>1+i*.15;dot(z,x-2+i,y-13+j,css(Math.abs(i)>l-1.2||j>8?COR1[0]:b?tom(COR2,4.1-j*.24-i*.05+((i+j*2)%5?0:-1)):tom(COR1,3.2-j*.2-i*.04+(smooth(i+20,j*3+30,5,2)-.5)*1.4)));}}
    for(let j=-8;j<=8;j++){const l=8.4*Math.sqrt(Math.max(0,1-(j/8.4)**2));for(let i=-R(l);i<=l;i++)dot(z,x+9+i,y-23+j,css(Math.abs(i)>l-1.1?COR1[0]:tom(COR1,3.7-i*.08-j*.22+(j<-5?.8:0))));}
    for(let i=0;i<14;i++){const l=3.3*(1-i/14);for(let j=-R(l);j<=l;j++)dot(z,x+16+i,y-21+j+R(i*.1),css(j>l-1?BRONZE[1]:j<0?BRONZE[5]:BRONZE[3]));}for(let i=0;i<12;i++)dot(z,x+16+i,y-21+R(i*.1),css(BRONZE[0]));
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const d=Math.hypot(i,j);if(d<3.6)dot(z,x+11+i,y-25+j,css(d>2.6?BRONZE[4]:d>1?FUNDO[0]:MARFIM[5]));}dot(z,x+12,y-26,'#fff4d0');
    for(let i=0;i<3;i++)for(let k=0;k<6;k++)dot(z,x+3-i*3-k*.6,y-30-k+i,css(COR2[k>3?4:3]),2,1);dot(z,x+3,y-15,css(FUNDO[1]),1,5);dot(z,x+4,y-19,css(COR1[0]),6,1); // crista e a junta do pescoço
  });
  function cuco(g,x,y,e,t,esc=1){
    const st=e.state,d=M.worldToScreen(e.dir||{x:1,y:0}),s=d.x<0?-1:1,voa=st==='voa'||st==='volta',chao=st==='pousa'||st==='stagger',lev=st==='volta';g.save();g.translate(R(x),R(y));g.scale(s*esc,esc);
    const inc=voa&&!lev?clamp(d.y/(Math.abs(d.x)+.01),-.7,.7)*.6:chao?.34+Math.sin(t*16)*.04*(e.t>1.2?2:0):0,bate=voa?Math.sin(t*(lev?17:30)):chao?Math.sin(t*22)*.25*(Math.sin(t*3)>.2?1:0):0,mola=st==='espia'?0:chao?6:voa?14:8;
    for(let i=0;i<mola*2.4;i++)dot(g,-4+Math.sin(i*1.1)*4-(voa?i*.25:0),-5+i*.42*(chao?.6:1),css(FERRO[Math.cos(i*1.1)>0?5:2]),2,1);
    g.rotate(inc);const chave=()=>{const a=t*(voa?16:chao?2.4:5),w=Math.cos(a)*6;dot(g,-9,-26,css(BRONZE[1]),2,7);for(const m of[-1,1])for(let j=-3;j<=3;j++)for(let i=0;i<=Math.abs(w);i++)if(Math.hypot((i-3)/3.4,j/3.4)<1&&Math.hypot((i-3)/1.4,j/1.4)>1)dot(g,-8+m*i*Math.sign(w||1),-29+j,css(BRONZE[w*m>0?5:3]));dot(g,-9,-30,css(BRONZE[4]),2,3);};
    const asa=(dz,p,c)=>{const A0=bate*1.15+(chao?-.5:voa?.1:-.75);for(let k=0;k<21;k++){const l=5.2*Math.sin((k+3)/25*Math.PI)+1.4,X=-3-Math.cos(A0)*k*.72-k*.3,Y=-15-Math.sin(A0)*k*(dz?.9:1)+dz;for(let j=0;j<l;j++)dot(g,X+j*.3,Y+j,css(j>l-1.4?p[0]:k%6<1?p[1]:tom(p,c-j*.3+(j<1?1:0))),2,1);}};
    asa(-3,COR1,1.8);corpo(g,{x:0,y:0});chave();asa(0,COR2,4.2);g.restore();
  }
  Art.register('cuco',{rosto:g=>{g.save();g.beginPath();g.rect(0,0,24,24);g.clip();cuco(g,4,36,{state:'espia',dir:{x:1,y:-.9},t:0},.2);g.restore();},head:[0,-30],draw(g,e,q,w,reduced){
    const t=reduced?0:w.time,x=R(q.x),y=R(q.y),k=e.dying>=0?clamp(e.dying/.6):0,Z=e.lift||0;if(!k&&(e.state==='dentro'||e.state==='abre'))return;
    elipse(g,x,y+1,14+Z*.12,5+Z*.05,'rgba(4,5,8,.45)');if(k){Mec.em(g,'estilhaco0',k,x-6,y+Z-4,{pal:'bronze'});Mec.em(g,'estilhaco1',k*1.1,x+9,y+Z-2,{pal:'sangue'});Mec.em(g,'vapor1',k,x,y+Z,{pal:'fumo',alpha:.7});if(k<.25)cuco(g,x,y+Z,e,t);return;}
    if(e.state==='voa'&&e.voando){const m=M.worldToScreen(e.dir),l=Math.hypot(m.x,m.y)||1;for(let i=1;i<8;i++){g.globalAlpha=.34*(1-i/8);dot(g,x-m.x/l*i*9-7,y+Z-14-m.y/l*i*9+(h(i,F(t*20))-.5)*10,i%2?css(COR1[4]):css(BRONZE[5]),14-i,1);}g.globalAlpha=1;}
    cuco(g,x,y+Z,e,t);if(e.frio>0){Mec.brilhos(g,x,y+Z-4,t,2,30,26);Mec.vapor(g,x,y+Z+2,t,1,10,.4);}
    if(e.state==='pousa'&&e.areia)for(let i=0;i<8;i++)dot(g,x-14+h(i)*26,y-18+h(i,2)*14,css(PEDRA[3+i%2]),3,2);if(w.time-(e.hitAt??-9)<.07)glow(g,x,y+Z-16,28,'#ffffff',.5);}});

  /* ---------- Vida ---------- */
  // Enquanto o relógio está parado, a poeira não cai.
  function live(g,w,o,view,t){const N=w.room.lab,u0=N.feito?w.time-N.feitoAt:0;
    for(const e of w.enemies)if(e.type==='cuco'&&e.dying<0&&e.state==='abre'){const c=A.CASINHAS[e.casa],q=P(o,c.x,c.y),k=ease(clamp(e.t/.3)),s=M.worldToScreen(e.dir).x<0?-1:1;glow(g,q.x,q.y-92,40,'#ffb060',.6*k);cuco(g,q.x+s*9*k,q.y-78-k*2,{state:'espia',dir:e.dir,t:e.t},t,.92);if(k>=1&&F(t*14)&1)dot(g,q.x+s*24,q.y-104,'#fff0c0',4,2);} // o aviso se vê mesmo no escuro
for(let i=0;i<70;i++){const u=(h(i)+u0*(.05+.05*h(i,2)))%1,q=P(o,60+h(i,3)*720,90+h(i,4)*490,112-u*108);if(q.x<-9||q.y<-9||q.x>view.w+9||q.y>view.h+9)continue;g.globalAlpha=(N.feito?Math.sin(u*Math.PI):1)*(.3+.3*h(i,6));dot(g,q.x+(N.feito?Math.sin(t*.7+i)*6*clamp(u0/2):0),q.y,css(i%4?MARFIM[4]:BRONZE[5]),1);}g.globalAlpha=1;}
  Lab.registra('relogio',{pal:GRAFITE,alto:122,vao:92,tone,floor,muro,floorLive,live});
  root.AuroraLabClockArt={cuco};
})(window);

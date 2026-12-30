/* Arte do Poço do Elevador e do Veio Adormecido (shaft-room.js). No poço nada sobe de verdade: as paredes, as lajes e os tetos de gelo é que
 * descem pela plataforma. Cada parede é uma tira que se repete, já inclinada, recortada por uma máscara; são duas telas pequenas por quadro. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraShaftRooms,Px=root.AuroraPixels,M=root.AuroraRoomModel,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit,{smooth}=Px;
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];}),css=c=>'rgb('+c+')';
  const ROCHA=ramp('0a0d1a 141a2e 212a44 34405e 4e5e7c 7482a0'),FERRO=ramp('0e0f1c 1f2236 363c56 565f7c 8890aa c4cce0'),TABUA=ramp('130f18 2a2028 443138 5e4644 7a5e52 987a64'),FUNDO=ramp('02030a 050713 0a0e1f 121a34'),VEIA=ramp('0b1a30 14385c 1f6a94 45aacc 9ae4f0 effcff'),GELO=ramp('16284a 254a74 3a769e 68a8c8 a8d8e8 eafaff');
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),mundo=()=>root.auroraDungeon?.world,tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const D=Hall.DRAW,C=S.DISCO,ALTO=168,LADO=13;

  /* ---------- Plataforma ---------- */
  const PONTOS=Object.values(S.FOGOS);
  function piso(x,y,e){
    const dx=x-C.x,dy=y-C.y,d=Math.hypot(dx,dy);if(d>C.r)return null;const an=(Math.atan2(dy,dx)+TAU)/TAU;
    if(d>C.r-13){const p=(an*32)%1;if(d>C.r-1.6)return FERRO[5];if(d<C.r-11.4)return FERRO[0];if(p<.045)return FERRO[0];if(Math.abs(p-.5)<.05&&Math.abs(d-C.r+7)<2.2)return FERRO[d>C.r-7?1:5];return FERRO[clamp(F(2.4+e*.7+(smooth(x,y,13,4)-.5)*2),1,4)];}
    for(const [a,b]of PONTOS){const q=Math.hypot(x-a,y-b);if(q<25){if(q>23.6)return FERRO[0];if(q>21.8)return FERRO[4];const r=(Math.atan2(y-b,x-a)+TAU)/TAU*8%1;return q>18&&Math.abs(r-.5)<.09?FERRO[5]:FERRO[clamp(F(1.6+e*.7+smooth(x,y,9,8)),1,3)];}}
    if(Math.abs(d-70)<5){if(Math.abs(d-70)>4)return FERRO[0];return FERRO[clamp(F(2.6+e*.8+(smooth(x,y,9,2)-.5)),1,4)];}
    const s=(an*8)%1,raio=Math.min(s,1-s)/8*TAU*d;if(raio<4.6&&d>14){if(raio>3.6)return FERRO[0];return FERRO[d%34<2?5:raio<1?3:2];} // oito braços de ferro
    const k=F((dy+300)/15),v=((dy+300)%15),n=smooth(x*.35+k*41,y*3,9,k),cor=2.1+h(k,F((x+k*53)/88))*1.5+(n-.5)*1.7+e*.5,emenda=((x+k*53)%88+88)%88;
    if(v<1.1||emenda<1.2)return TABUA[0];if(v<2.2)return TABUA[4];if((emenda<5&&emenda>3||emenda>84)&&Math.abs(v-7.5)<1.2)return FERRO[4];
    const neve=smooth(x,y,26,31)+clamp((d-120)/200);if(neve>.93&&e>.3)return GELO[neve>1?4:3];return TABUA[clamp(F(cor),1,5)];
  }
  function tone(x,y,e){
    const c=piso(x,y,e);if(c)return c;
    for(let z=1;z<=LADO;z++)if(Math.hypot(x-1.5*z-C.x,y-1.5*z-C.y)<=C.r){const u=(x-y)*2/3,n=smooth(u,z*2,8,6);return z<3?FERRO[3]:z===7?FERRO[4]:z>LADO-2?FERRO[0]:FERRO[clamp(F((u<0?2.6:1.7)+n-z/16+(F(u/11)%2?.4:0)),0,3)];}
    const d=Math.hypot(x-C.x,y-C.y)-C.r;return FUNDO[clamp(F(2.6-d/46+smooth(x,y,30,3)+e*.5),0,3)];
  }

  /* ---------- Paredes que correm ---------- */
  const T=240,tiras=new Map();
  function rocha(u,v,s){ // a pedra do poço, com anéis de viga, veios de gelo e gente presa
    const y=v%T;if(y<15){if(y<1||y>13)return TABUA[0];if(u%74<8)return u%74<1||u%74>6?FERRO[0]:FERRO[y%6<1?1:y>10?4:3];return TABUA[clamp(F(1.6+(y>11?1.6:0)+smooth(u,y*4,11,s)*2-(y<4?1:0)),1,4)];}
    const c=root.AuroraSnowbound.parede(u+(y*.22),y%58+4,s+F(v/T)),n=smooth(u,y*.14,13,s+8);let t=(c[0]+c[1])/82-(y<21?1:0);if(n>.74)return GELO[clamp(F((n-.74)*13+(h(u>>1,y>>2,s)-.3)),0,3)];
    const A=[[58,128,0],[176,86,1],[290,150,2],[402,104,0]];for(const [a,b,k]of A){const x=(u-a)/17,q=(y-b)/25,d=Math.hypot(x,q)+(h(F(u/3),F(y/4),s)-.5)*.15;if(d>1.14)continue;if(d>1.03)return ROCHA[0];if(d>.9)return GELO[x<0?4:2];
      const gente=Math.hypot(x+(k-1)*.1,(q-.36)*1.35)<.21||Math.abs(x+(k-1)*.1)<.3-.12*q&&q<.18&&q>-.78;return gente?ROCHA[0]:Math.abs(x+q*.5+.5)<.07?GELO[4]:GELO[d>.6?1:0];}
    return ROCHA[clamp(F(t),0,4)];
  }
  function tira(lado,len){
    let q=tiras.get(lado);if(q)return q;const A=ALTO+F(len/2)+1,c=tela(len,A+T),g=c.getContext('2d'),im=g.createImageData(len,A+T),k=lado==='n'?4:11,cel=[];
    for(let u=0;u<len;u++){const col=[];for(let v=0;v<T;v++)col.push(rocha(u,v,k));cel.push(col);}
    for(let i=0;i<len;i++){const u=lado==='n'?i:len-1-i;for(let j=0;j<A+T;j++){const y=((F(u/2)-j)%T+T*4)%T,t=cel[u][y],n=(j*len+i)*4;im.data[n]=t[0];im.data[n+1]=t[1];im.data[n+2]=t[2];im.data[n+3]=255;}}
    g.putImageData(im,0,0);
    const m=tela(len,A),z=m.getContext('2d'),w=z.createImageData(len,A);for(let i=0;i<len;i++){const u=lado==='n'?i:len-1-i;for(let j=0;j<A;j++){const v=ALTO+F(u/2)-j;if(v<=0)continue;const n=(j*len+i)*4,b=clamp((ALTO-8-v)/70),luz=v<34?v/34*.45+.55:1;w.data[n+3]=b*b*(3-2*b)*4.99>h(i&3,j&3,1)*4+.5||b>.98?255:0;const e=1-luz;w.data[n]=w.data[n+1]=w.data[n+2]=F(e*255);}}
    z.putImageData(w,0,0);
    let porta=null;if(lado==='n'){const b=Px.buffer(len,90);root.AuroraMine.boca(b,R((S.SALAS.poco.doorAt.n-40)*2/3));const f=b.done();porta=tela(len,90+F(len/2));const pg=porta.getContext('2d');for(let u=0;u<len;u++)pg.drawImage(f,u,0,1,90,u,F(u/2),1,90);}
    q={c,m,porta,len,A,o:tela(len,A)};tiras.set(lado,q);return q;
  }
  function parede(g,lado,x,y,desce,falta){
    const B=M.B,len=R((lado==='n'?B.x1-B.x0:B.y1-B.y0)*2/3),q=tira(lado,len),z=q.o.getContext('2d'),s=((-desce%T)+T)%T;
    z.globalCompositeOperation='copy';z.drawImage(q.c,0,F(s),len,q.A,0,0,len,q.A);z.globalCompositeOperation='source-over';
    if(q.porta&&falta<ALTO)z.drawImage(q.porta,0,ALTO-90-F(falta));
    z.globalCompositeOperation='destination-in';z.drawImage(q.m,0,0);z.globalCompositeOperation='source-over';
    g.drawImage(q.o,lado==='n'?x:x-len,y-ALTO);
  }

  /* ---------- Lajes de baixo e de cima ---------- */
  const lajes=new Map();
  function lajeTela(qual){
    let L=lajes.get(qual);if(L)return L;const B=M.B,[x0,y0,x1,y1]=qual==='baixo'?[S.BAIXO[0],S.BAIXO[1],S.BAIXO[2],B.y1]:[S.ALTO[0],B.y0,S.ALTO[2],S.ALTO[3]],O={x:0,y:0},p=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([a,b])=>P(O,a,b)),X=F(Math.min(...p.map(q=>q.x)))-2,Y=F(Math.min(...p.map(q=>q.y)))-2,W=R(Math.max(...p.map(q=>q.x))-X)+3,H=R(Math.max(...p.map(q=>q.y))-Y)+22;
    const c=tela(W,H),g=c.getContext('2d'),den=(x,y)=>x>x0+2*smooth(y,x*.2,9,2)&&x<x1-2*smooth(y,x*.2,9,3)&&y>y0+(qual==='baixo'?4*smooth(x,y*.2,11,4):0)&&y<y1-(qual==='alto'?4*smooth(x,y*.2,11,5):0)&&Math.hypot(x-C.x,y-C.y)>C.r+1;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const sx=i+X+.5,sy=j+Y+.5,wx=(sx+2*sy)*.75,wy=(2*sy-sx)*.75;
      if(den(wx,wy)){const q=root.AuroraSnowbound.laje(wx+wy*.2,wy-wx*.2,21,14),e=((i&1)*2+(j&1)*3)%4/4,b=!den(wx-2.2,wy)||!den(wx,wy-2.2);dot(g,i,j,css(b?ROCHA[5]:q.m<1.3?ROCHA[0]:ROCHA[clamp(F(1.9+q.q*1.4+e*.7),1,4)]));continue;}
      for(let z=1;z<18;z++){if(den((sx+2*(sy-z))*.75,(2*(sy-z)-sx)*.75)){dot(g,i,j,css(ROCHA[clamp(F(3-z/6+smooth(sx,z*2,7,3)),0,3)]));break;}}}
    L={c,X,Y};lajes.set(qual,L);return L;
  }
  function laje(g,o,qual,z,a){if(a<=.02)return;const L=lajeTela(qual);g.globalAlpha=clamp(a);g.drawImage(L.c,R(L.X+o.x),R(L.Y+o.y+z));g.globalAlpha=1;}

  /* ---------- Tetos ---------- */
  const EX=C.r*Math.SQRT2*2/3,EY=EX/2,TW=R(EX*2)+8,TH=R(EY*2)+8;let sombra=null,placa=null,junto=null;
  const elipse=(g,x,y,rx,ry)=>{for(let j=-F(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2),1);}};
  function telas(){
    if(placa)return;sombra=tela(TW,TH);junto=tela(TW,TH+22);placa=tela(TW,TH+22);let g=sombra.getContext('2d');g.fillStyle='#02040c';elipse(g,TW/2,TH/2,EX,EY);
    g=placa.getContext('2d');for(let j=0;j<TH+22;j++)for(let i=0;i<TW;i++){const sx=i-TW/2+.5,sy=j-TH/2+.5,X=(sx+2*sy)*.75,Y=(2*sy-sx)*.75,d=Math.hypot(X,Y),r=C.r-5*smooth(Math.atan2(Y,X)*30+200,4,9,3);
      if(d<r){const n=smooth(X+400,Y+400,34,6),f=Math.abs(Math.sin(X*.05+Math.sin(Y*.04)*2)+Math.sin(Y*.06-X*.02)*.9),e=((i&1)*2+(j&1)*3)%4/4;dot(g,i,j,css(d>r-3?GELO[5]:f<.04?GELO[5]:GELO[clamp(F(1.2+n*2+e*.6+(f<.1?.7:0)),1,4)]));}
      else for(let z=1;z<16;z++){const a=(sx+2*(sy-z))*.75,b=(2*(sy-z)-sx)*.75;if(Math.hypot(a,b)<r){dot(g,i,j,css(GELO[clamp(F(3.4-z/5+smooth(sx+300,z*3,6,4)),0,4)]));break;}}}
  }
  function fura(g,k,falta,dy=0){g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(const [x,y,r]of S.furos(k,falta)){const dx=x-C.x,dz=y-C.y;elipse(g,TW/2+(dx-dz)*2/3,TH/2+(dx+dz)/3+dy,r*.943,r*.471);}g.globalCompositeOperation='source-over';}
  function proximo(N){if(N.feito)return null;const k=F(N.alt)+1,falta=k-N.alt;return k<=S.TETOS.length?{k,falta}:null;}
  function sombraDoTeto(g,o,N,t){
    const q=proximo(N);if(!q||q.falta>.92)return;telas();const a=clamp((.92-q.falta)/.5),c=P(o,C.x,C.y),z=junto.getContext('2d');z.globalCompositeOperation='copy';z.drawImage(sombra,0,0);z.globalCompositeOperation='source-over';fura(z,q.k,q.falta);
    g.globalAlpha=.2+.44*a;g.globalAlpha*=clamp((.92-q.falta)/.12);g.drawImage(junto,R(c.x-TW/2),R(c.y-TH/2));g.globalAlpha=1;
    const perto=q.falta<.25?.5+.5*Math.sin(t*(12+30*(.25-q.falta))):0;
    // Pelo furo entra a claridade do alto: um poço de luz no chão e a coluna que desce até ele.
    for(const [x,y,r]of S.furos(q.k,q.falta)){const p=P(o,x,y),f=clamp((.92-q.falta)/.12),z=q.falta*S.NIVEL;g.globalCompositeOperation='lighter';g.fillStyle='rgba(120,176,214,'+(.1+.2*a+.1*perto)*f+')';elipse(g,p.x,p.y,r*.92,r*.46);g.fillStyle='rgba(150,200,230,'+(.06+.12*a)*f+')';elipse(g,p.x,p.y,r*.66,r*.33);g.fillStyle='rgba(120,176,214,'+(.035+.05*a)*f+')';for(let j=0;j<z;j+=2)g.fillRect(R(p.x-r*.9),R(p.y-j),R(r*1.8),2);g.globalCompositeOperation='source-over';const n=30;g.globalAlpha=(.25+.5*a+.25*perto)*clamp((.92-q.falta)/.12);for(let i=0;i<n;i++){const u=i/n*TAU,p=P(o,x+Math.cos(u)*r,y+Math.sin(u)*r);dot(g,p.x,p.y,i%3?'#a8d8e8':'#eafaff',2,1);}g.globalAlpha=1;glow(g,p.x,p.y,r*1.15,'#c8ecff',.12+.2*a);}
  }
  function teto(g,o,N,t){
    const q=proximo(N);if(!q||q.falta>.86)return;telas();const y=-(q.falta*S.NIVEL+2),a=clamp((.86-q.falta)/.3)*(.16+.22*clamp(1-q.falta*3)),c=P(o,C.x,C.y),z=junto.getContext('2d');
    z.globalCompositeOperation='copy';z.drawImage(placa,0,0);z.globalCompositeOperation='source-over';fura(z,q.k,q.falta);g.globalAlpha=a;g.drawImage(junto,R(c.x-TW/2),R(c.y-TH/2+y));
    g.globalAlpha=clamp(a*2.4);for(let i=0;i<96;i++){const u=i/96*TAU,x=c.x+Math.cos(u)*EX,yy=c.y+y+Math.sin(u)*EY;if(i%4)dot(g,x,yy,'#a8d8e8',2,1);}g.globalAlpha=1;
    if(q.falta<.3)for(let i=0;i<16;i++){const k=(t*1.5+h(i))%1,r=C.r*Math.sqrt(h(i,2))*.96,u=h(i,3)*TAU,p=P(o,C.x+Math.cos(u)*r,C.y+Math.sin(u)*r);dot(g,p.x,p.y+y*(1-k),k<.7?'#a8d8e8':'#68a8c8',1,2+R(3*k));} // farelo antes do choque
  }
  function choque(g,o,N,time){
    const c=N.choque,v=c?time-c.at:9;if(v<0||v>1.1)return;
    if(v<.12){const q=P(o,C.x,C.y);glow(g,q.x,q.y,190,'#dff6ff',.5*(1-v/.12));}
    for(let i=0;i<150;i++){const r=C.r*Math.sqrt(h(i,2)),u=h(i,3)*TAU,x=C.x+Math.cos(u)*r,y=C.y+Math.sin(u)*r;if(c.furos.some(([a,b,s])=>Math.hypot(x-a,y-b)<s))continue;const l=.5+.6*h(i,5),k=v/l;if(k>=1)continue;
      const p=P(o,x+Math.cos(u)*v*70*h(i,6),y+Math.sin(u)*v*70*h(i,6)),z=Math.sin(Math.min(1,k*1.15)*Math.PI)*(10+26*h(i,7)),s=1+F(5*h(i,8)*(1-k*.6));g.globalAlpha=clamp((1-k)*2);const X=p.x,Y=p.y-z,f=F(v*22+i)%4;
      dot(g,X-s/2,Y-s,css(GELO[3]),f<2?s:Math.max(1,s>>1),s);dot(g,X-s/2,Y-s,css(GELO[5]),1,Math.max(1,s-1));if(s>3)dot(g,X+s/2-1,Y-2,css(GELO[1]),1,2);}g.globalAlpha=1;
  }

  /* ---------- Quadro do poço ---------- */
  function poco(g,w,o,t,view){
    const N=w.room.neve,alt=N.alt||0,B=M.B,q=P(o,B.x0,B.y0),desce=alt*S.NIVEL,falta=(S.TOPO-alt)*S.NIVEL;
    parede(g,'w',R(q.x),R(q.y),desce,999);parede(g,'n',R(q.x),R(q.y),desce,falta);
    const c=P(o,C.x,C.y),L=P(o,B.x0,B.y1),Rr=P(o,B.x1,B.y0); // riscos de luz e pó que correm no vão
    for(let i=0;i<64;i++){const u=h(i,3),v=h(i,4),x=B.x0+u*(B.x1-B.x0),y=B.y0+v*(B.y1-B.y0),p=P(o,x,y),z=(((desce*(.5+.5*h(i,5))+h(i,6)*70+t*4)%70)+70)%70-35,Y=p.y+z;if(((p.x-c.x)/(EX+3))**2+((Y-c.y-5)/(EY+12))**2<1)continue;if(Math.abs(p.x-q.x)*.5>Y-q.y||(p.x-L.x)*.5<Y-L.y-1&&p.x<P(o,B.x1,B.y1).x||(Rr.x-p.x)*.5<Y-Rr.y-1&&p.x>=P(o,B.x1,B.y1).x)continue;
      const a=1-Math.abs(z)/35;g.globalAlpha=a*.7;dot(g,p.x,Y,i%5?'#34405e':'#68a8c8',1,N.anda?4:1);}g.globalAlpha=1;
    laje(g,o,'baixo',desce,1-alt*7);laje(g,o,'alto',-falta,1-(S.TOPO-alt)*2.4);
    sombraDoTeto(g,o,N,t);
    const f=root.AuroraShaftRules.aceso(w.room);if(f){const p=P(o,f.x,f.y);for(let i=0;i<10;i++){const k=(t*.6+i/10)%1,x=p.x+(c.x-p.x)*k,y=p.y-28+(c.y-44-p.y+28)*k-Math.sin(k*Math.PI)*16;g.globalAlpha=Math.sin(k*Math.PI);dot(g,x,y,i%2?'#ffb45c':'#ffe2a0',2,2);}g.globalAlpha=1;} // o calor vai para o guincho
  }
  D.hallCabo=(g,q,p,t)=>{ // guincho: tambor de ferro, roda dentada e a corrente que some no escuro
    const w=mundo(),N=w?.room.neve||{},gira=(N.alt||0)*26,quente=!!w&&!!root.AuroraShaftRules.aceso(w.room),x=R(q.x),y=R(q.y);
    g.fillStyle='rgba(2,4,12,.5)';elipse(g,x,y+2,24,11);
    for(let v=0;v<30;v++){const r=v<4?20:v>25?17:14,k=v<4?0:v>25?2:1;for(let u=-r;u<=r;u++){const s=Math.sqrt(1-(u/(r+1))**2),b=(u+r)/(2*r);dot(g,x+u,y-v+R(s*r*.42),css(FERRO[clamp(F(4.6-b*3.6+k*.5+(v===4||v===25?-2:0)),0,5)]),1);}}
    if(quente){glow(g,x,y-13,30,'#ff9a3c',.3+.08*Math.sin(t*7));for(let i=-1;i<2;i++){dot(g,x+i*8-2,y-10,'#2a100c',5,8);dot(g,x+i*8-1,y-9,i%2?'#ffb45c':'#ffd890',3,6);}}else for(let i=-1;i<2;i++)dot(g,x+i*8-2,y-10,'#0e0f1c',5,8);
    const yy=y-36;for(let v=5;v>=0;v--){g.fillStyle=css(FERRO[v>3?1:v?2:4]);elipse(g,x,yy+v,21,9);}g.fillStyle=css(FERRO[3]);elipse(g,x,yy,18,7);
    for(let i=0;i<14;i++){const a=i/14*TAU+gira,X=x+Math.cos(a)*22,Y=yy+Math.sin(a)*10;dot(g,X-2,Y-1,css(FERRO[Math.sin(a)>0?4:2]),4,3);dot(g,X-2,Y+2,css(FERRO[0]),4,2);}
    for(let i=0;i<4;i++){const a=i/4*TAU+gira;for(let r=5;r<17;r++)dot(g,x+Math.cos(a)*r,yy+Math.sin(a)*r*.42,css(FERRO[1]),2,1);}
    const corre=((N.alt||0)*S.NIVEL)%14;for(let v=0;v<210;v+=7){const V=v-corre%14+14,k=F(v/7)%2,Y=yy-4-V;if(V<0)continue;g.globalAlpha=clamp(1.5-V/140);if(k){dot(g,x-3,Y-7,css(FERRO[0]),7,9);dot(g,x-2,Y-6,css(FERRO[4]),5,7);dot(g,x-1,Y-4,css(FERRO[0]),3,3);dot(g,x-2,Y-6,css(FERRO[5]),1,5);}else{dot(g,x-1,Y-8,css(FERRO[0]),3,9);dot(g,x,Y-7,css(FERRO[3]),1,8);}}g.globalAlpha=1;
  };
  Object.assign(Hall.COVER,{hallCabo:[24,150],hallNo:[24,60]});

  /* ---------- Veio ---------- */
  const seg=(L,x,y)=>{let m=999,s=0,at=0;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],l=Math.hypot(c-a,d-b),u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/(l*l)),q=Math.hypot(x-a-u*(c-a),y-b-u*(d-b));if(q<m){m=q;at=s+u*l;}s+=l;}return[m,at];};
  function toneVeio(x,y,e,b){
    const X=x+(smooth(x,y,17,41)-.5)*26,Y=y+(smooth(x,y,17,42)-.5)*26;let m=seg(S.VEIO,X,Y)[0],g=7+3*smooth(x,y,24,5);for(const r of S.RAMOS){const [q,at]=seg(r,X,Y),l=3.8*(1-at/170);if(q<l+4&&q-l<m-g){m=q;g=l;}}
    for(const [a,c]of S.NOS){const d=Math.hypot(x-a,y-c);if(d<50){if(Math.abs(d-48)<1)return VEIA[2];if(Math.abs(d-43)<.8&&((Math.atan2(y-c,x-a)+TAU)*8)%1<.55)return VEIA[2];}}
    if(m<g){const k=1-m/g,f=smooth(x,y,6,9);return VEIA[clamp(F(.9+k*2.5+f*1.1+e*.5),1,5)];}if(m<g+2)return ROCHA[0];if(m<g+4)return ROCHA[4];return null;
  }
  // Quanto a montanha está de olhos abertos: 0 dormindo, 1 escutando.
  function vigia(N){if(N.sonha)return 0;return N.fase==='enche'?clamp(N.ft/.85)**2:N.fase==='ouve'?1:N.fase==='desperta'?.55:clamp(1-N.ft/.6)*(N.ciclo?1:0);}
  const pontos=[];(()=>{let s=0;for(let i=1;i<S.VEIO.length;i++){const [a,b]=S.VEIO[i-1],[c,d]=S.VEIO[i],l=Math.hypot(c-a,d-b);for(let u=0;u<l;u+=16)pontos.push([a+(c-a)*u/l,b+(d-b)*u/l,s+u]);s+=l;}})();
  function veio(g,w,o,t,view){
    const N=w.room.neve,k=vigia(N),des=N.fase==='desperta',cor=N.sonha?'#ffd890':des?'#d85c9c':'#7ce4f8';
    pontos.forEach(([x,y,s],i)=>{const q=P(o,x+Math.sin(i)*6,y+Math.cos(i*1.3)*5);if(q.x<-50||q.x>view.w+50)return;const sopro=.5+.5*Math.sin(s*.02-t*(N.sonha?1.2:.9)),a=N.sonha?.16+.16*sopro:des?.2+.16*Math.sin(t*11+i):.05+.07*sopro+.42*k;glow(g,q.x,q.y,26+16*k,cor,a);
      const v=(t*.5+h(i))%1;if(i%2===0){g.globalAlpha=(1-v)*(.25+.75*k);dot(g,q.x+(h(i,2)-.5)*22,q.y-v*(N.fase==='enche'?-14:16),cor,1+(k>.6&&v<.4?1:0));}});g.globalAlpha=1;
    if(N.pegou!==undefined&&w.time-N.pegou<.9){const v=(w.time-N.pegou)/.9;g.globalAlpha=1-v;for(let i=0;i<70;i++){const u=i/70*TAU,q=P(o,w.hero.x+Math.cos(u)*(20+v*210),w.hero.y+Math.sin(u)*(20+v*210));dot(g,q.x,q.y,i%3?'#d85c9c':'#ffd0e8',3,1);}g.globalAlpha=1;}
    S.NOS.forEach(([x,y],n)=>{if(!N.acesos?.[n]&&k>.5&&Math.hypot(w.hero.x-x,w.hero.y-y)<root.AuroraShaftRules.PERTO){const u=N.fase==='ouve'?clamp(N.ft/1.6):0,m=F(60*u);for(let i=0;i<m;i++){const a=-Math.PI/2+i/60*TAU,q=P(o,x+Math.cos(a)*48,y+Math.sin(a)*48);dot(g,q.x-1,q.y-1,'#ffe6b0',3,2);}}});
  }
  D.hallNo=(g,q,p,t)=>{ // broto de cristal: fechado enquanto ninguém fica quieto por ele, dourado depois
    const N=mundo()?.room.neve||{},on=N.acesos?.[p.n],k=vigia(N),a=.5+.5*Math.sin(t*1.4+p.n*2);root.AuroraMine.put(g,'cristais',0,q.x+2,q.y+1);
    glow(g,q.x,q.y-24,46,on?'#ffd890':'#7ce4f8',on?.45+.1*a:.14+.06*a+.4*k);if(on){glow(g,q.x,q.y-26,20,'#fff2c8',.4);for(let i=0;i<6;i++){const v=(t*.4+i/6)%1;g.globalAlpha=1-v;dot(g,q.x+Math.sin(v*5+i*2)*12,q.y-14-v*44,i%2?'#ffd890':'#fff2c8',v<.5?2:1);}g.globalAlpha=1;}
    if(k>.2&&!on){g.globalAlpha=k;for(let i=0;i<9;i++){const u=i/9*TAU+t*.6;dot(g,q.x+Math.cos(u)*17,q.y-24+Math.sin(u)*13,'#effcff',1+(i%3?0:1));}g.globalAlpha=1;} // a pedra abre os olhos
  };

  const eu=N=>N.poco||N.nos;
  function floorLive(g,w,o,t,view){const N=w.room.neve;if(N.poco)poco(g,w,o,t,view);if(N.nos)veio(g,w,o,t,view);}
  function live(g,w,o,view,t){const N=w.room.neve;if(N.poco){teto(g,o,N,t);choque(g,o,N,w.time);}}
  root.AuroraShaftArt={tone:(N,x,y,e,b)=>N.poco?tone(x,y,e):N.nos?toneVeio(x,y,e,b):null,floorLive,live,vigia,eu};
})(window);

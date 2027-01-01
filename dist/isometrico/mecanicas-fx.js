/* Efeitos das mecânicas dos Capítulos IV e V (0.66): toca as folhas pintadas por tools/battle-frames/mecanicas.py.
 *  - em()/ciclo(): um quadro da folha pelo andamento (0 a 1) ou em ciclo; pal troca os tons sem mudar o desenho;
 *  - onda(): anel cheio que se abre no chão, para sinos e pancadas;
 *  - rio(): a água avança por baixo do gelo, que racha em placas; sem fogo, o gelo fecha das margens para o meio;
 *  - solta()/lista()/chao()/ar(): efeitos de uma vez só, na ordem certa entre as peças da sala;
 *  - pose(): o corpo da Aurora quando o vento, o gelo ou o frio mandam nela.
 * Só desenho: nada aqui muda regra nem caminho. */
(function(root){
  'use strict';
  const Atlas=root.AuroraMecanicasAtlas,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,src=document.currentScript?.src||location.href;
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/mecanicas.png?v=0.66.0',src).href;
  const tela=(w,z)=>{const c=document.createElement('canvas');c.width=w;c.height=z;return c;};
  const TONS={gelo:'#0e1a34 #24507c #3c80ac #6cb0d0 #b4e0ee #f4fdff',agua:'#123a5c #20688c #46a0b8 #8cd6dc #d4f8f4 #ffffff',pedra:'#0f1524 #2b384f #5f7286 #8496a2 #b0c0c4 #e4eef0',terra:'#16100f #3a2a24 #6a4e3c #947257 #bf9f7c #ecd9b4',
    neve:'#34507c #5878a4 #86a8ca #bcd6e8 #e2f2fa #ffffff',bronze:'#2a140e #6e4426 #a06c34 #cc9c54 #ecd08c #fff6d4',ouro:'#5a2c10 #a8621c #e0a038 #ffd478 #fff0b8 #ffffff',roxo:'#1c0c34 #48246c #7c48a8 #b484dc #e0c4f8 #ffffff',
    fumo:'#20243a #343a54 #505872 #747c94 #a0a8ba #ccd2de',vento:'#1f5a50 #2f8a72 #68c49c #b4ecc8 #f0fff0 #ffffff',folha:'#12281c #24502c #42803c #74b050 #b8dc7c #f0ffc4',sangue:'#240810 #5c1424 #a02c3c #d85c5c #f8a890 #fff0e0',
    noite:'#0a0c1c #1a2040 #343c6c #5c68a0 #98a4d4 #e0e8ff',fogo:'#5a1420 #a83418 #e8701c #ffb03c #ffe48c #fffbe4',cinza:'#1a1a22 #34343e #56565e #7e7c80 #aaa6a2 #d8d4cc',eco:'#1c2c5c #345490 #5c8cc8 #98c8ec #d8f2ff #ffffff'};
  for(const k in TONS)TONS[k]=TONS[k].split(' ');
  const rgb=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];};

  /* ---------- Folha ---------- */
  const trocadas=new Map();
  // Outro material com o mesmo desenho: a claridade de cada ponto escolhe o tom da rampa nova.
  function trocada(nome,pal){
    const key=nome+'|'+pal;let L=trocadas.get(key);if(L)return L;const T=TONS[pal].map(rgb);let lo=255,hi=0;const D=Atlas[nome].map(q=>{const c=tela(q[2],q[3]),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sheet,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);const im=g.getImageData(0,0,q[2],q[3]),d=im.data;
      for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=d[i]*.3+d[i+1]*.55+d[i+2]*.15;if(l<lo)lo=l;if(l>hi)hi=l;}return{c,g,im};});
    for(const {g,im}of D){const d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=(d[i]*.3+d[i+1]*.55+d[i+2]*.15-lo)/(hi-lo+.01),t=T[F(l*5.999)];d[i]=t[0];d[i+1]=t[1];d[i+2]=t[2];}g.putImageData(im,0,0);}
    L=D.map(q=>q.c);trocadas.set(key,L);return L;
  }
  function quadro(g,nome,i,x,y,{flip=false,alpha=1,pal=null}={}){
    const L=Atlas[nome],q=L&&L[i];if(!ready||!q||alpha<=.01)return;const a=g.globalAlpha;if(alpha<1)g.globalAlpha=a*alpha;x=R(x);y=R(y);const im=pal?trocada(nome,pal)[i]:sheet,sx=pal?0:q[0],sy=pal?0:q[1];
    if(flip){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(im,sx,sy,q[2],q[3],q[4],q[5],q[2],q[3]);g.restore();}else g.drawImage(im,sx,sy,q[2],q[3],x+q[4],y+q[5],q[2],q[3]);
    g.globalAlpha=a;
  }
  const conta=nome=>Atlas[nome]?.length||0;
  const em=(g,nome,k,x,y,op)=>{if(k<0||k>=1)return;quadro(g,nome,F(k*conta(nome)),x,y,op);};
  const ciclo=(g,nome,t,fps,x,y,op)=>{const n=conta(nome);if(n)quadro(g,nome,((F(t*fps)%n)+n)%n,x,y,op);};
  // Sopros de vapor que se revezam: cada um sobe, some e descansa um pouco.
  function vapor(g,x,y,t,n=2,w=8,al=.4,pal=null){for(let i=0;i<n;i++){const T=1.7+.9*h(i,3),u=t/T+h(i,w)+i/n,c=F(u),k=(u-c)*1.25;if(k<1)em(g,'vapor'+(c+i)%3,k,x+(h(i,c)-.5)*w*2,y,{alpha:al,pal,flip:h(c,i)>.5});}}
  // Cintilação que acende aqui e ali dentro de uma faixa.
  function brilhos(g,x,y,t,n,w,z,{al=.9,pal=null,inclina=0}={}){for(let i=0;i<n;i++){const u=t*(.5+.25*h(i,2))+h(i),c=F(u),k=(u-c)*1.8;if(k<1){const a=(h(i,c)-.5)*w;em(g,'faisca',k,x+a,y+a*inclina-h(i,c,3)*z,{alpha:al,pal});}}}

  /* ---------- Onda no chão ---------- */
  // Anel cheio, de beira clara e cauda que se desfaz. r: raio de agora na tela; k: idade (0 a 1).
  function onda(g,x,y,r,k,{pal='eco',larg=13,sq=.5,alpha=1}={}){
    if(k<0||k>=1||r<2)return;const T=TONS[pal],L=Math.max(2,larg*(1-k*.75)*Math.min(1,r/20)),H=R(r*sq),a0=g.globalAlpha;x=R(x);y=R(y);
    const risca=(a,b,Y,c,al)=>{const n=R(b)-R(a);if(n<=0)return;g.globalAlpha=a0*alpha*al;g.fillStyle=c;g.fillRect(x+R(a),Y,n,1);g.fillRect(x-R(b),Y,n,1);};
    for(let j=-H;j<=H;j++){const v=j/sq,fora=Math.sqrt(Math.max(0,r*r-v*v)),ang=Math.atan2(v,fora),c=F((ang+1.6)*r/15),n=h(c,F(r/9)),l=L*(.55+.75*h(F((ang+1.6)*5),7)),q=r-l;
      if(k>.45&&n<(k-.45)*1.7)continue;const d=q>0?Math.sqrt(Math.max(0,q*q-v*v)):0,m=r-l*.45,e=Math.sqrt(Math.max(0,m*m-v*v)),b=Math.max(0,fora-Math.max(1,2.2*(1-k))),f=1-k*k;
      risca(d,e,y+j,T[2],.34*f);risca(e,b,y+j,T[3],.62*f);risca(b,fora+.6,y+j,T[k<.5?5:4],.95*f);}
    g.globalAlpha=a0;
  }
  // Aro firme no chão, traço cheio de três tons com um brilho que passeia. de/ate: pedaço da volta (0 a 1), para os que contam tempo.
  const escuro=(c,k)=>{const [r,g,b]=rgb(c);return`rgb(${R(r*k)},${R(g*k)},${R(b*k+12*(1-k))})`;},meiotom=new Map(),sombraDe=c=>{let v=meiotom.get(c);if(!v){const x=c.startsWith('#')?c:'#8ad4f4';v=[escuro(x,.62),escuro(x,.34)];meiotom.set(c,v);}return v;};
  function anel(g,x,y,r,cor,a=1,{larg=3,giro=0,sq=.5,de=0,ate=1,brilho=true}={}){
    if(a<=.02||r<1.5)return;const a0=g.globalAlpha,[m,e]=sombraDe(cor),n=Math.max(16,R(r*TAU/1.45)),L=larg>3?[[0,cor,1],[-1.5,m,.85],[-3,m,.5],[-4.6,e,.34]]:larg>1?[[0,cor,1],[-1.6,m,.7]]:[[0,cor,1]];
    for(let j=L.length-1;j>=0;j--){const [d,c,al]=L[j],q=r+d;if(q<1)continue;g.globalAlpha=a0*Math.min(1,a)*al;g.fillStyle=c;for(let i=0;i<n;i++){const k=i/n;if(k<de||k>ate)continue;const u=k*TAU-Math.PI/2;g.fillRect(R(x+Math.cos(u)*q)-1,R(y+Math.sin(u)*q*sq),2,1);}}
    if(brilho&&ate>=1){g.fillStyle='#ffffff';g.globalAlpha=a0*Math.min(1,a)*.9;for(let s=0;s<3;s++)for(let i=0;i<7;i++){const u=giro+s*TAU/3+i*1.5/r;g.fillRect(R(x+Math.cos(u)*r)-1,R(y+Math.sin(u)*r*sq),2,1);}}
    g.globalAlpha=a0;
  }
  // Várias ondas seguidas saindo do mesmo ponto.
  function ondas(g,x,y,t,dur,raio,n,op){for(let i=0;i<n;i++){const k=t/dur-i*.17;if(k>0&&k<1)onda(g,x,y,raio*(1-(1-k)**1.8),k,{...op,larg:(op?.larg||13)*(1-i*.24)});}}

  /* ---------- Peças inteiras que afundam, se desfazem ou se refazem ---------- */
  const pesSalvos=new WeakMap(),desf=new WeakMap();
  const pixels=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height);
  // Desce s pontos para dentro do chão: cada coluna é cortada na própria base, que acompanha a inclinação do piso.
  function afunda(g,c,x,y,s){
    s=R(s);if(s<=0){g.drawImage(c,R(x),R(y));return;}let b=pesSalvos.get(c);if(!b){const d=pixels(c).data;b=[];for(let u=0;u<c.width;u++){let v=c.height-1;while(v>=0&&d[(v*c.width+u)*4+3]<30)v--;b.push(v+1);}pesSalvos.set(c,b);}
    for(let u=0;u<c.width;u++){const n=b[u]-s;if(n>0)g.drawImage(c,u,0,1,n,R(x)+u,R(y)+s,1,n);}
  }
  // k: 0 inteira, 1 sumida. A beira acesa come o desenho em manchas, de cima para baixo.
  function desfaz(g,c,x,y,k,pal='gelo'){
    if(k>=1)return;if(k<=0){g.drawImage(c,R(x),R(y));return;}let q=desf.get(c);if(!q){const im=pixels(c),w=c.width,z=c.height,n=new Float32Array(w*z);let a=z,b=0;for(let i=0;i<w*z;i++)if(im.data[i*4+3]){a=Math.min(a,i/w|0);b=Math.max(b,i/w|0);}
        const nu=(X,Y,s)=>{const i=F(X),j=F(Y),u=X-i,v=Y-j,f=u*u*(3-2*u),e=v*v*(3-2*v);return(h(i,j,s)*(1-f)+h(i+1,j,s)*f)*(1-e)+(h(i,j+1,s)*(1-f)+h(i+1,j+1,s)*f)*e;};
        for(let j=0;j<z;j++)for(let i=0;i<w;i++)n[j*w+i]=.55*nu(i/9,j/9,3)+.2*nu(i/3.6,j/3.6,5)+.25*clamp((j-a)/(b-a+1));const o=tela(w,z);q={im,n,o,og:o.getContext('2d'),out:new ImageData(w,z)};desf.set(c,q);}
    const d=q.im.data,e=q.out.data,T=TONS[pal].map(rgb),L=k*1.12-.08;for(let i=0;i<q.n.length;i++){const p=i*4,v=q.n[i]-L;if(!d[p+3]||v<0){e[p+3]=0;continue;}const t=v<.03?T[5]:v<.065?T[4]:v<.1?T[3]:null;e[p]=t?t[0]:d[p];e[p+1]=t?t[1]:d[p+1];e[p+2]=t?t[2]:d[p+2];e[p+3]=d[p+3];}
    q.og.putImageData(q.out,0,0);g.drawImage(q.o,R(x),R(y));
  }
  // Recorte de uma folha de peças como tela própria (para afunda e desfaz).
  const recortes=new Map();
  function recorte(img,q,chave){let c=recortes.get(chave);if(!c){c=tela(q[2],q[3]);c.getContext('2d').drawImage(img,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);recortes.set(chave,c);}return c;}
  // Pincelada cheia que corre por uma curva: onde(u) devolve [x, y] na tela; k é o andamento (0 a 1).
  function fita(g,onde,k,{larg=4,pal='neve',comp=.5,passos=46,alpha=1}={}){
    const T=TONS[pal],a0=g.globalAlpha,cab=k*(1+comp),f=Math.min(1,Math.sin(Math.min(1,Math.max(0,k))*Math.PI)*2.2);if(f<=.02)return;let p=null;g.globalAlpha=a0*alpha*f;
    for(let j=0;j<=passos;j++){const r=j/passos,u=cab-comp+comp*r;if(u<0||u>1){p=null;continue;}const q=onde(u);if(!q){p=null;continue;}const w=larg*Math.sin(r**1.6*Math.PI)**.8;if(p&&w>.5){const n=Math.max(1,R(Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))));for(let i=0;i<n;i++){const x=R(p[0]+(q[0]-p[0])*i/n),y=p[1]+(q[1]-p[1])*i/n,W=Math.max(1,R(w)),m=Math.max(1,R(w*.45));g.fillStyle=T[2];g.fillRect(x,R(y-W/2),2,W);g.fillStyle=r>.45?T[5]:T[3];g.fillRect(x,R(y-m/2),2,m);}}p=q;}
    g.globalAlpha=a0;
  }
  // Se onde(u) devolve nada, o pincel sai do papel naquele ponto (passa por trás de alguém).
  // Pó que sai dos dois lados de algo pesado que se arrasta.
  function arrasta(g,x,y,t,w,pal='pedra',inclina=0,al=.8){for(let i=0;i<4;i++){const u=t*2.6+i/4,c=F(u),e=i%2?1:-1,a=e*w*(.5+.5*h(i,c));Mec.em(g,'leque'+(c+i)%2,u-c,x+a*.8,y+a*.8*inclina+2,{flip:e<0,pal,alpha:al});}}

  /* ---------- Riacho que degela e volta a gelar ---------- */
  const O={x:0,y:0},GEO=new Map();
  function geometria(key,L,meia){
    let q=GEO.get(key);if(q)return q;let tot=0;const S=[];for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],l=Math.hypot(c-a,d-b);S.push([a,b,(c-a)/l,(d-b)/l,l,tot]);tot+=l;}
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [a,b]of L)for(const i of[-1,1])for(const j of[-1,1]){const p=P(O,a+i*meia,b+j*meia);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
    x0=F(x0)-2;y0=F(y0)-2;const w=Math.ceil(x1)+3-x0,z=Math.ceil(y1)+3-y0,I=[],U=[],B=[],E=[],C=[],cel=15;
    for(let j=0;j<z;j++)for(let i=0;i<w;i++){const sx=i+x0+.5,sy=j+y0+.5,X=(sx+2*sy)*.75,Y=(2*sy-sx)*.75;let m=1e9,u=0;for(const [a,b,dx,dy,l,s]of S){const p=clamp((X-a)*dx+(Y-b)*dy,0,l),d=Math.hypot(X-a-p*dx,Y-b-p*dy);if(d<m){m=d;u=s+p;}}
      if(m>meia+.8)continue;const ci=F(X/cel),cj=F(Y/cel);let f1=99,f2=99,id=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const d=Math.hypot((ci+a+.5+(h(ci+a,cj+b,3)-.5)*.8)*cel-X,(cj+b+.5+(h(ci+a,cj+b,5)-.5)*.8)*cel-Y);if(d<f1){f2=f1;f1=d;id=h(ci+a,cj+b,9);}else if(d<f2)f2=d;}
      I.push(j*w+i);U.push(u/tot);B.push(1-m/meia);E.push((f2-f1)/cel);C.push(id);}
    const c=tela(w,z),r=tela(w,z),a=tela(w,z);q={x0,y0,w,h:z,I:Int32Array.from(I),U:Float32Array.from(U),B:Float32Array.from(B),E:Float32Array.from(E),C:Float32Array.from(C),m:c,mq:c.getContext('2d'),r,rq:r.getContext('2d'),a,aq:a.getContext('2d')};
    q.mi=q.mq.createImageData(w,z);q.ri=q.rq.createImageData(w,z);q.mp=new Uint32Array(q.mi.data.buffer);q.rp=new Uint32Array(q.ri.data.buffer);GEO.set(key,q);return q;
  }
  const px=c=>{const [r,g,b]=rgb(c);return(r|g<<8|b<<16|255<<24)>>>0;},CLARO=px('#eafaff'),MEIO=px('#9cd8ea'),RACHA=px('#16284a'),AZUL=px('#4c94b8');
  // f: até onde a água já avançou (0 a 1,3); c: quanto o gelo já fechou (0 a 1).
  function mascara(q,f,c){
    const {I,U,B,E,C,mp,rp}=q;
    for(let n=0;n<I.length;n++){const i=I[n];let m=0,r=0;
      if(c>0){const d=B[n]*.86+C[n]*.1+E[n]*.05;m=d>c?1:0;if(m&&d<c+.05)r=CLARO;else if(m&&d<c+.12&&E[n]<.3)r=MEIO;else if(!m&&d>c-.05)r=AZUL;}
      else{const k=(f*1.32-U[n])/.3-C[n]*.22;if(k>=1)m=1;else if(k<=0){if(k>-.35&&E[n]<.07)r=k>-.16?CLARO:RACHA;}
        else{const b=k*k*1.25;if(E[n]<b)m=1;else if(E[n]<b+.1)r=CLARO;else if(E[n]<b+.18)r=AZUL;}}
      mp[i]=m?0xffffffff:0;rp[i]=r;}
    q.mq.putImageData(q.mi,0,0);q.rq.putImageData(q.ri,0,0);
  }
  const RIOS=new Map();let relogio=0;
  // estado: {q, f} das regras; pinta(g, x, y): desenha a água inteira a partir de uma origem. Devolve quanto dela se vê (para o vapor).
  function rio(g,z,t,key,L,meia,estado,pinta,dono){
    let s=RIOS.get(key);if(!s||s.dono!==dono){s={dono,f:estado&&estado.q>0?estado.f:0,c:0,q:estado?.q||0,at:t};RIOS.set(key,s);}
    const dt=clamp(t-s.at,0,.1),q=estado?.q||0,some=q<s.q-1e-6||q<=0,cresce=q>s.q+1e-6||q>=1;s.at=t;s.q=q;
    if(some&&s.f>0){s.c+=dt/.95;if(s.c>=1){s.c=0;s.f=0;}}else if(cresce){s.c=Math.max(0,s.c-dt*3);if(!s.c)s.f=Math.min(1,Math.max(s.f+dt*.62,Math.min(s.f+dt*2,(estado.f||0)*.8)));}
    if(s.f<=0)return 0;if(s.f>=1&&!s.c){pinta(g,z.x,z.y);return 1;}
    const G=geometria(key,L,meia);mascara(G,s.f,s.c);const a=G.aq;a.globalCompositeOperation='source-over';a.clearRect(0,0,G.w,G.h);pinta(a,-G.x0,-G.y0);a.globalCompositeOperation='destination-in';a.drawImage(G.m,0,0);
    const X=R(z.x)+G.x0,Y=R(z.y)+G.y0;g.drawImage(G.a,X,Y);g.drawImage(G.r,X,Y);return s.c?1-s.c:s.f;
  }

  /* ---------- Quem mudou e quando ---------- */
  const visto=new WeakMap();
  // Há quantos segundos o valor de uma peça mudou (infinito se ela sempre esteve assim desde que a vimos).
  function muda(p,nome,v,t){let m=visto.get(p);if(!m)visto.set(p,m={});const q=m[nome];if(!q){m[nome]={v,at:-1e9,de:v};return 1e9;}if(q.v!==v){q.de=q.v;q.v=v;q.at=t;}if(t<q.at)q.at=-1e9;return t-q.at;}
  muda.de=(p,nome)=>visto.get(p)?.[nome]?.de;
  // Fogo de bacia: pega com um clarão, queima em ciclo e morre em fumaça.
  function fogo(g,x,y,p,t,aceso,{tipo=0,pal=null}={}){
    const d=muda(p,'fogo',!!aceso,t);if(aceso){if(d<.8)em(g,'acende',d/.8,x,y,{pal});else ciclo(g,'fogueira'+tipo,t+(p.x||0)*.37,15,x,y,{pal,flip:(p.x||0)%2>=1});}else if(d<1.5)em(g,'apaga',d/1.5,x,y,{pal});
    return d;
  }

  /* ---------- Fila de efeitos ---------- */
  const fila=[];let sala=null;
  // e: {nome, x, y (mundo), z, dx, dy (tela), dur, flip, alpha, pal, chao, frente, vx, vy}
  function solta(w,e){if(fila.length>140)fila.shift();fila.push({z:0,dx:0,dy:0,dur:.6,frente:.6,at:w.time,vx:0,vy:0,...e});}
  function troca(w){if(sala!==w.room){sala=w.room;fila.length=0;RISCO.length=0;passou=null;}for(let i=fila.length-1;i>=0;i--)if(w.time-fila[i].at>=fila[i].dur||w.time<fila[i].at-.01)fila.splice(i,1);}
  function toca(g,o,e,t){const d=t-e.at,k=d/e.dur;if(d<0)return;const q=P(o,e.x+e.vx*d,e.y+e.vy*d);if(e.onda)onda(g,q.x+e.dx,q.y+e.dy-e.z,e.onda*(1-(1-k)**1.8),k,e);else em(g,e.nome,k,q.x+e.dx,q.y+e.dy-e.z,e);}
  function lista(w,out,g,o){if(!ativa(w))return;const t=w.time;for(const e of fila)if(!e.chao&&!e.cima)out.push({depth:e.x+e.y+e.frente,draw:()=>toca(g,o,e,t)});
    const V=w.room.neve?.vento;if(V&&V.fase==='aviso'&&V.calma&&!w.battle){const B=w.room.bounds;for(let i=0;i<4;i++){const s=R((t-V.t)*5),k=V.t/V.aviso,x=w.hero.x+(h(i,s,1)-.5)*330,y=w.hero.y+(h(i,s,2)-.5)*260+k*26;if(x<B.x0+24||x>B.x1-24||y<B.y0+24||y>B.y1-24||w.room.props.some(p=>!p.broken&&Math.hypot(p.x-x,p.y-y)<(p.r||8)+14))continue;out.push({depth:x+y,draw:()=>{const q=P(o,x,y);ciclo(g,'rodopio',t+i*.3,16,q.x,q.y,{alpha:Math.sin(k*Math.PI)*.85});}});}}
  }
  const ativa=w=>!!(w.room.neve||w.room.lab);

  /* ---------- Chão: poças que secam, riscos no gelo, ondas ---------- */
  const SECA=8,RISCO=[];let passou=null,jato=0;
  function chao(g,w,o,t,view){
    if(!ativa(w))return;troca(w);relogio=t;
    for(const p of w.room.props){if(p.kind!=='hallCortina'&&p.kind!=='hallCasulo')continue;const d=muda(p,'aberta',!!p.broken,t);if(!p.broken||d>SECA)continue;const q=P(o,p.x,p.y),nome=p.kind==='hallCasulo'?'secaB':p.tranca==='n'||p.tranca==='s'?'secaN':'secaO';
      em(g,nome,clamp((d-1.2)/(SECA-1.2))*.999,q.x,q.y,{alpha:clamp((SECA-d)/.8)});}
    for(let i=RISCO.length-1;i>=0;i--){const r=RISCO[i],k=(t-r.at)/4.5;if(k>=1||k<0){RISCO.splice(i,1);continue;}const a=P(o,r.x,r.y),b=P(o,r.X,r.Y);g.globalAlpha=(1-k)*.85;const n=Math.max(1,R(Math.abs(b.x-a.x)));for(const s of[-3,3])for(let j=0;j<=n;j++){const u=j/n;dot(g,a.x+(b.x-a.x)*u+s,a.y+(b.y-a.y)*u+s*.3,j%5&&h(j,r.at)>.3?'#eafaff':'#8cc4dc');}}g.globalAlpha=1;
    for(const e of fila)if(e.chao)toca(g,o,e,w.time);
    if(!w.battle)passos(w,t);
  }
  // O gelo guarda o risco das botas e espirra quando ela freia; no vento, a neve corre do pé dela.
  function passos(w,t){
    const e=w.hero,v=e.gelo,m=v?Math.hypot(v.vx,v.vy):0,sobre=naNeve(w,e)==='ice'&&(e.lift||0)<2;
    if(sobre&&m>34){if(passou&&Math.hypot(e.x-passou.x,e.y-passou.y)<26){if(Math.hypot(e.x-passou.x,e.y-passou.y)>5){RISCO.push({x:passou.x,y:passou.y,X:e.x,Y:e.y,at:t});if(RISCO.length>90)RISCO.shift();passou={x:e.x,y:e.y};}}else passou={x:e.x,y:e.y};
      const p=pose(w);if(p&&p.clip==='patina'&&m>62&&t-jato>.15){jato=t;const s=(v.vx-v.vy)>0;solta(w,{nome:'leque'+F(t*9)%2,x:e.x,y:e.y,dx:s?13:-13,dy:4,flip:!s,dur:.42,alpha:.9,frente:2});}}
    else passou=null;
    const n=w.room.neve,V=n?.vento,f=forca(w);if(f&&t-jato>.17){jato=t;const s=f.x<0;solta(w,{nome:'leque'+F(t*8)%2,x:e.x,y:e.y,dx:s?-13:13,dy:4,flip:s,dur:.38,alpha:.8*Math.min(1,f.f*1.4),frente:2,pal:n?null:'cinza'});}
  }
  const naNeve=(w,e)=>w.room.neve&&root.AuroraMountain?.surface?root.AuroraMountain.surface(w.room,e.x,e.y):null;

  /* ---------- Vento ---------- */
  // Para onde o ar empurra a Aurora agora, na tela: {x, y, f}. Cada capítulo guarda o seu vento de um jeito.
  function forca(w){
    const e=w.hero,V=w.room.neve?.vento;if(w.battle||['dead','jump'].includes(e.state))return null;
    if(V&&V.dir&&V.f>.22&&!e.abrigo)return{x:(V.dir[0]-V.dir[1])*2/3,y:(V.dir[0]+V.dir[1])/3,f:V.f};
    const G=V&&!V.dir&&V.f>.22&&!w.room.neve.abrigo?root.AuroraPeakBoss?.vivo?.(w):null;if(G){const x=e.x-G.x,y=e.y-G.y,m=Math.hypot(x,y)||1;return{x:(x-y)/m*2/3,y:(x+y)/m/3,f:V.f};}
    const s=e.sopro;if(s&&w.time-s.at<.12&&w.time>=s.at)return{x:(s.x-s.y)*2/3,y:(s.x+s.y)/3,f:s.f||1};return null;
  }
  const LADO={right:1,left:-1};
  function pose(w){
    const e=w.hero;if(w.battle||e.state!=='move'||(e.lift||0)>3)return null;const t=w.time,f=forca(w),l=LADO[e.face];
    if(f){const esq=f.x<0;if(l)return l>0===esq?{clip:'venta',i:F(t*13),flip:l<0}:{clip:'freia',i:F(t*12),flip:l<0};return{clip:'venta',i:F(t*13),flip:!esq};}
    const v=e.gelo,m=v?Math.hypot(v.vx,v.vy):0;
    if(m>22&&naNeve(w,e)==='ice'){const n=Math.hypot(v.qx||0,v.qy||0),c=n>12?(v.vx*v.qx+v.vy*v.qy)/m/n:-1;if(n<12||c<.3&&m>50)return{clip:'patina',i:F(t*(6+m*.04)),flip:l<0};}
    if(!e.moving&&((e.gelado||0)>.5||e.frio>0))return{clip:'treme',i:F(t*14),flip:l<0};
    return null;
  }
  // Neve rente ao chão (antes das peças) e fitas de ar por cima de tudo.
  function neveRasteira(g,w,o,t,view){
    const V=w.room.neve?.vento;if(!V||!V.dir||w.battle)return;const av=V.fase==='aviso'?V.t/V.aviso:0,k=Math.max(V.f||0,av*.5);if(k<=.05)return;const B=w.room.bounds,n=V.f>0?13:5;
    for(let i=0;i<n;i++){const T=.62+.3*h(i,1),u=t/T+h(i,2),c=F(u),v=u-c,x=w.hero.x+(h(i,c,3)-.5)*440,y=w.hero.y-40+(h(i,c,4)-.5)*380;if(x<B.x0+12||x>B.x1-12||y<B.y0+12||y>B.y1-50)continue;const q=P(o,x,y);em(g,'rasteira'+(c+i)%2,v,q.x,q.y,{alpha:clamp(k*1.3)*(.7+.3*h(i,c,5)),flip:V.dir[0]>V.dir[1]});}
  }
  function fitas(g,w,o,t,view){
    const V=w.room.neve?.vento;if(!V||!V.dir||w.battle)return;const av=V.fase==='aviso'?V.t/V.aviso:0,k=Math.max(V.f||0,av*.35);if(k<=.05)return;const n=V.f>0?13:3,W=view.w+120,H=view.h+80,wrap=(v,m)=>((v%m)+m)%m,flip=V.dir[0]>V.dir[1];
    for(let i=0;i<n;i++){const T=.56+.26*h(i,6),u=t/T+h(i,7),c=F(u),v=u-c,x=wrap(h(i,c,8)*W+o.x,W)-10,y=wrap(h(i,c,9)*H+o.y,H)-50;em(g,'rajada'+(c+i)%3,v,flip?W-x-60:x+40,y,{alpha:clamp(k*1.2)*(.5+.45*h(i,c,2)),flip});}
    for(let i=0;i<R(26*k);i++){const v=1.5+h(i)*1.1,u=(t*v+h(i,2))%1,c=F(t*v+h(i,2)),x=wrap(h(i,c,3)*W+o.x*.9,W)+(flip?u:-u)*230,y=wrap(h(i,c,5)*H+o.y*.9,H)-60+u*112,l=3+F(h(i,7)*5);g.globalAlpha=Math.sin(u*Math.PI)*k*.9;dot(g,x,y,'#eef7ff',2,h(i,9)>.6?2:1);dot(g,x+(flip?-l:2),y-1,'#9cbcd8',l,1);}g.globalAlpha=1;
  }

  function ar(g,w,o,view,t){if(!ativa(w))return;fitas(g,w,o,t,view);for(const e of fila)if(e.cima)toca(g,o,e,w.time);}
  const limpa=()=>{fila.length=0;RISCO.length=0;sala=null;};
  const Mec=root.AuroraMec={fita,anel,afunda,desfaz,recorte,arrasta,quadro,em,ciclo,conta,vapor,brilhos,onda,ondas,rio,muda,fogo,solta,lista,chao,ar,neveRasteira,fitas,forca,pose,limpa,TONS,fila,sheetReady:()=>ready};
})(window);

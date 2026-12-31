/* Arte do Carneiro-Avalanche (0.62): o corpo (assets/carneiro.png, pintado por tools/battle-frames/carneiro.py), as cenas dos golpes dele e
 * as dos dois que o acompanham, o Boneco Esquecido e o Apaga-Velas. Dormindo, é um monte de neve com um lampião aceso.
 * A neve tem corpo: cada floco grande é uma bola com luz e sombra. O que passa por trás da Aurora vai em under ou na metade de trás de Fx.volta. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {sparks,estrela,cristais,poeira,over,under}=S.kit,R=Math.round,F=Math.floor,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,entra=k=>clamp(k)**2,span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z;
  const N=['#1c2c4a','#3e5c80','#688da8','#9cc0cc','#cfe6e8','#f6fffa'],G=['#122448','#1f4f88','#3a8ccc','#7ccaf0','#c8f0fc','#ffffff'],C=['#141a44','#2c3c8c','#3e74d0','#6cc0f4','#c4f0ff','#ffffff'],LA=['#3a1808','#a8401c','#f08a2c','#ffc45c','#fff4c8','#ffffff'];
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);

  /* ---------- Neve e gelo ---------- */
  // Bola de neve de raio r: luz do alto, à esquerda; a borda de baixo fica azul.
  const bolas=new Map();
  function tufo(g,x,y,r){
    r=Math.max(1,R(r));let c=bolas.get(r);
    if(!c){c=document.createElement('canvas');c.width=c.height=r*2+3;const k=c.getContext('2d'),m=r+1;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const a=(i-m)/r,b=(j-m)/r,d=Math.hypot(a,b)+.09*(h(i*7+j*3+r)-.5);if(d>1)continue;const l=.56-a*.3-b*.52+(h(i+j*11)-.5)*.13-(d>.86?.16:0);k.fillStyle=N[clamp(F(l*5.6),1,5)];k.fillRect(i,j,1,1);}bolas.set(r,c);}
    g.drawImage(c,R(x)-r-1,R(y)-r-1);
  }
  // Pedaços de neve que saltam em roda, caem e param no chão.
  function estouro(g,x,y,t,{n=14,v=80,alto=34,r=5,life=.8,seed=1}={}){
    if(t<0||t>life*1.3)return;for(let i=0;i<n;i++){const l=life*(.65+.6*h(i*7+seed)),k=t/l;if(k>=1)continue;const a=(i+h(i+seed)*.9)/n*TAU,d=v*(.35+.75*h(i*3+seed))*sai(k)*life,z=arco(k*1.05,alto*(.5+.9*h(i*5+seed))),m=r*(.28+.9*h(i*11+seed)**2)*(k<.7?1:1-(k-.7)/.34);if(m>=.6)tufo(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.45-z,m);}
    poeira(g,x,y,t,{n:n*3,v:v*1.1,seed:seed+4,c:N});
  }
  // Sincelo: ponta para baixo (ou para cima, subindo), luz à esquerda e um risco claro no meio.
  // Cada tamanho é desenhado uma vez e guardado; quebra anda em cinco passos, com quatro trincas diferentes.
  const pontas=new Map();
  function sincelo(g,x,y,L,cima=false,quebra=0,seed=0){
    L=R(L);if(L<1)return;const q=Math.min(5,Math.ceil(quebra*5)),v=q?R(Math.abs(seed))&3:0,id=L*64+q*8+v*2+(cima?1:0),W=L*.17+1,m=Math.ceil(W*1.3)+1;let c=pontas.get(id);
    if(!c){c=document.createElement('canvas');c.width=m*2+1;c.height=L+1;const k0=c.getContext('2d');for(let j=0;j<L;j++){const k=j/L,w=Math.max(.5,W*(1-k)**.8*(k<.1?.7+k*3:1)),Y=cima?L-j:j;if(q&&h(j*.37+v*3.1)<q/5)continue;const a=R(-w),b=R(w);for(let i=a;i<=b;i++)dot(k0,m+i,Y,i===a||i===b?G[1]:i<a+(b-a)*.45?G[4]:i<a+(b-a)*.7?G[3]:G[2]);if(j%4===1&&w>2)dot(k0,m+a+1,Y,G[5]);}pontas.set(id,c);}
    g.drawImage(c,R(x)-m,R(y)-L);
  }
  const emVolta=(g,E,q,draw)=>Fx.volta(g,E.hero,q.x,q.y,draw),sombra=(g,x,y,rx,a=.5)=>{const ry=rx*.42;g.fillStyle='rgba(6,10,24,'+a+')';for(let j=-R(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2),1);}};
  // Rastro de neve levantada atrás de quem corre: pts são lugares por onde passou, com o instante de cada um.
  function rastro(g,E,onde,t,{de,ate,passo=.03,n=3,r=5,v=26,seed=0}){for(let a=de,i=0;a<Math.min(t,ate);a+=passo,i++){const p=E.p(onde(a));for(let j=0;j<n;j++){const s=i*7+j+seed,l=.36+.3*h(s),k=(t-a)/l;if(k>=1)continue;tufo(g,p.x+(h(s*3)-.5)*22+(h(s*5)-.5)*v*k,p.y+(h(s*2)-.5)*8-arco(k,9+12*h(s*9)),r*(.4+.7*h(s*4))*(1-k*.7));}}}

  /* ---------- Corpo ---------- */
  const W=112,H=99,COLS=12,AX=60,AY=83,CLIPS={sleep:[0,8],wake:[8,12],idle:[20,12],fury:[32,10],paw:[42,7],run:[49,8],butt:[57,3],toss:[60,6],rear:[66,6],stomp:[72,6],shake:[78,6],cast:[84,5],casting:[89,8],tuck:[97,5],ball:[102,8],open:[110,6],stagger:[116,8],hurt:[124,1],dying:[125,10]};
  Art.register('carneiro',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/carneiro.png?v=0.65.0',head:[-30,-62],face:[12,29]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,F(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:F(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.15);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',3);
    if(st==='wake')return at('wake',t/1.15);
    if(st==='ball')return loop('ball',7);
    if(f?.recoil>0&&st!=='cast')return CLIPS.hurt[0];
    if(st==='cast')return t<.6?at('cast',t/.6):loop('casting',9);
    if(st==='casting'||st==='release')return loop('casting',9);
    if(st==='stagger')return loop('stagger',8);
    return f?.fury?loop('fury',10):loop('idle',8);
  }
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),L=Art.build('carneiro'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-1)/.95):0;
    if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),flash=time-(e.hitAt??-9)<.07,lift=e.lift||0,x=R(q.x+dx),y=R(q.y+dy-lift),st=e.state,clip=st==='cena'?e.clip[0]:st,rola=clip==='ball';
    const paint=(img,fr,px,py)=>{const sx=fr%COLS*W,sy=F(fr/COLS)*H;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,sx,sy,W,H,px-AX,py-AY,W,H);};
    if(death<=0)Art.shadow(g,R(q.x),R(q.y),R((rola?34:40)*(1-Math.min(.6,lift/200))));
    if(death>0){ // a lã vira neve e escorre de cima para baixo; a luz do lampião sobe sozinha
      const sx=n%COLS*W,sy=F(n/COLS)*H;g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      for(let c=0;c<W;c+=2){const cut=R(H*(.24+.62*death)-8+16*h((c>>2)*1.7)+6*h(c));if(cut<H)g.drawImage(L.sheet,sx+c,sy+Math.max(0,cut),2,H-Math.max(0,cut),c-AX,Math.max(0,cut)-AY,2,H-Math.max(0,cut));}g.restore();
      for(let i=0;i<46;i++){const v=(death-h(i)*.7)*1.7;if(v<0||v>1)continue;tufo(g,x+(h(i*3)-.5)*86,Math.min(y+3,y-52*(1-h(i)*.6)+66*v*v),(2+4*h(i*5))*(1-v*.75));}
      const k=smooth(death);glow(g,x-19*s,y-20-46*k,26,'#ffb44c',.5*(1-death));if(death<.96)for(let i=0;i<3;i++)dot(g,x-19*s-2+i%2,y-22-46*k-i*2,LA[4-i],4-i,2);return;
    }
    const vivo=e.dying<0,camadas=f?.cast?.neve||e.neve||0;
    if(rola&&camadas)for(let j=0;j<camadas;j++)for(let i=0;i<13;i++){const a=i/13*TAU+j*.3+time*(st==='cena'?4:2.2),r=30+j*4;tufo(g,x-2*s+Math.cos(a)*r,y-34-j*2+Math.sin(a)*r*.92,8+2*h(i+j));} // cada golpe de gelo engorda a bola
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced||!vivo)return;
    const cresceu=time-(e.neveAt??-9);if(cresceu<.7)estouro(g,x,y-28,cresceu,{n:14,v:70,alto:18,r:5,life:.6,seed:camadas});
    if(st==='sleep'){glow(g,x-38*s,y-10,20,'#ffb44c',.22+.05*Math.sin(time*4));for(let i=0;i<3;i++){const k=(time*.24+i/3)%1;g.globalAlpha=(1-k)*.7;dot(g,x-50*s-6*k*s+Math.sin(k*5+i)*3,y-14-k*24,N[4],1+R(k*2),1+R(k*2));g.globalAlpha=1;}return;}
    if(st==='wake'){const t=e.t||0;estouro(g,x,y-10,t-.3,{n:34,v:130,alto:58,r:7,life:.95,seed:3});return;}
    if(!rola&&clip!=='tuck'&&clip!=='open'){glow(g,x-19*s,y-20,24,'#ffa03c',.28+.06*Math.sin(time*7));glow(g,x-38*s,y-41,f?.fury?16:9,'#8ae0ff',f?.fury?.4:.16);}
    // Bafo: sai do focinho em sopros curtos.
    if(['idle','casting','cast','stagger'].includes(clip))for(let i=0;i<7;i++){const k=(time*(clip==='idle'?.7:1.6)+i*.05)%1;if(k>.55)continue;g.globalAlpha=(1-k/.55)*.8;dot(g,x-(50+k*38+h(i)*6)*s,y-34-(clip==='idle'?0:18)-k*7+(h(i*3)-.5)*8*k,N[k<.2?5:4],k<.25?3:2,2);g.globalAlpha=1;}
  }
  function light(at,e,b,time){
    if(e.state==='sleep'||!b)return at(e,-10,12,92+3*Math.sin(time*5),[196,130,66]);
    const f=b.boss;at(e,-12,22,(f?.fury?116:98)+Math.sin(time*8)*3,f?.fury?[164,190,236]:[206,150,92]);
  }

  /* ---------- Marrada ---------- */
  const correr=(f,a,b,X,ea=k=>k)=>t=>{const k=ea(span(t,X[0],X[1]));return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)};};
  under.carneiro_marrada=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),d=E.p(f.c).x<o.x?-1:1;
    for(const a of[.16,.51]){const v=t-a;if(v>0&&v<.6)for(let i=0;i<12;i++){const k=v/(.35+.25*h(i));if(k<1)tufo(g,o.x-d*(4+46*k*(.5+h(i*3))),o.y+2-arco(k,10+22*h(i*5)),(2+3*h(i*7))*(1-k*.6));}} // o casco joga neve para trás
    rastro(g,E,correr(f,f.home,f.stop,[X.go,X.hit[0]],u=>lerp(entra(u),u,.45)),t,{de:X.go,ate:X.hit[0],n:4,r:6,passo:.022});
    rastro(g,E,correr(f,f.stop,f.home,[X.back,X.home],smooth),t,{de:X.back,ate:X.home,n:2,r:4,passo:.05,seed:50});
  };
  over.carneiro_marrada=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?-1:1;
    if(t>X.go+.08&&t<X.hit[0]){const e=E.p(correr(f,f.home,f.stop,[X.go,X.hit[0]],u=>lerp(entra(u),u,.45))(t));for(let i=0;i<14;i++){const u=(t*6+h(i))%1;dot(g,e.x+d*(44-u*120),e.y-14-h(i*3)*56,N[u<.4?5:3],8+R(16*h(i*5)),1);}} // o vento da corrida
    const a=t-X.hit[0];if(a>=0){const p={x:q.x-d*7,y:q.y-16};estrela(g,p.x,p.y,a,G,1.5);sparks(g,p.x,p.y,a,{n:22,c:G,v:150,seed:3,up:60});estouro(g,q.x,q.y+2,a,{n:12,v:70,alto:20,r:4,life:.55,seed:5});
      for(let j=0;j<2;j++){const u=(a-j*.06)/.4;if(u>0&&u<1)ring(g,p.x,p.y,8+44*sai(u),7+34*sai(u),G[u<.3?4:3],.2+u*.7,j+2,u<.4?2:1);}}
    const z=t-X.ergue;if(z>0&&t<X.hit[1]+.3){const k=span(t,X.ergue,X.hit[1]+.06),some=span(t,X.hit[1]+.06,X.hit[1]+.3);for(let i=0;i<34*k;i++){const u=i/34,a0=(-.35-u*1.5)*1,r=38+6*u,x=s.x+d*(18+Math.cos(a0)*r),y=s.y-22+Math.sin(a0)*r;if(h(i)<some)continue;const w=2+4*Math.sin(u*Math.PI);dot(g,x-w/2,y-w/2,G[u>.8?5:u>.45?4:3],w,w);}} // o arco dos chifres
    const b=t-X.hit[1];if(b>=0){estrela(g,q.x,q.y-24,b,G,1.9);sparks(g,q.x,q.y-22,b,{n:32,c:G,v:185,seed:9,up:130});estouro(g,q.x,q.y+2,b,{n:18,v:95,alto:52,r:6,life:.8,seed:11});cristais(g,q.x+d*8,q.y+4,b,false);}
  };

  /* ---------- Cascos de Gelo ---------- */
  // Fileira i: a primeira vai reta, a segunda dá uma volta e a terceira são duas, que se encontram embaixo da Aurora.
  const FILAS=[[0],[46],[-58,58]];
  function fileira(o,q,k,torto){const dx=q.x-o.x,dy=q.y-o.y;return{x:lerp(o.x,q.x,k)+Math.sin(k*Math.PI)*torto*.3*(dx<0?1:-1),y:lerp(o.y,q.y,k)+Math.sin(k*Math.PI)*torto*.62};}
  function gelo(g,f,t,E,frente){
    const X=f.T,c=E.p(f.home),q=E.p(f.c),d=q.x<c.x?-1:1,o={x:c.x+d*30,y:c.y+3};
    X.toca.forEach((a,i)=>{for(const torto of FILAS[i]){const n=9;for(let j=0;j<n;j++){const k=(j+.4)/n,p=fileira(o,q,k,torto),v=t-lerp(a+.03,X.hit[i],k);if(v<0||(p.y>=q.y)!==frente)continue;
      const H=(i===2?26:19)*(.6+.5*k)*sai(v/.07)*(v<.34?1:Math.max(0,1-(v-.34)/.3)),q0=v>.34?(v-.34)/.3:0;if(H>2)for(let m=0;m<3;m++)sincelo(g,p.x+(m-1)*6+(h(j*3+m)-.5)*4,p.y+(m===1?2:0),H*(m===1?1:.6+.2*h(j+m)),true,q0*.8,j*5+m);
      if(v<.3)for(let m=0;m<4;m++)tufo(g,p.x+(h(j+m*7)-.5)*24*sai(v*3),p.y-arco(v/.3,8+9*h(m+j)),2.6*(1-v/.36));}}});
  }
  under.carneiro_cascos=(g,f,t,E)=>gelo(g,f,t,E,false);
  over.carneiro_cascos=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;gelo(g,f,t,E,true);
    X.toca.forEach((a,i)=>{const v=t-a,big=i===2;if(v<0)return;estouro(g,o.x+d*30,o.y+3,v,{n:big?18:10,v:big?95:60,alto:big?26:15,r:big?5:4,life:.55,seed:i+2});for(let j=0;j<(big?3:2);j++){const u=(v-j*.05)/.4;if(u>0&&u<1)ring(g,o.x+d*30,o.y+3,8+(big?72:46)*sai(u),3+(big?31:20)*sai(u),N[u<.3?5:3],.15+u*.75,i+j,u<.35?2:1);}});
    X.hit.forEach((a,i)=>{const v=t-a;if(v<0)return;const big=i===2;cristais(g,q.x,q.y+5,v,big);estrela(g,q.x,q.y-16,v,G,big?1.8:1.05);sparks(g,q.x,q.y-14,v,{n:big?28:13,c:G,v:big?175:115,seed:i+4,up:big?110:70});});
  };

  /* ---------- Chuva de Sincelos ---------- */
  const ALVOS=[[-15,3,26],[14,-3,26],[-4,9,28],[1,3,46]];
  under.carneiro_lascas=(g,f,t,E)=>{const X=f.T,q=E.p(f.c);X.hit.forEach((a,i)=>{const [x,y,L]=ALVOS[i],k=span(t,a-.62,a);if(k>0&&t<a+.5)sombra(g,q.x+x,q.y+y,lerp(3,L*.36,k),.3+.3*k);});};
  over.carneiro_lascas=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;
    if(t<X.solta+.2)for(let i=0;i<30;i++){const v=(t*2.4+h(i))%1,a=h(i*3)*TAU;if(t>.08)tufo(g,o.x-d*6+Math.cos(a)*(28+26*v),o.y-32+Math.sin(a)*(20+16*v)+20*v*v,2.4*(1-v));}
    const s=t-X.solta;if(s>0&&s<.62)for(let i=0;i<13;i++){const v=s-i*.013;if(v<0)continue;const x=o.x-d*(18-i*3.6)+d*v*60*(h(i)-.2),y=o.y-46-h(i*3)*10-(360*v+420*v*v);sincelo(g,x,y,13+9*h(i*7),true);for(let j=1;j<5;j++)dot(g,x,y+j*7,N[4-(j>>1)],1,5);}
    X.hit.forEach((a,i)=>{const [dx,dy,L]=ALVOS[i],x=q.x+dx,y=q.y+dy,big=i===3,v=t-a,u=span(t,a-.24,a);if(v<-.24)return;
      if(v<0){const yy=y-250*(1-u*u);sincelo(g,x,yy,L);for(let j=0;j<5;j++)dot(g,x+(j-2)*(big?4:2),yy-L-6-h(j+i)*26,G[j%2?4:3],1,14+R(h(j*3)*18));return;}
      const racha=span(v,.36,.8);if(racha<1)sincelo(g,x,y+3,L,false,racha,i*9);
      estrela(g,x*.5+q.x*.5,y-10,v,G,big?1.9:1);sparks(g,x,y-6,v,{n:big?30:12,c:G,v:big?180:110,seed:i*3+1,up:big?110:70});estouro(g,x,y+2,v,{n:big?14:7,v:big?90:44,alto:big?26:12,r:big?5:3,life:.5,seed:i+7});if(big)for(let j=0;j<16;j++){const k=v/(.5+.35*h(j));if(k>=1)continue;const a=j/16*TAU,r=8+70*sai(k)*(.5+.6*h(j*3));sincelo(g,q.x+Math.cos(a)*r,q.y+2+Math.sin(a)*r*.42-arco(k,34*h(j*5)+8),(8+9*h(j*7))*(1-k*.6),j%2>0);}});
  };

  /* ---------- Avalanche ---------- */
  // A neve vem do alto da encosta, no canto direito de cima, e corre pelo eixo do piso. lado: quanto cada bola está afastada do meio.
  const DIR={x:-.89,y:.45},LADO={x:.89,y:.45},DET=2*.89*.45;
  // Ruído suave sobre uma tabela pronta: o relevo pede dezenas de milhares de amostras por quadro.
  const TAB=Float32Array.from({length:4096},(_,i)=>h(i*1.31+(i>>6)*7.77+3)),ruido=(x,y)=>{const i=F(x),j=F(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const l=(j&63)<<6,m=((j+1)&63)<<6,c=i&63,d=(i+1)&63,p=TAB[l+c],q=TAB[m+c],u=p+(TAB[l+d]-p)*a;return u+(q+(TAB[m+d]-q)*a-u)*b;};
  // Manto de neve: um relevo pintado de trás para a frente, coluna por coluna, direto nos pontos de uma tela só dele. alt(x, y) diz a altura em cada
  // ponto do chão. Sai em duas folhas, partidas em corte: a de trás da Aurora e a da frente. chave: não refaz a conta no mesmo instante.
  const PX=3,PY=3,ALTO=84,TOM32=N.map(c=>{const v=parseInt(c.slice(1),16);return(255<<24|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0;}),mantos={};
  function manto(nome,chave,x0,y0,W,A,corte,alt){
    const K=mantos[nome]||={folhas:[0,1].map(()=>{const c=document.createElement('canvas');c.width=W;c.height=A+ALTO;const g=c.getContext('2d'),d=g.createImageData(W,A+ALTO);return{c,g,d,px:new Uint32Array(d.data.buffer),suja:false};}),chave:null};
    if(K.chave===chave)return K;K.chave=chave;for(const f of K.folhas)if(f.suja){f.px.fill(0);f.suja=false;}
    const n=F(W/PX);let tras=new Float32Array(n),linha=new Float32Array(n);
    for(let y=0;y<A;y+=PY){const f=K.folhas[y0+y>=corte?1:0],px=f.px;let antes=0;
      for(let i=0;i<n;i++){const H=Math.min(ALTO-2,alt(x0+i*PX,y0+y));linha[i]=H;if(H>1.5){f.suja=true;
        // Luz do alto, à esquerda: o que sobe em relação ao vizinho de trás e da esquerda clareia.
        const v=ruido(i*PX*.13,(y-H)*.16),l=Math.max(.17+.42*v,.46+(H-tras[i])*.036+(H-antes)*.075+H*.0042+(v-.5)*.16)+(TAB[(i*7+y*13)&4095]-.5)*.07,q=clamp(l)*5.2,c=F(q)+(q%1>.6&&(i+(y/PY|0)&1)?1:0),topo=TOM32[clamp(c,1,5)],base=TOM32[clamp(c-1,1,4)],cima=y+ALTO-(H+.5|0),fim=y+ALTO+PY,x=i*PX;
        for(let j=cima,o=cima*W+x;j<fim;j++,o+=W){const p=j<cima+7?topo:base;px[o]=p;px[o+1]=p;px[o+2]=p;}}
        antes=H;}
      const z=tras;tras=linha;linha=z;}
    for(const f of K.folhas)f.g.putImageData(f.d,0,0);return K;
  }
  const folha=(g,K,x0,y0,qual)=>{if(K.folhas[qual].suja)g.drawImage(K.folhas[qual].c,x0,y0-ALTO);};
  function neve(g,f,t,E,frente){
    const X=f.T,q=E.p(f.c),de=X.chega-.42,ate=X.hit[2]+.3;if(t<de||t>X.cobre+.5)return;
    const pos=t<X.hit[0]?lerp(-330,6,span(t,de,X.hit[0])):lerp(6,215,span(t,X.hit[0],ate)),fim=span(t,X.hit[2]+.04,X.cobre+.5);
    const alt=(x,y)=>{const dx=x-q.x,dy=y-q.y,u=(dx*LADO.y-dy*LADO.x)/-DET,v=(dy*-DIR.x+dx*DIR.y)/DET,s=pos-Math.abs(v)*.32-8*Math.sin(v*.07+t*5)-u;if(s<0||s>270||Math.abs(v)>104)return 0;
      const crista=Math.exp(-(((s-24)/27)**2)),sobe=smooth(s/16),gomo=ruido((u-pos*.72)*.085+t*1.6,v*.085),miudo=ruido(u*.21-pos*.2,v*.21),borda=smooth((104-Math.abs(v))/34);
      return Math.max(0,((13+46*crista)*(.42+.85*gomo)+7*miudo-(s>70?(s-70)*.075:0))*sobe*borda-34*fim);};
    const x0=R(q.x)-249,y0=R(q.y)-150;folha(g,manto('avalanche',f.seed+':'+t+':'+x0+':'+y0,x0,y0,549,261,q.y+2,alt),x0,y0,frente?1:0);
    // Blocos que saltam da crista e caem adiante dela.
    for(let i=0;i<46;i++){const k=(t*1.9+h(i))%1,v=(h(i*3.7)-.5)*180,u=pos-Math.abs(v)*.32-10+k*44,x=q.x+u*DIR.x+v*LADO.x,y=q.y+u*DIR.y+v*LADO.y;if((y>=q.y+2)!==frente||fim>.4)continue;tufo(g,x,y-22*(1-k)-arco(k,20+16*h(i*7)),(1.5+3.5*h(i*9)**2)*(1-k*.5));}
    // O que a neve arrancou no caminho: tábuas, um galho de pinheiro e um lampião ainda aceso.
    if(t<ate)for(let i=0;i<7;i++){const u=pos-18-i*17,larg=(h(i*4.4)-.5)*120,x=q.x+u*DIR.x+larg*LADO.x,y=q.y+u*DIR.y+larg*LADO.y,z=30+18*Math.sin(t*8+i*2);if((y>=q.y+2)!==frente||fim>.3)continue;const a=t*7*(i%2?1:-1)+i,cx=x,cy=y-z;
      if(i===3){glow(g,cx,cy,22,'#ffa03c',.5);dot(g,cx-3,cy-4,'#141018',6,9);dot(g,cx-2,cy-2,LA[3],4,5);continue;}
      const comp=i%3===1?9:12;for(let j=-comp;j<=comp;j++){const px=cx+Math.cos(a)*j,py=cy+Math.sin(a)*j*.7;dot(g,px-1,py-1,'#1a1014',4,4);}for(let j=-comp+1;j<comp;j++){const px=cx+Math.cos(a)*j,py=cy+Math.sin(a)*j*.7;dot(g,px,py-1,i%3===1?(j%3?'#2e5a4c':'#5c8c6c'):j%5?'#7c5636':'#a87c50',2,2);}}
    // Pó que corre na frente de tudo.
    for(let i=0;i<70;i++){const u=pos+6+h(i)*46*(.5+.5*Math.sin(t*5+i)),larg=(h(i*3)-.5)*170,y=q.y+u*DIR.y+larg*LADO.y;if((y>=q.y+2)!==frente||fim>.5)continue;dot(g,q.x+u*DIR.x+larg*LADO.x,y-h(i*7)*34,N[3+i%3],i%4?2:3,2);}
  }
  under.carneiro_avalanche=(g,f,t,E)=>{const q=E.p(f.c);if(t>f.T.chega-.4&&t<f.T.hit[2]+.2){const k=span(t,f.T.chega-.4,f.T.hit[0]);sombra(g,q.x+70*(1-k),q.y-35*(1-k),110*k+10,.34);}neve(g,f,t,E,false);};
  over.carneiro_avalanche=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;
    // O berro: arcos que saem da boca e sobem para a montanha.
    for(let j=0;j<5;j++){const v=(t-X.urra-j*.1)/.6;if(v>0&&v<1)ring(g,o.x+d*44,o.y-58,8+80*sai(v),6+52*sai(v),N[v<.3?5:4],.2+v*.7,j,v<.4?2:1);}
    if(t>X.cobre-.34&&t<X.hit[3]){ // o monte se fecha sobre ela; de vez em quando, algo se mexe lá dentro
      const k=smooth(span(t,X.cobre-.34,X.cobre+.1)),luta=span(t,X.cobre+.25,X.hit[3]);
      const x0=R(q.x)-54,y0=R(q.y)-24;folha(g,manto('monte',t+':'+x0+':'+y0,x0,y0,108,54,-1e9,(x,y)=>{const a=(x-q.x)/50,b=(y-q.y-2)/21,r=a*a+b*b;if(r>=1)return 0;return k*((1-r)**.7*50*(.72+.4*ruido(x*.075,y*.15))+5*ruido(x*.2+9,y*.3))+luta*3.2*Math.sin(t*34+x*.12)*(1-r);}),x0,y0,1);
      const c=span(t,X.hit[3]-.36,X.hit[3]);if(c>0){glow(g,q.x,q.y-18,46,'#7ccaf0',.5*c);for(let i=0;i<26*c;i++){const u=(t*2+h(i))%1;dot(g,q.x+(h(i*3)-.5)*62*(1-u),q.y-6-h(i*7)*36,G[4],u>.5?2:1);}}}
    neve(g,f,t,E,true);
    X.hit.slice(0,3).forEach((a,i)=>{const v=t-a;if(v>=0){estrela(g,q.x+(i-1)*5,q.y-18,v,N,1.2);sparks(g,q.x,q.y-16,v,{n:14,c:N,v:130,seed:i+2,up:60});}});
    const v=t-X.hit[3];if(v>=0){estouro(g,q.x,q.y+2,v,{n:34,v:60,alto:128,r:8,life:.95,seed:15});estrela(g,q.x,q.y-22,v,G,2.2);estouro(g,q.x,q.y+2,v,{n:52,v:175,alto:74,r:9,life:1.05,seed:5});sparks(g,q.x,q.y-22,v,{n:38,c:G,v:210,up:150,seed:8,life:.9});for(let j=0;j<3;j++){const u=(v-j*.07)/.6;if(u>0&&u<1)ring(g,q.x,q.y+3,16+110*sai(u),7+47*sai(u),G[u<.3?5:3],.15+u*.75,j,u<.4?3:1);}}
  };

  /* ---------- Bola de Neve ---------- */
  const naCurva=(f,u)=>{const P=f.curva,k=clamp(u)*(P.length-1),i=Math.min(P.length-2,F(k));return{x:lerp(P[i].x,P[i+1].x,k-i),y:lerp(P[i].y,P[i+1].y,k-i)};};
  under.carneiro_bola=(g,f,t,E)=>{
    const X=f.T,ida=span(t,X.go,X.hit[0]),k0=lerp(entra(ida),ida,.35),some=span(t,X.hit[1],X.end);
    // O sulco que ela deixa na neve da praça fica até o fim do golpe.
    if(some<1)for(let i=0;i<=70*k0;i++){if(h(i)<some)continue;const p=E.p(naCurva(f,i/70));dot(g,p.x-13,p.y-1,N[1],26,3);dot(g,p.x-11,p.y,N[0],22,2);dot(g,p.x-15,p.y-2,N[4],3,2);dot(g,p.x+12,p.y+1,N[3],3,2);}
    const c=u=>naCurva(f,(v=>lerp(entra(v),v,.35))(span(u,X.go,X.hit[0])));rastro(g,E,c,t,{de:X.go,ate:X.hit[0],n:4,r:6,passo:.022});rastro(g,E,correr(f,f.longe,f.stop,[X.recua,X.hit[1]],entra),t,{de:X.recua+.06,ate:X.hit[1],n:5,r:7,passo:.02,seed:90});
    if(t<X.go+.1){const o=E.p(f.home);for(let i=0;i<26;i++){const u=(t*3.2+h(i))%1,a=h(i*3)*Math.PI*(h(i)<.5?1:-1)*.4;tufo(g,o.x+Math.cos(a)*(26+52*u)*(i%2?1:-1),o.y+2-arco(u,12+16*h(i*5)),3.4*(1-u)*span(t,0,.15));}}
  };
  over.carneiro_bola=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?-1:1;
    X.hit.forEach((a,i)=>{const v=t-a;if(v<0)return;const p={x:lerp(s.x,q.x,.7),y:q.y-18};estrela(g,p.x,p.y,v,i?G:N,i?2:1.3);estouro(g,p.x,q.y,v,{n:(i?26:14)+f.n*4,v:i?130:80,alto:i?60:28,r:i?8:5,life:i?.95:.6,seed:i+3});sparks(g,p.x,p.y,v,{n:i?30:16,c:N,v:i?190:130,seed:i+5,up:i?110:60});if(i)for(let j=0;j<3;j++){const u=(v-j*.06)/.5;if(u>0&&u<1)ring(g,p.x,q.y+2,12+76*sai(u),5+33*sai(u),N[u<.3?5:3],.15+u*.75,j,u<.4?2:1);}});
    const z=t-X.home;if(z>=0){const o=E.p(f.home);estouro(g,o.x,o.y-20,z,{n:34,v:125,alto:46,r:8,life:.8,seed:12});}
    if(t>X.recua+.12&&t<X.hit[1])for(let i=0;i<12;i++){const u=(t*6+h(i))%1,e=E.p(correr(f,f.longe,f.stop,[X.recua,X.hit[1]],entra)(t));dot(g,e.x-d*(10+u*90),e.y-10-h(i*3)*52,N[u<.4?5:3],8+R(14*h(i)),1);}
  };

  /* ---------- Boneco Esquecido ---------- */
  const lado=(o,q)=>q.x<o.x?-1:1;
  over.bolada=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q),de={x:o.x+d*18,y:o.y-32};
    X.rel.forEach((a,i)=>{const big=i===2,r=big?8:4.5,z=big?78:15,at=k=>({x:lerp(de.x,q.x-d*3,k),y:lerp(de.y,q.y-(big?26:17),k)-Math.sin(k*Math.PI)*z}),k=span(t,a,X.hit[i]),v=t-X.hit[i];
      if(t<a&&t>a-.26){tufo(g,o.x-d*3,o.y-44,r*span(t,a-.26,a-.06));return;} // cresce na mão, atrás da cabeça
      if(t>=a&&v<0){for(let j=7;j>0;j--){const p=at(Math.max(0,k-j*.045));dot(g,p.x+(h(j+F(t*20))-.5)*r,p.y+(h(j*3)-.5)*r,N[j<3?5:j<5?4:3],j<4?2:1);}const p=at(k);if(big)sombra(g,lerp(o.x,q.x,k),lerp(o.y,q.y,k)+2,7+4*k,.4);tufo(g,p.x,p.y,r);}
      if(v>=0){const p=at(1);estrela(g,p.x,p.y,v,N,big?1.35:.7);estouro(g,p.x,p.y+(big?12:6),v,{n:big?17:8,v:big?78:42,alto:big?24:11,r:big?5:3,life:.5,seed:i+3});}});
  };
  over.cabecada=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q),de={x:o.x+d*8,y:o.y-46},pe={x:q.x-d*13,y:q.y-19},A0=d<0?0:Math.PI,cab=root.AuroraMountainArt?.cabeca;if(t<X.tira||t>X.pega+.03||!cab)return;
    const giro=(g,x,y,v,p2)=>{for(let j=1;j<6;j++){const p=p2(j*.022);g.globalAlpha=.55-j*.09;tufo(g,p.x,p.y,7-j);}g.globalAlpha=1;g.drawImage(cab(((v*17*-d)%TAU+TAU)%TAU),R(x)-17,R(y)-17);};
    const reta=(a,b,ini,fim,z)=>u=>{const k=span(u,ini,fim),e=sai(k)*.35+k*.65;return{x:lerp(a.x,b.x,e),y:lerp(a.y,b.y,e)-Math.sin(e*Math.PI)*z};};
    if(t<X.hit[0]){const p=reta(de,pe,X.tira,X.hit[0],16);giro(g,p(t).x,p(t).y,t,u=>p(t-u));}
    else if(t<X.hit[1]){const roda=u=>{const k=span(u,X.hit[0],X.hit[1]),a=A0-d*k*TAU,r=lerp(14,34,Math.sin(Math.min(1,k*1.06)*Math.PI));return{x:q.x+Math.cos(a)*r,y:q.y-20+Math.sin(a)*r*.36-arco(k,8),f:Math.sin(a)>=0};};
      emVolta(g,E,q,(g,frente)=>{const p=roda(t);if(p.f===frente)giro(g,p.x,p.y,t,u=>roda(t-u));});}
    else{const p=reta(pe,de,X.hit[1],X.pega,34);giro(g,p(t).x,p(t).y,t,u=>p(t-u));}
    X.hit.forEach((a,i)=>{const v=t-a;if(v>=0){estrela(g,pe.x,pe.y,v,N,1+i*.25);sparks(g,pe.x,pe.y,v,{n:14+i*6,c:N,v:125,seed:i+3,up:55});estouro(g,pe.x,pe.y+8,v,{n:7,v:46,alto:12,r:3,life:.45,seed:i+8});}});
  };

  /* ---------- Apaga-Velas ---------- */
  function chamaFria(g,x,y,H,L,t,seed,deita=0){for(let j=0;j<H;j++){const k=j/H,w=L*(k<.2?.7+k*1.5:(1-k)**.8),cx=x+Math.sin(j*.3-t*12+seed*5)*k*k*L*.8+deita*j;dot(g,cx-w,y-j,C[1],R(w*2)+1,1);if(w>1)dot(g,cx-w*.7,y-j,C[2],R(w*1.4),1);if(k<.6&&w>1.3)dot(g,cx-w*.42,y-j,C[3],Math.max(1,R(w*.84)),1);if(k<.34&&w>2)dot(g,cx-w*.2,y-j,C[4],Math.max(1,R(w*.4)),1);}}
  over.apagao=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),s=E.p(f.stop),d=lado(s,q),k=smooth(span(t,X.sopra,X.some+.06))*(1-smooth(span(t,X.hit[0]-.02,X.hit[0]+.1)));
    if(t<X.some)for(let i=0;i<34;i++){const u=(t*2.2+h(i))%1,a=h(i*3)*TAU,r=(1-u)*(40+44*h(i*5));dot(g,o.x+lado(o,q)*4+Math.cos(a)*r,o.y-58+Math.sin(a)*r*.7,LA[u<.5?2:3],u>.6?2:1);} // a luz de tudo entra no cone
    if(k>0){ // o escuro fecha em volta da Aurora, em pontos: resta só um círculo de luar
      for(let n=0;n<4;n++){g.fillStyle='rgba(3,5,16,'+(1-(1-k*.88)**.25).toFixed(3)+')';const raio=lerp(190,34,k)+n*6,cy=q.y-16,X0=q.x-460,X1=q.x+460;for(let y=R(cy-330);y<cy+330;y+=2){const b=(y-cy)/(raio*.8),w=Math.abs(b)<1?Math.sqrt(1-b*b)*raio:0,jj=0;if(!w){g.fillRect(R(X0),y,920,2);continue;}g.fillRect(R(X0),y,R(q.x-w+jj-X0),2);g.fillRect(R(q.x+w+jj),y,R(X1-q.x-w-jj),2);}}
      // Olhos: abrem, piscam e somem, cada vez mais perto.
      [[74*d,-46],[-66*d,-34],[-d*4,-74]].forEach(([x,y],i)=>{const v=t-X.olhos[i];if(v<0||v>.27)return;const a=v<.05?v/.05:v>.2?1-(v-.2)/.07:1,H=Math.max(1,R(4*a));for(const e of[-5,4]){glow(g,q.x+x+e+1,q.y+y,14,'#6cc0f4',.5*a);dot(g,q.x+x+e-1,q.y+y-H/2-1,C[2],5,H+2);dot(g,q.x+x+e,q.y+y-H/2,C[4],3,H);}for(let j=0;j<5;j++)dot(g,q.x+x-6+j*3,q.y+y+8+(j%2),C[3],2,1);});}
    if(t>X.surge&&t<X.hit[0])glow(g,s.x+d*4,s.y-54,34,'#6cc0f4',.55);
    const v=t-X.hit[0];if(v>=0){const p={x:q.x-d*7,y:q.y-20};estrela(g,p.x,p.y,v,C,1.6);sparks(g,p.x,p.y,v,{n:24,c:C,v:155,seed:6,up:70});for(let j=0;j<2;j++){const u=(v-j*.06)/.42;if(u>0&&u<1)ring(g,p.x,p.y,8+42*sai(u),6+30*sai(u),C[u<.3?5:3],.15+u*.75,j,u<.4?2:1);}for(let i=0;i<8;i++){const u=(v-h(i)*.08)/(.45+.3*h(i*3));if(u>0&&u<1)chamaFria(g,p.x+(h(i*5)-.5)*34*sai(u),p.y+14-26*u,R(13*(1-u))+2,4*(1-u)+1,t,i);}}
    const z=t-X.home;if(z>=0&&z<.5)for(let i=0;i<30;i++){const u=z/(.3+.2*h(i)),a=h(i*3)*TAU;if(u<1)dot(g,o.x+Math.cos(a)*46*sai(u),o.y-40+Math.sin(a)*34*sai(u),LA[u<.5?4:2],u<.5?2:1);}
  };
  over.geada=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q),de={x:o.x+d*12,y:o.y-50},pe={x:q.x,y:q.y-14};
    if(t<X.abre)for(let i=0;i<24;i++){const u=(t*2+h(i))%1,a=h(i*3)*TAU,r=(1-u)*42;dot(g,de.x+Math.cos(a)*r,de.y+Math.sin(a)*r*.7,C[u<.5?2:4],u>.6?2:1);}
    if(t>X.abre&&t<X.fim+.4){const L=[];for(let i=0;i<78;i++){const p=.34+.12*h(i*3),ini=X.abre+(i/78)*(X.fim-X.abre),k=(t-ini)/p;if(k<=0||k>=1)continue;const ond=Math.sin(k*8-t*16+i)*5*k;L.push([lerp(de.x,pe.x+d*10*h(i*7),k)+(h(i*5)-.5)*16*k,lerp(de.y,pe.y+(h(i*9)-.4)*20,k)+ond,k,i]);}
      for(const [x,y,k,i]of L)chamaFria(g,x,y+6,R(9+15*Math.sin(k*2.6)),2.5+6*Math.sin(k*2.7),t,i,d*.95);glow(g,lerp(de.x,pe.x,.6),lerp(de.y,pe.y,.6),70,'#3e74d0',.35);}
    X.hit.forEach((a,i)=>{const v=t-a;if(v<0)return;const big=i===2;estrela(g,pe.x-d*4,pe.y,v,C,big?1.35:.75);sparks(g,pe.x,pe.y,v,{n:big?20:9,c:C,v:big?140:95,seed:i+4,up:50});if(big)cristais(g,q.x,q.y+5,v,false);});
    // A geada que fica subindo pelos pés dela.
    if(t>X.hit[0]&&t<X.end)emVolta(g,E,q,(g,frente)=>{for(let i=0;i<22;i++){const a=i/22*TAU;if((Math.sin(a)>=0)!==frente)continue;const k=span(t,X.hit[0]+h(i)*.4,X.hit[2])*(1-span(t,X.fim+h(i*3)*.25,X.end));if(k>.1)sincelo(g,q.x+Math.cos(a)*15,q.y+2+Math.sin(a)*6,(5+7*h(i*7))*k,true);}});
  };
  root.AuroraCarneiro={tufo,estouro,sincelo,N,G,C};
})(window);

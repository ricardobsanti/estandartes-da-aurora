/* Arte do Monge do Sino Mudo (0.62): o corpo (assets/monge.png, pintado por tools/battle-frames/monge.py), as cenas dos golpes dele e as da
 * escolta do campanário (Noviço Oco e Badalo). O som se vê: anéis de bronze quando algo toca, azul quando o silêncio leva alguma coisa.
 * O que passa por trás da Aurora vai em under ou na metade de trás de Fx.volta. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {sparks,estrela,poeira,over,under}=S.kit,R=Math.round,F=Math.floor,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,entra=k=>clamp(k)**2,span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z;
  const B=['#2a1a14','#5e4424','#a07838','#e0b860','#fff0b8','#ffffff'],G=['#0e2244','#1a4474','#2e70a4','#58a4cc','#9cd8ea','#e8fbff'],V=['#1a1430','#3a2c5c','#6a5a94','#a094c4','#dcd4f0','#ffffff'];
  const glow=(g,x,y,r,c,a)=>a>0&&root.AuroraLumen?.glow(g,x,y,r,c,a),put=(...a)=>root.AuroraAbbey?.put(...a),emVolta=(g,E,q,draw)=>Fx.volta(g,E.hero,q.x,q.y,draw);
  const sombra=(g,x,y,rx,a)=>{const ry=rx*.42;g.fillStyle='rgba(6,8,22,'+a+')';for(let j=-R(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2),1);}};
  // Anéis de som no chão, um atrás do outro; de pé, abrem em volta de um ponto no ar.
  function som(g,x,y,t,{n=3,r=70,c=B,vida=.6,passo=.09,pe=false,r0=8}={}){for(let j=0;j<n;j++){const u=(t-j*passo)/vida;if(u<=0||u>=1)continue;const a=r0+r*sai(u);ring(g,x,y,a,a*(pe?.8:.47),c[u<.25?5:u<.5?4:u<.75?3:2],.05+u*.75,j*5,u<.4?2:1);}}
  // Cacos de bronze que saltam, giram e caem.
  function cacos(g,x,y,t,{n=14,v=110,alto=46,seed=1,life=.9}={}){if(t<0||t>life*1.3)return;for(let i=0;i<n;i++){const l=life*(.6+.6*h(i*7+seed)),k=t/l;if(k>=1)continue;const a=(i+h(i+seed))/n*TAU,d=v*(.35+.7*h(i*3+seed))*sai(k)*life,z=arco(k*1.05,alto*(.4+h(i*5+seed))),m=1+R(3*h(i*11+seed)*(1-k*.6)),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.46-z,f=F(t*14+i)%3;dot(g,X-1,Y-1,B[0],m+2,m+2);dot(g,X,Y,B[2+f],m,m);dot(g,X,Y,B[4],f?m:1,1);}}

  /* ---------- Corpo ---------- */
  const W=178,H=155,COLS=12,AX=97,AY=136,CLIPS={sleep:[0,10],wake:[10,14],idle:[24,14],fury:[38,12],walk:[50,12],ergue:[62,10],bate:[72,11],arma:[83,7],varre:[90,10],puxa:[100,14],pega:[114,8],cala:[122,12],abre:[134,9],casting:[143,12],reza:[155,6],still:[161,12],stagger:[173,10],hurt:[183,1],dying:[184,14]};
  Art.register('monge',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/monge.png?v=0.65.1',head:[-3,-76],face:[82,52]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,F(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:F(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.5);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',4);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&st!=='cast')return CLIPS.hurt[0];
    if(st==='cast'||st==='casting'||st==='release')return loop('casting',10);
    if(st==='still')return loop('still',8);
    if(st==='stagger')return loop('stagger',9);
    return f?.fury?loop('fury',11):loop('idle',9);
  }
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),L=Art.build('monge'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-1.35)/.85):0;
    if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),flash=time-(e.hitAt??-9)<.07,lift=e.lift||0,x=R(q.x+dx),y=R(q.y+dy-lift),st=e.state,clip=st==='cena'?e.clip[0]:st,calado=f?.cast?.move==='silencio';
    const paint=(img,fr,px,py)=>{const sx=fr%COLS*W,sy=F(fr/COLS)*H;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,sx,sy,W,H,px-AX,py-AY,W,H);};
    if(death<1)Art.shadow(g,R(q.x),R(q.y),R(30*(1-death)*(1-Math.min(.6,lift/120))));
    if(death>0){ // o hábito vira neve; o sino da cabeça fica por último e toca, enfim, uma vez
      const sx=n%COLS*W,sy=F(n/COLS)*H;g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      for(let j=0;j<H;j+=4)for(let i=0;i<W;i+=4){const v=h(i*.7+j*1.9),c=death*1.45-v;if(c>.35)continue;g.drawImage(L.sheet,sx+i,sy+j,4,Math.min(4,H-j),i-AX+(c>0?R(c*18):0),j-AY-(c>0?R(c*c*130):0),4,Math.min(4,H-j));}g.restore();
      for(let i=0;i<34;i++){const v=(death-h(i)*.6)*1.9;if(v<0||v>1)continue;g.globalAlpha=1-v;dot(g,x+(h(i*3)-.5)*80+v*20,y-20*h(i*5)-60*v,i%3?G[5]:B[4],v<.5?2:1);g.globalAlpha=1;}
      som(g,x-20*s,y-10,death*.85,{n:4,r:110,vida:.7});glow(g,x,y-14,60,'#ffd890',.5*(1-death));return;
    }
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced||e.dying>=0)return;
    if(st==='sleep'){for(let i=0;i<3;i++){const k=(time*.22+i/3)%1;g.globalAlpha=(1-k)*.7;dot(g,x+(-6+Math.sin(k*5+i)*5)*s,y-60-k*28,V[4],2,1);g.globalAlpha=1;}return;} // o fôlego que sai do sino
    if(st==='wake'){const t=(e.t||0)-.3;som(g,x,y,t,{n:3,r:80});poeira(g,x,y,t,{n:40,v:100,c:G});return;}
    if(['idle','fury','casting','still','hurt'].includes(clip)||st==='idle')glow(g,x-8*s,y-67,f?.fury?17:13,f?.fury?'#ff5a5a':'#8ad4f4',.34+.1*Math.sin(time*5));
    if(calado)for(let i=0;i<16;i++){const k=(time*.55+i/16)%1,a=i*2.4+k*3,r=64*(1-k)+6;g.globalAlpha=Math.sin(k*Math.PI)*.9;dot(g,x+Math.cos(a)*r,y-76*k+Math.sin(a)*r*.4,i%3?G[4]:G[5],k<.6?2:1);g.globalAlpha=1;} // todo som da sala vai para dentro do sino
    else if(clip==='casting')for(let j=0;j<2;j++){const u=(time*.8+j/2)%1;g.globalAlpha=(1-u)*.8;ring(g,x-3*s,y-76,10+30*u,7+22*u,B[u<.5?4:3],.3+.5*u,j,1);g.globalAlpha=1;}
  }
  function light(at,e,b,time){
    if(e.state==='sleep'||!b)return at(e,0,40,78+3*Math.sin(time*2),[96,116,170]);
    const f=b.boss;at(e,-6,60,(f?.fury?116:100)+Math.sin(time*5)*3,f?.cast?.move==='silencio'?[70,120,190]:f?.fury?[206,96,96]:[190,156,104]);
  }
  const correr=(a,b,X,ea=smooth)=>t=>{const k=ea(span(t,X[0],X[1]));return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)};},sino=(o,d)=>({x:o.x+d*3,y:o.y-76});

  /* ---------- Badalo Arrancado ---------- */
  under.monge_martelo=(g,f,t,E)=>{
    const X=f.T;for(const [de,ate,a,b,seed]of [[X.go,X.hit[0]-.24,f.home,f.stop,0],[X.back,X.home,f.stop,f.home,60]]){const onde=correr(a,b,[de,ate]);for(let s=de,i=0;s<Math.min(t,ate);s+=.04,i++){const k=(t-s)/.6;if(k>=1)continue;const p=E.p(onde(s));dot(g,p.x+(h(i+seed)-.5)*34,p.y+(h(i*3+seed)-.5)*10-6*k,G[k<.4?5:3],k<.4?2:1,1);}} // a barra gelada do hábito risca o piso
    const v=t-X.hit[2];if(v>0&&v<1.1){const q=E.p(f.c);for(let i=0;i<11;i++){const a=i/11*TAU,L=(16+24*h(i))*sai(v*9);for(let m=5;m<L;m++)if(h(m*.7+i)>span(v,.4,1.1))dot(g,q.x+Math.cos(a+.12*Math.sin(m*.5))*m,q.y+3+Math.sin(a)*m*.46,m%5?'#080c1c':'#3a4a6c');}}
  };
  over.monge_martelo=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?-1:1,p={x:q.x,y:q.y-16};
    X.hit.forEach((a,i)=>{const v=t-a,big=i===2;
      if(v>-.14&&v<.16)for(let j=0;j<26;j++){const k=(big?span(v,-.17,-.03):span(v,-.14,.03))-j*.026;if(k<0)continue;let x,y;if(big){const w=lerp(-1.1,2.15,k);x=s.x+d*Math.sin(w)*46;y=s.y-34-Math.cos(w)*50;}else{const w=lerp(2.5,-.9,i?1-k:k);x=s.x+d*Math.cos(w)*50;y=s.y-24+Math.sin(w)*34;}
        const m=(big?7:5)*(1-j/28);dot(g,x-m/2,y-m/2,B[j<4?5:j<10?4:j<17?3:2],Math.ceil(m),Math.ceil(m));} // a bola de bronze deixa um rastro que afina
      if(v<0)return;estrela(g,p.x,p.y,v,B,big?2.2:1.2);sparks(g,p.x,p.y,v,{n:big?34:15,c:B,v:big?200:130,seed:i+3,up:big?110:50});som(g,q.x,q.y+3,v,{n:big?4:2,r:big?92:44});
      if(big){poeira(g,q.x,q.y,v,{n:70,v:140,c:G});cacos(g,q.x,q.y,v,{n:12,v:110,seed:4});glow(g,q.x,q.y-8,70,'#ffd890',Math.max(0,.6-v*1.6));}});
  };

  /* ---------- Corda do Céu ---------- */
  // Ângulo de um sino pendurado: quieto até puxarem, depois vai e volta cada vez menos.
  const balanco=(t,a)=>t<a?0:Math.exp(-(t-a)*2.4)*Math.sin((t-a)*13);
  over.monge_corda=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,fim=span(t,X.solta,X.end),desce=sai(span(t,X.pega,X.puxa[0]-.3)),puxao=X.puxa.reduce((s,a)=>Math.max(s,arco(span(t,a-.14,a+.22),9)),0);
    const cx=o.x+d*13,y1=lerp(o.y-330,o.y-34,desce)+puxao-300*entra(fim);for(let y=y1;y>o.y-360;y-=2){const w=Math.sin((o.y-y)*.03+t*5)*(1-desce)*4,i=F((y1-y)/2);dot(g,cx+w-1,y,'#1c1218',4,2);dot(g,cx+w+(i%3===0?1:0),y,i%3?'#b49468':'#7c5c40',2,2);if(y>y1-4)dot(g,cx+w-2,y,'#7c3048',6,3);}
    const X0=[-40,0,40],Z=[92,114,88],A=sai(span(t,.3,.8))*(1-entra(fim));
    X0.forEach((x,i)=>{const y=q.y-Z[i]-90*(1-A),b=balanco(t,X.puxa[i]),sx=q.x+x+b*9;if(A<=0)return;for(let j=0;j<60;j++)dot(g,lerp(q.x+x,sx,1-j/60),y-34-j*4,'#46587c',1,3);g.globalAlpha=A;put(g,'sinocai',0,sx,y);g.globalAlpha=1;
      const k=span(t,X.puxa[i]+.04,X.hit[i]);if(k>0&&k<1){glow(g,sx,y-10,26,'#ffd890',.5);for(let j=0;j<4;j++){const u=clamp(k*1.15-j*.09);if(u<=0)continue;const yy=lerp(y,q.y-16,u),xx=lerp(sx,q.x,u),r=6+16*Math.sin(u*Math.PI*.7);ring(g,xx,yy,r,r*.4,B[j?3:5],.05,j,j?1:2);}} // o som desce em argolas
      const v=t-X.hit[i],big=i===2;if(v<0)return;estrela(g,q.x+[-4,4,0][i],q.y-18,v,B,big?2:1.1);sparks(g,q.x,q.y-18,v,{n:big?30:13,c:B,v:big?180:115,seed:i+5,up:big?90:45});som(g,q.x,q.y+3,v,{n:big?4:2,r:big?84:40});});
  };

  /* ---------- Voto de Silêncio ---------- */
  over.monge_voto=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,m=sino(o,d),b={x:q.x,y:q.y-22};
    if(t<X.vai){const k=span(t,X.cala,X.vai);for(let j=0;j<3;j++){const u=(k*1.5-j*.2);if(u>0&&u<1)ring(g,m.x+d*7,m.y+9,40*(1-u)+4,30*(1-u)+3,G[u<.5?3:5],.2,j,1);}glow(g,m.x+d*7,m.y+9,30,'#8ad4f4',.5*k);}
    const k=span(t,X.vai,X.hit[0]);if(k>0&&k<1){ // o silêncio atravessa: um anel que apaga o que toca
      for(let j=0;j<9;j++){const u=clamp(k*k*1.1-j*.03);if(u<=0)continue;const x=lerp(m.x,b.x,u),y=lerp(m.y,b.y,u)-arco(u,20),r=9+6*u-j*.7;for(let i=0;i<22;i++){const a=i/22*TAU+t*6;dot(g,x+Math.cos(a)*r*.5,y+Math.sin(a)*r,G[j<2?5:j<5?4:2],j<3?2:1);}}}
    const v=t-X.hit[0];if(v<0)return;
    estrela(g,b.x,b.y,v,G,1.7);sparks(g,b.x,b.y,v,{n:22,c:G,v:140,seed:4,up:50});
    // A voz sai dela em sinais de luz e volta para dentro do sino do Monge.
    for(let i=0;i<22;i++){const u=span(v,.05+h(i)*.3,.6+h(i)*.4);if(u<=0||u>=1)continue;const x=lerp(b.x+(h(i*3)-.5)*16,m.x,entra(u)*.6+u*.4),y=lerp(b.y,m.y,u)-arco(u,26+22*h(i*5));const c=i%3?B[4]:B[5];dot(g,x,y,c,2,i%2?4:2);if(i%2)dot(g,x+2,y,c,2,1);}
    const fecha=span(v,.1,.5),some=1-span(v,.75,1);if(some>0)emVolta(g,E,q,(g,frente)=>{for(let j=0;j<2;j++)for(let i=0;i<30;i++){const a=i/30*TAU+t*(j?-3:3);if((Math.sin(a)>=0)!==frente||h(i+j*9)>some*1.4)continue;const r=lerp(38,12,fecha);dot(g,b.x+Math.cos(a)*r,b.y+4+j*7-3+Math.sin(a)*r*.38,G[frente?5:3],2,1);}});
  };

  /* ---------- Dobre Mudo ---------- */
  under.monge_dobre=(g,f,t,E)=>{const X=f.T,q=E.p(f.c);if(t>X.abre&&t<X.hit[0])sombra(g,q.x,q.y+2,lerp(8,42,span(t,X.abre,X.hit[0])),.3+.5*span(t,X.abre,X.hit[0]));
    X.hit.forEach((a,i)=>som(g,q.x,q.y+4,t-a,{n:i===3?5:3,r:i===3?150:96,r0:30,vida:.8}));};
  over.monge_dobre=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),o=E.p(f.home),d=q.x<o.x?-1:1;
    if(t<X.hit[3]){const cai=entra(span(t,X.cai-.46,X.hit[0])),y=q.y+12-340*(1-cai),v=[0,1,2].reduce((s,i)=>t>=X.hit[i]?t-X.hit[i]:s,9),treme=v<.5?Math.sin(v*62)*3*(1-v*2):0,pula=v<.18&&t<X.hit[0]+.2?arco(v/.18,5):0,i=t<X.hit[1]?0:t<X.hit[2]?1:2;
      if(cai>0){put(g,'sinogrande',i,q.x+treme,y-pula);if(cai<1)for(let j=0;j<12;j++)dot(g,q.x+(h(j)-.5)*66,y-96-h(j*3)*60,B[3],1,8+R(18*h(j*5)));}
      if(t>X.hit[0]){const luz=span(t,X.hit[2]+.2,X.hit[3]);for(let j=0;j<3;j++){const u=(v-j*.08)/.5;if(u>0&&u<1)ring(g,q.x,q.y-34,34+44*sai(u),40+30*sai(u),B[u<.4?5:3],.15+u*.7,j,u<.4?2:1);}
        if(luz>0){glow(g,q.x,q.y-34,70,'#ffe2a0',.55*luz);for(let j=0;j<14;j++){const a=j/14*TAU,k=(t*3+h(j))%1;dot(g,q.x+Math.cos(a)*(36+10*k),q.y-34+Math.sin(a)*(44+8*k),B[5],2);}} // a luz de dentro procura as rachaduras
        const c=t-X.hit[0];poeira(g,q.x,q.y+4,c,{n:80,v:150,c:G});}
      const m={x:o.x+d*30,y:o.y-44},z=span(t,X.hit[3]-.24,X.hit[3]);if(z>0)for(let j=0;j<18;j++){const u=z-j*.035;if(u>0)dot(g,lerp(m.x,q.x,u)-2,lerp(m.y,q.y-34,u)-arco(u,20)-2,B[j<4?5:j<10?4:2],j<6?5:3,j<6?5:3);}
      return;}
    const v=t-X.hit[3];estrela(g,q.x,q.y-32,v,B,2.8);sparks(g,q.x,q.y-34,v,{n:56,c:B,v:240,seed:9,up:140,life:1});cacos(g,q.x,q.y-10,v,{n:34,v:190,alto:90,seed:3,life:1.1});
    if(v<.9)for(let i=0;i<5;i++){const a=i/5*TAU+.6,k=v/.9;g.globalAlpha=1-k;put(g,'sinocai',5,q.x+Math.cos(a)*70*sai(k),q.y+Math.sin(a)*30*sai(k)-arco(k,46));g.globalAlpha=1;}
    for(let j=0;j<4;j++){const u=(v-j*.07)/.6;if(u>0&&u<1)ring(g,q.x,q.y-30,30+110*sai(u),26+80*sai(u),B[u<.4?5:3],.2+u*.7,j,u<.4?3:1);}glow(g,q.x,q.y-28,110,'#ffe2a0',Math.max(0,.8-v*1.7));
  };

  /* ---------- Grande Silêncio ---------- */
  under.monge_silencio=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),k=span(t,X.reza,X.apaga+.3)*(1-span(t,X.hit[3],X.hit[3]+.12));if(k>0){g.fillStyle='rgba(4,6,18,'+(.62*k).toFixed(3)+')';g.fillRect(-600,-600,2600,2200);}
    X.hit.slice(0,3).forEach((a,i)=>{const u=span(t,a-.42,a);if(u>0&&u<1)for(let j=0;j<4;j++){const r=(150-j*7)*(1-entra(u))+8;ring(g,q.x,q.y+3,r,r*.47,G[j?4-j:5],.03+j*.12,i*3+j,j?1:2);}}); // o silêncio se fecha em volta dela
    if(t>X.hit[3])som(g,q.x,q.y+3,t-X.hit[3],{n:7,r:230,vida:.95,passo:.07});
  };
  over.monge_silencio=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,m=sino(o,d);
    if(t<X.junta)for(let i=0;i<34;i++){const k=span(t,X.reza+h(i)*.3,X.apaga+h(i)*.3);if(k<=0)continue;const y=lerp(-40,30,h(i*3))*(1-.0*k);g.globalAlpha=.8*k;dot(g,q.x+(h(i)-.5)*230,q.y-20-y*2+Math.sin(i)*2,G[i%3?4:5],i%4?1:2);g.globalAlpha=1;} // a neve para no ar
    X.hit.slice(0,3).forEach((a,i)=>{const v=t-a;if(v<0||v>.42)return;const L=R(34*(1-v/.42)),p={x:q.x+[-5,5,0][i],y:q.y-[22,14,18][i]};dot(g,p.x-L,p.y,'#ffffff',L*2,v<.12?2:1);dot(g,p.x,p.y-L*.7,'#ffffff',v<.12?2:1,R(L*1.4));for(let j=0;j<10;j++){const n=h(j,i)*TAU,r=30*sai(v*2.4);dot(g,p.x+Math.cos(n)*r,p.y+Math.sin(n)*r*.6,G[4],1);}});
    const k=span(t,X.junta,X.hit[3]);if(k>0&&k<1){ // tudo o que foi calado se junta dentro do sino dele e sai de uma vez
      const vai=span(k,.72,1);if(vai<=0)for(let i=0;i<60;i++){const u=(k*2.2+h(i))%1,a=h(i*3)*TAU,r=(1-u)*(90+60*h(i*5));dot(g,m.x+Math.cos(a)*r,m.y+Math.sin(a)*r*.7,i%4?B[u>.6?5:3]:G[5],u>.7?1:2,i%2?1:3);}
      glow(g,lerp(m.x,q.x,vai),lerp(m.y,q.y-20,vai),30+40*k,'#ffd890',.8*k);const r=R(3+9*k);for(let j=-r;j<=r;j++){const w=R(Math.sqrt(r*r-j*j));dot(g,lerp(m.x,q.x,vai*vai)-w,lerp(m.y,q.y-20,vai*vai)+j,Math.abs(j)>r-2?B[3]:j<0?B[5]:B[4],w*2+1,1);}}
    const v=t-X.hit[3];if(v>=0){estrela(g,q.x,q.y-22,v,B,3);sparks(g,q.x,q.y-22,v,{n:70,c:B,v:260,seed:7,up:150,life:1.1});for(let j=0;j<5;j++){const u=(v-j*.06)/.65;if(u>0&&u<1)ring(g,q.x,q.y-22,16+150*sai(u),12+104*sai(u),B[u<.35?5:u<.6?4:2],.12+u*.75,j,u<.4?3:1);}glow(g,q.x,q.y-20,150,'#ffe2a0',Math.max(0,.85-v*1.5));
      for(let i=0;i<30;i++){const u=span(v,h(i)*.2,.7+h(i)*.5);if(u<=0||u>=1)continue;const a=h(i*3)*TAU,r=130*sai(u);dot(g,q.x+Math.cos(a)*r,q.y-24+Math.sin(a)*r*.6-20*u,B[u<.5?5:3],2,i%2?5:2);if(i%2)dot(g,q.x+Math.cos(a)*r+2,q.y-24+Math.sin(a)*r*.6-20*u,B[4],2,1);}} // as vozes voltam em forma de notas
  };

  /* ---------- Noviço Oco ---------- */
  under.sineta=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c),L=Math.hypot((q.x-o.x)/.943,(q.y-o.y)/.471);X.toca.forEach((a,i)=>{const u=(t-a)/(X.hit[i]-a);if(u<=0||u>1.35)return;for(let j=0;j<4;j++){const r=L*u-j*5;if(r<4)continue;g.globalAlpha=clamp(1.35-u)*2>1?1:clamp(1.35-u)*2;ring(g,o.x,o.y+2,r*.943,r*.471,G[5-j],.04+j*.14,i+j,j?1:2);}g.globalAlpha=1;});};
  over.sineta=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;X.toca.forEach((a,i)=>{const v=t-a;if(v>=0&&v<.4){glow(g,o.x+d*9,o.y-58,26,'#8ad4f4',.6*(1-v/.4));som(g,o.x+d*9,o.y-58,v,{n:2,r:18,c:G,vida:.35,pe:true,r0:3});}const z=t-X.hit[i];if(z<0)return;const big=i===2;estrela(g,q.x,q.y-16,z,G,big?1.6:1);sparks(g,q.x,q.y-16,z,{n:big?22:11,c:G,v:big?145:95,seed:i+2,up:big?70:40});});};
  under.habito=(g,f,t,E)=>{const X=f.T,vai=(a,b,de,ate)=>{const k=span(t,de,ate);if(k<=0||k>=1)return;for(let j=0;j<7;j++){const u=smooth(k-j*.04),p=E.p({x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u)});sombra(g,p.x+Math.sin(u*14+j)*5,p.y,14-j*1.6,.5-.06*j);}};vai(f.home,f.stop,X.cai-.05,X.some+.08);vai(f.stop,f.home,X.volta-.16,X.volta+.08);}; // só a sombra corre
  over.habito=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?-1:1;for(const [a,p]of[[X.some,s],[X.volta,E.p(f.home)]]){const v=t-a;if(v>0&&v<.7)for(let i=0;i<20;i++){const n=h(i)*TAU,k=v/.7;g.globalAlpha=1-k;dot(g,p.x+Math.cos(n)*(8+16*k),p.y+Math.sin(n)*6-46*k*h(i*3),i%3?V[4]:G[5],k<.4?2:1);g.globalAlpha=1;}}
    X.hit.forEach((a,i)=>{const v=t-a,big=i===1;if(v>-.08&&v<.18)for(let j=0;j<20;j++){const u=span(v,-.08,.06)-j*.03;if(u<0)continue;const w=i?lerp(1.4,-1.5,u):lerp(-1.6,1.3,u);dot(g,q.x-d*8+d*Math.cos(w)*22,q.y-20+Math.sin(w)*18,V[j<4?5:j<10?4:3],j<8?3:2,2);}if(v<0)return;estrela(g,q.x,q.y-18,v,V,big?1.6:1.1);sparks(g,q.x,q.y-18,v,{n:big?20:11,c:V,v:big?140:95,seed:i+6,up:55});});};

  /* ---------- Badalo ---------- */
  under.bigorna=(g,f,t,E)=>{const X=f.T,s=E.p(f.stop);if(t>X.arma+.2&&t<X.hit[0])sombra(g,s.x,s.y,lerp(24,14,span(t,X.arma+.2,X.hit[0])),.3+.3*span(t,X.arma+.2,X.hit[0]));X.hit.forEach((a,i)=>som(g,s.x,s.y+2,t-a,{n:i?4:3,r:i?74:56,r0:12}));[1,2].forEach(i=>{const p=E.p(f.pts[i]);som(g,p.x,p.y+1,t-X.passo[i-1]-X.dur,{n:1,r:22,vida:.4});});};
  over.bigorna=(g,f,t,E)=>{const X=f.T,s=E.p(f.stop),q=E.p(f.c);X.hit.forEach((a,i)=>{const v=t-a;if(v<0)return;estrela(g,lerp(s.x,q.x,.6),q.y-12,v,B,i?1.7:1.4);sparks(g,q.x,q.y-10,v,{n:i?24:17,c:B,v:i?155:125,seed:i+3,up:70});poeira(g,s.x,s.y,v,{n:40,v:105,c:G});cacos(g,s.x,s.y,v,{n:7,v:80,alto:28,seed:i+8});});};
  under.carrilhao=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c);X.pula.forEach((a,i)=>som(g,o.x,o.y+2,t-a-X.dur,{n:2,r:34+i*10,vida:.5}));X.hit.forEach((a,i)=>{const k=span(t,a-.42,a);if(k>0&&k<1)sombra(g,q.x+[-9,9,0][i],q.y+[3,-2,1][i],5+11*k,.25+.4*k);});};
  over.carrilhao=(g,f,t,E)=>{const X=f.T,q=E.p(f.c);X.hit.forEach((a,i)=>{const k=span(t,a-.4,a),x=q.x+[-9,9,0][i],y=q.y+[3,-2,1][i]-6,v=t-a,big=i===2;if(k>0&&k<1){put(g,'sinocai',0,x,y-260*(1-k*k));for(let j=0;j<5;j++)dot(g,x+(h(j,i)-.5)*22,y-260*(1-k*k)-36-20*h(j*3),B[3],1,8);}
    if(v<0)return;if(v<.34){g.globalAlpha=1-Math.max(0,v-.2)/.14;put(g,'sinocai',v<.08?1:v<.18?3:5,x,y+4);g.globalAlpha=1;}estrela(g,x,q.y-16,v,B,big?1.7:1.1);sparks(g,x,q.y-14,v,{n:big?24:12,c:B,v:big?155:105,seed:i+4,up:60});som(g,q.x,q.y+3,v,{n:big?3:2,r:big?66:36});cacos(g,x,q.y,v,{n:big?12:6,v:big?115:75,alto:30,seed:i*3+2});});};
})(typeof window==='undefined'?globalThis:window);

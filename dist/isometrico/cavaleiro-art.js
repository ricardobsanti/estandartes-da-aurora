/* Arte do Cavaleiro Roseira (0.55): o corpo (assets/cavaleiro.png, pintado por tools/battle-frames/cavaleiro.py) e as
 * cenas dos golpes dele, com os espinhos, as pétalas e a rosa de golpes.py (assets/golpes-rosa.png). Parado, é mais uma
 * armadura da sala: só o pó, uma pétala que cai e um brilho raro no elmo dizem que há alguém dentro. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,ray,hash:h}=Fx;
  const {put,once,burst,sparks,debris,estrela,fita,tuft,over,under}=S.kit,R=Math.round,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,span=(t,a,b)=>clamp((t-a)/(b-a));
  const V=S.tones('rose'),ROOT=['#131828','#38232b','#5c3d3c','#86604e','#c09a78'],INK='#131828';

  /* ---------- Corpo ---------- */
  const W=163,H=127,COLS=12,AX=100,AY=105,CLIPS={sleep:[0,6],wake:[6,12],idle:[18,10],fury:[28,8],walk:[36,8],ready:[44,5],charge:[49,6],thrust:[55,3],raise:[58,3],sweep:[61,4],back:[65,4],whip0:[69,4],whip1:[73,3],lift:[76,4],plant:[80,4],casting:[84,8],kneel:[92,5],vow:[97,6],rise:[103,7],stagger:[110,6],hurt:[116,1],dying:[117,8]};
  Art.register('cavaleiro',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/cavaleiro.png?v=0.60.0',head:[-2,-100],face:[82,17]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,Math.floor(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:Math.floor(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.05);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',2);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&!['cast','vow'].includes(st))return CLIPS.hurt[0];
    if(st==='vow')return loop('vow',7);
    if(st==='cast'||st==='casting'||st==='release')return loop('casting',9);
    if(st==='stagger')return loop('stagger',8);
    if(st==='walk')return loop('walk',10);
    return f?.fury?loop('fury',9):loop('idle',8);
  }
  let trail=[];
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),lift=e.lift||0,L=Art.build('cavaleiro'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-.62)/.9):0;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*4*f.recoil/.18);dy=R(d.y*2.4*f.recoil/.18);}
    Art.shadow(g,R(q.x+2*s),R(q.y-2),R(27*(1-death)));
    if(!L.ready)return;
    const n=pick(e,f,time,reduced),flash=w.time-(e.hitAt??-9)<.07,x=R(q.x+dx),y=R(q.y+dy-lift),alive=e.dying<0;
    const paint=(img,fr,px,py,cut=0)=>{const sx=fr%COLS*W,sy=Math.floor(fr/COLS)*H+cut;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H-cut,-AX,-AY+cut,W,H-cut);g.restore();}else g.drawImage(img,sx,sy,W,H-cut,px-AX,py-AY+cut,W,H-cut);};
    const fast=e.state==='cena'&&['charge','thrust'].includes(e.clip[0])&&!reduced;
    if(fast&&w.battle){const last=trail.at(-1);if(!last||time-last.at>.026)trail.push({at:time,n,px:x,py:y});}
    trail=trail.filter(r=>time-r.at<.16&&time>=r.at);
    if(fast)for(const r of trail){const d=Math.hypot(r.px-x,r.py-y);if(d<6||d>170)continue;g.globalAlpha=.24*(1-(time-r.at)/.16);paint(L.white,r.n,r.px,r.py);}
    g.globalAlpha=1;
    if(death>0){ // a armadura se desfaz em pétalas, de cima para baixo
      const cut=R(H*death);if(cut<H){g.globalAlpha=1-death*.5;paint(L.sheet,n,x,y,cut);g.globalAlpha=1;}
      for(let i=0;i<44;i++){const b=.35+h(i)*.6,v=death-b*.8;if(v<0||v>.55)continue;put(g,'rose','petala',(R(time*13+i*3)%16+16)%16,x-34+h(i*3)*70+Math.sin(time*3+i)*7+v*30,y-AY+H*b*.95-46*v+70*v*v);}
      return;
    }
    const votos=['vow'].includes(e.state)||e.state==='cena'&&['kneel','vow','rise'].includes(e.clip[0]),magia=['cast','casting','release'].includes(e.state)||e.state==='cena'&&['casting','plant'].includes(e.clip[0]);
    if(alive&&(votos||magia))root.AuroraLumen?.glow(g,x-6*s,y-36,58,'#ff6a5c',.26+.07*Math.sin(time*5));
    // Pétalas que giram em volta dele em fúria ou conjurando: passam por trás e voltam pela frente.
    const orbita=frente=>{if(reduced||!alive||!(f?.fury||votos||magia))return;const N=votos||magia?12:6,r=votos||magia?50:42;
      for(let i=0;i<N;i++){const a=time*(votos?2.2:1.5)+i/N*TAU;if((Math.sin(a)>=0)!==frente)continue;put(g,'rose','petala',((R(time*12+i*5)%16)+16)%16,x+Math.cos(a)*r,y-30-(i%3)*13+Math.sin(a)*r*.3+Math.sin(a*2+i)*3);}};
    orbita(false);
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced)return;
    if(e.state==='sleep'){
      const blink=(time%5.2)/.9;if(blink<1){const a=Math.sin(blink*Math.PI);g.globalAlpha=a;dot(g,x-11*s,y-78,'#ffb050',2,1);dot(g,x-6*s,y-79,'#ffb050',2,1);g.globalAlpha=1;root.AuroraLumen?.glow(g,x-8*s,y-78,14,'#ff7a3c',.5*a);}
      for(let i=0;i<4;i++){const k=(time*.14+i/4)%1;g.globalAlpha=Math.min(1,k*6,(1-k)*6);put(g,'rose','petala',(R(time*6+i*4)%16+16)%16,x+(i-1.5)*13+Math.sin(time*1.2+i*2)*9,y-92+k*94);}g.globalAlpha=1;return;}
    if(e.state==='wake'){const t=e.t||0;for(let i=0;i<46;i++){const b=h(i)*.5,v=t-b;if(v<0||v>.7)continue;dot(g,x-26+h(i*3)*52+(h(i*5)-.5)*40*v,y-88*h(i*7)-6+60*v*v,i%3?'#8a868c':'#c8c4c0',i%4?1:2);}} // o pó dos anos cai de uma vez
    if(f?.fury)for(let i=0;i<14;i++){const k=(time*.9+h(i))%1;dot(g,x-22+h(i*3)*50+Math.sin(time*4+i)*4,y-8-k*88,k<.4?'#ffd070':k<.7?V[3]:V[1],i%4?1:2);}
    if(votos)for(let i=0;i<22;i++){const k=(time*.7+h(i))%1,a=h(i*3)*TAU+k*2,r=(1-k)*64;dot(g,x-4*s+Math.cos(a)*r,y-34+Math.sin(a)*r*.6,k<.5?V[2]:V[4],k>.6?2:1);}
    orbita(true);
  }
  function light(at,e,b,time){
    const f=b?.boss;if(e.state==='sleep')return at(e,0,40,78,[96,110,150]);
    const hot=e.state!=='idle'&&e.state!=='stagger';at(e,-6,40,(hot?120:88)+Math.sin(time*7)*3,f?.fury?[226,108,98]:hot?[232,132,122]:[206,150,140]);
  }

  /* ---------- Ferramentas ---------- */
  const petalas=(g,x,y,t,o={})=>debris(g,'rose','petala',x,y,t,{n:16,v:120,up:110,grav:190,life:1.1,floor:22,spin:15,...o});
  // Ramo de roseira: contorno, casca, brilho de cima, farpas alternadas e folhas. As pontas são [x, y].
  function ramo(g,pts,w0,w1,{ponta=true}={}){
    const P=[];let run=0;for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],L=Math.max(1,Math.hypot(bx-ax,by-ay));for(let q=0;q<L;q+=1.4)P.push([ax+(bx-ax)*q/L,ay+(by-ay)*q/L,(bx-ax)/L,(by-ay)/L,run+q]);run+=L;}
    const N=P.length;if(N<2)return;const w=i=>lerp(w0,w1,i/N);
    for(let i=0;i<N;i++){const s=R(w(i))+2;dot(g,P[i][0]-s/2,P[i][1]-s/2,INK,s,s);}
    for(let i=4;i<N-2;i+=7){const [x,y,dx,dy]=P[i],s=(i/7|0)%2?1:-1,r=w(i)/2+1;for(let j=0;j<4;j++)dot(g,x-dy*s*(r+j)+dx*j*.6-1,y+dx*s*(r+j)+dy*j*.6-1,j<3?INK:ROOT[4],j<2?3:2);dot(g,x-dy*s*(r+1),y+dx*s*(r+1),ROOT[4]);dot(g,x-dy*s*(r+2),y+dx*s*(r+2),ROOT[4]);}
    for(let i=0;i<N;i++){const s=Math.max(1,R(w(i)));dot(g,P[i][0]-s/2,P[i][1]-s/2,ROOT[(i/5|0)%4===0?1:2],s,s);dot(g,P[i][0]-s/2,P[i][1]-s/2,ROOT[3],Math.max(1,s-2),1);}
    for(let i=10;i<N-6;i+=19){const [x,y]=P[i],s=i%2?1:-1;dot(g,x+s*3-2,y-4,INK,5,4);dot(g,x+s*3-1,y-3,'#4f7a4c',3,2);dot(g,x+s*3-1,y-3,'#9cb872',2,1);}
    if(ponta){const [x,y]=P[N-1];dot(g,x-3,y-3,INK,6,6);dot(g,x-2,y-2,V[2],4,4);dot(g,x-2,y-2,V[4],2,2);}
  }

  /* ---------- Investida ---------- */
  over.cavaleiro_investida=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop),n=E.p(f.near),q=E.p(f.c),d=q.x<o.x?-1:1;
    if(t<X.go){ // o vento junta pétalas na ponta da lança
      const k=span(t,.05,X.go),x=o.x+d*78,y=o.y-36;for(let i=0;i<26;i++){const u=(t*2.1+h(i))%1,a=h(i*3)*TAU+u*3,r=(1-u)*46*(.4+.6*k);if(i%4)dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.7,V[u<.5?2:4],u>.6?2:1);else put(g,'rose','petala',(R(t*20+i)%16+16)%16,x+Math.cos(a)*r,y+Math.sin(a)*r*.7);}
      if(t>X.ready-.1)for(let i=0;i<8;i++)tuft(g,'earth',o.x-d*(10+i*5+30*(t-X.ready)),o.y-1-h(i)*5,span(t,X.ready-.1+h(i)*.1,X.go+.2),i);
    }
    // Corrida: riscos de vento, poeira a cada passo e pétalas que ficam para trás.
    if(t>X.go&&t<X.hit[0]+.4){
      const k=clamp((t-X.go)/(X.hit[0]-X.go))**2,cx=lerp(o.x,s.x,k),cy=lerp(o.y,s.y,k),fade=1-span(t,X.hit[0],X.hit[0]+.16);
      for(let i=0;i<16&&fade>0;i++){const l=18+40*h(i),yy=cy-6-h(i*3)*70;g.globalAlpha=.6*fade;dot(g,cx-d*(16+h(i*7)*60)-(d>0?l:0),yy,i%3?V[3]:V[5],l,1);}g.globalAlpha=1;
      if(t<X.hit[0])for(let i=0;i<9;i++){const a=(i-4)*.2,r=16+8*Math.sin(t*40+i),x=cx+d*(98-Math.abs(a)*16),y=cy-36+Math.sin(a)*r*1.5;fita(g,[[x-d*34,y+a*22],[x-d*12,y+a*7],[x,y]],2.4,[V[1],V[3],V[5]]);}
      for(let i=0;i<20;i++){const at=X.go+h(i)*(X.hit[0]-X.go),v=t-at;if(v<0||v>.42)continue;const u=clamp((at-X.go)/(X.hit[0]-X.go))**2,x=lerp(o.x,s.x,u),y=lerp(o.y,s.y,u);if(i%2)tuft(g,'earth',x-d*v*24,y-2-8*v,v/.42,i);else put(g,'rose','petala',(R(t*18+i)%16+16)%16,x-d*v*30,y-14-h(i*3)*44+v*18);}
    }
    const v=t-X.hit[0];if(v>=0){const x=q.x-d*4,y=q.y-20;estrela(g,x,y,v,V,1.6);if(v<.14)fita(g,[[x-d*96,y-3],[x-d*30,y-1],[x+d*(20+240*v),y]],9*(1-v/.14)+1,[V[1],V[3],V[5]]);sparks(g,x,y,v,{n:26,c:V,v:190,seed:3,up:50});petalas(g,x,y,v,{seed:4,n:14,v:150});burst(g,'rose',x,y+4,v,{n:8,v:70,flat:.6,rise:10,life:.5,seed:5});}
    const u=t-X.cut;if(u>=0){ // arco largo da varrida, na altura do peito
      once(g,'rose','corte',q.x-d*16,q.y-22,u-.02,19,{from:8,n:8,flip:d<0});
      const z=t-X.hit[1];if(z>=0){estrela(g,q.x,q.y-18,z,V,1.8);ring(g,q.x,q.y+2,12+92*sai(z*2),4+34*sai(z*2),V[z<.14?5:3],.2+z*1.5,2,z<.16?3:1);sparks(g,q.x,q.y-18,z,{n:30,c:V,v:200,seed:8});petalas(g,q.x,q.y-18,z,{seed:9,n:24,v:190,up:150});burst(g,'earth',q.x,q.y+3,z,{n:12,v:100,flat:.4,rise:12,life:.7,seed:6});}
    }
    void n;
  };
  under.cavaleiro_investida=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop);if(t<X.go)return;const k=clamp((t-X.go)/(X.hit[0]-X.go))**2,some=1-span(t,X.back,X.end);if(some<=0)return;
    g.globalAlpha=.6*some;for(let i=0;i<120;i++){const u=i/120;if(u>k)break;if(h(i)<.25)continue;const x=lerp(o.x,s.x,u),y=lerp(o.y,s.y,u);dot(g,x,y+1+(h(i*3)-.5)*3,INK,3,1);dot(g,x,y+7+(h(i*5)-.5)*3,INK,3,1);}g.globalAlpha=1;
  };

  /* ---------- Chicote de espinhos ---------- */
  over.cavaleiro_chicote=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,alto={x:o.x-d*1,y:o.y-76},mao={x:o.x+d*33,y:o.y-52};
    // O ramo enrolado no ar, por trás da mão erguida, antes do estalo i. Depois do golpe o mesmo ramo recua até esta forma.
    const VOLTA=.34,laco=i=>{const ini=i?X.rel[i-1]+.2:.12,k=span(t,ini,X.rel[i]),abre=i?1:sai(k*1.6),pts=[];
      for(let j=0;j<=16;j++){const u=j/16,a=u*(3.6+2.4*k)+t*7,r=(5+16*u)*abre;pts.push([alto.x-d*(8+6*u*k)-d*Math.cos(a)*r,alto.y-6+Math.sin(a)*r*.7]);}return pts;};
    X.rel.forEach((rel,i)=>{
      const hit=X.hit[i],ini=i?X.rel[i-1]+VOLTA:.12,alvo={x:q.x+[-3,5,0][i],y:q.y-18+[-3,4,0][i]};
      if(t>=ini&&t<rel){ramo(g,laco(i),3.6,1.6);return;}
      const v=t-rel,ultimo=i===X.rel.length-1;if(v<0||v>(ultimo?.44:VOLTA))return;
      const k=v<hit-rel?sai(v/(hit-rel)):1-smooth((t-hit)/.3),lado=i%2?-1:1,m=ultimo?0:smooth(span(v,.17,VOLTA)),pts=[];if(ultimo&&k<=.03)return;
      for(let j=0;j<=16;j++){const u=j/16*k,onda=(Math.sin(u*8-v*30+i)*24+Math.sin(u*17-v*44)*7)*Math.sin(Math.min(1,u*1.05)*Math.PI)*(v<hit-rel?1.1:.8);pts.push([lerp(mao.x,alvo.x,u)-d*0,lerp(mao.y,alvo.y,u)-Math.sin(u*Math.PI)*(34*lado*(1-k*.55))+onda]);}
      if(v<.16){g.globalAlpha=.5;fita(g,pts,9,[V[0],V[2]]);g.globalAlpha=1;}
      if(m>0){const L=laco(i+1);for(let j=0;j<pts.length;j++)pts[j]=[lerp(pts[j][0],L[j][0],m),lerp(pts[j][1],L[j][1],m)];}
      ramo(g,pts,lerp(4.4,3.6,m),lerp(1.4,1.6,m));
    });
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;const x=q.x+[-3,5,0][i],y=q.y-18+[-3,4,0][i],a=[.6,-.7,.1][i];
      if(v<.2){const r=(20+i*7)*sai(v*12);for(const [w,c]of[[5,V[1]],[3,V[3]],[1.4,V[5]]])fita(g,[[x-Math.cos(a)*r,y-Math.sin(a)*r],[x,y],[x+Math.cos(a)*r,y+Math.sin(a)*r]],w*(1-v*3),[c],0);}
      estrela(g,x,y,v,V,.9+i*.35);sparks(g,x,y,v,{n:16+i*8,c:V,v:140+i*30,seed:i+3});petalas(g,x,y,v,{n:9+i*6,seed:i+6,v:110+i*30});debris(g,'rose','folha',x,y,v,{n:5,v:90,up:90,seed:i+2,floor:20});if(i===2)burst(g,'rose',x,y+8,v,{n:12,v:90,flat:.5,rise:14,life:.6,seed:4});});
  };

  /* ---------- Jardim de Espinhos ---------- */
  // Quadro de uma moita de espinhos: sobe, segura e murcha quando a cena manda.
  const moita=(v,fim)=>v<0?-1:v<.22?Math.floor(v*14):fim<0?(v<.3?3:4):fim<.27?5+Math.floor(fim*11):-1;
  const CERCO=[[-19,9],[20,-8],[1,13]];
  under.cavaleiro_roseiral=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,a={x:o.x+d*19,y:o.y},k=span(t,.06,X.hit[0]-.04);
    // Fenda acesa que corre da lança até a Aurora.
    const some=1-span(t,X.hit[3]+.1,X.end-.2);if(some>0)for(let i=0;i<130;i++){const u=i/129;if(u>k)break;const z=Math.sin(i*.42)*5+Math.sin(i*.17+1)*6,x=lerp(a.x,q.x,u),y=lerp(a.y,q.y+2,u)+z*.5;dot(g,x-1,y-1,INK,4,3);g.globalAlpha=some*(.5+.5*Math.sin(i*.3-t*14));dot(g,x,y,V[u>k-.08?5:3],2,1);g.globalAlpha=1;}
    const w=t-X.gaiola,z=t-X.hit[3];
    if(w>0&&z<0){const p=smooth(w/(X.hit[3]-X.gaiola));put(g,'rose','rosao',Math.min(5,Math.floor(p*6)),q.x,q.y+3);}
    else if(z>=0){const i=z<.12?6+Math.floor(z*25):z<.4?8:9+Math.floor((z-.4)*16);if(i<15)put(g,'rose','rosao',i,q.x,q.y+3);}
  };
  over.cavaleiro_roseiral=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,a={x:o.x+d*19,y:o.y},fim=t-X.gaiola-.1,z=t-X.hit[3];
    if(t<.3){ring(g,a.x,a.y,8+150*t,3+56*t,V[4],t*2,1,2);for(let i=0;i<8;i++)tuft(g,'earth',a.x+(h(i)-.5)*50,a.y-4*h(i*3),t/.3,i);}
    // Moitas que brotam em fila até ela.
    for(let i=0;i<6;i++){const u=(i+.7)/7.2,at=.12+u*(X.hit[0]-.2),n=moita(t-at,t-at-.5);if(n<0)continue;const x=lerp(a.x,q.x,u)+(i%2?7:-7),y=lerp(a.y,q.y,u)+(i%2?5:-3);put(g,'rose','espinho',(i%3)*8+n,x,y+4);const v=t-at;if(v<.3)burst(g,'earth',x,y+2,v,{n:4,v:34,flat:.4,rise:8,life:.3,seed:i});}
    // Em volta dela, três moitas e a gaiola: metade nasce atrás do corpo, metade na frente.
    Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{
      CERCO.forEach(([x,y],i)=>{if((y>0)!==frente)return;const n=moita(t-X.hit[i]+.1,fim);if(n>=0)put(g,'rose','espinho',((i+1)%3)*8+n,q.x+x,q.y+y);});
      const w=t-X.gaiola;if(w<0||z>.05)return;
      const N=11,k=sai(w/.5),fecha=smooth(span(t,X.gaiola+.3,X.hit[3]));
      for(let i=0;i<N;i++){const an=i/N*TAU+.3,c=Math.cos(an),s=Math.sin(an);if((s>=0)!==frente)continue;const r=46-14*fecha,pts=[];
        for(let j=0;j<=9;j++){const u=j/9*k,m=Math.cos(u*Math.PI*.5),bojo=1+.26*Math.sin(u*Math.PI)*(1-fecha*.5);pts.push([q.x+c*r*m*bojo+Math.sin(u*5+i+t*3)*2,q.y+3+s*r*.42*m-u*(74-6*fecha)]);}
        ramo(g,pts,4,1.8,{ponta:k<.98});}
      if(k>.95&&frente){const p=span(t,X.gaiola+.45,X.hit[3]);put(g,'rose','rosao',Math.min(1,Math.floor(p*2.2)),q.x,q.y-72);root.AuroraLumen?.glow(g,q.x,q.y-40,60,'#ff6a5c',.2+.4*p);}
    });
    X.hit.slice(0,3).forEach((hit,i)=>{const v=t-hit;if(v<0)return;const [x,y]=CERCO[i];estrela(g,q.x+x*.4,q.y-16,v,V,1);sparks(g,q.x+x*.4,q.y-16,v,{n:16,c:V,v:130,seed:i+3,up:70});petalas(g,q.x,q.y-14,v,{n:9,seed:i+7,v:100});burst(g,'earth',q.x+x,q.y+y,v,{n:6,v:50,flat:.4,rise:8,life:.45,seed:i+2});});
    if(z<0)return;
    // Estouro: a gaiola rebenta em espinhos e a rosa se abre inteira no chão.
    Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{if(!frente){const n=moita(z+.06,z-.34);if(n>=0)put(g,'rose','espinhoG',n,q.x,q.y-4);}else for(const [x,i]of[[-40,0],[38,1]]){const n=moita(z,z-.3);if(n>=0)put(g,'rose','espinho',i*8+n,q.x+x,q.y+12);}});
    estrela(g,q.x,q.y-22,z,V,2.6);for(const [i,b]of[[0,0],[1,.07],[2,.14]])ring(g,q.x,q.y+3,12+130*sai((z-b)*1.6),5+48*sai((z-b)*1.6),V[4-i],.12+z*1.2,i+2,z<.2?3:1);
    sparks(g,q.x,q.y-26,z,{n:40,c:V,v:230,life:.9,up:80});petalas(g,q.x,q.y-24,z,{n:46,v:230,up:210,life:1.4,seed:3,floor:34});debris(g,'rose','folha',q.x,q.y-24,z,{n:14,v:180,up:180,seed:5,floor:30});burst(g,'rose',q.x,q.y,z,{n:16,v:120,flat:.42,rise:18,life:.7,seed:21});
  };

  /* ---------- Juramento ---------- */
  under.cavaleiro_juramento=(g,f,t,E)=>{
    const X=f.T;for(const foe of f.list||[]){const q=E.p(foe.home),k=t-.25;if(k<0)continue;const n=k<.55?Math.floor(k*10):k<.9?5:9+Math.floor((k-.9)*14);if(n<15&&t<X.end)put(g,'rose','rosao',Math.min(n,14),q.x,q.y+2);}
    const o=E.p(f.home);ring(g,o.x,o.y+1,20+160*sai(t),8+60*sai(t),V[3],t,2,2);
  };
  over.cavaleiro_juramento=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),d=E.p(f.c).x<o.x?-1:1,tip={x:o.x+d*18,y:o.y-118},v=t-X.hit[0];
    if(t>.3&&t<1.4){const k=1-Math.abs(t-.85)/.55;for(let i=0;i<12;i++)ray(g,tip.x,tip.y,i*TAU/12+t,5,(i%2?16:32)*k,2.4*k,[V[2],V[4],V[5]]);root.AuroraLumen?.glow(g,tip.x,tip.y,58,'#ff8a70',.55*k);}
    for(const [j,foe]of(f.list||[]).entries()){const q=E.p(foe.home);
      // As pétalas voltam ao corpo caído e as raízes o põem de pé.
      if(v<.15)for(let i=0;i<34;i++){const u=(t-.15-h(i+j*9)*.45)/.45;if(u<0||u>1)continue;const a=h(i*3+j)*TAU+u*3.4,r=(1-u)*74;put(g,'rose','petala',(R(t*18+i*3)%16+16)%16,q.x+Math.cos(a)*r,q.y-20+Math.sin(a)*r*.5-10*u);}
      const b=t-.5;if(b>0){for(const [x,i]of[[-17,0],[16,1]]){const n=moita(b,v-.3);if(n>=0)put(g,'rose','espinho',i*8+n,q.x+x,q.y+5);}}
      if(v>=0){if(v<.5)for(let i=0;i<70;i++){const s=R((15-12*v)*(1-i/110));g.globalAlpha=(1-v*2)*.5*(1-i/80);dot(g,q.x-s,q.y+3-i,V[3],s*2,1);g.globalAlpha=(1-v*2)*.8*(1-i/80);dot(g,q.x-s*.4,q.y+3-i,V[5],R(s*.8),1);}g.globalAlpha=1;estrela(g,q.x,q.y-22,v,V,1.4);petalas(g,q.x,q.y-20,v,{n:18,seed:j+3,v:130});burst(g,'earth',q.x,q.y+2,v,{n:8,v:60,flat:.4,rise:8,life:.5,seed:j});}}
  };
})(window);

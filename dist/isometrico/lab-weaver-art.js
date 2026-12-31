/* Corpo e golpes da Tecelã do Esquecimento (assets/tecela.png, pintada por tools/battle-frames/tecela.py) e os fios que ela estica pelo campo.
 * O fio que está na vez é o mais próximo da Aurora: vibra, brilha e traz o seu berloque; os outros esperam atrás dele. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx,{sparks,estrela,poeira,over,under}=S.kit,smoothN=root.AuroraPixels.smooth,EL=root.AuroraLabArt.kit.EL;
  const R=Math.round,F=Math.floor,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,suave=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,entra=k=>clamp(k)**2,span=(t,a,b)=>clamp((t-a)/(b-a));
  const PANO=['#140e20','#2c1f40','#4a3868','#705894','#9c84bc','#c8b8dc'],OSSO=['#3a3440','#6a6068','#9c9088','#c8bca4','#e8dec4','#fffaea'],PRATA=['#1a1e30','#3c4660','#74849c','#b4c4d0','#f0f8fa','#ffffff'],LUZ=['#2c1450','#5a30a0','#8c58dc','#b48cf4','#dcc4ff','#ffffff'],MAD=['#160f12','#2e2224','#4e3a36','#745848','#9c7c60','#c4a480'];
  const glow=(g,x,y,r,c,a)=>a>0&&root.AuroraLumen?.glow(g,x,y,r,c,a),lado=(q,o)=>q.x<o.x?-1:1;
  const sombra=(g,x,y,rx,a)=>{const ry=rx*.42;g.fillStyle='rgba(6,5,12,'+a+')';for(let j=-R(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2),1);}};
  const escurece=(g,a)=>{if(a>.01){g.fillStyle='rgba(4,3,12,'+a.toFixed(3)+')';g.fillRect(-600,-600,2600,2200);}};
  // Linha com barriga e tremor: um fio esticado entre dois pontos.
  function fio(g,a,b,c,{barriga=0,treme=0,t=0,claro=null,w=1,passo=1}={}){const n=Math.max(4,R(Math.hypot(b.x-a.x,b.y-a.y)));for(let i=0;i<=n;i+=passo){const u=i/n,v=Math.sin(u*Math.PI),x=lerp(a.x,b.x,u)+Math.sin(t*46+u*9)*treme*v,y=lerp(a.y,b.y,u)+barriga*v;dot(g,x,y,claro&&i%23<3?claro:c,w,w);}}
  const BATE=(g,p,v,{c=PRATA,big=1,n=14,seed=1,up=50}={})=>{estrela(g,p.x,p.y,v,c,big);sparks(g,p.x,p.y,v,{n:R(n*big),c,v:80+55*big,seed,up});};
  // Fiapos que caem devagar, cada um enrolado de um jeito.
  function fiapos(g,x,y,v,{n=16,r=34,c=PANO,seed=1,life=1.2,sobe=26}={}){for(let i=0;i<n;i++){const k=v/(life*(.6+.5*h(i+seed)));if(k<=0||k>=1)continue;const a=h(i*3+seed)*TAU,X=x+Math.cos(a)*r*sai(k*1.6)*(.4+.7*h(i*5+seed))+Math.sin(k*6+i)*3,Y=y+Math.sin(a)*r*.4*sai(k*1.6)-sobe*Math.sin(Math.min(1,k*1.5)*Math.PI)*h(i*7)+k*k*30;g.globalAlpha=1-k*k;for(let m=0;m<5;m++)dot(g,X+m-2,Y+Math.sin(m*1.3+k*5+i)*1.6,c[2+(i+m)%4],1,1);}g.globalAlpha=1;}

  /* ---------- Corpo ---------- */
  const W=120,H=121,COLS=12,AX=65,AY=109,CLIPS={sleep:[0,10],wake:[10,14],idle:[24,14],fury:[38,12],walk:[50,10],arma:[60,7],lanca:[67,6],pega:[73,6],ergue:[79,8],crava:[87,6],desce:[93,6],tece:[99,12],abre:[111,9],mostra:[120,12],fecha:[132,10],stagger:[142,10],hurt:[152,1],dying:[153,16]};
  Art.register('tecela',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/tecela.png?v=0.65.0',head:[-2,-112],face:[50,17]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,F(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:F(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.9);if(st==='cena')return at(...e.clip);if(st==='sleep')return loop('sleep',5);if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&st!=='cast')return CLIPS.hurt[0];if(['cast','casting','release'].includes(st))return loop('mostra',9);if(st==='stagger')return loop('stagger',9);return f?.fury?loop('fury',10):loop('idle',8);
  }
  function draw(g,e,q,w,reduced){
    const time=w.time,b=w.battle,f=b?.foes.find(x=>x.e===e),L=Art.build('tecela'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,fim=e.dying>=0?clamp((e.dying-2)/.9):0;if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),x=R(q.x+dx),y=R(q.y+dy),sx=n%COLS*W,sy=F(n/COLS)*H,flash=time-(e.hitAt??-9)<.07,pinta=img=>{if(flip){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(img,sx,sy,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,sx,sy,W,H,x-AX,y-AY,W,H);};
    Art.shadow(g,R(q.x),R(q.y),R(30*(1-fim)));
    if(fim<1){g.globalAlpha=1-fim;pinta(flash?L.white:L.sheet);g.globalAlpha=1;}if(e.chilled>0&&!flash){g.globalAlpha=.13;pinta(L.white);g.globalAlpha=1;}
    if(e.dying>=0){ // a malha corre: o vestido vira fio, o fio vira nada, e uma casinha bordada fica por último
      for(let i=0;i<46;i++){const u=clamp((e.dying*.55-h(i)*.7)*1.4);if(u<=0||u>=1)continue;g.globalAlpha=1-u;const X=x+(h(i*3)-.5)*62,Y=y-8-h(i*5)*46-u*54;for(let m=0;m<7;m++)dot(g,X+Math.sin(u*5+m*.7+i)*5,Y+m*2,(i%4?PANO:OSSO)[3+m%2],1,2);}g.globalAlpha=1;
      const a=span(e.dying,1.2,1.8)*(1-span(e.dying,2.6,3));if(a>0){glow(g,x-6*s,y-26,46*a,'#d8b8ff',.5*a);glow(g,x-6*s,y-26,16*a,'#ffe0a0',.6*a);}return;}
    if(reduced)return;const st=e.state,clip=st==='cena'?e.clip[0]:st;
    if(st==='wake')poeira(g,x,y,(e.t||0)-.3,{n:30,v:80,c:PANO});
    if(['mostra','abre'].includes(clip)||f?.cast?.move==='mortalha')for(let i=0;i<14;i++){const u=(time*.4+h(i))%1;g.globalAlpha=Math.sin(u*Math.PI)*.8;const X=x+(h(i*3)-.5)*84,Y=y-34-u*54;dot(g,X,Y,LUZ[3+i%2],1+i%2,1);dot(g,X+2,Y+1,LUZ[2],2,1);}g.globalAlpha=1; // sinais de letra que se soltam do pano
    if(f?.fury){glow(g,x-6*s,y-76,20,'#b48cf4',.26+.08*Math.sin(time*7));}
    if(st==='sleep')for(let i=0;i<3;i++){const u=(time*.22+i/3)%1;g.globalAlpha=(1-u)*.6;dot(g,x-(18+u*16)*s,y-40+Math.sin(u*7+i)*4+u*30,PANO[4],2,1);}g.globalAlpha=1;
    if(b&&f)fios(g,b,x,y,b.home?lado(P2(b.home,e,q),{x}):-1,time);
  }
  const P2=(home,e,q)=>{const d=M.worldToScreen({x:home.x-e.x,y:home.y-e.y});return{x:q.x+d.x,y:q.y+d.y};};
  function light(at,e,b,time){if(e.state==='sleep'||!b)return at(e,0,40,64,[104,98,140]);if(e.dying>=0)return at(e,-6,30,70+40*span(e.dying,1.1,1.7),[214,184,255]);at(e,-4,56,b.boss.fury?112:92,b.boss.fury?[164,128,226]:[134,130,178]);}

  /* ---------- Fios ---------- */
  const BERLOQUE={fire:['...1...','..13...','..133..','.13431.','.13543.','.13553.','..133..'],water:['...1...','..131..','..141..','.13431.','.14543.','.13431.','..111..'],wind:['..1111.','.144441','.1111441','44444441','.111111.','.144441.','...1441'],earth:['..111..','.13441.','1344431','1343331','1333321','.13221.','..111..']};
  function berloque(g,x,y,el,a,grande){const T=EL[el];g.globalAlpha=a;const k=grande?2:1;if(grande){dot(g,x-9,y-9,T[0],18,18);dot(g,x-8,y-10,T[0],16,20);dot(g,x-10,y-8,T[0],20,16);}BERLOQUE[el].forEach((l,j)=>[...l].forEach((c,i)=>{if(c!=='.')dot(g,x+(i-3.5)*k,y+(j-3.5)*k,T[+c],k,k);}));g.globalAlpha=1;}
  const lugar=(x,d,i)=>x+d*(76-i*17);
  function fios(g,b,x,y,d,time){
    const Z=b.fios;if(!Z)return;const erro=clamp(1-(time-(Z.erro??-9))/.5),fundo=b.act&&(b.act.pet||b.act.hero)?.75:1;
    const um=(q,X,k,vez,a)=>{const T=EL[q.el],yb=y+9+(X-x)*-.12,yt=yb-138*k,tr=vez?.8+erro*3:erro*2.4;
      if(vez)glow(g,X,yb-62,30,T[3],.3+.08*Math.sin(time*5));
      g.globalAlpha=a;fio(g,{x:X-1,y:yb-6},{x:X-1,y:yt},T[0],{treme:tr,t:time,w:vez?4:3,passo:2});fio(g,{x:X,y:yb-6},{x:X,y:yt},T[vez?4:2],{treme:tr,t:time,claro:T[vez?5:3],w:vez?2:1,passo:1});
      for(let j=0;j<8;j++)dot(g,X-4,yb-7+j,j===0||j===7?MAD[4]:T[j%2?3:2],9,1);dot(g,X-5,yb-8,MAD[3],11,2);dot(g,X-5,yb+1,MAD[1],11,2); // o carretel que o prende ao chão
      if(k>.6)berloque(g,X,yb-(vez?64:52)+(vez?Math.sin(time*2.4)*2:0),q.el,a*(vez?1:.8),vez);g.globalAlpha=1;};
    Z.L.forEach((q,i)=>{const k=suave((time-q.nasce)/.45),m=suave((time-q.mudou)/.4),X=lerp(lugar(x,d,q.de),lugar(x,d,i),m);if(k>0)um(q,X,k,i===0,fundo*(i?.72:1));});
    for(const q of Z.mortos){const v=time-q.quebra;if(v>1.1)continue;const X=lugar(x,d,0),T=EL[q.el],k=sai(v*2.2),yb=y+2,ym=yb-62;for(const s of[-1,1]){const n=40*(1-k*.6);for(let i=0;i<n;i++){const u=i/n;g.globalAlpha=1-v/1.1;dot(g,X+Math.sin(u*5+v*15)*9*k*u,ym+s*(14*k+i*(1-k*.4)),T[u<.3?5:3],2,2);}}g.globalAlpha=1; // as duas pontas fogem uma da outra
      estrela(g,X,ym,v,T,2);sparks(g,X,ym,v,{n:26,c:T,v:140,seed:5,up:60});glow(g,X,ym,60,T[4],.7-v*2);}
    if(erro)for(let i=0;i<18;i++){const a=h(i)*TAU,r=10+44*(1-erro);g.globalAlpha=erro;dot(g,x+d*34+Math.cos(a)*r,y-60+Math.sin(a)*r,PANO[4],3,1);}g.globalAlpha=1;
  }

  /* ---------- Fio do Esquecimento ---------- */
  under.tece_retece=(g,f,t,E)=>{const X=f.T,o=E.p(f.home);for(let j=0;j<3;j++){const u=(t-X.prende-j*.08)/.6;if(u>0&&u<1)ring(g,o.x,o.y+2,12+76*sai(u),(12+76*sai(u))*.47,PANO[5-j],.1+u*.7,j,2);}};
  over.tece_retece=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(q,o),m={x:o.x+d*14,y:o.y-54};
    if(t<X.prende+.1){const k=span(t,.05,X.prende);for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.26,L=(26+90*k)*(.8+.3*h(i));fio(g,m,{x:m.x+Math.cos(a)*L*1.1,y:m.y+Math.sin(a)*L},Object.values(EL)[i%4][3],{barriga:8*Math.sin(t*9+i),t,treme:1.4,passo:1});}for(let i=0;i<20;i++){const u=(t*1.4+h(i))%1,a=h(i*3)*TAU;dot(g,m.x+Math.cos(a)*(1-u)*60,m.y+Math.sin(a)*(1-u)*50,PANO[4],2,1);}}
    const k=span(t,X.hit[0]-.2,X.hit[0]),v=t-X.hit[0];if(k>0&&v<.3){const p={x:lerp(m.x,q.x-d*-6,sai(k)),y:lerp(m.y,q.y-20,k)};for(const [c,w]of[[LUZ[1],4],[LUZ[3],2]])fio(g,m,p,c,{barriga:-46*(1-k)+10*Math.sin(v*40)*(v>0?1:0),t,w,claro:LUZ[5]});}BATE(g,{x:q.x,y:q.y-20},v,{c:LUZ,big:1.4});};

  /* ---------- Chuva de Agulhas ---------- */
  function agulha(g,x,y,a,L,w=1,brilho=false){const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<L;i++){const u=i/L,W=Math.max(1,R(w*(u<.12?.6:1-u*.55)));dot(g,x-c*(L-i)-(W>>1)-1,y-s*(L-i)-(W>>1),PRATA[0],W+2,W+1);}for(let i=0;i<L;i++){const u=i/L,W=Math.max(1,R(w*(u<.12?.6:1-u*.55)));dot(g,x-c*(L-i)-(W>>1),y-s*(L-i)-(W>>1),PRATA[brilho||i%9<3?4:3],W,W);}dot(g,x-c*L*.93-1,y-s*L*.93-1,PRATA[0],2,2);}
  const cai=(i,j)=>[(h(i*7+j,3)-.5)*34,(h(i*5+j,9)-.5)*14];
  under.tece_agulhas=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),k=span(t,X.grande,X.hit[3]);if(k>0&&k<1)sombra(g,q.x,q.y+1,26*k,.5*k);const v=t-X.hit[3];for(let j=0;j<3;j++){const u=(v-j*.07)/.6;if(u>0&&u<1)ring(g,q.x,q.y+3,12+84*sai(u),(12+84*sai(u))*.47,PRATA[4-j],.1+u*.7,j,2);}};
  over.tece_agulhas=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(q,o),m={x:o.x+d*38,y:o.y-54};
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){const [ax,ay]=cai(i,j),a=X.hit[i]+(j-3)*.012,k=span(t,X.solta+i*.1+j*.01,a),p={x:q.x+ax,y:q.y-4+ay},v=t-a,pos=u=>({x:lerp(m.x,p.x,u),y:lerp(m.y,p.y,u*u)-Math.sin(u*Math.PI)*78});
      if(k>0&&v<0){const A=pos(k),B=pos(k+.02),ang=Math.atan2(B.y-A.y,B.x-A.x);for(let n=1;n<9;n++){const z=pos(Math.max(0,k-n*.022));dot(g,z.x,z.y,PANO[n<4?4:2],1);}agulha(g,A.x,A.y,ang,17,2,true);}
      else if(v>=0&&v<.9){g.globalAlpha=clamp((.9-v)*3);agulha(g,p.x,p.y+3,1.25+(h(i+j)-.5)*.5+Math.sin(v*50)*.05*(1-v),15,2);g.globalAlpha=1;}}
    X.hit.slice(0,3).forEach((a,i)=>BATE(g,{x:q.x+[-8,8,0][i],y:q.y-[12,26,18][i]},t-a,{big:1.1,seed:i+2}));
    const k=span(t,X.grande,X.hit[3]),v=t-X.hit[3];if(k>0&&v<.62){const y=v<0?q.y-12-250*(1-entra(k)):q.y-2,a=Math.PI/2-d*.12,som=v>0?clamp((.62-v)*4):1;g.globalAlpha=som;const topo={x:q.x-Math.cos(a)*86,y:y-Math.sin(a)*86};
        fio(g,topo,{x:m.x-d*10,y:m.y-20},LUZ[2],{barriga:v<0?-30:18+16*v,t,treme:v>0?3*(1-v):0,claro:LUZ[4]});{const A=a+(v>0?Math.sin(v*44)*.03*(1-v*1.6):0),c=Math.cos(A),S2=Math.sin(A);agulha(g,q.x,y,A,92,7);for(let i=20;i<88;i++)dot(g,q.x-c*i-1,y-S2*i,PRATA[i%17<3?5:4],1,1);for(let i=76;i<86;i++)dot(g,q.x-c*i,y-S2*i,PRATA[0],2,1);}if(v<0)glow(g,q.x,y-40,40,'#cfe0f4',.4*k);g.globalAlpha=1;} // a grande vem com a linha enfiada
    BATE(g,{x:q.x,y:q.y-14},v,{big:2.6,seed:9,up:120});fiapos(g,q.x,q.y-20,v,{n:26,r:60,seed:4});if(v>=0)glow(g,q.x,q.y-20,90,'#dce8ff',.7-v*2);};

  /* ---------- Lançadeira ---------- */
  function nave(g,x,y,a,k=1){const c=Math.cos(a),s=Math.sin(a);for(let i=-15;i<=15;i++){const w=5.4*Math.sqrt(1-(i/15.6)**2)*k;for(let j=-w;j<=w;j+=.7){const miolo=Math.abs(i)<7&&Math.abs(j)<w*.55;dot(g,x+c*i*k-s*j,y+s*i*k+c*j,Math.abs(j)>w-1?MAD[0]:miolo?PANO[i&1?4:5]:MAD[clamp(F(3.4-j*.4),2,5)],1,1);}}for(const e of[-15,15])dot(g,x+c*e*k-1,y+s*e*k-1,'#f4dc98',2,2);}
  // O caminho: sai da mão, passa rente, dá uma volta inteira em torno da Aurora e volta pelo mesmo fio.
  function rota(t,X,m,q,d){if(t<X.hit[0]){const k=span(t,X.solta,X.hit[0]);return{x:lerp(m.x,q.x,k),y:lerp(m.y,q.y-22,k)-Math.sin(k*Math.PI)*20,s:1};}if(t<X.hit[1]){const k=span(t,X.hit[0],X.hit[1]),a=(d<0?0:Math.PI)+(k<.5?2*k*k:1-2*(1-k)**2)*TAU*(d<0?1:-1),r=54*Math.sin(Math.PI*clamp(k*1.02))**.7;return{x:q.x+Math.cos(a)*r,y:q.y-22+Math.sin(a)*r*.42,s:Math.sin(a)};}const k=span(t,X.hit[1],X.volta);return{x:lerp(q.x,m.x,k),y:lerp(q.y-18,m.y,k)-Math.sin(k*Math.PI)*30,s:1};}
  over.tece_lancadeira=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(q,o),m={x:o.x+d*36,y:o.y-58};
    if(t>X.solta&&t<X.volta+.1)Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{const desde=Math.max(X.solta,t<X.hit[1]?X.solta:X.hit[0]+.2);let a=rota(desde,X,m,q,d);for(let u=desde;u<t;u+=.008){const p=rota(u,X,m,q,d);if((p.s>=0)===frente){const v=(t-u)/.8;for(let n=0;n<3;n++)dot(g,lerp(a.x,p.x,n/3),lerp(a.y,p.y,n/3)+Math.sin(v*4)*3,LUZ[v<.12?5:v<.35?4:3],v<.2?2:1,v<.2?2:1);}a=p;}
        const p=rota(t,X,m,q,d),z=rota(t+.02,X,m,q,d);if((p.s>=0)===frente&&t<X.volta){glow(g,p.x,p.y,24,'#c8a8ff',.5);nave(g,p.x,p.y,Math.atan2(z.y-p.y,z.x-p.x),1.1);}});
    X.hit.forEach((a,i)=>{BATE(g,{x:q.x,y:q.y-20},t-a,{c:LUZ,big:i?2:1.2,seed:i+3,up:i?90:50});fiapos(g,q.x,q.y-22,t-a,{n:i?22:10,seed:i*5+1});});
    const v=t-X.hit[1];if(v>-.16&&v<.12)for(let j=0;j<3;j++){const r=lerp(30,11,span(v,-.16,.02));Fx.volta(g,E.hero,q.x,q.y,(g,fr)=>{for(let i=0;i<90;i++){const a=i/90*TAU;if((Math.sin(a)>=0)===fr)dot(g,q.x+Math.cos(a)*r,q.y-14-j*8+Math.sin(a)*r*.4,LUZ[4],2,1);}});}}; // as voltas do fio se fecham nela

  /* ---------- Mortalha de Nomes ---------- */
  // Pano velho: trama, dobras de larguras diferentes, barra desfiada e rostos que empurram o tecido por dentro. u corre pela largura, v vai de 0 (barra de cima) a 1.
  const DOBRA=u=>.55*Math.sin(u*7.3)+.3*Math.sin(u*17.1+1.7)+.24*Math.sin(u*29+.6),TRAMA=(x,y)=>((x&1)^(y&1))*.34+(h(x*7+y*131)-.5)*.5;
  function relevo(du,dv){ // du e dv em pixels a partir do meio do rosto: testa, órbitas fundas, nariz, boca aberta
    const r=(du/6.4)**2+(dv/8.6)**2;if(r>1.25)return null;if(r>1)return -1;if(((Math.abs(du)-2.6)/1.7)**2+((dv+1.6)/1.5)**2<1)return -2.3;if((du/1.6)**2+((dv-4.4)/2)**2<1)return -2.3;return 1.5-(du+dv)*.1-(Math.abs(du)<.8&&dv>-1&&dv<2?-.7:0)-r*.5;}
  function tinta(u,v,x,y,luz,rs){let c=1.75+DOBRA(u)*1.35+luz+TRAMA(x,y)-Math.abs(v-.45)*.7;for(const q of rs){const z=relevo((x-q.x)/q.k,y-q.y);if(z!=null)c=z<-2?0:2.5+z*.75+TRAMA(x,y)*.7;}return clamp(F(c),0,5);}
  function rolo(g,q,r,alt,gira,frente,t,aperta){
    const rs=[];if(frente)for(let i=0;i<6;i++){const a=((gira+i/6*TAU)%TAU+TAU)%TAU,s=Math.sin(a);if(s>.12)rs.push({x:q.x+Math.cos(a)*r,y:q.y+4+s*r*.4-alt*(.46+.16*(i%2)),k:Math.max(.25,s)});}
    for(let X=-R(r);X<=r;X++){const c=X/r,s=Math.sqrt(Math.max(0,1-c*c))*(frente?1:-1),a=Math.atan2(s,c),u=a-gira,franja=h(F(u*r*.8)*3+5),base=q.y+4+s*r*.4+DOBRA(u)*1.6,topo=base-alt-3*Math.sin(a*2+t*3)-2.4*DOBRA(u*.8),fim=base+franja*4-2,n=R(fim-topo),x=R(q.x+X);
      for(let j=0;j<n;j++){const y=R(topo+j);if(j>n-6&&franja>.55&&(x&1))continue;let k=tinta(u,j/n,x,y,(frente?-.2-c*.75-(Math.abs(c)>.86?.9:0):-1.5-c*.3),rs);if(j===0)k=frente?4:2;else if(j===4&&(x&3)<2)k=frente?4:2;dot(g,x,y,PANO[k],1,1);}
      if(aperta&&frente)for(const z of[.3,.55,.78]){const y=R(topo+n*z+s*3);dot(g,x,y,PANO[0],1,3);dot(g,x,y,LUZ[(x+F(t*40))%9<2?5:3],1,1);}}}
  const ondaDe=(u,v,t)=>Math.sin(u*4.2-t*11+v*1.5)*7+Math.sin(u*9-t*17)*2.4;
  function lencol(g,cx,cy,L,A,t){const rs=[-.68,-.22,.24,.7].map((u,i)=>({x:cx+u*L,y:cy+ondaDe(u,.5,t)+(i%2?6:-5),k:1}));
    for(let i=-R(L);i<=L;i++){const u=i/L,borda=Math.abs(u)>.94?h(i)*8:0,n=R(A+Math.sin(u*8+t*7)*4+h(i*3)*5-borda),x=R(cx+i);for(let j=0;j<n;j++){const v=j/n,y=R(cy-A/2+j+ondaDe(u,v,t));if(j>n-7&&h(i*3)>.5&&(x&1))continue;dot(g,x,y,PANO[j===0?4:tinta(u*2.4-t*.5,v,x,y,.3*Math.cos(u*4.2-t*11),rs)],1,1);}}}
  under.tece_mortalha=(g,f,t,E)=>{const X=f.T,q=E.p(f.c);escurece(g,.5*span(t,0,X.cobre)*(1-span(t,X.hit[3],X.hit[3]+.25)));const v=t-X.hit[3];if(t>X.cobre-.3&&v<0)sombra(g,q.x,q.y+3,44,.5);for(let j=0;j<5;j++){const u=(v-j*.07)/.75;if(u>0&&u<1)ring(g,q.x,q.y+3,14+150*sai(u),(14+150*sai(u))*.47,LUZ[5-j],.05+u*.8,j,2);}};
  over.tece_mortalha=(g,f,t,E)=>{const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(q,o),n=f.n||0,v=t-X.hit[3];
    const k=span(t,X.voa,X.cobre);
    if(k>0&&k<1){const cx=lerp(o.x,q.x,suave(k)),cy=lerp(o.y-46,q.y-40,suave(k))-Math.sin(k*Math.PI)*50,W2=lerp(44,40,k),A=lerp(44,58,k); // voa aberta, como um lençol no vento
      lencol(g,cx,cy,W2,A,t);glow(g,cx,cy,70,'#9a78d8',.3);}
    if(k>=1&&v<0){const f0=span(t,X.fecha,X.hit[3]-.1),bat=X.hit.slice(0,3).reduce((m,a)=>Math.max(m,t>=a?1-(t-a)/.22:0),0),r=lerp(42,15,suave(f0))-7*Math.max(0,bat)+Math.sin(t*50)*f0,alt=lerp(62,50,f0),gira=t*2.2+f0*f0*7;Fx.volta(g,E.hero,q.x,q.y,(g,fr)=>rolo(g,q,r,alt,gira,fr,t,f0>.3));
      if(f0>0){for(let i=0;i<3+n;i++){const a=i/(3+n);fio(g,{x:o.x+d*(20+8*a),y:o.y-90+26*a},{x:q.x+(a-.5)*22,y:q.y-52+a*38},i%2?LUZ[3]:OSSO[4],{t,treme:2*f0,barriga:-6*(1-f0),claro:LUZ[5]});}glow(g,q.x,q.y-26,50,'#b48cf4',.6*f0);}
      for(let i=0;i<22;i++){const u=(t*.9+h(i))%1,a=h(i*3)*TAU;g.globalAlpha=Math.sin(u*Math.PI);const X1=q.x+Math.cos(a+t)*(20+34*u),Y1=q.y-10-u*76;dot(g,X1,Y1,LUZ[4],2,1);dot(g,X1+(i%3),Y1+1,LUZ[3],1,2);if(i%2)dot(g,X1-1,Y1+3,LUZ[4],3,1);}g.globalAlpha=1;} // nomes que escapam pela trama
    X.hit.slice(0,3).forEach((a,i)=>BATE(g,{x:q.x+[-10,10,0][i],y:q.y-[18,34,26][i]},t-a,{c:LUZ,big:1.4,seed:i+2}));
    if(v>=0&&v<1.4){for(let i=0;i<34;i++){const a=h(i)*TAU,u=clamp(v/(.7+.6*h(i*5)));if(u>=1)continue;const r=(24+130*h(i*3))*sai(u),X1=q.x+Math.cos(a)*r,Y1=q.y-26+Math.sin(a)*r*.55+u*u*46-24*Math.sin(u*Math.PI),z=R(10*(1-u*.6));g.globalAlpha=1-u*u;for(let j=0;j<z;j++)dot(g,X1+Math.sin(j*.8+v*9+i)*3,Y1+j,PANO[2+(i+j)%4],4+(i%3)-(j>>2),1);}g.globalAlpha=1; // o pano se rasga em tiras
      estrela(g,q.x,q.y-22,v,LUZ,3.6+n*.3);sparks(g,q.x,q.y-22,v,{n:70,c:LUZ,v:260,seed:7,up:130,life:1.1});glow(g,q.x,q.y-22,170,'#cfaeff',1-v*1.7);}};
  root.AuroraLabWeaverArt={fios,berloque};
})(window);

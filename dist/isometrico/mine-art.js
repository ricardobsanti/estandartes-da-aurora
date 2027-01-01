/* Arte das minas (Capítulo IV): pedra quase preta, gelo escuro que ainda guarda luzes e, nas paredes, as lembranças presas. As salas estão em
 * mine-rooms.js, as regras em mine-rules.js e as peças em tools/battle-frames/mina.py (assets/mina.png). O lago é vivo: trincas, placas e água. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraMineRooms,Atlas=root.AuroraMineAtlas,Neve=root.AuroraSnowbound,M=root.AuroraRoomModel,Px=root.AuroraPixels,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit;
  const {smooth}=Px,{NEVE,GELO,css,laje,parede,pingente,nevoa}=Neve,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,src=document.currentScript?.src||location.href;
  const ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const ROCHA=ramp('0a0d1a 141a2e 212a44 34405e 4e5e7c 7482a0'),NEGRO=ramp('060a18 0b1428 12203c 1c3254 3c6c94 9cd4e8'),ALTO=168;
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/mina.png?v=0.66.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const q=Atlas[name][i];if(q)g.drawImage(sheet,q[0],q[1],q[2],q[3],R(x)+q[4],R(y)+q[5],q[2],q[3]);}
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  let sala=null,N=null;const da=room=>{root.AuroraSlope.da(room);sala=room;N=room.neve;return tone;},mundo=()=>root.auroraDungeon?.world?.room||sala;

  /* ---------- Chão ---------- */
  const trilha=(x,y)=>{let m=999;for(const L of N.trilhas||[])for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1));m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  function negro(x,y,e){ // gelo tão limpo que parece buraco: bolhas em colunas e, muito fundo, manchas de luz
    const a=smooth(x,y,58,7),t1=Math.abs(Math.sin(x*.043+Math.sin(y*.037+4)*2.1)+Math.sin(y*.052-x*.018)*.9);if(t1<.02)return NEGRO[4];if(t1<.05)return NEGRO[2];
    if(h(F(x/2),F(y/2),3)>.9955)return NEGRO[4];const f=smooth(x,y,34,19);return NEGRO[clamp(F(.3+a*1.7+e*.6+(f>.72?1:0)),0,3)];}
  // Trilhos: dois ferros e dormentes seguem cada ramo; as agulhas dos desvios são desenhadas ao vivo (vias).
  const FERRO=[[30,24,34],[84,62,58],[142,108,86]],TABUA=[[18,16,28],[42,36,50],[64,54,68]];
  const RV=root.AuroraRailRules,ramos=()=>N.linhas||(N.linhas=N.via.ramos.map(r=>RV.pontos(N.via,r)));
  function trilho(x,y){
    let m=1e9,pos=0;for(const L of ramos()){let s=0;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,e]=L[i],l=Math.hypot(c-a,e-b),u=clamp(((x-a)*(c-a)+(y-b)*(e-b))/(l*l)),d=Math.hypot(x-a-u*(c-a),y-b-u*(e-b));if(Math.abs(d-9)<1.5)return FERRO[Math.abs(d-9)<.7?2:1];if(d<m){m=d;pos=s+u*l;}s+=l;}}
    if(m>16)return null;const k=pos%17;return k<6?TABUA[k<1?0:k>4.6?1:2]:m<13?ROCHA[1]:null;}
  function tone(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,b=smooth(x,y,21,8);if(N.poco||N.nos){const c=root.AuroraShaftArt.tone(N,x,y,e,b);if(c)return c;}if(N.ninho){const c=root.AuroraNestArt.tone(x,y,e,b);if(c)return c;}if(N.espelho){const E=N.espelho,W=E.c*E.w,H=E.c*E.h,X=2*E.eixo-E.x-W,j=(b-.5)*5,m=Math.min(x-X,X+W-x,y-E.y,E.y+H-y)+8+j;if(m>0)return m<1.6?NEGRO[5]:m<3.4?NEGRO[1]:NEGRO[0];
      if(Math.abs(x-E.eixo)<7&&y>E.y-6&&y<E.y+H+6)return Math.abs(x-E.eixo)<1?NEGRO[5]:Math.abs(x-E.eixo)>5.6?ROCHA[0]:NEGRO[clamp(F(1+b*2+e),1,4)];
      if(x>E.x-1&&x<E.x+W+1&&y>E.y-1&&y<E.y+H+1){const u=(x-E.x+E.c*9)%E.c,v=(y-E.y+E.c*9)%E.c,d=Math.min(u,v,E.c-u,E.c-v),k=h(F((x-E.x)/E.c),F((y-E.y)/E.c),8);if(d<.8)return ROCHA[0];if(d<1.9)return NEGRO[u<2||v<2?4:2];return ROCHA[clamp(F(1.2+k*1.2+e*.7+smooth(x,y,18,4)*.7),1,3)];}}
    if(N.via){const c=trilho(x,y);if(c)return c;const a=Math.abs(x-N.via.agua)+(b-.5)*7;if(a<15)return a>13?ROCHA[4]:a>11?ROCHA[0]:NEGRO[clamp(F(.6+b*2+e),0,3)];}
    if(N.placas){const L=S.PLACAS,m=Math.min(x-L.x,L.x+L.c*L.w-x,y-L.y,L.y+L.c*L.h-y)+(b-.5)*6;if(m>0)return m<1.6?NEGRO[5]:m<3.4?NEGRO[1]:negro(x,y,e);if(m>-3)return ROCHA[4];if(m>-6)return ROCHA[0];}
    if(N.centro){const d=Math.hypot(x-N.centro[0],y-N.centro[1]);if(d<96){const an=(Math.atan2(y-N.centro[1],x-N.centro[0])+TAU)/TAU;if(d>92||Math.abs(d-62)<1.1)return ROCHA[0];if(Math.abs(d-78)<1.3)return NEGRO[4];
      const n=d<62?9:18,s=an*n,f=s-F(s);if(f<.03&&d>14)return ROCHA[0];if(d<14)return d>12?NEGRO[4]:NEGRO[2];return ROCHA[clamp(F(1.6+(h(F(s)%n,F(d/31),5)-.5)*1.6+e*.7+(f<.08?.8:0)),1,4)];}}
    const s=trilha(x,y)+(b-.5)*12,q=laje(x+y*.25,y-x*.25,21,13);
    if(s<20&&smooth(x,y,30,17)>.3)return q.m<1.4?ROCHA[0]:ROCHA[clamp(F(1.7+q.q*1.3+e*.7+(q.m<3.2&&q.claro?1:0)),1,4)];
    const v=smooth(x,y,64,5),g=smooth(x,y,15,9),r=Math.sin((x*.5-y)*.09+g*3.1);if(v>.7&&g>.42)return NEGRO[clamp(F(1.2+e+g*1.4),0,3)]; // poças de gelo entre as pedras
    if(h(F(x/3),F(y/3),6)>.985)return ROCHA[4];return ROCHA[clamp(F(.7+v*1.3+e*.75+(r>.84?1.1:r<-.88?-1:0)+(g-.5)),0,3)];
  }
  function light(x,y){let m=.92;for(const l of sala.lights){const d=Math.hypot(x-l.x,y-l.y)/(l.radius*1.1);if(d<1)m+=.32*(1-d*d);}return m;}
  function floor(g,o,room){
    const B=M.B,s0=room.id.length*17;
    for(let i=0;i<R((B.x1-B.x0)*(B.y1-B.y0)/1700);i++){const x=B.x0+14+h(i,s0)*(B.x1-B.x0-28),y=B.y0+14+h(i,s0+1)*(B.y1-B.y0-28);if(trilha(x,y)<18||N.espelho&&y>N.espelho.y-14&&y<N.espelho.y+N.espelho.c*N.espelho.h+14||N.poco||N.nos&&(root.AuroraShaftArt.tone(N,x,y,.5,.5)||N.nos.some(([a,b])=>Math.hypot(x-a,y-b)<54))||N.via&&(trilho(x,y)||Math.abs(x-N.via.agua)<20)||S.noLago(N,x,y)||N.centro&&Math.hypot(x-N.centro[0],y-N.centro[1])<100)continue;const q=P(o,x,y);
      if(i%4===0){dot(g,q.x-3,q.y-1,css(ROCHA[0]),8,3);dot(g,q.x-3,q.y-3,css(ROCHA[2]),7,3);dot(g,q.x-2,q.y-3,css(ROCHA[4]),4,1);}
      else if(i%4===1){const l=5+F(h(i,2)*8);for(let v=0;v<l;v++){const w=v<l*.4?3:v<l*.7?2:1;dot(g,q.x-(w>>1),q.y-v,css(ROCHA[v>l-2?5:v<2?1:3]),w);}}
      else if(i%4===2)for(let k=0;k<3;k++)dot(g,q.x+k*4-4,q.y+(k%2)*2,css(ROCHA[k===1?4:3]),2,1);
      else{dot(g,q.x-1,q.y-5,css(GELO[2]),2,5);dot(g,q.x-1,q.y-5,css(GELO[4]),1,3);}}
  }

  /* ---------- Paredes ---------- */
  // Rocha da mina, com vultos presos em bolsões de gelo; cada bolsão pulsa ao vivo (bolsoes).
  const bolsoes=new Map();
  function gruta(len,seed,{porta=null,lado,room}){
    const s=Px.buffer(len,ALTO),topo=u=>96+30*smooth(u,seed,40,seed)+12*smooth(u,seed+3,11,seed),B=[];
    for(let i=0,u=34+h(seed)*20;u<len-26;i++,u+=70+h(i,seed)*50){if(porta!==null&&Math.abs(u-porta)<58)continue;B.push({u:R(u),v:R(46+20*h(i,seed+1)),rx:13+5*h(i,seed+2),ry:18+7*h(i,seed+3),k:F(h(i,seed+4)*3),lado});}
    (room.bolsoes||(room.bolsoes=[])).push(...B);
    for(let u=0;u<len;u++){const T=F(topo(u));for(let v=0;v<T;v++){
      const c0=parede(u+v*.22,58*(1-v/T),seed),w=c0[2]>150?1:0;let c=w?GELO[clamp(F(1+v/T*2),0,3)]:ROCHA[clamp(F((c0[0]+c0[1])/74+.2+(v<18?-.6:0)),0,4)];
      const fio=smooth(u,v*.12,13,seed+8);if(fio>.76&&v>14)c=GELO[clamp(F(.6+v/T*2.6+(h(u>>1,seed)-.5)),0,4)];
      for(const b of B){const x=(u-b.u)/b.rx,y=(v-b.v)/b.ry,d=Math.hypot(x,y)+(h(F(u/3),F(v/4),seed)-.5)*.16;if(d<1.16){if(d>1.04)c=ROCHA[0];else if(d>.9)c=GELO[x<0?4:2];else{c=GELO[d>.62?1:0];
          const g=b.k===0?Math.abs(x)<.26-.1*y&&y<.18&&y>-.8||Math.hypot(x,(y-.36)*1.3)<.23:b.k===1?Math.hypot(x+.18,(y-.3)*1.3)<.2||Math.abs(x+.18)<.22&&y<.12&&y>-.8||Math.hypot(x-.32,(y-.02)*1.3)<.16||Math.abs(x-.32)<.16&&y<-.14&&y>-.8:Math.abs(x)<.4&&y<-.3&&y>-.7||Math.abs(x)<.12&&y<.5&&y>-.4||Math.abs(y-.4)<.1&&Math.abs(x)<.34;if(g)c=NEGRO[0];else if(Math.abs(x+y*.5+.5)<.07)c=GELO[4];}}}
      if(v>T-4)c=ROCHA[v>T-2?0:1];s.px(u,v,c);}
      const est=h(u>>2,seed+9);if(est>.78){const L=8+26*h(u>>2,seed+10),m=1-Math.abs((u&3)-1.5)/2;for(let v=0;v<L*m;v++)s.px(u,T-v-1,v>L*m-3?GELO[4]:ROCHA[v<3?0:2]);}}
    if(porta!==null)boca(s,porta);
    return s.done();
  }
  function boca(s,porta){for(let v=0;v<74;v++)for(let x=-40;x<=40;x++){ // boca de galeria: escoras e viga
      const a=Math.abs(x),arco=v<34?18:v<52?Math.sqrt(Math.max(0,18*18-(v-34)**2)):0;if(a<arco){s.px(porta+x,v,v<4?ROCHA[1]:[5,7,16]);continue;}
      if(v>=56&&v<67){s.px(porta+x,v,v===56||v===66||a>39?[14,12,22]:v>63?[116,92,88]:h(F((x+40)/7),2)>.5?[74,58,70]:[58,46,60]);continue;}
      if(a>=24&&a<33&&v<56){s.px(porta+x,v,a===24||a===32?[14,12,22]:x<0?a>29?[106,86,88]:[74,60,72]:a>29?[58,46,60]:[82,66,76]);continue;}
      if(v<67)s.px(porta+x,v,ROCHA[a-arco<2?0:1]);}
  }
  function walls(g,o,room){
    if(room.neve?.poco)return; // as paredes do poço correm: shaft-art.js
    const B=M.B,q=P(o,B.x0,B.y0),k=2/3,at=d=>room.doors[d]?R((room.doorAt[d]-(d==='n'?B.x0:B.y0))*k):null,s=room.id.length*3;room.bolsoes=[];
    const n=gruta(R((B.x1-B.x0)*k),s+4,{porta:at('n'),lado:'n',room}),w=gruta(R((B.y1-B.y0)*k),s+9,{porta:at('w'),lado:'w',room});
    for(let u=0;u<w.width;u++)g.drawImage(w,u,0,1,ALTO,q.x-u-1,q.y+F(u/2)-ALTO,1,ALTO);
    for(let u=0;u<n.width;u++)g.drawImage(n,u,0,1,ALTO,q.x+u,q.y+F(u/2)-ALTO,1,ALTO);
  }
  function borda(g,o,room){const B=M.B,A=room.doorAt;for(const [n,ax]of[[B.x1-B.x0,0],[B.y1-B.y0,1]])for(let i=0;i<n;i++){const x=ax?B.x1:B.x0+i,y=ax?B.y0+i:B.y1;if(ax&&room.doors.e&&Math.abs(y-A.e)<27||!ax&&room.doors.s&&Math.abs(x-A.s)<27)continue;
    const q=P(o,x,y),l=4+7*smooth(i,ax*50,9,33);for(let v=-2;v<l;v++)dot(g,q.x,q.y+v,css(ROCHA[clamp(F(3.6-v*.45+(h(F(i/3),F(v/3))-.5)),0,4)]));if(h(i,ax,9)>.95)pingente(g,{x:q.x,y:q.y+l-1},5+F(h(i,7)*12));}}

  /* ---------- Peças ---------- */
  const D=Hall.DRAW,Mec=root.AuroraMec;
  D.hallEstalagmite=(g,q,p,t)=>{put(g,'estalagmite',p.v,q.x,q.y);const k=(t*.35+h(p.x,p.y))%1,d=p.v<2?[50,34][p.v]:0;if(d&&k<.2){const v=k/.2,y=q.y-150+v*v*(150-d);dot(g,q.x+[8,4][p.v],y-2,'#68a8c8',1,3);dot(g,q.x+[8,4][p.v],y+1,'#e8fbff',1,2);}else if(d&&k<.36)Mec.em(g,'respingo',(k-.2)/.16,q.x+[8,4][p.v],q.y-d+2);};
  D.hallCristal=(g,q,p,t)=>{put(g,'cristais',p.v,q.x,q.y);const a=.5+.5*Math.sin(t*1.1+p.x*.7);glow(g,q.x,q.y-[24,16,10][p.v],[40,28,18][p.v],'#8a7ae8',.13+.08*a);Mec.brilhos(g,q.x,q.y-[16,10,6][p.v],t+p.x,1,[24,16,10][p.v],[24,16,8][p.v],{pal:'roxo'});};
  D.hallEscora=(g,q,p,t)=>{put(g,'escora',0,q.x,q.y);const f=.5+.5*Math.sin(t*6+p.x);glow(g,q.x+13,q.y-76,40,'#ffb45c',.28+.05*f);glow(g,q.x+13,q.y-76,14,'#ffe2a0',.3);};
  D.hallLaje=(g,q,p,t)=>{const n=mundo().neve.peso||0;put(g,'laje',n?1:0,q.x,q.y);if(n>=1)glow(g,q.x,q.y-2,32,'#8ae0ff',.3+.05*Math.sin(t*4));};
  D.hallNeveCaida=(g,q)=>put(g,'nevecaida',0,q.x,q.y);
  D.hallCarro=(g,q,p,t)=>{const s=p.treme!==undefined&&t-p.treme<.3?Math.sin(t*66)*1.5:0,b=p.vai?Math.sin(p.vai.s*.37)*.7:0,luz=p.leva==='chama';put(g,'carro',luz?p.lit?2:1:0,q.x+s,q.y+b);
    if(luz&&p.lit){const f=.5+.5*Math.sin(t*7);glow(g,q.x-6,q.y-28,58,'#ffb45c',.34+.06*f);glow(g,q.x-6,q.y-28,20,'#ffe2a0',.32);}
    if(p.vai){const c=p.dir||[1,0],v=P({x:0,y:0},c[0],c[1]),e=v.x>0;for(let i=0;i<2;i++){const u=t*3.4+i*.5,n=F(u);Mec.em(g,'leque'+(n+i)%2,u-n,q.x-v.x*12+(i?-5:5),q.y+1-v.y*12+(i?-2:3),{flip:e,pal:'pedra',alpha:.6});}for(let i=0;i<5;i++){const u=t*2.6+h(i,4),n=F(u),k=u-n,l=i%2?1:-1;Mec.em(g,'faisca',k,q.x-v.x*(10+k*34)+l*5,q.y-v.y*(10+k*34)+l*3-Math.sin(k*Math.PI)*(8+10*h(i,n)),{pal:'fogo'});}}};
  D.hallPeso=(g,q,p,t)=>{const on=mundo().neve.pisou?.[p.em];put(g,'laje',on?1:0,q.x,q.y+2);if(on)glow(g,q.x,q.y-2,32,'#8ae0ff',.3+.05*Math.sin(t*4));};
  D.hallSino=(g,q,p,t)=>{const d=p.soou===undefined?9:t-p.soou,k=Math.max(0,1-d/.85),n=mundo().neve,erro=n.errouAt!==undefined&&t-n.errouAt<.6,s=k?Math.sin(t*52)*1.2*k:0,z=[34,30,25,21,17][p.n];put(g,'sino',p.n,q.x+s,q.y);
    glow(g,q.x,q.y-z*.7,z+10,'#9a84f0',.12+.04*Math.sin(t*1.3+p.n));if(k){glow(g,q.x,q.y-z*.7,z*2.6,p.eco?'#8ae0ff':'#d8c4ff',.55*k);}if(d<1.15&&d>=0)Mec.ondas(g,q.x,q.y-2,d,.95,62+z,3,{pal:p.eco?'eco':'roxo',larg:10});
    if(erro)glow(g,q.x,q.y-z*.7,z+14,'#3a2468',.5);};
  D.hallOuvido=(g,q,p,t)=>{const n=mundo().neve,c=n.canto?1:0;put(g,'ouvido',0,q.x,q.y);glow(g,q.x-2,q.y-19,c?44:22,'#a48cf4',.2+.06*Math.sin(t*1.7)+.22*c);const F_=n.frases?.length||0;
    for(let i=0;i<F_;i++){const x=q.x-8+i*8,y=q.y-46;dot(g,x-1,y-1,'#0a0d1a',4,4);dot(g,x,y,i<n.frase?'#ffd890':'#3a3464',2);if(i<n.frase)glow(g,x+1,y+1,8,'#ffd890',.4);}};
  Object.assign(Hall.COVER,{hallCarro:[24,60],hallSino:[14,48],hallOuvido:[24,46],hallEstalagmite:[26,70],hallCristal:[24,48],hallEscora:[12,100]});

  /* ---------- O lago vivo ---------- */
  // Cada placa é um losango irregular com espessura, pintado uma vez; a pisada fica trincada.
  const PW=70,PH=48,CX=35,CY=17,feitas=new Map();
  function placa(k,foi){
    const id=k*2+(foi?1:0);let c=feitas.get(id);if(c)return c;c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d'),L=S.PLACAS.c,m=L/2,dentro=(x,y)=>{const lim=m-1.6-2.4*smooth(x+k*61,y,8,k+3);return Math.abs(x)<lim&&Math.abs(y)<lim&&Math.abs(x)+Math.abs(y)<m*1.8-3*h(k,x>0?1:2,y>0?1:2);};
    for(let j=0;j<PH;j++)for(let i=0;i<PW;i++){const sx=i-CX+.5,sy=j-CY+.5,X=(sx+2*sy)*.75,Y=(2*sy-sx)*.75;
      if(dentro(X,Y)){const b=!dentro(X-2.6,Y)||!dentro(X,Y-2.6),e=((i&1)*2+(j&1)*3)%4/4,n=smooth(X+k*37,Y+k*11,13,5),r=Math.abs(Math.sin(X*.16+k)+Math.sin(Y*.19+k*2)*.8);let t=b?4.4:1.7+n*1.5+e*.6;if(foi&&(r<.16||Math.abs(X-Y*.4+k%7)<.8))t=5;else if(foi)t-=.7;dot(g,i,j,css(GELO[clamp(F(t),0,5)]));continue;}
      for(let z=1;z<8;z++){const q=[(sx+2*(sy-z))*.75,(2*(sy-z)-sx)*.75];if(dentro(...q)){dot(g,i,j,css(z<2?GELO[4]:z<6?GELO[sx<0?2:1]:GELO[0]));break;}}}
    feitas.set(id,c);return c;
  }
  // Uma fenda: troncos retos que mudam de rumo em quinas e soltam galhos. Nasce uma vez e só cresce.
  const FENDAS=new Map();
  function fenda(seed){let L=FENDAS.get(seed);if(L)return L;L=[];
    const ramo=(x,y,a,de,ate,n,id)=>{let d=de;const p=[[x,y,d]];for(let i=0;d<ate;i++){const A=a+(h(id,i,seed)-.5)*1.25,l=9+h(id,i,seed+2)*14;x+=Math.cos(A)*l;y+=Math.sin(A)*l;d+=l;p.push([x,y,d]);if(n<2&&h(id,i,seed+5)>.42)ramo(x,y,a+(h(id,i,seed+6)>.5?1:-1)*(.6+.6*h(id,i,seed+7)),d,d+(ate-d)*(.25+.4*h(id,i,seed+8)),n+1,id*7+i+1);}L.push({n,p});};
    const N=5+seed%3;for(let i=0;i<N;i++)ramo(0,0,i/N*TAU+h(i,seed)*.7,0,270*(.6+.4*h(i,seed+1)),0,i+1);
    FENDAS.set(seed,L);return L;
  }
  let agua=null;
  function lago(g,w,o,t,view){
    const n=w.room.neve,L=S.PLACAS,G=n.gelo;
    if(!G){ // debaixo do gelo, alguém acende e apaga
      for(let i=0;i<6;i++){const x=L.x+40+h(i,2)*(L.c*L.w-80)+Math.sin(t*.13+i*2)*34,y=L.y+30+h(i,3)*(L.c*L.h-60)+Math.cos(t*.11+i)*24,k=Math.max(0,Math.sin(t*.42+i*1.9))**3,q=P(o,x,y);if(!seen(q,view,40))continue;glow(g,q.x,q.y,30,i%2?'#5a6cd8':'#3a9ad0',.34*k);
        if(k>.15){g.globalAlpha=k*.6;for(let v=0;v<16;v++){const l=v<5?3-Math.abs(v-2):2+v*.22;dot(g,q.x-l,q.y-9+v*.8,'#04060f',l*2,1);}g.globalAlpha=1;}}
      const cede=n.racha!==undefined?clamp(n.racha/1.7):0;
      const risca=(cx,cy,seed,tam,forca)=>{for(const r of fenda(seed)){for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];if(a[2]>=tam)break;const u=Math.min(1,(tam-a[2])/(b[2]-a[2])),bx=cx+a[0]+(b[0]-a[0])*u,by=cy+a[1]+(b[1]-a[1])*u;if(!S.noLago(n,bx,by))break;const q=P(o,cx+a[0],cy+a[1]),z=P(o,bx,by),m=Math.max(1,R(Math.max(Math.abs(z.x-q.x),Math.abs(z.y-q.y)))),l=r.n?1:Math.max(1,R((1-a[2]/Math.max(tam,60))*2.6));
          for(let v=0;v<m;v++){const x=q.x+(z.x-q.x)*v/m,y=q.y+(z.y-q.y)*v/m;if(forca>.15||!r.n)dot(g,x,y,'#050a1c',2,l+R(forca*1.6));dot(g,x,y-1,r.n>1?'#5c94bc':r.n?'#94c8e0':'#e8fbff',h(v>>1,i,seed)>.14?1:2,1);}}}};
      (n.trincas||[]).forEach((c,i)=>risca(c.x,c.y,i*5+3,Math.min(1,(t-c.at)/.18)*(26+i*13),0));
      if(cede){risca(n.foco.x,n.foco.y,41,70+190*cede,cede);risca(n.foco.x+8,n.foco.y-6,57,40+150*cede,cede);
        for(let i=0;i<7;i++){const u=t*1.5+i/7,c=F(u),r=130*cede,q=P(o,n.foco.x+(h(i,c)-.5)*r,n.foco.y+(h(i,c,2)-.5)*r);if(i%3===0)Mec.em(g,'estilhaco'+c%2,u-c,q.x,q.y+4,{alpha:cede});else if(i%3===1)Mec.em(g,'leque'+c%2,u-c,q.x,q.y,{flip:c%2>0,alpha:cede,pal:'gelo'});else Mec.em(g,'respingo',u-c,q.x,q.y,{alpha:cede});}}
      return;}
    const Ag=root.AuroraAgua,z=P(o,0,0);
    if(!agua){const O={x:0,y:0},c=(x,y)=>{const q=P(O,x,y);return[q.x,q.y];};agua=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=L.x+i*L.c*2,b=L.y+j*L.c*2,s=L.c*2;agua.push({x:a+s/2,y:b+s/2,s:Ag.superficie([c(a,b),c(a+s,b),c(a+s,b+s),c(a,b+s)])});}}
    for(const p of agua){const q=P(o,p.x,p.y);if(seen(q,view,90))Ag.pinta(g,p.s,z.x,z.y,t,{pal:'negra',nitida:true,parada:true,rede:.35,espuma:0});}
    const total=G.filter(Boolean).length;
    for(let k=0;k<G.length;k++){const c=G[k];if(!c)continue;const [x,y]=S.centro(k),q=P(o,x,y);if(!seen(q,view,50))continue;
      if(c.t>=1){continue;}
      const desce=c.afunda?clamp((c.t-.3)/.7):0,boia=n.resolvido?0:Math.sin(t*1.3+k*1.7)*.7,treme=c.afunda&&c.t<.4?Math.sin(t*60)*1.2:0,naqui=n.onde===k&&!n.resolvido?1:0;
      g.globalAlpha=1-desce;g.drawImage(placa(k,c.foi),R(q.x-CX+treme),R(q.y-CY+boia+naqui+desce*9));g.globalAlpha=1;
      if(c.foi&&!c.afunda)glow(g,q.x,q.y,26,n.resolvido?'#ffd890':'#9ce0f0',n.resolvido?.26:.2);
      if(c.afunda&&c.t>.25)for(let i=0;i<3;i++){const v=c.t*1.5-.35-i*.17;Mec.em(g,'respingo',v,q.x+(i-1)*17,q.y+(i%2?4:-3));if(i===1)Mec.onda(g,q.x,q.y,10+40*clamp(v),clamp(v)*.98+.01,{pal:'agua',larg:5});}}
    if(n.resolvido&&total)for(let i=0;i<7;i++){const u=t*.55+h(i),c=F(u),q=P(o,L.x+h(i,c)*L.c*L.w,L.y+h(i,c,3)*L.c*L.h);Mec.em(g,'faisca',(u-c)*1.2,q.x,q.y-(u-c)*14,{pal:'ouro'});}
  }
  // Galeria: agulhas dos desvios, a água que cai no meio da sala e os dois canos sobre a saída.
  function vias(g,w,o,t,view){
    const n=w.room.neve,V=n.via;
    for(let c=0;c<3;c++){const r=V.ramos.find(q=>q.chave===c&&q.pos===n.chaves[c]),L=ramos()[V.ramos.indexOf(r)],lado=c===0?1:0,tot=L.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-L[i][0],q[1]-L[i][1]),0);
      for(let i=0;i<34;i++){const s=lado?tot-24-i*2.6:24+i*2.6,a=RV.ponto(L,s),b=RV.ponto(L,s+1),dx=b[0]-a[0],dy=b[1]-a[1];for(const k of[-9,9]){const q=P(o,a[0]-dy*k,a[1]+dx*k);dot(g,q.x,q.y,'#e8c890',2,1);}}}
    const X=V.agua,B=M.B;const Ag=root.AuroraAgua,n0=R((B.y1-B.y0-16)/13);for(let i=0;i<n0;i++){const y=B.y0+10+i*13+h(i,4)*6,x=X+(h(i,5)-.5)*11,q=P(o,x,y);if(!seen(q,view,130))continue;const u=t*(1.1+.5*h(i))+h(i,2),c=F(u),k=u-c,z=122*(1-k*k);g.globalAlpha=.9;Ag.fio(g,q.x,q.y-z-16*k,Math.min(z+16*k,10+22*k),t,{pal:'fonte',w:i%3?1:2,seed:i+1});g.globalAlpha=1;Mec.em(g,'respingo',(k<.28?k/.28:9),q.x,q.y,{alpha:.9});}g.globalAlpha=1;
  }
  function canos(g,w,o,t){ // presos à parede de fora, um de cada lado do gelo
    const n=w.room.neve,p=w.room.props.find(q=>q.jorra);if(!p||p.broken)return;
    [-19,19].forEach((d,i)=>{const q=P(o,p.x+6,p.y+d),y=q.y-66,v=n.canos[i];dot(g,q.x-5,y-5,'#1c100e',12,10);dot(g,q.x-4,y-4,'#a06c36',10,8);dot(g,q.x-4,y-4,'#f0d490',10,1);dot(g,q.x-3,y+1,'#40241a',8,3);
      if(v>0){const Ag=root.AuroraAgua,c=Ag.queda('cano'+i,10,62,t,{rasga:.6,pe:5,pal:'fonte'});for(let u=0;u<62;u++){const a=(u/62)**2;g.globalAlpha=v;g.drawImage(c,0,u,10,1,R(q.x-5-a*6),R(y+3+u),10,1);}g.globalAlpha=1;Ag.espirro(g,q.x-11,q.y-2,13,t+i,{pal:'fonte',alto:11*v,n:12,aneis:2});}
      });
  }
  // Reflexos: a água parada do lado de lá, os selos dos dois lados e a imagem, que é a própria Aurora em azul.
  let aguaE=null,fig=null;
  function espelho(g,w,o,t,view){
    const n=w.room.neve,E=n.espelho,Ag=root.AuroraAgua,X=2*E.eixo-E.x-E.c*E.w,z=P(o,0,0);
    if(!aguaE){const O={x:0,y:0},c=(x,y)=>{const q=P(O,x,y);return[q.x,q.y];};aguaE=[];const I=3,J=3,cw=(E.c*E.w+8)/I,ch=(E.c*E.h+8)/J;for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=X-4+i*cw,b=E.y-4+j*ch;aguaE.push({x:a+cw/2,y:b+ch/2,s:Ag.superficie([c(a,b),c(a+cw,b),c(a+cw,b+ch),c(a,b+ch)])});}}
    for(const p of aguaE){const q=P(o,p.x,p.y);if(seen(q,view,100))Ag.pinta(g,p.s,z.x,z.y,t,{pal:'negra',nitida:true,parada:true,rede:.3,espuma:0});}
    const selo=(x,y,on,feito)=>{const q=P(o,x,y),c=feito?'#ffd890':on?'#e8fbff':'#6a8cd0',a=feito?.5:on?1:.7+.2*Math.sin(t*2);g.globalAlpha=a;for(const r of[13,9])for(let i=0;i<40;i++){if(r===9&&i%5<2)continue;const u=i/40*TAU+(r===9?t*.4:0),p=P(o,x+Math.cos(u)*r,y+Math.sin(u)*r);dot(g,p.x,p.y,c,2,1);}g.globalAlpha=1;glow(g,q.x,q.y,on?44:26,c,feito?.14:on?.42:.24);};
    E.pares.forEach(([a,b],i)=>{if(i>n.par)return;const feito=i<n.par;selo(...S.casaE(a),!feito&&n.ela,feito);selo(...S.casaE(b,true),!feito&&n.outra,feito);});
    if(n.sumiu&&t-n.sumiu.at<.8){const k=(t-n.sumiu.at)/.8,q=P(o,n.sumiu.x,n.sumiu.y);Mec.em(g,'mergulho',k,q.x,q.y+2,{pal:'eco',alpha:.9});}
  }
  D.hallVela=(g,q,p,t)=>{const y=q.y+Math.sin(t*1.2+p.x)*.8;put(g,'vela',0,q.x,y);const f=.5+.5*Math.sin(t*9+p.x);glow(g,q.x,y-20,40,'#ffb45c',.4+.08*f);glow(g,q.x,y-20,12,'#ffe2a0',.4);};
  D.hallReflexo=(g,q,p,t)=>{
    const w=root.auroraDungeon?.world,n=w?.room.neve,m=n?.imagem;if(!m)return;const a=clamp((w.time-m.desde)/.35),R0=root.AuroraRender,V=root.AuroraRoomMotion,H=w.hero;
    if(!fig){fig=document.createElement('canvas');fig.width=120;fig.height=120;}const c=fig.getContext('2d');c.clearRect(0,0,120,120);
    const dir=d=>d?M.worldToScreen({x:-d.x,y:d.y}):null;
    c.globalCompositeOperation='source-over';R0.drawHero(c,{...H,x:60,y:88,echo:true,face:{right:'up',up:'right',left:'down',down:'left'}[H.face]||H.face,attackDir:dir(H.attackDir),aimDir:dir(H.aimDir),groundProjection:true,archivePose:V?.heroPose?.(w,H,false)},t,null);
    c.globalCompositeOperation='source-atop';c.fillStyle='rgba(66,120,196,.5)';c.fillRect(0,0,120,120);
    g.save();g.globalAlpha=.24*a;g.translate(0,q.y);g.scale(1,-.7);g.drawImage(fig,R(q.x-60),-88);g.restore(); // o reflexo do reflexo
    for(let j=0;j<120;j+=2){g.globalAlpha=a*(.72+.14*Math.sin(t*3+j*.3));g.drawImage(fig,0,j,120,2,R(q.x-60+Math.sin(t*2.2+j*.16)*.8),R(q.y-88)+j,120,2);}g.globalAlpha=1;
    glow(g,q.x,q.y-14,30,'#7cc4e4',.26*a);for(let r=0;r<2;r++){const k=(t*.55+r/2)%1;Mec.onda(g,q.x,q.y,6+k*19,k,{pal:'eco',larg:4,alpha:.6*a});}
  };
  function floorLive(g,w,o,t,view){root.AuroraShaftArt.floorLive(g,w,o,t,view);if(w.room.neve.ninho)root.AuroraNestArt.floorLive(g,w,o,t,view);if(w.room.neve.espelho)espelho(g,w,o,t,view);
    sala=w.room;N=w.room.neve;if(N.via)vias(g,w,o,t,view);if(N.placas)lago(g,w,o,t,view);
    if(N.centro&&N.onda!==undefined&&!N.venceu){const q=P(o,...N.centro);glow(g,q.x,q.y,80,'#6a5ae0',.12+.05*Math.sin(t*2.4));}
    // As lembranças das paredes respiram; quando os Calados vêm, todas piscam juntas.
    const B=M.B,c=P(o,B.x0,B.y0),susto=N.pausa>0?.5+.5*Math.sin(t*19):N.nos?1.5*root.AuroraShaftArt.vigia(N):0;for(const b of w.room.bolsoes||[]){const s=b.lado==='n'?1:-1,x=c.x+s*b.u,y=c.y+b.u/2-b.v,a=.5+.5*Math.sin(t*.9+b.u);if(!seen({x,y},view,40))continue;glow(g,x,y,b.ry*1.5,b.k===1?'#b48cf0':'#7cc4e4',.13+.09*a+.3*susto);}
  }
  function live(g,w,o,view,t){
    if(w.room.neve.via)canos(g,w,o,t);if(w.room.neve.ninho)root.AuroraNestArt.live(g,w,o,view,t);root.AuroraShaftArt.live(g,w,o,view,t);nevoa(g,o,t,view);root.AuroraMountainArt?.live(g,w,o,view,t);
    for(let i=0;i<26;i++){const W=view.w+30,H=view.h+30,x=(((h(i,3)*W+o.x*.8+Math.sin(t*.4+i)*8)%W)+W)%W-15,y=(((h(i,7)*H+o.y*.8+t*(5+6*h(i,5)))%H)+H)%H-15;g.globalAlpha=.3+.3*Math.sin(t+i);dot(g,x,y,i%4?'#8ea6c8':'#c4b4fa',1);}g.globalAlpha=1; // poeira de gelo
  }
  root.AuroraMine={da,tone,floor,light,walls,boca,borda,dress(){},floorLive,live,put,sheetReady:()=>ready};
})(window);

/* Arte da Vila Soterrada (Capítulo IV): noite fechada, neve azul-escura e só as lanternas são quentes. A garganta é escavada ponto a ponto,
 * com o rio congelado no fundo; as peças são pintadas por tools/battle-frames/nevada.py (assets/nevada.png, recortes em snowbound-atlas.js).
 * A água das calhas, a ponte de gelo, a neve que cai e a névoa são vivas. As regras do enigma estão em chapter-mountain.js. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraSnowboundRoom,Atlas=root.AuroraSnowboundAtlas,Px=root.AuroraPixels,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit;
  const {RODA,LIM,FUNDO,VAO,PONTE,LAGO,CALHAS,RALO}=Room,{smooth}=Px,src=document.currentScript?.src||location.href,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,css=c=>'rgb('+c.map(R).join(',')+')';
  const NEVE=ramp('19294a 2f4a78 4e719e 7e9fc2 b0cbe2 ecf8ff'),PEDRA=ramp('0c1220 1c2438 303c56 46546e 62728c 8a9ab2'),GELO=ramp('0b1a30 12304e 1e4d72 34759a 6cb2cc c0ecf2'),PENHA=ramp('0a0f1c 111a2c 1a263e 263652 38496a 52678a');
  const FOGO=['#a8401c','#f08a2c','#ffc45c','#fff4c8'];
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/nevada.png?v=0.63.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const q=Atlas[name][i];if(!q)return;const [sx,sy,w,hh,dx,dy]=q;g.drawImage(sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);
  const dist=(L,x,y)=>{let m=999;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1);m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  const TODAS=Object.values(CALHAS),calha=(x,y)=>x<664||y<140||y>376?999:Math.min(...TODAS.map(L=>dist(L,x,y)));

  /* ---------- Chão ---------- */
  const RUA=[[[1060,440],[980,440],[940,350],[820,320],[730,410],[676,366]],[[820,320],[812,210]],[[730,410],[760,500],[900,570]],[[312,366],[200,372],[40,366]],[[200,372],[240,200],[262,150]],[[200,372],[160,500]]];
  const rua=(x,y)=>Math.min(...RUA.map(L=>dist(L,x,y)));
  function laje(x,y,esc,seed){const j=F(y/esc+.3*Math.sin(x*.04)),ox=h(j,seed)*24,w=esc*(1.1+.5*h(j,seed+1)),i=F((x+ox)/w),fx=(x+ox)/w-i,fy=y/esc+.3*Math.sin(x*.04)-j;return{m:Math.min(fx*w,(1-fx)*w,fy*esc,(1-fy)*esc),q:h(i,j,seed+2),claro:fx+fy<.7};}
  function neve(x,y,e){ // neve soprada: ondas compridas com crista clara e sombra funda
    const a=smooth(x,y,86,5),b=smooth(x,y,23,8),v=(x*.42-y)*.135+Math.sin(x*.021+y*.013)*2.2+b*2.4,c=Math.sin(v),forte=clamp((smooth(x,y,62,14)-.35)*2.6,0,1);
    let t=1.75+(a-.5)*2.1+(b-.5)*.8+e*.55;if(c>.78)t+=1.05*forte;else if(c>.42&&Math.cos(v)<0)t-=.75*forte;
    if(h(F(x*1.3),F(y*1.3),4)>.9965)t=5;return NEVE[clamp(F(t),0,5)];
  }
  function gelo(x,y,e,seed){ // gelo limpo: placas escuras, trincas claras e bolhas presas
    const a=smooth(x,y,40,seed),t1=Math.abs(Math.sin(x*.05+Math.sin(y*.043+seed)*2.3)+Math.sin(y*.061-x*.021)*.9),t2=Math.abs(Math.sin((x+y)*.037+Math.sin(x*.05)*1.8+seed)-.2);
    if(t1<.035)return GELO[4];if(t2<.02)return GELO[3];if(t1<.09)return GELO[1];
    if(h(F(x/2),F(y/2),seed)>.993)return GELO[5];return GELO[clamp(F(.9+a*2+e*.6+(Math.sin((x-y)*.06+a*3)>.86?1:0)),0,3)];
  }
  const geada=(x,y,e)=>{const n=smooth(x,y,9,71),l=Math.sin((x+y)*.31+n*7);return l>.86?GELO[3]:GELO[clamp(F(4.2+n*1.2+e*.5),3,5)];}; // calha parada: gelo fosco e claro
  function tone(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,b=smooth(x,y,21,8),dx=x-RODA.x,dy=y-RODA.y,d=Math.hypot(dx,dy);
    if(d<RODA.r){ // praça varrida pelo vento: a rosa dos ventos da vila, com neve nas juntas e na beira
      const an=(Math.atan2(dy,dx)+TAU)%TAU,g=h(F(x/4),F(y/4),2),acum=smooth(x,y,38,13)+Math.max(0,(d-88)/62)*.55;let t;
      if(acum>.86)return neve(x,y,e);
      if(d>RODA.r-4)t=.4;else if(d>RODA.r-19){const s=an/TAU*40,j=F(s);t=s-j<.06?0:2.5+(h(j,4)-.5)*1.7+(d>RODA.r-8?.7:0);}
      else if(d>RODA.r-21)t=0;
      else if(d>30){const k=an/TAU*6,i=R(k),f=Math.abs(k-i)*TAU/6*d,ramo=(d-30)%22,braco=f<4.2,galho=d>44&&d<98&&Math.abs(f-(22-ramo)*.75)<2.6&&ramo<21; // floco de seis pontas
        if(braco||galho)t=3.9+(g-.5)*.8;else{const s=an/TAU*(d<62?18:30),j=F(s),r=F((d-30)/19);t=(s-j<.05||(d-30)%19<1.2)?.3:1.8+(h(j,r)-.5)*1.4;}}
      else if(d>27)t=0;else t=d<9?4:2.6+(h(F(an*2),F(d/9))-.5);
      if(acum>.7&&(t<.6||acum>.8))return NEVE[clamp(F(1.4+e+b),0,4)];return PEDRA[clamp(F(t+(g-.5)*.8+e*.6),0,5)];}
    if(Room.dentro(PONTE,x,y)){const q=laje(x,y,17,21),m=Math.min(y-PONTE[1],PONTE[3]-y);if(m<5)return PEDRA[m<1.4?0:4];if(smooth(x,y,17,3)>.62)return NEVE[clamp(F(1.6+e+b),0,4)];return q.m<1.2?PEDRA[0]:PEDRA[clamp(F(2+q.q*1.6+e*.6+(q.m<3&&q.claro?1:0)),1,5)];}
    const la=Math.hypot((x-LAGO.x)/LAGO.a,(y-LAGO.y)/LAGO.b)+(b-.5)*.09;if(la<1)return la>.95?GELO[4]:la>.9?GELO[1]:gelo(x,y,e,7);if(la<1.06)return NEVE[4];if(la<1.12)return NEVE[1];
    const c=calha(x,y);if(c<13){ // calha: borda de pedra e leito com gelo
      if(c<6.2)return c>5?PEDRA[0]:geada(x,y,e);const q=laje(x+y*.4,y-x*.4,14,31);return c>12||q.m<1?PEDRA[1]:PEDRA[clamp(F(2.4+q.q*1.6+e*.7+(c<7.4?1:0)),1,5)];}
    const r=Math.hypot(x-RALO[0],y-RALO[1]);if(r<19)return r>17.5?PEDRA[0]:r>12?PEDRA[3+(e>.5?1:0)]:Math.abs((x-RALO[0]+30)%6-3)<1.1?PEDRA[4]:PEDRA[0];
    const s=rua(x,y)+(b-.5)*11;if(s<24){ // rua: neve pisada, e aqui e ali as lajes de antes
      const q=laje(x,y,18,9);if(q.q>.45&&s<17-q.q*6&&smooth(x,y,30,17)>.6)return q.m<1.5?PEDRA[0]:PEDRA[clamp(F(1.6+q.q*1.4+e*.7+(q.m<3.2&&q.claro?1:0)),1,4)];
      return NEVE[clamp(F(.75+smooth(x,y,12,6)*1.5+e*.6+(s>18?.7:0)),0,3)];}
    return neve(x,y,e);
  }
  function light(x,y){ // luar em manchas largas; na praça ele deita inteiro
    const d=Math.hypot(x-RODA.x,y-RODA.y),f=smooth(x+y*.4,y,72,20);let m=1.02;if(d<RODA.r+30)m+=.3*(1-(d/(RODA.r+30))**2);if(f>.6)m+=.24*Math.min(1,(f-.6)*8);return m;
  }
  function floor(g,o){
    // Montinhos soprados e capim seco furando a neve.
    for(let i=0;i<210;i++){const x=LIM.x0+h(i,1)*(LIM.x1-LIM.x0),y=LIM.y0+h(i,2)*(LIM.y1-LIM.y0);if(!Room.terra(x,y)||Room.praca(x,y)||rua(x,y)<26||calha(x,y)<20||Room.gelo(null,x,y))continue;const q=P(o,x,y);
      if(i%3===0){const w=9+F(h(i,4)*12);for(let k=0;k<4;k++){dot(g,q.x-w/2+k*1.6,q.y-k,css(NEVE[1+k]),w-k*3);}dot(g,q.x-w/2-1,q.y+1,css(NEVE[0]),w+3);}
      else if(i%3===1)for(let j=0;j<5;j++){const l=3+F(h(i,j)*7),s=(j-2)*.35;for(let v=0;v<l;v++)dot(g,q.x-4+j*2+s*v,q.y-v,v>l-3?'#8f86a0':'#3a3448');}
      else{dot(g,q.x-1,q.y-1,css(PENHA[1]),5,3);dot(g,q.x-1,q.y-2,css(NEVE[4]),4,1);}}
  }

  /* ---------- Garganta ---------- */
  const GROSSO=11,norte=v=>v<LIM.y0;
  function raio(x,y){
    let z=Math.max(0,(y-LIM.y1)/1.5);if(z>=FUNDO||z===0&&(Room.terra(x,y)||Room.ponte(x,y)))return null;
    for(;z<FUNDO;z+=.5){const u=x-1.5*z,v=y-1.5*z;if(norte(v))return{k:'n',u,v,z};if(Room.terra(u,v))return{k:Room.praca(u,v)?'p':'m',u,v,z};if(z<GROSSO&&Room.ponte(u,v))return{k:'t',u,v,z};}
    return{k:'g',u:x-1.5*FUNDO,v:y-1.5*FUNDO,z:FUNDO};
  }
  function parede(l,z,seed){ // rocha partida em lascas, com véus de gelo que descem
    const w=9+5*h(F(l/23),seed),i=F(l/w+z*.018),j=F((z+h(i,seed)*13)/13),f=l/w+z*.018-i,n=h(i,j,seed);let t=2.9-z/FUNDO*2.3+(n-.5)*1.7+(f<.18?.9:f>.86?-1.2:0);
    if((z+h(i,seed)*13)%13<1.2)t-=1.3;const veu=smooth(l,z*.16,17,seed+4);
    if(veu>.62){const s=h(F(l/2),1,seed);return GELO[clamp(F(3.6-z/FUNDO*2.2+(s-.5)*2),0,5)];}return PENHA[clamp(F(t),0,5)];
  }
  function escava(g,o){
    const A=P(o,LIM.x0,LIM.y1),B=P(o,700,LIM.y0),x0=P(o,322,LIM.y1).x-6,x1=B.x+100,y0=P(o,322,LIM.y0).y-2,y1=P(o,690,LIM.y1).y+FUNDO+4;
    for(let py=y0;py<y1;py++)for(let qx=x0;qx<x1;qx++){
      const sx=qx-o.x+.5,sy=py-o.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(y<LIM.y0||x<318||x>690+FUNDO*1.5||x>=690&&y<=LIM.y1||y>LIM.y1+FUNDO*1.5)continue;const r=raio(x,y);if(!r)continue;let c;
      if(r.k==='g'){const a=smooth(r.u,r.v,26,41);c=a>.72?NEVE[1]:gelo(r.u,r.v,((qx&1)*2+(py&1)*3)%4/4,11).map(v=>v*.62);}
      else if(r.k==='t'){const j=F(r.z/5.5),i=F((r.u-r.v)/13+j*.5);c=r.z<1.5?PEDRA[5]:r.z>9.5?PEDRA[0]:r.z%5.5<.9?PEDRA[0]:PEDRA[clamp(F(1.6+h(i,j)*2),0,4)];}
      else if(r.k==='p'){ // muralha do bastião: fiadas de pedra com neve nos ressaltos
        const an=Math.atan2(r.v-RODA.y,r.u-RODA.x)*RODA.r,j=F(r.z/8),i=F(an/17+j*.5),f=an/17+j*.5-i,k=1-r.z/FUNDO;
        c=r.z<3?NEVE[r.z<1.5?4:2]:r.z%8<1||f<.07?PEDRA[0]:PEDRA[clamp(F(.7+k*2.5+(h(i,j,6)-.5)*1.5+(r.z%8<2?.8:0)),0,5)];const veu=smooth(an,r.z*.14,14,51);if(veu>.7&&r.z>3)c=GELO[clamp(F(3.4-r.z/FUNDO*2+(h(F(an/2),7)-.5)*2),0,5)];}
      else{const l=r.k==='n'?r.u*1.4:r.u-r.v;c=parede(l,r.z,r.k==='n'?3:r.u<500?1:2);const cap=3+4*smooth(l,0,11,12);if(r.k==='m'&&r.z<cap)c=NEVE[clamp(F(4.4-r.z*.7),1,5)];}
      dot(g,qx,py,css(c),1,1);}
    // Pingentes na beira e nos arcos da ponte.
    for(let i=0;i<64;i++){const y=LIM.y0+8+i*9.2,x=[330+4,0][0];if(!Room.terra(x-6,y)||y>LIM.y1-6||Math.abs(y-366)<44)continue;pingente(g,P(o,x+3,y),6+F(h(i,3)*15));}
    for(let i=0;i<30;i++){const a=-.55+i*.09,x=RODA.x+Math.cos(a)*RODA.r,y=RODA.y+Math.sin(a)*RODA.r;if(x>600&&Math.abs(y-366)<42)continue;const q=P(o,x,y);pingente(g,{x:q.x,y:q.y+3},4+F(h(i,5)*12));}
    for(let i=0;i<9;i++)pingente(g,{x:P(o,PONTE[0]+16+i*7,PONTE[3]).x,y:P(o,PONTE[0]+16+i*7,PONTE[3]).y+GROSSO-1},4+F(h(i,8)*9));
    // Tábuas da ponte antiga, presas na beira, e a calha que ainda atravessa o vão.
    for(const [a,b,y,s]of[[604,626,342,1],[606,620,356,-1],[652,676,346,1],[656,676,390,0]]){for(let k=0;k<4;k++){const p=P(o,a,y+k*2.4),q=P(o,b,y+k*2.4);for(let i=0;i<=q.x-p.x;i++)dot(g,p.x+i,p.y+i*.5+s*(a<640?i*.12:0),k===3?'#0f0c14':k===0?'#6a5a5c':h(F(i/4),k)>.6?'#43363c':'#33292f',1,k===3?3:2);}}
    cocho(g,o);
  }
  function cocho(g,o){for(let k=-6;k<=6;k++){const p=P(o,600,366+k),q=P(o,680,366+k),c=Math.abs(k)>4?(k<0?'#5c4a4c':'#6e5a56'):k<-2?'#1c161e':'#241c24';for(let i=0;i<=q.x-p.x;i++)dot(g,p.x+i,R(p.y+i*.5)-(Math.abs(k)>4?2:0),i%19===0&&Math.abs(k)>4?'#8a9ab0':c,1,k===6?6:2);}}
  function pingente(g,q,l){for(let v=0;v<l;v++){const w=v<l*.35?3:v<l*.7?2:1;dot(g,q.x-(w>>1),q.y+v,css(GELO[v<2?5:v<l*.5?4:3]),w);}dot(g,q.x+1,q.y,css(GELO[2]),1,R(l*.5));}
  // Na beira da frente a neve pesa e pinga em gelo.
  function borda(g,o){
    escava(g,o);
    for(const [n,ax]of[[LIM.x1-LIM.x0,0],[LIM.y1-LIM.y0,1]])for(let i=0;i<n;i++){const x=ax?LIM.x1:LIM.x0+i,y=ax?LIM.y0+i:LIM.y1;if(!ax&&!Room.terra(x,y)||ax&&Math.abs(y-440)<26)continue;const q=P(o,x,y),l=3+4*smooth(i,ax*50,13,33);for(let v=-2;v<l;v++)dot(g,q.x,q.y+v,css(NEVE[clamp(F(4.6-v*.7),1,5)]));if(h(i,ax,9)>.93)pingente(g,{x:q.x,y:q.y+l-1},6+F(h(i,7)*16));}
    // O rio transborda da garganta e para no ar, congelado.
    const a=P(o,LIM.x0+290,LIM.y1),b=P(o,668,LIM.y1);for(let x=a.x+4;x<b.x-2;x++){const i=x-a.x,top=a.y+i*.5+FUNDO+1,s=smooth(i,0,7,61),l=10+44*smooth(i,3,17,62)*Math.sin(clamp(i/(b.x-a.x),0,1)*Math.PI)**.5+14*s;for(let v=0;v<l;v++)dot(g,x,top+v,css(v>l-2?GELO[0]:GELO[clamp(F(3.7-v/l*2.4+(h(F(i/2),1,63)-.5)*2.4+(v<3?1:0)),0,5)]));}
  }

  /* ---------- Paredões ---------- */
  const ALTO=168;
  function paredao(len,seed,{porta=null,queda=null}={}){
    const s=Px.buffer(len,ALTO),topo=u=>{const n=smooth(u,seed,44,seed)*.7+smooth(u,seed+9,15,seed+1)*.3;return 74+44*n;};
    // pinheiros que olham de cima
    for(let i=0;i<len/26;i++){const m=8+i*26+h(i,seed)*16,b=topo(m)-6,H=26+22*h(i,seed+2);if(porta!==null&&Math.abs(m-porta)<30||queda!==null&&Math.abs(m-queda)<34)continue;
      for(let v=0;v<H;v++){const k=v/H,w=(1-k)*10*(.62+.38*((v%8)/8<.5?1:.55))+1;for(let x=-F(w);x<=w;x++){const nv=(v%8)>5&&h(m+x,v)>.3;s.px(m+x,b+v,nv&&x<3?NEVE[x<-2?3:2]:PENHA[x<-1?1:0]);}}}
    for(let u=0;u<len;u++){const T=topo(u),boca=queda!==null?Math.abs(u-queda):999;
      for(let v=0;v<T;v++){let c=parede(u+v*.22,FUNDO*(.12+.72*(1-v/T)),seed);
        for(const [L,g]of[[38,1],[63,2]]){const l=L+9*smooth(u,g,33,seed+g)-4,tk=5*smooth(u,g+4,19,seed+g)-1;if(tk>.6){if(v>=l&&v<l+tk)c=NEVE[v>l+tk-1.6?4:3];else if(v<l&&v>l-3)c=PENHA[0];else if(v<=l-3&&v>l-3-8*h(F(u/2),g,seed)&&h(F(u/2),g+2,seed)>.62)c=GELO[4];}}
        if(boca<26+4*smooth(v,seed,9,3)&&v<T-3){const n=h(F((u+Math.sin(v*.07)*1.5)/2),2,seed),k=v/T;c=GELO[clamp(F(1.4+k*1.6+(n-.5)*3+(boca>22?-1:0)+(boca<6&&n>.5?1:0)),0,5)];if(h(F(u/3),F(v/17),9)>.93)c=GELO[5];}
        if(v>T-9+3*smooth(u,2,9,seed))c=NEVE[clamp(F(5.4-(T-v)*.55),2,5)];
        s.px(u,v,c);}
      const d=5+13*smooth(u,4,31,seed+6)-(boca<34?14:0);for(let v=0;v<d;v++)s.px(u,v,NEVE[clamp(F(1.6+v/d*2.6+(h(u>>1,v>>1)>.85?1:0)),1,4)]);}
    if(porta!==null){ // portal de pedra na encosta: ombreiras, verga com neve e dois lampiões
      for(let v=0;v<66;v++)for(let x=-34;x<=34;x++){const a=Math.abs(x),arco=v<34?18:v<52?Math.sqrt(Math.max(0,18*18-(v-34)**2)):0,dentro=a<arco;if(v>60-a*.12&&a>31)continue;
        if(dentro){const k=v/52;s.px(porta+x,v,v<7?NEVE[v<3?1:0]:k>.55?[8,12,26]:[12,20,38]);continue;}
        const j=F(v/9),i=F((x+j%2*7+70)/14),f=(x+j%2*7+70)%14;s.px(porta+x,v,a-arco<2?PEDRA[1]:v%9===0||f<1?PEDRA[0]:PEDRA[clamp(F(2+h(i,j,seed)*1.8+(f<3?1:0)+(x>0?-.6:.3)),0,5)]);}
      for(let x=-37;x<=37;x++){const t=5+3*Math.sin(x*.21)+2*h(x>>2,3);for(let v=0;v<t;v++)s.px(porta+x,62+v,NEVE[clamp(F(3+v/t*2.4),2,5)]);if(h(x,8)>.86)for(let v=0;v<4+8*h(x,9);v++)s.px(porta+x,61-v,GELO[4]);}
      for(const x of[-26,26]){for(let v=26;v<40;v++)for(let a=-3;a<=3;a++)s.px(porta+x+a,v,Math.abs(a)===3||v===26||v>37?[14,14,24]:v>28&&v<36?[255,196,104]:[90,60,40]);}
    }
    return s.done();
  }
  function walls(g,o,room){
    const B=root.AuroraRoomModel.B,q=P(o,B.x0,B.y0),n=paredao(R((B.x1-B.x0)*2/3),5,{queda:R((488-B.x0)*2/3)}),w=paredao(R((B.y1-B.y0)*2/3),8,{porta:R((room.doorAt.w-B.y0)*2/3)});
    for(let u=0;u<w.width;u++)g.drawImage(w,u,0,1,ALTO,q.x-u-1,q.y+F(u/2)-ALTO,1,ALTO);
    for(let u=0;u<n.width;u++)g.drawImage(n,u,0,1,ALTO,q.x+u,q.y+F(u/2)-ALTO,1,ALTO);
  }

  /* ---------- Peças ---------- */
  const D=Hall.DRAW,simples=(kind,name)=>{D[kind]=(g,q,p)=>put(g,name,p.v||0,q.x,q.y);};
  for(const [k,n]of[['hallTreno','treno'],['hallRocha','rocha'],['hallPilar','pilar'],['hallCerca','cerca']])simples(k,n);
  D.hallVaral=(g,q,p,t)=>put(g,'varal',0,q.x+(Math.sin(t*.7)>.8?1:0),q.y);
  D.hallMorada=(g,q,p,t)=>{put(g,'casa',p.v,q.x,q.y);const f=.5+.5*Math.sin(t*4+Math.sin(t*2.1)*2+p.x);if(p.v===0){glow(g,q.x-37,q.y-26,24,'#ffb45c',.3+.07*f);glow(g,q.x-8,q.y-12,20,'#ffb45c',.26+.07*f);
      for(let i=0;i<7;i++){const k=(t*.13+i/7)%1,x=q.x-7+Math.sin(k*5+i)*3+k*13,y=q.y-108-k*34;g.globalAlpha=(1-k)*.34*Math.min(1,k*6);const r=2+R(k*5);dot(g,x-r,y-r/2,'#8a96b0',r*2,r);dot(g,x-r+1,y-r/2-1,'#a8b4c8',r*2-2,1);}g.globalAlpha=1;}
    else if(p.v===1)glow(g,q.x+36,q.y-17,18,'#ffb45c',.24+.06*f);};
  // De vez em quando um galho solta a neve que segurava.
  D.hallPinheiro=(g,q,p,t)=>{put(g,'pinheiro',p.v,q.x,q.y);const c=9+h(p.x)*7,k=((t+h(p.y)*c)%c)/1.3;if(k<1&&p.v<2){const s=h(F((t+h(p.y)*c)/c),p.x)>.5?1:-1;for(let i=0;i<14;i++){const v=clamp(k*1.3-h(i)*.3,0,1);if(!v||v===1)continue;g.globalAlpha=1-v;dot(g,q.x+s*(14+h(i,2)*15)+Math.sin(v*4+i)*2,q.y-74+v*v*66+h(i,3)*8,i%3?'#a8c0d4':'#dcebf4',v<.4?2:1);}g.globalAlpha=1;}};
  D.hallPoste=(g,q,p,t)=>{put(g,'poste',0,q.x,q.y);const f=.5+.5*Math.sin(t*6+Math.sin(t*2.7+p.x)*2),L=Hall.LAMPIAO||[8,-55];glow(g,q.x+L[0],q.y+L[1],46,'#ffb45c',.28+.04*f);glow(g,q.x+L[0],q.y+L[1],16,'#ffe2a0',.3+.08*f);};
  D.hallLembranca=(g,q,p,t)=>{put(g,'lembranca',p.v,q.x,q.y);const a=.5+.5*Math.sin(t*.8+p.x);glow(g,q.x,q.y-[42,32,24][p.v],[44,38,34][p.v],'#7cc4e4',.12+.06*a);
    // Um reflexo sobe devagar pelo gelo, e o que está dentro parece respirar.
    for(let i=0;i<4;i++){const k=(t*.16+i*.25+h(p.x))%1;g.globalAlpha=Math.sin(k*Math.PI)*.8;const x=q.x+(h(i,p.x)-.5)*30,y=q.y-6-k*[70,52,40][p.v];dot(g,x-1,y,'#e8fbff',3);dot(g,x,y-1,'#e8fbff',1,3);}g.globalAlpha=1;};
  D.hallCasulo=(g,q,p,t)=>{const k=p.derrete||0;if(k>=1)return;if(k){g.save();g.beginPath();g.rect(q.x-40,q.y-50+k*54,80,60);g.clip();}put(g,'casulo',0,q.x,q.y);if(k){g.restore();for(let i=0;i<12;i++){const v=(t*1.6+h(i))%1;g.globalAlpha=1-v;dot(g,q.x+(h(i,3)-.5)*50,q.y-46+k*50-v*18,'#c8dce8',2,1);dot(g,q.x+(h(i,5)-.5)*52,q.y-12+v*14,'#8fd8ea',1,3);}g.globalAlpha=1;}else glow(g,q.x,q.y-20,30,'#7cc4e4',.13+.04*Math.sin(t));};
  D.hallFonte=(g,q,p,t)=>{put(g,'fonte',0,q.x,q.y);glow(g,q.x,q.y-10,46,'#6ed0d0',.16+.03*Math.sin(t*1.3));vapor(g,q.x,q.y-16,t,12,24);};
  function vapor(g,x,y,t,n=5,w=8,al=.3){for(let i=0;i<n;i++){const k=(t*(.22+.1*h(i))+h(i,3))%1,r=2+R(k*6),X=x+(h(i,5)-.5)*w*2+Math.sin(k*5+i)*4,Y=y-k*32;g.globalAlpha=al*Math.sin(k*Math.PI);dot(g,X-r,Y,'#9fb8cc',r*2,R(r*.7)+1);dot(g,X-r+1,Y-1,'#c8dcea',r*2-2,1);}g.globalAlpha=1;}
  function chama(g,x,y,t,s=1){x=R(x);y=R(y); // fogo em camadas, com línguas que se soltam
    for(let c=0;c<3;c++){const w=[8,6,3][c]*s,H=[19,13,7][c]*s;for(let v=0;v<H;v++){const k=v/H,b=w*(1-k)**.7*(k<.18?.75+k*1.4:1),m=Math.sin(t*9+v*.42+c)*k*2.6*s;for(let u=-F(b);u<=b;u++)if(k<.75||h(u,v,F(t*14))>.35)dot(g,x+u+m,y-v,FOGO[c+(c===2&&v<H*.5?1:0)]);}}
    for(let i=0;i<5;i++){const k=(t*(1.1+h(i)*.6)+h(i,2))%1;dot(g,x+(h(i,4)-.5)*14*s+Math.sin(k*8+i)*2,y-12*s-k*22*s,FOGO[k<.5?2:1],k<.4&&s===1?2:1);}}
  D.hallBraseiro=(g,q,p,t)=>{put(g,'braseiro',0,q.x,q.y);if(p.lit){const f=.5+.5*Math.sin(t*8+p.x);glow(g,q.x,q.y-40,40,'#ff9a3c',.3+.06*f);chama(g,q.x,q.y-31,t+p.x);}else for(let i=0;i<3;i++){const k=(t*.3+i/3)%1;g.globalAlpha=(1-k)*.3;dot(g,q.x+Math.sin(k*6+i)*3,q.y-34-k*18,'#8a93a8',2,2);g.globalAlpha=1;}};
  Object.assign(Hall.COVER,{hallMorada:[72,108],hallPinheiro:[34,170],hallFonte:[40,80],hallPoste:[10,78],hallLembranca:[28,84],hallVaral:[50,60],hallCerca:[34,34],hallPilar:[16,58],hallRocha:[28,40],hallCasulo:[28,42],hallTreno:[36,28]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m,O={x:0,y:0};
  let trechos=null,pontes=null;const QUADROS=14;
  function prepara(){
    const Ag=root.AuroraAgua,c=(x,y)=>{const q=P(O,x,y);return[q.x,q.y];};trechos={};
    for(const [id,L]of Object.entries(CALHAS)){const out=[];let tot=0;for(let i=1;i<L.length;i++)tot+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);let s=0;
      for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[e,f]=L[i],l=Math.hypot(e-a,f-b),n=Math.max(1,R(l/26)),dx=(e-a)/l,dy=(f-b)/l,nx=-dy*5.2,ny=dx*5.2;
        for(let k=0;k<n;k++){const u=l*k/n-(k?0:4),v=l*(k+1)/n+(k===n-1?4:1),A=[a+dx*u,b+dy*u],Z=[a+dx*v,b+dy*v];out.push({de:(s+l*k/n)/tot,x:(A[0]+Z[0])/2,y:(A[1]+Z[1])/2,corre:[(dx-dy)*26,(dx+dy)*26],s:Ag.superficie([c(A[0]+nx,A[1]+ny),c(Z[0]+nx,Z[1]+ny),c(Z[0]-nx,Z[1]-ny),c(A[0]-nx,A[1]-ny)])});}s+=l;}
      trechos[id]=out;}
  }
  // A ponte de gelo nasce em volta da calha de madeira e alarga até os dois lados.
  function pontesDeGelo(){
    const a=P(O,VAO[0]-6,VAO[3]).x-4,b=P(O,VAO[2]+6,VAO[1]).x+4,y0=P(O,VAO[0]-6,VAO[1]).y-4,y1=P(O,VAO[2]+6,VAO[3]).y+34,W=b-a,H=y1-y0;pontes=[];
    for(let n=1;n<=QUADROS;n++){const k=n/QUADROS,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');
      const ha=(x,y)=>{if(x<VAO[0]-2||x>VAO[2]+4||Room.terra(x,y))return false;const d=Math.abs(y-366),mx=Math.abs(x-640)/36,w=(4+33*k)*(1-(1-k)*.45*(1-mx))+(h(F(x/5),y>366?1:2)-.5)*5*(1.4-k);return d<w;};
      for(let py=0;py<H;py++)for(let px=0;px<W;px++){const sx=px+a+.5,sy=py+y0+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(Room.terra(x,y)&&x>640)continue;const e=((px&1)*2+(py&1)*3)%4/4;let cor=null;
        if(ha(x,y)){const beira=!ha(x-3,y-3)||!ha(x+2,y-2);cor=beira?GELO[5]:gelo(x,y,e,19);if(smooth(x,y,15,44)>.7)cor=NEVE[4];}
        else for(let z=1;z<30;z+=.7){const u=x-1.5*z,v=y-1.5*z;if(Room.praca(u,v)||Room.terra(x,y)&&x<640)break;if(ha(u,v)){const pend=7+22*k*h(F((u-v)/4),5)**2;if(z>pend)break;cor=GELO[clamp(F(4.3-z*.2+(h(F((u-v)/3),6)-.5)*2),0,5)];break;}}
        if(cor){q.fillStyle=css(cor);q.fillRect(px,py,1,1);}}
      pontes.push({c,x:a,y:y0});}
  }
  const PEGADAS=[];let sala=null,ultimo=null,lado=1;
  function pegadas(g,w,o,t,view){
    const H=w.hero;if(sala!==w.room){sala=w.room;PEGADAS.length=0;ultimo=null;}
    if(!w.battle&&(H.lift||0)<2){if(!ultimo||Math.hypot(H.x-ultimo.x,H.y-ultimo.y)>13){if(ultimo&&Room.surface(H.x,H.y,w.room)==='snow'&&calha(H.x,H.y)>12){const a=Math.atan2(H.y-ultimo.y,H.x-ultimo.x);lado=-lado;PEGADAS.push({x:H.x-Math.sin(a)*3.4*lado,y:H.y+Math.cos(a)*3.4*lado,at:t});if(PEGADAS.length>70)PEGADAS.shift();}ultimo={x:H.x,y:H.y};}}
    for(const p of PEGADAS){const k=1-(t-p.at)/16;if(k<=0||k>1.01)continue;const q=P(o,p.x,p.y);if(!seen(q,view,6))continue;g.globalAlpha=Math.min(1,k*1.6)*.75;dot(g,q.x-2,q.y-1,'#101a30',4,2);dot(g,q.x-2,q.y+1,'#7c94b0',4,1);}g.globalAlpha=1;
  }
  function floorLive(g,w,o,t,view){
    const Ag=root.AuroraAgua,z=P(o,0,0),N=w.room.neve;if(!trechos)prepara();if(!pontes&&N?.ponte>0)pontesDeGelo();
    pegadas(g,w,o,t,view);
    for(const [id,L]of Object.entries(trechos)){const s=N?.agua?.[id];if(!s||s.q<=0)continue;for(const p of L){if(p.de>=s.f)continue;const q=P(o,p.x,p.y);if(!seen(q,view,30))continue;g.globalAlpha=s.q;Ag.pinta(g,p.s,z.x,z.y,t,{pal:'fonte',nitida:true,corre:p.corre,rede:.5,espuma:.7});g.globalAlpha=1;vapor(g,q.x,q.y-2,t+p.x,3,8,.26*s.q);if(h(p.x)>.5)glow(g,q.x,q.y,20,'#6ed0d0',.13*s.q);}}
    // Ralo: a água perdida gira e some no escuro.
    const r=N?.agua?.ralo;if(r&&r.f>=1&&r.q>0){const q=P(o,RALO[0],RALO[1]);g.globalAlpha=r.q;for(let i=0;i<26;i++){const k=(t*.9+i/26)%1,a=i*2.4+k*5,e=(1-k)*13;dot(g,q.x+Math.cos(a)*e,q.y+Math.sin(a)*e*.5,k<.4?'#aee8e4':'#58b4c0',k<.5?2:1,1);}g.globalAlpha=1;vapor(g,q.x,q.y,t,4,10,.22);}
    // O vão: água correndo na calha velha, cortina que pinga e, sem fogo por perto, gelo.
    const k=N?.ponte||0;if(k>0&&pontes){const p=pontes[clamp(Math.ceil(k*QUADROS)-1,0,QUADROS-1)];g.drawImage(p.c,z.x+p.x,z.y+p.y);if(k<1)for(let i=0;i<10;i++){const u=(t*1.8+h(i))%1,q=P(o,VAO[0]+8+h(i,F(t*1.8+h(i)))*60,366+(h(i,4)-.5)*70*k);g.globalAlpha=1-u;dot(g,q.x-1,q.y-u*6,'#e8fbff',3);dot(g,q.x,q.y-1-u*6,'#e8fbff',1,3);g.globalAlpha=1;}}
    const v=N?.agua?.vao;if(v&&v.f>=1&&v.q>0){g.globalAlpha=v.q*(k>=1?.0:1);const a=P(o,606,370);for(let i=0;i<44;i++){const n=h(i,7),c=(t*(1.3+n*.5)+n*7)%1,x=606+i*1.2,q=P(o,x,373);if(x>652)break;dot(g,q.x,q.y+c*c*48,c<.5?'#aee8e4':'#58b4c0',1,3-(c>.7?1:0));}
      for(let i=0;i<14;i++){const u=(t*1.2+i/14)%1,q=P(o,604+(1-u)*74,366);dot(g,q.x,q.y-1,i%2?'#aee8e4':'#58b4c0',4,2);}g.globalAlpha=1;}
    // Névoa no fundo da garganta.
    if(!root.AuroraIso?.reduced||t){for(let i=0;i<13;i++){const y=100+((i*83+t*(5+i%3*2))%560),x=(i%2?356:628)+Math.sin(i*2.1)*22;if(Room.terra(x+30,y+30)&&x>400&&y<LIM.y1)continue;const q=P(o,x,y,-44);if(seen(q,view,70))glow(g,q.x,q.y,58,'#86a6cc',.1);}}
    if(!w.battle){const e=(t*.31)%1,x=LAGO.x-50+100*e,q=P(o,x,LAGO.y+Math.sin(e*5)*18);if(e<.7){g.globalAlpha=Math.sin(e/.7*Math.PI)*.8;dot(g,q.x-3,q.y,'#c0ecf2',7,1);g.globalAlpha=1;}}
  }
  const FLOCOS=110;
  function flocos(g,o,t,view){ // neve bem leve, presa ao mundo, em três distâncias
    const W=view.w+40,H=view.h+40,wrap=(v,m)=>((v%m)+m)%m;
    for(let i=0;i<FLOCOS;i++){const c=i%5===0?2:i%2,s=[.55,.8,1.15][c],vento=Math.sin(t*.23+i*.01)*5+5,x=wrap(h(i,3)*W+o.x*s+Math.sin(t*(.5+.4*h(i,9))+i)*9+t*vento*s*.5,W)-20,y=wrap(h(i,7)*H+o.y*s+t*(9+9*h(i,5))*s,H)-20;
      g.globalAlpha=[.38,.6,.85][c];dot(g,x,y,c===2?'#eef7ff':'#b4c8dc',c===2?2:1);if(c===2&&i%3===0){dot(g,x-1,y,'#b4c8dc');dot(g,x+2,y+1,'#b4c8dc');}}
    g.globalAlpha=1;
  }
  function nevoa(g,o,t,view){for(let i=0;i<16;i++){const x=60+((i*137+t*(4+i%3))%1000),y=90+((i*211)%560),q=P(o,x,y,6);if(seen(q,view,90))glow(g,q.x,q.y,66+i%3*16,'#8ea6c8',.05+.014*Math.sin(t*.3+i));}}
  function live(g,w,o,view,t){
    nevoa(g,o,t,view);root.AuroraMountainArt?.live(g,w,o,view,t);flocos(g,o,t,view);
  }

  /* ---------- Céu da montanha ---------- */
  const ceus=new Map();
  function ceu(g,view,o,t){
    const key=view.w+','+view.h;let c=ceus.get(key);
    if(!c){c=[0,1,2].map(()=>{const a=document.createElement('canvas');a.width=view.w+(120);a.height=view.h;return a;});const [a,b,d]=c.map(q=>q.getContext('2d')),W=view.w+120,H=view.h,BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
      const tons=['#050913','#081020','#0c172c','#112038','#162a46'];for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const k=y/H*3.6+(BY[(y>>1&3)*4+(x>>1&3)]/16-.5)*.9;a.fillStyle=tons[clamp(F(k),0,4)];a.fillRect(x,y,2,2);}
      for(let i=0;i<150;i++){a.fillStyle=['#33486a','#6c86a6','#b8cce0'][i%7===0?2:i%2];a.fillRect(F(h(i,1)*W),F(h(i,2)**1.4*H*.7),1,1);}
      const serra=(q,base,amp,esc,seed,p,nv)=>{for(let x=0;x<W;x++){const s=x/esc,i=F(s),f=s-i,A=h(i,seed),B=h(i+1,seed),k=A+(B-A)*f,pico=Math.abs((s*1.7+h(i,seed+3))%2-1),y0=base-amp*(.35*k+.65*pico)-3*h(x>>1,seed);for(let y=F(y0);y<H;y++){const e=y-y0,face=((s*1.7+h(i,seed+3))%2)<1,neve=e<nv*(.6+.8*h(x>>2,seed+5)-(face?.3:0))+Math.sin(x*.5+e*.4)*3;q.fillStyle=e<1.5?p[3]:neve?(face?p[2]:p[3]):e>amp*1.4?p[0]:face?p[0]:p[1];q.fillRect(x,y,1,1);}}};
      serra(b,H*.62,H*.3,54,3,['#0b1424','#101c30','#22344e','#38506e'],16);serra(d,H*.92,H*.34,78,9,['#070d19','#0b1322','#15233a','#24384f'],10);ceus.set(key,c);}
    g.drawImage(c[0],0,0);
    // aurora fraca, só uma dobra de luz atrás dos picos
    for(let i=0;i<view.w;i+=3){const k=i/view.w,y=view.h*.2+Math.sin(k*5+t*.09)*16+Math.sin(k*13-t*.13)*6,l=26+16*Math.sin(k*9+t*.17);g.fillStyle=k<.5?'#3a9a9a':'#5a6cb8';for(let v=0;v<l;v+=4){g.globalAlpha=.13*(1-v/l)*(.55+.45*Math.sin(k*31+t*.4));g.fillRect(i,R(y+v),2,3);}}g.globalAlpha=1;
    const m=(v,a)=>-clamp(60-v*a,0,120);g.drawImage(c[1],R(m(o.x-view.w/2,.05)),0);g.drawImage(c[2],R(m(o.x-view.w/2,.1)),0);
  }
  root.AuroraSnowbound={tone,floor,light,walls,borda,dress(){},floorLive,live,put,chama,vapor,ceu,flocos,nevoa,neve,gelo,geada,laje,parede,paredao,pingente,ALTO,sheetReady:()=>ready,NEVE,GELO,PEDRA,css};
})(window);

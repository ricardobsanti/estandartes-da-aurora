/* Arte da Aldeia Afogada (0.59): um tom só, verde-água de brejo, e a luz fica por conta das velas. A lagoa é escavada ponto a ponto
 * e repete, de cabeça para baixo, a torre sem sino e os telhados. As peças são pintadas por tools/battle-frames/aldeia.py
 * (assets/aldeia.png, recortes em hamlet-atlas.js); a água é a de agua.js; as paredes são as da Floresta. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraHamletRoom,Atlas=root.AuroraHamletAtlas,Mata=root.AuroraForestScenery,Px=root.AuroraPixels,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit;
  const {RODA,LIM,FUNDO,TABUAS}=Room,{smooth}=Px,src=document.currentScript?.src||location.href,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,css=c=>'rgb('+c.map(R).join(',')+')';
  const LAMA=ramp('10171a 19231f 232f29 2f3c32 3e4b3c 525f49'),PEDRA=ramp('10181c 1b2628 273434 35443f 485850 647466'),LIMO=ramp('14231c 1f3626 2f4c30 466638 688448'),TERRAL=ramp('0c1214 151d1c 212a25 303a30 46503c'),MADEIRA=ramp('0f0e10 211b19 352c26 4b3f34 645443 81705a');
  const CERA=['#8a4a1c','#e8902c','#ffc860','#fff4c4'];
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/aldeia.png?v=0.63.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const q=Atlas[name][i];if(!q)return;const [sx,sy,w,hh,dx,dy]=q;g.drawImage(sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),chao=(x,y)=>Room.terra(x,y)||Room.tabua(x,y);

  /* ---------- Chão ---------- */
  // Rua da aldeia: lajes gastas, da margem dos barcos às passarelas e de lá até a capela.
  const RUA=[[[700,72],[700,150],[640,190],[610,190]],[[700,150],[782,214],[782,300]],[[782,440],[770,500],[650,560],[560,560]],[[380,560],[330,540]],[[380,190],[300,196],[206,226],[206,320]],[[90,440],[40,440]]];
  const perto=(x,y)=>{let m=99;for(const L of RUA)for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  const PETALAS=12;
  function pranchas(x,y,q){ // passarela: tábuas atravessadas, tortas, com pregos e limo
    const ao=q==='leste',[x0,y0,x1,y1]=TABUAS[q],u=ao?y-y0:x-x0,v=ao?x-x0:y-y0,larg=ao?x1-x0:y1-y0,i=F(u/11),f=u-i*11,n=h(i,ao?7:q==='sul'?3:1),beira=Math.min(v,larg-v);
    if(f<1.1||(n>.9&&f<3.2))return MADEIRA[0];if(beira<1.5+n*2.4)return MADEIRA[1];
    if(Math.abs(beira-8)<1&&Math.abs(f-6)<1)return MADEIRA[0];                                  // pregos
    const veio=Math.sin(v*.19+Math.sin(u*1.4+i)*1.8+i*5)+h(F(v/7),F(f/2),i)*.8,limo=smooth(x,y,15,31);if(limo>.74&&veio>-.2)return LIMO[1+(limo>.84?1:0)];
    return MADEIRA[clamp(2+(n>.62?1:n<.2?-1:0)+(veio>1.2?1:veio<-.7?-1:0)+(f<2.4?1:0),1,4)];
  }
  function tone(x,y){
    for(const q of['norte','leste','sul']){const [a,b,c,d]=TABUAS[q];if(x>=a&&x<=c&&y>=b&&y<=d&&(!Room.terra(x,y)||q==='leste'||x>a+6&&x<c-6))return pranchas(x,y,q);}
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,a=smooth(x,y,74,5),b=smooth(x,y,21,8),n=h(F(qx/3),F(py/2),5),dx=x-RODA.x,dy=y-RODA.y,d=Math.hypot(dx,dy);
    // Praça: a mesma rosácea da capela, deitada em pedra. O limo entrou pelas juntas.
    if(d<RODA.r){
      const an=(Math.atan2(dy,dx)+TAU)%TAU,k=an/TAU*PETALAS,i=F(k),f=Math.abs(k-i-.5)*2,limo=smooth(x,y,34,13),g=h(F(x/5),F(y/5),2);let t;
      if(d>RODA.r-3)t=0;
      else if(d>RODA.r-17){const s=an/TAU*44,j=F(s);t=(s-j<.05)?0:2.6+(h(j,4)-.5)*1.7+(d>RODA.r-6?.7:0);}               // aro
      else if(d>RODA.r-19)t=0;
      else if(d>40){const w=(d-40)/(RODA.r-59),meia=(.16+.8*Math.sin(Math.min(1,w*1.06)*Math.PI*.62)),fora=f/meia;      // pétalas de vidro que viraram pedra
        if(Math.abs(fora-1)<.1)t=.2;else if(fora<1){t=1.5+(h(i,1)-.5)*.9+(d%22<1.3?-1.2:0)+(fora<.2?.5:0);}else t=3+(h(i,F(d/16))-.5)*.8;}
      else if(d>37)t=0;else{const m=an/TAU*6,j=F(m),r=d/37;t=Math.abs(m-j-.5)*2<.92-r*.35?(r<.34?3.6:2.2+(h(j,8)-.5)):.7;}
      let c=PEDRA[clamp(F(t+(g-.5)*.9+e*.7),0,5)];if(limo>.6&&(t<.8||limo>.78))c=LIMO[clamp(F(1+(limo-.6)*6+e*.5-(t<.8?1:0)),0,3)];return c;}
    // Lama com relva rala.
    let c=LAMA[clamp(F(1+a*1.8+(b-.5)*1.2+e*.6),0,4)];const relva=smooth(x+y*.3,y,40,21);if(relva>.6)c=LIMO[clamp(F((relva-.6)*6+e*.9+(n>.8?1:0)-.2),0,3)];
    const s=perto(x,y)+(b-.5)*9;if(s<21){ // lajes tortas da rua
      const j=F(y/19+.3*Math.sin(x*.04)),ox=h(j,9)*24,w=20+8*h(j,4),i=F((x+ox)/w),fx=(x+ox)/w-i,fy=y/19+.3*Math.sin(x*.04)-j,q=h(i,j,6);
      if(q>.2&&s<20-q*7){const m=Math.min(fx*w,(1-fx)*w,fy*19,(1-fy)*19);if(m>1.6+(b>.6?1.4:0))c=PEDRA[clamp(F(1.6+q*1.5+e*.6+(m<3.4&&fx+fy<.8?1:0)),1,4)];else if(m>.6)c=LAMA[0];}else if(s<17)c=LAMA[clamp(F(1.4+e*.8+(b-.5)*2),0,3)];}
    if(d<RODA.r+7)c=LAMA[d<RODA.r+3?0:1];
    // Perto da água a terra escurece e a relva engrossa.
    const w=[[9,0],[0,9],[-9,0],[0,-9]].some(([p,q])=>!chao(x+p*(1+b*.6),y+q*(1+b*.6)));if(w)c=chao(x-4,y)&&chao(x+4,y)&&chao(x,y-4)&&chao(x,y+4)?LAMA[1+(e>.5?1:0)]:LIMO[2+(n>.5?1:0)];
    return c;
  }
  function light(x,y){ // o luar de névoa deita na praça; no resto, só manchas
    const d=Math.hypot(x-RODA.x,y-RODA.y),f=smooth(x+y*.4,y,58,20);let m=1;if(d<RODA.r+40)m+=.42*(1-(d/(RODA.r+40))**2);if(f>.64)m+=.26*Math.min(1,(f-.64)*9);return m;
  }
  function floor(g,o){
    for(let i=0;i<260;i++){const x=LIM.x0+h(i,1)*(LIM.x1-LIM.x0),y=LIM.y0+h(i,2)*(LIM.y1-LIM.y0);if(!Room.terra(x,y)||Room.rasa(x,y)||Math.hypot(x-RODA.x,y-RODA.y)<RODA.r)continue;const q=P(o,x,y);
      if(i%4===0){dot(g,q.x,q.y,css(PEDRA[1]),4,2);dot(g,q.x+1,q.y-1,css(PEDRA[4]),2);}
      else for(let j=0;j<4;j++){const l=2+F(h(i,j)*5);dot(g,q.x-3+j*2,q.y-l,css(LIMO[j===2?3:1+(j&1)]),1,l);}}
  }

  /* ---------- Lagoa ---------- */
  const GROSSO=4; // espessura das passarelas
  // Para cada ponto da tela, desce o raio até bater na margem, na lateral da passarela ou na água.
  function raio(x,y){
    let z=Math.max(0,(y-LIM.y1)/1.5,(x-LIM.x1)/1.5);if(z>=FUNDO||z===0&&chao(x,y))return null;
    for(;z<FUNDO;z+=.5){const u=x-1.5*z,v=y-1.5*z;if(Room.terra(u,v))return{k:'m',u,v,z};if(z<GROSSO&&Room.tabua(u,v))return{k:'t',u,v,z};}
    return{k:'a',u:x-1.5*FUNDO,v:y-1.5*FUNDO,z:FUNDO};
  }
  function escava(g,o){
    const A=P(o,370,LIM.y1),B=P(o,LIM.x1,72),x0=A.x-6,x1=B.x+4,y0=P(o,380,72).y-2,y1=P(o,LIM.x1,LIM.y1).y+FUNDO+2;
    for(let py=y0;py<y1;py++)for(let qx=x0;qx<x1;qx++){
      const sx=qx-o.x+.5,sy=py-o.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(x<372||y<LIM.y0||x>LIM.x1+16||y>LIM.y1+16)continue;const r=raio(x,y);if(!r)continue;let c;
      if(r.k==='a')c='#102a2c';
      else if(r.k==='t')c=css(MADEIRA[r.z<1?4:r.z>2.8?0:h(F((r.u+r.v)/11),2)>.5?2:1]);
      else{const l=r.u-r.v,t=3.3-r.z/FUNDO*2.4+(h(F(l/6),F(r.z/3),3)-.5)*1.5,cai=2.5+4*smooth(l,0,9,12)+(h(F(l/3),1)>.8?3:0);c=r.z<cai?css(LIMO[clamp(F(3.2-r.z*.5+h(F(l),F(r.z))*1.3),0,3)]):css(TERRAL[clamp(R(t),0,4)]);if(r.z>FUNDO-2)c=css(TERRAL[0]);}
      dot(g,qx,py,c,1,1);}
    // Estacas que seguram as passarelas.
    for(const [q,n]of[['norte',4],['sul',3],['leste',3]]){const [a,b,c,d]=TABUAS[q],ao=q==='leste';for(let i=0;i<n;i++){const k=(i+.5)/n,p=ao?P(o,c,b+(d-b)*k):P(o,a+(c-a)*k,d);dot(g,p.x-3,p.y+GROSSO-1,INK,6,FUNDO-1);dot(g,p.x-2,p.y+GROSSO-1,css(MADEIRA[3]),2,FUNDO-3);dot(g,p.x,p.y+GROSSO-1,css(MADEIRA[1]),2,FUNDO-3);}}
    // Tufos e pedras na margem.
    for(let i=0;i<150;i++){const x=372+h(i,3)*(LIM.x1-372),y=LIM.y0+h(i,5)*(LIM.y1-LIM.y0);if(!Room.terra(x,y)||![[8,0],[-8,0],[0,8],[0,-8]].some(([a,b])=>Room.agua(x+a,y+b)&&x+a<LIM.x1&&y+b<LIM.y1))continue;const q=P(o,x,y);
      if(i%5===3){dot(g,q.x-4,q.y-4,INK,9,7);dot(g,q.x-3,q.y-3,css(PEDRA[3]),7,4);dot(g,q.x-3,q.y-3,css(PEDRA[5]),5,1);}else for(let j=0;j<5;j++){const l=3+F(h(i,j)*6);dot(g,q.x-5+j*2,q.y-l,css(LIMO[j%3===1?3:1+j%2]),1,l+1);}}
  }
  const cai=(ax,v)=>ax?v>300&&v<440:v>380&&v<560; // trechos da beira por onde a lagoa transborda
  function franja(g,o){
    for(const [n,ax]of[[LIM.x1-LIM.x0,0],[LIM.y1-LIM.y0,1]])for(let i=0;i<n;i+=3.5){const x=ax?LIM.x1:LIM.x0+i,y=ax?LIM.y0+i:LIM.y1;if(cai(ax,ax?y:x)||Math.abs(ax?y-192:9e9)<26)continue;
      const q=P(o,x,y),l=3+F(h(i,ax,4)**2*14);for(let j=-2;j<l;j++)if(j<l-3||h(i,j)>.4)dot(g,q.x+(j>5&&h(i,j)>.7?1:0),q.y+j,css(LIMO[j<0?3:j<2?2:h(i,j>>1)>.5?1:0]),j<3?3:2,1);}
  }
  function borda(g,o){escava(g,o);franja(g,o);}
  const walls=(g,o,room)=>Mata.bake(g,o,room);

  /* ---------- Peças ---------- */
  // O que nasce dentro da lagoa pousa na altura da água.
  const D=Hall.DRAW,molha=(q,p)=>Room.agua(p.x,p.y)?{x:q.x,y:q.y+FUNDO,n:1}:q;
  const simples=(kind,name)=>{D[kind]=(g,q,p)=>{const m=molha(q,p);put(g,name,p.v||0,m.x,m.y);};};
  for(const [k,n]of[['hallTorre','torre'],['hallBarco','barco'],['hallRede','rede'],['hallSalgueiro','salgueiro'],['hallLapide','lapide'],['hallColuna','coluna'],['hallBanco','banco']])simples(k,n);
  D.hallCasa=(g,q,p,t)=>{const m=molha(q,p);put(g,'casa',p.v,m.x,m.y);if(p.v===1){const f=.5+.5*Math.sin(t*5+Math.sin(t*2.3)*2);glow(g,m.x+38,m.y-7,22,'#ffb45c',.34+.07*f);}};
  // O taboal balança na ponta, e o vento atravessa a sala de um lado para o outro.
  D.hallTaboa=(g,q,p,t)=>{if(!ready)return;const m=molha(q,p),[sx,sy,w,hh,dx,dy]=Atlas.taboa[p.v],s=Math.sin(t*1.1-(p.x+p.y)*.012),a=s>.55?1:s<-.75?-1:0,b=s>.1?1:0,x=R(m.x)+dx,y=R(m.y)+dy,c=F(hh*.34),d=F(hh*.66);g.drawImage(sheet,sx,sy,w,c,x+a,y,w,c);g.drawImage(sheet,sx,sy+c,w,d-c,x+(a>0?b:0),y+c,w,d-c);g.drawImage(sheet,sx,sy+d,w,hh-d,x,y+d,w,hh-d);};
  D.hallEstaca=(g,q,p,t)=>{put(g,'estaca',p.v,q.x,q.y);if(p.v===1){const f=.5+.5*Math.sin(t*7+Math.sin(t*3.1+p.x)*2);glow(g,q.x+12,q.y-46,42,'#ffb45c',.3+.05*f);glow(g,q.x+12,q.y-46,15,'#ffe2a0',.3+.1*f);
      for(let i=0;i<2;i++){const a=t*(2.3+i)+p.x+i*3,z=Math.sin(a*1.7)*6;dot(g,q.x+12+Math.cos(a)*(9+3*Math.sin(t*1.3+i)),q.y-46+z,'#f0e6c0',F(t*14+i)%2+1,1);}}}; // mariposas em volta da lanterna
  D.hallCapela=(g,q,p,t)=>{put(g,'capela',0,q.x,q.y);glow(g,q.x-5,q.y-62,24,'#c8e0b8',.1+.03*Math.sin(t*.7));};
  D.hallVelas=(g,q,p,t)=>{put(g,'velas',p.v,q.x,q.y);const f=.5+.5*Math.sin(t*6+p.x);glow(g,q.x,q.y-12,34,'#ffb45c',.26+.06*f);
    for(const [a,b,i]of p.v?[[-5,-8,0],[1,-9,1],[5,-10,2]]:[[-12,-10,0],[-5,-17,1],[2,-7,2],[8,-11,3]])chama(g,q.x+a,q.y+b,t+i*1.7+p.y);};
  function chama(g,x,y,t){const l=2+F(1.6*(.5+.5*Math.sin(t*9+Math.sin(t*4)*2))),s=Math.sin(t*3.1)>.6?1:0;dot(g,x-1,y-l+1,CERA[1],3,l);dot(g,x+s,y-l-1,CERA[1],1,2);dot(g,x,y-l+1,CERA[3],1,l-1);}
  Object.assign(Hall.COVER,{hallTorre:[36,176],hallCasa:[62,96],hallCapela:[72,112],hallSalgueiro:[62,160],hallColuna:[15,62],hallRede:[42,62],hallTaboa:[22,46],hallEstaca:[9,56],hallLapide:[13,30],hallBarco:[36,20],hallBanco:[32,30]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m,O={x:0,y:0};let lagoa=null,rasas=null,reflexos=null;
  // Visão de cima: o ponto da tela mostra água se nada, da beira do chão até ela, estiver na frente.
  const mostra=(sx,sy)=>{const Y=sy-FUNDO,u=(sx+2*Y)*.75,v=(2*Y-sx)*.75;if(u<374||v<LIM.y0||u>LIM.x1||v>LIM.y1)return false;return raio(u+1.5*FUNDO,v+1.5*FUNDO)?.k==='a';};
  function prepara(){
    const Ag=root.AuroraAgua,c=(x,y,z=-FUNDO)=>{const q=P(O,x,y,z);return[q.x,q.y];};
    lagoa=Ag.superficie([c(374,72),c(LIM.x1,72),c(LIM.x1,LIM.y1),c(374,LIM.y1)],{onde:mostra});
    rasas=Room.pocas.map(([a,b,r])=>{const L=[];for(let i=0;i<40;i++){const v=i/40*TAU,k=r+5*Math.sin(v*3+a);L.push(c(a+Math.cos(v)*k,b+Math.sin(v)*k/1.1,0));}return{x:a,y:b,r,s:Ag.superficie(L)};});
  }
  // Cada coluna da peça se dobra no próprio pé: assim o reflexo acompanha as duas faces da casa.
  function espelha(name,i,x,y,alto,forca){
    const [sx,sy,w,hh,dx,dy]=Atlas[name][i],a=document.createElement('canvas');a.width=w;a.height=hh;const k=a.getContext('2d',{willReadFrequently:true});k.drawImage(sheet,sx,sy,w,hh,0,0,w,hh);const im=k.getImageData(0,0,w,hh).data;
    const H=hh+alto,c=document.createElement('canvas');c.width=w;c.height=H;const q=c.getContext('2d'),out=q.createImageData(w,H),b=out.data,p=P(O,x,y,-FUNDO),X=p.x+dx,Y=p.y+dy;let topo=H;
    for(let u=0;u<w;u++){let v=hh-1;while(v>0&&im[(v*w+u)*4+3]<200)v--;if(v<hh*.3)continue;for(let j=1;j<alto&&v-j>=0;j++){const s=((v-j)*w+u)*4,t=((v+j)*w+u)*4;if(im[s+3]<200)continue;
      const Lx=F(X+u)-lagoa.x0,Ly=F(Y+v+j)-lagoa.y0;if(Lx<0||Ly<0||Lx>=lagoa.w||Ly>=lagoa.h||lagoa.d[Ly*lagoa.w+Lx]<3)continue;
      const some=1-j/alto;if(((u&1)*2+(Ly&1)*3)%4/4>some*1.7)continue;b[t]=im[s]*.5+6;b[t+1]=im[s+1]*.62+18;b[t+2]=im[s+2]*.62+18;b[t+3]=255*forca*Math.min(1,some*1.6);topo=Math.min(topo,v+j);}}
    q.putImageData(out,0,0);return{c,X,Y,w,H,topo};
  }
  function espelhos(){reflexos=[['torre',0,500,330,96,.66],['casa',1,683,374,52,.6],['casa',2,474,116,44,.6]].map(a=>espelha(...a));}
  function reflete(g,z,t,view){
    if(!reflexos){if(!ready)return;espelhos();}
    const T=F(t*12)/12;for(const e of reflexos){const X=R(z.x+e.X),Y=R(z.y+e.Y);if(X>view.w||Y>view.h||X+e.w<0||Y+e.H<0)continue;
      for(let v=e.topo;v<e.H;v+=2){const k=(v-e.topo)/(e.H-e.topo),s=R(Math.sin(v*.33+T*2.1)*(.5+1.5*k)+Math.sin(v*.12-T*1.3)*k);if(Math.sin(v*.5-T*1.7+Math.sin(v*.11)*3)>.9-k*.25)continue;g.drawImage(e.c,0,v,e.w,2,X+s,Y+v,e.w,2);}}
  }
  // Barquinhos de casca com uma vela dentro: a aldeia ainda solta um por noite. Uns dão a volta na torre, outros vão até a queda.
  function barquinhos(g,o,t,view){
    const um=(x,y,i,al=1,cai=0)=>{const q=P(o,x,y,-FUNDO-cai);if(!seen(q,view,40))return;const b=R(Math.sin(t*1.4+i)*.8),X=R(q.x),Y=R(q.y)+b;g.globalAlpha=al;
      if(!cai){dot(g,X-6,Y+1,'#0a1c20',12,2);for(let k=2;k<15;k+=2){const s=R(Math.sin(k*.9+t*2.4+i)*1.4);g.globalAlpha=al*(.62-k*.036);dot(g,X-1+s,Y+k+1,k<7?'#ffc860':'#c8782c',3-(k>8?1:0),1);}g.globalAlpha=al;}
      dot(g,X-6,Y-2,INK,12,3);dot(g,X-5,Y+1,INK,10,1);dot(g,X-5,Y-2,'#7a5a3c',10,1);dot(g,X-5,Y-1,'#543c2c',10,1);dot(g,X-4,Y,'#3c2a22',8,1);dot(g,X-1,Y-5,'#ece0b8',2,4);if(cai<14)chama(g,X-1,Y-5,t+i);g.globalAlpha=1;if(cai<14)glow(g,X,Y-6,24,'#ffb45c',.3*al);};
    for(let i=0;i<3;i++){const a=t*.055+i*TAU/3+.4;um(498+Math.cos(a)*78,328+Math.sin(a)*82,i);}
    for(let i=0;i<2;i++){const k=(t*.021+i*.5+.2)%1,x=846+k*160;um(Math.min(x,LIM.x1),322+8*Math.sin(k*9+i),i+5,x<856?(x-846)/10:x>994?Math.max(0,(1006-x)/12):1,x>LIM.x1?(x-LIM.x1)**1.6*.8:0);}
  }
  // Rãzinhas da margem: pulam na água quando alguém chega perto e só voltam depois que a pessoa vai embora.
  const RAS=[[612,196,-26,12],[640,284,6,34],[800,452,22,-26],[572,520,-26,-14],[366,300,26,8],[368,470,26,6],[372,612,24,10],[742,288,-10,30],[902,454,6,-30],[600,454,-8,-30]].map(([x,y,dx,dy],i)=>({x,y,dx,dy,i,at:-9,fora:false}));let sala=null;
  function ras(g,w,o,t,view){
    if(sala!==w.room){sala=w.room;for(const r of RAS){r.at=-9;r.fora=false;}}
    for(const r of RAS){const d=Math.hypot(w.hero.x-r.x,w.hero.y-r.y);if(!r.fora&&d<62&&!w.battle){r.fora=true;r.at=t;}else if(r.fora&&d>190&&t-r.at>5){r.fora=false;r.at=-9;}
      const v=r.fora?t-r.at:0,k=clamp(v/.42,0,1);if(r.fora&&v>1.7)continue;const x=r.x+r.dx*k,y=r.y+r.dy*k,q=P(o,x,y,Math.sin(k*Math.PI)*15-FUNDO*k);if(!seen(q,view,20))continue;const X=R(q.x),Y=R(q.y),s=(r.dx-r.dy)>0?1:-1;
      if(k<1){const papo=!r.fora&&Math.sin(t*2.2+r.i*2)>.72?1:0;dot(g,X-4,Y-4,INK,8,5);dot(g,X-3,Y-5,INK,6,1);dot(g,X-3,Y-4,'#688448',6,2);dot(g,X-3,Y-2,'#3a5a36',6,2);dot(g,X+s*2-(s<0?1:0),Y-5,'#f0dc7a',2,1);if(papo)dot(g,X+s*3-1,Y-2,'#c8cc94',3,2);if(r.fora){dot(g,X-s*6,Y-2,'#3a5a36',3,1);dot(g,X-s*8,Y-1,'#3a5a36',2,1);}}
      else for(let j=0;j<2;j++){const e=(v-.42)*1.1-j*.22;if(e<0||e>1)continue;const n=22;for(let i=0;i<n;i++)if(h(i,j)>e*.8){const a=i/n*TAU;dot(g,X+Math.cos(a)*(3+e*17),Y+Math.sin(a)*(1.5+e*8),e<.4?'#e4eec0':'#7ea486',e<.4?2:1,1);}if(v<.75)for(let i=0;i<6;i++){const u=(v-.42)/.33;dot(g,X+(h(i,3)-.5)*22*u,Y-Math.sin(u*3.1)*(6+7*h(i,4)),'#c8dcb0');}}}
  }
  function floorLive(g,w,o,t,view){
    const Ag=root.AuroraAgua,z=P(o,0,0);if(!lagoa)prepara();
    Ag.pinta(g,lagoa,z.x,z.y,t,{pal:'brejo',nitida:true,corre:[5,4],vis:view,rede:.7,espuma:.8});
    reflete(g,z,t,view);
    // Folhas de nenúfar, com a flor fechada.
    for(let i=0;i<34;i++){const x=384+h(i,21)*590,y=76+h(i,22)*580;if(!Room.agua(x,y)||!Room.agua(x+16,y+16)||!Room.agua(x-12,y)||!Room.agua(x,y-12)||Math.hypot(x-500,y-330)<60)continue;const q=P(o,x+Math.sin(t*.4+i)*2,y,-FUNDO);if(!seen(q,view,10))continue;const r=4+F(h(i,23)*4),X=R(q.x),Y=R(q.y);dot(g,X-r,Y,'#0a1c20',r*2,2);dot(g,X-r,Y-1,'#24442e',r*2,2);dot(g,X-r+1,Y-2,'#3a6038',r*2-2,1);dot(g,X-r+2,Y-1,'#547a42',r-1,1);dot(g,X+1,Y-1,'#102a2c',r-1,1);if(i%5===0){dot(g,X-2,Y-5,'#d8dca8',3,3);dot(g,X-1,Y-6,'#f4f4d0',1,2);}}
    // A lagoa passa por cima da beira da ilha e se desfaz no vazio.
    const beira=(chave,x0,y0,x1,y1)=>{const a=P(o,x0,y0,-FUNDO),b=P(o,x1,y1,-FUNDO),W=Math.abs(b.x-a.x),s=b.x>a.x?1:-1;if(!seen({x:(a.x+b.x)/2,y:(a.y+b.y)/2},view,150))return;const c=Ag.queda(chave,W,104,t,{pal:'brejo',some:true,rasga:.7,pe:0});for(let i=0;i<W;i++)g.drawImage(c,i,0,1,104,R(a.x+i*s),R(a.y+(b.y-a.y)*i/W)-1,1,104);};
    beira('aldeia-leste',LIM.x1,440,LIM.x1,302);beira('aldeia-sul',382,LIM.y1,558,LIM.y1);
    for(const p of rasas){const q=P(o,p.x,p.y);if(seen(q,view,50))Ag.pinta(g,p.s,z.x,z.y,t,{pal:'brejo',rede:.45,espuma:.45,anda:Ag.pisa(w,o,z,(x,y)=>Math.hypot(x-p.x,y-p.y)<p.r+4)});}
    barquinhos(g,o,t,view);ras(g,w,o,t,view);
    if(w.battle)return;
    // Bolhas que sobem do fundo, junto da torre: o som do sino ainda está lá embaixo.
    for(let i=0;i<5;i++){const k=(t*.34+i*.2)%1,n=F(t*.34+i*.2),q=P(o,545+h(i,n)*34,350+h(i,n+5)*46,-FUNDO);if(!seen(q,view,12))continue;const r=k<.5?1:1+R((k-.5)*12);if(k<.5)dot(g,q.x,q.y,'#7ea486',2,2);else for(let j=0;j<12;j++)if(h(j,i)>k-.3)dot(g,q.x+Math.cos(j/12*TAU)*r,q.y+Math.sin(j/12*TAU)*r*.5,'#7ea486');}
  }
  function live(g,w,o,view,t){
    Mata.live(g,o,w.room,t);
    // Névoa deitada sobre a lagoa, em faixas de pontos que passam devagar.
    for(let i=0;i<12;i++){const x=400+((i*97+t*7)%570),y=96+((i*151)%540);if(!Room.agua(x,y))continue;const q=P(o,x,y,2);if(seen(q,view,60)&&!w.battle)glow(g,q.x,q.y,44,'#7ea89a',.055);}
    const c=P(o,RODA.x,RODA.y);
    if(seen(c,view,300)){const H=210,lean=.26;g.fillStyle='#c8dcc0'; // luar gasto que a névoa deixa passar, bem no meio da praça
      for(let s=-2;s<=2;s++){const al=(.032+.012*Math.sin(t*.45+s*1.9))*(1-Math.abs(s)*.14),q=P(o,RODA.x+s*32,RODA.y-s*24);for(let v=0;v<H;v+=2){const k=v/H,x=q.x+v*lean,y=R(q.y+8-v),ww=R(10*(1-k*.3));if(y<-2||y>view.h+2)continue;g.globalAlpha=al*(1-k*.8);g.fillRect(R(x-ww),y,ww*2,1);}}g.globalAlpha=1;}
    if(w.battle)return;
    for(let i=0;i<18;i++){const on=Math.sin(t*(.6+h(i)*.6)+i*2.4);if(on<.1)continue;const x=390+h(i,8)*580+Math.sin(t*.5+i)*20,y=90+h(i,9)*560+Math.cos(t*.4+i*1.7)*16,q=P(o,x,y,10+22*h(i,4)+Math.sin(t+i)*5);if(!seen(q,view,10))continue;glow(g,q.x,q.y,9,'#cfe87a',.28*on);dot(g,q.x,q.y,'#f0ffc0',on>.7?2:1,1);}
  }
  root.AuroraHamlet={tone,floor,light,walls,borda,dress(){},floorLive,live,put,chama,mede:()=>lagoa&&{w:lagoa.w,h:lagoa.h}};
})(window);

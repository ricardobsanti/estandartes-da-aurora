/* Arte do Ninho da Aranha-Cristal (nest-room.js): o abismo que corta a sala, a laje pendurada, as estacas e o emaranhado de fios de vidro.
 * O emaranhado é pintado uma vez a cada corte, do fio de baixo para o de cima; cada fio abre uma fresta nos que passam por baixo dele. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraNestRoom,Px=root.AuroraPixels,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit,{smooth}=Px;
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const ROCHA=ramp('04060e 0c1020 171d36 262f50 3e4b6e 6c7a9c'),SEDA=ramp('1c1a38 2e2a58 4c4486 7c70bc b8aee4 eae4ff');
  const V=['#1c1640','#4a3890','#7c5cd0','#b49cf4','#e4dcff','#ffffff'],css=c=>'rgb('+c+')',glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),Ar=()=>root.AuroraAranha;
  const mundo=()=>root.auroraDungeon?.world,[X0,,X1]=S.ABISMO;

  /* ---------- Chão ---------- */
  function tone(x,y,e,b){
    const borda=(smooth(y,x*.3,9,71)-.5)*7,a=x-X0-borda,z=X1-x+(smooth(y,x*.3,8,72)-.5)*7;
    if(a>-5&&z>-5){ // a parede de cá desce na sombra; a de lá só mostra a quina
      if(a<0)return ROCHA[a>-2?5:4];if(z<0)return ROCHA[z>-2?5:4];if(z<2)return ROCHA[2];
      const d=a*.67,v=y-a,n=smooth(v,d*2.2,15,9),risca=Math.abs(Math.sin(d*.42+smooth(v,d,22,4)*4)),veio=smooth(v*.5,d*.3,9,33);
      if(veio>.8&&d<20)return SEDA[clamp(F(3-d/8),0,3)];
      return ROCHA[clamp(F(3.6-d/6.5+n*1.3-(risca<.16?1:0)+e*.6),0,4)];}
    const N=S.NINHO,dx=x-N.x,dy=y-N.y,d=Math.hypot(dx,dy);if(d>N.r||d<5)return null; // a teia no chão, mais viva perto do meio
    const an=(Math.atan2(dy,dx)+TAU)/TAU*13,s=an+.18*Math.sin(F(an)*2.3),f=s-F(s),raio=Math.min(f,1-f)/13*TAU*d,anel=d*(1+.13*(1-(2*f-1)**2)),m=((anel%21)+21)%21,fim=d>N.r-14&&h(F(x/4),F(y/4),3)>.5;
    if(fim)return null;const t=clamp(3.9-d/52+e*.5+(h(F(x/2),F(y/2),8)>.93?1.4:0),1,5);
    if(raio<.95)return SEDA[F(t)];if(Math.min(m,21-m)<.85)return SEDA[Math.max(1,F(t-.5))];return null;
  }

  /* ---------- Peças ---------- */
  const D=Hall.DRAW;D.hallAbismo=()=>{};
  const fioDe=n=>S.FIOS.findIndex(f=>f.includes(n));
  D.hallAgulhaOsso=(g,q,p,t)=>{ // agulha de osso cravada na pedra, com a argola onde o fio foi atado
    const N=mundo()?.room.neve,vivo=!!N?.fios?.[fioDe(p.n)]?.v,d=p.bateu===undefined?9:(mundo()?.time??t)-p.bateu,s=d<.3?Math.sin(d*70)*2*(1-d/.3):0,x=R(q.x),y=R(q.y);
    g.fillStyle='rgba(4,6,14,.5)';g.fillRect(x-7,y-1,15,3);dot(g,x-4,y-3,'#262f50',9,4);dot(g,x-3,y-4,'#6c7a9c',6,1);
    for(let v=0;v<46;v++){const w=v<8?4:v<30?3:2,k=R(s*v/46);dot(g,x-(w>>1)-1+k,y-3-v,'#1a1426',w+2);dot(g,x-(w>>1)+k,y-3-v,v%11===0?'#8c7a78':'#cbbfae',w);if(w>2)dot(g,x+(w>>1)+k,y-3-v,'#86788a');}
    const k=R(s),a=y-S.ALTO;dot(g,x-3+k,a-3,'#1c1640',7,7);dot(g,x-2+k,a-2,vivo?'#b49cf4':'#3e4b6e',5,5);dot(g,x-1+k,a-1,vivo?'#e4dcff':'#262f50',2,2);
    if(vivo){for(let j=0;j<3;j++)dot(g,x-2+k,y-30+j*4,V[3-j%2],5,2);glow(g,x,a,15,'#a084f0',.2+.06*Math.sin(t*2+p.n));}
  };
  Object.assign(Hall.COVER,{hallAgulhaOsso:[7,52]});

  /* ---------- O emaranhado ---------- */
  const O0={x:0,y:0},ponta=n=>{const q=P(O0,...S.ESTACAS[n]);return{x:q.x,y:q.y-S.ALTO};},QS=S.ESTACAS.map((_,n)=>ponta(n));
  const CX=F(Math.min(...QS.map(q=>q.x)))-8,CY=F(Math.min(...QS.map(q=>q.y)))-8,CW=R(Math.max(...QS.map(q=>q.x))-CX)+10,CH=R(Math.max(...QS.map(q=>q.y))-CY)+12;
  const linha=(a,b,f)=>{const L=Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y)));for(let i=0;i<=L;i++){const u=i/L;f(R(a.x+(b.x-a.x)*u),R(a.y+(b.y-a.y)*u),u,i);}};
  let tela=null,claro=null,chave='';
  function pinta(N){
    const c=N.fios.map(f=>f.v).join('');if(c===chave&&tela)return;chave=c;const novo=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return c;};
    tela||(tela=novo());claro||(claro=novo());const g=tela.getContext('2d');g.clearRect(0,0,CW,CH);
    for(let i=S.FIOS.length-1;i>=0;i--){if(!N.fios[i].v)continue;const [a,b]=S.FIOS[i].map(n=>({x:QS[n].x-CX,y:QS[n].y-CY}));
      linha(a,b,(x,y)=>g.clearRect(x-4,y-4,9,9));                                           // a fresta em quem está por baixo
      linha(a,b,(x,y)=>dot(g,x-1,y-1,V[0],4,4));linha(a,b,(x,y)=>dot(g,x,y,V[2],2,2));linha(a,b,(x,y,u,n)=>dot(g,x,y,(n+i*7)%23<3?V[4]:V[3],2,1));}
    const q=claro.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,CW,CH);q.drawImage(tela,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#ffffff';q.fillRect(0,0,CW,CH);
  }
  function fios(g,w,o,t){
    const N=w.room.neve;if(!N.fios)return;const A=Ar(),lugar=n=>({x:QS[n].x+o.x,y:QS[n].y+o.y}),nasce=N.teceAt===undefined?1:clamp((w.time-N.teceAt)/.7);
    if(nasce<1)S.FIOS.forEach(([a,b],i)=>{const k=clamp(nasce*1.6-i*.07);if(k>0)A?.fio(g,lugar(a),lugar(b),{k,t,seed:i,grosso:2});});
    else{pinta(N);const e=N.errou&&w.time-N.errou.at<.5?1-(w.time-N.errou.at)/.5:0,s=e?R(Math.sin(t*90)*1.6*e):0;g.drawImage(tela,R(o.x+CX),R(o.y+CY+s));if(e){g.globalAlpha=e*.85;g.drawImage(claro,R(o.x+CX),R(o.y+CY+s));g.globalAlpha=1;}
      S.FIOS.forEach(([a,b],i)=>{if(!N.fios[i].v)return;const u=(t*(.09+.03*h(i))+h(i,2))%1,p=lugar(a),q=lugar(b),x=p.x+(q.x-p.x)*u,y=p.y+(q.y-p.y)*u;if(S.FIOS.some((_,j)=>{if(j>=i||!N.fios[j].v)return false;const c=S.cruza(i,j);if(!c)return false;const z=P(o,...c);return Math.hypot(z.x-x,z.y-S.ALTO-y)<8;}))return;dot(g,x-1,y,V[5],4,2);glow(g,x,y,9,'#c8b4ff',.35);});}
    S.FIOS.forEach(([a,b],i)=>{const f=N.fios[i],v=w.time-f.at;if(f.v||v>.75||f.de===undefined)return;const p=lugar(f.de),q=lugar(f.de===a?b:a),k=1-clamp(v/.3)**.7; // cortado, o fio chicoteia de volta para a outra estaca
      if(k>.02)A?.fio(g,q,{x:q.x+(p.x-q.x)*k,y:q.y+(p.y-q.y)*k+20*(1-k)},{t,seed:i,grosso:2,treme:9*(1-k)});A?.estilhaco(g,p.x,p.y,v,{n:12,v:90,alto:24,tam:4,life:.6,seed:i+2});if(v<.16)glow(g,p.x,p.y,46,'#e4dcff',.8*(1-v/.16));});
  }

  /* ---------- A laje ---------- */
  let pedra=null;const LX=66,LY=38;
  function lajeTela(){
    if(pedra)return pedra;pedra=document.createElement('canvas');pedra.width=132;pedra.height=96;const g=pedra.getContext('2d'),mx=(X1-X0)/2+5,my=(S.PONTE[3]-S.PONTE[1])/2-1,dentro=(x,y)=>Math.abs(x)<mx-2.5*smooth(y+90,x,9,5)&&Math.abs(y)<my-2.5*smooth(x+90,y,9,6);
    for(let j=0;j<96;j++)for(let i=0;i<132;i++){const sx=i-LX+.5,sy=j-LY+.5,X=(sx+2*sy)*.75,Y=(2*sy-sx)*.75;
      if(dentro(X,Y)){const q=Neve().laje(X+300+Y*.2,Y+300,24,15),e=((i&1)*2+(j&1)*3)%4/4,b=!dentro(X-2.4,Y)||!dentro(X,Y-2.4);dot(g,i,j,css(b?[150,160,196]:q.m<1.3?ROCHA[2]:ROCHA[clamp(F(3.3+q.q*1.3+e*.7),3,5)]));continue;}
      for(let z=1;z<17;z++){const A=[(sx+2*(sy-z))*.75,(2*(sy-z)-sx)*.75];if(dentro(...A)){const n=smooth(sx,z*2,7,12);dot(g,i,j,css(ROCHA[clamp(F((sx<0?3.4:2.4)+n-z/11),0,4)]));break;}}}
    return pedra;
  }
  const Neve=()=>root.AuroraSnowbound,meio=[(S.PONTE[0]+S.PONTE[2])/2,(S.PONTE[1]+S.PONTE[3])/2];
  function laje(g,w,o,t){
    const N=w.room.neve,q=P(o,...meio),z=N.ponte?0:(1-N.laje)*104,s=N.ponte?0:Math.sin(t*.9)*1.4*(1-N.laje),x=R(q.x+s),y=R(q.y-z);
    if(!N.ponte){const vivos=N.fios.flatMap((f,i)=>f.v?[i]:[]);for(const i of vivos){const a={x:x-44+(i%4)*29,y:y-(i<4?14:-8)+(i%4)*3},b={x:x+(i-3.5)*5,y:y-230-i*7};Ar()?.fio(g,b,a,{t,seed:i+20,grosso:i%2?1:2});}} // um cabo para cada fio que ainda resta
    g.drawImage(lajeTela(),x-LX,y-LY);
    if(N.ponte&&w.time-N.ponteAt<1.1){const v=w.time-N.ponteAt;root.AuroraMec.onda(g,q.x,q.y+4,86*(1-(1-v/1.1)**2),v/1.1,{pal:'roxo',larg:20});for(let i=0;i<8;i++){const a=i/8*TAU;root.AuroraMec.em(g,'leque'+i%2,v/.8-h(i)*.15,q.x+Math.cos(a)*48,q.y+6+Math.sin(a)*24,{pal:'pedra',flip:Math.cos(a)<0});}for(const s of[-30,28])root.AuroraMec.em(g,'estilhaco'+(s>0?1:0),v,q.x+s,q.y+6,{pal:'pedra'});}
  }

  function floorLive(g,w,o,t,view){
    const N=w.room.neve;for(let i=0;i<14;i++){const y=90+h(i,3)*490,x=X0+16+h(i,4)*52,k=(t*(.12+.08*h(i))+h(i,5))%1,q=P(o,x,y);if(q.x<-20||q.x>view.w+20)continue;g.globalAlpha=Math.sin(k*Math.PI)*.7;dot(g,q.x,q.y+34-k*50,i%3?'#7c70bc':'#b8aee4',k<.5?1:2);}g.globalAlpha=1; // o fundo respira pó de cristal
    if(N.ponte)laje(g,w,o,t);
    const c=P(o,S.NINHO.x,S.NINHO.y);glow(g,c.x,c.y,120,'#7c5cd0',.1+.03*Math.sin(t*1.1));
  }
  function live(g,w,o,view,t){
    const N=w.room.neve;if(!N.ponte)laje(g,w,o,t);fios(g,w,o,t);
    for(const e of w.enemies)if(e.rompeu&&w.time-e.rompeu.at<.5){const q=P(o,e.rompeu.x,e.rompeu.y);Ar()?.estilhaco(g,q.x,q.y-22,w.time-e.rompeu.at,{n:9,v:70,alto:18,tam:4,life:.45,seed:e.id});}
  }
  // O laço da Fiandeira, da mão dela até a Aurora (monster-art.js chama com o quadro já posicionado).
  function lacoDe(g,x,y,s,e,q,time){
    const l=e.linha;if(!l)return;const a={x:x+s*24,y:y-34},d={x:(l.x-e.x-l.y+e.y)*2/3,y:(l.x-e.x+l.y-e.y)/3},b={x:q.x+d.x,y:q.y+d.y-20},preso=e.state==='puxa';
    Ar()?.fio(g,a,b,{t:time,seed:e.id,grosso:2,cede:preso?0:10,treme:preso?1:0});
    for(let i=1;i<5;i++)glow(g,a.x+(b.x-a.x)*i/5,a.y+(b.y-a.y)*i/5,16,'#c8b4ff',.3);
    if(preso)for(let r=0;r<3;r++)for(let i=0;i<20;i++){const n=i/20*TAU;if(Math.sin(n)<0)continue;dot(g,b.x+Math.cos(n)*11,b.y+8-r*7+Math.sin(n)*4,V[(i+r)%5===0?5:3],2,1);}
    else Ar()?.lasca(g,b.x,b.y,5,time*16);
  }
  root.AuroraNestArt={tone,floorLive,live,lacoDe};
})(window);

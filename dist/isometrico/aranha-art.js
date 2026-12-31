/* Arte da Aranha-Cristal (0.62): o corpo (assets/aranha.png, pintado por tools/battle-frames/aranha.py) e as cenas dos golpes dela.
 * No ventre aberto como um geodo ficou preso o lampião de um mineiro. O fio é de vidro: tem brilho que corre por dentro e se parte em lascas.
 * O que passa por trás da Aurora vai em under ou na metade de trás de Fx.volta. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {sparks,estrela,poeira,over,under}=S.kit,R=Math.round,F=Math.floor,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,entra=k=>clamp(k)**2,span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z;
  const V=['#1c1640','#4a3890','#7c5cd0','#b49cf4','#e4dcff','#ffffff'],LA=['#3a1808','#a8401c','#f08a2c','#ffc45c','#fff4c8','#ffffff'];
  // Cor que o cristal devolve, conforme o último golpe que recebeu.
  const TOM={corte:['#1a2030','#46566e','#8496ac','#c0d0dc','#f0f6f8','#ffffff'],brasa:LA,gelo:['#122448','#1f4f88','#3a8ccc','#7ccaf0','#c8f0fc','#ffffff'],luz:['#3a2c08','#987418','#e4bc3c','#ffe480','#fff8d0','#ffffff'],terra:['#1c2410','#486024','#84a040','#bcd070','#ecf4c0','#ffffff'],vento:['#10302c','#24706a','#4cb8a4','#90e4d0','#dcfcf4','#ffffff']};
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),emVolta=(g,E,q,draw)=>Fx.volta(g,E.hero,q.x,q.y,draw);
  const sombra=(g,x,y,rx,a)=>{const ry=rx*.42;g.fillStyle='rgba(6,8,22,'+a+')';for(let j=-R(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2),1);}};

  /* ---------- Fio de vidro ---------- */
  // Do ponto a ao ponto b até a fração k: contorno escuro, miolo claro e um brilho que corre. cede: quanto o fio pende; treme: quanto vibra.
  function fio(g,a,b,{k=1,cede=0,treme=0,t=0,seed=0,grosso=1,c=V,apaga=0,passo=1}={}){
    const L=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),n=Math.ceil(L*clamp(k)/passo);
    for(let i=0;i<=n;i++){const u=i*passo/L,q=Math.sin(Math.PI*u);if(apaga&&h(i*.31+seed)<apaga)continue;
      const x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u)+cede*q+treme*q*Math.sin(t*70+u*9+seed),v=((u*3-t*1.7+h(seed))%1+1)%1;
      if(grosso>1)dot(g,x-1,y-1,c[1],grosso+1,grosso+1);dot(g,x,y,c[v>.93?5:v>.84?4:grosso>1?3:2],grosso,grosso);}
  }
  // Lasca: um cristal de duas pontas, claro de um lado e escuro do outro, girando em passos.
  function lasca(g,x,y,L,a,c=V){
    L=Math.max(2,R(L));const co=Math.cos(a),si=Math.sin(a),w=Math.max(1,L*.24);
    for(let i=-L;i<=L;i++){const u=1-Math.abs(i)/L,m=w*(u<.35?u/.35:1);for(let j=-R(m);j<=R(m);j++){const e=Math.abs(j)>=R(m)&&L>4;dot(g,x+co*i-si*j,y+si*i+co*j,e?c[1]:j<0?c[4]:j===0?c[3]:c[2]);}}
  }
  function estilhaco(g,x,y,t,{n=16,v=120,alto=40,tam=6,life=.8,seed=1,c=V}={}){
    if(t<0||t>life*1.2)return;for(let i=0;i<n;i++){const l=life*(.6+.5*h(i*7+seed)),k=t/l;if(k>=1)continue;const a=(i+h(i+seed))/n*TAU,d=v*(.35+.7*h(i*3+seed))*sai(k)*life,z=arco(k*1.05,alto*(.4+h(i*5+seed)));lasca(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.46-z,tam*(.5+.7*h(i*11+seed))*(k<.6?1:1-(k-.6)*2.4),t*9*(h(i)>.5?1:-1)+i,c);}
  }

  /* ---------- Corpo ---------- */
  const W=128,H=111,COLS=12,AX=66,AY=89,CLIPS={sleep:[0,8],wake:[8,12],idle:[20,12],fury:[32,10],run:[42,8],raise:[50,5],stab:[55,6],both:[61,6],spin:[67,7],weave:[74,8],curl:[82,4],hang:[86,6],shut:[92,10],stagger:[102,8],hurt:[110,1],dying:[111,10]};
  Art.register('aranha',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/aranha.png?v=0.65.1',head:[-22,-60],face:[28,43]},draw,light});
  const TETO=360; // altura de onde desce o fio
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,F(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:F(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.15);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',3);
    if(st==='wake')return at('wake',t/1.15);
    if(st==='shut')return CLIPS.shut[0]+CLIPS.shut[1]-1;
    if(f?.recoil>0&&st!=='cast')return CLIPS.hurt[0];
    if(st==='cast'||st==='casting'||st==='release')return loop('weave',10);
    if(st==='stagger')return loop('stagger',8);
    return f?.fury?loop('fury',10):loop('idle',8);
  }
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),L=Art.build('aranha'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-1)/.95):0;
    if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),flash=time-(e.hitAt??-9)<.07,lift=e.lift||0,x=R(q.x+dx),y=R(q.y+dy-lift),st=e.state,clip=st==='cena'?e.clip[0]:st;
    const paint=(img,fr,px,py)=>{const sx=fr%COLS*W,sy=F(fr/COLS)*H;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,sx,sy,W,H,px-AX,py-AY,W,H);};
    if(death<=0)Art.shadow(g,R(q.x),R(q.y),R(44*(1-Math.min(.7,lift/170))));
    if(death>0){ // o corpo racha em cristais, que caem um a um; a luz do lampião fica no ar mais um instante
      const sx=n%COLS*W,sy=F(n/COLS)*H;g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      for(let j=0;j<H;j+=6)for(let i=0;i<W;i+=6){const v=h(i*.7+j*1.9),c=death*1.5-v;if(c>.5)continue;const cai=c>0?c*c*60:0;g.drawImage(L.sheet,sx+i,sy+j,6,Math.min(6,H-j),i-AX,j-AY+R(cai),6,Math.min(6,H-j));}g.restore();
      for(let i=0;i<26;i++){const v=(death-h(i)*.6)*1.9;if(v<0||v>1)continue;lasca(g,x+(h(i*3)-.5)*92,Math.min(y+2,y-44*(1-h(i)*.6)+58*v*v),(2+4*h(i*5))*(1-v*.8),i+v*5);}
      const k=smooth(death);glow(g,x+17*s,y-34-30*k,30,'#ffb44c',.55*(1-death));if(death<.96)for(let i=0;i<3;i++)dot(g,x+17*s-2+i%2,y-34-30*k-i*2,LA[4-i],4-i,2);return;
    }
    if(lift>3&&e.dying<0){const o={x:x+10*s,y:y-70};fio(g,{x:o.x,y:o.y-TETO},o,{t:time,seed:3,grosso:2,treme:.6});} // pendurada, o fio some no escuro do teto
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced||e.dying>=0)return;
    const fechada=clip==='shut'||f?.cast?.move==='geodo',tom=TOM[f?.cast?.tom||e.tom]||null;
    if(fechada&&tom){ // o cristal guarda a cor do último golpe
      const v=time-(e.tomAt??-9),k=.5+.5*Math.sin(time*5);glow(g,x+8*s,y-34,54,tom[3],.2+.1*k+.4*Math.max(0,1-v*2));
      for(let i=0;i<15;i++){const a=i/15*TAU+time*.5,b=.55+.45*Math.sin(time*3+i*2.4);if(b<.35)continue;const px=x+(8+Math.cos(a)*(36+5*h(i)))*s,py=y-32+Math.sin(a)*(26+4*h(i*3));dot(g,px-1,py,tom[3],3,1);dot(g,px,py-1,tom[b>.8?5:4],1,3);}
      if(v<.5)for(let j=0;j<2;j++){const u=(v-j*.08)/.4;if(u>0&&u<1)ring(g,x+8*s,y-32,20+40*sai(u),16+30*sai(u),tom[u<.4?4:3],.2+u*.7,j,2);}}
    glow(g,x+17*s,y-(clip==='spin'?56:34),clip==='sleep'?18:26,'#ffa03c',(clip==='sleep'?.16:.3)+.06*Math.sin(time*7));
    if(st==='sleep'){for(let i=0;i<3;i++){const k=(time*.2+i/3)%1;g.globalAlpha=(1-k)*.6;dot(g,x+(17+Math.sin(k*5+i)*4)*s,y-40-k*26,V[4],1,1);g.globalAlpha=1;}return;}
    if(st==='wake'){const t=e.t||0;estilhaco(g,x,y-6,t-.28,{n:20,v:110,alto:46,tam:5,life:.8,seed:3});poeira(g,x,y,t-.28,{n:46,v:120,c:V});return;}
    for(let i=0;i<5;i++){const k=(time*.7+h(i))%1;if(k<.22)dot(g,x+(-8+66*h(i*3+F(time*.7+h(i))))*s,y-34-44*h(i*7+F(time*.7+h(i))),k<.1?V[5]:V[4],k<.1?2:1,1);} // reflexos nos cristais
  }
  function light(at,e,b,time){
    if(e.state==='sleep'||!b)return at(e,10,24,84+3*Math.sin(time*5),[176,116,70]);
    const f=b.boss,c={brasa:[230,130,60],gelo:[110,180,236],luz:[236,206,120],corte:[176,190,210]}[f?.cast?.tom];
    at(e,10,30,(f?.fury?118:100)+Math.sin(time*7)*3,c||(f?.fury?[172,136,230]:[190,140,130]));
  }
  // Pontos do corpo em repouso: a boca do geodo, de onde sai o fio, e a cabeça.
  const fiandeira=(o,d)=>({x:o.x-d*10,y:o.y-54});
  const correr=(a,b,X,ea=k=>k)=>t=>{const k=ea(span(t,X[0],X[1]));return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)};};

  /* ---------- Agulhada ---------- */
  under.aranha_agulhada=(g,f,t,E)=>{
    const X=f.T;for(const [de,ate,a,b,seed]of [[X.go,X.hit[0]-.12,f.home,f.stop,0],[X.back,X.home,f.stop,f.home,60]]){const onde=correr(a,b,[de,ate],smooth);
      for(let s=de,i=0;s<Math.min(t,ate);s+=.045,i++){const k=(t-s)/.5;if(k>=1)continue;const p=E.p(onde(s)),x=p.x+(h(i+seed)-.5)*54,y=p.y+(h(i*3+seed)-.5)*14;dot(g,x-1,y,V[k<.4?4:2],k<.5?3:1,1);if(k<.5)dot(g,x+(h(i*5)-.5)*12,y-arco(k*2,9),V[4]);}} // as pontas das patas riscam a pedra
    X.hit.forEach((a,i)=>{const v=t-a;if(v>0&&v<.5){const q=E.p(f.c);for(let j=0;j<7;j++){const an=j/7*TAU+i,L=(9+10*h(j+i))*sai(v*8);for(let m=3;m<L;m+=1)if(h(m+j)>v*1.6)dot(g,q.x+Math.cos(an)*m,q.y+3+Math.sin(an)*m*.45,V[m<L*.5?0:1]);}}});
  };
  over.aranha_agulhada=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?-1:1;
    X.hit.forEach((a,i)=>{const big=i===2,v=t-a,p={x:q.x+[-5,6,0][i],y:q.y-[22,13,18][i]};
      if(v>-.1&&v<.12)for(let e=0;e<(big?2:1);e++){const k=span(v,-.1,0),de={x:s.x+d*(20-e*12),y:s.y-(big?92:[84,50][i])+e*8};for(let j=0;j<18;j++){const u=k-j*.035;if(u>0)dot(g,lerp(de.x,p.x,u)-1,lerp(de.y,p.y,u)-1,V[j<4?5:j<10?4:3],big?3:2,big?3:2);}} // risco da ponta
      if(v<0)return;estrela(g,p.x,p.y,v,V,big?1.9:1.1);sparks(g,p.x,p.y,v,{n:big?26:12,c:V,v:big?180:115,seed:i+4,up:big?90:50});if(big){estilhaco(g,q.x,q.y+2,v,{n:15,v:100,alto:34,tam:6,seed:9});for(let j=0;j<2;j++){const u=(v-j*.06)/.42;if(u>0&&u<1)ring(g,q.x,q.y+3,12+56*sai(u),5+24*sai(u),V[u<.3?5:3],.2+u*.7,j,u<.4?2:1);}}});
  };

  /* ---------- Fio de Vidro ---------- */
  over.aranha_fio=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,a=fiandeira(o,d),p={x:q.x,y:q.y-20},puxa=t>X.hit[0]?1:0;
    if(t<X.lanca)for(let i=0;i<16;i++){const u=(t*2.6+h(i))%1,an=h(i*3)*TAU,r=(1-u)*30;dot(g,a.x+Math.cos(an)*r,a.y+Math.sin(an)*r*.8,V[u>.6?5:3],u>.6?2:1,u>.6?2:1);} // o brilho se junta na boca do geodo
    if(t<X.lanca)return;
    const solta=span(t,X.solta,X.solta+.4),k=span(t,X.lanca,X.pega);
    if(solta<1)for(let j=0;j<3;j++)fio(g,{x:a.x,y:a.y+j*3-3},{x:p.x,y:p.y+(j-1)*7},{k:sai(k),cede:k<1?18*(1-k):(j-1)*3,treme:t<X.pega+.18?3*(1-span(t,X.pega,X.pega+.18)):puxa&&t<X.solta?1:0,t,seed:j,grosso:j===1?2:1,apaga:solta});
    if(k<1){const x=lerp(a.x,p.x,sai(k)),y=lerp(a.y,p.y,sai(k))+18*(1-k)*Math.sin(Math.PI*sai(k));lasca(g,x,y,7,Math.atan2(p.y-a.y,p.x-a.x));return;}
    if(solta<1)emVolta(g,E,q,(g,frente)=>{const aperta=1-.24*span(t,X.pega,X.hit[1]);for(let r=0;r<5;r++){const n=26;for(let i=0;i<n;i++){const an=i/n*TAU+r;if((Math.sin(an)>=0)!==frente||i/n>span(t,X.pega+r*.05,X.pega+.16+r*.05)||h(i+r*31)<solta)continue;dot(g,q.x+Math.cos(an)*12*aperta,q.y-5-r*7+Math.sin(an)*4.5+Math.sin(an+r)*2,V[(i+F(t*18))%9===0?5:frente?4:2],2,1);}}}); // voltas de fio em torno dela
    // Dois pulsos de luz descem pelo fio; o segundo leva a chama do lampião junto.
    X.hit.forEach((b,i)=>{const u=span(t,b-(i?.34:.2),b),c=i?LA:V;if(u>0&&u<1)for(let j=0;j<16;j++){const v=u-j*.022;if(v<0)continue;const x=lerp(a.x,p.x,v),y=lerp(a.y,p.y,v),m=R((i?7:4)*(1-j/16));dot(g,x-m/2,y-m/2,c[j<3?5:j<8?4:3],m,m);}
      const z=t-b;if(z>=0){estrela(g,p.x,p.y,z,c,i?2:1.1);sparks(g,p.x,p.y,z,{n:i?32:14,c,v:i?185:110,seed:i+7,up:i?110:50});if(i){glow(g,p.x,p.y,64,'#ffb44c',Math.max(0,.6-z*1.6));estilhaco(g,q.x,q.y-10,z,{n:20,v:120,alto:44,tam:5,seed:12});}}});
  };

  /* ---------- Teia Fechada ---------- */
  const RAIOS=11,VOLTAS=[.26,.44,.62,.8,.98],raioT=i=>i/RAIOS*TAU+.16*Math.sin(i*2.7);
  // Nó da teia: v é a distância do meio (0 a 1); fecha levanta a borda até virar um casulo em volta dela.
  function no(q,i,v,k,fecha){const a=raioT(i),r=74*v*k*(1-.8*smooth(fecha)),z=smooth(fecha)*(v*62)*(1-.12*v);return{x:q.x+Math.cos(a)*r,y:q.y+3+Math.sin(a)*r*.46-z,frente:Math.sin(a)>=0};}
  function teia(g,f,t,E,frente){
    const X=f.T,q=E.p(f.c),k=sai(span(t,X.tece,X.hit[0]-.1)),fecha=span(t,X.fecha,X.hit[3]-.12),fim=span(t,X.hit[3],X.hit[3]+.22);if(k<=0||fim>=1)return;
    const treme=X.hit.slice(0,3).reduce((s,a)=>s+(t>a&&t<a+.22?2.4*(1-(t-a)/.22):0),0);
    for(let i=0;i<RAIOS;i++){const b=no(q,i,1.06,k,fecha);if(b.frente!==frente)continue;fio(g,no(q,i,.05,k,fecha),b,{t,seed:i,treme,cede:-6*fecha,apaga:fim});if(!fecha)lasca(g,b.x,b.y,4,Math.PI/2);}
    VOLTAS.forEach((v,n)=>{if(k<v*.8)return;for(let i=0;i<RAIOS;i++){const a=no(q,i,v,k,fecha),b=no(q,(i+1)%RAIOS,v,k,fecha);if((a.y+b.y>=2*q.y+6)!==frente&&!fecha||fecha&&(Math.sin(raioT(i)+.28)>=0)!==frente)continue;
      const corta=X.hit.slice(0,3).some((c,j)=>t>c&&(i*3+n*5+j*4)%7===0);if(corta&&!fecha)continue;
      fio(g,a,b,{t,seed:i+n*13,cede:(fecha?0:-5*v),treme:treme*.5,apaga:fim});}});
  }
  under.aranha_teia=(g,f,t,E)=>{const q=E.p(f.c);if(t>f.T.tece&&t<f.T.hit[3])glow(g,q.x,q.y+4,70,'#7c5cd0',.16);teia(g,f,t,E,false);};
  over.aranha_teia=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,m=fiandeira(o,d);teia(g,f,t,E,true);
    if(t<X.tece+.5)for(let i=0;i<4;i++){const u=span(t,X.tece-.2+i*.05,X.tece+.3+i*.05);if(u>0&&u<1){const b=no(q,i*3,1,1,0),x=lerp(m.x,b.x,u),y=lerp(m.y,b.y,u)-arco(u,46);fio(g,{x:lerp(m.x,x,.7),y:lerp(m.y,y,.7)-arco(u,14)},{x,y},{t,seed:i});lasca(g,x,y,5,u*9);}}
    X.hit.slice(0,3).forEach((a,i)=>{const v=t-a;if(v<0)return;const an=raioT(i*4+1),r=34;const p={x:q.x+Math.cos(an)*6,y:q.y-16};if(v<.12)fio(g,{x:q.x+Math.cos(an)*r*2,y:q.y+Math.sin(an)*r},p,{t,grosso:2,seed:i,apaga:v*6});estrela(g,p.x,p.y,v,V,1.1);sparks(g,p.x,p.y,v,{n:13,c:V,v:120,seed:i+2,up:55});}); // um fio estala e chicoteia
    const c=span(t,X.fecha+.2,X.hit[3]);if(c>0&&c<1){glow(g,q.x,q.y-22,44,'#b49cf4',.55*c);for(let i=0;i<20*c;i++){const u=(t*2.2+h(i))%1,a=h(i*3)*TAU;dot(g,q.x+Math.cos(a)*30*(1-u),q.y-22+Math.sin(a)*24*(1-u),V[u>.5?5:4],u>.5?2:1);}}
    const z=t-X.hit[3];if(z>=0){estrela(g,q.x,q.y-24,z,V,2.3);estilhaco(g,q.x,q.y-14,z,{n:34,v:165,alto:66,tam:7,life:1,seed:5});sparks(g,q.x,q.y-22,z,{n:36,c:V,v:210,up:130,seed:8,life:.9});for(let j=0;j<3;j++){const u=(z-j*.07)/.55;if(u>0&&u<1)ring(g,q.x,q.y+3,14+96*sai(u),6+42*sai(u),V[u<.3?5:3],.15+u*.75,j,u<.4?3:1);}}
  };

  /* ---------- Descida ---------- */
  under.aranha_descida=(g,f,t,E)=>{const X=f.T,q=E.p(f.stop);if(t>X.sombra&&t<X.hit[0]){const k=span(t,X.sombra,X.hit[0]);sombra(g,q.x+16*(1-k)*Math.sin(t*5),q.y,lerp(12,50,k),.42+.34*k);}
    const v=t-X.hit[0];if(v>0&&v<1.1)for(let i=0;i<13;i++){const a=i/13*TAU,L=(20+26*h(i))*sai(v*9);for(let m=8;m<L;m++)if(h(m*.7+i)>span(v,.4,1.1))dot(g,q.x+Math.cos(a+.1*Math.sin(m*.5))*m,q.y+2+Math.sin(a)*m*.46,m%5?V[0]:V[1]);}};
  over.aranha_descida=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop),q=E.p(f.c),d=q.x<s.x?-1:1;
    if(t<X.sobe+.3)for(let i=0;i<12;i++){const v=t-X.sobe-h(i)*.1;if(v>0&&v<.4)dot(g,o.x+(h(i*3)-.5)*70,o.y-2-v*60,V[4],1,3);}
    if(t>X.sombra&&t<X.cai+.05){const k=(t*1.4)%1;for(let i=0;i<5;i++){const u=(k+i/5)%1;dot(g,s.x+(h(i)-.5)*50,s.y-150+150*u,V[u>.7?2:4],1,2+R(3*u));}} // lascas que caem do teto antes dela
    const v=t-X.hit[0];if(v>=0){estrela(g,lerp(s.x,q.x,.6),q.y-16,v,V,2.1);estilhaco(g,s.x,s.y+2,v,{n:24,v:140,alto:46,tam:6,life:.85,seed:4});poeira(g,s.x,s.y,v,{n:80,v:150,c:V});for(let j=0;j<2;j++){const u=(v-j*.07)/.5;if(u>0&&u<1)ring(g,s.x,s.y+2,22+80*sai(u),10+34*sai(u),V[u<.3?5:3],.15+u*.75,j,u<.4?3:1);}}
    const z=t-X.hit[1];if(z>-.1&&z<.14){const k=span(z,-.1,.04);for(let j=0;j<24;j++){const u=k-j*.025;if(u<0)continue;const a=-2.3+u*2.5,r=46;dot(g,s.x+d*(6+Math.cos(a)*r*1.1),s.y-32+Math.sin(a)*r*.8,V[j<5?5:j<13?4:3],3,3);}}
    if(z>=0){estrela(g,q.x,q.y-18,z,V,1.6);sparks(g,q.x,q.y-18,z,{n:22,c:V,v:160,seed:6,up:80,});}
  };

  /* ---------- Geodo ---------- */
  // Devolve tudo de uma vez, na cor do último golpe que entrou: os cristais sobem do corpo, param no ar, viram-se para ela e descem.
  const LUGAR=i=>[(i-3.5)*17,-104-13*Math.sin(i/7*Math.PI)];
  over.aranha_geodo=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,c=TOM[f.tom]||V;
    if(t<X.abre+.3)glow(g,o.x-d*8,o.y-34,60,c[3],.5*span(t,0,X.abre)*(1-span(t,X.abre,X.abre+.3)));
    const v=t-X.abre;if(v>0){sparks(g,o.x-d*8,o.y-34,v,{n:24,c,v:130,seed:3,up:80});for(let j=0;j<2;j++){const u=(v-j*.08)/.45;if(u>0&&u<1)ring(g,o.x-d*8,o.y-30,18+60*sai(u),14+44*sai(u),c[u<.3?5:3],.2+u*.7,j,2);}}
    for(let i=0;i<8;i++){const lote=i%4,b=X.hit[lote]-(i>3?.04:0),[lx,ly]=LUGAR(i),alto={x:o.x-d*4+lx,y:o.y+ly},alvo={x:q.x+(h(i)-.5)*18,y:q.y-10-h(i*3)*16},sobe=sai(span(t,X.abre+i*.03,X.abre+.42+i*.03)),k=entra(span(t,b-.2,b));if(sobe<=0||k>=1)continue;
      const x=k?lerp(alto.x,alvo.x,k):lerp(o.x-d*8,alto.x,sobe),y=(k?lerp(alto.y,alvo.y,k):lerp(o.y-34,alto.y,sobe))+(k?0:2*Math.sin(t*5+i)),mira=Math.atan2(alvo.y-alto.y,alvo.x-alto.x),vira=smooth(span(t,X.abre+.3+i*.03,b-.22)),L=lote===3?14:10;
      if(k)for(let j=1;j<14;j++){const u=Math.max(0,k-j*.03);dot(g,lerp(alto.x,alvo.x,u)-1,lerp(alto.y,alvo.y,u)-1,c[j<4?4:j<9?3:2],lote===3?3:2,2);}
      lasca(g,x,y,L,lerp(-Math.PI/2+sobe*TAU,mira+(d<0?-TAU:0)*0,vira),c);if(!k&&h(i+F(t*10))>.8)dot(g,x-1,y-2,c[5],3,3);}
    X.hit.forEach((a,i)=>{const z=t-a;if(z<0)return;const big=i===3;estrela(g,q.x+(i%2?5:-5),q.y-17,z,c,big?2.1:1.2);sparks(g,q.x,q.y-16,z,{n:big?34:14,c,v:big?195:125,seed:i+2,up:big?120:60});estilhaco(g,q.x,q.y-4,z,{n:big?22:7,v:big?145:80,alto:big?50:22,tam:big?6:4,seed:i*5+1,c});if(big)for(let j=0;j<2;j++){const u=(z-j*.07)/.5;if(u>0&&u<1)ring(g,q.x,q.y+3,14+84*sai(u),6+36*sai(u),c[u<.3?5:3],.15+u*.75,j,u<.4?3:1);}});
  };
  /* ---------- Fiandeira ---------- */
  const volteio=(g,E,q,t,k,solta,n=4)=>emVolta(g,E,q,(g,frente)=>{for(let r=0;r<n;r++)for(let i=0;i<24;i++){const a=i/24*TAU+r;if((Math.sin(a)>=0)!==frente||(r+i/24)/n>k||h(i+r*31)<solta)continue;dot(g,q.x+Math.cos(a)*11,q.y-6-r*7+Math.sin(a)*4,V[(i+r)%6===0?5:3],2,1);}});
  over.laco=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),s=E.p(f.stop),d=q.x<o.x?-1:1,p={x:q.x,y:q.y-18},m=t<X.vai?0:span(t,X.vai,X.chega),k0=entra(m)*.5+m*.5,mao={x:lerp(o.x,s.x,k0)+d*22,y:lerp(o.y,s.y,k0)-36-arco(m,26)},k=sai(span(t,X.prende-.2,X.prende));
    if(t<X.prende-.2){const a=t*17,r=8+16*span(t,0,X.prende-.2);for(let j=0;j<12;j++)dot(g,mao.x+Math.cos(a-j*.32)*r,mao.y-8+Math.sin(a-j*.32)*r*.5,V[j<3?5:j<7?4:3],2);return;} // a argola gira antes de sair
    const solta=span(t,X.hit[1],X.hit[1]+.3);if(solta<1){fio(g,mao,{x:lerp(mao.x,p.x,k),y:lerp(mao.y,p.y,k)},{t,grosso:2,cede:k<1?14*(1-k):0,treme:t>X.prende&&t<X.prende+.2?3:1,apaga:solta});if(k<1)lasca(g,lerp(mao.x,p.x,k),lerp(mao.y,p.y,k),6,t*18);else volteio(g,E,q,t,span(t,X.prende,X.prende+.16),solta);}
    const a=t-X.hit[0];if(a>=0)estrela(g,p.x,p.y,a,V,1);
    if(m>0&&m<1)for(let i=0;i<10;i++){const u=(t*6+h(i))%1;dot(g,mao.x-d*(12+u*44),mao.y+(h(i*3)-.5)*34,V[u<.5?4:2],R(10*(1-u))+2,1);}
    const v=t-X.hit[1]; // as duas lâminas se cruzam
    if(v>-.08&&v<.22){const u=span(v,-.08,.03),ap=1-span(v,.06,.22);for(const l of[-1,1])for(let j=-22;j<=22;j++){const w=(1-Math.abs(j)/23)*3*ap;if(w<.6||(j+22)/44>u)continue;dot(g,p.x+j*.95,p.y+l*j*.62-w/2,j>12?V[5]:V[4],2,Math.ceil(w));}}
    if(v>=0){estrela(g,p.x,p.y,v,V,1.6);sparks(g,p.x,p.y,v,{n:20,c:V,v:145,seed:5,up:60});estilhaco(g,p.x,p.y+4,v,{n:10,v:90,alto:26,tam:4,seed:4});}
  };
  over.costura=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,mao={x:o.x+d*22,y:o.y-36},solta=span(t,X.hit[2]+.04,X.hit[2]+.34),puxa=span(t,X.aperta,X.hit[2]);
    X.rel.slice(0,3).forEach((r,i)=>{const b=i<2?X.hit[i]:r+.3,k=span(t,r,b),lado=i%2?1:-1,fim={x:q.x+d*(20+i*7),y:q.y+2+lado*9-(i===2?-4:0)},meio={x:q.x,y:q.y-14-i*8};if(k<=0||solta>=1)return;
      const at=u=>u<.7?{x:lerp(mao.x,meio.x,u/.7),y:lerp(mao.y,meio.y,u/.7)-arco(u/.7,16+i*7)}:{x:lerp(meio.x,fim.x,(u-.7)/.3),y:lerp(meio.y,fim.y,(u-.7)/.3)},n=9,treme=puxa&&puxa<1?1.5:0;
      emVolta(g,E,q,(g,frente)=>{if(frente===(i%2===0))return;for(let j=0;j<n;j++){const a=j/n*k,b=(j+1)/n*k;fio(g,at(a),at(b),{t,seed:i,grosso:puxa?2:1,treme,apaga:solta});}});const p=at(k),z=at(Math.max(0,k-.05));if(k<1)lasca(g,p.x,p.y,9,Math.atan2(p.y-z.y,p.x-z.x));else{lasca(g,fim.x,fim.y-4,7,Math.PI/2+.25*lado);}}); // uma por trás, outra pela frente
    if(puxa>0&&puxa<1)for(let i=0;i<14;i++){const u=(t*3+h(i))%1;dot(g,lerp(q.x,mao.x,u),lerp(q.y-20,mao.y,u)+(h(i*3)-.5)*8,V[u>.5?5:4],3,1);}
    X.hit.forEach((a,i)=>{const v=t-a,big=i===2;if(v<0)return;const p={x:q.x+[4,-4,0][i],y:q.y-[16,24,18][i]};estrela(g,p.x,p.y,v,V,big?1.7:.9);sparks(g,p.x,p.y,v,{n:big?24:10,c:V,v:big?155:95,seed:i+3,up:big?80:40});if(big)estilhaco(g,q.x,q.y-4,v,{n:16,v:115,alto:34,tam:5,seed:7});});
  };
  root.AuroraAranha={fio,lasca,estilhaco,V,LA,TOM};
})(typeof window==='undefined'?globalThis:window);

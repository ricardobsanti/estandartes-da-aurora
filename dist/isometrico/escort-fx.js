/* Efeitos dos golpes da guarda dos mini-chefes (0.56), pintados com as peças de assets/golpes-mato.png
 * (tools/battle-frames/mato.py). A lógica e os instantes estão em escort-moves.js; quem chama é strike-fx.js.
 * O que dá a volta na Aurora passa por trás do corpo dela e volta pela frente (Fx.volta). */
(function(root){
  'use strict';
  const Fx=root.AuroraBattleFx,{put,once,tuft,burst,sparks,debris,fita,estrela,over,under}=root.AuroraStrikeFx.kit,{dot,ring,hash:h}=Fx;
  const TAU=Math.PI*2,R=Math.round,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,span=(t,a,b)=>clamp((t-a)/(b-a)),sai=k=>1-(1-clamp(k))**3,smooth=k=>{k=clamp(k);return k*k*(3-2*k);};
  const OUTONO=['#2e1a18','#5c3420','#94582a','#cc8a3a','#f0c468','#fff0b8'],POLEN=['#3a1630','#6a2f52','#b85a80','#f0a8ac','#ffe0dc','#ffffff'],ACO=['#1c2436','#3a4a64','#7e94ac','#b83044','#cfdde2','#ffffff'];
  const VERDE=['#1c2818','#2a3a20','#4e6c30','#8ca84a','#d8e08a','#ffffff'],VINHO=['#3c0f2e','#7c264a','#b8455e','#f0a080','#ffe8d8','#ffffff'],OURO=['#3a2466','#5a3a78','#a07ad0','#ffcf72','#fff1b4','#ffffff'];
  const mod=(v,n)=>((v%n)+n)%n,lado=(o,q)=>q.x<o.x?-1:1;
  // Folhas de carvalho soltas: cada uma guarda sua cor e gira ao cair.
  function folhas(g,x,y,t,{n=14,v=90,up=110,grav=190,life=1.1,seed=1,floor=8,cor=3}={}){
    if(t<0)return;for(let i=0;i<n;i++){const l=life*(.6+.5*h(i*7+seed));if(t>l)continue;const a=h(i*3.7+seed)*TAU,s=v*(.3+.8*h(i+seed*2)),dy=Math.min(floor+Math.sin(a)*6,Math.sin(a)*s*t*.4-up*(.5+.7*h(i*5+seed))*t+grav*t*t*.5);
      put(g,'wild','folha',(i%cor)*16+mod(R(t*(7+9*h(i))+i*5),16),x+Math.cos(a)*s*sai(t/l)*l*.8+Math.sin(t*6+i)*4,y+dy);}
  }
  // Guarda por onde o monstro passou, para pintar o rastro dele.
  function trilha(f,E,t,vida=.5){const L=f.passos||=[],e=f.quem;if(!L.length||t-L.at(-1).t>.015){const q=E.p(e);L.push({t,x:q.x,y:q.y,z:e.lift||0,d:e.x+e.y,hide:e.hide});}while(L.length&&t-L[0].t>vida)L.shift();return L;}
  const tras=(p,E)=>p.d<E.hero.x+E.hero.y;
  const poeira=(g,x,y,t,n=6,v=34,seed=1)=>burst(g,'earth',x,y,t,{n,v,flat:.4,rise:7,life:.42,seed});

  /* ---------- Cascudo ---------- */
  over.pincada=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=lado(s,q),c={x:q.x-d*5,y:q.y-15};
    X.passo.forEach((p,i)=>{const a=E.p(f.pts[i]);poeira(g,a.x,a.y,t-p,4,26,i+2);});
    if(t>X.raise+.16&&t<X.hit[0]-.05){const k=span(t,X.raise+.16,X.hit[0]-.08),r=R(6*Math.sin(k*3.1)),x=s.x+d*13,y=s.y-37;for(let i=-r;i<=r;i++){dot(g,x+i,y,'#ffffff');dot(g,x,y+i,'#ffffff');}}
    const v=t-X.hit[0]+.05;if(v<0)return;
    once(g,'wild','pinca',c.x,c.y,v,19,{flip:d>0});
    const z=v-.05;if(z<0)return;estrela(g,c.x,c.y,z,OUTONO,1.15);sparks(g,c.x,c.y,z,{n:20,c:OUTONO,v:140,seed:4,up:60});debris(g,'earth','pedra',q.x,q.y-6,z,{n:5,v:70,up:120,seed:5,life:.8});
  };
  over.casco=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),s=E.p(f.stop),d=lado(o,q);
    if(t>X.tuck&&t<X.go){const k=span(t,X.tuck,X.go);for(let i=0;i<14;i++){const u=(t*4+h(i))%1;dot(g,o.x-d*(8+u*34),o.y-1-u*(6+12*h(i*3)),i%3?'#8ba6a6':OUTONO[4],u<.4&&k>.5?2:1);}}
    if(t>X.go&&t<X.hit[0]+.3)for(const p of trilha(f,E,t,.34)){const k=(t-p.t)/.34;if(p.t<X.hit[0]){if(R(p.t*60)%2)tuft(g,'earth',p.x+(h(p.t*90)-.5)*8,p.y-1-9*k,.15+k*.84,R(p.t*60));if(h(p.t*70)>.5)dot(g,p.x+(h(p.t*33)-.5)*16,p.y-2-18*k,OUTONO[k<.5?5:3],2,1);}}
    const v=t-X.hit[0];if(v<0)return;const c={x:lerp(q.x,s.x,.3),y:lerp(q.y,s.y,.3)-14};
    estrela(g,c.x,c.y,v,['#17304f','#2f6a78','#5aa8a8','#9be0d0','#e2fff4','#ffffff'],1.5);ring(g,q.x,q.y+2,8+58*sai(v*2.4),3+23*sai(v*2.4),v<.12?'#e2fff4':'#5aa8a8',.2+v*1.6,2,v<.14?2:1);
    sparks(g,c.x,c.y,v,{n:22,c:['#17304f','#2f6a78','#5aa8a8','#9be0d0','#e2fff4','#ffffff'],v:170,seed:7});poeira(g,q.x,q.y+2,v,10,70,8);poeira(g,lerp(s.x,o.x,.6),lerp(s.y,o.y,.6),t-X.hit[0]-.36,7,40,3);
  };

  /* ---------- Fagulha ---------- */
  const BRASA=['#2a0c12','#7c1c1c','#d2461c','#ff9a34','#ffe08a','#ffffff'];
  // Foguinho que fica no chão onde ela pisou: cresce, tremula e se apaga aos poucos.
  function foguinho(g,x,y,v,seed,alto=13){if(v<0||v>.95)return;const k=v/.95,H=alto*sai(v*9)*(1-k)**.8;dot(g,x-5,y,'rgba(10,6,10,.5)',11,2);dot(g,x-4,y,BRASA[k<.4?3:k<.7?2:1],8,1);if(H>2)root.AuroraStrikeFx.kit.lingua(g,x,y,H,3.6*(1-k*.5),v+seed,seed);if(H>5)root.AuroraStrikeFx.kit.lingua(g,x+4,y+1,H*.6,2.4,v+seed,seed+2);}
  under.pulo=(g,f,t,E)=>{ // o fio de fogo que ela deixa fica atrás do corpo
    if(t<f.T.home&&f.quem.state==='cena')for(const p of trilha(f,E,t,.3)){const k=(t-p.t)/.3;if(R(p.t*60)%2)tuft(g,'fire',p.x+(h(p.t*90)-.5)*7,p.y-p.z-22-6*k,.35+k*.6,R(p.t*60));}
    const X=f.T,pisa=[[f.pts[1],X.passo[0]+X.dur],[f.pts[2],X.passo[1]+X.dur],[f.pts[3],X.passo[2]+X.dur],[f.la,X.cai],[f.volta[1],X.back+.187],[f.volta[2],X.back+.373]];
    pisa.forEach(([p,at],i)=>{const s=E.p(p);foguinho(g,s.x,s.y+1,t-at,i+1,i===3?19:13);});
  };
  over.pulo=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),a=E.p(f.pts[3]),l=E.p(f.la),d=lado(a,q);
    const v=t-X.hit[0];if(v>=0){estrela(g,q.x-d*4,q.y-19,v,BRASA,1);sparks(g,q.x-d*4,q.y-19,v,{n:16,c:BRASA,v:125,seed:4,up:50});}
    const z=t-X.hit[1];if(z>=0){estrela(g,q.x+d*6,q.y-12,z,BRASA,1.3);once(g,'fire','estouroP',lerp(q.x,l.x,.4),lerp(q.y,l.y,.4)+3,z,20);sparks(g,q.x,q.y-14,z,{n:20,c:BRASA,v:150,seed:6,up:70});ring(g,l.x,l.y+2,6+46*sai(z*2.4),2+18*sai(z*2.4),BRASA[z<.12?4:2],.2+z*1.6,3,z<.12?2:1);}
  };
  const QUIQUE=[[-.34,-9],[-.4,9],[-.3,1]];
  function brasa(f,E,i,t){ // da boca ao chão, do chão ao peito dela
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q),rel=X.rel[i],bate=rel+X.quica,hit=X.hit[i],c={x:lerp(q.x,o.x,-QUIQUE[i][0]),y:lerp(q.y,o.y,-QUIQUE[i][0])+QUIQUE[i][1]};
    if(t<bate){const k=span(t,rel,bate);return[lerp(o.x+d*11,c.x,k),lerp(o.y-24,c.y,k)-Math.sin(k*Math.PI)*(24+7*i)];}
    const k=span(t,bate,hit);return[lerp(c.x,q.x,k),lerp(c.y,q.y-18,k)-Math.sin(k*Math.PI)*(i===2?62:34)];
  }
  under.brasas=(g,f,t,E)=>{const X=f.T;X.rel.forEach((r,i)=>{const [x,y]=brasa(f,E,i,r+X.quica);foguinho(g,x,y+1,t-r-X.quica,i+3,11);if(t>r&&t<X.hit[i]){const [px]=brasa(f,E,i,t),q=E.p(f.c),k=t<r+X.quica?y:lerp(y,q.y,span(t,r+X.quica,X.hit[i]));dot(g,px-3,k,'rgba(8,6,12,.45)',7,2);}});};
  over.brasas=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q);
    if(t<X.rel[0])for(let i=0;i<14;i++){const u=(t*2.4+h(i))%1,a=h(i*3)*TAU;dot(g,o.x+Math.cos(a)*(1-u)*30,o.y-26+Math.sin(a)*(1-u)*22,BRASA[u<.5?2:4],u>.6?2:1);}
    X.rel.forEach((r,i)=>{
      const v=t-r;if(v>=0&&v<.3)burst(g,'fire',o.x+d*21,o.y-22,v,{n:3,v:26,flat:.7,rise:4,life:.24,seed:i+2,r0:1});
      const b=t-r-X.quica,[cx,cy]=brasa(f,E,i,r+X.quica);if(b>=0)sparks(g,cx,cy-1,b,{n:9,c:BRASA,v:70,up:70,seed:i+4,life:.4});
      if(v>=0&&t<X.hit[i]){const p=[];for(let j=7;j>=0;j--)p.push(brasa(f,E,i,Math.max(r,t-j*.02)));fita(g,p,i===2?8:6,[BRASA[1],BRASA[2],BRASA[3]]);const [x,y]=p.at(-1);put(g,'fire','orbe',(Math.floor(t*24)+i*2)%6,x,y);}
      const z=t-X.hit[i];if(z>=0){estrela(g,q.x-d*3,q.y-18,z,BRASA,i===2?1.35:.9);sparks(g,q.x-d*3,q.y-18,z,{n:i===2?20:11,c:BRASA,v:i===2?150:105,seed:i+7,up:50});if(i===2)once(g,'fire','estouroP',q.x,q.y+2,z,20);}
    });
  };

  /* ---------- Mariposa ---------- */
  over.espiral=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),L=trilha(f,E,t,.62);
    const pinta=(g,frente)=>{for(const p of L){if(tras(p,E)===frente)continue;const k=(t-p.t)/.62;for(let j=0;j<3;j++){const a=h(p.t*97+j)*TAU,r=3+10*k;dot(g,p.x+Math.cos(a)*r,p.y-p.z-22+Math.sin(a)*r+16*k*k,OURO[k<.25?4:k<.6?3:2],k<.3&&!j?2:1);}}};
    if(t<X.dive+.05)Fx.volta(g,E.hero,q.x,q.y,pinta);else{pinta(g,true);pinta(g,false);}
    if(t>X.dive&&t<X.hit[0]+.06){const e=E.p(f.quem),z=f.quem.lift||0;for(let i=0;i<9;i++)dot(g,e.x-14+h(i)*28,e.y-z-46-h(i*3)*30,OURO[i%3?3:5],1,16+R(26*h(i*5)));}
    const v=t-X.hit[0];if(v<0)return;estrela(g,q.x,q.y-19,v,OURO,1.2);sparks(g,q.x,q.y-19,v,{n:22,c:OURO,v:130,seed:3,grav:90,life:.9});ring(g,q.x,q.y+2,6+46*sai(v*2.2),3+18*sai(v*2.2),OURO[v<.14?5:2],.2+v*1.5,3);
  };
  over.po=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),topo=s.y-88;
    Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>X.rel.forEach((rel,i)=>{const cai=X.hit[i]-rel;
      for(let j=0;j<46;j++){if((h(j*3+i)>.5)!==frente)continue;const v=t-rel-h(j+i*50)*.13,k=v/(cai*(.82+.3*h(j*7)));if(v<0||k>1.25)continue;const u=(h(j*5+i)-.5)*2,x=s.x+u*(16+26*sai(k))+Math.sin(v*9+j)*3,y=k<1?lerp(topo+8*Math.abs(u),q.y-2+u*3,k**1.25):q.y-1+u*3+(frente?4:-4);
        dot(g,x,y,OURO[k>1?2:(j+R(t*16))%5?3:5],j%4?1:2,k<1&&j%3===0?3:j%4?1:2);}
      const b=t-rel;if(!frente&&b>=0&&b<.3)for(const w of[-1,1])ring(g,s.x+w*15,topo+14,5+30*sai(b*3),3+11*sai(b*3),OURO[3],.3+b*2,i+w);}));
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;estrela(g,q.x+(i-1)*5,q.y-20,v,OURO,.7+i*.12);sparks(g,q.x,q.y-20,v,{n:14,c:OURO,v:80,seed:i*5+2,grav:40,up:22,life:.8});ring(g,q.x,q.y+2,6+34*sai(v*2.4),3+13*sai(v*2.4),OURO[v<.12?5:3],.3+v*1.6,i);});
  };

  /* ---------- Espinheiro ---------- */
  over.zigue=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q);
    if(t<X.paw)for(let i=0;i<3;i++){const v=t-.08-i*.13;debris(g,'earth','pedra',o.x-d*10,o.y,v,{n:3,v:46,up:80,seed:i+3,life:.5});tuft(g,'earth',o.x-d*(16+20*v),o.y-3-14*v,v/.36,i);}
    const L=trilha(f,E,t,.42),pinta=(g,frente)=>{for(const p of L){if(p.t<X.paw||tras(p,E)===frente)continue;const k=(t-p.t)/.42,i=R(p.t*64);if(i%2)tuft(g,'earth',p.x+(h(i)-.5)*10,p.y-2-9*k,.1+k*.88,i);else if(i%4===0)put(g,'wild','folha',32+mod(R(t*13)+i,16),p.x+(h(i*3)-.5)*20,p.y-22+30*k*k-8*k);}};
    Fx.volta(g,E.hero,q.x,q.y,pinta);
    const w=t-X.vira+.12;if(w>=0){const a=E.p(f.pts[3]);poeira(g,a.x,a.y,w,11,74,6);debris(g,'earth','pedra',a.x,a.y,w,{n:6,v:90,up:110,seed:9,life:.7});}
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<-.04)return;const l=i?1:-1,x=q.x-l*d*-7,y=q.y-15;once(g,'wild','chifre',x,y-6,v+.04,20,{flip:i>0});if(v<0)return;estrela(g,x,y,v,VERDE,1+i*.35);sparks(g,x,y,v,{n:14+i*8,c:VERDE,v:140,seed:i+5,up:60});folhas(g,x,y,v,{n:6+i*5,v:110,up:100,seed:i+6,cor:3,floor:18});});
  };
  // A raiz corre por baixo do piso: do focinho até a Aurora e, dali, em volta dela até ficar às costas.
  const BASE=-1;
  function caminho(f,k){const h0=f.home,c=f.c,D=Math.hypot(h0.x-c.x,h0.y-c.y),a1=BASE+TAU,corte=.42;
    if(k<corte){const u=k/corte,r=lerp(D-16,42,u),a=f.a0+Math.sin(u*9)*.1*(1-u);return{x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r};}
    const u=(k-corte)/(1-corte),de=f.a0,a=lerp(de,a1+(a1-de<Math.PI?TAU:0),u);return{x:c.x+Math.cos(a)*42,y:c.y+Math.sin(a)*42};}
  under.raiz=(g,f,t,E)=>{
    const X=f.T,k=span(t,X.corre,X.sobe),some=1-smooth(span(t,X.hit[0]+.2,X.end-.06));if(t<X.corre||some<=0)return;
    g.globalAlpha=some;const N=R(k*96);let a=null;
    for(let i=0;i<=N;i++){const p=E.p(caminho(f,i/96)),x=p.x+(h(i)-.5)*3,y=p.y+(h(i*3)-.5)*2;if(a)for(let j=0;j<4;j++){const u=j/4;dot(g,lerp(a.x,x,u),lerp(a.y,y,u),'#0c1020',i%3?2:3,2);}
      if(i%2===0){dot(g,x-3-h(i)*3,y-2,i%4?'#6e5a40':'#94744a',3,2);dot(g,x+3,y+1,'#4a3c30',2,2);dot(g,x-3-h(i)*3,y-3,'#b89a74',2,1);}a={x,y};}
    g.globalAlpha=1;
    if(k<1){const p=E.p(caminho(f,k));for(let j=-8;j<=3;j++){const w=R(9*Math.sqrt(Math.max(0,1-((j+2.5)/6)**2)));dot(g,p.x-w-1,p.y+j,'#1a1420',w*2+2,1);if(w)dot(g,p.x-w,p.y+j,j<-4?'#b89a74':j<0?'#8a6c50':'#5a4436',w*2,1);}for(let i=0;i<7;i++){const u=(t*5+h(i))%1;dot(g,p.x+(h(i*3)-.5)*30,p.y-4-20*Math.sin(u*Math.PI)*h(i*7),i%2?'#8a6c50':'#c4a878',2);}}
  };
  over.raiz=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),o=E.p(f.home),d=lado(o,q),b=E.p({x:f.c.x+Math.cos(BASE)*42,y:f.c.y+Math.sin(BASE)*42}),v=t-X.sobe;
    burst(g,'earth',o.x+d*18,o.y,t-X.dig,{n:7,v:40,flat:.4,rise:9,life:.4,seed:5});
    if(v>=0){
      const i=Math.min(10,t<X.hit[0]-.06?Math.min(4,Math.floor(v*14)):t<X.hit[0]?5:t<X.hit[0]+.26?6+(t>X.hit[0]+.08?1:0):8+Math.floor((t-X.hit[0]-.26)*12)),balanca=i===4?Math.sin(t*22)*1.4:0;
      // Nasce às costas dela (a metade de lá fica escondida pelo corpo) e só passa à frente ao chicotear.
      if(i<=5)Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{if(!frente)put(g,'wild','raiz',i,b.x+balanca+2,b.y+3);});else if(t<X.end-.03)put(g,'wild','raiz',i,b.x+2,b.y+3);
      if(v<.6){burst(g,'earth',b.x,b.y+2,v,{n:9,v:46,flat:.4,rise:12,life:.5,seed:3});debris(g,'earth','pedra',b.x,b.y,v,{n:7,v:60,up:150,seed:4,life:.8});}
    }
    const z=t-X.hit[0];if(z<0)return;estrela(g,q.x,q.y-20,z,VERDE,1.4);sparks(g,q.x,q.y-20,z,{n:24,c:VERDE,v:150,seed:6,up:50});folhas(g,q.x,q.y-20,z,{n:9,v:110,up:80,seed:8,cor:3,floor:22});poeira(g,q.x-6,q.y+3,z,8,52,9);
  };

  /* ---------- Esporeira ---------- */
  over.nevoa=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),N=13;
    if(t<X.rel)for(let i=0;i<20;i++){const k=(t*2+h(i))%1,a=h(i*3)*TAU,r=(1-k)*32;if(t>.08)dot(g,o.x+Math.cos(a)*r,o.y-22+Math.sin(a)*r*.6,POLEN[k<.5?2:4],k>.6?2:1);}
    if(t<X.rel)return;
    const fim=span(t,X.hit[1]+.06,X.end),pinta=(g,frente)=>{for(let i=0;i<N;i++){
      const sai0=X.rel+h(i*3)*.12,k=smooth((t-sai0)/(X.fecha-X.rel)),a=i/N*TAU+t*.9,aperta=lerp(1,.62,smooth(span(t,X.fecha,X.hit[0])))*(t>X.hit[0]?1+.5*Math.sin(clamp((t-X.hit[0])*3.2)*Math.PI):1),rx=38*aperta,ry=17*aperta;
      const x=lerp(o.x,q.x+Math.cos(a)*rx,k),y=lerp(o.y-4,q.y+Math.sin(a)*ry+(Math.sin(a)>=0?7:0),k)-3-3*Math.sin(t*4+i)-9*Math.sin(k*Math.PI)*h(i);
      if(t<sai0||(k>.8?Math.sin(a)>=0:true)!==frente)continue;
      const n=k<.25?1:fim>0?Math.min(8,4+Math.floor(fim*5+h(i))):2+R(1+Math.sin(t*5+i*2));put(g,'wild','nuvem',(i%3)*9+n,x,y,i%2>0);
      if(i%2)dot(g,x+Math.sin(t*3+i)*12,y-10-((t*18+i*7)%16),POLEN[(i+R(t*9))%3?3:5],i%3?1:2);}};
    Fx.volta(g,E.hero,q.x,q.y,pinta);
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;estrela(g,q.x,q.y-17,v,POLEN,.9+i*.25);sparks(g,q.x,q.y-17,v,{n:20+i*8,c:POLEN,v:95,seed:i+3,grav:46,up:26,life:.95});Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{for(let j=0;j<6;j++){const a=j/6*TAU+i+.3,s=Math.sin(a);if(s>=0!==frente)continue;const r=34+30*sai(v*2);tuft(g,'wild',q.x+Math.cos(a)*r,q.y+(frente?9:-2)+s*r*.45-8*v,.35+v*1.6,j+i*9,'nuvem');}});});
  };

  /* ---------- Caramujo ---------- */
  under.piao=(g,f,t,E)=>{ // o sulco que a casca risca no piso, em volta da Aurora
    const X=f.T,k=span(t,X.hit[0],X.hit[1]),some=1-span(t,X.hit[1]+.1,X.home);if(k<=0||some<=0)return;const N=R(k*120);
    for(let i=0;i<N;i++){const a=f.a0+i/120*TAU,p=E.p({x:f.c.x+Math.cos(a)*f.R,y:f.c.y+Math.sin(a)*f.R}),idade=(N-i)/120;g.globalAlpha=some*(1-.55*idade);dot(g,p.x,p.y+1,'#1a1020',3,2);dot(g,p.x,p.y,VINHO[idade<.08?5:idade<.2?3:2],2,1);}
    g.globalAlpha=1;
  };
  over.piao=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q);
    if(t>X.tuck&&t<X.go)for(let i=0;i<16;i++){const u=(t*3.6+h(i))%1,a=h(i*3)*TAU;dot(g,o.x+Math.cos(a)*(16+26*u),o.y-1+Math.sin(a)*(6+10*u)-u*5,VINHO[u<.4?4:2],u<.4?2:1);}
    const L=trilha(f,E,t,.3),pinta=(g,frente)=>{for(const p of L){if(p.t<X.go||p.t>X.hit[1]+.1||tras(p,E)===frente)continue;const k=(t-p.t)/.3,i=R(p.t*66);for(let j=0;j<2;j++)dot(g,p.x+(h(i+j)-.5)*20*(1+k),p.y-3-24*h(i*3+j)*(.3+k)+26*k*k,VINHO[k<.35?5:k<.7?3:2],k<.4?2:1,1);if(i%3===0)tuft(g,'earth',p.x,p.y-2-7*k,.2+k*.78,i);}};
    Fx.volta(g,E.hero,q.x,q.y,pinta);
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;const x=q.x-d*9,y=q.y-15;estrela(g,x,y,v,VINHO,1+i*.5);sparks(g,x,y,v,{n:16+i*10,c:VINHO,v:150,seed:i+4});['rubi','ambar','lilas'].forEach((c,j)=>debris(g,'wine',c,x,y,v,{n:2+i*2,v:120,up:120,seed:i*4+j,life:.9,floor:18}));if(i)ring(g,q.x,q.y+2,8+58*sai(v*2.2),3+23*sai(v*2.2),VINHO[v<.13?5:3],.2+v*1.5,4,v<.14?2:1);});
  };
  over.bolha=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q),boca={x:o.x+d*30,y:o.y-25},alvo={x:q.x,y:q.y-21};
    if(t<X.sopra)return;
    if(t<X.hit[0]){
      const cresce=span(t,X.sopra,X.rel),k=smooth(span(t,X.rel,X.hit[0]-.34)),r=cresce<1?6+22*cresce:28,x=lerp(boca.x+d*r*.8,alvo.x,k)+Math.sin(t*3.4)*4*Math.sin(k*Math.PI),y=lerp(boca.y,alvo.y,k)-Math.sin(k*Math.PI)*42+Math.sin(t*5)*2*(1-k);
      // A sombra dela escorre pelo piso e avisa onde vai pousar.
      const sx=x,sy=lerp(o.y+2,q.y+2,k),sr=5+15*(cresce<1?cresce:1);g.globalAlpha=.4;for(let j=-R(sr*.36);j<=sr*.36;j++){const s=R(sr*Math.sqrt(Math.max(0,1-(j/(sr*.36+.5))**2)));dot(g,sx-s,sy+j,'#1a0818',s*2,1);}g.globalAlpha=1;
      const treme=t>X.hit[0]-.3?Math.sin(t*60)*1.5*span(t,X.hit[0]-.3,X.hit[0]):0;
      put(g,'wild','bolha',cresce<1?Math.min(5,Math.floor(cresce*6)):6+mod(Math.floor(t*(t>X.hit[0]-.3?16:8)),8),x+treme,y);
      for(let i=0;i<7;i++){const u=(t*.8+h(i))%1;dot(g,x+(h(i*3)-.5)*r*1.7+Math.sin(t*4+i)*3,y+r*.6+u*22,VINHO[u<.5?3:2],i%3?1:2);}
      return;
    }
    const v=t-X.hit[0];once(g,'wild','estala',alvo.x,alvo.y,v,17);estrela(g,alvo.x,alvo.y,v,VINHO,1.5);once(g,'wine','coroa',q.x,q.y+4,v-.02,15);
    for(let i=0;i<18;i++){const a=h(i*3)*TAU,s=60+90*h(i),x=alvo.x+Math.cos(a)*(20+s*v),y=alvo.y+Math.sin(a)*(18+s*v*.6)-50*v+250*v*v;if(v<.55&&y<q.y+10){const vx=Math.cos(a)*s,vy=Math.sin(a)*s*.6-50+500*v;put(g,'wine','gota',mod(R(Math.atan2(vy,vx)/TAU*16),16),x,y);}}
    sparks(g,alvo.x,alvo.y,v,{n:22,c:VINHO,v:150,seed:3});ring(g,q.x,q.y+3,8+48*sai(v*2),3+19*sai(v*2),VINHO[v<.13?5:2],.2+v*1.4,3,v<.13?2:1);
  };

  /* ---------- Ouriço-Folha ---------- */
  over.toca=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),s=E.p(f.stop),D=Math.hypot(f.home.x-f.c.x,f.home.y-f.c.y);
    const rota=k=>{const a=f.a0+TAU*smooth(clamp((k-.24)/.76)),r=lerp(D,30,sai(k*1.7));return{x:f.c.x+Math.cos(a)*r,y:f.c.y+Math.sin(a)*r};};
    // Folhas puxadas para o buraco enquanto ele se fecha.
    if(t<X.gone)for(let i=0;i<18;i++){const k=(t*1.9+h(i))%1,a=h(i*3)*TAU+k*3,r=(1-k)*(26+26*h(i*5));put(g,'wild','folha',(i%3)*16+mod(R(t*12)+i*5,16),o.x+Math.cos(a)*r,o.y-2+Math.sin(a)*r*.45-(1-k)*10*h(i));}
    const monte=(g,x,y,i,e=0)=>put(g,'wild','monte',mod(i,10),x,y+e);
    if(t>X.dig+.1&&t<X.gone+.05)monte(g,o.x,o.y+3,Math.floor(t*20),R(8*(1-span(t,X.dig+.1,X.gone-.05))));
    folhas(g,o.x,o.y-4,t-X.gone+.08,{n:12,v:80,up:110,seed:3,floor:6});
    if(t>=X.gone+.05&&t<X.hit[0]-.1){
      const k=span(t,X.gone+.05,X.near),w=rota(k),p=E.p(w),frente=w.x+w.y>=f.c.x+f.c.y,fila=k<1;
      const pinta=g=>{ // folhas que o monte levanta e larga pelo caminho
        for(let i=1;i<14&&fila;i++){const kk=k-i*.022;if(kk<0)break;const z=E.p(rota(kk));if(i%2)put(g,'wild','folha',(i%3)*16+mod(R(t*9)+i*3,16),z.x+(h(i+R(kk*40))-.5)*18,z.y-1-Math.max(0,8-i)*h(i*7));else tuft(g,'wild',z.x+(h(i)-.5)*12,z.y-3-i,.25+i*.05,i);}
        const pula=fila?Math.abs(Math.sin(t*20))*2:Math.abs(Math.sin(t*46))*2.5;monte(g,p.x,p.y+3-pula,Math.floor(t*(fila?22:30)));};
      if(!frente&&Math.hypot(p.x-q.x,p.y-q.y)<110)Fx.volta(g,E.hero,q.x,q.y,(g,fr)=>{if(!fr)pinta(g);});else pinta(g);
    }
    const v=t-X.hit[0]+.1;if(v>=0){
      if(t<X.out)monte(g,s.x,s.y+3,3,R(7*smooth(v*3))); // o monte fica aberto e murcha
      folhas(g,s.x,s.y-6,v,{n:30,v:130,up:210,grav:260,life:1.2,seed:7,floor:10});burst(g,'wild',s.x,s.y+2,v,{n:9,v:62,flat:.42,rise:14,life:.32,seed:9});
      const z=t-X.hit[0];if(z>=0){estrela(g,q.x+(s.x-q.x)*.3,q.y-18,z,OUTONO,1.7);sparks(g,q.x,q.y-18,z,{n:26,c:OUTONO,v:170,seed:3,up:80});ring(g,q.x,q.y+2,8+56*sai(z*2.2),3+22*sai(z*2.2),OUTONO[z<.13?5:3],.2+z*1.5,4,z<.14?2:1);}
    }
    const w=t-X.dive-.08;if(w>=0){folhas(g,s.x,s.y-2,w,{n:12,v:80,up:100,seed:13,floor:6});
      if(t>X.out&&t<X.home){const k=smooth(span(t,X.out,X.home-.04)),p={x:lerp(s.x,o.x,k),y:lerp(s.y,o.y,k)};for(let i=1;i<8;i++)tuft(g,'wild',lerp(s.x,o.x,Math.max(0,k-i*.05))+(h(i)-.5)*12,lerp(s.y,o.y,Math.max(0,k-i*.05))-3-i,.3+i*.08,i);monte(g,p.x,p.y+3-Math.abs(Math.sin(t*20))*2,Math.floor(t*22));}}
    folhas(g,o.x,o.y-6,t-X.home+.04,{n:16,v:90,up:130,seed:17,floor:6});
  };
  under.outono=(g,f,t,E)=>{ // cada leva avisa no piso onde vai cair
    const X=f.T,q=E.p(f.c);X.hit.forEach((hit,i)=>{const k=span(t,hit-.4,hit);if(k<=0||k>=1)return;for(let j=0;j<7;j++){const x=q.x+(h(j*3+i*7)-.5)*62,y=q.y+3+(h(j*5+i*7)-.5)*26,r=1+4*k;dot(g,x-r,y,'rgba(10,8,18,.55)',R(r*2)+1,2);}});
  };
  over.outono=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c);
    if(t>X.curl&&t<X.rel)for(let i=0;i<12;i++){const u=(t*5+h(i))%1;dot(g,o.x+(h(i*3)-.5)*44,o.y-20-u*16,OUTONO[u<.5?4:3],1,3);}
    const v=t-X.rel;if(v>=0){
      folhas(g,o.x,o.y-20,v,{n:14,v:90,up:150,seed:3,floor:18});burst(g,'wild',o.x,o.y-18,v,{n:9,v:50,flat:.7,rise:24,life:.45,seed:5});
      if(v<.42)for(let i=0;i<21;i++){const e=v-h(i)*.08;if(e<0)continue;const a=-Math.PI*(.24+.52*h(i*3)),r=20+e*640,x=o.x+Math.cos(a)*r,y=o.y-18+Math.sin(a)*r;fita(g,[[x-Math.cos(a)*26,y-Math.sin(a)*26],[x,y]],3,[OUTONO[2],OUTONO[4]]);put(g,'wild','folha',(i%2)*16+mod(R(a/TAU*16),16),x,y);}
    }
    X.hit.forEach((hit,i)=>{const l=[-1,1,.2][i];
      for(let j=0;j<7;j++){const fim=hit+(h(j+i*9)-.5)*.06,k=1-(fim-t)/.3,x=q.x+(h(j*3+i*7)-.5)*62,y=q.y+3+(h(j*5+i*7)-.5)*26;if(k<0)continue;const dx=l*46,dy=-210,ang=Math.atan2(-dy,-dx),cor=(j%2)*16;
        if(k<1){const px=x+dx*(1-k),py=y+dy*(1-k);fita(g,[[px-Math.cos(ang)*30,py-Math.sin(ang)*30],[px,py]],3,[OUTONO[1],OUTONO[3]]);put(g,'wild','folha',cor+mod(R(ang/TAU*16),16),px,py);}
        else{const z=t-fim;if(z<.7){g.globalAlpha=z>.45?1-(z-.45)/.25:1;put(g,'wild','folha',cor+mod(R(ang/TAU*16),16),x-Math.cos(ang)*6,y-Math.sin(ang)*6);g.globalAlpha=1;}if(z<.26)tuft(g,'earth',x,y-2,z/.26,j);}}
      const z=t-hit;if(z<0)return;estrela(g,q.x+l*4,q.y-19,z,OUTONO,.85+i*.2);sparks(g,q.x,q.y-19,z,{n:12+i*5,c:OUTONO,v:120,seed:i+3});});
  };

  /* ---------- Escudeiro Vazio ---------- */
  over.trinca=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=lado(s,q);
    X.hit.forEach((hit,i)=>{const v=t-hit+.05;if(v<0)return;const y=q.y-[31,27,29][i],forte=i===2;
      once(g,'wild','estocada',q.x+d*(forte?16:9),y,v,forte?14:22,{flip:d>0});if(forte)for(const e of[-5,5])once(g,'wild','estocada',q.x+d*8,y+e,v-.02,18,{flip:d>0});
      const z=v-.05;if(z<0)return;estrela(g,q.x,y,z,ACO,forte?1.6:.8);sparks(g,q.x,y,z,{n:forte?28:11,c:ACO,v:forte?190:120,seed:i+3});if(forte){debris(g,'rose','petala',q.x,y,z,{n:7,v:130,up:90,grav:150,seed:5,life:1.1,floor:24});ring(g,q.x,q.y+2,8+50*sai(z*2.4),3+20*sai(z*2.4),ACO[z<.12?5:3],.2+z*1.5,3,z<.13?2:1);poeira(g,s.x,s.y+2,z,7,44,6);}});
  };
  under.queda=(g,f,t,E)=>{
    const X=f.T,s=E.p(f.stop);if(t>X.crouch+.1&&t<X.hit[0]){const k=span(t,X.crouch+.1,X.hit[0]),r=5+13*k;for(let j=-R(r*.4);j<=r*.4;j++){const w=R(r*Math.sqrt(Math.max(0,1-(j/(r*.4+.5))**2)));dot(g,s.x-w,s.y+j,'rgba(8,8,24,.55)',w*2,1);}ring(g,s.x,s.y,r+4+10*(1-k),(r+4+10*(1-k))*.4,k>.65?'#ffa890':'#7e94ac',.35,R(t*18));}
    const v=t-X.hit[0];if(v>=0){g.globalAlpha=1-span(v,.4,.8);put(g,'earth','fissura',Math.min(1,Math.floor(v*22)),s.x,s.y+3);g.globalAlpha=1;}
  };
  over.queda=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),s=E.p(f.stop);poeira(g,o.x,o.y,t-X.crouch,11,66,3);
    if(t>X.dive&&t<X.hit[0]+.05){const z=f.quem.lift||0;for(let i=0;i<13;i++)dot(g,s.x-18+h(i)*36,s.y-z-70-60*h(i*3),i%3?'#cfdde2':'#ffffff',i%5?1:2,26+R(44*h(i*7)));}
    const v=t-X.hit[0];if(v<0)return;const c={x:lerp(q.x,s.x,.4),y:lerp(q.y,s.y,.4)-8};
    estrela(g,c.x,c.y,v,ACO,2);ring(g,s.x,s.y+2,10+66*sai(v*2.2),4+26*sai(v*2.2),v<.13?'#ffffff':'#ffa890',.2+v*1.5,3,v<.15?3:1);sparks(g,c.x,c.y,v,{n:32,c:ACO,v:190,seed:5,up:90});debris(g,'earth','pedra',s.x,s.y,v,{n:12,v:110,up:210,seed:4,life:1});debris(g,'rose','petala',c.x,c.y-10,v,{n:8,v:140,up:120,grav:170,seed:8,life:1.2,floor:20});poeira(g,s.x,s.y+5,v,9,74,7);
  };
})(window);

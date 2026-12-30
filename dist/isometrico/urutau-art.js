/* Arte da Mãe-da-Lua (0.56): o corpo (assets/urutau.png, pintado por tools/battle-frames/urutau.py) e as cenas dos golpes
 * dela, com as penas, as garras e as ondas de som de golpes.py (assets/golpes-lua.png). Dormindo, ela é a ponta do galho:
 * só a garganta respira, e de vez em quando uma pálpebra se entreabre. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,ray,hash:h}=Fx;
  const {put,once,burst,sparks,debris,estrela,fita,tuft,over,under}=S.kit,R=Math.round,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,span=(t,a,b)=>clamp((t-a)/(b-a));
  const V=S.tones('moon'),ECO=['#141c38','#2c4270','#5c80b4','#a8cce4','#e2f4ff','#ffffff'],INK='#131828',POLEIRO=35;

  /* ---------- Corpo ---------- */
  const W=174,H=157,COLS=12,AX=86,AY=116,CLIPS={sleep:[0,8],wake:[8,12],idle:[20,10],fury:[30,8],fly:[38,8],glide:[46,4],crouch:[50,4],claw:[54,4],slap:[58,4],hover:[62,4],land:[66,6],sing0:[72,5],sing1:[77,6],back:[83,4],cast:[87,5],casting:[92,8],release:[100,6],freeze:[106,5],frozen:[111,6],echo:[117,6],stagger:[123,6],hurt:[129,1],dying:[130,9]};
  Art.register('urutau',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/urutau.png?v=0.63.0',head:[-6,-122],face:[64,51]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,Math.floor(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:Math.floor(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.05);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',2.6);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&!['cast','frozen'].includes(st))return CLIPS.hurt[0];
    if(st==='frozen')return loop('frozen',5);
    if(st==='cast')return t<.6?at('cast',t/.6):loop('casting',9);
    if(st==='casting'||st==='release')return loop('casting',9);
    if(st==='stagger')return loop('stagger',8);
    return f?.fury?loop('fury',9):loop('idle',8);
  }
  let trail=[];
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),pousada=e.state==='sleep'||e.state==='wake'||!w.battle,lift=pousada?POLEIRO:e.lift??POLEIRO,L=Art.build('urutau'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-.6)/.9):0;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    // No galho, quem faz a sombra é o poleiro; voando, ela corre pelo chão e encolhe com a altura.
    const emCasa=!f||Math.hypot(e.x-f.home.x,e.y-f.home.y)<6;
    if(!emCasa&&!(e.dying>=0))Art.shadow(g,R(q.x),R(q.y),R(26*clamp(1.12-lift/300,.2,1)));
    if(!L.ready||lift>300)return;
    const n=pick(e,f,time,reduced),flash=w.time-(e.hitAt??-9)<.07,x=R(q.x+dx),y=R(q.y+dy-lift),alive=e.dying<0,st=e.state,clip=st==='cena'?e.clip[0]:st;
    const paint=(img,fr,px,py,cut=0)=>{const sx=fr%COLS*W,sy=Math.floor(fr/COLS)*H+cut;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H-cut,-AX,-AY+cut,W,H-cut);g.restore();}else g.drawImage(img,sx,sy,W,H-cut,px-AX,py-AY+cut,W,H-cut);};
    const fast=['glide','claw','slap'].includes(clip)&&!reduced;
    if(fast&&w.battle){const last=trail.at(-1);if(!last||time-last.at>.026)trail.push({at:time,n,px:x,py:y});}
    trail=trail.filter(r=>time-r.at<.16&&time>=r.at);
    if(fast)for(const r of trail){const d=Math.hypot(r.px-x,r.py-y);if(d<7||d>170)continue;g.globalAlpha=.2*(1-(time-r.at)/.16);paint(L.white,r.n,r.px,r.py);}
    g.globalAlpha=1;
    if(death>0){ // desfaz-se em penas, da cabeça para o galho
      const cut=R(H*death);if(cut<H){g.globalAlpha=1-death*.5;paint(L.sheet,n,x,y,cut);g.globalAlpha=1;}
      for(let i=0;i<40;i++){const b=.2+h(i)*.65,v=death-b*.8;if(v<0||v>.55)continue;put(g,'moon',i%3?'pluma':'pena',(R(time*11+i*3)%12+12)%12,x-24+h(i*3)*48+Math.sin(time*3+i)*8+v*20,y-AY+H*b*.9-30*v+70*v*v);}
      return;
    }
    const toco=['frozen','freeze'].includes(clip),magia=['cast','casting','release'].includes(st);
    if(alive&&toco)root.AuroraLumen?.glow(g,x-2*s,y-50,50+4*Math.sin(time*3),'#7ca4dc',.16+.05*Math.sin(time*3));
    if(alive&&(magia||clip==='sing1'))root.AuroraLumen?.glow(g,x-8*s,y-72,58,'#ffd68c',.22+.07*Math.sin(time*6));
    // Penas em volta dela em fúria ou chamando a noite; virada em toco, são os golpes guardados que giram.
    const orbita=frente=>{if(reduced||!alive||st==='sleep'||!(f?.fury||magia||toco)||['fly','glide','claw','slap','hover','land'].includes(clip))return;const N=toco?3+Math.min(7,Math.floor((f?.cast?.eco||0)/14)):magia?11:6,r=toco?36:magia?54:46;
      for(let i=0;i<N;i++){const a=time*(toco?1.1:magia?2.3:1.4)+i/N*TAU;if((Math.sin(a)>=0)!==frente)continue;const px=x+Math.cos(a)*r,py=y-24-(i%3)*18+Math.sin(a)*r*.3+Math.sin(a*2+i)*3;
        if(toco){dot(g,px-2,py-2,ECO[1],5,5);dot(g,px-1,py-1,ECO[3],3,3);dot(g,px,py-1,ECO[5]);for(let j=1;j<6;j++){const b=a-j*.09;if((Math.sin(b)>=0)===frente)dot(g,x+Math.cos(b)*r,y-24-(i%3)*18+Math.sin(b)*r*.3+Math.sin(b*2+i)*3,ECO[j<3?3:2]);}}
        else put(g,'moon',i%2?'pena':'pluma',((R(time*12+i*5)%12)+12)%12,px,py);}};
    orbita(false);
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced)return;
    if(st==='sleep')return;
    if(st==='wake'){const t=e.t||0;for(let i=0;i<30;i++){const b=.25+h(i)*.5,v=t-b;if(v<0||v>.9)continue;if(i%4)dot(g,x-20+h(i*3)*42+(h(i*5)-.5)*40*v,y-90*h(i*7)-4+50*v*v,i%3?'#8a7a5c':'#5c6a4c',i%3?1:2);else put(g,'moon','pluma',(R(time*10+i)%12+12)%12,x-16+h(i*3)*36+Math.sin(v*8+i)*7,y-70*h(i*7)+44*v);}}
    if(magia)for(let i=0;i<22;i++){const k=(time*.8+h(i))%1,a=h(i*3)*TAU+k*2.2,r=(1-k)*66;dot(g,x-6*s+Math.cos(a)*r,y-70+Math.sin(a)*r*.7,k<.5?V[1]:V[4],k>.6?2:1);}
    if(toco)for(let i=0;i<10;i++){const k=(time*.5+h(i))%1;dot(g,x-14+h(i*3)*30,y+8-k*14,k<.5?'#4e5a2c':'#8a8a3c',i%3?1:2);}
    orbita(true);
  }
  function light(at,e,b,time){
    const f=b?.boss;if(e.state==='sleep'||!b)return at(e,0,80,84,[116,140,172]);
    const toco=e.state==='frozen',hot=e.state!=='idle'&&e.state!=='stagger';at(e,-6,70,(hot?126:96)+Math.sin(time*5)*3,toco?[110,150,206]:f?.fury?[236,186,104]:hot?[226,200,146]:[190,182,158]);
  }

  /* ---------- Ferramentas ---------- */
  const penas=(g,x,y,t,o={})=>{const n=o.n??14;debris(g,'moon','pluma',x,y,t,{v:110,up:100,grav:150,life:1.2,floor:22,spin:11,...o,n:R(n*.65)});debris(g,'moon','pena',x,y,t,{v:130,up:120,grav:170,life:1.2,floor:22,spin:12,seed:(o.seed||1)+20,...o,n:R(n*.35)});};
  const giro=(ang,n)=>((R(ang/TAU*n)%n)+n)%n;
  // Onda de som em pé: a metade de lá passa por trás do corpo, a de cá, pela frente.
  function onda(g,nome,i,x,y,frente){g.save();g.beginPath();g.rect(R(x)+(frente?0:-200),R(y)-120,200,240);g.clip();put(g,'moon',nome,i,x,y);g.restore();}

  /* ---------- Voo de Rapina ---------- */
  over.urutau_rapina=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop),q=E.p(f.c),d=q.x<o.x?-1:1;
    // O galho solta lascas quando ela se lança.
    const u0=t-X.go;if(u0>=0){debris(g,'moon','lasca',o.x,o.y-POLEIRO,u0,{n:7,v:60,up:70,seed:3,floor:36,life:.8});penas(g,o.x,o.y-60,u0,{n:12,v:90,seed:5,floor:60});}
    if(t>X.go&&t<X.hit[0]+.2){
      const u=span(t,X.go,X.hit[0]),k=lerp(u,u*u,.6),cx=lerp(o.x,s.x,k),cy=lerp(o.y,s.y,k)-lerp(POLEIRO+8,12,smooth(u))-34,some=1-span(t,X.hit[0],X.hit[0]+.18);
      g.globalAlpha=.6*some;for(let i=0;i<14;i++){const l=16+36*h(i),yy=cy+(h(i*3)-.5)*54;dot(g,cx-d*(18+h(i*7)*60)-(d>0?l:0),yy-(h(i*7)*60)*.12,i%3?V[3]:V[5],l,1);}g.globalAlpha=1;
      for(const lado of[-1,1]){const p=[];for(let j=7;j>=0;j--){const uu=Math.max(0,u-j*.05),kk=lerp(uu,uu*uu,.6);p.push([lerp(o.x,s.x,kk)+d*2,lerp(o.y,s.y,kk)-lerp(POLEIRO+8,12,smooth(uu))-34+lado*(22-j)]);}if(u>.12&&some>.4)fita(g,p,3,[V[1],V[3],V[5]]);}
      for(let i=0;i<16;i++){const e=X.go+h(i)*(X.hit[0]-X.go),v=t-e;if(v<0||v>.5)continue;const uu=clamp((e-X.go)/(X.hit[0]-X.go)),kk=lerp(uu,uu*uu,.6),x=lerp(o.x,s.x,kk),y=lerp(o.y,s.y,kk);if(i%3)put(g,'moon','pluma',giro(t*9+i,12),x-d*v*26,y-40+(h(i*3)-.5)*30+v*22);else if(uu>.5)tuft(g,'earth',x-d*v*20,y-2-8*v,v/.5,i);}
    }
    // Três riscos de garra, de cima para baixo, na altura do peito.
    const v=t-X.hit[0];if(v>=-.04){once(g,'moon','garra',q.x-d*26,q.y-16,v+.04,22,{flip:d<0});if(v>=0){estrela(g,q.x,q.y-22,v,V,1.3);sparks(g,q.x,q.y-22,v,{n:22,c:V,v:170,seed:3,up:50});penas(g,q.x-d*-8,q.y-26,v,{n:10,v:110,seed:7});}}
    // A asa bate de volta: pancada de vento que levanta a poeira.
    const a=t-X.slap;if(a>=0){once(g,'moon','asa',q.x-d*18,q.y-20,a-.02,18,{flip:d<0});const z=t-X.hit[1];if(z>=0){estrela(g,q.x,q.y-18,z,V,1.8);for(let i=0;i<3;i++)ring(g,q.x,q.y+2,10+(86+i*18)*sai((z-i*.05)*2),4+(32+i*7)*sai((z-i*.05)*2),V[z<.14?5:3-i],.2+z*1.5,i+2,z<.16&&!i?3:1);sparks(g,q.x,q.y-18,z,{n:26,c:V,v:190,seed:8});penas(g,q.x,q.y-24,z,{n:22,v:180,up:140,seed:9});burst(g,'earth',q.x,q.y+3,z,{n:12,v:100,flat:.4,rise:12,life:.7,seed:6});}}
    // De volta ao galho.
    const p=t-X.home;if(p>=0){penas(g,o.x,o.y-50,p,{n:7,v:60,seed:12,floor:50});debris(g,'moon','folha',o.x,o.y-POLEIRO,p,{n:6,v:50,up:40,seed:4,floor:36});}
  };

  /* ---------- Canto que Volta ---------- */
  // Onda i no instante t: sai do bico, passa pela Aurora, bate na mata (volta) e retorna pelas costas dela.
  function rota(f,E,i,t){
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,a={x:o.x+d*14,y:o.y-POLEIRO-70},b={x:q.x,y:q.y-20},rel=X.rel[i],ida=X.hit[i],vem=X.hit[i+2],vira=(ida+vem)/2,L={x:b.x+d*96,y:b.y+22};
    if(t<rel||t>vem+.42)return null;
    if(t<ida){const k=span(t,rel,ida);return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),n:Math.min(8,Math.floor(k*9)),nome:'som',k};}
    if(t<vira){const k=span(t,ida,vira);return{x:lerp(b.x,L.x,sai(k)),y:lerp(b.y,L.y,sai(k)),n:8,nome:'som',some:k*.75,k};}
    if(t<vem){const k=span(t,vira,vem);return{x:lerp(L.x,b.x,k*k),y:lerp(L.y,b.y,k*k),n:8,nome:'eco',some:.5*(1-k),k};}
    const k=span(t,vem,vem+.42);return{x:b.x-d*26*sai(k),y:b.y-6*sai(k),n:9+Math.min(5,Math.floor(k*6)),nome:'eco',k};
  }
  over.urutau_canto=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,bico={x:o.x+d*10,y:o.y-POLEIRO-72};
    if(t<X.rel[0])for(let i=0;i<30;i++){const k=(t*2.2+h(i))%1,a=h(i*3.1)*TAU,r=(1-k)*(40+34*h(i*5));if(t>.06)dot(g,bico.x+Math.cos(a)*r,bico.y+Math.sin(a)*r*.7,V[k<.5?2:4],k>.6?2:1);}
    X.rel.forEach((rel,i)=>{const v=t-rel;if(v<0||v>.4)return;for(let j=0;j<9;j++){const a=(j-4)*.24+(d<0?Math.PI:0);ray(g,bico.x,bico.y,a,8+40*sai(v*2.4),16+58*sai(v*2.4),2.2*(1-v*2.4),[V[2],V[4],V[5]],.9);}});
    Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{for(let i=0;i<2;i++)for(const atraso of[.1,.05,0]){const r=rota(f,E,i,t-atraso);if(!r||atraso&&r.n>8)continue;g.globalAlpha=(1-(r.some||0))*(atraso?.34:1);onda(g,r.nome,Math.max(0,r.n-(atraso?1:0)),r.x,r.y,frente);g.globalAlpha=1;}});
    // Folhas da mata que o som sacode quando bate lá no fundo.
    const L={x:q.x+d*96,y:q.y+2};for(let i=0;i<2;i++){const v=t-(X.hit[i]+X.hit[i+2])/2;if(v>=0&&v<1){debris(g,'moon','folha',L.x,L.y-30,v,{n:9,v:70,up:60,grav:160,seed:i*7+2,floor:34,life:1});for(let j=0;j<3;j++)ring(g,L.x,L.y+6,6+(26+j*9)*sai(v*2),3+(11+j*4)*sai(v*2),ECO[3-j],.2+v,j+2,1);}}
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;const c=i<2?V:ECO,x=q.x+(i<2?-d*4:d*4),y=q.y-20;estrela(g,x,y,v,c,1+i*.18);sparks(g,x,y,v,{n:14+i*4,c,v:130+i*18,seed:i+3});ring(g,q.x,q.y+2,8+54*sai(v*2.2),3+20*sai(v*2.2),c[v<.12?5:3],.15+v*1.6,i,v<.12?2:1);if(i%2)penas(g,x,y,v,{n:6,v:90,seed:i+4});});
  };

  /* ---------- Noite Fechada ---------- */
  under.urutau_noite=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),k=smooth(span(t,.2,X.gone))*(1-smooth(span(t,X.hit[3]+.05,X.hit[3]+.5)));
    if(k>0){ // a lua se fecha: sobra uma clareira de luz no chão, cada vez menor
      const rx=lerp(230,lerp(74,48,span(t,X.rel[0],X.dive)),k),ry=rx*.46;g.fillStyle='rgba(4,6,22,'+(.62*k).toFixed(3)+')';
      for(let y=-260;y<260;y++){const e=Math.abs(y)<ry?rx*Math.sqrt(1-(y/ry)**2):0,Y=R(q.y+y);if(!e)g.fillRect(-60,Y,1400,1);else{const a=R(q.x-e),b=R(q.x+e);g.fillRect(-60,Y,a+60,1);g.fillRect(b,Y,1400,1);for(let j=0;j<7;j+=2){g.fillRect(a+j+(y&1),Y,1,1);g.fillRect(b-2-j-(y&1),Y,1,1);}}}
      ring(g,q.x,q.y,rx,ry,V[3],.45,R(t*8));
    }
    // O vulto das asas cruza a luz a cada rajada; por fim, cresce em cima dela.
    X.rel.forEach((rel,i)=>{const u=span(t,rel-.22,rel+.3);if(u<=0||u>=1)return;const lado=i%2?1:-1;g.globalAlpha=.62*Math.sin(u*Math.PI)**.5;put(g,'moon','sombra',Math.floor(t*18)%8,q.x+lado*lerp(-96,96,u),q.y+lerp(-14,12,u),lado>0);g.globalAlpha=1;});
    const z=span(t,X.dive-.42,X.hit[3]);if(z>0&&t<X.hit[3]){g.globalAlpha=.7;put(g,'moon','sombra',8+Math.min(4,Math.floor(z*5)),q.x,q.y+2);g.globalAlpha=1;}
  };
  over.urutau_noite=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;
    const u0=t-X.up;if(u0>=0){penas(g,o.x,o.y-60,u0,{n:18,v:110,seed:5,floor:60});debris(g,'moon','lasca',o.x,o.y-POLEIRO,u0,{n:6,v:50,up:60,seed:3,floor:36,life:.8});}
    // Só a coluna de luar em volta dela fica acesa; o resto da mata some no escuro.
    const k=smooth(span(t,.2,X.gone))*(1-smooth(span(t,X.hit[3]+.02,X.hit[3]+.4)));
    if(k>0){const rx=lerp(230,lerp(74,48,span(t,X.rel[0],X.dive)),k),ry=rx*.46;g.fillStyle='rgba(3,5,20,'+(.6*k).toFixed(3)+')';
      for(let y=-260;y<260;y++){const e=y>0?(y<ry?rx*Math.sqrt(1-(y/ry)**2):0):rx*(1+y*.0011),Y=R(q.y+y);if(!e){g.fillRect(-60,Y,1400,1);continue;}const a=R(q.x-e),b=R(q.x+e);g.fillRect(-60,Y,a+60,1);g.fillRect(b,Y,1400,1);for(let j=0;j<9;j+=j<5?2:3){g.fillRect(a+j+(y&1),Y,1,1);g.fillRect(b-2-j-(y&1),Y,1,1);}}
      for(let i=0;i<18;i++){const v=(h(i)+t*.12)%1;g.globalAlpha=k*.5*Math.sin(v*Math.PI);dot(g,q.x+(h(i*3)-.5)*rx*1.7,q.y+8-(1-v)*170,'#e8f0f4',i%4?1:2);}g.globalAlpha=1;}
    // Rajadas de penas que descem como dardos, cada uma de um lado.
    X.rel.forEach((rel,i)=>{const hit=X.hit[i],lado=i%2?1:-1;
      for(let j=0;j<9;j++){const go=rel+h(j+i*9)*.06,fim=hit+(j%3)*.025,k=(t-go)/(fim-go),alvo={x:q.x+(h(j*3+i)-.5)*56,y:q.y+(h(j*5+i)-.5)*22},de={x:alvo.x-lado*(120+30*h(j)),y:alvo.y-190-30*h(j*7)},ang=Math.atan2(alvo.y-de.y,alvo.x-de.x);
        if(k<0)continue;if(k<1){const x=lerp(de.x,alvo.x,k),y=lerp(de.y,alvo.y,k);fita(g,[[x-Math.cos(ang)*34,y-Math.sin(ang)*34],[x-Math.cos(ang)*14,y-Math.sin(ang)*14],[x,y]],3,[V[1],V[3]]);put(g,'moon','pena',giro(ang,16),x,y);}
        else{const v=t-fim;if(v<.9){g.globalAlpha=v>.6?1-(v-.6)/.3:1;put(g,'moon','pena',giro(ang+Math.sin(v*50)*.14*Math.max(0,1-v*5),16),alvo.x-Math.cos(ang)*8,alvo.y-Math.sin(ang)*8);g.globalAlpha=1;}if(v<.3)tuft(g,'earth',alvo.x,alvo.y-2,v/.3,j);}}
      const v=t-hit;if(v>=0){estrela(g,q.x,q.y-20,v,V,1);sparks(g,q.x,q.y-20,v,{n:16,c:V,v:140,seed:i+3});penas(g,q.x,q.y-20,v,{n:7,v:90,seed:i+5});}});
    // Dois olhos acesos lá em cima, e o mergulho.
    const z=span(t,X.dive-.4,X.dive);if(z>0&&t<X.dive+.06){const s=E.p(f.stop),x=s.x,y=s.y-98,a=Math.sin(clamp(z*1.3)*Math.PI*.5),abre=Math.max(1,R(7*smooth(z*1.6)));g.globalAlpha=a;for(const e of[-13,13]){root.AuroraLumen?.glow(g,x+e,y,30,'#ffc85a',.8*a);for(let j=-abre;j<=abre;j++){const r=R(7*Math.sqrt(1-(j/(abre+.6))**2));dot(g,x+e-r,y+j,'#e0a03c',r*2+1,1);if(r>2)dot(g,x+e-r+2,y+j,'#ffe08a',r*2-3,1);}dot(g,x+e-2,y-Math.min(3,abre),INK,4,Math.min(6,abre*2));dot(g,x+e-3,y-3,'#ffffff',2,1);}g.globalAlpha=1;}
    if(t>X.dive&&t<X.hit[3]+.1){const s=E.p(f.stop),k=span(t,X.dive,X.hit[3]);for(let i=0;i<16;i++){const l=30+60*h(i),x=s.x+(h(i*3)-.5)*90,y=s.y-330*(1-k)**1.2-80-h(i*5)*90;g.globalAlpha=.7*(1-span(t,X.hit[3],X.hit[3]+.1));dot(g,x,y-l,V[i%3?3:5],i%4?1:2,l);}g.globalAlpha=1;}
    const v=t-X.hit[3];if(v>=-.05){once(g,'moon','garra',q.x-d*20,q.y-18,v+.05,20,{flip:d<0});once(g,'moon','garra',q.x+d*24,q.y-14,v-.02,20,{flip:d>0});}
    if(v>=0){estrela(g,q.x,q.y-20,v,V,2.6);for(const [i,b]of[[0,0],[1,.07],[2,.14]])ring(g,q.x,q.y+3,12+130*sai((v-b)*1.6),5+50*sai((v-b)*1.6),V[4-i],.12+v*1.2,i+2,v<.2?3:1);sparks(g,q.x,q.y-24,v,{n:38,c:V,v:230,life:.9,up:80});penas(g,q.x,q.y-24,v,{n:40,v:220,up:200,life:1.5,seed:3,floor:34});burst(g,'earth',q.x,q.y+2,v,{n:16,v:120,flat:.42,rise:16,life:.7,seed:21});}
    const p=t-X.home;if(p>=0)penas(g,o.x,o.y-50,p,{n:7,v:60,seed:12,floor:50});
  };

  /* ---------- Vira Toco ---------- */
  under.urutau_toco=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),v=t-X.solta;if(v<0)return;const L=Math.hypot(q.x-o.x,(q.y-o.y)*2.1);
    // A memória corre pelo chão em círculos, do poleiro até ela.
    for(let i=0;i<5;i++){const k=(v-i*.07)/(X.hit[0]-X.solta);if(k<=0||k>1.5)continue;const r=L*Math.min(1.25,k);g.globalAlpha=clamp(1.5-k);ring(g,o.x,o.y+2,r,r*.476,ECO[i?3:5],.1+i*.14,i+3,i?2:3);g.globalAlpha=1;}
  };
  over.urutau_toco=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,c={x:o.x,y:o.y-POLEIRO-46},F=1+.7*(f.forca||0),n=R(20*F);
    // O que ela sentiu volta para dentro do tronco.
    if(t<X.solta)for(let i=0;i<n*2;i++){const k=(t*2+h(i))%1,a=h(i*3.1)*TAU+k*1.6,r=(1-k)*(34+44*h(i*5));dot(g,c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.9,ECO[k<.4?1:k<.7?3:5],k>.6?3:2);}
    const v=t-X.solta;if(v>=0){
      estrela(g,c.x,c.y,v,ECO,2*F);debris(g,'moon','lasca',c.x,c.y,v,{n:R(16*F),v:170,up:130,seed:2,floor:80,life:1});
      for(let i=0;i<R(11*F);i++){ // lascas de luz que voam baixas até ela
        const go=X.solta+h(i)*.12,k=(t-go)/(X.hit[0]-go+h(i*3)*.05);if(k<=0||k>=1)continue;const at=u=>[lerp(c.x,q.x+(h(i*5)-.5)*30,u),lerp(c.y,q.y-18+(h(i*7)-.5)*26,u)-Math.sin(u*Math.PI)*(34*(h(i*9)-.4))],p=[];for(let j=7;j>=0;j--)p.push(at(Math.max(0,k-j*.045)));fita(g,p,5,[ECO[1],ECO[3],ECO[5]]);put(g,'moon','lasca',giro(t*14+i,12),...at(k));}
    }
    const z=t-X.hit[0];if(z>=0){const x=q.x,y=q.y-20;estrela(g,x,y,z,ECO,2*F);sparks(g,x,y,z,{n:R(28*F),c:ECO,v:200*F,seed:6,up:70});debris(g,'moon','lasca',x,y,z,{n:R(12*F),v:150,up:140,seed:7,floor:24});for(let i=0;i<3;i++)ring(g,q.x,q.y+2,10+(80+i*20)*sai((z-i*.06)*1.8)*F,4+(31+i*8)*sai((z-i*.06)*1.8)*F,ECO[z<.14?5:4-i],.15+z*1.3,i,z<.16?3:1);burst(g,'earth',q.x,q.y+2,z,{n:12,v:90,flat:.4,rise:12,life:.6,seed:9});}
    void d;
  };
})(window);

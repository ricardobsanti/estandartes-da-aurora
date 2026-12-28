/* Arte da Orquídea Ceifeira (0.53): o corpo (assets/ceifeira.png, pintado por tools/battle-frames/ceifeira.py) e
 * as cenas dos golpes dela, com as peças de vidro e pétala de golpes.py (assets/golpes-vidro.png).
 * Dormindo, é só mais uma orquídea da rotunda: o mesmo balanço e a mesma luz das outras. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {put,once,burst,sparks,debris,estrela,fita,tuft,over,under}=S.kit,R=Math.round,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,span=(t,a,b)=>clamp((t-a)/(b-a));
  const G=S.tones('glass'),JADE=['#1c6474','#3aa2aa','#86dcd2','#d2fff0','#ffffff','#ffffff'];

  /* ---------- Corpo ---------- */
  const W=120,H=112,COLS=12,AX=69,AY=95,CLIPS={sleep:[0,8],wake:[8,15],idle:[23,10],fury:[33,8],walk:[41,8],raise:[49,5],cut1:[54,3],cut2:[57,4],back:[61,4],squat:[65,4],fly:[69,6],dive:[75,2],land:[77,7],cast:[84,5],casting:[89,8],release:[97,7],fold:[104,5],bud:[109,6],bloom:[115,8],stagger:[123,6],hurt:[129,1],dying:[130,8]};
  Art.register('ceifeira',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/ceifeira.png?v=0.56.0',head:[-26,-86],face:[33,14]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,Math.floor(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:Math.floor(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.1);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',4.2);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&!['cast','release','bud'].includes(st))return CLIPS.hurt[0];
    if(st==='bud')return loop('bud',5);
    if(st==='cast')return t<.6?at('cast',t/.6):loop('casting',9);
    if(st==='casting')return loop('casting',9);
    if(st==='stagger')return loop('stagger',9);
    return loop(f?.fury?'fury':'idle',f?.fury?11:8);
  }
  let trail=[];
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),lift=reduced&&!(e.lift>200)?0:e.lift||0,L=Art.build('ceifeira'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,death=e.dying>=0?clamp((e.dying-.5)/.95):0;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*5*f.recoil/.18);dy=R(d.y*3*f.recoil/.18);}
    if(e.state==='sleep')root.AuroraLumen?.glow(g,q.x,q.y-34,17,'#e89ab4',.13+.04*Math.sin(time*1.3+e.x));
    else if(lift<150)Art.shadow(g,R(q.x-2),R(q.y-2),R((26-lift*.08)*(1-death)));
    if(!L.ready)return;
    const n=pick(e,f,time,reduced),sx=n%COLS*W,sy=Math.floor(n/COLS)*H,flash=w.time-(e.hitAt??-9)<.07,x=R(q.x+dx),y=R(q.y+dy-lift);
    const paint=(img,fr,px,py)=>{if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,fr%COLS*W,Math.floor(fr/COLS)*H,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,fr%COLS*W,Math.floor(fr/COLS)*H,W,H,px-AX,py-AY,W,H);};
    // Vultos de quem corta o ar.
    const fast=e.state==='cena'&&['fly','dive','cut1','cut2'].includes(e.clip[0])&&!reduced;
    if(fast&&w.battle){const last=trail.at(-1);if(!last||time-last.at>.028)trail.push({at:time,n,px:x,py:y});}
    trail=trail.filter(r=>time-r.at<.16&&time>=r.at);
    if(fast)for(const r of trail){if(Math.hypot(r.px-x,r.py-y)<5||Math.hypot(r.px-x,r.py-y)>150)continue;g.globalAlpha=.3*(1-(time-r.at)/.16);paint(L.white,r.n,r.px,r.py);}
    g.globalAlpha=1;
    if(death>0){ // desfaz-se em pétalas, de cima para baixo
      const cut=R(H*death);g.save();g.globalAlpha=1-death*.6;g.drawImage(L.sheet,sx,sy+cut,W,H-cut,x-AX,y-AY+cut,W,H-cut);g.restore();
      for(let i=0;i<26;i++){const b=h(i)*.7,v=death-b;if(v<0||v>.5)continue;const a=(R(time*9+i*3)%16+16)%16;put(g,'glass','petala',a,x-46+h(i*3)*80+Math.sin(time*3+i)*8-40*v,y-AY+H*b*.9+60*v*v-20*v);}
      return;
    }
    if(e.state==='bud'||e.state==='casting'||e.state==='cena'&&['bud','fold'].includes(e.clip[0]))root.AuroraLumen?.glow(g,x-2,y-36,46,e.state==='casting'?'#e07ba4':'#86dcd2',.2+.07*Math.sin(time*3));
    const petalas=frente=>{if(reduced||!(e.state==='cast'||e.state==='casting'||e.state==='cena'&&e.clip[0]==='release'))return;const grow=e.state==='cast'?clamp((e.t||0)/.7):1;
      for(let i=0;i<9;i++){const a=time*1.9+i/9*TAU;if((Math.sin(a)>=0)!==frente)continue;const r=52*grow,px=x-2+Math.cos(a)*r,py=y-46+Math.sin(a)*13*grow+Math.sin(a*2+i)*4;put(g,'glass','petala',((R((a+Math.PI/2)/TAU*16)%16)+16)%16,px,py);dot(g,px-Math.cos(a+1.57)*-10,py-Math.sin(a+1.57)*-4,'#9c4270',2,1);}};
    petalas(false); // as pétalas dão a volta por trás dela
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(e.state==='sleep'||reduced)return;
    // Em fúria, o pólen em brasa sobe dela; em botão, a seiva verde é puxada para dentro.
    if(f?.fury)for(let i=0;i<12;i++){const k=(time*.8+h(i))%1;dot(g,x-34+h(i*3)*66+Math.sin(time*4+i)*4,y-8-k*78,k<.4?'#ffb8cc':k<.7?'#e07ba4':'#9c4270',i%4?1:2);}
    if(e.state==='bud'||e.state==='cena'&&e.clip[0]==='bud')for(let i=0;i<26;i++){const k=(time*.9+h(i))%1,a=h(i*3)*TAU+k*2,r=(1-k)*58;dot(g,x+Math.cos(a)*r,y-34+Math.sin(a)*r*.6,JADE[k<.4?1:k<.75?2:3],k>.6?2:1);}
    petalas(true);
  }
  function light(at,e,b,time){
    const cast=['cast','casting','bud'].includes(e.state)||e.state==='cena',f=b?.boss;
    if(e.state==='sleep')return at(e,0,30,80,[190,110,150]);
    at(e,-6,34,cast?132+Math.sin(time*7)*3:108,f?.fury?[226,84,104]:e.state==='bud'?[110,214,196]:[208,128,160]);
  }

  /* ---------- Cenas ---------- */
  const lam=(g,x,y,t,i,flip=false,fps=19)=>{const n=Math.floor(t*fps);if(t>=0&&n<8)put(g,'glass','corte',i*8+n,x,y,flip);};
  // Pétalas soltas que caem girando devagar.
  function chuva(g,x,y,t,{n=14,w=70,z=70,life=1.2,seed=1}={}){for(let i=0;i<n;i++){const v=t-h(i+seed)*.35,l=life*(.7+.5*h(i*3+seed));if(v<0||v>l)continue;const k=v/l;put(g,'glass','petala',((R(v*9+i*5)%16)+16)%16,x+(h(i*7+seed)-.5)*w+Math.sin(v*4+i)*9,y-z*(1-k)*(.6+.5*h(i*5))+4);}}
  over.ceifeira_tesoura=(g,f,t,E)=>{
    const o=E.p(f.home),s=E.p(f.stop),q=E.p(f.c),X=f.T,d=s.x>q.x?1:-1;
    // Rastro de pétalas do voo, ida e volta.
    for(let i=0;i<20;i++){const k=i/19,e=X.go*.15+k*X.go*.8,v=t-e;if(v<0||v>.8)continue;put(g,'glass','petala',((R(v*14+i*3)%16)+16)%16,lerp(o.x,s.x,smooth(k))+(h(i)-.5)*22,lerp(o.y,s.y,smooth(k))-30-14*Math.sin(k*3.1)+(h(i*3)-.5)*30+44*v*v+8*v);}
    // Brilho que corre pelas lâminas erguidas, antes do corte.
    if(t>X.raise+.18&&t<X.cut[0]){const k=span(t,X.raise+.18,X.cut[0]-.06),x=s.x-d*(6+20*k),y=s.y-92+20*k,r=R(3+7*Math.sin(k*3.1));for(let i=-r;i<=r;i++){dot(g,x+i,y,'#ffffff',1,1);dot(g,x,y+i,'#ffffff',1,1);}dot(g,x-1,y-1,'#d2fff0',3,3);}
    const c={x:q.x+d*2,y:q.y-22};
    lam(g,c.x,c.y,t-X.cut[0]-.02,0,d>0);lam(g,c.x,c.y,t-X.cut[1]-.02,1,d>0);
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;estrela(g,q.x,q.y-20,v,G,1+i*.35);sparks(g,q.x,q.y-20,v,{n:16+i*10,c:i?JADE:G,v:150,seed:i+3});debris(g,'glass','petala',q.x,q.y-18,v,{n:7+i*5,v:120,up:70,grav:150,seed:i+4,life:1.1,floor:22});});
    const v=t-X.hit[1];if(v>=0){once(g,'glass','cruz',c.x,c.y,v-.05,16,{flip:d>0});burst(g,'glass',q.x,q.y,v,{n:9,v:66,flat:.4,rise:10,life:.55,seed:6});debris(g,'glass','caco',q.x,q.y-20,v,{n:10,v:130,up:120,seed:9,floor:20});}
  };
  under.ceifeira_salto=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c);if(t<X.up+.24||t>X.hit[0]+.05)return;
    // A sombra dela procura a Aurora: cresce, abre asas e escurece até o impacto.
    const k=smooth(span(t,X.up+.24,X.hit[0])),b=E.p(f.stop),x=lerp(b.x,q.x,.6)+Math.sin(t*7)*10*(1-k),y=lerp(b.y,q.y,.6)+2,w=10+34*k,hh=4+12*k;
    for(let j=-hh;j<=hh;j++){const s=R(w*Math.sqrt(1-(j/(hh+.5))**2)*(1+.28*Math.abs(Math.sin(j*.5))*k));for(let i=-s;i<=s;i++)if((R(x)+i+R(y+j)&1)||k>.55&&Math.abs(i)<s*.7)dot(g,x+i,y+j,'rgba(10,4,20,.62)');}
    for(let i=0;i<4;i++){const r=w+5+((t*46+i*9)%26)*(1-k);ring(g,x,y,r,r*.36,k>.7?'#ffb8cc':'#9c4270',.45,i+R(t*16));}
  };
  over.ceifeira_salto=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),s=E.p(f.stop);
    if(t<X.up)for(let i=0;i<20;i++){const k=(t*2.4+h(i))%1,a=h(i*3)*TAU;dot(g,o.x+Math.cos(a)*(1-k)*40,o.y-2+Math.sin(a)*(1-k)*14-k*10,G[k<.5?2:4],k>.6?2:1);}
    const u=t-X.up;if(u>=0){burst(g,'glass',o.x,o.y,u,{n:12,v:70,flat:.36,rise:14,life:.6,seed:5});if(u<.34)for(let i=0;i<12;i++)dot(g,o.x-24+h(i)*48,o.y-30-u*900*(.5+h(i*3)),i%3?'#ffb8cc':'#ffffff',1,34+R(30*h(i*5)));chuva(g,lerp(o.x,q.x,.75),q.y,u-.1,{n:18,w:110,z:130,life:1.1,seed:7});}
    if(t>X.dive&&t<X.hit[0]+.06)for(let i=0;i<14;i++){const k=span(t,X.dive,X.hit[0]);dot(g,s.x-30+h(i)*56,s.y-20-300*(1-k)-60*h(i*3),i%3?'#ffb8cc':'#ffffff',i%4?1:2,60+R(50*h(i*7)));}
    const v=t-X.hit[0];if(v<0)return;
    lam(g,q.x+4,q.y-14,v,2,false,17);lam(g,q.x+4,q.y-34,v-.03,0,true,17);lam(g,q.x-4,q.y-34,v-.03,0,false,17);
    estrela(g,q.x,q.y-10,v,G,1.9);ring(g,q.x,q.y+2,14+92*sai(v*2),5+34*sai(v*2),G[v<.14?5:3],.2+v*1.5,2,v<.16?3:1);
    debris(g,'glass','petala',q.x,q.y-10,v,{n:22,v:190,up:150,grav:220,seed:3,life:1.3,floor:24});debris(g,'glass','caco',q.x,q.y-10,v,{n:18,v:180,up:220,seed:8,life:1,floor:20});
    burst(g,'glass',q.x,q.y+2,v,{n:16,v:120,flat:.38,rise:12,life:.7,seed:11});sparks(g,q.x,q.y-10,v,{n:34,c:JADE,v:210,life:.8,up:90});
  };
  under.ceifeira_florada=(g,f,t,E)=>{
    const q=E.p(f.c),X=f.T;if(t<X.flor-.3||t>X.hit[3]+.5)return;const k=smooth(span(t,X.flor-.3,X.flor+.2)),out=smooth(span(t,X.hit[3],X.hit[3]+.4));
    // Rosácea de luz no chão, onde a flor vai nascer.
    for(let i=0;i<5;i++){const a=i/5*TAU+t*.5;for(let r=6;r<58*k;r+=2){const w=9*Math.sin(r/58*Math.PI)*(1-out);if(w<1)continue;dot(g,q.x+Math.cos(a)*r-w/2,q.y+2+Math.sin(a)*r*.4,r%6<2?'#ffb8cc':'#9c4270',R(w),1);}}
    ring(g,q.x,q.y+2,60*k+20*out,24*k+8*out,'#ffb8cc',.1+.8*out,2,2);
  };
  over.ceifeira_florada=(g,f,t,E)=>{
    const X=f.T,b=E.p(f.home),q=E.p(f.c),c={x:b.x-2,y:b.y-64},N=21,corpo={x:q.x,y:q.y-20};
    // As pétalas abrem em roda atrás dela, apontam para a Aurora e saem em três rajadas.
    for(let i=0;i<N;i++){
      const wave=i%3,rel=X.rel[wave]+(i/3|0)*.018,hit=X.hit[wave]+(i/3|0)*.012,a=-Math.PI*(.02+.96*(i+.5)/N),born=.06+i*.016;if(t<born)continue;
      const r=62*sai((t-born)/.24)+4*Math.sin(t*5+i),P={x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r*.8},alvo={x:corpo.x+(h(i)-.5)*20,y:corpo.y+(h(i*3)-.5)*22};
      if(t<rel){const vira=smooth((t-rel+.24)/.18),to=Math.atan2(alvo.y-P.y,alvo.x-P.x),ang=a+((to-a+Math.PI*3)%TAU-Math.PI)*vira;put(g,'glass','petala',((R(ang/TAU*16)%16)+16)%16,P.x,P.y);if(h(i+R(t*20))>.9)dot(g,P.x,P.y,'#ffffff',2);continue;}
      const at=k=>({x:lerp(P.x,alvo.x,k)+Math.sin(k*Math.PI)*(h(i*5)-.5)*50,y:lerp(P.y,alvo.y,k)-Math.sin(k*Math.PI)*(10+26*h(i*7))}),k=(t-rel)/(hit-rel);
      if(k<1){const pts=[];for(let j=7;j>=0;j--){const z=at(Math.max(0,k-j*.06));pts.push([z.x,z.y]);}fita(g,pts,4,[G[1],G[2],G[4]]);const z=at(k),z2=at(k+.05);put(g,'glass','petala',((R(Math.atan2(z2.y-z.y,z2.x-z.x)/TAU*16)%16)+16)%16,z.x,z.y);}
      else tuft(g,'glass',alvo.x+(h(i*9)-.5)*20,alvo.y-20*(t-hit),(t-hit)/.36,i);
    }
    for(let i=0;i<3;i++){const v=t-X.hit[i];if(v>=0){estrela(g,corpo.x,corpo.y,v,G,.9);sparks(g,corpo.x,corpo.y,v,{n:12,c:G,v:120,seed:i+4});debris(g,'glass','caco',corpo.x,corpo.y,v,{n:6,v:100,up:110,seed:i+12,floor:20});}}
    // A flor de vidro cresce em volta da Aurora, fecha-se e estoura quando a Ceifeira cruza as foices.
    const u=t-X.flor+.04,w=t-X.hit[3];
    if(u>=0&&w<0)put(g,'glass','flor',Math.min(8,Math.floor(u/(X.hit[3]-X.flor)*10.5)),q.x,q.y+6);
    if(w>=0){once(g,'glass','flor',q.x,q.y+6,w,15,{from:9});lam(g,q.x,q.y-34,w-.0,1,true,16);lam(g,q.x,q.y-34,w-.04,0,true,16);once(g,'glass','cruz',q.x,q.y-30,w-.02,15);estrela(g,q.x,q.y-34,w,G,2.4);
      ring(g,q.x,q.y+2,16+120*sai(w*1.7),6+44*sai(w*1.7),JADE[w<.16?4:2],.15+w*1.2,2,w<.2?3:1);
      debris(g,'glass','caco',q.x,q.y-36,w,{n:34,v:230,up:230,seed:3,life:1.2,floor:42});debris(g,'glass','petala',q.x,q.y-36,w,{n:20,v:200,up:130,grav:180,seed:5,life:1.5,floor:46});burst(g,'glass',q.x,q.y-6,w,{n:20,v:140,flat:.42,rise:20,life:.8,seed:21});sparks(g,q.x,q.y-36,w,{n:40,c:JADE,v:230,life:.9,up:70});}
    chuva(g,q.x,q.y,t-X.hit[3]-.1,{n:16,w:150,z:110,life:1.3,seed:31});
  };
  over.ceifeira_broto=(g,f,t,E)=>{
    const o=E.p(f.home),v=t-f.T.hit[0];
    if(t<.5)for(let i=0;i<34;i++){const k=(t*2+h(i))%1,a=h(i*3)*TAU+k*2,r=(1-k)*70;dot(g,o.x+Math.cos(a)*r,o.y-36+Math.sin(a)*r*.6,JADE[k<.5?1:3],k>.6?2:1);}
    if(v<0)return;estrela(g,o.x,o.y-40,v,JADE,1.5);for(let i=0;i<3;i++){const r=(v-i*.09)*110;if(r>0&&v<.7)ring(g,o.x,o.y,12+r,5+r*.38,JADE[v<.3?3:1],.2+v,i,2);}
    debris(g,'glass','petala',o.x,o.y-40,v,{n:20,v:120,up:110,grav:90,seed:2,life:1,floor:40});burst(g,'glass',o.x,o.y,v,{n:12,v:70,flat:.4,rise:18,life:.7,seed:4});
    for(let i=0;i<18;i++){const k=(v*1.1-h(i)*.3);if(k<0||k>1)continue;dot(g,o.x+(h(i*3)-.5)*70,o.y-6-k*80,JADE[k<.5?3:2],1,4);dot(g,o.x+(h(i*3)-.5)*70-1,o.y-5-k*80,JADE[2],3,2);} // seiva que sobe
  };
  // Esporo da Esporeira: junta luz na boca, sobe em arco e estoura em pólen.
  const POLEN=['#3c5a30','#6f9a44','#c6dd7a','#ffd274','#fff1b4','#ffffff'];
  over.esporo=(g,f,t,E)=>{
    const o=E.p(f.home),q=E.p(f.c),[rel]=f.T.rel,[hit]=f.T.hit,a={x:o.x-6,y:o.y-26},b={x:q.x,y:q.y-18};
    if(t<rel){for(let i=0;i<16;i++){const k=(t*2.2+h(i))%1,an=h(i*3)*TAU,r=(1-k)*26;if(t>.1)dot(g,a.x+Math.cos(an)*r,a.y+Math.sin(an)*r*.7,POLEN[k<.5?2:4],k>.6?2:1);}return;}
    const at=k=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)-Math.sin(k*Math.PI)*36}),k=(t-rel)/(hit-rel);
    if(k<1){const pts=[];for(let j=9;j>=0;j--){const z=at(Math.max(0,k-j*.045));pts.push([z.x,z.y]);}fita(g,pts,6,[POLEN[0],POLEN[2],POLEN[4]]);const z=at(k);for(let j=-5;j<=5;j++){const r=R(Math.sqrt(27-j*j));dot(g,z.x-r-1,z.y+j,'#1a1020',r*2+3,1);if(r>1)dot(g,z.x-r+1,z.y+j,j<-1?POLEN[4]:j<3?POLEN[3]:POLEN[2],r*2-1,1);}dot(g,z.x-2,z.y-3,POLEN[5],3,2);dot(g,z.x+1,z.y+1,POLEN[1],2,2);return;}
    const v=t-hit;estrela(g,b.x,b.y,v,POLEN,.8);sparks(g,b.x,b.y,v,{n:24,c:POLEN,v:90,grav:40,up:20,life:1});burst(g,'earth',b.x,b.y+8,v,{n:7,v:46,flat:.5,rise:10,life:.45,seed:4});
  };
})(window);

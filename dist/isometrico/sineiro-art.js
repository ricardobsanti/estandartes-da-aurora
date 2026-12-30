/* Arte do Sapo-Sineiro (0.59): o corpo (assets/sineiro.png, pintado por tools/battle-frames/sineiro.py) e as cenas dos golpes dele.
 * Dormindo, é um monte de limo com velas em cima. O som é visto pela água: cada badalada levanta uma onda que corre pela praça.
 * O que dá a volta na Aurora passa por trás do corpo dela e volta pela frente (Fx.volta). */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {sparks,estrela,over,under}=S.kit,R=Math.round,F=Math.floor,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,span=(t,a,b)=>clamp((t-a)/(b-a));
  const B=['#0e2022','#234640','#4a7c68','#94b888','#dce8b4','#ffffff'],A=['#2c1a10','#6e4018','#c07c28','#f4b850','#ffe8a8','#ffffff'],AG=['#0c2028','#17404a','#2f7078','#74b0a8','#cfeadc','#ffffff'],INK='#0c1214';

  /* ---------- Corpo ---------- */
  const W=129,H=129,COLS=12,AX=70,AY=86,CLIPS={sleep:[0,8],wake:[8,12],idle:[20,12],fury:[32,10],crouch:[42,5],leap:[47,3],drop:[50,2],land:[52,6],croak:[58,7],toll:[65,4],calm:[69,5],back:[74,4],lash:[78,7],cast:[85,5],casting:[90,8],still:[98,8],stagger:[106,8],hurt:[114,1],dying:[115,10]};
  Art.register('sineiro',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/sineiro.png?v=0.64.0',head:[-14,-58],face:[23,27]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,F(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:F(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.15);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',3);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&!['cast','still'].includes(st))return CLIPS.hurt[0];
    if(st==='still')return loop('still',7);
    if(st==='cast')return t<.6?at('cast',t/.6):loop('casting',9);
    if(st==='casting'||st==='release')return loop('casting',9);
    if(st==='stagger')return loop('stagger',8);
    return f?.fury?loop('fury',10):loop('idle',8);
  }
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),L=Art.build('sineiro'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-1)/.95):0;
    if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),flash=w.time-(e.hitAt??-9)<.07,lift=e.lift||0,x=R(q.x+dx),y=R(q.y+dy-lift),st=e.state,clip=st==='cena'?e.clip[0]:st;
    const paint=(img,fr,px,py)=>{const sx=fr%COLS*W,sy=F(fr/COLS)*H;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,sx,sy,W,H,px-AX,py-AY,W,H);};
    if(death<=0&&lift<260)Art.shadow(g,R(q.x),R(q.y),R(40*(1-lift/320)));
    if(death>0){ // vira pedra e a pedra se desfaz de cima para baixo; o que brilhava lá dentro sobe
      const sx=n%COLS*W,sy=F(n/COLS)*H;g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      for(let c=0;c<W;c+=2){const cut=R(H*(.38+.4*death)-10+18*h((c>>2)*1.7)+6*h(c)+5*Math.sin(c*.13));if(cut<H)g.drawImage(L.sheet,sx+c,sy+Math.max(0,cut),2,H-Math.max(0,cut),c-AX,Math.max(0,cut)-AY,2,H-Math.max(0,cut));}g.restore();
      for(let i=0;i<110;i++){const b=h(i)*.8,v=(death-b)*1.6;if(v<0||v>.8)continue;const k=v/.8,x0=x+(h(i*3)-.45)*84*s,y0=y-AY+H*(.42+.34*b),m=i%5===0?3:2;g.globalAlpha=1-k*k;dot(g,x0+(h(i*7)-.5)*18*k,Math.min(y+4,y0+70*k*k-14*k),['#8c9690','#606c68','#3c4846'][i%3],m,m);}
      for(let i=0;i<26;i++){const v=(death-h(i)*.5)*1.6;if(v<0||v>1)continue;g.globalAlpha=1-v;dot(g,x-22*s+(h(i*3)-.5)*34+Math.sin(v*7+i)*6,y-20-64*v,A[v<.4?4:3],i%4?1:2,2);}g.globalAlpha=1;return;
    }
    const vivo=e.dying<0,cheio=['toll','casting','cast','still'].includes(clip)||clip==='croak'&&e.clip?.[1]>.4;
    if(vivo&&st!=='sleep')root.AuroraLumen?.glow(g,x-(cheio?36:26)*s,y-22,cheio?58:f?.fury?46:30,'#ffb44c',(cheio?.34:f?.fury?.26:.1)+.05*Math.sin(time*(cheio?11:5)));
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced||!vivo)return;
    for(const [a,b]of[[4,-55],[12,-52],[20,-50]])root.AuroraLumen?.glow(g,x+a*s,y+b+(st==='sleep'?14:0),12,'#ffc870',.16+.05*Math.sin(time*7+a));
    if(st==='sleep'){for(let i=0;i<3;i++){const k=(time*.2+i/3)%1,r=1+R(k*2);dot(g,x-34*s+Math.sin(k*5+i)*4,y-14-k*26,k<.8?'#7ea486':'#dce8b4',r,r);}return;}
    if(st==='wake'){const t=e.t||0;for(let i=0;i<46;i++){const v=t-.18-h(i)*.6;if(v<0||v>.8)continue;const a=-Math.PI*h(i*3),r=34+66*v;dot(g,x+Math.cos(a)*r,y-14+Math.sin(a)*r*.7+80*v*v,i%3?'#466638':i%2?'#2f4c30':B[4],i%4?2:3,i%4?1:2);}}
    // Cada golpe que entra enquanto ele conta faz o bronze acender mais.
    const n0=f?.cast?.toques||0,v=time-(e.toqueAt??-9);if(st==='still'&&n0){root.AuroraLumen?.glow(g,x-36*s,y-22,40+n0*9,'#ffd070',.1+.07*n0);}
    if(v>=0&&v<.7)for(let i=0;i<2;i++){const k=(v-i*.1)/.6;if(k>0&&k<1)onda(g,x-36*s,y-22,10+46*sai(k),6+30*sai(k),A,k,i);}
  }
  function light(at,e,b,time){
    const f=b?.boss;if(e.state==='sleep'||!b)return at(e,4,40,84+3*Math.sin(time*5),[176,124,62]);
    const clip=e.state==='cena'?e.clip[0]:e.state,on=['toll','cast','casting','still'].includes(clip);at(e,-14,30,(on?136:f?.fury?120:92)+Math.sin(time*8)*4,on?[255,190,92]:f?.fury?[236,150,74]:[176,150,96]);
  }

  /* ---------- Som que se vê ---------- */
  // Anel falhado, com brilho num quadro e pontas que se soltam: a cor desce da clara para a escura conforme abre.
  function onda(g,x,y,rx,ry,C,k,seed,size=2){ring(g,x,y,rx,ry,C[k<.2?5:k<.45?4:k<.7?3:2],.12+k*.7,seed+3,k<.5?size:1);if(k<.7)ring(g,x,y,rx-3,ry-1.6,C[k<.3?3:2],.3+k*.5,seed+7,1);}
  const emVolta=(g,E,q,draw)=>Fx.volta(g,E.hero,q.x,q.y,draw);
  // Onda de água rasa que corre pelo chão a partir de o: crista clara, corpo e gotas. quer: que parte dela pintar.
  function mare(g,o,r,alto,t,quer,seed){
    const n=Math.max(20,R(r*1.7));for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),x=o.x+c*r,y=o.y+s*r*.5;if(!quer(x,y))continue;
      const H=alto*(.55+.45*Math.sin(a*9+t*14+seed)+.3*h(i+seed)),b=h(i*3+seed);if(H<1.5)continue;
      dot(g,x-2,y-H*.4,AG[1],4,H*.4+2);dot(g,x-1,y-H*.8,AG[2],3,H*.6);dot(g,x-1,y-H,AG[b>.5?4:3],b>.7?3:2,2);if(b>.86)dot(g,x,y-H-3-((t*50+i*7)%9),AG[5],1,2);}
  }
  // Respingo da água do brejo: gotas gordas que sobem em arco, abrem e caem.
  function jorro(g,x,y,t,{n=9,v=70,rise=14,life=.55,seed=1}={}){
    for(let i=0;i<n*3;i++){const l=life*(.7+.6*h(i*7+seed)),k=t/l;if(t<0||k>=1)continue;const a=(i+h(seed+i)*.9)/(n*3)*TAU,r=(6+v*(.35+.75*h(i*2+seed))*sai(k)*life),z=Math.sin(Math.min(1,k*1.08)*Math.PI)*(rise*(.6+1.2*h(i*5+seed))+4),m=k<.55?(i%3?2:3):i%3?1:2,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.44-z;
      dot(g,X-1,Y,AG[1],m+1,m+1);dot(g,X-1,Y,AG[k<.3?4:3],m,m);if(m>1)dot(g,X-1,Y-1,AG[k<.5?5:4],1,1);if(i%4===0&&k<.7)dot(g,X-Math.cos(a)*4,Y+3,AG[2],1,2);}
    for(let j=0;j<2;j++){const u=(t-j*.08)/(life*1.1);if(u>0&&u<1)ring(g,x,y,5+v*.75*sai(u),2+v*.33*sai(u),AG[u<.3?4:3],.25+u*.65,seed+j,u<.35?2:1);}
  }
  // Sino visto de frente: perfil torneado, luz da esquerda. transp: 0 a 1; torto: quanto pende para o lado.
  const PERFIL=k=>k<.08?.2+k*2.2:k<.2?.37+(k-.08)*.9:k<.72?.48+(k-.2)*.22:.595+((k-.72)/.28)**2*.405;
  function sino(g,x,y,alto,C,{torto=0,vaza=0,t=0,seed=0,racha=0}={}){
    x=R(x);y=R(y);const L=alto*.46;
    for(let j=0;j<alto;j++){const k=j/(alto-1),w=Math.max(2,R(PERFIL(k)*L)),cx=x+R(torto*(k-.1)*alto*.34),Y=y-alto+j;
      const faixa=Math.abs(k-.24)<.025||Math.abs(k-.7)<.025||k>.95;
      for(let i=-w;i<=w;i++){const u=(i+w)/(2*w),beira=Math.abs(i)>w-1.5||j<1;if(vaza&&!beira&&!faixa&&((i+j+seed)&1||h(i*3+j*7)<vaza))continue;if(racha&&h(F(i/3)*5+F(j/3)*11+seed)<racha)continue;
        const c=beira?C[vaza?3:0]:faixa?C[u<.5?4:3]:C[u<.12?2:u<.3?4:u<.52?3:u<.8?2:1];dot(g,cx+i,Y,c);}}
    dot(g,x-3,y-alto-5,C[vaza?3:0],7,5);dot(g,x-1,y-alto-4,C[4],3,2);dot(g,x-1,y-alto-2,vaza?C[2]:INK,3,2);                                    // argola
    const bx=x+R(torto*alto*.5+Math.sin(t*16)*1.5);dot(g,bx-2,y-1,C[vaza?3:0],5,5);dot(g,bx-1,y,C[4],3,3);                                                  // badalo
  }

  /* ---------- Badalada ---------- */
  function badala(g,f,t,E,frente){
    const X=f.T,o=E.p(f.home),q=E.p(f.c),D=Math.hypot(q.x-o.x,(q.y-o.y)*2);
    X.toca.forEach((a,i)=>{const v=t-a,vel=D/(X.hit[i]-a),r=26+(vel)*v*(1-26/D),fim=D*1.75;if(v<0||r>fim)return;const k=r/fim;
      const quer=(x,y)=>(y>=q.y)===frente;for(let j=0;j<(i===2?3:2);j++){const rr=r-j*11;if(rr>18)mare(g,o,rr,(i===2?17:10)*(1-k*.8)*(1-j*.3),t,quer,i*5+j);}});
  }
  under.sineiro_badalada=(g,f,t,E)=>badala(g,f,t,E,false);
  over.sineiro_badalada=(g,f,t,E)=>{
    badala(g,f,t,E,true);const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,p={x:o.x+d*36,y:o.y-24};
    // O ar entra antes de cada toque; depois, o som sai do papo em arcos.
    if(t<X.toca[2])for(let i=0;i<18;i++){const k=(t*1.8+h(i))%1,a=(h(i*3)-.5)*2.2+(d<0?Math.PI:0),r=(1-k)*54,on=t<X.toca[0]-.05||t>X.incha&&t<X.toca[2]-.08;if(on)dot(g,p.x+d*4+Math.cos(a)*r,p.y-10+Math.sin(a)*r*.7,B[k<.5?2:4],k>.6?2:1);}
    X.toca.forEach((a,i)=>{for(let j=0;j<3;j++){const v=(t-a-j*.07)/.5;if(v>0&&v<1)onda(g,p.x,p.y,16+(i===2?92:62)*sai(v),12+(i===2?62:42)*sai(v),A,v,i*3+j,j?1:2);}});
    X.hit.forEach((a,i)=>{const v=t-a;if(v<0)return;estrela(g,q.x-d*3,q.y-18,v,B,i===2?1.7:1);sparks(g,q.x,q.y-12,v,{n:i===2?26:12,c:B,v:i===2?170:115,seed:i+3,up:i===2?110:70});jorro(g,q.x,q.y+2,v,{n:i===2?14:7,v:i===2?105:64,rise:i===2?26:14,life:.6,seed:i+5});});
  };

  /* ---------- Língua de Corda ---------- */
  const CORDA=['#241812','#6a4c2e','#a67e4c','#d8b478'];
  function corda(g,P,grossa=3){ // corda trançada que passa pelos pontos
    let q=0;for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)));for(let j=0;j<n;j++){const x=lerp(a,c,j/n),y=lerp(b,d,j/n);dot(g,x-grossa/2-1,y-grossa/2-1,CORDA[0],grossa+2,grossa+2);}}
    for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)));for(let j=0;j<n;j++,q++){const x=lerp(a,c,j/n),y=lerp(b,d,j/n);dot(g,x-grossa/2,y-grossa/2,CORDA[q%6<2?1:q%6<4?3:2],grossa,grossa);}}
  }
  over.sineiro_lingua=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,boca={x:o.x+d*33,y:o.y-30},alvo={x:q.x-d*15,y:q.y-17};if(t<X.solta-.03){if(t>.12){const k=t/X.solta;for(let i=0;i<12;i++){const u=(t*2+h(i))%1;dot(g,boca.x+(h(i*3)-.5)*30*(1-u),boca.y+(h(i*5)-.5)*24*(1-u),A[u<.5?2:4],u>.6&&k>.4?2:1);}}return;}
    const vai=sai(span(t,X.solta,X.volta-.04)),volta=smooth(span(t,X.larga,X.end-.24)),ate=vai*(1-volta),tenso=t>X.puxa&&t<X.larga?1:0,aberta=span(t,X.larga,X.larga+.3);
    if(ate>.02){const P=[];for(let i=0;i<=26;i++){const k=i/26*ate,ch=(1-tenso)*(Math.sin(k*9-t*15)*15*(1-k*.7)*(1-span(t,X.volta,X.puxa)*.7)-Math.sin(k*Math.PI)*16*(1-span(t,X.hit[0],X.puxa))),tr=tenso*Math.sin(t*90+i)*1.3*(1-span(t,X.hit[1],X.larga));P.push([lerp(boca.x,alvo.x,k),lerp(boca.y,alvo.y,k)+ch*.7+tr+Math.sin(k*Math.PI)*(1-tenso)*7]);}corda(g,P);
      if(t<X.volta){const [x,y]=P.at(-1);dot(g,x-4,y-4,CORDA[0],8,8);dot(g,x-3,y-3,CORDA[2],6,6);dot(g,x-3,y-3,CORDA[3],3,2);}}
    // As duas voltas em torno dela, uma metade por trás e a outra pela frente.
    const laco=span(t,X.volta-.06,X.hit[0]+.06);if(laco>0&&aberta<1)emVolta(g,E,q,(g,frente)=>{const aperta=1-.22*span(t,X.puxa,X.hit[1])+.8*sai(aberta);for(let v=0;v<2;v++){const y0=q.y-(v?21:12)+aberta*14*(v?1:.5),m=clamp(laco*2-v),P=[];for(let i=0;i<=30*m;i++){const a=(d<0?0:Math.PI)+i/30*TAU,s=Math.sin(a);if((s>=0)!==frente){if(P.length>1)corda(g,P);P.length=0;continue;}if(aberta>0&&h(i+v*31)<aberta*1.1){if(P.length>1)corda(g,P);P.length=0;continue;}P.push([q.x+Math.cos(a)*15*aperta,y0+s*5*aperta]);}if(P.length>1)corda(g,P);}});
    const a=t-X.hit[0];if(a>=0){estrela(g,q.x-d*10,q.y-17,a,A,1);sparks(g,q.x-d*8,q.y-17,a,{n:14,c:A,v:110,seed:4});}
    const b=t-X.hit[1];if(b>=0){estrela(g,q.x,q.y-17,b,A,1.5);sparks(g,q.x,q.y-17,b,{n:24,c:A,v:165,seed:6,up:70});for(let j=0;j<3;j++){const v=(b-j*.06)/.5;if(v>0&&v<1)onda(g,q.x,q.y-16,8+52*sai(v),6+36*sai(v),A,v,j,j?1:2);}jorro(g,q.x,q.y+2,b,{n:9,v:80,rise:14,life:.55,seed:9});}
  };

  /* ---------- Salto do Campanário ---------- */
  under.sineiro_mergulho=(g,f,t,E)=>{ // a sombra acha o lugar antes dele
    const X=f.T,s=E.p(f.stop),k=span(t,X.gone-.1,X.hit[0]);if(k>0&&t<X.hit[0]+.02){const w=lerp(10,44,k**1.4),hh=w*.42;g.fillStyle='rgba(6,12,14,.62)';for(let j=-hh;j<=hh;j++){const u=w*Math.sqrt(1-(j/hh)**2);g.fillRect(R(s.x-u),R(s.y+j),R(u*2),1);}for(let i=0;i<20;i++){const a=i/20*TAU+t*1.4;dot(g,s.x+Math.cos(a)*(w+4),s.y+Math.sin(a)*(hh+2),B[k>.7?3:2],k>.7?2:1,1);}}
    const v=t-X.hit[0],frente=false;if(v>0&&v<.9)for(let j=0;j<2;j++)mare(g,s,24+150*sai(v*.9)-j*13,20*(1-v/.9)*(1-j*.3),t,(x,y)=>(y>=s.y)===frente,j+2);
  };
  over.sineiro_mergulho=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop),q=E.p(f.c),d=q.x<s.x?-1:1;
    for(const [a,p]of[[X.up,o],[X.back,s],[X.home,o]]){const v=t-a;if(v>=0){jorro(g,p.x,p.y+2,v,{n:9,v:70,rise:14,life:.5,seed:a*9|0});sparks(g,p.x,p.y-4,v,{n:12,c:AG,v:90,up:80,seed:3});}}
    if(t>X.dive-.02&&t<X.hit[0])for(let i=0;i<14;i++)dot(g,s.x+(h(i)-.5)*70,s.y-40-h(i*3)*190+(t-X.dive)*200,B[i%3?3:4],1,12+h(i*7)*18); // o ar que ele empurra
    const v=t-X.hit[0];if(v>=0){
      if(v<.9)for(let j=0;j<3;j++)mare(g,s,24+150*sai(v*.9)-j*13,22*(1-v/.9)*(1-j*.25),t,(x,y)=>y>=s.y,j+2);
      // Coroa de água: jatos que abrem, sobem e caem em gotas.
      for(let i=0;i<26;i++){const a=i/26*TAU,al=34+30*h(i),k=v/(.55+.25*h(i*3));if(k>=1)continue;const z=Math.sin(k*Math.PI)*al,r=30+38*k;for(let j=0;j<z;j+=2){const u=j/Math.max(1,z);if(h(i+j)<k*.7*u)continue;dot(g,s.x+Math.cos(a)*(r+u*12)-1,s.y+Math.sin(a)*(r+u*12)*.45-j,AG[u>.85?5:u>.55?4:u>.25?3:2],u>.6?1:2,2);}}
      estrela(g,lerp(s.x,q.x,.6),q.y-10,v,B,1.7);jorro(g,s.x,s.y+2,v,{n:16,v:135,rise:24,life:.7,seed:7});sparks(g,s.x,s.y-10,v,{n:30,c:AG,v:190,up:130,seed:8});}
    const z=t-X.hit[1]+.06;if(z>=0){const p={x:s.x+d*36,y:s.y-22};for(let j=0;j<4;j++){const u=(z-j*.06)/.55;if(u>0&&u<1)onda(g,p.x,p.y,14+78*sai(u),10+52*sai(u),A,u,j,j?1:2);}}
    const y=t-X.hit[1];if(y>=0){estrela(g,q.x,q.y-18,y,A,1.6);sparks(g,q.x,q.y-18,y,{n:24,c:A,v:165,seed:12,up:70});}
  };

  /* ---------- Dobre Fúnebre ---------- */
  const N=4;
  function orbita(X,i,t){const a=.7+i*TAU/N+(t-X.desce)*2.5,ch=smooth(span(t,X.desce+i*.07,X.roda+i*.05));return{a,x:Math.cos(a)*lerp(74,43,ch),y:Math.sin(a)*lerp(74,43,ch)*.4,z:lerp(150,17,sai(ch)),some:Math.max(0,1-ch*5)};}
  over.sineiro_dobre=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),o=E.p(f.home),d=q.x<o.x?-1:1;
    const v0=t;for(let j=0;j<3;j++){const v=(v0-.02-j*.08)/.5;if(v>0&&v<1)onda(g,o.x+d*36,o.y-24,16+62*sai(v),12+42*sai(v),A,v,j,j?1:2);}
    // Os quatro sinos: cada um toca e depois se desfaz em névoa.
    if(t>X.desce&&t<X.cai+.3)emVolta(g,E,q,(g,frente)=>{const L=Array.from({length:N},(_,i)=>({i,...orbita(X,i,t)})).filter(p=>(p.y>=0)===frente).sort((a,b)=>a.y-b.y);
      for(const p of L){const at=X.hit[p.i]??X.some,v=t-at,racha=clamp((t-at-.12)/.6);if(p.some>=1||racha>=1)continue;const x=q.x+p.x,y=q.y-p.z+p.y,bal=Math.sin(t*7+p.i*2)*.35+(v>-.16&&v<.4?Math.sin((v+.16)*24)*.7:0);
        g.globalAlpha=(1-p.some)*(frente?1:.82);for(let j=1;j<4;j++){const u=orbita(X,p.i,t-j*.045);dot(g,q.x+u.x-3+j,q.y-u.z+u.y-10,B[2],6-j,8-j);}dot(g,x-5,q.y+p.y+1,'rgba(6,12,14,.45)',10,4);dot(g,x-8,q.y+p.y+2,'rgba(6,12,14,.45)',16,2);sino(g,x,y,25,B,{torto:bal,t,seed:p.i,racha});g.globalAlpha=1;
        if(racha>0)for(let j=0;j<10;j++)dot(g,x+(h(j+p.i)-.5)*22,y-4-22*h(j*3)-racha*18,B[racha<.4?4:3],j%3?1:2);}});
    X.hit.slice(0,3).forEach((at,i)=>{const p=orbita(X,i,at),v=t-at;if(v<-.02)return;for(let j=0;j<2;j++){const u=(v-j*.07)/.42;if(u>0&&u<1)onda(g,q.x+p.x,q.y-p.z+p.y-12,8+40*sai(u),6+28*sai(u),B,u,i+j,j?1:2);}if(v>=0){estrela(g,q.x+p.x*.2,q.y-18,v,B,1+i*.15);sparks(g,q.x+p.x*.3,q.y-18,v,{n:13,c:B,v:125,seed:i+3});}});
    // O grande: desce de boca aberta, fecha a Aurora lá dentro e toca.
    const k=span(t,X.some,X.cai),c=span(t,X.cai,X.hit[3]),v=t-X.hit[3],ALTO=78;if(k<=0||v>.95)return;
    const y=q.y+9-(v<0?lerp(178,132,sai(k))*(1-c*c)-(v>=0?0:0):0),racha=v>0?clamp((v-.14)/.72):0,treme=v>0?Math.sin(v*95)*2.4*(1-clamp(v*2.4)):0;
    if(v<0){const w=lerp(14,37,k);g.globalAlpha=.5*k;for(let j=-w*.4;j<=w*.4;j++){const u=w*Math.sqrt(1-(j/(w*.4))**2);dot(g,q.x-u,q.y+3+j,'#060c0e',R(u*2),1);}g.globalAlpha=1;for(let i=0;i<34;i++){const u=(t*1.5+h(i))%1,a=h(i*3)*TAU,r=(1-u)*62;dot(g,q.x+Math.cos(a)*r,y-ALTO*.5+Math.sin(a)*r*.7,B[u<.5?2:4],u>.6?2:1);}}
    emVolta(g,E,q,(g,frente)=>{const w=36;if(!frente){for(let i=0;i<44;i++){const a=Math.PI+i/43*Math.PI;dot(g,q.x+treme+Math.cos(a)*w-1,y+Math.sin(a)*7-4,B[3],3,2);}return;}
      g.globalAlpha=clamp(k*3);sino(g,q.x+treme,y,ALTO,B,{vaza:v>=0?.55:.32,t,seed:R(t*10)%2,racha:racha*.95,torto:0});for(let i=0;i<54;i++){const a=i/53*Math.PI;if(h(i)>=racha)dot(g,q.x+treme+Math.cos(a)*w-1,y+Math.sin(a)*7-4,B[4],3,2);}g.globalAlpha=1;});
    if(v>=0){estrela(g,q.x,q.y-20,v,B,2.1);for(let j=0;j<4;j++){const u=(v-j*.07)/.7;if(u>0&&u<1)onda(g,q.x,q.y-24,26+104*sai(u),18+66*sai(u),j%2?A:B,u,j,j?1:2);}sparks(g,q.x,q.y-26,v,{n:36,c:B,v:200,up:90,seed:8,life:.9});jorro(g,q.x,q.y+3,v,{n:16,v:125,rise:20,life:.7,seed:4});
      for(let i=0;i<60;i++){const u=(v-.12-h(i)*.35)/.55;if(u<0||u>=1)continue;const yy=h(i*3),x=(h(i*5)-.5)*2*PERFIL(yy)*ALTO*.46;dot(g,q.x+x*(1+.3*u),y-ALTO*(1-yy)-24*u,B[u<.3?5:u<.6?4:3],u<.5&&i%3===0?2:1);}}
  };
  under.sineiro_dobre=(g,f,t,E)=>{const q=E.p(f.c),v=t-f.T.hit[3];if(v>0&&v<.8)for(let j=0;j<2;j++)mare(g,q,30+130*sai(v)-j*12,15*(1-v/.8),t,(x,y)=>y<q.y,j);};

  /* ---------- Hora Cheia ---------- */
  // Mostrador de água em volta da Aurora: doze jatos rentes ao chão; a cada batida o ponteiro cai sobre ela.
  over.sineiro_hora=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),o=E.p(f.home),d=q.x<o.x?-1:1,n=X.hit.length,abre=smooth(span(t,X.abre,X.toca-.06)),fecha=span(t,X.hit[n-1]+.1,X.hit[n-1]+.75),rx=56,ry=24;
    const bate=X.hit.filter(a=>t>=a).length,ult=bate?t-X.hit[bate-1]:9;
    if(abre>0&&fecha<1)emVolta(g,E,q,(g,frente)=>{
      for(let i=0;i<72;i++){const a=i/72*TAU,s=Math.sin(a);if((s>=0)!==frente||h(i)>abre||h(i*3)<fecha)continue;dot(g,q.x+Math.cos(a)*rx,q.y+2+s*ry,B[(i+R(t*9))%5?2:4],2,1);}
      for(let i=0;i<12;i++){const a=-Math.PI/2+i/12*TAU,s=Math.sin(a);if((s>=0)!==frente&&Math.abs(s)>.02||i/12>abre||h(i*7)<fecha)continue;const aceso=i<bate,ag=i===bate-1?clamp(1-ult*2):0,H=(aceso?13:5)+16*ag+2*Math.sin(t*9+i*2),x=q.x+Math.cos(a)*rx,y=q.y+2+s*ry;
        for(let j=0;j<H;j++)dot(g,x-(j<H*.4?2:1)+Math.sin(j*.5-t*12+i)*.8,y-j,(aceso?A:B)[j>H-3?5:j>H*.5?4:3],j<H*.4?4:2,1);dot(g,x-3,y,(aceso?A:B)[2],6,1);if(aceso)root.AuroraLumen?.glow(g,x,y-8,13,'#ffc860',.22);}
      // Ponteiro: corre pelo chão entre uma batida e outra e aponta a próxima.
      const prox=Math.min(bate,n-1),u=bate<n?smooth(span(t,(bate?X.hit[bate-1]:X.toca-.1)+.06,X.hit[prox]-.05)):1,a=-Math.PI/2+(Math.max(0,prox-1)+(prox?u:u*0))/12*TAU;
      if(abre>.7)for(let r=.2;r<.9;r+=.025){const s=Math.sin(a);if((s>=0)!==frente)continue;if(h(r*99)<fecha)continue;dot(g,q.x+Math.cos(a)*rx*r-1,q.y+2+s*ry*r-1,A[r>.78?5:4],r<.7?3:2,2);}
    });
    // O papo toca, o som atravessa a praça e o sino de luz bate em cima dela.
    X.hit.forEach((a,i)=>{const v=t-a+.2,p={x:o.x+d*38,y:o.y-24},fim=i===n-1;for(let j=0;j<3;j++){const u=(v-j*.06)/.46;if(u>0&&u<1)onda(g,p.x,p.y,16+(fim?84:58)*sai(u),12+(fim?58:40)*sai(u),A,u,i+j,j?1:2);}
      for(let j=0;j<5;j++){const u=(v-j*.03)/.2;if(u>0&&u<1){const x=lerp(p.x,q.x,u),y=lerp(p.y,q.y-20,u)-Math.sin(u*Math.PI)*16,r=7-j;for(let m=-r;m<=r;m++)dot(g,x+d*(-Math.abs(m)*.5),y+m*1.7,A[j?3:5],2,2);}}
      const z=t-a;if(z<0)return;estrela(g,q.x,q.y-18,z,A,fim?1.9:1.15);sparks(g,q.x,q.y-18,z,{n:fim?30:13,c:A,v:fim?185:120,seed:i*3+2,up:60});for(let j=0;j<(fim?3:1);j++){const u=(z-j*.07)/.5;if(u>0&&u<1)onda(g,q.x,q.y+2,12+(fim?84:44)*sai(u),5+(fim?36:19)*sai(u),j?B:A,u,i+j,2);}if(fim)jorro(g,q.x,q.y+3,z,{n:12,v:105,rise:18,life:.65,seed:8});});
  };

  /* ---------- Cincerro ---------- */
  const lado=(o,q)=>q.x<o.x?-1:1;
  over.repique=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=lado(o,q),de={x:o.x+d*6,y:o.y-20},pe={x:q.x-d*3,y:q.y-18};
    X.toca.forEach((a,i)=>{const v=t-a,vai=X.hit[i]-a,big=i===2?1.45:1;for(let j=0;j<2;j++){const u=(v-j*.06)/.34;if(u>0&&u<1)onda(g,de.x,de.y,6+24*sai(u)*big,5+18*sai(u)*big,A,u,i+j,1);}
      // Três crescentes de som, um atrás do outro, que abrem no caminho e tremem no ar.
      for(let j=0;j<3;j++){const u=(v-j*.035)/vai;if(u<=.04||u>=1)continue;const x=lerp(de.x,pe.x,u),y=lerp(de.y,pe.y,u)-Math.sin(u*Math.PI)*(9+7*i)+Math.sin(t*30+i)*1.2,r=(3+7*u-j*1.4)*big;if(r<1.5)continue;for(let m=-r;m<=r;m++){const c=1-(m/r)**2;dot(g,x+d*c*r*.55,y+m*1.35,A[j===0?(c>.55?5:4):j===1?3:2],j?2:c>.5?3:2,2);}}
      const z=t-X.hit[i];if(z>=0){estrela(g,pe.x,pe.y,z,A,.8*big);sparks(g,pe.x,pe.y,z,{n:i===2?17:9,c:A,v:100*big,seed:i+6,up:46});if(i===2)ring(g,q.x,q.y+2,8+40*sai(z*2.4),3+16*sai(z*2.4),A[z<.12?5:3],.2+z*1.7,3,z<.12?2:1);}});
  };
  over.emborca=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),v=t-X.arma;if(v>=0)jorro(g,o.x,o.y+1,v,{n:6,v:46,rise:9,life:.42,seed:3});
    const c={x:q.x,y:q.y-f.topo-6},a=t-X.hit[0];if(a>=0){estrela(g,c.x,c.y,a,A,1.3);sparks(g,c.x,c.y,a,{n:18,c:A,v:140,seed:4,up:60});for(let j=0;j<2;j++){const u=(a-j*.07)/.45;if(u>0&&u<1)onda(g,c.x,c.y-14,16+34*sai(u),12+24*sai(u),A,u,j,j?1:2);}jorro(g,q.x,q.y+2,a,{n:7,v:58,rise:9,life:.45,seed:5});}
    const b=t-X.hit[1]+.04;for(let j=0;j<4;j++){const u=(b-j*.055)/.5;if(u>0&&u<1)onda(g,c.x,c.y-14,14+48*sai(u),10+34*sai(u),j%2?B:A,u,j+5,j?1:2);}if(b>=.04){estrela(g,c.x,c.y-2,b-.04,A,1.1);sparks(g,c.x,c.y,b-.04,{n:15,c:A,v:130,seed:9,up:50});}
    const z=t-X.home;if(z>=0)jorro(g,o.x,o.y+1,z,{n:6,v:50,rise:9,life:.42,seed:8});
  };
  root.AuroraSineiro={sino,onda,B,A};
})(window);

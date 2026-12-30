/* Arte do Caracol-Vitral (0.54): o corpo (assets/caracol.png, pintado por tools/battle-frames/caracol.py) e as cenas dos
 * golpes dele, com as peças de vinho e vitral de golpes.py (assets/golpes-vinho.png). Dormindo, é uma casca fechada no
 * pátio: a luz de dentro respira devagar e joga as cores do vitral no chão. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {put,once,burst,sparks,debris,estrela,fita,tuft,over,under}=S.kit,R=Math.round,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,span=(t,a,b)=>clamp((t-a)/(b-a));
  const V=S.tones('wine'),GEMA=[['#7c264a','#b8455e','#f8b8a0'],['#8e4a2a','#e0a03c','#ffe08a'],['#582a70','#8c50a4','#d4a8f0']],CACO=['rubi','ambar','lilas'];

  /* ---------- Corpo ---------- */
  const W=130,H=105,COLS=12,AX=74,AY=90,CLIPS={sleep:[0,8],wake:[8,12],idle:[20,10],fury:[30,8],walk:[38,8],tuck:[46,5],roll:[51,12],unroll:[63,6],rear:[69,4],spit:[73,3],back:[76,4],cast:[80,5],casting:[85,8],release:[93,6],shut:[99,6],open:[105,6],stagger:[111,6],hurt:[117,1],dying:[118,8]};
  Art.register('caracol',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/caracol.png?v=0.64.1',head:[2,-86],face:[20,32]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,Math.floor(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:Math.floor(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.1);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',2.6);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&!['cast','release','shut'].includes(st))return CLIPS.hurt[0];
    if(st==='shut')return loop('shut',5);
    if(st==='cast')return t<.6?at('cast',t/.6):loop('casting',8);
    if(st==='casting')return loop('casting',8);
    if(st==='stagger')return loop('stagger',8);
    if(st==='walk')return loop('walk',9);
    return f?.fury?loop('fury',9):loop('idle',7);
  }
  let trail=[];
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),lift=e.lift||0,L=Art.build('caracol'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,death=e.dying>=0?clamp((e.dying-.5)/.95):0;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir),m=e.state==='shut'?2:5;dx=R(d.x*m*f.recoil/.18);dy=R(d.y*m*.6*f.recoil/.18);}
    if(e.state==='sleep'){ // as cores da casca no chão, girando devagar
      g.globalAlpha=.24+.07*Math.sin(time*1.6);put(g,'wine','roda',9+(reduced?0:Math.floor(time*1.5)%12),q.x+2,q.y+2);g.globalAlpha=1;
      root.AuroraLumen?.glow(g,q.x+2,q.y-34,52,'#f0a070',.2+.06*Math.sin(time*1.6));
    }
    Art.shadow(g,R(q.x-2),R(q.y-2),R((34-lift*.14)*(1-death)));
    if(!L.ready)return;
    const n=pick(e,f,time,reduced),sx=n%COLS*W,sy=Math.floor(n/COLS)*H,flash=w.time-(e.hitAt??-9)<.07,x=R(q.x+dx),y=R(q.y+dy-lift);
    const paint=(img,fr,px,py)=>{const s=fr%COLS*W,r=Math.floor(fr/COLS)*H;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,s,r,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,s,r,W,H,px-AX,py-AY,W,H);};
    const fast=e.state==='cena'&&e.clip[0]==='roll'&&!reduced;
    if(fast&&w.battle){const last=trail.at(-1);if(!last||time-last.at>.026)trail.push({at:time,n,px:x,py:y});}
    trail=trail.filter(r=>time-r.at<.15&&time>=r.at);
    if(fast)for(const r of trail){const d=Math.hypot(r.px-x,r.py-y);if(d<6||d>160)continue;g.globalAlpha=.26*(1-(time-r.at)/.15);paint(L.white,r.n,r.px,r.py);}
    g.globalAlpha=1;
    if(death>0){ // a casca se desfaz em cacos, de cima para baixo
      const cut=R(H*death);g.save();g.globalAlpha=1-death*.6;g.drawImage(L.sheet,sx,sy+cut,W,H-cut,x-AX,y-AY+cut,W,H-cut);g.restore();
      for(let i=0;i<30;i++){const b=h(i)*.7,v=death-b;if(v<0||v>.5)continue;put(g,'wine',CACO[i%3],(R(time*11+i*3)%12+12)%12,x-40+h(i*3)*84+Math.sin(time*3+i)*6,y-AY+H*b*.9+90*v*v-16*v);}
      return;
    }
    const aceso=['casting','cast','shut'].includes(e.state)||e.state==='cena'&&['casting','release','shut','roll','open'].includes(e.clip[0]);
    if(aceso)root.AuroraLumen?.glow(g,x+(flip?-11:11),y-34,54,'#f0a060',.26+.07*Math.sin(time*5));
    const cacos=frente=>{if(reduced||!['cast','casting'].includes(e.state))return;const grow=e.state==='cast'?clamp((e.t||0)/.7):1;
      for(let i=0;i<9;i++){const a=time*1.5+i/9*TAU;if((Math.sin(a)>=0)!==frente)continue;const px=x+8+Math.cos(a)*56*grow,py=y-36+Math.sin(a)*15*grow+Math.sin(a*2+i)*4;put(g,'wine',CACO[i%3],((R(time*9+i*4)%12)+12)%12,px,py);dot(g,px-Math.cos(a+1.57)*-9,py-Math.sin(a+1.57)*-4,GEMA[i%3][1],2,1);}};
    cacos(false); // os cacos da conjuração dão a volta por trás da casca
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced)return;
    if(e.state==='sleep'){for(let i=0;i<9;i++){const k=(time*.22+h(i))%1;g.globalAlpha=Math.sin(k*Math.PI)*.8;dot(g,x-24+h(i*3)*52+Math.sin(time+i)*4,y-10-k*66,GEMA[i%3][2],i%4?1:2);}g.globalAlpha=1;return;}
    // Em fúria, fagulhas de vidro sobem da casca; fechado, a luz é puxada para dentro.
    if(f?.fury)for(let i=0;i<12;i++){const k=(time*.8+h(i))%1;dot(g,x-20+h(i*3)*62+Math.sin(time*4+i)*4,y-10-k*76,GEMA[i%2][k<.4?2:k<.7?1:0],i%4?1:2);}
    if(e.state==='shut'||e.state==='cena'&&e.clip[0]==='shut')for(let i=0;i<24;i++){const k=(time*.8+h(i))%1,a=h(i*3)*TAU-k*2.4,r=(1-k)*60;dot(g,x+4+Math.cos(a)*r,y-32+Math.sin(a)*r*.62,GEMA[i%3][k<.5?1:2],k>.6?2:1);}
    cacos(true);
  }
  function light(at,e,b,time){
    const f=b?.boss,hot=['cast','casting','shut'].includes(e.state)||e.state==='cena';
    if(e.state==='sleep')return at(e,0,30,112+6*Math.sin(time*1.6),[206,120,104]);
    at(e,8,34,hot?146+Math.sin(time*7)*4:112,f?.fury?[232,96,70]:[222,142,96]);
  }

  /* ---------- Cenas ---------- */
  const seta=(g,name,ang,x,y)=>put(g,'wine',name,((R(ang/TAU*16)%16)+16)%16,x,y);
  const cacos=(g,x,y,t,o)=>CACO.forEach((c,i)=>debris(g,'wine',c,x,y,t,{...o,n:Math.ceil((o.n||9)/3),seed:(o.seed||1)+i*7}));
  over.caracol_rolagem=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop),n=E.p(f.near),q=E.p(f.c),d=s.x<o.x?-1:1;
    // Gira no lugar: poeira e fagulhas jogadas para trás, cada vez mais longe.
    if(t>X.tuck&&t<X.go+.3)for(let i=0;i<30;i++){const born=X.tuck+h(i)*(X.go-X.tuck),v=t-born;if(v<0||v>.42)continue;const k=v/.42,p=span(born,X.tuck,X.go);
      if(i%3)tuft(g,'earth',o.x-d*(12+(26+50*p)*sai(k)),o.y-2-h(i*3)*14*k,k,i);else dot(g,o.x-d*(12+80*p*k),o.y-3-60*p*k*h(i*5)+70*k*k,GEMA[1][k<.5?2:1],2);}
    // Risco no chão por onde passou, na ida e na volta.
    const risco=(a,b,t0,t1,fade)=>{for(let i=0;i<26;i++){const k=i/25,at=lerp(t0,t1,k),v=t-at;if(v<0||v>fade)continue;tuft(g,'earth',lerp(a.x,b.x,k)+(h(i)-.5)*10,lerp(a.y,b.y,k)-3,v/fade,i+9);if(i%2)dot(g,lerp(a.x,b.x,k)-d*v*30,lerp(a.y,b.y,k)-6-h(i*3)*20*(1-v/fade),GEMA[i%3][2],2,1);}};
    risco(o,s,X.go+.06,X.hit[0],.5);risco(n,o,X.back,X.home,.4);
    const v=t-X.hit[0];if(v>=0){estrela(g,q.x-d*4,q.y-18,v,V,1.3);sparks(g,q.x,q.y-18,v,{n:22,c:['#8e4a2a','#e0a03c','#ffe08a','#ffffff'],v:170,seed:3});cacos(g,q.x,q.y-20,v,{n:12,v:130,up:130,floor:20,seed:4});}
    if(t>X.hit[0]&&t<X.hit[1])for(let i=0;i<12;i++){const k=span(t,X.hit[0]+(X.hit[1]-X.hit[0])*.55,X.hit[1]);if(k<=0)break;dot(g,n.x-26+h(i)*52,n.y-16-96*(1-k*k)-50*h(i*3),GEMA[i%3][2],1,26+R(34*h(i*7)*k));}
    const u=t-X.hit[1];if(u<0)return;
    estrela(g,q.x,q.y-10,u,V,1.9);ring(g,q.x,q.y+2,14+98*sai(u*2),5+36*sai(u*2),V[u<.14?5:3],.2+u*1.5,2,u<.16?3:1);ring(g,q.x,q.y+2,8+66*sai((u-.08)*2),3+24*sai((u-.08)*2),GEMA[1][1],.3+u*1.6,5,2);
    burst(g,'earth',q.x,q.y+3,u,{n:16,v:120,flat:.4,rise:14,life:.75,seed:6});debris(g,'earth','pedra',q.x,q.y,u,{n:14,v:140,up:190,seed:5,floor:24});cacos(g,q.x,q.y-12,u,{n:21,v:180,up:200,floor:24,seed:9});
  };
  under.caracol_rolagem=(g,f,t,E)=>{
    const X=f.T,n=E.p(f.near);if(t<X.hit[0]||t>X.hit[1]+1)return;
    if(t<X.hit[1]){const k=smooth(span(t,X.hit[0],X.hit[1])),w=10+30*k;for(let j=-12;j<=12;j++){const hh=4+10*k;if(Math.abs(j)>hh)continue;const s=R(w*Math.sqrt(1-(j/(hh+.5))**2));for(let i=-s;i<=s;i++)if((R(n.x)+i+R(n.y+j)&1)||k>.6&&Math.abs(i)<s*.7)dot(g,n.x+i,n.y+j,'rgba(12,4,14,.6)');}return;}
    once(g,'earth','fissura',n.x,n.y,t-X.hit[1],9);
  };
  over.caracol_mosto=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,boca={x:o.x+d*56,y:o.y-30};
    if(t<X.rel[0]-.06)for(let i=0;i<18;i++){const k=(t*2.2+h(i))%1,a=h(i*3)*TAU,r=(1-k)*30;if(t>.1)dot(g,o.x+d*26+Math.cos(a)*r,o.y-52+Math.sin(a)*r*.8,V[k<.5?1:3],k>.6?2:1);}
    X.rel.forEach((rel,i)=>{
      const hit=X.hit[i],b={x:q.x+[-7,8,0][i],y:q.y-16+[3,-3,0][i]},at=k=>({x:lerp(boca.x,b.x,k),y:lerp(boca.y,b.y,k)-Math.sin(k*Math.PI)*(38+i*7)}),k=(t-rel)/(hit-rel);
      if(t>=rel&&t<rel+.22)for(let j=0;j<7;j++)tuft(g,'wine',boca.x+d*(j*3+36*(t-rel)),boca.y+(h(j+i)-.5)*12,(t-rel)/.22,j+i*7);
      if(k>=0&&k<1){const pts=[];for(let j=8;j>=0;j--){const z=at(Math.max(0,k-j*.045));pts.push([z.x,z.y]);}fita(g,pts,7,[V[0],V[1],V[2]]);const z=at(k),z2=at(k+.04);seta(g,'gota',Math.atan2(z2.y-z.y,z2.x-z.x),z.x,z.y);for(let j=0;j<4;j++){const p=at(Math.max(0,k-.1-j*.07));dot(g,p.x+(h(j+i)-.5)*7,p.y+5+j*2,V[j%2+1],2);}}
      const v=t-hit;if(v>=0){once(g,'wine','coroa',b.x,b.y+16,v,17);estrela(g,b.x,b.y,v,V,.8);sparks(g,b.x,b.y,v,{n:16,c:V,v:120,seed:i+2,up:60});burst(g,'wine',b.x,b.y+10,v,{n:8,v:60,flat:.45,rise:8,life:.5,seed:i+5});}
    });
  };
  under.caracol_mosto=(g,f,t,E)=>{ // poças que se abrem e secam
    const q=E.p(f.c);f.T.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;const r=(16+i*4)*sai(v*4)*(1-smooth((v-.5)/.5)),cx=q.x+[-12,13,1][i],cy=q.y+[3,0,5][i];for(let j=-R(r*.45);j<=R(r*.45);j++){const s=R(r*Math.sqrt(Math.max(0,1-(j/(r*.45+.5))**2))+Math.sin(j*1.7+i)*2);if(s<1)continue;dot(g,cx-s,cy+j,V[0],s*2,1);if(s>4)dot(g,cx-s+2,cy+j,V[1],s*2-4,1);}if(r>6)dot(g,cx-r*.4,cy-r*.16,V[3],5,1);});
  };
  // Feixe de cor: sai da casca como uma lâmina e se abre até o chão; por dentro correm riscos claros.
  function feixe(g,a,b,k,larg,cor,t,seed){
    const n=Math.max(1,R(Math.abs(b.x-a.x))),d=Math.sign(b.x-a.x)||1;
    for(let i=0;i<n;i++){const u=i/n;if(u>k)break;const y=lerp(a.y,b.y,u),w=lerp(2,larg,u**.8)*(u>k-.06?.6:1),x=a.x+i*d;
      g.globalAlpha=.2;dot(g,x,y-w-2,cor[0],1,R(w*2)+4);g.globalAlpha=.34;dot(g,x,y-w,cor[1],1,R(w*2));g.globalAlpha=.4;dot(g,x,y-w*.45,cor[2],1,Math.max(1,R(w*.9)));
      for(let s=0;s<3;s++)if(((i*.9+t*260*(1+s*.3)+seed*31+s*47)%61)<18){g.globalAlpha=.75;dot(g,x,y+(s-1)*w*.55,'#fff4e4',1,1);}}
    g.globalAlpha=1;
  }
  under.caracol_vitral=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),o=E.p(f.home);
    if(t<X.beam[0]+.2){g.globalAlpha=.5*smooth(t/.5)*(1-span(t,X.beam[0],X.beam[0]+.2));put(g,'wine','roda',9+Math.floor(t*14)%12,o.x+4,o.y+2);g.globalAlpha=1;}
    X.beam.forEach((b,i)=>{const v=t-X.hit[i];if(v<0||v>.5)return;const r=34*sai(v*4),a=1-v/.5;for(let j=-R(r*.42);j<=R(r*.42);j++){const s=R(r*Math.sqrt(Math.max(0,1-(j/(r*.42+.5))**2)));g.globalAlpha=.42*a;dot(g,q.x-s,q.y+2+j,GEMA[i][1],s*2,1);if(s>7){g.globalAlpha=.5*a;dot(g,q.x-s*.5,q.y+2+j,GEMA[i][2],s,1);}}});g.globalAlpha=1;
    // A espiral nasce sob a Aurora, gira cada vez mais depressa e fecha.
    const u=t-X.roda;if(u<0)return;const w=t-X.hit[3];
    if(w<0){const n=u<.5?Math.min(8,Math.floor(u/.5*9)):9+Math.floor((u-.5)**2*34)%12;g.globalAlpha=.62+.36*span(t,X.roda,X.hit[3]);put(g,'wine','roda',n,q.x,q.y+3);g.globalAlpha=1;}
    else once(g,'wine','rodaFim',q.x,q.y+3,w,13);
  };
  over.caracol_vitral=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,a={x:o.x-d*11,y:o.y-37};
    if(t<X.beam[0])for(let i=0;i<34;i++){const k=(t*1.7+h(i))%1,an=h(i*3)*TAU+k*2,r=(1-k)*78;dot(g,a.x+Math.cos(an)*r,a.y+Math.sin(an)*r*.7,GEMA[i%3][k<.5?1:2],k>.6?2:1);}
    X.beam.forEach((at,i)=>{const v=t-at;if(v<0||v>.42)return;const k=sai(v/.12),fim=1-span(v,.2,.42),b={x:q.x+[-8,9,0][i],y:q.y-12+[-4,2,0][i]};feixe(g,{x:a.x,y:a.y+[-12,10,0][i]},b,k,15*fim+1,GEMA[i],t,i);if(v<.14)estrela(g,a.x,a.y+[-12,10,0][i],v,[...GEMA[i],'#ffffff','#ffffff','#ffffff'],1);});
    X.hit.slice(0,3).forEach((hit,i)=>{const v=t-hit;if(v<0)return;const c=[GEMA[i][0],GEMA[i][1],GEMA[i][2],'#ffffff'];sparks(g,q.x,q.y-16,v,{n:20,c,v:140,seed:i+3,up:70});debris(g,'wine',CACO[i],q.x,q.y-16,v,{n:9,v:120,up:140,seed:i+8,floor:20});estrela(g,q.x,q.y-16,v,[...c,'#ffffff','#ffffff'],1);});
    // Paredes de luz sobem das bordas da espiral e se fecham antes do estouro.
    const u=t-X.roda,w=t-X.hit[3];
    if(u>.3&&w<0)Fx.volta(g,E.hero,q.x,q.y,(g,frente)=>{const k=smooth(span(t,X.roda+.3,X.hit[3])),r=84*(1-k*.62);for(let i=0;i<30;i++){const an=i/30*TAU+t*2.4;if((Math.sin(an)>=0)!==frente)continue;const x=q.x+Math.cos(an)*r,y=q.y+3+Math.sin(an)*r*.42,alto=(14+58*k)*(.5+.5*h(i,3));g.globalAlpha=.34+.4*k;dot(g,x-1,y-alto,GEMA[i%3][1],3,alto);g.globalAlpha=.8;dot(g,x,y-alto,GEMA[i%3][2],1,alto);dot(g,x-1,y-alto-2,'#ffffff',2,2);}g.globalAlpha=1;});
    if(w>=0){
      if(w<.34)for(let j=0;j<120;j+=1){const s=R((30-22*w/.34)*(1-j/150)*(1+.1*Math.sin(j*.4+t*30)));g.globalAlpha=(1-w/.34)*.55*(1-j/150);dot(g,q.x-s,q.y+4-j,GEMA[(j/9|0)%3][1],s*2,1);g.globalAlpha=(1-w/.34)*.9*(1-j/150);dot(g,q.x-s*.45,q.y+4-j,'#fff4e4',R(s*.9),1);}g.globalAlpha=1;
      estrela(g,q.x,q.y-24,w,V,2.4);for(const [i,z]of[[0,0],[1,.07],[2,.14]])ring(g,q.x,q.y+3,12+128*sai((w-z)*1.6),5+48*sai((w-z)*1.6),GEMA[i][2],.12+w*1.2,i+2,w<.2?3:1);
      cacos(g,q.x,q.y-26,w,{n:36,v:220,up:230,floor:36,seed:3,life:1.2});sparks(g,q.x,q.y-26,w,{n:40,c:V,v:230,life:.9,up:80});burst(g,'wine',q.x,q.y,w,{n:16,v:120,flat:.42,rise:18,life:.7,seed:21});
    }
  };
  over.caracol_casca=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),c={x:o.x+2,y:o.y-34},N=24;
    // Anel de cacos: abre com o giro da casca e sai em duas rajadas.
    Fx.volta(g,E.boss,o.x,o.y,(g,frente)=>{for(let i=0;i<N;i++){
      const wave=i%2,hit=X.hit[wave]+(i>>1)*.008,rel=hit-.22,a=i/N*TAU+t*(3+7*span(t,0,X.hit[0])),r=20+58*sai((t-.06)/.4);if(t<.06)continue;
      const P={x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r*.46},alvo={x:q.x+(h(i)-.5)*22,y:q.y-18+(h(i*3)-.5)*24};
      if((t<rel?Math.sin(a)>=0:true)!==frente)continue;
      if(t<rel){put(g,'wine',CACO[i%3],((R(t*30+i*3)%12)+12)%12,P.x,P.y);for(let j=1;j<4;j++){const b=a-j*.09;dot(g,c.x+Math.cos(b)*r,c.y+Math.sin(b)*r*.46,GEMA[i%3][j<2?2:1],1);}continue;}
      const A=i/N*TAU+rel*(3+7*span(rel,0,X.hit[0])),S0={x:c.x+Math.cos(A)*78,y:c.y+Math.sin(A)*36},k=(t-rel)/(hit-rel);
      if(k<1){const at=z=>({x:lerp(S0.x,alvo.x,z),y:lerp(S0.y,alvo.y,z)}),pts=[];for(let j=6;j>=0;j--){const z=at(Math.max(0,k-j*.07));pts.push([z.x,z.y]);}fita(g,pts,4,GEMA[i%3]);const z=at(k);put(g,'wine',CACO[i%3],((R(t*40+i)%12)+12)%12,z.x,z.y);}
    }});
    if(t<X.open)for(let i=0;i<4;i++){const r=(t*70+i*22)%88;Fx.volta(g,E.boss,o.x,o.y,(k,frente)=>Fx.meia(k,c.y+16,frente,()=>ring(k,c.x,c.y+16,16+r,6+r*.42,GEMA[i%3][1],.35+r/130,i+R(t*18))));}
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;estrela(g,q.x,q.y-18,v,V,1.1+i*.7);once(g,'wine','corte',q.x+6,q.y-20,v-.02,19,{from:i*8,n:8,flip:!i});cacos(g,q.x,q.y-18,v,{n:12+i*12,v:150+i*50,up:150,floor:22,seed:i+4});sparks(g,q.x,q.y-18,v,{n:18+i*14,c:V,v:160,seed:i+6});});
  };
})(window);

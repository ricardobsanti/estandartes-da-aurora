/* Arte da Serpente-Fornalha (0.58): o corpo (assets/fornalha.png, pintado por tools/battle-frames/fornalha.py) e as cenas dos golpes dela.
 * Dormindo, é uma tora queimada: só a fumaça e uma brasa que respira entre as escamas a denunciam. O que dá a volta na
 * Aurora passa por trás do corpo dela e volta pela frente (Fx.volta). */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {put,once,burst,sparks,estrela,fita,tuft,lingua,over,under}=S.kit,R=Math.round,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,span=(t,a,b)=>clamp((t-a)/(b-a));
  const F=['#2a0c12','#7c1c1c','#d2461c','#ff9a34','#ffe08a','#ffffff'],LUZ=['#4a3414','#9a6a20','#e8b040','#ffe08a','#fff6d0','#ffffff'],INK='#120c10';

  /* ---------- Corpo ---------- */
  const W=168,H=171,COLS=12,AX=82,AY=138,CLIPS={sleep:[0,8],wake:[8,12],idle:[20,12],fury:[32,10],sink:[42,6],raise:[48,5],strike:[53,7],tail:[60,10],open:[70,5],gaze:[75,8],cast:[83,5],casting:[88,8],release:[96,8],inhale:[104,5],maw:[109,8],gulp:[117,9],stagger:[126,8],hurt:[134,1],dying:[135,10]};
  Art.register('fornalha',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/fornalha.png?v=0.63.0',head:[-14,-62],face:[49,64]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,Math.floor(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:Math.floor(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.05);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',3);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&st!=='cast')return CLIPS.hurt[0];
    if(st==='maw')return loop('maw',9);
    if(st==='cast')return t<.6?at('cast',t/.6):loop('casting',9);
    if(st==='casting'||st==='release')return loop('casting',9);
    if(st==='stagger')return loop('stagger',8);
    return f?.fury?loop('fury',10):loop('idle',8);
  }
  // Fumaça em pontos: sobe torta, abre e rareia.
  function fumo(g,x,y,time,n,alto,seed=0){for(let i=0;i<n;i++){const k=(time*(.22+.12*h(i+seed))+h(i*3+seed))%1,m=k<.3?2:k<.7?3:2;if(h(i+Math.floor(time*6))<k*.5)continue;g.globalAlpha=.5*(1-k);dot(g,x+Math.sin(k*5+i*2+time*.6)*(3+9*k)+(h(i*7)-.5)*14,y-k*alto,k<.4?'#5a4a4e':'#3c343c',m,m-1);}g.globalAlpha=1;}
  let trail=[];
  function draw(g,e,q,w,reduced){
    const time=w.time,f=w.battle?.foes.find(x=>x.e===e),L=Art.build('fornalha'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,death=e.dying>=0?clamp((e.dying-.75)/.95):0;
    if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),flash=w.time-(e.hitAt??-9)<.07,x=R(q.x+dx),y=R(q.y+dy-(e.lift||0)),alive=e.dying<0,st=e.state,clip=st==='cena'?e.clip[0]:st;
    const paint=(img,fr,px,py,cut=0)=>{const sx=fr%COLS*W,sy=Math.floor(fr/COLS)*H+cut;if(flip){g.save();g.translate(px,py);g.scale(-1,1);g.drawImage(img,sx,sy,W,H-cut,-AX,-AY+cut,W,H-cut);g.restore();}else g.drawImage(img,sx,sy,W,H-cut,px-AX,py-AY+cut,W,H-cut);};
    if(death<=0)Art.shadow(g,R(q.x),R(q.y),clip==='sink'?26:38);
    const fast=['strike','tail'].includes(clip)&&!reduced;
    if(fast&&w.battle){const last=trail.at(-1);if(!last||time-last.at>.026)trail.push({at:time,n,px:x,py:y});}
    trail=trail.filter(r=>time-r.at<.14&&time>=r.at);
    if(death>0){ // vira cinza e o vento leva, de cima para baixo
      const sx=n%COLS*W,sy=Math.floor(n/COLS)*H;g.save();g.translate(x,y);if(flip)g.scale(-1,1);
      for(let c=0;c<W;c+=2){const cut=R(H*(.35+.65*death)-14+22*h((c>>2)*1.7)+7*h(c)+6*Math.sin(c*.13));if(cut<H)g.drawImage(L.sheet,sx+c,sy+Math.max(0,cut),2,H-Math.max(0,cut),c-AX,Math.max(0,cut)-AY,2,H-Math.max(0,cut));}g.restore();
      for(let i=0;i<130;i++){const b=h(i)*.8,v=(death-b)*1.5;if(v<0||v>.7)continue;const k=v/.7,x0=x-50*s*(h(i*3)*1.4-.4),y0=y-AY+H*(.35+.65*b);g.globalAlpha=1-k*k;dot(g,x0+Math.sin(time*3+i)*5*k+26*k*k,y0-34*k-10*h(i*5)*k,i%9?['#d0c4c0','#8a7c7e','#5c5058'][i%3]:F[3],k<.4&&i%4===0?3:k<.6?2:1);}g.globalAlpha=1;
      return;
    }
    if(alive&&st!=='sleep')root.AuroraLumen?.glow(g,x-14*s,y-52,f?.fury?72:58,'#ff7a2c',(clip==='maw'||clip==='inhale'?.1:f?.fury?.26:.18)+.04*Math.sin(time*8));
    if(fast)for(const r of trail)if(r.n!==n){g.globalAlpha=.14*(1-(time-r.at)/.14);paint(L.white,r.n,r.px,r.py);g.globalAlpha=1;}
    paint(flash?L.white:L.sheet,n,x,y);
    if(e.chilled>0&&!flash){g.globalAlpha=.13;paint(L.white,n,x,y);g.globalAlpha=1;}
    if(reduced||!alive&&e.dying>.7)return;
    if(st==='sleep'){fumo(g,x+6*s,y-34,time,9,58);for(let i=0;i<4;i++){const k=(time*.35+h(i))%1;dot(g,x-20+h(i*3)*44+Math.sin(k*6+i)*3,y-20-k*30,F[k<.5?3:2],k<.3?2:1);}return;}
    if(st==='wake'){const t=e.t||0;for(let i=0;i<40;i++){const v=t-.2-h(i)*.6;if(v<0||v>.8)continue;const a=-Math.PI*h(i*3),r=30+70*v;dot(g,x+Math.cos(a)*r,y-12+Math.sin(a)*r*.7+70*v*v,i%3?'#5c5058':F[v<.3?4:2],i%4?1:2);}}
    // Centelhas que se soltam da crista; em fúria, mais e mais altas.
    const N=f?.fury?16:8,alto=f?.fury?62:40;if(!['sink','maw','inhale'].includes(clip))for(let i=0;i<N;i++){const k=(time*(.7+.5*h(i))+h(i*3))%1;dot(g,x+(-16+h(i*5)*34)*s+Math.sin(k*7+i)*5,y-70-k*alto,F[k<.3?4:k<.65?3:2],k<.3?2:1);}
    if(clip==='maw'||clip==='inhale'||st==='maw')for(let i=0;i<34;i++){ // a luz em volta escorre para a boca
      const k=(time*1.1+h(i))%1,a=Math.PI+(h(i*3)-.5)*2.6,r=(1-k)**1.4*96,px=x+(-22+Math.cos(a)*r)*s,py=y-52+Math.sin(a)*r*.7;dot(g,px,py,LUZ[k<.4?1:k<.75?2:4],k>.7?1:2,1);if(k<.7)dot(g,px-Math.cos(a)*-3*s,py+Math.sin(a)*2,LUZ[1]);}
  }
  function light(at,e,b,time){
    const f=b?.boss;if(e.state==='sleep'||!b)return at(e,0,16,70+4*Math.sin(time*1.6),[120,58,38]);if(e.hide)return at(e,0,12,116+Math.sin(time*17)*6,[255,140,60]);
    const clip=e.state==='cena'?e.clip[0]:e.state,come=clip==='maw'||clip==='inhale';at(e,-8,50,(come?82:f?.fury?138:112)+Math.sin(time*9)*4,come?[150,74,40]:f?.fury?[255,132,56]:[232,116,58]);
  }

  /* ---------- Ferramentas ---------- */
  // Tela pequena onde se pinta uma parte da cena: metade de trás e metade da frente usam a mesma função.
  const emVolta=(g,E,q,draw)=>Fx.volta(g,E.hero,q.x,q.y,draw);
  // Olho solto: amêndoa de carvão rachado, íris de brasa e fenda, com uma língua de fogo atrás. a: direção em que voa.
  const ORBITA=[4,7,9,10,10,10,10,9,7,4],BRANCO=[4,6,7,8,7,6,4],IRIS=[2,3,4,4,4,3,2];
  function olho(g,x,y,a,abre,t,seed,cauda=1){
    x=R(x);y=R(y);const c=Math.cos(a),s=Math.sin(a);
    for(const [m,cor]of[[1,F[1]],[.76,F[2]],[.5,F[3]],[.26,F[4]]])for(let i=30;i>0;i--){const k=i/30,w=11*(1-k)**.75*m;if(w<.8)continue;dot(g,x-c*i*1.05*cauda+Math.sin(t*17-i*.35+seed)*k*4.5-w/2,y-s*i*1.05*cauda-k*k*12-w/2,cor,Math.max(1,R(w)));}
    ORBITA.forEach((w,i)=>{const j=i-5;dot(g,x-w,y+j,INK,w*2+1,1);if(w>4)dot(g,x-w+1,y+j,i<4?'#5a464a':'#38282e',w*2-1,1);});dot(g,x-6,y-4,'#8a7076',5,1);dot(g,x+5,y+2,F[2],2,1);dot(g,x-7,y+2,F[2],2,1);
    const h0=abre>.6?3:abre>.25?1:-1;if(h0<0){dot(g,x-7,y,F[3],15,1);return;}
    for(let j=-h0;j<=h0;j++){const w=BRANCO[j+3];dot(g,x-w,y+j,j<-1?'#d8b078':j<2?'#fff0c8':'#ecd0a0',w*2+1,1);const r=IRIS[j+3];dot(g,x-r,y+j,F[2],r*2+1,1);if(r>2)dot(g,x-r+1,y+j,F[3],r*2-1,1);dot(g,x,y+j,INK);if(Math.abs(j)<2)dot(g,x-1,y+j,INK,3,1);}dot(g,x-3,y-Math.min(2,h0),'#ffffff',2,1);
  }
  // Cabeça da cobra de chamas, de perfil: carvão rachado, olho aceso e boca em brasa. d: lado para onde vai.
  const CABECA=['..........kkkkkk......','.......kkkgghhggkk...k','....kkkggghhggggdkkkgk','..kkgghhggkyyygddddggk','.kgghhgggkyYkygdddkkk.','kgghgggggdkyykdddddk..','kkdddgggdddkkddddddk..','.kwkddkddddddddddddk..','..koookwokooodddddk...','...kkoooooookkdddk....','.....kkkkkkk..kkk.....'];
  const TINTA={k:INK,g:'#5a464a',h:'#8a7076',d:'#38282e',y:F[4],Y:F[5],w:'#f6e8d4',o:F[2]};
  function cabeca(g,x,y,d,t){
    x=R(x);y=R(y);for(let i=0;i<5;i++)lingua(g,x-d*(i*4-3),y-6+i,17-i*2+4*Math.sin(t*16+i*2),4,t,i+1);
    CABECA.forEach((linha,j)=>{for(let i=0;i<22;i++){const c=linha[i];if(c!=='.')dot(g,x+(d<0?i-14:13-i),y-13+j,TINTA[c]);}});
  }
  // Cobra de chamas: cabeça e corpo que passam pelos pontos p(u), u de 0 (cabeça) a 1 (cauda).
  function cobra(g,p,n,t,alto,quer=()=>true){
    const L=[];for(let i=n-1;i>=0;i--){const u=i/(n-1),[x,y]=p(u);if(quer(u,x,y))L.push([x,y,u,i]);}
    L.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,u]of L)dot(g,x-4,y-1,'rgba(20,6,8,.5)',9,3);
    for(const [x,y,u,i]of L){const H=alto*(1-u*.72)*(.82+.24*Math.sin(t*15+i*1.3));lingua(g,x,y,H,3+4.6*(1-u),t,i*.37);if(i%3===0)dot(g,x-1+(h(i)-.5)*8,y-H-((t*40+i*9)%18),F[3],1,2);}
  }

  /* ---------- Rastro de Brasa ---------- */
  under.fornalha_rastro=(g,f,t,E)=>{ // o caminho fica marcado: brasa viva, vermelho escuro, cinza
    const X=f.T;[[X.sink,X.near],[X.out,X.home]].forEach(([a,b],v)=>{for(let i=0;i<40;i++)for(let j=0;j<4;j++){
      const u=(i+j/4)/40,dentro=a+u*(b-a),e=t-dentro;if(e<0)continue;const k=e/1.5;if(k>1)continue;const p=E.p(f.via[v][i]),r=E.p(f.via[v][i+1]),x=lerp(p.x,r.x,j/4),y=lerp(p.y,r.y,j/4);
      dot(g,x-5,y-1,'rgba(10,6,10,'+(.55*(1-k)).toFixed(2)+')',11,4);for(let m=0;m<2;m++)if(h(i*7+j*3+m)>k*1.05)dot(g,x-4+h(i*5+j+m*3)*8,y-1+h(i*3+j+m)*3,F[k<.12?4:k<.3?3:k<.6?2:1],k<.4?2:1,1);}});
  };
  over.fornalha_rastro=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),s=E.p(f.stop),q=E.p(f.c),d=q.x<s.x?-1:1;
    for(const [a,p,dir]of[[X.sink-.16,o,1],[X.near-.02,s,1],[X.dive+.06,s,1],[X.home-.04,o,1]]){const v=t-a;if(v<0||v>.9)continue;burst(g,'fire',p.x,p.y-6,v,{n:12,v:74,flat:.42,rise:22,life:.55,seed:a*9|0});sparks(g,p.x,p.y-14,v,{n:14,c:F,v:80,up:90,seed:5+dir});for(let i=0;i<7;i++){const k=1-v/.42;if(k>0)lingua(g,p.x+(i-3)*8,p.y+3-Math.abs(i-3),(20+18*h(i))*k,5,t,i);}}
    // O corpo de fogo correndo pelo chão, com dois olhos na frente.
    [[X.sink,X.near],[X.out,X.home]].forEach(([a,b],v)=>{if(t<a||t>b+.08)return;const em=u=>{const k=smooth(clamp(u))*40,i=Math.min(39,Math.floor(k)),p=E.p(f.via[v][i]),r=E.p(f.via[v][i+1]);return[lerp(p.x,r.x,k-i),lerp(p.y,r.y,k-i)];},u=span(t,a,b),frente=em(u),atras=em(u-.05),vai=frente[0]<atras[0]?-1:1;
      cobra(g,z=>em(u-z*.42),22,t,27,z=>u-z*.42>0);root.AuroraLumen?.glow(g,frente[0],frente[1]-10,40,'#ff8a34',.4);
      cabeca(g,frente[0],frente[1],vai,t);
    });
    // Mordida: duas fileiras de presas que se fecham no peito dela.
    const m=t-X.hit[0];if(m>-.07&&m<.2){const k=span(m,-.07,.02),abre=R(17*(1-k)),some=clamp(1-(m-.08)/.12),c={x:q.x-d*2,y:q.y-19};g.globalAlpha=some;for(let i=-3;i<=3;i++)for(const l of[-1,1]){const L=9-Math.abs(i)*1.4;for(let j=0;j<L;j++){const w=Math.max(1,R((1-j/L)*4));dot(g,c.x+i*5-w/2,c.y+l*(abre+L-j-3),j<2?F[3]:j<4?F[4]:F[5],w,1);}}g.globalAlpha=1;}
    if(m>=0){estrela(g,q.x,q.y-19,m,F,1.5);sparks(g,q.x,q.y-19,m,{n:24,c:F,v:160,seed:3,up:60});burst(g,'fire',q.x,q.y-12,m,{n:8,v:70,flat:.6,rise:18,life:.5,seed:4});}
    // Varredura da cauda, rente ao chão: nasce atrás da Aurora e termina na frente, afinando nas duas pontas.
    const v=t-X.tail,ate=X.hit[1]-X.tail;if(v>0&&v<ate+.36)emVolta(g,E,q,(g,frente)=>{
      const cabe=sai(v/ate)*1.12,N=70,resto=clamp((v-ate)/.36);
      for(let m=0;m<4;m++)for(let i=0;i<N;i++){const u=i/(N-1),onde=cabe-.62*(1-u);if(onde<0||u<resto*1.05)continue;const a=-Math.PI*.95+onde*Math.PI*1.6,y=Math.sin(a);if((y>=0)!==frente)continue;
        const w=11*Math.sin(Math.PI*Math.min(1,u*1.04))**.6*(.35+.65*u)*[1,.74,.48,.22][m];if(w<.8)continue;dot(g,q.x-d*Math.cos(a)*49-w/2,q.y+2+y*19-w*.35,F[m+1],Math.max(1,R(w)),Math.max(1,R(w*.7)));}
      for(let i=0;i<12;i++){const a=-Math.PI*.95+(cabe-h(i)*.5)*Math.PI*1.6,k=h(i*3);if((Math.sin(a)>=0)===frente&&resto<k)dot(g,q.x-d*Math.cos(a)*(49+8*k),q.y+Math.sin(a)*19-10*k-14*resto,F[k<.5?4:3],k<.4?2:1);}
    });
    const z=t-X.hit[1];if(z>=0){estrela(g,q.x,q.y-8,z,F,1.7);for(let i=0;i<3;i++)ring(g,q.x,q.y+2,10+(74+i*16)*sai((z-i*.05)*2),4+(28+i*6)*sai((z-i*.05)*2),F[z<.12?5:4-i],.2+z*1.5,i+2,z<.14&&!i?3:1);burst(g,'fire',q.x,q.y+1,z,{n:15,v:125,flat:.42,rise:15,life:.65,seed:7});burst(g,'earth',q.x,q.y+3,z,{n:9,v:95,flat:.4,rise:9,life:.6,seed:6});sparks(g,q.x,q.y-10,z,{n:26,c:F,v:170,up:80,seed:8});}
  };

  /* ---------- Cem Olhos ---------- */
  const N4=[0,1,2,3],ORB=46;
  // Lugar do olho i no instante t: [x, y, está na frente dela?, direção, fase].
  function rota(f,E,i,t){
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,rel=X.rel[i],hit=X.hit[i],chega=X.roda-.12+i*.06,a0=(d<0?0:Math.PI)+i*.5;
    if(t<rel||t>hit)return null;const de={x:o.x+[-4,16,-14,8][i]*-d*-1,y:o.y-[54,26,18,8][i]},gira=v=>a0+(v-chega)*4.4+i*TAU/4-i*.5,orb=v=>{const a=gira(v),r=ORB-7*Math.sin((v-chega)*3);return[q.x+Math.cos(a)*r,q.y-20+Math.sin(a)*r*.36-4*Math.sin(v*5+i),Math.sin(a)>=0];};
    if(t<chega){const k=span(t,rel,chega),u=smooth(k),[x,y]=orb(chega);return[lerp(de.x,x,u),lerp(de.y,y,u)-Math.sin(u*Math.PI)*(30+10*i),true];}
    const cai=hit-.17;if(t<cai)return orb(t);
    const [x,y,fr]=orb(cai),k=span(t,cai,hit),r=k<.35?1+.28*Math.sin(k/.35*Math.PI/2):lerp(1.28,0,((k-.35)/.65)**2);return[q.x+(x-q.x)*r,q.y-20+(y-q.y+20)*r,fr];
  }
  over.fornalha_olhos=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;
    // As pálpebras do corpo se abrem em sequência.
    if(t<X.rel[3]+.1)for(let i=0;i<9;i++){const v=t-.06-i*.05,k=v/.4;if(v<0||k>1)continue;const x=o.x-d*(-26+h(i*3)*56),y=o.y-6-h(i*7)*48;ring(g,x,y,2+9*sai(k),1+5*sai(k),F[k<.4?4:3],.2+k*.5,i);dot(g,x-1,y,F[5],3,1);}
    X.rel.forEach((r,i)=>{const p=rota(f,E,i,r+.001);if(p)sparks(g,p[0],p[1],t-r,{n:9,c:F,v:70,seed:i+2,up:30});});
    const vivos=N4.map(i=>{const p=rota(f,E,i,t);if(!p)return null;const a=rota(f,E,i,Math.max(X.rel[i],t-.03))||p;return{i,p,a:Math.atan2(p[1]-a[1],p[0]-a[0])};}).filter(Boolean);
    const pinta=(g,z)=>{const pisca=((t*1.3+z.i*.37)%1)<.07?.1:1;for(let j=6;j>0;j--){const r=rota(f,E,z.i,t-j*.028);if(r&&r[2]===z.p[2])dot(g,r[0]-1,r[1]-j*.5,F[j<3?3:j<5?2:1],j<3?3:2);}olho(g,z.p[0],z.p[1],z.a,pisca*clamp((t-X.rel[z.i])/.12),t,z.i,.75);};
    emVolta(g,E,q,(g,frente)=>{for(const z of vivos)if(z.p[2]===frente)pinta(g,z);});
    X.hit.forEach((hit,i)=>{const v=t-hit;if(v<0)return;const forte=i===3;estrela(g,q.x,q.y-20,v,F,forte?1.7:1.05);once(g,'fire','estouroP',q.x,q.y+2,v,20);sparks(g,q.x,q.y-20,v,{n:forte?26:13,c:F,v:forte?170:115,seed:i+4,up:50});if(forte)for(let j=0;j<2;j++)ring(g,q.x,q.y+2,8+72*sai((v-j*.06)*2),3+27*sai((v-j*.06)*2),F[v<.12?5:4-j],.15+v*1.5,j+3,v<.12?2:1);});
  };

  /* ---------- Anel de Fogo ---------- */
  // Raio da volta: abre longe e aperta de um golpe para o outro.
  function raio(X,t){let r=lerp(104,82,smooth(span(t,X.sopro,X.fecha)));[[0,62],[1,46],[2,34]].forEach(([i,alvo])=>{r=lerp(r,alvo,sai(span(t,X.hit[i]-.14,X.hit[i]+.05)));});return lerp(r,24,smooth(span(t,X.ergue,X.hit[3]-.06)));}
  under.fornalha_anel=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c);if(t<X.sopro)return;const some=clamp((X.end-t)/.7);
    for(const [i,r]of[[0,82],[1,62],[2,46],[3,34]]){const v=t-(i?X.hit[i-1]:X.fecha);if(v<0)continue;const c=F[v<.2?3:v<.6?2:1];g.globalAlpha=some*clamp(1.1-v*.45);ring(g,q.x,q.y+3,r,r*.44,INK,.1,i,3);ring(g,q.x,q.y+2,r,r*.44,c,.3+Math.min(.4,v*.3),i+3,2);g.globalAlpha=1;}
    if(t<X.hit[3]){const r=raio(X,t);g.fillStyle='rgba(255,120,40,.07)';for(let y=-R(r*.44);y<=r*.44;y++){const w=R(r*Math.sqrt(1-(y/(r*.44+.5))**2));g.fillRect(R(q.x)-w,R(q.y+y+2),w*2,1);}}
  };
  over.fornalha_anel=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,boca={x:o.x+d*40,y:o.y-46};
    // O sopro que acende a cobra: fogo da boca até o começo da volta.
    if(t<X.fecha+.1)for(let i=0;i<46;i++){const e=t-.12-h(i)*.4,l=.34+.12*h(i*5);if(e<0||e>l)continue;const k=e/l;tuft(g,'fire',lerp(boca.x,q.x-d*78,k)+(h(i*3)-.5)*12*k,lerp(boca.y,q.y+6,k*k)+(h(i*7)-.5)*14*k,.1+k*.6,i);}
    const v=t-X.sopro;if(v>0&&t<X.hit[3]+.05){const r=raio(X,t),cresce=smooth(v/.7),gira=(d<0?0:Math.PI)+v*(3.6+1.4*span(t,X.hit[0],X.hit[3])),alto=26+10*span(t,X.hit[0],X.hit[2])+34*smooth(span(t,X.ergue,X.hit[3]));
      const p=u=>{const a=gira-u*TAU*.94*cresce;return[q.x+Math.cos(a)*r,q.y+3+Math.sin(a)*r*.44];},n=Math.max(8,R(34*cresce));
      emVolta(g,E,q,(g,frente)=>{cobra(g,p,n,t,alto,(u,x,y)=>(y>=q.y+3)===frente);
        const [x,y]=p(0),[xa]=p(.03);if((y>=q.y+3)===frente)cabeca(g,x,y+1,x<xa?-1:1,t);});
      root.AuroraLumen?.glow(g,q.x,q.y-14,r+24,'#ff7a2c',.16);}
    X.hit.slice(0,3).forEach((hit,i)=>{const z=t-hit;if(z<0)return;estrela(g,q.x,q.y-18,z,F,1+i*.15);for(let j=0;j<10;j++){const a=j/10*TAU+i,k=z/.34;if(k<1)tuft(g,'fire',q.x+Math.cos(a)*lerp(40,8,sai(k)),q.y-8+Math.sin(a)*lerp(17,4,sai(k))-10*k,k,j+i*5);}sparks(g,q.x,q.y-18,z,{n:15,c:F,v:120,seed:i+3,up:70});});
    // O bote final: tudo sobe de uma vez e desaba em volta.
    const z=t-X.hit[3];if(z>=-.03){once(g,'fire','estouroG',q.x,q.y+6,z+.03,19);if(z>=0){estrela(g,q.x,q.y-26,z,F,2.5);for(const [i,b]of[[0,0],[1,.07],[2,.15]])ring(g,q.x,q.y+3,12+138*sai((z-b)*1.5),5+56*sai((z-b)*1.5),F[5-i],.1+z*1.2,i+2,z<.2?3:1);sparks(g,q.x,q.y-24,z,{n:44,c:F,v:230,life:1,up:120});for(let i=0;i<14;i++){const a=i/14*TAU,k=1-z/.75;if(k>0)lingua(g,q.x+Math.cos(a)*(30+62*sai(z*2)),q.y+4+Math.sin(a)*(13+27*sai(z*2)),(16+16*h(i))*k,5,t,i);}}}
    for(let i=0;i<22;i++){const e=t-X.hit[3]-.25-h(i)*.3;if(e>0&&e<1)dot(g,q.x+(h(i*3)-.5)*150+Math.sin(e*5+i)*6,q.y-64*h(i*5)+22*e,e<.4?'#8a7c7e':'#5c5058',i%3?1:2);}
  };

  /* ---------- Engole a Luz ---------- */
  const escuro=(X,t)=>smooth(span(t,0,X.fecha))*(1-smooth(span(t,X.solta,X.hit[0]+.06)));
  under.fornalha_engole=(g,f,t,E)=>{const k=escuro(f.T,t);if(k>0){g.fillStyle='rgba(6,3,10,'+(.55*k).toFixed(3)+')';g.fillRect(-60,-60,2000,1400);}};
  over.fornalha_engole=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,boca={x:o.x+d*24,y:o.y-54},k=escuro(X,t);
    // O escuro vem das bordas; por último, só sobram os olhos dele e o que ele bebeu.
    if(k>0){g.fillStyle='rgba(6,3,10,'+(.5*k).toFixed(3)+')';const r=lerp(260,52,k);for(let y=-280;y<280;y++){const e=Math.abs(y)<r*.8?r*Math.sqrt(1-(y/(r*.8))**2):0,Y=R(o.y-34+y);if(!e){g.fillRect(-60,Y,2000,1);continue;}const a=R(o.x-e),b=R(o.x+e);g.fillRect(-60,Y,a+60,1);g.fillRect(b,Y,2000,1);for(let j=0;j<10;j+=j<5?2:3){g.fillRect(a+j+(y&1),Y,1,1);g.fillRect(b-2-j-(y&1),Y,1,1);}}}
    // Fios de luz que saem da Aurora e do chão e entram na boca.
    if(t<X.fecha+.1)for(let i=0;i<60;i++){const e=t-h(i)*(X.fecha-.3),l=.42;if(e<0||e>l)continue;const u=(e/l)**1.6,x0=q.x+(h(i*3)-.5)*(i%3?46:210),y0=q.y-(i%3?h(i*5)*40:-(h(i*5)-.5)*70),x=lerp(x0,boca.x,u),y=lerp(y0,boca.y,u)-Math.sin(u*Math.PI)*(12+20*h(i*7));dot(g,x,y,LUZ[u<.3?2:u<.7?3:4],u<.6?2:1,1);dot(g,x-(boca.x-x0)/60,y-(boca.y-y0)/60,LUZ[1],2,1);}
    // Cada lume que ela guardava vai embora, um depois do outro.
    for(let i=0;i<(f.lumes||0);i++){const go=X.lumes+i*.09,u=span(t,go,go+.5);if(t<go||u>=1)continue;const w=u*u*(3-2*u),x=lerp(q.x+(i-2)*9,boca.x,w),y=lerp(q.y-52,boca.y,w)-Math.sin(w*Math.PI)*30;root.AuroraLumen?.glow(g,x,y,15,'#ffe08a',.3);for(let j=5;j>0;j--)dot(g,x-(boca.x-q.x)*.022*j,y+j,LUZ[5-j<1?1:4-(j>>1)],Math.max(1,4-(j>>1)));dot(g,x-3,y-1,LUZ[2],7,3);dot(g,x-1,y-3,LUZ[2],3,7);dot(g,x-2,y-2,LUZ[4],5,5);dot(g,x-1,y-1,LUZ[5],3,3);}
    // O que ele engoliu desce pela garganta e acende o corpo por dentro.
    if(t>X.desce&&t<X.solta+.1){const u=span(t,X.desce,X.ergue),fim=1-span(t,X.solta,X.solta+.1);root.AuroraLumen?.glow(g,o.x+d*lerp(14,-4,u),o.y-lerp(50,12,u),26+2*(f.lumes||0),'#ff9a3c',(.16+.03*(f.lumes||0))*fim);}
    // A volta: um jorro largo, branco no meio, que chega em duas ondas.
    const F2=1+.16*(f.lumes||0),v=t-X.solta;if(v>0&&t<X.hit[1]+.2){const vai=span(t,X.solta,X.hit[0]),fim=span(t,X.hit[1]-.02,X.hit[1]+.2),a={x:boca.x+d*14,y:boca.y+10},b={x:q.x-d*2,y:q.y-14},D=Math.abs(b.x-a.x)||1;
      for(let i=R(D*fim);i<D*vai;i+=2){const u=i/D,x=a.x+d*i,y=lerp(a.y,b.y,u**1.3),onda=Math.sin(u*9-t*26),w=(5+15*u**.7+2.6*onda)*F2*(1-fim*.6)*Math.sqrt(clamp((vai*1.03-u)*6)*(fim?clamp((u-fim)*7):1));
        for(const [m,c]of[[1.22,F[1]],[1,F[2]],[.76,F[3]],[.5,F[4]],[.26,F[5]]]){const hh=R(w*m+(h((i>>1)+Math.floor(t*22)*3)-.5)*4*m);if(hh>0)dot(g,x,y-hh,c,2,hh*2+1);}
        if(i%10===0)tuft(g,'fire',x,y-w-3,(t*2.4+h(i))%1,i);}
      root.AuroraLumen?.glow(g,b.x,b.y,58,'#ff9a44',.18*(1-fim));}
    X.hit.forEach((hit,i)=>{const z=t-hit;if(z<0)return;estrela(g,q.x,q.y-20,z,F,(i?2.3:1.4)*Math.sqrt(F2));if(i){once(g,'fire','estouroG',q.x,q.y+6,z,19);for(let j=0;j<3;j++)ring(g,q.x,q.y+3,12+(110+j*16)*sai((z-j*.06)*1.7)*F2,5+(44+j*6)*sai((z-j*.06)*1.7)*F2,F[5-j],.12+z*1.3,j+2,z<.18?3:1);}else once(g,'fire','estouroP',q.x,q.y+3,z,20);sparks(g,q.x,q.y-20,z,{n:R((i?34:18)*F2),c:i?F:LUZ,v:i?220:150,seed:i+6,up:80,life:.9});burst(g,'fire',q.x+d*10,q.y-6,z,{n:i?14:8,v:i?130:80,flat:.5,rise:20,life:.6,seed:i+9});});
  };
})(window);

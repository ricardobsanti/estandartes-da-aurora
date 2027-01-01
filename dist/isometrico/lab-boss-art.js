/* Corpos e golpes do Largo dos Lampiões: o Acendedor sem Chama (assets/acendedor.png, pintado por tools/battle-frames/acendedor.py) e a
 * Mariposa Oca (pintada aqui). As cenas têm os nomes que lab-moves.js marca. O que passa por trás da Aurora vai em under ou na metade de
 * trás de Fx.volta. */
(function(root){
  'use strict';
  const Art=root.AuroraTurnBattleArt,S=root.AuroraStrikeFx,Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{dot,ring,hash:h}=Fx;
  const {sparks,estrela,poeira,over,under}=S.kit,R=Math.round,F=Math.floor,TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k);return k*k*(3-2*k);},sai=k=>1-(1-clamp(k))**3,entra=k=>clamp(k)**2,span=(t,a,b)=>clamp((t-a)/(b-a)),arco=(k,z)=>Math.sin(Math.PI*clamp(k))*z;
  const FOGO=['#4a1420','#a8382a','#ee7a2c','#ffb04a','#ffe28e','#fffbe0'],CINZA=['#14121a','#2c2832','#4c4650','#787076','#a89c98','#d8ccc0'],BREU=['#030308','#0b0a18','#191630','#322a58','#6050a0','#b8a4f0'],LATAO=['#1c1010','#4c2c18','#8c5c2a','#c88c40','#f0c870','#fff2b8'],LUA=['#1a1a26','#38384a','#6c6a78','#a8a498','#dcd4b4','#fffbe0'];
  const glow=(g,x,y,r,c,a)=>a>0&&root.AuroraLumen?.glow(g,x,y,r,c,a),emVolta=(g,E,q,draw)=>Fx.volta(g,E.hero,q.x,q.y,draw);
  const sombra=(g,x,y,rx,a)=>{const ry=rx*.42;g.fillStyle='rgba(6,5,12,'+a+')';for(let j=-R(ry);j<=ry;j++){const u=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));g.fillRect(R(x-u),R(y+j),R(u*2),1);}};
  const escurece=(g,a)=>{if(a>.01){g.fillStyle='rgba(3,3,9,'+a.toFixed(3)+')';g.fillRect(-600,-600,2600,2200);}};
  const bola=(g,x,y,r,c)=>{r=R(r);for(let j=-r;j<=r;j++){const w=R(Math.sqrt(r*r-j*j));dot(g,x-w,y+j,c,w*2+1,1);}};
  // Dois olhos amarelos no escuro; abre de 0 a 1.
  function olhos(g,x,y,abre,a=1,c='#ffd27a'){if(abre<=.05||a<=0)return;g.globalAlpha=a;glow(g,x,y,13,c,.5*abre);const H=Math.max(1,R(4*abre));for(const s of[-1,1]){dot(g,x+s*5-2,y-H/2,'#8a4a1c',4,H);dot(g,x+s*5-1,y-H/2,c,3,H);if(abre>.7)dot(g,x+s*5,y-1,'#fffbe0',1,2);}g.globalAlpha=1;}
  // Faixa de luz viva entre dois pontos, com barriga e ondas; u0 a u1 é o trecho aceso.
  function fita(g,a,b,u0,u1,t,{w=4,c=FOGO,barriga=0,seed=0}={}){
    const L=Math.hypot(b.x-a.x,b.y-a.y)+Math.abs(barriga),n=Math.max(8,R(L)),q=[];
    for(let i=0;i<=n;i++){const u=i/n;if(u<u0||u>u1)continue;const p=Math.min(1,(u-u0)/.16)*Math.min(1,(u1-u)/.06+.35),v=smoothN(u*L*.5-t*90+seed*31,seed*17,9);q.push([lerp(a.x,b.x,u)+Math.sin(u*10-t*11+seed)*2.6*p,lerp(a.y,b.y,u)-arco(u,barriga)+Math.sin(u*8-t*13+seed*2)*2.4*p,w*p*(.55+.8*v),v]);}
    for(const [k,m]of[[1,1.25],[2,1],[3,.72],[5,.34]])for(const [x,y,W,v]of q){const z=W*m*(k===5?.6+v*.7:1);if(z<.5)continue;dot(g,x-z,y-z*.8,c[k],Math.max(1,R(z*2)),Math.max(1,R(z*1.6)));}
    for(let i=0;i<q.length;i+=7){const [x,y,W]=q[i],k=(t*2.3+h(i+seed))%1;dot(g,x+(h(i*3)-.5)*W*3,y-W-k*16,c[k<.5?4:2],k<.4?2:1);}
  }
  // Labareda redonda, ponto a ponto, com a beira comida por um ruído que sobe. oco: quanto o miolo já se abriu.
  const smoothN=root.AuroraPixels.smooth;
  function fogueira(g,x,y,rx,ry,t,{oco=0,c=FOGO,quente=0,seed=0}={}){
    for(let j=-ry*1.15;j<=ry*1.15;j+=2){let ini=null,tom=-1;const fecha=i=>{if(tom>=0)dot(g,x+ini,y+j,c[tom],R(i-ini),2);};
      for(let i=-rx*1.15;i<=rx*1.15+2;i+=2){const d=Math.hypot(i/rx,j/ry),n=smoothN(i+400+seed*50,j+400+t*70,14)*.65+smoothN(i+400,j+400+t*120,6)*.35;let k=-1;if(d<1.15){const e=d+(n-.5)*.55;if(e<1&&d>oco+(n-.5)*.5-.02)k=clamp(F(5.6+quente-e*4.6-(oco?.9*oco:0)),1,5);}if(k!==tom){fecha(i);ini=i;tom=k;}}
      fecha(rx*1.15);}
  }

  /* ---------- Acendedor sem Chama ---------- */
  const W=189,H=161,COLS=12,AX=129,AY=142,CLIPS={sleep:[0,10],wake:[10,14],idle:[24,14],fury:[38,12],walk:[50,12],arma:[62,7],estica:[69,12],roda:[81,10],crava:[91,10],ergue:[101,8],desce:[109,11],abre:[120,8],suga:[128,12],cheio:[140,12],junta:[152,7],estoura:[159,10],stagger:[169,10],hurt:[179,1],dying:[180,16]};
  Art.register('acendedor',{sheet:{w:W,h:H,cols:COLS,ax:AX,ay:AY,clips:CLIPS,src:'assets/acendedor.png?v=0.66.0',head:[-3,-112],face:[113,50]},draw,light});
  function pick(e,f,time,reduced){
    const t=e.t||0,at=(id,k)=>CLIPS[id][0]+Math.min(CLIPS[id][1]-1,F(clamp(k)*CLIPS[id][1])),loop=(id,fps)=>CLIPS[id][0]+(reduced?0:F(time*fps)%CLIPS[id][1]),st=e.state;
    if(e.dying>=0)return at('dying',e.dying/1.7);
    if(st==='cena')return at(...e.clip);
    if(st==='sleep')return loop('sleep',5);
    if(st==='wake')return at('wake',t/1.15);
    if(f?.recoil>0&&st!=='cast')return CLIPS.hurt[0];
    if(st==='cast'||st==='casting'||st==='release')return loop('suga',10);
    if(st==='cheio')return loop('cheio',11);
    if(st==='stagger')return loop('stagger',9);
    return f?.fury?loop('fury',11):loop('idle',9);
  }
  // Máscaras que desfazem o corpo em pedaços de escuro (oito graus, pintadas uma vez).
  let mascaras=null,tela=null;
  function vulto(img,sx,sy,k){
    if(!mascaras){mascaras=[];for(let n=1;n<8;n++){const c=document.createElement('canvas');c.width=W;c.height=H;const z=c.getContext('2d');z.fillStyle='#000';for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3)if(h(x*.37+y*1.91)*.75+.25*(y/H)>n/8)z.fillRect(x,y,3,3);mascaras.push(c);}const c=document.createElement('canvas');c.width=W;c.height=H;tela=c.getContext('2d');}
    tela.globalCompositeOperation='copy';tela.drawImage(img,sx,sy,W,H,0,0,W,H);tela.globalCompositeOperation='destination-in';tela.drawImage(mascaras[clamp(R(k*7)-1,0,6)],0,0);return tela.canvas;
  }
  const semLuz=b=>!!b?.postes&&!b.postes.some(p=>p.on);
  function draw(g,e,q,w,reduced){
    const time=w.time,b=w.battle,f=b?.foes.find(x=>x.e===e),L=Art.build('acendedor'),flip=M.worldToScreen(e.face||{x:-1,y:0}).x>0,s=flip?-1:1,morte=e.dying>=0?clamp((e.dying-1.75)/1.1):0,quente0=['cheio','junta','estoura','suga'].includes(e.state==='cena'?e.clip[0]:e.state),k=e.dying>=0?0:Math.max(e.vulto||0,semLuz(b)&&!quente0&&w.time-(e.hitAt??-9)>.3?.62:0);
    if(!L.ready||e.hide)return;
    let dx=0,dy=0;if(f?.recoil>0&&!reduced){const d=M.worldToScreen(f.recoilDir);dx=R(d.x*3*f.recoil/.18);dy=R(d.y*2*f.recoil/.18);}
    const n=pick(e,f,time,reduced),flash=time-(e.hitAt??-9)<.07,x=R(q.x+dx),y=R(q.y+dy),st=e.state,clip=st==='cena'?e.clip[0]:st,sx=n%COLS*W,sy=F(n/COLS)*H,escuro=semLuz(b)&&e.dying<0;
    const pinta=(img,ix,iy)=>{if(flip){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(img,ix,iy,W,H,-AX,-AY,W,H);g.restore();}else g.drawImage(img,ix,iy,W,H,x-AX,y-AY,W,H);};
    if(k<.95)Art.shadow(g,R(q.x),R(q.y),R(26*(1-morte)*(1-k)));
    if(k>.06){if(k<.98)pinta(vulto(L.sheet,sx,sy,k),0,0);for(let i=0;i<26;i++){const u=(time*1.1+h(i))%1;g.globalAlpha=Math.sin(u*Math.PI)*Math.min(1,k*1.6)*(1-k*.75);dot(g,x+(h(i*3)-.5)*50+Math.sin(u*5+i)*6,y-h(i*5)*100-u*20,BREU[1+i%3],u<.5?4:2,3);}g.globalAlpha=1;if(escuro&&!(e.vulto>.5))olhos(g,x-5*s,y-79,Math.sin(time*.9)>.96?.1:.95);return;}
    if(morte<1){g.globalAlpha=1-morte;pinta(flash?L.white:L.sheet,sx,sy);g.globalAlpha=1;}
    if(e.chilled>0&&!flash){g.globalAlpha=.13;pinta(L.white,sx,sy);g.globalAlpha=1;}
    if(e.dying>=0){ // cai de joelhos, a portinha abre e uma chama mansa acende sozinha
      const a=span(e.dying,1.1,1.7),fim=span(e.dying,2.5,3),X=x-14*s,Y=y-46-18*sai(morte);if(a>0){glow(g,X,Y,60*a,'#ffb45c',.6*a*(1-fim));root.AuroraSnowbound.chama(g,X,Y+8,time,.7*a*(1-fim));}
      for(let i=0;i<26;i++){const u=(morte-h(i)*.5)*1.8;if(u<=0||u>=1)continue;g.globalAlpha=1-u;dot(g,x+(h(i*3)-.5)*54,y-h(i*5)*70-u*50,FOGO[u<.4?4:2],u<.5?2:1);}g.globalAlpha=1;return;}
    if(reduced)return;
    if(st==='sleep'){for(let i=0;i<3;i++){const u=(time*.25+i/3)%1;g.globalAlpha=(1-u)*.6;dot(g,x+(-12+Math.sin(u*5+i)*4)*s,y-80-u*26,CINZA[3],2);}g.globalAlpha=1;return;} // fio de fumaça do pavio
    if(st==='wake')poeira(g,x,y,(e.t||0)-.3,{n:36,v:90,c:CINZA});
    if(['cheio','junta','estoura'].includes(clip)||clip==='fury'||f?.fury&&st==='idle'){const F_=clip==='cheio'?.55:.36;glow(g,x-7*s,y-78,clip==='cheio'?34:22,'#ff8a34',F_+.1*Math.sin(time*13));for(let i=0;i<7;i++){const u=(time*1.1+h(i))%1;dot(g,x-7*s+(h(i*3)-.5)*14,y-88-u*26,FOGO[u<.4?4:u<.7?3:1],u<.5?2:1);}}
    if(clip==='suga'||f?.cast?.move==='ultimaLuz'&&clip!=='abre')for(let i=0;i<20;i++){const u=(time*.7+i/20)%1,a=i*2.4+u*3,r=70*(1-u)+4;g.globalAlpha=Math.sin(u*Math.PI);dot(g,x-10*s+Math.cos(a)*r,y-78+Math.sin(a)*r*.5,FOGO[i%3?3:5],u<.6?2:1);g.globalAlpha=1;} // toda luz vai para dentro da lanterna
    const N=f?.cast?.move==='chamaPresa'?f.cast.neve||0:0;for(let i=0;i<N;i++){const a=time*2.4+i*TAU/3;dot(g,x-7*s+Math.cos(a)*22-2,y-80+Math.sin(a)*8-2,FOGO[3],5);dot(g,x-7*s+Math.cos(a)*22-1,y-80+Math.sin(a)*8-1,FOGO[5],2);} // o quanto a chama já cresceu
  }
  function light(at,e,b,time){
    if(e.state==='sleep'||!b)return at(e,0,40,58,[98,84,74]);
    if((e.vulto||0)>.5)return at(e,0,10,10,[20,18,30]);
    const c=e.state==='cena'?e.clip[0]:e.state,quente=['cheio','junta','estoura'].includes(c)||b.boss.fury;if(e.dying>=0)return at(e,-6,40,90+60*span(e.dying,1.1,1.7),[255,186,104]);
    if(semLuz(b)&&!quente)return at(e,-6,70,34,[70,58,60]);
    at(e,-6,70,(quente?122:78)+Math.sin(time*9)*4,quente?[240,140,66]:[120,104,92]);
  }
  const cabeca=(o,d)=>({x:o.x+d*7,y:o.y-79}),BATE=(g,p,v,{c=FOGO,big=1,n=16,seed=1,up=50}={})=>{estrela(g,p.x,p.y,v,c,big);sparks(g,p.x,p.y,v,{n:R(n*big),c,v:90+60*big,seed,up});};
  // Fuligem que sobe em novelos.
  function fumaca(g,x,y,t,{n=16,r=22,alto=34,life=.8,seed=1,c=CINZA}={}){if(t<0||t>life*1.3)return;const pal=c===CINZA?'cinza':'noite',N=Math.max(3,Math.round(n/3.2));for(let i=0;i<N;i++){const k=t/(life*(1+.3*h(i+seed))),a=(i+h(i*3+seed)*.7)/N*TAU,q=r*sai(k)*(.35+.6*h(i*5+seed));root.AuroraMec.em(g,i%3?'vapor'+(i+seed)%3:'leque'+(i>>1)%2,k,x+Math.cos(a)*q,y+Math.sin(a)*q*.45+10,{pal,flip:Math.cos(a)<0,alpha:.9});}}

  /* ---------- Apagador ---------- */
  under.acende_apagador=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),v=t-X.hit[1];
    if(v>0&&v<1.2){for(let i=0;i<13;i++){const a=i/13*TAU,L=(16+22*h(i))*sai(v*9);for(let m=5;m<L;m++)if(h(m*.7+i)>span(v,.5,1.2))dot(g,q.x+Math.cos(a+.14*Math.sin(m*.6))*m,q.y+3+Math.sin(a)*m*.46,m%4?'#0a080e':'#4e3b30');}for(let j=0;j<3;j++){const u=(v-j*.07)/.5;if(u>0&&u<1)ring(g,q.x,q.y+3,12+64*sai(u),(12+64*sai(u))*.47,LATAO[4-j],.1+u*.7,j,2);}}};
  over.acende_apagador=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?-1:1,p={x:q.x,y:q.y-18};
    const u=span(t,X.hit[0]-.14,X.hit[0]+.05);if(u>0&&t<X.hit[0]+.16)for(let j=0;j<24;j++){const k=u-j*.03;if(k<0)continue;const x=s.x+d*lerp(18,112,sai(k)),y=s.y-lerp(52,14,k);dot(g,x-2,y-3+j*.05,LATAO[j<4?5:j<10?4:2],6,Math.max(1,6-(j>>2)));} // estocada comprida
    const puxa=span(t,X.puxa-.12,X.puxa+.22);if(puxa>0&&puxa<1)for(let j=0;j<16;j++){const k=puxa-j*.035;if(k<0)continue;const a=lerp(.2,-2.2,k);dot(g,q.x+d*(26-40*k)+Math.cos(a)*8,q.y-8+Math.sin(a)*9,LATAO[j<4?5:3],j<6?3:2,2);} // o gancho volta por trás
    const w=span(t,X.hit[1]-.16,X.hit[1]);if(w>0&&t<X.hit[1]+.14)for(let j=139;j>=0;j--){const k=w-j*.0052;if(k<0)continue;const a=lerp(-2.5,.22,k*k),r=82-(j%4),z=Math.max(1,R(8*(1-j/144)));dot(g,s.x+d*(Math.cos(a)*r)-z/2,s.y-46+Math.sin(a)*r*.72-z/2,LATAO[j<16?5:j<52?4:j<92?3:2],z,z);}
    BATE(g,p,t-X.hit[0],{c:LATAO,big:1.2});BATE(g,p,t-X.hit[1],{c:LATAO,big:2.3,seed:4,up:110});
    for(const [i,a]of X.hit.entries())fumaca(g,q.x,q.y-10,t-a,{n:i?34:16,r:i?48:24,alto:i?50:30,seed:i+2});
  };

  /* ---------- Chuva de Cinzas ---------- */
  const queda=i=>[[-9,2],[8,-1],[-2,3],[0,0]][i];
  under.acende_cinzas=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),o=E.p(f.home);
    if(t>X.crava-.02)for(let j=0;j<3;j++){const u=(t-X.crava-j*.08)/.6;if(u>0&&u<1)ring(g,o.x-20*(q.x<o.x?1:-1),o.y+2,10+70*sai(u),(10+70*sai(u))*.47,CINZA[5-j],.1+u*.7,j,2);}
    X.hit.forEach((a,i)=>{const [dx,dy]=queda(i),k=span(t,a-.5,a);if(k>0&&k<1)sombra(g,q.x+dx,q.y+dy,(i===3?26:10)*(.4+.6*k),.25+.4*k);const v=t-a;if(v>0&&v<1.4)for(let j=0;j<(i===3?22:9);j++){const n=h(j,i)*TAU,r=(i===3?30:13)*h(j*3+i);g.globalAlpha=1-v/1.4;dot(g,q.x+dx+Math.cos(n)*r,q.y+dy+2+Math.sin(n)*r*.45,v<.5&&j%3===0?FOGO[2]:CINZA[1+j%2],3,2);}g.globalAlpha=1;});};
  over.acende_cinzas=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1;
    if(t>X.gira&&t<X.crava+.1){const k=span(t,X.gira,X.crava);for(let i=0;i<64;i++){const u=(i/64+t*1.7)%1,a=u*TAU*2+i,r=lerp(18,58,h(i))*(.4+.6*k);dot(g,o.x+Math.cos(a)*r,o.y-62+Math.sin(a)*r*.5-24*u*k,i%5?CINZA[3+i%3]:FOGO[3],i%4?2:3,2);}} // o giro levanta a cinza de tudo o que já queimou
    if(t>X.crava)for(let i=0;i<30;i++){const k=(t*.9+h(i))%1;g.globalAlpha=(1-span(t,X.hit[3]+.2,X.end))*.8;dot(g,q.x+(h(i*3)-.5)*170+Math.sin(k*6+i)*8,q.y+20-(1-k)*170,i%6?CINZA[4]:FOGO[3],2,i%2+1);}g.globalAlpha=1;
    X.hit.forEach((a,i)=>{const [dx,dy]=queda(i),big=i===3,k=span(t,a-.4,a),x=q.x+dx,y0=q.y+dy-6,v=t-a;
      if(k>0&&k<1){const y=y0-230*(1-k*k),r=big?13:6;for(let L=big?84:44,j=L;j>=0;j--){const u=j/L,n=h(F(j/3)+F(t*24)),W=Math.max(1,R(r*1.5*(1-u)*(.7+.5*n)));if(n<u*.6)continue;dot(g,x+Math.sin(j*.16+t*20)*2.4*u-W/2,y-j,u<.18?FOGO[4]:u<.36?FOGO[3]:u<.55?FOGO[2]:CINZA[n>.6?3:2],W,1);}bola(g,x,y,r,CINZA[1]);bola(g,x-1,y-1,r-2,CINZA[2]);for(let j=0;j<r*1.6;j++)dot(g,x+(h(j,i)-.5)*r*1.5,y+(h(j*3,i)-.5)*r*1.5,FOGO[2+j%3],2,1);glow(g,x,y,r*3,'#ff8a34',.4);} // torrões ainda acesos por dentro
      if(v<0)return;BATE(g,{x,y:q.y-14},v,{big:big?2.3:1.1,seed:i+3,up:big?120:55});fumaca(g,x,y0,v,{n:big?46:16,r:big?66:26,alto:big?70:34,seed:i*4+1,life:big?1.1:.7});if(big)glow(g,x,q.y-10,90,'#ff9a48',.7-v*2);});
  };

  /* ---------- Passo no Escuro ---------- */
  under.acende_passo=(g,f,t,E)=>{const X=f.T;escurece(g,.72*span(t,X.apaga,X.some)*(1-span(t,X.surge,X.surge+.16)));
    for(const [p,a]of[[f.stop,X.surge],[f.frente,X.ergue+.06],[f.home,X.volta]]){const q=E.p(p),k=span(t,a-.4,a)*(1-span(t,a+.15,a+.6));if(k>0)sombra(g,q.x,q.y,24*k,.7*k);}};
  over.acende_passo=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),o=E.p(f.home),s=E.p(f.stop),r=E.p(f.frente);
    const m=t-X.apaga;if(m>0&&m<.8)fumaca(g,o.x,o.y-60,m,{n:34,r:34,alto:60,c:BREU});
    [[q.x+86,q.y-70],[q.x-78,q.y-34]].forEach(([x,y],i)=>{const v=t-X.olhos[i];if(v>0&&v<.3)olhos(g,x,y,v<.06?v/.06:v>.22?(.3-v)/.08:1);});
    const v=t-(X.surge-.1);if(v>0&&v<.24)olhos(g,s.x,s.y-79,Math.min(1,v/.06));
    for(const [p,a]of[[s,X.surge],[s,X.ergue],[r,X.ergue+.1],[r,X.vai+.05],[o,X.volta]])fumaca(g,p.x,p.y-34,t-a,{n:18,r:26,alto:46,seed:a*9|0,life:.6,c:BREU});
    const golpe=(p,a,big)=>{const d=q.x<p.x?-1:1,k=span(t,a-.14,a);if(k<=0||t>a+.13)return;for(let j=109;j>=0;j--){const u=k-j*.0066;if(u<0)continue;const w=big?lerp(-2.4,.3,u):lerp(1.3,-.9,u),z=Math.max(1,R((big?8:6)*(1-j/114)));dot(g,p.x+d*Math.cos(w)*(big?74:60)-z/2,p.y-38+Math.sin(w)*(big?54:30)-z/2,j<16?LATAO[5]:j<50?LATAO[3]:BREU[4],z,z);}};
    golpe(s,X.hit[0],false);golpe(r,X.hit[1],true);
    X.hit.forEach((a,i)=>{const z=t-a;BATE(g,{x:q.x,y:q.y-18},z,{c:i?LATAO:BREU,big:i?2:1.2,seed:i+7,up:i?90:40});fumaca(g,q.x,q.y-12,z,{n:i?30:14,r:i?44:24,seed:i+3,c:BREU});});
  };

  /* ---------- Última Luz ---------- */
  under.acende_ultima=(g,f,t,E)=>{const X=f.T,q=E.p(f.c);escurece(g,.35*span(t,X.suga,X.junta)+.5*span(t,X.fecha,X.fecha+.35)-.85*span(t,X.hit[3]-.02,X.hit[3]+.05));
    const v=t-X.hit[3];if(v>0){for(let j=0;j<6;j++){const u=(v-j*.07)/.8;if(u>0&&u<1)ring(g,q.x,q.y+3,14+210*sai(u),(14+210*sai(u))*.47,FOGO[5-(j>>1)],.05+u*.8,j,u<.4?3:2);}for(let i=0;i<40;i++){const a=i/40*TAU,k=sai(v*3),r=(60+60*h(i))*k;if(v<1.2){g.globalAlpha=1-v/1.2;for(let m=0;m<4;m++)dot(g,q.x+Math.cos(a)*(r-m*7),q.y+3+Math.sin(a)*(r-m*7)*.47,FOGO[4-m],4-m,2);}}g.globalAlpha=1;}};
  over.acende_ultima=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,m=cabeca(o,d),n=f.n||0;
    f.de?.forEach((l,i)=>{const p=E.p(l),k=span(t,X.suga+i*.12,X.junta-.12+i*.05);if(k<=0||k>=1)return;fita(g,{x:p.x,y:p.y-80},m,entra(k)*.96,Math.min(1,sai(k*1.7)),t,{w:5,barriga:44+i*9,seed:i*3});glow(g,lerp(p.x,m.x,k),lerp(p.y-80,m.y,k)-arco(k,44),44,'#ffb050',.6);}); // cada lampião se desenrola até a cabeça dele
    if(t<X.fecha+.1){const c=span(t,X.suga+.4,X.junta);if(c>0){glow(g,m.x,m.y,46+12*n+6*Math.sin(t*22),'#ff9a3c',.75*c);for(let i=0;i<4+n*2;i++){const a=i/(4+n*2)*TAU+t*1.4;Fx.ray(g,m.x,m.y,a,10,16+(10+n*4)*c+4*Math.sin(t*17+i),3,[FOGO[2],FOGO[4],FOGO[5]]);}}}
    X.hit.slice(0,3).forEach((a,i)=>{const alvo={x:q.x+[-7,7,0][i],y:q.y-[22,10,28][i]},k=span(t,a-.13,a),v=t-a;if(k>0&&v<.16)fita(g,m,alvo,v>0?v/.16:0,sai(k),t,{w:5.5+n*.6,barriga:[34,-26,58][i],seed:i*5});if(v>=0){BATE(g,alvo,v,{big:1.35,seed:i+2,up:60});glow(g,alvo.x,alvo.y,50,'#ffb45c',.6-v*2);}});
    const c=span(t,X.fecha,X.hit[3]-.06);if(c>0&&t<X.hit[3]){const p=lerp(26+n*4,2,smooth(c));for(let i=0;i<50;i++){const u=(c*1.6+h(i))%1,a=h(i*3)*TAU,r=(1-u)*(110-60*c);dot(g,m.x+Math.cos(a)*r,m.y+Math.sin(a)*r*.7,FOGO[u>.6?5:3],u>.7?1:2);}if(c<.9)fogueira(g,m.x,m.y,p*.95,p*.95,t,{quente:1});glow(g,m.x,m.y,60*(1-c)+10,'#ffd890',.9*(1-c*.8));} // tudo se fecha num ponto; um instante de escuro
    const v=t-X.hit[3];if(v>=0&&v<1.3){const r=(34+17*n)*sai(v*2.2)+18,k=clamp(v/.7);
      if(k<1){const e=entra(k);fogueira(g,q.x,q.y-16,r*1.35,r*.86,t,{oco:e*1.15,quente:1.2*(1-k),seed:2});}
      estrela(g,q.x,q.y-20,v,FOGO,3.6);sparks(g,q.x,q.y-20,v,{n:80,c:FOGO,v:280,seed:9,up:150,life:1.2});glow(g,q.x,q.y-20,190,'#ffd890',1-v*1.5);
      for(let i=0;i<18;i++){const a=i/18*TAU+.1,u=span(v,0,.5);if(u<1)Fx.ray(g,q.x,q.y-20,a,30+150*sai(u),60+190*sai(u),4*(1-u)+1,[FOGO[2],FOGO[4],FOGO[5]],.62);}}
    if(v>.3)for(let i=0;i<34;i++){const u=span(v,.3+h(i)*.3,1.1+h(i));if(u<=0||u>=1)continue;g.globalAlpha=1-u;dot(g,q.x+(h(i*3)-.5)*240,q.y-90*h(i*5)-10+50*u,u<.5?FOGO[3]:CINZA[3],2);}g.globalAlpha=1;
  };

  /* ---------- Chama Presa ---------- */
  under.acende_chama=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),v=t-X.hit[1],n=f.n||0;for(let i=0;i<3;i++){const u=(v-i*.08)/.6;if(u>0&&u<1)ring(g,q.x,q.y+3,14+(80+30*n)*sai(u),(14+(80+30*n)*sai(u))*.47,FOGO[5-i],.1+u*.7,i,2);}if(v>0&&v<1.3)for(let i=0;i<16+n*6;i++){const a=h(i)*TAU,r=(20+34*h(i*3))*(1+n*.25);S.kit.lingua(g,q.x+Math.cos(a)*r,q.y+3+Math.sin(a)*r*.45,(12+12*h(i*5))*(1-v/1.3),3.4,t,i);}};
  over.acende_chama=(g,f,t,E)=>{
    const X=f.T,o=E.p(f.home),q=E.p(f.c),d=q.x<o.x?-1:1,m=cabeca(o,d),n=f.n||0,p={x:q.x,y:q.y-16};
    const s=span(t,X.sopra,X.sopra+.52);if(s>0&&s<1){const L=[];for(let i=0;i<110;i++){const u=s*1.9-h(i)*.9;if(u<=0||u>=1)continue;const w=(3+20*u)*(h(i*3)-.5)*2;L.push([lerp(m.x+d*9,q.x+d*10,u),lerp(m.y,p.y,u)+w*.7+Math.sin(u*9+i)*2-6*u*h(i*9),(2.4+(6+n*1.6)*Math.sin(u*Math.PI*.8))*(.6+.6*h(i*5)),u]);}
      for(const [k,z]of[[1,1.15],[2,.92],[3,.66],[5,.3]])for(const [x,y,r,u]of L)if(k<5||u<.6)bola(g,x,y-(k-1),r*z,FOGO[k]);} // sopro de fogo que se abre
    BATE(g,p,t-X.hit[0],{big:1.5,seed:3});
    const k=span(t,X.junta,X.hit[1]-.24),vai=span(t,X.hit[1]-.24,X.hit[1]);if(k>0&&t<X.hit[1]){const r=(6+9*k+n*4)*(1+.08*Math.sin(t*40)),x=lerp(m.x,p.x,vai*vai),y=lerp(m.y-14*k,p.y,vai*vai);glow(g,x,y,r*4,'#ff8a34',.7);fogueira(g,x,y,r*1.35,r*1.35,t,{quente:.5});for(let i=0;i<9;i++){const u=(t*2+h(i))%1;dot(g,x+(h(i*3)-.5)*r*2,y-r*.6-u*20,FOGO[u<.5?4:2],2);}}
    const v=t-X.hit[1];if(v>=0){const k=clamp(v/.6),r=(26+9*n)*sai(v*3)+12;if(k<1)fogueira(g,p.x,p.y,r*1.3,r,t,{oco:entra(k)*1.15,quente:1-k});estrela(g,p.x,p.y,v,FOGO,2.4+n*.4);sparks(g,p.x,p.y,v,{n:46+n*16,c:FOGO,v:210+n*30,seed:5,up:130,life:1});fumaca(g,p.x,p.y,v-.1,{n:40,r:60,alto:80,life:1});glow(g,p.x,p.y,120+n*24,'#ffa04a',.9-v*1.8);}
  };

  /* ---------- Mariposa Oca ---------- */
  // Asas de papel queimado em volta de um corpo vazio. bate: abertura das asas (-1 a 1); abre: a casca do peito se abre para beber.
  const cor=(v,p)=>p[clamp(F(v),0,5)];
  function mariposa(g,x,y,bate,{abre=0,flash=false,time=0,branca=0}={}){
    const C=Math.cos(bate*1.15),Sn=Math.sin(bate*1.15),px=(X,Y,c,w=1,hh=1)=>dot(g,x+X,y+Y,flash?'#fff1cf':c,w,hh);
    const asa=(s,L,longe)=>{const X=Math.max(3,R(L*Math.max(.16,C)));for(let i=2;i<=X;i++){const a=i/X,sobe=-a*L*Sn*.72;
      const t0=-(4+20*a**.62*(1-Math.max(0,a-.72)*2.1)),b0=3-7*a+3*Math.sin(a*9),t1=1,b1=a<.74?7+17*Math.sin(Math.min(1,a/.74)*2.7+.1)+(a>.42&&a<.56?7:0):0;
      const col=(v,de,ate,baixo)=>{const n=h(F(a*L/2)*3.1+F(v/2)*7.7+(baixo?50:0)),borda=Math.min(v-de,ate-v,(1-a)*L),olho=Math.hypot((a-(baixo?.42:.56))*L,v-(baixo?13:-12)),veia=Math.abs(Math.sin(a*(baixo?7:9)+v*.16))<.13;
        if(borda<2.4&&n>.62||n>.965&&a>.3)return; // furos e beira roída
        let c=borda<1.7?(n>.36?FOGO[1]:CINZA[0]):cor(1.9+(longe?-.7:.3)+(n-.5)*1.1-(veia?1.1:0)+(1-a)*.7+(v<0?.4:-.2),CINZA);if(borda<2.6&&F(time*5+n*20)%7===0)c=FOGO[2];
        if(olho<(baixo?3.2:5.4))c=olho<(baixo?1.2:2.2)?BREU[0]:olho<(baixo?2.2:3.7)?LUA[4]:CINZA[0];px(s*i,v+sobe,c);};
      for(let v=R(t0);v<=b0;v++)col(v,t0,b0,false);for(let v=t1;v<=b1;v++)if(v>b0)col(v,t1,b1,true);}};
    asa(1,24,true);asa(-1,27,false);
    for(let v=-9;v<16;v++){const k=(v+9)/25,w=k<.34?4.2+1.6*Math.sin(k*9):4.6*(1-k)+.8;for(let u=-R(w+abre*2);u<=w+abre*2;u++){const e=Math.abs(u)/(w+abre*2+.4),oco=e<.55+abre*.25&&k>.16&&k<.8;px(u,v,oco?(v%4===0&&abre<.5?CINZA[1]:BREU[0]):e>.86?CINZA[0]:cor(2.6-u*.35+(v%4===0?-1:0),CINZA));}}
    if(abre>0){glow(g,x,y+1,16*abre,'#ffd890',.5*abre);dot(g,x-1,y,FOGO[4],3,3);}
    for(let j=0;j<9;j++){const w=3.8*Math.sqrt(1-((j-4)/5)**2);for(let u=-R(w);u<=w;u++)px(u-1,-17+j,cor(3.1-u*.4-(j>5?1:0),CINZA));}
    px(-5,-14,LUA[5],2,3);px(1,-14,LUA[4],2,3);
    for(const s of[-1,1])for(let i=0;i<13;i++){const X=-1+s*(1+i*.8),Y=-18-i*.85-Math.sin(i*.25)*2;px(X,Y,CINZA[3]);if(i>2&&i%2)px(X+s,Y+1,CINZA[4],s>0?3:1,1),px(X-(s>0?0:2),Y+1,CINZA[2],2,1);} // antenas de pluma
  }
  const po=(g,x,y,time,id,n=7)=>{for(let i=0;i<n;i++){const k=(time*.6+h(i+id))%1;g.globalAlpha=(1-k)*.8;dot(g,x+(h(i*3+id)-.5)*36+Math.sin(k*6+i)*4,y+4+k*26,i%4?CINZA[4]:FOGO[3],k<.5?2:1,1);}g.globalAlpha=1;};
  Art.register('mariposaoca',{rosto:g=>mariposa(g,13,20,.1),head:[0,-62],draw(g,e,q,w,reduced){
    const time=reduced?0:w.time,f=w.battle?.foes.find(x=>x.e===e),flip=M.worldToScreen(e.face||e.dir||{x:-1,y:0}).x>0,flash=w.time-(e.hitAt??-9)<.08,m=e.dying>=0?clamp(e.dying/.7):0,st=e.state,cena=st==='cena',[clip,k]=cena?e.clip:st==='bebe'?['bebe',(time*.8)%1]:[st,0],caida=st==='caida';
    if(e.hide||m>=1)return;const flut=caida?0:Math.sin(time*2.3+(e.id||0))*2.5,z=caida?6:20+flut+(e.lift||0),fase=cena?k*TAU:time*(st==='stagger'?26:15)+(e.id||0);
    let dx=0;if(f?.recoil>0)dx=R(M.worldToScreen(f.recoilDir).x*4*f.recoil/.18);if(caida||st==='stagger')dx+=R(Math.sin(time*38));
    sombra(g,q.x,q.y,(15-Math.min(7,z*.08))*(1-m),.42);const x=R(q.x+dx),y=R(q.y-z-12+m*m*10);
    let bate=.35+.75*Math.sin(fase),abre=0;if(clip==='bebe'){bate=.2+.2*Math.sin(k*30);abre=Math.sin(Math.PI*clamp(k*1.1));}if(clip==='sacode')bate=.5+.65*Math.sin(k*TAU*2);if(caida)bate=-.35+.12*Math.sin(time*22);
    g.save();g.globalAlpha=1-m;if(flip){g.translate(x*2,0);g.scale(-1,1);}mariposa(g,x,y,bate,{abre,flash,time:w.time});g.restore();
    if(e.dying>=0){for(let i=0;i<30;i++){const u=clamp(m*1.4-h(i)*.4);g.globalAlpha=1-u;dot(g,x+(h(i*3)-.5)*(44+20*u),y+(h(i*5)-.5)*30+u*u*30,i%4?CINZA[2+i%3]:FOGO[3],3,2);}g.globalAlpha=1;return;}
    if(!reduced)po(g,x,y,time,e.id||0,clip==='sacode'?18:7);
    if(e.cheia>0)glow(g,x,y+1,18,'#ffb45c',.4*Math.min(1,e.cheia)); // a luz bebida brilha por dentro da casca
  },light(){}});

  under.oca_bebe=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),k=span(t,X.hit[0],X.hit[1])*(1-span(t,X.back,X.home));if(k>0)sombra(g,q.x,q.y+2,30*k,.45*k);};
  over.oca_bebe=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.c),s=E.p(f.stop),d=q.x<s.x?1:-1,p={x:q.x,y:q.y-18};
    if(t>X.giro&&t<X.hit[0]+.2)emVolta(g,E,q,(g,frente)=>{for(let i=0;i<34;i++){const u=span(t,X.giro,X.desce)-i*.014;if(u<=0)continue;const a=u*TAU*1.25+(d>0?0:Math.PI);if((Math.sin(a)>=0)!==frente)continue;const r=lerp(64,20,u);dot(g,q.x+Math.cos(a)*r,q.y-34+Math.sin(a)*r*.4+i*.5,i%5?CINZA[4]:FOGO[3],i<10?2:1);}}); // a poeira das asas fica no ar, em volta
    const k=span(t,X.hit[0]-.1,X.back);if(k>0&&k<1)for(let i=0;i<22;i++){const u=(k*2.4+h(i))%1;dot(g,lerp(q.x,q.x+d*17,u)+Math.sin(u*9+i)*3,lerp(q.y-14,q.y-32,u),FOGO[i%3?4:5],u<.5?2:1);} // o calor sai dela em fios de luz
    X.hit.forEach((a,i)=>BATE(g,p,t-a,{c:LUA,big:i?1.4:1,seed:i+5}));
  };
  under.oca_cinza=(g,f,t,E)=>{const X=f.T,q=E.p(f.c);X.hit.forEach((a,i)=>{const k=span(t,a-.36,a);if(k>0&&k<1)sombra(g,q.x+[-8,8,0][i],q.y+[2,-2,1][i],5+8*k,.2+.3*k);const v=t-a;if(v>0&&v<1)for(let j=0;j<9;j++){g.globalAlpha=1-v;dot(g,q.x+[-8,8,0][i]+(h(j,i)-.5)*26,q.y+2+(h(j*3,i)-.5)*10,CINZA[1+j%3],3,1);}g.globalAlpha=1;});};
  over.oca_cinza=(g,f,t,E)=>{const X=f.T,q=E.p(f.c),o=E.p(f.alto),m={x:o.x,y:o.y-56};
    X.rel.forEach((r,i)=>{const a=X.hit[i],p={x:q.x+[-8,8,0][i],y:q.y-12},big=i===2;for(let j=0;j<(big?34:20);j++){const u=span(t,r+h(j,i)*.08,a+h(j*3,i)*.06);if(u<=0||u>=1)continue;const b=(h(j*5,i)-.5)*(big?46:28);dot(g,lerp(m.x+b,p.x+b*.3,u),lerp(m.y,p.y,u*u)-arco(u,8),j%5?CINZA[3+j%3]:FOGO[3],u<.6?3:2,2);}const v=t-a;BATE(g,p,v,{c:LUA,big:big?1.5:.9,seed:i+4});fumaca(g,p.x,p.y+6,v,{n:big?24:12,r:big?38:22,alto:26,seed:i*3,life:.7});});};
  root.AuroraLabBossArt={mariposa,olhos,fumaca,fita};
})(window);

/* Cenas dos golpes dos companheiros e dos golpes conjuntos (0.52): junta os quadros pintados por
 * tools/battle-frames/golpes.py (assets/golpes-*.png, recortes em strike-atlas.js) no lugar e na hora que
 * companion-moves.js marca. O tempo da cena é o relógio da ação, então tudo para junto no impacto.
 *  - over: por cima dos personagens; under: no chão e atrás deles.
 * Tudo em pontos inteiros; o que gira ou diminui já vem pintado em cada posição. */
(function(root){
  'use strict';
  const Atlas=root.AuroraStrikeAtlas,Fx=root.AuroraBattleFx,Pets=root.AuroraPets,src=document.currentScript?.src||location.href;
  const FILE={fire:'fogo',water:'agua',wind:'vento',earth:'terra',glass:'vidro',wine:'vinho',rose:'rosa',moon:'lua',wild:'mato'},TAU=Math.PI*2,R=Math.round,{dot,ring,ray,hash:h}=Fx;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,span=(t,a,b)=>clamp((t-a)/(b-a)),sai=k=>1-(1-clamp(k))**3,smooth=k=>{k=clamp(k);return k*k*(3-2*k);};
  const GLASS=['#4c1c48','#9c4270','#e07ba4','#ffb8cc','#ffe4ea','#ffffff'],WINE=['#3c0f2e','#7c264a','#b8455e','#f0a080','#ffe8d8','#ffffff'],WILD=['#2e1a18','#5c3420','#cc8a3a','#f0c468','#fff0b8','#ffffff'],MOON=['#2a2240','#5c4a6a','#a08a8c','#e0cc98','#fff2c4','#ffffff'],ROSE=['#3c0a20','#7c1830','#b83044','#e86058','#ffc0a4','#ffffff'],tones=el=>el==='glass'?GLASS:el==='wine'?WINE:el==='rose'?ROSE:el==='moon'?MOON:el==='wild'?WILD:Pets.ELEMENTS[el].tones,sheets={}; // vidro e pétala: a Orquídea Ceifeira; vinho e vitral: o Caracol; rosa e espinho: o Cavaleiro; pena e luar: a Mãe-da-Lua
  function load(el){
    if(sheets[el])return sheets[el].wait;
    const s=sheets[el]={img:new Image(),ok:false};
    s.wait=new Promise(done=>{s.img.onload=()=>{s.ok=true;done(true);};s.img.onerror=()=>done(false);});
    s.img.src=new URL('assets/golpes-'+FILE[el]+'.png?v=0.63.0',src).href;
    return s.wait;
  }
  /* ---------- Ferramentas ---------- */
  // Quadro i do efeito com a âncora em (x, y).
  function put(g,el,name,i,x,y,flip=false){
    const s=sheets[el],q=Atlas[FILE[el]][name][i];if(!s?.ok||!q||!q[2])return;
    const [sx,sy,w,hh,dx,dy]=q;
    x=R(x);y=R(y);
    if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(s.img,sx,sy,w,hh,dx,y+dy,w,hh);g.restore();}
    else g.drawImage(s.img,sx,sy,w,hh,x+dx,y+dy,w,hh);
  }
  // Cresce a partir do chão com a beira irregular: fatias de 5 pontos, cada uma até uma altura.
  function brota(g,el,name,i,x,y,alto,t){
    const s=sheets[el],q=Atlas[FILE[el]][name][i];if(!s?.ok||!q||!q[2]||alto<=0)return;const [sx,sy,w,hh,dx,dy]=q;
    for(let c=0;c<w;c+=5){const a=alto-9+10*Math.sin(c*.31+t*9)+13*h((c/5|0)+Math.floor(t*14)*3),corta=Math.max(0,R(-dy-a));if(corta<hh)g.drawImage(s.img,sx+c,sy+corta,Math.min(5,w-c),hh-corta,R(x)+dx+c,R(y)+dy+corta,Math.min(5,w-c),hh-corta);}
  }
  // Jato pintado na horizontal que liga dois pontos: colunas de 2 pontos, cada uma na sua altura (nada gira nem borra).
  function jato(g,el,name,i,a,b,L){
    const s=sheets[el],q=Atlas[FILE[el]][name][i];if(!s?.ok||!q||!q[2])return;const [sx,sy,w,hh,dx,dy]=q,d=b.x<a.x?-1:1,D=Math.max(24,Math.abs(b.x-a.x)),k=D/L;
    for(let c=Math.floor(dx*k/2)*2;c<(dx+w)*k;c+=2){const o=clamp(R(c/k)-dx,0,w-2);g.drawImage(s.img,sx+o,sy,2,hh,R(a.x)+d*c-(d<0?2:0),R(lerp(a.y,b.y,c/D))+dy,2,hh);}
  }
  const count=(el,name)=>Atlas[FILE[el]][name].length;
  // Toca uma vez, a tantos quadros por segundo; from e n recortam a sequência.
  function once(g,el,name,x,y,t,fps,{flip=false,from=0,n=count(el,name)-from}={}){const i=Math.floor(t*fps);if(t>=0&&i<n)put(g,el,name,from+i,x,y,flip);}
  // Tufo (chama, água, neve, poeira): idade de 0 a 1 percorre uma das variantes.
  const PER={fire:{tufo:[9,3]},water:{tufo:[8,2],neve:[9,2]},earth:{tufo:[9,3]},glass:{tufo:[8,3]},wine:{tufo:[8,3]},rose:{tufo:[8,3]},moon:{tufo:[8,3]},wild:{tufo:[9,3],nuvem:[9,3]}};
  function tuft(g,el,x,y,k,seed=0,name='tufo'){if(k<0||k>=1)return;const [n,v]=PER[el][name];put(g,el,name,Math.floor(h(seed*1.7)*v)*n+Math.floor(k*n),x,y,h(seed*3.1)>.5);}
  // Punhado que estoura em roda: cada tufo com sua direção, velocidade e atraso.
  function burst(g,el,x,y,t,{n=10,v=60,flat=.5,rise=14,life=.6,seed=1,name='tufo',r0=4,late=.1}={}){
    for(let i=0;i<n;i++){const a=(i+h(seed+i)*.8)/n*TAU,d=h(seed*3+i)*late,k=(t-d)/(life*(.7+.5*h(i*5+seed)));if(k<0||k>=1)continue;const r=r0+v*(.5+.7*h(i*2+seed))*sai(k)*life;tuft(g,el,x+Math.cos(a)*r,y+Math.sin(a)*r*flat-rise*k*(.4+h(i+seed)),k,i+seed,name);}
  }
  // Fagulhas com peso.
  function sparks(g,x,y,t,{n=16,v=95,seed=1,c,life=.7,grav=230,up=40,size=2}={}){if(t<0||t>life)return;for(let i=0;i<n;i++){const l=life*(.5+.5*h(i*7+seed));if(t>l)continue;const a=h(i*3.3+seed)*TAU,s=v*(.35+.75*h(i+seed)),k=t/l;dot(g,x+Math.cos(a)*s*t,y+Math.sin(a)*s*.62*t-up*t+grav*t*t*.5,c[k<.35?c.length-1:k<.7?c.length-2:1],k<.45&&i%3===0?size:1);}}
  // Labareda baixa: base larga, ponta fina que chicoteia e se solta.
  function lingua(g,x,y,H,W,t,seed){const T=tones('fire');H=R(H);if(H<3)return;
    for(let j=0;j<H;j++){const k=j/H,w=W*(k<.18?.7+k*1.7:(1-k)**.85),cx=x+Math.sin(j*.24-t*13+seed*5)*k*k*W*.9;if(w<.5)continue;
      dot(g,cx-w,y-j,T[1],R(w*2)+1,1);if(w>1)dot(g,cx-w*.72,y-j,T[2],R(w*1.44),1);if(k<.62&&w>1.4)dot(g,cx-w*.45,y-j,T[3],R(w*.9),1);if(k<.36&&w>2)dot(g,cx-w*.22,y-j,T[4],Math.max(1,R(w*.44)),1);}
    const k=(t*2.1+h(seed))%1;dot(g,x+Math.sin(seed*9+t*4)*4,y-H*.8-k*14,T[k<.5?4:2]);}
  function cristais(g,x,y,t,grande){once(g,'water',grande?'cristalG':'cristal',x,y,t,grande?13:14);const w=grande?46:22;for(let i=0;i<(grande?12:6);i++){const u=(i+.5)/(grande?12:6)*2-1;tuft(g,'water',x+u*w*(1+t*.5),y+3-Math.abs(u)*4-8*t,(t-h(i)*.12)/(.5+.35*h(i*3)),i+40,'neve');}}
  // Pó de gelo que se abre rente ao chão e fica pairando.
  function poeira(g,x,y,t,{n=60,v=100,seed=1,c=tones('water')}={}){for(let i=0;i<n;i++){const l=.45+.6*h(i*7+seed);if(t<0||t>l)continue;const k=t/l,a=h(i*3.3+seed)*TAU,r=v*(.25+.75*h(i+seed))*sai(k*1.3)*.8;dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.42-(6+30*h(i*5+seed))*k,c[k<.3?5:k<.65?4:3],k<.5&&i%3===0?3:i%2?2:1,k<.5&&i%5===0?2:1);}}
  // Pedaços que giram (penas, folhas, pedras) atirados em arco.
  function debris(g,el,name,x,y,t,{n=8,v=80,up=130,grav=360,seed=1,life=1,floor=0,spin=16}={}){
    const N=count(el,name);if(t<0)return;
    for(let i=0;i<n;i++){const l=life*(.65+.35*h(i*7+seed));if(t>l)continue;const a=h(i*3.7+seed)*TAU,s=v*(.4+.7*h(i+seed*2)),z=(up*(.5+.6*h(i*5+seed)))*t-grav*t*t*.5,yy=Math.sin(a)*s*t*.45-z;const r0=16*h(i*11+seed),px=x+Math.cos(a)*(s*t+r0),py=y+Math.sin(a)*r0*.6+Math.min(yy,Math.sin(a)*s*t*.45+floor);
      if(name==='pedra'&&i%3){const m=2+R(h(i*9)*2);dot(g,px-m/2-1,py-m/2-1,'#141220',m+2,m+2);dot(g,px-m/2,py-m/2,'#77808a',m,m);dot(g,px-m/2,py-m/2,'#c9d2cc',m-1,1);continue;}
      put(g,el,name,((Math.floor(t*spin*(.6+h(i)))+i*3)%N+N)%N,px,py);}
  }
  // Fita grossa que segue pontos: três passadas, da borda escura ao miolo claro, afinando na cauda.
  function fita(g,pts,w,cores,taper=1){const n=pts.length;if(n<2)return;
    cores.forEach((c,j)=>{const ww=w*(1-j/cores.length*.92);for(let i=0;i<n-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],L=Math.max(1,Math.hypot(bx-ax,by-ay));for(let q=0;q<L;q+=1.5){const u=(i+q/L)/(n-1),s=Math.max(j?0:1,ww*(taper?u**.7:1));if(s<.7)continue;dot(g,ax+(bx-ax)*q/L-s/2,ay+(by-ay)*q/L-s/2,c,Math.max(1,R(s)));}}});}
  function cometa(g,at,k,w,T,cauda=.55){if(k<=0||k>=1)return;const pts=[];for(let j=16;j>=0;j--)pts.push(at(Math.max(0,k-j/16*cauda)));fita(g,pts,w,[T[1],T[3],T[5]]);
    const [x,y]=pts.at(-1),m=R(w*.75);for(let j=-m-2;j<=m+2;j++)for(let i=-m-2;i<=m+2;i++){const d=Math.hypot(i,j);if(d<=m)dot(g,x+i,y+j,d<m*.6?T[5]:T[4]);else if(d<=m+2&&(i+j+R(k*40)&1))dot(g,x+i,y+j,T[3]);}
    for(let i=0;i<12;i++){const u=k-h(i+R(k*18))*cauda;if(u>0){const [a,b]=at(u);dot(g,a+(h(i*3)-.5)*12,b+(h(i*5)-.5)*12+4,T[i%2?4:3]);}}}
  // Clarão de pontas, para o instante do impacto.
  function estrela(g,x,y,t,c,big=1){const k=t/.16;if(k<0||k>=1)return;for(let i=0;i<10;i++)ray(g,x,y,i*TAU/10+.25+(h(i*3+x)-.5)*.3,0,(i%2?13:30)*(.75+.5*h(i+y))*big*(.5+.5*sai(k*2)),(1-k)*(i%2?2.4:3.2)*Math.sqrt(big),[c[3],c[5],c[5]],.8);const m=R(4*big*(1-k));for(let j=-m;j<=m;j++){const w=R(Math.sqrt(m*m-j*j));dot(g,x-w,y+j,c[5],w*2+1,1);}}
  const corpo=(q,foe)=>({x:q.x+(foe.def.hit?.[0]??0),y:q.y-(foe.def.hit?.[1]??15)});

  /* ---------- Golpes ---------- */
  const over={},under={};
  over.emberling=(g,f,t,E)=>{
    const T=tones('fire'),o=E.p(f.home),d=f.face,[rel]=f.T.rel,[hit]=f.T.hit,foe=corpo(E.p(f.foe.home),f.foe),big=f.foe.def.boss;
    const peito={x:o.x+d*13,y:o.y-25},boca={x:o.x+d*21,y:o.y-17};
    if(t<rel){ // o ar em brasa é puxado para dentro do peito
      for(let i=0;i<26;i++){const k=(t*2.3+h(i))%1,a=h(i*3.1)*TAU+k*1.4,r=(1-k)*(30+26*h(i*5));if(t>.06)dot(g,peito.x+Math.cos(a)*r,peito.y+Math.sin(a)*r*.75,T[k<.4?2:k<.75?3:4],k>.55&&i%2?2:1);}
      if(t>.2)put(g,'fire','orbe',Math.floor(t*22)%6,peito.x+d*6,peito.y+1);
      return;
    }
    const at=k=>({x:lerp(boca.x,foe.x,k),y:lerp(boca.y,foe.y,k)-Math.sin(k*Math.PI)*13});
    for(let i=0;i<24;i++){const e=rel+i*(hit-rel)/24,q=at((e-rel)/(hit-rel));if(t>=e)tuft(g,'fire',q.x+(h(i)-.5)*10,q.y+(h(i*3)-.5)*11-(8+20*h(i*5))*(t-e),(t-e)/(.24+.3*h(i*7)),i);}
    for(let i=0;i<7;i++)tuft(g,'fire',boca.x+d*(i*5+30*(t-rel))+(h(i)-.5)*4,boca.y+(h(i*2)-.5)*9,(t-rel-i*.012)/.32,i+40); // língua de fogo na boca
    if(t<hit){const q=at((t-rel)/(hit-rel));for(let i=0;i<4;i++)put(g,'fire','orbe',(Math.floor(t*24)+i)%6,q.x-d*i*4,q.y+(i-1.5)*(i%2?2:-2));return;}
    const v=t-hit,q=E.p(f.foe.e);once(g,'fire',big?'estouro':'estouroP',big?foe.x:q.x,q.y+4,v,20);
    sparks(g,foe.x,foe.y,v,{n:26,v:150,c:T,life:.8,up:70});
    if(t>1.02)for(let i=0;i<4;i++)put(g,'fire','tufo',6+Math.min(2,Math.floor((t-1.02)*8)),boca.x-d*4+Math.sin(i*2+t*4)*3,boca.y-6-i*6-(t-1.02)*26);
  };
  over.fuligem=(g,f,t,E)=>{
    const T=tones('fire'),o=E.p(f.home),[rel]=f.T.rel,[hit]=f.T.hit,z=34*smooth(t/.5),c={x:o.x,y:o.y-z-20},N=9,d=f.face;
    if(t<.5)for(let i=0;i<10;i++)tuft(g,'fire',o.x+(h(i)-.5)*34,o.y-6-z*h(i*3),.62+(t*1.3+h(i*2))%.38,i); // fuligem que se solta das asas
    for(let i=0;i<N;i++){
      const foe=f.list[i%f.list.length],a=-Math.PI*(.08+.84*(i+.5)/N),born=.4+i*.03,go=rel+(i%3)*.03,land=hit+(i%3)*.03,q=E.p(foe.home),alvo=corpo(q,foe);
      const r=40*sai((t-born)/.16),P={x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r*.86};alvo.x+=(h(i)-.5)*14;alvo.y+=(h(i*3)-.5)*12;
      if(t<born)continue;
      if(t<go){ // armada no leque: aponta para o alvo quando o corvo abre a boca
        const vira=smooth((t-rel+.2)/.14),ang=a*(1-vira)+Math.atan2(alvo.y-P.y,alvo.x-P.x)*vira;put(g,'fire','pena',((R(ang/TAU*16)%16)+16)%16,P.x,P.y);
        if((Math.floor(t*30)+i)%5===0)dot(g,P.x,P.y-4,T[4]);continue;}
      const at=k=>({x:lerp(P.x,alvo.x,k),y:lerp(P.y,alvo.y,k)-Math.sin(k*Math.PI)*8}),k=(t-go)/(land-go);
      if(k<1){const pts=[];for(let j=7;j>=0;j--){const q=at(Math.max(0,k-j*.05));pts.push([q.x,q.y]);}fita(g,pts,5,[T[1],T[2],T[4]]);const q=at(k);put(g,'fire','pena',((R(Math.atan2(alvo.y-P.y,alvo.x-P.x)/TAU*16)%16)+16)%16,q.x,q.y);}
      else if(i>=f.list.length)burst(g,'fire',alvo.x,alvo.y,t-land,{n:4,v:40,seed:i,life:.4,rise:12});
    }
    f.list.forEach((foe,i)=>{const q=E.p(foe.e);once(g,'fire','estouroP',q.x+(foe.def.boss?-20:0),q.y+3-(foe.def.boss?8:0),t-hit-i*.04,20);sparks(g,q.x,q.y-14,t-hit-i*.04,{n:12,c:T,seed:i+5});});
    if(t>hit)for(let i=0;i<22;i++){const u=(t-hit)*.8+h(i)*.3,q=E.p(f.list[i%f.list.length].home);if(u<1)dot(g,q.x+(h(i*3)-.5)*70+Math.sin(t*4+i)*5,q.y-54+u*56,i%4?'#2b1a2a':T[2],i%3?1:2);} // cinza que cai
  };
  over.nivea=(g,f,t,E)=>{
    const T=tones('water'),o=E.p(f.home),s=E.p(f.stop),[rel]=f.T.rel,[hit]=f.T.hit,q=corpo(E.p(f.foe.home),f.foe);
    if(t<rel)for(let i=0;i<14;i++){const k=(t*2.6+h(i))%1,a=h(i*3)*TAU;dot(g,o.x+Math.cos(a)*(1-k)*30,o.y-4+Math.sin(a)*(1-k)*11,T[k<.5?3:4],k>.6?2:1,1);}
    burst(g,'water',o.x,o.y,t-rel,{n:9,v:46,flat:.36,rise:8,life:.5,name:'neve',seed:3});
    for(let i=0;i<22;i++){const k=clamp(i/21+(h(i*7)-.5)*.06),e=rel+k*.3;tuft(g,'water',lerp(o.x,s.x,k)+(h(i)-.5)*12,lerp(o.y,s.y,k)-16-Math.sin(k*Math.PI)*34+(h(i*3)-.5)*17+(14+26*h(i*5))*(t-e),(t-e)/(.26+.34*h(i*9)),i,'neve');}
    if(t>rel&&t<rel+.7)for(let i=0;i<40;i++){const k=h(i*2.1),v=t-rel-k*.3;if(v>0&&v<.45)dot(g,lerp(o.x,s.x,k)+(h(i)-.5)*20,lerp(o.y,s.y,k)-16-Math.sin(k*Math.PI)*34+(h(i*3)-.5)*22+60*v*v,T[v<.2?5:3],i%4?1:2);}
    // A mandíbula de gelo se abre em volta do alvo e fecha com a mordida.
    const L=[[hit-.22,0],[hit-.15,1],[hit-.08,2],[hit-.03,3],[hit,4],[hit+.12,5]];let n=-1;for(const [at,i] of L)if(t>=at)n=i;if(t>hit+.24)n=6+Math.floor((t-hit-.24)*18);
    if(n>=0&&n<count('water','presas'))put(g,'water','presas',n,q.x,q.y);
    if(t>hit){const v=t-hit;estrela(g,q.x,q.y,v,T,.9);sparks(g,q.x,q.y,v-.2,{n:22,v:130,c:T,seed:4});burst(g,'water',q.x,q.y+8,v-.2,{n:9,v:70,name:'neve',seed:9,life:.7});}
    burst(g,'water',o.x,o.y,t-1.2,{n:7,v:34,flat:.36,rise:4,life:.4,name:'neve',seed:12});
  };
  over.espira=(g,f,t,E)=>{
    const T=tones('water'),d=f.face,o=E.p(f.home),z=16*smooth(t/.4),c={x:o.x,y:o.y-z-14},boca={x:c.x+d*17,y:c.y+2},q=corpo(E.p(f.foe.home),f.foe),g0=E.p(f.foe.e);
    if(t<f.T.rel[0]){ // a água sobe do chão em espiral e vira uma esfera na frente da concha
      const k=smooth(t/.5);
      for(let s=0;s<2;s++){const pts=[];for(let j=0;j<16;j++){const u=j/15,a=s*Math.PI+u*5+t*13,r=(30*(1-u*.7))*k;pts.push([c.x+Math.cos(a)*r+d*17*u,c.y+18*(1-u)+Math.sin(a)*r*.36]);}fita(g,pts,4.5*k,[T[1],T[3],T[4]]);}
      const r=R(8*smooth((t-.16)/.32));for(let j=-r;j<=r;j++){const s=R(Math.sqrt(r*r-j*j)+Math.sin(t*30+j)*.7);dot(g,boca.x-s-1,boca.y+j,T[0],s*2+2,1);dot(g,boca.x-s,boca.y+j,T[j<-r*.2?4:j<r*.4?3:2],s*2,1);}if(r>3){dot(g,boca.x-r*.5,boca.y-r*.5,T[5],3,2);dot(g,boca.x+r*.3,boca.y+r*.4,T[4],2,1);}
      return;
    }
    f.T.rel.forEach((rel,i)=>{
      const hit=f.T.hit[i],a=clamp((t-rel)/(hit-rel)),b=clamp((t-hit-.1)/.14);if(t<rel||b>=1&&t>hit+.7)return;
      if(b<1){const pt=(u,s)=>{const w=Math.sin(u*15-t*46+s*Math.PI)*5*Math.sin(Math.PI*clamp(u*.9+.1));return[lerp(boca.x,q.x,u),lerp(boca.y,q.y,u)+w-Math.sin(u*Math.PI)*6];};
        const run=s=>{const pts=[];for(let j=0;j<=18;j++)pts.push(pt(lerp(b,a,j/18),s));return pts;},core=[];for(let j=0;j<=10;j++){const u=lerp(b,a,j/10);core.push([lerp(boca.x,q.x,u),lerp(boca.y,q.y,u)-Math.sin(u*Math.PI)*6]);}
        const m=1+i*.3;fita(g,core,9*m,[T[0],T[1],T[2]],0);fita(g,run(0),5.5*m,[T[1],T[3],T[4]],0);fita(g,run(1),5.5*m,[T[1],T[3],T[5]],0);
        for(let j=0;j<4;j++)tuft(g,'water',boca.x+d*j*4,boca.y+(h(j+i)-.5)*8,(t-rel-j*.02)/.26,j+i*7);
      }
      const v=t-hit;if(v<0)return;once(g,'water','respingo',q.x,q.y+22,v,20,{flip:!!i});sparks(g,q.x,q.y,v,{n:18,c:T,seed:i+2,v:130});
      if(i)cristais(g,g0.x+(f.foe.def.boss?-10:0),g0.y+(f.foe.def.swims?20:5),v-.02,f.foe.def.boss);
    });
  };
  // Rastro de vento preso a quem voa: usa o caminho já percorrido.
  function rasto(g,E,w,cores,z=16){const pts=(E.pet.echo||[]).map(r=>{const q=E.p(r);return[q.x,q.y-r.z-z];});if(pts.length>2)fita(g,pts,w,cores);}
  function lamina(g,x,y,t,i,flip=false,fps=20){const n=Math.floor(t*fps);if(t>=0&&n<8)put(g,'wind','corte',i*8+n,x,y,flip);}
  function caracois(g,x,y,t,n,seed,r=40){for(let i=0;i<n;i++){const v=t-h(i*3+seed)*.16;if(v<0||v>.4)continue;const a=h(i+seed)*TAU;put(g,'wind','caracol',Math.min(7,Math.floor(v*20)),x+Math.cos(a)*(r*.4+r*sai(v*3)*h(i*5)),y+Math.sin(a)*r*.6*sai(v*3),Math.cos(a)<0);}}
  over.brisa=(g,f,t,E)=>{
    const T=tones('wind'),q=corpo(E.p(f.foe.home),f.foe),o=E.p(f.home);
    rasto(g,E,7,[T[1],T[3],T[5]]);
    if(t<.34)caracois(g,o.x,o.y-14,t,6,2,26);
    f.T.hit.forEach((hit,i)=>{const v=t-hit+.04;lamina(g,q.x,q.y,v,i?1:0,(f.face<0)!==!!i);caracois(g,q.x,q.y,v,i?9:6,i*9+4);sparks(g,q.x,q.y,v,{n:12+i*8,c:T,seed:i+3,v:140,grav:120});debris(g,'wind','folha',q.x,q.y,v,{n:5+i*4,v:90,up:60,grav:120,seed:i+6,life:1,floor:20});});
  };
  over.rajada=(g,f,t,E)=>{
    const T=tones('wind'),o=E.p(f.home),q=corpo(E.p(f.foe.home),f.foe),s=E.p(f.stop),[hit]=f.T.hit,d=f.face;
    if(t<.3)for(let i=0;i<7;i++){const k=((t*3.4+h(i))%1);dot(g,o.x-d*(8+k*24),o.y-2-Math.sin(k*3)*9*h(i*3),T[k<.5?4:2],k<.5?2:1);} // terra raspada
    burst(g,'earth',o.x,o.y,t-.3,{n:7,v:44,flat:.34,rise:6,life:.42,seed:5});
    if(t<.8)rasto(g,E,6,[T[1],T[3],T[5]],10);
    caracois(g,o.x+d*16,o.y-10,t-.3,5,8,30);
    const v=t-hit;if(v<0)return;
    lamina(g,q.x,q.y+4,v,3,d<0,17);lamina(g,q.x+d*6,q.y-2,v-.05,2,d<0,17);estrela(g,q.x,q.y,v,T,1.25);
    ring(g,q.x+d*8,q.y,8+58*sai(v*2.6),(8+58*sai(v*2.6))*.7,T[v<.12?5:3],.3+v*1.6,3,v<.16?2:1);
    caracois(g,q.x+d*22,q.y,v,12,20,62);sparks(g,q.x,q.y,v,{n:26,c:T,v:190,grav:150});debris(g,'wind','folha',q.x,q.y,v,{n:9,v:120,up:70,grav:130,floor:20});
    burst(g,'earth',s.x,s.y,t-1.22,{n:5,v:26,flat:.34,rise:3,life:.36,seed:8});
  };
  const PO=['#454756','#8a6c50','#b89a74','#f0e8c8'];
  over.seixo=(g,f,t,E)=>{
    const d=f.face,o=E.p(f.home),s=E.p(f.stop),[rel]=f.T.rel,[hit]=f.T.hit,q=E.p(f.foe.home),c=corpo(q,f.foe);
    for(let i=0;i<16;i++){const e=.36+i*.018,k=(t-e)/.42;tuft(g,'earth',o.x-d*(10+52*sai(k)*h(i+2)),o.y-3-22*sai(k)*h(i*3),k,i);if(t>e&&t<e+.3)dot(g,o.x-d*(12+190*(t-e)*h(i)),o.y-4-(90*(t-e)-260*(t-e)**2)*h(i*7),'#ffd274',i%2?2:1,1);} // cantando pedra
    for(let i=0;i<20;i++){const k=clamp(i/19+(h(i*7)-.5)*.05),e=rel+Math.sqrt(k)*.2;tuft(g,'earth',lerp(o.x,s.x,k)+(h(i)-.5)*10,lerp(o.y,s.y,k)-2-(6+24*h(i*5))*(t-e)+(h(i*3)-.5)*8,(t-e)/(.26+.4*h(i*9)),i+20);}
    const v=t-hit;if(v>=0){
      const y=q.y+(f.foe.def.swims?22:6);estrela(g,c.x,c.y+4,v,tones('earth'),1.2);
      for(const [x,yy,i,at] of [[-20,-2,0,0],[16,-4,1,.05],[-2,7,2,.03]])once(g,'earth','lasca',q.x+x*(f.foe.def.boss?1.7:1),y+yy,v-at,16,{from:i*10,n:10});
      debris(g,'earth','pedra',c.x,y,v,{n:11,v:110,up:190,life:.95});burst(g,'earth',q.x,y,v,{n:12,v:90,flat:.4,rise:16,life:.6,seed:7});
    }
    burst(g,'earth',o.x+(s.x-o.x)*.28,o.y+(s.y-o.y)*.28,t-1.28,{n:7,v:36,flat:.34,rise:5,life:.36,seed:15});burst(g,'earth',o.x,o.y,t-1.48,{n:6,v:30,flat:.34,rise:4,life:.34,seed:18});
  };
  const VERDE=['#3c5a30','#6f9a44','#b2d066','#c6dd7a','#f0e8c8','#ffffff'];
  over.musgo=(g,f,t,E)=>{
    const d=f.face,o=E.p(f.home),q=E.p(f.foe.home),big=f.foe.def.boss,[rel]=f.T.rel,[hit]=f.T.hit,boca={x:o.x+d*17,y:o.y-10},alvo={x:q.x+(big?-10:0),y:q.y+(f.foe.def.swims?24:6)},pousa=.95;
    if(t<.9)for(let i=0;i<18;i++){const k=(t*1.4+h(i))%1;if(k<t*2.5)dot(g,o.x+(h(i*3)-.5)*36+Math.sin(t*5+i)*3,o.y-14-k*34,VERDE[k<.5?3:1],i%4?1:2);} // esporos
    const at=k=>({x:lerp(boca.x,alvo.x,k),y:lerp(boca.y,alvo.y,k)-Math.sin(k*Math.PI)*66});
    burst(g,'earth',boca.x,boca.y,t-rel,{n:5,v:34,flat:.7,rise:4,life:.3,seed:4});
    if(t>=rel&&t<pousa){const k=(t-rel)/(pousa-rel),pts=[];for(let j=8;j>=0;j--){const p=at(Math.max(0,k-j*.03));pts.push([p.x,p.y]);}fita(g,pts,5,[VERDE[0],VERDE[1],VERDE[2]]);const p=at(k);put(g,'earth','pedra',Math.floor(t*22)%12,p.x,p.y);ring(g,alvo.x,alvo.y,4+9*k,2+4*k,VERDE[2],.3,R(t*20));}
    burst(g,'earth',alvo.x,alvo.y,t-pousa,{n:5,v:26,flat:.4,rise:3,life:.3,seed:6});
    burst(g,'earth',o.x,o.y,t-1.,{n:9,v:52,flat:.36,rise:5,life:.42,seed:9});
    if(t>1.&&t<1.2)ring(g,o.x,o.y,60*sai((t-1)*5),23*sai((t-1)*5),PO[3],(t-1)*3,2,2); // o tombo corre pelo chão
    const v=t-hit+.06;if(v<0)return;
    const i=v<.3?Math.floor(v*20):v<.62?5+Math.floor(v*8)%2:7+Math.floor((v-.62)*15);if(i<count('earth','cogumelo'))put(g,'earth','cogumelo',i,alvo.x,alvo.y);
    if(big)for(const [x,s] of [[-40,0],[34,1]])once(g,'earth','lasca',alvo.x+x,alvo.y-4,v-.06,13,{from:s*10,n:10});
    debris(g,'earth','pedra',alvo.x,alvo.y,v,{n:7,v:80,up:170});sparks(g,alvo.x,alvo.y-40,v-.1,{n:26,c:VERDE,v:90,grav:40,up:20,life:1});burst(g,'earth',alvo.x,alvo.y,v,{n:9,v:70,flat:.4,rise:12,life:.5,seed:3});
  };

  /* ---------- Apoio ---------- */
  under.aid=(g,f,t,E)=>{const q=E.p(f.home);if(f.aid==='tide'){once(g,'water','respingo',q.x,q.y+6,t-.5,15);}
    if(f.aid==='shell')for(const [x,i] of [[-17,0],[16,1]])once(g,'earth','lasca',q.x+x,q.y-4,t-.46,11,{from:i*10,n:10});
    if(f.aid==='shield')once(g,'water','cristal',q.x,q.y-3,t-.46,12);};
  over.aid=(g,f,t,E)=>{
    const T=tones(f.element),o=E.p(f.pet),q=E.p(f.home),v=t-.5;
    if(t<.5)for(let i=0;i<20;i++){const k=(t*2.2+h(i))%1,a=h(i*3)*TAU+k*2,r=(1-k)*34;dot(g,o.x+Math.cos(a)*r,o.y-14+Math.sin(a)*r*.6,T[k<.5?3:5],k>.6?2:1);}
    // A luz sai do companheiro e cruza até a Aurora.
    if(t>.28&&t<.56){const k=smooth((t-.28)/.26),at=u=>[lerp(o.x,q.x,u),lerp(o.y-18,q.y-20,u)-Math.sin(u*Math.PI)*30];cometa(g,at,k,6,T);}
    if(v<0)return;estrela(g,q.x,q.y-20,v,T,.7);
    if(f.aid==='warmth'||f.aid==='veil')Fx.volta(g,E.hero,q.x,q.y,(c,frente)=>{for(let i=0;i<11;i++){const k=(v-h(i)*.3)/.55,a=i/11*TAU+v*5;if((Math.sin(a)>=0)===frente)tuft(c,'fire',q.x+Math.cos(a)*18,q.y-4+Math.sin(a)*6-34*k,f.aid==='veil'?.62+k*.38:k,i);}});
    if(f.aid==='shield')burst(g,'water',q.x,q.y-4,v,{n:8,v:44,name:'neve',flat:.4,rise:14,life:.7});
    if(f.aid==='tide')sparks(g,q.x,q.y-14,v,{n:18,c:T,v:70});
    if(f.aid==='tailwind'||f.aid==='lumes'){Fx.volta(g,E.hero,q.x,q.y,(c,frente)=>{for(let i=0;i<12;i++){const u=v*1.6-i*.07;if(u<0||u>1)continue;const a=i*1.7+u*7;if((Math.sin(a)>=0)===frente)put(c,'wind','caracol',Math.min(7,Math.floor(u*8)),q.x+Math.cos(a)*20,q.y-4-u*40+Math.sin(a)*7,Math.sin(a)>0);}});debris(g,'wind','folha',q.x,q.y-8,v,{n:6,v:50,up:70,grav:70,floor:8});}
    if(f.aid==='shell'){once(g,'earth','lasca',q.x-1,q.y+9,v,11,{from:20,n:10});burst(g,'earth',q.x,q.y+2,v,{n:8,v:44,flat:.4,rise:8,life:.5});}
    if(f.aid==='spores')sparks(g,q.x,q.y-20,v,{n:34,c:VERDE,v:60,grav:-20,up:10,life:.9});
  };

  /* ---------- Técnicas da Aurora ---------- */
  const passo=(f,t,E)=>{const a=E.p(f.home),b=E.p(f.stop),k=span(t,f.T.go,f.T.spin);return{a,b,k,at:u=>[lerp(a.x,b.x,u),lerp(a.y,b.y,u)]};};
  // Giro da Brasa. No chão: a metade de trás do anel e o piso que fica em brasa.
  under.giro=(g,f,t,E)=>{
    const X=f.T,q=E.p(f.stop),T=tones('fire'),n=Math.floor((t-X.spin)*24),v=t-X.solta;
    if(v>0){const some=1-span(v,.5,1.2);for(let i=0;i<90;i++){const a=h(i*3.1)*TAU,r=128*Math.sqrt(h(i*1.7)),nasce=r/128*.3;if(v<nasce||h(i*7+Math.floor(t*12))>some)continue;const c=v-nasce<.12?4:v-nasce<.34?3:2;dot(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.46,T[c],i%4?1:3,1);}}
    if(n>=0&&n<22)put(g,'fire','anelT',n,q.x,q.y+2);
    // Arrancada: labaredas ficam no caminho e uma cauda de fogo corre atrás dela.
    if(t<X.go)return;const {a,k,at}=passo(f,t,E),run=X.spin-X.go,d=E.p(f.stop).x<a.x?-1:1;
    for(let i=0;i<15;i++){const u=i/14*.9,e=t-X.go-u*run;if(e<0||e>.7)continue;const [x,y]=at(u);lingua(g,x+(h(i)-.5)*8,y+2+(h(i*3)-.5)*8,(17+15*h(i*5))*Math.min(1,e/.06)*(1-span(e,.22,.7)),4.4+2.4*h(i),t+i,i);}
    for(let i=0;i<34;i++){const u=(i+h(i))/34*.94,e=t-X.go-u*run,l=.16+.2*h(i*7);if(e<0||e>l)continue;const [x,y]=at(u);tuft(g,'fire',x-d*(4+26*e)+(h(i*7)-.5)*6,y-15+(h(i*5)-.5)*22-22*e,e/l*.7,i);}
    if(k<1)for(let i=0;i<22;i++){const [x,y]=at(Math.max(0,k-h(i*3+Math.floor(t*40))*.4));dot(g,x-d*8,y-16+(h(i*7+Math.floor(t*40))-.5)*30,T[i%2?4:3],i%3?5:11,1);}
  };
  over.giro=(g,f,t,E)=>{
    const X=f.T,T=tones('fire'),{a,b}=passo(f,t,E);
    if(t<X.go+.16){ // o fogo brota em roda dos pés e sobe em duas fitas até a lâmina
      const c=smooth(t/.4)*(1-span(t,X.go,X.go+.16));
      Fx.volta(g,E.hero,a.x,a.y,(g,frente)=>{
        for(let i=0;i<11;i++){const an=i/11*TAU+t*5,s=Math.sin(an);if((s>=0)===frente)lingua(g,a.x+Math.cos(an)*22,a.y+3+s*9,(10+13*h(i)+5*Math.sin(t*13+i*2))*c*(frente?.62:1),3.6+2*h(i*3),t+i,i);}
        for(let j=0;j<2;j++)for(let i=0;i<26;i++){const u=i/25,z=clamp(t/.42)-(1-u)*.5;if(z<0||z>1)continue;const an=j*Math.PI+z*9+t*3,r=(25-13*z),s=Math.sin(an);if((s>=0)!==frente)continue;const w=1+R(u*3*c);dot(g,a.x+Math.cos(an)*r-w/2,a.y-z*46+s*r*.36-w/2,T[u<.3?1:u<.55?2:u<.82?3:5],w);}
      });
      if(t<X.go)for(let i=0;i<30;i++){const u=(t*2.1+h(i))%1,an=h(i*3.1)*TAU+u*1.8,r=(1-u)*(34+34*h(i*5));if(t>.08)dot(g,a.x+Math.cos(an)*r,a.y-24+Math.sin(an)*r*.8,T[u<.4?2:u<.75?3:5],u>.6&&i%2?2:1);}
      estrela(g,a.x,a.y-34,t-.4,T,.9);
    }
    if(t>=X.go)burst(g,'fire',a.x,a.y,t-X.go,{n:8,v:52,flat:.4,rise:8,life:.4,seed:4});
    const v=t-X.spin,n=Math.floor(v*24);if(v<0)return;
    if(n<22)put(g,'fire','anelF',n,b.x,b.y+2);
    if(t<X.solta)for(let i=0;i<24;i++){const u=(t*2.2+h(i))%1,an=h(i*3)*TAU-t*12,r=44+30*u;dot(g,b.x+Math.cos(an)*r,b.y-10-u*48+Math.sin(an)*r*.42,T[u<.35?5:u<.7?3:2],i%3?1:2);}
    // O anel se solta: a onda de fogo varre a roda e cada inimigo vira labareda.
    const s=t-X.solta;if(s<0)return;
    estrela(g,b.x,b.y-18,s,T,1.6);sparks(g,b.x,b.y-16,s,{n:46,c:T,v:240,life:.95,up:80,size:3});
    for(let i=0;i<22;i++){const an=(i+h(i)*.7)/22*TAU,u=(s-h(i*3)*.08)/(.42+.26*h(i*5)),r=54+78*sai(u);if(u>0&&u<1)tuft(g,'fire',b.x+Math.cos(an)*r,b.y-3+Math.sin(an)*r*.46-13*u,u,i+3);}
    f.list.forEach((foe,i)=>{const q=E.p(foe.e),big=foe.def.boss,e=s-.02-i*.04,w=big?34:13,y=q.y+(foe.def.swims?18:4);
      once(g,'fire',big?'estouro':'estouroP',q.x+(big?-10:0),y,e,19,{flip:!!(i%2)});sparks(g,q.x,y-18,e,{n:16,c:T,seed:i+7,v:130,up:70});
      if(e>.18)for(let j=0;j<(big?7:4);j++){const u=(j+.5)/(big?7:4)*2-1;lingua(g,q.x+u*w,y+3-Math.abs(u)*4,(big?26:17)*(.6+.5*h(j+i))*(1-span(e,.4,.95)),4+2*h(j*3),t+j,j+i*5);}
      for(let j=0;j<8;j++){const u=(e*.9+h(j+i*9)*.5);if(e>.1&&u<1)dot(g,q.x+(h(j*5+i)-.5)*w*2.4+Math.sin(t*5+j)*4,y-u*70,T[u<.5?4:u<.8?2:1],j%3?1:2);}});
  };
  // As mesmas pinturas nas técnicas usadas em tempo real, andando pelas salas (room-scene.js).
  function anel(g,quem,q,t,dura,reduced){
    if(!sheets.fire?.ok){load('fire');return false;}
    const T=tones('fire'),fim=Math.max(0,t-dura+.12),n=fim>0?14+Math.floor(fim*24):Math.min(13,2+Math.floor(t*24));if(n>17)return true;
    const i=reduced?Math.min(n,8):n;g.save();if(fim>0)g.globalAlpha=1-fim*5;
    Fx.volta(g,quem,q.x,q.y,(g,frente)=>put(g,'fire',frente?'anelF':'anelT',i,q.x,q.y+1));
    if(!reduced)for(let j=0;j<26;j++){const u=(t*2.1+h(j))%1,a=h(j*3)*TAU-t*12,r=40+22*u;dot(g,q.x+Math.cos(a)*r,q.y-8-u*40+Math.sin(a)*r*.42,T[u<.35?5:u<.7?3:2],j%3?1:2);}
    g.restore();return true;
  }
  function sopro(g,at,t,seed,reduced){
    if(!sheets.water?.ok){load('water');return;}
    for(let i=0;i<(reduced?8:26);i++){const e=h(i*3+seed)*.16,u=(t-e)/(.26+.16*h(i*7));if(u<=0||u>=1)continue;const q=at(sai(u)*(.75+.3*h(i)),(h(i*5+seed)-.5)*2,9+6*h(i*9)*u);tuft(g,'water',q.x,q.y,.3+u*.7,i,'neve');}
    for(let i=0;i<(reduced?0:12);i++){const e=h(i*4+seed)*.18,u=(t-e)/.24;if(u<=0||u>=1)continue;const q=at(u,(h(i*6+seed)-.5)*2,10+8*(h(i)-.5));put(g,'water','caco',Math.floor(t*26+i*5)%12,q.x,q.y);}
  }
  // Sopro Boreal. No chão: a trilha de geada até o alvo, os cristais que ela ergue e a poça gelada embaixo dele.
  const vento=(f,E)=>{const o=E.p(f.home),q=E.p(f.foe.home),c=corpo(q,f.foe),d=c.x<o.x?-1:1;return{o,q,c,d,mao:{x:o.x+d*15,y:o.y-22},big:f.foe.def.boss,nada:f.foe.def.swims};};
  under.sopro=(g,f,t,E)=>{
    const X=f.T,{o,q,big,nada}=vento(f,E),T=tones('water'),v=t-X.rel;if(v<0)return;const some=1-span(t,X.quebra+.05,X.quebra+.45);
    for(let i=0;i<150;i++){const u=h(i*1.3),e=v-u*.3;if(e<0||h(i*5)>some)continue;const L=9+15*u;dot(g,lerp(o.x,q.x,.08+.86*u)+(h(i*3)-.5)*L*1.8,lerp(o.y,q.y,.08+.86*u)+(h(i*7)-.5)*L,T[e<.1?5:i%3?3:4],i%4?2:4,1);}
    if(!nada){g.globalAlpha=some;const n=Math.min(5,Math.floor((t-X.hit[0]+.06)*18));if(n>=0&&big)put(g,'water','geada',n,q.x,q.y+4);g.globalAlpha=1;}
    const N=big?4:3;for(let i=0;i<N;i++){const u=.34+.46*i/(N-1),e=t-X.rel-.06-u*.26,x=lerp(o.x,q.x,u),y=lerp(o.y,q.y,u)+(i%2?7:-6),fim=t-X.quebra-i*.03;if(e<0)continue;const n=fim>0?4+Math.floor(fim*15):Math.min(3,Math.floor(e*20));if(n<12)put(g,'water','cristal',n,x,y,i%2>0);}
  };
  over.sopro=(g,f,t,E)=>{
    const X=f.T,T=tones('water'),{o,q,c,d,mao,big,nada}=vento(f,E),v=t-X.rel;
    if(v<.1){ // a neve do salão vem girando e se junta na mão
      const k=smooth(t/X.rel),fim=v>0?1-v*10:1;
      Fx.volta(g,E.hero,o.x,o.y,(g,frente)=>{for(let i=0;i<5;i++)for(let j=0;j<44;j++){ // cinco fitas de neve miúda
          const u=t*1.5+i*.2-j*.011;if(u<0)continue;const m=u%1,an=i*1.31+m*6.4,s=Math.sin(an),r=(1-m)*(58+14*h(i*7)),q=j/44;if((s>=0)!==frente||u-m>fim*2||h(i*50+j)<q*.6)continue;
          dot(g,lerp(o.x,mao.x,m)+Math.cos(an)*r+(h(j*3+i)-.5)*(1+q*9),lerp(o.y-4-22*h(i*5),mao.y,m)+s*r*.42+(h(j*7+i)-.5)*(1+q*8),T[q<.2?5:q<.5?4:3],q<.3?2:1);}
        for(let i=0;i<9;i++){const u=(t*1.2+i/9)%1,an=h(i*3.1)*TAU+u*5.5,s=Math.sin(an),r=(1-u)*62;if((s>=0)===frente&&u<t*2.6)put(g,'water','caco',Math.floor(t*16+i*5)%12,lerp(o.x,mao.x,u)+Math.cos(an)*r,lerp(o.y-20,mao.y,u)+s*r*.42);}});
      const r=R((2+7*k)*fim+Math.sin(t*34)*.6);for(let j=-r-1;j<=r+1;j++){const s=R(Math.sqrt(Math.max(0,(r+1)*(r+1)-j*j)));dot(g,mao.x-s,mao.y+j,T[2],s*2+1,1);}for(let j=-r;j<=r;j++){const s=R(Math.sqrt(r*r-j*j));dot(g,mao.x-s,mao.y+j,T[j<r*.35?4:3],s*2+1,1);if(Math.abs(j)<r*.55)dot(g,mao.x-R(s*.6),mao.y+j,T[5],R(s*1.1),1);}
      if(k>.5)for(let i=0;i<6;i++)ray(g,mao.x,mao.y,i*TAU/6+t*1.6,r+1,r+3+9*k*(.7+.3*Math.sin(t*22+i)),1.4,[T[3],T[4],T[5]],.8);
    }
    if(v>=0&&v<1){ // a nevasca corre da mão até o alvo, com lascas de gelo e riscos de vento no meio
      estrela(g,mao.x,mao.y,v,T,.9);const alvo={x:c.x+d*(big?16:8),y:c.y+(big?6:2)},onde=u=>[lerp(mao.x,alvo.x,u),lerp(mao.y,alvo.y,u)];
      jato(g,'water','nevasca',Math.floor(v*22),mao,alvo,236);
      for(let i=0;i<18;i++){const e=h(i*3)*.46,u=(v-e)/.27;if(u>0&&u<1){const [x,y]=onde(u),z=(h(i*7)-.5)*(8+46*u);put(g,'water','caco',Math.floor(t*26+i*5)%12,x,y+z);dot(g,x-(d>0?20:-8),y+z,T[4],12,1);}}
      for(let i=0;i<54;i++){const e=h(i*5)*.55,u=(v-e)/.24;if(u>0&&u<1.1){const [x,y]=onde(u),z=(h(i*9)-.5)*(12+66*u);dot(g,x,y+z,T[i%3?4:5],i%4?4:10,1);}}
    }
    // O gelo fecha em volta do alvo, segura e se parte.
    const s=t-X.hit[0]-.02,fim=t-X.quebra,bx=q.x+(big?-8:0),by=q.y+(nada?20:big?6:5);if(s<0)return;
    if(fim<0){
      put(g,'water',big?'cristalG':'cristal',Math.min(3,Math.floor(s*15)),bx,by);
      const w=big?58:26,z=big?92:50;for(let i=0;i<6;i++){const p=(Math.floor(t*9)+i*4)%23;if(p>2)continue;const x=bx+(h(i*9+Math.floor(t*2))-.5)*w*1.3,y=by-10-z*.7*h(i*4),m=p===1?4:2;dot(g,x-m,y,T[5],m*2+1,1);dot(g,x,y-m,T[5],1,m*2+1);}
      for(let i=0;i<40;i++){const u=(s*.55+h(i))%1;dot(g,bx+(h(i*3)-.5)*w*2.4+Math.sin(t*2+i)*5,by+6-u*z,T[i%3?3:5],i%5?1:2);} // frio que sobe do gelo
      if(fim>-.14)for(let i=0;i<5;i++)ray(g,bx,by-z*.42,i*TAU/5+.4,2,(fim+.14)/.14*w*.8,1.3,[T[4],T[5],T[5]],.7); // as trincas correm antes de ele se abrir
      return;}
    const n=4+Math.floor(fim*13);if(n<12)put(g,'water',big?'cristalG':'cristal',n,bx,by);
    estrela(g,bx,by-(big?40:20),fim,T,big?1.7:1.2);debris(g,'water','caco',bx,by-(big?34:18),fim,{n:big?26:15,v:big?170:120,up:150,grav:380,life:.85,seed:3,floor:26});
    sparks(g,bx,by-(big?40:20),fim,{n:34,c:T,v:big?210:150,life:.8,up:50});poeira(g,bx,by-4,fim,{n:big?100:56,v:big?130:84,seed:11});
  };

  /* ---------- Golpes conjuntos ---------- */
  // Abertura: o chão solta luz, o companheiro entrega a dele e a Aurora a recebe na lâmina.
  function entrega(g,f,t,E){
    const el=f.element,T=tones(el),a=E.p(f.home),b=E.p(f.pet);if(t>1.1)return;
    if(t<.95)for(const [q,s,quem] of [[a,0,E.hero],[b,50,E.pet]])Fx.volta(g,quem,q.x,q.y,(g,frente)=>{
    for(let i=0;i<22;i++){const k=(t*1.3+h(i+s))%1,an=h(i*3+s)*TAU,r=16+16*h(i*5+s);if(k<t*3&&(Math.sin(an)>=0)===frente)dot(g,q.x+Math.cos(an)*r,q.y+Math.sin(an)*r*.4-k*k*58,T[k<.3?2:k<.65?4:5],i%4?1:2,el==='water'||el==='wind'?1:i%4?2:2);}
    if(el==='fire'&&t>.1)for(let i=0;i<8;i++){const an=i/8*TAU+t*3;if((Math.sin(an)>=0)===frente)lingua(g,q.x+Math.cos(an)*21,q.y+4+Math.sin(an)*8,(12+13*h(i+s)+5*Math.sin(t*11+i*2))*smooth(t/.4),3+2.4*h(i*3+s),t+i,i+s);}
    if(el==='water')Fx.meia(g,q.y+1,frente,()=>{ring(g,q.x,q.y+1,10+30*((t*1.4)%1),4+12*((t*1.4)%1),T[3],(t*1.4)%1*.8,s,1);ring(g,q.x,q.y+1,10+30*((t*1.4+.5)%1),4+12*((t*1.4+.5)%1),T[2],(t*1.4+.5)%1*.8,s,1);});
    if(el==='wind')for(let i=s?0:1;i<8;i+=2){const u=(t*1.5+i/8)%1,an=i*2.1+u*6;if((Math.sin(an)>=0)===frente)put(g,'wind','caracol',Math.min(7,Math.floor(u*8)),q.x+Math.cos(an)*24,q.y-u*44+Math.sin(an)*9,Math.sin(an)>0);}
    });
    if(el==='earth')for(let i=0;i<14;i++){const q=i%2?a:b,s=h(i*3),k=smooth((t-s*.4)/.5),cai=Math.max(0,t-.92);if(k>0&&cai<.18)put(g,'earth','pedra',(i*5+Math.floor(t*7))%12,q.x+(h(i)-.5)*56,q.y+(h(i*7)-.5)*18-k*(14+30*s)-Math.sin(t*5+i)*2+cai*300);}
    if(t>.4&&t<.82){const k=smooth((t-.4)/.38),at=(u,s)=>{const w=Math.sin(u*13+s*Math.PI)*7*Math.sin(Math.PI*u);return[lerp(b.x,a.x,u)+w*.4,lerp(b.y-22,a.y-26,u)-Math.sin(u*Math.PI)*30+w];};
      for(const s of [0,1])cometa(g,u=>at(u,s),k,5,T,.7);}
    if(t>=.78){const v=t-.78;estrela(g,a.x+4,a.y-24,v,T,1.3);ring(g,a.x,a.y+1,10+60*sai(v*3.4),4+23*sai(v*3.4),T[4],v*2.4,2,2);sparks(g,a.x,a.y-22,v,{n:26,c:T,v:130,grav:120});}
  }
  // Ciclone: a face de trás fica embaixo dos personagens e a da frente por cima; cresce a partir do chão.
  function ciclone(g,f,t,E,name){const X=f.T,q=E.p(f.c),v=t-X.go-.12;if(v<0||t>X.hit[2])return;const alto=170*sai(v/.55)*(1-smooth((t-2.62)/.3));brota(g,'fire',name,Math.floor(t*15)%10,q.x,q.y+7,alto,t);return{q,alto};}
  under.joint_fire=(g,f,t,E)=>{
    const c=ciclone(g,f,t,E,'cicloneT'),X=f.T,q=E.p(f.c),T=tones('fire');
    if(c)for(let i=0;i<13;i++){const a=-i/13*TAU-t*6;if(Math.sin(a)<0)lingua(g,q.x+Math.cos(a)*27,q.y+5+Math.sin(a)*10,(15+14*h(i))*Math.min(1,c.alto/60),5.6,t+i,i);}
    if(t>X.hit[2]){const v=t-X.hit[2];for(let r=0;r<3;r++)ring(g,q.x,q.y+5,20+150*sai(v*1.6-r*.12),(20+150*sai(v*1.6-r*.12))*.4,T[r?2:4],v*.9+r*.1,r,r?1:3);}
  };
  over.joint_fire=(g,f,t,E)=>{
    entrega(g,f,t,E);const X=f.T,q=E.p(f.c),T=tones('fire'),c=ciclone(g,f,t,E,'cicloneF');
    if(c){
      for(let i=0;i<9;i++){const k=(t*1.1+h(i))%1,a=h(i*3)*TAU-t*9-k*5,r=(24+k*46);if(k*156<c.alto)tuft(g,'fire',q.x+Math.cos(a)*r,q.y-20-k*120+Math.sin(a)*r*.3,.3+k*.65,i);}
      for(let i=0;i<70;i++){const k=(t*1.3+h(i*1.3))%1,a=h(i*3)*TAU-t*10-k*6,r=18+k*62;if(k*150<c.alto)for(let j=0;j<4;j++)dot(g,q.x+Math.cos(a+j*.07)*r,q.y-k*140+Math.sin(a+j*.07)*r*.3,T[k<.4?5-(j>1):k<.75?4-(j>1):3-(j>1)],j?1:2);}
      for(let i=0;i<13;i++){const a=-i/13*TAU-t*6;if(Math.sin(a)>=0)lingua(g,q.x+Math.cos(a)*27,q.y+7+Math.sin(a)*10,(15+14*h(i))*Math.min(1,c.alto/60),5.6,t+i,i);}
      X.hit.slice(0,2).forEach((hit,j)=>f.list.forEach((foe,i)=>{if(foe.dead&&t<hit)return;const p=E.p(foe.e);once(g,'fire','estouroP',p.x+(foe.def.boss?-16:0),p.y+2,t-hit-i*.05,21,{flip:!!((i+j)%2)});}));
    }
    // A brasa toda se recolhe no alto, com eles, antes da queda.
    if(t>2.6&&t<X.hit[2]){const k=span(t,2.6,2.95),y=q.y-88;for(let i=0;i<46;i++){const u=(k*1.5+h(i))%1,a=h(i*3)*TAU+u*3,r=(1-u)*(50+44*h(i*7));dot(g,q.x+Math.cos(a)*r,y+Math.sin(a)*r*.8,T[u<.4?2:u<.75?4:5],u>.5&&i%2?2:1);}
      if(t>2.95)for(let i=0;i<7;i++){const u=span(t,2.95,X.hit[2]);tuft(g,'fire',q.x+(h(i)-.5)*26,lerp(y,q.y-10,u)-i*9*u,.2+i*.07,i);}}
    const v=t-X.hit[2];if(v>=0){
      const roda=front=>{for(let i=0;i<16;i++){const a=i/16*TAU+.2,s=(70+90*h(i))*sai(v*1.8);if((Math.sin(a)>=0)===front)tuft(g,'fire',q.x+Math.cos(a)*s,q.y+4+Math.sin(a)*s*.4-14*v,(v-.03)/(.6+.3*h(i)),i+9);}};
      roda(false);put(g,'fire','estouroG',Math.min(14,Math.floor(v*15)),q.x,q.y+12);roda(true);
      sparks(g,q.x,q.y-24,v,{n:60,c:T,v:260,life:1.2,up:120,size:3});
      for(let i=0;i<40;i++){const u=(v*.5+h(i)*.4);if(v>.4&&u<1)dot(g,q.x+(h(i*3)-.5)*220+Math.sin(t*3+i)*6,q.y-110+u*120,T[u<.6?3:1],i%5?1:2);} // chuva de fagulhas
    }
  };
  // Onda: posição da crista no caminho dos dois até o chefe.
  function mar(f,t,E){const X=f.T,a=E.p(f.home),b=E.p(f.boss),k=smooth(span(t,X.wave+.1,X.hit[0]+.06)),d=b.x<a.x?-1:1;
    const i=t<X.wave?-1:t<X.freeze?Math.min(29,Math.floor((t-X.wave)*24)):t<X.freeze+.1?30:t<X.freeze+.2?31:t<X.hit[1]?32:33+Math.floor((t-X.hit[1])*14); // água a 24 quadros por segundo, depois gelo e cacos
    return{i,d,k,x:lerp(a.x+d*26,b.x-d*58,k),y:lerp(a.y+6,b.y+16,k)};}
  under.joint_water=(g,f,t,E)=>{
    const X=f.T,m=mar(f,t,E),b=E.p(f.boss);
    if(t>X.freeze-.04){g.globalAlpha=1-span(t,3.5,4.1);put(g,'water','geada',Math.min(5,Math.floor((t-X.freeze+.04)*16)),b.x-m.d*34,b.y+6);g.globalAlpha=1;}
    // O lençol que ela deixa no piso: cada poça nasce quando a onda passa, corre um pouco atrás dela e seca.
    if(m.i<0)return;const a=E.p(f.home),x0=a.x+m.d*26,y0=a.y+6,x1=b.x-m.d*58,y1=b.y+16,anda=X.hit[0]+.06-X.wave-.1;g.globalAlpha=.6;
    for(let i=0;i<8;i++){const u=i/7,v=t-(X.wave+.1+anda*(.5-Math.sin(Math.asin(1-2*u)/3))),n=Math.floor(v*5.5);if(v>=0&&n<9)put(g,'water','rastro',n,lerp(x0,x1,u)-m.d*(46-16*sai(v))+(h(i)-.5)*14,lerp(y0,y1,u)+(h(i*3)-.5)*12,i%2>0);}
    g.globalAlpha=1;
  };
  over.joint_water=(g,f,t,E)=>{
    entrega(g,f,t,E);const X=f.T,T=tones('water'),m=mar(f,t,E),b=E.p(f.boss);if(m.i<0)return;
    if(t<X.freeze)for(let i=0;i<34;i++){const k=(t*2.2+h(i))%1;dot(g,m.x-m.d*(-60+190*k)+(h(i*3)-.5)*20,m.y+3+(h(i*5)-.5)*9-13*Math.sin(k*Math.PI)*h(i*7),T[k<.4?5:k<.75?4:3],i%3?2:4,1);} // respingos miúdos que ela larga para trás
    const nasce=t-X.wave;if(nasce<.3){const y=R(m.y),sobe=R(46*(1-sai(nasce/.3)));g.save();g.beginPath();g.rect(-2000,-2000,6000,2004+y);g.clip();put(g,'water','onda',m.i,m.x,y+sobe,m.d<0);g.restore();
      for(let i=0;i<64;i++){const u=i/63*2-1,x=m.x-m.d*14+u*92*(.35+.65*sai(nasce/.2)),z=h(i*3+Math.floor(t*24));if(z>nasce*4)dot(g,x,y-3*z+2*(1-u*u),T[z>.6?5:4],3+R(4*z),z>.7?3:2);}}
    else if(m.i<43)put(g,'water','onda',m.i,m.x,m.y,m.d<0); // a água sobe do piso, já em movimento
    if(nasce<.7)for(let i=0;i<30;i++){const e=h(i*3)*.28,v=nasce-e;if(v>0&&v<.42)dot(g,m.x+m.d*(-100+175*h(i*7)+20*v),m.y-4-(70+90*h(i))*v+250*v*v,T[v<.2?5:3],i%3?1:2,i%3?1:2);}
    if(t<X.hit[0]+.1&&t>X.wave+.2)for(let i=0;i<20;i++){const k=(t*2.2+h(i*2))%1;dot(g,m.x+m.d*(60+50*k*h(i)),m.y-104+30*k+70*k*k,T[k<.5?5:3],i%3?1:2);}
    f.list.forEach((foe,i)=>{const q=E.p(foe.e),v=t-X.hit[0]-i*.05;sparks(g,q.x,q.y-6,v,{n:44,c:T,v:130,seed:i*9+2,up:170,grav:400,life:.85});sparks(g,q.x,q.y,v-.06,{n:26,c:T,v:80,seed:i*5+4,up:230,grav:460,life:.9});});
    if(t>X.freeze)for(let i=0;i<14;i++){const k=((t-X.freeze)*.55+h(i))%1;if(t<X.hit[1])for(let j=0;j<4;j++)dot(g,m.x+(h(i*3+j*7)-.42)*200*m.d+Math.sin(t*2+i+j)*5,m.y-4-k*(34+30*h(j+i)),T[j%2?4:5],j?1:2);if(t<X.hit[1]&&(Math.floor(t*12)+i*3)%17===0){const x=m.x+(h(i*9)-.42)*150*m.d,y=m.y-20-70*h(i*4);dot(g,x-3,y,T[5],7,1);dot(g,x,y-3,T[5],1,7);}}
    // O corte: um risco de luz atravessa a cena; um instante depois, tudo quebra.
    if(t>X.snap&&t<X.hit[1]+.14){const k=span(t,X.snap,X.hit[1]),a=E.p(f.home),x0=a.x-m.d*10,y0=a.y+4,x1=b.x+m.d*90,y1=b.y-96,L=Math.hypot(x1-x0,y1-y0),ang=Math.atan2(y1-y0,x1-x0);ray(g,x0,y0,ang,L*Math.max(0,k*1.4-.9),L*k,t<X.hit[1]?3.4:2,[T[3],T[5],T[5]]);}
    const v=t-X.hit[1];if(v>=0){
      estrela(g,b.x-m.d*26,b.y-44,v,T,2);sparks(g,b.x-m.d*30,b.y-50,v,{n:64,c:T,v:230,life:1.1,up:50,size:3});
      poeira(g,b.x-m.d*34,b.y-6,v,{n:120,v:170,seed:5});
      f.list.forEach((foe,i)=>{const q=E.p(foe.e);cristais(g,q.x+(foe.def.boss?-8:0),q.y+(foe.def.swims?20:6),v-.04-i*.05,foe.def.boss);});
      for(let i=0;i<34;i++){const u=v*.45+h(i)*.35;if(v>.3&&u<1)dot(g,b.x-m.d*30+(h(i*3)-.5)*230+Math.sin(t*2+i)*8,b.y-100+u*108,T[i%3?4:5],i%5?1:2);}
    }
  };
  over.joint_wind=(g,f,t,E)=>{
    entrega(g,f,t,E);const X=f.T,T=tones('wind'),q=corpo(E.p(f.foe.home),f.foe),a=E.p(f.home),b=E.p(f.pet),last=X.hit[4];
    for(const o of [a,b])caracois(g,o.x,o.y-14,t-X.ready,8,o===a?3:17,34);
    if(t>X.ready&&t<2.3)Fx.volta(g,f.foe.e,q.x,q.y+40,(g,frente)=>{for(let i=0;i<16;i++){const k=(t*2.4+h(i))%1,an=i/16*TAU+t*8,r=64-22*k;if((Math.sin(an)>=0)===frente)dot(g,q.x+Math.cos(an)*r,q.y+18+Math.sin(an)*r*.38-k*46,T[k<.5?4:2],5,1);}}); // o ar gira em volta do alvo
    const V=[[0,0],[1,1],[3,0],[2,1]];
    X.hit.slice(0,4).forEach((hit,i)=>{const v=t-hit+.05;lamina(g,q.x+(i%2?6:-6),q.y+(i<2?0:4),v,V[i][0],!!V[i][1],15);estrela(g,q.x,q.y,v-.03,T,.8);sparks(g,q.x,q.y,v,{n:14,c:T,seed:i*7+1,v:170,grav:110});caracois(g,q.x,q.y,v,4,i*11,52);});
    // Silêncio: só riscos finos sobre o alvo, até o último corte se abrir.
    if(t>2.34&&t<last){const k=span(t,2.34,last);for(let i=0;i<5;i++){if(k<i*.13)continue;const an=-1.1+i*.62,L=34+14*h(i),ox=(h(i*7)-.5)*44,oy=(h(i*5)-.5)*34;for(let s=-L;s<L;s++)if((s+i*3)%3)dot(g,q.x+ox+Math.cos(an)*s,q.y+oy+Math.sin(an)*s*.8,T[Math.abs(s-(k*3-i*.3)*L)<9?5:4],Math.abs(s-(k*3-i*.3)*L)<9?2:1);}}
    const v=t-last;if(v>=-.03){
      if(v>=0&&v<.07)estrela(g,q.x,q.y,v,T,2.4);
      put(g,'wind','cruz',Math.min(10,Math.max(0,Math.floor((v+.03)*14))),q.x,q.y);
      for(let r=0;r<3;r++)ring(g,q.x,q.y+22,12+120*sai(v*1.8-r*.14),(12+120*sai(v*1.8-r*.14))*.4,T[r?3:5],v*1.1+r*.12,r,r?1:2);
      caracois(g,q.x,q.y,v,20,40,96);sparks(g,q.x,q.y,v,{n:50,c:T,v:260,grav:120,life:.9,size:3});
      debris(g,'wind','folha',q.x,q.y+10,v,{n:30,v:150,up:120,grav:110,life:1.5,floor:14,seed:3,spin:12});
    }
  };
  under.joint_earth=(g,f,t,E)=>{
    const X=f.T,a=E.p(f.c),v=t-X.slam;
    once(g,'earth','lasca',E.p(f.home).x,E.p(f.home).y+3,t-X.ready+.02,13,{from:0,n:10});once(g,'earth','lasca',E.p(f.pet).x,E.p(f.pet).y+3,t-X.ready,13,{from:10,n:10});
    if(v>0){g.globalAlpha=1-span(t,3.5,4.2);put(g,'earth','fissura',Math.min(5,Math.floor(v*(t<X.hit[1]-.3?7:30))),a.x,a.y+4);g.globalAlpha=1;}
    // No poço a montanha nasce atrás da mureta, nunca de dentro da água.
    if(f.swims)pico(g,f,t,E,-26);
  };
  function pico(g,f,t,E,dy){const v=t-f.T.hit[1]+.09,b=E.p(f.boss);if(v<0)return;const i=v<.4?Math.floor(v*15):v<.86?5:6+Math.floor((v-.86)*14);if(i<count('earth','montanha'))put(g,'earth','montanha',i,b.x-4,b.y+dy);}
  over.joint_earth=(g,f,t,E)=>{
    entrega(g,f,t,E);const X=f.T,c=E.p(f.c),b=E.p(f.boss),v=t-X.slam,T=['#454756','#8a6c50','#d88a34','#ffd274','#f0e8c8'];
    for(const o of [E.p(f.home),E.p(f.pet)]){burst(g,'earth',o.x,o.y+2,t-X.ready,{n:11,v:60,flat:.36,rise:10,life:.6});debris(g,'earth','pedra',o.x,o.y,t-X.ready,{n:7,v:60,up:210,seed:o.x|0});}
    if(t>1.56&&t<X.slam)for(const o of [E.hero,E.pet]){const q=E.p(o),z=o===E.hero?o.hop||0:o.z||0;for(let i=0;i<8;i++)dot(g,q.x-9+i*2.6,q.y-z-34-16*h(i),T[i%2?4:3],1,12+26*h(i*3));} // riscos da queda
    if(v>=0){
      for(let i=0;i<38;i++){const a=(i+h(i)*.9)/38*TAU,r=16+(74+58*h(i*5))*sai(v*1.9);tuft(g,'earth',c.x+Math.cos(a)*r,c.y+6+Math.sin(a)*r*.42-(4+22*h(i*3))*v,(v-h(i)*.12)/(.36+.4*h(i*7)),i);}
      estrela(g,c.x,c.y-4,v,tones('earth'),2);debris(g,'earth','pedra',c.x,c.y,v,{n:16,v:150,up:240,life:1.1,seed:3});
    }
    const n=t-X.hit[0]+.08;
    f.list.forEach((foe,j)=>{const q=E.p(foe.home),y=q.y+(foe.def.swims?22:4),w=foe.def.boss?44:20,k=foe.def.boss?6:3;
      for(let i=0;i<k;i++){const u=(i+.5)/k*2-1;once(g,'earth','lasca',q.x+u*w,y+5-Math.abs(u)*8,n-h(i+j)*.07,t<X.hit[1]&&n>.2?4:13,{from:((i+j)%3)*10,n:t<X.hit[1]?4:10});}
      if(n>0)burst(g,'earth',q.x,y,n,{n:7,v:50,flat:.4,rise:8,life:.5,seed:j+4});});
    if(t>X.hit[1]-.4&&t<X.hit[1])for(let i=0;i<24;i++){const k=(t*4+h(i))%1;dot(g,b.x+(h(i*3)-.5)*160,b.y+(h(i*5)-.5)*46-k*24,T[1+i%4],i%3?1:2);} // o piso treme e solta pedrinhas
    const m=t-X.hit[1]+.05;if(m>=0){
      if(!f.swims)pico(g,f,t,E,14);
      f.list.forEach((foe,j)=>{if(foe.def.boss)return;const q=E.p(foe.home);for(const [x,s] of [[-13,0],[12,1],[0,2]])once(g,'earth','lasca',q.x+x,q.y+4+(s===2?6:0),m-.05-j*.04,11,{from:s*10,n:10});});
      if(f.swims)for(let i=0;i<9;i++){const a=.2+i/8*2.75;once(g,'earth','lasca',b.x+Math.cos(a)*50,b.y+2+Math.sin(a)*24,m-h(i)*.08,11,{from:(i%3)*10,n:10});}
      burst(g,'earth',b.x,b.y+8,m,{n:22,v:150,flat:.4,rise:20,life:.8,seed:11,late:.16});debris(g,'earth','pedra',b.x,b.y-30,m,{n:22,v:150,up:220,life:1.3,seed:9,floor:34});
      burst(g,'earth',b.x,b.y+6,m-.86,{n:16,v:110,flat:.4,rise:14,life:.8,seed:21,late:.2});
    }
  };

  function scene(g,f,env,layer){
    const paint=(layer==='under'?under:over)[f.id];if(!paint)return;load(f.element);
    f.swims??=f.list?.some(x=>x.def.boss&&x.def.swims)&&!!f.boss;paint(g,f,f.t,env);
  }
  // Cor e lugar da luz da cena: no companheiro enquanto junta força, no alvo depois do impacto.
  const COR={wild:[255,206,132],moon:[255,226,160],fire:[255,140,60],water:[110,210,255],wind:[170,255,214],earth:[230,190,120],glass:[255,150,190],wine:[255,168,120],rose:[255,124,108]};
  function light(f){const last=f.T.hit.at(-1),big=f.id.startsWith('joint'),near=v=>clamp(1-Math.abs(v)*2.2),k=Math.max(...f.T.hit.map(x=>f.t<x?near((x-f.t)*1.6):clamp(1-(f.t-x)*1.1)));
    const at=f.t<(f.T.luz??f.T.hit[0]-.12)?f.home:(f.foe?f.foe.e:f.c||f.home);return{at,color:f.id==='giro'&&f.t>=f.T.luz&&f.t<f.T.solta?[112,50,18]:COR[f.element],radius:(big?150:104)+(big?90:62)*k+(f.t>last?0:Math.sin(f.t*30)*4)};}
  root.AuroraStrikeFx={anel,sopro,load,scene,light,fita,put,tones,kit:{put,brota,once,tuft,burst,sparks,debris,fita,cometa,estrela,lingua,cristais,poeira,over,under}};
})(window);

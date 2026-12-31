/* Arte da Carvoaria Velha (0.58): um tom só, carvão e cinza. Quem acende a cena é a brasa que sobrou — a boca do forno do
 * meio, a leira comprida e as pegadas da Aurora, que acordam o fogo por baixo da cinza. As peças são pintadas por
 * tools/battle-frames/carvoaria.py (assets/carvoaria.png, recortes em kiln-atlas.js); as paredes são as da Floresta. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraKilnRoom,Atlas=root.AuroraKilnAtlas,Mata=root.AuroraForestScenery,Px=root.AuroraPixels,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit;
  const {LEIRA,RODA,FORNOS,LIM,PILHA,beira}=Room,{smooth}=Px,src=document.currentScript?.src||location.href,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,css=c=>'rgb('+c.map(R).join(',')+')';
  const TERRA=ramp('141218 221e24 332c30 463c3e 5a4e4c 72645c'),CINZA=ramp('38343a 4e494e 67615f 837b74 a09689'),CARVAO=ramp('0c0a10 17151b 25222a 3a3539'),BRASA=['#3a0e12','#74200f','#c04a1a','#f08a30','#ffc85c','#fff0b0'],TERRAL=ramp('0e0b10 1e1518 32211f 4a2f28 684234');
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/carvoaria.png?v=0.65.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const q=Atlas[name][i];if(!q)return;const [sx,sy,w,hh,dx,dy]=q;g.drawImage(sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);

  /* ---------- Chão ---------- */
  // Caminho batido pelos carregadores: da entrada aos fornos, em volta da pilha e até a saída.
  const TRILHA=[[LIM.x1,196],[850,200],[700,206],[560,238],[380,246],[210,250],[128,286],[122,350],[176,410],[240,440]],SAIDA=[[262,600],[226,640],[212,LIM.y1]];
  const perto=(L,x,y)=>{let m=99;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  const RAIOS=26;
  function tone(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,a=smooth(x,y,70,5),b=smooth(x,y,22,8),n=h(F(qx/3),F(py/2),5),d=Math.hypot(x-RODA.x,y-RODA.y);
    // Terra tostada com cinza que o vento juntou em faixas.
    let c=TERRA[clamp(F(1+a*1.7+(b-.5)*1.3+e*.6),0,4)];
    const duna=smooth(x+y*.6,y-x*.3,46,21)+.24*Math.sin((x*.35+y)*.06+3*a);if(duna>.72)c=CINZA[clamp(F((duna-.72)*7+e*.8+(b-.5)*1.4),0,3)];
    const s=Math.min(perto(TRILHA,x,y),perto(SAIDA,x,y))+(b-.5)*14+(e-.5)*4;if(s<16)c=TERRA[clamp(F(2.3+a*1.4+e*.6-(s>12?1:0)),1,5)];
    if(n>.965)c=CARVAO[n>.985?3:1];
    // Roda: aqui queimaram a primeira pilha. Carvão em raios no meio, um aro de cinza clara em volta.
    if(d<RODA.r+10+7*b){
      const an=(Math.atan2(y-RODA.y,x-RODA.x)+TAU)%TAU,raio=an/TAU*RAIOS,i=F(raio),f=Math.abs(raio-i-.5)*2,w=(d/RODA.r),L=.52+.3*h(i,3);
      if(d>RODA.r-15-6*b)c=CINZA[clamp(F(2.2+(b-.5)*2.4+e*.9),1,4)];
      else if(w<L&&w>.17&&f<.62-.2*h(i,7)){const t=1+(f<.24?1:0)+(h(F(d/4),i,2)>.7?1:0);c=CARVAO[clamp(t,0,3)];if(f>.5)c=CARVAO[0];if(h(F(d/7),i,9)>.86&&f<.3)c=ramp('5a1a12')[0];}
      else c=CINZA[clamp(F(.2+(b-.5)*1.7+e*.8+(w>.62?.8:0)),0,2)];}
    // Fuligem em volta dos fornos e da pilha.
    for(const [u,v]of FORNOS){const q=Math.max(Math.abs(x-u)/66,Math.abs(y-v-6)/62);if(q<1.35+.2*b&&y>v)c=CARVAO[clamp(F(1+e*1.2+(q-1)*4),0,3)];}
    const w=y>LEIRA.y0-30&&x>LEIRA.x0-40&&x<LEIRA.x1+40?Math.max(beira(0,y)-x,x-beira(1,y),LEIRA.y0-22-y):99;if(w<12+b*8)c=w<4?TERRAL[3]:CARVAO[1+(n>.5?1:0)];
    return c;
  }
  // A luz sai das brasas: chega ao chão da boca do forno e escorre da leira.
  function light(x,y){
    let m=1;const [fx,fy]=FORNOS[1],q=Math.hypot((x-fx+26)/1.1,y-fy-70),v=y>LEIRA.y0-30?Math.max(LEIRA.x0-x,x-LEIRA.x1,0):99,k=smooth(x,y,17,40);
    if(q<92)m+=.55*(1-q/92);if(v<64)m+=.42*(1-v/64)*(k>.32?1:.5);const d=Math.hypot(x-RODA.x,y-RODA.y);if(d<RODA.r+30)m+=.34*(1-(d/(RODA.r+30))**2);
    return m;
  }
  function floor(g,o){
    const livre=(x,y)=>!(x>beira(0,y)-5&&x<beira(1,y)+5&&y>LEIRA.y0-24);
    for(let i=0;i<210;i++){const x=LIM.x0+h(i,1)*(LIM.x1-LIM.x0),y=LIM.y0+h(i,2)*(LIM.y1-LIM.y0);if(!livre(x,y)||Math.hypot(x-RODA.x,y-RODA.y)<RODA.r-14)continue;const q=P(o,x,y);
      if(i%3===0){dot(g,q.x,q.y+1,css(CARVAO[0]),4,2);dot(g,q.x,q.y,css(CARVAO[3]),3);dot(g,q.x,q.y,'#6a605c',1);}           // pedaços de carvão
      else if(i%3===1){dot(g,q.x,q.y,css(CARVAO[1]),1,3);dot(g,q.x+2,q.y-1,css(CARVAO[1]),1,4);dot(g,q.x-2,q.y+1,css(CARVAO[2]),1,2);} // capim queimado
      else{const l=5+F(h(i,5)*7);for(let j=0;j<l;j++)dot(g,q.x+j,q.y+F(j/2)*(i%2?1:-1),css(CARVAO[j%4?1:3]));}}                  // gravetos
    // Rastro das rodas da carroça.
    for(const k of[-13,13])for(let i=0;i<300;i++){const x=930-i*.62,y=214+k+i*.5+9*Math.sin(i*.02);if(h(F(i/5),k)>.82)continue;const q=P(o,x,y);dot(g,q.x,q.y,css(TERRA[1]),2,1);if(i%9===0)dot(g,q.x,q.y+1,css(TERRA[4]),2,1);}
  }

  /* ---------- Leira ---------- */
  const COVA=[];
  // Vala escavada ponto a ponto: parede de terra tostada e, no fundo, carvões que se veem de cima.
  function escava(g,o){
    const {fundo}=LEIRA,a=P(o,LEIRA.x0-12,LIM.y1+30),b=P(o,LEIRA.x1+30,LEIRA.y0-30),x0=a.x-4,x1=b.x+4,y0=P(o,LEIRA.x0-12,LEIRA.y0-30).y-2,y1=P(o,LEIRA.x1+10,LIM.y1).y+fundo+4;COVA.length=0;
    for(let py=y0;py<y1;py++)for(let qx=x0;qx<x1;qx++){
      const sx=qx-o.x+.5,sy=py-o.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;let z=Math.max(0,(y-LIM.y1)/1.5);
      const dentro=(X,Y)=>X>beira(0,Y)&&X<beira(1,Y)&&Y>LEIRA.y0-22+4*Math.sin(X*.2);
      if(z>=fundo||!dentro(x-1.5*z,y-1.5*z))continue;
      let k=0;for(;z<fundo;z+=.5)if(!dentro(x-1.5*z,y-1.5*z)){k=1;break;}
      const u=x-1.5*z,v=y-1.5*z;let c;
      if(k){const t=3.4-z/fundo*2.6+(h(F((u+v)/6),F(z/4),3)-.5)*1.5;c=css(TERRAL[clamp(R(t),0,4)]);if(z>fundo-5)c=BRASA[z>fundo-3?2:1];if(z<2)c=css(TERRAL[4]);}
      else{ // carvões: pedras tortas, com a brasa nos vãos
        const gx=F(u/7+.4*Math.sin(v*.3)),gy=F(v/7+.4*Math.sin(u*.3)),fx=u/7+.4*Math.sin(v*.3)-gx,fy=v/7+.4*Math.sin(u*.3)-gy,q=h(gx,gy,4),vao=Math.min(fx,fy,1-fx,1-fy),quente=smooth(u,v,34,6);
        c=vao<.16?BRASA[clamp(F(quente*4.6),1,4)]:q<quente*.62?BRASA[fx+fy<.8?3:2]:css(CARVAO[clamp(F(1+(fx+fy<.8?1.6:0)+q),0,3)]);if(vao<.16&&h(F(u/4),F(v/4))>.72)COVA.push([qx-o.x,py-o.y,h(u,v),quente]);}
      dot(g,qx,py,c,1,1);}
    // Beiras: terra jogada para os lados, pedras e tições.
    for(let i=0;i<52;i++){const lado=i%2,y=LEIRA.y0-14+h(i,3)*(LIM.y1-LEIRA.y0+8),x=beira(lado,y)+(lado?1:-1)*(3+h(i,5)*5),q=P(o,x,y);
      dot(g,q.x-4,q.y-3,INK,8,6);dot(g,q.x-3,q.y-3,css(TERRAL[i%3?2:3]),6,4);dot(g,q.x-3,q.y-3,css(TERRAL[4]),4,1);if(i%7===2){dot(g,q.x-7,q.y-4,css(CARVAO[0]),13,4);dot(g,q.x-6,q.y-4,css(CARVAO[3]),11,1);dot(g,q.x+(lado?-7:4),q.y-3,BRASA[3],3,2);}}
  }
  // Beira de fora da ilha: cinza que escorre por cima da pedra.
  function franja(g,o){
    for(const [n,ax]of[[LIM.x1-LIM.x0,0],[LIM.y1-LIM.y0,1]])for(let i=0;i<n;i+=3.5){
      const x=ax?LIM.x1:LIM.x0+i,y=ax?LIM.y0+i:LIM.y1;if(!ax&&x>beira(0,LIM.y1)-2&&x<beira(1,LIM.y1)+2)continue;if(Math.abs(ax?y-196:x-212)<26)continue;
      const q=P(o,x,y),l=2+F(h(i,ax,4)**2*12);for(let j=-1;j<l;j++)if(j<l-3||h(i,j)>.4)dot(g,q.x,q.y+j,css(j<1?CINZA[2]:h(i,j>>1)>.5?CINZA[0]:TERRA[2]),j<3?3:2,1);}
  }
  function borda(g,o){escava(g,o);franja(g,o);}
  const walls=(g,o,room)=>Mata.bake(g,o,room);

  /* ---------- Peças ---------- */
  const D=Hall.DRAW;
  D.hallPilha=(g,q,p)=>put(g,'pilha',p.i,q.x,q.y);
  D.hallForno=(g,q,p,t)=>{put(g,'forno',p.v,q.x,q.y);
    if(p.v===1){const f=.5+.5*Math.sin(t*6.1+Math.sin(t*2.7)*2),x=q.x-24,y=q.y+14;glow(g,x,y,46,'#ff8a3c',.34+.09*f);glow(g,x,y-2,20,'#ffd070',.3+.1*f);glow(g,q.x-1,q.y-70,16,'#ff6a30',.3+.1*f);
      for(let i=0;i<9;i++){const k=(t*(.5+.3*h(i))+h(i,2))%1;dot(g,x-9+h(i,3)*20+Math.sin(k*7+i)*3,y+6-k*34,BRASA[k<.35?5:k<.7?3:2],k<.4?2:1);}
      fumaca(g,q.x-1,q.y-73,t,1);}
    else if(p.v===0)fumaca(g,q.x-1,q.y-73,t+5,.35);};
  D.hallLenha=(g,q,p)=>put(g,'lenha',p.v,q.x+(p.v?9:-9)-(p.v?0:0),q.y);
  D.hallCarroca=(g,q)=>put(g,'carroca',0,q.x,q.y);D.hallSacos=(g,q,p)=>put(g,'sacos',p.v,q.x,q.y);D.hallPa=(g,q)=>put(g,'pa',0,q.x,q.y);D.hallGalhada=(g,q)=>put(g,'galhada',0,q.x,q.y);
  D.hallMonte=(g,q,p,t)=>{put(g,'monte',p.v,q.x,q.y);if(p.v){const f=.5+.5*Math.sin(t*4.3+Math.sin(t*1.9)*2);glow(g,q.x,q.y-20,34,'#ff8038',.3+.08*f);for(let i=0;i<6;i++){const k=(t*(.4+.3*h(i,8))+h(i,9))%1;dot(g,q.x-12+h(i,4)*26+Math.sin(k*6+i)*4,q.y-22-k*36,BRASA[k<.4?4:2],k<.35?2:1);}fumaca(g,q.x+2,q.y-30,t+2,.6);}};
  D.hallQueimada=(g,q,p,t)=>{put(g,'tronco',p.v,q.x,q.y);const f=.5+.5*Math.sin(t*1.3+p.x);glow(g,q.x,q.y-14,18,'#ff6a2c',.1+.09*f);};
  D.hallTocoPreto=(g,q,p,t)=>{put(g,'toco',p.v,q.x,q.y);const f=.5+.5*Math.sin(t*2.1+p.y);glow(g,q.x,q.y-20,22,'#ff7a34',.15+.09*f);if(f>.5)dot(g,q.x+Math.sin(t*3+p.x)*5,q.y-26-((t*14+p.x)%16),BRASA[3]);};
  D.hallCaida=(g,q,p,t)=>{put(g,'caida',p.v,q.x,q.y);glow(g,q.x,q.y-4,30,'#ff6a2c',.1+.05*Math.sin(t*1.7+p.x));};
  D.hallBroto=(g,q,p,t)=>{glow(g,q.x,q.y-6,14,'#b8e07a',.13+.04*Math.sin(t*1.2));put(g,'broto',0,q.x+(Math.sin(t*1.1)>.7?1:0),q.y);};
  Object.assign(Hall.COVER,{hallPilha:[9,46],hallForno:[64,104],hallLenha:[42,54],hallCarroca:[56,58],hallSacos:[30,36],hallMonte:[38,40],hallQueimada:[20,120],hallTocoPreto:[24,40],hallCaida:[40,36],hallPa:[12,74]});
  // Rolo de fumaça que sobe, abre e se desmancha em pontos.
  function fumaca(g,x,y,t,forca){const n=R(15*forca);for(let i=0;i<n;i++){const k=(t*.13+i/n)%1,r=3+13*k,cx=x+Math.sin(k*5+t*.35+i)*9*k+22*k*k,cy=y-6-78*k;g.globalAlpha=.34*(1-k)*Math.min(1,k*8);for(let j=-r;j<=r;j+=2){const w=Math.sqrt(r*r-j*j);dot(g,cx-w,cy+j*.7,k<.2?'#5a4644':(i&1)?'#4c464c':'#3c383e',R(w*2),2);}}g.globalAlpha=1;}

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  // As pegadas acordam a brasa: cada passo na cinza racha o chão, acende e volta a dormir aos poucos.
  let passos=[],lado=1,ultimo=null;
  function pegadas(g,w,o,t){
    const hh=w.hero;
    if(!ultimo||ultimo.room!==w.room||ultimo.t>t+.5){passos=[];ultimo={room:w.room,x:hh.x,y:hh.y,t};}
    const d=Math.hypot(hh.x-ultimo.x,hh.y-ultimo.y);
    if(d>15&&!w.battle){const nx=-(hh.y-ultimo.y)/d,ny=(hh.x-ultimo.x)/d;lado=-lado;if(d<60)passos.push({x:hh.x+nx*4*lado,y:hh.y+ny*4*lado,at:t,s:passos.length?passos.at(-1).s+1:1});ultimo={room:w.room,x:hh.x,y:hh.y,t};if(passos.length>40)passos.shift();}
    ultimo.t=t;
    for(const p of passos){const v=t-p.at;if(v<0||v>4.6)continue;const k=v<.12?v/.12:1-(v-.12)/4.48,q=P(o,p.x,p.y);
      dot(g,q.x-3,q.y-1,css(CARVAO[0]),6,3);if(k>.08){dot(g,q.x-2,q.y-1,BRASA[k>.72?4:k>.4?3:k>.2?2:1],4,2);
        for(let i=0;i<4;i++){const a=h(p.s,i)*TAU,l=2+6*h(p.s,i+9)*Math.min(1,v*5);for(let j=2;j<l;j++)dot(g,q.x+Math.cos(a+j*.12)*j,q.y+Math.sin(a+j*.12)*j*.5,BRASA[k>.6&&j<4?3:k>.3?2:1]);}
        glow(g,q.x,q.y,13,'#ff7a34',.24*k);if(v<.7)dot(g,q.x+Math.sin(v*9+p.s)*3,q.y-3-v*22,BRASA[v<.3?5:3]);}}
  }
  function floorLive(g,w,o,t,view){
    // A brasa respira: uma onda lenta corre pela leira, e os pontos do fundo acendem quando ela passa.
    const z=P(o,0,0);for(const [x,y,s,k]of COVA){const X=z.x+x,Y=z.y+y;if(X<-2||Y<-2||X>view.w+2||Y>view.h+2)continue;const f=Math.sin(t*1.5-y*.05+s*2.2)*.5+.5;if(f*k>.3)dot(g,X,Y,BRASA[f*k>.56?5:f*k>.42?4:3]);}
    for(let i=0;i<7;i++){const y=LEIRA.y0+i*58,q=P(o,644,y,-LEIRA.fundo);if(!seen(q,view,70))continue;glow(g,q.x,q.y,46,'#ff6a2a',.15+.06*Math.sin(t*1.5-i));}
    pegadas(g,w,o,t);
    // Rachaduras acesas entre os raios da roda, bem fracas; o monte que dorme no meio respira junto.
    for(let i=0;i<RAIOS;i+=2){const a=(i+1)/RAIOS*TAU,f=.5+.5*Math.sin(t*1.1+i*.8);if(f<.35)continue;for(let d=30;d<RODA.r*.8;d+=5)if(h(i,d)>.62){const q=P(o,RODA.x+Math.cos(a+h(i,d,2)*.1)*d,RODA.y+Math.sin(a+h(i,d,2)*.1)*d);dot(g,q.x,q.y,BRASA[f>.8?3:f>.55?2:1],2,1);}}
  }
  function live(g,w,o,view,t){
    Mata.live(g,o,w.room,t);
    if(w.battle)return;
    // Fagulhas que sobem da leira e cinza que desce devagar.
    for(let i=0;i<34;i++){const y=LEIRA.y0+h(i,8)*(LIM.y1-LEIRA.y0),k=(t*(.22+.2*h(i))+h(i,3))%1,q=P(o,624+h(i,9)*42,y);const X=q.x+Math.sin(k*6+i)*9+10*k,Y=q.y+8-k*92;if(!seen({x:X,y:Y},view,6))continue;dot(g,X,Y,BRASA[k<.3?5:k<.6?3:2],k<.5&&i%3===0?2:1);}
  }
  root.AuroraKiln={tone,floor,light,walls,borda,dress(){},floorLive,live,put,fumaca,BRASA};
  void PILHA;
})(window);

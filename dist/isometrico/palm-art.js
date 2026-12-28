/* Arte do Grande Orquidário (0.53): estufa de ferro sob a lua, dois tanques escuros e a rotunda das orquídeas.
 * Um tom só, verde de musgo à noite; quem acende a cena é o luar que atravessa a cúpula. As peças são
 * pintadas por tools/battle-frames/orquidario.py (assets/orquidario.png, recortes em palm-atlas.js).
 * Completa hall-art.js: mesma parede, mesmo piso ponto a ponto, mesmo tom contido. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraPalmRoom,Atlas=root.AuroraPalmAtlas,{P,R,F,INK,TAU,h,dot,line}=root.AuroraDressing.kit,{PAL,GOLD,IRON,KELP,clamp}=Hall.kit;
  const {PONDS,RING,MOON}=Room,src=document.currentScript?.src||location.href;
  const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];};
  const STONE=['#131d1c','#22322e','#354a42','#4f695a','#6f8a74','#98b096','#c8d8bc'],BRICK=['#1a1418','#33252a','#4c363a','#69494a','#8a645c'],MARB=['#16221f','#2a3b36','#43594f','#64806f','#8fab92','#c4d8b8'],ROSE=['#321a2c','#5a2e4a','#8a4a6c','#c07c98'],WATER=['#07161a','#0c242a','#133840','#1f5458','#4a9490','#b8ece0'];
  const S=STONE.map(hex),T=BRICK.map(hex),MB=MARB.map(hex),RO=ROSE.map(hex),G=GOLD.map(hex),grain=(x,y)=>h(F(x/3),F(y/3),9);
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/orquidario.png?v=0.53.0',src).href;
  function put(g,name,i,x,y){if(!ready)return;const [sx,sy,w,hh,dx,dy]=Atlas[name][i];g.drawImage(sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}

  /* ---------- Piso ---------- */
  const EDGE=[344,744];
  // Espinha de peixe de tijolo no viveiro.
  function brick(x,y){const s=10,a=F(x/s),b=F(y/s),k=((a-b)%4+4)%4,hor=k<2,u=x-a*s,v=y-b*s,id=hor?[a-k,b]:[a,b-(3-k)],n=h(...id,3),edge=hor?(v<1||(k===0&&u<1)):(u<1||(k===3&&v<1));return edge?T[0]:T[clamp((n>.8?3:n>.24?2:1)+((hor?v:u)<2.2?1:0)-(grain(x,y)>.93?1:0),1,4)];}
  // Lajes irregulares com musgo nas juntas, em volta da água.
  function flag(x,y){const s=38,i=F(x/s),j=F(y/s);let a=9e9,b=9e9,id=0,dx=0,dy=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const X=(i+m+.2+h(i+m,j+n,5)*.6)*s,Y=(j+n+.2+h(i+m,j+n,6)*.6)*s,d=Math.abs(x-X)*.8+Math.abs(y-Y)*.8+Math.hypot(x-X,y-Y)*.3;if(d<a){b=a;a=d;id=h(i+m,j+n,7);dx=x-X;dy=y-Y;}else if(d<b)b=d;}
    const e=b-a;if(e<2.6)return hex(grain(x,y)>.5?'#2c4a34':'#1c3226');return S[clamp((id>.7?3:2)+(e<5?(dx+dy<0?1:-1):0)-(grain(x,y)>.94?1:0),1,5)];}
  // Rotunda: uma orquídea de mármore, com pétalas que se abrem do centro para a borda.
  function rosace(d,a,x,y){
    if(d>RING.r-3)return G[3];if(d>RING.r-9)return S[1];if(d>RING.r-11)return G[2];
    if(d>118){const s=a/TAU*48,e=s-F(s);return e<.06?MB[0]:MB[(F(s)%2?2:1)+(d>RING.r-14||d<121?1:0)];}
    if(d>115)return G[2];
    const n=5,s=((a/TAU*n+.25)%1+1)%1-.5,q=Math.abs(s)*2,big=(1-q**2.2)*108,s2=((a/TAU*n+.75)%1+1)%1-.5,q2=Math.abs(s2)*2,back=(1-q2**1.6)*114;
    if(d<15)return d<5?G[4]:d<13?G[F(a*4)%2?3:2]:MB[0];
    if(d<30){const w=Math.abs(s)*2;return w<.55?RO[d<22?3:2]:RO[1];}
    if(d<big){const vein=Math.abs(s)*d<1.2||Math.abs(((q*7+d*.03)%1)-.5)<.045;return big-d<2.4?MB[0]:vein?MB[2]:MB[clamp((d>70?3:4)-(s>0?1:0)-(grain(x,y)>.95?1:0),1,5)];}
    if(d<back)return back-d<2.2?MB[0]:Math.abs(s2)*d<1.2?RO[1]:RO[clamp((s2>0?1:2)-(grain(x,y)>.94?1:0),0,3)];
    return MB[h(F(a/TAU*60),F(d/14))>.6?2:1];
  }
  function tone(x,y){
    for(const [a,b,c,d]of PONDS){const o=Math.max(a-x,x-c,b-y,y-d);if(o<=9){if(o<=0)return hex(WATER[0]);const along=o===a-x||o===x-c?y:x;return o<1.2||o>7.8?S[0]:((along%30)+30)%30<1.3?S[1]:S[h(F(along/30),a)>.5?5:4];}}
    for(const e of EDGE){const d=Math.abs(x-e);if(d<7){if(d>6)return S[0];if(d>4)return G[2];return((y%18)+18)%18<2?G[3]:S[1];}}
    if(x<EDGE[0])return Math.abs(y-300)<25?flag(x,y):brick(x,y);
    if(x<EDGE[1])return flag(x,y);
    const dx=x-RING.x,dy=y-RING.y,d=Math.hypot(dx,dy);if(d<RING.r)return rosace(d,(Math.atan2(dy,dx)+TAU)%TAU,x,y);
    return flag(x,y);
  }
  // Luar que atravessa a cúpula: claro nos vidros, escuro nas nervuras de ferro; e o clarão das janelas ao pé da parede.
  function light(x,y){
    const dx=x-MOON.x,dy=y-MOON.y,d=Math.hypot(dx,dy*1.02);let m=1;
    if(d<MOON.r){const s=Math.atan2(dy,dx)/TAU*16,e=Math.abs(s-R(s))*d*TAU/16,rib=e<2.6||[42,84].some(r=>Math.abs(d-r)<1.9)||d<9;m+=rib?.12:.98-.42*d/MOON.r;}
    else if(d<MOON.r+3)m+=.12;
    for(const c of[218,250,450,670,930]){const u=x-c-(y-72)*.5,v=y-72;if(v>10&&v<92&&Math.abs(u)<24&&Math.abs((u+48)%16-8)>1.4&&v%28>2)m+=.24*(1-v/92);}
    return m;
  }
  function floor(g,o){
    // Água dos tanques: escura, com a parede de dentro à vista só nos lados do fundo.
    for(const [a,b,c,d]of PONDS){
      for(let x=a;x<c;x+=.7)for(let y=b;y<d;y+=.7){const q=P(o,x,y),w=Math.sin(x*.06+Math.sin(y*.07)*2.2)+Math.sin(y*.09+Math.sin(x*.04)*2),e=Math.min(x-a,y-b);
        dot(g,q.x,q.y,e<11?(F((x-a<y-b?y:x)/15)+(e>5?1:0))%2?STONE[e<2?1:2]:STONE[1]:Math.abs(w)<.05?WATER[3]:Math.abs(w)<.14&&(R(q.x)+R(q.y))%2?WATER[2]:e<17||w>1.4?WATER[2]:WATER[1],1);}
      for(let x=a;x<c;x+=1){const q=P(o,x,b+11);if(h(x>>2)>.3)dot(g,q.x,q.y,WATER[4]);}for(let y=b+11;y<d;y+=1){const q=P(o,a+11,y);if(h(y>>2,3)>.3)dot(g,q.x,q.y,WATER[4]);}
    }
    // Musgo que avança das bordas e folhas caídas.
    for(let i=0;i<150;i++){const side=i%4,x=side<2?40+h(i,2)*1080:side===2?40+h(i,2)*20:1120-h(i,2)*20,y=side===0?72+h(i,1)*18:side===1?520-h(i,1)*18:72+h(i,1)*448,q=P(o,x,y);dot(g,q.x,q.y,KELP[1],3+i%5,2);if(i%2)dot(g,q.x+1,q.y-1,KELP[2],2);}
    for(let i=0;i<70;i++){const x=60+h(i,5)*1040,y=84+h(i,6)*424;if(PONDS.some(([a,b,c,d])=>x>a-6&&x<c+6&&y>b-6&&y<d+6))continue;const q=P(o,x,y),c=i%5===0?ROSE[2]:KELP[i%3?1:2];dot(g,q.x,q.y,c,3);dot(g,q.x+1,q.y-1,c,2);}
  }
  function dress(g,o,room,flames){const K=root.AuroraDressing.kit;K.candles(g,P(o,740,92),flames,5,4);K.papers(g,o,770,236,3,5);K.papers(g,o,250,170,6,4);}

  /* ---------- Vãos da estufa ---------- */
  function bay(px,a,b,type){
    const m=(a+b)/2,half=type==='lua'?50:Math.min(38,(b-a)/2-11),spring=type==='lua'?52:44,base=12,inside=(u,v,r=half)=>{const d=Math.abs(u+.5);return d<r&&v>=base&&v<spring+Math.sqrt(Math.max(0,r*r-d*d));};
    for(let u=-half-6;u<=half+6;u++)for(let v=base-4;v<spring+half+7;v++){
      if(!inside(u,v)){const d=Math.abs(u+.5),e=v<spring?d-half:Math.hypot(d,v-spring)-half;if(e<6&&v>=base)px(m+u,v,1,1,e>5||e<1?INK:IRON[u<0?3:2]);else if(v<base&&d<half+6)px(m+u,v,1,1,v===base-4?INK:IRON[3]);continue;}
      const d=Math.abs(u+.5),r=v<spring?half-d:half-Math.hypot(d,v-spring),ang=Math.atan2(v-spring,u+.5);
      // Céu de noite, copa das palmeiras de fora e a lua.
      let c=v>70?'#1f4450':v>46?'#1a3a44':'#142c34';
      if(type==='lua'){const D=Math.hypot(u-9,v-64);if(D<24)c=D>22.6?'#8fb8ac':Math.hypot(u-3,v-69)<5||Math.hypot(u-16,v-57)<4||Math.hypot(u-13,v-73)<2.6?'#b8d4bc':D>19&&u-9>4?'#cce0c4':'#eef8dc';else if(D<34)c=(u+v)%2?'#3f7478':'#2f5c62';else if(D<46&&(u+v*2)%4===0)c='#2f5c62';}
      for(let i=0;i<4;i++){const x=-half+8+i*half*.62+h(i,a)*8,y=26+h(i,a,2)*20,dx=u-x,dy=v-y;if(dy<0&&Math.abs(dx-Math.sin(v*.1+i)*2)<1.4)c='#0c1c1e';
        for(let k=0;k<7;k++){const t=k/6*Math.PI,l=15+h(i,k)*5,ex=Math.cos(t),L=dx*ex>=0||Math.abs(ex)<.2?Math.abs(dx):99;if(Math.abs(ex)>.15&&L<l*Math.abs(ex)){const w=L/Math.abs(ex)/l,arch=y+Math.sin(t)*l*w-w*w*13;if(Math.abs(v-arch)<2.6-w*1.6)c=(u+v)%3===0?'#14302c':'#0c1c1e';}}}
      if(v<base+9+3*Math.sin(u*.5+a))c=(u*3+v)%5===0?'#1c3a30':'#0e2222'; // canteiros de fora
      // Nervuras de ferro: montantes embaixo, leque em cima.
      const bar=v<spring?Math.abs(((u+half)%17)-8)<1:Math.abs(Math.sin(ang*4.5))*Math.hypot(u,v-spring)<1.1,rail=v===spring||v===spring-1||v===30||(v>spring&&Math.abs(Math.hypot(u,v-spring)-half*.55)<.8);
      if(r<1.6)c=IRON[4];else if(bar||rail)c=(u+v)%7===0?IRON[4]:IRON[3];
      px(m+u,v,1,1,c);}
    // Hera que desce da moldura.
    for(const s of[-1,1])for(let i=0;i<3;i++){let u=m+s*(half+3-i*5);const l=14+h(i,a+s)*30;for(let v=0;v<l;v++){if(h(v,i,a)>.75)u+=h(v,i)>.5?1:-1;const y=spring+half-6-i*3-v;px(u,y,1,1,KELP[1]);if(v%3===0){px(u+(v%2?1:-2),y,2,1,KELP[3]);px(u+(v%2?1:-2),y-1,1,1,KELP[2]);}}}
  }

  /* ---------- Peças ---------- */
  const sway=(p,t,n=8)=>((F(t*4.2+(p.sway||0))%n)+n)%n;
  const D=Hall.DRAW;
  D.hallFern=(g,q,p,t)=>put(g,'feto'+p.v,sway(p,t),q.x,q.y);
  D.hallOrchid=(g,q,p,t)=>{put(g,'orq_'+p.tint,sway(p,t),q.x,q.y);root.AuroraLumen?.glow(g,q.x,q.y-34,17,{rosa:'#e89ab4',jade:'#9ce0bc',lilas:'#b8a4f0'}[p.tint],.13+.04*Math.sin(t*1.3+p.x));};
  D.hallCloche=(g,q,p,t)=>{put(g,'redoma',p.v,q.x,q.y);root.AuroraLumen?.glow(g,q.x,q.y-26,24,p.v?'#8ff0d8':'#ffd89a',.26+.05*Math.sin(t*1.7+p.x));
    for(let i=0;i<4;i++){const a=t*(1.1+i*.2)+i*1.9,z=20+Math.sin(t*.9+i*2)*11;dot(g,q.x+Math.cos(a)*7,q.y-z,p.v?'#c8fff0':'#ffe9a8',i%2?1:2,1);}};
  D.hallBed=(g,q,p)=>put(g,'canteiro'+p.v,0,q.x,q.y);
  D.hallBench=(g,q)=>put(g,'bancada',0,q.x,q.y);
  D.hallLily=(g,q,p,t)=>put(g,'ninfeia',p.v,q.x+Math.sin(t*.5+p.x),q.y+R(Math.sin(t*1.1+p.x)*.8));
  D.hallTuft=(g,q,p)=>put(g,'moita',p.v,q.x,q.y);
  D.hallPond=()=>{};
  // Jardineira de pedra: a água do jarro cai no tanque e abre anéis.
  D.hallGardener=(g,q,p,t)=>{
    put(g,'jardineira',0,q.x,q.y);
    const x0=q.x-33,y0=q.y-46,y1=q.y+9;
    for(let i=0;i<34;i++){const k=((t*1.5+i/34)%1),x=x0-6*Math.sqrt(k),y=y0+(y1-y0)*k*k;dot(g,x-(i%3?0:1),y,i%4===0?'#f0fff4':i%3?'#9adcd0':'#4f9a98',i%3?1:2,2+R(k*3));}
    for(let i=0;i<3;i++){const k=(t*.7+i/3)%1;ring(g,x0-6,y1+1,3+k*17,k,i);}
    for(let i=0;i<8;i++){const k=(t*1.9+h(i))%1;dot(g,x0-6+(h(i,2)-.5)*20*k,y1-Math.sin(k*3.1)*8,'#d8fff0');}
  };
  Object.assign(Hall.COVER,{hallFern:[34,112],hallOrchid:[18,56],hallCloche:[14,60],hallBench:[40,50],hallGardener:[18,96]});
  function ring(g,x,y,r,k,seed){const n=R(r*3);for(let i=0;i<n;i++){if(h(i*3.1+seed)<k*.85)continue;const a=i/n*TAU;dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.46,k<.4?'#c8f4e4':'#4f9a94');}}

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  function floorLive(g,w,o,t,view){
    // Reflexos deitados que passeiam pelos tanques, e o rastro da lua na água.
    for(const [n,[a,b,c,d]]of PONDS.entries())for(let i=0;i<46;i++){const x=a+20+h(i,n)*(c-a-34)+Math.sin(t*.4+i)*5,y=b+20+h(i,n+5)*(d-b-30),k=Math.sin(t*1.2+i*2.1+n);if(k<.1)continue;const q=P(o,x,y);if(!seen(q,view,8))continue;g.globalAlpha=.2+.5*k;dot(g,q.x-3-i%4,q.y,i%6?'#4a9490':'#d8fff0',6+i%5,1);if(i%3===0)dot(g,q.x-1,q.y+1,'#1f5458',5,1);}
    g.globalAlpha=1;
  }
  function live(g,w,o,view,t){
    // Feixes do luar entre as nervuras: descem inclinados até a rotunda, com pólen dentro.
    const c=P(o,MOON.x,MOON.y);
    if(seen(c,view,260)){
      const H=236,lean=-.34;
      for(let s=-3;s<=3;s++){const a=(.05+.018*Math.sin(t*.6+s*1.7))*(1-Math.abs(s)*.1);g.fillStyle='#d4f8e4';
        for(let v=0;v<H;v+=2){const k=v/H,x=c.x+s*27*(1-k*.3)+v*lean,y=R(c.y+Math.abs(s)*-4+18-v),ww=R(9*(1-k*.35));if(y<-2||y>view.h+2)continue;g.globalAlpha=a*(1-k*.85);g.fillRect(R(x-ww),y,ww*2,1);g.globalAlpha=a*.55*(1-k*.85);g.fillRect(R(x-ww+2),y+1,ww*2-4,1);}}
      for(let i=0;i<34;i++){const k=(h(i)+t*.028*(1+h(i,3)))%1,v=(1-k)*H*.86,x=c.x+(h(i,4)-.5)*170*(1-v/H*.3)+v*lean+Math.sin(t*.7+i)*5;g.globalAlpha=.2+.6*Math.max(0,Math.sin(t*1.5+i));dot(g,x,c.y+14-v,i%5?'#c8f0cc':'#fff6d0',i%6?1:2);}
      g.globalAlpha=1;
    }
    if(w.battle)return;
    // Vaga-lumes sobre os canteiros e o lago: acendem, andam um pouco e apagam.
    for(let i=0;i<30;i++){const on=Math.sin(t*(.7+h(i)*.6)+i*2.4);if(on<.1)continue;const x=70+h(i,8)*690+Math.sin(t*.5+i)*18,y=96+h(i,9)*400+Math.cos(t*.4+i*1.7)*16,q=P(o,x,y,16+22*h(i,4)+Math.sin(t+i)*5);if(!seen(q,view,10))continue;root.AuroraLumen?.glow(g,q.x,q.y,9,'#c8f07a',.3*on);dot(g,q.x,q.y,'#f4ffc0',on>.7?2:1,1);}
  }
  root.AuroraPalm={tone,floor,dress,bay,floorLive,live,light,put};
})(window);

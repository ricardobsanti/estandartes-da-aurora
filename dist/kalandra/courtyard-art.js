/* Arte do Pátio da Travessia (0.50): noite fechada, pedra quase de uma cor só e a luz marcando os lugares
 * (lampiões, forja, cristal, ninho e portal); arcada, a grande árvore e as ilhas do horizonte ficam na sombra. Tudo pintado ponto a ponto, uma vez só. */
(function(root){
 'use strict';
 const {h,clamp,hex,ramp,dither,INK,GOLD,STONE,buffer,rect,line,ball,tuft,trunk,hang,smooth}=root.AuroraPixels;
 const F=Math.floor,R=Math.round,TAU=Math.PI*2,K=2/3,W=360,D=252,O={x:264,y:87};
 const at=(x,y,z=0)=>[R((x-y)*K+O.x),R((x+y)*K/2-z+O.y)];
 const STAGE=ramp('121a2a 1c2738 28374a 384b5e 50677a 7a909a'),WARM=ramp('1a1e2c 27303e 35414f 48555f 667076'),BRONZE=ramp('2c2428 4c3a30 7a5c3e a88452'),NIGHT=ramp('10162a 182240 263656 3c5478 6484a4'),GRASS=ramp('0f1e24 152a2e 1d3a38 2a4e46 456a58'),BRICK=ramp('1e161e 3a2228 5c3230 7e463a a8684e'),WOOD=ramp('1a141a 32242a 4e3a34 705644 98785a'),TEAL=ramp('0e2c3a 175064 248898 58c8c4 c0f8e8'),VIOL=ramp('161230 2a2258 50409a 9480dc e6dcff'),
  BLOSSOM={leaf:ramp('191530 2a2044 40305c 5c4474 80628e a88cac'),bark:ramp('151420 282434 3e3844 5a5058 7e7070'),bloom:ramp('80628e a88cac 5c4474')},GREEN={leaf:ramp('0e1c20 14282a 1c3836 2a4e46 40685a 648a74'),bark:BLOSSOM.bark,bloom:ramp('8a7ca4 a8a0b8 6c64a0')},IVORY=ramp('343446 545666 7c7e88 a8a69e d8d0b8');
 const css=c=>'rgb('+c.join(',')+')';
 /* ---------- Praça ---------- */
 const CENTER=[196,151],GATE=[275,57];
 function ground(x,y,sx,sy){
  const e=dither(sx,sy),a=smooth(x,y,46,3),b=smooth(x,y,15,8),dx=x-CENTER[0],dy=y-CENTER[1],d=Math.hypot(dx,dy),an=(Math.atan2(dy,dx)+TAU)/TAU;
  const pick=(p,v)=>p[clamp(F(v),0,p.length-1)];
  // Selo da praça: anéis de pedra quase da mesma cor, com filetes de bronze gasto.
  if(d<92){
   if(Math.abs(d-90)<1.2||Math.abs(d-53)<.9)return BRONZE[e>.5?2:1];
   if(Math.abs(d-71)<.8)return STAGE[0];
   if(d>71){const n=an*24,i=F(n),u=n-i,v=(d-71)/18,q=Math.hypot((u-.5)*1.5,v-.5);if(u<.04)return STAGE[0];if(i%6===0&&q<.3)return BRONZE[q<.15?3:2];return pick(STAGE,1.5+h(i,2)*.8+e*.3);}
   if(d>54){const n=an*24,u=n%1;return u<.04?STAGE[0]:pick(STAGE,1.1+h(F(n))*.8+e*.3);}
   const n=an*8,i=F(n),u=Math.abs(n-i-.5)*2;return u<1-d/50&&d>14?pick(STAGE,(n-i<.5?2.6:1.9)):pick(STAGE,.7+a*.9+e*.5);
  }
  // Caminho de pedra até o portal.
  const gx=GATE[0]-CENTER[0],gy=GATE[1]-CENTER[1],gl=Math.hypot(gx,gy),t=(dx*gx+dy*gy)/gl,o=Math.abs(dx*gy-dy*gx)/gl;
  if(t>80&&t<gl-8&&o<17){if(o>15.6)return BRONZE[1];const j=F(t/13),v=t%13;return v<1?STAGE[0]:pick(STAGE,1.8+h(j,3)*.8+e*.3);}
  // Pisos das oficinas.
  if(Math.abs(x-64)<35&&Math.abs(y-125)<30){const i=F(x/7),j=F((y+(i%2)*6)/12),u=x%7,v=(y+(i%2)*6)%12;if(Math.max(Math.abs(x-64)-32,Math.abs(y-125)-27)>0)return STAGE[1];return u<1||v<1?BRICK[0]:pick(BRICK,1.1+h(i,j,3)*1.6-(b>.66?1:0));}
  if(Math.hypot(x-146,(y-50)*1.1)<36){const r=Math.hypot(x-146,(y-50)*1.1),i=F(x/9),j=F(y/9);if(r>34)return VIOL[2];return x%12<1||y%12<1?NIGHT[0]:pick(NIGHT,.9+h(F(x/12),F(y/12),2)*1.1);}
  if(Math.abs(x-292)<33&&Math.abs(y-191)<27){const j=F(y/8),v=y%8,s=(x+j*23)%41;return v<1||s<1?WOOD[0]:pick(WOOD,1.6+h(j,F((x+j*23)/41))*1.2+(Math.sin(x*.4+j*3)>.8?-.8:0)+(v<2?.8:0));}
  // Canteiros nas bordas, com relva e flores; no resto, lajes gastas com musgo nas juntas.
  const edge=Math.min(x,y,W-x,D-y),wild=edge+(b-.5)*24;
  if(wild<(a>.62?24:9)){const cx=F(sx/5),cy=F(sy/4),n=h(cx,cy,2),ix=sx-cx*5,iy=sy-cy*4;let k=1+a*1.7+e*.6;if(n>.5&&(iy===1&&(ix===1||ix===3)||iy===2&&ix===2))k+=1.2;const fx=F(sx/8),fy=F(sy/6),m=h(fx,fy,9);if(m>.93){const u=sx-fx*8-4,v=sy-fy*6-2,q=Math.abs(u)+Math.abs(v);if(!q)return IVORY[3];if(q===1)return IVORY[2];}if(wild>(a>.62?21:6))return STAGE[0];return pick(GRASS,k);}
  const s=34;let p=9e9,q=9e9,id=0,ox=0,oy=0;const i=F(x/s),j=F(y/s);for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const X=(i+m+.2+h(i+m,j+n,5)*.6)*s,Y=(j+n+.2+h(i+m,j+n,6)*.6)*s,l=Math.hypot(x-X,y-Y);if(l<p){q=p;p=l;id=h(i+m,j+n,7);ox=x-X;oy=y-Y;}else if(l<q)q=l;}
  if(q-p<1.7)return h(sx>>1,sy>>1,3)>.86?GRASS[2]:STAGE[0];
  return pick(id>.84?WARM:STAGE,1.35+id*.95+(q-p<4&&ox+oy<0?.8:0)-(q-p<4&&ox+oy>0?.5:0)+(h(sx,sy,4)>.98?-1:0)+e*.35);
 }
 // Poças de luz no chão: [x, y, raio, cor], em degraus pontilhados.
 const POOLS=[[70,152,54,[150,74,30]],[150,72,46,[62,48,140]],[262,84,60,[24,104,116]],[292,212,42,[128,76,34]]];
 function floor(g,lamps){
  const pools=[...POOLS,...lamps.map(([x,y])=>[x,y,50,[132,86,40]])];
  const w=g.canvas.width,hh=g.canvas.height,c=document.createElement('canvas');c.width=w;c.height=hh;const k=c.getContext('2d'),im=k.createImageData(w,hh),d=im.data;
  for(let py=0;py<hh;py++)for(let px=0;px<w;px++){const sx=px-O.x+.5,sy=py-O.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(x<0||y<0||x>W||y>D)continue;const col=ground(x,y,px,py),e=dither(px,py);let m=1;const wall=Math.min(x,y);if(wall<20)m-=.1+.24*clamp(F((20-wall)/20*3+e)/3,0,1);
   for(const [ax,ay,r]of[[64,125,34],[146,50,26],[292,191,30],[275,60,36]]){const q=Math.hypot(x-ax-5,y-ay-5)/r;if(q<1)m-=.26*clamp(F((1-q)*4+e)/3,0,1);}
   let lr=0,lg=0,lb=0;for(const [ax,ay,r,q]of pools){const l=1-Math.hypot(x-ax,y-ay)/r;if(l<=0)continue;const k=clamp(F(l*6+e)/6,0,1);lr+=q[0]*k;lg+=q[1]*k;lb+=q[2]*k;}
   const lit=.35+(col[0]+col[1]+col[2])/3/110,i=(py*w+px)*4;d[i]=clamp(col[0]*m+lr*lit*.75,0,255);d[i+1]=clamp(col[1]*m+lg*lit*.75,0,255);d[i+2]=clamp(col[2]*m+lb*lit*.75+(m<1?4:0),0,255);d[i+3]=255;}
  k.putImageData(im,0,0);g.drawImage(c,0,0);
 }
 /* ---------- Arcada com glicínias (paredes norte e oeste, abertas para o céu) ---------- */
 function arcade(len,step,skip,seed){
  const s=buffer(len),V=44;
  for(let u=0;u<len;u++){const n=F(u/step),m=(n+.5)*step,q=Math.abs(u-m),open=skip.includes(n);
   for(let v=0;v<13;v++){const row=F(v/6),x=(u+row%2*7)%14;s.px(u,v,v===12?STAGE[5]:v===11?STAGE[4]:v%6===0||x===0?STAGE[0]:STAGE[clamp(F(1.8+h(F((u+row%2*7)/14),row,seed)*1.6),0,4)]);}
   if(open)continue;
   for(let v=13;v<V;v++){const r=step/2-5,spring=20,inside=q<r&&(v<spring||Math.hypot(q/r,(v-spring)/(r*.95))<1);if(inside)continue;const near=q<r+2.5&&(v<spring?true:Math.hypot(q/(r+2.5),(v-spring)/(r*.95+2.5))<1);
    const e=u-(u<m?n*step:(n+1)*step),post=v<spring+3;s.px(u,v,v>=V-2?STAGE[5]:v===V-3||v===V-7?STAGE[0]:near?STAGE[4]:post?STAGE[clamp(F(3.4-e*.32),0,5)]:STAGE[2+(h(u>>1,v>>1,seed)>.7?1:0)]);if(v>=V-6&&v<V-3)s.px(u,v,(u%10)<5?BRONZE[2]:STAGE[2]);}
  }
  for(let n=0;n<=len/step;n++){if(skip.includes(n)&&skip.includes(n-1))continue;const u=clamp(n*step,4,len-5);if(n*step>len-step)continue;rect(s,u-5,22,10,1,INK);rect(s,u-5,23,10,3,STAGE[5]);rect(s,u-5,13,10,3,STAGE[4]);rect(s,u-5,16,10,1,INK);rect(s,u-4,V,8,3,STAGE[4]);}
  // Pilar de remate na ponta da mureta.
  for(let u=len-13;u<len;u++)for(let v=0;v<V+7;v++){const e=u===len-13||u===len-1,row=F(v/8);s.px(u,v,e||v%8===0?STAGE[0]:STAGE[clamp(F(2.6-(u-len+13)*.12+h(F((u+row%2*4)/8),row,seed)),0,4)]);}
  rect(s,len-15,V+7,17,1,INK);rect(s,len-15,V+8,17,3,STAGE[4]);rect(s,len-15,V+11,17,1,STAGE[5]);
  // Glicínias: folhagem sobre o friso e cachos longos pendendo.
  for(let u=2;u<len;u+=3){const n=F(u/step);if(skip.includes(n))continue;const k=smooth(u,seed,34,seed);if(k<.52)continue;tuft(s,u,R(V+1+(k-.4)*13),4+F(h(u,seed)*3),GREEN.leaf,1+F(h(u,1)*3),seed);}
  const Q=ramp('1e1c40 322e60 4c4684 6e68a4 9890c0');for(let i=0;i<len/14;i++){const u=h(i,seed,2)*len;if(skip.includes(F(u/step))||smooth(u,seed,34,seed)<.55)continue;const l=7+h(i,seed,3)*17;for(let v=0;v<l;v++){const w=2.4*(1-v/l)+.4;for(let x=-w;x<=w;x++)s.px(u+x,V-1-v,Q[clamp(F(3.2-x*.7-v/l*1.8+h(R(u+x),v,i)*1.3),0,4)]);}}
  for(let u=1;u<len;u+=5){const n=h(u,seed,5);if(n<.3)tuft(s,u,2,3+F(n*6),GREEN.leaf,1+F(h(u,2)*3),seed);if(n>.4&&n<.44){const c=GREEN.bloom[F(n*50)%3];for(const [a,b]of[[-1,0],[1,0],[0,1],[0,-1]])s.px(u+a,7+F(n*9)%4+b,c);s.px(u,7+F(n*9)%4,GOLD[4]);}}
  return s.done();
 }
 function stand(g,c,q,dir,z=0,thick=4){const n=c.width,H=c.height,k=document.createElement('canvas');k.width=n;k.height=H;const x=k.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=css(STAGE[1]);x.fillRect(0,0,n,H);
  for(const [im,off]of[[k,thick],[k,F(thick/2)],[c,0]])for(let u=0;u<n;u++)g.drawImage(im,u,0,1,H,dir>0?q[0]+u-off:q[0]-u-1+off,q[1]+F(u/2)-H+1-z-F(off/2),1,H);}
 /* ---------- Sprites ---------- */
 const bank=new Map();
 const sprite=(key,w,height,fn)=>{if(!bank.has(key)){const s=buffer(w,height);fn(s,w/2);bank.set(key,s.done());}return bank.get(key);};
 const put=(g,c,x,y,z=0)=>{const q=at(x,y,z);g.drawImage(c,R(q[0]-c.width/2),q[1]-c.height+1);};
 /* Bloco em perspectiva, com textura por face: t(u,v,face) devolve a cor. cx = centro na folha; cy = altura do chão no centro. */
 function block(s,cx,cy,w,d,hh,z,t){
  const pr=(x,y,k)=>[cx+(x-y)*K,cy-(x+y)*K/2+k];
  for(let i=0;i<=(w+d)*K;i++){const sx=-(w+d)/2*K+i+.0;for(let j=0;j<=(w+d)*K/2;j++){const sy=-(w+d)/4*K+j,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(Math.abs(x)>w/2||Math.abs(y)>d/2)continue;const c=t(x+w/2,y+d/2,'t');if(c)s.px(cx+sx,cy-sy+z+hh,Math.max(Math.abs(x)-w/2,Math.abs(y)-d/2)>-.9?t(x+w/2,y+d/2,'e')||c:c);}}
  for(let i=0;i<w*K;i++){const x=-w/2+(i+.5)/K,[a,b]=pr(x,d/2,z);for(let v=0;v<hh;v++){const c=t(x+w/2,v,'l');if(c)s.px(F(a),R(b)+v,v===0&&z<1?INK:c);}}
  for(let i=0;i<d*K;i++){const y=d/2-(i+.5)/K,[a,b]=pr(w/2,y,z);for(let v=0;v<hh;v++){const c=t(d/2-y,v,'r');if(c)s.px(F(a),R(b)+v,v===0&&z<1?INK:c);}}
 }
 const stone=(p,bw=9,bh=6,seed=1)=>(u,v,f)=>{if(f==='e')return p[p.length-1];const row=F(v/bh),x=(u+row%2*bw/2)%bw,n=h(F((u+row%2*bw/2)/bw),row,seed);if(x<1||v%bh<1)return p[0];return p[clamp(F((f==='t'?3.2:f==='l'?2.2:1.1)+n*1.3+(v%bh>bh-1.6?.7:0)),0,p.length-1)];};
 const boards=(p,bw=6)=>(u,v,f)=>f==='e'?p[4]:u%bw<1?p[0]:p[clamp(F((f==='t'?2.9:f==='l'?2.1:1.1)+h(F(u/bw),f==='t'?1:2)*1.2+(Math.sin(v*.7+F(u/bw)*3)>.75?-.7:0)),0,4)];
 const flat=(p,t=3,l=2,r=1)=>(u,v,f)=>p[f==='e'?4:f==='t'?t:f==='l'?l:r];
 // Forja: forno de tijolo com boca acesa, chaminé, toldo, bigorna, tina e armas encostadas.
 function forgeArt(){return sprite('forge',112,104,(s,m)=>{
  block(s,m,22,54,38,3,0,stone(STAGE,11,3));
  const cx=m-5,cy=27;
  block(s,cx,cy,30,20,25,3,stone(BRICK,7,5,3));block(s,cx,cy,34,24,3,27,flat(STAGE,4,3,2));
  block(s,cx-3,cy+3,18,12,24,30,stone(BRICK,7,5,8));block(s,cx-3,cy+3,22,15,4,53,flat(IVORY,3,2,1));block(s,cx-3,cy+3,14,8,2,57,flat(BRICK,0,1,0));
  // Boca do forno na face da esquerda.
  for(let i=-8;i<=8;i++)for(let v=0;v<17;v++){const q=v<9?Math.abs(i)/8:Math.hypot(i/8,(v-9)/8);if(q>1)continue;const u=cx-6+i,b=cy-6-i*.5+v-3;s.px(u,b,q>.8?IVORY[i<0?3:1]:q>.66?INK:v<3?GOLD[4]:v<7?hex('#ff9a3c'):v<10?hex('#c8442c'):hex('#4a1a24'));}
  // Bigorna no cepo.
  const ax=m+20,ay=9;block(s,ax,ay,13,12,9,2,boards(WOOD,4));rect(s,ax-4,ay+12,9,5,NIGHT[1]);rect(s,ax-9,ay+16,19,4,INK);rect(s,ax-8,ay+17,17,3,NIGHT[3]);rect(s,ax-8,ay+19,17,1,NIGHT[4]);rect(s,ax-11,ay+18,4,2,NIGHT[3]);line(s,ax-2,ay+21,ax+7,ay+25,WOOD[3],2);rect(s,ax-5,ay+20,5,5,STAGE[3]);rect(s,ax-5,ay+24,5,1,STAGE[5]);
  // Tina e carvão.
  for(let u=-7;u<=7;u++)for(let v=0;v<12;v++){const e=Math.sqrt(49-u*u)*.32;if(v<-e+2)continue;s.px(m-31+u,15+v-R(e)+2,Math.abs(u)>6?INK:v===3||v===9?GOLD[1]:WOOD[clamp(F(3-u*.25),1,4)]);}for(let u=-6;u<=6;u++)for(let v=-2;v<=2;v++)if(Math.hypot(u/6,v/2.4)<1)s.px(m-31+u,27+v,TEAL[v>0?3:2]);
  for(let i=0;i<16;i++){const u=m-14+h(i,1)*15,v=5+h(i,2)*5;ball(s,u,v,2,ramp('10121c 1e2230 3a4256'));}
 });}
 // Encantos: altar octogonal, livro aberto e anel de runas; o cristal flutua (desenhado a cada quadro).
 function runeArt(){return sprite('rune',84,64,(s,m)=>{
  block(s,m,15,42,32,4,0,stone(STAGE,10,4,4));block(s,m,17,32,24,4,4,stone(NIGHT,8,4,5));block(s,m,18,17,14,14,8,(u,v,f)=>f!=='t'&&f!=='e'&&Math.abs(u-(f==='l'?8.5:7))<1.5&&v>2&&v<12?VIOL[v%4<2?4:3]:stone(NIGHT,20,7,2)(u,v,f));block(s,m,18,27,21,3,22,(u,v,f)=>f==='e'?GOLD[3]:f==='t'?(Math.abs(Math.hypot(u-13.5,v-10.5)-7.5)<.9?VIOL[4]:(F(u/3)+F(v/3))%2?VIOL[1]:VIOL[2]):v===2?GOLD[2]:VIOL[f==='l'?1:0]);
  for(const [x,y,l,c]of[[-25,7,17,VIOL],[-20,5,10,TEAL],[25,8,14,TEAL],[30,11,9,VIOL],[20,4,8,VIOL]])for(let v=0;v<l;v++){const w=v>l-5?(l-v)*.7:3.2;for(let u=-w;u<=w;u++)s.px(m+x+u+v*x*.006,y+v,Math.abs(u)>w-.9?c[0]:c[u<0?3+(v>l*.6):1+(v>l*.6)]);}
  for(let u=-11;u<=11;u++)for(let v=0;v<5;v++){const y=37-Math.abs(u)*.16+v*.9;s.px(m+u,y-4,v===0?BRICK[2]:!u?INK:v>1&&v<4&&(u+v)%3===0?NIGHT[2]:IVORY[4]);}
  for(const x of[-13,13]){rect(s,m+x,32,2,6,IVORY[4]);s.px(m+x,39,GOLD[4]);s.px(m+x,40,GOLD[3]);}
 });}
 // Ninho dos companheiros: ninho trançado num tronco, com aquecedores de latão e panos.
 function nestArt(){return sprite('nest',92,60,(s,m)=>{
  block(s,m,17,46,30,3,0,stone(STAGE,10,3,6));
  for(let v=0;v<17;v++){const w=17+Math.max(0,5-v)*1.1+(v>12?(v-12)*.8:0);for(let u=-w;u<=w;u++){const e=Math.sqrt(Math.max(0,1-(u/w)**2))*7,k=2.5-u/w*1.6+Math.sin(u*1.1+v*.2)*.8;s.px(m+u,18+v-e+3,Math.abs(u)>w-1?INK:WOOD[clamp(F(k),0,4)]);}}
  for(let i=0;i<260;i++){const a=h(i,1)*TAU,r=.72+h(i,2)*.34,u=Math.cos(a)*21*r,v=Math.sin(a)*9*r+(h(i,3)-.5)*4;for(let k=0;k<5;k++)s.px(m+u+k-2,33+v+(h(i,4)>.5?k*.5:-k*.5),[WOOD[2],WOOD[3],WOOD[4],GOLD[2]][i%4]);}
  for(let u=-14;u<=14;u++)for(let v=-5;v<=5;v++)if(Math.hypot(u/14,v/5)<1)s.px(m+u,34+v,BLOSSOM.leaf[clamp(F(1.4+(v+5)*.16+h(u>>1,v)*1.2),0,4)]);
  for(const x of[-25,25]){rect(s,m+x-1,14,3,16,GOLD[1]);rect(s,m+x-1,14,1,16,GOLD[3]);rect(s,m+x-3,13,7,2,GOLD[2]);rect(s,m+x-4,30,9,2,GOLD[3]);rect(s,m+x-4,32,9,8,INK);rect(s,m+x-3,33,7,6,hex('#ff9a4a'));rect(s,m+x-1,34,3,4,GOLD[4]);rect(s,m+x-3,40,7,2,GOLD[2]);}
 });}
 // Portal: anel de pedra com runas de latão, astrolábio e trepadeiras; pintado de frente e assentado no plano.
 const PORTAL={w:78,h:92,cy:47,r:22};
 function gateArt(){return sprite('gate',PORTAL.w,PORTAL.h,(s,m)=>{const {cy,r}=PORTAL;
  for(const d of[-1,1]){const c=m+d*30;for(let v=0;v<44;v++)for(let u=-7;u<=7;u++){const n=h(F((u+(F(v/8)%2)*4)/8),F(v/8),d+4);s.px(c+u,v,Math.abs(u)===7||v%8===0?STAGE[0]:STAGE[clamp(F(3.5-u*.24+n*1.1-1),1,5)]);}rect(s,c-9,42,19,4,STAGE[4]);rect(s,c-9,45,19,1,STAGE[5]);rect(s,c-9,41,19,1,INK);rect(s,c-9,0,19,5,STAGE[3]);rect(s,c-9,5,19,1,STAGE[5]);rect(s,c-2,16,4,16,INK);rect(s,c-1,17,2,14,TEAL[3]);ball(s,c,50,4,GOLD);}
  for(let u=-36;u<=36;u++)for(let v=-46;v<=44;v++){const q=Math.hypot(u,v);if(v<0?Math.abs(u)>r+9||Math.abs(u)<=r:q>r+13||q<=r)continue;if(v<-cy+1)continue;const a=(Math.atan2(Math.max(0,v),u)+TAU)/TAU*22,i=F(a),e=a-i,row=v<0?F((v+60)/9):0,ed=v<0?(v+60)%9<1:e<.07;const out=v<0?Math.abs(u)-r:q-r;
   s.px(m+u,cy+v,out>12||out<1.4?STAGE[0]:out<3.4?GOLD[u<0?4:2]:ed?STAGE[0]:out>5.5&&out<9.5&&(v<0?Math.abs((v+60)%9-5)<2:Math.abs(e-.5)<.2)?((v<0?row:i)%2?TEAL[4]:GOLD[4]):STAGE[clamp(R(2.7+(v-u)/30+h(v<0?row:i,3)*1.1),1,5)]);}
  for(let i=-6;i<=6;i++)for(let v=0;v<14;v++){const w=6-Math.abs(v-6)*.75;if(Math.abs(i)<=w)s.px(m+i,cy+r+4+v,Math.abs(i)>w-1?INK:i<0?TEAL[4]:TEAL[2]);}
  for(let i=0;i<14;i++){const t=i/13*1.25+1.75;tuft(s,m+Math.cos(t)*34,cy+Math.sin(t)*34,4,GREEN.leaf,1+i%3,4);if(i%3===0){const x=m+Math.cos(t)*35,y=cy+Math.sin(t)*35;for(const [p,q]of[[-1,0],[1,0],[0,1],[0,-1]])s.px(x+p,y+q,GREEN.bloom[0]);s.px(x,y,GOLD[4]);}}
  for(let i=0;i<5;i++)hang(s,m-34+i*4,62-i*2,14+h(i,3)*16,GREEN.leaf,GREEN.bloom[i%3]);for(let i=0;i<4;i++)tuft(s,m+28+i*3,4+i%2*3,4,GREEN.leaf,2,5);
 });}
 // A grande árvore do pátio: copa em flor, raízes à mostra, lanternas e um balanço.
 function treeArt(){return sprite('tree',150,132,(s,m)=>{
  for(let i=0;i<9;i++){const d=i-4;line(s,m+d*2,12,m+d*7,1+Math.abs(d)%2*2,BLOSSOM.bark[i%2?1:2],3);}
  const big={leaf:BLOSSOM.leaf,bark:BLOSSOM.bark};trunk(s,m,20,big,3,{top:52,flare:.7,bend:.9,knot:30});
  for(const [x,y,u,v]of[[-3,34,-42,54],[4,36,42,56],[-2,42,-22,66],[3,43,20,68]]){line(s,m+x,y,m+u,v,INK,6);line(s,m+x+1,y+1,m+u+1,v+1,BLOSSOM.bark[2],4);line(s,m+x+1,y+4,m+u+1,v+4,BLOSSOM.bark[4],1);}
  const G=[[-46,55,14],[46,56,14],[-28,65,15],[26,66,15],[0,69,15],[-4,58,13],[61,51,9],[-61,50,9],[14,57,12],[-22,56,12]];
  for(let layer=0;layer<4;layer++)for(const [x,y,r]of G)for(let i=0;i<r*1.7;i++){const a=h(i,layer,x)*TAU,q=Math.sqrt(h(i,layer+4,y))*(r-layer*1.5);tuft(s,R(m+x-layer*1.2+Math.cos(a)*q*1.15),R(y+layer*2.4+Math.sin(a)*q*.74),3+F(h(i,x)*3),BLOSSOM.leaf,layer+(h(i,y,layer)>.75?1:0),layer);}
  for(let i=0;i<26;i++){const u=m+(h(i,8)-.5)*118;hang(s,u,48+h(i,9)*7,5+h(i,10)*11,BLOSSOM.leaf,BLOSSOM.bloom[i%3]);}
  for(const [u,v,l]of[[-38,46,9],[35,48,12],[-16,48,6],[55,45,6]]){rect(s,m+u,v-l,1,l,WOOD[2]);rect(s,m+u-3,v-l-8,7,8,INK);rect(s,m+u-2,v-l-7,5,6,hex('#ffb45c'));rect(s,m+u-1,v-l-6,3,4,GOLD[4]);rect(s,m+u-3,v-l,7,1,GOLD[2]);}
  for(let i=0;i<7;i++)tuft(s,m-22+i*7,3+F(h(i,2)*4),4,GREEN.leaf,2,3);
 });}
 const lampArt=()=>sprite('lamp',22,48,(s,m)=>{block(s,m,6,13,13,5,0,stone(STAGE,7,5,2));rect(s,m-1,10,3,20,NIGHT[1]);rect(s,m-1,10,1,20,NIGHT[3]);rect(s,m-3,18,7,2,GOLD[2]);rect(s,m-5,29,11,2,GOLD[2]);rect(s,m-4,31,9,10,INK);rect(s,m-3,31,7,9,hex('#ff9f4a'));rect(s,m-2,32,5,7,GOLD[4]);rect(s,m,31,1,9,GOLD[1]);rect(s,m-5,41,11,2,GOLD[3]);rect(s,m-3,43,7,2,GOLD[2]);rect(s,m,45,1,3,GOLD[4]);});
 const PROPS={
  crates:()=>sprite('crates',44,42,(s,m)=>{block(s,m-6,10,17,17,13,0,boards(WOOD,5));block(s,m+10,7,13,13,10,0,boards(WOOD,4));block(s,m-5,11,12,12,9,13,boards(WOOD,4));for(let i=0;i<9;i++)ball(s,m+7+(i%3)*3,17+F(i/3)*2,2,[BRICK[2],BRICK[3],GOLD[3]]);}),
  books:()=>sprite('books',26,26,(s,m)=>{for(let i=0;i<5;i++){const c=[BRICK,TEAL,GOLD,VIOL,BRICK][i],x=m-9+(i%2)*2;rect(s,x,2+i*4,17,4,INK);rect(s,x+1,3+i*4,15,3,c[2]);rect(s,x+1,5+i*4,15,1,c[3]);rect(s,x+13,3+i*4,3,2,IVORY[4]);}}),
  pot:()=>sprite('pot',28,34,(s,m)=>{for(let v=0;v<10;v++)rect(s,m-4-F(v/4),1+v,9+F(v/4)*2,1,v===9?BRICK[4]:BRICK[2+(v>6)]);for(let i=0;i<7;i++)tuft(s,m-7+i*2.4,14+F(h(i,3)*8),4,GREEN.leaf,1+i%3,i);for(let i=0;i<5;i++){const x=m-8+i*4,y=17+h(i,6)*10,c=GREEN.bloom[i%3];for(const [a,b]of[[-1,0],[1,0],[0,1],[0,-1]])s.px(x+a,y+b,c);s.px(x,y,GOLD[4]);}}),
  bench:()=>sprite('bench',46,28,(s,m)=>{block(s,m-10,10,5,12,7,0,stone(STAGE,5,4));block(s,m+9,5,5,12,7,0,stone(STAGE,5,4));block(s,m,8,40,13,3,7,boards(WOOD,6));}),
  banner:()=>sprite('banner',24,62,(s,m)=>{rect(s,m-8,1,2,58,WOOD[2]);rect(s,m-8,1,1,58,WOOD[4]);rect(s,m-10,54,20,2,GOLD[2]);ball(s,m-7,59,2,GOLD);for(let u=0;u<15;u++)for(let v=0;v<34-Math.abs(u-7);v++){const d=Math.hypot(u-7,v-13);s.px(m-6+u,53-v,u===0||u===14?GOLD[3]:d<3?GOLD[4]:d<4.6?TEAL[0]:Math.abs(d-6)<.8?GOLD[2]:TEAL[(u+v>>2)%5?1:2]);}})
 };
 /* Rocha sob a ilha: placas facetadas, veios de cristal, raízes e fios de água. */
 function underside(g){
  const s=buffer(600,540),A=[(0-D)*K+O.x,D*K/2+25+O.y],Bx=(W-D)*K+O.x,By=(W+D)*K/2+25+O.y,Cx=W*K+O.x,Cy=W*K/2+25+O.y,ROCK=ramp('0a101c 101a2a 18263a 22344a 30465c 4a6274');
  for(let x=R(A[0]);x<Cx;x++){const left=x<Bx,top=left?A[1]+(By-A[1])*(x-A[0])/(Bx-A[0]):By+(Cy-By)*(x-Bx)/(Cx-Bx),u=left?(Bx-x)/(Bx-A[0]):(x-Bx)/(Cx-Bx),spike=h(F(x/9),4)*(1-Math.abs(x%9-4)/5);
   const depth=Math.max(3,60*(1-Math.pow(u,1.5))*(.86+smooth(x,1,26,5)*.24)+spike*13*(1-u*.7));
   for(let y=0;y<depth;y++){const wx=x+Math.sin(y*.11)*4,cw=24-y*.05,i=F((wx+F(y/17)%2*11)/cw),j=F((y+h(i,3)*9)/17),fx=(wx+F(y/17)%2*11)/cw-i,fy=((y+h(i,3)*9)%17)/17,n=h(i,j,6);let k=(left?2.6:1.5)+n*1.3-y/36+(fy<.12?1:0)-(fx>.86||fy>.88?1.3:0)+(fx<.12&&left?.8:0)+dither(x,y)*.4;if(n>.975&&Math.hypot(fx-.5,fy-.5)<.24){s.px(x,539-R(top)-y,TEAL[Math.hypot(fx-.5,fy-.5)<.1?4:3]);continue;}s.px(x,539-R(top)-y,y>depth-2?INK:ROCK[clamp(F(k),0,5)]);}
   if(h(x,8)>.95){const from=depth*h(x,9)*.35,l=6+h(x,10)*14;for(let y=0;y<l;y++)s.px(x+Math.sin(y*.3+x)*1.4,539-R(top+from+y),GREEN.leaf[y%4?1:3]);}}
  g.drawImage(s.done(),0,0);
 }
 function kerb(g){ // friso lateral da ilha: pedra talhada com faixa dourada
  const col=(u,v,left)=>{const row=F(v/8),x=(u+row%2*8)%16,p=left?STAGE:STAGE.map(c=>c.map(q=>q*.72));if(v<2)return p[5];if(v<6)return u%12<6&&v>2&&v<5?BRONZE[left?2:1]:p[1];if(v%8===6||x<1)return p[0];return p[clamp(F(1.4+h(F((u+row%2*8)/16),row,left?1:2)*1.8+(v%8===7?.8:0)),0,4)];};
  for(let i=0;i<W*K;i++){const q=at(0,D),x=q[0]+i,y=q[1]+F(i/2);for(let v=0;v<25;v++){g.fillStyle=css(col(i,v,true).map(R));g.fillRect(x,y+v,1,1);}}
  for(let i=0;i<D*K;i++){const q=at(W,D),x=q[0]+i,y=q[1]-F(i/2);for(let v=0;v<25;v++){g.fillStyle=css(col(i,v,false).map(R));g.fillRect(x,y+v,1,1);}}
  for(let i=0;i<W*K;i+=5){const q=at(0,D),n=h(i,31);if(n>.82)root.AuroraLumen.ivy?.(g,q[0]+i,q[1]+F(i/2)+1,8+F(n*20),i,true);}
 }
 const LAMP_Z=29;
 /* Objetos em pé: [peça, x, y, largura, fundo, altura do meio da base na folha]. x e y são o centro no chão;
  * o Pátio usa a mesma medida para colisão e para desenhar na ordem de profundidade. */
 const THINGS=[['tree',22,22,34,34,11],['crates',25,172,38,32,10],['books',180,16,16,10,4],['bench',70,233,42,14,8],['pot',344,150,12,12,4],['pot',196,240,12,12,4]];
 const things=lamps=>[...THINGS,...lamps.map(([x,y])=>['lamp',x,y,14,14,6])].map(([kind,x,y,w,d,base])=>({kind,x,y,w,d,draw(g){put(g,kind==='tree'?treeArt():kind==='lamp'?lampArt():PROPS[kind](),x,y,-base);}}));
 function stage(g,lamps){
  underside(g);kerb(g);floor(g,lamps);
  const q=at(0,0);stand(g,arcade(R(D*K),42,[],7),q,-1,0,2);stand(g,arcade(R(W*K),40,[],3),q,1,0,2);
 }
 /* ---------- Quadros vivos ---------- */
 const L=()=>root.AuroraLumen;
 function forge(g,s,t){put(g,forgeArt(),s.x,s.y,-21);const q=at(s.x,s.y),x=q[0]-11,y=q[1]-4,f=.5+.5*Math.sin(t*9)*Math.sin(t*5.3);L().glow(g,x,y-6,40,'#ff8a34',.42+.12*f);for(let i=0;i<9;i++){const k=(t*1.7+i*.37)%1;g.fillStyle=k<.35?'#fff0b0':k<.7?'#ffb04a':'#d8502c';g.fillRect(R(x-5+(i*5)%11),R(y-1-k*9),k<.5?2:1,2);}for(let i=0;i<6;i++){const k=(t*.24+i/6)%1;g.globalAlpha=.42*(1-k);g.fillStyle='#8fa0b4';const w=R(3+k*7);g.fillRect(R(q[0]-9+Math.sin(k*4+i)*5),R(q[1]-66-k*34),w,R(w*.7));}g.globalAlpha=1;}
 function rune(g,s,t){put(g,runeArt(),s.x,s.y,-14);const q=at(s.x,s.y),bob=R(Math.sin(t*1.6)*3),x=q[0],y=q[1]-47+bob;L().glow(g,x,y,38,'#8f7cff',.42+.08*Math.sin(t*2));
  for(let v=-13;v<=13;v++){const w=(13-Math.abs(v))*.55;for(let u=-w;u<=w;u++){g.fillStyle=css(Math.abs(u)>w-.9?VIOL[1]:u<-w*.2?VIOL[v<0?4:3]:u<w*.35?VIOL[v<0?3:2]:VIOL[v<0?2:1]);g.fillRect(R(x+u),y+v,1,1);}}
  const c=(t*.5)%1;g.fillStyle='#ffffff';g.fillRect(R(x-3+c*6),y-8+R(c*10),1,3);for(let i=0;i<9;i++){const a=t*.9+i*TAU/9,front=Math.sin(a)>0;if(!front&&Math.abs(Math.cos(a))<.3)continue;g.fillStyle=front?(i%2?'#ffe08a':'#c8fff0'):'#6c7cc0';const u=R(x+Math.cos(a)*18),v=R(y+4+Math.sin(a)*6);g.fillRect(u,v-2,1,5);g.fillRect(u-1+(i%3),v-1+(i%2)*2,2,1);}}
 function nest(g,s){put(g,nestArt(),s.x,s.y,-16);const q=at(s.x,s.y);for(const d of[-25,25])L().glow(g,q[0]+d,q[1]-20,17,'#ffb050',.3);}
 function gate(g,s,t){
  const {w,h:H,cy,r}=PORTAL,q=at(s.x,s.y),x0=q[0]-w/2,base=q[1]+4;
  const steps=sprite('steps',130,60,(b,m)=>{block(b,m,24,70,40,4,0,stone(STAGE,12,4,2));block(b,m,26,60,30,4,4,stone(STAGE,12,4,7));});put(g,steps,s.x,s.y+6,-23);
  const art=gateArt(),skew=u=>F((u-w/2)/2);
  // Redemoinho em faixas de cor, recortado pelo arco.
  for(let u=-r;u<=r;u+=2)for(let v=-cy+9;v<=r;v+=2){const lim=v<0?r:Math.sqrt(Math.max(0,r*r-v*v));if(Math.abs(u)>lim)continue;const py=v*.8+5,d=Math.hypot(u,py)+.01,a=Math.atan2(py,u),k=Math.sin(a*3+d*.34-t*2.6)+Math.sin(a*2-d*.21+t*1.5)*.6+(1-d/30)*1.1,c=k>1.8?'#c8f4ec':k>1.15?'#62c4c0':k>.4?'#2e8a98':k>-.35?'#1d5876':k>-1?'#18385e':'#141f44';g.fillStyle=c;g.fillRect(R(x0+w/2+u),base-cy-v+skew(w/2+u)-8,2,2);}
  for(const [off,dark]of[[5,1],[3,1],[0,0]])for(let u=0;u<w;u++){if(dark){g.globalAlpha=1;g.drawImage(shadeOf(art),u,0,1,H,x0+u-off,base-H+1+skew(u)-8-F(off/2),1,H);}else g.drawImage(art,u,0,1,H,x0+u,base-H+1+skew(u)-8,1,H);}
  L().glow(g,q[0],base-cy-6,50,'#48d8d0',.4+.08*Math.sin(t*1.7));
  for(let i=0;i<12;i++){const k=(t*.3+i/12)%1,a=i*2.4+t;g.fillStyle=i%3?'#8ff0e4':'#fff4c0';g.globalAlpha=1-k;g.fillRect(R(q[0]+Math.cos(a)*(8+k*22)),R(base-cy+10-k*34),i%4?1:2,i%4?1:2);}g.globalAlpha=1;
 }
 function shadeOf(art){if(!bank.has('gate-shade')){const c=document.createElement('canvas');c.width=art.width;c.height=art.height;const x=c.getContext('2d');x.drawImage(art,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=css(STAGE[0]);x.fillRect(0,0,c.width,c.height);bank.set('gate-shade',c);}return bank.get('gate-shade');}
 // Pétalas da árvore, lanternas e vaga-lumes da arcada.
 function live(g,t){const q=at(22,22,-11);for(const [u,v]of[[-38,33],[35,32],[-16,38],[55,35]])L().glow(g,q[0]+u,q[1]-v,16,'#ffb45c',.3+.05*Math.sin(t*3+u));L().glow(g,q[0],q[1]-60,62,'#8a7cc8',.08);}
 function petals(g,t){for(let i=0;i<10;i++){const k=(t*(.05+h(i,1)*.04)+h(i,2))%1,x=O.x-40+h(i,3)*90+k*(60+h(i,4)*150)+Math.sin(t*1.3+i)*7,y=22+h(i,5)*46+k*(150+h(i,6)*90),turn=F(t*4+i*1.7)%4;g.globalAlpha=Math.min(1,k*8,(1-k)*5);g.fillStyle=i%4?'#80628e':'#a88cac';g.fillRect(R(x),R(y),turn%2?2:1,turn>1?2:1);}g.globalAlpha=1;}
 /* ---------- Ilhas do horizonte ---------- */
 const FAR=ramp('0c1526 111e32 182a42 213751 2f4a64 46667c'),LEAFAR=ramp('0e1b2c 13263a 1a3444 23444e 30575c 44706e');
 function island(kind,w){return sprite('ilha'+kind+w,w+16,120,(s,m)=>{const half=w/2,top=66;
  for(let u=-half;u<=half;u++){const e=Math.abs(u)/half,hill=Math.sin((u/half+1)*Math.PI/2)*7+smooth(u+90,kind,15,2)*5,d=Math.pow(1-e,.62)*(36+smooth(u+80,kind,8,7)*22);for(let v=-d;v<hill;v++){const i=F((u+90+F((v+80)/9)%2*5)/11),j=F((v+80)/9),f=(v+80)%9;s.px(m+u,top+v,v>hill-3?LEAFAR[4-(h(u,v)>.6)]:v>hill-6?LEAFAR[2]:FAR[clamp(F(2.6-u/half*1.3+h(i,j,kind)*1.2+v/40+(f>7?.8:0)-(f<1?1:0)+dither(u+90,v+80)*.4),0,4)]);}}
  const G=u=>top+Math.sin((u/half+1)*Math.PI/2)*7+3,tree=(u,r)=>{rect(s,m+u-1,G(u),2,r+3,FAR[1]);for(let l=0;l<3;l++)for(let i=0;i<r;i++)tuft(s,R(m+u-l+(h(i,l,u)-.5)*r*1.7),R(G(u)+r+4+l*1.5+(h(i,l+3,u)-.5)*r),2+F(h(i,l)*2),LEAFAR,l+1,l);};
  const lit=(x,y)=>{rect(s,x,y,2,3,hex('#d89a58'));};
  if(kind%4===0){const x=m-4;rect(s,x-6,G(0),13,24,FAR[2]);rect(s,x-6,G(0),4,24,FAR[4]);rect(s,x+4,G(0),3,24,FAR[1]);for(let i=0;i<11;i++)rect(s,x-9+i*.9,G(0)+24+i,19-i*1.8,1,FAR[i%3?1:3]);lit(x-1,G(0)+15);lit(x-1,G(0)+7);tree(half*.5,7);tree(-half*.55,5);}
  if(kind%4===1){for(const u of[-16,-5,6,17])rect(s,m+u,G(u),4,20+(u===6?-6:0),FAR[4]);rect(s,m-18,G(-5)+19,27,4,FAR[5]);tree(half*.66,6);}
  if(kind%4===2){tree(-half*.4,10);tree(half*.1,7);tree(half*.5,9);for(let v=0;v<62;v++)for(let u=0;u<3;u++)s.px(m+half*.3+u,G(half*.3)-2-v,v>46&&h(u,v)>.4?null:hex(u===1?'#5a8498':'#365a70'));}
  if(kind%4===3){for(const [u,b]of[[-13,12],[3,16]]){rect(s,m+u-6,G(u),13,b,FAR[3]);for(let i=0;i<9;i++)rect(s,m+u-8+i,G(u)+b+i,17-i*2,1,ramp('2a2c42 383a50 20243a')[i%3]);lit(m+u-3,G(u)+5);lit(m+u+2,G(u)+5);}tree(half*.6,7);}
  for(let i=0;i<7;i++){const u=(h(i,kind)-.5)*w*.8;for(let v=0;v<6+h(i,3)*14;v++)s.px(m+u,top-4-v,LEAFAR[v%3?1:3]);}
 });}
 function horizon(g,ox,oy,BW){for(let k=-3;k<=3;k++)for(const [i,x,y,w]of[[1,39,150,82],[2,128,122,58],[3,208,138,44],[4,398,112,50],[5,452,150,90],[6,545,128,62],[7,606,160,48]]){const sx=ox+x+k*640+(k?R((h(i,k+9)-.5)*60):0),sy=oy+y+(k?R((h(k+5,i)-.5)*24):0);if(sx+w<0||sx-w>BW)continue;const c=island(i+(k+3)*7,w);g.drawImage(c,R(sx-c.width/2),R(sy-66));}}
 root.KalandraCourtyardArt={stage,things,forge,rune,nest,gate,live,petals,horizon,LAMP_Z};
})(window);

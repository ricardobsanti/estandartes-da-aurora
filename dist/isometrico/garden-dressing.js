/* Cenografia dos Jardins de Vidro (0.50): cada sala conta um ofício da estufa — recepção, treliças,
 * viveiro, enxertia, vitrais, observatório, coração. Peças pintadas ponto a ponto, encostadas às
 * paredes (não mudam por onde se anda), e desenhos de piso. Só brilhos e borboletas se mexem. */
(function(root){
  'use strict';
  const A=root.AuroraDressing,{solid,block,P,B,R,F,INK,TAU,h,dot,line,wallPlane,poly,loop,each,at,clear}=A.kit;
  const CLAY=['#4a2430','#7e4038','#b0614a','#d98d66','#f3bb8c'],WOOD=['#2c1c20','#4a3028','#6a4634','#93684a','#c39460'],BRASS=['#4a2c22','#8a5a30','#c08a42','#f0bf76','#fce3a6'];
  const LEAF=['#16332e','#28584a','#3f8260','#6db07a','#b6dc92'],SOIL=['#1e1a24','#352834','#4e3a3c','#6b4f48'],STONE=['#1b2634','#33474f','#52686a','#74897f','#a0ae98'],GLASS=['#2f6a78','#7fd0cc','#e4fff4'];
  const BLOOM=[['#8a2f5e','#e0709c','#ffc6cf'],['#96602a','#efb04a','#ffeeb0'],['#3a4c9a','#7f9bea','#d8e6ff'],['#5a3a94','#a884ea','#ecdcff'],['#2a7a72','#6fdcc4','#e4fff0'],['#96392e','#ee7a54','#ffd2a4']];

  /* ---------- Plantas e objetos ---------- */
  function blossom(g,x,y,c,big){
    if(big){for(const [a,b,w,t]of[[-4,-2,9,5],[-2,-4,5,9]])dot(g,x+a,y+b,INK,w,t);for(const [a,b]of[[-3,-1],[1,-1],[-1,-3],[-1,1]])dot(g,x+a,y+b,c[1],3,3);dot(g,x-3,y-1,c[2],2);dot(g,x-1,y-3,c[2],2);dot(g,x+2,y+1,c[0],2);dot(g,x,y+3,c[0],2);dot(g,x-1,y-1,'#ffe9a0',3,3);dot(g,x,y+1,'#d89a3c',2);}
    else{dot(g,x-2,y-2,INK,5,5);dot(g,x-1,y-1,c[1],3,3);dot(g,x-1,y-1,c[2]);dot(g,x,y,'#ffe9a0');}
  }
  function frond(g,x,y,dx,tall,s=0){ // folha comprida, arqueada
    for(let i=0;i<=tall;i++){const k=i/tall,a=x+dx*k*k,b=y-tall*Math.sin(k*1.9)/Math.sin(1.57)*.95,w=k<.15||k>.85?1:3;dot(g,a-1,b,LEAF[0],w+2,2);dot(g,a,b,LEAF[(i+s)%4===0?3:2],w);if(i%3===0)dot(g,a,b-1,LEAF[4]);}
  }
  function pot(g,q,seed,kind=F(h(seed,3)*5)){
    const x=q.x,y=q.y,c=BLOOM[F(h(seed,7)*6)];g.fillStyle='rgba(8,16,24,.4)';g.fillRect(R(x-10),R(y-1),22,4);
    const lip=y-13;
    if(kind===0)for(const d of[-15,-10,-5,5,10,15])frond(g,x,lip,d,17-Math.abs(d)*.4,d+20);
    else if(kind===1)for(const [d,t]of[[-6,17],[0,24],[6,15]]){line(g,x,lip,x+d,lip-t,LEAF[1],2);frond(g,x+d*.4,lip,d||3,8);blossom(g,x+d,lip-t,c,true);}
    else if(kind===2){for(let i=0;i<20;i++){const w=i<2||i>17?4:6;dot(g,x-w-1,lip-i,INK,w*2+3);dot(g,x-w,lip-i,LEAF[2],w*2+1);for(let k=-w;k<=w;k+=3)dot(g,x+k,lip-i,i%4===(k+30)%4?LEAF[4]:LEAF[1]);}for(const s of[-1,1]){dot(g,x+s*8-3,lip-14,INK,7,9);dot(g,x+s*8-2,lip-13,LEAF[2],5,7);dot(g,x+s*8-1,lip-13,LEAF[4],1,6);}blossom(g,x,lip-21,c);}
    else if(kind===3)for(let i=0;i<9;i++){const a=(i-4)*2.4,t=9+F(h(i,seed)*13);line(g,x+a*.4,lip,x+a*1.5,lip-t,LEAF[2]);blossom(g,x+a*1.5,lip-t,BLOOM[(i+seed)%6]);}
    else for(let i=0;i<46;i++){const a=h(i,seed)*TAU,r=Math.sqrt(h(i,seed,2))*11,b=lip-11+Math.sin(a)*r;dot(g,x+Math.cos(a)*r-2,b-1,LEAF[b<lip-14?3:b<lip-7?2:1],4,3);if(i%5===0)dot(g,x+Math.cos(a)*r,b-1,c[1],2,2);}
    for(let i=0;i<13;i++){const w=i<4?9:8-F((i-4)/3);dot(g,x-w-1,lip+i,INK,w*2+3);dot(g,x-w,lip+i,CLAY[i<4?3:2],w*2+1);dot(g,x-w+1,lip+i,CLAY[4],2);dot(g,x+w-3,lip+i,CLAY[1],4);if(i===3||i===0)dot(g,x-w,lip+i,i?CLAY[0]:CLAY[4],w*2+1);if(i===8)for(let k=-5;k<6;k+=4)dot(g,x+k,lip+i,CLAY[4],2);}
    dot(g,x-6,lip+13,INK,13);
  }
  function cloche(g,q,seed,lights){ // redoma de vidro com uma flor acesa dentro
    const x=q.x,y=q.y,c=BLOOM[seed%6];dot(g,x-12,y-4,INK,25,7);dot(g,x-11,y-3,WOOD[3],23,4);dot(g,x-11,y-3,WOOD[4],23);dot(g,x-7,y-6,SOIL[2],15,3);
    line(g,x,y-6,x-1,y-16,LEAF[3],2);frond(g,x,y-6,-6,6);frond(g,x,y-6,6,7);blossom(g,x,y-18,c,true);
    for(let i=0;i<=26;i++){const w=i<16?10:R(Math.sqrt(Math.max(0,100-(i-16)*(i-16))));dot(g,x-w-1,y-5-i,INK);dot(g,x+w+1,y-5-i,INK);dot(g,x-w,y-5-i,GLASS[1]);dot(g,x+w,y-5-i,GLASS[0]);if(i>5&&i<21)dot(g,x-w+2,y-5-i,GLASS[2],i%7<4?2:1);if((i+seed)%3===0)dot(g,x+w-3,y-5-i,GLASS[0]);}
    dot(g,x-2,y-36,INK,5,5);dot(g,x-1,y-35,BRASS[3],3,3);lights.push({x,y:y-18,s:h(seed),c:c[1],r:24});
  }
  function shrooms(g,q,seed,lights,c=BLOOM[4]){
    for(let i=0;i<6;i++){const x=q.x+(h(i,seed)-.5)*32,y=q.y+(h(i,seed,2)-.5)*8,t=5+F(h(i,seed,3)*14),w=4+F(h(i,seed,4)*5);
      dot(g,x-2,y-t,INK,5,t+1);dot(g,x-1,y-t,'#e4dcc0',3,t);dot(g,x+1,y-t,'#9c8f86',1,t);
      for(let k=0;k<6;k++){const a=k<1?w-3:k<2?w-1:w;dot(g,x-a-1,y-t-5+k,INK,a*2+3);dot(g,x-a,y-t-5+k,c[k<4?1:0],a*2+1);dot(g,x-a+1,y-t-5+k,c[2],k<3?3:1);}dot(g,x-w+2,y-t+1,c[0],w*2-3);dot(g,x+1,y-t-4,c[2],2,2);
      if(i%2===0)lights.push({x,y:y-t-2,s:h(i,seed,9),c:c[1],r:14});}
  }
  function can(g,q){const x=q.x,y=q.y;dot(g,x-7,y-12,INK,14,13);dot(g,x-6,y-11,'#5f8f94',12,11);dot(g,x-6,y-11,'#a4d0c8',3,10);dot(g,x+3,y-11,'#355c68',3,11);dot(g,x-6,y-7,'#355c68',12);line(g,x+6,y-3,x+15,y-13,INK,4);line(g,x+7,y-3,x+15,y-12,'#7fb0ae',2);dot(g,x+13,y-16,INK,7,5);dot(g,x+14,y-15,BRASS[3],5,3);for(let i=0;i<9;i++){const a=i/8*Math.PI;dot(g,x-1+Math.cos(a)*7,y-11-Math.sin(a)*8,INK,3,3);dot(g,x+Math.cos(a)*7,y-10-Math.sin(a)*8,BRASS[2],2);}}
  function toolsRack(g,o,side,atx){ // ferramentas penduradas: pá, ancinho e tesoura de poda
    const p=wallPlane(o,side,atx);for(let u=0;u<42;u++){p(g,u,45,INK,1,6);p(g,u,44,u%9<2?WOOD[4]:WOOD[3],1,3);p(g,u,41,WOOD[1]);}
    for(const [u,k]of[[7,0],[21,1],[34,2]]){for(let v=16;v<43;v++){p(g,u-1,v,INK,4);p(g,u,v,v%6?WOOD[3]:WOOD[4],2);}
      if(k===0)for(let v=0;v<13;v++){const w=v<3?2+v:5;p(g,u-w,v+5,INK,w*2+3);p(g,u-w+1,v+5,'#8ea3ae',w*2+1);p(g,u-w+1,v+5,'#d6e2dc',2);}
      else if(k===1){p(g,u-7,17,INK,16,5);p(g,u-6,16,'#8ea3ae',14,2);for(let i=-6;i<8;i+=3){p(g,u+i-1,14,INK,3,8);p(g,u+i,14,'#c9d8da',1,7);}}
      else for(let v=0;v<14;v++){p(g,u-3+F(v/3),18-v,INK,4);p(g,u+3-F(v/3),18-v,INK,4);p(g,u-2+F(v/3),18-v,'#c9d8da',2);p(g,u+4-F(v/3),18-v,'#8ea3ae',2);}}
  }
  function jars(g,o,side,atx,seed,lights){ // prateleiras com mudas e sementes acesas em frascos
    const p=wallPlane(o,side,atx),s=side==='n'?1:-1,q=side==='n'?P(o,atx,B.y0):P(o,B.x0,atx);
    for(const lv of[8,29]){for(let u=-2;u<46;u++){p(g,u,lv,INK,1,5);p(g,u,lv-1,u%11<2?WOOD[4]:WOOD[3],1,2);p(g,u,lv-3,WOOD[1]);}for(const u of[4,38]){p(g,u,lv-4,INK,3,5);p(g,u,lv-4,BRASS[2],2,4);}
      for(let i=0;i<4;i++){const u=1+i*11,n=h(i,lv,seed),c=BLOOM[F(h(i,lv,seed+3)*6)],t=n>.45?13:9;
        for(let v=1;v<=t;v++)for(let a=0;a<9;a++){const e=a===0||a===8||v===t;p(g,u+a,lv+v,e?INK:v<4?SOIL[2+a%2]:a===1?GLASS[2]:v>t-3?BRASS[a<4?3:2]:n>.45?(Math.abs(a-4)<1+(v%3)?LEAF[3]:'#24505a'):(a+v)%3?c[1]:c[2]);}
        if(n<=.45||i%3===0){p(g,u+3,lv+t-4,c[2],3,3);lights.push({x:q.x+(u+4)*s,y:q.y+F((u+4)/2)-lv-6,s:n,c:c[1],r:12});}}}
  }
  function basket(g,o,side,atx,seed,z=52){ // cesto suspenso com ramos pendentes
    const q=side==='n'?P(o,atx,B.y0+6,z):P(o,B.x0+6,atx,z),x=q.x,y=q.y,c=BLOOM[seed%6];
    for(const s of[-7,7])line(g,x,y-20,x+s,y,BRASS[1]);dot(g,x-2,y-22,INK,5,4);dot(g,x-1,y-21,BRASS[3],3,2);
    for(let i=0;i<30;i++)dot(g,x-11+h(i,seed)*21,y-7+h(i,seed,2)*7,LEAF[1+i%3],4,3);
    for(let i=0;i<8;i++){const w=9-F(i*i/9);dot(g,x-w-1,y+i,INK,w*2+3);dot(g,x-w,y+i,i%3===2?WOOD[2]:WOOD[(i+1)%2+3],w*2+1);}
    for(let i=0;i<7;i++){const a=x-11+i*3.6,t=9+F(h(i,seed,5)*20);for(let k=0;k<t;k++){dot(g,a+Math.sin(k*.5+i)*1.5,y-2+k,LEAF[k%3?2:3],2);if(k%5===4)dot(g,a+(k%2?2:-2),y-2+k,LEAF[4],2);}if(i%2===0)blossom(g,a,y+t-2,c);}
    for(let i=0;i<4;i++)blossom(g,x-8+i*5,y-6-(i%2)*3,c);
  }
  // Rosáceas ficam no eixo dos arcos; vãos com saída ou já ocupados não recebem outra.
  let current=null,taken=new Set();
  function bayFor(side,at){if(!root.AuroraHall?.plan(current))return at;const n=side==='n',d=current.doors||{};if(!n&&d.w)return null;
    const list=(n?[B.x0+72,B.x0+216,B.x0+360]:[B.y0+60,B.y0+180]).filter((v,i)=>!taken.has(side+v)&&!(n&&i===1&&d.n)).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at));if(!list.length)return null;taken.add(side+list[0]);return list[0];}
  const nearDoor=(side,at,gap=46)=>current?.doors?.[side]&&Math.abs(at-(side==='n'?B.x0+B.x1:B.y0+B.y1)/2)<gap;
  function rose(g,o,side,atx,z,r,pal,lights,lightOn=true){atx=bayFor(side,atx);if(atx==null)return;z=42; // rosácea de vitral, com a luz colorida deitada no piso
    const q=side==='n'?P(o,atx,B.y0+1,z):P(o,B.x0+1,atx,z),s=side==='n'?.5:-.5;
    for(let x=-r-4;x<=r+4;x++)for(let y=-r-4;y<=r+4;y++){const d=Math.hypot(x,y);if(d>r+4)continue;const a=(Math.atan2(y,x)+TAU)%TAU,seg=a/TAU*8,lead=Math.abs(seg-R(seg))*d*.75<.9;
      const c=d>r+3?INK:d>r?STONE[x+y<0?4:2]:d>r-1.2?INK:Math.abs(d-r*.62)<.8||Math.abs(d-r*.28)<.8||(lead&&d>r*.28)?INK:d<r*.28?'#fff2b8':pal[(F(seg)+(d<r*.62?1:0))%pal.length][x+y<-r*.3?2:1];
      dot(g,q.x+x,q.y+R(x*s)+y,c);}
    lights.push({x:q.x,y:q.y,s:h(atx),c:pal[0][1],r:r+14});
    if(lightOn)for(let i=0;i<pal.length*2;i++){const k=i%pal.length,row=F(i/pal.length),d=54+row*30,w=11,u=(k-(pal.length-1)/2)*(w*2+3);g.globalAlpha=.2-row*.05;
      side==='n'?poly(g,o,[[atx+u-w+d*.35,B.y0+d-13],[atx+u+w+d*.35,B.y0+d-13],[atx+u+w+d*.35+9,B.y0+d+13],[atx+u-w+d*.35+9,B.y0+d+13]],pal[k][2]):poly(g,o,[[B.x0+d-13,atx+u-w+d*.35],[B.x0+d-13,atx+u+w+d*.35],[B.x0+d+13,atx+u+w+d*.35+9],[B.x0+d+13,atx+u-w+d*.35+9]],pal[k][2]);g.globalAlpha=1;}
  }
  function hive(g,q,lights){const x=q.x,y=q.y;dot(g,x-11,y-3,INK,23,6);dot(g,x-10,y-2,WOOD[3],21,3);for(let i=0;i<24;i++){const w=i<20?R(9-(i%4===3?1:0)-Math.max(0,i-9)*.55):2;dot(g,x-w-1,y-3-i,INK,w*2+3);dot(g,x-w,y-3-i,i%4===3?BRASS[1]:BRASS[2],w*2+1);dot(g,x-w+1,y-3-i,BRASS[i%4===3?2:4],3);}dot(g,x-2,y-9,INK,5,5);for(let i=0;i<4;i++)dot(g,x+4,y-6+i,'#ffcf5a',2,3);lights.push({x,y:y-12,s:.4,bees:true});}
  function sacks(g,q,seed){for(let i=0;i<3;i++){const x=q.x+(i-1)*11,y=q.y+(i%2)*4,t=15+i%2*3;for(let k=0;k<t;k++){const w=k<2?6:k>t-4?4:7;dot(g,x-w-1,y-k,INK,w*2+3);dot(g,x-w,y-k,k%5?'#a48a62':'#8a6f4e',w*2+1);dot(g,x-w+1,y-k,'#d8c08c',2);}dot(g,x-4,y-t-1,INK,9,3);dot(g,x-3,y-t,BLOOM[(seed+i)%6][1],7,2);for(let k=0;k<5;k++)dot(g,x-4+k*2,y-t-1-k%2,BLOOM[(seed+i)%6][2]);dot(g,x-2,y-9,LEAF[2],5,3);}}
  function bench(g,q,seed,lights){ // bancada de enxertia
    const x=q.x,y=q.y;for(const [a,b]of[[-19,-3],[17,-3],[-8,3],[8,3]]){dot(g,x+a-1,y+b-13,INK,5,14);dot(g,x+a,y+b-13,WOOD[2],3,13);}
    dot(g,x-23,y-19,INK,47,8);dot(g,x-22,y-18,WOOD[3],45,4);dot(g,x-22,y-18,WOOD[4],45);dot(g,x-22,y-14,WOOD[1],45,2);for(let i=0;i<5;i++)dot(g,x-18+i*9,y-16,WOOD[2],6);
    pot(g,{x:x-13,y:y-17},seed,1);dot(g,x+1,y-22,INK,9,5);dot(g,x+2,y-21,'#efe2c4',7,3);dot(g,x+3,y-20,'#7d9a62',4);cloche(g,{x:x+14,y:y-17},seed+1,lights);
  }
  function telescope(g,q,lights){const x=q.x,y=q.y;for(const s of[-11,0,11]){line(g,x,y-26,x+s,y+(s?0:4),INK,4);line(g,x+1,y-26,x+s+1,y+(s?-1:3),WOOD[3],2);}
    for(let i=-20;i<=22;i++){const w=i>12?6:i>0?5:i>-12?4:3,cx=x+i,cy=y-31-i*.62;dot(g,cx,cy-w-1,INK,2,w*2+3);dot(g,cx,cy-w,i===12||i===0||i===-12||i>20?BRASS[4]:BRASS[2],1,w*2+1);dot(g,cx,cy-w+1,BRASS[4],1,2);dot(g,cx,cy+w-2,BRASS[1],1,2);}dot(g,x+23,y-50,GLASS[2],2,9);dot(g,x-3,y-29,INK,7,6);dot(g,x-2,y-28,BRASS[3],5,4);lights.push({x:x+23,y:y-46,s:.2,c:'#a8c8ff',r:16});}
  function orrery(g,q,lights){const x=q.x,y=q.y;dot(g,x-9,y-4,INK,19,6);dot(g,x-8,y-3,BRASS[2],17,3);dot(g,x-8,y-3,BRASS[4],17);dot(g,x-2,y-24,INK,5,21);dot(g,x-1,y-24,BRASS[3],2,21);
    for(const [r,k]of[[20,.34],[14,.5]])for(let i=0;i<70;i++){const a=i/70*TAU;dot(g,x+Math.cos(a)*r,y-29+Math.sin(a)*r*k,Math.sin(a)>0?BRASS[4]:BRASS[1]);}
    for(const [a,b,c,s]of[[0,-29,'#ffd86a',5],[-19,-31,'#8fb8ff',3],[13,-25,'#e07a9a',3],[4,-35,'#8fe0c4',2]]){dot(g,x+a-s-0,y+b-s,INK,s*2+1,s*2+1);dot(g,x+a-s+1,y+b-s+1,c,s*2-1,s*2-1);dot(g,x+a-s+1,y+b-s+1,'#fff6d8',s>2?2:1,s>2?2:1);}lights.push({x,y:y-29,s:.6,c:'#ffd86a',r:20});}
  function brambles(g,o,side,atx,w,seed,lights){if(nearDoor(side,atx))return; // sarça de espinhos subindo pela parede
    const p=wallPlane(o,side,atx),q=side==='n'?P(o,atx,B.y0):P(o,B.x0,atx),s=side==='n'?1:-1;
    for(let n=0;n<4;n++){let v=2+n*5;for(let u=0;u<w;u++){v=6+n*8+R(Math.sin(u*.17+n*1.9+seed)*(6+n));p(g,u,v+1,INK,1,5);p(g,u,v,n%2?'#6e3a58':'#4f2e48',1,3);p(g,u,v,n%2?'#a8648a':'#7e4a6c');if(u%7===n){p(g,u,v+4,INK,2,4);p(g,u,v+3,'#e8c4a8',1,3);}if(u%19===n*4+2){const c=BLOOM[n%2?0:5],X=q.x+u*s,Y=q.y+F(u/2)-v-3;blossom(g,X,Y,c,true);if(n===1)lights.push({x:X,y:Y,s:h(u,n),c:c[1],r:15});}}}
  }

  // Tudo o que fica em pé barra o caminho (as peças de parede e o piso, não).
  const PAIR=n=>[[-6,6,n],[6,-6,n]];
  pot=solid(pot,[[0,0,8]],34);cloche=solid(cloche,[[0,0,9]],36);shrooms=solid(shrooms,PAIR(6),24);can=solid(can,[[0,0,7]],18);hive=solid(hive,[[0,0,9]],28);
  sacks=solid(sacks,[[-7,7,7],[7,-7,7]],20);bench=solid(bench,[[-12,12,7],[0,0,8],[12,-12,7]],50);telescope=solid(telescope,PAIR(6),52);orrery=solid(orrery,[[0,0,9]],40);

  /* ---------- Piso ---------- */
  function bed(g,o,x,y,w,d,seed,cols){block(x+w/2,y+d/2,w,d); // canteiro: borda de pedra, terra fofa, fileiras floridas
    poly(g,o,[[x-2,y-2],[x+w+3,y-2],[x+w+3,y+d+3],[x-2,y+d+3]],INK);poly(g,o,[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],STONE[3]);poly(g,o,[[x+3,y+3],[x+w-3,y+3],[x+w-3,y+d-3],[x+3,y+d-3]],SOIL[1]);
    for(let i=0;i<w*d/14;i++){const q=P(o,x+5+h(i,seed)*(w-10),y+5+h(i,seed,2)*(d-10));dot(g,q.x,q.y,SOIL[i%4],2);}
    for(let i=0;i<w;i+=9){for(const b of[0,d]){const q=P(o,x+i,y+b);dot(g,q.x,q.y-1,i%2?STONE[4]:STONE[2],2,2);}}
    for(let b=6;b<d-3;b+=8)for(let a=6;a<w-3;a+=8){const n=h(a,b,seed);if(n<.14)continue;const q=P(o,x+a+(n-.5)*3,y+b),t=4+F(n*7);line(g,q.x,q.y,q.x+(n>.6?1:-1),q.y-t,LEAF[2]);dot(g,q.x-3,q.y-2,LEAF[1],7,3);dot(g,q.x-3,q.y-3,LEAF[3],3);dot(g,q.x+1,q.y-2,LEAF[4],2);if(n>.3)blossom(g,q.x,q.y-t,BLOOM[cols[F(b/8)%cols.length]],n>.86);}
  }
  function creep(g,o,x,y,dir,len,seed,sap){ // raiz grossa serpenteando; a seiva brilha nas rachaduras
    let a=dir;for(let i=0;i<len;i++){a+=(h(i,seed)-.5)*.5;x+=Math.cos(a)*3;y+=Math.sin(a)*3;if(x<B.x0+6||x>B.x1-6||y<B.y0+6||y>B.y1-6)break;const q=P(o,x,y),w=Math.max(1,R(6*(1-i/len)));dot(g,q.x-w/2-1,q.y-w/2,INK,w+3,w);dot(g,q.x-w/2,q.y-w/2,'#5c4242',w+1,Math.max(1,w-2));dot(g,q.x-w/2,q.y-w/2,'#9a7258',Math.max(1,w-2));if(sap&&i%5<2)dot(g,q.x,q.y,sap,2);if(i%13===12&&len>20)creep(g,o,x,y,a+(h(i,seed,3)>.5?.9:-.9),F(len*.4),seed+i,sap);}
  }
  function pond(g,o,cx,cy,rx,ry,seed){ // espelho-d'água raso com ninfeias (chão pintado: pode pisar)
    const pts=k=>Array.from({length:40},(_,i)=>{const a=i/40*TAU,w=1+Math.sin(a*3+seed)*.07+Math.sin(a*5)*.04;return[cx+Math.cos(a)*(rx+k)*w,cy+Math.sin(a)*(ry+k)*w];});
    poly(g,o,pts(7),'#1b3038');poly(g,o,pts(5),STONE[2]);poly(g,o,pts(1),INK);poly(g,o,pts(-1),'#1d5a6a');poly(g,o,pts(-7),'#2a7a86');
    for(let i=0;i<44;i++){const a=i/44*TAU,q=P(o,cx+Math.cos(a)*(rx+4),cy+Math.sin(a)*(ry+4));dot(g,q.x-2,q.y-1,INK,5,4);dot(g,q.x-1,q.y-1,STONE[3+i%2],3,2);}
    for(let i=0;i<16;i++){const a=h(i,seed)*TAU,r=Math.sqrt(h(i,seed,2))*.7,q=P(o,cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r);dot(g,q.x,q.y,i%3?'#58b4b4':'#c4f4e8',3+i%5);}
    for(let i=0;i<7;i++){const a=i/7*TAU+seed,q=P(o,cx+Math.cos(a)*rx*.62,cy+Math.sin(a)*ry*.62);for(let k=-2;k<=2;k++){const w=6-Math.abs(k)*2+1;dot(g,q.x-w-1,q.y+k,LEAF[0],w*2+2);dot(g,q.x-w,q.y+k,LEAF[k<0?3:2],w*2-(k===0?4:0));}if(i%2===0)blossom(g,q.x-1,q.y-2,BLOOM[i%4?0:3],true);}
  }
  function mosaic(g,o,cx,cy,r,pal,petals=8){ // flor de ladrilhos
    for(let y=-r;y<=r;y+=5)for(let x=-r;x<=r;x+=5){const d=Math.hypot(x,y);if(d>r)continue;const a=Math.atan2(y,x),k=Math.abs(Math.cos(a*petals/2)),n=h(x,y,r);if(n<.12)continue;
      const c=d>r*.9?pal[3]:d>r*.82?pal[0]:d<r*.16?pal[4]:d<r*(.3+.48*k)?(d>r*(.2+.48*k)?pal[2]:pal[1]):pal[0];g.globalAlpha=.55+n*.3;poly(g,o,[[cx+x-2,cy+y-2],[cx+x+2,cy+y-2],[cx+x+2,cy+y+2],[cx+x-2,cy+y+2]],c);}g.globalAlpha=1;
    for(const k of[1.03,.86])loop(g,o,cx,cy,r*k,INK,1,.1);loop(g,o,cx,cy,r*1.07,pal[2],1,.25);
  }
  function stars(g,o){ // mapa do céu gravado no piso do observatório
    const S=[[110,120],[158,104],[206,128],[236,100],[330,112],[378,160],[420,196],[120,210],[170,240],[230,276],[300,286],[362,262],[90,268]];
    for(const [i,j]of[[0,1],[1,2],[2,3],[4,5],[5,6],[7,8],[8,9],[9,10],[10,11],[12,8]]){const a=P(o,...S[i]),b=P(o,...S[j]);for(let k=0;k<=1;k+=.05)dot(g,a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,'#a99ae0',2);}
    S.forEach(([x,y],i)=>{const q=P(o,x,y);dot(g,q.x-4,q.y,'#cfc0ff',9);dot(g,q.x,q.y-3,'#cfc0ff',1,7);dot(g,q.x-1,q.y-1,i%3?'#fff2c0':'#ffffff',3,3);});
    for(let i=0;i<90;i++){const q=P(o,B.x0+14+h(i,2)*(B.x1-B.x0-28),B.y0+14+h(i,5)*(B.y1-B.y0-28));dot(g,q.x,q.y,i%4?'#7f74b8':'#e8deff',i%9===0?2:1);}
  }
  function petals(g,o,cx,cy,rx,ry,c,n,seed){n=Math.round(n*.4);for(let i=0;i<n;i++){const a=h(i,seed)*TAU,r=Math.sqrt(h(i,seed,2)),x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;if(x<B.x0+8||x>B.x1-8||y<B.y0+8||y>B.y1-8)continue;const q=P(o,x,y);dot(g,q.x,q.y+1,'rgba(10,16,28,.45)',3);dot(g,q.x,q.y,c[i%3?1:2],2+i%2);}}

  /* ---------- Salas ---------- */
  const edge=(room,o,list,r=10)=>{for(const [x,y,fn]of list)at(room,o,x,y,fn,r);};
  const X0=B.x0,Y0=B.y0,X1=B.x1,Y1=B.y1;
  const FLOORS={
    threshold(g,o){bed(g,o,X0+8,Y0+112,26,84,3,[0,1,3]);bed(g,o,X0+232,Y0+8,120,22,5,[1,5,0]);petals(g,o,266,190,150,90,BLOOM[1],46,3);},
    trellis(g,o){creep(g,o,X0+10,Y1-20,-.3,50,5);creep(g,o,X1-14,Y0+20,2.4,44,9);bed(g,o,X0+70,Y1-26,104,20,8,[4,2]);petals(g,o,330,220,70,50,BLOOM[0],34,8);},
    dew(g,o){pond(g,o,256,178,52,30,2);petals(g,o,256,180,120,80,BLOOM[4],22,6);bed(g,o,X0+150,Y1-24,30,18,4,[2,4]);},
    briar(g,o){creep(g,o,X0+10,Y0+20,.7,54,3,'#ffb0d8');creep(g,o,X1-10,Y1-14,3.7,60,7,'#ffb0d8');petals(g,o,250,180,180,100,BLOOM[0],50,4);},
    nursery(g,o){mosaic(g,o,256,192,62,['#4a2c44','#c06a92','#f0b0b8','#7a4464','#f6d890'],6);bed(g,o,X0+8,Y0+158,22,60,6,[0,5]);bed(g,o,X1-92,Y1-24,70,18,7,[1,0]);petals(g,o,260,190,170,90,BLOOM[1],60,2);},
    prism(g,o){for(const [x,y]of[[147,191],[250,154],[354,232]])loop(g,o,x,y,34,'#cfb8ff',1,.2);[...BLOOM].forEach((c,i)=>{g.globalAlpha=.24;poly(g,o,[[271,215],[X1-12,90+i*24],[X1-12,112+i*24]],c[1]);g.globalAlpha=1;});},
    canopy(g,o){petals(g,o,130,190,60,90,BLOOM[2],26,3);petals(g,o,380,200,70,90,BLOOM[4],26,4);},
    reliquary(g,o){mosaic(g,o,258,186,58,['#1f4a50','#4fa89c','#bfeed8','#326a68','#f3d68c'],8);creep(g,o,X0+10,Y0+12,.8,34,2);},
    observatory(g,o){stars(g,o);},
    spectrum(){},
    vines(g,o){creep(g,o,X0+8,Y0+90,.2,60,13);creep(g,o,X1-10,Y0+150,2.8,60,17);creep(g,o,X0+180,Y1-10,-1.2,34,21);petals(g,o,256,200,180,90,BLOOM[3],36,5);},
    spores(g,o){for(const [x,y]of[[256,192],[110,196],[404,196]])mosaic(g,o,x,y,x===256?44:24,['#3a2440','#8f5aa8','#dba0d8','#5c3c70','#ffe6a0'],5);petals(g,o,256,190,180,100,BLOOM[3],50,9);},
    fount(g,o){pond(g,o,262,206,64,34,5);bed(g,o,X0+280,Y0+8,64,20,9,[2,4,3]);petals(g,o,256,200,160,90,BLOOM[2],26,7);},
    antechamber(g,o){for(let i=0;i<5;i++)creep(g,o,X1-12,Y0+30+i*42,3.1+(i-2)*.16,70,30+i,'#ff9a7a');petals(g,o,256,190,180,90,BLOOM[5],34,5);},
    heart(g,o){for(let i=0;i<10;i++){const a=i/10*TAU+.2;creep(g,o,256+Math.cos(a)*36,192+Math.sin(a)*36,a,34,50+i,'#ffa0b8');}mosaic(g,o,256,192,38,['#3a2236','#a84a6c','#f29ab0','#6a3450','#ffe09a'],10);},
  };
  const ROOMS={
    threshold(g,o,r,l){rose(g,o,'n',300,34,17,[BLOOM[1],BLOOM[4],BLOOM[0]],l);basket(g,o,'n',150,1);basket(g,o,'n',420,3);toolsRack(g,o,'w',160);edge(r,o,[[150,86,q=>bench(g,q,3,l)],[250,86,q=>can(g,q)],[446,90,q=>pot(g,q,4,0)],[56,292,q=>pot(g,q,9,3)],[88,300,q=>pot(g,q,12,4)],[170,300,q=>sacks(g,q,1)],[290,300,q=>pot(g,q,2,1)]]);},
    trellis(g,o,r,l){each(r,'n',104,14,(x,i)=>basket(g,o,'n',x+20,i+2));toolsRack(g,o,'w',110);edge(r,o,[[60,90,q=>pot(g,q,5,2)],[130,88,q=>pot(g,q,6,1)],[330,88,q=>hive(g,q,l)],[366,90,q=>hive(g,q,l)],[250,300,q=>sacks(g,q,3)],[320,302,q=>can(g,q)],[380,300,q=>pot(g,q,31,0)]]);},
    dew(g,o,r,l){rose(g,o,'n',150,34,15,[BLOOM[4],BLOOM[2]],l);basket(g,o,'n',350,4);basket(g,o,'n',430,2);jars(g,o,'w',260,4,l);edge(r,o,[[60,88,q=>shrooms(g,q,3,l)],[190,88,q=>cloche(g,q,4,l)],[322,88,q=>cloche(g,q,2,l)],[150,300,q=>can(g,q)],[330,300,q=>pot(g,q,14,3)],[455,300,q=>shrooms(g,q,8,l)]]);},
    briar(g,o,r,l){each(r,'n',150,18,(x,i)=>brambles(g,o,'n',x,86,i,l));each(r,'w',110,14,(y,i)=>brambles(g,o,'w',y,64,i+4,l));edge(r,o,[[150,88,q=>shrooms(g,q,5,l,BLOOM[0])],[340,88,q=>shrooms(g,q,9,l,BLOOM[5])],[200,302,q=>pot(g,q,3,2)],[320,302,q=>shrooms(g,q,12,l,BLOOM[0])]]);},
    nursery(g,o,r,l){each(r,'n',110,14,(x,i)=>jars(g,o,'n',x,i+3,l));each(r,'w',110,24,(y,i)=>jars(g,o,'w',y,i+13,l));edge(r,o,[[190,90,q=>bench(g,q,5,l)],[380,88,q=>cloche(g,q,0,l)],[140,302,q=>sacks(g,q,2)],[180,300,q=>can(g,q)],[60,230,q=>pot(g,q,2,3)],[350,302,q=>cloche(g,q,5,l)]]);},
    prism(g,o,r,l){rose(g,o,'n',140,36,19,[BLOOM[3],BLOOM[2],BLOOM[0]],l);rose(g,o,'n',380,36,19,[BLOOM[2],BLOOM[4],BLOOM[3]],l);basket(g,o,'w',280,3);edge(r,o,[[56,290,q=>cloche(g,q,3,l)],[190,302,q=>pot(g,q,21,1)],[330,302,q=>cloche(g,q,2,l)],[456,92,q=>pot(g,q,8,0)],[56,130,q=>shrooms(g,q,4,l,BLOOM[3])]]);},
    canopy(g,o,r,l){for(const [x,c]of[[100,[BLOOM[2],BLOOM[4]]],[168,[BLOOM[1],BLOOM[5]]],[330,[BLOOM[0],BLOOM[3]]],[400,[BLOOM[4],BLOOM[2]]]])rose(g,o,'n',x,36,16,c,l);basket(g,o,'w',110,2);basket(g,o,'w',270,5);edge(r,o,[[62,92,q=>pot(g,q,3,0)],[150,90,q=>pot(g,q,7,3)],[340,90,q=>pot(g,q,16,1)],[60,240,q=>pot(g,q,19,4)],[330,302,q=>cloche(g,q,4,l)]]);},
    reliquary(g,o,r,l){each(r,'n',104,16,(x,i)=>jars(g,o,'n',x,i+23,l));each(r,'w',96,20,(y,i)=>i%2?toolsRack(g,o,'w',y):jars(g,o,'w',y,i+31,l));edge(r,o,[[90,90,q=>cloche(g,q,1,l)],[300,90,q=>cloche(g,q,3,l)],[350,90,q=>bench(g,q,8,l)],[60,292,q=>sacks(g,q,4)],[180,302,q=>cloche(g,q,5,l)],[260,302,q=>pot(g,q,18,1)]]);},
    observatory(g,o,r,l){rose(g,o,'w',190,36,17,[BLOOM[3],BLOOM[2]],l);edge(r,o,[[215,92,q=>telescope(g,q,l)],[340,98,q=>orrery(g,q,l)],[58,240,q=>pot(g,q,3,0)],[170,302,q=>cloche(g,q,3,l)],[350,302,q=>pot(g,q,23,3)],[455,300,q=>cloche(g,q,2,l)]]);},
    spectrum(g,o,r,l){each(r,'n',150,20,(x,i)=>rose(g,o,'n',x+16,36,16,[BLOOM[i?2:0],BLOOM[i?4:1],BLOOM[i?0:3]],l,false));edge(r,o,[[60,92,q=>pot(g,q,5,1)],[56,300,q=>cloche(g,q,2,l)]],16);},
    vines(g,o,r,l){each(r,'n',78,10,(x,i)=>basket(g,o,'n',x+16,i+7,i%2?46:56));each(r,'w',80,14,(y,i)=>basket(g,o,'w',y+10,i+3));edge(r,o,[[180,88,q=>pot(g,q,3,4)],[330,88,q=>pot(g,q,4,0)],[58,130,q=>pot(g,q,17,4)],[230,302,q=>shrooms(g,q,7,l)],[320,302,q=>pot(g,q,28,4)]]);},
    spores(g,o,r,l){edge(r,o,[[60,90,q=>shrooms(g,q,2,l,BLOOM[3])],[200,88,q=>shrooms(g,q,6,l,BLOOM[0])],[320,88,q=>shrooms(g,q,9,l,BLOOM[3])],[400,88,q=>shrooms(g,q,14,l,BLOOM[4])],[58,130,q=>shrooms(g,q,11,l,BLOOM[0])],[58,250,q=>shrooms(g,q,17,l,BLOOM[4])],[190,302,q=>shrooms(g,q,19,l,BLOOM[3])],[330,302,q=>shrooms(g,q,22,l,BLOOM[0])]]);each(r,'n',150,70,(x,i)=>jars(g,o,'n',x,i+43,l));},
    fount(g,o,r,l){rose(g,o,'n',256,40,18,[BLOOM[4],BLOOM[2],BLOOM[3]],l);basket(g,o,'n',180,1);basket(g,o,'n',420,6);edge(r,o,[[60,90,q=>pot(g,q,8,0)],[200,88,q=>pot(g,q,11,3)],[455,92,q=>pot(g,q,6,1)],[60,298,q=>shrooms(g,q,4,l,BLOOM[2])],[150,302,q=>can(g,q)],[355,302,q=>cloche(g,q,4,l)]]);},
    antechamber(g,o,r,l){each(r,'n',130,14,(x,i)=>brambles(g,o,'n',x,104,i+8,l));each(r,'w',116,10,(y,i)=>brambles(g,o,'w',y,84,i+2,l));edge(r,o,[[130,90,q=>shrooms(g,q,31,l,BLOOM[5])],[300,88,q=>shrooms(g,q,35,l,BLOOM[5])],[180,302,q=>shrooms(g,q,38,l,BLOOM[0])]]);},
    heart(g,o,r,l){each(r,'n',150,20,(x,i)=>brambles(g,o,'n',x,90,i+12,l));rose(g,o,'w',192,40,20,[BLOOM[0],BLOOM[5],BLOOM[3]],l);edge(r,o,[[190,88,q=>shrooms(g,q,41,l,BLOOM[0])],[330,88,q=>shrooms(g,q,45,l,BLOOM[0])],[190,302,q=>shrooms(g,q,47,l,BLOOM[5])],[330,302,q=>shrooms(g,q,49,l,BLOOM[5])]]);},
  };
  // Borboletas: poucas, cada uma com seu passeio; pousam de vez em quando.
  function butterflies(g,o,view,t,n){
    for(let i=0;i<n;i++){const s=.5+h(i,4)*.4,k=t*s+i*9,x=256+Math.sin(k*.31+i)*170+Math.sin(k*.9)*18,y=190+Math.cos(k*.23+i*2)*88,rest=Math.sin(k*.4+i)>.75,z=rest?14:26+Math.sin(k*1.7)*9,q=P(o,x,y,z),c=BLOOM[(i*2+1)%6],w=rest?(F(t*2+i)%2?3:2):[4,3,1,3][F(t*11+i*3)%4],a=R(q.x),b=R(q.y);
      if(a<-8||b<-8||a>view.w+8||b>view.h+8)continue;const d=P(o,x,y);dot(g,d.x-1,d.y,'rgba(8,16,24,.35)',3);
      for(const m of[-1,1]){dot(g,m<0?a-w-1:a+1,b-4,INK,w+1,7);dot(g,m<0?a-w:a+1,b-3,c[1],w,3);dot(g,m<0?a-w:a+w,b-3,c[2]);if(w>1)dot(g,m<0?a-w+1:a+1,b,c[0],w-1,2);}dot(g,a,b-3,'#2a1c28',1,6);}
  }
  const CALM={threshold:3,dew:3,trellis:2,reliquary:2,fount:3,canopy:2,nursery:2,vines:2,observatory:2,spectrum:2,prism:2};
  const AIR={observatory:'mirror',nursery:'coral',spores:'coral',vines:'forest',trellis:'forest',dew:'vault',fount:'vault'};
  A.garden={
    has:id=>!!ROOMS[id],air:id=>AIR[id]||'garden',
    floor(g,o,room){FLOORS[room.id]?.(g,o,room);},dress(g,o,room,lights){current=room;taken=new Set();ROOMS[room.id]?.(g,o,room,lights);},
    live(g,w,o,view,time){const n=CALM[w.room.id];if(n)butterflies(g,o,view,time,n);},
  };
})(window);

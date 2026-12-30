/* Cenografia das salas do Capítulo I (0.50): o Arquivo das Marés era uma biblioteca que o mar tomou.
 * Cada tema recebe objetos que contam o que aquela sala foi, pintados ponto a ponto no estilo das
 * demais peças, encostados às paredes (não mudam por onde se anda) ou gravados no piso. São assados
 * com a sala; só chamas, correntes, folhas e poeira se mexem a cada quadro (live). */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,B=M.B,P=(o,x,y,z=0)=>root.AuroraRoomArt.point(o,x,y,z);
  const R=Math.round,F=Math.floor,INK='#131e2b',TAU=Math.PI*2;
  const h=(...k)=>{const v=Math.sin(k.reduce((a,n,i)=>a+n*[127.1,311.7,74.7][i%3],0))*43758.5453;return v-F(v);};
  const dot=(g,x,y,c,w=1,t=1)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,t);};
  const line=(g,x0,y0,x1,y1,c,s=1)=>{const n=Math.max(1,R(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)dot(g,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c,s,s);};
  const BOOK=[['#5a2230','#a64b40','#dc8060'],['#24406a','#4f74a3','#8fb8dc'],['#34522e','#6f9146','#b4cc72'],['#6e4a22','#c79b4c','#f2d68c'],['#3c2c58','#73609a','#b09cd2'],['#1e4a50','#4b8f8a','#94d0c0']];
  const WOOD=['#2c1c20','#4a3028','#6a4634','#93684a','#c39460'],GOLD=['#4a2c22','#8a5a30','#c08a42','#f0bf76','#fce3a6'],IRON=['#141c2a','#2c3a4a','#53677a','#8ea3ae','#c9d8da'];
  const STONE=['#1b2634','#2b3a48','#3f525e','#566b74','#71878c','#93a5a2'],WAX=['#a08b62','#e0cfa0','#fff3d0'];
  // Plano da parede: u anda ao longo dela, v sobe. n = parede do norte, w = parede do oeste.
  const wallPlane=(o,side,at,z=0)=>{const q=side==='n'?P(o,at,B.y0,z):P(o,B.x0,at,z),s=side==='n'?1:-1;return(g,u,v,c,w=1,t=1)=>dot(g,q.x+u*s-(s<0?w-1:0),q.y+F(u/2)-v,c,w,t);};

  /* ---------- Peças ---------- */
  // Estante embutida, com os tomos presos por uma corrente (costume do Arquivo).
  function shelf(g,o,side,at,seed,{w=38,tall=47,chain=true,ruin=0}={}){
    const p=wallPlane(o,side,at),k=side==='n'?0:1;
    for(let u=-1;u<=w;u++)for(let v=-1;v<=tall;v++){
      const edge=u<0||u>=w||v<0||v>=tall,post=u<3||u>=w-3,top=v>=tall-4;
      let c=edge?INK:post?WOOD[(u%3===0?3:2)-k]:top?WOOD[(v===tall-1?4:3)-k]:v<4?WOOD[2-k]:null;
      if(!c){
        const row=F((v-4)/13),y=(v-4)%13;
        if(y===12||y===11)c=WOOD[(y===12?3:1)-(y===12?k:0)];
        else{const i=F(u/3),n=h(i,row,seed),hh=7+F(h(i,row,seed+2)*4),pal=BOOK[F(h(i,row,seed+4)*6)];
          c=n<.10+ruin?'#0e1520':y<hh?(y===2||y===hh-3?GOLD[2]:pal[u%3===0?2-k:u%3===1?1:0]):'#0e1520';}
      }
      p(g,u,v,c);
    }
    if(chain)for(let u=3;u<w-3;u+=3){const sag=R(Math.sin(u/w*Math.PI)*4),v=tall-15-sag;p(g,u,v+1,INK,3,3);p(g,u,v,u%2?IRON[4]:IRON[3],2,1);}
    // Sobre a estante: tomos deitados e um globo de latão.
    for(let i=0;i<3;i++){const u=5+i*2,v=tall+2+i*3,pal=BOOK[F(h(i,seed,9)*6)];for(let a=-1;a<12-i*2;a++){p(g,u+a,v+1,INK);p(g,u+a,v,a<0?INK:pal[1]);p(g,u+a,v-1,a<0?INK:'#e8d6a4');}}
    if(h(seed)>.4)for(let y=-5;y<=5;y++){const r=R(Math.sqrt(25-y*y));for(let x=-r;x<=r;x++)p(g,w-10+x,tall+8+y-F((x)/2)*0,Math.abs(x)===r?INK:(x+y*2)%5===0?GOLD[4]:x<0?GOLD[3]:GOLD[2]);}
  }
  function bigChain(g,o,side,a,b,z,sag,size=1){ // corrente grossa pendendo entre dois anéis da parede
    const A=side==='n'?P(o,a,B.y0+3,z):P(o,B.x0+3,a,z),C=side==='n'?P(o,b,B.y0+3,z):P(o,B.x0+3,b,z),n=Math.max(4,R(Math.hypot(C.x-A.x,C.y-A.y)/(6*size)));
    for(const q of [A,C]){dot(g,q.x-4,q.y-4,INK,9,9);dot(g,q.x-3,q.y-3,IRON[2],7,7);dot(g,q.x-3,q.y-3,IRON[3],7,1);dot(g,q.x-1,q.y-1,INK,3,3);}
    for(let i=0;i<=n;i++){const k=i/n,x=A.x+(C.x-A.x)*k,y=A.y+(C.y-A.y)*k+sag*4*k*(1-k),v=i%2;
      dot(g,x-4*size,y-(v?1:3)*size,INK,R(8*size),R((v?4:7)*size));dot(g,x-3*size,y-(v?0:2)*size,IRON[2],R(6*size),R((v?2:5)*size));
      dot(g,x-3*size,y-(v?0:2)*size,IRON[4],R(4*size),1);if(!v)dot(g,x-1,y-1,INK,R(2*size),R(3*size));}
  }
  function pile(g,q,seed,n=5){ // monte de tomos
    for(let i=0;i<n;i++){const w=16-i-F(h(i,seed)*4),x=q.x-w/2+F((h(i,seed,2)-.5)*6),y=q.y-i*4,pal=BOOK[F(h(i,seed,3)*6)];
      dot(g,x-1,y-5,INK,w+2,6);dot(g,x,y-4,pal[1],w,3);dot(g,x,y-4,pal[2],w,1);dot(g,x+w-3,y-3,'#efe2c4',3,2);dot(g,x+2,y-3,GOLD[3],1,2);dot(g,x+w-6,y-3,GOLD[3],1,2);}
  }
  function openBook(g,q,c='#efe2c4'){dot(g,q.x-9,q.y-3,INK,19,6);dot(g,q.x-8,q.y-3,c,8,4);dot(g,q.x+1,q.y-3,'#fff6d8',8,4);dot(g,q.x,q.y-4,'#8a6b46',1,6);for(let i=0;i<3;i++){dot(g,q.x-7,q.y-2+i,'#a08b62',5-i%2);dot(g,q.x+2,q.y-2+i,'#a08b62',6-i%2);}dot(g,q.x-8,q.y+1,'#7d3434',17,1);}
  function papers(g,o,x,y,seed,n=5){for(let i=0;i<n;i++){const q=P(o,x+(h(i,seed)-.5)*60,y+(h(i,seed,4)-.5)*50),w=5+F(h(i,seed,6)*3);dot(g,q.x-w/2,q.y-1,'rgba(10,16,28,.4)',w+1,4);dot(g,q.x-w/2,q.y-2,i%3?'#cfc09a':'#efe2c4',w,3);dot(g,q.x-w/2+1,q.y-1,'#8d7a58',w-3);}}
  function candles(g,q,flames,seed,n=5){ // velas derretidas numa laje; as chamas são vivas
    for(let i=0;i<n;i++){const x=R(q.x+(i-(n-1)/2)*5+(h(i,seed)-.5)*2),y=R(q.y+(i%2)*3-1),t=5+F(h(i,seed,5)*9);
      dot(g,x-3,y-1,WAX[0],7,3);dot(g,x-2,y-t-1,INK,5,t+1);dot(g,x-1,y-t,WAX[1],3,t);dot(g,x-1,y-t,WAX[2],1,t);dot(g,x+1,y-t+3,WAX[0],1,t-3);
      flames.push({x,y:y-t-1,s:h(i,seed,8)});}
  }
  function lectern(g,q,flames){ // púlpito de pedra com o tomo acorrentado
    dot(g,q.x-9,q.y-3,INK,19,7);dot(g,q.x-8,q.y-2,STONE[3],17,4);dot(g,q.x-8,q.y-2,STONE[5],17,1);dot(g,q.x-4,q.y-19,INK,9,18);dot(g,q.x-3,q.y-19,STONE[4],4,17);dot(g,q.x+1,q.y-19,STONE[2],3,17);
    dot(g,q.x-11,q.y-24,INK,23,7);dot(g,q.x-10,q.y-23,STONE[4],21,4);dot(g,q.x-10,q.y-23,STONE[5],21,1);openBook(g,{x:q.x,y:q.y-25},'#e8d6a4');
    for(let i=0;i<6;i++)dot(g,q.x+10+i%2,q.y-20+i*3,i%2?IRON[4]:IRON[2],2,2);
    dot(g,q.x-13,q.y-28,INK,4,6);dot(g,q.x-12,q.y-28,WAX[1],2,5);flames.push({x:q.x-12,y:q.y-29,s:.3});
  }
  function anchor(g,q){const y=q.y;for(let i=-14;i<=14;i++){const d=R(7-Math.abs(i)*.62);dot(g,q.x+i-1,y-9+d-1,INK,3,7);}dot(g,q.x-3,y-40,INK,7,40);
    for(let i=-14;i<=14;i++){const d=R(7-Math.abs(i)*.62);dot(g,q.x+i,y-9+d,i<0?IRON[3]:IRON[2],1,4);}dot(g,q.x-2,y-39,IRON[3],2,37);dot(g,q.x,y-39,IRON[2],3,37);
    dot(g,q.x-10,y-33,INK,21,5);dot(g,q.x-9,y-32,WOOD[3],19,3);dot(g,q.x-9,y-32,WOOD[4],19,1);dot(g,q.x-5,y-48,INK,11,10);dot(g,q.x-4,y-47,IRON[3],9,8);dot(g,q.x-2,y-45,INK,5,4);
    for(const s of[-1,1]){dot(g,q.x+s*15-2,y-11,INK,5,5);dot(g,q.x+s*15-1,y-10,IRON[4],3,3);}for(let i=0;i<8;i++)dot(g,q.x-10+h(i)*20,y-30+h(i,3)*26,'#8a5a30',2,1);}
  function shells(g,o,x,y,seed,n=6){const C=[['#8a3d5e','#e07a9a','#ffd8d0'],['#a06a30','#e8b46a','#fff0c8'],['#3f6a8a','#8fd0dc','#effcff']];
    for(let i=0;i<n;i++){const q=P(o,x+(h(i,seed)-.5)*54,y+(h(i,seed,2)-.5)*40),c=C[i%3];if(i%3===1){for(const [a,b]of[[0,-3],[-3,-1],[3,-1],[-2,2],[2,2],[0,0]])dot(g,q.x+a-1,q.y+b-1,INK,4,3);for(const [a,b]of[[0,-3],[-3,-1],[3,-1],[-2,2],[2,2],[0,0]])dot(g,q.x+a,q.y+b,c[1],2,1);dot(g,q.x,q.y-1,c[2]);}
      else{dot(g,q.x-4,q.y-3,INK,8,5);dot(g,q.x-3,q.y-2,c[1],6,3);dot(g,q.x-2,q.y-3,c[1],4,1);for(let k=-2;k<3;k+=2)dot(g,q.x+k,q.y-2,c[2],1,3);dot(g,q.x-1,q.y+1,c[0],2,1);}}}
  function net(g,o,side,at,w=46){const p=wallPlane(o,side,at,56);for(let u=0;u<w;u++){const d=R(Math.sin(u/w*Math.PI)*22)+6;for(let v=0;v<d;v++)if((u+v)%6===0||(u-v+60)%6===0)p(g,u,-v,v%4?'#8d8362':'#c4b88c');if(u%9===4)p(g,u,-d,GOLD[2],3,3);p(g,u,0,WOOD[3]);}}
  function gear(g,o,side,at,z,r){const q=side==='n'?P(o,at,B.y0+1,z):P(o,B.x0+1,at,z),s=side==='n'?.5:-.5;
    for(let x=-r-3;x<=r+3;x++)for(let y=-r-3;y<=r+3;y++){const d=Math.hypot(x,y),a=Math.atan2(y,x),tooth=(Math.cos(a*8)>.1)?r+2.5:r;if(d>tooth)continue;const rim=d>tooth-1.4,hole=d<r*.28,cut=d>r*.42&&d<r*.72&&Math.abs(Math.sin(a*2))>.42;
      dot(g,q.x+x,q.y+R(x*s)+y,rim||hole?INK:cut?'#101824':y+x<-2?GOLD[2]:y+x>r*.7?GOLD[0]:GOLD[1]);}
    dot(g,q.x-1,q.y-1,GOLD[4],2,2);}
  function pipe(g,o,side,at,w,z){const p=wallPlane(o,side,at,z);for(let u=0;u<w;u++)for(let v=0;v<9;v++)p(g,u,v,v===0||v===8?INK:u%18<3?(v>5?'#8fc0b4':'#4f8a84'):v===6?'#7fae9e':v>3?'#4a7c78':'#2c5458');
    for(let i=0;i<9;i++){p(g,w-12+R(Math.cos(i/9*TAU)*5),4+R(Math.sin(i/9*TAU)*5),'#c0503e',2,2);}p(g,w-12,4,'#f08a5c',2,2);for(let v=1;v<18;v+=1)p(g,8,-v,v%3?'rgba(150,226,228,.75)':'#e2fffc',2,1);}
  function hangBell(g,o,side,at,z){const q=side==='n'?P(o,at,B.y0+5,z):P(o,B.x0+5,at,z);for(let i=0;i<12;i++)dot(g,q.x-1,q.y-12+i,i%3?IRON[2]:IRON[4],2,1);
    for(let y=0;y<13;y++){const w=y<2?3:y<9?4+R(y*.35):7+(y-9);dot(g,q.x-w-1,q.y+y,INK,w*2+3);dot(g,q.x-w,q.y+y,y===10?GOLD[4]:GOLD[2],w*2+1);dot(g,q.x-w+1,q.y+y,GOLD[4],2);dot(g,q.x+w-2,q.y+y,GOLD[1],2);}dot(g,q.x-2,q.y+13,IRON[1],4,4);dot(g,q.x-1,q.y+13,IRON[3],2,2);}
  function coins(g,o,x,y,seed){const q=P(o,x,y);for(let i=0;i<70;i++){const a=h(i,seed)*TAU,r=Math.sqrt(h(i,seed,2)),k=1-r;dot(g,q.x+Math.cos(a)*r*22,q.y+Math.sin(a)*r*9-k*k*13,i%7===0?'#8fe6e0':i%3?GOLD[3]:GOLD[4],2,1);dot(g,q.x+Math.cos(a)*r*22,q.y+Math.sin(a)*r*9-k*k*13+1,GOLD[1],2,1);}}
  function skulls(g,q,seed,n=4){for(let i=0;i<n;i++){const x=q.x+(i-(n-1)/2)*8,y=q.y+(i%2)*3;dot(g,x-4,y-8,INK,9,9);dot(g,x-3,y-7,'#cfc4a8',7,5);dot(g,x-3,y-7,'#f0e8d0',6,1);dot(g,x-2,y-2,'#a89a80',5,2);dot(g,x-2,y-5,INK,2,2);dot(g,x+1,y-5,INK,2,2);}}
  function shard(g,q,seed){for(let i=0;i<5;i++){const x=q.x+(h(i,seed)-.5)*26,y=q.y+(h(i,seed,2)-.5)*12,t=4+F(h(i,seed,3)*7);for(let k=0;k<t;k++){const w=Math.max(1,R((1-k/t)*4));dot(g,x-1+k*.4,y-k,INK,w+2);dot(g,x+k*.4,y-k,k%3===0?'#f4f0ff':'#9fb6e0',w);}}}
  function crystal(g,q,seed,c){for(let i=0;i<4;i++){const x=q.x+(i-1.5)*6,t=10+F(h(i,seed)*16),l=(i-1.5)*.18;for(let k=0;k<t;k++){const w=k<t*.6?3:Math.max(0,R(3*(1-(k-t*.6)/(t*.4))));dot(g,x+k*l-w-1,q.y-k,INK,w*2+3);if(w){dot(g,x+k*l-w,q.y-k,c[1],w);dot(g,x+k*l,q.y-k,c[0],w);}dot(g,x+k*l-1,q.y-k,c[2]);}}}

  /* ---------- Objetos em pé: têm corpo e profundidade ----------
   * Tudo o que se ergue do chão vira um objeto da sala: barra a passagem e é desenhado na ordem
   * certa em relação aos seres. A peça é pintada uma vez, num quadro próprio, com as suas chamas. */
  const CW=110,CH=112,AX=55,AY=92,decors=new WeakMap();
  let bin=null,inside=false;
  function solid(fn,blockers,height){
    return(g,q,...rest)=>{
      if(!bin||inside)return fn(g,q,...rest);
      const own=[],lit=rest.some(a=>a===bin.lights),c=document.createElement('canvas');c.width=CW;c.height=CH;
      inside=true;try{fn(c.getContext('2d'),{x:AX,y:AY},...rest.map(a=>a===bin.lights?own:a));}finally{inside=false;}
      const at=M.unproject(q.x-bin.o.x,q.y-bin.o.y),p={kind:'decor',x:R(at.x*10)/10,y:R(at.y*10)/10,r:Math.max(...blockers.map(b=>b[2])),blockers,height,canvas:c,low:height<30,flames:[]};
      if(lit)for(const f of own){if(!f.c&&!f.bees)p.flames.push({...f,x:f.x-AX,y:f.y-AY});bin.lights.push({...f,x:f.x-AX+q.x,y:f.y-AY+q.y,held:!f.c&&!f.bees});}
      bin.list.push(p);bin.room.props.push(p);
    };
  }
  // Base sem desenho próprio (canteiros já pintados no piso).
  function block(x,y,w,d){if(!bin)return;const p={kind:'decor',x,y,r:0,footprint:{w,d},low:true,height:0,flames:[]};bin.list.push(p);bin.room.props.push(p);}
  const flame=(g,x,y,f,t,reduced)=>{const n=h(F(t*9+f.s*40),f.s*90);root.AuroraPecas.vela(g,x,y,t,f.s);
    if(!reduced&&h(F(t*1.4+f.s*7),f.s)>.8){const s=(t*1.4+f.s*7)%1;dot(g,x+Math.sin(s*7)*2,y-8-s*12,'#ffc46a');}return n;};
  function prop(g,q,p,t,reduced){if(!p.canvas)return;const x=R(q.x),y=R(q.y);g.drawImage(p.canvas,x-AX,y-AY);for(const f of p.flames)flame(g,x+f.x,y+f.y,f,reduced?0:t,reduced);}
  // Encoberto: alguém passou por trás de uma peça alta.
  const covers=(p,q,a)=>p.height>=30&&a.x+a.y<p.x+p.y&&Math.abs(a.screen.x-q.x)<15&&a.screen.y>q.y-p.height-4&&a.screen.y<q.y+4;
  // A sala pode ser refeita sem que o fundo seja pintado de novo: as peças voltam com ela.
  function furnish(room){const list=decors.get(room);if(list?.length&&!room.props.includes(list[0]))room.props.push(...list);}
  function begin(o,room){const old=decors.get(room);if(old)room.props=room.props.filter(p=>!old.includes(p));bin={room,o,list:[],lights:[]};decors.set(room,bin.list);}
  const PAIR=n=>[[-6,6,n],[6,-6,n]];
  candles=solid(candles,PAIR(6),18);pile=solid(pile,[[0,0,8]],24);anchor=solid(anchor,[[-8,8,6],[0,0,6],[8,-8,6]],46);skulls=solid(skulls,[[-8,8,5],[0,0,5],[8,-8,5]],12);
  lectern=solid(lectern,[[0,0,9]],32);crystal=solid(crystal,PAIR(6),28);shard=solid(shard,[[0,0,7]],12);

  /* ---------- Piso ---------- */
  function poly(g,o,pts,c){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>{const q=P(o,x,y,.1);i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);});g.closePath();g.fill();}
  const loop=(g,o,cx,cy,r,c,size=1,gap=0)=>{const n=R(r*6.4);for(let i=0;i<n;i++){if(gap&&h(i,r)<gap)continue;const a=i/n*TAU,q=P(o,cx+Math.cos(a)*r,cy+Math.sin(a)*r);dot(g,q.x,q.y,c,size);}};
  // Lajes grandes gastas: juntas largas, cantos partidos e blocos de tom diferente.
  function slabs(g,o,seed,tones){
    for(let y=B.y0;y<B.y1;y+=48)for(let x=B.x0;x<B.x1;x+=48){
      const n=h(x,y,seed);if(n<.5){g.globalAlpha=.16+.14*n;poly(g,o,[[x+1,y+1],[x+47,y+1],[x+47,y+47],[x+1,y+47]],tones[n<.25?0:1]);g.globalAlpha=1;}
      if(n>.62){let a=P(o,x+h(x,seed)*40,y+4),px=x+h(x,seed)*40,py=y+4;for(let i=0;i<26;i++){px+=(h(i,x,y)-.45)*7;py+=(h(i,y,x)-.32)*6;if(px<B.x0+4||px>B.x1-4||py>B.y1-4)break;const b=P(o,px,py);line(g,a.x,a.y,b.x,b.y,'#0f1a26');if(i%3===0)dot(g,b.x,b.y+1,tones[1],2);a=b;}}
      if(n>.86){const q=P(o,x+24,y+24);for(let i=0;i<9;i++){const s=2+F(h(i,x)*4),a=q.x+(h(i,y)-.5)*30,b=q.y+(h(i,y,4)-.5)*14;dot(g,a-1,b-1,INK,s+2,s+1);dot(g,a,b-1,tones[1],s,s-1);dot(g,a,b-1,'#9fb4b6',s-1,1);}}
    }
  }
  function runner(g,o,x0,x1,cy,w,cols,seed){ // passadeira rasgada ao longo da sala
    for(let x=x0;x<x1;x+=2)for(let s=-w;s<=w;s+=1){
      const e=Math.abs(s),tear=h(F(x/9),F(s/5),seed)>.86||(e>w-3&&h(F(x/4),s>0?1:2,seed)>.6);if(tear)continue;
      const u=(x-x0)%64-32,dia=Math.abs(u)/2+e,q=P(o,x,cy+s,.1);
      const c=e>w-3?cols[2]:e>w-5?cols[0]:Math.abs(dia-13)<1.2?cols[2]:dia<4?cols[3]:(x+s*2)%7<2?cols[0]:cols[1];dot(g,q.x,q.y,c,2);}
  }
  // Selo do Arquivo: livro aberto sobre as ondas, em pedra e latão, no meio da arena.
  function crest(g,o,cx,cy,r,c){
    g.globalAlpha=.5;for(let a=0;a<r;a+=1)loop(g,o,cx,cy,a,a>r*.82?'#22384a':'#2c4a5c',2,.5);g.globalAlpha=1;
    for(const k of[1,.97,.82,.8,.5])loop(g,o,cx,cy,r*k,k===.97||k===.8?INK:c[1],k===1?2:1,.08);
    for(let i=0;i<24;i++){const a=i/24*TAU,p=P(o,cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.9);dot(g,p.x-2,p.y-1,INK,5,4);dot(g,p.x-1,p.y-1,i%3?c[0]:c[2],3,2);}
    for(let i=0;i<8;i++){const a=i/8*TAU+.39;for(let d=.52;d<.79;d+=.012){const w=(1-Math.abs(d-.655)/.135)*.09,p=P(o,cx+Math.cos(a-w)*r*d,cy+Math.sin(a-w)*r*d),q=P(o,cx+Math.cos(a+w)*r*d,cy+Math.sin(a+w)*r*d);line(g,p.x,p.y,q.x,q.y,i%2?c[0]:c[1]);}}
    const q=P(o,cx,cy);for(let s of[-1,1])for(let u=1;u<24;u++){const y=q.y-7+R(Math.sin(u/24*Math.PI)*-4)+R(u*.12);dot(g,q.x+u*s,y,INK,1,15);dot(g,q.x+u*s,y+1,u%6===5?c[1]:c[2],1,12);if(u>3&&u<21)for(const l of[4,7,10])dot(g,q.x+u*s,y+l,c[0]);}dot(g,q.x,q.y-7,INK,1,16);
  }

  const wallFree=(room,side,a,b)=>{const d=room.doors?.[side]?M.doorAt(room,side):null;return d==null||b<d-34||a>d+34;};
  // Onde os contrafortes e enfeites já ficam: a cada vão da parede cabe uma peça.
  function each(room,side,step,from,fn){if(root.AuroraHall?.plan(room)&&!root.AuroraHall.plan(room).garden)return; // a arcada já traz os seus vãos
    const [a,b]=side==='n'?[B.x0,B.x1]:[B.y0,B.y1];let i=0;for(let x=a+from;x<b-46;x+=step,i++)if(wallFree(room,side,x-6,x+44))fn(x,i);}
  const clear=(room,x,y,r=20)=>(room.spawns||[]).every(s=>Math.hypot(s.x-x,s.y-y)>r+20)&&(room.props||[]).every(p=>Math.hypot(p.x-x,p.y-y)>(p.r||10)+r)&&!(room.pools||[]).some(([a,b,c,d])=>x>a-r&&x<c+r&&y>b-r&&y<d+r)&&!(room.traps||[]).some(t=>Math.abs(x-t.x)<t.w/2+r&&Math.abs(y-t.y)<t.d/2+r)&&![...(room.garden?.plants||[]),...(room.garden?.plates||[])].some(p=>Math.hypot(p[0]-x,p[1]-y)<30+r)&&!(room.traversal?.platforms||[]).some(p=>[p.from,p.to||p.from].some(q=>Math.abs(q[0]-x)<p.w/2+r&&Math.abs(q[1]-y)<p.d/2+r))&&!(room.traversal?.gap&&x>room.traversal.gap.near-r&&x<room.traversal.gap.far+r)&&['n','s','w','e'].every(k=>{if(!room.doors?.[k])return true;const d=M.doorAt(room,k);return k==='n'||k==='s'?Math.abs(x-d)>32||Math.abs(y-(k==='n'?B.y0:B.y1))>34:Math.abs(y-d)>32||Math.abs(x-(k==='w'?B.x0:B.x1))>34;});
  const at=(room,o,x,y,fn,r)=>{if(x>B.x0+8&&x<B.x1-8&&y>B.y0+8&&y<B.y1-8&&clear(room,x,y,r))fn(P(o,x,y),x,y);};

  const THEMES={
    hall(g,o,room,fl){
      each(room,'n',108,20,(x,i)=>{if(i%2===0)shelf(g,o,'n',x,i+3,{ruin:.08});else bigChain(g,o,'n',x-14,x+62,62,20);});
      each(room,'w',92,26,(y,i)=>shelf(g,o,'w',y,i+31,{ruin:.15}));
      for(let x=B.x0+60,i=0;x<B.x1-60;x+=86,i++){at(room,o,x,B.y0+16,(q)=>i%3===0?lectern(g,q,fl):i%3===1?candles(g,q,fl,i):pile(g,q,i),14);at(room,o,x+30,B.y1-16,(q)=>i%2?pile(g,q,i+40,3+i%3):candles(g,q,fl,i+9,4),14);}
      at(room,o,1186,372,q=>anchor(g,q),14);
    },
    tide(g,o,room,fl){each(room,'n',150,24,(x,i)=>shelf(g,o,'n',x,i+70,{ruin:.3,chain:i%2===0}));each(room,'w',100,30,y=>net(g,o,'w',y));
      at(room,o,B.x0+24,B.y1-40,q=>anchor(g,q));at(room,o,B.x1-40,B.y0+16,q=>pile(g,q,3));for(const [x,y]of[[120,270],[390,110]])at(room,o,x,y,()=>shells(g,o,x,y,x));papers(g,o,300,250,4,7);},
    vault(g,o,room,fl){each(room,'n',130,20,(x,i)=>i%2?hangBell(g,o,'n',x+18,50):shelf(g,o,'n',x,i+90,{w:34}));at(room,o,B.x0+26,B.y1-34,(q,x,y)=>coins(g,o,x,y,2));at(room,o,B.x1-34,B.y1-30,(q,x,y)=>coins(g,o,x,y,5));at(room,o,B.x0+70,B.y0+14,q=>candles(g,q,fl,4));at(room,o,B.x1-80,B.y0+14,q=>candles(g,q,fl,6));},
    sanctum(g,o,room,fl){each(room,'n',120,30,(x,i)=>bigChain(g,o,'n',x,x+56,60,18));for(let i=0;i<4;i++)at(room,o,B.x0+70+i*96,B.y0+14,q=>candles(g,q,fl,i+3,6),10);for(let i=0;i<3;i++)at(room,o,B.x0+14,B.y0+60+i*70,q=>candles(g,q,fl,i+13,4),10);at(room,o,B.x0+30,B.y1-24,q=>pile(g,q,8));at(room,o,B.x1-30,B.y1-24,q=>crystal(g,q,3,['#5a3f94','#a688e0','#eadcff']));},
    traps(g,o,room,fl){each(room,'n',96,30,(x,i)=>gear(g,o,'n',x+10,34,i%2?10:14));each(room,'w',84,40,(y,i)=>gear(g,o,'w',y,32,i%2?12:9));at(room,o,B.x0+22,B.y1-26,q=>skulls(g,q,3));at(room,o,B.x1-30,B.y0+16,q=>pile(g,q,12,3));},
    crypt(g,o,room,fl){for(let i=0;i<4;i++)at(room,o,B.x0+50+i*100,B.y0+14,q=>i%2?skulls(g,q,i):candles(g,q,fl,i+20,6),10);for(let i=0;i<2;i++)at(room,o,B.x0+14,B.y0+60+i*110,q=>candles(g,q,fl,i+30,4),10);each(room,'n',160,60,x=>bigChain(g,o,'n',x,x+48,58,14,.8));at(room,o,B.x1-26,B.y1-24,q=>skulls(g,q,9,3));},
    cistern(g,o,room,fl){each(room,'n',108,16,(x,i)=>pipe(g,o,'n',x,44,i%2?38:48));each(room,'w',96,20,(y,i)=>pipe(g,o,'w',y,40,40));for(const [x,y]of[[110,110],[410,270]])at(room,o,x,y,()=>shells(g,o,x,y,x+1,4));at(room,o,B.x0+24,B.y1-34,q=>anchor(g,q));},
    coral(g,o,room,fl){each(room,'n',140,30,x=>net(g,o,'n',x));for(const [x,y]of[[110,260],[300,110],[400,250],[220,290]])at(room,o,x,y,()=>shells(g,o,x,y,x,7),4);at(room,o,B.x1-30,B.y0+18,q=>crystal(g,q,7,['#8a3d7a','#e07ab6','#ffe0f0']));at(room,o,B.x0+26,B.y1-28,q=>crystal(g,q,11,['#2a7a78','#7fe0d0','#eafffa']));},
    lantern(g,o,room,fl){each(room,'n',120,40,(x,i)=>hangBell(g,o,'n',x+10,44));for(let i=0;i<3;i++)at(room,o,B.x0+60+i*130,B.y0+14,q=>candles(g,q,[],i+40,5),10);at(room,o,B.x0+24,B.y1-28,q=>pile(g,q,15,4));at(room,o,B.x1-30,B.y1-28,q=>skulls(g,q,2,3));},
    mirror(g,o,room,fl){for(const [x,y]of[[B.x0+60,B.y0+16],[B.x1-50,B.y0+16],[B.x0+18,B.y1-60],[B.x1-30,B.y1-26]])at(room,o,x,y,q=>shard(g,q,x),10);at(room,o,B.x0+200,B.y0+14,q=>lectern(g,q,[]),10);},
  };
  const FLOOR={hall:['#1d3346','#5f8596'],tide:['#17363c','#5c8a86'],vault:['#3a2c30','#8a7a58'],sanctum:['#2a2448','#6f62a0'],traps:['#2a2c30','#7c7868'],crypt:['#262440','#6a6488'],cistern:['#143a40','#4f8a8a'],coral:['#3a2440','#8a5c86'],lantern:['#1c1c30','#5c5a70'],mirror:['#26223a','#6a6484']};
  const flames=new WeakMap();
  function floor(g,o,room){
    begin(o,room);const own=root.AuroraHall?.plan(room);if(own)root.AuroraHall.floor(g,o,room);
    if(root.AuroraDressing.garden?.has(room.id))return root.AuroraDressing.garden.floor(g,o,room);
    if(own)return;
    const c=FLOOR[room.theme];if(!c)return;
    slabs(g,o,room.gx*7+room.gy*3+1,c);
    if(room.theme==='hall'){
      runner(g,o,B.x0+16,640,192,17,['#3a1c30','#6a2c40','#b48a4c','#e0bc74'],5);
      const f=room.miniboss?.focus;if(f)crest(g,o,f[0],f[1],104,['#5c7f8a','#a8874e','#dcc48a']);
      crest(g,o,1130,300,52,['#4f7a86','#7fb0b0','#cfe8dc']);
      for(const [x,y,s]of[[180,380,1],[330,220,2],[690,140,3],[880,410,4],[1020,250,5],[1180,430,6]])papers(g,o,x,y,s,7);
      for(const [x,y,s]of[[150,250,3],[640,420,5],[960,180,8]]){const q=P(o,x,y);pile(g,q,s,2);openBook(g,{x:q.x+16,y:q.y+5});}
    }
  }
  function dress(g,o,room){if(bin?.room!==room)begin(o,room);const list=bin.lights,garden=root.AuroraDressing.garden;garden?.has(room.id)?garden.dress(g,o,room,list):(room.theme==='hall'||root.AuroraHall?.big(room))?root.AuroraHall.dress(g,o,room,list):THEMES[room.theme]?.(g,o,room,list);flames.set(room,list.map(f=>({...f,x:f.x-o.x,y:f.y-o.y})));bin=null;}

  /* ---------- A cada quadro ---------- */
  // O que anda no ar de cada lugar: cor, jeito de mover e quantidade por tela.
  const AIR={archive:['page',10],hall:['page',14],tide:['bubble',16],cistern:['bubble',14],deep:['bubble',10],palm:['petal',12],coral:['spore',22],vault:['glitter',18],sanctum:['rune',14],crypt:['wisp',10],lantern:['ash',18],traps:['ash',18],mirror:['glitter',16],garden:['petal',18],forest:['leaf',16],ash:['ash',26],marsh:['spore',14],campVidro:['glitter',10],campMata:['glitter',10],snowbound:['neve',0],slope:['neve',0],mine:['neve',0]};
  const TONE={spore:['#ffa8dc','#8ff0e0'],glitter:['#ffe6a4','#fff8d8'],ash:['#ff9a4a','#c9b9a0'],petal:['#ffb8cc','#ffe6ee'],leaf:['#c8d060','#e8a848'],bubble:['#a8f0f0','#e8ffff'],wisp:['#b8a2ff','#eae0ff'],rune:['#c99bff','#f0e0ff'],marsh:['#7ea89a','#cfe0b0']};
  function live(g,w,o,view,time,reduced){
    const room=w.room,t=reduced?0:time;
    for(const f of flames.get(room)||[]){
      const x=o.x+f.x,y=o.y+f.y;if(x<-9||y<-9||x>view.w+9||y>view.h+9)continue;
      if(f.bees){for(let i=0;i<4;i++){const a=t*(2+i*.4)+i*2;dot(g,x+Math.cos(a)*(9+i*3),y+Math.sin(a*1.6)*8-2,F(t*14+i)%2?'#ffd35a':'#2a1c18',2);}continue;}
      if(f.c){root.AuroraLumen?.glow(g,x,y,f.r,f.c,.2+.1*Math.sin(t*1.6+f.s*20));continue;}
      const n=f.held?h(F(t*9+f.s*40),f.s*90):flame(g,x,y,f,t,reduced);
      root.AuroraLumen?.glow(g,x,y-2,13,'#ff9a3c',.16+.05*n);
    }
    if(root.AuroraHall?.plan(room))root.AuroraHall.live(g,w,o,view,t);
    if(reduced||w.battle)return;
    root.AuroraDressing.garden?.live(g,w,o,view,time);
    // As folhas soltas são do Arquivo; na Montanha só a livraria do mosteiro tem papel, e o acampamento tem ar próprio.
    if(room.ilha||w.floor?.id==='mountain'&&room.id!=='horas')return;
    const kind=room.mata?.ar||(room.forest||room.mata)?room.mata?.ar||'forest':w.floor?.id==='glasshouse'?(AIR[room.theme]&&room.bounds?room.theme:root.AuroraDressing.garden?.air(room.id)||'garden'):room.theme==='hall'?'hall':AIR[room.theme]?room.theme:'archive',[mode,n]=AIR[kind],tone=TONE[kind]||TONE[mode];
    // As partículas vivem no mundo (acompanham a câmera) e dão a volta na borda da tela.
    const W=view.w+60,H=view.h+60,wrap=(v,m)=>((v%m)+m)%m;
    for(let i=0;i<n;i++){
      const a=h(i,3),b=h(i,7),s=.6+h(i,11)*.8,fall=mode==='bubble'||mode==='ash'||mode==='wisp'||mode==='rune'?-1:1,sp=(mode==='page'?9:mode==='glitter'||mode==='spore'?4:15)*s;
      const x=wrap(a*W+o.x+Math.sin(t*.7*s+i)*14+t*6*(a-.35),W)-30,y=wrap(b*H+o.y+fall*t*sp,H)-30,blink=.5+.5*Math.sin(t*2.2*s+i*2);
      g.globalAlpha=.35+.5*blink;
      if(mode==='page'){g.globalAlpha=.75;const q=F(t*3*s+i)%4;dot(g,x,y,q===2?'#a08b62':'#e8dcb8',q===1?2:q===2?4:5,q===1?4:q===2?1:3);if(q%2===0)dot(g,x+1,y+(q?0:1),'#8d7a58',2);}
      else if(mode==='bubble'){const r=1+i%3;if(r<2)dot(g,x,y,tone[1]);else{dot(g,x-r+1,y-r,tone[0],r*2-1);dot(g,x-r+1,y+r,tone[0],r*2-1);dot(g,x-r,y-r+1,tone[0],1,r*2-1);dot(g,x+r,y-r+1,tone[0],1,r*2-1);dot(g,x-r+1,y-r+1,tone[1]);}}
      else if(mode==='petal'||mode==='leaf'){g.globalAlpha=.85;const q=F(t*4*s+i)%4;dot(g,x,y,tone[i%2],q%2?2:4,q%2?3:2);dot(g,x+(q>1?2:0),y+(q%2),tone[(i+1)%2],q%2?1:2);}
      else if(mode==='wisp'){root.AuroraLumen?.glow(g,x,y,9,tone[0],.3*blink);dot(g,x-1,y-1,tone[1],2,2);dot(g,x,y+2,tone[0],1,3);}
      else if(mode==='rune'){root.AuroraBattleFx?.rune(g,x,y,i,tone[i%2]);}
      else{dot(g,x,y,tone[i%2],blink>.8?2:1);if(blink>.92){dot(g,x-1,y,tone[1],4);dot(g,x,y-1,tone[1],1,3);}}
    }
    g.globalAlpha=1;
  }
  root.AuroraDressing={floor,dress,live,prop,covers,furnish,THEMES,kit:{solid,block,candles,pile,papers,openBook,shells,anchor,coins,clipFloor:(g,o)=>{root.AuroraRoomArt.floorPath(g,o);g.clip();},P,B,R,F,INK,TAU,h,dot,line,wallPlane,poly,loop,each,at,clear}};
})(window);

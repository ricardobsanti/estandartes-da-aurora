/* Arte da Cisterna Funda (0.51): colunas afogadas, piso molhado que devolve o
 * reflexo delas, a bacia com o poço da Moreia e a comporta de bronze. Um tom só, verde-água escuro; quem
 * acende a cena é a luz das claraboias. Completa hall-art.js: usa a mesma parede, o mesmo piso ponto a
 * ponto e o mesmo tom contido. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraCisternRoom,K=root.AuroraDressing.kit,{P,R,F,INK,TAU,h,dot}=K,{PAL,GOLD,IRON,KELP,keep,clamp}=Hall.kit;
  const {BASIN,WELL,SKY}=Room,STONE=['#0e1c26','#18303a','#264852','#38626a','#558488','#80aca8','#bcd8cc'],WET=['#0a1a24','#123240','#1d4c58','#33707a','#6fb0b0','#c4ece2'];
  const COLUMNS=Room.DEEP.props.filter(p=>p[0]==='hallCistern'),STUMPS=Room.DEEP.props.filter(p=>p[0]==='hallStump');
  const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];},S=STONE.map(hex),W=WET.map(hex),G=GOLD.map(hex);
  const DRY=[262,922]; // fim do patamar da chegada e começo do patamar da comporta

  /* ---------- Piso ---------- */
  const grain=(x,y)=>h(F(x/3),F(y/3),9);
  function slab(x,y,w,d,pal,base){ // lajes em fiadas desencontradas
    const j=F(y/d),off=(j%2)*w/2,i=F((x+off)/w),u=(x+off)-i*w,v=y-j*d,n=h(i,j,2);
    if(u<1.2||v<1.2)return pal[0];
    return pal[clamp(base+(n>.72?1:n<.2?-1:0)+(u<2.6||v<2.6?1:0)-(grain(x,y)>.94?1:0),0,pal.length-1)];
  }
  function tone(x,y){
    const b=Math.hypot(x-BASIN.x,y-BASIN.y),a=(Math.atan2(y-BASIN.y,x-BASIN.x)+TAU)%TAU;
    // Degraus que descem do patamar seco para a água e sobem de novo na comporta.
    for(const [at,dir]of[[DRY[0],1],[DRY[1],-1]]){const d=(y-at)*dir;if(d>=0&&d<24&&b>BASIN.r+16){const v=d%8;return v<1.4?S[6]:v<2.6?S[4]:v>6.8?S[0]:S[3-F(d/8)];}}
    const dry=y<DRY[0]||y>DRY[1];
    if(b<BASIN.r+16){
      if(b>BASIN.r){ // borda da bacia: blocos curvos e um friso de latão
        const d=b-BASIN.r,s=a/TAU*44,e=s-F(s);if(d<1.6||d>14.6)return S[0];if(Math.abs(d-8)<1.1)return F(s*3)%4?G[2]:G[3];return e<.05?S[0]:S[h(F(s),3)>.6?5:4];}
      // Fundo da bacia: anéis de mosaico vistos através da água.
      const ring=F(b/21),n=8+ring*7,s=a/TAU*n+(ring%2)*.5,e=s-F(s),wave=Math.sin(x*.075+Math.sin(y*.06)*2.2)+Math.sin(y*.09+x*.03);
      if(b%21<1.3||Math.min(e,1-e)*b*TAU/n<.8)return W[0];
      if(ring===4&&(F(s)%3===0))return b%21>7&&b%21<14&&Math.abs(e-.5)<.26?G[2]:W[2];
      return W[clamp((h(F(s),ring,4)>.6?2:1)+(wave>1.35?1:0),0,3)];
    }
    if(dry)return slab(x,y,46,30,S,2);
    // Floresta de colunas: lajes grandes e enceradas pela água, com brilho nas juntas.
    return slab(x,y,58,40,W,1);
  }
  // Reflexo das colunas no piso molhado: o fuste de cabeça para baixo, que a água vai desmanchando.
  function reflect(g,q,w,len,seed){
    for(let v=2;v<len;v++){const k=v/len,jog=Math.sin(v*.55+seed)*1.4*k*2;
      for(let u=-w;u<=w;u++){if((u+v)%2&&k>.25||h(u,v,seed)<k*.8)continue;const s=u<-w*.35?WET[4]:u<w*.2?WET[3]:WET[2];g.globalAlpha=.62*(1-k);dot(g,q.x+u+jog,q.y+v+5,s);}}
    g.globalAlpha=1;
  }
  function floor(g,o){
    const wet=y=>y>DRY[0]+24&&y<DRY[1];
    for(const [,x,y]of COLUMNS)if(wet(y))reflect(g,P(o,x,y),9,74,x);
    for(const [,x,y]of STUMPS)reflect(g,P(o,x,y),9,26,x);
    // Lâmina d'água da bacia: véu verde-azulado, rede de luz no fundo e a linha clara na margem.
    const c=P(o,BASIN.x,BASIN.y),rx=BASIN.r*.943,ry=BASIN.r*.471;
    for(let v=-F(ry);v<=ry;v++){const s=rx*Math.sqrt(Math.max(0,1-(v/ry)**2));for(let u=-F(s);u<=s;u++){
      const x=u*1.0,y=v*2,d=Math.hypot(u/rx,v/ry),e=Math.sin(x*.07+Math.sin(y*.05+1)*2.4)+Math.sin(y*.083+Math.sin(x*.045)*2.1),f=Math.abs(e);
      const col=d>.985?'#8fd0c8':d>.95?'#2f7f88':f<.05?'#4fa6aa':f<.13&&(u+v)%2?'#35848c':d>.8?'#1c5866':'#144654';g.globalAlpha=d>.985?.7:f<.13&&d<.95?.5:.5;dot(g,c.x+u,c.y+v,col);}}
    g.globalAlpha=1;
    // Canal da comporta até a bacia.
    for(let x=40;x<BASIN.x-BASIN.r+26;x+=.7)for(let v=-15;v<=15;v+=.7){const y=720+v+Math.sin(x*.05)*3,e=Math.abs(v);if(Math.hypot(x-BASIN.x,y-BASIN.y)<BASIN.r+1)continue;const q=P(o,x,y);dot(g,q.x,q.y,e>13.6?INK:e>10?STONE[(F(x/12)+(v>0?1:0))%4===0?3:5]:e>9?INK:WET[(F(x*.4+Math.sin(v)*4))%9===0?3:1],2);}
    // Limo e conchas nas juntas, só rente às bordas.
    for(let i=0;i<54;i++){const x=i%2?40+h(i,2)*22:520-h(i,2)*22,y=72+h(i,1)*1008,q=P(o,x,y);dot(g,q.x,q.y,KELP[1+i%2],3+i%4,2);dot(g,q.x+1,q.y-1,KELP[2+i%2],2);}
  }
  function dress(g,o,room,flames){
    K.candles(g,P(o,216,104),flames,3,5);K.papers(g,o,330,176,2,4);K.shells(g,o,96,560,5,5);K.shells(g,o,430,900,9,4);
  }

  /* ---------- Vão da comporta ---------- */
  function bay(px,a,b){
    const m=(a+b)/2,cy=54,r0=34;
    for(let u=-r0-9;u<=r0+9;u++)for(let v=8;v<cy+r0+9;v++){
      const y=v-cy,d=Math.hypot(u,y),A=(Math.atan2(y,u)+TAU)%TAU;if(d>r0+8&&!(v<30&&Math.abs(u)<r0-6))continue;let c=null;
      if(d>r0+8)c='#0b1822';
      else if(d>r0+7||Math.abs(d-r0-1)<.7)c=INK;
      else if(d>r0+1){const s=A/TAU*20;c=s-F(s)<.08?INK:STONE[(F(s)%2?4:5)+(y>10?1:0)-(y<-14?1:0)];}
      else if(d>r0-3)c=GOLD[u-y<-6?4:u-y<20?3:1];
      else{ // porta redonda em pétalas de bronze, com raios e rebites
        const s=A/TAU*8,e=Math.abs(s-R(s))*d*TAU/8,seg=F(s);
        c=d<6?GOLD[d<3?4:2]:Math.abs(d-13)<1?INK:Math.abs(d-26)<.8?INK:e<1.2?INK:e<2.4&&d>13?GOLD[y>u?3:1]:Math.hypot(d-20,e-6)<1.6?GOLD[4]:STONE[clamp(2+(seg%2)+(y-u>16?1:y-u<-20?-1:0),1,4)];
        if(y<-18&&Math.abs(u)<16)c=y<-30?'#0a1420':(u+40)%6<2?IRON[1]:'#0a1a26'; // fresta de onde a água escapa
      }
      if(c)px(m+u,v,1,1,c);}
    for(const s of[-1,1])for(let v=14;v<104;v++){const x=m+s*(r0+13);px(x-2,v,5,1,INK);px(x-1,v,3,1,v%6<3?IRON[s<0?4:3]:IRON[2]);if(v%6===0)px(x-1,v,3,1,INK);}
    for(let u=-r0-16;u<=r0+16;u++){px(m+u,104,1,5,INK);px(m+u,105,1,3,GOLD[u%14===0?1:3]);px(m+u,108,1,1,GOLD[4]);}
  }

  /* ---------- Peças com profundidade ---------- */
  // Coluna inteira: base larga molhada, fuste com marcas da maré e o que sobrou da abóbada em cima.
  function column(g,q,p){
    const s=keep('cisterna'+p.x%3+(p.y>400),92,184,g=>{const x=46,y=172,d=(a,b,w,t,c)=>dot(g,x+a,y-b-t+1,c,w,t),lit=(u,w,e=0)=>STONE[clamp((u<-w*.55?5:u<-w*.1?4:u<w*.4?3:2)+e,0,6)];
      for(let v=0;v<16;v++){const w=v<4?17:v<7?15:v<12?13:11;for(let u=-w;u<=w;u++){const z=R(Math.sqrt(Math.max(0,1-(u/w)**2))*w*.36);d(u,v-z,1,1,Math.abs(u)===w||v===0?INK:v===3||v===6||v===11?STONE[1]:lit(u,w,v===4||v===12?1:0));if(v===0)for(let k=0;k<z;k++)d(u,-k,1,1,lit(u,w,-1));}}
      for(let v=15;v<118;v++)for(let u=-10;u<=10;u++){const a=Math.abs(u),z=R(Math.sqrt(1-(u/10.5)**2)*3),row=v%22;let c=a===10?INK:lit(u,10,row===0?-2:row===1?1:0);if(v<44&&h(u,v>>1,p.x)<(44-v)/50)c=u<0?KELP[2]:KELP[1];if(v===44||v===46)c=a===10?INK:STONE[1];d(u,v-z,1,1,c);}
      for(const [v,w]of[[112,12],[116,14],[120,16]])for(let k=0;k<4;k++)for(let u=-w;u<=w;u++){const z=R(Math.sqrt(1-(u/(w+.5))**2)*4);d(u,v+k-z,1,1,Math.abs(u)===w||k===0?INK:v===116?GOLD[u<-5?3:u<3?2:1]:lit(u,w,k===3?1:0));}
      // Ábaco e um resto da abóbada que ruiu: blocos de altura irregular, com hera pendurada.
      for(let u=-19;u<=19;u++){const z=R((19-Math.abs(u))*.34),top=R(8+h(F((u+30)/9),p.x+p.y)*17);for(let v=0;v<top;v++)d(u,124+v-(v<7?z:R(z*.6)),1,1,Math.abs(u)===19||v===top-1&&v>7||(v>7&&((u+30)%9===0||(v+u*0)%9===8))?INK:v===6?STONE[6]:v===top-2?STONE[5]:STONE[clamp((u<-8?5:u<5?4:2)-(v<2?1:0)-(v>7?1:0),0,6)]);}
      for(let i=0;i<4;i++){let u=-16+i*10+(p.x%5);const l=8+h(i,p.x)*22;for(let v=0;v<l;v++){if(h(v,i)>.74)u+=1;d(u,122-v,1,1,KELP[1]);if(v%3===0)d(u+(v%2?1:-1),122-v,2,1,KELP[v%2?3:2]);}}});
    g.drawImage(s,R(q.x)-46,R(q.y)-168);
  }
  function stump(g,q,p){
    const s=keep('toco'+p.x,48,60,g=>{const x=24,y=50,d=(a,b,w,t,c)=>dot(g,x+a,y-b-t+1,c,w,t);
      for(let v=0;v<12;v++){const w=v<5?16:13;for(let u=-w;u<=w;u++){const z=R(Math.sqrt(Math.max(0,1-(u/w)**2))*w*.36);d(u,v-z,1,1,Math.abs(u)===w||v===0?INK:STONE[u<-6?5:u<2?4:3]);if(v===0)for(let k=0;k<z;k++)d(u,-k,1,1,STONE[2]);}}
      for(let u=-10;u<=10;u++){const top=26+R(h(u>>1,p.x)*9+u*.5*(p.x>200?-1:1));for(let v=11;v<top;v++){const z=R(Math.sqrt(1-(u/10.5)**2)*3);d(u,v-z,1,1,Math.abs(u)===10||v===top-1?INK:v>top-4?STONE[6]:u<-4?KELP[v<24?2:3]:u<3?STONE[4]:STONE[2]);}}
      for(let i=0;i<3;i++){const a=-9+i*8;for(let v=0;v<8+i*4;v++)d(a+Math.sin(v*.6),22-v,2,1,KELP[v%3?2:3]);}});
    g.drawImage(s,R(q.x)-24,R(q.y)-47);
  }
  // Poço da moreia: mureta baixa de blocos, boca escura e um brilho que vem de baixo.
  function well(g,q,p,t){
    const rx=R(WELL.r*.943),ry=R(WELL.r*.471),s=keep('poco',96,64,g=>{const x=48,y=34;
      const el=(a,b,dy,f)=>{for(let v=-b;v<=b;v++){const w=R(a*Math.sqrt(Math.max(0,1-(v/b)**2)));for(let u=-w;u<=w;u++){const c=f(u,v,w);if(c)dot(g,x+u,y+dy+v,c);}}};
      const o=rx+8,oy=ry+5;for(let k=8;k>0;k--)el(o,oy,k-3,(u,v)=>v<0?null:k===8?INK:(F((Math.atan2(v,u)/TAU)*34)+F(k/4)*17)%2?STONE[u<-10?4:3]:STONE[u<-10?3:2]);
      el(o,oy,-3,(u,v,w)=>{const d=Math.hypot(u/rx,v/ry),s=(Math.atan2(v/oy,u/o)/TAU+1)*22;if(d<1)return d>.93?INK:null;return Math.abs(u)>=w-.5||s-F(s)<.07?INK:STONE[(v<0?4:5)+(u<-14?1:0)];});
      el(rx-1,ry-1,-3,(u,v)=>v<-ry*.45?STONE[1]:v<-ry*.2&&(u+v)%2?STONE[1]:'#05121c');});
    g.drawImage(s,R(q.x)-48,R(q.y)-34);
    for(let i=0;i<9;i++){const a=i*.7+t*.5,r=.3+.6*h(i);dot(g,q.x+Math.cos(a)*rx*r-2,q.y-1+Math.sin(a)*ry*r*.8,i%3?'#1d5a66':'#5fb4b4',3+i%3);}
    root.AuroraLumen?.glow(g,q.x,q.y-3,30,'#4fc4c0',.16+.05*Math.sin(t*1.7));
  }
  // Manivela da comporta: pedestal e roda de bronze.
  function valve(g,q,p,t){
    const s=keep('manivela',48,64,g=>{const x=24,y=56;for(let v=0;v<22;v++){const w=v<4?13:v>18?11:9;dot(g,x-w-1,y-v,INK,w*2+3);dot(g,x-w,y-v,STONE[v%8===7?2:5],w);dot(g,x,y-v,STONE[v%8===7?1:3],w+1);}dot(g,x-2,24,INK,5,14);dot(g,x-1,24,IRON[3],2,13);
      for(let i=0;i<150;i++){const a=i/150*TAU,u=Math.cos(a)*15,v=Math.sin(a)*13;dot(g,x+u-1,18+v-1,INK,5,5);}for(let i=0;i<6;i++){const a=i/6*TAU;for(let r=0;r<14;r++){dot(g,x+Math.cos(a)*r,18+Math.sin(a)*r*.87,GOLD[1],2);}}
      for(let i=0;i<150;i++){const a=i/150*TAU,u=Math.cos(a)*15,v=Math.sin(a)*13;dot(g,x+u,18+v,GOLD[u+v<-8?4:u+v<8?3:1],3,3);}dot(g,x-3,15,INK,8,8);dot(g,x-2,16,GOLD[3],6,6);dot(g,x-2,16,GOLD[4],3,2);});
    g.drawImage(s,R(q.x)-24,R(q.y)-54);
  }
  Object.assign(Hall.DRAW,{hallCistern:column,hallStump:stump,hallWell:well,hallValve:valve});
  Object.assign(Hall.COVER,{hallCistern:[15,150],hallStump:[13,34],hallValve:[18,48]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  // Água da bacia: rede de luz que se desloca, e ondas em volta de quem pisa nela.
  function floorLive(g,w,o,t,view){
    const c=P(o,BASIN.x,BASIN.y);
    if(seen(c,view,190)){
      const flood=w.battle?w.battle.zoom:0,rx=BASIN.r*.943,ry=BASIN.r*.471;
      if(flood>0){g.globalAlpha=.3*flood;for(let v=-ry;v<=ry;v+=1){const s=rx*Math.sqrt(Math.max(0,1-(v/ry)**2));dot(g,c.x-s,c.y+v,'#0c3040',s*2,1);}g.globalAlpha=1;}
      for(let i=0;i<150;i++){const a=h(i)*TAU,r=Math.sqrt(h(i,2))*(BASIN.r-8),x=BASIN.x+Math.cos(a)*r+Math.sin(t*.5+i)*5,y=BASIN.y+Math.sin(a)*r+Math.cos(t*.4+i*2)*5,k=Math.sin(t*1.3+i*1.9);if(k<.05)continue;
        const q=P(o,x,y),n=3+i%5;g.globalAlpha=.25+.5*k;dot(g,q.x-n,q.y,i%5?'#5fb4b6':'#d8fbf0',n*2,1);dot(g,q.x-n+3,q.y+1,'#2a6c78',n,1);}
      g.globalAlpha=1;
      const stir=[{e:w.hero,go:w.hero.moving},...w.enemies.filter(e=>e.dying<0&&e.type!=='moreia'&&e.type!=='mariposa').map(e=>({e,go:true}))];
      for(const {e,go}of stir)if(Math.hypot(e.x-BASIN.x,e.y-BASIN.y)<BASIN.r-3){const q=P(o,e.x,e.y);for(let i=0;i<3;i++){const k=(t*(go?1.5:.6)+i/3)%1;K2ring(g,q.x,q.y+1,6+k*(go?19:12),k,i);}}
    }
    // Água que corre no canal.
    const m=P(o,76,720);if(seen(m,view,80))for(let i=0;i<20;i++){const k=(t*.6+i/20)%1,x=42+k*88,q=P(o,x,720+(h(i)-.5)*15+Math.sin(x*.05)*3);if(Math.hypot(x-BASIN.x,720-BASIN.y)<BASIN.r-14)continue;dot(g,q.x,q.y,i%3?'#5fb4b4':'#dcfaf0',2+i%4);}
    // Chão molhado entre as colunas: cintilações deitadas que cortam os reflexos.
    for(let i=0;i<60;i++){const x=60+h(i,5)*440,y=292+h(i,6)*280,q=P(o,x,y),k=Math.sin(t*1.1+i*2.3);if(k<.35||!seen(q,view,6))continue;g.globalAlpha=(k-.35)*.6;dot(g,q.x-4,q.y,i%5?'#4f9aa0':'#c8f0e6',5+i%6,1);}
    g.globalAlpha=1;
  }
  function K2ring(g,x,y,r,k,seed){const n=R(r*3);for(let i=0;i<n;i++){if(h(i*3.1+seed)<k*.85)continue;const a=i/n*TAU;dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.44,k<.4?'#d8fbf4':'#6fb8ba');}}
  // Feixe da claraboia: coluna de luz em tramas, com pó e pingos que caem no mesmo lugar.
  function live(g,w,o,view,t){
    for(const [i,[x,y,r]]of SKY.entries()){
      const q=P(o,x,y);if(q.x<-90||q.x>view.w+90||q.y<-20||q.y>view.h+230)continue;
      const rx=r*.94,H=210,lean=.2,a=.06+.012*Math.sin(t*.7+i*2);
      for(let v=0;v<H;v+=2){const k=v/H,s=R(rx*(1-k*.42)),cx=R(q.x+v*lean),yy=R(q.y-v);if(yy<-2||yy>view.h+2)continue;
        g.fillStyle='#c8f4ea';g.globalAlpha=a*(1-k*.75);g.fillRect(cx-s,yy,s*2,1);g.globalAlpha=a*.8*(1-k*.75);const n=R(s*.5);g.fillRect(cx-n,yy+1,n*2,1);}
      g.globalAlpha=.1;for(let v=-R(rx*.5);v<=rx*.5;v++){const s=R(rx*Math.sqrt(1-(v/(rx*.5+.5))**2));if(v%2===0)dot(g,q.x-s,q.y+v,'#dffcf2',s*2,1);}
      for(let j=0;j<14;j++){const k=(h(j,i)+t*.035*(1+h(j,3)))%1,v=(1-k)*H*.9,z=(h(j,5)-.5)*rx*1.5;g.globalAlpha=.25+.45*Math.max(0,Math.sin(t*1.6+j));dot(g,q.x+v*lean+z+Math.sin(t*.8+j)*3,q.y-v,j%4?'#a8e4dc':'#ffffff',j%5?1:2);}
      // Pingo: cai, estoura e abre um anel.
      const d=(t*.42+i*.31)%1,z=(h(F(t*.42+i*.31),i)-.5)*rx;if(d<.55){g.globalAlpha=.8;dot(g,q.x+z,q.y-(1-d/.55)*170,'#dffcf2',1,4);}else{const k=(d-.55)/.45;g.globalAlpha=1-k;K2ring(g,q.x+z,q.y,3+k*13,k,i);}
      g.globalAlpha=1;
    }
  }
  root.AuroraCistern={tone,floor,dress,bay,floorLive,live};
})(window);

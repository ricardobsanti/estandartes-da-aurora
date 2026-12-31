/* Ilhas suspensas (0.42.0): as salas dos Capítulos I e II ganham a mesma profundidade da Floresta.
 * Por baixo de cada sala pende uma quilha de rocha (estratos, estalactites, raízes e gotas) e, ao fundo,
 * ilhotas distantes flutuam no vazio. Tudo desenhado pixel a pixel e guardado em cache por sala. */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,{B}=M;
  const P=(o,x,y,z=0)=>{const p=M.project(x,y,z);return{x:Math.round(p.x+o.x),y:Math.round(p.y+o.y)};};
  const hash=(a,b,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],thr=(x,y)=>(BAYER[(y&3)*4+(x&3)]+.5)/16;
  const TOP=-19; // a base de 19 px já desenhada pela sala termina aqui
  const PAL={
    archive:{s:['#2e4452','#263b49','#1f3240','#182938','#122030'],e:['#223644','#1c2e3c','#172735','#12202d','#0d1825'],
      strata:'#3b5563',crack:'#0f1c29',ink:'#0a121d',lip:'#4d6670',root:'#2a4a4a',drip:'#7fd0da',moss:['#1c3a3c','#2c5650','#467a66'],ivyCool:true,glint:'#9fe6ee'},
    glasshouse:{s:['#3a4a42','#303f39','#27352f','#1e2a27','#16201e'],e:['#2c3a35','#25312c','#1e2925','#18211e','#111917'],
      strata:'#4c5e4e',crack:'#121b19',ink:'#0b1210',lip:'#5f7360',root:'#5b4636',drip:'#a6e3c4',moss:['#22402e','#3a6240','#5c8a50'],ivyCool:false,glint:'#d8fff2'},
  };
  PAL.bosque={s:['#2f4248','#25353e','#1c2a35','#15202b','#0f1822'],e:['#233239','#1b2830','#151f28','#101821','#0b1119'],
    strata:'#40565a',crack:'#0e1620',ink:'#090f18',lip:'#4c6658',root:'#54443c',drip:'#4f7478',moss:['#1b3630','#2f5644','#527a54'],ivyCool:true,glint:'#8fb4b4'};
  PAL.cinza={s:['#403a3e','#322d32','#272329','#1d1a20','#151318'],e:['#322c30','#262226','#1c191e','#151318','#0f0d12'],
    strata:'#544a48',crack:'#120f14',ink:'#0c0a0e',lip:'#6a5e58',root:'#3a2c28',drip:'#5a3a30',moss:['#2a2426','#3e3434','#564844'],ivyCool:false,glint:'#c8643a'};
  PAL.neve={s:['#34466a','#263654','#1b2842','#131e34','#0d1626'],e:['#26344f','#1c2840','#141e33','#0e1728','#0a101d'],
    strata:'#6a86a8',crack:'#0a1120',ink:'#070c18',lip:'#a8c4da',root:'#3a5a7c',drip:'#8fc8e4',moss:['#5a769a','#8aa8c4','#c0d8e8'],ivyCool:true,glint:'#d8f4ff'};
  // Labirinto sem Luz: pedra quase preta, cada sala com o seu fio de cor.
  const lab=(a,b,lip,moss,drip)=>({s:a,e:b,strata:lip,crack:'#04060c',ink:'#03040a',lip,root:'#2c2a34',drip,moss,ivyCool:true,glint:drip});
  PAL.estufa=lab(['#1c2c2c','#152222','#101a1c','#0b1216','#070b10'],['#152422','#101b1c','#0c1417','#080e12','#05080d'],'#3a5a4c',['#184040','#28605a','#48907c'],'#6cc8a4');
  PAL.moinho=lab(['#1e3040','#162432','#101b27','#0b131d','#070c14'],['#172634','#111d29','#0c151f','#080f17','#05090f'],'#4c7688',['#0f282a','#184040','#28605a'],'#7cc4d0');
  PAL.estatuas=lab(['#282444','#1e1b36','#161429','#0f0e1e','#090914'],['#1f1c37','#17152a','#110f20','#0b0a17','#07060f'],'#645e90',['#1a1830','#2c2848','#443e68'],'#a898dc');
  PAL.largo=lab(['#33271f','#261d1a','#1b1516','#120e11','#0a080c'],['#271e1b','#1c1617','#141013','#0d0b0f','#070609'],'#705541',['#332723','#4e3b30','#705541'],'#d8a868');
  PAL.forja=lab(['#33201e','#261817','#1a1113','#110c0f','#09070b'],['#271817','#1b1213','#130d10','#0c080c','#060508'],'#74443a',['#2c1a1a','#4a2a26','#6e3e34'],'#e0703c');
  PAL.galeria=lab(['#2c2238','#20182a','#17111f','#100c17','#09070e'],['#221a2c','#191321','#120e19','#0c0912','#07050b'],'#6c5072',['#2a1a2c','#4a2c40','#6c4658'],'#dcb45c');
  PAL.tear=lab(['#20283f','#181e30','#111623','#0c0f1a','#07090f'],['#181e30','#121724','#0d111b','#090c14','#05070c'],'#56648c',['#1c2238','#303a5c','#4c5a84'],'#a89cd8');
  PAL.relogio=lab(['#26302f','#1c2424','#141a1b','#0e1214','#080a0c'],['#1d2525','#151b1c','#101415','#0b0e10','#060809'],'#525f59',['#2c2018','#4c3822','#78582e'],'#dcc070');
  PAL.quarto=lab(['#2a3346','#1f2736','#161c29','#0f131d','#080b12'],['#202838','#171d2b','#111520','#0b0f17','#06080e'],'#7488a8',['#33291f','#54463a','#7c6a58'],'#d8dcf0');
  PAL.escadaria=lab(['#2c2826','#211e1f','#181617','#100f11','#09080b'],['#221f1f','#191718','#121112','#0c0b0d','#070608'],'#8a8074',['#3a322c','#5e5348','#8a7c6a'],'#f0cc8c');
  PAL.trono=lab(['#2a2240','#1f1930','#161224','#0f0c1a','#080710'],['#201a32','#171326','#110e1c','#0b0914','#06050d'],'#645694',['#221a2a','#382c40','#54445a'],'#b49cec');
  PAL.ponte=lab(['#1d302e','#162523','#101b1b','#0b1315','#070c0f'],['#162523','#101b1b','#0c1416','#080e11','#05090c'],'#5a7c74',['#1c3a36','#2e5a52','#4c8478'],'#8fd8c0');
  const palOf=room=>{if(room?.lab)return PAL[room.lab.lugar];if(room?.neve)return PAL.neve;if(room?.mata)return PAL[room.mata.biome==='cinza'?'cinza':'bosque'];const id=root.auroraDungeon?.world?.floor?.id;return PAL[id==='glasshouse'?'glasshouse':'archive'];};

  /* Perfil da quilha: mais funda perto da quina da frente (o ponto mais baixo da ilha), em saliências largas. */
  const macio=(u,seed)=>{const i=Math.floor(u),f=u-i,s=f*f*(3-2*f);return hash(i,seed)*(1-s)+hash(i+1,seed)*s;};
  // Na sala grande (scale>1) ela desce mais, na proporção da largura.
  function depthBase(u,seed,scale=1){
    const bell=Math.exp(-Math.pow((u-.5)/.23,2)),n=macio(u*13*scale,seed+3),m=macio(u*41*scale,seed+5);
    return Math.round((24+58*bell)*scale*(.72+.5*n)+m*9);
  }
  /* Rocha em facetas: cada bloco tem o seu tom e a sua inclinação, luz na quina de cima e fenda escura embaixo.
   * Devolve de 0 (claro) a 4 (escuro), -1 para a quina iluminada e 5 para a fenda. */
  let blocos=new Map(),dono=null; // os nove blocos vizinhos de cada casa, sorteados uma vez por rocha
  function vizinhos(gx,gy,seed,cx,cy){
    if(dono!==seed){blocos=new Map();dono=seed;}const chave=gx*4096+gy;let l=blocos.get(chave);
    if(!l){l=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const u=gx+i,v=gy+j;l.push([(u+.15+.7*hash(u,v,seed)+(v&1)*.5)*cx,(v+.15+.7*hash(u,v,seed+1))*cy,hash(u,v,seed+2)]);}blocos.set(chave,l);}
    return l;
  }
  function rocha(x,y,seed,f){
    const cx=15,cy=9,gx=Math.floor(x/cx),gy=Math.floor(y/cy);let a=1e9,b=1e9,id=0,px=0,py=0;
    for(const [X,Y,n]of vizinhos(gx,gy,seed,cx,cy)){const d=Math.abs(x-X)*.62+Math.abs(y-Y)*1.1+Math.hypot(x-X,(y-Y)*1.5)*.35;
      if(d<a){b=a;a=d;id=n;px=x-X;py=y-Y;}else if(d<b)b=d;}
    const e=b-a;if(e<.9)return 5;
    if(e<2.4&&py<0&&px<3)return -1;
    const luz=(-px*.045-py*.13)+(id-.5)*1.7,v=f*3.7+.45-luz+(thr(x,y)-.5)*.55;
    return Math.max(0,Math.min(4,Math.floor(v)));
  }
  const keels=new Map();
  function bakeKeel(room,pal){
    const wide=(B.x1-B.x0+B.y1-B.y0)/672,scale=Math.sqrt(wide),f=M.frame(700,600);
    const c=document.createElement('canvas');c.width=f.w;c.height=f.h+Math.ceil(90*(scale-1));const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const o=f.o,seed=(room.gx||0)*31+(room.gy||0)*17+(room.id||'').length;
    const A=P(o,B.x0,B.y1,TOP),C=P(o,B.x1,B.y1,TOP),E=P(o,B.x1,B.y0,TOP);
    const span=(C.x-A.x)+(E.x-C.x),tips=[],depthAt=(u,s)=>depthBase(u,s,scale);
    const dot=(x,y,col,w=1,h=1)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    // 1) Faces de rocha coluna a coluna, com estratos e sombreamento pontilhado para baixo.
    for(let x=A.x;x<=E.x;x++){
      const south=x<=C.x,top=south?A.y+(C.y-A.y)*(x-A.x)/((C.x-A.x)||1):C.y+(E.y-C.y)*(x-C.x)/((E.x-C.x)||1);
      const u=(x-A.x)/span,d=depthAt(u,seed),y0=Math.round(top),col=south?pal.s:pal.e;
      for(let k=0;k<d;k++){
        const f=k/d,q=rocha(x,y0+k-Math.round((south?x-A.x:E.x-x)*.5),seed+(south?0:31),f*.85+(k<3?.25:0));
        dot(x,y0+k,q===5?pal.crack:q<0?(f<.55?pal.strata:col[Math.min(3,1+Math.floor(f*3))]):col[q]);
      }
      // Musgo que escorre da borda e se agarra nas saliências.
      const mu=macio((x-A.x)/11,seed+9),cai=Math.round((mu-.42)*26);
      for(let k=0;k<cai;k++)if(k<cai-4||hash(x,k,seed)>.45)dot(x,y0+k,pal.moss[k<2?2:(hash(x>>1,k>>1,seed+4)>.55?1:0)]);
      dot(x,y0+d,pal.ink);dot(x,y0+d+1,pal.ink);
      if(hash(x,seed,9)<.09&&d>20)tips.push({x,y:y0+d-2,len:6+Math.floor(hash(x,seed,5)*16),south});
      if(x===C.x)for(let k=0;k<d*.8;k++)if(hash(k>>2,seed,14)>.28)dot(x,y0+k,k<d*.4?pal.lip:pal.strata);
    }
    // Borda iluminada logo abaixo da base de pedra.
    for(let x=A.x;x<=E.x;x++){const south=x<=C.x,top=south?A.y+(C.y-A.y)*(x-A.x)/((C.x-A.x)||1):C.y+(E.y-C.y)*(x-C.x)/((E.x-C.x)||1);if(x%3)dot(x,Math.round(top),pal.lip);}
    // 2) Estalactites: pontas que afinam e ficam presas na borda de baixo.
    for(const t of tips){
      for(let k=0;k<t.len;k++){const w=Math.max(1,Math.round((1-k/t.len)*5)),x=t.x-(w>>1),c=t.south?pal.s:pal.e;dot(x-1,t.y+k,pal.ink,w+2,1);dot(x,t.y+k,c[3],w,1);if(w>1)dot(x,t.y+k,c[k<4?2:1],1,1);}
      dot(t.x-1,t.y+t.len,pal.ink);
    }
    // 3) Raízes e heras penduradas, algumas passando da borda de baixo.
    const L=root.AuroraLumen;
    const roots=Math.round(14*wide);
    for(let i=0;i<roots;i++){
      const u=(i+.5)/roots+(hash(i,seed,21)-.5)*.04,x=Math.round(A.x+u*span),south=x<=C.x;
      const top=south?A.y+(C.y-A.y)*(x-A.x)/((C.x-A.x)||1):C.y+(E.y-C.y)*(x-C.x)/((E.x-C.x)||1);
      const len=Math.round(depthAt(u,seed)*(.45+hash(i,seed,23)*.7));
      if(i%3===1){let rx=x;for(let k=0;k<len;k++){if(k%5===0)rx+=Math.sign(Math.sin(k+i));dot(rx,Math.round(top)+2+k,pal.root);if(k%7===3)dot(rx+1,Math.round(top)+2+k,pal.root);}}
      else if(pal===PAL.neve){const w=2+(i%3);for(let k=0;k<len*.7;k++){const q=Math.max(1,Math.round(w*(1-k/(len*.7))));dot(x,Math.round(top)+k,k<3?pal.glint:pal.drip,q,1);if(q>1)dot(x+q-1,Math.round(top)+k,pal.root);}}
      else L.ivy(g,x,Math.round(top)+1,len,i+seed,pal.ivyCool);
    }
    // 4) Fios de água escorrendo das fendas (frios no Arquivo, verdes na Estufa).
    const drips=Math.round(5*wide),gapU=drips===5?.17:.68/Math.max(1,drips-1);
    for(let i=0;i<drips;i++){const u=.15+i*gapU,x=Math.round(A.x+u*span),south=x<=C.x,top=south?A.y+(C.y-A.y)*(x-A.x)/((C.x-A.x)||1):C.y+(E.y-C.y)*(x-C.x)/((E.x-C.x)||1);
      const d=depthAt(u,seed);for(let k=8;k<d;k+=2)if(!room.mata||hash(k>>3,i+3)>.45)dot(x,Math.round(top)+k,k%4?pal.drip:pal.glint);}
    return{canvas:c,origin:o,tips,pal};
  }
  function keel(g,o,room){
    const pal=palOf(room),key=room.id+'|'+(pal===PAL.glasshouse?'g':pal===PAL.bosque?'b':pal===PAL.cinza?'c':pal===PAL.neve?'n':'a');let k=keels.get(key);
    if(!k){k=bakeKeel(room,pal);keels.set(key,k);if(keels.size>40)keels.delete(keels.keys().next().value);}
    g.drawImage(k.canvas,o.x-k.origin.x,o.y-k.origin.y);return k;
  }
  /* Gotas e pedrinhas que se soltam das pontas e caem no vazio. */
  function keelFx(g,o,room,t,reduced){
    if(reduced)return;const k=keel.last;if(!k)return;
    const dx=o.x-k.origin.x,dy=o.y-k.origin.y;
    k.tips.forEach((tip,i)=>{
      if(i%2)return;const period=2.4+(i%5)*.7,age=((t+i*1.37)%period)/period;if(age>.6)return;const f=age/.6;
      g.save();g.globalAlpha=1-f;g.fillStyle=i%4?k.pal.drip:k.pal.glint;g.fillRect(dx+tip.x,dy+tip.y+tip.len+Math.round(f*f*46),1,i%4?2:1);g.restore();
    });
  }
  function drawKeel(g,o,room,t,reduced){keel.last=keel(g,o,room);keelFx(g,o,room,t,reduced);}

  /* Ilhotas distantes: topo isométrico, quilha que afina e uma pequena ruína ou estufa em cima. */
  const islets=new Map();
  function islet(i,kind){
    const key=kind+'|'+i;if(islets.has(key))return islets.get(key);
    const pal=PAL[kind],W=[58,46,52,40][i%4],H=W>>1,cw=W+24,ch=H+64;
    const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');
    const dot=(x,y,col,w=1,h=1)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    const cx=cw>>1,cy=H/2+10;
    // perfil irregular: cinco saliências suaves sobre um bojo assimétrico
    const knots=Array.from({length:7},(_,n)=>.7+hash(n,i,40)*.6),lump=u=>{const f=u*6,n=Math.floor(f),k=f-n,a=knots[n],b=knots[Math.min(6,n+1)];return a+(b-a)*(k*k*(3-2*k));};
    const tipsI=[];
    for(let x=cx-W/2;x<=cx+W/2;x++){
      const u=(x-(cx-W/2))/W,top=cy+H/2-Math.abs(x-cx)/2,skew=Math.pow(Math.sin(Math.pow(u,.85+.3*(i%2))*Math.PI),.7);
      const d=Math.max(3,Math.round((4+24*skew)*lump(u)+(hash(x>>1,i,4)<.2?2:0))),col=x<cx?pal.s:pal.e;
      for(let k=0;k<d;k++){const q=rocha(x*1.35,(Math.round(top)+k)*1.35,i+50+(x<cx?0:9),k/d*.85);dot(x,Math.round(top)+k,q===5?pal.crack:q<0?pal.strata:col[q]);}
      dot(x,Math.round(top)+d,pal.ink);
      if(hash(x,i,6)<.08&&d>8)tipsI.push([x,Math.round(top)+d,3+Math.floor(hash(x,i,7)*7)]);
    }
    for(const [x,y,len] of tipsI)for(let k=0;k<len;k++)dot(x,y+k,k===len-1?pal.ink:pal.s[3]);
    // topo
    const moss=kind==='glasshouse'?['#2f5a43','#4f8a5a','#76a866']:['#2d4b47','#3f6a5a','#5e8a70'];
    for(let y=-H/2;y<=H/2;y++){const ay=Math.abs(y),round=ay<3?3-ay:0,w=Math.round((H/2-ay)*2)-round-(hash(y,i,30)<.3?1:0);if(w<=0)continue;
      for(let x=-w;x<=w;x++){const edge=Math.abs(x)>=w-1||ay>=Math.floor(H/2)-0;const v=hash(x+cx,y+cy,i);
        if(edge&&v<.55){dot(cx+x,Math.round(cy+y),moss[(x+y+i)&1?1:2]);if(y>0&&v<.25)dot(cx+x,Math.round(cy+y)+1,moss[0],1,2);continue;}
        dot(cx+x,Math.round(cy+y),edge?pal.lip:kind==='glasshouse'?(v<.5?'#3f6150':v<.8?'#4d7559':'#628b63'):(v<.5?'#47585b':v<.8?'#536466':'#657577'));}}
    // detalhe no topo
    if(kind==='archive'){
      const px=cx-8+(i%3)*5,py=Math.round(cy)-2;
      for(const [ox,h] of [[0,16-(i%2)*6],[12,12]]){dot(px+ox,py-h,'#7f908f',3,h);dot(px+ox+2,py-h,'#4a5b5e',1,h);dot(px+ox-1,py-h-1,'#9aa9a5',5,1);}
      if(i%2===0){dot(px,py-17,'#8a9a96',15,2);dot(px,py-15,'#3e4f52',15,1);}
    }else{
      const px=cx-9,py=Math.round(cy)-1;
      for(let k=0;k<11;k++){dot(px+k,py-k/2-6|0,'#a8e2d3');dot(px+21-k,py-k/2-6|0,'#a8e2d3');}
      dot(px,py-6,'#6fa79a',1,6);dot(px+21,py-6,'#6fa79a',1,6);dot(px+10,py-12,'#6fa79a',1,12);
      for(let k=0;k<6;k++)dot(px+2+k*3,py-3-(k%2),'#5f9a6a',2,2);
    }
    // heras penduradas
    for(let n=0;n<4;n++){const x=cx-W/3+n*W/5|0,len=10+hash(n,i,8)*22|0;for(let k=0;k<len;k++)dot(x+(k%6<3?0:1),Math.round(cy+H/2-Math.abs(x-cx)/2)+k,n%2?pal.root:'#2f6152');}
    const out={canvas:c,ax:cx,ay:Math.round(cy)};islets.set(key,out);return out;
  }
  const SPOTS=[[.07,.27],[.9,.19],[.06,.8],[.93,.78]];
  function backdrop(g,view,t,room){
    const kind=palOf(room)===PAL.glasshouse?'glasshouse':'archive';
    SPOTS.forEach(([u,v],i)=>{
      const s=islet(i,kind),bob=Math.round(Math.sin(t*.45+i*1.7)*(3+i%2));
      g.save();g.globalAlpha=.6;g.drawImage(s.canvas,Math.round(u*view.w)-s.ax,Math.round(v*view.h)-s.ay+bob);
      // um fio de água caindo da ponta de duas ilhotas
      if(i%2&&t>0)for(let n=0;n<2;n++){const age=(t*.3+n*.5)%1;g.globalAlpha=.5*(1-age);g.fillStyle=PAL[kind].drip;g.fillRect(Math.round(u*view.w)+2+n,Math.round(v*view.h)+s.canvas.height-s.ay-30+bob+Math.round(age*26),1,3);}
      g.restore();
    });
  }
  root.AuroraFloating={keel:drawKeel,backdrop,islet};
})(window);

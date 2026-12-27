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
      strata:'#3b5563',crack:'#0f1c29',ink:'#0a121d',lip:'#4d6670',root:'#2a4a4a',drip:'#7fd0da',ivyCool:true,glint:'#9fe6ee'},
    glasshouse:{s:['#3a4a42','#303f39','#27352f','#1e2a27','#16201e'],e:['#2c3a35','#25312c','#1e2925','#18211e','#111917'],
      strata:'#4c5e4e',crack:'#121b19',ink:'#0b1210',lip:'#5f7360',root:'#5b4636',drip:'#a6e3c4',ivyCool:false,glint:'#d8fff2'},
  };
  const palOf=room=>{const id=root.auroraDungeon?.world?.floor?.id;return PAL[id==='glasshouse'?'glasshouse':'archive'];};

  /* Perfil da quilha: mais funda perto da quina da frente (o ponto mais baixo da ilha). */
  // Profundidade da quilha; na sala grande (scale>1) ela desce mais, na proporção da largura.
  function depthBase(u,seed,scale=1){
    const bell=Math.exp(-Math.pow((u-.5)/.23,2)),jag=Math.floor(hash(Math.floor(u*60),seed,3)*6);
    return Math.round(28*scale)+Math.round(58*bell*scale)+jag;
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
        const f=k/d,band=Math.min(4,Math.floor(f*4.2)),next=Math.min(4,band+1),frac=f*4.2-Math.floor(f*4.2);
        let c2=col[frac>.62&&frac-.62>thr(x,y0+k)*.38?next:band];
        const s=(k+Math.floor(hash(Math.floor(x/9),seed)*3))%11;
        if(s===0&&k>2&&k<d-3)c2=pal.strata;
        dot(x,y0+k,c2);
      }
      dot(x,y0+d,pal.ink);dot(x,y0+d+1,pal.ink);
      if(hash(x,seed,9)<.07&&d>20)tips.push({x,y:y0+d,len:6+Math.floor(hash(x,seed,5)*14),south});
      if(x===C.x)for(let k=0;k<d;k++)dot(x,y0+k,k%3?pal.lip:col[1]);
      if(hash(Math.floor(x/7),seed,11)<.2&&x%7===3){const h=6+Math.floor(hash(x,seed,13)*Math.max(4,d-16));for(let k=3;k<h;k++)dot(x+(k%5===0?1:0),y0+k,pal.crack);}
    }
    // Borda iluminada logo abaixo da base de pedra.
    for(let x=A.x;x<=E.x;x++){const south=x<=C.x,top=south?A.y+(C.y-A.y)*(x-A.x)/((C.x-A.x)||1):C.y+(E.y-C.y)*(x-C.x)/((E.x-C.x)||1);if(x%3)dot(x,Math.round(top),pal.lip);}
    // 2) Estalactites: pontas que afinam e ficam presas na borda de baixo.
    for(const t of tips){
      for(let k=0;k<t.len;k++){const w=Math.max(1,Math.round((1-k/t.len)*3));dot(t.x-(w>>1),t.y+k,k<t.len-1?(t.south?pal.s[3]:pal.e[3]):pal.ink,w,1);}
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
      else L.ivy(g,x,Math.round(top)+1,len,i+seed,pal.ivyCool);
    }
    // 4) Fios de água escorrendo das fendas (frios no Arquivo, verdes na Estufa).
    const drips=Math.round(5*wide),gapU=drips===5?.17:.68/Math.max(1,drips-1);
    for(let i=0;i<drips;i++){const u=.15+i*gapU,x=Math.round(A.x+u*span),south=x<=C.x,top=south?A.y+(C.y-A.y)*(x-A.x)/((C.x-A.x)||1):C.y+(E.y-C.y)*(x-C.x)/((E.x-C.x)||1);
      const d=depthAt(u,seed);for(let k=8;k<d;k+=2)dot(x,Math.round(top)+k,k%4?pal.drip:pal.glint);}
    return{canvas:c,origin:o,tips,pal};
  }
  function keel(g,o,room){
    const pal=palOf(room),key=room.id+'|'+(pal===PAL.glasshouse?'g':'a');let k=keels.get(key);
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
      for(let k=0;k<d;k++){const f=k/d,b=Math.min(4,Math.floor(f*4.2+(thr(x,k)-.5)*.6));const st=(k+Math.floor(lump(u)*7))%7===0&&k>1&&k<d-2&&hash(Math.floor(x/5),k,i)<.5;dot(x,Math.round(top)+k,st?pal.strata:col[Math.max(0,b)]);}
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

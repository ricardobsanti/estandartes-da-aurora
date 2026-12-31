/* Pátio curado (depois do filme final): quatro ilhotas vieram atracar em volta do Pátio, uma para cada guardião que voltou a si.
 * Vigia, Regente e Cervo descansam nas deles; na quarta, a Guardiã e o pai dividem a vela da janela. Só cenário: não muda nada no jogo. */
(function(root){
  'use strict';
  const L=root.AuroraLumen,A=()=>root.AuroraBossAtlas,R=Math.round,F=Math.floor,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),h=(a,b=0,c=0)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-F(s);};
  const base=document.currentScript.src,ORVEN={src:'assets/orven.png',w:120,h:127,cols:14,ax:64,ay:123,clips:{}},sheets={};
  const ramp=s=>s.split(' ').map(c=>'#'+c),GRAMA=ramp('16302c 21463a 32604a 4a7e58 74a46a a8cc84'),PEDRA=ramp('0f1826 1a2838 283a4c 3a5062 567080 7c98a0'),NEVE=ramp('2c405a 48627e 7092a8 a0bcc8 cfe0e4 f4f8f4'),MUSGO=ramp('1c2c20 2c4428 466230 688244 94a85c c4cc84'),FLOR=['#e88ab0','#f4c0d4','#d8648c','#fff0d8'];
  // onde atraca (pés de quem mora nela, no quadro de 600×365), largura, tinta do chão, luz e balanço
  const ILHAS=[
    {id:'vigia',x:558,y:168,w:112,topo:PEDRA,luz:'#7fe0d0',fase:0,vira:true},
    {id:'regente',x:546,y:346,w:126,topo:GRAMA,luz:'#f0a8c8',fase:1.9,vira:true,flores:26},
    {id:'cerval',x:70,y:352,w:122,topo:MUSGO,luz:'#a8dc90',fase:3.4,flores:9},
    {id:'casa',x:46,y:196,w:124,topo:NEVE,luz:'#ffc878',fase:5},
  ];
  function folha(id){
    if(sheets[id])return sheets[id];const a=id==='orven'?ORVEN:A()?.[id];if(!a)return null;const s=sheets[id]={a,img:new Image()};s.img.src=new URL('../isometrico/'+a.src+'?v=0.65.0',base).href;return s;
  }
  function ator(g,id,n,x,y,vira){const s=folha(id);if(!s?.img.naturalWidth)return;const a=s.a;g.save();g.translate(R(x),R(y));if(vira)g.scale(-1,1);g.drawImage(s.img,n%a.cols*a.w,F(n/a.cols)*a.h,a.w,a.h,-a.ax,-a.ay,a.w,a.h);g.restore();}
  function rocha(I){ // tampo em losango suave, borda de terra e a pedra que pende, mais funda no meio
    if(I.arte)return I.arte;const c=document.createElement('canvas'),m=R(I.w/2)+8,cy=34;c.width=m*2;c.height=130;const g=c.getContext('2d'),px=(x,y,cor,w=1,z=1)=>{g.fillStyle=cor;g.fillRect(R(x),R(y),w,z);},rx=I.w/2,ry=rx*.42,T=I.topo;
    for(let u=-rx;u<=rx;u++){const e=Math.abs(u)/rx,borda=Math.sqrt(1-e*e)*ry*(.94+.1*h(F(u/5),I.w)),fundo=borda+7+Math.pow(1-e,.7)*58*(.75+.4*h(F(u/7),3,I.w))*(1-.25*Math.abs(u%7-3)/3);
      for(let v=borda;v<fundo;v++){const k=(v-borda)/(fundo-borda),i=F((u+F(v/8)%2*6+200)/13),j=F(v/8);px(m+u,cy+v,v-borda<3?T[1]:PEDRA[clamp(F(3.1-u/rx*1.1+h(i,j,I.w)*1.5-k*2.7+(v%8<1?-.9:0)),0,4)]);}
      for(let v=-borda;v<=borda;v++){const n=h(F((u+v)/3),F((u-v*2)/5),I.w),z=2.5+n*1.5-(u/rx)*.5-(v/ry)*.35+(Math.abs(v)>borda-2?-.9:0);px(m+u,cy+v,T[clamp(F(z),0,5)]);}
      if(h(u,9,I.w)>.8)for(let q=0,n=4+h(u,2)*13;q<n;q++)px(m+u+Math.sin(q*.5+u),cy+borda+q,T===NEVE?NEVE[4-(q>4)]:GRAMA[1+q%3]);}
    for(let i=0;i<(I.flores||0);i++){const a=h(i,1,I.w)*TAU,r=.5+h(i,2)*.42,x=m+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r,cor=I.id==='cerval'?'#f4f0d8':FLOR[i%4];px(x,y-3,GRAMA[3],1,4);for(const [p,q]of[[-1,0],[1,0],[0,1],[0,-1]])px(x+p,y-4+q,cor);px(x,y-4,'#ffe08a');}
    if(I.id==='vigia')for(const [x,y,z]of[[-40,2,13],[38,-6,20],[-28,-13,9]]){for(let v=0;v<z;v++)for(let u=-4;u<=4;u++)px(m+x+u,cy+y-v,Math.abs(u)===4?PEDRA[1]:PEDRA[clamp(F(4.2-u*.3-(v%6<1?1.4:0)),1,5)]);px(m+x-5,cy+y-z,PEDRA[5],11,2);for(let i=0;i<5;i++)px(m+x-4+i*2,cy+y-z-1-h(i,x)*2,GRAMA[3],2,2);}
    if(I.id==='casa'){ // o banco de pedra e a cerca da casa, debaixo da neve
      for(const x of[-54,-45,52,60]){px(m+x,cy-13+Math.abs(x)*.1,'#4a3228',3,14);px(m+x,cy-13+Math.abs(x)*.1,'#7c5638',1,14);px(m+x-1,cy-15+Math.abs(x)*.1,NEVE[5],5,3);}px(m-54,cy-3,'#5c4030',12,2);px(m+52,cy-3,'#5c4030',11,2);}
    return I.arte={c,m,cy};
  }
  function vela(g,x,y,t,parado){ // a vela da janela: um dia cada um, eles cuidam de não deixar apagar
    const f=parado?0:Math.sin(t*9)*.6+Math.sin(t*5.3)*.4;L.glow(g,x,y-15,46,'#ffb860',.34+f*.03);L.glow(g,x,y-14,17,'#ffe0a0',.5);g.fillStyle='#6a4a34';g.fillRect(x-6,y-1,13,3);g.fillStyle='#8c6444';g.fillRect(x-6,y-1,13,1);g.fillStyle='#d8c8a4';g.fillRect(x-2,y-10,5,9);g.fillStyle='#fff4d4';g.fillRect(x-2,y-10,2,9);
    const d=R(f*.7);g.fillStyle='#ff9838';g.fillRect(x-1,y-15,3,4);g.fillStyle='#ffd870';g.fillRect(x-1+(d>0?1:0),y-17,2,5);g.fillStyle='#fffbe0';g.fillRect(x,y-14,1,3);g.fillStyle='#ffd870';g.fillRect(x+d,y-19,1,2);
  }
  function draw(g,t,parado){
    for(const I of ILHAS){
      const z=parado?0:Math.sin(t*.55+I.fase)*2.6,{c,m,cy}=rocha(I),x=I.x,y=R(I.y+z);L.glow(g,x,y-34,74,I.luz,.16);g.drawImage(c,R(x-m),y-cy);
      const passo=(id,k,v=6.4)=>{const [a,n]=A()[id].clips[k];return a+(parado?0:F(t*v+I.fase*3)%n);},sombra=(a,b,w)=>{g.fillStyle='#08121c8c';g.beginPath();g.ellipse(a,b,w,w*.36,0,0,TAU);g.fill();};
      if(I.id==='casa'){
sombra(x-27,y,17);ator(g,'guardia',passo('guardia','idle1',5),x-28,y-1,true);sombra(x+32,y+6,17);ator(g,'orven',330-(parado?0:R(1.5+1.5*Math.sin(t*1.5))),x+30,y+8,false);vela(g,x+1,y+11,t,parado);
        if(!parado)for(let i=0;i<9;i++){const k=(t*.09*(1+h(i,1))+h(i,2))%1;g.globalAlpha=Math.sin(k*Math.PI)*.8;g.fillStyle='#e8f4f8';g.fillRect(R(x-66+h(i,3)*132+Math.sin(t+i)*5),R(y-92+k*96),1+i%2,1+i%2);}g.globalAlpha=1;
      }else{sombra(x,y+1,I.id==='cerval'?30:26);ator(g,I.id,passo(I.id,'idle1'),x,y+2,I.vira);
        if(!parado&&I.id==='regente')for(let i=0;i<8;i++){const k=(t*.07*(1+h(i,4))+h(i,5))%1;g.globalAlpha=Math.sin(k*Math.PI);g.fillStyle=FLOR[i%4];g.fillRect(R(x-50+h(i,6)*70-k*34+Math.sin(t*1.3+i)*6),R(y-84+k*90),2,1);}
        if(!parado&&I.id==='cerval')for(let i=0;i<12;i++){const k=(t*(.8+h(i,7)*.4)+h(i,8))%1;g.globalAlpha=.42*(1-k*.5);g.fillStyle='#a8dce8';g.fillRect(R(x-58+h(i,9)*116-k*7),R(y-108+k*110),1,5);}g.globalAlpha=1;}
    }
  }
  const pronto=()=>{for(const id of['vigia','regente','cerval','guardia','orven'])folha(id);};
  root.KalandraHealed={draw,pronto,ILHAS};
})(window);

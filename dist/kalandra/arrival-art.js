/* A Aurora de moletom e a Iara no Pátio. Os quadros vêm de tools/hero-frames/patio.py (assets/patio.png), com a sola
 * no mesmo ponto das folhas da Aurora de manto; aqui só escolhemos o quadro, a voz e a magia do cristal. */
(function (root) {
  'use strict';
  const jade=['#17313c','#245269','#357a87','#58a2a0','#8bcac0'];
  const glow='#b5f3db';
  const ATLAS=root.KalandraPatioAtlas,sheet=new Image();sheet.src=new URL('assets/patio.png?v=0.64.0',document.currentScript.src).href;

  function dot(g,c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function pixels(g,c,points){for(const [x,y] of points)dot(g,c,x,y);}
  function fill(g,color,points){
    const ys=points.map(p=>p[1]),lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys));
    g.fillStyle=color;
    for(let row=lo;row<hi;row++){
      const cuts=[],y=row+.5;
      for(let i=0;i<points.length;i++){
        const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
        if((b<=y&&y<d)||(d<=y&&y<b))cuts.push(a+(c-a)*(y-b)/(d-b));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2){
        const x=Math.round(cuts[i]),end=Math.round(cuts[i+1]);
        g.fillRect(x,row,end-x,1);
      }
    }
  }
  function line(g,c,points){
    for(let i=1;i<points.length;i++){
      const [ax,ay]=points[i-1],[bx,by]=points[i],n=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
      for(let j=0;j<=n;j++)dot(g,c,ax+(bx-ax)*j/n,ay+(by-ay)*j/n);
    }
  }
  function blit(g,clip,i,x,y,flip){
    if(!sheet.naturalWidth)return;
    const [from,count]=ATLAS.clips[clip],n=from+((Math.floor(i)%count)+count)%count,s=ATLAS.size;
    g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
    g.drawImage(sheet,n%ATLAS.cols*s,Math.floor(n/ATLAS.cols)*s,s,s,-ATLAS.ax,-ATLAS.ay,s,s);g.restore();
  }
  function teen(g,x,y,face,time,walk,pose,reduced){
    const side={down:'f',up:'c',left:'l',right:'l'}[face]||'f',flip=face==='left',i=reduced?0:time*7;
    if(walk!==null)return blit(g,'andaJ'+side,walk/4,x,y,flip);
    if(pose==='land')return blit(g,'jovemA'+side,0,x,y,flip);
    if(pose==='gift')return blit(g,'jovemR'+side,reduced?0:time*5,x,y,flip);
    blit(g,(!reduced&&(time+1.16)%4.1>3.95?'jovemP':'jovem')+side,i,x,y,flip);
  }
  // Cristal do cajado (ou broche do manto), a partir dos pés.
  const HEART={idle:[12,-21],talk:[13,-23],guide:[17,-26],gift:[7,-12]};
  function iaraClip(time,pose,reduced){
    const base=pose==='gift'?'dom':pose==='guide'?'guia':pose==='idle'?'iara':'fala';
    if(reduced)return[base,0];
    if((time+2.1)%4.3>4.14)return[base+'P',time*7];
    return[pose!=='idle'&&Math.floor(time*6)%4>1?base+'B':base,time*7];
  }
  function spellThread(g,x,y,t,scale,pose,reduced){
    const gift=pose==='gift';
    const dash=reduced?0:Math.floor(t*12);
    const count=gift?24:16;
    g.save();
    for(let i=0;i<count;i++){
      const k=(dash+i)%count/count, a=k*2*Math.PI;
      const xx=x+scale*(Math.sin(a)*(gift?13:9)+Math.cos(a*2)*2);
      const yy=y+scale*((gift?5:8)*Math.cos(a)-Math.sin(a*2)*2);
      g.globalAlpha=(.24+.64*k)*(reduced?.64:1);
      dot(g,i%5===0?'#fff1b2':jade[i%3+2],xx,yy,i%4===0?2:1);
    }
    g.restore();
  }
  function mentor(g,x,y,time,pose,flip,reduced){
    g.fillStyle='#0915259e';g.beginPath();g.ellipse(x,y,13,4,0,0,Math.PI*2);g.fill();
    const gift=pose==='gift',[u,v]=HEART[pose]||HEART.talk,[clip,i]=iaraClip(time,pose,reduced),side=flip?-1:1;
    root.AuroraLumen.glow(g,x+u*side,y+v,16,gift?'#ffe0a1':glow,.24);
    blit(g,clip,i,x,y,flip);
    if(gift||pose==='idle')spellThread(g,x+u*side,y+v,time,1,pose,reduced);
  }
  /* Retrato ilustrado (0.41.2): o rosto da Iara do painel do Capítulo I, com as mesmas pálpebras desenhadas
   * (os dois olhos juntos) e a mesma boca do filme. Folha: colunas = pálpebra, linhas = abertura da boca. */
  const ILL={W:168,H:172,L:[0,.2,.45,.75,.85,1],img:null,ok:false};
  const PISCA=[.45,.85,1,1,.75,.45,.2];
  try{
    const base=(document.currentScript?.src||location.href).replace(/[^/]*$/,'');
    ILL.img=new Image();ILL.img.onload=()=>{ILL.ok=ILL.img.naturalWidth===ILL.W*6;};ILL.img.src=base+'assets/retrato-iara.png?v=0.41.2';
  }catch{}
  const rnd=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  // piscadas em intervalos vivos (2,6 a 5 s), às vezes dupla; 24 quadros/s como no filme
  function lidAt(t){
    let s=.9,i=0,prev=-9;
    while(s<=t&&i<400){prev=s;s+=rnd(i)<.18?.42:2.6+2.4*rnd(i+50);i++;}
    const f=Math.floor((t-prev)*24);return f>=0&&f<PISCA.length?PISCA[f]:0;
  }
  // fala: sílabas de ~0,12 s com aberturas variadas e pequenas pausas; depois, boca em repouso
  function mouthAt(t,talk){
    if(t>=talk)return 0;const n=Math.floor(t/.12);if(rnd(n+900)<.16)return 0;
    return [1,2,3,2,1,3,2,1][Math.floor(rnd(n+700)*8)];
  }
  function illustrated(canvas,time,talk,reduced){
    if(canvas.width!==ILL.W||canvas.height!==ILL.H){canvas.width=ILL.W;canvas.height=ILL.H;}
    canvas.classList.add('is-illustrated');
    const g=canvas.getContext('2d'),L=reduced?0:lidAt(time),m=reduced?0:mouthAt(time,talk);
    let col=0;for(let i=1;i<ILL.L.length;i++)if(Math.abs(ILL.L[i]-L)<Math.abs(ILL.L[col]-L))col=i;
    g.imageSmoothingEnabled=false;g.drawImage(ILL.img,col*ILL.W,m*ILL.H,ILL.W,ILL.H,0,0,ILL.W,ILL.H);
  }
  function portrait(canvas,time,pose,reduced,opts={}){
    if(ILL.ok){illustrated(canvas,time,pose==='idle'?0:(opts.talk??3.2),reduced);return;}
    if(canvas.width!==68||canvas.height!==70){canvas.width=68;canvas.height=70;}
    canvas.classList.remove('is-illustrated');
    const g=canvas.getContext('2d'), w=canvas.width,h=canvas.height, gift=pose==='gift';
    g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);
    g.fillStyle='#213042';g.fillRect(0,0,w,h);
    fill(g,'#2b4850',[[2,h],[2,23],[12,11],[22,4],[w-17,4],[w-8,22],[w-8,h]]);
    fill(g,'#37595a',[[9,h],[9,20],[19,10],[w-22,8],[w-15,19],[w-15,h]]);
    line(g,'#507773',[[7,h-10],[7,24],[10,16],[17,10],[23,8],[w-21,8],[w-13,16],[w-10,25],[w-10,h-9]]);
    for(let i=0;i<22;i++){
      const px=3+(i*27)%(w-6),py=4+(i*19)%(h-8);
      dot(g,i%4===0?'#6a8c75':'#486d66',px,py);
    }
    if(sheet.naturalWidth){
      const [clip,i]=iaraClip(time,pose,reduced),[from,count]=ATLAS.clips[clip],n=from+Math.floor(i)%count,s=ATLAS.size;
      g.drawImage(sheet,n%ATLAS.cols*s+ATLAS.ax-16,Math.floor(n/ATLAS.cols)*s+ATLAS.ay-(gift?39:41),36,gift?42:34,-2,gift?0:1,w+4,gift?h+3:h+12);
    }
    if(gift)spellThread(g,w*.69,h*.78,time,1.2,pose,reduced);
    else{
      const k=reduced?0:Math.floor(time*6)%8;
      pixels(g,'#93bd9e',[[8+k,20-k],[w-11-k,23+k],[6,39-k]]);
    }
  }
  root.KalandraArrivalArt={teen,mentor,portrait};
})(window);

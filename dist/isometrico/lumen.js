/* Shared pixel motifs for the archive and the five crypts. Coordinates are native pixels. */
(function(root){
  'use strict';
  const ink='#101626',gold='#dfaa55',light='#ffdf88',tau=Math.PI*2;
  function dot(g,x,y,c,w=1,h=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
  function line(g,x,y,u,v,c){
    const n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;
    for(let i=0;i<=n;i++)dot(g,x+(u-x)*i/n,y+(v-y)*i/n,c);
  }
  /* Luz em pixel art (0.41.4): em vez de degradê liso, faixas de alfa com pontilhado Bayer 4x4,
   * desenhadas uma vez por cor/raio e reaproveitadas. stops=[[distância 0..1, alfa], ...]. */
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],discs=new Map();
  const rgbOf=c=>Array.isArray(c)?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  function disc(color,rx,ry,stops,levels=4){
    rx=Math.max(1,Math.round(rx));ry=Math.max(1,Math.round(ry));
    const rgb=rgbOf(color),key=rgb+'|'+rx+'|'+ry+'|'+stops+'|'+levels;let d=discs.get(key);if(d)return d;
    const w=rx*2+1,h=ry*2+1,c=document.createElement('canvas');c.width=w;c.height=h;
    const cx=c.getContext('2d'),im=cx.createImageData(w,h),px=im.data,top=Math.max(...stops.map(s=>s[1]));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=(x-rx)/rx,v=(y-ry)/ry,t=Math.sqrt(u*u+v*v);if(t>=1)continue;
      let a=0;for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){const [t0,a0]=stops[i-1],[t1,a1]=stops[i];a=a0+(a1-a0)*(t-t0)/((t1-t0)||1);break;}
      const q=a/top*levels,b=Math.floor(q),f=Math.min(1,Math.max(0,(q-b-.5)*2.6+.5)),lv=Math.min(levels,b+(f>(BAYER[(y&3)*4+(x&3)]+.5)/16?1:0));
      if(!lv)continue;const k=(y*w+x)*4;px[k]=rgb[0];px[k+1]=rgb[1];px[k+2]=rgb[2];px[k+3]=Math.round(lv/levels*top*255);
    }
    cx.putImageData(im,0,0);d={canvas:c,rx,ry};
    if(discs.size>600)discs.delete(discs.keys().next().value);discs.set(key,d);return d;
  }
  function drawDisc(g,x,y,d){g.drawImage(d.canvas,Math.round(x)-d.rx,Math.round(y)-d.ry);}
  const LINEAR=[[0,1],[1,0]];
  function glow(g,x,y,r,c,opacity=1,ratio=1){
    g.save();g.globalCompositeOperation='screen';g.globalAlpha*=opacity;
    drawDisc(g,x,y,disc(c,r,r*ratio,LINEAR));g.restore();
  }
  function loop(g,x,y,r,ratio,c,start=0,end=tau){
    const n=Math.ceil(r*(end-start)*1.5);
    for(let i=0;i<=n;i++){const a=start+(end-start)*i/n;dot(g,x+r*Math.cos(a),y+r*ratio*Math.sin(a),c);}
  }
  function glint(g,x,y,c){dot(g,x-1,y,c,3);dot(g,x,y-2,c,1,5);dot(g,x,y,'#fffae0');}
  function sealRaw(g,x,y,r,ratio,accent,metal,points=8){
    // Inlaid compass rose. Interrupted arcs give the edge a worn, tessellated finish.
    g.save();g.globalAlpha=.67;
    for(const [dr,c]of [[3,ink],[2,metal],[-2,ink],[-3,accent],[-9,metal]]){
      for(let i=0;i<16;i++)loop(g,x,y,r+dr,ratio,c,i*tau/16+.022,(i+1)*tau/16-.02);
    }
    const pt=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d*ratio];
    for(let i=0;i<64;i++){const a=tau*i/64;line(g,...pt(a,r-1),...pt(a,r+(i%4?0:3)),i%4?metal:accent);}
    for(let i=0;i<points;i++){
      const a=i*tau/points,tip=pt(a,r-(i%2?14:5)),base=pt(a,5);
      for(const side of [-1,1]){
        const b=pt(a+side*Math.PI/points,Math.max(7,r*.32));
        g.beginPath();g.moveTo(...tip);g.lineTo(...b);g.lineTo(...base);g.closePath();g.fillStyle=side===1?'#1c3c4a':metal;g.fill();
        line(g,...tip,...b,ink);line(g,...base,...b,ink);
      }
    }
    loop(g,x,y,6,ratio,ink);loop(g,x,y,4,ratio,accent);g.restore();
  }
  function ivyRaw(g,x,y,len,seed,cool=false){
    const pal=cool?['#102f38','#165052','#347e6c','#68af88']:['#162939','#22473f','#397052','#82a858'];
    let u=x;
    for(let i=0;i<len;i++){
      if((i+seed)%4===0)u+=Math.sign(Math.sin(i*.33+seed));
      dot(g,u,y+i,pal[0]);if((i+seed)%3)continue;
      const d=(i+seed)%2?1:-1,w=1+Math.floor(2.6*(.5+.5*Math.sin(i*43+seed)));
      dot(g,u+(d>0?1:-w),y+i,pal[1],w,3);dot(g,u+d*w,y+i+2,pal[1],1,2);
      dot(g,u+(d>0?1:-w),y+i,pal[2],w,2);dot(g,u+d*w,y+i,pal[3]);
    }
  }
  function gardenRaw(g,x,y,seed,size=1){
    const rand=root.AuroraDungeon.rng(5427+seed*73);
    for(let i=0;i<30*size;i++){
      const u=x+(rand()-.5)*28*size,v=y+(rand()-.5)*7,l=2+rand()*6,dx=(rand()-.5)*10;
      line(g,u,v,u+dx,v-l,'#15343b');line(g,u+1,v-1,u+dx+1,v-l,'#256153');
      dot(g,u+dx,v-l,i%3?'#4e9867':'#92b964',2);if(i%11===0){dot(g,u+dx,v-l-1,'#ffca70');dot(g,u+dx-1,v-l,'#c98059');}
    }
  }
  function bannerRaw(g,x,y,slope,h=38,tone=0){
    const colors=[['#411f3d','#712742','#a73b52','#cf5b59'],['#103143','#135060','#19727b','#309d9c'],['#281e44','#443368','#64558d','#8876ac']][tone];
    for(let u=-10;u<=10;u++){
      const v=y+Math.round(u*slope),len=h-Math.floor(Math.abs(u)*.58)-(u===7||u===-4?4:0);
      dot(g,x+u+2,v+2,'#101724aa',1,len);
      dot(g,x+u,v,colors[Math.abs(u)>8?0:Math.sin(u*.78)>0?2:1],1,len);
      if(Math.abs(u)===8)dot(g,x+u,v+1,gold,1,len-4);
      if(u===3||u===-6)dot(g,x+u,v+2,colors[3],1,len-7);
      dot(g,x+u,v+len-3,gold);
      const mid=v+Math.round(h*.4);
      if(Math.abs(u)<=6){
        const span=Math.round(7-Math.abs(u)*1.15);
        dot(g,x+u,mid-span,gold);dot(g,x+u,mid+span,gold);
        if(Math.abs(u)<=3)dot(g,x+u,mid-(3-Math.abs(u)),light,1,7-2*Math.abs(u));
      }
    }
    for(const i of [-1,0,1])line(g,x-13,y-13*slope+i,x+13,y+13*slope+i,[ink,gold,'#6e412e'][i+1]);
    for(const d of [-1,1])dot(g,x+13*d-1,y+13*d*slope-1,light,2,2);
  }
  function ember(g,x,y,t){
    const f=Math.floor(t*9+x)%8;
    glow(g,x,y-5,29,'#ff7925',.4);
    for(let n=0;n<3;n++)for(let i=0;i<12;i++){
      const l=8+Math.sin(f*1.7+n)*2+(n===1?4:0);if(i>l)continue;
      const u=x+(n-1)*3+Math.sin(i*.45+f+n)*i*.16,w=Math.ceil((1-i/l)*2.3);
      dot(g,u-w,y-i,'#f36a26',1+w*2);if(i<l*.76)dot(g,u-w+1,y-i,'#ffbc39',Math.max(1,2*w-1));
    }
    dot(g,x-2,y-3,'#fff9ba',5,4);dot(g,x,y-6,'#ffef89',2,4);
  }
  function urnRaw(g,x,y,small){
    const h=small?12:17;
    for(let i=0;i<h;i++){
      const k=i/h,r=Math.round((small?5:7)*(.56+.45*Math.sin(k*Math.PI))),u=x-r,v=y-i;
      dot(g,u-1,v,ink,2*r+2);dot(g,u,v,'#763b3b',2*r);dot(g,u+1,v,'#b45b40',r+1);dot(g,u+2,v,'#dc8050',2);
      if(i===3||i===h-5){dot(g,u,v,'#814834',2*r);dot(g,u+1,v,'#e7ab5c',r+2);}
    }
    const r=small?4:5;dot(g,x-r-1,y-h-1,ink,2*r+2,4);dot(g,x-r,y-h,'#d58750',2*r,2);dot(g,x-r+1,y-h,'#392235',2*r-2);dot(g,x-r+1,y-h+1,'#ffc477',3);
  }
  function brazier(g,x,y,t){
    for(const [z,w,h,c]of [[0,10,3,ink],[2,9,3,'#465469'],[5,7,2,'#a78655'],[7,5,14,'#253246'],[20,7,3,'#865137'],[22,9,3,'#bb753b'],[25,11,2,ink]]){
      dot(g,x-w,y-z-h,c,w*2,h);dot(g,x-w+1,y-z-h,'#b2ac82',w*2-3);dot(g,x-w+2,y-z-h,'#ffe4a34d',2,h);
    }
    dot(g,x-1,y-18,gold,2,8);dot(g,x-2,y-15,light,4,2);
    ember(g,x,y-27,t);
    for(const i of [-9,-5,5,9]){dot(g,x+i-1,y-31,ink,2,6);dot(g,x+i,y-32,gold,1,4);}
  }
  function poolRaw(g,x,y,rx,ry,seed){
    for(let j=-ry;j<=ry;j++){
      const r=Math.sqrt(1-(j/ry)**2)*rx,lo=Math.round(x-r*(1+.13*Math.sin(j*.74+seed))),w=Math.max(1,Math.round(2*r+Math.sin(j*2)*1.3));
      dot(g,lo-1,y+j,'#122d3c',w+2);dot(g,lo,y+j,j>0?'#285968':'#204858',w);
      if(j%3===0)dot(g,lo+1,y+j,'#548783',Math.ceil(w*.26));
      if(j===1||j===-2)dot(g,x+(j===1?-3:1),y+j,'#71b4b0',Math.ceil(rx*.48));
    }
  }
  /* Motivos estáticos (selo, trepadeira, canteiro, estandarte, urna, poça) dependem só dos parâmetros:
   * são pintados uma vez numa imagem e depois só copiados. Mesmo pixel no mesmo lugar (a fração da
   * posição entra na chave), sem milhares de fillRect por quadro, que ocupavam a GPU. */
  const memo=new Map();let scratch=null,sq=null,painting=false;
  function baked(g,key,x,y,R,paint,ownAlpha){
    // dentro de outra peça sendo pintada, desenha direto (a tela de rascunho é uma só)
    if(typeof document==='undefined'||!g.drawImage||root.AURORA_SEM_CACHE||painting){paint(g,x,y);return;}
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,k=key+'|'+fx.toFixed(3)+'|'+fy.toFixed(3);
    let m=memo.get(k);
    if(!m){
      const S=Math.ceil(R)*2+8,c0=S>>1;
      if(!scratch||scratch.width<S){scratch=document.createElement('canvas');scratch.width=scratch.height=Math.max(S,256);sq=scratch.getContext('2d',{willReadFrequently:true});}
      sq.setTransform(1,0,0,1,0,0);sq.globalAlpha=1;sq.globalCompositeOperation='source-over';sq.imageSmoothingEnabled=false;sq.clearRect(0,0,S,S);
      painting=true;try{paint(sq,c0+fx,c0+fy);}finally{painting=false;}
      const d=sq.getImageData(0,0,S,S).data;let x0=S,y0=S,x1=-1,y1=-1;
      for(let yy=0;yy<S;yy++)for(let xx=0;xx<S;xx++)if(d[(yy*S+xx)*4+3]){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}
      if(x1<0)m={c:null};
      else{const c=document.createElement('canvas');c.width=x1-x0+1;c.height=y1-y0+1;c.getContext('2d').drawImage(scratch,x0,y0,c.width,c.height,0,0,c.width,c.height);m={c,dx:x0-c0,dy:y0-c0};}
      if(memo.size>3000)memo.clear();
      memo.set(k,m);
    }
    if(!m.c)return;
    const sm=g.imageSmoothingEnabled,al=g.globalAlpha;g.imageSmoothingEnabled=false;if(ownAlpha)g.globalAlpha=1;
    g.drawImage(m.c,ix+m.dx,iy+m.dy);
    g.imageSmoothingEnabled=sm;if(ownAlpha)g.globalAlpha=al;
  }
  // o selo fixa a própria opacidade (.67), por isso é copiado com opacidade 1
  const seal=(g,x,y,r,ratio,accent,metal,points=8)=>baked(g,`seal|${r}|${ratio}|${accent}|${metal}|${points}`,x,y,r+18,(q,X,Y)=>sealRaw(q,X,Y,r,ratio,accent,metal,points),true);
  const ivy=(g,x,y,len,seed,cool=false)=>baked(g,`ivy|${len}|${seed}|${cool}`,x,y,len+10,(q,X,Y)=>ivyRaw(q,X,Y,len,seed,cool));
  const garden=(g,x,y,seed,size=1)=>baked(g,`garden|${seed}|${size}`,x,y,30*size+16,(q,X,Y)=>gardenRaw(q,X,Y,seed,size));
  const banner=(g,x,y,slope,h=38,tone=0)=>baked(g,`banner|${slope}|${h}|${tone}`,x,y,h+22+16*Math.abs(slope),(q,X,Y)=>bannerRaw(q,X,Y,slope,h,tone));
  const urn=(g,x,y,small)=>baked(g,`urn|${!!small}`,x,y,26,(q,X,Y)=>urnRaw(q,X,Y,small));
  const pool=(g,x,y,rx,ry,seed)=>baked(g,`pool|${rx}|${ry}|${seed}`,x,y,Math.max(rx*1.2,ry)+6,(q,X,Y)=>poolRaw(q,X,Y,rx,ry,seed));
  root.AuroraLumen={baked,disc,drawDisc,dot,line,glow,glint,loop,seal,ivy,garden,banner,ember,urn,brazier,pool,ink,gold,light};
})(window);

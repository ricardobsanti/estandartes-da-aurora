/* Ferramentas de pixel art nativa: tela por pontos, tufos de folha, troncos, ruído e pontilhado.
 * Usadas pelo cenário da floresta e pelo Pátio da Travessia. */
(function(root){
 'use strict';
 const F=Math.floor,R=Math.round,H=112;
 const h=(a,b=0,c=0)=>{const n=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return n-F(n)};
 const clamp=(v,a,b)=>v<a?a:v>b?b:v,hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]},ramp=s=>s.split(' ').map(c=>hex('#'+c));
 const dither=(x,y)=>((x&1)*2+(y&1)*3)%4/4;
 const INK=hex('#0d1522'),GOLD=ramp('4a2c22 8a5a30 c08a42 f0bf76 fce3a6'),STONE=ramp('23303a 3a4c52 586c6c 7c8f86 a4b3a0 d0d8bc'),WATER=ramp('12384e 1c5a74 2f88a0 62bfc8 b4ece4 f2fffa');
 function buffer(w,height=H){
  const c=document.createElement('canvas');c.width=w;c.height=height;const g=c.getContext('2d'),im=g.createImageData(w,height),d=im.data;
  const px=(u,v,col)=>{u=R(u);v=height-1-R(v);if(u<0||v<0||u>=w||v>=height||!col)return;const i=(v*w+u)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;};
  const get=(u,v)=>{u=R(u);v=height-1-R(v);return u<0||v<0||u>=w||v>=height?0:d[(v*w+u)*4+3];};
  const wipe=(u,v)=>{const i=((height-1-v)*w+u)*4;d[i+3]=0;};
  return{c,w,px,get,wipe,d,done(){g.putImageData(im,0,0);return c;}};
 }
 const rect=(s,u,v,w,t,c)=>{for(let i=0;i<w;i++)for(let j=0;j<t;j++)s.px(u+i,v+j,c);};
 const line=(s,a,b,c,d,col,w=1)=>{const n=Math.max(Math.abs(c-a),Math.abs(d-b),1);for(let i=0;i<=n;i++)rect(s,a+(c-a)*i/n,b+(d-b)*i/n,w,w,col);};
 const ball=(s,cx,cy,r,p,ry=r)=>{for(let y=-R(ry);y<=ry;y++)for(let x=-R(r);x<=r;x++){const q=Math.hypot(x/r,y/ry);if(q>1.03)continue;const k=(y/ry-x/r)*.36+.5+dither(R(cx+x),R(cy+y))*.16;s.px(cx+x,cy+y,q>.86&&k<.5?INK:p[clamp(F(k*p.length),0,p.length-1)]);}};
 /* Tufo: escama de folhas com crista clara e base escura. Empilhados do escuro ao claro, formam a copa. */
 function tuft(s,cx,cy,r,p,k,n){
  for(let y=-r;y<=r;y++)for(let x=-r-1;x<=r+1;x++){const e=x*x*.72+y*y*1.05+h(cx+x,cy+y,n)*r*1.5;if(e>r*r)continue;const rim=y>r*.35-Math.abs(x)*.25&&e>r*r*.3,low=y<-r*.35;s.px(cx+x,cy+y,p[clamp(k+(rim?1:0)-(low?1:0)+(h(cx+x,(cy+y)>>1,n+3)>.9?1:0),0,p.length-1)]);}
 }
 function canopy(s,u0,u1,base,amp,p,seed,top=0){
  for(let layer=0;layer<4;layer++)for(let u=u0-4;u<u1+4;u+=3.2){
   const n=h(u,layer,seed),wave=Math.sin(u*.075+seed)*amp*.5+Math.sin(u*.19+seed*2)*amp*.28,thick=15+top*.6;
   for(let j=0;j<2+(top>8);j++){const v=base+wave+(layer/3)*thick*.62+(h(u,layer+j*7,seed+1)-.5)*thick*.9+j*top*.45;tuft(s,R(u+n*4),R(v),3+F(h(u,j,seed+layer)*3),p,layer+(n>.8?1:0),seed+layer);}
  }
 }
 function trunk(s,m,w,p,seed,o={}){
  const top=o.top||90,flare=o.flare??1;
  for(let v=0;v<top;v++){
   const bend=Math.sin(v*.045+seed)*w*.16*(o.bend??1),grow=1+flare*1.1*Math.max(0,1-v/22)**2+(v>top-22?((v-top+22)/22)**2*.5:0),half=w/2*grow,c=m+bend;
   for(let x=-F(half);x<=half;x++){const e=x/half,groove=Math.sin(x*1.15+Math.sin(v*.13+seed)*1.7+Math.sin(v*.05+x*.3)*1.2),n=h(R(c+x),v>>2,seed);
    let k=e<-.75?2:e<-.2?3.3:e<.3?2.5:e<.72?1.5:.7;if(groove>.72)k-=1.4;else if(groove<-.7)k+=.6;if(n>.9)k-=.7;
    s.px(c+x,v,Math.abs(e)>.93?INK:p.bark[clamp(R(k+dither(R(c+x),v)*.5),0,4)]);
    if(e<-.1&&h(R(c+x)>>1,v>>1,seed+9)>.5+v/70)s.px(c+x,v,p.leaf[clamp(2+F(h(x,v,seed)*3),0,4)]);}
  }
  if(o.knot){const y=o.knot;for(let a=-4;a<=4;a++)for(let b=-5;b<=5;b++){const q=Math.hypot(a/3.4,b/4.6);if(q<1.15)s.px(m+a-1,y+b,q<.7?INK:p.bark[q<.95?0:4]);}}
 }
 const hang=(s,u,v,n,p,flower)=>{let x=u;for(let i=0;i<n;i++){if(i%5===4)x+=h(i,u)>.5?1:-1;s.px(x,v-i,p[1]);if(i%3===0){s.px(x-1,v-i,p[3]);s.px(x+1,v-i-1,p[2]);}if(flower&&i%6===5){s.px(x,v-i,flower);s.px(x+1,v-i,flower);}}};
 const smooth=(x,y,s,n)=>{x/=s;y/=s;const i=F(x),j=F(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h(i,j,n)*(1-u)+h(i+1,j,n)*u)*(1-v)+(h(i,j+1,n)*(1-u)+h(i+1,j+1,n)*u)*v;};
 root.AuroraPixels={h,clamp,hex,ramp,dither,INK,GOLD,STONE,WATER,buffer,rect,line,ball,tuft,canopy,trunk,hang,smooth};if(typeof module!=='undefined')module.exports=root.AuroraPixels;
})(typeof window==='undefined'?globalThis:window);

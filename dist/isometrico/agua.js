/* Água dos cenários (0.55): um motor só para poças, bacias, canais, riachos, fontes e quedas, com o mesmo
 * desenho da onda da Maré Glacial (tools/battle-frames/onda.py): tons chapados, renda de luz que se move,
 * fios de corrente e espuma mordendo a beira.
 *  - superficie(contorno): recorta a forma uma vez e guarda a distância de cada ponto até a margem;
 *  - pinta(): refaz os pontos doze vezes por segundo, só no pedaço que aparece na tela;
 *  - queda(): lençol que cai, com fios que aceleram, beira rasgada e espuma embaixo.
 * Só desenho: nada aqui muda onde se pisa. */
(function(root){
  'use strict';
  const N=128,M=N-1,R=Math.round,F=Math.floor,clamp=(v,a,b)=>v<a?a:v>b?b:v;
  const PAL={ // fundo, corpo, claro, renda de luz, espuma, brilho (e quanto cada um cobre do piso)
    negra:['#050a18','#081226','#0d1c36','#1a3454','#5a90b0','#c8ecf6'],
    mare:['#0c2836','#123a4a','#1c5464','#3c8c98','#94d6d4','#f0fffa'],
    jardim:['#0f2f36','#16444a','#22646a','#4c9c94','#a8dfc8','#f4fff0'],
    bosque:['#12303a','#1a4650','#2a6670','#5a9ea0','#b4dcd0','#f2fff4'],
    brejo:['#0a1c20','#102a2c','#183a38','#2e5c50','#7ea486','#e4eec0'],
    fonte:['#103644','#1a5264','#2a7888','#58b4c0','#aee8e4','#ffffff'],
  };
  const ALFA=[.84,.78,.74,.82,.94,1],BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
  const cor={};for(const k in PAL)cor[k]=PAL[k].map((c,i)=>{const n=parseInt(c.slice(1),16);return(n>>16)|(n>>8&255)<<8|(n&255)<<16|R(ALFA[i]*255)<<24;}); // já na ordem dos bytes da imagem
  const cheia={};for(const k in cor)cheia[k]=cor[k].map(c=>c|0xff000000);

  /* ---------- Tabelas que se repetem nas bordas ---------- */
  let nuvem,renda; // ruído macio (0 a 1) e malha de espuma (0 no fio entre duas bolhas)
  function tabelas(){
    if(nuvem)return;let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    nuvem=new Float32Array(N*N);renda=new Float32Array(N*N);
    for(const [cel,peso]of[[16,.62],[8,.38]]){const n=N/cel,g=Array.from({length:n*n},rnd);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=F(x/cel),j=F(y/cel),a=(x%cel)/cel,b=(y%cel)/cel,u=a*a*(3-2*a),v=b*b*(3-2*b),p=(i,j)=>g[(j%n)*n+i%n];
        nuvem[y*N+x]+=peso*((p(i,j)*(1-u)+p(i+1,j)*u)*(1-v)+(p(i,j+1)*(1-u)+p(i+1,j+1)*u)*v);}}
    let lo=9,hi=0;for(const v of nuvem){lo=Math.min(lo,v);hi=Math.max(hi,v);}for(let i=0;i<N*N;i++)nuvem[i]=(nuvem[i]-lo)/(hi-lo);
    const n=8,c=N/n,p=Array.from({length:n*n},()=>[rnd(),rnd()]);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=F(x/c),j=F(y/c);let a=99,b=99;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const q=p[((j+dj+n)%n)*n+(i+di+n)%n],d=Math.hypot((i+di+q[0])*c-x,(j+dj+q[1])*c-y);if(d<a){b=a;a=d;}else if(d<b)b=d;}
      renda[y*N+x]=(b-a)/c;}
  }
  const le=(t,x,y)=>t[(y&M)*N+(x&M)];

  /* ---------- Superfície ---------- */
  // pts: contorno em pontos da tela, contados da origem que será passada a pinta(). fura: contornos que ficam secos.
  // onde(x, y): filtro opcional, para formas que um contorno só não descreve.
  function superficie(pts,{fura=[],onde=null}={}){
    tabelas();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    x0=F(x0)-1;y0=F(y0)-1;const w=Math.ceil(x1)+2-x0,h=Math.ceil(y1)+2-y0,d=new Float32Array(w*h);
    const risca=(p,v)=>{for(let y=0;y<h;y++){const Y=y+y0+.5,xs=[];for(let i=0,j=p.length-1;i<p.length;j=i++){const [ax,ay]=p[i],[bx,by]=p[j];if(ay>Y!==by>Y)xs.push(ax+(Y-ay)/(by-ay)*(bx-ax));}
      xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.max(0,Math.ceil(xs[k]-x0-.5));x<w&&x+x0+.5<xs[k+1];x++)d[y*w+x]=v;}};
    risca(pts,99);for(const p of fura)risca(p,0);if(onde)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[y*w+x]&&!onde(x+x0+.5,y+y0+.5))d[y*w+x]=0;
    // Distância até a margem, no plano do chão (um ponto na vertical da tela vale dois).
    const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[y*w+x];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[y*w+x])d[y*w+x]=Math.min(d[y*w+x],at(x-1,y)+1,at(x,y-1)+2,at(x-1,y-1)+2.24,at(x+1,y-1)+2.24);
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--)if(d[y*w+x])d[y*w+x]=Math.min(d[y*w+x],at(x+1,y)+1,at(x,y+1)+2,at(x+1,y+1)+2.24,at(x-1,y+1)+2.24);
    return{x0,y0,w,h,d,quando:-1};
  }
  /* corre: [x, y] da corrente, em pontos por segundo no plano do chão; anda: quem mexe na água, em pontos da
   * tela contados da mesma origem ({x, y, forte}); nitida: água funda, que esconde o piso; vis: retângulo da tela. */
  function pinta(g,s,ox,oy,t,{pal='mare',corre=null,anda=[],nitida=false,vis=null,espuma=1,rede=1,parada=false}={}){
    ox=R(ox);oy=R(oy);const X=ox+s.x0,Y=oy+s.y0;let a=0,b=0,c=s.w,e=s.h;
    if(vis){a=clamp(-X-8,0,s.w);b=clamp(-Y-8,0,s.h);c=clamp(vis.w-X+8,0,s.w);e=clamp(vis.h-Y+8,0,s.h);if(c<=a||e<=b)return;a=R(a);b=R(b);c=R(c);e=R(e);}
    const passo=F(t*12),chave=passo+'|'+[a>>4,b>>4,c>>4,e>>4]+'|'+anda.length;
    if(s.quando!==chave){s.quando=chave;
      if(!s.c){s.c=document.createElement('canvas');s.c.width=s.w;s.c.height=s.h;s.q=s.c.getContext('2d');s.im=s.q.createImageData(s.w,s.h);s.px=new Uint32Array(s.im.data.buffer);}
      const T=parada?0:passo/12,C=(nitida?cheia:cor)[pal],{px,d,w}=s,[fx,fy]=corre||[0,0],v=Math.hypot(fx,fy),cx=v?fx/v:0,cy=v?fy/v:0;
      const A=anda.map(q=>[q.x-s.x0,(q.y-s.y0)*2,q.forte?1.5:.7,q.x*7]);
      const n1x=F(T*3),n1y=F(-T*2),lx=T*5+fx*T,ly=T*3+fy*T,mx=-T*4+fx*T*.8,my=T*4+fy*T*.8,recua=5.5+1.8*Math.sin(T*.9);
      for(let y=b;y<e;y++){const V=y*2;for(let x=a;x<c;x++){const i=y*w+x,m=d[i];if(!m){if(px[i])px[i]=0;continue;}
        const w1=le(nuvem,(x*.35+n1x)|0,(V*.35+n1y)|0),n2=le(nuvem,(x*.16-T*1.4+60)|0,(V*.16+T)|0),q=BAYER[(y&3)*4+(x&3)];
        // Fundo escuro no meio, mais claro na margem, com manchas largas de luz.
        let z=1.55-m*.075+(n2-.5)*2.6+q*.8,k=z<.5?0:z<1.5?1:2;
        if(v){ // fios da corrente: compridos no sentido dela
          const p=x*cx+V*cy,o=x*cy-V*cx,f=le(nuvem,(p*.16-v*T*.16)|0,(o*1.5+w1*5+Math.sin(p*.05)*3)|0),l=le(nuvem,(p*.34-v*T*.3+40)|0,(o*2.1+17)|0);
          if(f>.6)k=2;if(f>.71)k=3;if(f<.26)k=0;if(l>.8&&f>.5)k=4;}
        if(rede){const oa=Math.sin(V*.21+T*1.3+w1*4)*3.4,ob=Math.sin(x*.17-T*1.1+w1*5)*3.4,r=le(renda,(x*.72+w1*17+oa+lx)|0,(V*.72+w1*13+ob+ly)|0),grosso=rede*clamp((n2-.36)*2.4,0,1);
          // A malha engrossa e some por manchas: contorno em meio-tom, miolo claro, brilho só onde duas malhas se cruzam.
          if(r<.2*grosso&&k<2)k=2;if(r<.105*grosso){k=3;const r2=le(renda,(x*.5-w1*13+ob+40+mx)|0,(V*.5+oa+9+my)|0);if(r2<.17)k=r2<.07&&r<.06?5:4;}}
        // A beira: espuma fina, falhada, e a linha que a água deixa quando recua.
        if(espuma){const n3=le(nuvem,(x*1.3+T*4)|0,(V*1.1-T*3)|0);
          if(m<1.1+2.6*n3*n3)k=n3*espuma>.52?4:n3*espuma>.24?3:2;else if(Math.abs(m-recua-(w1-.5)*7)<.75&&n3*espuma>.5)k=n3>.72?4:3;}
        for(const [u,o,forca,fase]of A){const D=Math.hypot(x-u,V-o);if(D>40)continue;for(let j=0;j<2;j++){const g=(T*forca+j*.5+fase%1)%1;if(Math.abs(D-7-g*28)<1.25-g*.5&&w1>g*.7)k=g<.45?5:4;}}
        px[i]=C[k];}}
      s.q.putImageData(s.im,0,0,a,b,c-a,e-b);
    }
    g.drawImage(s.c,a,b,c-a,e-b,X+a,Y+b,c-a,e-b);
  }

  /* ---------- Quedas ---------- */
  const lencois=new Map();
  // Lençol de água caindo, w por h pontos; devolve a tela para quem chama inclinar ou recortar. chave: uma por queda.
  function queda(chave,w,h,t,{pal='mare',rasga=.5,pe=7,veu=false,some=false,beira=!some,grade=0}={}){
    tabelas();w=R(w);h=R(h);let s=lencois.get(chave);if(!s||s.w!==w||s.h!==h){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),im=q.createImageData(w,h);s={w,h,c,q,im,px:new Uint32Array(im.data.buffer),quando:-1,id:lencois.size*31};lencois.set(chave,s);}
    const passo=F(t*15);if(s.quando===passo)return s.c;s.quando=passo;const T=passo/15,C=(veu?cor:cheia)[pal],{px}=s;
    for(let y=0;y<h;y++){const desce=Math.sqrt(y+5)*11-T*46;for(let x=0;x<w;x++){
      const lado=Math.min(x,w-1-x)+.5,n=le(nuvem,(x*2.3+s.id)|0,(desce*.55)|0),f=le(nuvem,(x*5.1+s.id+30)|0,(desce*.9)|0),b=le(nuvem,(x*.9+s.id)|0,(desce*1.1+20)|0);
      let k=n<.4?0:n<.62?1:2;if(f>.6)k=3;if(f>.74)k=4;if(f>.88&&n>.35)k=5;if(lado<1.6&&beira)k=f>.5?4:3;if(y<2&&!grade)k=y?3:4;
      const p=h-1-y;if(p<pe){const j=le(nuvem,(x*2.6+s.id)|0,(y*2.6+T*30)|0);if(j>.28+p/pe*.62)k=j>.66?5:4;}
      // grade: a água sai em fios por entre as barras e só se junta mais embaixo.
      const g=grade?Math.abs((x+.5)%grade-grade/2):0;if(grade&&(y<g*g*.5||(g>grade/2-1.2&&y<h*(.3+.75*b)))){px[y*w+x]=0;continue;}if(grade&&y<5&&g<1.6)k=4;
      px[y*w+x]=some&&y/h>.3+.8*n+BAYER[(y&3)*4+(x&3)]*.25?0:lado<rasga*4*b*(y/h)||(rasga>.7&&b<.14&&y>4)?0:C[k];}}
    s.q.putImageData(s.im,0,0);return s.c;
  }
  // Onde a queda bate: gotas em arco e anéis de espuma.
  function espirro(g,x,y,w,t,{pal='mare',alto=9,n=14,aneis=2}={}){
    const P=PAL[pal],h=(i,j=0)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-F(v);};
    for(let j=0;j<aneis;j++){const k=(t*.8+j/aneis)%1,r=w*.5+k*w*.55+2;for(let i=0,m=R(r*3);i<m;i++){if(h(i,j+F(t*.8+j/aneis))<.25+k*.7)continue;const a=i/m*6.283;g.fillStyle=P[k<.5?4:3];g.fillRect(R(x+Math.cos(a)*r),R(y+1+Math.sin(a)*r*.45),k<.4?2:1,1);}}
    for(let i=0;i<n;i++){const u=t*(1.4+.6*h(i))+h(i,2),k=u%1,c=F(u),s=(h(i,c)-.5)*2,z=Math.sin(k*3.1416)*alto*(.4+.8*h(i,c+5));g.fillStyle=P[k<.6?5:4];g.fillRect(R(x+s*w*(.3+.4*k)),R(y-z+h(i,c+9)*3),i%4?1:2,i%4||k>.6?1:2);}
  }
  // Fio fino que pinga ou escorre, de cima para baixo.
  function fio(g,x,y,h,t,{pal='mare',w=2,seed=0,curva=null}={}){tabelas();const P=PAL[pal];for(let v=0;v<h;v++){const n=le(nuvem,(seed*17)|0,(Math.sqrt(v+3)*9-t*44)|0);  const falha=v/h>.45&&n<.34,L=n>.7?w:Math.max(1,w-1);if(falha)continue;for(let u=0;u<L;u++){g.fillStyle=P[n>.66?5:n>.46?4:u?2:3];g.fillRect(R(x+(curva?curva(v/h):0))+u,R(y)+v,1,1);}}}

  // Quem está dentro d'água, em pontos contados da origem z. dentro(x, y) diz se aquele chão é água.
  function pisa(w,o,z,dentro){
    const P=root.AuroraRoomArt.point,out=[];for(const e of[w.hero,...(w.enemies||[])]){if(!e||e.dying>=0&&e!==w.hero||e.fly||!dentro(e.x,e.y))continue;const q=P(o,e.x,e.y);out.push({x:q.x-z.x,y:q.y-z.y,forte:e.moving||e!==w.hero});}
    return out;
  }
  root.AuroraAgua={pisa,superficie,pinta,queda,espirro,fio,PAL};
})(window);

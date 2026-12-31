/* Arte do acampamento (0.59): um planetinha no meio das estrelas. O globo e o chão curvo são pintados ponto a ponto uma vez só;
 * as peças vêm de tools/battle-frames/acampamento.py (assets/acampamento.png, recortes em camp-atlas.js); chamas, brasas, fumaça,
 * vapor e estrelas são desenhados ao vivo. Há duas versões: a da mata (Capítulo III) e a de vidro (Capítulo II). */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraCampRoom,Atlas=root.AuroraCampAtlas,Px=root.AuroraPixels,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit;
  const {smooth}=Px,src=document.currentScript?.src||location.href,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,css=c=>'rgb('+c.map(R).join(',')+')';
  const TERRA=ramp('1a1614 2a2320 3b322b 4e4338 645646 7d6d58'),PEDRA=ramp('14161c 24282e 373d42 4d5456 666e6c 848a80'),MADEIRA=ramp('120f12 281e1c 40302a 5a4638 76604a 94795c');
  const FOGO=['#b8301c','#ee6a24','#ffb03c','#ffe07a','#fff8d4'],BRASA=['#5a1a16','#a03418','#e86a28','#ffb84c','#ffe9a0'];
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/acampamento.png?v=0.65.0',src).href;
  // No planeta de neve as mesmas peças ganham neve assentada em tudo o que é quase plano e fica por cima.
  let nevado=null,frio=false;
  function assenta(){
    const c=document.createElement('canvas');c.width=sheet.width;c.height=sheet.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sheet,0,0);const im=g.getImageData(0,0,c.width,c.height),d=im.data,W=c.width,a=d.slice(),N=VERSAO.neve.relva;
    for(const nome in Atlas){if(nome==='fogueira')continue;for(const [sx,sy,w,hh]of Atlas[nome]){
      const topo=[];for(let x=0;x<w;x++){let y=0;while(y<hh&&!a[((sy+y)*W+sx+x)*4+3])y++;topo.push(y);}
      for(let x=0;x<w;x++)for(let y=0;y<hh;y++){const cheio=(u,v)=>u>=0&&v>=0&&u<w&&v<hh&&a[((sy+v)*W+sx+u)*4+3]>0;if(!cheio(x,y)||cheio(x,y-1))continue;
        let largo=0;for(let u=-3;u<=3;u++)for(let v=-2;v<=2;v++)if(cheio(x+u,y+v)&&!cheio(x+u,y+v-1)){largo++;break;}
        if(largo<6||nome==='caldeirao'&&y<hh*.8)continue;const n=1+F(smooth(sx+x,y,5,9)*2.6)+(topo[x]===y?1:0);
        for(let j=0;j<n;j++){const i=((sy+y+j)*W+sx+x)*4;if(y+j>=hh||!a[i+3])break;const k=N[j===0?5:j===n-1?3:4];d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];}}}}
    g.putImageData(im,0,0);return c;
  }
  function put(g,name,i,x,y){if(!ready)return;const q=Atlas[name][i];if(!q)return;const [sx,sy,w,hh,dx,dy]=q;g.drawImage(frio?nevado||(nevado=assenta()):sheet,sx,sy,w,hh,R(x)+dx,R(y)+dy,w,hh);}
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);

  /* ---------- Planeta ---------- */
  const {C,RAIO,altura}=Room,LARG=RAIO*Math.SQRT2*2/3,FUNDO=LARG*1.04; // meia largura do disco na tela e quanto o globo desce
  const pe=(o,x,y,z=0)=>P(o,x,y,altura(x,y)+z);
  const VERSAO={
    mata:{globo:ramp('121a22 1f2c34 304148 455a5c 607870 84988a b0c0a4'),relva:ramp('16241e 22382a 325038 476a46 648658 8aa672'),ceu:['#05070f','#080c18','#0c1322','#121c2e'],via:'#4a6a78',crateras:[[-.62,.62,.2],[.34,.78,.26],[.74,.36,.14],[-.16,.42,.12],[-.9,.3,.1],[.02,1.12,.16]]},
    neve:{globo:ramp('101a30 1c2c48 2c4464 42607e 6484a0 98b8cc d8ecf4'),relva:ramp('22365a 324c74 48688e 6888a8 94b4ca cce2ec'),ceu:['#040814','#081022','#0d1a32','#152844'],via:'#4c6c94',crateras:[[-.56,.66,.22],[.42,.8,.2],[.8,.4,.14],[-.1,.5,.16],[-.92,.36,.1],[.08,1.1,.16]]},
    noite:{globo:ramp('0c0e1c 171a30 262a48 393f62 545c82 7a82a6 b0b4cc'),relva:ramp('14162a 20243e 303656 454c70 646a90 9096b6'),ceu:['#020308','#05060e','#090a18','#100f24'],via:'#3e3c64',crateras:[[.86,.34,.12],[-.94,.32,.1]]},
    vidro:{globo:ramp('17162a 27273e 3b3d56 545a72 727c8e 98a4ac c4d0c8'),relva:ramp('1a2222 28352f 3a4c3e 526850 70866a 98a884'),ceu:['#06060f','#0b0a1a','#120f25','#1b1632'],via:'#6a5a80',crateras:[[-.5,.7,.24],[.5,.6,.18],[.12,.95,.2],[-.86,.42,.12],[.86,.3,.1],[-.1,.36,.1]]},
  };
  const [FX,FY]=[204,214],[OX,OY,OW,OD]=[282,146,50,38];
  const TRILHAS={n:[[200,40],[204,120],[FX,FY]],w:[[40,200],[120,204],[FX,FY]],k:[[FX,FY],[160,250],[132,266]],f:[[FX,FY],[240,190],[270,176]]};
  function trilha(x,y,doors){let m=99;for(const k in TRILHAS){if((k==='n'||k==='w')&&!doors[k])continue;const L=TRILHAS[k];for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[p,d]=L[i],u=clamp(((x-a)*(p-a)+(y-b)*(d-b))/((p-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-u*(p-a),y-b-u*(d-b)));}}return m;}
  // O que há na superfície: relva, trilhas de terra batida, a roda de cinza da fogueira e as pedras da forja.
  function solo(x,y,V,doors){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,a=smooth(x,y,54,5),b=smooth(x,y,19,8),n=h(F(qx/4),F(py/3),5),ix=qx-F(qx/4)*4,iy=py-F(py/3)*3,d=Math.hypot(x-FX,y-FY),D=Math.hypot(x-C.x,y-C.y)/RAIO;
    const f=((x-OX)/OW)**2+((y-OY)/OD)**2;
    if(f<1.15+(b-.5)*.35){const s=20,i=F(x/s),j=F(y/s);let m=9e9,k=9e9,id=0;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const X=(i+p+.2+h(i+p,j+q,5)*.6)*s,Y=(j+q+.2+h(i+p,j+q,6)*.6)*s,l=Math.hypot(x-X,y-Y);if(l<m){k=m;m=l;id=h(i+p,j+q,7);}else if(l<k)k=l;}
      return k-m<1.9?PEDRA[0]:PEDRA[clamp(F(1.6+id*1.6+(k-m<4.4?.6:0)+e*.6-(smooth(x,y,16,21)>.66?1.3:0)),0,4)];}
    if(d<44)return h(F(x/3),F(y/3),4)>.35+d/80?PEDRA[d<30?0:1]:TERRA[clamp(F(1.6+a*1.2+e*.6-(d<32?1.4:.5)),0,3)];
    const s=trilha(x,y,doors)+(b-.5)*13;if(s<9)return s<6&&n>.93?PEDRA[3]:TERRA[clamp(F(1.4+a*1.5+e*.7),0,4)];
    if(V===VERSAO.neve){const o=smooth(x*.7+y*.5,y-x*.3,30,12);return V.relva[clamp(F(2.35+a*1.3+(o-.5)*2.2+(e-.5)*.3-(s<12?.8:0)-(D>.93?-1:0)+(n>.985?1.5:0)),1,5)];}
    let t=1.2+a*2.1+(b-.5)*1.4+e*.28-(s<12?.8:0)+(D>.9?(D-.9)*9:0);if(n>.5&&(iy===1&&(ix===0||ix===2)||iy===2&&ix===1))t+=n>.8?1.6:.9;
    return V.relva[clamp(F(t),0,5)];
  }
  // O globo por baixo: esfera de pedra em tons inteiros, com crateras e o musgo que escorre da beira.
  function globo(u,v,V,px,py){
    const w=Math.sqrt(Math.max(0,1-u*u-v*v)),e=((px&1)*2+(py&1)*3)%4/4,lon=Math.asin(clamp(u/Math.sqrt(1-v*v+1e-6),-1,1)),lat=Math.asin(clamp(v,-1,1));
    let k=3.1-u*1.3-v*2.6+w*1.1;
    // Lajes de rocha encaixadas: cada uma com o seu tom, um fio de luz em cima e a fresta escura embaixo.
    const X=lon*7.4+(smooth(lon*60,lat*60,17,4)-.5)*.7,Y=lat*9.6+(smooth(lon*60,lat*60,13,6)-.5)*.7,i=F(X),j=F(Y);let m=9,m2=9,id=0,dy=0,dx=0;
    for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const a=i+p+.15+h(i+p,j+q,31)*.7,b=j+q+.15+h(i+p,j+q,32)*.7,l=Math.hypot(X-a,(Y-b)*1.15);if(l<m){m2=m;m=l;id=h(i+p,j+q,33);dx=X-a;dy=Y-b;}else if(l<m2)m2=l;}
    const fresta=m2-m;if(fresta<.09)k-=2.2;else{k+=(id-.5)*1.5;if(fresta<.24)k+=dx+dy<0?.95:-.7;if(h(px>>1,py>>1,34)>.93)k-=.8;}
    for(const [a,b,r]of V.crateras){const p=(lon-a)/r,q=(lat-b)/r,d=Math.hypot(p,q)+(h(F(Math.atan2(q,p)*5),r*90)-.5)*.1;if(d<1)k=2.4-u-v*2+(d>.8?(p+q>0?1.7:-1.3):-1.5+(p+q>.45?1:0));else if(d<1.2)k+=p+q<0?1:-.7;}
    if(u*u+v*v>.95&&u>0)k+=1.4; // fio de luar no contorno
    return V.globo[clamp(F(k+(e-.5)*.35),0,6)];
  }
  const TABUA=(g,o,ax,m,k)=>{ // uma tábua da ponte; longe do planeta elas entortam e rareiam
    const gira=(h(m,ax,3)-.5)*(1+k*7),larg=19-3*h(m,ax,5),z=-k*k*5+(h(m,ax,8)-.5)*k*7,c=2+(h(m,ax)>.55?1:0);
    for(let v=-larg;v<=larg;v+=1.4)for(let u=0;u<9;u+=1.2){const l=m+u+v*gira*.12,q=ax?P(o,l,C.y+v,z):P(o,C.x+v,l,z);dot(g,q.x,q.y+3,css(MADEIRA[0]),2,2);}
    for(let v=-larg;v<=larg;v+=1)for(let u=0;u<9;u+=1){const l=m+u+v*gira*.12,q=ax?P(o,l,C.y+v,z):P(o,C.x+v,l,z),veio=Math.sin(v*.5+m)+h(F(v/5),u,m);dot(g,q.x,q.y,css(MADEIRA[u<1.4?c+1:Math.abs(Math.abs(v)-larg+4)<1&&Math.abs(u-4)<1?0:clamp(c+(veio>1.3?1:veio<-.5?-1:0),1,5)]),2,1);dot(g,q.x,q.y+1,css(MADEIRA[1]),1,1);}};
  function ponte(g,o,ax){
    for(let i=9;i>=0;i--){const k=clamp((i-2)/8,0,1);if(i>7&&h(i,ax,9)>.6)continue;g.globalAlpha=1-k*.85;TABUA(g,o,ax,C.x-RAIO-6-i*12,k);}g.globalAlpha=1;
    for(const s of[-1,1]){const p=l=>ax?P(o,l,C.y+s*20):P(o,C.x+s*20,l),a=p(C.x-RAIO+4),b=p(C.x-RAIO-52);
      for(let v=0;v<=16;v++){dot(g,a.x-1,a.y-v,INK,4);dot(g,a.x,a.y-v,css(MADEIRA[v>13?4:3]),2);}
      for(let i=0;i<=40;i++){const k=i/40,x=a.x+(b.x-a.x)*k,y=a.y-13+(b.y-a.y+8)*k+Math.sin(k*Math.PI)*7;g.globalAlpha=k>.6?(1-k)/.4:1;dot(g,x,y,i%3?'#8a6c48':'#5c4632',2,1);}g.globalAlpha=1;}
  }
  /* ---------- O que é só de cada planeta ---------- */
  // Ponto do globo: lon de um lado ao outro, lat da beira do gramado (0) até o fundo (1,5).
  const GEMA=ramp('2a1c40 54386c 8a5c98 c492bc f0cfe0 fff4f8'),GELO=ramp('142a4c 2c5480 5c8cb4 9cc8e0 d8f0f8 ffffff'),RAIZ=ramp('100d10 241a1a 3c2c26 5a4434 7a6048 9c8262');
  const noGlobo=(cx,cy,lon,lat)=>{const u=Math.sin(lon)*Math.cos(lat*.85),s=Math.sqrt(1-u*u);return{x:cx+u*LARG,y:cy+s*(LARG*.5+Math.sin(lat)*(FUNDO-LARG*.5))-1};};
  function cristal(g,x,y,l,w,incl,pal,s){ // prisma: face clara, face escura, quina de luz e ponta cortada
    for(let v=0;v<l;v++){const k=v/l,q=k>.72?(1-k)/.28:1,c=x+incl*v,a=R(c-w*q),b=R(c+w*q),m=R(c-w*q*.15);for(let i=a;i<=b;i++){const t=i===a||i===b?0:i<m?3:i===m?5:i<m+w*.5?2:1;dot(g,i,y+v,css(pal[clamp(t+(h(v>>2,s,i>m)>.86?1:0),0,5)]));}}
  }
  const ENFEITE={
    mata(g,o,cx,cy,V){
      // As raízes da arvorezinha abraçam o planeta inteiro.
      for(let i=0;i<11;i++){let lon=-1.32+i*.262+(h(i,1)-.5)*.14,lat=.02;const fim=.45+h(i,2)*.7,g0=3.4+h(i,3)*2.6,n=R(fim*150);let ant=null;
        for(let j=0;j<n;j++){const k=j/n;lat=.02+k*fim;lon+=(h(i,j>>4,5)-.5)*.022;const p=noGlobo(cx,cy,lon,lat),w=Math.max(1,R(g0*(1-k)**.7*Math.max(.35,Math.cos(lon))));
          for(let q=-w;q<=w;q++)dot(g,p.x+q,p.y,css(RAIZ[Math.abs(q)===w?0:clamp(3-R(q/w*1.6)+(h(q+9,j>>2,i)>.8?-1:0),1,5)]),1,2);
          if(j%17===9&&w>1){const s=h(i,j)>.5?1:-1;for(let z=0;z<9+h(j,i)*12;z++)dot(g,p.x+s*(w+z*.8),p.y+z*.9,css(RAIZ[z<5?2:1]),z<4?2:1,2);}
          if(h(i,j,7)>.9)dot(g,p.x-w,p.y,css(V.relva[3+(j&1)]),2,1);ant=p;}}
      // Cogumelos que acendem sozinhos no escuro de baixo.
      for(const [lon,lat]of LUMES){const p=noGlobo(cx,cy,lon,lat);for(const [a,b,r]of[[0,0,4],[-7,3,3],[6,4,2]]){dot(g,p.x+a-1,p.y+b,css(RAIZ[4]),2,4);for(let v=0;v<r;v++){const l=R(Math.sqrt(r*r-(r-v)*(r-v)*.9)+1);dot(g,p.x+a-l,p.y+b-r+v,['#fff0c0','#ffc870','#d08a40','#8a5430'][clamp(v+(r<4?0:0),0,3)],l*2);}}}
      // Roda de cogumelos e folhas caídas debaixo da árvore.
      for(let i=0;i<34;i++){const a=h(i,61)*TAU,r=14+h(i,62)*42,x=112+Math.cos(a)*r,y=114+Math.sin(a)*r;if(Math.hypot(x-C.x,y-C.y)>RAIO-8)continue;const p=pe(o,x,y);dot(g,p.x,p.y,['#8a6a34','#a88444','#6c7c3c','#b8643c'][i%4],2,1);if(i%3===0)dot(g,p.x+1,p.y-1,'#c8a860');}
      for(const [x,y,r]of[[272,92,3],[284,86,2],[262,84,2],[322,214,3],[330,206,2]]){const p=pe(o,x,y);dot(g,p.x-1,p.y-3,'#cbb894',2,4);for(let v=0;v<r;v++)dot(g,p.x-r+(v?0:1),p.y-3-r+v,v?'#a8432c':'#d86a44',r*2-(v?0:2));dot(g,p.x-1,p.y-3-r+1,'#f6e2c0');}
    },
    vidro(g,o,cx,cy,V){
      // Veio de vidro cor-de-rosa: rasga a rocha e brota em cristais por baixo.
      for(const [l0,s0]of[[-.5,3],[.62,8]]){let lon=l0,lat=.06;for(let j=0;j<120;j++){lat+=.0075;lon+=(h(j>>3,s0)-.5)*.03;const p=noGlobo(cx,cy,lon,lat),w=2+F(h(j>>2,s0,2)*3);dot(g,p.x-w,p.y,css(GEMA[0]),w*2+1,2);dot(g,p.x-w+1,p.y,css(GEMA[2+(j>>3&1)]),w*2-1,1);if(j%5===0)dot(g,p.x-1,p.y,css(GEMA[4]),2,1);}}
      for(const [lon,lat,l,w,i]of CRISTAIS){const p=noGlobo(cx,cy,lon,lat);for(let j=-w-3;j<=w+3;j++)dot(g,p.x+j,p.y-1+Math.abs(j)*.2,css(V.globo[1]),1,3);cristal(g,p.x,p.y,l,w,i,GEMA,l);}
      // Cacos de vitral espetados na relva, como flores.
      for(const [x,y,l,w,c]of[[86,168,13,3,0],[96,158,20,4,1],[80,154,9,2,0],[318,206,12,3,1],[328,198,18,3,0],[334,212,8,2,1],[232,78,11,3,0],[242,72,16,3,1]]){const p=pe(o,x,y);for(let v=0;v<l;v++){const k=v/l,q=R(w*(k>.6?(1-k)/.4:1));for(let i=-q;i<=q;i++)dot(g,p.x+i+k*3,p.y-v,css(GEMA[Math.abs(i)===q?0:i<0?(c?4:3):(c?2:1)]));if(q>1)dot(g,p.x+k*3,p.y-v,css(GEMA[5]));}dot(g,p.x-w-1,p.y+1,css(V.relva[1]),w*2+3,1);}
      for(let i=0;i<44;i++){const a=h(i,71)*TAU,r=RAIO*(.62+h(i,72)*.33),x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;if(trilha(x,y,{n:1})<14||((x-OX)/OW)**2+((y-OY)/OD)**2<1.5)continue;const p=pe(o,x,y),c=['#d898b0','#b8a0dc','#f0d4dc'][i%3];dot(g,p.x,p.y-3,css(V.relva[3]),1,3);dot(g,p.x-1,p.y-5,c,3,1);dot(g,p.x,p.y-6,c,1,3);dot(g,p.x,p.y-5,'#fff4e0');}
    },
    noite(g,o,cx,cy,V){
      // Uma cidade inteira pendurada no lado de baixo: telhados, chaminés e as janelas, que se acendem ao vivo (luz).
      for(const [i,c]of CASAS.entries()){const p=noGlobo(cx,cy,c.lon,c.lat),x=R(p.x),y=R(p.y),w=c.w,a=c.a,T=[['#2a3052','#454e7c','#6c78a8'],['#352a50','#55447a','#80689e'],['#26394c','#3f6272','#648a96']][i%3],L=['#54344e','#80506c','#b07888'];
        dot(g,x-w-2,y,css(V.globo[0]),w*2+5,3);for(let v=0;v<a;v++){dot(g,x-w,y-v,T[1],w,1);dot(g,x,y-v,T[0],w+1,1);dot(g,x-w,y-v,T[2]);if(v%3===0)dot(g,x-w+1+(v*5)%Math.max(2,w-1),y-v,T[0],2,1);}
        const t=c.torre?w*2+5:w+2;for(let v=0;v<t;v++){const l=R((w+2)*(1-v/t));dot(g,x-l,y-a-v,L[1],l,1);dot(g,x,y-a-v,L[0],l+1,1);dot(g,x-l,y-a-v,L[2]);}dot(g,x-w-2,y-a+1,'#0c0e1c',w*2+5,1);
        if(!c.torre){dot(g,x+w-3,y-a-w-2,L[0],3,6);dot(g,x+w-3,y-a-w-2,L[2],3,1);}for(const [u,v]of c.janelas){dot(g,x+u-1,y-v-1,'#0a0a18',4,5);dot(g,x+u,y-v,'#2a2a44',2,3);}if(!c.torre)dot(g,x-w+2,y-4,'#0a0a18',3,5);}
      // Escadinhas de pedra de uma casa a outra, e um poste em cada curva.
      for(let i=1;i<CASAS.length;i++){const a=CASAS[i-1],b=CASAS[i];if(Math.hypot(a.lon-b.lon,a.lat-b.lat)>.52)continue;for(let j=2;j<15;j++){const k=j/16,p=noGlobo(cx,cy,a.lon+(b.lon-a.lon)*k,a.lat+(b.lat-a.lat)*k+Math.sin(k*Math.PI)*.07);dot(g,p.x-2,p.y+1,css(V.globo[0]),5,1);dot(g,p.x-2,p.y,css(V.globo[5]),4,1);}}
      // Flores-de-vela: cera que escorreu na relva e endureceu, com o pavio no meio.
      for(let i=0;i<30;i++){const a=h(i,71)*TAU,r=RAIO*(.58+h(i,72)*.36),x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;if(trilha(x,y,{n:1,w:1})<16||((x-OX)/OW)**2+((y-OY)/OD)**2<1.5)continue;const p=pe(o,x,y),l=3+F(h(i,3)*6);dot(g,p.x-2,p.y,css(V.relva[0]),6,2);dot(g,p.x-1,p.y-l,'#8c8474',3,l+1);dot(g,p.x-1,p.y-l,'#d8ccb0',1,l);dot(g,p.x-1,p.y-l,'#f0e6cc',3,1);dot(g,p.x,p.y-l-2,'#1a1420',1,2);if(i%3===0)dot(g,p.x+2,p.y-2,'#b8ac94',2,2);}
    },
    neve(g,o,cx,cy,V){
      // Beiral de neve fofa e, dele, os pingentes.
      for(let i=0;i<520;i++){const a=-.27*Math.PI+i/520*Math.PI*1.04,x=C.x+Math.cos(a)*RAIO,y=C.y+Math.sin(a)*RAIO,p=P(o,x,y),n=R(4+smooth(i,2,23,4)*7+smooth(i,5,7,4)*3);for(let j=-2;j<n;j++)dot(g,p.x,p.y+j,css(V.relva[j<1?5:j<n*.5?4:j<n-1?3:1]));}
      for(let i=0;i<46;i++){const a=-.24*Math.PI+(i+h(i,5)*.7)/46*Math.PI*.98,p=P(o,C.x+Math.cos(a)*RAIO,C.y+Math.sin(a)*RAIO),l=7+F(h(i,3)**2*38),w=l>24?3:l>13?2:1;for(let v=0;v<l;v++){const q=R(w*(1-v/l));for(let j=-q;j<=q;j++)dot(g,p.x+j,p.y+6+v,css(GELO[q&&j===q?1:j===-q&&q?3:v<4?2:4]));if(q>1&&v<l*.6)dot(g,p.x-q+1,p.y+6+v,css(GELO[5]));}}
      // Pegadas miúdas: do boneco até o fogo, e nenhuma de volta.
      for(let i=0;i<9;i++){const k=i/8,x=124+k*52,y=126+k*52+Math.sin(k*5)*5,s=i%2?3.4:-3.4,p=pe(o,x+s,y-s);dot(g,p.x-1,p.y-1,css(V.relva[0]),4,2);dot(g,p.x-1,p.y+1,css(V.relva[5]),4,1);}
      // Montes que o vento juntou.
      for(const [x,y,r]of[[252,82,13],[300,96,9],[78,176,12],[330,214,12],[176,330,8],[96,286,8]]){const p=pe(o,x,y);for(let v=0;v<r*.75;v++){const l=R(r*1.25*Math.sqrt(1-(v/(r*.75))**2));for(let j=-l;j<=l;j++){const k=3.3+v/r*2-j/l*.9+(h(j+30,v)-.5)*.5;dot(g,p.x+j,p.y-v,css(V.relva[clamp(F(k),2,5)]));}}dot(g,p.x-r,p.y+1,css(V.relva[1]),r*2,1);}
    }};
  const CASAS=[[-.98,.34,5,9],[-.72,.2,6,11],[-.52,.52,7,12],[-.34,.2,5,16,1],[-.16,.66,6,10],[.04,.3,8,13],[.24,.78,5,9],[.3,.22,5,10],[.5,.5,6,17,1],[.68,.24,7,11],[.92,.46,5,9],[-.42,.92,5,8],[.02,1.04,5,8]].map(([lon,lat,w,a,torre])=>({lon,lat,w,a,torre,janelas:torre?[[-1,a-4],[-1,a-10]]:w>6?[[-4,a-4],[2,a-4],[2,4]]:[[0,a-4]]}));
  const LUMES=[[-.72,.2],[.2,.3],[.84,.24],[-.24,.62]],CRISTAIS=[[-.62,.16,30,5,-.16],[-.5,.24,42,6,.02],[-.36,.2,22,4,.2],[.5,.12,26,5,-.12],[.62,.2,38,6,.08],[.78,.1,20,4,.26],[.08,.34,24,5,0]];
  function bake(room){
    const V=VERSAO[room.ilha],vultos=room.props.filter(p=>p.kind!=='hallFogueira').map(p=>{const w=(p.footprint?.w||(p.r||9)*2)/2,d=(p.footprint?.d||(p.r||9)*2)/2,l=Math.hypot(p.x-FX,p.y-FY)||1;return{x:p.x,y:p.y,w,d,r:p.kind==='hallCaldeirao'?17:p.kind==='hallLampiao'?4:Math.max(6,Math.min(w,d)),c:(p.x-FX)/l,s:(p.y-FY)/l,n:clamp((p.height||20)*.9,22,64)};});
    // Cada peça pesa no chão: escuro junto ao pé e uma sombra comprida, para longe do fogo, que se desfaz em pontos.
    const sombra=(x,y,px,py)=>{let m=1;const e=((px&1)*2+(py&1)*3)%4/4;for(const p of vultos){const a=x-p.x,b=y-p.y,q=Math.hypot(Math.max(0,Math.abs(a)-p.w),Math.max(0,Math.abs(b)-p.d));if(q<7+e*3)m=Math.min(m,q<3?.42:.6);const u=a*p.c+b*p.s,v=Math.abs(b*p.c-a*p.s),k=u/p.n;if(k>0&&k<1&&v<p.r*(1+k*.45)&&k+e*.45<1.1)m=Math.min(m,.56+k*.16);}return m;};
    const W=F(LARG*2+260),H=F(LARG*.5+FUNDO+230),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),q=P({x:0,y:0},C.x,C.y),o={x:R(W/2-q.x),y:R(LARG*.5+150-q.y)},cx=q.x+o.x,cy=q.y+o.y;
    if(room.doors.n)ponte(g,o,0);if(room.doors.w)ponte(g,o,1);
    const im=g.getImageData(0,0,W,H),d=im.data,poe=(x,y,k)=>{const i=(y*W+x)*4;d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=255;};
    for(let py=0;py<H;py++)for(let px=0;px<W;px++){
      const sx=px-o.x+.5,sy=py-o.y+.5,u=(px+.5-cx)/LARG;if(Math.abs(u)>=1)continue;
      let z=0,x=0,y=0;for(let i=0;i<34;i++){const v=sy+z;x=(sx+2*v)*.75;y=(2*v-sx)*.75;z=altura(x,y);}
      const D=Math.hypot(x-C.x,y-C.y)/RAIO;
      if(D<1){let k=solo(x,y,V,room.doors);
        k=k.map(v=>v*sombra(x,y,px,py));
        // A luz do fogo no meio; a curva escurece para a frente e para a direita, e a beira de trás recebe o luar.
        const f=Math.hypot(x-FX,y-FY),lado=(x+y-C.x-C.y)/(RAIO*1.42),e=((px&1)*2+(py&1)*3)%4/4,m=F((1.02+.42*Math.max(0,1-f/120)**1.4-.26*Math.max(0,lado)*D+.16*Math.max(0,-lado)*D+(e-.5)*.05)*22)/22;
        poe(px,py,k.map(v=>Math.min(255,v*m*.92)));continue;}
      const v=(py+.5-cy)/FUNDO;if(v>0&&u*u+v*v<1)poe(px,py,globo(u,v,V,px,py));}
    g.putImageData(im,0,0);
    // Beira: a relva passa por cima da pedra e escorre em fios; aqui e ali, uma raiz.
    for(let i=0;i<620;i++){const a=-.3*Math.PI+i/620*Math.PI*1.1,x=C.x+Math.cos(a-.06)*RAIO,y=C.y+Math.sin(a-.06)*RAIO;if(x+y<C.x+C.y-40)continue;const p=P(o,x,y),l=2+F(h(i,4)**3*20),raiz=h(i,9)>.985;
      for(let j=-1;j<l+(raiz?16:0);j++)dot(g,p.x+(raiz?Math.sin(j*.4+i)*1.6:0),p.y+j,raiz&&j>3?css(MADEIRA[1+(j%5<1?1:0)]):css(V.relva[j<1?4:j<3?3:h(i,j>>1)>.5?2:1]),raiz?2:1,1);}
    ENFEITE[room.ilha](g,o,cx,cy,V,room);
    // Tufos, florzinhas e pedras soltas.
    for(let i=0;i<150;i++){const a=h(i,1)*TAU,r=Math.sqrt(h(i,2))*(RAIO-6),x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;if(Math.hypot(x-FX,y-FY)<50||((x-OX)/OW)**2+((y-OY)/OD)**2<1.4||trilha(x,y,room.doors)<13)continue;const p=pe(o,x,y);
      if(i%9===0){dot(g,p.x-1,p.y-1,INK,6,4);dot(g,p.x,p.y-1,css(PEDRA[2]),4,2);dot(g,p.x,p.y-1,css(PEDRA[4]),3,1);}
      else if(room.ilha==='neve'){if(i%4)continue;const r=2+F(h(i,6)*3);for(let j=0;j<r;j++){const l=R(Math.sqrt(r*r-j*j)*1.5);dot(g,p.x-l,p.y-j,css(V.relva[j>r*.55?5:j<1?2:4]),l*2,1);}}
      else{for(let j=0;j<5;j++){const l=2+F(h(i,j)*6);dot(g,p.x-4+j*2,p.y-l,css(V.relva[j===2?5:2+(j+i)%3]),1,l);}if(i%11===3&&room.ilha==='mata'){dot(g,p.x-1,p.y-8,'#e0d49a',2,2);dot(g,p.x,p.y-9,'#f6ecd0',1,1);}}}
    return{canvas:c,origin:o};
  }

  /* ---------- Céu ---------- */
  const ceus=new Map();
  function firmamento(w,hh,ilha){
    const key=[w,hh,ilha].join();if(ceus.has(key))return ceus.get(key);if(ceus.size>4)ceus.clear();const V=VERSAO[ilha],c=document.createElement('canvas');c.width=w;c.height=hh;const g=c.getContext('2d'),B=[[0,2],[3,1]];
    for(let y=0;y<hh;y+=2)for(let x=0;x<w;x+=2){const faixa=Math.abs(y-hh*.18-(w-x)*.34+22*Math.sin(x*.012))/hh,n=smooth(x+y*.3,y,46,3),k=y/hh*1.5+Math.max(0,1-faixa*4.2)*(1.1+n)+(B[y/2&1][x/2&1]/4-.4)*.8;g.fillStyle=V.ceu[clamp(F(k),0,3)];g.fillRect(x,y,2,2);}
    for(let i=0;i<w*hh/950;i++){const x=F(h(i,1)*w),y=F(h(i,2)*hh),m=h(i,3);g.fillStyle=m>.9?'#e8f0f4':m>.6?'#8a9cb4':'#48566e';g.fillRect(x,y,1,1);}
    for(let i=0;i<w/5;i++){const x=F(h(i,11)*w),y=F(hh*.18+(w-x)*.34-22*Math.sin(x*.012)+(h(i,12)+h(i,13)-1)*46);g.fillStyle=h(i,14)>.7?'#b8c8d4':V.via;g.fillRect(x,y,1,1);}
    ceus.set(key,c);return c;
  }
  // Outros planetas, ao longe: cada um com uma coisa só em cima.
  const longe=new Map();
  function vizinho(i,r,ilha,tipo){
    const key=i+ilha;if(longe.has(key))return longe.get(key);const V=VERSAO[ilha],m=r+26,c=document.createElement('canvas');c.width=c.height=m*2;const g=c.getContext('2d'),G=ramp(['1a2030 2a3448 3e4c60 58687a 7a8c94','241c30 3a2c48 543e5c 745870 9a7c88','1a2826 283c38 3c5650 567468 7c9684'][i%3]);
    if(tipo==='anel')for(let a=Math.PI;a<TAU;a+=.012)for(const q of[1.45,1.6,1.7])dot(g,m+Math.cos(a)*r*q,m+Math.sin(a)*r*q*.3-Math.cos(a)*r*.25,css(G[q===1.6?4:3]));
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d>r+.3)continue;const e=((x&1)*2+(y&1)*3)%4/4;let k=2.6-x/r*1.2-y/r*1.4+(smooth(x+i*90,y,r*.7,i)-.5)*1.8;for(let j=0;j<4;j++){const a=(h(i,j)-.5)*r*1.3,b=(h(i,j+5)-.5)*r*1.3,q=Math.hypot(x-a,y-b)/(2+h(i,j+9)*r*.24);if(q<1)k-=1;else if(q<1.4&&x+y>a+b)k+=.7;}dot(g,m+x,m+y,css(G[clamp(F(k+(e-.5)*.6),0,4)]));}
    if(tipo==='anel')for(let a=0;a<Math.PI;a+=.012)for(const q of[1.45,1.6,1.7])dot(g,m+Math.cos(a)*r*q,m+Math.sin(a)*r*q*.3-Math.cos(a)*r*.25,css(G[q===1.6?4:3]));
    if(tipo==='lampiao'){dot(g,m,m-r-13,css(G[1]),1,14);dot(g,m-2,m-r-17,'#e8a040',4,4);dot(g,m-1,m-r-16,'#fff0b8',2,2);}
    if(tipo==='arvore'){dot(g,m,m-r-7,css(MADEIRA[3]),2,8);for(const [x,y,q]of[[1,-12,5],[-4,-9,4],[5,-9,4]])for(let v=-q;v<=q;v++){const l=R(Math.sqrt(q*q-v*v));dot(g,m+x-l,m-r+y+v,css(V.relva[v<0?4:2]),l*2);}}
    if(tipo==='vulcao'){for(let v=0;v<8;v++)dot(g,m-2-v*.8,m-r-7+v,css(G[v<2?4:2]),R(5+v*1.6));dot(g,m-1,m-r-8,'#e86a28',3,1);}
    longe.set(key,{c,m,r,tipo});return longe.get(key);
  }
  const VIZINHOS=[[.1,.3,15,'lampiao'],[.88,.56,21,'anel'],[.8,.16,9,'arvore'],[.16,.78,11,'vulcao'],[.62,.08,5,'']];
  function ceu(g,view,o,t,room){
    frio=room.ilha==='neve';
    g.drawImage(firmamento(view.w,view.h,room.ilha),0,0);
    for(let i=0;i<44;i++){const s=Math.sin(t*(.7+h(i,5)*1.6)+i*2.3);if(s<.2)continue;const x=R(h(i,21)*view.w),y=R(h(i,22)*view.h*.9);g.globalAlpha=(s-.2)*1.1;dot(g,x,y,'#f4f8ff');if(i%5===0&&s>.6){dot(g,x-1,y,'#a8c0dc',3,1);dot(g,x,y-1,'#a8c0dc',1,3);dot(g,x,y,'#ffffff');}}g.globalAlpha=1;
    const k=(t%9)/9;if(t>0&&k<.09){const n=F(t/9),v=k/.09,x=view.w*(.25+.6*h(n,1))-v*120,y=view.h*(.05+.25*h(n,2))+v*52;for(let j=0;j<26;j++){g.globalAlpha=(1-j/26)*Math.sin(v*Math.PI);dot(g,x+j*2.2,y-j*.95,j<3?'#ffffff':'#a8c8e8',j<3?2:1,1);}g.globalAlpha=1;}
    for(const [i,[u,v,r,tipo]]of VIZINHOS.entries()){const p=vizinho(i,r,room.ilha,tipo),x=R(u*view.w+(o.x-view.w/2)*.05*(1+i%3)),y=R(v*view.h+Math.sin(t*.4+i*1.9)*3);g.drawImage(p.c,x-p.m,y-p.m);
      if(tipo==='lampiao')glow(g,x,y-r-15,18,'#ffb45c',.34+.06*pisca(t,i));if(tipo==='vulcao')for(let j=0;j<4;j++){const q=(t*.16+j/4)%1;g.globalAlpha=.5*(1-q);dot(g,x-1+Math.sin(q*5+j)*3,y-r-9-q*18,'#8a8488',2+F(q*3),2);}g.globalAlpha=1;}
  }

  /* ---------- Fogo, fumaça e vapor ---------- */
  // Labareda: línguas que afinam, balançam e se soltam na ponta. t corre em passos, como nos outros fogos do jogo.
  function labareda(g,x,y,w,alt,t,s){
    const T=F(t*14)/14;
    for(let c=0;c<4;c++){const k=[1,.72,.46,.24][c],n=c>2?1:3;
      for(let i=0;i<n;i++){const p=i-(n-1)/2,H=alt*k*(1-.26*Math.abs(p))*(.82+.24*Math.sin(T*(5.3+i)+s+i*2.4)),B=w*k*(n>1?.56:.8);
        for(let v=0;v<H;v++){const q=v/H,meio=x+p*w*k*.62*(1-q*.55)+Math.sin(v*.21-T*6.5+i*1.9+s)*q*q*w*.34,l=B*Math.pow(1-q,.72)*(.86+.2*Math.sin(v*.6-T*9+i));if(l<.5&&(F(v+T*20)&1))continue;dot(g,meio-l,y-v,FOGO[c+(q<.2&&c<2&&w>8?1:0)],Math.max(1,R(l*2)),1);}}}
    for(let i=0;i<3;i++){const k=(T*1.5+i/3+h(i,s))%1,q=x+Math.sin(k*7+i*3)*w*.5;if(k>.12)dot(g,q,y-alt*(.75+k*.7),FOGO[k<.5?2:1],k<.45?2:1,k<.45?2:1);}
  }
  const fagulhas=(g,x,y,t,n,alt,abre)=>{for(let i=0;i<n;i++){const k=(t*(.22+.2*h(i,8))+h(i,9))%1;g.globalAlpha=k>.7?(1-k)/.3:1;dot(g,x+(h(i,4)-.5)*abre*(.4+k)+Math.sin(k*8+i)*5,y-k*alt,BRASA[k<.3?4:k<.6?3:2],k<.25?2:1);}g.globalAlpha=1;};
  function fumaca(g,x,y,t,f,claro){const n=R(14*f);for(let i=0;i<n;i++){const k=(t*.12+i/n)%1,r=2+11*k*(.6+.4*f),cx=x+Math.sin(k*5+t*.35+i)*7*k+14*k*k,cy=y-4-66*k*(.6+.4*f);g.globalAlpha=(claro?.2:.27)*(1-k)*Math.min(1,k*8);for(let j=-r;j<=r;j+=2){const w=Math.sqrt(r*r-j*j);dot(g,cx-w,cy+j*.7,claro?(i&1?'#c8b896':'#9a8e78'):i&1?'#4e4846':'#3c383c',R(w*2),2);}}g.globalAlpha=1;}
  const pisca=(t,s)=>.5+.5*Math.sin(t*6.3+Math.sin(t*2.7+s)*2+s);

  /* ---------- Peças ---------- */
  const D=Hall.DRAW;
  for(const [k,n]of[['hallToraFogo','tora'],['hallCesto','cesto']])D[k]=(g,q)=>put(g,n,0,q.x,q.y);
  D.hallFogueira=(g,q,p,t)=>{const f=pisca(t,1);put(g,'fogueira',0,q.x,q.y);glow(g,q.x,q.y-12,34,'#ffa040',.22+.07*f);
    labareda(g,q.x,q.y+1,13,34,t,0);labareda(g,q.x-9,q.y+3,6,17,t+3,2);labareda(g,q.x+10,q.y+3,6,19,t+5,4);fagulhas(g,q.x,q.y-24,t,9,58,26);fumaca(g,q.x,q.y-34,t,.8);};
  D.hallCaldeirao=(g,q,p,t)=>{const f=pisca(t,3);glow(g,q.x,q.y-2,24,'#ff7a34',.2+.07*f);for(const [x,s]of[[-10,1],[11,5]])labareda(g,q.x+x,q.y+1,4,11,t+s,s);put(g,'caldeirao',0,q.x,q.y);labareda(g,q.x,q.y+6,4,9,t+2,3);
    for(let i=0;i<4;i++){const k=(t*(.7+.2*i)+h(i,2))%1,x=q.x-9+h(i,F(t*(.7+.2*i)+h(i,2)))*18;if(k<.7){const r=1+F(k*3);dot(g,x-r,q.y-26,'#e8c878',r*2,1);dot(g,x-r+1,q.y-27,'#fff0b8',Math.max(1,r),1);}}
    fumaca(g,q.x,q.y-30,t+4,.75,true);};
  D.hallForja=(g,q,p,t)=>{const f=.5+.5*Math.sin(t*2.1),n=pisca(t,6);put(g,'forja',0,q.x,q.y);const x=q.x-3,y=q.y-29;glow(g,x,y,26,'#ff8a3c',.24+.14*f);
    for(let i=0;i<18;i++){const a=h(i,3)*TAU,r=Math.sqrt(h(i,5)),l=Math.sin(t*(1.4+h(i,7)*2)+i*2);if(l>0)dot(g,x+Math.cos(a)*r*17,y+Math.sin(a)*r*7,BRASA[l>.6?4:3],2,1);}
    for(const [u,s]of[[-7,0],[1,2],[8,4]])labareda(g,x+u,y+1,3.4,7+5*f,t+s,s);glow(g,q.x-15,q.y+3,18,'#ff6a2c',.28+.1*n);fagulhas(g,x,y-6,t+7,5,26,16);fumaca(g,q.x-7,q.y-112,t+2,.7);};
  D.hallBigorna=(g,q,p,t)=>{put(g,'bigorna',0,q.x,q.y);const k=(t*.23)%1;if(k<.05)dot(g,q.x+8,q.y-28,'#fff6da',2,1);};
  const mariposas=(g,x,y,t,s)=>{for(let i=0;i<2;i++){const a=t*(2.3+i)+s+i*3;dot(g,x+Math.cos(a)*(9+3*Math.sin(t*1.3+i)),y+Math.sin(a*1.7)*6,'#f0e6c0',F(t*14+i)%2+1,1);}};
  D.hallLampiao=(g,q,p,t)=>{const f=pisca(t,p.x),x=q.x+13,y=q.y-50;put(g,'lampiao',0,q.x,q.y);glow(g,x,y,20,'#ffc878',.3+.1*f);mariposas(g,x,y,t,p.x);};
  // A flor balança de leve, e a luz passeia pelo vidro.
  D.hallRedoma=(g,q,p,t)=>{glow(g,q.x,q.y-24,34,'#ff9a70',.2+.05*Math.sin(t*1.2));put(g,'redoma',0,q.x,q.y);glow(g,q.x+1,q.y-27,11,'#ff5a3c',.2+.05*Math.sin(t*1.2));const k=(t*.16)%1;if(k<.16){const v=k/.16;g.globalAlpha=Math.sin(v*Math.PI)*.8;for(let j=0;j<9;j++)dot(g,q.x-15+v*26+j*.5,q.y-8-j*4,'#f0ffff',1,2);g.globalAlpha=1;}
    for(let i=0;i<4;i++){const u=(t*.22+i*.25)%1;g.globalAlpha=Math.sin(u*Math.PI)*.9;dot(g,q.x-9+h(i,F(t*.22+i*.25))*18+Math.sin(t+i)*2,q.y-10-u*30,'#ffe0a8');}g.globalAlpha=1;};
  D.hallArvorinha=(g,q,p,t)=>{put(g,'arvorinha',0,q.x,q.y);const f=pisca(t,2),x=q.x+30,y=q.y-37;glow(g,x,y,20,'#ffc878',.3+.1*f);mariposas(g,x,y,t,1);
    for(let i=0;i<2;i++){const k=(t*.09+i*.5)%1,n=F(t*.09+i*.5),v=k*k*70;if(v>66)continue;dot(g,q.x-30+h(i,n)*60+Math.sin(t*2+i)*5,q.y-70+v,i?'#8a9c5c':'#668a4c',Math.sin(t*5+i)>0?2:1,1);}};
  // Alguém fez um boneco de neve do tamanho de uma criança e pôs nele a única luva que tinha.
  const bola=(g,x,y,r)=>{const V=VERSAO.neve.relva;for(let j=-r;j<=r;j++){const l=R(Math.sqrt(r*r-j*j));for(let i=-l;i<=l;i++){const k=3.6-i/r*1.3-j/r*1.7+(h(i+r,j,3)-.5)*.7,b=Math.abs(i)===l||j===r;dot(g,x+i,y+j,b?'#16243e':css(V[clamp(F(k),1,5)]));}}};
  D.hallBonequinho=(g,q,p,t)=>{const x=R(q.x),y=R(q.y),v=Math.sin(t*1.6);g.fillStyle='rgba(6,10,24,.45)';for(let j=-4;j<=4;j++){const l=R(15*Math.sqrt(1-j*j/20));g.fillRect(x-l,y+j,l*2,1);}
    bola(g,x,y-9,11);for(let i=0;i<13;i++){dot(g,x+9+i,y-15-R(i*.55),'#1c1218',2,3);dot(g,x+9+i,y-15-R(i*.55),'#5e4632',2,1);dot(g,x-10-i*.8,y-14+R(i*.3),'#1c1218',2,3);dot(g,x-10-i*.8,y-14+R(i*.3),'#5e4632',2,1);}
    const a=x+22,b=y-26+R(v*.6);dot(g,a-3,b-5,'#4a0e14',8,11);dot(g,a-2,b-4,'#b8302c',6,7);dot(g,a-2,b-4,'#e85c48',3,3);dot(g,a+4,b,'#4a0e14',4,5);dot(g,a+4,b+1,'#b8302c',2,3);dot(g,a-3,b+3,'#16243e',8,4);dot(g,a-2,b+4,'#dcebf4',6,2); // a luva
    bola(g,x,y-25,8);dot(g,x-4,y-27,'#0c1220',2);dot(g,x+2,y-27,'#0c1220',2);dot(g,x-1,y-24,'#c8743c',5,2);dot(g,x+3,y-23,'#8a4424',2,1);for(let i=-2;i<3;i++)dot(g,x+i,y-21+(Math.abs(i)<2?1:0),'#24324c');
    for(let i=-7;i<=7;i++){const d=R(Math.sqrt(49-i*i)*.3);dot(g,x+i,y-18+d,'#243c5c',1,4);dot(g,x+i,y-18+d,i%4?'#4c7c9c':'#a8d0dc',1,3);}for(let i=0;i<9;i++)dot(g,x-7-R(i*.4+v*i*.12),y-16+i,i%4?'#3c6484':'#a8d0dc',3,1);
    glow(g,x,y-20,30,'#9cc4e8',.12);};
  // Uma janela sem casa: batente de madeira, a cortina que respira e a vela no peitoril.
  const janela=(()=>{const c=document.createElement('canvas');c.width=60;c.height=84;const g=c.getContext('2d'),M=MADEIRA,x=30,y=76;g.fillStyle='rgba(6,6,20,.5)';for(let j=-5;j<=5;j++){const l=R(23*Math.sqrt(1-j*j/30));g.fillRect(x-l,y+j,l*2,1);}
    const viga=(a,b,w,q)=>{dot(g,a-1,b-1,INK,w+2,q+2);for(let j=0;j<q;j++)for(let i=0;i<w;i++)dot(g,a+i,b+j,css(M[clamp(F(3.2-(w>q?j/q:i/w)*2+(h(w>q?i>>3:i,w>q?j:j>>3,a)-.5)*1.3),1,5)]));};
    viga(x-19,y-62,5,62);viga(x+14,y-62,5,62);viga(x-22,y-68,44,6);for(let i=0;i<48;i++){const v=R(7*Math.sin(i/47*Math.PI));dot(g,x-24+i,y-69-v,INK,1,v+3);dot(g,x-24+i,y-68-v,css(M[i<24?4:3]),1,2);dot(g,x-24+i,y-66-v,css(M[2]),1,Math.max(0,v-1));}
    viga(x-1,y-61,2,36);viga(x-14,y-45,28,2);viga(x-25,y-26,50,5);for(let i=0;i<4;i++)viga(x-14+i*7,y-20,6,14+(i%2)*2);return c;})();
  D.hallJanelinha=(g,q,p,t)=>{const x=R(q.x),y=R(q.y),f=pisca(t,2),v=Math.sin(t*1.1);glow(g,x,y-40,40,'#ffc878',.2+.06*f);g.globalAlpha=.3+.05*f;dot(g,x-14,y-61,'#ffcf80',28,35);g.globalAlpha=1;g.drawImage(janela,x-30,y-76);
    for(const s of[-1,1])for(let j=0;j<33;j++){const l=9-Math.sin(j/33*Math.PI)*3.4+(j>24?(j-24)*.32:0)+v*.9*j/33,a=s<0?x-14:x+14-l;for(let i=0;i<l;i++)dot(g,a+i,y-61+j,(F(i+j*.14)%3===0)?'#8c7cae':j%8===7?'#e8dcf0':'#b8a8d0');}
    dot(g,x-5,y-28,INK,11,3);dot(g,x-4,y-28,'#c8a45c',9,1);dot(g,x-4,y-27,'#7c5a30',9,1);dot(g,x-3,y-38,INK,6,10);dot(g,x-2,y-37,'#e8dcc0',4,9);dot(g,x+1,y-37,'#b8a888',1,9);dot(g,x-2,y-35,'#fff6dc',1,5);labareda(g,x,y-38,2.4,9+f*2,t,1);glow(g,x,y-43,17,'#ffd890',.42+.12*f);};
  Object.assign(Hall.COVER,{hallJanelinha:[24,72],hallBonequinho:[16,38],hallCaldeirao:[28,68],hallForja:[44,150],hallBigorna:[14,34],hallLampiao:[14,62],hallArvorinha:[44,116],hallRedoma:[20,52]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  // O clarão da fogueira treme no chão, em anéis de pontos.
  function floorLive(g,w,o,t,view){
    const q=pe(o,FX,FY);if(!seen(q,view,160))return;const f=pisca(t,1);
    for(let i=0;i<110;i++){const a=h(i,1)*TAU,r=30+h(i,2)*(60+14*f),k=Math.sin(t*(2+3*h(i,3))+i*2.1);if(k<.15)continue;const p=pe(o,FX+Math.cos(a)*r,FY+Math.sin(a)*r);g.globalAlpha=(.3-.0022*r)*k;dot(g,p.x,p.y,i%3?'#ff9a4a':'#ffd078',2+i%2,1);}g.globalAlpha=1;
  }
  // As lanternas do nome: um varal do poste até a árvore, que o vento embala.
  function varal(g,w,o,t){
    const L=w.room.props.find(p=>p.kind==='hallLampiao'),A=w.room.props.find(p=>p.kind==='hallArvorinha');if(!L||!A)return;const a=P(o,L.x,L.y,altura(L.x,L.y)+62),b=P(o,A.x,A.y,altura(A.x,A.y)+62);a.x+=2;b.x-=9;
    const em=k=>({x:a.x+(b.x-a.x)*k+Math.sin(t*.9+k*3)*1.2*Math.sin(k*Math.PI),y:a.y+(b.y-a.y)*k+Math.sin(k*Math.PI)*13});let u=null;
    for(let i=0;i<=90;i++){const p=em(i/90);if(!u||R(p.x)!==R(u.x)||R(p.y)!==R(u.y))dot(g,p.x,p.y,i%4?'#6c5438':'#a88858');u=p;}
    [['#ffb04c','#fff0b0'],['#f07c4c','#ffd8a0'],['#ffb04c','#fff0b0'],['#e8c45c','#fff6c8']].forEach(([c,l],i)=>{const p=em(.27+i*.2),x=R(p.x+Math.sin(t*1.5+i*1.7)*1.3),y=R(p.y),f=pisca(t,i*3);dot(g,p.x,y+1,'#6c5438',1,2);glow(g,x,y+7,17,'#ffb45c',.26+.08*f);
      dot(g,x-2,y+3,'#3a2620',5,1);dot(g,x-3,y+4,'#3a2620',7,6);dot(g,x-2,y+4,c,5,6);dot(g,x-1,y+5,l,3,4);dot(g,x-2,y+7,'#8a4c2c',5,1);dot(g,x-1,y+7,c,3,1);dot(g,x-2,y+10,'#3a2620',5,1);dot(g,x,y+11,c,1,2);});
  }
  // Luz que multiplica: a noite tinge tudo e cada fogo devolve a cor inteira do que alcança, sem névoa por cima.
  const NOITE={mata:'#8c96b4',vidro:'#968eb6',neve:'#8a9cc4',noite:'#7e80ae'};let mapa=null;
  function luz(g,w,o,view,t){
    const LU=root.AuroraLumen,M=root.AuroraRoomModel;if(!mapa){mapa=document.createElement('canvas');}if(mapa.width!==view.w||mapa.height!==view.h){mapa.width=view.w;mapa.height=view.h;}
    const m=mapa.getContext('2d');m.globalCompositeOperation='source-over';m.globalAlpha=1;m.fillStyle=NOITE[w.room.ilha];m.fillRect(0,0,view.w,view.h);m.globalCompositeOperation='lighter';
    for(const l of w.studyLights){if(l.soft)continue;const q=P(o,l.x,l.y,altura(l.x,l.y)+l.z*.5),r=R(l.radius*M.K*1.45*(1+.03*Math.sin(t*7+l.x)));LU.drawDisc(m,q.x,q.y,LU.disc(l.color,r,R(r*.72),[[0,.95],[.3,.66],[.62,.3],[1,0]],8));}
    m.globalCompositeOperation='source-over';g.save();g.globalCompositeOperation='multiply';g.drawImage(mapa,0,0);g.restore();
    if(w.room.ilha==='mata')for(const [i,[lon,lat]]of LUMES.entries()){const c=P(o,C.x,C.y),p=noGlobo(c.x,c.y,lon,lat);glow(g,p.x,p.y-2,15,'#ffbe68',.24+.07*Math.sin(t*1.1+i*2));}
    if(w.room.ilha==='noite')janelas(g,o,t);
    if(w.room.ilha==='vidro')for(const [i,[lon,lat,l]]of CRISTAIS.entries()){const c=P(o,C.x,C.y),p=noGlobo(c.x,c.y,lon,lat);glow(g,p.x,p.y+l*.5,17,'#e08cc0',.16+.06*Math.sin(t*.9+i));}
  }
  // Cada janela da cidade tem a sua hora: umas ficam, outras se apagam e tornam a acender.
  function janelas(g,o,t){const c=P(o,C.x,C.y);CASAS.forEach((k,i)=>k.janelas.forEach(([u,v],j)=>{const s=Math.sin(t*(.13+.1*h(i,j,3))+h(i,j)*9);if(s<-.1)return;const p=noGlobo(c.x,c.y,k.lon,k.lat),a=Math.min(1,(s+.1)*6)*(.9+.1*pisca(t,i+j));g.globalAlpha=a;dot(g,R(p.x)+u,R(p.y)-v,'#ffc868',2,3);dot(g,R(p.x)+u,R(p.y)-v,'#fff0b8',1,2);g.globalAlpha=1;glow(g,R(p.x)+u+1,R(p.y)-v+1,11,'#ffb858',.36*a);}));}
  // Poeira de estrela que gira devagar em volta do planeta: passa por trás e volta pela frente.
  function live(g,w,o,view,t){
    if(w.room.ilha==='neve')root.AuroraSnowbound?.flocos(g,o,t,view); // neva de leve
    if(w.room.ilha==='mata')varal(g,w,o,t);
    if(w.room.ilha==='vidro')for(let i=0;i<9;i++){const u=(t*.05+h(i,81))%1,p=pe(o,110+h(i,82)*170*u,122+h(i,83)*150*u,34*(1-u)+6*Math.sin(t*1.6+i));g.globalAlpha=Math.min(1,u*6,(1-u)*5);dot(g,p.x,p.y,i%3?'#f0a08c':'#ffd8c0',Math.sin(t*4+i*2)>0?2:1,1);}g.globalAlpha=1;
    const q=P(o,C.x,C.y);for(let i=0;i<26;i++){const a=t*(.07+.05*h(i,1))+h(i,2)*TAU,r=LARG*(1.08+.22*h(i,3)),y=Math.sin(a)*r*.3;if(y<6)continue;const s=Math.sin(t*1.7+i*2);g.globalAlpha=.35+.4*Math.max(0,s);dot(g,q.x+Math.cos(a)*r,q.y+18+y,i%4?'#c8d8e8':'#ffe8b8',s>.7?2:1,1);}g.globalAlpha=1;
  }
  root.AuroraCampArt={bake,ceu,tone:()=>TERRA[2],dress(){},floorLive,live,luz,put};
})(window);

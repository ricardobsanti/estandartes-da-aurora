/* Arte da Galeria dos Retratos (lab-gallery.js): ameixa e ouro velho. Papel adamascado, assoalho em espinha e quatro molduras que acompanham a
 * inclinação da parede. Cada quadro é pintado em três estados (cinza, meia cor e inteiro), com o guardião tirado da folha dele no jogo. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabGallery,Hall=root.AuroraHall,Art=root.AuroraTurnBattleArt,Sheets=root.AuroraBossSheets,M=root.AuroraRoomModel,K=Lab.kit,{Mec,EP}=K,{cubo,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,ease,css,tela,glow,mundo,elipse,torno,peca,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,PAU,Neve}=K;
  const AMEIXA=ramp('0e0a14 1c1426 2f213b 483452 6c5072 a484a0'),VINHO=ramp('16070e 2e0e1a 4c1826 702a34 98484a c88a74'),OURO=ramp('1c120c 4a301a 7c5628 b0843c dcb45c fbe6a4'),LINHO=ramp('2a2430 544a56 857a80 b0a49e d4c8b8 f2eada');
  const AZUL=ramp('0a1216 14242c 1f3a44 30545e 4c7c80 84b4ac'),VERDE=ramp('08120f 12241c 1e4030 306248 54906a 98c890'),ROCHA=ramp('12141c 262a34 40464e 60686a 8a9088 bcc0ac'),NOITE=ramp('0a0e20 141c38 223056 38507c 6084ac b4d4e8'),FLOR=ramp('4a1a34 8c3458 cc6488 f0a8b8'),MARROM=ramp('140c0a 2c1c14 4a3020 6c4a30 947048 c0a070');

  /* ---------- Pinturas ---------- */
  const IW=92,IH=72,B=6,W=IW+B*2,H=IH+B*2;
  // Onde fica o rosto na folha do guardião, onde ele cai no quadro e o tamanho da mancha que o cobre.
  const BUSTO={vigia:{c:[68,47],em:[62,28],r:[10,12]},regente:{c:[69,44],em:[63,30],r:[14,11]},cerval:{c:[73,58],em:[47,38],r:[15,9],flip:true},guardia:{c:[79,37],em:[62,28],r:[9,12]}};
  const mist=(a,b,k)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*k),px=(z,x,y,c)=>{z.fillStyle=css(c.map(R));z.fillRect(x,y,1,1);},tom=(r,v)=>r[clamp(F(v),0,5)],dith=(x,y)=>((x&1)*2+(y&1)*3)%4/4-.4;
  const CENA={
    vigia(x,y,n){ // salão do Arquivo: um braseiro apagado; só a luz dele mostra que o arco perdeu as pedras de cima
      const a=Math.atan2(y-24,x-18),d=Math.hypot(x-18,y-24),luz=n?clamp(1.25-Math.hypot(x-18,(y-44)*.8)/34):0,e=dith(x,y);
      const anel=y<24?d>=11&&d<=16:Math.abs(x-18)>=11&&Math.abs(x-18)<=16&&y<66,falta=y<24&&a>-2.35&&a<-.72;
      if(anel&&!(falta&&n<2))return tom(ROCHA,(y<24?((a+4)*3%1<.12?.4:2.2):y%8<1?.4:2)+(x<18?.6:-.3)+luz*2+e);
      if(d<11&&y<24||Math.abs(x-18)<11&&y>=24&&y<66){const s=(y+2)%11;return s<2?tom(PAU,1+luz*2+e):tom(h(F(x/3),F((y+2)/11))>.5?AZUL:VINHO,.6+h(F(x/3),F(y/11),4)*1.6+luz*1.6+(x%3<1?-1:0));}
      if(anel&&falta&&n)return tom(AZUL,h(x>>1,y>>1)>.7?1:0);
      if(y>=66)return tom(AZUL,(x+y)%12<1?.3:1.2+luz*2+e);if(n<2&&y>61&&((x>1&&x<7)||x>26&&x<33))return tom(ROCHA,1.6+luz*2+(y<63?1:0));
      const j=F(y/7),k=(x+(j&1)*6)%12;return tom(AZUL,(y%7<1||k<1?.2:1.3+h(F((x+(j&1)*6)/12),j)*.9)+luz*1.8-x*.006+e*.6);},
    regente(x,y,n){ // estufa: um vaso vazio; depois da terra vê-se que o broto secou
      const e=dith(x,y),arc=Math.abs(Math.hypot(x-46,y-70)-62)<1.2,v=x%15<1||arc||Math.abs(y-24)<.6;if(y>=64)return tom(MARROM,(x+y*2)%17<1?0:1.2+e);
      if(v)return tom(VERDE,arc?3.4:2.6);const f=smooth(x+20,y+4,13,8);return tom(VERDE,1+(f-.3)*2.4+(n>1?.8:0)+(64-y)*.012+((x+y)%15<3?.6:0)+e*.8);},
    cerval(x,y,n){ // paredão da cachoeira, tapado pela névoa; sem ela, vê-se o leito seco
      const e=dith(x,y),b=34+(smooth(x,y,9,2)-.5)*12-(y>40?(40-y)*.5:0);let c;
      if(x<b){c=tom(ROCHA,1.4+smooth(x*1.4,y*.6,7,5)*2.2-(x>b-3?1:0)+(smooth(x,y,4,9)>.72?-1:0)+e*.7);if(smooth(x,y,8,14)>.63)c=tom(VERDE,2+e*1.4+(y<30?1:0));const leito=Math.abs(x-17-Math.sin(y*.12)*2);if(leito<7&&y>5&&y<56)c=n>1?tom(NOITE,3.4+Math.sin(x*1.9+y*.12)*1.2+(y%13<3?.6:0)):tom(MARROM,1.2+smooth(x*2,y,5,6)*1.8-(leito>5.4?1:0));}
      else c=tom(n>1?NOITE:ROCHA,(n>1?2.6:1.8)+smooth(x,y,22,7)*1.6-(y>44?1:0)+e);
      if(y>54){c=x<44?n>1?tom(NOITE,3+Math.sin(x*.5+y*1.7)*1.4+(y<58&&x<27?2:0)):tom(MARROM,1+smooth(x,y*2,6,3)*2-((x*3+y*5)%19<2?1:0)):tom(VERDE,1.3+smooth(x,y,5,2)*2+e);}
      if(!n&&x<46){const q=smooth(x*1.1+9,y*1.7+20,13,3)+(y>58?-.35:0)-(x>34?(x-34)*.05:0);if(q>.2)return tom(LINHO,1+q*3+e*.8);}return c;},
    guardia(x,y,n){ // a casa na montanha: a nevasca cobre a janela; dentro dela há uma vela por acender
      const e=dith(x,y),mont=30+Math.abs((x-58)%60)*.42+smooth(x,3,9,4)*7,luz=n>1?clamp(1.2-Math.hypot(x-19,y-50)/27):0;let c=y>mont?tom(NOITE,2+(smooth(x,y,7,3)>.5?1:0)+(y-mont<4?2:0)+e*.6):h(x,y,6)>.986?[230,236,246]:tom(NOITE,.6+y*.045+e*.8);
      if(y>61)c=mist(tom(NOITE,4.2+smooth(x,y*2,9,3)*1.4+e*.6),[255,214,130],luz*.8);
      const T=33-(17-Math.abs(x-19))*.62;if(x>1&&x<37&&y>T&&y<=33)c=y<T+4?[222,236,246]:tom(PAU,1.4+(y%3<1?-1:0)+e);
      if(x>4&&x<34&&y>33&&y<63){c=tom(PAU,(y%6<1?.4:1.8+h(F(y/6),F(x/13))*.9)+luz*1.2+e*.5);const a=Math.abs(x-19),b=Math.abs(y-48);if(a<10&&b<10){c=a>8||b>8?tom(PAU,3.6):a<1||b<1&&n<2?tom(PAU,2.6):n>1?mist([255,226,140],[226,128,52],clamp(Math.hypot(a,b+2)/11)):tom(NOITE,.4+(x+y)%9*.12);if(y===57||y===58)c=[232,240,248];}
        if(n){if(x>=17&&x<=20&&y>47&&y<56)c=n>1?[250,240,214]:tom(LINHO,3.2-(x-17)*.5);if(y>54&&y<57&&x>14&&x<24)c=tom(OURO,n>1?4:2.4);if(n>1&&Math.hypot((x-18.5)*1.6,y-44)<3.6)c=[255,250,216];}
        if(n>1&&x>23&&x<27&&y>52&&y<57)c=[196,48,54];}
      if(!n&&x<48){const q=smooth(x+y*.9,y-x*.5+40,8,2)*.7+smooth(x*2+y,y*2+9,5,7)*.5-(x>36?(x-36)*.05:0);if(q>.34)return tom(LINHO,1.6+q*3.4+((x+y*2)%7<2?1:0));}return c;}
  };
  function vaso(z,n){ // o canteiro da estufa, com o que cresce (ou não) nele
    for(let j=0;j<15;j++){const w=13-j*.28;for(let i=-R(w);i<=w;i++)px(z,18+i,50+j,tom(MARROM,(j<3?4:3)-(i+w)/w*.9+(j===3?-2:0)));}for(let j=-3;j<=3;j++)for(let i=-11;i<=11;i++)if((i/11.4)**2+(j/3.4)**2<1)px(z,18+i,50+j,n?tom(MARROM,1+h(i,j)*1.6):[6,8,8]);
    if(!n){for(let i=0;i<9;i++)px(z,5+i,63-(i%3),tom(MARROM,3));return;}
    if(n===1){for(let v=0;v<16;v++){const X=18+R(Math.max(0,v-9)**1.35);px(z,X,49-Math.min(v,11)+Math.max(0,v-12),tom(MARROM,3.4));}for(const [i,j]of[[23,42],[25,43],[27,45],[16,46],[15,47]])px(z,i,j,tom(MARROM,4.4));return;}
    for(const s of[-1,0,1])for(let v=0;v<30-Math.abs(s)*7;v++){const X=18+s*v*.42+Math.sin(v*.3+s)*2,Y=49-v;px(z,R(X),Y,VERDE[2]);if(v%4===1)for(let k=0;k<6;k++)for(const d of[-1,1]){px(z,R(X+d*k),R(Y-Math.sin(k*.55)*2.6),VERDE[k<3?4:3]);px(z,R(X+d*k),R(Y+1-Math.sin(k*.55)*2),VERDE[3]);}}
    for(const [X,Y]of[[18,18],[7,27],[29,26],[13,35],[25,38]])for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const d=Math.hypot(i,j);if(d<3.4&&!(Math.abs(i)===Math.abs(j)&&d>2))px(z,X+i,Y+j,d<1?[255,232,160]:FLOR[clamp(3-F(d*.7+(i+j>1?1:0)),0,3)]);}
  }
  const telas=new Map();
  function pintura(id,n,vazio){
    const ch=id+n+(vazio?'v':'');let c=telas.get(ch);if(c)return c;const f=Sheets.cell(id,'idle1',0);if(!f)return null;
    c=tela(IW,IH);const z=c.getContext('2d',{willReadFrequently:true}),b=BUSTO[id];for(let y=0;y<IH;y++)for(let x=0;x<IW;x++)px(z,x,y,CENA[id](x,y,n));if(id==='regente')vaso(z,n);
    if(id==='vigia'){for(let j=0;j<20;j++){const w=j<7?9-j*.7:j>16?6:1.4;for(let i=-R(w);i<=w;i++)px(z,18+i,47+j,tom(OURO,(j<2?4:2.6)-i*.12-(j>7&&j<17?.6:0)));}if(n)for(let j=0;j<17;j++){const w=6.4*Math.sin((1-j/17)*2.5)*(1-j/22);for(let i=-R(w);i<=w;i++)px(z,18+i+R(Math.sin(j*.5)*1.6),46-j,Math.abs(i)<w*.45&&j<10?[255,240,180]:Math.abs(i)<w*.8?[250,168,66]:[212,84,38]);}}
    if(!vazio){
      const t=tela(IW,IH),q=t.getContext('2d');q.imageSmoothingEnabled=false;if(b.flip){q.translate(b.em[0]+b.c[0],b.em[1]-b.c[1]);q.scale(-1,1);}else q.translate(b.em[0]-b.c[0],b.em[1]-b.c[1]);q.drawImage(f,0,0);
      if(n<2){const s=t.getContext('2d');s.setTransform(1,0,0,1,0,0);for(let j=-b.r[1];j<=b.r[1];j++)for(let i=-b.r[0]-1;i<=b.r[0]+1;i++){const d=(i/b.r[0])**2+(j/b.r[1])**2+(h(j,3)-.5)*.3;if(d>1)continue;px(s,b.em[0]+i,b.em[1]+j,tom(LINHO,2.6+h(F(j/2),1)*1.6+(h(F(i/5),j)-.5)*1.1-(d>.8?1:0)-i*.05));}} // a mancha: pinceladas de linho por cima do rosto
      z.drawImage(t,0,0);
    }else{for(let i=0;i<150;i++){const a=h(i)*TAU,r=Math.sqrt(h(i,2));px(z,R(b.em[0]+Math.cos(a)*r*20),R(44+Math.sin(a)*r*26),LINHO[1+i%3]);}}
    const im=z.getImageData(0,0,IW,IH),d=im.data;for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const i=(y*IW+x)*4,l=(d[i]*.3+d[i+1]*.56+d[i+2]*.14)/255,k=n===2?0:n===1?.42:.86,g=[38+l*188,30+l*172,46+l*166],rach=n<2&&Math.abs(smooth(x*1.3,y*1.3,11,id.length)-.5)<.012?-26:0,trama=(x+y&1)*4-2;for(let p=0;p<3;p++)d[i+p]=clamp(d[i+p]*(1-k)+g[p]*k*.82+rach+trama,0,255);}
    z.putImageData(im,0,0);telas.set(ch,c);return c;
  }
  function moldura(z,w,hh){for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const m=Math.min(x,y,w-1-x,hh-1-y);if(m>=B)continue;const lado=Math.min(x,w-1-x)<Math.min(y,hh-1-y),k=lado?y:x,luz=y===m||x===m&&x<w/2?1:-.7;px(z,x,y,m<1?OURO[0]:tom(OURO,(m===1?3.4:m===5?1.2:m===4?3:2.2+(k%8<4?1:-.6)*(m===2?1:.5))+luz*.8+(h(k,m)-.5)*.5));}
    for(const [X,Y]of[[0,0],[w-1,0],[0,hh-1],[w-1,hh-1]])for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){const x=X+i,y=Y+j,d=Math.hypot(i,j);if(x<0||y<0||x>=w||y>=hh||d>9)continue;px(z,x,y,d>8?OURO[0]:tom(OURO,2.4+Math.cos(d*1.6)*1.3-(i+j)*.06));}}
  const prontas=new Map();
  function quadro(id,n,vazio,lado){const ch=[id,n,vazio,lado].join();let c=prontas.get(ch);if(c)return c;const p=pintura(id,n,vazio);if(!p)return null;const f=tela(W,H),z=f.getContext('2d');moldura(z,W,H);z.drawImage(p,B,B);return prontas.set(ch,inclina(f,lado)),prontas.get(ch);}
  function inclina(f,lado){const w=f.width,q=w>>2,c=tela(w,f.height+(w>>1)+2),g=c.getContext('2d');for(let i=0;i<w;i++)g.drawImage(f,i,0,1,f.height,i,q+(lado==='n'?1:-1)*F((i-w/2)/2),1,f.height);c.q=q;return c;}
  D.hallLabRetrato=(g,q,p,t)=>{
    const w=mundo(),N=w?.room.lab,a=N?.quadros?.[p.i];if(!a)return;const lado=A.LUGAR[p.i].lado,fora=A.fora(w,p.i),x=R(q.x)-(W>>1),y0=R(q.y)-14-H,novo=quadro(a.id,a.etapa,fora,lado);if(!novo)return;const y=y0-novo.q,HH=novo.height;
    g.globalAlpha=.4;g.fillStyle='#05030a';for(let i=0;i<W;i+=2)g.fillRect(x+i+3,y0+4+(lado==='n'?1:-1)*F((i-W/2)/2),2,H);g.globalAlpha=1;
    const k=clamp((w.time-a.at)/.95),v=k<1?quadro(a.id,a.antes,false,lado):null;
    if(v&&k<1){g.drawImage(v,x,y);for(let b=0;b<W;b+=4){const m=R(HH*clamp(k*1.6-h(b,p.i)*.6));if(m)g.drawImage(novo,b,0,4,m,x+b,y,4,m);if(m&&m<HH)dot(g,x+b,y+m,a.etapa?EL[A.QUADROS[a.id][a.etapa-1]][4]:css(LINHO[2]),4,3+F(h(b,2)*5));}}
    else{g.drawImage(novo,x,y);if(a.etapa===1&&!fora&&a.t<A.TEMPO.seca*.6){const s=quadro(a.id,0,false,lado),m=1-a.t/(A.TEMPO.seca*.6);if(s)for(let b=0;b<W;b+=3){const z=R(HH*clamp(m*1.35-h(b,7)*.35));if(z)g.drawImage(s,b,0,3,z,x+b,y,3,z);}}} // a cor escorre de volta, de cima para baixo
    // Lâmpada de latão sobre a moldura.
    for(let i=0;i<13;i++)dot(g,q.x-6+i,y0-7+(lado==='n'?1:-1)*F((i-6)/2),css(OURO[i<4?4:2]),1,3);for(let v=0;v<6;v++)dot(g,q.x,y0-5+v,css(OURO[1]),2,1);
    glow(g,q.x,y0+34,a.etapa===2?66:46,a.etapa===2?'#f4cc88':a.etapa?EL[A.QUADROS[a.id][0]][4]:'#b8a0c8',a.etapa===2?.2+.03*Math.sin(t*2+p.i):.12);
    const e=a.fim==='erra'?clamp(1-(w.time-a.at)/.5):0;if(e)glow(g,q.x,y0+40,70,'#d84060',.5*e);
    if(a.etapa===2&&k<1){for(let i=0;i<12;i++)Mec.em(g,'faisca',k*1.5-h(i)*.5,q.x+(h(i,2)-.5)*W,y0+H*h(i,3)-k*14,{pal:'ouro'});for(const s of[-1,1])Mec.fita(g,v=>[q.x+s*W*.5*Math.cos(v*3.1-1.5),y0+H-v*H*1.15],k,{larg:4,pal:'ouro',comp:.5,passos:34});}
  };
  // O quinto quadro: pequeno, coberto. Só uma luva vermelha aparece por baixo do pano.
  let menina=null;D.hallLabCoberto=(g,q)=>{
    if(!menina){const f=tela(46,58),z=f.getContext('2d');for(let y=0;y<58;y++)for(let x=0;x<46;x++)px(z,x,y,tom(NOITE,1+smooth(x,y,12,3)*2));for(let j=0;j<16;j++)for(let i=0;i<20;i++)px(z,13+i,40+j,tom(AZUL,2+(i%5<1?-1:0)));for(let j=0;j<7;j++)for(let i=0;i<6;i++)if(!(j<2&&i%2))px(z,26+i,43+j,[176-i*8,42,50]);for(let j=0;j<6;j++)for(let i=0;i<5;i++)if(!(j<2&&i%2))px(z,16+i,43+j,[222,176,150]);moldura(z,46,58);
      for(let x=1;x<45;x++){const b=33+R(Math.sin(x*.32)*3+(x-20)*.12);for(let y=0;y<b;y++)px(z,x,y,y>b-2?VINHO[0]:tom(VINHO,2.1+Math.sin(x*.55+Math.sin(y*.09)*2)*1.3+(y<4?1.2:0)-y*.012));}menina=inclina(f,'n');}
    g.drawImage(menina,R(q.x)-23,R(q.y)-28-58-menina.q);};

  /* ---------- Chão e paredes ---------- */
  function tone(x,y,e){
    if(y>292&&y<380&&x>86&&x<754){const b=Math.min(y-292,380-y,x-86,754-x),gasto=smooth(x,y,26,8),n=Math.cos((x-86)*TAU/56)+Math.cos((y-336)*TAU/44);if(gasto>.8&&b>3)return AMEIXA[clamp(F(1+h(x>>1,y>>2)*2),0,3)];if(b<2)return VINHO[0];if(b>5&&b<9)return OURO[clamp(F(1.2+(((x+y)>>2)&1)+e*.5),1,2)];return VINHO[clamp(F(1.3+(Math.abs(n)<.22?1.3:n>1.2?.8:0)+(smooth(x,y,5,3)-.5)*1.4+e*.6-(gasto>.68?.8:0)),0,4)];}
    const i=F(x/42),j=F(y/42),a=x-i*42,b=y-j*42,v=i+j&1,c=v?a:b,l=v?b:a,k=F(c/14),f=c-k*14;if(f<1||l<1)return AMEIXA[0];return AMEIXA[clamp(F(1+h(i*3+k,j,5)*1.5+(smooth(v?x*3:x*.5,v?y*.5:y*3,8,k)-.5)*1.5+e*.6+(f<2.4?.7:0)),0,4)];
  }
  function floor(g,o,room){const b=room.bounds;for(let i=0;i<90;i++){const x=b.x0+12+h(i,71)*(b.x1-b.x0-24),y=b.y0+12+h(i,72)*(b.y1-b.y0-24),q=P(o,x,y),k=h(i,73);
      if(k<.4)for(let v=0;v<7;v++)dot(g,q.x+(h(i,v)-.5)*16,q.y+(h(i,v+9)-.5)*7,css(LINHO[1+v%2]),1+(v&1),1);
      else if(k<.7){const c=[VINHO,OURO,AMEIXA][i%3];elipse(g,q.x,q.y,5+h(i,4)*5,2+h(i,5)*2.4,css(c[1]));dot(g,q.x-3,q.y-1,css(c[3]),4,1);}
      else{for(let v=0;v<9;v++)dot(g,q.x+v,q.y-v*.4,css(PAU[v<6?3:1]),2,1);dot(g,q.x+9,q.y-5,css(LINHO[3]),3,2);}}} // lascas de tinta, pingos e pincéis largados
  function muro({u,v,m,d,longe,T}){
    if(v>T-9)return v>T-2?OURO[1]:v>T-4?OURO[3]:v>T-6?AMEIXA[0]:(u%10<5?OURO[2]:AMEIXA[2]);
    if(v<24){if(v>21)return PAU[4];if(v<3)return PAU[1];const a=u%26;if(a<2||a>23)return PAU[2];if(v<6||v>18)return PAU[v<6?1:3];return a<4||v<8?PAU[0]:PAU[clamp(F(1.3+(smooth(u*.4,v*2,6,3)-.5)*2),0,3)];}
    const n=Math.cos(u*TAU/24)+Math.cos((v+(F(u/24)&1)*0)*TAU/30),q=Math.abs(n-.35)<.24||n>1.5||Math.abs(n+1.3)<.12,s=smooth(u,v,30,7),r=smooth(u*.5,v*.25,9,4);if(r>.8&&v<T-20)return AMEIXA[0]; // papel rasgado em tiras
    return AMEIXA[clamp(F((q?2.5:1.2)+(s-.5)*1.4-(r>.74?.8:0)),0,4)];
  }

  /* ---------- Mobília ---------- */
  const banco=peca('gbanco',100,70,50,46,(z,x,y)=>{elipse(z,x,y+3,38,15,'rgba(5,3,8,.45)');cubo(z,x,y,20,6,7,PAU,(f,u,v)=>v<4&&u>4&&u<(f?36:9)?-2:0);cubo(z,x,y-7,21,7,6,VINHO,(f,u,v)=>f===2?(smooth(u,v,6,3)-.5)*1.4+(u%10<1||v%7<1?-1:.4):v<1?-2:u%10<1?-1:.3);for(let i=0;i<4;i++)dot(z,x-15+i*9,y-14+(i-1.5)*4-1,css(OURO[4]),1);});D.hallLabBanqueta=(g,q)=>banco(g,q);
  const busto=peca('gbusto',56,86,28,76,(z,x,y,v)=>{elipse(z,x,y+2,18,7,'rgba(5,3,8,.5)');cubo(z,x,y+3,9,9,20,AMEIXA,(f,u,k)=>f<2&&(k<3||k>17)?1.2:f<2&&u%9<1?-1:(smooth(u,k,5,f)-.5)*1.4+.5);
    const perfil=j=>v==='1'?(j<14?7+j*.5:j<34?15-(j-14)*.05:14.5+Math.sin(j)*.6):v==='2'?(j<8?3+j*.7:j<18?9:j<22?9-(j-18)*.5:j<30?8+(j-22)*1.05:16):(j<6?3+j*1.1:j<17?9.4:j<21?8.6:j<28?9+(j-21)*1:16);
    for(let j=0;j<42;j++){const w=perfil(j);for(let i=-R(w);i<=w;i++){const f=Math.sin(i*.75+Math.sin(j*.14+ +v)*2),b=j>38&&f<.1;if(b)continue;dot(z,x+i,y-62+j,css(Math.abs(i)>w-1?LINHO[0]:LINHO[clamp(F(3.1-i/w*1.3+f*(j>20?1.25:.5)-j*.014),1,5)]));}}
    const n=v==='1'?15:20,w=perfil(n);for(let i=-R(w);i<=w;i++){const Y=y-62+n+R(Math.sqrt(Math.max(0,1-(i/w)**2))*3);dot(z,x+i,Y,css(OURO[i%3?3:1]),1,3);dot(z,x+i,Y+3,css(LINHO[0]));}for(let k=0;k<13;k++){dot(z,x+3+Math.sin(k*.5),y-58+n+k,css(OURO[k%3?3:1]),2,1);dot(z,x-1-k*.2,y-58+n+k*.8,css(OURO[k%3?4:2]),2,1);}});D.hallLabBusto=(g,q,p)=>busto(g,q,String(p.v));
  const cavalete=peca('gcavalete',64,88,32,78,(z,x,y,v)=>{elipse(z,x,y+1,20,7,'rgba(5,3,8,.45)');for(const s of[-1,1])for(let k=0;k<66;k++){dot(z,x+s*(17-k*.2),y-k,css(PAU[s<0?4:2]),2,1);}for(let k=0;k<46;k++)dot(z,x-1,y-20-k,css(PAU[1]),2,1);for(let i=-17;i<=17;i++)dot(z,x+i,y-19,css(PAU[i<0?4:3]),1,4);
    for(let j=0;j<40;j++)for(let i=-15;i<=15;i++){const b=Math.abs(i)>14||j<1||j>38;let c=b?LINHO[1]:LINHO[clamp(F(3.6-j*.02+(smooth(i+40,j,6,+v)-.5)*1.4),2,5)];const d=Math.hypot(i/8,(j-17)/10);if(!b&&Math.abs(d-1)<.13)c=(v==='0'?VINHO:v==='1'?AZUL:AMEIXA)[3];if(!b&&v==='1'&&d<1&&smooth(i+30,j*2,5,3)>.62)c=AZUL[4];dot(z,x+i,y-59+j,css(c));}
    if(v==='2')for(let k=0;k<34;k++)dot(z,x-10+k*.6,y-52+k*.8,css(FUNDO[0]),2,2);dot(z,x+13,y-23,css(EL.water[3]),4,4);dot(z,x+7,y-23,css(VINHO[4]),4,4);});D.hallLabCavalete=(g,q,p)=>cavalete(g,q,String(p.v));
  Object.assign(Hall.COVER,{hallLabBusto:[17,64],hallLabCavalete:[19,64]});

  /* ---------- Sem-Rosto ---------- */
  // Casaca comprida que pinga tinta, moldura oval por cabeça e um pincel de cabo longo. A cor da tinta diz o elemento.
  function semrosto(g,x,y,e,t,{rosto=false,time=9}={}){
    const st=e.state,T=EL[e.el||'fire'],V=EL[e.antes||e.el||'fire'],muda=clamp((time-(e.mudaAt??-9))/.45),cor=v=>(muda<1&&v>muda*52?V:T),d=M.worldToScreen(e.dir||{x:0,y:1}),s=d.x<0?-1:1,and=st==='chase'||st==='idle',pas=(e.passo||0)*.12,b=and?Math.sin(pas*2)*1.2:Math.sin(t*2.2)*.8;
    const arma=st==='windup'?ease(clamp(e.t/.4)):0,corte=st==='lunge'?ease(clamp(e.t/.16)):0,cai=st==='stagger'?Math.sin(clamp(e.t/.4)*Math.PI)*4:0,inc=s*(and?2:0)+s*(corte*7-arma*4)-s*cai,f=e.forca||0,Y=y-3-b;
    if(!rosto){elipse(g,x,y,16+f,6+f*.4,'rgba(6,3,10,.5)');for(let i=0;i<5+f*3;i++){const u=(t*.7+h(i,3))%1;g.globalAlpha=1-u;elipse(g,x+(h(i,5)-.5)*26,y+1+(h(i,6)-.5)*7,2+u*3,1+u,T[3]);}g.globalAlpha=1;}
    const volta=frente=>{for(let i=0;i<f*2;i++){const a=t*2.6+i*TAU/(f*2),z=Math.sin(a);if(z>0!==frente)continue;const X=x+Math.cos(a)*21,Z=Y-26+z*7;dot(g,X-2,Z-2,T[1],5,5);dot(g,X-1,Z-2,T[4],3,3);}};if(!rosto)volta(false);
    const braco=(l,mao)=>{const X=x+inc*.8+l*7,Z=Y-33;for(let k=0;k<=10;k++){const u=k/10,q=X+(mao[0]-X)*u+Math.sin(u*3)*l*2,r=Z+(mao[1]-Z)*u;dot(g,q-2,r-1,css(AMEIXA[0]),5,5);dot(g,q-2,r-1,css(AMEIXA[l<0?4:3]),3,4);}dot(g,mao[0]-3,mao[1]-2,css(LINHO[1]),6,5);dot(g,mao[0]-2,mao[1]-2,css(LINHO[4]),3,3);};
    // Casaca: abas em três panos, com a tinta subindo da barra.
    for(let v=0;v<36;v++){const w=v<4?13:v<20?13-(v-4)*.32:v<30?7.8+(v-20)*.18:9.6-(v-30)*.9,X=x+inc*v/36;for(let i=-R(w);i<=w;i++){const bainha=v<3+Math.abs(Math.sin(i*.9+t*2.4+pas))*3;if(v<1&&Math.sin(i*1.4)>.2)continue;const n=i/w,fold=Math.sin(i*.8+v*.05+(and?Math.sin(pas)*.6:0)),tinta=v<9+Math.sin(i*1.3+3)*5+f*4;let c=clamp(F(2.6-n*s*-.9+fold*(v<20?.9:.2)+v*.018),1,5);
        dot(g,X+i,Y-v,Math.abs(i)>w-1?css(AMEIXA[0]):tinta||bainha?cor(v)[clamp(c,1,4)]:Math.abs(i-s)<1.2?css(OURO[v%5<2?4:1]):v>19&&Math.abs(Math.abs(i-s)-3.4)<1.2?cor(v)[3]:css(AMEIXA[clamp(c,1,4)]));}}
    for(let i=0;i<5;i++){const u=(t*.8+i*.23)%1;dot(g,x-10+i*5,Y+u*3-1,T[4],1,2+F(u*2));}
    // Pincel comprido: descansa, recua e corta.
    const m=rosto?[x-8,Y-18]:[x+inc+s*(9+corte*12-arma*15),Y-24-arma*13+corte*8],ang=rosto?-1.7:s>0?-1.25-arma*1.1+corte*2.2:-Math.PI+1.25+arma*1.1-corte*2.2,dx=Math.cos(ang),dy=Math.sin(ang);
    const pincel=()=>{for(let k=-13;k<24;k++){const X=m[0]+dx*k,Z=m[1]+dy*k;dot(g,X-1,Z,css(PAU[0]),3,2);dot(g,X-1,Z-1,css(k>16?OURO[4]:PAU[3]),2,2);}for(let k=0;k<9;k++){const w=3.4*Math.sin((k+1)/10*Math.PI)+.6;for(let i=-w;i<=w;i+=.8)dot(g,m[0]+dx*(24+k)-dy*i,m[1]+dy*(24+k)+dx*i,T[clamp(F(4-Math.abs(i)*.7),1,5)],2,2);}};
    braco(-s,[x-s*11+inc*.5,Y-17+(st==='veste'?-24:0)]);if(arma)pincel();
    // Babados e a cabeça: moldura oval com linho em branco.
    const hx=x+inc*1.15,hy=Y-47-(st==='veste'?1:0);for(let j=0;j<5;j++)for(let i=-7;i<=7;i++)if((i+j&1)||j<3)dot(g,hx+i,Y-37+j-Math.abs(i%3),css(LINHO[clamp(4-j+(i%3?0:1),1,5)]));
    for(let j=-14;j<=14;j++)for(let i=-11;i<=11;i++){const q=(i/11)**2+(j/14)**2;if(q>1.02)continue;const r=(i/7.4)**2+(j/10.2)**2;let c;if(r>1)c=q>.9?OURO[0]:OURO[clamp(F(3.1-i*.08-j*.09+((Math.atan2(j,i)*4+20)%1<.35?-1.2:0)),1,5)];else{c=LINHO[clamp(F(3.9-i*.07-j*.05+(i+j&1?.25:-.25)-(r>.82?1.4:0)),1,5)];}dot(g,hx+i,hy+j,css(c));}
    for(let k=0;k<17;k++){const X=hx-6+k*.72,Z=hy+5-k*.62+Math.sin(k*.5)*1.4,w=2+Math.sin(k/16*Math.PI)*2.4;dot(g,X,Z-w/2,cor(47)[k%5===2?5:k%3?4:3],2,w);if(k%5===1)dot(g,X,Z+w/2,cor(47)[3],1,3+((t*3+k)%4));}  // uma pincelada fresca no lugar do rosto
    for(const [i,j]of[[0,-15],[-1,-16],[1,-16]])dot(g,hx+i-1,hy+j,css(OURO[4]),3,2);
    if(!arma)pincel();braco(s,m);if(!rosto)volta(true);
    if(corte&&corte<1.01&&e.t<.24)for(let k=0;k<26;k++){const a=(s>0?-1.9:-Math.PI+1.9)+s*k*.1*corte,r=30+Math.sin(k*.8)*2;for(let w=0;w<5;w++)dot(g,x+s*6+Math.cos(a)*(r-w*1.7),Y-20+Math.sin(a)*(r-w*1.7)*.8,T[clamp(4-w+(k>18?1:0),1,5)],3,2);}
  }
  Art.register('semrosto',{rosto:g=>{g.save();g.beginPath();g.rect(0,0,24,24);g.clip();semrosto(g,12,64,{state:'parado',el:'fire',dir:{x:1,y:0},t:0},.5,{rosto:true});g.restore();},head:[0,-66],draw(g,e,q,w,reduced){
    const N=w.room.lab,t=reduced?0:w.time,x=R(q.x),y=R(q.y),sai=e.state==='sai'?clamp(e.t/A.TEMPO.sai):1,k=e.dying>=0?clamp(e.dying/.6):0,T=EL[e.el||'fire'];g.save();
    if(e.state==='sai'){const p=A.LUGAR[e.moldura];g.globalAlpha=sai;g.beginPath();g.rect(x-50,y-90,100,94*sai);g.clip();for(let i=0;i<14;i++)dot(g,x+(h(i)-.5)*30,y-80+h(i,2)*90*sai,T[4],2,5);if(p)y;}
    if(k)g.globalAlpha=1-k;if(!k||k<.7)semrosto(g,x,y+(k?k*14:0),e,t,{time:w.time});g.restore();
    if(e.state==='veste'&&e.quer!==undefined){const p=A.LUGAR[e.quer],o={x:x,y:y},m=M.worldToScreen({x:p.x-e.x,y:p.y-e.y}),X=o.x+m.x,Z=o.y+m.y-54;for(let i=0;i<5;i++)Mec.fita(g,u=>{const c=Math.sin(u*Math.PI)*(i-2)*13;return[X+(x-X)*u+c,Z+(y-52-Z)*u+c*.4];},(t*.95+i/5)%1,{larg:i%2?3:4.6,pal:'ouro',comp:.5,passos:34});glow(g,x,y-50,30,'#f4cc88',.3+.4*clamp(e.t/A.TEMPO.veste));}
    const forte=w.time-(e.forteAt??-9),mu=w.time-(e.mudaAt??-9);if(forte<.6){const u=forte/.6;glow(g,x,y-30,46,T[4],.6*(1-u));Mec.anel(g,x,y-28,46*(1-u)+4,T[4],1-u*.3,{larg:5,sq:.7});for(let i=0;i<5;i++)Mec.fita(g,v=>{const a=i*TAU/5+v*3,r=50*(1-v);return[x+Math.cos(a)*r,y-28+Math.sin(a)*r*.7];},u,{larg:4,pal:EP[e.el],comp:.5,passos:24});}else if(mu<.35)for(const s of[-1,1]){Mec.em(g,'leque'+(s>0?1:0),mu/.35,x+s*6,y-24,{pal:EP[e.antes||e.el],flip:s<0});Mec.em(g,'respingo',mu/.35,x+s*10,y-30,{pal:EP[e.antes||e.el]});}
    if(w.time-(e.hitAt??-9)<.07)glow(g,x,y-30,34,'#ffffff',.45);if(k){const pal=EP[e.el||'fire'];Mec.em(g,'mergulho',k,x,y+2,{pal});Mec.em(g,'estilhaco'+e.id%2,k*1.1-.1,x,y-10,{pal:'bronze'});}}});

  /* ---------- Vida ---------- */
  function live(g,w,o,view,t){for(let i=0;i<34;i++){const u=(t*(.03+.03*h(i,2))+h(i))%1,q=P(o,60+h(i,3)*720,90+h(i,4)*490,100-u*96);g.globalAlpha=Math.sin(u*Math.PI)*.5;dot(g,q.x+Math.sin(t*.5+i)*9,q.y,css(LINHO[3]),1);}g.globalAlpha=1;}
  Lab.registra('galeria',{pal:AMEIXA,alto:118,vao:88,tone,floor,muro,floorLive(){},live});
  root.AuroraLabGalleryArt={semrosto,pintura};
})(window);

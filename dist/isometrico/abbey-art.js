/* Arte do Mosteiro do Silêncio (Capítulo IV): pedra talhada azul de noite, janelas em lança, neve que entrou pelo teto. As salas estão em
 * abbey-room.js, as regras em abbey-rules.js e as peças em tools/battle-frames/mosteiro.py (assets/mosteiro.png). Vivos: as sombras que a chama
 * projeta, os olhos do chão, a geada que se fecha em volta de um sino batido, a troca de tempo do refeitório e a procissão. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraAbbeyRooms,Atlas=root.AuroraAbbeyAtlas,Neve=root.AuroraSnowbound,M=root.AuroraRoomModel,Px=root.AuroraPixels,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit;
  const {smooth}=Px,{NEVE,GELO,css,laje,pingente,nevoa}=Neve,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,src=document.currentScript?.src||location.href,suave=k=>k*k*(3-2*k);
  const ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const PEDRA=ramp('0c1022 171e34 242e4a 364260 4e5c7c 6e7e9c 94a4be'),MORNA=ramp('1c1420 33232a 4e3634 6c4c40 8c6850 ae8a66 d4b488'),NOITE=ramp('0a1230 122048 1e3468 34548c 6c94c0 c4e0f0'),VITRO=ramp('5a2430 a04434 e08c44 f8cc74 fff0c0 3c5c8c'),LENHO=ramp('140e16 2a1c22 463030 6a4a3e 906a50 b48e68 d8b888');
  const ALTO=168,sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/mosteiro.png?v=0.63.1',src).href;
  function put(g,name,i,x,y,vira){if(!ready)return;const q=Atlas[name][i];if(!q)return;if(vira){g.save();g.translate(R(x),R(y));g.scale(-1,1);g.drawImage(sheet,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);g.restore();}else g.drawImage(sheet,q[0],q[1],q[2],q[3],R(x)+q[4],R(y)+q[5],q[2],q[3]);}
  const glow=(g,x,y,r,c,a)=>a>0&&root.AuroraLumen?.glow(g,x,y,r,c,a),seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m,tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  let sala=null,N=null;const naLuz=(x,y)=>{const n=neve();return n.tempo==='antes'||!!n.lamp&&Math.hypot(x-n.lamp.x,y-n.lamp.y)<S.LUZ;};const da=room=>{root.AuroraSlope.da(room);sala=room;N=room.neve;return tone;},mundo=()=>root.auroraDungeon?.world,neve=()=>mundo()?.room?.neve||N,antes=()=>N?.tempo==='antes';

  /* ---------- Chão ---------- */
  const trilha=(x,y)=>{let m=999;for(const L of N.caminho||[])for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1));m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  function volta(x,y){let m=999;for(const L of S.VOLTAS)for(const q of L.q){const u=clamp(((x-q.a[0])*(q.b[0]-q.a[0])+(y-q.a[1])*(q.b[1]-q.a[1]))/(q.l*q.l));m=Math.min(m,Math.hypot(x-q.a[0]-u*(q.b[0]-q.a[0]),y-q.a[1]-u*(q.b[1]-q.a[1])));}return m;}
  function tone(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,b=smooth(x,y,21,8),B=M.B,T=antes()?MORNA:PEDRA,beira=Math.min(x-B.x0,B.x1-x,y-B.y0,B.y1-y);
    if(N.jardim){const [a,c,r]=N.jardim,d=Math.hypot(x-a,y-c);if(d<r+9){if(d>r+7.6||Math.abs(d-r+1)<.9)return PEDRA[0];if(d>r-1){const s=(Math.atan2(y-c,x-a)+TAU)/TAU*34;return s-F(s)<.07?PEDRA[0]:PEDRA[clamp(F(3.4+(h(F(s),4)-.5)*1.4+e*.6+(d>r+4?.7:0)),1,6)];}
      const k=smooth(x,y,40,5),v=Math.sin((x*.4-y)*.13+k*4);return NEVE[clamp(F(1.5+k*1.4+e*.6+(v>.8?1:v<-.8?-.6:0)-(d>r-7?.9:0)),0,5)];}}
    if(N.procissao){ // o piso guarda o caminho de cada noite: um sulco claro, gasto por mil anos de passos
      for(const [a,c,r]of S.ILHAS){const d=Math.hypot(x-a,y-c);if(d<r+4){if(d>r+2.6||Math.abs(d-r+4)<.7)return PEDRA[0];if(d>r-4)return MORNA[clamp(F(3.2+e+(b-.5)),1,5)];const s=(Math.atan2(y-c,x-a)+TAU)/TAU*8,f=Math.abs(s-R(s))/8*TAU*d;return f<1?MORNA[1]:MORNA[clamp(F(2+e*.8+(b-.5)*1.4+(d<9?1.4:0)),1,4)];}}
      const v=volta(x,y);if(v<13){const t=2.7+(b-.5)*1.4+e*.8-(v>11?1.5:0)+(v<5?.5:0);return PEDRA[clamp(F(t),0,5)];}if(v<14.4)return PEDRA[0];}
    const g=antes()?0:smooth(x,y,47,23)+Math.max(0,1-beira/52)*.42-(trilha(x,y)<30?.3:0);if(g>.8)return NEVE[clamp(F((g-.8)*9+e*.9+b),0,4)]; // neve que entrou e ficou nos cantos
    const w=36,j=F(y/w),i=F((x+(j%2)*w/2)/w),u=x+(j%2)*w/2-i*w,v=y-j*w,m=Math.min(u,v,w-u,w-v),n=h(i,j,7);if(m<1)return T[0];
    let t=(antes()?2.1:1.5)+n*1.1+e*.7+(b-.5)*.9;if(m<2.4)t+=u<2.4||v<2.4?1.1:-.7;
    if(n>.72&&N.procissao===undefined){const a=Math.abs(u-w/2),c=Math.abs(v-w/2),d=a+c;if(Math.abs(d-12)<1||d<3)t+=1.2;else if(d<11)t-=.45;} // losango entalhado
    if(!antes()&&n<.3){const r=Math.abs(Math.sin(u*.21+n*40)*7+w/2-v);if(r<.8)return T[0];if(r<1.7)t+=.7;} // laje rachada
    if((N.tempos||N.horas)&&antes()){const r=trilha(x,y);if(r<17)return r>15.5?VITRO[2]:r>13?VITRO[0]:ramp('38141e 4c1c26 642830')[clamp(F(.6+e*1.1+(Math.sin((x+y)*.35)*Math.sin((x-y)*.35)>.5?1:0)),0,2)];} // passadeira
    return T[clamp(F(t),0,6)];
  }
  function light(x,y){let m=antes()?1.02:.9;for(const l of sala.lights){const d=Math.hypot(x-l.x,y-l.y)/(l.radius*1.1);if(d<1)m+=.34*(1-d*d);}
    if(!antes()){const s=((x-y*.6)%190+190)%190,d=Math.abs(s-95);if(d<17&&y<M.B.y0+190)m+=.3*(1-d/17)*clamp(1-(y-M.B.y0)/190);} // luar das janelas
    return m;}
  function floor(g,o,room){ // lascas de pedra e montinhos de neve; em antigamente, nada fora do lugar
    if(antes())return;const B=M.B,s0=room.id.length*13;
    for(let i=0;i<R((B.x1-B.x0)*(B.y1-B.y0)/2600);i++){const x=B.x0+14+h(i,s0)*(B.x1-B.x0-28),y=B.y0+14+h(i,s0+1)*(B.y1-B.y0-28);if(trilha(x,y)<26||N.jardim&&Math.hypot(x-N.jardim[0],y-N.jardim[1])<98||N.sombra&&S.SOMBRA.olhos.some(([a,b])=>Math.hypot(x-a,y-b)<34)||N.procissao&&(volta(x,y)<18||S.ILHAS.some(([a,b,r])=>Math.hypot(x-a,y-b)<r+8)))continue;const q=P(o,x,y);
      if(i%3===0){dot(g,q.x-3,q.y-1,css(PEDRA[0]),8,3);dot(g,q.x-3,q.y-3,css(PEDRA[2]),7,3);dot(g,q.x-2,q.y-3,css(PEDRA[5]),4,1);}
      else if(i%3===1){const w=8+F(h(i,4)*9);for(let k=0;k<4;k++)dot(g,q.x-w/2+k*1.6,q.y-k,css(NEVE[1+k]),w-k*3);dot(g,q.x-w/2-1,q.y+1,css(NEVE[0]),w+3);}
      else for(let k=0;k<3;k++)dot(g,q.x+k*4-4,q.y+(k%2)*2,css(PEDRA[k===1?5:3]),2,1);}
  }

  /* ---------- Paredes ---------- */
  const VAO=84; // de contraforte a contraforte
  function gotica(len,seed,{porta=null,velho}){
    const s=Px.buffer(len,ALTO),T=velho?MORNA:PEDRA,n=Math.max(1,R(len/VAO)),W=len/n,janela=i=>{const c=(i+.5)*W;return porta===null||Math.abs(c-porta)>W*.72;};
    const topo=u=>{if(velho)return 134;const i=F(u/W),q=h(i,seed+5);return (q>.6?134:112+16*q)-F(h(F(u/6),seed)*(q>.6?3:15));};
    for(let u=0;u<len;u++){const t=R(topo(u)),i=F(u/W),c=(i+.5)*W,a=u-c,A=Math.abs(a),bord=Math.min(u-i*W,(i+1)*W-u);for(let v=0;v<t;v++){
      const l=F(v/10),off=l%2*11,iu=(u+off)%22,iv=v%10,q=h(F((u+off)/22),l,seed);let k=2.2+(q-.5)*1.5;if(iv===0||iu<1)k=.6;else if(iv===9||iu<2)k+=.8;if(v<20)k-=(20-v)/22;if(v>84)k+=.35;
      if(v<11)k=v===10?4.6:v===9?.6:2+(F(u/27)%2?.3:0)-(u%27<1?1.4:0);
      let cor=T[clamp(F(k+(((u&1)*2+(v&1)*3)%4)/7),0,6)];
      if(janela(i)){ // lança dupla com um óculo em cima
        const r=17,base=30,mola=74,arco=v<mola?r:Math.sqrt(Math.max(0,(r*2)**2-(v-mola)**2))-r,fora=arco+5;
        if(v>base-6&&v<mola+34&&A<(v<mola?r+5:Math.max(0,Math.sqrt(Math.max(0,(r*2+5)**2-(v-mola)**2))-r))){
          if(A>=arco||v<base)cor=T[clamp(F(3.8+(a<0?.8:-.8)-(v<base-4?2:0)),0,6)];
          else{const m=Math.min(A,Math.abs(v-mola+2)),oculo=Math.hypot(a,(v-mola-9)),pinazio=A<1.4&&v<mola||Math.abs(v-mola+1)<1.5||oculo>6.2&&oculo<8&&v>mola||v%13<1&&v<mola;
            if(pinazio)cor=T[A<1.4&&a<0?4:1];
            else if(velho){const z=h(F((a+20)/6),F(v/6.5),i+seed);cor=VITRO[oculo<6.2&&v>mola?4:z>.86?5:z>.55?3:z>.3?2:1];}
            else{const falta=h(i,F((a+20)/9),F(v/14),seed)>.42,nv=smooth(u*.7,v+seed*9,17,4);if(falta)cor=NOITE[clamp(F(1.1+(v-base)/38+(nv-.5)*2.2),0,4)];else{cor=NOITE[clamp(F(2.2+(((a+v)%11+11)%11<2?1.6:0)),0,5)];}
              if(h(u,v,seed)>.994&&falta)cor=NOITE[5];}
            if(!velho&&v<base+4+3*smooth(u,3,7,seed))cor=NEVE[4];}}}
      if(bord<8.5&&(porta===null||Math.abs(u-porta)>25)){const d=u-i*W<W/2?u-i*W:u-(i+1)*W;cor=T[clamp(F(3.3-(d>3?1.6:0)+(d<-5?1:0)-(Math.abs(d)>7?2.6:0)+(iv===0?-1:0)),0,6)];if(v>12&&v<16||v>t-18&&v<t-13)cor=T[d<2?5:3];}
      if(velho&&v>t-6)cor=T[v>t-2?1:5];
      s.px(u,v,cor);}
      if(!velho){const nv=2+3*smooth(u,seed,9,2);for(let v=0;v<nv;v++)s.px(u,t+v-1,NEVE[v<1?3:5]);if(h(u>>1,seed+9)>.93){const L=5+18*h(u>>1,seed+10);for(let v=0;v<L;v++)s.px(u,t-2-v,GELO[v>L-3?5:3]);}}}
    if(porta!==null)for(let v=0;v<74;v++)for(let x=-33;x<=33;x++){const a=Math.abs(x),r=v<34?22:Math.sqrt(Math.max(0,44*44-(v-34)**2))-22,f=v<34?31:Math.sqrt(Math.max(0,53*53-(v-34)**2))-22;if(a>=f)continue;
      if(a<r)s.px(porta+x,v,v<3?T[1]:velho?[38,22,24]:[6,8,20]);else{const z=a-r;s.px(porta+x,v,z<1||z>f-r-1.2?T[0]:Math.abs(z-4.5)<.7?T[1]:T[clamp(F((x<0?4.6:3)+(F((v<34?v:Math.atan2(v-34,a)*38)/9)%2?.5:0)),0,6)]);}}
    return s.done();
  }
  function walls(g,o,room){
    const B=M.B,q=P(o,B.x0,B.y0),k=2/3,at=d=>room.doors[d]?R((room.doorAt[d]-(d==='n'?B.x0:B.y0))*k):null,s=room.id.length*3,velho=room.neve.tempo==='antes';
    const n=gotica(R((B.x1-B.x0)*k),s+4,{porta:at('n'),velho}),w=gotica(R((B.y1-B.y0)*k),s+9,{porta:at('w'),velho});
    for(let u=0;u<w.width;u++)g.drawImage(w,u,0,1,ALTO,q.x-u-1,q.y+F(u/2)-ALTO,1,ALTO);
    g.save();g.fillStyle='rgba(6,8,24,.22)';for(let u=0;u<w.width;u++)g.fillRect(q.x-u-1,q.y+F(u/2)-134,1,134);g.restore();
    for(let u=0;u<n.width;u++)g.drawImage(n,u,0,1,ALTO,q.x+u,q.y+F(u/2)-ALTO,1,ALTO);
  }
  const borda=(g,o,room)=>root.AuroraMine.borda(g,o,room);

  /* ---------- Blocos pintados uma vez: paredes baixas de dentro e a portinha ---------- */
  // Cada pixel volta ao plano da face em que cai: frente (y = d/2), lado (x = w/2) e tampo (z = alto).
  const blocos=new Map();
  function bloco(id,w,d,alto,cor){
    let c=blocos.get(id);if(c)return c;const X=R((w+d)/3)+2,Y=R((w+d)/6),cv=tela(X*2,Y*2+alto+4),g=cv.getContext('2d'),im=g.createImageData(cv.width,cv.height),oy=Y+alto+2;
    for(let j=0;j<cv.height;j++)for(let i=0;i<cv.width;i++){const sx=i-X+.5,sy=j-oy+.5;let q=null;const tx=(sx*1.5+(sy+alto)*3)/2,ty=((sy+alto)*3-sx*1.5)/2;
      if(Math.abs(tx)<=w/2&&Math.abs(ty)<=d/2)q=cor('t',tx+w/2,ty+d/2,alto);
      else{const x=sx*1.5+d/2,z=(x+d/2)/3-sy;if(Math.abs(x)<=w/2&&z>=0&&z<=alto)q=cor('f',x+w/2,z);else{const y=w/2-sx*1.5,z2=(w/2+y)/3-sy;if(Math.abs(y)<=d/2&&z2>=0&&z2<=alto)q=cor('l',d/2-y,z2);}}
      if(q){const n=(j*cv.width+i)*4;im.data[n]=q[0];im.data[n+1]=q[1];im.data[n+2]=q[2];im.data[n+3]=255;}}
    g.putImageData(im,0,0);c={c:cv,x:X,y:oy};blocos.set(id,c);return c;
  }
  function muro(p,velho){
    const w=p.ax?14:30,d=p.ax?30:14,ent=!!p.entulho,alto=ent?26:velho?36:[34,26,36,30][p.v];
    return bloco(`muro${p.ax}${p.v}${velho?1:0}${ent?1:0}`,w,d,alto,(face,u,v)=>{const s=p.v*30+u,q=h(F(s/3),F(v/3),p.v);
      if(ent){const k=smooth(s,v*1.4,8,p.v+3);if(face==='t')return NEVE[clamp(F(3+k*2+q*.6),0,5)];if(k>.62)return PEDRA[clamp(F(2+q*2-(face==='l'?1:0)),0,5)];return GELO[clamp(F(1.4+k*2.4+(Math.abs(Math.sin(s*.3+v*.2))<.14?2:0)-(face==='l'?.9:0)),0,5)];}
      const T=velho?MORNA:PEDRA;if(face==='t')return velho?LENHO[clamp(F(3.2+(q-.5)*1.4+(Math.min(u,v)<1.5?1.2:0)),0,6)]:smooth(s,v,9,p.v)>.36?NEVE[clamp(F(3.4+q*1.4),0,5)]:T[4];
      const l=F(v/9),a=(s+l%2*8)%16;let k=2.6+(h(F((s+l%2*8)/16),l,5)-.5)*1.3+(q-.5)*.5;if(a<1||v%9<1)k=.6;else if(v%9>7.6)k+=.8;if(velho&&v>alto-4)return LENHO[face==='f'?4:2];if(!velho&&v>alto-3-3*smooth(s,1,7,p.v))return NEVE[face==='f'?5:3];return T[clamp(F(k-(face==='l'?1.1:0)-(v<4?.8:0)),0,6)];});
  }
  const D=Hall.DRAW,poe=(g,b,q)=>g.drawImage(b.c,R(q.x)-b.x,R(q.y)-b.y);
  D.hallParedinha=(g,q,p)=>poe(g,muro(p,naLuz(p.x,p.y)),q);
  // Estante: três prateleiras de lombadas. Agora faltam livros e sobra geada; na luz, estão todos lá.
  const CAPA=[ramp('2c0e18 5a1a28 8c3038 c0605a'),ramp('2c1c0c 5c3c18 94682c c89c54'),ramp('0c2226 1a4246 30686a 64a09a'),ramp('1c1430 3a2a56 5e4a80 9080b0'),ramp('2c241c 5c5040 948468 d0c09c')];
  function estante(p,velho){
    const w=p.ax?14:30,d=p.ax?30:14;return bloco(`estante${p.ax}${p.v}${velho?1:0}`,w,d,46,(face,u,v)=>{const s=(p.ax?face==='l':face==='f')?u:-1,T=velho?LENHO:ramp('0c1022 182038 28344e 3c4a66 56688a 7c8eac b4c4d6'),e=((R(u)&1)*2+(R(v)&1)*3)%4/6;
      if(face==='t'){const k=smooth(u*1.2,v*1.2,7,p.v+2);return !velho&&k>.4?NEVE[clamp(F(3+k*2.4),0,5)]:T[clamp(F(4+e),0,6)];}
      if(s<0)return T[v<4||v>42?1:clamp(F(1.8+e+(h(F(u/3),F(v/9))-.5)),0,6)];
      const z=v%14;if(v<4)return T[1];if(s<1.4||s>28.6)return T[4];if(z<1.6||v>43)return T[z<.8?2:4];
      let a=0,i=0,l=0;const linha=F(v/14);while(a<=s){l=2+F(h(i,linha,p.v+7)*3);a+=l;i++;}const n=h(i,linha,p.v+3),alto=8.4+3.4*h(i,linha,p.v+9);
      if(z-1.6>alto||!velho&&n<.42)return !velho&&z<3.4&&h(F(s/2),linha,p.v)>.5?NEVE[3]:T[0];
      const C=CAPA[F(n*97)%5],j=s-(a-l),k=j<1?3:j>l-1?0:2;const c=C[z-1.6>alto-1.2?3:F(z)===5||F(z)===9?(k===2?3:k):k];return velho?c:[R(c[0]*.38+20),R(c[1]*.5+32),R(c[2]*.6+62)];});
  }
  D.hallEstante=(g,q,p,t)=>{if(!p.broken)poe(g,estante(p,p.era==='antes'||naLuz(p.x,p.y)),q);brota(g,q,p);};
  // Gelo com livros presos: a luz o desfaz.
  D.hallDesabe=(g,q,p)=>{const w=p.ax?14:30,d=p.ax?30:14;if(!p.broken)poe(g,bloco(`desabe${p.ax}${p.v}`,w,d,28,(f,u,v)=>{const s=p.v*30+u,k=smooth(s,v*1.3,9,p.v+5),L=smooth(s*1.6,v*2,6,p.v+11);if(f==='t')return NEVE[clamp(F(3+k*2.4),0,5)];if(L>.7)return CAPA[F(h(F(s/7),F(v/7))*5)][f==='l'?1:2];return GELO[clamp(F(1.5+k*2.8+(Math.abs(Math.sin(s*.3+v*.24))<.13?2:0)-(f==='l'?1:0)),0,5)];}),q);brota(g,q,p);};
  function brota(g,q,p){const w=mundo();if(!w||p.virou===undefined||w.time-p.virou>.45)return;const k=(w.time-p.virou)/.45,c=p.era==='antes'?['#ffe2a0','#ffb45c']:['#e8fbff','#8ad4f4'];for(let i=0;i<14;i++){g.globalAlpha=1-k;dot(g,q.x+(h(i,p.v)-.5)*26,q.y-h(i,3)*40-k*14,c[i&1],k<.4?2:1);}g.globalAlpha=1;}
  D.hallAtril=(g,q,p,t)=>{const L=neve().lamp,com=L&&!L.mao&&L.s===p.n;put(g,'atril',com?1:0,q.x,q.y);if(com)chama(g,q.x,q.y-46,t);};
  function chama(g,x,y,t,k=1){glow(g,x,y,44,'#ffb45c',k*(.4+.04*Math.sin(t*7)));glow(g,x,y,18,'#fff0c0',.5*k);for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;g.globalAlpha=Math.sin(u*Math.PI)*.8;dot(g,x+Math.sin(u*7+i*2)*7,y-6-u*20,'#ffe2a0',1);}g.globalAlpha=1;}
  // Relógio: agora os ponteiros param nas duas; na luz, o pêndulo volta a bater.
  D.hallRelogio=(g,q,p,t)=>{const v=naLuz(p.x,p.y);put(g,'relogio',v?1:0,q.x,q.y);const f=(x,z)=>P(q,x,13),pt=(x,z)=>{const a=f(x);return[a.x,a.y-z];},lin=(x0,z0,x1,z1,c)=>{for(let i=0;i<=10;i++){const [a,b]=pt(x0+(x1-x0)*i/10,z0+(z1-z0)*i/10);dot(g,a,b,c,1);}},s=v?Math.sin(t*3.1)*4:1.5;
    lin(0,62,s,32,v?'#c89a52':'#46587c');const [bx,by]=pt(s,30);dot(g,bx-2,by-2,v?'#94683a':'#364260',5,5);dot(g,bx-1,by-2,v?'#f0d490':'#7e94b8',2,2);lin(0,89,v?Math.sin(t*.25)*6:0,89+(v?Math.abs(Math.cos(t*.25))*6:6),'#1c1420');lin(0,89,3.6,91,'#1c1420');};
  D.hallPortinha=(g,q,p)=>{const v=naLuz(p.x,p.y),k=p.broken?1:p.abre||0;if(k>=1)return;const b=bloco('portinha'+(v?1:0),60,10,46,(f,u,z)=>{if(f==='t')return LENHO[v?5:3];const j=u%12;if(z>8&&z<12||z>34&&z<38)return v?[120,128,150]:[74,86,112];if(j<1)return LENHO[0];const t=LENHO[clamp(F(3+(h(F(u/12),3)-.5)*1.4+Math.sin(z*.7+u)*.4-(f==='l'?1.3:0)),0,6)];return v?t:[R(t[0]*.55+18),R(t[1]*.7+22),R(t[2]*.9+40)];}),s=R(k*46);
    if(s){g.save();g.beginPath();g.rect(q.x-60,q.y-90,120,90+16);g.clip();g.globalAlpha=1-k*.2;g.drawImage(b.c,0,0,b.c.width,b.c.height-s,R(q.x)-b.x,R(q.y)-b.y+s,b.c.width,b.c.height-s);g.restore();for(let i=0;i<8;i++)dot(g,q.x+(h(i,F(k*20))-.5)*44,q.y-h(i,3)*8,'#8898b6',2);}else poe(g,b,q);};

  /* ---------- Peças ---------- */
  D.hallFeixe=(g,q,p)=>put(g,'pilar',p.v+(naLuz(p.x,p.y)?2:0),q.x,q.y);
  D.hallArvoreSeca=(g,q,p,t)=>{put(g,'arvore',0,q.x,q.y);const N=neve(),j=N.juntos!==undefined?t-N.juntos:9;for(let i=0;i<7;i++){const x=q.x+[24,35,-26,-37,12,-13,28][i],y=q.y-[40,38,43,48,62,66,52][i],a=.5+.5*Math.sin(t*1.6+i*2);dot(g,x,y,a>.8?'#fff6d0':'#c89a52',1);if(j<2.4)glow(g,x,y,12,'#ffd890',.6*(1-j/2.4));}};
  D.hallPenitente=(g,q,p,t)=>{const v=p.vai,s=v?Math.sin(t*70)*.8:0;put(g,'penitente',p.n,q.x+s,q.y);if(v)for(let i=0;i<14;i++){const k=(t*3+h(i))%1;g.globalAlpha=1-k;dot(g,q.x+(h(i,2)-.5)*42,q.y+4-k*9,i%2?'#94a4be':'#4e5c7c',k<.4?2:1);}g.globalAlpha=1;
    const L=neve().luz;if(L){const c=P({x:0,y:0},L.x-p.x,L.y-p.y),d=Math.hypot(L.x-p.x,L.y-p.y),a=.34*clamp(1-d/330);glow(g,q.x+Math.sign(c.x)*9,q.y-26,24,'#ffb45c',a);}};
  D.hallEntulho=(g,q)=>put(g,'entulho',0,q.x,q.y);
  D.hallPortaVelha=(g,q)=>{put(g,'portavelha',0,q.x,q.y);glow(g,q.x+4,q.y,26,'#ffb45c',.22);};
  D.hallMesa=(g,q,p,t)=>{const v=naLuz(p.x,p.y);put(g,'mesa',p.ax*2+(v?1:0),q.x,q.y);if(v)for(const k of[-27,9]){const c=P(q,p.ax?0:k+0,p.ax?k:0);glow(g,c.x,c.y-32,22,'#ffb45c',.3+.05*Math.sin(t*8+k));for(let i=0;i<3;i++){const u=(t*.4+i/3+k)%1;g.globalAlpha=.3*Math.sin(((u%1)+1)%1*Math.PI);dot(g,c.x+12+Math.sin(u*5+i)*3,c.y-24-u*16,'#fff0d8',2);}g.globalAlpha=1;}};
  D.hallSinoIrmao=(g,q,p,t)=>{const N=neve(),c=N.conta?.[p.n],w=mundo()?.time??t,s=p.soou===undefined?9:w-p.soou,b=p.bate===undefined?9:w-p.bate,k=Math.max(0,1-s/1.6);
    put(g,'sinoirmao',p.n,q.x+(b<.25?Math.sin(b*90)*1.4*(1-b*4):0)+k*Math.sin(s*24)*1.3,q.y);const z=q.y-[46,38,41][p.n],pronto=N.toque>=S.TOQUES.length;
    if(k){glow(g,q.x,z,58,'#ffe2a0',.6*k);for(let r=0;r<2;r++)for(let i=0;i<30;i++){const a=i/30*TAU,d=(s*90+r*18);g.globalAlpha=k*.8;dot(g,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d*.5,'#f8e0a0',2,1);}g.globalAlpha=1;}else if(pronto)glow(g,q.x,z,34,'#ffd890',.2+.05*Math.sin(t*2));if(c)glow(g,q.x,z,20+20*c.t/c.ate,'#9cd8ea',.16+.3*c.t/c.ate);};
  D.hallSinoTempo=(g,q,p,t)=>{const v=neve().tempo==='antes',s=p.soou===undefined?9:(mundo()?.time??t)-p.soou,k=Math.max(0,1-s/1.2);put(g,'sinotempo',v?1:0,q.x+k*Math.sin(s*40)*1.2,q.y);glow(g,q.x,q.y-30,26,v?'#9cc8f0':'#ffc878',.16+.06*Math.sin(t*1.6+p.n)+.5*k);
    for(let i=0;i<4;i++){const u=(t*.35+i/4)%1,a=u*4+i*1.6;g.globalAlpha=Math.sin(u*Math.PI)*.8;dot(g,q.x+Math.cos(a)*13,q.y-22-u*20+Math.sin(a)*4,v?'#cfeefa':'#ffe2a0',1);}g.globalAlpha=1;};
  D.hallSentado=(g,q,p,t)=>{const s=Math.sin(t*1.1+p.x)>.93?1:0;put(g,'sentado',p.v,q.x,q.y+s);};
  // Monge da procissão: lembrança que anda. A borda do hábito se desfaz em luz, e a vela dele esquenta o chão.
  D.hallMonge=(g,q,p,t)=>{const N=neve(),v=P({x:0,y:0},p.dx||1,p.dy||0),para=N.pausa!==undefined,s=N.rel?N.rel[p.volta]:0,f=((F(s/3.1+p.i*5)%12)+12)%12;g.globalAlpha=.94;put(g,'monge',para?0:f,q.x,q.y,v.x<0);g.globalAlpha=1;const lado=v.x<0?-1:1;glow(g,q.x+lado*7,q.y-34,24,'#ffb45c',.4+.05*Math.sin(t*9+p.i));
    for(let i=0;i<3;i++){const k=(t*.8+h(i,p.i))%1;g.globalAlpha=(1-k)*.7;dot(g,q.x-lado*(6+k*12)+(h(i,p.i,2)-.5)*12,q.y-6-k*14,'#f4cc9c',1);}g.globalAlpha=1;};
  /* ---------- Campanário ---------- */
  const agora=t=>mundo()?.time??t;
  // O sino-mor balança depois de cada dobre e vai parando devagar.
  D.hallSinoMor=(g,q,p,t)=>{const n=neve(),s=n.dobrou===undefined?99:agora(t)-n.dobrou,k=Math.exp(-s*.62),i=clamp(R(4+4.4*k*Math.sin(s*3.7)),0,8);put(g,'sinomor',i,q.x,q.y);if(s<2.4){glow(g,q.x,q.y-46,96,'#ffd890',.42*(1-s/2.4));for(let j=0;j<10;j++){const u=(s*.9+h(j))%1;g.globalAlpha=(1-u)*(1-s/2.4);dot(g,q.x+(h(j,3)-.5)*70,q.y-92+u*80,'#eef8f6',u<.5?2:1);}g.globalAlpha=1;}};
  D.hallPortao=(g,q,p,t)=>{const k=p.broken?1:p.abre||0;if(k>=1)return;const gelo=!k,b=bloco('portao'+(gelo?1:0),14,60,58,(f,u,z)=>{if(f==='t')return gelo?NEVE[4]:PEDRA[4];if(f==='f')return PEDRA[clamp(F(2+(z%9<1?-1.4:0)),0,6)];const a=u%10,tr=z%19;const G=smooth(u,z*.8,11,31);
      if(z>52)return gelo?NEVE[clamp(F(3+G*2),0,5)]:PEDRA[5];if(a<3.4)return a<1?PEDRA[5]:a<2.2?PEDRA[3]:PEDRA[1];if(tr<3)return tr<1?PEDRA[1]:PEDRA[4];if(gelo&&(G>.52||z<9+6*G))return GELO[clamp(F(1.2+G*2.8+(Math.abs(Math.sin(u*.4+z*.23))<.13?2:0)),0,5)];return [8,12,28];}),s=R(k*56);
    if(s){g.save();g.beginPath();g.rect(q.x-60,q.y-90,120,90+20);g.clip();g.drawImage(b.c,0,0,b.c.width,b.c.height-s,R(q.x)-b.x,R(q.y)-b.y+s,b.c.width,b.c.height-s);g.restore();for(let i=0;i<9;i++)dot(g,q.x+(h(i,F(k*20))-.5)*40,q.y-h(i,3)*9,i%2?'#cfeefa':'#8898b6',2);}else poe(g,b,q);
    const n=neve();if(n.selos)n.selos.forEach((l,i)=>{const c=P(q,8,(i-1)*16),z=c.y-58,on=l.t>0||n.passou;dot(g,c.x-4,z-7,css(PEDRA[0]),8,8);dot(g,c.x-3,z-6,on?'#e0a850':css(GELO[1]),6,6);dot(g,c.x-2,z-5,on?'#fff0c0':css(GELO[3]),on?3:2,2);if(on)glow(g,c.x,z-3,18,'#ffd890',.5);});};
  D.hallSelo=()=>{};
  function selo(g,q,s,i,t,w,passou){
    const v=s.t>0?w.time-s.quebra:99,volta=s.voltou===undefined?99:w.time-s.voltou,aberto=s.t>0||passou,quadro=aberto?(v<.24?1+F(v/.08):4):volta<.5?3-Math.min(3,F(volta/.13)):0;put(g,'selogelo',quadro,q.x,q.y);
    if(aberto){const fim=passou?1:clamp(s.t/S.QUEDA.volta),n=20;glow(g,q.x,q.y-2,34,'#ffd890',.34+.06*Math.sin(t*3+i));for(let j=0;j<n;j++){const a=-Math.PI/2+j/n*TAU,on=j/n<fim;dot(g,q.x+Math.cos(a)*24,q.y+Math.sin(a)*11.4,on?'#fff0c0':css(GELO[2]),2,1);}}
    else{glow(g,q.x,q.y-10,30,'#8ad4f4',.2+.05*Math.sin(t*2+i));const b=h(F(t*1.4),i);if(b>.5)dot(g,q.x+(h(F(t*1.4),i,2)-.5)*26,q.y-6-18*b,'#ffffff',1,2);}
    if(v<.8){for(let j=0;j<20;j++){const a=h(j,i)*TAU,r=52*(1-(1-v/.8)**2)*(.4+h(j,2)),z=30*Math.sin(Math.PI*Math.min(1,v/.7*(.7+h(j,5)*.5)));g.globalAlpha=1-v/.8;dot(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.47-z,j%3?'#8ad4f4':'#eafcff',v<.4?3:2);}g.globalAlpha=1;}
  }
  D.hallTrompa=(g,q,p,t)=>{const n=neve(),w=mundo(),lado=p.n?(n.boca%2?0:1):1,s=w&&n.ouviu&&n.ouviu.trompa===p.n?w.time-n.ouviu.at:9,k=s<.5?Math.sin(s*80)*1.2*(1-s*2):0;put(g,'trompa',lado,q.x+k,q.y);const d=lado?1:-1,x=q.x+d*18,y=q.y-40;glow(g,x,y,14,'#8ad4f4',.3+.1*Math.sin(t*3+p.n));
    if(s<.7)for(let r=0;r<3;r++){const u=s/.7-r*.15;if(u<=0)continue;g.globalAlpha=1-u;for(let i=0;i<14;i++){const a=(i/13-.5)*2.2;dot(g,x+d*Math.cos(a)*(26*(1-u)+4),y+Math.sin(a)*(20*(1-u)+4),'#ffe2a0',1,2);}}g.globalAlpha=1;};
  D.hallSinoCai=(g,q,p,t)=>{const n=neve(),w=mundo();if(!w)return;const f=n.queda;if(f)return;const v=p.caiu===undefined?99:w.time-p.caiu;if(v>1.7||p.vive&&v>.16)return;
    const i=v<.07?1:v<.18?2:v<.3?3:v<.4?4:5;g.globalAlpha=v>1.1?1-(v-1.1)/.6:1;put(g,'sinocai',i,q.x,q.y-(v<.18&&v>.07?3:0));g.globalAlpha=1;
    if(v<.7)for(let j=0;j<16;j++){const a=h(j,3)*TAU,r=44*(1-(1-v/.7)**2)*(.4+h(j)),z=24*Math.sin(Math.PI*Math.min(1,v/.6));dot(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.47-z*h(j,7),['#f0d490','#c89a52','#94683a'][j%3],v<.35?3:2);}};
  // No chão: o caminho por onde a trompa leva o som, a sombra do sino que vem e o anel do que foi ouvido.
  function torre(g,w,o,t,view){
    const n=w.room.neve,abafa=n.dobrou!==undefined&&w.time-n.dobrou<S.QUEDA.abafa;n.selos.forEach((s,i)=>{const q=P(o,...S.SELOS[i]);if(seen(q,view,60))selo(g,q,s,i,t,w,n.passou);});
    S.TROMPAS.forEach((T,i)=>{const alvo=T.para[n.boca%T.para.length],a=T.p,b=alvo<0?null:S.SELOS[alvo];for(const m of T.para){if(m<0)continue;const c=S.SELOS[m],L=Math.hypot(c[0]-a[0],c[1]-a[1]),N0=F(L/11);for(let j=2;j<N0;j++){const u=j/N0,q=P(o,a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u),liga=!!b&&b===c&&!n.passou,f=liga?((t*1.1-u*2.2)%1+1)%1:0;dot(g,q.x-3,q.y-1,css(PEDRA[0]),6,4);dot(g,q.x-2,q.y-1,liga?(f>.72?'#e8fbff':f>.4?'#8ad4f4':'#3e8cc4'):css(PEDRA[3]),4,2);if(liga)glow(g,q.x,q.y,f>.72?15:9,'#8ad4f4',f>.72?.6:.28);}}
      if(alvo<0){const q=P(o,...a);anel(g,q,S.QUEDA.ouve*(.5+.5*((t*.5)%1)),'#6cb8e0',.7*(1-(t*.5)%1),6);}});
    if(n.ouviu&&w.time-n.ouviu.at<.6){const k=(w.time-n.ouviu.at)/.6,q=P(o,n.ouviu.x,n.ouviu.y);anel(g,q,8+44*k,'#ffe2a0',1-k,5);anel(g,q,4+34*k,'#c89a52',(1-k)*.8,6);
      if(n.ouviu.trompa>=0&&n.queda){const c=S.TROMPAS[n.ouviu.trompa].p;for(let j=0;j<7;j++){const u=clamp(k*1.3-j*.03),z=P(o,c[0]+(n.queda.x-c[0])*u,c[1]+(n.queda.y-c[1])*u);dot(g,z.x-2,z.y-2,j?'#ffd890':'#ffffff',4-F(j/2),3);}}}
    if(abafa){const k=(w.time-n.dobrou)/S.QUEDA.abafa,q=P(o,250,120);for(let j=0;j<4;j++){const r=30+((k*1.6+j*.25)%1)*420;anel(g,q,r,j%2?'#c89a52':'#ffe2a0',(1-k)*.55*(1-r/480),9,j);}}
    const f=n.queda;if(f){const k=f.t/S.QUEDA.cai,q=P(o,f.x,f.y),r=5+20*k*k;g.globalAlpha=.35+.4*k;g.fillStyle='#04060f';for(let y=-R(r*.47);y<=r*.47;y++){const l=Math.sqrt(Math.max(0,1-(y/(r*.47||1))**2))*r;g.fillRect(R(q.x-l),R(q.y+y),R(l*2),1);}g.globalAlpha=1;anel(g,q,25,F(t*10)%2?'#f0d08c':'#9a6e42',.4+.5*k,5);}
  }
  // O sino descendo passa na frente do que está atrás dele e atrás do que está na frente: na queda, ele é desenhado por último, já perto do chão.
  function cadente(g,w,o,t){const f=w.room.neve.queda;if(!f)return;const k=f.t/S.QUEDA.cai,u=clamp((k-.42)/.58);if(u<=0)return;const q=P(o,f.x,f.y),z=300*(1-u*u);put(g,'sinocai',0,q.x+Math.sin(t*30)*(1-u),q.y-z);for(let i=0;i<6;i++){g.globalAlpha=.5*u;dot(g,q.x+(h(i,F(t*20))-.5)*26,q.y-z-34-h(i,2)*34,'#d8b070',1,6+R(8*u));}g.globalAlpha=1;}
  Object.assign(Hall.COVER,{hallSinoMor:[80,150],hallPortao:[30,72],hallTrompa:[24,62],hallSinoCai:[18,40],hallFeixe:[22,120],hallPenitente:[20,74],hallSinoIrmao:[34,90],hallSinoTempo:[14,56],hallArvoreSeca:[40,96],hallParedinha:[22,44],hallPortinha:[36,52],hallMesa:[48,30],hallEstante:[22,54],hallDesabe:[22,36],hallAtril:[12,66],hallRelogio:[24,122],hallEntulho:[26,34],hallMonge:[12,52],hallSentado:[12,40]});

  /* ---------- Sombras e olhos (Portão dos Penitentes) ---------- */
  const sombras=new Map(),SR=S.SOMBRA.r,ALC=S.SOMBRA.alcance;
  function sombra(L,p){ // cada pixel do chão pergunta se a estátua fica entre ele e a chama
    const dx=p.x-L.x,dy=p.y-L.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,fim=d+ALC,larg=SR*fim/d,O={x:0,y:0},c=[[d,-SR],[d,SR],[fim,larg],[fim,-larg]].map(([a,b])=>P(O,L.x+ux*a-uy*b-p.x,L.y+uy*a+ux*b-p.y)),X=F(Math.min(-20,...c.map(q=>q.x))),Y=F(Math.min(-10,...c.map(q=>q.y))),W=R(Math.max(20,...c.map(q=>q.x))-X)+2,H=R(Math.max(10,...c.map(q=>q.y))-Y)+2;
    const cv=tela(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const sx=i+X+.5,sy=j+Y+.5,x=(sx*1.5+sy*3)/2+dx,y=(sy*3-sx*1.5)/2+dy,a=x*ux+y*uy,b=Math.abs(x*uy-y*ux);if(a<d-4||a>fim)continue;const lim=SR*a/d*(a>d+38?1:1-.12*Math.sin((a-d)*.08)),z=1-(a-d)/ALC,m=((i&1)*2+(j&1)*3)%4/4;if(b>lim)continue;const A=(b>lim-3?.5:1)*clamp(z*1.9)*.92;if(A<.06||z<.3&&m>z*3.2)continue;const n=(j*W+i)*4;im.data[n]=3;im.data[n+1]=4;im.data[n+2]=16;im.data[n+3]=A*255;}
    g.putImageData(im,0,0);return{c:cv,x:X,y:Y};
  }
  function olho(g,q,o,x,y,t,alvo,i){ // pálpebra de pedra: s = 0 aberta, 1 fechada
    const s=suave(o.s),W=23,H=11,pis=Math.sin(t*.9+i*2.1)>.985&&s<.2?.7:0,k=1-Math.max(s,pis),v=P({x:0,y:0},alvo.x-x,alvo.y-y),m=Math.hypot(v.x,v.y)||1,ix=v.x/m*7,iy=v.y/m*2.6;
    for(let b=-15;b<=15;b++)for(let a=-31;a<=31;a++){const e=Math.hypot(a/30,b/15);if(e>1)continue;let c;const l=H*(1-(a/W)**2),A=Math.abs(b);if(e>.95)c=PEDRA[0];else if(e>.86)c=PEDRA[b<0?5:2];
      else if(Math.abs(a)>=W||A>l+1.6)c=PEDRA[clamp(F(2.4+(h(F(a/3),F(b/2),i)-.5)-(e>.78?.8:0)),1,4)];else if(A>l)c=PEDRA[0];
      else if(A>l*k){c=PEDRA[clamp(F(3.6-(b>0?1:0)+(A>l*k+2?0:.9)-(k<.06&&A<.8?3.6:0)),0,6)];}
      else{const d=Math.hypot(a-ix,(b-iy)*1.5);c=d<2.6?[8,12,30]:d<4.4?GELO[5]:d<7.6?GELO[d<6?4:3]:d<8.8?GELO[1]:NOITE[clamp(F(3.4-A/5),1,4)];}
      dot(g,q.x+a,q.y+b,css(c),1);}
    glow(g,q.x,q.y,36,'#8ad4f4',.34*k);if(s>=1)glow(g,q.x,q.y,26,'#ffd890',N.dormem?.3:.12);
  }
  function penitentes(g,w,o,t,view){
    const n=w.room.neve,L=n.luz;n.olhos.forEach((e,i)=>{const [x,y]=S.SOMBRA.olhos[i],q=P(o,x,y);if(seen(q,view,40))olho(g,q,e,x,y,t,w.hero,i);});if(!L)return;
    const q=P(o,L.x,L.y);if(L.firme){glow(g,q.x,q.y,250,'#ff9a3c',.2+.012*Math.sin(t*7));glow(g,q.x,q.y,130,'#ffc878',.2);}
    const treme=L.firme?0:Math.sin(t*11)*1.6;for(const p of w.room.props){if(p.kind!=='hallPenitente')continue;const d=Math.hypot(p.x-L.x,p.y-L.y);if(d>420)continue;const k=L.firme&&!p.vai?`${L.x},${L.y},${p.x},${p.y}`:null;let s=k&&sombras.get(k);if(!s){s=sombra({x:L.x+treme,y:L.y-treme},p);if(k)sombras.set(k,s);}
      const z=P(o,p.x,p.y);g.globalAlpha=(L.firme?1:.8)*clamp(1.5-d/330,.45,1);g.drawImage(s.c,R(z.x)+s.x,R(z.y)+s.y);g.globalAlpha=1;}
  }

  /* ---------- Sinos irmãos: a geada que se fecha ---------- */
  function anel(g,c,r,cor,a,passo=5,fase=0){const n=Math.max(12,R(r*TAU/passo));g.globalAlpha=a;for(let i=0;i<n;i++){const u=i/n*TAU+fase;dot(g,c.x+Math.cos(u)*r*.94,c.y+Math.sin(u)*r*.47,cor,2,1);}g.globalAlpha=1;}
  function irmaos(g,w,o,t){
    const n=w.room.neve;for(const p of w.room.props){if(p.kind!=='hallSinoIrmao')continue;const q=P(o,p.x,p.y),c=n.conta[p.n];if(!c)continue;const k=c.t/c.ate,r=26+66*(1-k);
      for(let j=0;j<3;j++)anel(g,q,r+j*4,css(GELO[5-j]),.9-.25*j,j?7:4,j*.05);for(let i=0;i<14;i++){const a=i/14*TAU+.3,l=5+4*h(i,p.n);for(let v=0;v<l;v+=2)dot(g,q.x+Math.cos(a)*(r-v)*.94,q.y+Math.sin(a)*(r-v)*.47,'#e8fbff',1);}
      anel(g,q,26,css(GELO[2]),.6,6);}
    if(n.erro!==undefined&&w.time-n.erro<.7){const k=1-(w.time-n.erro)/.7,q=P(o,...n.jardim);anel(g,q,60+90*(1-k),'#3a2468',k,4);anel(g,q,50+90*(1-k),'#7c5cd0',k*.7,7);}
    if(n.juntos!==undefined&&w.time-n.juntos<1.6){const k=(w.time-n.juntos)/1.6,q=P(o,...n.jardim);for(let j=0;j<3;j++)anel(g,q,30+k*190-j*16,j?'#ffd890':'#fff6d0',(1-k)*.8,5);}
    // Marcas do canteiro: uma luz para cada toque acertado.
    S.TOQUES.forEach((_,i)=>{const a=Math.PI*(.32+i*.18),q=P(o,n.jardim[0]+Math.cos(a)*88,n.jardim[1]+Math.sin(a)*88),on=i<n.toque;dot(g,q.x-3,q.y-2,css(PEDRA[0]),7,4);dot(g,q.x-2,q.y-2,on?'#ffd890':css(PEDRA[2]),5,3);if(on)glow(g,q.x,q.y,14,'#ffd890',.45);});
  }

  /* ---------- Refeitório: os dois tempos ---------- */
  let outro=null;const AGORA=[88,100,142],ANTES=[176,146,132];
  function tempos(g,w,o,t,view){
    const room=w.room,n=room.neve;if(!outro||outro.room!==room){const era=n.tempo;n.tempo='antes';sala=room;N=n;outro={room,...root.AuroraChapterArt.bake(room)};n.tempo=era;}
    const k=n.trocaAt===undefined?1:clamp((w.time-n.trocaAt)/.95),a=n.tempo==='antes',v=a?k:1-k,cor=AGORA.map((c,i)=>R(c+(ANTES[i]-c)*v));room.ambient='#'+cor.map(c=>c.toString(16).padStart(2,'0')).join('');
    if(v>0){const X=o.x-outro.origin.x,Y=o.y-outro.origin.y;if(k>=1)g.drawImage(outro.canvas,X,Y);
      else{const q=P(o,n.deOnde.x,n.deOnde.y),r=(a?suave(k):1-suave(k))*820;g.save();g.beginPath();for(let y=-r*.62;y<=r*.62;y+=4){const l=Math.sqrt(Math.max(0,1-(y/(r*.62||1))**2))*r+6*Math.sin(y*.2+t*9);if(l>0)g.rect(R(q.x-l),R(q.y+y),R(l*2),4);}g.clip();g.drawImage(outro.canvas,X,Y);g.restore();
        for(let i=0;i<90;i++){const u=i/90*TAU+h(i)*.05,l=r+(h(i,F(t*20))-.5)*14;dot(g,q.x+Math.cos(u)*l,q.y+Math.sin(u)*l*.62,i%3?'#ffe2a0':'#ffffff',i%4?2:3);}}}
    if(a&&k>=1)for(let i=0;i<4;i++){const q=P(o,...[[120,300],[330,150],[430,300],[330,420]][i]);glow(g,q.x,q.y,120,'#ff9a4a',.09);}
  }

  /* ---------- Livraria: um círculo de antigamente ---------- */
  function horas(g,w,o,t){
    const room=w.room,n=room.neve,L=n.lamp;if(!outro||outro.room!==room){n.tempo='antes';const l=n.lamp;n.lamp=null;sala=room;N=n;outro={room,...root.AuroraChapterArt.bake(room)};n.tempo='agora';n.lamp=l;}
    const q=P(o,L.x,L.y),X=o.x-outro.origin.x,Y=o.y-outro.origin.y,r=S.LUZ*.943,ry=r/2;
    g.save();g.beginPath();for(let y=-F(ry);y<=ry;y++){const l=Math.sqrt(Math.max(0,1-(y/ry)**2))*r+1.4*Math.sin(y*.5+t*3);g.rect(R(q.x-l),R(q.y+y),R(l*2),1);}g.clip();g.drawImage(outro.canvas,X,Y);g.restore();
    glow(g,q.x,q.y,86,'#ffb45c',.2);for(let i=0;i<64;i++){const a=i/64*TAU,l=1+.03*Math.sin(i*1.7+t*3);g.globalAlpha=.55+.35*Math.sin(t*2+i);dot(g,q.x+Math.cos(a)*r*l,q.y+Math.sin(a)*ry*l,i%4?'#e0a050':'#fff0c0',2,1);}g.globalAlpha=1;
    if(!L.mao&&L.s<0){put(g,'atril',2,q.x,q.y);chama(g,q.x,q.y-10,t);if(L.caiu!==undefined&&w.time-L.caiu<.5){const k=(w.time-L.caiu)/.5;anel(g,q,10+60*k,'#ffd890',1-k,5);}}
    for(const p of room.props)if(p.era==='antes'&&p.broken&&p.kind==='hallEstante'){const c=P(o,p.x,p.y);for(let i=0;i<5;i++){const x=c.x+(h(i,p.v)-.5)*24,y=c.y+(h(i,p.v,2)-.5)*12;dot(g,x,y,css(PEDRA[0]),6,2);dot(g,x,y-1,i%2?'#3c4a66':'#56688a',5,1);}} // onde a estante esteve, só ripas
  }
  function naMao(g,w,o,t){const L=w.room.neve.lamp;if(!L?.mao||w.hero.state==='dead')return;const q=P(o,w.hero.x,w.hero.y),d=w.hero.face==='left'?-1:1,cima=w.hero.face==='up',x=q.x+d*(cima?9:12),y=q.y-12-(w.hero.lift||0)+Math.sin(t*6)*.8;if(!cima)put(g,'atril',2,x,y);chama(g,x,y-10,t,.4);}

  /* ---------- Procissão ---------- */
  function procissao(g,w,o,t,view){
    const n=w.room.neve;S.ILHAS.forEach(([x,y,r],j)=>{const c=P(o,x,y),v=n.ilha===j?1:.6,q=R(r*.36);glow(g,c.x,c.y,r*1.3,'#ff9a3c',.16*v+.02*Math.sin(t*5+j));for(let i=0;i<q;i++){const p=P(o,x+Math.cos(i/q*TAU)*(r-2),y+Math.sin(i/q*TAU)*(r-2)),f=Math.sin(t*9+i*2.3)>0?1:0,a=4+F(h(i,j)*4);dot(g,p.x-1,p.y-a,'#d8c8a8',3,a);dot(g,p.x+1,p.y-a,'#8c7460',1,a);dot(g,p.x-1,p.y-a-3,'#ff9a3c',2,3);dot(g,p.x-1+f,p.y-a-4,'#fff0c0',1,3);if(i%3===0)glow(g,p.x,p.y-a-2,13,'#ffb45c',.32);}});
    S.VOLTAS.forEach((L,j)=>L.vagas.forEach((i,z)=>{const [x,y]=S.lugar(L,i,n.rel[j]),q=P(o,x,y),nela=n.vaga===j&&Math.hypot(w.hero.x-x,w.hero.y-y)<S.COBRE;if(!seen(q,view,40))return;glow(g,q.x,q.y,40,'#ffc878',nela?.7:.48+.06*Math.sin(t*4+z));anel(g,q,S.COBRE*.98,nela?'#fffbe8':'#ffd890',nela?1:.85,5,t*.6);anel(g,q,S.COBRE*.7,'#ffb45c',.6,8,-t*.8);
      for(let u=0;u<4;u++){const k=(t*.6+u/4)%1;g.globalAlpha=Math.sin(k*Math.PI)*.8;dot(g,q.x+(h(u,j)-.5)*26,q.y-k*22,'#ffe2a0',1);}g.globalAlpha=1;}));
    if(n.levou&&w.time-n.levou.at<.9){const k=(w.time-n.levou.at)/.9,a=P(o,n.levou.x,n.levou.y),b=P(o,...S.ILHAS[n.ilha]);for(let i=0;i<34;i++){const u=clamp(k*1.4-h(i)*.4),x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u-Math.sin(u*Math.PI)*30;g.globalAlpha=1-k;dot(g,x+(h(i,2)-.5)*24*(1-u),y-h(i,3)*30,i%3?'#cfeefa':'#8ad4f4',2);}g.globalAlpha=1;}
  }

  function floorLive(g,w,o,t,view){
    sala=w.room;N=w.room.neve;if(N.tempos)tempos(g,w,o,t,view);if(N.sombra)penitentes(g,w,o,t,view);if(N.irmaos)irmaos(g,w,o,t);if(N.procissao)procissao(g,w,o,t,view);if(N.horas)horas(g,w,o,t);if(N.torre)torre(g,w,o,t,view);
    for(const e of w.enemies)for(const a of e.aneis||[]){const q=P(o,a.x,a.y),k=clamp((138-a.r)/30);for(let j=0;j<4;j++)if(a.r>j*4)anel(g,q,a.r-j*4,['#ffffff','#bff0ff','#8ad4f4','#3e86c4'][j],(1-.2*j)*k,3+j,t*(j%2?1:-1));for(let j=0;j<8;j++){const u=j/8*TAU,z=P(o,a.x+Math.cos(u)*a.r,a.y+Math.sin(u)*a.r);glow(g,z.x,z.y-2,18,'#8ad4f4',.3*k);}}
    // Badalo: o alvo do salto e o tremor da queda.
    for(const e of w.enemies)if(e.type==='badalo'&&e.ondaAt!==undefined&&w.time-e.ondaAt<.4){const k=(w.time-e.ondaAt)/.4,q=P(o,e.x,e.y);anel(g,q,12+38*k,'#f0d08c',1-k,4);anel(g,q,6+34*k,'#9a6e42',(1-k)*.8,5);}
  }
  function live(g,w,o,view,t){
    const n=w.room.neve,velho=n.tempo==='antes',fora=n.sombra||n.irmaos;if(!velho)nevoa(g,o,t,view);root.AuroraMountainArt?.live(g,w,o,view,t);if(n.lamp)naMao(g,w,o,t);if(n.torre)cadente(g,w,o,t);semVoz(g,w,o,t);
    if(n.tempos&&n.trocaAt!==undefined&&w.time-n.trocaAt<.5){g.globalAlpha=(1-(w.time-n.trocaAt)/.5)*.55;g.fillStyle=velho?'#ffe8c0':'#d8f0ff';g.fillRect(0,0,view.w,view.h);g.globalAlpha=1;}
    for(let i=0;i<(fora?40:28);i++){const W=view.w+30,H=view.h+30,v=fora?11:velho?-4:5,x=(((h(i,3)*W+o.x*.8+Math.sin(t*.4+i)*12)%W)+W)%W-15,y=(((h(i,7)*H+o.y*.8+t*(v+6*h(i,5)*Math.sign(v)))%H)+H)%H-15;g.globalAlpha=.3+.3*Math.sin(t+i);dot(g,x,y,velho?(i%3?'#e0a868':'#fff0c0'):i%4?'#a8bcd8':'#eef8f6',fora&&i%5===0?2:1);}g.globalAlpha=1;
    const h0=w.hero,q=P(o,h0.x,h0.y);
    if(n.frio>.02){const k=n.frio;for(let i=0;i<26;i++){const a=i/26*TAU+t*.7,r=54-32*k+4*Math.sin(t*6+i);g.globalAlpha=k;dot(g,q.x+Math.cos(a)*r,q.y-18+Math.sin(a)*r*.8,i%3?'#8ad4f4':'#eafcff',k>.6?2:1);}g.globalAlpha=k*.28;g.fillStyle='#2a4a86';g.fillRect(0,0,view.w,view.h);g.globalAlpha=1;}
  }
  // Sem voz: três traços de som que tentam sair e se apagam. Vale em qualquer sala da montanha.
  function semVoz(g,w,o,t){const h0=w.hero;if(!(h0.mudo>0))return;const q=P(o,h0.x,h0.y),k=Math.min(1,h0.mudo*2),x=q.x,y=q.y-44-(h0.lift||0),s=h0.semVozAt!==undefined&&w.time-h0.semVozAt<.35?Math.sin(w.time*70)*2:0;g.globalAlpha=k;for(let i=0;i<9;i++){const a=i/9*TAU+t*2.4;dot(g,x+Math.cos(a)*11,y+2+Math.sin(a)*4,Math.sin(a)>0?'#8ad4f4':'#3e86c4',Math.sin(a)>0?2:1);}dot(g,x-3+s,y-7,'#0a1230',7,7);dot(g,x-2+s,y-5,'#c89a52',5,3);dot(g,x-1+s,y-6,'#f0d490',3,1);dot(g,x-3+s,y-2,'#94683a',7,1);dot(g,x-3+s,y-6,'#8ad4f4',1,1);dot(g,x+3+s,y-1,'#8ad4f4',1,1);for(let i=0;i<7;i++)dot(g,x-3+i+s,y-7+i,'#e8fbff',1);g.globalAlpha=1;}
  root.AuroraAbbey={da,tone,floor,light,walls,borda,dress(){},floorLive,live,put,semVoz,bloco,sheetReady:()=>ready};
})(window);

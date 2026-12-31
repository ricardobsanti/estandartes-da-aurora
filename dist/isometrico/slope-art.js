/* Arte da encosta (Capítulo IV): as salas de slope-rooms.js, com a mesma neve, a mesma pedra e o mesmo gelo da Vila Soterrada
 * (snowbound-art.js). As peças vêm de tools/battle-frames/encosta.py (assets/encosta.png). Água, vento, cordas, grades e frio são vivos. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraSlopeRooms,Regras=root.AuroraSlopeRules,Atlas=root.AuroraSlopeAtlas,Neve=root.AuroraSnowbound,M=root.AuroraRoomModel,Px=root.AuroraPixels,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit;
  const {smooth}=Px,{NEVE,PEDRA,GELO,css,neve,gelo,geada,laje,parede,paredao,pingente,nevoa,vapor,ALTO}=Neve,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,src=document.currentScript?.src||location.href;
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/encosta.png?v=0.65.1',src).href;
  function put(g,name,i,x,y){if(!ready)return;const q=Atlas[name][i];if(!q)return;g.drawImage(sheet,q[0],q[1],q[2],q[3],R(x)+q[4],R(y)+q[5],q[2],q[3]);}
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;
  const TOM={sope:[1,1,1.02],escada:[1.03,.97,1.08],lago:[.84,1.04,1.06],pinhal:[.84,.99,.96],rodas:[1.08,.97,.93]};
  let sala=null,N=null; // sala que está sendo pintada (hall-art.js chama floor(room) antes do piso)
  const da=room=>{sala=room;N=room.neve;return tone;};

  /* ---------- Chão ---------- */
  const FERRUGEM=[[34,24,28],[74,48,42],[122,84,62]],TABUA=[[24,20,30],[48,38,46],[74,58,62]];
  function trilho(x,y){ // dois trilhos e dormentes, meio engolidos pela neve
    const L=N.trilhos;if(!L)return null;const d=S.dist(L,x,y);if(d>17)return null;
    if(smooth(x,y,26,61)>.72)return null;if(Math.abs(d-9)<1.8)return FERRUGEM[Math.abs(d-9)<.8?2:1];
    let s=0,melhor=1e9,pos=0;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,e]=L[i],l=Math.hypot(c-a,e-b),u=clamp(((x-a)*(c-a)+(y-b)*(e-b))/(l*l)),m=Math.hypot(x-a-u*(c-a),y-b-u*(e-b));if(m<melhor){melhor=m;pos=s+u*l;}s+=l;}
    const k=pos%17;return k<6&&d<16?TABUA[k<1?0:k>4.6?1:2]:null;
  }
  function tone(x,y){const c=cru(x,y),t=TOM[N.lugar]||TOM.sope;return[c[0]*t[0],c[1]*t[1],c[2]*t[2]];}
  function cru(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,b=smooth(x,y,21,8);
    for(const q of N.rios||[]){const c=S.dist(q.L,x,y)+(N.rodas?0:(b-.5)*5);if(c<q.larg/2+7){
      if(c<q.larg/2)return c>q.larg/2-1.4?PEDRA[0]:geada(x,y,e);
      if(!N.rodas)return c<q.larg/2+3?PEDRA[1+(h(F(x/7),F(y/7),4)>.5?1:0)]:NEVE[c<q.larg/2+5?4:1];
      const k=laje(x+y*.4,y-x*.4,14,31);return c>q.larg/2+6||k.m<1?PEDRA[1]:PEDRA[clamp(F(2.4+k.q*1.6+e*.7+(c<q.larg/2+1.6?1:0)),1,5)];}}
    if(N.lago){const L=N.lago,X=L.x+L.c*L.w,Y=L.y+L.c*L.h,ond=(b-.5)*7,m=Math.min(x-L.x,X-x,y-L.y,Y-y)+ond*(1-clamp(Math.min(x-L.x,X-x,y-L.y,Y-y)/14));
      if(m>0){if(m<2.4)return GELO[4];if(m<5)return GELO[1];
        for(const q of N.selos){const [cx,cy]=S.casa(q),dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d<17){if(d>15.4||Math.abs(d-12.6)<.7)return GELO[5];const a=Math.atan2(dy,dx),s=Math.abs(((a/TAU*6)%1+1)%1-.5)*2;return d<12*(.35+.65*s*s)?GELO[d<4?5:4]:GELO[0];}}
        const u=((x-L.x)%L.c+L.c)%L.c,v=((y-L.y)%L.c+L.c)%L.c,g=Math.min(u,L.c-u,v,L.c-v); // riscos de serra: o quadriculado por onde os blocos correm
        if(g<.8&&smooth(x,y,13,7)>.2)return GELO[g<.45?4:3];return gelo(x,y,e,7);}
      if(m>-3)return NEVE[4];if(m>-7)return NEVE[1];}
    const D=N.degraus;if(D&&x>D.x0-9+(b-.5)*9&&x<D.x1+9+(b-.5)*9&&y>D.y0&&y<D.y1){ // degraus largos, com a quina gasta e neve nos cantos
      const v=(y-D.y0)%D.passo,j=F((y-D.y0)/D.passo),lado=Math.min(x-D.x0,D.x1-x),ac=smooth(x,y,24,j+3)+clamp((22-lado)/40,0,.5)+(v<7?.12:0);
      if(D.passo-v<4)return D.passo-v<1.2?PEDRA[0]:PEDRA[1];if(ac>.8)return neve(x,y,e);
      const w=30+12*h(j,4),i=F((x+h(j,5)*30)/w),f=(x+h(j,5)*30)%w;return D.passo-v<6.6?(D.passo-v<5?NEVE[4]:PEDRA[5]):f<1.2?PEDRA[0]:PEDRA[clamp(F(2+h(i,j,7)*1.5+e*.6+(f<3?.6:0)),1,4)];}
    const lee=N.vento&&sala.props.find(p=>p.abrigo&&Math.abs(x-p.x)<21-(y-p.y)*.13&&y>p.y&&y-p.y<62);if(lee&&smooth(x,y,12,5)<.74)return PEDRA[clamp(F(1.2+smooth(x,y,17,9)*2+e*.6),0,3)]; // atrás da rocha o vento não deixa neve
    const T=trilho(x,y);if(T)return T;
    const s=Math.min(...N.trilhas.map(L=>S.dist(L,x,y)))+(b-.5)*12;if(s<23){
      const q=laje(x,y,18,9);if(q.q>.42&&s<17-q.q*6&&smooth(x,y,30,17)>.55)return q.m<1.5?PEDRA[0]:PEDRA[clamp(F(1.6+q.q*1.4+e*.7+(q.m<3.2&&q.claro?1:0)),1,4)];
      return NEVE[clamp(F(.75+smooth(x,y,12,6)*1.5+e*.6+(s>17?.7:0)),0,3)];}
    if(N.lampioes&&smooth(x,y,34,23)>.74)return[[14,26,34],[22,40,46],[36,58,60]][clamp(F(e*1.6+b*1.4),0,2)]; // agulhas de pinho aparecendo
    return neve(x,y,e);
  }
  function light(x,y){const f=smooth(x+y*.4,y,74,20+(N.lugar.length*3)),c=sala.lights.find(l=>l.soft)||{x:300,y:260,radius:180},d=Math.hypot(x-c.x,y-c.y)/(c.radius*1.15);let m=N.lampioes?.86:1;if(d<1)m+=.26*(1-d*d);if(f>.6)m+=.22*Math.min(1,(f-.6)*8);return m;}
  const naBeira=(x,y)=>(N.rios||[]).some(q=>S.dist(q.L,x,y)<q.larg/2+16)||S.noLago(N,x,y)||S.degrau(N,x,y)||N.trilhas.some(L=>S.dist(L,x,y)<26)||!!N.trilhos&&S.dist(N.trilhos,x,y)<20;
  function floor(g,o,room){
    const B=M.B,s0=room.id.length*11;
    for(let i=0;i<R((B.x1-B.x0)*(B.y1-B.y0)/1500);i++){const x=B.x0+14+h(i,s0)*(B.x1-B.x0-28),y=B.y0+14+h(i,s0+1)*(B.y1-B.y0-28);if(naBeira(x,y))continue;const q=P(o,x,y);
      if(i%3===0){const w=9+F(h(i,4)*12);for(let k=0;k<4;k++)dot(g,q.x-w/2+k*1.6,q.y-k,css(NEVE[1+k]),w-k*3);dot(g,q.x-w/2-1,q.y+1,css(NEVE[0]),w+3);}
      else if(i%3===1)for(let j=0;j<5;j++){const l=3+F(h(i,j)*7),s=(j-2)*.35;for(let v=0;v<l;v++)dot(g,q.x-4+j*2+s*v,q.y-v,v>l-3?'#8f86a0':'#3a3448');}
      else{dot(g,q.x-1,q.y-1,'#111a2c',5,3);dot(g,q.x-1,q.y-2,css(NEVE[4]),4,1);}}
  }
  function borda(g,o,room){
    const B=M.B,A=room.doorAt;
    for(const [n,ax]of[[B.x1-B.x0,0],[B.y1-B.y0,1]])for(let i=0;i<n;i++){const x=ax?B.x1:B.x0+i,y=ax?B.y0+i:B.y1;if(ax&&room.doors.e&&Math.abs(y-A.e)<27||!ax&&room.doors.s&&Math.abs(x-A.s)<27)continue;
      const q=P(o,x,y),l=3+4*smooth(i,ax*50,13,33);for(let v=-2;v<l;v++)dot(g,q.x,q.y+v,css(NEVE[clamp(F(4.6-v*.7),1,5)]));if(h(i,ax,9)>.93)pingente(g,{x:q.x,y:q.y+l-1},6+F(h(i,7)*16));}
    // O riacho chega à beira e para no ar, em lâminas de gelo.
    for(const r of room.neve.rios||[])for(const [x,y]of[r.L[0],r.L[r.L.length-1]]){if(x<B.x1-1)continue;for(let k=-r.larg/2;k<r.larg/2;k++){const q=P(o,B.x1,y+k),l=16+22*h(F(k/3),3)*Math.cos(k/r.larg*3);for(let v=0;v<l;v++)dot(g,q.x,q.y+v,css(GELO[clamp(F(4.4-v/l*3.2+(h(F(k/2),5)-.5)*2),0,5)]));}}
  }
  function walls(g,o,room){
    const B=M.B,q=P(o,B.x0,B.y0),k=2/3,at=d=>room.doors[d]?R((room.doorAt[d]-(d==='n'?B.x0:B.y0))*k):null,s=room.id.length;
    const n=paredao(R((B.x1-B.x0)*k),s+4,{porta:at('n'),queda:{lago:92,rodas:null}[room.id]??null}),w=paredao(R((B.y1-B.y0)*k),s+9,{porta:at('w')});
    for(let u=0;u<w.width;u++)g.drawImage(w,u,0,1,ALTO,q.x-u-1,q.y+F(u/2)-ALTO,1,ALTO);
    for(let u=0;u<n.width;u++)g.drawImage(n,u,0,1,ALTO,q.x+u,q.y+F(u/2)-ALTO,1,ALTO);
    if(room.id==='rodas'&&room.doors.n)boca(g,P(o,room.doorAt.n,B.y0));
  }
  function boca(g,q){ // escoras de madeira em volta do portal da mina e, por cima, as duas polias
    for(const s of[-1,1])for(let v=0;v<70;v++)dot(g,q.x+s*38-3,q.y+s*19-v,v%23<2?'#0e0d16':'#4a3c48',7),dot(g,q.x+s*38-3,q.y+s*19-v,'#6a5658',2);
    for(let i=-46;i<=46;i++){dot(g,q.x+i,q.y+i*.5-78,'#0e0d16',1,11);dot(g,q.x+i,q.y+i*.5-77,h(F(i/5),2)>.6?'#6a5658':'#4a3c48',1,8);dot(g,q.x+i,q.y+i*.5-80,css(NEVE[4]),1,3);}
    for(const [x,c]of[[-20,['#6e8094','#2c3548']],[20,['#cc9c54','#6e4426']]])for(let v=-8;v<=8;v++)for(let u=-8;u<=8;u++){const d=Math.hypot(u,v);if(d<8)dot(g,q.x+x+u,q.y+x*.5-73+v,d>6.6?'#0b0d18':d>4?c[0]:d<2?'#0b0d18':c[1]);}
  }

  /* ---------- Peças ---------- */
  const D=Hall.DRAW;D.hallMargem=()=>{};
  D.hallCortina=(g,q,p,t)=>{const k=p.derrete||0,i=p.tranca==='n'||p.tranca==='s'?0:1;if(k>=1)return;if(k){g.save();g.beginPath();g.rect(q.x-60,q.y-90+k*92,120,130);g.clip();}put(g,'cortina',i,q.x,q.y);if(k)g.restore();
    glow(g,q.x,q.y-24,44,'#7cc4e4',.12+.04*Math.sin(t*.9));for(let n=0;n<5;n++){const u=(t*.3+h(n))%1;g.globalAlpha=Math.sin(u*Math.PI)*(1-k);const x=q.x+(h(n,3)-.5)*56,y=q.y+(i?-1:1)*(x-q.x)*.5-12-h(n,5)*34;dot(g,x-1,y,'#e8fbff',3);dot(g,x,y-1,'#e8fbff',1,3);}g.globalAlpha=1;
    if(k)for(let n=0;n<18;n++){const v=(t*1.7+h(n))%1,x=q.x+(h(n,3)-.5)*72,y=q.y+(i?-1:1)*(x-q.x)*.5;g.globalAlpha=1-v;dot(g,x,y-62*(1-k)-v*16,'#c8dce8',2,1);dot(g,x,y-10+v*14,'#8fd8ea',1,3);}g.globalAlpha=1;};
  D.hallBloco=(g,q,p,t)=>{const s=p.treme!==undefined&&t-p.treme<.25?Math.sin(t*70)*1.6:0;put(g,'bloco',0,q.x+s,q.y);const on=!p.vai&&sala?.neve?.selos&&Regras.cheio(root.auroraDungeon?.world?.room||sala,p.casa)&&(root.auroraDungeon?.world?.room.neve.selos||[]).some(z=>z[0]===p.casa[0]&&z[1]===p.casa[1]);
    glow(g,q.x,q.y-16,on?42:26,on?'#ffd890':'#7cc4e4',on?.34+.05*Math.sin(t*3):.14);if(on)for(let i=0;i<6;i++){const k=(t*.5+i/6)%1;g.globalAlpha=1-k;dot(g,q.x+Math.sin(i*2.1+t)*15,q.y-18-k*30,'#ffe6b0',k<.5?2:1);}g.globalAlpha=1;
    if(p.vai){const [dx,dy]=p.vai.d,v=P({x:0,y:0},dx,dy);for(let i=0;i<14;i++){const k=(t*3+h(i))%1,z=(h(i,2)-.5)*30;g.globalAlpha=(1-k)*.9;dot(g,q.x-v.x*(20+k*34)+z*.6*(dy?1:-1)*.8,q.y-v.y*(20+k*34)+z*.35-k*5,i%2?'#e8fbff':'#9cd8ea',k<.4?2:1);}g.globalAlpha=1;}};
  D.hallLampiaoNeve=(g,q,p,t)=>{const d=p.balanco!==undefined?Math.max(0,1-(t-p.balanco)/1.1):0,s=Math.sin(t*13)*3*d;put(g,'lampiao',p.lit?1:0,q.x+s*.4,q.y);const x=q.x+14+s,y=q.y-83;
    if(p.lit){const f=.5+.5*Math.sin(t*5+p.x);glow(g,x,y,56,'#ffb45c',.32+.05*f);glow(g,x,y,18,'#ffe2a0',.36);}else if(d)for(let i=0;i<8;i++){const k=1-d;g.globalAlpha=d*.7;dot(g,x+Math.sin(i*2+k*5)*6,y-10-k*24-i*2,'#8a96b0',2);g.globalAlpha=1;}
    if(d>.1)for(let i=0;i<10;i++){const k=clamp((1-d)*1.4-h(i)*.3);if(!k||k===1)continue;g.globalAlpha=1-k;dot(g,q.x+(h(i,2)-.3)*34,q.y-96+k*k*84,'#dcebf4',2,1);}g.globalAlpha=1;};
  D.hallAlavanca=(g,q,p)=>p.broken||put(g,'alavanca',p.k>.3?1:0,q.x,q.y);
  D.hallVagonete=(g,q,p,t)=>{put(g,'vagonete',0,q.x,q.y);glow(g,q.x,q.y-34,24,'#7cc4e4',.16+.04*Math.sin(t));};
  D.hallRoda=(g,q,p,t)=>{const r=root.auroraDungeon?.world?.room.neve.rodas?.[p.n]||{a:0,v:0},i=((F(-r.a/(TAU/64))%8)+8)%8;put(g,'roda',p.n*8+i,q.x,q.y);
    if(r.v>.1)for(let j=0;j<14;j++){const k=(t*1.6+h(j,p.n))%1,x=q.x-20+k*-16+(h(j,2)-.5)*18,y=q.y-4-Math.sin(k*Math.PI)*(12+10*h(j,4));g.globalAlpha=(1-k)*r.v;dot(g,x,y,j%2?'#aee8e4':'#ffffff',k<.5?2:1);}g.globalAlpha=1;};
  D.hallBiruta=(g,q,p,t)=>{put(g,'biruta',0,q.x,q.y);const V=root.auroraDungeon?.world?.room.neve.vento||{f:0},av=V.fase==='aviso'?.34+.2*Math.sin(t*22):0,k=Math.max(V.f||0,av,.05);
    let x=q.x,y=q.y-84,w=5;const X=-.9,Y=.42;for(let i=0;i<17;i++){const on=Math.sin(t*(4+k*14)-i*.7)*k*1.7,a=k**.5;x+=X*2*a+Math.sin(t*1.3+i*.3)*.2;y+=Y*2*a+(1-a)*2.1+on*.5;const c=F(i/4)%2?['#c4dde0','#94b6c4']:['#b0524a','#84303a'];dot(g,x,y-w,'#130c18',3,w*2+1);dot(g,x,y-w+1,c[0],3,w);dot(g,x,y+1,c[1],3,w-2);w=5-i*.17;}};
  // Grade: barras de ferro (e, na mina, outras de bronze) que sobem dentro do portal. p.h diz quanto cada uma já subiu.
  D.hallGrade=(g,q,p,t)=>{if(p.broken&&!p.h)return;const B=M.B,room=root.auroraDungeon?.world?.room||sala,z=P({x:q.x-P({x:0,y:0},p.x,p.y).x,y:q.y-P({x:0,y:0},p.x,p.y).y},room.doorAt.n,B.y0),H=p.h||[0,0];
    const arco=i=>34+Math.sqrt(Math.max(0,324-i*i));
    if(p.dupla)for(let i=-17;i<=17;i++){const lo=(H[1]||0)*46,top=arco(i);for(let v=lo;v<top;v++)if((v-lo)%9<2.4||Math.abs(Math.abs(i)-15)<1.6)dot(g,z.x+i,z.y+i*.5-v-3,(v-lo)%9<1?'#cc9c54':'#6e4426');}
    for(let i=-17;i<=17;i++){const b=((i+18)%6),lo=(H[0]||0)*46+(b===1?-3:0),top=arco(i);if(b<3)for(let v=Math.max(0,lo);v<top;v++)dot(g,z.x+i,z.y+i*.5-v,b===0?'#8494a6':b===1?'#48566c':'#191e2e');else for(const y of[10,28])if(lo+y<top)dot(g,z.x+i,z.y+i*.5-lo-y,'#48566c',1,2);}
  };
  Object.assign(Hall.COVER,{hallLampiaoNeve:[26,112],hallRoda:[14,34],hallBloco:[24,46],hallCortina:[40,70],hallVagonete:[28,46]});

  /* ---------- Vida ---------- */
  const O={x:0,y:0},leitos=new Map();
  function leito(room){
    let out=leitos.get(room.id);if(out)return out;out={};leitos.set(room.id,out);const Ag=root.AuroraAgua,c=(x,y)=>{const q=P(O,x,y);return[q.x,q.y];};
    for(const r of room.neve.rios||[]){const L=r.L,lista=[],m=r.larg/2-1;let tot=0,s=0;for(let i=1;i<L.length;i++)tot+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
      for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[e,f]=L[i],l=Math.hypot(e-a,f-b),n=Math.max(1,R(l/40)),dx=(e-a)/l,dy=(f-b)/l,nx=-dy*m,ny=dx*m;
        for(let k=0;k<n;k++){const u=l*k/n-(k?0:i>1?m*.7:0),v=l*(k+1)/n+(k===n-1&&i<L.length-1?m*.7:1),A=[a+dx*u,b+dy*u],Z=[a+dx*v,b+dy*v];lista.push({de:(s+l*k/n)/tot,x:(A[0]+Z[0])/2,y:(A[1]+Z[1])/2,corre:[(dx-dy)*30,(dx+dy)*30],s:Ag.superficie([c(A[0]+nx,A[1]+ny),c(Z[0]+nx,Z[1]+ny),c(Z[0]-nx,Z[1]-ny),c(A[0]-nx,A[1]-ny)])});}s+=l;}
      out[r.id]=lista;}
    return out;
  }
  const PEG=[];let onde=null,ult=null,lado=1;
  function pegadas(g,w,o,t,view,sup=S.surface){
    const H=w.hero;if(onde!==w.room){onde=w.room;PEG.length=0;ult=null;}
    if((H.lift||0)<2&&(!ult||Math.hypot(H.x-ult.x,H.y-ult.y)>13)){if(ult&&(sup===S.surface?sup(H.x,H.y,w.room):sup(w.room,H.x,H.y))==='snow'){const a=Math.atan2(H.y-ult.y,H.x-ult.x);lado=-lado;PEG.push({x:H.x-Math.sin(a)*3.4*lado,y:H.y+Math.cos(a)*3.4*lado,at:t});if(PEG.length>70)PEG.shift();}ult={x:H.x,y:H.y};}
    for(const p of PEG){const k=1-(t-p.at)/(w.room.neve.vento?.f>.3?6:16);if(k<=0||k>1.01)continue;const q=P(o,p.x,p.y);if(!seen(q,view,6))continue;g.globalAlpha=Math.min(1,k*1.6)*.75;dot(g,q.x-2,q.y-1,'#101a30',4,2);dot(g,q.x-2,q.y+1,'#7c94b0',4,1);}g.globalAlpha=1;
  }
  function floorLive(g,w,o,t,view){
    const Ag=root.AuroraAgua,z=P(o,0,0),n=w.room.neve;sala=w.room;pegadas(g,w,o,t,view);
    if(n.rios){const L=leito(w.room);for(const id in L){const s=n.agua[id];if(!s||s.q<=0)continue;for(const p of L[id]){if(p.de>=s.f)continue;const q=P(o,p.x,p.y);if(!seen(q,view,40))continue;g.globalAlpha=s.q;Ag.pinta(g,p.s,z.x,z.y,t,{pal:'fonte',nitida:true,corre:p.corre,rede:.5,espuma:.7});g.globalAlpha=1;if(h(p.x)>.4)vapor(g,q.x,q.y-2,t+p.x,3,10,.2*s.q);}}}
    if(n.selos)for(const q of n.selos){const c=P(o,...S.casa(q));glow(g,c.x,c.y,26,n.resolvido?'#ffd890':'#9ce0f0',n.resolvido?.3:.15+.06*Math.sin(t*1.6));}
    // Neve que corre rente ao chão durante a rajada.
    const V=n.vento;if(V&&V.f>0)for(let i=0;i<60;i++){const B=M.B,k=(t*(1.1+h(i)*.7)+h(i,3))%1,x=B.x0+h(i,F(t*(1.1+h(i)*.7)+h(i,3)))*(B.x1-B.x0),y=w.hero.y-190+k*380;if(y<B.y0||y>B.y1)continue;const q=P(o,x,y);g.globalAlpha=V.f*Math.sin(k*Math.PI)*.6;for(let j=0;j<4;j++)dot(g,q.x+j*4,q.y-j*2,'#b0cbe2',4,1);}g.globalAlpha=1;
  }
  function cordas(g,w,o,t){
    const n=w.room.neve;if(!n.cordas)return;const L=S.LAMPIOES,c=n.corda;
    for(const [a,b]of n.cordas){const p=P(o,...L[a]),q=P(o,...L[b]),puxa=c&&(c.n===a||c.n===b)?Math.max(0,1-(t-c.at)/1.3):0,l=Math.abs(q.x-p.x)+Math.abs(q.y-p.y),m=F(Math.max(24,l/2));let ax=null;
      for(let i=0;i<=m;i++){const u=i/m,on=puxa*Math.sin(u*Math.PI*5-t*26)*Math.sin(u*Math.PI)*4,x=p.x+(q.x-p.x)*u,y=p.y-103+(q.y-p.y)*u+Math.sin(u*Math.PI)*(12+l*.045)+on;g.globalAlpha=.92;if(ax!==null)dot(g,Math.min(x,ax),y,'#0e0d16',Math.abs(x-ax)+1,2),dot(g,Math.min(x,ax),y,puxa>.1?'#e8d8a8':'#8c7670',Math.abs(x-ax)+1,1);ax=x;
        if(i%9===5){const s=Math.sin(t*2+i)*1.2;dot(g,x-1,y+1,'#84303a',4,2);dot(g,x+s*.5,y+3,'#b0524a',3,2);dot(g,x+s,y+5,'#84303a',1,2);}}}
    g.globalAlpha=1;
  }
  function rajada(g,w,o,t,view){
    const V=w.room.neve.vento;if(!V)return;const av=V.fase==='aviso'?V.t/V.aviso:0,k=Math.max(V.f,av*.28);if(k<=0)return;
    const W=view.w+160,H=view.h+120,n=R(70*k);for(let i=0;i<n;i++){const v=1.3+h(i)*1.2,u=(t*v+h(i,2))%1,x=((h(i,3)*W*1.4+o.x*.9)%W+W)%W-u*W*.8+W*.35,y=((h(i,5)*H*1.4+o.y*.9)%H+H)%H+u*H*.42-H*.3,l=8+F(h(i,7)*26*k);g.globalAlpha=(.25+.5*h(i,9))*k;
      for(let j=0;j<l;j+=4)dot(g,x+j,y-j*.47,i%4?'#b4c8dc':'#eef7ff',4,i%7===0?2:1);}g.globalAlpha=1;
  }
  let geadaTela=null;
  function congela(g,w,view){ // o frio toma a tela pelos cantos, em agulhas
    const k=w.hero.gelado||0;if(k<.12&&!w.room.neve.frio)return;const key=view.w+','+view.h;
    if(geadaTela?.key!==key){const c=document.createElement('canvas');c.width=view.w;c.height=view.h;const q=c.getContext('2d'),im=q.createImageData(view.w,view.h),d=im.data;
      for(let y=0;y<view.h;y++)for(let x=0;x<view.w;x++){const m=Math.min(x,view.w-x,y*1.1,(view.h-y)*1.1),r=smooth(x,y,19,3)*22+Math.abs(Math.sin((x+y)*.21+smooth(x,y,31,5)*9))*13;if(m<r+14){const i=(y*view.w+x)*4,a=clamp((r+14-m)/34),e=F(a*4+h(x&3,y&3)*.9);d[i]=168;d[i+1]=214;d[i+2]=236;d[i+3]=[0,20,44,72,96][clamp(e,0,4)];}}
      q.putImageData(im,0,0);geadaTela={key,c};}
    if(k<.12)return;g.globalAlpha=clamp((k-.12)/.7);g.drawImage(geadaTela.c,0,0);g.globalAlpha=1;
  }
  function live(g,w,o,view,t){nevoa(g,o,t,view);cordas(g,w,o,t);root.AuroraMountainArt?.live(g,w,o,view,t);Neve.flocos(g,o,t,view);rajada(g,w,o,t,view);congela(g,w,view);}
  root.AuroraSlope={da,tone,floor,light,walls,borda,dress(){},floorLive,live,put,pegadas,sheetReady:()=>ready};
})(window);

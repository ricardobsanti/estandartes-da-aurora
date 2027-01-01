/* Arte do cume (Capítulo IV): gelo azul fundo, neve penteada pelo vento e as cortinas da aurora no céu, que tingem o chão. As salas estão em
 * peak-room.js, as regras em peak-rules.js e as peças em tools/battle-frames/cume.py (assets/cume.png). Vivos: a corda esticada, os fios entre
 * as pedras do céu, os rastros de neve, o luar que corre e tudo o que a Guardiã faz ao chão. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,S=root.AuroraPeakRooms,Regras=root.AuroraPeakRules,Atlas=root.AuroraPeakAtlas,Neve=root.AuroraSnowbound,M=root.AuroraRoomModel,Px=root.AuroraPixels,{P,R,F,TAU,h,dot}=root.AuroraDressing.kit;
  const {smooth}=Px,{NEVE,GELO,css,gelo,laje,pingente,nevoa,flocos}=Neve,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,src=document.currentScript?.src||location.href,suave=k=>k*k*(3-2*k);
  const ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const FUNDO=ramp('060b1e 0c1838 143060 20508c 3a80b8 70b8dc b8e8f4 f0fcff'),PEDRA=ramp('0c1022 171e34 242e4a 364260 4e5c7c 6e7e9c 94a4be'),NEV=ramp('121c38 1e3054 304e78 4e749a 7ea2be b0cedc e2f2f4');
  const ALTO=150,sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/cume.png?v=0.66.0',src).href;
  function put(g,name,i,x,y,vira){if(!ready)return;const q=Atlas[name][i];if(!q)return;if(vira){g.save();g.translate(R(x),R(y));g.scale(-1,1);g.drawImage(sheet,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);g.restore();}else g.drawImage(sheet,q[0],q[1],q[2],q[3],R(x)+q[4],R(y)+q[5],q[2],q[3]);}
  const glow=(g,x,y,r,c,a)=>a>0&&root.AuroraLumen?.glow(g,x,y,r,c,a),seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m,tela=(w,h0)=>{const c=document.createElement('canvas');c.width=w;c.height=h0;return c;};
  let sala=null,N=null;const da=room=>{root.AuroraSlope.da(room);sala=room;N=room.neve;return tone;},mundo=()=>root.auroraDungeon?.world,neve=()=>mundo()?.room?.neve||N,agora=t=>mundo()?.time??t;
  const anel=(g,c,r,cor,a,passo=5,fase=0)=>root.AuroraMec.anel(g,c.x,c.y,r*.94,cor,a,{larg:passo>6?2:5,giro:fase||r*.04});
  function mancha(g,q,r,cor,a){g.globalAlpha=a;g.fillStyle=cor;const b=r*.471;for(let y=-R(b);y<=b;y++){const l=Math.sqrt(Math.max(0,1-(y/(b||1))**2))*r*.943;g.fillRect(R(q.x-l),R(q.y+y),R(l*2),1);}g.globalAlpha=1;}

  /* ---------- Chão ---------- */
  const trilha=(x,y)=>{let m=999;for(const L of N.caminho||[])m=Math.min(m,S.dist(L,x,y));return m;};
  function disco(x,y,cx,cy,r,e){ // roseta de gelo talhado
    const d=Math.hypot(x-cx,y-cy);if(d>r+5)return null;if(d>r+3)return FUNDO[0];if(d>r)return FUNDO[5];if(d>r-1.6)return FUNDO[1];
    const a=((Math.atan2(y-cy,x-cx)/TAU*12)%1+1)%1,s=Math.abs(a-.5)*2,anelar=Math.abs((d/r)%.34-.17)<.02;if(anelar)return FUNDO[5];const p=d<r*(.4+.5*s);return FUNDO[clamp(F((p?3.2:1.9)+e*.8+(Math.abs(d-r*(.4+.5*s))<1.1?2:0)),0,6)];
  }
  function tone(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4,b=smooth(x,y,21,8),B=M.B;
    for(const f of N.fendas||[]){const d=S.dist(f.L,x,y)+(b-.5)*7,L=f.larg/2;if(d<L+7){if(d<L){const k=(L-d)/L;return k<.12?FUNDO[5]:k<.3?FUNDO[clamp(F(3.4-k*7+(b-.5)*2),1,4)]:k<.55?FUNDO[1]:FUNDO[0];}if(d<L+2)return FUNDO[7];if(d<L+4.4)return NEV[6];}}
    if(N.ceu){const [a,c,r]=S.CEU.espelho,d=Math.hypot(x-a,y-c)+(b-.5)*3;if(d<r+9){if(d>r+6)return NEV[1];if(d>r+2)return NEV[6];if(d>r)return FUNDO[6];const v=smooth(x,y,34,3);if(d>r-4)return FUNDO[d>r-1.6?4:2];return FUNDO[clamp(F(.2+v*1.1+e*.5),0,1)];}}
    if(N.rastro)for(const [i,[a,c]]of S.RASTRO.lajes.entries()){const d=Math.max(Math.abs(x-a),Math.abs(y-c));if(d<24){if(d>21.5)return NEV[1];if(d>19)return PEDRA[0];}void i;}
    if(N.rostos)for(const [a,c]of S.ROSTOS.nichos){const q=disco(x,y,a,c,24,e);if(q)return q;}
    if(N.arena){const [a,c]=S.ARENA.centro,d=Math.hypot(x-a,y-c);for(const [r,l]of[[206,5],[118,4],[52,3]]){const m=Math.abs(d-r);if(m<l+1.4){if(m>l)return FUNDO[0];const s=((Math.atan2(y-c,x-a)/TAU*(r/5.4))%1+1)%1;return FUNDO[clamp(F(3+e+(s<.12?-2.4:s<.24?1.6:0)+(m<1?1.2:0)),0,6)];}}
      if(d<206){const v=smooth(x*.8+y*.3,y,58,5),ris=Math.abs(Math.sin((x*.6+y)*.045+v*7));if(v<.62||d<118){const t=(d<52?2.9:d<118?2.2:1.7)+v*1.3+e*.7+(ris<.035?2.2:ris<.07?-.8:0);return FUNDO[clamp(F(t),1,6)];}}}
    // gelo polido que aparece onde o vento varreu
    const lp=smooth(x*.55+y*.2,y*1.2,62,12+(N.lugar.length*5)),tr=trilha(x,y)+(b-.5)*13;
    if(tr<20){const q=laje(x,y,19,7);if(q.q>.36&&tr<16-q.q*4)return q.m<1.5?PEDRA[0]:PEDRA[clamp(F(1.5+q.q*1.6+e*.7+(q.m<3.2&&q.claro?1.1:0)),1,5)];return NEV[clamp(F(1.6+b*1.4+e*.7),1,4)];}
    if(lp>.68){if(lp<.7)return NEV[5];const v=smooth(x,y,30,9),ris=Math.abs(Math.sin((x-y*.5)*.05+v*8));return FUNDO[clamp(F(1.6+v*1.7+e*.7+(ris<.04?2.4:ris<.08?-.7:0)),1,6)];}
    // neve penteada: ondas curtas na direção do vento
    const o=Math.sin((x*.34+y*.94)*.17+smooth(x,y,70,4)*9+Math.sin((x*.94-y*.34)*.05)*1.5),n=smooth(x,y,96,6),beira=Math.min(x-B.x0,B.x1-x,y-B.y0,B.y1-y);
    const forte=clamp((smooth(x,y,130,15)-.46)*5);return NEV[clamp(F(1.35+n*1.3+e*.75+(o>.9?.95:o>.78?.4:o<-.93?-.5:0)*forte+(beira<16?.7:0)),0,5)];
  }
  // A luz do céu cai em faixas largas, verdes e violeta; a cor vem das luzes da sala.
  function light(x,y){let m=.9;for(const l of sala.lights){const d=Math.hypot(x-l.x,y-l.y)/(l.radius*1.1);if(d<1)m+=.34*(1-d*d);}const s=Math.sin((x-y*.7)*.013+smooth(x,y,120,3)*3);if(s>.5)m+=.2*(s-.5);return m;}
  function floor(g,o,room){
    const B=M.B,s0=room.id.length*17,cheio=(x,y)=>trilha(x,y)<24||(N.fendas||[]).some(f=>S.dist(f.L,x,y)<f.larg/2+12)||S.noEspelho(N,x,y,16)||N.arena&&Math.hypot(x-S.ARENA.centro[0],y-S.ARENA.centro[1])<216||N.rastro&&S.RASTRO.lajes.some(([a,b])=>Math.hypot(x-a,y-b)<38)||N.rostos&&S.ROSTOS.nichos.some(([a,b])=>Math.hypot(x-a,y-b)<36);
    for(let i=0;i<R((B.x1-B.x0)*(B.y1-B.y0)/2300);i++){const x=B.x0+14+h(i,s0)*(B.x1-B.x0-28),y=B.y0+14+h(i,s0+1)*(B.y1-B.y0-28);if(cheio(x,y))continue;const q=P(o,x,y);
      if(i%4===0)for(let j=0;j<5;j++){const l=3+F(h(i,j)*8),s=(j-2)*.7;for(let v=0;v<l;v++)dot(g,q.x-3+j*1.6+s*v*.4,q.y-v,css(FUNDO[v>l-2?7:j<2?5:3]));if(!j)dot(g,q.x-5,q.y+1,css(NEV[0]),11,1);}
      else if(i%4<3){const w=10+F(h(i,4)*14);for(let k=0;k<4;k++)dot(g,q.x-w/2+k*2,q.y-k,css(NEV[2+k]),w-k*3.6);dot(g,q.x-w/2-1,q.y+1,css(NEV[0]),w+3);}
      else{dot(g,q.x-3,q.y-1,css(PEDRA[0]),8,3);dot(g,q.x-3,q.y-3,css(PEDRA[2]),7,3);dot(g,q.x-2,q.y-4,css(NEV[6]),5,1);}}
  }

  /* ---------- Paredes: dentes de gelo ---------- */
  function dentes(len,seed,{porta=null}){
    const s=Px.buffer(len,ALTO),D=[];for(let i=-1;i<len/19+1;i++)for(const c of[0,1])D.push({x:i*19+h(i,seed+c)*15,w:13+13*h(i,seed+2+c),a:c?34+34*h(i,seed+4):58+78*h(i,seed+5)**1.5,l:(h(i,seed+6+c)-.5)*18,c,s:i*3+c});
    for(let u=0;u<len;u++){for(let v=0;v<ALTO;v++){let cor=null;for(const q of D){const k=v/q.a;if(k>=1)continue;const cx=q.x+q.l*k,w=q.w*(1-k)**.62,d=u-cx;if(Math.abs(d)>w)continue;const z=d/w,quina=-.15+.3*Math.sin(q.s*2.1),lado=z<quina?0:1,n=smooth(u*1.3,v*.5,13,q.s);
          let t=(q.c?3.3:2.3)-(lado?1.35:0)+n*1.2-(q.c?0:.5)+k*1.1;if(Math.abs(z-quina)<1.1/w)t+=2.3;if(Math.abs(z)>1-1.3/w)t=lado?.4:t+.9;const f=(v+z*9+q.s*5)%27;if(f<1)t+=lado?.8:1.3;if(v<16)t-=(16-v)/11;if(k>.88)t=6.6;cor=FUNDO[clamp(F(t+(((u&1)*2+(v&1)*3)%4)/6),0,7)];}
        if(cor)s.px(u,v,cor);}
      const d=6+13*smooth(u,4,29,seed+6);for(let v=0;v<d;v++)s.px(u,v,NEV[clamp(F(1.6+v/d*3.4+(h(u>>1,v>>1)>.86?1:0)),1,6)]);}
    if(porta!==null){ // passagem: dois dentes maiores que se encostam no alto
      for(let v=0;v<86;v++)for(let x=-40;x<=40;x++){const a=Math.abs(x),arco=v<30?19:19*Math.sqrt(Math.max(0,1-((v-30)/30)**2)),fora=v<66?37-v*.12:Math.max(0,29*(1-(v-66)/20));if(a>=fora)continue;if(a<arco&&v<60){s.px(porta+x,v,v<4?NEV[2]:v>40?[5,10,26]:[8,16,38]);continue;}
        const z=(a-arco)/(fora-arco+.01),f=(v*.8+x*.7+200)%23;let t=x<0?3.6-z*1.4:2.2-z*1.1;if(z<.1)t+=2.2;if(f<1.2)t+=1.4;if(z>.93)t=.5;if(v>80-a*.5)t=6.4;s.px(porta+x,v,FUNDO[clamp(F(t+(((x&1)*2+(v&1)*3)%4)/6),0,7)]);}
      for(let x=-36;x<=36;x++){const b=58+6*Math.cos(x*.08);if(h(x>>1,seed+3)>.72){const L=6+16*h(x>>1,8);for(let v=0;v<L;v++)s.px(porta+x,b+2-v,FUNDO[v>L-3?7:5]);}}}
    return s.done();
  }
  function walls(g,o,room){
    const B=M.B,q=P(o,B.x0,B.y0),k=2/3,at=d=>room.doors[d]?R((room.doorAt[d]-(d==='n'?B.x0:B.y0))*k):null,s=room.id.length*3+room.gx;
    const n=dentes(R((B.x1-B.x0)*k),s+4,{porta:at('n')}),w=dentes(R((B.y1-B.y0)*k),s+9,{porta:at('w')});
    for(let u=0;u<w.width;u++)g.drawImage(w,u,0,1,ALTO,q.x-u-1,q.y+F(u/2)-ALTO,1,ALTO);
    for(let u=0;u<n.width;u++)g.drawImage(n,u,0,1,ALTO,q.x+u,q.y+F(u/2)-ALTO,1,ALTO);
  }
  const borda=(g,o,room)=>root.AuroraSlope.borda(g,o,room);

  /* ---------- Céu do cume ---------- */
  // Três cortinas de luz que ondulam devagar. Colunas de pontos, mais claras na barra de baixo.
  function ceu(g,view,o,t){
    for(let c=0;c<3;c++){const cor=[['#2a8a78','#58d0a0','#c8ffe0'],['#3a5ab8','#6a8cf0','#d0dcff'],['#6a3a9a','#a868d8','#f0d0ff']][c],base=view.h*(.16+.11*c),v=[.07,-.05,.09][c];
      for(let i=-10;i<view.w+10;i+=3){const k=(i+o.x*.06)/view.w,y=base+Math.sin(k*4.2+t*v*2+c*2)*26+Math.sin(k*11-t*v*3+c)*9,dobra=.5+.5*Math.sin(k*23+t*v*6+c*3+Math.sin(k*7+t*.1)*2),l=38+56*dobra*(.6+.4*Math.sin(k*3+c+t*.06));
        for(let j=0;j<l;j+=4){const u=j/l;g.globalAlpha=(1-u)**1.5*(.3+.6*dobra)*(u<.12?1.2:1);g.fillStyle=cor[u<.1?2:u<.45?1:0];g.fillRect(i,R(y-j),2,3);}}}
    g.globalAlpha=1;for(let i=0;i<46;i++){const a=.5+.5*Math.sin(t*(1+h(i)*2)+i);if(a<.45)continue;g.globalAlpha=a;dot(g,h(i,2)*view.w,h(i,5)*view.h*.55,i%6?'#cfe0f4':'#ffffff',i%11===0?2:1);}g.globalAlpha=1;
  }

  /* ---------- Blocos pintados uma vez ---------- */
  const D=Hall.DRAW,bloco=(...a)=>root.AuroraAbbey.bloco(...a),poe=(g,b,q)=>g.drawImage(b.c,R(q.x)-b.x,R(q.y)-b.y);
  const corGelo=(s,v,alto,l,sd)=>{const k=smooth(s,v*1.2,10,sd),r=Math.abs(Math.sin(s*.27+v*.2+k*3));return FUNDO[clamp(F(1.7+k*2.6+(r<.1?2:0)-(l?1.1:0)+(v>alto-4?1.6:0)-(v<4?1:0)),0,7)];};
  const Mec=root.AuroraMec,afunda=(g,b,q,s,t=0)=>Mec.afunda(g,b.c,R(q.x)-b.x+(s?F(t*30)%2:0),R(q.y)-b.y,s);
  D.hallMuroGelo=(g,q,p)=>poe(g,bloco('murogelo'+p.v,30,16,[36,30,38,33][p.v],(f,u,v)=>{const s=p.v*30+u,a=[36,30,38,33][p.v];if(f==='t')return NEV[clamp(F(3.6+smooth(s,v,8,p.v)*2.6),0,6)];if(v>a-4-4*smooth(s,2,7,p.v))return NEV[f==='f'?6:4];return corGelo(s,v,a,f==='l',p.v+3);}),q);
  D.hallComporta=(g,q,p,t)=>{const k=clamp(p.abre||0);if(k>=1)return;const b=bloco('comporta',60,14,46,(f,u,v)=>{if(f==='t')return PEDRA[5];const a=u%10;if(v>40||v<4)return PEDRA[f==='f'?4:2];if(a<1.2||v%14<1.2)return PEDRA[0];const x=a-5.6,y=v%14-7.4;if(Math.abs(x)+Math.abs(y)<3)return FUNDO[f==='f'?5:3];return PEDRA[clamp(F(2.6+(h(F(u/10),F(v/14),3)-.5)*1.4-(f==='l'?1:0)+(a<2.4?1:0)),0,6)];});
    afunda(g,b,q,R(k*46),t);if(k>0)Mec.arrasta(g,q.x,q.y+2,t,30,'pedra',.5,1-k*.4);};
  D.hallLajeGelo=(g,q,p,t)=>{const k=clamp(p.abre||0);if(p.broken||k>=1)return;const x=p.tranca==='n'||p.tranca==='s',w=x?60:16,d=x?16:60,b=bloco('lajegelo'+(x?0:1),w,d,56,(f,u,v)=>{const L=x?f==='f':f==='l',s=u;if(f==='t')return NEV[clamp(F(4+smooth(u,v,7,2)*2.4),0,6)];if(v>50-5*smooth(s,1,7,4))return NEV[L?6:4];
      if(L){const X=u-30,Y=v-27,r=Math.hypot(X,Y);if(r<15){const a=((Math.atan2(Y,X)/TAU*6)%1+1)%1,z=Math.abs(a-.5)*2;if(r>13.4)return FUNDO[6];if(r>12)return FUNDO[0];return r<12*(.3+.65*z*z)?FUNDO[r<4?7:5]:FUNDO[1];}}return corGelo(s,v,56,!L,7);});
    if(k>0){Mec.desfaz(g,b.c,R(q.x)-b.x,R(q.y)-b.y+R(k*9),k,'gelo');const e=x?.5:-.5;for(const s of[-22,0,22])Mec.em(g,'leque'+(s>0?1:0),(t*1.9+s*.3)%1<0?0:(t*1.9+s*.3)%1,q.x+s,q.y+s*e+2,{flip:s<0,pal:'gelo',alpha:1-k*.5});for(const s of[-16,14])Mec.em(g,'estilhaco'+(s>0?1:0),k*1.7-(s>0?.35:.05),q.x+s,q.y+s*e-6);}else poe(g,b,q);glow(g,q.x,q.y-26,40,'#7cc4e4',(.14+.04*Math.sin(t))*(1-k));if(!k)Mec.brilhos(g,q.x,q.y-10,t,2,50,40);};

  /* ---------- Peças ---------- */
  D.hallAgulha=(g,q,p,t)=>{put(g,'agulha',p.v,q.x,q.y);if(p.v<2){const u=(t*.32+h(p.x))%1;Mec.em(g,'faisca',u*3.2,q.x,q.y-[96,56][p.v]);}};
  D.hallMarco=(g,q)=>put(g,'marco',0,q.x,q.y);
  D.hallRolo=(g,q)=>{const n=neve(),u=n.preso?1:n.fio?clamp(n.fio.gasta/S.CORDA.L):0;put(g,'rolo',clamp(F(u*4.99),0,4),q.x,q.y);};
  const naCorda=(n,i)=>(n.preso?.piv||n.fio?.piv||[]).some(q=>q[0]===i);
  D.hallEstacaGelo=(g,q,p,t)=>{const n=neve(),on=naCorda(n,p.n);put(g,'estaca',on?1:0,q.x,q.y);if(on)glow(g,q.x,q.y-20,26,'#ffb45c',n.preso?.4:.22+.05*Math.sin(t*3+p.n));};
  D.hallArgola=(g,q,p,t)=>{const n=neve(),s=n.frouxa===undefined?9:agora(t)-n.frouxa;put(g,'argola',n.preso?1:0,q.x+(s<.4?Math.sin(s*60)*1.5:0),q.y);if(n.preso)glow(g,q.x,q.y-24,34,'#ffb45c',.4);else glow(g,q.x,q.y-24,20,'#ffb45c',.12);};
  D.hallEstrela=(g,q,p,t)=>{const n=neve(),fim=!S.CEU.figuras[n.figura],on=n.ponta===p.n||(n.tracos||[]).some(z=>z.includes(p.n))||fim||n.acerto!==undefined&&agora(t)-n.acerto<1.5&&(n.feitas||[]).slice(-1)[0]?.tracos.some(z=>z.includes(p.n)),b=p.bate===undefined?9:agora(t)-p.bate;put(g,'estrela',p.n+(on?7:0),q.x+(b<.2?Math.sin(b*90)*1.3:0),q.y);
    const z=q.y-ALT[p.n];glow(g,q.x,z,on?34:18,'#8ac4ff',on?.5+.08*Math.sin(t*4+p.n):.16+.05*Math.sin(t*1.4+p.n));if(n.ponta===p.n){anel(g,q,17+2*Math.sin(t*5),'#d0e8ff',.8,5,t);}};
  const ALT=[23,19,25,20,24,19,22];
  D.hallCristalRastro=(g,q,p,t)=>{const n=neve(),grava=n.grava?.n===p.n,on=grava||!!n.rastros?.[p.n],c=['#8ad4f4','#ffc48a'][p.n];put(g,'cristalr',p.n+(on?2:0),q.x,q.y);glow(g,q.x,q.y-26,on?46:26,c,on?.42+.1*Math.sin(t*(grava?12:2.4)):.18);
    if(grava){const k=n.grava.t/S.RASTRO.grava;Mec.anel(g,q.x,q.y,20,'#4a6a94',.8,{larg:2,brilho:false});Mec.anel(g,q.x,q.y,20,'#ffffff',1,{larg:2,ate:1-k});for(let i=0;i<5;i++){const u=(t*.9+i/5)%1;Mec.fita(g,v=>{const a=v*6+i*1.26;return[q.x+Math.cos(a)*(26-21*v),q.y-4-v*38+Math.sin(a)*8*(1-v)];},u,{larg:2.6,pal:p.n?'fogo':'eco',comp:.35,passos:20});}}};
  // O corpo de neve que repete a Aurora: o mesmo desenho dela, em geada, soltando flocos.
  const boneca=[0,1].map(()=>tela(120,110));
  D.hallRastroCorpo=(g,q,p,t)=>{const c=neve().corpos?.[p.n],w=mundo();if(!c||!w)return;const b=boneca[p.n],k=b.getContext('2d'),cor=['#bfe8fa','#ffe0bc'][p.n];k.globalCompositeOperation='source-over';k.clearRect(0,0,120,110);
    const st=['attack','jump','roll','guard'].includes(c.state)?'move':c.state;root.AuroraRender.drawHero(k,{...w.hero,x:60,y:86,face:c.face,state:st==='dead'?'move':st,t:0,moving:c.anda&&!c.parado,running:false,echo:true,archivePose:null,invul:0,chama:null},t);
    k.globalCompositeOperation='source-atop';k.globalAlpha=.6;k.fillStyle=cor;k.fillRect(0,0,120,110);k.globalAlpha=1;
    const T0=(w.room.neve.rastros[p.n]?.passos.length||0)*S.RASTRO.passo,fim=clamp((T0+S.RASTRO.espera-c.u)/.5),ini=clamp(c.u/.4),a=Math.min(fim,ini);mancha(g,q,9,'#050a1c',.35*a);g.globalAlpha=a;g.drawImage(b,R(q.x)-60,R(q.y-(c.lift||0))-86);g.globalAlpha=1;glow(g,q.x,q.y-18,34,cor,.5*a);
    Mec.brilhos(g,q.x,q.y-8,t+p.n,2,24,34,{al:a,pal:p.n?'fogo':'eco'});const at=Mec.muda(p,'ali',a>.02,t);if(at<.6)Mec.em(g,'leque0',at/.6,q.x+6,q.y+2,{pal:p.n?'terra':'neve'});};
  // Estátuas: andam aos trancos, balançando de um lado para o outro, e param no mesmo instante em que são vistas.
  D.hallSemRosto=(g,q,p,t)=>{const v=p.estado==='nicho',i=v?3:p.anda?1+F((p.passo||0)/9)%2:0,d=P({x:0,y:0},p.dir?.x??1,p.dir?.y??0),s=p.tocou===undefined?9:agora(t)-p.tocou;put(g,'semrosto',p.n*4+i,q.x,q.y-(p.anda?Math.abs(Math.sin((p.passo||0)/9*Math.PI))*1.6:0),!v&&d.x<-.05);
    if(v){glow(g,q.x,q.y-32,40,'#ffc890',.42+.06*Math.sin(t*1.7+p.n));Mec.brilhos(g,q.x,q.y-14,t+p.n,2,26,40,{pal:'ouro'});}
    else if(p.anda){const u=(p.passo||0)/9,c=F(u);Mec.em(g,'leque'+c%2,(u-c)*.95,q.x+(c%2?-6:6),q.y+2,{flip:c%2>0,alpha:.75});}
    if(s<.5)glow(g,q.x,q.y-30,44,'#8ad4f4',.6*(1-s*2));};
  D.hallLanca=(g,q,p,t)=>{const w=mundo(),v=w?w.time-(p.cravou||0):9,treme=v<.4?Math.sin(v*75)*2.4*(1-v*2.5):0;if(p.broken)return;const resta=(p.ate||1e9)-(w?.time||0);put(g,'lanca',p.v,q.x+treme+(resta<1.4?Math.sin(t*60)*.8:0),q.y);glow(g,q.x,q.y-40,26,'#8ad4f4',.2+.05*Math.sin(t*2+p.x));if(v<.6)for(const f of[false,true])Mec.em(g,'leque'+(f?1:0),v/.6,q.x+(f?-5:5),q.y+2,{flip:f,pal:'gelo'});};
  Object.assign(Hall.COVER,{hallAgulha:[16,96],hallMarco:[16,70],hallEstacaGelo:[7,44],hallArgola:[14,34],hallRolo:[18,30],hallEstrela:[12,48],hallCristalRastro:[14,58],hallSemRosto:[12,56],hallLanca:[9,92],hallMuroGelo:[22,44],hallComporta:[36,52],hallLajeGelo:[38,66]});

  /* ---------- Corda ---------- */
  function trecho(g,a,b,t,vibra=0,folga=0){ // torcida: três tons que se repetem, com sombra no chão
    const n=Math.max(2,F(Math.hypot(b.x-a.x,b.y-a.y))),dx=(b.x-a.x)/n,dy=(b.y-a.y)/n;for(let i=0;i<=n;i++){const u=i/n,s=Math.sin(u*Math.PI),on=vibra*Math.sin(u*Math.PI*4+t*70)*s,x=a.x+dx*i,y=a.y+dy*i+folga*s+on;g.fillStyle='rgba(4,8,24,.4)';g.fillRect(R(x),R(a.y+a.z+(b.y+b.z-a.y-a.z)*u),1,1);dot(g,x,y,'#2a1620',2,3);dot(g,x,y,['#e0bc84','#bc8a58','#8a5a3c'][F(i/2)%3],2,2);}
  }
  function corda(g,w,o,t){
    const n=w.room.neve,K=S.CORDA,ponto=(x,y,z)=>{const q=P(o,x,y);return{x:q.x,y:q.y-z,z};},est=i=>ponto(...K.estacas[i],19);
    const monta=(piv,fim)=>[ponto(...K.rolo,14),...piv.map(q=>est(q[0])),fim];
    if(n.fio){const H=w.hero,q=ponto(H.x,H.y,15+(H.lift||0)),L=monta(n.fio.piv,q),resta=1-clamp(n.fio.gasta/K.L),v=n.fio.puxao!==undefined&&w.time-n.fio.puxao<.5?2.2*(1-(w.time-n.fio.puxao)*2):n.fio.pegou!==undefined&&w.time-n.fio.pegou<.35?1.4:0;for(let i=1;i<L.length;i++)trecho(g,L[i-1],L[i],t,v,i===L.length-1?resta*7:0);dot(g,q.x-2,q.y-1,'#54302a',5,4);dot(g,q.x-1,q.y-1,'#e0bc84',3,2);
      if(n.fio.pegou!==undefined&&w.time-n.fio.pegou<.5){const k=(w.time-n.fio.pegou)*2,c=n.fio.piv.length&&est(n.fio.piv[n.fio.piv.length-1][0]);if(c)Mec.onda(g,c.x,c.y,5+22*k,k*.98+.01,{pal:'ouro',larg:7});}}
    else if(n.preso){const L=monta(n.preso.piv,ponto(...K.argola,18)),v=Math.max(0,1-(w.time-n.preso.at)/1.2);for(let i=1;i<L.length;i++){trecho(g,L[i-1],L[i],t,v*3);for(let j=0;j<3;j++){const u=((t*.5+j/3+i*.2)%1),x=L[i-1].x+(L[i].x-L[i-1].x)*u,y=L[i-1].y+(L[i].y-L[i-1].y)*u;glow(g,x,y,8,'#ffb45c',.5);}}}
    else if(n.voltou&&w.time-n.voltou.at<.7){const k=suave((w.time-n.voltou.at)/.7),V=n.voltou,a=ponto(...K.rolo,14),q=ponto(V.x+(K.rolo[0]-V.x)*k,V.y+(K.rolo[1]-V.y)*k,4);trecho(g,a,q,t,2,6*(1-k));}
  }

  /* ---------- Espelho do céu ---------- */
  function fio(g,a,b,t,cor,k=1,vivo=1){const n=F(Math.hypot(b.x-a.x,b.y-a.y)/3);for(let i=0;i<=n*k;i++){const u=i/n,p=((t*.7-u)%1+1)%1;g.globalAlpha=(.85+.15*(p>.82?1:0))*vivo;const y=a.y+(b.y-a.y)*u+Math.sin(u*Math.PI)*-5;dot(g,a.x+(b.x-a.x)*u,y,p>.82?'#ffffff':cor[i%3?0:1],2,p>.82?2:1);if(i%9===0)glow(g,a.x+(b.x-a.x)*u,y,9,cor[0],.4*vivo);}g.globalAlpha=1;}
  function espelho(g,w,o,t){
    const n=w.room.neve,[ex,ey,er]=S.CEU.espelho,Q=S.CEU.figuras[n.figura];
    // o reflexo da aurora corre dentro do gelo
    for(let i=0;i<150;i++){const a=h(i)*TAU,r=Math.sqrt(h(i,2))*(er-6),x=ex+Math.cos(a)*r,y=ey+Math.sin(a)*r,q=P(o,x,y),s=Math.sin(x*.05+t*.3+Math.sin(y*.06+t*.2)*2);if(s>.35){g.globalAlpha=.34*(s-.3);dot(g,q.x-3,q.y,i%3?'#58d0a0':'#8a7ae0',7,1);}else if(i%4===0){g.globalAlpha=.35+.35*Math.sin(t*2+i);dot(g,q.x,q.y,'#b8d0f0');}}g.globalAlpha=1;
    const c=i=>P(o,...S.reflexo(i));(n.feitas||[]).forEach((f,j)=>{const v=w.time-f.at,a=Q||v<1.5?.16:.4;if(j===n.figura-1&&v<1.5||!Q)for(const [p,q]of f.tracos)fio(g,c(p),c(q),t,['#ffd890','#fff0cc'],1,a*1.8);});
    const espera=n.acerto!==undefined&&w.time-n.acerto<1.5;if(Q&&!espera){const nasce=n.acerto===undefined?1:clamp((w.time-n.acerto-1.5)/.9);for(const [p,q]of Q)linha(g,c(p),c(q),nasce);}
    for(let i=0;i<S.CEU.pedras.length;i++){const q=c(i),b=.6+.4*Math.sin(t*2.2+i*1.7);glow(g,q.x,q.y,16,'#c8e0ff',.9*b);dot(g,q.x-1,q.y-1,'#ffffff',4,3);dot(g,q.x-3,q.y,'#a8ccff',7,1);dot(g,q.x,q.y-2,'#a8ccff',1,5);}
  }
  function linha(g,a,b,k){const n=F(Math.hypot(b.x-a.x,b.y-a.y)/2);for(let i=2;i<=n*k-2;i++){const u=i/n;dot(g,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,i%3?'#a8d0ff':'#ffffff',2,i%3?1:2);if(i%7===0)glow(g,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,9,'#8ac4ff',.5);}}
  function ceuVivo(g,w,o,t,view){ // fios no ar, na altura dos cristais; por cima de quem passa
    const n=w.room.neve,c=i=>{const q=P(o,...S.CEU.pedras[i]);return{x:q.x,y:q.y-ALT[i]};},frio=['#8ac4ff','#d0e8ff'],ouro=['#ffd890','#fff0cc'];
    n.tracos.forEach(([a,b],i)=>fio(g,c(a),c(b),t,frio,i===n.tracos.length-1?clamp((w.time-n.ultimo)/.28):1));
    if(n.ponta>=0){const a=c(n.ponta),H=P(o,w.hero.x,w.hero.y);fio(g,a,{x:H.x,y:H.y-22-(w.hero.lift||0)},t,frio,1,.38);}
    const f=(n.feitas||[]).slice(-1)[0];if(f){const v=w.time-f.at,fim=!S.CEU.figuras[n.figura];if(v<1.5||fim)for(const [a,b]of f.tracos)fio(g,c(a),c(b),t,ouro,1,fim?.55:1);
      if(v<1.5)for(const [a,b]of f.tracos)for(let j=0;j<4;j++){const u=h(j,a),k=v/1.5;Mec.ciclo(g,'faisca',t+j*.3,11,c(a).x+(c(b).x-c(a).x)*u+Math.sin(k*6+j)*5,c(a).y+(c(b).y-c(a).y)*u-k*60,{pal:'ouro',alpha:1-k});}}
    if(n.erro&&w.time-n.erro.at<.6){const k=(w.time-n.erro.at)/.6;for(const [a,b]of n.erro.tracos){const p=c(a),q=c(b);for(let j=0;j<7;j++){const u=(j+.5)/7;Mec.em(g,'faisca',k*1.1+h(j,a)*.2,p.x+(q.x-p.x)*u+(h(j,a)-.5)*16*k,p.y+(q.y-p.y)*u+k*k*26,{pal:j%2?'sangue':'eco'});}fio(g,p,q,t,['#c04a6a','#8ac4ff'],1,(1-k)*.8);}g.globalAlpha=1;}
    if(n.meteoro){const k=n.meteoro.t/1.05,q=P(o,n.meteoro.x,n.meteoro.y);if(k>.45)bolido(g,q,(1-(k-.45)/.55)*260,t);}
    if(n.caiu&&w.time-n.caiu.at<.6)estilhaca(g,P(o,n.caiu.x,n.caiu.y),(w.time-n.caiu.at)/.6,['#ffffff','#ffe0a0','#f0a05c','#8ac4ff'],3);void view;
  }
  function bolido(g,q,z,t){for(let i=70;i>=0;i--){const u=i/70,w=Math.max(1,R((1-u)**.8*13+Math.sin(i*.6-t*26)*1.6*u+1)),x=q.x+i*.8+Math.sin(i*.25-t*18)*2.4*u;g.globalAlpha=1-u*.75;dot(g,x-w/2,q.y-z-i*2,u>.62?'#7a4ab0':u>.34?'#c8482c':'#f08a3c',w,2);if(u<.5)dot(g,x-w/4,q.y-z-i*2,u<.2?'#fffbe4':'#ffd478',Math.max(1,w>>1),2);}g.globalAlpha=1;for(let v=-6;v<=6;v++){const l=R(Math.sqrt(42-v*v));dot(g,q.x-l,q.y-z+v,v>2?'#6a3a2c':'#a8583a',l*2,1);dot(g,q.x-l+1,q.y-z+v,v<-1?'#fff0c0':'#f0a05c',Math.max(1,l),1);}glow(g,q.x,q.y-z,44,'#ffd890',.7);}
  const TINTA={'#ffe0a0':'fogo','#b8e8f4':'gelo'};
  // Estouro em lascas pintadas, com a onda no chão. s escolhe a variação; alc, até onde a onda vai.
  function estilhaca(g,q,k,cores,s=1,n=22,alc=46){const pal=TINTA[cores[1]]||'gelo';if(pal==='fogo')Mec.em(g,'explosao',k,q.x,q.y+4);else for(let j=0;j<(alc>48?3:1);j++)Mec.em(g,'estilhaco'+(s+j)%2,k*(1+.12*j),q.x+(j-(alc>48?1:0))*15,q.y+4+(j%2?-5:3));Mec.onda(g,q.x,q.y,alc*(1-(1-k)**2),k*.98+.005,{pal,larg:15});}

  /* ---------- Lajes e rastros ---------- */
  function lajes(g,w,o,t){
    const n=w.room.neve;S.RASTRO.lajes.forEach(([x,y],i)=>{const v=suave(n.lajes[i]),on=v>=1,O={x:0,y:0},a=[-19,19];const A=P(o,x+a[0],y+a[0]),b=P(o,x+a[1],y+a[1]),cy=(A.y+b.y)/2-3+v*4,cx=A.x;
      for(let j=-13;j<=13;j++){const l=(13-Math.abs(j))*1.95;for(const [z,k]of[[3-v*3,0],[0,1]]){if(k===0&&z<1)continue;}const c=Math.abs(j)>11?PEDRA[5]:PEDRA[clamp(F(3.2+(h(F(j/3),i)-.5)-v),1,5)];dot(g,cx-l,cy+j,css(c),l*2,1);dot(g,cx-l,cy+j,css(PEDRA[j<0?6:2]),2,1);dot(g,cx+l-2,cy+j,css(PEDRA[j<0?4:1]),2,1);}
      const cor=on?'#fff0cc':css(FUNDO[5]);for(const s of[-1,1]){dot(g,cx+s*6-2,cy-3,cor,4,5);dot(g,cx+s*6-1,cy+3,cor,3,2);}if(on)glow(g,cx,cy,34,'#ffd890',.42+.06*Math.sin(t*4+i));void O;});
    // fio de luz da laje até a comporta que ela move
    const liga=[[0,0],[1,1],[2,1]];for(const [l,c]of liga){const [x,y]=S.RASTRO.lajes[l],p=w.room.props.find(q=>q.kind==='hallComporta'&&q.n===c);if(!p)continue;const on=n.lajes[l]>=1,X=p.x+(x<p.x?-34:34),D0=[[x,y],[x,p.y+(c?16:18)],[X,p.y+(c?16:18)]];let s=0;for(let i=1;i<D0.length;i++){const [a,b]=D0[i-1],[e,f]=D0[i],m=F(Math.hypot(e-a,f-b)/13);for(let j=i===1?2:0;j<=m;j++){const u=j/(m||1),q=P(o,a+(e-a)*u,b+(f-b)*u);s++;const lit=on&&((t*3-s*.16)%1+1)%1<.4;dot(g,q.x-2,q.y-1,css(FUNDO[0]),5,3);dot(g,q.x-1,q.y-1,lit?'#fff0cc':on?'#e0a860':css(FUNDO[3]),3,1);if(lit)glow(g,q.x,q.y,8,'#ffd890',.4);}}}
    // pegadas acesas do que está sendo gravado
    const G=n.grava;if(G){const c=['#8ad4f4','#ffc48a'][G.n];for(let i=0;i<G.passos.length;i+=5){const p=G.passos[i],q=P(o,p.x,p.y);g.globalAlpha=.75;dot(g,q.x-2+(i%2?3:-1),q.y-1,c,3,2);}g.globalAlpha=1;}
  }

  /* ---------- Guardiã: o que ela faz ao chão ---------- */
  function guardia(g,w,o,t,view){
    const n=w.room.neve,Bo=root.AuroraPeakBoss,G=Bo.G,e=Bo.vivo(w);if(!n.cai)return;
    if(e){const q=P(o,e.x,e.y),ph=w.bossState?.phase||1,cor=[['#8ad4f4','#3e86c4'],['#b8a0ff','#6a50c0'],['#ffc890','#d06a50']][ph-1];
      if(e.state==='pfenda'){const k=clamp(e.t/G.fenda.prepara);anel(g,q,60-44*k,cor[0],k,5,t*2);anel(g,q,74-44*k,cor[1],k*.6,7,-t*2);}
      if(e.state==='sumida'&&e.vai){const z=P(o,...e.vai),k=clamp(e.t/.7);mancha(g,z,G.onda*k,'#0c1838',.4);anel(g,z,G.onda,cor[0],.5+.5*Math.sin(t*22),5);for(let i=0;i<8;i++){const a=i/8*TAU+.3;for(let v=0;v<34*k;v++){const b=a+Math.sin(v*.3+i)*.14,x=z.x+Math.cos(b)*v*1.2,y=z.y+Math.sin(b)*v*.6;dot(g,x-1,y,css(FUNDO[0]),3,2);dot(g,x,y,v>30*k?'#ffffff':cor[0],2,1);}}}
      if(e.state==='emerge'&&e.t<.5){const k=e.t/.5;Mec.ondas(g,q.x,q.y,e.t,.46,G.onda*1.2,2,{pal:['gelo','roxo','fogo'][ph-1],larg:20});Mec.em(g,'estilhaco0',k,q.x-10,q.y+4);Mec.em(g,'estilhaco1',k*1.1,q.x+12,q.y+2);}}
    for(const c of n.cai){const k=c.t/G.lanca.aviso,q=P(o,c.x,c.y);mancha(g,q,6+13*k,'#040818',.3+.35*k);anel(g,q,G.lanca.raio,k>.7&&F(t*18)%2?'#ffffff':'#8ad4f4',.5+.5*k,4);anel(g,q,G.lanca.raio*(1-k*.8),'#3e86c4',.8,5,t*3);}
    for(const r of n.rachas){const s=r.t*G.fenda.vel,fim=clamp((r.l/G.fenda.vel+G.fenda.brota+1.1-r.t)/.7);for(let i=1;i<r.P.length;i++){if((i-1)*26>s)break;const a=P(o,...r.P[i-1]),b=P(o,...r.P[i]),u=clamp((s-(i-1)*26)/26),m=F(Math.hypot(b.x-a.x,b.y-a.y));g.globalAlpha=fim;for(let j=0;j<=m*u;j++){const x=a.x+(b.x-a.x)*j/m,y=a.y+(b.y-a.y)*j/m+(h(i,F(j/3))-.5)*3;dot(g,x-1,y-1,css(FUNDO[0]),4,3);dot(g,x,y,s-(i-1)*26<70?'#ffffff':css(FUNDO[5]),2,1);}g.globalAlpha=1;
        const v=r.t-(i*26/G.fenda.vel+G.fenda.brota);if(v<-.05)glow(g,b.x,b.y,20,'#8ad4f4',.3);}}
    if(n.frio){const k=clamp(n.frio.t/G.frio.fecha),pulse=.5+.5*Math.sin(t*(5+k*16));for(const p of w.room.props)if(p.kind==='hallBraseiro'&&p.lit){const q=P(o,p.x,p.y);anel(g,q,G.frio.calor,'#ffd890',.6+.4*pulse,4,t*.4);anel(g,q,G.frio.calor-6,'#f08a3c',.5,7,-t*.5);glow(g,q.x,q.y,90,'#ffb45c',.2);}
      const B=M.B;for(let i=0;i<260;i++){const x=B.x0+h(i,5)*(B.x1-B.x0),y=B.y0+h(i,6)*(B.y1-B.y0);if(h(i,7)>k*1.05||w.room.props.some(p=>p.kind==='hallBraseiro'&&p.lit&&Math.hypot(p.x-x,p.y-y)<G.frio.calor))continue;const q=P(o,x,y);if(!seen(q,view,20))continue;const z=2+7*clamp((k-h(i,7))*3)*h(i,8);dot(g,q.x-2,q.y,css(FUNDO[2]),6,2);for(let a=-1;a<2;a++)for(let v=0;v<z*(a?.6:1);v++)dot(g,q.x+a*2+a*v*.3,q.y-v,css(FUNDO[v>z-2?7:5]),1);}}
    for(const c of n.cacos||[])if(w.time-c.at<.7)estilhaca(g,P(o,c.x,c.y),(w.time-c.at)/.7,['#ffffff','#b8e8f4','#70b8dc','#3a80b8'],F(c.at*7)%50,26,50);
  }
  // Pontas que brotam da racha: ficam na frente de quem está atrás e atrás de quem está na frente (hallPonta não existe: cada uma se desenha na sua linha).
  function pontas(g,w,o,t){
    const n=w.room.neve,G=root.AuroraPeakBoss.G;for(const r of n.rachas||[])for(let i=1;i<r.P.length;i++){const v=r.t-(i*26/G.fenda.vel+G.fenda.brota);if(v<0||v>.85)continue;const k=v<.09?v/.09:v<.5?1:1-(v-.5)/.35,b=P(o,...r.P[i]);
      for(let j=0;j<4;j++){const x=b.x+[-9,0,8,-3][j],y=b.y+[1,-3,2,5][j],H=R([20,34,24,15][j]*k*(.8+.4*h(i,j))),d=(h(i,j,3)-.5)*.5;for(let z=0;z<H;z++){const l=Math.max(1,R((1-z/H)*5));dot(g,x-l/2-1+d*z,y-z,css(FUNDO[1]),l+2,1);dot(g,x-l/2+d*z,y-z,css(FUNDO[z>H-4?7:5]),Math.max(1,l/2),1);dot(g,x+d*z,y-z,css(FUNDO[z>H-4?7:3]),Math.max(1,l/2),1);}}
      if(v<.5&&i%2)Mec.em(g,'leque'+(i>>1)%2,v/.5,b.x,b.y+2,{flip:h(i)>.5,pal:'gelo'});if(v>.5)Mec.em(g,'estilhaco'+i%2,(v-.5)/.35,b.x,b.y+4);}
  }
  function guardiaAr(g,w,o,t,view){
    const n=w.room.neve,Bo=root.AuroraPeakBoss,G=Bo.G,e=Bo.vivo(w);if(!n.cai)return;pontas(g,w,o,t);
    for(const c of n.cai){const k=c.t/G.lanca.aviso,u=clamp((k-.62)/.38);if(u<=0)continue;const q=P(o,c.x,c.y),z=330*(1-u*u);put(g,'lanca',3+c.v,q.x,q.y-z+8);for(let i=0;i<3;i++){const v=t*3.4+i/3;Mec.fita(g,e=>[q.x+(i-1)*7+Math.sin(e*4+i*2)*1.6,q.y-z-150+e*72],v-F(v),{larg:i===1?5:3.2,pal:'gelo',comp:.9,passos:18,alpha:.8*u});}}
    if(n.vento&&e){const V=n.vento,q=P(o,e.x,e.y-0),f=V.f;for(let i=0;i<26;i++){const u=t*(.95+h(i,2)*.5)+h(i,3),c=F(u),a=h(i,c)*TAU,z=10+h(i,c,6)*26,gira=(h(i,5)-.5)*1.1,lim=250+h(i,c,4)*190;Mec.fita(g,v=>{const r=24+v*lim,w2=a+v*gira+Math.sin(v*6+i)*.05,p=P(o,e.x+Math.cos(w2)*r,e.y+Math.sin(w2)*r);return[p.x,p.y-z];},u-c,{larg:i%3?3.4:5.4,pal:'neve',comp:.42,passos:34,alpha:f*(i%3?.65:.95)});}for(let i=0;i<8;i++){const u=t*1.7+i/8,c=F(u),a=h(i,c,8)*TAU,r=40+(u-c)*250,p=P(o,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r),d=Math.cos(a)-Math.sin(a);if(seen(p,view,20))Mec.em(g,'rasteira'+c%2,u-c,p.x,p.y,{flip:d>0,alpha:f});}g.globalAlpha=f*.1;g.fillStyle='#a8ccec';g.fillRect(0,0,view.w,view.h);g.globalAlpha=1;void q;}
    const H=w.hero,q=P(o,H.x,H.y);if(n.gelado>.05){const k=n.gelado;for(let i=0;i<5;i++){const a=i/5*TAU+.5;Mec.em(g,'brota'+i%2,clamp(k*1.3-h(i)*.3)*.999,q.x+Math.cos(a)*15,q.y+Math.sin(a)*6+3);}g.globalAlpha=k*.2;g.fillStyle='#3a80b8';g.fillRect(0,0,view.w,view.h);g.globalAlpha=1;}
    if(n.frio){const k=clamp(n.frio.t/G.frio.fecha);g.globalAlpha=.34*k*k;g.fillStyle='#16306a';g.fillRect(0,0,view.w,view.h);g.globalAlpha=1;}
    if(n.congelou!==undefined&&w.time-n.congelou<.8){const k=(w.time-n.congelou)/.8;g.globalAlpha=(1-k)*.75;g.fillStyle='#e8faff';g.fillRect(0,0,view.w,view.h);g.globalAlpha=1;}
  }

  /* ---------- Quadro ---------- */
  function floorLive(g,w,o,t,view){
    sala=w.room;N=w.room.neve;root.AuroraSlope.pegadas?.(g,w,o,t,view,S.surface);
    // a luz da aurora passa pelo chão, devagar
    for(let i=0;i<5;i++){const B=M.B,x=B.x0+((i*.23+t*.008*(i%2?1:-1)+10)%1)*(B.x1-B.x0),y=B.y0+(.2+.6*h(i,4))*(B.y1-B.y0),q=P(o,x,y);if(seen(q,view,140))glow(g,q.x,q.y,120,i%2?'#4ab890':'#7a60d0',.07+.03*Math.sin(t*.5+i));}
    for(const f of N.fendas||[])for(let i=1;i<f.L.length;i++)for(let j=0;j<3;j++){const u=(j+.5)/3,q=P(o,f.L[i-1][0]+(f.L[i][0]-f.L[i-1][0])*u,f.L[i-1][1]+(f.L[i][1]-f.L[i-1][1])*u);glow(g,q.x,q.y+4,24,'#3a80d8',.2+.05*Math.sin(t+i+j));if(j===1)Mec.vapor(g,q.x,q.y+4,t+i*1.3,1,8,.3,'eco');}
    if(N.ceu){espelho(g,w,o,t);if(N.meteoro){const k=N.meteoro.t/1.05,q=P(o,N.meteoro.x,N.meteoro.y);mancha(g,q,7+20*k,'#040818',.3+.35*k);anel(g,q,36,F(t*14)%2?'#ffe0a0':'#c04a6a',.5+.5*k,4);}}
    if(N.rastro)lajes(g,w,o,t);if(N.rostos)S.ROSTOS.nichos.forEach(([x,y],i)=>{const q=P(o,x,y),on=w.room.props.some(p=>p.nicho===i);glow(g,q.x,q.y,38,on?'#ffc890':'#7cc4e4',on?.36:.16+.05*Math.sin(t*1.5+i));if(!on)anel(g,q,21+Math.sin(t*2+i),'#8ad4f4',.45,7,t*.3);});
    if(N.arena)guardia(g,w,o,t,view);if(N.corda)corda(g,w,o,t);criaturas(g,w,o,t);
  }
  function criaturas(g,w,o,t){
    if(w.battle)return;for(const e of w.enemies){if(e.dying>=0)continue;const q=P(o,e.x,e.y);
      if(e.type==='flamula'&&e.state==='arma'){const k=clamp(e.t/.62);for(let j=0;j<3;j++)Mec.fita(g,u=>{const z=P(o,e.x+e.dir.x*(28+u*140)-e.dir.y*Math.sin(u*9+j)*3,e.y+e.dir.y*(28+u*140)+e.dir.x*Math.sin(u*9+j)*3);return[z.x,z.y];},(t*1.5+j/3)%1,{larg:3.4,pal:'fogo',comp:.4,alpha:k});}
      if(e.type==='estrela'){const c=Regras.dados.estrela;if(e.state==='paira'||e.state==='cai'){const k=e.state==='cai'?1:clamp(e.t/c.paira);mancha(g,q,6+10*k,'#040818',.3+.3*k);anel(g,q,c.impacto,k>.8&&F(t*16)%2?'#ffffff':'#ffc870',.35+.6*k,4,t);}
        if(e.state==='cravada'){const k=e.arremesso?1:clamp(e.t/c.pavio);anel(g,q,c.estouro,F(t*(5+k*16))%2?'#ff9a5c':'#7a3a5a',.35+.55*k,5);anel(g,q,c.estouro*(1-k),'#ffe0a0',.8,4,t*2);glow(g,q.x,q.y,40,'#ff9a5c',.2+.4*k);}
        if(e.estourou!==undefined&&w.time-e.estourou<.7)estilhaca(g,q,(w.time-e.estourou)/.7,['#ffffff','#ffe0a0','#ff9a5c','#a050a0'],e.id%40,34,c.estouro);}
      if(e.type==='nevoa'&&e.tres)for(let i=0;i<5;i++){const a=i*1.3+e.id;dot(g,q.x+Math.cos(a)*9,q.y+Math.sin(a)*4,'#b8e8f4',2,1);}}
  }
  function live(g,w,o,view,t){
    const n=w.room.neve;nevoa(g,o,t,view);root.AuroraMountainArt?.live(g,w,o,view,t);if(n.ceu)ceuVivo(g,w,o,t,view);if(n.arena)guardiaAr(g,w,o,t,view);flocos(g,o,t,view);
    for(let i=0;i<5;i++){const W=view.w+80,u=t*(.3+h(i)*.14)+h(i,2),c=F(u),k=u-c,x=((h(i,c,3)*W+o.x*.9)%W+W)%W-40,y=((h(i,c,5)*view.h+o.y*.9)%view.h+view.h)%view.h;Mec.fita(g,v=>[x+v*130,y+v*30+Math.sin(v*7+i)*5],k,{larg:2.2,alpha:.45,comp:.5});} // neve soprada, bem de leve
    const H=w.hero;if(H.amarrada>0&&!w.battle){const q=P(o,H.x,H.y),k=Math.min(1,H.amarrada*2);for(let j=0;j<3;j++)for(let i=0;i<26;i++){const a=i/26*TAU+t*1.5+j,s=Math.sin(a);if(s<-.1)continue;g.globalAlpha=k;dot(g,q.x+Math.cos(a)*(11-j),q.y-5-j*8-(H.lift||0)+s*4,['#c0503c','#e8c878','#4a90a8'][j],2,4);}g.globalAlpha=1;}
    root.AuroraAbbey.semVoz(g,w,o,t);
  }
  root.AuroraPeak={da,tone,floor,light,walls,borda,dress(){},floorLive,live,put,ceu,anel,mancha,glow,estilhaca,sheetReady:()=>ready};
})(window);

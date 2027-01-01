/* Arte da Forja Adormecida (lab-forge.js): tijolo escuro e ferro, com um só calor correndo por tudo. Chão de lajes chamuscadas, o rio de escória,
 * três moldes de areia, a fechadura de três encaixes e o Carregador, um embrulho de panos que anda debaixo das coisas dos outros. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabForge,Hall=root.AuroraHall,Art=root.AuroraTurnBattleArt,M=root.AuroraRoomModel,K=Lab.kit,{Mec,EP}=K,{cubo,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,ease,css,tela,glow,mundo,elipse,torno,peca,smooth,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,PAU,Neve}=K;
  const TIJOLO=ramp('0d090b 1d1315 33211f 4f332c 744a3c a87058'),BRASA=ramp('1a0a0c 4a1614 93291a d8551f f79a3a ffe49a'),AREIA=ramp('140f10 2c2220 4c3c34 6e5a4a 947c62 bca484'),TRAPO=ramp('12101a 2c2838 4a4558 6c6678 9890a4 ccc4ce');
  const LIGA={cobre:ramp('1a0c0a 4a2016 84402a b86a42 e09c68 ffd8a8'),prata:ramp('10131a 2c3442 566274 8894a4 bcc6d0 f2f8fc'),ferro:ramp('0b0c12 1e2029 383c48 5a5f6c 868c98 bcc2ca')};
  // Cor do metal pela temperatura: do escuro ao vermelho, ao laranja, ao ouro branco do ponto certo, e ao branco que transborda.
  const QUENTE=['#3a1216','#6a1a18','#a82c1a','#d8501e','#ee7a28','#f8a53c','#ffd468','#fff2ae','#ffffff'],calorCor=t=>QUENTE[clamp(F(t<A.PONTO[0]?t/A.PONTO[0]*6:t<A.PONTO[1]?7:8),0,8)];

  // Metal quente: a mesma peça, com o relevo tingido por cada grau de calor.
  QUENTE.forEach((c,n)=>{const r=[n-4,n-2,n-1,n,n,n+1].map(i=>{const v=parseInt(QUENTE[clamp(i,0,8)].slice(1),16);return[v>>16,v>>8&255,v&255];});LIGA['q'+n]=r;});

  /* ---------- Chão ---------- */
  const [RX0,RX1]=A.RIO,RC=(RX0+RX1)/2,noRio=x=>x>RX0&&x<RX1;
  function lajota(x,y,e){const j=F(y/30),X=x+(j&1)*22,i=F(X/44),a=X-i*44,b=y-j*30,q=h(i,j,4);if(a<1.3||b<1.3)return TIJOLO[0];
    let q2=1.1+q*1.2+e*.6+(smooth(x,y,16,3)-.5)*1.6+(a<3||b<3?.8:a>41||b>27?-.7:0);for(const m of A.MOLDES){const d=Math.hypot(x-m[0],y-m[1]);if(d<92)q2-=(1-d/92)*1.7*smooth(x,y,11,6)*1.5;}return TIJOLO[clamp(F(q2),0,4)];}
  function tone(x,y,e){
    if(x>RX0-13&&x<RX1+13&&!noRio(x)){const d=x<RX0?RX0-x:x-RX1,k=F(y/26),j=y-k*26;if(d<1.2)return FERRO[4];if(d>11.6||j<1.2)return FERRO[0];if(Math.hypot(d-6,j-13)<2)return FERRO[4];return FERRO[clamp(F(1.5+h(k,x<RX0?1:2)*1.1+e*.6+(d<3?.8:0)),1,3)];}
    if(noRio(x)){const prof=x-RX0;if(prof<14)return FERRO[clamp(F(2-prof/8+e),0,2)];const n=smooth(x,y,15,9),v=Math.abs(smooth(x+40,y,19,5)-.5);return v<.035?BRASA[1]:TIJOLO[clamp(F(n*2.6+e*.5),0,2)];}
    for(const [i,m]of A.MOLDES.entries()){const X=Math.abs(x-m[0]),Y=Math.abs(y-m[1]);if(X<48&&Y<41){if(X>46.6||Y>39.6)return FERRO[4];if(X>43||Y>36)return FERRO[X>45.4||Y>38.4?1:2];const f=smooth(x,y,7,i+2);return AREIA[clamp(F(.4+f*2+e*.6),0,3)];}}
    const d=Math.hypot(x-A.TRAVA[0],y-A.TRAVA[1]);if(d<52){if(d>50.6||Math.abs(d-41)<.8)return TIJOLO[0];if(d>41){const a=(Math.atan2(y-A.TRAVA[1],x-A.TRAVA[0])/TAU+1)*27,k=a-F(a);return k<.1?TIJOLO[0]:LATAO[clamp(F(1+h(F(a),3)*1.4+e*.6),1,3)];}}
    return lajota(x,y,e);
  }
  function floor(g,o,room){
    const B=room.bounds;for(let i=0;i<150;i++){const x=B.x0+10+h(i,71)*(B.x1-B.x0-20),y=B.y0+10+h(i,72)*(B.y1-B.y0-20),q=P(o,x,y),k=h(i,73);if(x>RX0-18&&x<RX1+18)continue;
      if(k<.4){dot(g,q.x-2,q.y-1,css(TIJOLO[0]),5,3);dot(g,q.x-2,q.y-2,css(FERRO[2]),4,2);dot(g,q.x-2,q.y-2,css(FERRO[4]),2,1);}
      else if(k<.65)for(let b=0;b<5;b++)dot(g,q.x+b*2-4,q.y+(b*7%3)-1,css(TIJOLO[b%2?4:3]),1,1);
      else if(k<.82){elipse(g,q.x,q.y,7+h(i,5)*9,3+h(i,6)*3,css(TIJOLO[0]));elipse(g,q.x,q.y,4+h(i,5)*5,1.6+h(i,6)*2,css(FUNDO[1]));}
      else for(let v=0;v<9;v++)dot(g,q.x+v-4,q.y+v*.5-2,css(FERRO[v<2?4:2]),2,1);}
    for(let i=0;i<4;i++){const c=P(o,A.TOCA[0]+Math.cos(i*1.7)*30,A.TOCA[1]+Math.sin(i*1.7)*22);for(let k=0;k<7;k++)dot(g,c.x+(h(i,k)-.5)*22,c.y+(h(i,k+9)-.5)*9,css(TRAPO[1+k%3]),4,2);}
  }

  /* ---------- Rio de escória ---------- */
  let placa=null;
  function rio(g,o,N,t,w){
    const c=N.calor;if(c<=.02)return;const O={x:0,y:0},a=P(O,RX0,600),b=P(O,RX1,72),X=a.x-2,Y=P(O,RX0,72).y-2;
    if(!placa){placa=tela(b.x-X+4,P(O,RX1,600).y-Y+4);placa.z=placa.getContext('2d');placa.at=-1;}
    const n=F(t*9);if(n!==placa.at){placa.at=n;const W=placa.width,H=placa.height,im=placa.z.createImageData(W,H),d=im.data,u=n/9;
      for(let j=0;j<H;j++)for(let i=0;i<W;i+=2){const sx=i+X+1,sy=j+Y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(x<RX0+2||x>RX1-1||y<72||y>600)continue;
        const n=smooth(x+Math.sin(y*.05+u)*5,y-u*17,16,3),n2=smooth(x+70,y-u*26,7,7),veia=Math.abs(n-.5)*2+(n2-.5)*.34,larg=(N.liquida?.34:.13)*clamp(c*1.5),bd=Math.min(x-RX0,RX1-x);let k=veia<larg*.22?(N.liquida&&n2>.42?5:4):veia<larg*.5?4:veia<larg?3:veia<larg*1.7?2:veia<larg*2.6?1:0;if(bd<5)k=Math.max(0,k-1);if(k===0&&c<.3)continue;
        const q=BRASA[k];for(const [p,s]of[[0,0],[1,0]]){const m=((j+s)*W+i+p)*4;if(m+3<d.length){d[m]=q[0];d[m+1]=q[1];d[m+2]=q[2];d[m+3]=255;}}}
      placa.z.putImageData(im,0,0);}
    const z=P(o,0,0,-3);g.globalAlpha=clamp(c*2.4);g.drawImage(placa,R(z.x+X),R(z.y+Y));g.globalAlpha=1;
    if(N.crosta){const G=N.crosta,k=clamp((w.time-G.at)/.35),fim=G.t<2;for(let y=-27*k;y<=27*k;y+=1.4)for(let x=RX0;x<=RX1;x+=1.8){const e=smooth(x,G.y+y+300,10,8);if(Math.abs(y)>22&&e>.62)continue;const q=P(o,x,G.y+y),v=Math.abs(smooth(x+30,G.y+y,13,2)-.5);dot(g,q.x,q.y-1,fim&&v<.05+.03*Math.sin(t*16)?css(BRASA[4]):v<.03?css(TIJOLO[0]):css(FERRO[clamp(F(1+e*3.2+(y<-23*k?1:0)),1,4)]),2,2);}
      if(k<1||fim){const q=P(o,(RX0+RX1)/2,G.y);Mec.vapor(g,q.x,q.y+4,t,4,28,.6,'cinza');if(k<1)Mec.onda(g,q.x,q.y,58*k,k*.97,{pal:'terra',larg:14});if(fim)for(let i=0;i<3;i++){const u=t*1.6+i/3,c=F(u),s=P(o,RX0+8+h(i,c)*44,G.y+(h(i,c,2)-.5)*44);Mec.em(g,'acende',(u-c)*.55,s.x,s.y+2);}}}
  }

  /* ---------- Peças da chave ---------- */
  // Todas correm no mesmo sentido: a ponta à esquerda, o encaixe à direita. A forma da ponta tem de caber no encaixe anterior.
  const dentro=(f,x,y,r)=>f==='redondo'?x*x+y*y<=r*r:f==='quadrado'?Math.abs(x)<=r*.86&&Math.abs(y)<=r*.86:y>=-r&&y<=r*.8&&Math.abs(x)<=(y+r)*.62;
  function simbolo(g,x,y,f,r,c,borda){for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++)if(dentro(f,i,j,r)){const b=!dentro(f,i-1,j,r)||!dentro(f,i+1,j,r)||!dentro(f,i,j-1,r)||!dentro(f,i,j+1,r);dot(g,x+i,y+j,b?borda||c:c);}}
  const CORPO={0:(x,y)=>Math.abs(y)<3||x>-2&&x<2&&y>0&&y<11||x>5&&x<9&&y>0&&y<8,1:(x,y)=>Math.abs(y)<3||Math.abs(Math.abs(x)-5)<2&&Math.abs(y)<6,2:(x,y)=>{const d=Math.hypot(x-2,y);return d<10&&d>5||x<-6&&Math.abs(y)<3;}}; // dentes, haste e argola
  const pinta=new Map();
  function pecaArte(k,f,metal,vazio=false){const ch=[k,f.ponta,f.encaixe,metal,vazio].join();let c=pinta.get(ch);if(c)return c;c=tela(48,28);const g=c.getContext('2d'),p=vazio?AREIA:LIGA[metal],X=24,Y=13,sol=(x,y)=>CORPO[f.encaixe===null?2:k===2?1:k](x,y)&&Math.abs(x)<13||dentro(f.ponta,x+15,y,6)||f.encaixe!==null&&Math.abs(x-15)<8&&Math.abs(y)<8,furo=(x,y)=>f.encaixe!==null&&dentro(f.encaixe,x-15,y,5);
    for(let j=-13;j<14;j++)for(let i=-23;i<24;i++){if(!sol(i,j)||furo(i,j)){if(!vazio&&(sol(i-1,j)||sol(i+1,j)||sol(i,j-1)||sol(i,j+1)))dot(g,X+i,Y+j,css(p[0]));continue;}const b=!sol(i,j-1)||furo(i,j-1)||!sol(i-1,j);dot(g,X+i,Y+j,css(vazio?p[b?0:1]:p[b?5:j<0?4:j<3?3:2]));}
    pinta.set(ch,c);return c;}
  const desenhaPeca=(g,x,y,N,p,a=1)=>{const c=pecaArte(p.k,A.forma(N,p.k),N.moldes[p.k].metal);g.globalAlpha=a;g.drawImage(c,R(x)-24,R(y)-13);g.globalAlpha=1;};

  const caixa=peca('molde',150,110,75,62,(z,x,y,k)=>{ // caixa de ferro cheia de areia; o ferro tem um fole ao lado
    const [fole,racha]=k;elipse(z,x,y+8,58,24,'rgba(5,3,5,.45)');cubo(z,x,y+10,20,15,16,FERRO,(f,u,v)=>f===2?0:v<2||v>13?1.1:u%13<1?-1.4:(smooth(u,v,5,f+3)-.5)*1.5-.3);
    for(let j=-17;j<=17;j+=.5)for(let i=-35;i<=35;i++){const a=(i+2*j)/2,b=(2*j-i)/2;if(Math.abs(a)<17&&Math.abs(b)<12)dot(z,x+i,y-6+j,css(Math.abs(a)>15.6||Math.abs(b)>10.6?AREIA[0]:AREIA[clamp(F(2+(smooth(i+60,j*2+60,5,4)-.5)*2.4),1,4)]));}
    if(racha==='1')for(let i=0;i<46;i++){const X=x+2+i*.6,Y=y-5+Math.sin(i*.55)*3+i*.42;dot(z,X,Y,css(FUNDO[0]),i<30?3:2,2);dot(z,X,Y-1,css(AREIA[4]),1);if(i>26)dot(z,X-1,Y+2,css(FUNDO[0]),1,6);}
    if(fole==='1'){const X=x+48,Y=y+4;for(let j=0;j<20;j++){const w=17-Math.abs(j-9)*.5;for(let i=-R(w);i<=w;i++)dot(z,X+i,Y-8+j*.6-Math.abs(i)*.15,css(j%4<1?TRAPO[0]:PAU[clamp(F(3.6-j*.11-(i>6?1:0)),0,5)]));}for(const s of[0,1])for(let i=-18;i<=14;i++)dot(z,X+i,Y-11+s*12+i*.12,css(PAU[s?2:4]),2,3);for(let i=0;i<13;i++)dot(z,X-18-i,Y-3-i*.1,css(LATAO[i%5?3:1]),2,4);for(let i=0;i<8;i++)dot(z,X+14+i,Y-10-i*.7,css(PAU[4]),2,2);}});
  D.hallLabMolde=(g,q,p,t)=>{
    const w=mundo(),N=w?.room.lab,m=N?.moldes?.[p.i];if(!m){caixa(g,q,'00');return;}const pc=N.pecas[p.i],x=R(q.x),y=R(q.y)-7,f=A.forma(N,p.i),rel=m.fim?w.time-m.fim[1]:9;
    caixa(g,q,(m.metal==='ferro'?'1':'0')+(m.rachado?'1':'0'));
    if(m.selado){const k=clamp((w.time-m.seloEm)/.4);for(let i=0;i<30*k;i++){const X=q.x+2+i*.86,Y=q.y-6+Math.sin(i*.9*.55)*3+i*.62;dot(g,X-2,Y-1,EL.earth[2],5,4);dot(g,X-1,Y-2,EL.earth[3+(i%3===0)],3,2);}}
    g.drawImage(pecaArte(p.i,f,m.metal,true),x-24,y-13);
    if(m.fogo){const c=calorCor(m.t),a=clamp(m.t*2.2),pt=m.t>=A.PONTO[0],k=pecaArte(p.i,f,'q'+QUENTE.indexOf(c));
      for(let i=0;i<7;i++){const s=(i-3)*9,z=(i%3===1?.45:.3)+(m.vento>0?.3:0);Neve.chama(g,x+s-4,y+17-Math.abs(s)*.12,t+i*1.3,z);} // chamas pela frente da caixa
      g.globalAlpha=a;g.drawImage(k,x-24,y-13);g.globalAlpha=1;if(pt){Mec.brilhos(g,x,y-4,t,4,40,18,{pal:'ouro'});for(let i=0;i<2;i++)Mec.fita(g,v=>[x+(i?12:-12)+Math.sin(v*6+i*2)*4,y-v*26],(t*1.2+i/2)%1,{larg:2.2,pal:'fogo',comp:.4,passos:16});}
      glow(g,x,y-2,30+34*m.t,m.t>.6?'#ffb850':'#e0502a',.24+.3*clamp(m.t)+.04*Math.sin(t*9));
      if(m.vento>0)for(let i=0;i<4;i++)Mec.fita(g,v=>[x+48-v*84,y+(i-1.5)*7-v*5+Math.sin(v*6+i*2)*3],(t*1.9+i/4)%1,{larg:i%2?3:4.2,pal:'vento',comp:.5,passos:26,alpha:clamp(m.vento*2)});
      if(m.rachado&&!m.selado){g.globalAlpha=clamp(m.t*3);const X=R(q.x+27),Y=R(q.y+6);for(let j=0;j<22;j++){const l=2+(Math.sin(j*.5-t*9)>.3?1:0);dot(g,X-1,Y+j,'#8a2414',l+2);dot(g,X,Y+j,calorCor(m.t+.1),l);}g.globalAlpha=1;Mec.ciclo(g,'respingo',t,11,X+1,Y+24,{pal:'fogo',alpha:clamp(m.t*3)});}
    }else if(pc.estado==='molde'){desenhaPeca(g,x,y,N,pc);const f=.5+.5*Math.sin(t*2.4);glow(g,x,y,26,'#e8cfa8',.18+.08*f);}
    if(rel<1.4&&m.fim[0]!=='escorre'){const v=rel/1.4;for(let i=0;i<6;i++)Mec.em(g,'vapor'+i%3,v*1.25-h(i)*.25,x+(i-2.5)*10,y+4+(i%2)*4,{pal:'cinza',flip:i%2>0,alpha:.85});if(rel<.5)for(let i=0;i<3;i++)Mec.em(g,'respingo',rel/.5-i*.1,x+(i-1)*14,y+6,{pal:'agua'});
      if(m.fim[0]==='racha')for(const s of[-10,11])Mec.em(g,'estilhaco'+(s>0?1:0),rel/.7,x+s,y+6,{pal:m.metal==='ferro'?'pedra':'bronze'});}
  };

  /* ---------- Fechadura ---------- */
  const caixaTrava=peca('trava',104,130,52,108,(z,x,y)=>{elipse(z,x,y+2,34,14,'rgba(5,3,5,.5)');cubo(z,x,y+6,17,17,8,TIJOLO,(f,u,v)=>f<2&&u%11<1?-1.6:(smooth(u,v,5,f)-.5)*1.4);torno(z,x,y-4,14,k=>13-3*k,FERRO,{s:3,faixa:v=>v%7===3?1:0});
    for(let j=0;j<44;j++)for(let i=-30;i<=30;i++){const b=i<-28||i>28||j<2||j>41,r=Math.abs(i)>27&&(j<4||j>39);if(r)continue;dot(z,x+i,y-20-j,css(b?LATAO[i<0||j>41?4:2]:j%21<1?FERRO[0]:FERRO[clamp(F(1.4+(smooth(i+60,j,6,3)-.5)*1.8+(j>34?.6:0)),0,3)]));}
    for(const [i,j]of[[-25,5],[25,5],[-25,38],[25,38]]){dot(z,x+i-1,y-21-j,css(LATAO[2]),3,3);dot(z,x+i-1,y-21-j,css(LATAO[5]),1,1);}for(let i=-12;i<=12;i++){const v=Math.sqrt(1-(i/13)**2)*8;dot(z,x+i,y-65-v,css(LATAO[i<0?4:2]),1,R(v)+1);}dot(z,x-2,y-71,css(LATAO[0]),4,4);});
  D.hallLabFechadura=(g,q,p,t)=>{caixaTrava(g,q);const w=mundo(),N=w?.room.lab;if(!N?.ordem)return;const x=R(q.x),y=R(q.y)-42,erro=clamp(1-(w.time-N.erro)/.6),treme=erro?Math.sin(t*60)*2*erro:0;
    // A corrente de encaixes: o que já entrou, e a boca que espera a próxima ponta.
    const entrou=N.postas;for(let i=0;i<3;i++){const X=x-18+i*18+treme;if(i<entrou){const c=N.moldes[N.ordem[i]].metal;for(let j=-7;j<=7;j++)dot(g,X-9,y+j,css(LIGA[c][clamp(3-F(j/4),1,5)]),18,1);simbolo(g,X,y,N.formas[i],5,css(LIGA[c][4]),css(LIGA[c][1]));}
      else{for(let j=-7;j<=7;j++)dot(g,X-8,y+j,css(FUNDO[0]),16,1);if(i===entrou){const f=.5+.5*Math.sin(t*2);simbolo(g,X,y,N.formas[i],6,css(FUNDO[1]),f>.5?css(LATAO[5]):css(LATAO[4]));glow(g,X,y,17,'#f0c878',.2+.12*f);}else dot(g,X-5,y-1,css(FERRO[2]),10,2);}}
    const v=w.time-N.posta;if(v<.8){const X=x-18+(Math.max(1,entrou)-1)*18;glow(g,X,y,60,'#ffc868',.7*(1-v/.8));Mec.onda(g,X,y,46*(1-(1-v/.8)**2),v/.8,{pal:'ouro',larg:12,sq:.9});for(const s of[-1,1])Mec.em(g,'leque'+(s>0?1:0),v/.6,X+s*7,y+8,{pal:'fogo',flip:s<0});}
    if(erro)glow(g,x,y,40,'#e0402a',.4*erro);};

  /* ---------- Mobília ---------- */
  const bigorna=peca('bigorna',80,64,40,48,(z,x,y)=>{elipse(z,x,y+2,22,9,'rgba(5,3,5,.5)');torno(z,x,y,13,k=>13-1*k,PAU,{s:5,faixa:v=>v===3||v===10?-1.5:0});for(let v=0;v<6;v++)dot(z,x-6-(v>3?v:3-v),y-14-v,css(FERRO[2]),14+(v>3?v:3-v)*2,1);for(let v=0;v<8;v++){for(let i=-25+v*.4;i<18;i++){const p=i<-13?(i+25)/12:1;if(v<8-p*8)continue;dot(z,x+i,y-20-v+(i<-13?R((1-p)*0):0),css(FERRO[clamp(v>6?5:3-F((i+20)/18)+(v>4?1:0),1,5)]));}}for(let i=0;i<15;i++)dot(z,x-2+i,y-30-i*.35,css(PAU[i%5?4:2]),2,2);dot(z,x-9,y-33,css(FERRO[1]),9,7);dot(z,x-9,y-33,css(FERRO[4]),8,2);});D.hallLabBigorna=(g,q)=>bigorna(g,q);
  const monte=peca('carvao',64,46,32,34,(z,x,y,v)=>{elipse(z,x,y+1,24,9,'rgba(5,3,5,.5)');for(let i=0;i<38;i++){const a=h(i,+v)*TAU,r=Math.sqrt(h(i,3+ +v)),X=x+Math.cos(a)*r*20,Y=y+Math.sin(a)*r*7-(1-r)*16,s=5+F(h(i,5)*4);dot(z,X-s/2,Y-s/2,css(FUNDO[0]),s+1,s);dot(z,X-s/2,Y-s/2,css(FERRO[1]),s-1,s-2);dot(z,X-s/2,Y-s/2,css(FERRO[h(i,7)>.6?4:2]),2,1);}if(v==='1')for(let i=0;i<22;i++)dot(z,x+10+i*.6,y-10-i*.9,css(PAU[i%6?4:2]),2,2);});
  D.hallLabCarvao=(g,q,p,t)=>{monte(g,q,String(p.v));const c=mundo()?.room.lab?.calor||0;for(let i=0;i<4;i++){const f=Math.sin(t*1.7+i*2+q.x)*.5+.5;if(f*(.4+c)>.35)dot(g,q.x-9+i*6,q.y-6-(i%2)*4,css(BRASA[f>.8?3:2]),2,1);}};
  const banca=peca('ferramentas',76,90,38,72,(z,x,y)=>{elipse(z,x,y+2,24,10,'rgba(5,3,5,.5)');for(const s of[-18,18])for(let v=0;v<50;v++)dot(z,x+s,y-v+s*.3,css(PAU[s<0?4:2]),3,1);for(const v of[18,46])for(let i=-20;i<=20;i++)dot(z,x+i,y-v+i*.3,css(PAU[v>40?4:3]),1,3);
    [[-13,22,3],[-4,18,5],[6,24,2],[14,16,4]].forEach(([s,L,w],i)=>{for(let v=0;v<L;v++)dot(z,x+s,y-42+s*.3+v,css(i%2?PAU[4]:FERRO[3]),2,1);if(i===1)dot(z,x+s-3,y-42+s*.3+L,css(FERRO[4]),8,5);else if(i===3)dot(z,x+s-4,y-42+s*.3+L,css(FERRO[2]),10,7);else for(let v=0;v<8;v++){dot(z,x+s-w+v*.3,y-42+s*.3+L+v,css(FERRO[4]),2,1);dot(z,x+s+w-v*.3,y-42+s*.3+L+v,css(FERRO[2]),2,1);}});});D.hallLabFerramentas=(g,q)=>banca(g,q);
  const tina=peca('tina',70,60,35,44,(z,x,y)=>{elipse(z,x,y+2,24,10,'rgba(5,3,5,.5)');torno(z,x,y,20,k=>17+3*k,PAU,{s:8,faixa:(v,u)=>v===4||v===15?-1.6:(u+60)%7<1?-1.2:0});elipse(z,x,y-20,17,7.4,css(FUNDO[1]));elipse(z,x,y-19,14,5.6,css(ramp('142436')[0]));for(let i=0;i<9;i++)dot(z,x-9+i*2,y-21+(i%3),css(ramp('4c7688')[0]),3,1);});D.hallLabTina=(g,q)=>tina(g,q);
  const fornalha=peca('fornalha',150,140,75,104,(z,x,y)=>{cubo(z,x,y,21,10,62,TIJOLO,(f,u,v)=>{const j=F(v/7),k=(u+(j&1)*5)%10;return v%7<1||k<1?-2:(h(F((u+(j&1)*5)/10),j,f)-.5)*1.6;});cubo(z,x,y-62,15,7,22,TIJOLO,(f,u,v)=>v%7<1?-2:0);
    for(let j=0;j<27;j++){const w=14*Math.sqrt(Math.max(0,1-(Math.max(0,j-11)/16)**2));for(let i=-w;i<=w;i++){const X=x-10+i,Y=y+5+(i)*.5-j-3;dot(z,X,Y,css(Math.abs(i)>w-2?TIJOLO[5]:FUNDO[0]));}}});
  D.hallLabFornalha=(g,q,p,t)=>{fornalha(g,q);const c=mundo()?.room.lab?.calor||0,x=q.x-10,y=q.y-2;for(let i=0;i<12;i++){const f=.5+.5*Math.sin(t*(1.4+c*4)+i*2.1);dot(g,x-10+i*1.8,y-3+i*.9-(i%3)*2-2,css(BRASA[clamp(F(1+f*1.4+c*2.4),1,5)]),3,2);}if(c>.3){glow(g,x,y-10,38,'#f0702c',.35*c);Neve.chama(g,x,y-1,t,.4+.6*c);}};
  Object.assign(Hall.COVER,{hallLabFechadura:[32,76],hallLabFerramentas:[22,58],hallLabFornalha:[34,86]});
  D.hallLabToca=(g,q,p,t)=>{}; // o buraco é pintado no chão vivo: nada fica por cima dela
  function toca(g,o,w,t){const q=P(o,...A.TOCA),e=w.enemies.find(e=>e.type==='carregador'&&e.dying<0);elipse(g,q.x,q.y,24,11,css(TIJOLO[0]));for(let i=0;i<20;i++){const a=i/20*TAU,s=3+h(i,4)*3;dot(g,q.x+Math.cos(a)*22-s/2,q.y+Math.sin(a)*10-2,css(TIJOLO[Math.sin(a)<0?2:4]),s+2,s);}elipse(g,q.x,q.y+1,17,7,css(FUNDO[0]));}

  /* ---------- Paredes ---------- */
  function muro({u,v,m,d,i,longe,s0,T}){
    const j=F(v/9),k=(u+(j&1)*9)%18;
    if(v>T-6&&v<T-1)return FERRO[v>T-3?4:2];
    if(longe&&i%2===0&&d<25&&v>12){const top=52+Math.sqrt(Math.max(0,625-d*d))*.8;if(v<top){if(d>22||v>top-3||v<15)return FERRO[m<0?4:2];if(v<26)return h(F(u/4),F(v/3))>.6?BRASA[1]:FUNDO[1];const a=(v-26)%12;return Math.abs(m%11)<1||a<1.4?FERRO[2]:FUNDO[0];}}      // boca de forno, fria
    if(longe&&i%2&&d<30&&v>70&&v<76)return PAU[v>74?4:2];if(longe&&i%2&&v<=70&&v>30){for(const [c,L]of[[-20,30],[-6,22],[8,34],[21,18]])if(Math.abs(m-c)<(v<70-L+9?5:1.4)&&v>70-L)return FERRO[m<c?4:v<70-L+9?2:3];}
    if(v%9<1||k<1)return TIJOLO[0];return TIJOLO[clamp(F(1.1+h(F((u+(j&1)*9)/18),j,s0)*1.5+(smooth(u,v,17,s0)-.5)*1.7+(v%9>7?.8:0)-(v<12?.8:0)),0,4)];
  }

  /* ---------- Carregador ---------- */
  function carregador(g,x,y,e,t,{leva=null,N=null,rosto=false}={}){
    const st=e.state,anda=['vai','foge','volta'].includes(st),pas=(e.passo||0)*.16,b=anda?Math.abs(Math.sin(pas))*3:Math.sin(t*2)*.8,d=M.worldToScreen(e.dir||{x:-1,y:0}),s=d.x<0?-1:1,cai=st==='caido'?ease(clamp(e.t/.18)):0,inc=anda?s*(st==='foge'?6:3):0,Y=y-b;
    if(!rosto)elipse(g,x,y,19,7,'rgba(4,3,8,.5)');
    if(!cai)for(const l of[-1,1]){const p=anda?Math.sin(pas+(l>0?Math.PI:0)):0;for(let v=0;v<11;v++)dot(g,x+l*5+p*(11-v)*.45*s-1,y-v-Math.max(0,p)*2,css(TRAPO[l>0?2:1]),4,1);dot(g,x+l*5+p*5*s-2,y-1-Math.max(0,p)*3,css(PAU[1]),6,3);}
    // Trouxa às costas: panos amarrados, colher, relógio, uma bota.
    const bx=x-s*7+inc*.4+cai*s*6,by=Y-34+cai*22;for(let j=-19;j<=17;j++){const w=19*Math.sqrt(Math.max(0,1-(j/19)**2))*(1+.08*Math.sin(j*.6)),n0=j+30;for(let i=-R(w);i<=w;i++){const n=smooth(i+60,n0*1.2,9,3),l=.55-i/w*.35*s-j/19*.4;let c=clamp(F(1+l*3+(n-.5)*2),0,5);if(Math.abs(i)>w-1.2)c=0;const f=Math.abs(i*.55+j-4)<1.4||Math.abs(i*.6-j-5)<1.4;dot(g,bx+i,by+j,css(f?PAU[clamp(c+1,1,5)]:n>.66?ramp('5a2a2c')[0]:TRAPO[c]));}}
    for(const [i,j,q]of[[-9,-15,0],[4,-20,1],[13,-9,2]]){const X=bx+i,Z=by+j+Math.sin(pas*2+i)*(anda?1:0);if(q===0){for(let v=0;v<13;v++)dot(g,X-v*.3,Z-v,css(LATAO[v>9?4:3]),v>8?5:2,1);}else if(q===1){elipse(g,X,Z,6,6,css(LATAO[2]));elipse(g,X,Z,4.4,4.4,css(AREIA[5]));dot(g,X,Z-3,css(FUNDO[0]),1,4);dot(g,X,Z,css(FUNDO[0]),3,1);}else{dot(g,X-2,Z-8,css(PAU[3]),6,9);dot(g,X-2,Z-1,css(PAU[2]),10,4);dot(g,X-2,Z-8,css(PAU[5]),6,1);}}
    // Capuz e olhos de botão.
    const hx=x+s*8+inc+cai*s*5,hy=Y-23+cai*17;for(let j=-10;j<=10;j++){const w=j<0?9*Math.sqrt(1-(j/10.4)**2):9+j*.35;for(let i=-R(w);i<=w;i++){const c=Math.abs(i)>w-1?0:clamp(F(3.2-i*s*-.12-j*.09+(smooth(i+40,j+40,5,7)-.5)*1.6),1,5);dot(g,hx+i,hy+j,css(PAU[c]));}}
    elipse(g,hx+s*3,hy+1,6,6.4,css(FUNDO[0]));for(const l of[-2.6,2.6]){const X=hx+s*4+l;if(cai){dot(g,X-1,hy,css(AREIA[5]),3,1);dot(g,X,hy-1,css(AREIA[5]),1,3);}else if(Math.sin(t*1.3+(e.id||0))<.97)dot(g,X-1,hy-1,'#f4d890',2,st==='pega'?3:2);}
    for(const l of[-1,1]){const p=st==='pega'?Math.sin(e.t*16)*3:0;for(let v=0;v<11;v++)dot(g,hx+l*7+s*v*.5,hy+8+v*.5+(leva?-v*.9:0)+p,css(TRAPO[l>0?3:2]),4,3);}
    if(leva&&N)desenhaPeca(g,hx+s*11,hy+2,N,leva);
    if(cai)for(let i=0;i<4;i++){const a=t*4+i*TAU/4;dot(g,hx+Math.cos(a)*13,hy-14+Math.sin(a)*4,'#f0d890',2);}
  }
  const temToca=e=>e.state==='toca';
  Art.register('carregador',{rosto:g=>carregador(g,11,30,{state:'parado',dir:{x:1,y:0},t:0},.5,{rosto:true}),head:[0,-56],draw(g,e,q,w,reduced){
    const N=w.room.lab,t=reduced?0:w.time,x=R(q.x),y=R(q.y);
    if(temToca(e)){if(e.dying<0&&e.espera<2.5){const f=Math.sin(t*1.7)>-.6;if(f)for(const s of[-3,3])dot(g,x+s-1,y-1,'#f4d890',2);}return;} // só os olhos, no fundo do buraco
    const k=e.dying>=0?clamp(e.dying/.6):0,sobe=e.state==='vai'?clamp(e.t/.35):1;g.save();if(sobe<1){g.beginPath();g.rect(x-50,y-90,100,94);g.clip();}g.globalAlpha=1-k;const flash=w.time-(e.hitAt??-9)<.07;carregador(g,x,y+(1-sobe)*40,e,t,{leva:N?.pecas?.find(p=>p.ladrao===e.id&&p.estado==='levada')||null,N});g.restore();
    if(flash)glow(g,x,y-28,30,'#ffffff',.5);if(k)for(let i=0;i<16;i++)dot(g,x+(h(i)-.5)*(30+k*60),y-20-Math.sin(k*3)*30*h(i,2)+k*k*20,css(TRAPO[1+i%5]),4-(i&1),3);}});

  /* ---------- Vida ---------- */
  function floorLive(g,w,o,t){
    const N=w.room.lab;rio(g,o,N,t,w);toca(g,o,w,t);
    for(const m of N.moldes)if(m.poca>0){const k=clamp(m.poca/1.2),n=clamp((A.TEMPO.poca-m.poca)/.4);for(let j=-17;j<=17;j+=2)for(let i=-46;i<=46;i+=2){const d=Math.hypot(i/46,j/17)+(smooth(i+90,j*2+90+t*8,11,m.i)-.5)*.5;if(d>n)continue;const q=P(o,m.x,m.y+14);dot(g,q.x+i,q.y+j,css(BRASA[clamp(F((1-d)*3.4*k+1.6*k),0,5)]),2,2);}}
    for(const p of N.pecas)if(p.estado==='chao'){const q=P(o,p.x,p.y);elipse(g,q.x,q.y+4,18,5,'rgba(5,3,5,.5)');desenhaPeca(g,q.x,q.y-4,N,p);}
  }
  function live(g,w,o,view,t){
    const N=w.room.lab,h0=w.hero;
    for(let y=100;y<600;y+=70)if(N.calor>.2){const q=P(o,RC,y);glow(g,q.x,q.y,62,'#e0501c',.17*N.calor);}
    if(N.calor>.4){for(let i=0;i<14;i++){const u=t*(.35+.3*h(i,2))+h(i),c=F(u),q=P(o,RX0+6+h(i,c,3)*48,80+h(i,c,4)*510,(u-c)*58);Mec.em(g,'faisca',(u-c)*1.05,q.x+Math.sin((u-c)*6+i)*7,q.y,{pal:'fogo',alpha:N.calor});}for(let i=0;i<5;i++){const u=t*.9+i/5,c=F(u),q=P(o,RX0+10+h(i,c,6)*40,80+h(i,c,7)*510);Mec.em(g,'acende',(u-c)*.62,q.x,q.y+2,{alpha:N.calor,flip:c%2>0});}}
    for(const p of N.pecas)if(p.estado==='chao'){const q=P(o,p.x,p.y);glow(g,q.x,q.y-4,24,'#f0d8a8',.24+.1*Math.sin(t*3));}
    const p=A.naMao(N);if(p&&!w.battle){const q=P(o,h0.x,h0.y,(h0.lift||0)+66+Math.sin(t*2.6)*2);glow(g,q.x,q.y,24,'#f0d8a8',.24);desenhaPeca(g,q.x,q.y,N,p);}
  }
  Lab.registra('forja',{pal:TIJOLO,alto:118,vao:88,tone,floor,muro,floorLive,live});
})(window);

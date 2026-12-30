/* Efeitos de cada arma: cor do rastro, o que se solta da lâmina no corte e o que estoura no acerto.
 * Desde a 0.57 todas seguem o molde da Lâmina Rúnica: peças miúdas que nascem, flutuam, escurecem e encolhem. combat.js e turn-battle.js avisam por w.fx:
 *  - 'armaCorte': a lâmina passou (arco, estocada ou golpe de cima);
 *  - 'arma': acertou alguém (heavy = golpe final, crit = crítico ou em cheio, volta = pétala que retorna). */
(function(root){
  'use strict';
  const Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{sparks,estrela}=root.AuroraStrikeFx.kit,{dot,hash:h}=Fx;
  const TAU=Math.PI*2,R=Math.round,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  // Rampa de cada arma: contorno, escuro, corpo, claro, quase branco, branco.
  const TOM={
    blade:['#2a0e0a','#7c2f16','#c8662c','#f2a260','#ffe2bc','#ffffff'],
    ironsword:['#161a24','#46505e','#8d9aa8','#c4d0d8','#eef6f8','#ffffff'],
    runeblade:['#0c1e30','#1c5870','#2ea8b8','#7ff0e4','#dcfff8','#ffffff'],
    thornSpear:['#16241a','#2c5c3c','#58a062','#a8dc84','#eef8bc','#ffffff'],
    forestSpear:['#101c3c','#1f4a86','#3e90c8','#8ad8f0','#dcfaff','#ffffff'],
    quebraCasco:['#20140e','#5a3a20','#a87440','#dcae6c','#f8e6bc','#ffffff'],
    sabreMare:['#0c1c34','#14506e','#219aa8','#62e0d0','#d0fff0','#ffffff'],
    laminaPetala:['#3a1238','#8c3468','#d8689c','#ffa8c4','#ffe4ec','#ffffff'],
    espadaVitral:['#241040','#5c2c8c','#a45cd0','#ffc870','#fff0c0','#ffffff'],
    lancaRoseira:['#30081a','#7c1830','#c43a48','#f47c68','#ffd4bc','#ffffff'],
    linguaBrasa:['#2a0c12','#7c1c1c','#d2461c','#ff9a34','#ffe08a','#ffffff'],
    vozSino:['#10201e','#27584e','#5c9c84','#dcc078','#fff0c8','#ffffff'],
    chifreGeada:['#101c3c','#24508c','#4c9cd4','#98dcf4','#e4fafc','#ffffff'],
    bordaoMudo:['#1a1a30','#4a4a78','#a07838','#e0b860','#fff0b8','#ffffff'],
    agulhaVidro:['#1c1640','#4a3890','#7c5cd0','#b49cf4','#e4dcff','#ffffff'],
    penaLua:['#1e1a3c','#4c4a84','#8c90c4','#d8d4e4','#fff8dc','#ffffff'],
  };
  /* Peças pequenas, sem contorno pesado, no molde das runas: nascem miúdas, abrem, escurecem, encolhem e viram um
   * ponto antes de sumir. Cada desenho tem dois tamanhos; os números são tons da rampa (1 escuro … 5 branco). */
  const PECA={
    petala:[['..34.','.3454','.234.'],['.34','23.']],
    petala2:[['.33..','3443.','.2332'],['34.','.23']],
    folha:[['...4','.34.','342.','2...'],['.4','32']],
    brasa:[['..4.','.45.','3554','.34.'],['.4','45','3.']],
    lasca:[['..5..','.454.','..4..','..3..'],['.5.','.4.']],
    pedra:[['.44.','4332','.221'],['43','32']],
    caco:[['..5','.44','443','.3.'],['.5','43']],
    caco2:[['4..','544','.43','..3'],['5.','34']],
    pena:[['....5','..444','.4343','43..','2...'],['..5','.43','2..']],
    estrela:[['..4..','.454.','45554','.454.','..4..'],['.4.','454','.4.']],
    espinho:[['..5','.44','.33','22.'],['.4','3.']],
    sino:[['..4..','.345.','.345.','34454','..2..'],['.4.','345','.2.']],
    floco:[['4.5.4','.454.','55555','.454.','4.5.4'],['.4.','454','.4.']],
    rosa:[['.343.','34543','.4354','.232.'],['.43','34.']],
  };
  // k: idade de 0 a 1. A cor desce a rampa junto com o tamanho, então nenhuma peça some acesa.
  function peca(g,nome,c,x,y,k,vira=0){
    if(k<0||k>=1)return;const [grande,pequena]=PECA[nome],cai=k<.42?0:k<.6?1:k<.78?2:3;
    if(k>=.88){dot(g,x,y,c[k<.94?2:1]);return;}
    const d=k<.07||k>=.68?pequena:grande,H=d.length,W=d[0].length;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=d[j][i];if(v==='.')continue;const ii=vira&1?W-1-i:i,jj=vira&2?H-1-j:j;dot(g,x-(W>>1)+ii,y-(H>>1)+jj,c[Math.max(1,+v-cai)]);}
  }
  const vira=(t,i,vel=7)=>Math.floor(t*vel*(.6+.5*h(i))+i)&3;
  // Runas soltas: sinais de 3×5 que sobem e se apagam.
  const SINAIS=['#.####.##.#.##.','.#.###.#.#.#.#.','##.#.#####..#..','#.#.#.#.###..#.'];
  const sinal=(g,x,y,t,i,k)=>{const c=TOM.runeblade,s=SINAIS[i%4];for(const [dx,dy,cor]of[[1,1,c[0]],[0,0,k<.4?c[4]:k<.75?c[3]:c[2]]])for(let j=0;j<15;j++)if(s[j]==='#')dot(g,x-1+j%3+dx,y-2+Math.floor(j/3)+dy,cor);};
  const uma=(id,nomes,vel)=>(g,x,y,t,i,k)=>peca(g,nomes[i%nomes.length],TOM[id],x,y,k,vira(t,i,vel));
  // Gota: cabeça clara e rastro que afina, sempre apontado para onde ela vai.
  const gota=id=>(g,x,y,t,i,k,vx=0,vy=1)=>{const c=TOM[id],m=Math.hypot(vx,vy)||1,L=k<.5?4:k<.8?3:1;for(let j=L;j>=0;j--)dot(g,x-vx/m*j*1.3,y-vy/m*j*1.3,c[Math.max(1,(j?3:5)-(k<.45?0:k<.7?1:2)-(j>2?1:0))],j<2&&k<.6?2:1);};
  // Vitral: três cores, cada caco com a sua.
  const VIDRO=[['#3a0a1c','#8c1c34','#d8384c','#ff8a80','#ffd8c8','#ffffff'],['#3a2008','#8c5414','#e0962c','#ffd068','#fff2c0','#ffffff'],['#200e44','#5a2c94','#9a5ce0','#d0a4ff','#f0e0ff','#ffffff']];
  const vidro=(g,x,y,t,i,k)=>{peca(g,i&1?'caco':'caco2',VIDRO[i%3],x,y,k,vira(t,i,5));if(k<.6&&Math.floor(t*11+i*1.7)%5===0)dot(g,x+1,y-1,'#ffffff');};

  const sai=k=>1-(1-clamp(k))**3;
  /* Roda de peças em volta do alvo, cada uma com o próprio fôlego (vida .7 a 1,1 s).
   * r: raio final · gira: voltas · sobe: quanto flutua · peso: quanto cai · balanca: vaivém de folha. */
  function roda(g,q,t,seed,p,{n,r,gira=0,sobe=0,peso=0,balanca=0,vida=.95,achata=.55,r0=6}){
    for(let i=0;i<n;i++){
      const l=vida*(.74+.42*h(i*7+seed)),k=(t-h(i*3+seed)*.05)/l;if(k<0||k>=1)continue;
      const em=u=>{const a=(i+.35*h(i+seed))/n*TAU+seed+gira*TAU*sai(u*.8),R0=r0+(r-r0)*sai(u*1.25)*(.75+.4*h(i*5+seed)),s=u*l;
        return[q.x+Math.cos(a)*R0+Math.sin(s*6+i*2)*balanca*u,Math.min(q.pe+3+Math.sin(a)*6,q.y+Math.sin(a)*R0*achata-sobe*sai(u*.9)*(.6+.6*h(i*9+seed))+peso*s*s)];};
      const [x,y]=em(k),[ax,ay]=em(Math.max(0,k-.04));
      p(g,R(x),R(y),t,i+seed,k,x-ax,y-ay);
    }
  }
  // Anel de água no chão: abre devagar, quebra em arcos e escurece.
  function onda(g,q,t,c,r,seed,atraso=0){
    const k=(t-atraso)/.75;if(k<0||k>=1)return;const rx=5+r*sai(k),n=R(rx*4);
    for(let i=0;i<n;i++){const u=i/n,falha=.5+.5*Math.sin(u*TAU*3+seed);if(falha<k*1.15-.12)continue;const a=u*TAU;dot(g,q.x+Math.cos(a)*rx,q.pe+1+Math.sin(a)*rx*.42,c[k<.3?4:k<.6?3:k<.82?2:1],k<.4?2:1,1);}
  }
  // Rachadura curta no piso: acende, esfria pela rampa e se fecha das pontas para o meio.
  function trinca(g,q,t,seed){const k=t/.95;if(k>=1)return;const c=TOM.quebraCasco,abre=sai(k*7),fecha=clamp((k-.5)/.5);
    for(let r=0;r<6;r++){const a=r/6*TAU+h(seed+r)*.7,L=R((11+6*h(r+seed))*abre*(1-fecha));let x=q.x,y=q.pe;for(let i=0;i<L;i++){x+=Math.cos(a)*1.7+(h(i*3+r+seed)-.5)*1.6;y+=Math.sin(a)*.8+(h(i*5+r+seed)-.5)*.9;dot(g,x,y+1,'#120c14',i<7?3:2,1);dot(g,x,y,c[k<.12?5:k<.25?4:k<.42?3:k<.62?2:1],i<5?2:1,1);}}}
  // Ramos de espinho que sobem do chão, param e murcham de cima para baixo.
  function espinhos(g,q,t,seed){const c=TOM.lancaRoseira;
    for(let i=0;i<6;i++){const a=i/6*TAU+.3,s=(t-h(i+seed)*.07)/(.8+.2*h(i*3+seed));if(s<0||s>=1)continue;const H=R((9+7*h(i*5+seed))*sai(s*5)*(1-clamp((s-.5)/.5)**1.5));if(H<1)continue;
      const x=q.x+Math.cos(a)*18,y=q.pe+1+Math.sin(a)*8,cai=Math.cos(a)*.3,f=s<.45?0:s<.7?1:2;
      for(let j=0;j<H;j++){const xx=R(x+cai*j+Math.sin(j*.5+i)*.8);dot(g,xx-1,y-j,'#1c0c14',j<H*.5?4:3,1);dot(g,xx,y-j,f===2?'#3c2620':j>H*.6?c[3-f]:f?'#5c3c2a':'#8a5c3a',j<H*.4?2:1,1);if(j%4===2&&f<2)dot(g,xx+(j%8<4?2:-1),y-j,c[3-f]);}}}
  // Pontas de gelo que brotam em volta do alvo, trincam e se desfazem de cima para baixo.
  function ponta(g,x,y,H,c,cai=0){H=R(H);for(let j=0;j<H;j++){const k=j/H,w=Math.max(0,R((1-k)*H*.2));dot(g,x-w-1,y-j,c[1],w*2+3,1);if(w){dot(g,x-w,y-j,c[Math.max(1,4-cai)],w,1);dot(g,x,y-j,c[Math.max(1,3-cai)],w,1);}dot(g,x,y-j,c[Math.max(1,(k>.6?5:3)-cai)]);}}
  function pontas(g,q,t,seed){const c=TOM.chifreGeada;for(let i=0;i<7;i++){const a=i/7*TAU+.4,s=(t-h(i+seed)*.06)/(.72+.25*h(i*3+seed));if(s<0||s>=1)continue;ponta(g,q.x+Math.cos(a)*17,q.pe+2+Math.sin(a)*7,(10+8*h(i*5+seed))*sai(s*6)*(1-clamp((s-.55)/.45)**1.4),c,s<.5?0:s<.72?1:2);}}
  /* Casca de gelo da Aurora: placas finas que giram devagar em volta dela, sempre por trás e pela frente do corpo. parte: idade do estouro. */
  const PLACA=['..5.','.545','4544','4433','.33.','.2..'];
  function placa(g,x,y,k,vira){const c=TOM.chifreGeada,cai=k<.35?0:k<.65?1:2;for(let j=0;j<6;j++)for(let i=0;i<4;i++){const v=PLACA[j][vira&1?3-i:i];if(v!=='.'&&!(k>.6&&h(i+j*5)<(k-.6)*2))dot(g,x-2+i,y-3+j,c[Math.max(1,+v-cai)]);}}
  function crosta(g,w,o,p,k,seed,nova){const N=9;Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>{for(let i=0;i<N;i++){const a=i/N*TAU+(w.time||0)*.7+seed,s=Math.sin(a);if((s>=0)!==frente||nova<i/N)continue;const abre=k*(20+16*h(i+seed)),r=12+abre;placa(g,R(o.x+p.x+Math.cos(a)*r),R(o.y+p.y-8-(i*7)%27+s*r*.36+34*k*k-10*k),k,i);}});}
  // Pontos de costura que atravessam o alvo em zigue-zague, um depois do outro, e se soltam no fim.
  function ponto(g,q,t,seed,n){const c=TOM.agulhaVidro,k=t/.9;if(k>=1)return;const N=n*4+2,P=i=>[q.x+(i/(N-1)-.5)*(12+n*7),q.y+((i&1)?6:-6)+(h(i+seed)-.5)*3+(k>.6?(k-.6)*30*h(i*3+seed):0)];for(let i=1;i<N;i++){if(k*7<i/N||h(i*5+seed)<(k-.6)*2.4)continue;const [ax,ay]=P(i-1),[bx,by]=P(i);for(let j=0;j<=10;j++)dot(g,ax+(bx-ax)*j/10,ay+(by-ay)*j/10,c[k<.2?5:k<.45?4:k<.7?3:2],1,k<.4?2:1);}}
  // Lua fina atrás do golpe final: cresce, mingua e se apaga.
  function crescente(g,q,t,c){const k=t/.8;if(k>=1)return;const r=R(19*sai(k*2.6)),mingua=clamp((k-.35)/.65),cor=k<.3?[2,4,5]:k<.55?[2,3,4]:k<.78?[1,2,3]:[1,1,2];
    for(let y=-r;y<=r;y++){const b=Math.sqrt(r*r-y*y),larg=(1-(y/r)**2)*r*.34*(1-mingua),L=R(larg);if(L<1)continue;const x=q.x-b,yy=q.y+y-4*k;dot(g,x-1,yy,c[cor[0]],1,1);dot(g,x,yy,c[cor[2]],Math.max(1,R(L*.45)),1);dot(g,x+R(L*.45),yy,c[cor[1]],Math.max(1,L-R(L*.45)),1);}}
  // Línguas de fogo que lambem o alvo: sobem, se partem no alto, avermelham e viram fumaça. frente: só as que ficam adiante do corpo.
  function lambe(g,q,t,seed,n,alto,larg){const c=TOM.linguaBrasa;
    for(let i=0;i<n;i++){const s=(t-h(i*3+seed)*.16)/(.62+.3*h(i*7+seed));if(s<0||s>=1)continue;const x0=q.x+((i+.5)/n*2-1)*larg,H=R((alto*(.55+.6*h(i*5+seed)))*sai(s*3)*(1-clamp((s-.45)/.55)**2)),sobe=s*s*10,cai=s<.4?0:s<.62?1:s<.82?2:3;
      for(let j=0;j<H;j++){const k=j/H,w=Math.max(1,R((1-k)*3.6*(1-s*.45))),x=x0+Math.sin(j*.42-t*13+i*2)*k*3.4,y=q.pe+1-j-sobe;if(s>.5&&h(j+i*9+seed)<(s-.5)*1.5)continue;
        dot(g,x-w/2-1,y,c[Math.max(1,2-cai)],w+2,1);dot(g,x-w/2,y,c[Math.max(1,(k<.45?4:3)-cai)],w,1);if(w>2&&k<.4&&s<.4)dot(g,x-1,y,c[5],1,1);}
      if(s>.55){const u=(s-.55)/.45;dot(g,x0+Math.sin(s*9+i)*3,q.pe-H-8-u*20,u<.5?c[2]:'#4a4044',u<.6?2:1);}}}
  // Corte fino da pétala que volta.
  function risco(g,q,t,c,f){const k=t/.42;if(k>=1)return;const s=f.seed%2?1:-1;for(let i=-13;i<=13;i++){const u=(i+13)/26;if(u>k*3.4||u<k*1.7-.7)continue;const y=R(-i*.62*s-Math.cos(i/13*1.5)*4),m=Math.abs(i)<7&&k<.5?2:1;dot(g,q.x+i,q.y+y+m,c[k<.5?2:1]);dot(g,q.x+i,q.y+y,c[k<.35?5:k<.6?4:3],1,m);}}
  /* Som que se vê: arcos dos dois lados do alvo, abrindo um atrás do outro. Cada arco afina, falha em pontos e escurece antes de sumir. */
  function ressoa(g,q,t,c,r,seed,n=3){
    for(let j=0;j<n;j++){const k=(t-j*.11)/(.62+j*.06);if(k<0||k>=1)continue;const R0=9+r*sai(k),ab=.95-.35*k,N=R(R0*1.7),tom=k<.22?4:k<.48?3:k<.74?2:1;
      for(const lado of[-1,1])for(let i=0;i<=N;i++){const u=i/N*2-1;if(h(i*3+j*17+seed+(lado>0?5:0))<k*1.35-.45-(1-Math.abs(u))*.25)continue;const a=u*ab,x=q.x+lado*Math.cos(a)*R0,y=q.y+Math.sin(a)*R0*.86,m=Math.abs(u)<.6&&k<.55?2:1;
        dot(g,x+lado,y+1,c[Math.max(0,tom-2)],m,1);dot(g,x,y,c[Math.max(1,tom-(Math.abs(u)>.75?1:0)-(j>1?1:0))],m,1);}}
  }
  const fagulhas=(g,q,t,f,id,n,more)=>sparks(g,q.x,q.y,t,{n,c:TOM[id],v:80,seed:f.seed,up:24,grav:40,life:.6,...more});

  /* solta: o que sai da lâmina no corte (n peças, sobe, peso) · bate: o estouro no alvo. */
  const ESTILO={
    blade:{luz:'#f2a260',solta:uma('blade',['brasa'],9),n:5,sobe:24,peso:-14,vida:.62,bate(g,q,t,f){fagulhas(g,q,t,f,'blade',9);roda(g,q,t,f.seed,uma('blade',['brasa'],9),{n:f.heavy?8:4,r:f.heavy?27:19,sobe:22,balanca:2,vida:.85});}},
    ironsword:{luz:'#c4d0d8',solta:uma('ironsword',['lasca','estrela'],5),n:4,sobe:12,peso:10,vida:.55,bate(g,q,t,f){fagulhas(g,q,t,f,'ironsword',11,{v:105,grav:90});roda(g,q,t,f.seed,uma('ironsword',['estrela','lasca'],4),{n:f.heavy?8:4,r:f.heavy?31:21,sobe:6,vida:.7});}},
    runeblade:{luz:'#7ff0e4',solta:sinal,n:5,sobe:18,peso:-20,vida:.6,bate(g,q,v,f){sparks(g,q.x,q.y,v,{n:9,c:TOM.runeblade,v:80,seed:f.seed,up:24,grav:40,life:.6});const n=f.heavy?7:4,k=v/.62;if(k<1)for(let i=0;i<n;i++){const a=i/n*TAU+f.seed,r=8+22*(1-(1-k)**3);sinal(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.55-15*k,v,i+f.seed,k);}}},
    thornSpear:{luz:'#a8dc84',solta:uma('thornSpear',['folha','espinho']),n:5,sobe:20,peso:8,vida:.7,bate(g,q,t,f){fagulhas(g,q,t,f,'thornSpear',8);roda(g,q,t,f.seed,uma('thornSpear',['folha','espinho','folha']),{n:f.heavy?9:5,r:f.heavy?28:20,gira:.22,sobe:10,peso:14,balanca:4,vida:1});}},
    forestSpear:{luz:'#8ad8f0',solta:gota('forestSpear'),n:6,sobe:34,peso:120,vida:.6,bate(g,q,t,f){fagulhas(g,q,t,f,'forestSpear',7);onda(g,q,t,TOM.forestSpear,f.heavy?26:17,f.seed);roda(g,q,t,f.seed,gota('forestSpear'),{n:f.heavy?11:6,r:f.heavy?26:18,sobe:34,peso:88,vida:.8,achata:.4});}},
    quebraCasco:{luz:'#dcae6c',solta:uma('quebraCasco',['pedra']),n:5,sobe:30,peso:110,vida:.6,bate(g,q,t,f){fagulhas(g,q,t,f,'quebraCasco',9,{v:95,grav:120});if(f.heavy)trinca(g,q,t,f.seed);roda(g,q,t,f.seed,uma('quebraCasco',['pedra'],6),{n:f.heavy?10:5,r:f.heavy?33:22,sobe:38,peso:104,vida:.95});}},
    sabreMare:{luz:'#62e0d0',solta:gota('sabreMare'),n:7,sobe:36,peso:130,vida:.6,bate(g,q,t,f){fagulhas(g,q,t,f,'sabreMare',7);onda(g,q,t,TOM.sabreMare,f.heavy?32:20,f.seed);if(f.heavy)onda(g,q,t,TOM.sabreMare,22,f.seed+2,.16);roda(g,q,t,f.seed,gota('sabreMare'),{n:f.heavy?14:7,r:f.heavy?31:21,gira:.12,sobe:40,peso:92,vida:.85,achata:.4});}},
    laminaPetala:{luz:'#ffa8c4',solta:uma('laminaPetala',['petala','petala2'],5),n:4,sobe:16,peso:-6,vida:.8,bate(g,q,t,f){if(f.volta){risco(g,q,t,TOM.laminaPetala,f);roda(g,q,t,f.seed,uma('laminaPetala',['petala2'],5),{n:2,r:14,gira:.3,sobe:12,balanca:3,vida:.8});return;}
      fagulhas(g,q,t,f,'laminaPetala',7);roda(g,q,t,f.seed,uma('laminaPetala',['petala','petala2'],5),{n:f.heavy?9:5,r:f.heavy?29:20,gira:.45,sobe:20,balanca:5,vida:1.05});}},
    espadaVitral:{luz:'#ffc870',solta:vidro,n:5,sobe:16,peso:20,vida:.65,bate(g,q,t,f){fagulhas(g,q,t,f,'espadaVitral',f.crit?14:8);roda(g,q,t,f.seed,vidro,{n:f.crit?12:f.heavy?9:5,r:f.crit?36:f.heavy?29:20,gira:-.18,sobe:14,peso:16,vida:.95});}},
    lancaRoseira:{luz:'#f47c68',solta:uma('lancaRoseira',['petala','espinho'],5),n:4,sobe:16,peso:4,vida:.75,bate(g,q,t,f){fagulhas(g,q,t,f,'lancaRoseira',8);if(f.heavy)espinhos(g,q,t,f.seed);roda(g,q,t,f.seed,uma('lancaRoseira',['rosa','petala','petala2'],3),{n:f.heavy?7:4,r:f.heavy?26:19,gira:-.25,sobe:24,balanca:4,vida:1.05});}},
    penaLua:{luz:'#fff2c4',solta:uma('penaLua',['pena','estrela'],3),n:4,sobe:14,peso:4,vida:.85,bate(g,q,t,f){fagulhas(g,q,t,f,'penaLua',7,{v:60});if(f.heavy)crescente(g,q,t,TOM.penaLua);roda(g,q,t,f.seed,uma('penaLua',['pena','estrela','pena'],2),{n:f.heavy?8:4,r:f.heavy?28:20,gira:.1,sobe:22,peso:12,balanca:6,vida:1.15});}},
    vozSino:{luz:'#dcc078',solta:uma('vozSino',['sino','estrela'],3),n:4,sobe:16,peso:26,vida:.75,bate(g,q,t,f){if(f.volta){const u=f.toque||1;ressoa(g,q,t,TOM.vozSino,u>1?15:24,f.seed,u>1?1:2);roda(g,q,t,f.seed,uma('vozSino',['sino'],3),{n:u>1?1:3,r:15,sobe:16,balanca:4,vida:.8});return;}
      fagulhas(g,q,t,f,'vozSino',9,{v:70});ressoa(g,q,t,TOM.vozSino,f.heavy?34:14,f.seed,f.heavy?3:1);if(f.heavy)onda(g,q,t,TOM.vozSino,28,f.seed);roda(g,q,t,f.seed,uma('vozSino',['sino','estrela'],3),{n:f.heavy?7:3,r:f.heavy?27:18,gira:.12,sobe:20,peso:20,balanca:5,vida:1});}},
    chifreGeada:{luz:'#98dcf4',solta:uma('chifreGeada',['floco','lasca'],3),n:5,sobe:14,peso:22,vida:.8,bate(g,q,t,f){fagulhas(g,q,t,f,'chifreGeada',9,{v:85});if(f.heavy)pontas(g,q,t,f.seed);roda(g,q,t,f.seed,uma('chifreGeada',['floco','lasca','floco'],3),{n:f.heavy?9:4,r:f.heavy?30:20,gira:.1,sobe:18,peso:22,balanca:4,vida:1.05});}},
    bordaoMudo:{luz:'#e0b860',solta:uma('bordaoMudo',['sino','estrela'],2),n:3,sobe:12,peso:30,vida:.7,bate(g,q,t,f){fagulhas(g,q,t,f,'bordaoMudo',9,{v:85,grav:90});ressoa(g,q,t,TOM.bordaoMudo,f.heavy?30:12,f.seed,f.heavy?2:1);if(f.heavy)trinca(g,q,t,f.seed);roda(g,q,t,f.seed,uma('bordaoMudo',['estrela','sino'],2),{n:f.heavy?7:3,r:f.heavy?27:18,gira:-.1,sobe:18,peso:24,balanca:3,vida:1});}},
    agulhaVidro:{luz:'#b49cf4',solta:uma('agulhaVidro',['caco','lasca','caco2'],6),n:4,sobe:14,peso:18,vida:.7,bate(g,q,t,f){fagulhas(g,q,t,f,'agulhaVidro',8,{v:95});ponto(g,q,t,f.seed,f.heavy?3:1);roda(g,q,t,f.seed,uma('agulhaVidro',['caco','lasca','caco2'],4),{n:f.heavy?9:4,r:f.heavy?30:20,gira:-.15,sobe:14,peso:20,balanca:3,vida:1});}},
    linguaBrasa:{luz:'#ff9a34',solta:uma('linguaBrasa',['brasa'],8),n:7,sobe:30,peso:-30,vida:.75,bate(g,q,t,f){if(f.volta){lambe(g,q,t,f.seed,4,17,11);roda(g,q,t,f.seed,uma('linguaBrasa',['brasa'],8),{n:3,r:13,sobe:26,balanca:3,vida:.9});return;}
      fagulhas(g,q,t,f,'linguaBrasa',10,{grav:-20});if(f.heavy)lambe(g,q,t,f.seed,8,31,20);roda(g,q,t,f.seed,uma('linguaBrasa',['brasa'],8),{n:f.heavy?10:5,r:f.heavy?27:19,gira:.16,sobe:32,peso:-10,balanca:4,vida:1.1});}},
  };

  const carrega=()=>{}; // as peças são pintadas aqui: não há folha para esperar
  function corte(g,f,o,E){
    const t=f.t,ang=Math.atan2(f.dir.y,f.dir.x),vida=E.vida||.6,n=E.n+(f.heavy?2:0),peso=E.peso??0,sobe=E.sobe??20,wide=f.arc*Math.PI/180;
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,nasce=u*f.active,a0=t-nasce,l=vida*(.75+.5*h(i*3+f.seed));if(a0<0||a0>=l)continue;
      const aberto=f.thrust||f.heavy,a=aberto?ang+(h(i+f.seed)-.5)*.3:ang+f.lado*(u-.48)*wide,r=f.reach*(aberto?.35+.6*u:.7+.25*h(i*5+f.seed)),z=f.heavy?32-26*u:13;
      const ta=aberto?ang+(h(i*7+f.seed)-.5)*(f.heavy?3.6:1):a+f.lado*1.2;
      const em=s=>{const d=20*(1-Math.exp(-2.6*s)),x=f.x+Math.cos(a)*r+Math.cos(ta)*d,y=f.y+Math.sin(a)*r+Math.sin(ta)*d,zz=Math.max(1,z+sobe*(.5+h(i*9+f.seed))*(1-Math.exp(-2.4*s))/1.2-peso*s*s*.5),p=M.project(x,y,M.elevation(x,y)+zz);return[o.x+p.x,o.y+p.y,x+y];};
      const [x,y,fundo]=em(a0),[ax,ay]=em(Math.max(0,a0-.03));
      E.solta(g,R(x),R(y),a0,i+f.seed,a0/l,x-ax,y-ay,fundo>=f.x+f.y);
    }
  }
  // Sons guardados do Bordão: sininhos que giram em volta dela, por trás e pela frente do corpo.
  function guarda(g,w,o){const H=w.hero,n=H.guarda||0;if(!n||H.state==='dead'||w.bag?.equipment?.weapon!=='bordaoMudo')return;const p=M.project(H.x,H.y,M.elevation(H.x,H.y)),x=o.x+p.x,y=o.y+p.y-(H.lift||0)-18,t=w.time||0,novo=clamp((t-(H.guardaAt||0))/.4),c=TOM.bordaoMudo;
    Fx.volta(g,H,x,o.y+p.y,(g,frente)=>{for(let i=0;i<n;i++){const a=t*2.1+i/n*TAU,s=Math.sin(a);if((s>=0)!==frente)continue;const r=i===n-1?15+16*(1-novo):15,X=x+Math.cos(a)*r,Y=y+s*r*.4+Math.sin(t*3+i)*1.5;peca(g,'sino',c,R(X),R(Y),.2,0);for(let j=1;j<6;j++)dot(g,x+Math.cos(a-j*.16)*r,y+Math.sin(a-j*.16)*r*.4+2,c[j<3?3:2],1);}});}
  function draw(g,w,o,reduced){
    const H=w.hero;if(H.crosta&&H.state!=='dead'){const p=M.project(H.x,H.y,M.elevation(H.x,H.y));crosta(g,w,o,{x:p.x,y:p.y-(H.lift||0)},0,0,clamp(((w.time||0)-H.crosta.at)/.35)||1);}
    for(const f of w.fx)if(f.kind==='crostaParte'&&f.t<.6){const p=M.project(f.x,f.y,M.elevation(f.x,f.y));crosta(g,w,o,p,f.t/.6,f.seed,1);sparks(g,o.x+p.x,o.y+p.y-16,f.t,{n:18,c:TOM.chifreGeada,v:95,seed:f.seed,up:36,grav:120,life:.6});}
    guarda(g,w,o);for(const f of w.fx)if(f.kind==='somSolta'&&f.t<.9){const p=M.project(f.x,f.y,M.elevation(f.x,f.y)),q={x:o.x+p.x,y:o.y+p.y-16,pe:o.y+p.y};for(let j=0;j<4;j++)onda(g,q,f.t,TOM.bordaoMudo,82,f.seed+j,j*.07);ressoa(g,q,f.t,TOM.bordaoMudo,46,f.seed,4);root.AuroraLumen?.glow(g,q.x,q.y,80,'#ffe2a0',.5*Math.max(0,1-f.t*2));sparks(g,q.x,q.y,f.t,{n:26,c:TOM.bordaoMudo,v:150,seed:f.seed,up:50,grav:90,life:.8});}
    for(const f of w.fx)if(f.kind==='fioLiga'&&f.t<.75){const a=M.project(f.x,f.y,M.elevation(f.x,f.y)),b=M.project(f.tx,f.ty,M.elevation(f.tx,f.ty)),k=clamp(f.t/.16),A=root.AuroraAranha,p={x:o.x+a.x,y:o.y+a.y-20},q={x:o.x+b.x,y:o.y+b.y-20};A?.fio(g,p,q,{k,t:w.time||0,seed:f.seed,grosso:2,cede:f.t>.2?8*(f.t-.2):0,treme:f.t<.35?2:0,apaga:clamp((f.t-.35)/.4)});if(k<1)A?.lasca(g,p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k,6,Math.atan2(q.y-p.y,q.x-p.x));}
    for(const f of w.fx){
      const E=f.kind==='arma'||f.kind==='armaCorte'?ESTILO[f.arma]:null;if(!E)continue;carrega(f.arma);
      if(f.kind==='armaCorte'){if(reduced)continue;const p=M.project(f.x,f.y,M.elevation(f.x,f.y));
        // O que sai da lâmina atrás da Aurora passa por trás dela.
        Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>corte(g,f,o,{...E,solta:(...a)=>{if(a[8]===frente)E.solta(...a);}}));continue;}
      const z=M.elevation(f.x,f.y),pe=M.project(f.x,f.y,z),q={x:R(o.x+pe.x+(f.dx||0)),y:R(o.y+pe.y-f.z),pe:R(o.y+pe.y)};
      const pinta=g=>{
      if(f.t<.24)root.AuroraLumen?.glow(g,q.x,q.y,f.heavy?34:24,E.luz,.3*(1-f.t/.24));
      estrela(g,q.x,q.y,f.t,TOM[f.arma],f.heavy||f.crit?1:.62);
      if(!reduced||f.t<.2)E.bate(g,q,f.t,f);};
      // Monstro atrás da Aurora: o estouro também passa por trás dela.
      if(f.x+f.y<w.hero.x+w.hero.y-4){const p=M.project(w.hero.x,w.hero.y,M.elevation(w.hero.x,w.hero.y));Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>{if(!frente)pinta(g);});}else pinta(g);
    }
  }
  /* O rastro pintado (aurora-fx.png) usa cinco cores; cada arma troca as cinco pela própria rampa, uma vez só. */
  const RASTRO=['9a5a16','e8a030','ffd870','fff6d0','ffffff'],folhas=new Map();
  function trail(id,img){
    const c=TOM[id];if(!c||!img)return null;if(folhas.has(id))return folhas.get(id);
    const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
    const d=g.getImageData(0,0,k.width,k.height),mapa=new Map(RASTRO.map((x,i)=>[parseInt(x,16),parseInt(c[i+1].slice(1),16)]));
    for(let i=0;i<d.data.length;i+=4){if(!d.data[i+3])continue;const v=mapa.get(d.data[i]<<16|d.data[i+1]<<8|d.data[i+2]);if(v===undefined)continue;d.data[i]=v>>16;d.data[i+1]=v>>8&255;d.data[i+2]=v&255;}
    g.putImageData(d,0,0);folhas.set(id,k);return k;
  }
  root.AuroraWeaponFx={draw,trail,TOM,ESTILO,load:carrega};
})(window);

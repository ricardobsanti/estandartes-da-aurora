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
    varaVigilia:['#24100c','#7c3418','#d8742c','#ffb84c','#ffecb0','#ffffff'],
    tesouraNomes:['#160f26','#46386a','#7c88a8','#c8b8dc','#eef0fa','#ffffff'],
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
    // Peças da forja (0.64)
    faisca:[['..5..','.454.','..3..'],['.5.','.3.']],
    limalha:[['.55','443','32.'],['.5','3.']],
    escama:[['.44.','4554','3443','.33.'],['.4','43']],
    bolha:[['.44.','4..3','4..3','.33.'],['43','32']],
    conta:[['.44.','4543','4433','.32.'],['45','33']],
    cristal:[['..4..','.453.','.453.','.443.','..3..'],['.5.','.4.','.3.']],
    raio:[['...55','..54.','.4554','..43.','.3...'],['.55','.4.','3..']],
    osso:[['4...4','.444.','3...3'],['4.4','.3.']],
    linha:[['.44....','4..3..3','4...33.','.3.....'],['..44.','.4..3','3....','.33..']],linha2:[['4......','.43..33','...33..'],['3...','.4..','..4.','..3.']],
    fogofatuo:[['..4..','.44..','.454.','.4554','..34.'],['.4.','454','.3.']],
    broto:[['44.44','.434.','..3..','..2..'],['4.4','.3.']],
    borboleta:[['44.44','45354','.434.','4.3.4'],['4.4','.3.','4.4']],
    borboleta2:[['.4.4.','.535.','..3..','.4.4.'],['.4.','.3.']],
    flor:[['.4.4.','44544','.454.','44.44'],['4.4','.5.','4.4']],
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
    varaVigilia:{luz:'#ffb84c',solta:uma('varaVigilia',['fogofatuo','faisca'],7),n:5,sobe:22,peso:-18,vida:.75,bate(g,q,t,f){fagulhas(g,q,t,f,'varaVigilia',f.heavy?12:7,{grav:20});if(f.heavy)onda(g,q,t,TOM.varaVigilia,26,f.seed);roda(g,q,t,f.seed,uma('varaVigilia',['fogofatuo','conta','faisca'],6),{n:f.heavy?8:4,r:f.heavy?26:17,gira:.3,sobe:28,peso:-8,balanca:3,vida:1.05});}},
    tesouraNomes:{luz:'#c8b8dc',solta:uma('tesouraNomes',['linha','linha2','faisca'],6),n:5,sobe:14,peso:12,vida:.9,bate(g,q,t,f){fagulhas(g,q,t,f,'tesouraNomes',f.heavy?11:7,{v:100});roda(g,q,t,f.seed,uma('tesouraNomes',['linha','linha2','linha'],4),{n:f.heavy?10:5,r:f.heavy?32:21,gira:.2,sobe:20,peso:10,balanca:6,vida:1.2});}},
    agulhaVidro:{luz:'#b49cf4',solta:uma('agulhaVidro',['caco','lasca','caco2'],6),n:4,sobe:14,peso:18,vida:.7,bate(g,q,t,f){fagulhas(g,q,t,f,'agulhaVidro',8,{v:95});ponto(g,q,t,f.seed,f.heavy?3:1);roda(g,q,t,f.seed,uma('agulhaVidro',['caco','lasca','caco2'],4),{n:f.heavy?9:4,r:f.heavy?30:20,gira:-.15,sobe:14,peso:20,balanca:3,vida:1});}},
    linguaBrasa:{luz:'#ff9a34',solta:uma('linguaBrasa',['brasa'],8),n:7,sobe:30,peso:-30,vida:.75,bate(g,q,t,f){if(f.volta){lambe(g,q,t,f.seed,4,17,11);roda(g,q,t,f.seed,uma('linguaBrasa',['brasa'],8),{n:3,r:13,sobe:26,balanca:3,vida:.9});return;}
      fagulhas(g,q,t,f,'linguaBrasa',10,{grav:-20});if(f.heavy)lambe(g,q,t,f.seed,8,31,20);roda(g,q,t,f.seed,uma('linguaBrasa',['brasa'],8),{n:f.heavy?10:5,r:f.heavy?27:19,gira:.16,sobe:32,peso:-10,balanca:4,vida:1.1});}},
  };

  /* ---------- Armas forjadas (0.64) ----------
   * O efeito é a soma da receita, como a própria arma: o METAL dá a cor e o que voa da lâmina, o MIOLO mistura as peças dele,
   * a FORMA desenha o golpe no alvo e o DOM traz o efeito inteiro da arma única de onde veio. */
  Object.assign(TOM,{
    m_cobre:['#2a0e0a','#7c2f16','#c8662c','#f2a260','#ffe2bc','#ffffff'],m_ferro:['#141820','#3c4656','#7888a0','#b8c8d8','#eef4fa','#ffffff'],
    m_prata:['#0a2430','#1c6070','#48b8b4','#a0f0e0','#e8fff8','#ffffff'],m_vidro:['#241040','#5c2c8c','#a45cd0','#e0a0f0','#fff0d0','#ffffff'],
    m_ambar:['#2c1408','#7a4210','#d08820','#ffc850','#fff2b8','#ffffff'],m_gelo:['#080a1c','#1e2858','#4860b0','#90b0f0','#dcecff','#ffffff'],
    m_aurora:['#301030','#8c3468','#f07898','#ffc088','#fff0c8','#ffffff'],
    c_osso:['#2a2018','#6c5a44','#b09a78','#e4d4b0','#fff8e4','#ffffff'],c_eco:['#0c1e30','#1c5870','#2ea8b8','#7ff0e4','#dcfff8','#ffffff'],
    c_seiva:['#10240e','#2c5c28','#58a040','#a0dc68','#ecffc0','#ffffff'],c_runa:['#1c0c3c','#4a2c8c','#8c5cd8','#c49cff','#f0e4ff','#ffffff'],
    c_gema:['#38102c','#94346c','#ec70a0','#ffb0c8','#ffe8f0','#ffffff'],
  });
  const sinalDe=c=>(g,x,y,t,i,k)=>{const s=SINAIS[i%4];for(const [dx,dy,cor]of[[1,1,c[0]],[0,0,k<.4?c[4]:k<.75?c[3]:c[2]]])for(let j=0;j<15;j++)if(s[j]==='#')dot(g,x-1+j%3+dx,y-2+Math.floor(j/3)+dy,cor);};
  // Aço da Aurora: cada peça amanhece numa cor.
  const MANHA=[TOM.m_aurora,TOM.m_ambar,TOM.c_gema,TOM.c_runa],manha=(g,x,y,t,i,k)=>peca(g,['raio','estrela','flor'][i%3],MANHA[i%4],x,y,k,vira(t,i,5));
  const METAL={ // peça, luz, e como ela voa: sobe, peso, balanço, giro, fôlego
    cobre:{p:uma('m_cobre',['faisca','brasa'],10),luz:'#f2a260',sobe:22,peso:-12,balanca:2,gira:.1,vida:.8},
    ferro:{p:uma('m_ferro',['limalha','lasca','limalha'],6),luz:'#b8c8d8',sobe:12,peso:46,balanca:0,gira:0,vida:.7},
    prata:{p:uma('m_prata',['escama','bolha','escama'],3),luz:'#a0f0e0',sobe:26,peso:-4,balanca:4,gira:.2,vida:1},
    vidro:{p:(g,x,y,t,i,k)=>i%3===2?peca(g,'folha',TOM.c_seiva,x,y,k,vira(t,i,5)):vidro(g,x,y,t,i,k),luz:'#e0a0f0',sobe:18,peso:16,balanca:2,gira:-.2,vida:.95},
    ambar:{p:uma('m_ambar',['conta','petala2','conta'],3),luz:'#ffc850',sobe:18,peso:30,balanca:2,gira:.14,vida:1},
    gelo:{p:uma('m_gelo',['cristal','floco','cristal'],3),luz:'#90b0f0',sobe:16,peso:20,balanca:3,gira:-.12,vida:1},
    aurora:{p:manha,luz:'#ffc088',sobe:26,peso:-8,balanca:4,gira:.35,vida:1.1},
  };
  const MIOLO={
    osso:{p:uma('c_osso',['osso','pedra'],5),n:3,sobe:20,peso:70},eco:{p:uma('c_eco',['fogofatuo'],6),n:4,sobe:34,peso:-30},
    seiva:{p:uma('c_seiva',['broto','folha'],4),n:4,sobe:20,peso:4},runa:{p:sinalDe(TOM.c_runa),n:4,sobe:20,peso:-20},gema:{p:uma('c_gema',['borboleta','borboleta2'],9),n:3,sobe:30,peso:-14},
  };
  // Fio de corte: afina nas duas pontas, corre de um lado ao outro, escurece e se desmancha em pontos.
  const fio=(g,n,em,k,c,m)=>{for(let i=0;i<=n;i++){const u=i/n;if(u>k*3.2)continue;const v=(u-(k*1.7-.75))/.55;if(v<0)continue;const gasto=clamp((k-.3)/.7);if(h(i*3.7+n)<gasto*1.1-.15*v)continue;
    const [x,y]=em(u),w=Math.max(1,R(m*Math.sin(u*Math.PI)*Math.min(1,v)*(1-gasto*.7))),q=Math.min(5,Math.max(1,(k<.22?5:k<.42?4:k<.65?3:2)-(v<.35?1:0)));dot(g,x,y+w,c[Math.max(1,q-2)],1,1);dot(g,x,y,c[q],1,w);if(w>2&&q>3)dot(g,x,y+(w>>1),'#ffffff');}};
  const arco=(g,x,y,rx,ry,a0,a1,k,c,m=2)=>fio(g,R(Math.abs(a1-a0)*rx*1.1),u=>{const a=a0+(a1-a0)*u;return[R(x+Math.cos(a)*rx),R(y+Math.sin(a)*ry)];},k,c,m);
  const linha=(g,x0,y0,x1,y1,k,c,m=2)=>fio(g,R(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))),u=>[R(x0+(x1-x0)*u),R(y0+(y1-y0)*u)],k,c,m);
  // Marca que a forma deixa no alvo. s: lado do golpe; H: golpe final.
  const FORMA={
    sabre(g,q,t,f,c){const k=t/.42;if(k<1){const s=f.seed%2?1:-1;arco(g,q.x-s*6,q.y+4,22,17,-2.2*s-.4,-.2*s-.4,k,c,f.heavy?3:2);if(f.heavy)arco(g,q.x+s*6,q.y-4,24,18,.6*s+1.6,2.6*s+1.6,k*.9,c,2);}},
    espadao(g,q,t,f,c){const k=t/.46;if(k<1)linha(g,q.x-6,q.y-26,q.x+5,q.pe+1,k,c,f.heavy?5:3);if(f.heavy){onda(g,q,t,c,34,f.seed);onda(g,q,t,c,22,f.seed+3,.12);}},
    punhal(g,q,t,f,c){for(let i=0;i<(f.heavy?4:2);i++){const k=(t-i*.07)/.3;if(k<0||k>=1)continue;const s=i%2?1:-1,y=q.y-6+i*4;linha(g,q.x-s*13,y-7,q.x+s*13,y+7,k,c,2);}},
    lanca(g,q,t,f,c){const k=t/.4;if(k<1){const s=f.seed%2?1:-1;linha(g,q.x-s*(f.heavy?34:24),q.y+8,q.x+s*(f.heavy?30:20),q.y-8,k,c,f.heavy?4:3);const r=sai(k)*(f.heavy?15:10);for(let i=0;i<20;i++){const a=i/20*TAU;if((i+f.seed)%5)dot(g,q.x+Math.cos(a)*r*.45,q.y+Math.sin(a)*r,c[k<.5?4:2]);}}},
    foice(g,q,t,f,c){crescente(g,{x:q.x+4,y:q.y},t,c);if(f.heavy){const k=t/.6;if(k<1)arco(g,q.x,q.pe-3,40,15,Math.PI*1.1,-Math.PI*.7,k,c,3);}},
    martelo(g,q,t,f,c){if(f.heavy)trinca(g,q,t,f.seed);onda(g,q,t,c,f.heavy?40:20,f.seed);const k=t/.5;if(k<1&&f.heavy)for(let i=0;i<8;i++){const a=i/8*TAU+.2,r=12+sai(k)*22,H=R(9*(1-k));for(let j=0;j<H;j++)dot(g,q.x+Math.cos(a)*r,q.pe+Math.sin(a)*r*.42-j-sai(k)*4,c[j<3?2:j<6?3:4],2,1);}},
    florete(g,q,t,f,c){const n=f.crit||f.heavy?5:2;for(let i=0;i<n;i++){const k=(t-i*.055)/.34;if(k<0||k>=1)continue;const x=q.x+(h(i*3+f.seed)-.5)*26,y=q.y+(h(i*7+f.seed)-.5)*26,L=R(5*(1-k))+1;for(let j=-L;j<=L;j++){const m=Math.abs(j)<2?5:Math.abs(j)<4?4:3;dot(g,x+j,y,c[m]);dot(g,x,y+j,c[m]);}}},
    machado(g,q,t,f,c){const k=t/.48;if(k<1){const s=f.seed%2?1:-1;arco(g,q.x-s*8,q.y+2,17,24,s>0?-1.5:4.6,s>0?1.2:1.95,k,c,f.heavy?5:3);}for(let i=0;i<(f.heavy?9:4);i++){const v=(t-.03-h(i+f.seed)*.05)/(.5+.2*h(i*3));if(v<0||v>=1)continue;const s=i%2?1:-1,d=s*(5+sai(v)*(16+14*h(i*5+f.seed))),y=q.pe-3-Math.sin(v*Math.PI)*(12+10*h(i*7+f.seed));peca(g,i%3?'lasca':'limalha',c,R(q.x+d),R(y),v,vira(t,i,7));}},
  };
  const feitas=new Map();
  function forjada(id){
    if(feitas.has(id))return feitas.get(id);
    const r=root.AuroraForja?.receita(id);if(!r||r.tipo!=='weapon'){feitas.set(id,null);return null;}
    const m=METAL[r.metal],c=TOM['m_'+r.metal],mi=MIOLO[r.miolo],dom=r.dom&&ESTILO[r.dom],obra=r.tempera===3;TOM[id]=c;
    const E={luz:m.luz,sobe:m.sobe,peso:m.peso,vida:m.vida*.75,n:5+(mi?2:0)+(dom?1:0)+(obra?1:0),
      solta(...a){const i=a[4];if(dom&&i%3===2)dom.solta(...a);else if(mi&&i%2)mi.p(...a);else m.p(...a);},
      bate(g,q,t,f){
        if(f.volta&&dom){dom.bate(g,q,t,f);return;}
        if(f.heavy&&t<.5)root.AuroraLumen?.glow(g,q.x,q.y,44,m.luz,.26*(1-t/.5));
        fagulhas(g,q,t,f,'m_'+r.metal,f.heavy?12:7,{v:f.heavy?100:78});
        FORMA[r.forma](g,q,t,f,c);
        roda(g,q,t,f.seed,m.p,{n:f.heavy?9:5,r:f.heavy?30:20,gira:m.gira,sobe:m.sobe*.9,peso:m.peso,balanca:m.balanca,vida:m.vida+(obra?.15:0)});
        if(mi)roda(g,q,t,f.seed+23,mi.p,{n:f.heavy?mi.n+2:mi.n-1,r:f.heavy?25:16,gira:-.2,sobe:mi.sobe,peso:mi.peso*.5,balanca:3,vida:1.05});
        if(obra&&f.heavy)roda(g,q,t,f.seed+41,(g,x,y,t,i,k)=>peca(g,'estrela',c,x,y,k,0),{n:5,r:38,gira:.5,sobe:24,vida:1.15});
        if(dom&&f.heavy)dom.bate(g,q,t,f);
      }};
    feitas.set(id,E);return E;
  }
  const estilo=id=>ESTILO[id]||forjada(id);

  const carrega=()=>{}; // as peças são pintadas aqui: não há folha para esperar
  /* Elemento do companheiro na arma (0.64): a lâmina guarda o jeito dela e solta também o elemento, no corte e no acerto. */
  const ELO=Object.fromEntries(Object.entries(root.AuroraPets?.ELEMENTS||{}).map(([id,e])=>[id,e.tones]));
  for(const [id,t] of Object.entries(ELO))TOM['elo_'+id]=t;
  const doElo={fire:uma('elo_fire',['brasa'],9),water:gota('elo_water'),wind:uma('elo_wind',['folha','pena'],8),earth:uma('elo_earth',['pedra','folha'],6)};
  const SOLTA={fire:{n:4,sobe:28,peso:-26,vida:.7},water:{n:4,sobe:30,peso:120,vida:.6},wind:{n:4,sobe:20,peso:-8,vida:.8},earth:{n:4,sobe:26,peso:100,vida:.6}};
  /* ---------- Golpes do elemento ----------
   * Cada elemento tem um desenho para cada jeito de bater: corte (lâminas), ponta (estocadas) e peso (martelos e espadões).
   * O golpe final traz o desenho inteiro; os primeiros da sequência alternam três versões miúdas. T: 1 no final, ~.6 nos leves. */
  const JEITO={thornSpear:'ponta',forestSpear:'ponta',lancaRoseira:'ponta',agulhaVidro:'ponta',varaVigilia:'corte',linguaBrasa:'corte',quebraCasco:'peso',ironsword:'peso',vozSino:'peso',bordaoMudo:'peso',
    lanca:'ponta',florete:'ponta',punhal:'ponta',martelo:'peso',espadao:'peso',machado:'peso'},jeitos=new Map();
  const jeito=id=>{if(!jeitos.has(id))jeitos.set(id,JEITO[id]||JEITO[root.AuroraForja?.receita(id)?.forma]||'corte');return jeitos.get(id);};
  const tomDe=(k,topo=5)=>Math.max(1,topo-(k<.3?0:k<.5?1:k<.72?2:3));
  // Uma língua de fogo: larga embaixo, ondula, se rasga e avermelha.
  function chama(g,x,y,H,L,k,t,i,c){H=R(H*(1-clamp((k-.45)/.55)**2));for(let j=0;j<H;j++){const u=j/H,w=Math.max(1,R((1-u)*L*(1-k*.4))),xx=x+Math.sin(j*.45-t*14+i*2)*u*3;if(k>.45&&h(j*3+i*7)<(k-.45)*1.7)continue;const m=tomDe(k,u<.4?4:3);dot(g,xx-w/2-1,y-j,c[Math.max(1,m-2)],w+2,1);dot(g,xx-w/2,y-j,c[m],w,1);if(w>2&&u<.35&&k<.4)dot(g,xx-1,y-j,c[5],1,1);}}
  // Pedra pontuda que rompe o chão: face clara, face escura, e desce de volta.
  function estaca(g,x,y,H,L,k,cai,c){H=R(H*sai(k*6)*(1-clamp((k-.6)/.4)**1.6));for(let j=0;j<H;j++){const u=j/H,deg=Math.floor(j/4),w=Math.max(1,R((1-u**1.4)*L*(.75+.5*h(deg*7+x)))),xx=x+cai*j+R((h(deg*3+x)-.5)*2.4);dot(g,xx-w-1,y-j,'#17121a',w*2+2,1);dot(g,xx-w,y-j,c[tomDe(k,u>.75?5:4)],w,1);dot(g,xx,y-j,c[tomDe(k,j%4===0?4:u>.5?3:2)],w,1);}if(H>3&&k<.5)dot(g,x-L-2,y,c[2],L*2+4,1);}
  // Cipó que cresce em curva, solta folhas e abre uma flor na ponta.
  function cipo(g,x,y,lado,H,k,i){const c=TOM.c_seiva;const n=R(H*1.5),abre=sai(k*2.6),fim=clamp((k-.62)/.38);for(let j=0;j<n*abre;j++){const u=j/n;if(h(j+i*5)<fim*1.3-.2)continue;const X=x+lado*(12*Math.sin(u*3.6)-4*u),Y=y-H*u;dot(g,X+1,Y,'#141c12',2,1);dot(g,X,Y,c[tomDe(k,j%5?3:4)],u<.5?2:1,1);if(j%6===3)peca(g,'folha',c,R(X+(j%12<6?4:-3)),R(Y),Math.max(.1,k*.9),j%12<6?0:1);}if(k>.3)peca(g,'flor',TOM.c_gema,R(x+lado*(12*Math.sin(3.6)-4)),R(y-H),clamp((k-.3)/.7)*.96,0);}
  const GOLPE={
    fire:{
      corte(g,q,t,s,T,c){const L=s%2?1:-1;for(let i=0;i<11;i++){const u=i/10,k=(t-u*.16)/.66;if(k<0||k>=1)continue;const a=-2.7+u*2.9,x=q.x+L*Math.cos(a)*27*T,y=q.y+6+Math.sin(a)*17*T;chama(g,x,y,(9+7*h(i+s))*T*sai(k*4),4,k,t,i,c);}},
      ponta(g,q,t,s,T,c){const L=s%2?1:-1;for(let i=0;i<12;i++){const u=i/11,k=(t-u*.13)/.5;if(k<0||k>=1)continue;const x=q.x+L*(-12+46*u)*T,ab=(2+11*u)*T;peca(g,'brasa',c,R(x+Math.sin(t*16+i)*2),R(q.y+(h(i*3+s)-.5)*2*ab-6*k),k,i);chama(g,x,q.y+ab*.6+3,(6+10*(1-u))*T,4-2*u,k,t,i,c);}},
      peso(g,q,t,s,T,c){for(let i=0;i<7;i++){const a=i/7*TAU+s,k=(t-.05*i)/.74;if(k<0||k>=1)continue;const x=q.x+Math.cos(a)*25*T,y=q.pe+2+Math.sin(a)*10*T;chama(g,x,y,(20+13*h(i*3+s))*T*sai(k*3),6*T,k,t,i,c);}onda(g,q,t,c,38*T,s);},
    },
    water:{
      corte(g,q,t,s,T,c){const L=s%2?1:-1,k=t/.8;if(k>=1)return;const W=30*T;for(let i=-W;i<=W;i++){const u=i/W,frente=-1.2+k*2.9,d=u*L-frente,beira=clamp((1-Math.abs(u))*3.2),H=R(((25*(d>0?Math.exp(-d*d*16):Math.exp(-d*d*2.2))+3*Math.sin(u*13+t*16)*Math.exp(-d*d))*T)*beira*(1-clamp((k-.6)/.4)));if(d>-.12&&d<.06&&k<.75)for(let e=0;e<4;e++)dot(g,q.x+i+L*(e*2+1),q.pe+1-H+e*e*.7,c[e<2?5:4],2);if(H<2)continue;const y=q.pe+3-R(4*(1-u*u));dot(g,q.x+i,y-H,c[tomDe(k,5)],1,k<.6?3:2);for(let j=3;j<H;j+=1){if((j+i&3)===0&&j>H*.5)continue;dot(g,q.x+i,y-H+j,c[j<H*.35?3:j<H*.7?2:1]);}if((i+s)%5===0)peca(g,'bolha',c,R(q.x+i+L*4),R(y-H-6*k-3*h(i)),clamp(k*1.1),0);}},
      ponta(g,q,t,s,T,c){const L=s%2?1:-1;for(let j=-2;j<=2;j++){const k=(t-Math.abs(j)*.03)/.5;if(k<0||k>=1)continue;const n=R(60*T);fio(g,n,u=>[R(q.x+L*(-22+(62-Math.abs(j)*7)*u)*T),R(q.y+j*(1.5+4*u)*T+Math.sin(u*9+j*1.7-t*18)*2.6*u)],k,c,3-Math.abs(j));}for(let r=0;r<3;r++){const k=(t-.05-r*.08)/.5;if(k<0||k>=1)continue;const x=q.x+L*(6+r*12)*T,A=(5+9*sai(k))*T;for(let i=0;i<26;i++){if(h(i+r*9+s)<k-.2)continue;const a=i/26*TAU;dot(g,x+Math.cos(a)*A*.4,q.y+Math.sin(a)*A,c[tomDe(k,4)]);}}},
      peso(g,q,t,s,T,c){const k=t/.9;if(k<1)for(let i=0;i<13;i++){const a=(i+.5*h(i+s))/13*TAU+s,al=.45+.75*h(i*3+s),r=(8+15*sai(k*1.4))*T,H=R(29*T*al*Math.sin(Math.min(1,k*1.15)*Math.PI)),x=q.x+Math.cos(a)*r,y=q.pe+2+Math.sin(a)*r*.42;for(let j=0;j<H;j++){const u=j/H;if(k>.5&&h(i*3+j)<(k-.5)*1.8)continue;dot(g,x+Math.cos(a)*u*u*13-(u<.35?1:0),y-j*(1-.18*u)+Math.sin(a)*u*3,c[u>.8?tomDe(k,5):u>.45?tomDe(k,4):tomDe(k,3)],u<.35?4:u<.65?3:2,1);}if(H>4){const X=x+Math.cos(a)*(14+8*k),Y=y-H*.85+14*k*k;dot(g,X,Y,c[tomDe(k,5)],2);dot(g,X+Math.cos(a)*4,Y+4,c[tomDe(k,4)]);}}onda(g,q,t,c,42*T,s);onda(g,q,t,c,26*T,s+2,.15);},
    },
    wind:{
      corte(g,q,t,s,T,c){for(let i=0;i<4;i++){const k=(t-i*.075)/.42;if(k<0||k>=1)continue;const L=(i+s)%2?1:-1,d=(k-.4)*22*L*T;arco(g,q.x+d,q.y+(i-1.5)*5,(28-i*2)*T,(9+i*4)*T,L>0?-2.7:-.4,L>0?-.1:-3.1,k,c,i%3?2:3);}},
      ponta(g,q,t,s,T,c){const L=s%2?1:-1,k=t/.7;if(k>=1)return;for(let i=0;i<70;i++){const u=i/69;if(u>k*2.6||h(i*3+s)<(k-.45)*1.9)continue;const x=q.x+L*(-22+58*u)*T,A=(3+11*u)*T;for(const f of[0,Math.PI]){const a=u*15-t*20+f,z=Math.cos(a);dot(g,x,q.y+Math.sin(a)*A,c[Math.max(1,tomDe(k,z>0?5:3))],z>.3?2:1,1);}}},
      peso(g,q,t,s,T,c){const k=t/1;if(k>=1)return;const H=44*T*sai(k*3);for(let j=0;j<H;j+=2){const u=j/(44*T),r=(5+17*u)*T*(1+.12*Math.sin(t*9+j*.3)),cx=q.x+Math.sin(t*7+u*4)*3*u,n=R(r*2.4);for(let i=0;i<n;i++){const a=i/n*TAU+t*13+j*.45,f=.5+.5*Math.sin(a*2+j*.2);if(f<.42+k*.5)continue;dot(g,cx+Math.cos(a)*r,q.pe+2-j+Math.sin(a)*r*.3,c[Math.max(1,tomDe(k,Math.sin(a)>0?4:2)+(f>.92?1:0))]);}}for(let i=0;i<7;i++){const v=(t-i*.05)/.9;if(v<0||v>=1)continue;const a=i*2.4+t*9,r=(8+20*v)*T;peca(g,i%2?'folha':'pena',c,R(q.x+Math.cos(a)*r),R(q.pe-4-46*T*v+Math.sin(a)*r*.3),v,i);}},
    },
    earth:{
      corte(g,q,t,s,T,c){for(let i=0;i<5;i++){const k=(t-i*.06)/.95;if(k<0||k>=1)continue;const L=i%2?1:-1;cipo(g,q.x+(i-2)*10*T,q.pe+3-Math.abs(i-2),L,(20+13*h(i*3+s))*T,k,i+s,c);}},
      ponta(g,q,t,s,T,c){const L=s%2?1:-1;for(let i=0;i<6;i++){const k=(t-i*.055)/.72;if(k<0||k>=1)continue;estaca(g,q.x+L*(-20+11*i)*T,q.pe+3+(i%2)*2,(11+4.2*i)*T,(3+.5*i)*T,k,L*.25,c);}},
      peso(g,q,t,s,T,c){trinca(g,q,t,s);for(let i=0;i<8;i++){const a=i/8*TAU+.3,k=(t-h(i+s)*.08)/.85;if(k<0||k>=1||Math.sin(a)>.8)continue;estaca(g,q.x+Math.cos(a)*24*T,q.pe+2+Math.sin(a)*9*T,(17+12*h(i*5+s))*T,4.5*T,k,Math.cos(a)*.3,c);}for(let i=0;i<6;i++){const v=(t-.08)/.95;if(v<0||v>=1)continue;const a=i/6*TAU+t*1.6,H=26*Math.sin(Math.min(1,v*1.25)*Math.PI*.8)*T;peca(g,'pedra',c,R(q.x+Math.cos(a)*30*T),R(q.pe-H-6+Math.sin(a)*9),v,i);}},
    },
  };
  // Versões miúdas dos golpes leves: espiral que sobe, estalo que abre e o desenho da arma em tamanho menor.
  function miudo(g,q,t,f,c,p){const s=f.seed,m=Math.floor(Math.abs(s))%3;
    if(m===0)GOLPE[f.el][jeito(f.arma)](g,q,t,s,.58,c);
    else if(m===1)for(let i=0;i<9;i++){const k=(t-i*.045)/.6;if(k<0||k>=1)continue;const a=i*.75+t*7+s,r=15-6*k;p(g,R(q.x+Math.cos(a)*r),R(q.pe-2-i*3.4-10*k+Math.sin(a)*r*.35),t,i,k,-Math.sin(a),-1);}
    else{const k=t/.5;if(k<1)for(let i=0;i<10;i++){const a=i/10*TAU+s,r0=6+20*sai(k),L=R(7*(1-k));for(let j=0;j<L;j++)dot(g,q.x+Math.cos(a)*(r0+j),q.y+Math.sin(a)*(r0+j)*.7,c[tomDe(k,j<2?3:5)],i%2?1:2,1);}roda(g,q,t,s+7,p,{n:4,r:20,gira:.3,sobe:18,balanca:3,vida:.8});}}
  // Cor do elemento sobre a cor da arma: a borda vira elemento, o fio continua claro.
  function bateElo(g,q,t,f){
    const p=doElo[f.el],c=ELO[f.el];if(!p)return;
    if(f.elo<1){sparks(g,q.x,q.y,t,{n:5,c:['#1c1a24','#3c3848','#5c566c','#8a849a','#b4aec0','#d8d4e0'],v:46,seed:f.seed+3,up:8,grav:90,life:.38});return;}
    const forte=f.elo>1;if(f.kind==='arma'){if(f.heavy)GOLPE[f.el][jeito(f.arma)](g,q,t,f.seed,forte?1.18:1,c);else miudo(g,q,t,f,c,p);if(f.heavy&&t<.45)root.AuroraLumen?.glow(g,q.x,q.y,forte?64:48,c[3],.34*(1-t/.45));}
    roda(g,q,t,f.seed+11,p,{n:forte?f.heavy?10:7:3,r:forte?f.heavy?36:28:17,gira:f.el==='wind'?.5:.12,sobe:f.el==='earth'?16:26,peso:{fire:-14,water:60,wind:-4,earth:55}[f.el],balanca:f.el==='wind'?5:2,vida:1.05});
    if(forte){onda(g,q,t,c,f.heavy?34:24,f.seed+5);if(t<.3)root.AuroraLumen?.glow(g,q.x,q.y,f.heavy?52:38,c[3],.42*(1-t/.3));}
  }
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
  function guarda(g,w,o){const H=w.hero,n=H.guarda||0;if(!n||H.state==='dead'||!root.AuroraTuning?.weapons[w.bag?.equipment?.weapon]?.guarda)return;const p=M.project(H.x,H.y,M.elevation(H.x,H.y)),x=o.x+p.x,y=o.y+p.y-(H.lift||0)-18,t=w.time||0,novo=clamp((t-(H.guardaAt||0))/.4),c=TOM.bordaoMudo;
    Fx.volta(g,H,x,o.y+p.y,(g,frente)=>{for(let i=0;i<n;i++){const a=t*2.1+i/n*TAU,s=Math.sin(a);if((s>=0)!==frente)continue;const r=i===n-1?15+16*(1-novo):15,X=x+Math.cos(a)*r,Y=y+s*r*.4+Math.sin(t*3+i)*1.5;peca(g,'sino',c,R(X),R(Y),.2,0);for(let j=1;j<6;j++)dot(g,x+Math.cos(a-j*.16)*r,y+Math.sin(a-j*.16)*r*.4+2,c[j<3?3:2],1);}});}
  // Pavios acesos (Vara do Acendedor): chaminhas que giram sobre o alvo; no terceiro acerto, tudo pega de uma vez.
  // Tesoura: duas lâminas de luz se fecham em cruz no alvo, e uma linha partida cai para os lados.
  function arremates(g,w,o){const c=TOM.tesouraNomes;for(const f of w.fx){if(f.kind!=='arremate'||f.t>.8)continue;const p=M.project(f.x,f.y,M.elevation(f.x,f.y)),x=o.x+p.x,y=o.y+p.y-20,k=clamp(f.t/.12),som=1-clamp((f.t-.16)/.3);
    if(som>0)for(const s of[-1,1]){const a=-Math.PI/2+s*(1.15*(1-k*k)+.62),ca=Math.cos(a),sa=Math.sin(a);for(let i=-34;i<=40;i++){const u=Math.abs(i-3)/38,L=Math.max(1,R((1-u)**.7*9*som));if(h(i+f.seed)>som*1.5)continue;dot(g,x+ca*i-L/2-1,y+sa*i,c[1],L+2,1);dot(g,x+ca*i-L/2,y+sa*i,c[u<.5?5:4],L,1);}}
    if(f.t>.1){const v=f.t-.1;for(const s of[-1,1])for(let i=0;i<22;i++){const u=i/22;if(h(i*3+s)<v*1.2)continue;dot(g,x+s*(4+i*1.1+v*34),y+Math.sin(u*6+v*12)*4*u+v*v*70+i*v*.9,c[u<.2?5:3],2,1);}root.AuroraLumen?.glow(g,x,y,34,'#c8b8dc',.6-v);}}}
  function pavios(g,w,o){const c=TOM.varaVigilia,t=w.time||0;
    for(const e of w.enemies){if(!e.pavio||e.dying>=0||e.hide)continue;const alto=Math.min(74,(e.battle&&w.battle?.foes.find(f=>f.e===e)?.def.height*.72)||30)+(e.lift||0),p=M.project(e.x,e.y,M.elevation(e.x,e.y)),x=o.x+p.x,y=o.y+p.y;
      Fx.volta(g,e,x,y,(g,frente)=>{for(let i=0;i<e.pavio;i++){const a=t*2.2+i*Math.PI,s=Math.sin(a);if((s>=0)!==frente)continue;const X=x+Math.cos(a)*15,Y=y-alto+s*5,novo=i===e.pavio-1?clamp((t-(e.pavioAt||0))/.25):1;chama(g,X,Y,11*novo,4,.1,t,i,c);root.AuroraLumen?.glow(g,X,Y-4,13,'#ffb84c',.4*novo);}});}
    for(const f of w.fx)if(f.kind==='pavioEstoura'&&f.t<.95){const p=M.project(f.x,f.y,M.elevation(f.x,f.y)),q={x:o.x+p.x,y:o.y+p.y-18,pe:o.y+p.y};if(f.t<.12)estrela(g,q.x,q.y,f.t,c,2);for(let i=0;i<12;i++){const k=(f.t-.03*h(i))/.8;if(k<0||k>=1)continue;const a=i/12*TAU+f.seed,r=(8+26*sai(k*1.4))*(.7+.5*h(i+f.seed));chama(g,q.x+Math.cos(a)*r,q.pe+Math.sin(a)*r*.45,(18+16*h(i*3))*sai(k*4),6,k,f.t,i,c);}onda(g,q,f.t,c,46,f.seed);roda(g,q,f.t,f.seed,uma('varaVigilia',['fogofatuo','brasa'],8),{n:12,r:38,gira:.35,sobe:44,peso:-16,balanca:4,vida:.9});root.AuroraLumen?.glow(g,q.x,q.y,74,'#ffb84c',.6*Math.max(0,1-f.t*2));}
  }
  function draw(g,w,o,reduced){
    pavios(g,w,o);arremates(g,w,o);const H=w.hero;if(H.crosta&&H.state!=='dead'){const p=M.project(H.x,H.y,M.elevation(H.x,H.y));crosta(g,w,o,{x:p.x,y:p.y-(H.lift||0)},0,0,clamp(((w.time||0)-H.crosta.at)/.35)||1);}
    for(const f of w.fx)if(f.kind==='crostaParte'&&f.t<.6){const p=M.project(f.x,f.y,M.elevation(f.x,f.y));crosta(g,w,o,p,f.t/.6,f.seed,1);sparks(g,o.x+p.x,o.y+p.y-16,f.t,{n:18,c:TOM.chifreGeada,v:95,seed:f.seed,up:36,grav:120,life:.6});}
    guarda(g,w,o);for(const f of w.fx)if(f.kind==='somSolta'&&f.t<.9){const p=M.project(f.x,f.y,M.elevation(f.x,f.y)),q={x:o.x+p.x,y:o.y+p.y-16,pe:o.y+p.y};for(let j=0;j<4;j++)onda(g,q,f.t,TOM.bordaoMudo,82,f.seed+j,j*.07);ressoa(g,q,f.t,TOM.bordaoMudo,46,f.seed,4);root.AuroraLumen?.glow(g,q.x,q.y,80,'#ffe2a0',.5*Math.max(0,1-f.t*2));sparks(g,q.x,q.y,f.t,{n:26,c:TOM.bordaoMudo,v:150,seed:f.seed,up:50,grav:90,life:.8});}
    for(const f of w.fx)if(f.kind==='fioLiga'&&f.t<.75){const a=M.project(f.x,f.y,M.elevation(f.x,f.y)),b=M.project(f.tx,f.ty,M.elevation(f.tx,f.ty)),k=clamp(f.t/.16),A=root.AuroraAranha,p={x:o.x+a.x,y:o.y+a.y-20},q={x:o.x+b.x,y:o.y+b.y-20};A?.fio(g,p,q,{k,t:w.time||0,seed:f.seed,grosso:2,cede:f.t>.2?8*(f.t-.2):0,treme:f.t<.35?2:0,apaga:clamp((f.t-.35)/.4)});if(k<1)A?.lasca(g,p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k,6,Math.atan2(q.y-p.y,q.x-p.x));}
    for(const f of w.fx){
      if(f.kind==='eloForte'&&f.t<1.2){const z=M.elevation(f.x,f.y),pe=M.project(f.x,f.y,z);bateElo(g,{x:R(o.x+pe.x),y:R(o.y+pe.y-f.z),pe:R(o.y+pe.y)},f.t,{...f,elo:2,heavy:true});continue;}
      const E=f.kind==='arma'||f.kind==='armaCorte'?estilo(f.arma):null;
      if(!E&&!(f.el&&(f.kind==='arma'||f.kind==='armaCorte')))continue;
      if(f.kind==='armaCorte'){if(reduced)continue;const p=M.project(f.x,f.y,M.elevation(f.x,f.y));
        // O que sai da lâmina atrás da Aurora passa por trás dela.
        Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>{if(E)corte(g,f,o,{...E,solta:(...a)=>{if(a[8]===frente)E.solta(...a);}});if(doElo[f.el])corte(g,{...f,seed:f.seed+31},o,{...SOLTA[f.el],solta:(...a)=>{if(a[8]===frente)doElo[f.el](...a);}});});continue;}
      const z=M.elevation(f.x,f.y),pe=M.project(f.x,f.y,z),q={x:R(o.x+pe.x+(f.dx||0)),y:R(o.y+pe.y-f.z),pe:R(o.y+pe.y)};
      const pinta=g=>{
      if(E){if(f.t<.24)root.AuroraLumen?.glow(g,q.x,q.y,f.heavy?34:24,E.luz,.3*(1-f.t/.24));
      estrela(g,q.x,q.y,f.t,TOM[f.arma],f.heavy||f.crit?1:.62);
      if(!reduced||f.t<.2)E.bate(g,q,f.t,f);}
      if(f.el&&!f.volta&&(!reduced||f.t<.2))bateElo(g,q,f.t,f);};
      // Monstro atrás da Aurora: o estouro também passa por trás dela.
      if(f.x+f.y<w.hero.x+w.hero.y-4){const p=M.project(w.hero.x,w.hero.y,M.elevation(w.hero.x,w.hero.y));Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>{if(!frente)pinta(g);});}else pinta(g);
    }
  }
  /* O rastro pintado (aurora-fx.png) usa cinco cores; cada arma troca as cinco pela própria rampa, uma vez só. */
  const RASTRO=['9a5a16','e8a030','ffd870','fff6d0','ffffff'],folhas=new Map();
  function trail(id,img,el){
    // A arma guarda a cor dela; o elemento do companheiro tinge só a borda de fora do rastro.
    estilo(id);const c0=TOM[id],e=ELO[el];if(!img||!c0&&!e)return null;id+='|'+(el||'');if(folhas.has(id))return folhas.get(id);
    const c=e?c0?[e[0],e[1],e[2],c0[3],c0[4],c0[5]]:e:c0;
    const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
    const d=g.getImageData(0,0,k.width,k.height),mapa=new Map(RASTRO.map((x,i)=>[parseInt(x,16),parseInt(c[i+1].slice(1),16)]));
    for(let i=0;i<d.data.length;i+=4){if(!d.data[i+3])continue;const v=mapa.get(d.data[i]<<16|d.data[i+1]<<8|d.data[i+2]);if(v===undefined)continue;d.data[i]=v>>16;d.data[i+1]=v>>8&255;d.data[i+2]=v&255;}
    g.putImageData(d,0,0);folhas.set(id,k);return k;
  }
  root.AuroraWeaponFx={GOLPE,jeito,draw,trail,TOM,ESTILO,estilo,FORMA,METAL,MIOLO,load:carrega};
})(window);

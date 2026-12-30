/* O cume da Montanha do Silêncio (Capítulo IV): dados e geometria das salas 21 a 25. As regras estão em peak-rules.js, a Guardiã em
 * peak-boss.js e o desenho em peak-art.js.
 *
 *            Coração da Geleira
 *                   │
 *            Galeria dos Rostos ── Sala do Rastro
 *                                       │
 *            Crista das Cordas ── Mirante das Estrelas
 *                   │
 *              (campanário)
 *
 *  - crista: uma corda de comprimento contado. Ela se enrola nas estacas por onde a Aurora passa, e tem de abraçar todas antes de chegar à argola;
 *  - mirante: o gelo reflete uma constelação ao contrário. As pedras do chão se ligam como as estrelas do céu;
 *  - rastro: dois cristais guardam os passos da Aurora, e a neve os repete;
 *  - rostos: estátuas que só andam quando ela não está olhando. Cada nicho quer uma, e sobra uma;
 *  - geleira: a Guardiã. */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LUAR=[84,112,178],VERDE=[58,150,128],ROXO=[104,78,170];
  const luz=(x,y,r,c=LUAR,z=20)=>({x,y,z,radius:r,color:c,soft:true}),comum={roam:true,fixed:true,wallTop:126,theme:'peak',doors:[]};
  const laje=(tranca,x,y)=>['hallLajeGelo',x,y,{tranca,r:0,footprint:tranca==='n'||tranca==='s'?{w:60,d:16}:{w:16,d:60},height:50}];
  const agulha=(x,y,v=0)=>['hallAgulha',x,y,{v,r:[14,10,7][v],height:[90,52,26][v]}],marco=(x,y)=>['hallMarco',x,y,{r:7,height:44}];

  /* ---------- Crista das Cordas ---------- */
  // A corda sai do rolo, abraça as estacas e termina na argola. Só uma ordem cabe no comprimento (tests/peak.test.cjs confere).
  const CORDA={rolo:[110,440],argola:[588,232],estacas:[[118,212],[154,314],[554,384],[438,310],[216,196],[326,428]],L:0,perto:30};
  const reta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function ordens(){const E=CORDA.estacas,O=[],vai=(v,r,l)=>{if(!r.length){O.push([l+reta(v.length?E[v[v.length-1]]:CORDA.rolo,CORDA.argola),v]);return;}for(const i of r)vai([...v,i],r.filter(j=>j!==i),l+reta(v.length?E[v[v.length-1]]:CORDA.rolo,E[i]));};vai([],E.map((_,i)=>i),0);return O.sort((a,b)=>a[0]-b[0]);}
  { const O=ordens();CORDA.L=Math.round(O[0][0]+Math.min(20,(O[1][0]-O[0][0])*.6)); }
  // Corda esticada: piv é a lista de estacas abraçadas [n, lado]. A ponta anda de A para B; a corda pega a estaca que varrer e solta a que desdobrar.
  const vz=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  function enrola(piv,A,B){
    const E=CORDA.estacas,ult=()=>piv.length?E[piv[piv.length-1][0]]:CORDA.rolo;
    for(let volta=0;volta<8;volta++){
      while(piv.length){const [n,s]=piv[piv.length-1],P=piv.length>1?E[piv[piv.length-2][0]]:CORDA.rolo;if(vz(P,E[n],B)*s<0)piv.pop();else break;}
      const P=ult(),g=Math.sign(vz(P,A,B)),preso=piv.length?piv[piv.length-1][0]:-1;if(!g)return piv;let m=null;
      E.forEach((q,n)=>{if(n===preso)return;const a=vz(P,A,q)*g,b=vz(P,q,B)*g,c=vz(A,B,q)*g;if(a<=0||b<0||c<0)return;const k=Math.atan2(a,(A[0]-P[0])*(q[0]-P[0])+(A[1]-P[1])*(q[1]-P[1]));if(!m||k<m.k)m={n,k};});
      if(!m)return piv;const q=E[m.n],d=vz(P,q,B)-vz(P,q,A),u=d?-vz(P,q,A)/d:1;A=[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u];piv.push([m.n,g]);
    }
    return piv;
  }
  const gasta=(piv,B)=>{let l=0,p=CORDA.rolo;for(const [n]of piv){l+=reta(p,CORDA.estacas[n]);p=CORDA.estacas[n];}return l+reta(p,B);};
  const FENDA=[[210,316],[300,270],[376,226],[470,196]];
  const crista={...comum,gx:3,gy:-11,title:'Crista das Cordas',subtitle:'Quem sobe junto desce junto',ambient:'#55648e',
    bounds:{x0:40,y0:72,x1:640,y1:500},doorAt:{s:60+60,e:180},
    neve:{lugar:'crista',corda:true,fendas:[{L:FENDA,larg:30}],caminho:[[[120,500],[150,330],[260,170],[420,130],[640,180]]]},
    props:[laje('e',628,180),['hallRolo',...CORDA.rolo,{r:9,height:20}],['hallArgola',...CORDA.argola,{r:7,height:34}],...CORDA.estacas.map(([x,y],n)=>['hallEstacaGelo',x,y,{n,r:5,height:46}]),
      ['pedestal',84,150,{record:'rope'}],['chest',590,470,{lootTable:'mountainChest'}],agulha(66,96),agulha(200,92,1),agulha(400,90,1),agulha(560,96),agulha(616,330,1),agulha(410,480,2),agulha(230,482,2),agulha(60,330,2),marco(470,106),marco(66,470)],
    lights:[luz(300,330,230),luz(420,130,150,VERDE,40),luz(110,440,90,FOGO)],
    spawns:[['flamula',510,250,{wake:170,group:'crista'}],['estrela',560,360,{wake:150,group:'crista'}],['flamula',220,170,{wake:140,group:'alto'}]]};

  /* ---------- Mirante das Estrelas ---------- */
  // O espelho mostra as pedras viradas da direita para a esquerda, como todo reflexo. FIGURAS: os traços de cada constelação.
  const CEU={espelho:[330,282,78],k:.235,pedras:[[112,170],[232,112],[424,116],[556,196],[546,392],[336,446],[124,388]],
    figuras:[[[6,1],[1,4],[4,2]],[[0,5],[5,3],[3,1],[1,6]],[[2,6],[6,3],[3,0],[0,4],[4,1]]]};
  const reflexo=n=>{const [x,y]=CEU.pedras[n],[a,b]=CEU.espelho;return[a-(x-a)*CEU.k,b+(y-b)*CEU.k];};
  const mirante={...comum,gx:4,gy:-11,title:'Mirante das Estrelas',subtitle:'O gelo olha para cima e vê ao contrário',ambient:'#4c5a8a',
    bounds:{x0:40,y0:72,x1:640,y1:500},doorAt:{w:282,n:330},
    neve:{lugar:'mirante',ceu:true,caminho:[[[40,282],[230,282]],[[330,72],[330,190]]]},
    props:[laje('n',330,84),...CEU.pedras.map(([x,y],n)=>['hallEstrela',x,y,{n,r:9,height:46}]),['pedestal',600,460,{record:'stars'}],['chest',84,100,{lootTable:'mountainChest'}],
      agulha(600,96),agulha(66,470,1),agulha(610,300,1),agulha(230,480,2),agulha(440,476,2),agulha(520,96,2)],
    lights:[luz(330,282,190,[70,110,190],6),luz(330,110,140,VERDE,60),luz(120,390,110,ROXO,40),luz(550,390,110,ROXO,40)],
    spawns:[['nevoa',480,300,{wake:170,group:'sul'}],['estrela',230,390,{wake:160,group:'sul'}],['nevoa',440,190,{wake:150,group:'norte'}]]};

  /* ---------- Sala do Rastro ---------- */
  // Um cristal grava até GRAVA segundos dos passos da Aurora; o rastro os repete e, no fim, espera ESPERA parado antes de recomeçar.
  const RASTRO={cristais:[[250,506],[540,470]],lajes:[[420,520],[116,318],[566,318]],raio:17,grava:8,espera:6,passo:1/20};
  const GOMO=30,muro=(x0,y0,x1)=>Array.from({length:Math.round((x1-x0)/GOMO)},(_,i)=>['hallMuroGelo',x0+(i+.5)*GOMO,y0,{r:0,footprint:{w:GOMO,d:16},height:36,v:(i*3+y0)%4}]);
  const comporta=(n,x,y)=>['hallComporta',x,y,{n,r:0,footprint:{w:60,d:14},height:46}];
  const rastro={...comum,gx:4,gy:-12,title:'Sala do Rastro',subtitle:'A neve conta quem passou',ambient:'#566490',
    bounds:{x0:40,y0:72,x1:640,y1:580},doorAt:{s:140,w:150},
    neve:{lugar:'rastro',rastro:true,caminho:[[[140,580],[250,500],[310,410],[310,330],[340,240],[340,150],[40,150]]]},
    props:[...muro(40,410,280),comporta(0,310,410),...muro(340,410,640),...muro(40,240,310),comporta(1,340,240),...muro(370,240,640),
      ...RASTRO.cristais.map(([x,y],n)=>['hallCristalRastro',x,y,{n,r:9,height:44}]),['pedestal',600,540,{record:'trail'}],['chest',590,110,{lootTable:'mountainChest'}],
      agulha(66,440,1),agulha(66,96),agulha(612,440,2),agulha(450,96,1),agulha(210,96,1),agulha(300,282,2),agulha(456,372,2),marco(230,120)],
    lights:[luz(330,500,210),luz(330,320,240,ROXO),luz(300,140,200,VERDE,40)],
    spawns:[['flamula',480,160,{wake:130,group:'saida'}],['nevoa',170,140,{wake:130,group:'saida'}],['estrela',330,120,{wake:130,group:'saida'}]]};

  /* ---------- Galeria dos Rostos ---------- */
  // Quatro estátuas e três nichos. visto: metade do ângulo em que ela enxerga (graus); v: passo da estátua.
  const ROSTOS={nichos:[[180,196],[500,196],[340,400]],casa:[[96,440],[584,450],[92,118],[340,250]],raio:17,visto:78,v:80,longe:330,toca:21};
  const rostos={...comum,gx:3,gy:-12,title:'Galeria dos Rostos',subtitle:'Não vire as costas para quem você ama',calm:true,ambient:'#4e5c88',
    bounds:{x0:40,y0:72,x1:640,y1:520},doorAt:{e:316,n:340},
    neve:{lugar:'rostos',rostos:true,caminho:[[[640,316],[470,316],[340,300],[340,72]]]},
    props:[laje('n',340,84),...ROSTOS.casa.map(([x,y],n)=>['hallSemRosto',x,y,{n,r:9,height:58}]),['pedestal',604,120,{record:'faces'}],['chest',400,480,{lootTable:'mountainChest'}],
      agulha(66,300),agulha(240,300,1),agulha(440,300,1),agulha(260,96,1),agulha(430,96,1),agulha(230,490,2),agulha(520,96,2),agulha(616,220,1)],
    lights:[luz(340,320,200),...ROSTOS.nichos.map(([x,y])=>luz(x,y,100,ROXO,10)),luz(340,100,130,VERDE,50)],spawns:[]};

  /* ---------- Coração da Geleira ---------- */
  const ARENA={centro:[350,270],braseiros:[[140,140],[560,140],[140,450],[560,450]],portal:[350,330]};
  const geleira={...comum,gx:3,gy:-13,title:'Coração da Geleira',subtitle:'Ela guarda o que ele não soube guardar',boss:true,ambient:'#4a5884',
    bounds:{x0:40,y0:60,x1:660,y1:560},doorAt:{s:350},
    neve:{lugar:'geleira',arena:true,caminho:[[[350,560],[350,420]]]},
    props:[...ARENA.braseiros.map(([x,y],n)=>['hallBraseiro',x,y,{fogo:'g'+n,lit:true,r:8,height:30}]),['pedestal',600,530,{record:'heart'}],
      agulha(70,90),agulha(250,84,1),agulha(450,84,1),agulha(630,90),agulha(70,300,1),agulha(630,300,1),agulha(76,530,1),agulha(230,540,2),agulha(480,540,2)],
    lights:[luz(350,270,260,[76,120,196],8),luz(350,90,170,VERDE,60),luz(90,300,110,ROXO,40),luz(620,300,110,ROXO,40)],
    spawns:[['guardia',350,190,{boss:true}]]};

  const rec=(id,title,place,text)=>({id:'mountain-'+id,title,place,text});
  const records={
    rope:rec('rope','Nó de cordada','Crista das Cordas','Éramos seis na mesma corda. Quando um parava, todos esperavam. Orven subia na frente e contava os puxões: um, estou aqui. Dois, também estou aqui.'),
    stars:rec('stars','Mapa do céu, desenhado por uma criança','Mirante das Estrelas','“Papai disse que são ao contrário porque o lago está deitado. Eu disse que quem está ao contrário somos nós.” Embaixo, com outra letra: “Guardar este.”'),
    trail:rec('trail','Régua de neve','Sala do Rastro','Todo dia eu refaço os passos dela, do quarto até a janela. São onze. No inverno passado eram doze. Ou fui eu que cresci, ou estou começando a esquecer.'),
    faces:rec('faces','Encomenda ao escultor','Galeria dos Rostos','“Faça todos os que eu amei.” O escultor perguntou como eram os rostos. Orven abriu a boca e não respondeu. O escultor entregou as estátuas assim.'),
    heart:rec('heart','Primeira ordem da Guardiã','Coração da Geleira','“Não deixe derreter nada.” Ela perguntou se podia ao menos olhar. Ele disse que sim. Ela olha todos os dias, por ele, que não consegue.')};
  const SALAS={crista,mirante,rastro,rostos,geleira},LIGA=[['campanario','crista'],['crista','mirante'],['mirante','rastro'],['rastro','rostos'],['rostos','geleira']];

  /* ---------- Geometria ---------- */
  const dist=(L,x,y)=>{let m=1e9;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1)));m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  const vazio=(room,x,y,r)=>(room.neve.fendas||[]).some(f=>dist(f.L,x,y)<f.larg/2+r-3);
  const noEspelho=(N,x,y,p=0)=>!!N.ceu&&Math.hypot(x-CEU.espelho[0],y-CEU.espelho[1])<CEU.espelho[2]+p;
  const gelo=(room,x,y)=>noEspelho(room.neve,x,y),surface=(room,x,y)=>gelo(room,x,y)?'ice':'snow';
  const api={SALAS,LIGA,records,CORDA,ordens,reta,enrola,gasta,FENDA,CEU,reflexo,RASTRO,GOMO,ROSTOS,ARENA,dist,vazio,noEspelho,gelo,surface};
  root.AuroraPeakRooms=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

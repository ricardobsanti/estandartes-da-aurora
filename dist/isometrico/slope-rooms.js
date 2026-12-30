/* A encosta da Montanha do Silêncio (Capítulo IV): as salas em volta da Vila Soterrada. Aqui ficam só os dados e a geometria; as regras
 * estão em chapter-mountain.js e o desenho em slope-art.js.
 *
 *   Portão da Mina ── Vila Soterrada ── Pinhal dos Lampiões
 *                                            │
 *                     Escadaria do Vento ── Lago dos Passos
 *                            │
 *                     Sopé do Silêncio
 *
 * Cada sala tem um enigma com regra própria: a chama que faz o riacho correr (sope), a chama levada entre as rajadas (escada), blocos que
 * só param quando batem em algo (lago), lampiões presos à mesma corda (pinhal) e duas rodas que a água move e o gelo prende (rodas). */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LUAR=[120,156,214],GELO=[92,150,206];
  const pinheiro=(x,y,v)=>['hallPinheiro',x,y,{v,r:v===2?8:12,height:[150,120,86][v]}],rocha=(x,y,v,e={})=>['hallRocha',x,y,{v,r:[19,12,7][v],height:[34,20,12][v],...e}];
  const poste=(x,y)=>['hallPoste',x,y,{r:5,height:60}],lembranca=(x,y,v)=>['hallLembranca',x,y,{v,r:0,footprint:{w:44,d:36},height:[70,52,40][v]}];
  const braseiro=(fogo,x,y,lit)=>['hallBraseiro',x,y,{fogo,lit,r:8,height:30}],solto=(kind,x,y,v,e={})=>[kind,x,y,{v,r:0,blockers:[],height:0,...e}];
  const cortina=(tranca,x,y,e)=>['hallCortina',x,y,{tranca,r:0,footprint:{w:tranca==='n'?60:16,d:tranca==='n'?16:60},height:50,...e}];
  const casulo=(x,y)=>['hallCasulo',x,y,{r:0,footprint:{w:44,d:34},height:34}],luz=(x,y)=>({x:x+8,y,z:52,radius:120,color:FOGO}),lua=(x,y,r)=>({x,y,z:8,radius:r,color:LUAR,soft:true}),frio=(x,y,r)=>({x,y,z:18,radius:r,color:GELO,soft:true});
  // Lago: grade de 40 em que os blocos correm. A solução mais curta tem dez empurrões (tests/mountain.test.cjs confere).
  const L={x:160,y:132,c:40,w:8,h:7},casa=([i,j])=>[L.x+L.c*(i+.5),L.y+L.c*(j+.5)];
  const PEDRAS=[[2,3],[0,4],[4,6],[5,3],[6,4]],BLOCOS=[[3,3],[3,4],[6,1]],SELOS=[[1,2],[4,5]];
  const LAMPIOES=[[150,150],[286,176],[430,130],[566,214],[424,330],[236,386]],CORDAS=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,4]];
  const comum={roam:true,fixed:true,wallTop:126,theme:'slope',doors:[]};
  const ROOMS={
    sope:{...comum,gx:0,gy:0,title:'Sopé do Silêncio',subtitle:'Daqui para cima, ninguém chama ninguém',calm:true,ambient:'#8496b6',
      bounds:{x0:40,y0:72,x1:560,y1:400},doorAt:{n:430},
      neve:{lugar:'sope',trilhas:[[[268,300],[300,220],[380,160],[430,72]],[[300,220],[140,150]]],
        rios:[{id:'riacho',fogo:'marco',L:[[560,250],[440,226],[330,196],[210,214],[120,196],[40,206]],larg:26}]},
      props:[braseiro('marco',206,262,true),braseiro('porta',372,112,false),braseiro('bau',96,140,false),cortina('n',430,86,{fogo:'porta'}),casulo(150,106),
        ['pedestal',120,330,{record:'foot'}],lembranca(500,330,0),poste(330,300),poste(476,120),
        pinheiro(66,376,0),pinheiro(64,310,1),pinheiro(66,262,2),pinheiro(536,110,2),pinheiro(420,384,0),pinheiro(230,96,1),pinheiro(296,100,2),pinheiro(196,384,2),
        rocha(456,196,1),rocha(150,290,2),rocha(260,150,2),rocha(388,340,1),solto('hallCerca',440,300,0),['hallTreno',330,362,{r:0,footprint:{w:52,d:24},height:20}]],
      lights:[lua(268,290,170),luz(330,300),luz(476,120),frio(500,330,110)],spawns:[]},
    escada:{...comum,gx:0,gy:-1,title:'Escadaria do Vento',subtitle:'O vento desce contando os degraus',ambient:'#8a94b4',
      bounds:{x0:40,y0:72,x1:420,y1:760},doorAt:{s:230,e:150},
      neve:{lugar:'escada',degraus:{x0:142,x1:318,y0:196,y1:690,passo:26},trilhas:[[[230,760],[230,170],[420,150]]],vento:{dir:[0,1],calma:2.9,aviso:.95,sopro:1.7,forca:150}},
      props:[braseiro('base',318,700,true),braseiro('meio',88,392,false),braseiro('topo',356,196,false),braseiro('bau',76,212,false),cortina('e',408,150,{fogo:'topo'}),casulo(82,130),
        rocha(186,560,0,{abrigo:true}),rocha(290,452,0,{abrigo:true}),rocha(140,336,0,{abrigo:true}),rocha(262,260,0,{abrigo:true}),
        ['pedestal',86,700,{record:'stairs'}],['hallBiruta',344,560,{r:4,height:70}],['hallBiruta',116,470,{r:4,height:70}],['hallBiruta',330,330,{r:4,height:70}],
        lembranca(82,600,1),pinheiro(388,640,0),pinheiro(70,510,1),pinheiro(392,430,1),pinheiro(386,300,2),pinheiro(64,290,2),pinheiro(232,98,1),pinheiro(320,104,2),
        rocha(376,520,1),rocha(108,660,2),rocha(360,384,2),rocha(166,120,1),poste(372,716),poste(292,132)],
      lights:[lua(230,560,180),lua(230,300,180),luz(372,716),luz(292,132),frio(82,600,100)],
      spawns:[['lebre',300,560,{wake:130,group:'baixo'}],['lebre',150,470,{wake:130,group:'baixo'}],['apagavelas',240,370,{wake:150,group:'meio'}],['lebre',340,250,{wake:130,group:'alto'}],['boneco',180,170,{wake:120,group:'alto'}]]},
    lago:{...comum,gx:1,gy:-1,title:'Lago dos Passos',subtitle:'O que anda aqui não sabe parar',ambient:'#7f98b8',
      bounds:{x0:40,y0:72,x1:600,y1:500},doorAt:{w:270,n:520},
      neve:{lugar:'lago',lago:L,pedras:PEDRAS,blocos:BLOCOS,selos:SELOS,trilhas:[[[40,270],[130,270]],[[520,72],[530,200],[526,440],[300,452]]]},
      props:[...PEDRAS.map(q=>rocha(...casa(q),1,{r:0,footprint:{w:36,d:36}})),...BLOCOS.map((q,n)=>['hallBloco',...casa(q),{n,casa:q,r:0,footprint:{w:34,d:34},height:34}]),
        ['hallGrade',520,84,{tranca:'n',r:0,footprint:{w:60,d:14},height:50}],['hallAlavanca',96,420,{r:7,height:24}],
        ['pedestal',100,150,{record:'lake'}],lembranca(552,300,2),['chest',300,470,{lootTable:'mountainChest'}],
        pinheiro(70,96,1),pinheiro(230,98,2),pinheiro(390,96,1),pinheiro(566,150,2),pinheiro(584,482,2),pinheiro(66,480,1),pinheiro(66,340,2),rocha(548,396,2),rocha(180,470,1),poste(130,232),poste(476,104)],
      lights:[lua(320,270,230),luz(130,232),luz(476,104),frio(552,300,100)],
      spawns:[['boneco',540,250,{wake:170,group:'margem'}],['lebre',420,446,{wake:150,group:'margem'}],['lebre',540,430,{wake:150,group:'margem'}]]},
    pinhal:{...comum,gx:1,gy:-2,title:'Pinhal dos Lampiões',subtitle:'Uma corda só, e todas as noites',ambient:'#6f82a4',
      bounds:{x0:40,y0:72,x1:680,y1:500},doorAt:{s:360,w:270},
      neve:{lugar:'pinhal',lampioes:true,frio:true,cordas:CORDAS,trilhas:[[[360,500],[350,300],[200,270],[40,270]],[[350,300],[520,300]]]},
      props:[...LAMPIOES.map(([x,y],n)=>['hallLampiaoNeve',x,y,{n,lit:n===2||n===5,r:6,height:80}]),cortina('w',52,270,{lampioes:true}),['chest',620,120,{lootTable:'mountainChest'}],
        ['pedestal',610,430,{record:'pines'}],lembranca(120,440,1),
        pinheiro(70,96,0),pinheiro(350,96,1),pinheiro(520,96,0),pinheiro(656,220,1),pinheiro(656,340,0),pinheiro(610,480,2),pinheiro(230,96,2),pinheiro(66,400,1),pinheiro(290,470,2),pinheiro(180,480,2),pinheiro(560,470,1),pinheiro(66,190,2),
        rocha(588,320,1),rocha(330,350,2),rocha(170,220,2),rocha(480,470,2),['hallTreno',540,260,{r:0,footprint:{w:52,d:24},height:20}]],
      lights:[lua(360,320,150),frio(120,440,110)],
      spawns:[['lebre',300,300,{wake:140,group:'sul'}],['boneco',470,290,{wake:150,group:'sul'}],['lebre',600,250,{wake:140,group:'leste'}],['boneco',500,170,{wake:140,group:'leste'}],['lebre',160,300,{wake:130,group:'oeste'}]]},
    rodas:{...comum,gx:-1,gy:-2,title:'Portão da Mina',subtitle:'As rodas lembram de girar, não de parar',ambient:'#8a8ea8',
      bounds:{x0:40,y0:72,x1:640,y1:440},doorAt:{e:330,n:180},
      neve:{lugar:'rodas',trilhas:[[[640,330],[420,330],[200,300],[180,72]]],trilhos:[[180,72],[180,320],[330,372],[470,372]],
        rios:[{id:'levada',fogo:'nascente',L:[[596,118],[596,206],[40,206]],larg:26}],rodas:[{x:440,passo:4.6},{x:310,passo:6.3}]},
      props:[braseiro('nascente',520,250,false),braseiro('longe',590,404,true),['hallFonte',596,104,{r:0,footprint:{w:64,d:52},height:50}],
        ['hallRoda',440,206,{n:0,r:0,footprint:{w:62,d:22},height:52}],['hallRoda',310,206,{n:1,r:0,footprint:{w:62,d:22},height:52}],['hallGrade',180,84,{tranca:'n',dupla:true,r:0,footprint:{w:60,d:14},height:50}],
        ['pedestal',90,390,{record:'gate'}],['hallVagonete',420,386,{r:0,footprint:{w:44,d:28},height:26}],lembranca(96,300,0),['chest',380,120,{lootTable:'mountainChest'}],
        pinheiro(66,136,2),pinheiro(612,250,2),pinheiro(330,96,2),pinheiro(480,96,1),pinheiro(180,420,1),pinheiro(520,418,2),rocha(270,150,1),rocha(120,166,2),rocha(330,416,1),rocha(460,300,2),poste(270,98),poste(92,98),poste(250,360)],
      lights:[lua(330,320,190),luz(270,98),luz(92,98),luz(250,360),frio(96,300,110),{x:596,y:104,z:14,radius:120,color:[120,206,214]}],
      spawns:[['apagavelas',400,300,{wake:180,group:'patio'}],['boneco',270,300,{wake:160,group:'patio'}],['lebre',470,350,{wake:150,group:'patio'}],['lebre',330,130,{wake:120,group:'norte'}],['boneco',230,150,{wake:120,group:'norte'}]]},
  };
  const LIGA=[['sope','escada'],['escada','lago'],['lago','pinhal'],['pinhal','snowbound'],['snowbound','rodas']];
  const rec=(id,title,place,text)=>({id:'mountain-'+id,title,place,text});
  const records={
    foot:rec('foot','Aviso aos que sobem','Sopé do Silêncio','A montanha guarda o que se diz a ela. Meu avô gritou o nome da minha avó aqui, e o eco nunca voltou. Desde esse dia, em casa, ninguém sabe como ela se chamava.'),
    stairs:rec('stairs','Contagem do entregador de óleo','Escadaria do Vento','Mil e duzentos degraus. No inverno passado eu subia assobiando. Neste, o vento leva o assobio, depois leva a luz, e ainda pede troco.'),
    lake:rec('lake','Caderno de um cortador de gelo','Lago dos Passos','Serramos blocos para o verão. Dentro de um deles havia uma festa inteira, com música e tudo. Ninguém quis pôr aquele na carroça.'),
    pines:rec('pines','Bilhete preso a uma corda','Pinhal dos Lampiões','Amarrei os lampiões uns nos outros para nenhum se perder na nevasca. Agora, quando um treme, os vizinhos também sentem. Como nós.'),
    gate:rec('gate','Última ordem do capataz','Portão da Mina','Orven não quer carvão. Quer que a gente cave um lugar onde nada derreta. Hoje parei as rodas e mandei todos para casa. Já não sei onde fica a minha.'),
  };
  for(const [a,b]of LIGA){const p=ROOMS[a],q=ROOMS[b];if(!p||!q)continue;const d=q.gx>p.gx?'e':q.gx<p.gx?'w':q.gy>p.gy?'s':'n';p.doors=[...p.doors,d];q.doors=[...q.doors,{e:'w',w:'e',n:'s',s:'n'}[d]];}
  ROOMS.pinhal.doors.push('w');ROOMS.rodas.doors.push('e','n');

  /* ---------- Geometria ---------- */
  const dist=(pts,x,y)=>{let m=1e9;for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],u=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1)));m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};
  const corre=(room,rio)=>(room.neve.agua?.[rio.id]?.q||0)>.3;
  const noLago=(N,x,y)=>!!N.lago&&x>=N.lago.x&&y>=N.lago.y&&x<N.lago.x+N.lago.c*N.lago.w&&y<N.lago.y+N.lago.c*N.lago.h;
  const vazio=(room,x,y,r)=>{for(const q of room.neve.rios||[])if(corre(room,q)&&dist(q.L,x,y)<q.larg/2+r-3)return true;return false;};
  const gelo=(room,x,y)=>{const N=room.neve;if(noLago(N,x,y))return true;for(const q of N.rios||[])if(!corre(room,q)&&dist(q.L,x,y)<q.larg/2)return true;return false;};
  const degrau=(N,x,y)=>!!N.degraus&&x>N.degraus.x0&&x<N.degraus.x1&&y>N.degraus.y0&&y<N.degraus.y1;
  const surface=(x,y,room)=>gelo(room,x,y)?'ice':degrau(room.neve,x,y)?'stone':'snow';
  const api={ROOMS,LIGA,records,L,casa,dist,corre,noLago,vazio,gelo,degrau,surface,CORDAS,LAMPIOES};
  root.AuroraSlopeRooms=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* O Mosteiro do Silêncio (Capítulo IV): dados e geometria das salas 15 a 20. As regras estão em abbey-rules.js e o desenho em abbey-art.js.
 *
 *   (acampamento) ── Portão dos Penitentes ── Claustro dos Sinos Irmãos ── Refeitório de Ontem ── Corredor da Procissão ── Livraria das Duas Horas ── Campanário
 *
 *  - penitentes: a chama projeta a sombra das estátuas. Os três olhos do portão só fecham na sombra de uma chama parada, e todos ao mesmo tempo;
 *  - irmaos: cada sino só responde um tempo depois do golpe, e nenhum espera o mesmo que o outro. Os irmãos têm de soar juntos;
 *  - ontem: um sino troca o mosteiro de agora, em ruínas, pelo de antigamente. O que se muda em antigamente continua mudado agora;
 *  - procissao: os monges ainda dão as voltas da noite. Só há calor no lugar vago de cada fila; fora dele, o frio manda de volta;
 *  - horas: a lamparina de ontem. Dentro do círculo dela é antigamente; fora, agora. Os dois tempos dividem a mesma sala;
 *  - campanario: quem faz barulho chama os sinos do teto. Eles caem onde o som esteve, e só o peso deles parte os selos de gelo. */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LUAR=[84,112,178],VITRAL=[92,84,168];
  const luz=(x,y,r,c=LUAR,z=20)=>({x,y,z,radius:r,color:c,soft:true}),comum={roam:true,fixed:true,wallTop:126,theme:'abbey',doors:[]};
  const braseiro=(fogo,x,y,lit,e={})=>['hallBraseiro',x,y,{fogo,lit,r:8,height:30,...e}],pilar=(x,y,v=0)=>['hallFeixe',x,y,{v,r:13,height:[96,44][v]}];
  const cortina=(x,y,tranca,e={})=>['hallCortina',x,y,{tranca,r:0,footprint:tranca==='n'||tranca==='s'?{w:60,d:16}:{w:16,d:60},height:50,...e}];
  const grade=(x,y)=>['hallGrade',x,y,{tranca:'n',r:0,footprint:{w:60,d:14},height:50}];

  /* ---------- Sombras ---------- */
  // Olhos, encaixes de cada estátua e braseiros. A disposição tem uma solução só (tests/abbey.test.cjs confere).
  const SOMBRA={olhos:[[422,389],[116,303],[217,405]],encaixes:[[[449,334],[390,291]],[[119,206],[185,240]],[[267,274],[278,353]]],fogos:[[110,150],[330,110],[570,170],[540,440],[130,430]],r:14,alcance:210};
  const coberto=([lx,ly],[ex,ey],[ox,oy])=>{const ax=ex-lx,ay=ey-ly,d=Math.hypot(ax,ay)||1,bx=ox-lx,by=oy-ly,p=(bx*ax+by*ay)/d,q=Math.abs(bx*ay-by*ax)/d;return p>d+SOMBRA.r*.6&&p<d+SOMBRA.alcance&&q<SOMBRA.r*p/d-5;};
  const penitentes={...comum,gx:2,gy:-8,title:'Portão dos Penitentes',subtitle:'Eles não dormem com a luz nos olhos',ambient:'#5a6490',
    bounds:{x0:40,y0:72,x1:640,y1:520},doorAt:{s:320,e:300},
    neve:{lugar:'penitentes',sombra:true,caminho:[[[320,520],[320,300],[640,300]]]},
    props:[cortina(628,300,'e'),...SOMBRA.fogos.map(([x,y],i)=>braseiro('p'+i,x,y,i===3)),...SOMBRA.encaixes.map((e,n)=>['hallPenitente',...e[0],{n,em:0,r:SOMBRA.r,height:62}]),
      ['pedestal',590,480,{record:'penitents'}],['chest',470,104,{lootTable:'mountainChest'}],pilar(66,100),pilar(220,96),pilar(610,100),pilar(66,490,1),pilar(610,400,1),pilar(440,480,1)],
    lights:[luz(320,300,230),luz(220,96,120,VITRAL,50),luz(470,96,130,VITRAL,50),luz(60,300,120,VITRAL,50)],
    spawns:[['novico',480,240,{wake:170,group:'patio'}],['badalo',180,330,{wake:150,group:'patio'}]]};

  /* ---------- Sinos irmãos ---------- */
  // Cada toque: [sino, tempo até soar]. A ordem de bater é a do mais demorado para o mais apressado.
  const SINOS=[[130,150],[430,170],[290,370]],TOQUES=[[[0,4.2],[1,1]],[[0,6.4],[2,3.5],[1,.9]],[[1,6.9],[0,3.6],[2,.8]]],JUNTO=.4;
  const irmaos={...comum,gx:3,gy:-8,title:'Claustro dos Sinos Irmãos',subtitle:'Um fala antes, outro pensa muito',ambient:'#5c6896',
    bounds:{x0:40,y0:72,x1:560,y1:480},doorAt:{w:270,n:300},
    neve:{lugar:'irmaos',irmaos:true,jardim:[300,250,84],ninhos:[[80,420],[520,330],[490,110],[80,230]],caminho:[[[40,270],[200,270]],[[300,72],[300,170]]]},
    props:[grade(300,84),...SINOS.map(([x,y],n)=>['hallSinoIrmao',x,y,{n,r:15,height:66}]),['hallArvoreSeca',300,250,{r:11,height:90}],['pedestal',500,440,{record:'brothers'}],
      pilar(66,96),pilar(210,96),pilar(540,96),pilar(198,336,1),pilar(404,330,1),pilar(66,440,1),pilar(530,250,1)],
    lights:[luz(300,250,190),...SINOS.map(([x,y])=>luz(x,y,110,VITRAL))],spawns:[]};

  /* ---------- Refeitório de Ontem ---------- */
  // Paredes baixas de dentro, em gomos: 'agora' só existe na ruína; 'antes', só na lembrança.
  const GOMO=30,muro=(x0,y0,x1,y1,e={})=>{const ax=x1>x0?0:1,n=Math.round((ax?y1-y0:x1-x0)/GOMO),L=[];for(let i=0;i<n;i++){const s=(i+.5)*GOMO;L.push(['hallParedinha',ax?x0:x0+s,ax?y0+s:y0,{ax,r:0,footprint:ax?{w:14,d:GOMO}:{w:GOMO,d:14},height:34,v:(i*7+x0+y0)%4,...e}]);}return L;};
  const mesa=(x,y,ax,n)=>['hallMesa',x,y,{ax,n,r:0,footprint:ax?{w:26,d:92}:{w:92,d:26},height:20}],sino=(x,y,n)=>['hallSinoTempo',x,y,{n,r:10,height:46}];
  const zona=(x,y)=>y>340?'entrada':y<200?'saida':x<181?'cela':'mesas';
  const ontem={...comum,gx:3,gy:-9,title:'Refeitório de Ontem',subtitle:'A sopa ainda está quente',ambient:'#58648e',
    bounds:{x0:40,y0:72,x1:640,y1:490},doorAt:{s:320,w:136},
    neve:{lugar:'ontem',tempos:true,caminho:[[[320,490],[320,400],[500,390],[500,270],[260,270],[260,140],[40,136]]],
      monges:[[150,378],[184,378],[222,378],[430,272],[464,272],[486,313],[520,313],[330,104],[560,100]]},
    props:[
      ...muro(40,340,460,340),...muro(460,340,520,340,{era:'agora',entulho:true}),...muro(520,340,640,340),
      ...muro(40,200,220,200),...muro(280,200,640,200),['hallPortinha',250,200,{r:0,footprint:{w:60,d:14},height:44}],
      ...muro(181,207,181,237),...muro(181,237,181,297,{era:'antes'}),...muro(181,297,181,327),
      sino(96,440,0),sino(350,244,1),sino(110,304,2),sino(520,132,3),['hallAlavanca',78,236,{tempo:true,r:7,height:24}],
      braseiro('lar',600,240,true,{era:'antes'}),braseiro('saida',392,122,false),
      cortina(52,136,'w',{era:'agora'}),['hallPortaVelha',46,136,{era:'antes',r:0,footprint:{w:12,d:60},height:50}],
      mesa(190,398,0,0),mesa(470,292,0,1),['hallEntulho',586,310,{era:'agora',r:15,height:22}],['hallEntulho',420,430,{era:'agora',r:14,height:22}],['hallEntulho',250,96,{era:'agora',r:13,height:22}],
      ['pedestal',590,450,{record:'refectory'}],['chest',142,226,{lootTable:'mountainChest',era:'agora'}],pilar(66,366,1),pilar(616,366,1),pilar(616,96),pilar(180,96)],
    lights:[luz(320,420,200),luz(420,270,220),luz(110,270,110,VITRAL),luz(300,130,190)],
    spawns:[['badalo',540,430,{wake:150,group:'entrada'}],['novico',540,250,{wake:150,group:'mesas'}],['badalo',260,290,{wake:120,group:'mesas'}],['novico',300,150,{wake:150,group:'saida'}]]};

  /* ---------- Corredor da Procissão ---------- */
  // Voltas fechadas, quantos monges cabem em cada uma, lugares vagos e passo. ILHAS são os círculos de velas.
  const VOLTAS=[{p:[[600,380],[600,140],[440,140],[440,380]],n:16,vagas:[0,7],v:46},{p:[[400,170],[240,170],[240,430],[400,430]],n:16,vagas:[3,9,14],v:56},{p:[[200,390],[200,130],[80,130],[80,390]],n:15,vagas:[5,12],v:64}];
  const ILHAS=[[672,300,46],[320,300,32],[140,84,40],[520,250,26]],COBRE=21;
  const volta=L=>{let s=0;const P=L.p,q=P.map((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),r={a,b,l,s};s+=l;return r;});return{q,s};};
  VOLTAS.forEach(L=>Object.assign(L,{v0:L.v},volta(L)));
  const lugar=(L,i,rel)=>{let s=((i/L.n*L.s+rel)%L.s+L.s)%L.s;for(const q of L.q){if(s<=q.l){const u=s/q.l;return[q.a[0]+(q.b[0]-q.a[0])*u,q.a[1]+(q.b[1]-q.a[1])*u,(q.b[0]-q.a[0])/q.l,(q.b[1]-q.a[1])/q.l];}s-=q.l;}return[...L.q[0].a,1,0];};
  const procissao={...comum,gx:2,gy:-9,title:'Corredor da Procissão',subtitle:'Guardaram um lugar para quem faltou',calm:true,ambient:'#4c567e',
    bounds:{x0:40,y0:48,x1:720,y1:480},doorAt:{e:300,n:140},
    neve:{lugar:'procissao',procissao:true,caminho:[]},
    props:[['chest',520,250,{lootTable:'mountainChest'}],['pedestal',690,262,{record:'procession'}],pilar(690,90),pilar(690,440,1),pilar(320,90),pilar(52,450),pilar(430,460,1),pilar(220,462,1)],
    lights:ILHAS.map(([x,y,r])=>({x,y,z:14,radius:r*2.6,color:FOGO})),spawns:[]};

  /* ---------- Livraria das Duas Horas ---------- */
  // Seis celas (três por duas) e o que separa cada par: 'agora' é gelo que a luz desfaz; 'antes', estante que só a luz traz de volta.
  // SUPORTES é onde a lamparina pode ficar; LUZ, o raio de antigamente em volta dela. tests/abbey.test.cjs percorre todos os estados.
  const LUZ=74,SUPORTES=[[285,245],[160,240],[590,430]],MEIO=280,cela=(x,y)=>(y<MEIO?3:0)+(x<240?0:x<440?1:2);
  const estante=(x0,y0,x1,y1,e={})=>muro(x0,y0,x1,y1,e).map(([,x,y,q])=>['hallEstante',x,y,{...q,height:46}]),desabe=(...a)=>muro(...a,{era:'agora'}).map(([,x,y,q])=>['hallDesabe',x,y,{...q,height:26}]);
  const horas={...comum,gx:2,gy:-10,title:'Livraria das Duas Horas',subtitle:'O relógio marca as duas',ambient:'#56628c',
    bounds:{x0:40,y0:72,x1:640,y1:480},doorAt:{s:340,e:176},
    neve:{lugar:'horas',horas:true,caminho:[[[340,480],[340,400],[320,280],[320,180]],[[340,400],[120,400],[120,140]],[[340,400],[540,400],[540,176],[640,176]]]},
    props:[
      ...estante(40,MEIO,90,MEIO),...desabe(90,MEIO,150,MEIO),...estante(150,MEIO,290,MEIO),...desabe(290,MEIO,350,MEIO),...estante(350,MEIO,510,MEIO),['hallPortinha',540,MEIO,{r:0,footprint:{w:60,d:14},height:44}],...estante(570,MEIO,640,MEIO),
      ...estante(240,72,240,195),...estante(240,195,240,255,{era:'antes'}),...estante(240,287,240,370),...desabe(240,370,240,430),...estante(240,430,240,480),
      ...estante(440,72,440,273),...estante(440,287,440,370),...estante(440,370,440,430,{era:'antes'}),...estante(440,430,440,480),
      ...SUPORTES.map(([x,y],n)=>['hallAtril',x,y,{n,r:7,height:40}]),['hallAlavanca',78,112,{era:'antes',tempo:true,r:7,height:24}],
      ['hallRelogio',340,112,{r:13,height:96}],mesa(400,340,1,0),mesa(110,336,0,1),['pedestal',400,230,{record:'hours'}],['chest',500,104,{lootTable:'mountainChest'}],pilar(66,452,1),pilar(616,96),pilar(180,96)],
    lights:[luz(340,390,190),luz(130,390,130,VITRAL),luz(540,390,130,VITRAL),luz(130,150,140),luz(340,150,140,VITRAL),luz(540,170,160)],
    spawns:[['coruja',300,430,{wake:150,group:'livros'}],['novico',560,340,{wake:140,group:'fundo'}],['badalo',480,450,{wake:140,group:'fundo'}],['coruja',150,180,{wake:130,group:'alto'}],['novico',580,130,{wake:150,group:'saida'}],['coruja',480,180,{wake:150,group:'saida'}]]};

  /* ---------- Campanário do Grande Silêncio ---------- */
  // Selos: um no pátio e dois atrás de muros. Trompas: levam o barulho feito junto delas para a outra boca; a segunda troca de boca a cada dobre.
  // cai: tempo da queda; pausa: até outro sino se soltar; dobre: de quanto em quanto o sino-mor toca, e abafa: quanto o toque cobre os outros sons.
  const SELOS=[[200,424],[415,106],[415,466]],TROMPAS=[{p:[116,150],para:[1]},{p:[290,352],para:[2,-1]}],QUEDA={cai:.95,pausa:1.25,dobre:8,abafa:1.7,raio:25,quebra:30,volta:24,ouve:46,muro:520};
  const campanario={...comum,gx:3,gy:-10,title:'Campanário do Grande Silêncio',subtitle:'Os sinos têm sono leve',ambient:'#525e88',
    bounds:{x0:40,y0:60,x1:940,y1:510},doorAt:{w:290,n:740},
    neve:{lugar:'campanario',torre:true,ninho:[740,300,132],caminho:[[[40,290],[240,290],[520,300],[740,300]],[[740,300],[740,60]]]},
    props:[...muro(520,60,520,270),...muro(520,330,520,540),['hallPortao',520,300,{r:0,footprint:{w:14,d:60},height:54}],
      ...muro(370,60,370,150),...muro(370,157,460,157),...muro(460,60,460,150),...muro(370,427,370,517),...muro(370,420,460,420),...muro(460,427,460,517),
      ...SELOS.map(([x,y],n)=>['hallSelo',x,y,{n,r:0,blockers:[],height:0}]),...TROMPAS.map(({p:[x,y]},n)=>['hallTrompa',x,y,{n,r:10,height:52}]),
      ['hallSinoMor',250,106,{r:0,footprint:{w:118,d:34},height:120}],['hallSinoCai',-500,-500,{r:0,blockers:[],height:0}],
      ['pedestal',84,470,{record:'belfry'}],['chest',900,470,{lootTable:'mountainChest'}],pilar(66,86),pilar(500,86),pilar(496,484,1),pilar(330,486,1),pilar(570,96),pilar(910,96),pilar(570,476,1),pilar(780,484,1),pilar(914,300,1)],
    miniboss:{focus:[740,300],trigger:112,hero:[-104,14],pet:[-58,46],boss:[88,4],camera:[-22,0],gate:'n',warn:'O Monge guarda a escada',
      adds:[{type:'novico',slot:[-8,-38],from:[620,120],first:2},{type:'badalo',slot:[22,52],from:[640,470],first:3}]},
    lights:[luz(740,300,220,VITRAL,8),luz(250,130,170,LUAR,50),luz(200,424,110),luz(415,106,80,VITRAL),luz(415,466,80,VITRAL),luz(300,300,190),luz(740,100,130)],
    spawns:[['coruja',330,250,{wake:150,group:'torre'}],['novico',230,300,{wake:150,group:'torre'}],['monge',752,294]]};

  const rec=(id,title,place,text)=>({id:'mountain-'+id,title,place,text});
  const records={
    penitents:rec('penitents','Regra primeira, raspada e reescrita','Portão dos Penitentes','“Quem chega fique de costas para a luz.” Por baixo, outra letra: “Fiquem de costas para a luz e deem sombra a quem precisa dormir.”'),
    brothers:rec('brothers','Bilhete do sineiro mais velho','Claustro dos Sinos Irmãos','O caçula responde na hora. Eu demoro. Para dizermos a mesma coisa ao mesmo tempo, preciso começar muito antes dele. Acho que ser irmão é isso.'),
    refectory:rec('refectory','Escala da cozinha','Refeitório de Ontem','Hoje: sopa. Amanhã: sopa. Deixem um prato a mais. O homem da menina disse que não tem fome, mas ele olha para o prato.'),
    belfry:rec('belfry','Último voto do sineiro','Campanário do Grande Silêncio','“Arranquei o badalo para ela não acordar com o sino. Depois soube que ela não ia mais acordar. Fiquei com ele na mão. Não sei onde se guarda uma coisa dessas.”'),
    hours:rec('hours','Ficha de empréstimo','Livraria das Duas Horas','Livro: o de sempre. Levado por: o homem da menina. Devolver: ontem. Ele lê perto da lamparina e diz que, ali, ninguém foi embora ainda.'),
    procession:rec('procession','Lista de presença','Corredor da Procissão','Vinte e sete nomes, todas as noites. O vigésimo oitavo está em branco. Ninguém o risca, e ninguém ocupa o lugar.')};
  const SALAS={penitentes,irmaos,ontem,procissao,horas,campanario},LIGA=[['campo','penitentes'],['penitentes','irmaos'],['irmaos','ontem'],['ontem','procissao'],['procissao','horas'],['horas','campanario']];
  const api={SALAS,LIGA,records,SOMBRA,coberto,SINOS,TOQUES,JUNTO,GOMO,zona,VOLTAS,ILHAS,COBRE,lugar,LUZ,SUPORTES,cela,SELOS,TROMPAS,QUEDA};
  root.AuroraAbbeyRooms=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Aldeia Afogada (0.59): a terceira sala grande do Capítulo III. As cachoeiras mudaram de leito e a lagoa subiu para dentro das casas.
 *
 *   margem dos barcos (entradas norte e leste) → passarela norte → adro com as lápides → frente da capela → praça da rosácea → saída oeste
 *                    └→ passarela leste → margem sul, com o baú → passarela sul → praça da rosácea
 *
 * No meio da praça dorme um monte de limo com velas em cima. É o Sapo-Sineiro, que engoliu o sino da torre: mini-chefe da luta por
 * turnos (turn-battle.js). Só ele abre a saída. Aqui ficam só os dados; o desenho está em hamlet-art.js. */
(function(root){
  'use strict';
  const VELA=[255,190,104],NEVOA=[120,164,146],FUNDO_LUZ=[70,124,116];
  // Terra firme e passarelas (x0, y0, x1, y1). Todo o resto, dentro dos limites, é água funda.
  const LIM={x0:40,y0:72,x1:980,y1:660};
  const TERRA={norte:[610,72,980,300],praca:[40,72,380,660],sul:[560,440,980,660]},TABUAS={norte:[380,166,610,214],leste:[756,300,808,440],sul:[380,536,560,584]};
  const LAGO=[[380,72,610,166],[380,214,610,440],[610,300,756,440],[808,300,980,440],[380,440,560,536],[380,584,560,660]];
  const RODA={x:206,y:440,r:126},CAPELA={x:206,y:285,meia:104,porta:15},FUNDO=10;
  const muro=([x0,y0,x1,y1],e={})=>['hallMuro',(x0+x1)/2,(y0+y1)/2,{r:0,blockers:null,footprint:{w:x1-x0,d:y1-y0},height:0,...e}];
  const solto=(kind,x,y,v,e={})=>[kind,x,y,{v,r:0,blockers:[],height:0,...e}];
  const lapide=(x,y,v)=>['hallLapide',x,y,{v,r:11,height:26}],taboa=(x,y,v)=>solto('hallTaboa',x,y,v),estaca=(x,y,v)=>['hallEstaca',x,y,{v,r:5,height:30}];
  const salgueiro=(x,y,v)=>['hallSalgueiro',x,y,{v,r:15,height:150}],coluna=(x,y,v)=>['hallColuna',x,y,{v,r:v?0:13,...(v?{footprint:{w:42,d:18}}:{}),height:v?18:58}];
  const HAMLET={
    gx:6,gy:1,title:'Aldeia Afogada',subtitle:'Ninguém puxa a corda, e o sino bate',doors:[],
    bounds:{...LIM},wallTop:126,doorAt:{n:700,e:192,w:440},roam:true,fixed:true,
    ambient:'#7f9a92',theme:'hamlet',mata:{biome:'brejo',ar:'marsh',bays:{
      n:[[0,86,'salgueiros'],[86,176,'juncos'],[176,300,'vila'],[300,398,'salgueiros'],[398,482,'door'],[482,560,'juncos'],[560,627,'salgueiros']],
      w:[[0,92,'juncos'],[92,203,'salgueiros'],[203,287,'door'],[287,392,'juncos']]}},
    props:[
      ...LAGO.map(q=>muro(q,{low:true})),
      // dentro da lagoa: casas até o beiral, a torre sem sino e barcos
      solto('hallTorre',500,330,0),solto('hallCasa',683,374,1),solto('hallCasa',474,116,2),solto('hallBarco',896,374,1),solto('hallBarco',456,494,0),
      taboa(566,262,1),taboa(404,236,0),taboa(588,120,2),taboa(396,92,1),taboa(836,322,0),taboa(948,424,1),taboa(632,316,2),taboa(400,630,1),taboa(536,604,0),taboa(540,460,2),taboa(738,430,0),taboa(414,418,2),
      // margem dos barcos: a única casa que a água poupou
      ['hallCasa',892,120,{v:0,r:0,footprint:{w:100,d:76},height:90}],['hallRede',664,256,{r:0,footprint:{w:98,d:8},height:40}],
      estaca(622,158,1),estaca(622,222,0),estaca(748,290,0),estaca(816,290,1),taboa(956,276,1),taboa(652,92,0),
      // margem sul
      estaca(748,450,2),estaca(816,450,0),estaca(570,528,0),estaca(570,592,1),salgueiro(888,506,1),['chest',930,616,{lootTable:'hamletChest'}],['hallBarco',676,618,{v:0,r:0,footprint:{w:118,d:34},height:16}],
      lapide(962,540,1),taboa(620,464,1),taboa(964,466,0),taboa(812,644,2),['box',628,492],
      // adro: as lápides, o salgueiro velho e o livro de quem tocava o sino
      estaca(370,158,0),estaca(370,222,1),salgueiro(102,130,0),['pedestal',318,118,{record:'hamlet'}],lapide(190,112,0),lapide(236,148,2),lapide(178,196,1),lapide(74,226,2),lapide(262,214,0),taboa(56,86,1),taboa(352,90,2),
      // frente da capela: passa-se pela porta ou pelos lados
      ['hallCapela',CAPELA.x,CAPELA.y,{r:0,blockers:[],height:112}],
      muro([CAPELA.x-CAPELA.meia,CAPELA.y-9,CAPELA.x-CAPELA.porta,CAPELA.y+9]),muro([CAPELA.x+CAPELA.porta,CAPELA.y-9,CAPELA.x+CAPELA.meia,CAPELA.y+9]),
      // praça da rosácea
      coluna(70,350,0),coluna(350,352,0),coluna(78,548,0),coluna(342,608,1),['hallBanco',118,622,{v:0,r:0,footprint:{w:74,d:20},height:22}],['hallBanco',228,634,{v:1,r:0,footprint:{w:74,d:20},height:16}],
      solto('hallVelas',116,326,0),solto('hallVelas',324,324,1),solto('hallVelas',60,496,1),solto('hallVelas',352,560,0),estaca(372,528,1),estaca(372,592,0),taboa(56,646,0),
    ],
    miniboss:{focus:[RODA.x,RODA.y],trigger:122,hero:[-104,14],pet:[-72,58],boss:[88,4],camera:[-22,0],gate:'w',warn:'O Sapo-Sineiro guarda a passagem',
      adds:[{type:'cincerro',slot:[-8,-38],from:[70,310],first:2},{type:'cincerro',slot:[30,64],from:[352,640],first:3}]},
    lights:[{x:RODA.x,y:RODA.y,z:6,radius:230,color:NEVOA,soft:true},{x:120,y:330,z:14,radius:90,color:VELA},{x:324,y:326,z:14,radius:80,color:VELA},{x:62,y:498,z:12,radius:70,color:VELA},{x:352,y:560,z:12,radius:80,color:VELA},
      {x:638,y:166,z:44,radius:120,color:VELA},{x:832,y:298,z:44,radius:110,color:VELA},{x:586,y:600,z:44,radius:110,color:VELA},{x:386,y:230,z:44,radius:110,color:VELA},{x:745,y:360,z:28,radius:80,color:VELA},
      {x:500,y:330,z:20,radius:170,color:FUNDO_LUZ,soft:true},{x:900,y:560,z:20,radius:130,color:NEVOA,soft:true},{x:820,y:200,z:20,radius:140,color:NEVOA,soft:true},{x:220,y:160,z:20,radius:140,color:FUNDO_LUZ,soft:true}],
    spawns:[
      ['cincerro',866,240,{wake:150,group:'margem'}],['cincerro',742,256,{wake:140,group:'margem'}],
      ['cincerro',730,520,{wake:140,group:'sul'}],['vespaAmbar',820,574,{wake:140,group:'sul'}],['sapoRibeiro',650,552,{wake:140,group:'sul'}],
      ['cincerro',290,176,{wake:140,group:'adro'}],['tocoVivo',140,246,{wake:140,group:'adro'}],
      ['sineiro',278,380],
    ],
  };
  const record={id:'forest-hamlet',title:'O último toque',place:'Aldeia Afogada',
    text:'Quando a água chegou à soleira, alguém ficou na torre, puxando a corda, até o último barco sair. De manhã não havia sineiro nem sino. Só um sapo na praça, muito quieto, com a boca fechada.'};

  // Margens: a terra avança um pouco sobre a água, em curvas; as passarelas são retas.
  const onda=(v,s)=>3.5+2.2*Math.sin(v*.047+s)+1.6*Math.sin(v*.121+s*2.3);
  const dentro=([x0,y0,x1,y1],x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  const tabua=(x,y)=>dentro(TABUAS.norte,x,y)||dentro(TABUAS.leste,x,y)||dentro(TABUAS.sul,x,y);
  const terra=(x,y)=>x<380+onda(y,1)||x>610-onda(y,3)&&y<300+onda(x,2)||x>560-onda(y,5)&&y>440-onda(x,4);
  const agua=(x,y)=>!terra(x,y)&&!tabua(x,y);
  const pocas=[[250,508,34],[150,378,26],[300,250,22],[110,196,24],[720,120,30],[900,216,26],[700,560,30],[850,628,28]]; // poças rasas, onde se pisa
  const rasa=(x,y)=>pocas.some(([a,b,r])=>Math.hypot(x-a,(y-b)*1.1)<r+5*Math.sin(Math.atan2(y-b,x-a)*3+a));
  const surface=(x,y)=>tabua(x,y)?'wood':rasa(x,y)?'water':Math.hypot(x-RODA.x,y-RODA.y)<RODA.r?'stone':'soil';
  const api={HAMLET,LIM,TERRA,TABUAS,LAGO,RODA,CAPELA,FUNDO,terra,tabua,agua,rasa,pocas,surface,record};
  root.AuroraHamletRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

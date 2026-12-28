/* Clareira dos Carvalhos (0.56): a primeira sala grande do Capítulo III, uma mata cortada antes da hora.
 *
 *   clareira dos tocos (entradas oeste e sul) → ravina do riacho, que só se cruza por dentro do carvalho tombado
 *   → roda de cogumelos sob a lua → margem leste, com o baú → Curva do Rio (saída leste)
 *
 * No meio da roda há um toco alto, com um galho quebrado em cima. O galho é a Mãe-da-Lua, um urutau: mini-chefe da
 * luta por turnos (turn-battle.js). Só ela abre a saída. Aqui ficam só os dados; o desenho está em grove-art.js. */
(function(root){
  'use strict';
  const LUA=[150,186,214],LAMP=[255,186,104],VERDE=[84,128,120];
  // Ravina (x0, x1, fundura), carvalho tombado ao longo do eixo x (meio, meia largura, começo e fim) e a roda da lua.
  const RAVINA={x0:430,x1:560,fundo:30},TRONCO={y:330,half:38,x0:300,x1:729},RODA={x:840,y:330,r:126},POLEIRO=35,LIM={x0:40,y0:72,x1:1080,y1:600};
  const VAO=TRONCO.half+4,FATIA=18; // cada fatia do tronco tem 12 pontos de tela: 18 de chão
  const muro=(x0,y0,x1,y1,e={})=>['hallMuro',(x0+x1)/2,(y0+y1)/2,{r:0,blockers:null,footprint:{w:x1-x0,d:y1-y0},height:0,...e}];
  const solto=(kind,x,y,v,e={})=>[kind,x,y,{v,r:0,blockers:[],height:0,...e}];
  const toco=(x,y,v,r=22)=>['hallToco',x,y,{v,r,height:22}];
  const casca=(lado,n)=>Array.from({length:n},(_,i)=>['hallCasca',TRONCO.x0+i*FATIA,TRONCO.y+(lado==='fundo'?-TRONCO.half:TRONCO.half),{lado,i,r:0,blockers:[],height:0}]);
  const anel=Array.from({length:17},(_,i)=>{const a=(i+.35)/17*Math.PI*2;return solto('hallAnel',Math.round(RODA.x+Math.cos(a)*RODA.r),Math.round(RODA.y+Math.sin(a)*RODA.r),i%3);});
  const feto=(x,y,v)=>['forestFern',x,y,{variant:v,r:0,blockers:[],height:0}];
  const arvore=(x,y,v)=>['forestTree',x,y,{variant:v,r:15,height:128}];
  const GROVE={
    gx:2,gy:0,title:'Clareira dos Carvalhos',subtitle:'Ela enxerga de olhos fechados',doors:[],
    bounds:{...LIM},wallTop:126,doorAt:{w:250,s:220,e:330},roam:true,fixed:true,
    ambient:'#7c8fa0',theme:'grove',mata:{biome:'noite',bays:{
      n:[[0,86,'trunks'],[86,172,'eyes'],[172,254,'trunks'],[254,352,'salto'],[352,432,'trunks'],[432,566,'lua'],[566,640,'trunks'],[640,693,'eyes']],
      w:[[0,84,'eyes'],[84,154,'door'],[154,240,'lanterns'],[240,352,'trunks']]}},
    props:[
      // clareira: o carvalho velho, que ninguém teve coragem de cortar, e os tocos dos outros
      ['hallCarvalho',118,142,{r:0,footprint:{w:78,d:58,y:-4},height:180}],
      toco(322,132,0),toco(214,196,2,20),toco(116,404,1),toco(336,470,0,24),toco(154,536,2,20),
      toco(214,300,3,20),['pedestal',262,268,{record:'grove'}],
      ['hallTora',310,226,{v:0,r:0,footprint:{w:102,d:26},height:20}],['hallTora',84,474,{v:1,r:0,footprint:{w:26,d:96},height:20}],
      ['hallPedra',392,124,{v:2,r:16,height:18}],['hallPedra',390,560,{v:0,r:16,height:20}],['hallPedra',64,330,{v:1,r:10,height:12}],
      arvore(72,566,1),feto(392,196,4),feto(60,374,5),feto(300,560,6),feto(160,250,4),feto(394,430,5),
      // ravina e o carvalho que virou ponte
      muro(RAVINA.x0,LIM.y0,RAVINA.x1,TRONCO.y-VAO,{low:true}),muro(RAVINA.x0,TRONCO.y+VAO,RAVINA.x1,LIM.y1,{low:true}),
      muro(TRONCO.x0+6,TRONCO.y-VAO-6,TRONCO.x1,TRONCO.y-VAO+6),muro(TRONCO.x0+6,TRONCO.y+VAO-4,TRONCO.x1,TRONCO.y+VAO+6,{low:true}),
      ...casca('fundo',24),...casca('frente',24),['hallRaiz',TRONCO.x1+1,TRONCO.y-34,{lado:'fundo',r:0,blockers:[],height:0}],['hallRaiz',TRONCO.x1+1,TRONCO.y+38,{lado:'frente',r:0,blockers:[],height:0}],
      // roda da lua
      ['hallPoleiro',915,279,{r:22,height:40}],...anel,solto('hallPenas',800,300,0),solto('hallPenas',872,404,1),solto('hallPenas',902,336,2),solto('hallPenas',770,372,1),
      // margem leste
      ['chest',1010,124,{lootTable:'groveChest'}],['hallPedra',960,112,{v:0,r:16,height:20}],['hallPedra',1044,470,{v:2,r:16,height:18}],['hallTora',664,520,{v:0,r:0,footprint:{w:102,d:26},height:20}],
      toco(604,172,1),toco(1016,554,0,24),arvore(640,110,0),arvore(1046,186,2),arvore(606,566,3),
      feto(700,160,5),feto(1000,446,4),feto(740,552,6),feto(1050,262,4),feto(612,452,5),
    ],
    miniboss:{focus:[RODA.x,RODA.y],trigger:118,hero:[-132,40],pet:[-80,68],boss:[84,8],camera:[-18,2],gate:'e',warn:'A Mãe-da-Lua guarda a passagem',
      adds:[{type:'ourico',slot:[-6,-36],from:[640,200],first:2},{type:'ourico',slot:[66,74],from:[1030,520],first:3}]},
    lights:[{x:RODA.x,y:RODA.y,z:6,radius:250,color:LUA,soft:true},{x:214,y:300,z:34,radius:140,color:LAMP},{x:52,y:366,z:60,radius:110,color:LAMP},{x:118,y:150,z:60,radius:130,color:VERDE,soft:true},
      {x:512,y:330,z:20,radius:110,color:LUA,soft:true},{x:490,y:110,z:20,radius:110,color:[96,160,176],soft:true},{x:492,y:560,z:0,radius:90,color:[80,140,160],soft:true},{x:320,y:140,z:20,radius:110,color:VERDE,soft:true},{x:1010,y:130,z:20,radius:110,color:LUA,soft:true},{x:1000,y:500,z:20,radius:110,color:VERDE,soft:true}],
    spawns:[
      ['ourico',236,404,{wake:140,group:'tocos'}],['ourico',304,340,{wake:140,group:'tocos'}],['tocoVivo',282,530,{wake:140,group:'tocos'}],
      ['urutau',915,279],
      ['ourico',690,100,{wake:140,group:'leste'}],['vespaAmbar',628,496,{wake:140,group:'leste'}],['loboMusgo',680,576,{wake:140,group:'leste'}],
    ],
  };
  const record={id:'forest-grove',title:'O que canta no toco',place:'Clareira dos Carvalhos',
    text:'Vieram cortar os carvalhos e pararam no décimo primeiro. À noite, um toco cantava, e o canto voltava da mata com a voz de quem já tinha ido embora. Ninguém mais quis segurar o machado.',
    tip:'O canto da Mãe-da-Lua vai e volta: defenda-se também do eco. Quando ela virar toco, quebre as travas; o que ela sentir ali, devolve.'};
  // Beira da ravina: sinuosa, para não parecer cavada com régua. lado 0 é a margem oeste, 1 a leste.
  const beira=(lado,y)=>lado?RAVINA.x1-3+5*Math.sin(y*.034+2)+3*Math.sin(y*.091):RAVINA.x0+3-5*Math.sin(y*.029)-3*Math.sin(y*.083+1);
  const dentro=(x,y)=>Math.abs(y-TRONCO.y)<TRONCO.half&&x>TRONCO.x0&&x<TRONCO.x1;
  const surface=(x,y)=>dentro(x,y)?'wood':'soil';
  const api={FATIA_TELA:12,GROVE,RAVINA,TRONCO,RODA,POLEIRO,LIM,beira,dentro,surface,record};
  root.AuroraGroveRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

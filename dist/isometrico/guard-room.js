/* Antessala do Regente (0.55): a terceira sala grande do Capítulo II, o quartel da antiga guarda dos jardineiros.
 *
 *   galeria das armaduras (entrada leste) → túmulo do comandante, no fim do tapete → pátio de armas → coração (saída sul)
 *   ao sul da galeria fica a armaria, com a mesa de guerra, os bonecos de treino e o nó de raízes que furou o piso
 *
 * As armaduras estão vazias; a roseira entrou por baixo. Um pedestal da galeria está sem dono: o Cavaleiro Roseira
 * desceu e guarda a passagem, parado como as outras. É o mini-chefe da luta por turnos (turn-battle.js).
 * Aqui ficam só os dados; o desenho está em guard-art.js. */
(function(root){
  'use strict';
  const FLAME=[255,176,108],MOON=[170,190,226],RED=[226,92,96];
  // Pátio de armas, tapete (dois trechos que se encontram na esquina), luz da janela e o piso de pedra da armaria.
  const RING={x:300,y:430,r:150},CARPET={half:27,y:200,x:300,end:232},WINDOW={x:296,y:410,w:62,h:170},YARD=[512,366];
  const armor=(x,y,v,e={})=>['hallArmor',x,y,{v,r:0,footprint:{w:68,d:68},height:118,...e}];
  const banner=(x,y,v,sway=0,e={})=>['hallBanner',x,y,{v,sway,r:13,height:140,...e}];
  // Correntes fecham os vãos entre os pedestais: sem elas a Aurora entrava ali e sumia atrás das armaduras.
  const VAO={chain:'x',footprint:{w:56,d:74,y:11}},LADO={chain:'y',footprint:{w:76,d:62}};
  const roses=(x,y,v=0,sway=0)=>['hallRoses',x,y,{v,sway,r:25,height:46}];
  const candles=(x,y,e={})=>['hallCandles',x,y,{r:10,height:78,...e}];
  const scrap=(x,y,v)=>['hallScrap',x,y,{v,r:9,height:14}];
  const briar=(x,y,v)=>['hallBriar',x,y,{v,r:0,blockers:[],height:0}];
  const dummy=(x,y)=>['hallDummy',x,y,{r:12,height:80}];
  const GUARD={
    gx:3,gy:1,title:'Antessala do Regente',subtitle:'Uma das armaduras não está vazia',doors:['e','s'],
    bounds:{x0:40,y0:72,x1:960,y1:660},wallTop:126,doorAt:{e:200,s:300},roam:true,fixed:true,
    ambient:'#8790a4',theme:'guard',
    props:[
      // galeria: a guarda em fila contra a parede; o terceiro pedestal está vazio
      armor(430,112,0),armor(550,112,1),armor(670,112,4),armor(790,112,2),armor(910,112,1,{footprint:{w:84,d:80,x:8,y:-6}}),
      banner(490,98,0,0,VAO),banner(610,98,1,3,VAO),banner(730,98,0,5,VAO),banner(850,98,1,2,VAO),
      ['hallRack',150,104,{r:0,footprint:{w:118,d:44},height:120}],candles(384,96),
      // túmulo do comandante, no fim do tapete
      ['hallTomb',146,200,{r:0,footprint:{w:192,d:120,x:-10,y:-17},height:50}],banner(66,140,0,6),
      // pátio: a parede oeste também tem guarda
      armor(82,346,3,{leaves:true}),armor(82,466,2),armor(82,592,0),candles(74,406,LADO),candles(74,530,LADO),
      ['brazier',452,296],['brazier',472,612],scrap(146,626,1),
      // cerca de roseiras entre a galeria e a armaria
      roses(560,330,0,0),roses(622,336,1,3),roses(684,330,0,5),roses(884,332,1,1),roses(932,330,0,4),
      // armaria
      ['hallWar',668,462,{r:0,footprint:{w:134,d:68},height:48}],candles(576,424),['pedestal',812,372,{record:'guard'}],
      dummy(858,470),dummy(912,540),['hallKnot',700,604,{r:44,height:60}],['chest',900,622],
      scrap(596,520,0),scrap(792,566,2),scrap(520,560,1),['brazier',936,412],['urn',560,634],['urnSmall',586,622],
      armor(554,592,3,{leaves:true}),
      briar(382,250,0),briar(520,246,1),briar(742,262,2),briar(236,300,1),briar(430,560,2),briar(836,520,0),briar(620,560,1),briar(870,262,1),
    ],
    miniboss:{focus:[RING.x,RING.y],trigger:128,hero:[-132,40],pet:[-80,68],boss:[84,8],camera:[-18,4],gate:'s',warn:'O Cavaleiro Roseira guarda o coração',
      adds:[{type:'escudeiro',slot:[-6,-36],from:[140,346],first:2},{type:'escudeiro',slot:[66,74],from:[500,592],first:3}]},
    lights:[{x:WINDOW.x,y:WINDOW.y,z:6,radius:220,color:MOON},{x:146,y:200,z:40,radius:138,color:FLAME},{x:384,y:96,z:62,radius:100,color:FLAME},{x:280,y:92,z:50,radius:110,color:MOON},
      {x:74,y:406,z:62,radius:96,color:FLAME},{x:74,y:530,z:62,radius:96,color:FLAME},{x:576,y:424,z:62,radius:100,color:FLAME},{x:712,y:470,z:40,radius:92,color:FLAME},
      {x:700,y:604,z:30,radius:140,color:RED},{x:610,y:150,z:40,radius:120,color:[92,104,140]},{x:850,y:150,z:40,radius:120,color:[92,104,140]}],
    spawns:[
      ['escudeiro',612,236,{wake:140,group:'galeria'}],['escudeiro',826,214,{wake:140,group:'galeria'}],['mariposa',724,210,{wake:140,group:'galeria'}],
      ['cavaleiro',300,318],
      ['escudeiro',792,470,{wake:140,group:'armaria'}],['espinheiro',800,626,{wake:140,group:'armaria'}],['esporeira',896,470,{wake:140,group:'armaria'}],
    ],
  };
  const record={id:'glass-guard',title:'A guarda que ficou',place:'Antessala do Regente',
    text:'Quando os jardineiros partiram, os doze da guarda deixaram as armaduras nos pedestais e prometeram voltar. Só as roseiras voltaram. Ontem contei onze de pé.',
    tip:'O Cavaleiro Roseira pode jurar de novo e levantar os escudeiros caídos. Quebre as travas antes que ele termine o juramento.'};
  const api={GUARD,RING,CARPET,WINDOW,YARD,record};
  root.AuroraGuardRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

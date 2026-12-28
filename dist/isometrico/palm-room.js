/* Grande Orquidário (0.53): a primeira sala grande do Capítulo II, sob a cúpula de vidro.
 *
 *   viveiro (canteiros e redomas) → lago partido pela passagem (porta norte) → rotunda das orquídeas → saída leste
 *
 * Na rotunda, uma das flores não é flor: a Orquídea Ceifeira, mini-chefe da luta por turnos (turn-battle.js),
 * dorme fechada entre as outras. Só ela abre a saída. Aqui ficam só os dados; o desenho está em palm-art.js. */
(function(root){
  'use strict';
  const MOSS=[92,170,128],MOON=[150,206,190],LAMP=[255,196,120],BLOOM=[214,120,160];
  // Tanques (x0, y0, x1, y1), rotunda e o ponto de onde a lua entra pela cúpula.
  const PONDS=[[384,176,704,268],[384,342,704,434]],RING={x:930,y:296,r:150},MOON_AT={x:948,y:282,r:122};
  const pond=([x0,y0,x1,y1])=>['hallPond',(x0+x1)/2,(y0+y1)/2,{r:0,blockers:null,footprint:{w:x1-x0,d:y1-y0},low:true,height:0}];
  const bed=(x,y,v=0)=>['hallBed',x,y,{v,r:0,footprint:{w:v?90:126,d:34},low:true,height:17}];
  const fern=(x,y,v=0,sway=0)=>['hallFern',x,y,{v,sway,r:8,height:96}];
  const orchid=(x,y,tint,sway=0)=>['hallOrchid',x,y,{tint,sway,r:8,height:52}];
  const cloche=(x,y,v=0)=>['hallCloche',x,y,{v,r:9,height:52}];
  const lily=(x,y,v)=>['hallLily',x,y,{v,r:0,blockers:[],height:0}];
  const tuft=(x,y,v)=>['hallTuft',x,y,{v,r:0,blockers:[],height:0}];
  const PALM={
    gx:1,gy:0,title:'Grande Orquidário',subtitle:'Nem toda flor está dormindo',doors:['w','n','e'],
    bounds:{x0:40,y0:72,x1:1120,y1:520},wallTop:126,doorAt:{w:300,n:560,e:300},roam:true,fixed:true,
    ambient:'#7f978c',theme:'palm',
    props:[
      // viveiro: canteiros em corredores, redomas acesas e a bancada de enxertia
      bed(160,214),bed(262,214,1),bed(160,392),bed(262,392,1),
      ['hallBench',214,132,{r:0,footprint:{w:86,d:38},height:34}],cloche(92,150),cloche(322,150,1),cloche(100,462,1),
      fern(68,104,0),fern(322,100,1,3),fern(74,500,1,5),['brazier',70,250],['urn',148,470],['urnSmall',166,482],['box',228,480],
      // lago: a Jardineira ainda rega; a passagem corre entre os dois tanques
      pond(PONDS[0]),pond(PONDS[1]),['hallGardener',560,212,{r:0,blockers:[],height:96}],
      lily(438,214,0),lily(660,232,2),lily(452,376,1),lily(544,400,4),lily(612,372,3),lily(676,408,2),
      fern(368,110,0,2),fern(736,104,1,6),fern(366,496,1,1),fern(648,508,0,4),['brazier',480,100],['brazier',640,100],
      ['pedestal',752,214,{record:'glass-orchids'}],
      // rotunda: as orquídeas em volta da que não é flor
      orchid(866,166,'lilas',0),orchid(944,140,'rosa',3),orchid(1032,170,'jade',6),orchid(1006,104,'rosa',2),orchid(1100,452,'lilas',5),
      orchid(752,476,'jade',1),orchid(812,226,'jade',4),orchid(786,424,'rosa',7),
      ['chest',1086,112],fern(820,104,0,5),['brazier',1104,214],
      tuft(300,470,0),tuft(94,336,1),tuft(360,300,2),tuft(730,330,3),tuft(790,470,1),tuft(1064,92,0),tuft(420,150,3),
    ],
    miniboss:{focus:[930,300],trigger:132,hero:[-132,40],pet:[-80,68],boss:[84,8],camera:[14,-28],gate:'e',warn:'Uma das flores guarda a passagem',
      adds:[{type:'espinheiro',slot:[-10,-34],from:[1080,170],first:2},{type:'esporeira',slot:[50,58],from:[1060,480],first:3}]},
    lights:[{x:MOON_AT.x,y:MOON_AT.y,z:6,radius:230,color:MOON},{x:92,y:150,z:26,radius:92,color:LAMP},{x:322,y:150,z:26,radius:92,color:MOSS},{x:100,y:462,z:26,radius:92,color:MOSS},
      {x:560,y:222,z:22,radius:150,color:MOON},{x:560,y:388,z:6,radius:130,color:MOSS},{x:214,y:300,z:30,radius:110,color:[96,120,104]},{x:1100,y:452,z:20,radius:80,color:BLOOM},{x:812,y:226,z:20,radius:80,color:MOSS}],
    spawns:[
      ['espinheiro',236,300,{wake:140,group:'viveiro'}],['esporeira',300,452,{wake:140,group:'viveiro'}],
      ['ceifeira',980,268],
      ['espinheiro',640,304,{wake:140,group:'lago'}],['mariposa',560,470,{wake:140,group:'lago'}],['esporeira',744,424,{wake:140,group:'lago'}],
    ],
  };
  const record={id:'glass-orchids',title:'Vinte e três orquídeas',place:'Grande Orquidário',
    text:'Contei as orquídeas da rotunda todas as noites, durante anos. Eram vinte e duas. Hoje contei vinte e três, e a mais bonita virou a cabeça quando eu passei.',
    tip:'Quando a Ceifeira se fecha em botão, ela recupera vida. Quebre as travas antes que a flor se abra.'};
  const api={PALM,PONDS,RING,MOON:MOON_AT,record};
  root.AuroraPalmRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

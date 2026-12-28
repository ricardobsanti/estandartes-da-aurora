/* Cisterna Funda (0.51): a segunda sala grande do Capítulo I, percorrida de cima para baixo.
 *
 *   patamar seco (porta norte) → floresta de colunas (poças da maré) → bacia do poço → comporta (saída oeste)
 *
 * No poço mora a Moreia-Lanterna, mini-chefe da luta por turnos (turn-battle.js). Só ela abre a saída.
 * Aqui ficam só os dados da sala; o desenho está em cistern-art.js. */
(function(root){
  'use strict';
  const COOL=[78,168,176],DAY=[72,116,120];
  // Bacia rasa onde a moreia nada, poço dela e claraboias por onde a luz cai (x, y, raio).
  const BASIN={x:272,y:752,r:170},WELL={x:349,y:640,r:34},SKY=[[196,300,30],[372,452,26],[300,700,40],[180,1002,24]];
  const column=(x,y)=>['hallCistern',x,y,{r:14,height:120}];
  const DEEP={
    gx:4,gy:1,title:'Cisterna Funda',subtitle:'Algo brilha no fundo do poço',doors:['n','w'],
    bounds:{x0:40,y0:72,x1:520,y1:1080},wallTop:126,doorAt:{n:256,w:984},roam:true,fixed:true,
    ambient:'#7f98a8',theme:'deep',
    pools:[[84,330,176,420],[318,350,438,410]],
    props:[
      // patamar seco: a chegada, com o aviso de quem cuidava da água
      ['brazier',150,108],['brazier',470,112],['pedestal',356,150,{record:'cistern'}],['box',76,150],['urn',84,206],['urnSmall',100,222],
      // floresta de colunas
      column(128,286),column(256,286),column(400,286),column(256,404),column(462,430),column(128,478),column(352,500),
      // bacia: o poço e duas colunas quebradas de vigia
      ['hallWell',WELL.x,WELL.y,{r:WELL.r+6,blockers:[[0,0,WELL.r+6]],height:14}],
      ['hallStump',86,604,{r:14,height:34}],['hallStump',486,800,{r:14,height:34}],['brazier',486,560],['brazier',70,900],
      // comporta: a manivela, a fonte e o baú
      ['hallValve',300,978,{r:13,height:44}],['fountain',392,1024,{healing:true,r:14}],['chest',476,980,{lootTable:'cisternChest'}],['brazier',108,1052],['urn',486,1052],['urnSmall',470,1060],
    ],
    miniboss:{focus:[250,703],trigger:128,hero:[-132,40],boss:[108,12],camera:[0,-34],gate:'w',warn:'A Moreia guarda a comporta',
      adds:[{type:'mariposa',slot:[22,-44],from:[500,560],first:2},{type:'mariposa',slot:[52,64],from:[500,700],first:3}]},
    lights:[...SKY.map(([x,y,r])=>({x,y,z:4,radius:r*3,color:DAY})),{x:130,y:375,z:4,radius:96,color:COOL},{x:378,y:380,z:4,radius:96,color:COOL},{x:256,y:92,z:34,radius:96,color:[255,186,104]},{x:392,y:1012,z:20,radius:120,color:[92,198,210]},{x:70,y:720,z:30,radius:120,color:COOL}],
    spawns:[
      ['cascudo',200,372,{wake:130,group:'colunas'}],['cascudo',330,440,{wake:130,group:'colunas'}],['eco',430,330,{wake:140,group:'colunas'}],
      ['moreia',WELL.x,WELL.y],
      ['mariposa',250,1020,{wake:140,group:'comporta'}],['eco',420,940,{wake:140,group:'comporta'}],
    ],
  };
  const api={DEEP,BASIN,WELL,SKY,inBasin:(x,y,pad=0)=>Math.hypot(x-BASIN.x,y-BASIN.y)<BASIN.r-pad};
  root.AuroraCisternRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Carvoaria Velha (0.58): a última sala grande do Capítulo III. O que a Clareira perdeu para o machado, aqui virou carvão.
 *
 *   pátio da lenha (entrada leste) → corredor dos três fornos → passagem entre as pilhas → roda de cinza → saída sul
 *
 * No meio da roda há um monte escuro, enrolado, que parece uma tora queimada: é a Serpente-Fornalha, mini-chefe da luta por turnos
 * (turn-battle.js). Só ela abre a saída. Aqui ficam só os dados; o desenho está em kiln-art.js. */
(function(root){
  'use strict';
  const BRASA=[255,132,60],CINZA=[150,132,128],FUNDA=[196,74,40];
  // Pilha comprida de lenha (eixo x), leira de brasas (vala que separa o pátio) e a roda de cinza da arena.
  const LIM={x0:40,y0:72,x1:940,y1:690},PILHA={y:300,x0:196,x1:607,fundo:26},LEIRA={x0:612,x1:676,y0:300,y1:LIM.y1,fundo:15},RODA={x:322,y:500,r:128};
  const FATIA=18,FORNOS=[[190,146,0],[352,146,1],[514,146,2]];
  const muro=(x0,y0,x1,y1,e={})=>['hallMuro',(x0+x1)/2,(y0+y1)/2,{r:0,blockers:null,footprint:{w:x1-x0,d:y1-y0},height:0,...e}];
  const solto=(kind,x,y,v,e={})=>[kind,x,y,{v,r:0,blockers:[],height:0,...e}];
  const forno=([x,y,v])=>['hallForno',x,y,{v,r:0,footprint:{w:112,d:104},height:v===2?50:96}];
  const queimada=(x,y,v)=>['hallQueimada',x,y,{v,r:12,height:v===3?54:120}],tocoPreto=(x,y,v)=>['hallTocoPreto',x,y,{v,r:15,height:22}];
  const KILN={
    gx:4,gy:1,title:'Carvoaria Velha',subtitle:'O fogo lembra quem o acendeu',doors:[],
    bounds:{...LIM},wallTop:126,doorAt:{e:196,s:212,n:460,w:380},roam:true,fixed:true,
    ambient:'#a08c84',theme:'kiln',mata:{biome:'cinza',ar:'ash',bays:{
      n:[[0,84,'queimada'],[84,170,'queimada'],[170,262,'cinzas'],[262,344,'queimada'],[344,474,'fumo'],[474,540,'queimada'],[540,600,'cinzas']],
      w:[[0,96,'queimada'],[96,200,'cinzas'],[200,300,'queimada'],[300,412,'queimada']]}},
    props:[
      ...FORNOS.map(forno),
      // pilha comprida entre os fornos e a roda: só se passa pela ponta oeste
      muro(PILHA.x0,PILHA.y-PILHA.fundo,PILHA.x1+4,PILHA.y,{low:true}),...Array.from({length:23},(_,i)=>['hallPilha',PILHA.x0+i*FATIA,PILHA.y,{i,r:0,blockers:[],height:0}]),
      // leira: vala comprida onde o carvão ainda queima
      muro(LEIRA.x0,LEIRA.y0-22,LEIRA.x1,LEIRA.y1,{low:true}),
      // pátio da lenha
      ['hallLenha',724,250,{v:0,r:0,footprint:{w:84,d:28},height:30}],['hallLenha',850,120,{v:0,r:0,footprint:{w:84,d:28},height:30}],['hallLenha',884,470,{v:1,r:0,footprint:{w:28,d:84},height:30}],
      ['hallCarroca',776,392,{r:0,footprint:{w:92,d:46},height:34}],['hallSacos',712,140,{v:0,r:22,height:26}],['hallSacos',742,316,{v:1,r:15,height:20}],['hallMonte',846,318,{v:0,r:28,height:28}],
      ['chest',896,632,{lootTable:'kilnChest'}],['hallPa',800,560,{r:5,height:20}],solto('hallBroto',858,600,0),
      queimada(726,476,0),queimada(740,632,1),queimada(640,112,3),tocoPreto(828,500,1),['hallCaida',800,664,{v:0,r:0,footprint:{w:96,d:22},height:16}],
      // corredor dos fornos
      ['hallMonte',92,120,{v:0,r:26,height:28}],['hallSacos',432,232,{v:1,r:14,height:20}],['pedestal',276,232,{record:'kiln'}],['hallPa',596,226,{r:5,height:20}],
      queimada(70,226,2),
      // roda de cinza
      tocoPreto(150,392,0),tocoPreto(512,374,1),['hallCaida',84,520,{v:1,r:0,footprint:{w:22,d:96},height:16}],['hallMonte',538,612,{v:1,r:27,height:28}],
      queimada(92,650,0),queimada(560,456,2),queimada(66,372,3),solto('hallGalhada',112,592,0),solto('hallGalhada',470,650,0),tocoPreto(420,664,0),
    ],
    miniboss:{focus:[RODA.x,RODA.y],trigger:122,hero:[-104,14],pet:[-72,58],boss:[88,4],camera:[-22,0],gate:'s',warn:'A Serpente-Fornalha guarda a passagem',
      adds:[{type:'fagulha',slot:[-8,-38],from:[540,390],first:2},{type:'fagulha',slot:[62,74],from:[560,660],first:3}]},
    lights:[{x:RODA.x,y:RODA.y,z:6,radius:230,color:CINZA,soft:true},{x:322,y:214,z:16,radius:150,color:BRASA},{x:352,y:120,z:80,radius:90,color:FUNDA,soft:true},
      {x:644,y:390,z:2,radius:130,color:FUNDA,soft:true},{x:644,y:520,z:2,radius:130,color:FUNDA,soft:true},{x:644,y:640,z:2,radius:120,color:FUNDA,soft:true},{x:538,y:612,z:22,radius:110,color:BRASA},
      {x:560,y:84,z:46,radius:150,color:[214,110,64],soft:true},{x:820,y:200,z:20,radius:130,color:CINZA,soft:true},{x:880,y:610,z:20,radius:110,color:CINZA,soft:true},{x:120,y:250,z:20,radius:110,color:CINZA,soft:true}],
    spawns:[
      ['fagulha',780,190,{wake:150,group:'patio'}],['fagulha',800,452,{wake:140,group:'fundo'}],['tocoVivo',856,560,{wake:140,group:'fundo'}],
      ['fagulha',470,250,{wake:140,group:'fornos'}],['fagulha',206,250,{wake:140,group:'fornos'}],['javaliCasca',120,290,{wake:130,group:'fornos'}],
      ['fornalha',391,444],
    ],
  };
  const record={id:'forest-kiln',title:'O que sobrou do fogo',place:'Carvoaria Velha',
    text:'Queimaram onze carvalhos em nove noites. Na décima, os bichos já não tinham para onde olhar, e a cobra comeu os olhos deles, um por um, para que a luz não se perdesse. O forno do meio nunca mais apagou.'};
  // Beira da leira, sinuosa. lado 0 é a oeste, 1 a leste.
  const beira=(lado,y)=>lado?LEIRA.x1-4+4*Math.sin(y*.041+1)+3*Math.sin(y*.11):LEIRA.x0+4-4*Math.sin(y*.036)-3*Math.sin(y*.097+2);
  const surface=()=>'soil';
  const api={FATIA_TELA:12,KILN,PILHA,LEIRA,RODA,FORNOS,LIM,beira,surface,record};
  root.AuroraKilnRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

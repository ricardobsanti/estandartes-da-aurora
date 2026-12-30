/* Vila Soterrada (Capítulo IV): a primeira sala grande da Montanha do Silêncio. A avalanche passou por cima de tudo, menos da praça redonda.
 *
 *   portão leste → rua da vila, com a fonte quente, o lago gelado e as casas → ponte partida → praça-bastião → margem oeste → saída
 *
 * A ponte não tem alavanca: a água da fonte corre pelas calhas de pedra enquanto houver fogo por perto e vira gelo quando não há. Só existem
 * duas chamas para cinco braseiros (chapter-mountain.js). Na praça dorme um monte de neve com um lampião aceso: o Carneiro-Avalanche,
 * mini-chefe da luta por turnos (turn-battle.js). Aqui ficam só os dados; o desenho está em snowbound-art.js. */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LUAR=[120,156,214],GELO=[92,150,206];
  const LIM={x0:40,y0:72,x1:1060,y1:660},RODA={x:488,y:366,r:128},FUNDO=66;
  const PONTE=[312,332,384,400],VAO=[604,330,676,402];                                  // ponte inteira, a oeste, e o vão que o gelo fecha
  const LAGO={x:880,y:430,a:74,b:58};                                                     // lago gelado, onde se escorrega
  const FONTE={x:960,y:126};
  // Calhas: cada trecho é uma linha quebrada, da fonte para o fim. O desenho e o enigma usam a mesma lista.
  const CALHAS={fonte:[[960,150],[960,214]],a:[[960,214],[960,262],[872,262]],ralo:[[872,262],[872,336]],c:[[872,262],[792,262]],vao:[[792,262],[732,262],[732,366],[676,366]]};
  const RALO=[872,342];
  // Braseiros: o nome diz qual trecho cada um aquece; "bau" fica ao lado do casulo de gelo.
  const FOGOS={a:[984,214,false],b:[896,304,true],c:[792,238,false],d:[704,322,true],bau:[968,588,false]};
  const muro=([x0,y0,x1,y1],e={})=>['hallMuro',(x0+x1)/2,(y0+y1)/2,{r:0,blockers:null,footprint:{w:x1-x0,d:y1-y0},height:0,...e}];
  const solto=(kind,x,y,v,e={})=>[kind,x,y,{v,r:0,blockers:[],height:0,...e}];
  const pinheiro=(x,y,v)=>['hallPinheiro',x,y,{v,r:v===2?8:12,height:[150,120,86][v]}],rocha=(x,y,v)=>['hallRocha',x,y,{v,r:[19,12,7][v],height:[34,20,12][v]}];
  const poste=(x,y)=>['hallPoste',x,y,{r:5,height:60}],lembranca=(x,y,v)=>['hallLembranca',x,y,{v,r:0,footprint:{w:44,d:36},height:[70,52,40][v]}];
  const braseiro=(id)=>['hallBraseiro',FOGOS[id][0],FOGOS[id][1],{fogo:id,lit:FOGOS[id][2],r:8,height:30}];
  const casa=(x,y,v,w=100,d=76)=>['hallMorada',x,y,{v,r:0,footprint:{w,d},height:[96,70,84][v]}];
  const VILA={
    gx:0,gy:-2,title:'Vila Soterrada',subtitle:'Só a praça ficou de fora da neve',doors:['e','w'],
    bounds:{...LIM},wallTop:126,doorAt:{e:440,w:366},roam:true,fixed:true,
    ambient:'#8092b0',theme:'snowbound',neve:{degraus:'encosta'},
    props:[
      muro(VAO,{low:true,vao:true}),
      // rua da vila
      ['hallFonte',FONTE.x,FONTE.y,{r:0,footprint:{w:64,d:52},height:50}],...Object.keys(FOGOS).map(braseiro),
      casa(800,132,0),casa(766,560,1,104,80),casa(1002,664,2,1,1),
      ['hallTreno',1016,320,{r:0,footprint:{w:52,d:24},height:20}],['hallVaral',1010,214,{r:0,blockers:[],height:0}],
      poste(1022,396),poste(716,470),poste(872,196),
      solto('hallCerca',700,118,0),solto('hallCerca',700,196,1),
      ['hallCasulo',930,612,{r:0,footprint:{w:44,d:34},height:34}],lembranca(700,520,2),
      pinheiro(1026,96,1),pinheiro(882,96,0),pinheiro(1030,560,2),pinheiro(870,640,1),rocha(690,640,0),rocha(1034,618,1),rocha(716,86,2),rocha(812,470,2),rocha(948,500,2),
      // praça
      ['hallPilar',378,314,{v:0,r:12,height:56}],['hallPilar',494,251,{v:1,r:12,height:50}],
      // margem oeste: o que a neve ainda guarda
      casa(126,150,1,104,80),casa(118,560,2),['pedestal',262,116,{record:'village'}],lembranca(214,236,0),lembranca(262,560,1),poste(84,316),poste(84,420),
      pinheiro(222,92,0),pinheiro(300,196,2),pinheiro(64,250,1),pinheiro(296,634,0),pinheiro(214,640,2),pinheiro(64,474,2),rocha(292,300,1),rocha(196,470,2),rocha(306,470,0),rocha(188,340,2),
    ],
    miniboss:{focus:[RODA.x,RODA.y],trigger:112,hero:[-104,14],pet:[-58,46],boss:[88,4],camera:[-22,0],gate:'w',warn:'O Carneiro-Avalanche guarda a passagem',
      adds:[{type:'boneco',slot:[-8,-38],from:[300,250],first:2},{type:'apagavelas',slot:[22,52],from:[300,480],first:3}]},
    lights:[{x:RODA.x,y:RODA.y,z:8,radius:210,color:LUAR,soft:true},{x:FONTE.x,y:FONTE.y,z:14,radius:120,color:[120,206,214]},
      {x:1030,y:396,z:52,radius:130,color:FOGO},{x:724,y:470,z:52,radius:120,color:FOGO},{x:880,y:196,z:52,radius:110,color:FOGO},{x:92,y:316,z:52,radius:120,color:FOGO},{x:92,y:420,z:52,radius:120,color:FOGO},
      {x:800,y:182,z:20,radius:90,color:FOGO},{x:214,y:236,z:26,radius:110,color:GELO,soft:true},{x:262,y:560,z:22,radius:100,color:GELO,soft:true},{x:700,y:520,z:18,radius:90,color:GELO,soft:true},{x:LAGO.x,y:LAGO.y,z:6,radius:130,color:LUAR,soft:true},
      {x:488,y:140,z:-30,radius:170,color:GELO,soft:true},{x:488,y:590,z:-30,radius:170,color:GELO,soft:true}],
    spawns:[
      ['boneco',856,350,{wake:150,group:'rua'}],['apagavelas',744,300,{wake:170,group:'rua'}],
      ['boneco',836,540,{wake:140,group:'casulo'}],['boneco',760,460,{wake:130,group:'casulo'}],
      ['boneco',160,300,{wake:150,group:'oeste'}],['apagavelas',214,420,{wake:150,group:'oeste'}],['boneco',206,520,{wake:140,group:'oeste'}],
      ['carneiro',500,360],
    ],
  };
  const record={id:'mountain-village',title:'A última carta da vila',place:'Vila Soterrada',
    text:'Paramos de ouvir os sinos na terça-feira. Na quarta, ninguém lembrava que havia sinos. Hoje a montanha desceu, e eu escrevo depressa, porque já não sei para quem.'};

  const onda=(v,s)=>4+2.6*Math.sin(v*.041+s)+1.8*Math.sin(v*.113+s*2.3);
  const dentro=([x0,y0,x1,y1],x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  const praca=(x,y)=>Math.hypot(x-RODA.x,y-RODA.y)<RODA.r,ponte=(x,y)=>dentro(PONTE,x,y);
  const terra=(x,y)=>x<330+onda(y,1)||x>670-onda(y,3)||praca(x,y);
  const abismo=(x,y)=>!terra(x,y)&&!ponte(x,y);
  const gelo=(room,x,y)=>((x-LAGO.x)/LAGO.a)**2+((y-LAGO.y)/LAGO.b)**2<1||!!room?.neve?.ponte&&room.neve.ponte>=1&&dentro(VAO,x,y)&&!praca(x,y);
  // Onde não se pisa: a garganta inteira, menos a praça, a ponte de pedra e a de gelo, quando existe.
  const vazio=(room,x,y,r)=>{
    if(x<322-r||x>680+r)return false;const firme=(a,b)=>terra(a,b)||dentro([PONTE[0],PONTE[1]+2,PONTE[2],PONTE[3]-2],a,b)||room.neve?.ponte>=1&&dentro(VAO,a,b);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;if(!firme(x+Math.cos(a)*r,y+Math.sin(a)*r))return true;}return!firme(x,y);
  };
  const surface=(x,y,room)=>gelo(room,x,y)?'ice':praca(x,y)||ponte(x,y)?'stone':'snow';
  const api={VILA,LIM,RODA,PONTE,VAO,LAGO,FONTE,CALHAS,RALO,FOGOS,FUNDO,terra,praca,ponte,abismo,gelo,vazio,surface,record,dentro};
  root.AuroraSnowboundRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

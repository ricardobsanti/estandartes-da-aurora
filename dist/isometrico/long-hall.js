/* Salão das Correntes, a primeira sala grande do Capítulo I (0.51): quase cinco telas, em que a câmera
 * acompanha a Aurora (room-camera.js). O salão é percorrido no sentido do comprimento:
 *
 *   vestíbulo → galeria das colunas (poça) → corredor das lanças → arena → mirante (fonte e baú)
 *
 * Na arena dorme o Ermitão do Arquivo, mini-chefe da luta por turnos (0.49, turn-battle.js).
 *
 * As portas não trancam (roam) e os inimigos esperam a Aurora chegar perto (wake), em grupos que
 * acordam juntos. A porta leste só abre quando o Ermitão cai.
 *
 * build() monta os andares de teste: sala.html?prototipo=salao traz só o Arquivo e o salão;
 * ?prototipo=cisterna abre o Capítulo I já na Cisterna Funda, e ?prototipo=orquidario, o Capítulo II no
 * Grande Orquidário (?prototipo=adega, na Galeria das Vinhas). */
(function(root){
  'use strict';
  const D=root.AuroraDungeon||require('../masmorra/dungeon.js');
  const Chapter=()=>root.AuroraChapter||require('./chapter.js');
  // O Ermitão (mini-chefe por turnos) precisa do seu ajuste de criatura; no node, carrega a batalha junto.
  if(!root.AuroraTurnBattle&&typeof require==='function')require('./turn-battle.js');
  const COOL=[86,176,186];
  const HALL={
    gx:1,gy:0,title:'Salão das Correntes',subtitle:'Algo dorme no fim',doors:['w','e'],
    bounds:{x0:40,y0:72,x1:1240,y1:504},wallTop:126,doorAt:{w:192,e:384},roam:true,fixed:true,
    ambient:'#8f98b4',theme:'hall',
    pools:[[404,236,600,342]],
    traps:[{x:676,y:288,w:36,d:420,offset:0}],
    props:[
      // vestíbulo: o globo no centro, estantes soltas e mesas de leitura
      ['hallGlobe',186,292,{r:18,blockers:[[0,0,18]],height:60}],['brazier',104,108],['brazier',84,472],['pedestal',150,132,{record:'hall'}],
      ['hallDesk',250,128,{r:14,blockers:[[-7,0,11],[7,0,11]],height:26}],
      ['hallShelf',288,392,{r:16,blockers:[[-28,0,10],[-10,0,10],[8,0,10],[26,0,10]],height:50}],['hallShelf',206,440,{r:16,blockers:[[-28,0,10],[-10,0,10],[8,0,10],[26,0,10]],height:50}],
      ['hallPillar',318,120,{r:13,height:110}],['hallPillar',318,470,{r:13,height:110}],
      // galeria alagada: a ossada da baleia sobre a poça
      ...[416,452,488,524,560,592].flatMap((x,i)=>[['hallRib',x,364,{front:true,y0:212,y1:364,top:92-Math.abs(i-1.5)*9,r:6,height:20}],['hallRib',x,212,{front:false,y0:212,y1:364,top:92-Math.abs(i-1.5)*9,r:6,height:20}]]),
      ['hallSpine',404,288,{x2:626,z:88,r:0,blockers:[],height:4}],['hallSkull',372,300,{r:16,blockers:[[-6,0,15],[14,0,13]],height:34}],
      ['hallBoat',556,424,{r:16,blockers:[[-24,0,11],[-6,0,13],[12,0,13],[28,0,9]],height:22}],['coral',408,452,{big:true}],
      ['hallPillar',634,120,{r:13,height:110}],['hallPillar',634,470,{r:13,height:110}],
      // arena: correntes presas ao chão e à parede
      ['hallChain',1036,150,{tx:1056,tz:100,sag:12,r:9,height:20}],
      ['brazier',800,474],['brazier',1012,474],['brazier',884,96],
      // mirante: farol, fonte e baú
      ['hallPillar',1052,112,{r:13,height:110}],['hallLight',1190,176,{r:17,blockers:[[0,0,17]],height:80}],
      ['fountain',1112,98,{healing:true,r:14}],['chest',1192,290],['brazier',1218,470],
      ['box',1060,470],
    ],
    // Arena do mini-chefe: centro da cena, raio que desperta o Ermitão e posições na tela (pixels a
    // partir do centro): a Aurora à frente e à esquerda, os inimigos ao fundo e à direita.
    miniboss:{focus:[900,292],trigger:150,hero:[-132,40],boss:[108,12],camera:[0,-26],gate:'e',warn:'O Ermitão guarda a passagem',
      adds:[{slot:[0,-22],from:[1050,450],first:2},{slot:[34,58],from:[1090,230],first:3}]},
    lights:[{x:500,y:288,z:4,radius:130,color:COOL},{x:417,y:96,z:24,radius:96,color:COOL},{x:566,y:92,z:34,radius:120,color:[84,200,206]},{x:298,y:92,z:40,radius:96,color:[255,186,104]},{x:940,y:150,z:40,radius:120,color:[110,86,84]},{x:1190,y:176,z:40,radius:170,color:[255,228,160]},{x:1104,y:110,z:20,radius:126,color:[92,198,210]}],
    spawns:[
      ['mariposa',520,300,{wake:150,group:'galeria'}],
      // O Ermitão dorme na arena; a luta com ele é por turnos (turn-battle.js).
      ['ermitao',930,250],
      ['mariposa',1110,180,{wake:150,group:'mirante'}],['mariposa',1150,392,{wake:150,group:'mirante'}],
    ],
  };
  function build(w,archive){
    const Ch=Chapter();
    if(['acampamento','estufa'].includes(w.prototype)){const mata=w.prototype==='acampamento';Ch.build(w,archive,mata?'forest':'glasshouse');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id===(mata?'lanternCamp':'camp'));if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(['vila','montanha','ninho','campanario'].includes(w.prototype)){(root.AuroraMountain||require('./chapter-mountain.js')).build(w,archive);if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='labirinto'){(root.AuroraLab||require('./lab-rules.js')).build(w);if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='aldeia'){Ch.build(w,archive,'forest');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='hamlet');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='carvoaria'){Ch.build(w,archive,'forest');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='kiln');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='clareira'){Ch.build(w,archive,'forest');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='grove');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='guarda'){Ch.build(w,archive,'glasshouse');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='antechamber');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='adega'){Ch.build(w,archive,'glasshouse');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='vines');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='orquidario'){Ch.build(w,archive,'glasshouse');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='trellis');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    if(w.prototype==='cisterna'){Ch.build(w,archive,'archive');w.floor.start=[...w.floor.rooms.values()].find(r=>r.id==='cistern');if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];return;}
    Object.assign(archive,{id:'archive',theme:'archive',doors:{e:true},subtitle:'Sob a maré',lights:archive.lights||[]});
    const hall=Ch.makeRoom('hall',{...HALL,doors:['w'],miniboss:{...HALL.miniboss,gate:null}});
    const rooms=new Map([[D.key(0,0),archive],[D.key(1,0),hall]]);
    w.floor={id:'archive',seed:4801,randomized:false,rooms,start:hall,exit:null,label:'Salão das Correntes · Protótipo',chapter:true,difficulty:Ch.DIFFICULTY.archive,prototype:'salao'};
    w.recordCatalog=[archive.props.find(p=>p.record)?.record,Ch.records.hall].filter(Boolean);
    // Na sala de teste a Aurora já sabe as técnicas de brasa e de gelo.
    if(w.hero?.learnedSkills)w.hero.learnedSkills=['whirlwind','frost'];
    w.hazards=[];
    w.tide={level:0,phase:'low',t:0,wet:(x,y)=>Ch.wet(w,x,y)};
  }
  const api={HALL,build};
  root.AuroraLongHall=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

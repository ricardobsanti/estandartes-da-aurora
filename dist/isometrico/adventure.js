/* Hand-composed five-room exploration. The previous chamber remains ?camara=1. */
(function(root){
  'use strict';
  const params=new URLSearchParams(location.search);
  // Historical query parameters now open the same fixed presentation.
  const I=root.AuroraIso,D=root.AuroraDungeon,C=root.AuroraCombat;
  I.isAdventure=true;I.title='As Criptas de Véspera';I.playLabel='Explorar as criptas';
  document.title=I.title+' — Estandartes da Aurora';
  document.querySelector('#intro h1').textContent=I.title;
  document.querySelector('#intro section > p').textContent='Explore cinco ambientes conectados, encontre os tesouros da cisterna e dissipe os guardiões do altar final. As passagens de uma sala de combate abrem quando ela é limpa.';
  document.querySelector('#summary small').textContent='FIM DA JORNADA';document.getElementById('again').textContent='Nova jornada';
  // Coordenadas de projeto (sala 288×224) levadas ao tamanho atual da sala.
  const M=root.AuroraIsoScenery.map;
  const piece=(kind,x,y,extra={})=>{const [mx,my]=M(x,y);return D.piece(kind,mx,my,extra);};
  const scenery=(kind,x,y,r=0,extra={})=>piece(kind,x,y,{r,blockers:r?[[0,-3,r]]:undefined,floor:!r,...extra});
  function room(gx,gy,title,short,theme,type,props,spawns=[]){return {gx,gy,title,short,isoTheme:theme,type,template:theme,depth:gx-gy,doors:{},props,spawns:spawns.map(s=>{const [x,y]=M(s.x,s.y);return {...s,x,y};}),cleared:type==='start',visited:false,loot:[]};}
  function makeFloor(){
    const entry=room(0,0,'Pórtico da Vigília','Vigília','entry','start',[
      piece('pedestal',67,99),piece('column',110,156),piece('column',248,156),piece('chest',278,248),piece('urnSmall',60,250),scenery('brazier',278,108,8),scenery('plaque',92,228,7),
      piece('rubble',238,210),scenery('fern',52,132),piece('urnSmall',298,236),scenery('fern',300,150),piece('urn',46,264),piece('columnBroken',220,90)
    ]);
    const gallery=room(1,0,'Galeria das Correntes','Galeria','gallery','combat',[
      scenery('arch',176,164,0,{floor:false,blockers:[[-20,-3,7],[20,-3,7]],r:7}),piece('columnBroken',80,237),scenery('lantern',274,98,6),piece('urn',277,238),scenery('vault',89,99,10),scenery('brazier',275,262,8),
      piece('rubble',212,100),scenery('fern',300,196),piece('urnSmall',258,262),piece('rubble',58,186),scenery('plaque',130,82,7)
    ],[{type:'eco',x:92,y:118},{type:'eco',x:249,y:210},{type:'sentinela',x:266,y:132}]);
    const cistern=room(0,-1,'Cisterna das Raízes','Cisterna','cistern','start',[
      scenery('fountain',103,139,17),scenery('spout',262,101,11),scenery('fern',70,220),scenery('fern',255,249),scenery('fern',195,94),piece('chest',273,252),scenery('plaque',83,248,7),scenery('lantern',286,127,6),
      scenery('fern',128,266),piece('rubble',150,250),scenery('fern',56,96),piece('urnSmall',296,206)
    ]);
    const ossuary=room(1,-1,'Ossuário dos Nomes','Ossuário','ossuary','combat',[
      piece('sarc',92,132),piece('sarc',251,230),piece('column',248,110),scenery('lantern',67,236,6),scenery('plaque',83,259,7),piece('urnSmall',277,252),scenery('vault',77,100,10),
      piece('rubble',205,252),piece('urnSmall',300,272),piece('urn',120,272),piece('columnBroken',300,88),scenery('fern',52,170)
    ],[{type:'eco',x:170,y:130},{type:'eco',x:125,y:229},{type:'sentinela',x:272,y:159}]);
    const sanctum=room(2,-1,'Santuário da Maré','Santuário','sanctum','exit',[
      piece('pedestal',251,106),piece('column',116,124),piece('column',249,232),scenery('brazier',91,248,8),scenery('brazier',281,122,8),scenery('desk',177,99,11),scenery('fern',279,253),
      piece('urnSmall',62,96),piece('rubble',130,200),scenery('fern',52,270)
    ],[{type:'eco',x:171,y:150},{type:'eco',x:248,y:186},{type:'sentinela',x:276,y:149}]);
    const link=(a,d,b)=>{a.doors[d]=true;b.doors[D.OPPOSITE[d]]=true;};
    link(entry,'e',gallery);link(entry,'n',cistern);link(cistern,'e',ossuary);link(gallery,'n',ossuary);link(ossuary,'e',sanctum);
    // Abandoned supplies form small, purposeful groups beside the walls.
    // They are real breakable obstacles, using the existing box collision and loot.
    const supplies=[
      [entry,[[72,79,'crate'],[87,83,'barrel'],[285,178,'barrel']]],
      [gallery,[[48,105,'crate'],[62,111,'crate'],[290,156,'barrel']]],
      [cistern,[[291,278,'barrel'],[277,278,'crate']]],
      [ossuary,[[294,203,'crate'],[55,275,'barrel']]],
      [sanctum,[[300,85,'crate'],[284,83,'barrel']]]
    ];
    for(const [r,items]of supplies)for(const [x,y,ruinSprite]of items)r.props.push(piece('box',x,y,{ruinSprite}));
    for(const [r,items]of [[entry,[[46,155,'rock2']]],[cistern,[[48,193,'rock'],[298,167,'rock2']]],[gallery,[[302,216,'rock2']]],[ossuary,[[48,199,'stones']]],[sanctum,[[303,265,'rock']]]]){
      for(const [x,y,ruinSprite]of items)r.props.push(piece('rubble',x,y,{ruinSprite,r:9,blockers:[[0,-5,9]]}));
    }
    const rooms=new Map([entry,gallery,cistern,ossuary,sanctum].map(r=>[D.key(r.gx,r.gy),r]));
    return {seed:13031,rooms,start:entry,exit:sanctum};
  }
  I.prepareWorld=function(world){
    world.floor=makeFloor();world.adventure=true;world.trial=false;
    C.enterRoom(world,world.floor.start,null);[world.hero.x,world.hero.y]=M(176,248);world.hero.face='up';world.finished=false;
    I.cache.clear();I.camera.zoom=1;I.camera.lastTime=0;
  };
  I.makeAdventureFloor=makeFloor;
  // Cartão da sala: aparece ao entrar (nome, progresso, destinos) e some sozinho.
  const card=document.createElement('div');card.id='roomCard';card.setAttribute('aria-live','polite');
  card.innerHTML='<small id="roomStep"></small><strong id="roomName"></strong><span id="roomRoute"></span>';
  document.getElementById('stage').append(card);
  const compass={n:'norte',e:'leste',s:'sul',w:'oeste'};
  let lastRoom=null,lastCleared=null,hideTimer=0;
  function show(world,note){
    const visited=[...world.floor.rooms.values()].filter(r=>r.visited).length,count=world.enemies.filter(e=>e.dying<0).length;
    document.getElementById('roomStep').textContent='Sala '+visited+' de 5';
    document.getElementById('roomName').textContent=world.room.title;
    document.getElementById('roomRoute').textContent=note||(count?'Dissipe os '+count+' guardiões para abrir as passagens.':world.portal?'Aproxime-se do portal para concluir a jornada.':'Passagens: '+Object.keys(world.room.doors).map(d=>D.neighbor(world.floor,world.room,d).short+' ('+compass[d]+')').join(' · '));
    card.classList.remove('show');void card.offsetWidth;card.classList.add('show');
    clearTimeout(hideTimer);hideTimer=setTimeout(()=>card.classList.remove('show'),3600);
  }
  I.onFrame=function(world){
    if(world.room!==lastRoom){lastRoom=world.room;lastCleared=world.room.cleared;show(world);return;}
    if(world.room.cleared&&!lastCleared){lastCleared=true;setTimeout(()=>show(world),900);}
  };
})(window);

/* Hand-composed five-room exploration. The previous chamber remains ?camara=1. */
(function(root){
  'use strict';
  const params=new URLSearchParams(location.search);
  if(params.has('camara')||params.has('expedicao'))return;
  const I=root.AuroraIso,D=root.AuroraDungeon,C=root.AuroraCombat;
  I.isAdventure=true;I.title='As Criptas de Véspera';I.playLabel='Explorar as criptas';
  document.title=I.title+' — Estandartes da Aurora';
  document.querySelector('#intro h1').textContent=I.title;
  document.querySelector('#intro section > p').textContent='Explore cinco ambientes conectados, encontre os tesouros da cisterna e dissipe os guardiões do altar final. As passagens de uma sala de combate abrem quando ela é limpa.';
  document.querySelector('#summary small').textContent='FIM DA JORNADA';document.getElementById('again').textContent='Nova jornada';
  const piece=(kind,x,y,extra={})=>D.piece(kind,x,y,extra);
  const scenery=(kind,x,y,r=0,extra={})=>piece(kind,x,y,{r,blockers:r?[[0,-3,r]]:undefined,floor:!r,...extra});
  function room(gx,gy,title,short,theme,type,props,spawns=[]){return {gx,gy,title,short,isoTheme:theme,type,template:theme,depth:gx-gy,doors:{},props,spawns,cleared:type==='start',visited:false,loot:[]};}
  function makeFloor(){
    const entry=room(0,0,'Pórtico da Vigília','Vigília','entry','start',[
      piece('pedestal',67,99),piece('column',110,156),piece('column',248,156),piece('chest',278,248),piece('urnSmall',60,250),scenery('brazier',278,108,8),scenery('plaque',92,228,7)
    ]);
    const gallery=room(1,0,'Galeria das Correntes','Galeria','gallery','combat',[
      scenery('arch',176,164,0,{floor:false,blockers:[[-20,-3,7],[20,-3,7]],r:7}),piece('columnBroken',80,237),scenery('lantern',274,98,6),piece('urn',277,238),scenery('vault',89,99,10),scenery('brazier',275,262,8)
    ],[{type:'eco',x:92,y:118},{type:'eco',x:249,y:210},{type:'sentinela',x:266,y:132}]);
    const cistern=room(0,-1,'Cisterna das Raízes','Cisterna','cistern','start',[
      scenery('fountain',103,139,17),scenery('spout',262,101,11),scenery('fern',70,220),scenery('fern',255,249),scenery('fern',195,94),piece('chest',273,252),scenery('plaque',83,248,7),scenery('lantern',286,127,6)
    ]);
    const ossuary=room(1,-1,'Ossuário dos Nomes','Ossuário','ossuary','combat',[
      piece('sarc',92,132),piece('sarc',251,230),piece('column',248,110),scenery('lantern',67,236,6),scenery('plaque',83,259,7),piece('urnSmall',277,252),scenery('vault',77,100,10)
    ],[{type:'eco',x:170,y:130},{type:'eco',x:125,y:229},{type:'sentinela',x:272,y:159}]);
    const sanctum=room(2,-1,'Santuário da Maré','Santuário','sanctum','exit',[
      piece('pedestal',251,106),piece('column',116,124),piece('column',249,232),scenery('brazier',91,248,8),scenery('brazier',281,122,8),scenery('desk',177,99,11),scenery('fern',279,253)
    ],[{type:'eco',x:171,y:150},{type:'eco',x:248,y:186},{type:'sentinela',x:276,y:149}]);
    const link=(a,d,b)=>{a.doors[d]=true;b.doors[D.OPPOSITE[d]]=true;};
    link(entry,'e',gallery);link(entry,'n',cistern);link(cistern,'e',ossuary);link(gallery,'n',ossuary);link(ossuary,'e',sanctum);
    const rooms=new Map([entry,gallery,cistern,ossuary,sanctum].map(r=>[D.key(r.gx,r.gy),r]));
    return {seed:13031,rooms,start:entry,exit:sanctum};
  }
  I.prepareWorld=function(world){
    world.floor=makeFloor();world.adventure=true;world.trial=false;
    C.enterRoom(world,world.floor.start,null);world.hero.x=176;world.hero.y=248;world.hero.face='up';world.finished=false;
    I.cache.clear();I.camera.zoom=1;I.camera.lastTime=0;
  };
  I.makeAdventureFloor=makeFloor;
  const bar=document.createElement('div');bar.id='isoTrialBar';bar.className='adventureBar';
  bar.innerHTML='<div><strong id="isoPlace">As Criptas de Véspera</strong><span id="isoRoute">Explore a entrada.</span></div><button id="isoReset" type="button">Nova jornada</button><a href="?camara=1">Câmara anterior</a>';
  document.getElementById('stage').append(bar);
  document.getElementById('isoReset').onclick=()=>root.auroraDungeon&&root.auroraDungeon.start();
  const compass={n:'nordeste',e:'sudeste',s:'sudoeste',w:'noroeste'};
  let last='';
  I.onFrame=function(world){
    const count=world.enemies.filter(e=>e.dying<0).length,visited=[...world.floor.rooms.values()].filter(r=>r.visited).length;
    const signature=world.room.title+'|'+count+'|'+world.room.cleared+'|'+visited;
    if(last===signature)return;last=signature;
    document.getElementById('isoPlace').textContent=world.room.title+' · '+visited+'/5';
    document.getElementById('isoRoute').textContent=count?'Dissipe os '+count+' guardiões para abrir as passagens.':world.portal?'Aproxime-se do portal para concluir a jornada.':Object.keys(world.room.doors).map(d=>D.neighbor(world.floor,world.room,d).short+' ('+compass[d]+')').join(' · ');
  };
})(window);

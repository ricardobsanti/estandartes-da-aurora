/* One curated room for visual/control evaluation. ?expedicao=1 retains the old run. */
(function(root){
  'use strict';
  const I=root.AuroraIso,D=root.AuroraDungeon,C=root.AuroraCombat;
  const trial=!new URLSearchParams(location.search).has('expedicao');
  I.isTrial=trial;
  if(!trial)return;
  I.title='Câmara da Vigília';I.playLabel='Entrar na câmara';
  I.prepareWorld=function(world){
    const room=world.floor.start,x0=D.INNER.x0,y0=D.INNER.y0,x1=D.INNER.x1,y1=D.INNER.y1;
    room.doors={};room.type='start';room.cleared=true;room.visited=true;room.template='vigilia';
    room.props=[
      D.piece('pedestal',x0+35,y0+35),
      D.piece('column',x0+78,y0+92),D.piece('column',x1-72,y0+92),
      D.piece('sarc',x0+46,y1-72),
      D.piece('urn',x1-36,y0+35),D.piece('urnSmall',x0+28,y1-34),
      D.piece('chest',x1-34,y1-38)
    ];
    room.spawns=[];room.loot=[];
    world.floor.rooms=new Map([[D.key(0,0),room]]);world.floor.exit=room;
    C.enterRoom(world,room,null);
    world.hero.x=(x0+x1)/2;world.hero.y=y1-40;world.hero.face='up';world.trial=true;
    I.cache.clear();if(I.camera){I.camera.zoom=1;I.camera.lastTime=0;}
  };
  I.startEncounter=function(world){
    if(!world||world.enemies.length||world.hero.hp<=0)return false;
    const r=world.room,h={x:world.hero.x,y:world.hero.y};
    const candidates=[{type:'eco',x:D.INNER.x0+45,y:D.INNER.y0+75},{type:'eco',x:D.INNER.x1-65,y:D.INNER.y1-100},{type:'sentinela',x:D.INNER.x1-48,y:D.INNER.y0+55}];
    r.spawns=candidates.filter(p=>!D.blockedLocal(r,p.x,p.y,12,true));
    r.type='combat';r.cleared=false;world.hero.hp=world.hero.maxHp;world.finished=false;
    C.enterRoom(world,r,null);world.hero.x=h.x;world.hero.y=h.y;world.grace=1.5;
    return true;
  };
  const bar=document.createElement('div');bar.id='isoTrialBar';
  bar.innerHTML='<span id="isoTrialStatus">Câmara da Vigília</span><button id="isoEncounter" type="button">Iniciar combate</button><button id="isoReset" type="button">Recomeçar</button><a href="../masmorra/">Visão anterior</a>';
  document.getElementById('stage').append(bar);
  document.getElementById('isoReset').onclick=()=>root.auroraDungeon&&root.auroraDungeon.start();
  document.getElementById('isoEncounter').onclick=()=>I.startEncounter(root.auroraDungeon&&root.auroraDungeon.world);
  let last='';
  I.onFrame=function(world){
    const count=world.enemies.filter(e=>e.dying<0).length,status=world.enemies.length?'Combate · '+count+' inimigos':world.room.type==='combat'?'Sala limpa · explore o loot':'Exploração livre';
    if(last!==status){last=status;document.getElementById('isoTrialStatus').textContent=status;}
    const button=document.getElementById('isoEncounter');button.disabled=world.enemies.length>0||world.hero.hp<=0;
    button.textContent=world.room.type==='combat'?'Repetir combate':'Iniciar combate';
  };
})(window);

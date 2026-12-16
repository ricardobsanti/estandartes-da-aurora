/* World-space model shared by rendering and tests. One 24-unit cell projects to 32x16 pixels. */
(function(root){
  'use strict';
  const K=2/3,B={x0:40,y0:72,x1:472,y1:312},CELL=24;
  const project=(x,y,z=0)=>({x:(x-y)*K,y:(x+y)*K/2-z});
  const unproject=(x,y)=>({x:(x+2*y)/(2*K),y:(2*y-x)/(2*K)});
  function screenToWorld(d){const p=unproject(d.x,d.y),m=Math.hypot(p.x,p.y)||1;return{x:p.x/m,y:p.y/m};}
  function worldToScreen(d){const p=project(d.x,d.y),m=Math.hypot(p.x,p.y)||1;return{x:p.x/m,y:p.y/m};}
  function elevation(x,y){const edge=Math.min(x-70,166-x,y-100,178-y);return edge<=0?0:Math.min(4,1+Math.floor(edge/3));}
  const progression = root.AuroraRoomProgression || require('./room-progression.js');
  const record={id:'archive',title:'O arquivo sob a maré',place:'Arquivo das Marés',text:'Guardamos os últimos relatos onde a umidade ainda não alcançou as páginas. A luz do selo alcança outros mundos. Ninguém sabe por que ela escolhe certos lugares.',tip:'Consulte este livro fora do combate. O Vigia do Selo guarda o pergaminho das duas escolas. Dissipe os guardiões para poder desafiá-lo.'};
  function configureProp(p){const sizes={column:[24,24],pedestal:[36,24],chair:[13,12],sarc:[44,22],chest:[29,20],fountain:[27,32],brazier:[15,15]};if(p.kind==='box'&&!p.variant)p.footprint={w:11,d:11};else if(sizes[p.kind])p.footprint={w:sizes[p.kind][0],d:sizes[p.kind][1]};}
  function prepare(w){
    const D=root.AuroraDungeon,C=root.AuroraCombat;
    const p=(kind,x,y,extra={})=>D.piece(kind,x,y,extra);
    const room={gx:0,gy:0,title:'Arquivo das Marés',short:'Arquivo',isoTheme:'archive',type:'start',template:'archive',depth:0,doors:{},cleared:true,visited:true,collisionScaleY:1,loot:[],spawns:[],props:[
      p('pedestal',118,137,{record,blockers:[[-9,0,10],[9,0,10]],r:10}),
      p('chair',143,158,{blockers:[[0,0,5]],r:5}),
      p('column',186,161,{blockers:[[0,0,12]],r:12,height:68}),
      p('column',350,205,{blockers:[[0,0,12]],r:12,height:68}),
      p('sarc',355,112,{blockers:[[-10,0,10],[10,0,10]],r:10,height:22}),
      p('chest',410,264,{blockers:[[-7,0,8],[7,0,8]],r:8,height:19}),
      p('box',441,241,{blockers:[[0,0,7]],r:7,variant:0,height:14}),
      p('box',445,284,{blockers:[[0,0,7]],r:7,variant:1,height:15}),
      p('urn',80,206,{blockers:[[0,0,7]],r:7,height:20}),p('urnSmall',101,214,{blockers:[[0,0,5]],r:5,height:14}),
      p('brazier',95,103,{blockers:[[0,0,8]],r:8,height:37}),p('brazier',402,104,{blockers:[[0,0,8]],r:8,height:37}),
      p('fountain',65,264,{blockers:[[0,-5,9],[0,7,9]],r:9,height:25}),
      p('rubble',433,131,{blockers:[[0,0,8]],r:8,height:8})
    ]};
    for(const p of room.props)configureProp(p);w.configureProp=configureProp;
    w.floor={seed:2525,rooms:new Map([['0,0',room]]),start:room,exit:room};w.adventure=true;w.trial=true;w.recordCatalog=[record];
    C.enterRoom(w,room,null);Object.assign(w.hero,{x:268,y:268,face:'up'});w.dirToWorld=screenToWorld;
    w.studyLights=[{x:95,y:103,z:38,radius:150,color:[243,169,88]},{x:402,y:104,z:38,radius:165,color:[239,159,76]},{x:65,y:264,z:16,radius:78,color:[92,177,181]}];
    w.portal=null;w.finished=false;
    progression.prepare(w);
  }
  function encounter(w){
    if (!w || w.enemies.length || w.hero.hp <= 0) return false;
    const progress = w.progression;
    if (!['explore', 'challenge', 'mastered'].includes(progress.phase)) return false;
    const D=root.AuroraDungeon,C=root.AuroraCombat,h={x:w.hero.x,y:w.hero.y};
    const challenge = progress.phase === 'challenge';
    const spots = challenge ? [[289,185],[260,130],[400,192],[135,246]] :
      [[260,130],[400,192],[135,246],[270,217],[330,263],[218,116]];
    const free = spots.filter(([x,y])=>!D.blockedLocal(w.room,x,y,challenge?18:13,true)&&Math.hypot(h.x-x,h.y-y)>44);
    if (!free.length) return false;
    w.room.spawns = free.slice(0,challenge?1:3).map(([x,y],i)=>({
      type: challenge || i===2 ? 'sentinela' : 'eco', boss: challenge, x, y
    }));
    progress.phase = challenge ? 'boss' : progress.phase === 'mastered' ? 'training' : 'guards';
    w.room.type='combat';w.room.cleared=false;w.finished=false;
    Object.assign(w.hero,{state:'move',t:0,hp:w.hero.maxHp,chipHp:w.hero.maxHp,chipDelay:0,lift:0,attackBuffer:0,rollBuffer:0,skillBuffer:null,skillBufferTime:0});
    w.hitstop=0; C.enterRoom(w,w.room,null);Object.assign(w.hero,h);w.grace=1.2;return true;
  }
  function shadow(prop,light){
    const h=Math.min(prop.height||22,light.z-4),factor=Math.min(2.2,h/Math.max(6,light.z-h));
    const dx=(prop.x-light.x)*factor,dy=(prop.y-light.y)*factor,m=Math.hypot(dx,dy)||1,len=Math.min(100,m),radius=prop.kind==='column'?11:prop.r||8;
    const nx=-dy/m*radius,ny=dx/m*radius,ex=dx/m*len,ey=dy/m*len;
    return [[prop.x+nx,prop.y+ny],[prop.x-nx,prop.y-ny],[prop.x+ex-nx*.8,prop.y+ey-ny*.8],[prop.x+ex+nx*.8,prop.y+ey+ny*.8]];
  }
  const api={K,B,CELL,project,unproject,screenToWorld,worldToScreen,elevation,prepare,encounter,shadow};root.AuroraRoomModel=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

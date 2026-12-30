/* World-space model shared by rendering and tests. One 24-unit cell projects to 32x16 pixels. */
(function(root){
  'use strict';
  const K=2/3,BASE={x0:40,y0:72,x1:472,y1:312},B={...BASE},CELL=24;
  const project=(x,y,z=0)=>({x:(x-y)*K,y:(x+y)*K/2-z});
  const unproject=(x,y)=>({x:(x+2*y)/(2*K),y:(2*y-x)/(2*K)});
  function screenToWorld(d){const p=unproject(d.x,d.y),m=Math.hypot(p.x,p.y)||1;return{x:p.x/m,y:p.y/m};}
  function worldToScreen(d){const p=project(d.x,d.y),m=Math.hypot(p.x,p.y)||1;return{x:p.x/m,y:p.y/m};}
  // Só o Arquivo tem o recanto elevado; as outras salas do capítulo são planas.
  let active=null;
  // Salas grandes (0.48): uma sala pode ter limites próprios (room.bounds) e portas fora do centro
  // (room.doorAt). Sem isso valem os limites do capítulo. Ativar a sala atualiza de uma vez o desenho
  // (B) e a simulação (limites e portas da masmorra).
  const chapterBounds={...BASE};
  const boundsOf=room=>room?.bounds||chapterBounds;
  function doorAt(room,d){const b=boundsOf(room),at=room?.doorAt?.[d];return at??(d==='n'||d==='s'?(b.x0+b.x1)/2:(b.y0+b.y1)/2);}
  function setRoom(room){
    active=room||null;const b=boundsOf(active);
    Object.assign(B,{x0:b.x0,y0:b.y0,x1:b.x1,y1:b.y1});
    const D=root.AuroraDungeon;if(!D)return;
    Object.assign(D.INNER,B);
    Object.assign(D.DOOR.n,{x:doorAt(active,'n'),y:B.y0});Object.assign(D.DOOR.s,{x:doorAt(active,'s'),y:B.y1});
    Object.assign(D.DOOR.w,{x:B.x0,y:doorAt(active,'w')});Object.assign(D.DOOR.e,{x:B.x1,y:doorAt(active,'e')});
  }
  // Tela de uma sala assada: 700×430 (origem 325,106) na sala de uma tela; na sala grande cresce o
  // necessário e mantém a mesma margem em volta do piso.
  function frame(w=700,h=430,o={x:325,y:106}){
    const wide=((B.x1-B.y0)-(B.x0-B.y1)-((BASE.x1-BASE.y0)-(BASE.x0-BASE.y1)))*K,tall=((B.x1+B.y1)-(B.x0+B.y0)-((BASE.x1+BASE.y1)-(BASE.x0+BASE.y0)))*K/2;
    return{w:w+Math.ceil(wide),h:h+Math.ceil(tall),tall:Math.ceil(tall),o:{x:o.x+Math.round(((BASE.x0-BASE.y1)-(B.x0-B.y1))*K),y:o.y+Math.round(((BASE.x0+BASE.y0)-(B.x0+B.y0))*K/2)}};
  }
  function withRoom(room,fn){const before=active;setRoom(room);try{return fn();}finally{setRoom(before);}}
  function elevation(x,y){if(active?.ilha)return(root.AuroraCampRoom||require('./camp-room.js')).altura(x,y);if(active?.forest?.water&&root.AuroraForestBridge)return root.AuroraForestBridge.height(active,x,y);if(active?.forest?.water){const axis=active.forest.riverAxis==='x',across=axis?x:y,along=axis?y:x,center=axis?256:191,lane=axis?192:256;if(Math.abs(along-lane)<22&&Math.abs(across-center)<56)return 4+Math.sin((across-center+56)/112*Math.PI)*2;}if(active&&active.id!=='archive')return 0;const edge=Math.min(x-70,166-x,y-100,178-y);return edge<=0?0:Math.min(4,1+Math.floor(edge/3));}
  const progression = root.AuroraRoomProgression || require('./room-progression.js');
  const record={id:'archive',title:'O arquivo sob a maré',place:'Arquivo das Marés',text:'Guardamos os últimos relatos onde a umidade ainda não alcançou as páginas. A luz do selo alcança outros mundos. Ninguém sabe por que ela escolhe certos lugares.'};
  function configureProp(p){const sizes={column:[24,24],pedestal:[36,24],chair:[13,12],sarc:[44,22],chest:[29,20],fountain:[27,32],brazier:[15,15]};if(p.kind==='box'&&!p.variant)p.footprint={w:11,d:11};else if(sizes[p.kind])p.footprint={w:sizes[p.kind][0],d:sizes[p.kind][1]};}
  // Sala de teste: a Aurora entra por uma porta que existe e está aberta (o sentido é o do passo: porta oeste, passo a leste).
  function startDir(w){
    const r=w.floor.start,step={w:'e',n:'s',e:'w',s:'n'},door=['w','n','e','s'].find(d=>r.doors[d]&&!r.exitLocks?.[d]);
    return step[door]||'e';
  }
  function prepare(w, chapterId){
    const D=root.AuroraDungeon,C=root.AuroraCombat;
    Object.assign(chapterBounds,chapterId==='forest'?(root.AuroraForestLayout||require('./forest-layout.js')).bounds:BASE);
    setRoom(null);
    const p=(kind,x,y,extra={})=>D.piece(kind,x,y,extra);
    const room={id:'archive',gx:0,gy:0,title:'Arquivo das Marés',short:'Arquivo',isoTheme:'archive',type:'start',template:'archive',depth:0,doors:{},cleared:true,visited:true,collisionScaleY:1,loot:[],spawns:[],props:[
      p('pedestal',118,137,{record,blockers:[[-9,0,10],[9,0,10]],r:10}),
      p('chair',143,158,{blockers:[[0,0,5]],r:5}),
      p('column',186,161,{blockers:[[0,0,12]],r:12,height:68}),
      p('column',350,205,{blockers:[[0,0,12]],r:12,height:68}),
      p('sarc',355,112,{blockers:[[-10,0,10],[10,0,10]],r:10,height:22}),
      p('chest',410,264,{blockers:[[-7,0,8],[7,0,8]],r:8,height:19}),
      p('box',441,251,{blockers:[[0,0,7]],r:7,variant:0,height:14}),
      p('box',445,284,{blockers:[[0,0,7]],r:7,variant:1,height:15}),
      p('urn',80,206,{blockers:[[0,0,7]],r:7,height:20}),p('urnSmall',101,214,{blockers:[[0,0,5]],r:5,height:14}),
      p('brazier',95,103,{blockers:[[0,0,8]],r:8,height:37,radius:150}),p('brazier',402,104,{blockers:[[0,0,8]],r:8,height:37,radius:165}),
      p('fountain',65,264,{blockers:[[0,-5,9],[0,7,9]],r:9,height:25}),
      p('rubble',433,131,{blockers:[[0,0,8]],r:8,height:8})
    ]};
    for(const p of room.props){configureProp(p);if(p.kind==='brazier')p.lit=true;}w.configureProp=configureProp;
    room.lights=[{x:65,y:264,z:16,radius:78,color:[92,177,181]}];room.ambient='#9bb5da';
    w.adventure=true;w.trial=true;w.events=w.events||[];
    progression.prepare(w);
    const Chapter=root.AuroraChapter||require('./chapter.js');
    // ?prototipo=salao abre o andar de teste das salas grandes (long-hall.js) no lugar do capítulo.
    const trial=w.prototype&&(root.AuroraLongHall||require('./long-hall.js'));
    if(trial)trial.build(w,room);else Chapter.build(w,room,chapterId);
    setRoom(w.floor.start);
    C.enterRoom(w,w.floor.start,trial?startDir(w):null);if(!trial||w.floor.start.id==='sope')Object.assign(w.hero,(root.AuroraExpeditionPopulation||require('./expedition-population.js')).ARRIVAL,{face:'up'});C.freeHero(w);w.dirToWorld=screenToWorld;
    w.studyLights=Chapter.lights(w);
    w.portal=null;w.finished=false;
  }
  function shadow(prop,light){
    const h=Math.min(prop.height||22,light.z-4),factor=Math.min(2.2,h/Math.max(6,light.z-h));
    const dx=(prop.x-light.x)*factor,dy=(prop.y-light.y)*factor,m=Math.hypot(dx,dy)||1,len=Math.min(100,m),radius=prop.kind==='column'?11:prop.r||8;
    const nx=-dy/m*radius,ny=dx/m*radius,ex=dx/m*len,ey=dy/m*len;
    return [[prop.x+nx,prop.y+ny],[prop.x-nx,prop.y-ny],[prop.x+ex-nx*.8,prop.y+ey-ny*.8],[prop.x+ex+nx*.8,prop.y+ey+ny*.8]];
  }
  const api={K,B,BASE,CELL,get boundary(){return active?.boundary;},project,unproject,screenToWorld,worldToScreen,elevation,setRoom,withRoom,doorAt,boundsOf,frame,prepare,shadow,configureProp,record};root.AuroraRoomModel=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

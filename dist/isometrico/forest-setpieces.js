/* Composições autorais das 23 ilhas. Coordenadas no espaço jogável. */
(function(root){
 'use strict';
 // árvores, marcos, travessia, desenho do piso, queda de água
 const rows={
 forestEntry:[[[70,135,0],[415,92,2],[451,292,3]],[[15,157,85],[0,363,105]],'rope','arrival','ribbon'],
 fernTrail:[[[75,286,1],[145,88,3],[437,112,0]],[[7,121,118],[1,433,284]],'root','fern','threads'],
 spring:[[[82,114,0],[446,268,1]],[[9,133,270],[11,410,110]],'stone','spring','ribbon'],
 grove:[[[67,116,0],[105,286,0],[435,287,2]],[[7,404,104],[5,145,90]],'root','grove','threads'],
 seedCircle:[[[70,282,3],[451,102,1]],[[6,116,108],[3,417,284]],'stone','circle','veil'],
 oldRuins:[[[72,286,2],[444,285,0]],[[3,119,100],[4,417,102],[14,120,280]],'stone','ruins','split'],
 riverBend:[[[88,104,1],[440,282,0]],[[1,409,113],[8,125,284]],'rope','river','ribbon'],
 rootBridge:[[[84,100,2],[438,292,3]],[[15,176,85],[7,412,111]],'root','roots','threads'],
 ferry:[[[92,285,1],[429,104,1]],[[8,125,106],[1,420,287]],'rope','landing','split'],
 lanternCamp:[[[76,285,0],[450,286,3]],[[0,270,312],[13,414,104],[8,131,285]],'rope','camp','ribbon'],
 warden:[[[70,113,3],[443,281,2]],[[5,132,87],[3,418,98],[4,115,279]],'stone','arena','veil'],
 highCanopy:[[[65,113,0],[120,286,2],[450,285,0]],[[7,401,98],[11,140,100]],'root','canopy','threads'],
 falls:[[[78,287,1],[439,116,2]],[[14,125,104],[9,413,285]],'stone','terrace','veil'],
 hollow:[[[65,110,2],[448,280,2],[423,104,3]],[[7,130,282],[13,143,100],[11,420,287]],'root','hollow','threads'],
 den:[[[73,281,3],[451,100,3]],[[7,132,102],[8,418,284]],'root','thorns','split'],
 cistern:[[[73,112,1],[447,285,1]],[[9,125,280],[3,416,104]],'stone','cistern','split'],
 seasons:[[[70,287,2],[450,108,0]],[[6,125,99],[5,417,284]],'stone','seasons','veil'],
 maze:[[[74,116,3],[152,285,0],[435,104,3],[447,286,2]],[[7,124,93],[11,401,292]],'root','maze','threads'],
 lastGate:[[[74,285,2],[447,285,2]],[[15,146,90],[14,417,104]],'stone','gate','split'],
 elder:[[[75,281,0],[447,105,0]],[[5,123,101],[6,416,280]],'stone','crown','veil'],
 behindFalls:[[[72,280,1]],[[14,133,99],[13,416,284],[10,415,106]],'stone','cave','threads'],
 moonPool:[[[80,111,1],[441,279,0]],[[6,134,277],[14,413,104]],'stone','moon','ribbon'],
 rootVault:[[[70,113,3],[446,287,3]],[[4,125,277],[6,415,100]],'root','vault','threads']
 };
 const designs=Object.fromEntries(Object.entries(rows).map(([id,[trees,landmarks,bridge,ground,fall]])=>[id,{id,trees,landmarks,bridge,ground,fall}]));
 function apply(room){
  const d=designs[room.id];if(!d)return;room.forest.design=d;
  if(room.id==='lanternCamp'){const source=room.props.find(p=>p.kind==='forestSpring');if(source)Object.assign(source,{x:125,y:82});}
  room.props=room.props.filter(p=>!['forestTree','forestRuin','forestShelter','forestWaypost','forestSupply','forestLog','forestFern','forestLantern'].includes(p.kind));
  const free=(x,y,r)=>(root.AuroraForestLayout||require('./forest-layout.js')).contains(room.boundary,x,y,r)&&!(room.forest.water&&root.AuroraForest.wet(room,x,y))&&!Object.keys(room.doors).some(dir=>{const p={n:[256,36],s:[256,348],w:[-24,192],e:[536,192]}[dir];return Math.hypot(x-p[0],y-p[1])<r+29;})&&!room.props.some(p=>p.blockers?.length&&Math.hypot(x-p.x,y-p.y)<r+(p.r||8)+8)&&!room.spawns.some(e=>Math.hypot(e.x-x,e.y-y)<r+10+20);
  const add=(kind,x,y,r,height,variant)=>{const at=[[x,y],[x-36,y],[x+36,y],[x,y-30],[x,y+30],[x-28,y+25],[x+28,y-25]].find(([a,b])=>free(a,b,r));if(at)room.props.push({kind,x:at[0],y:at[1],r,height,variant,blockers:[[0,0,r]]});};
  for(const [x,y,v]of d.trees)add('forestTree',x,y,11,128,v);
  for(const [raw,x,y]of d.landmarks){
   const v=raw===15?3:raw;
   if([3,4,5,6,14].includes(v)){
    const wall=y-36<=x+24?'n':'w',inset=v===6?40:16,base=wall==='n'?x:y;
    const candidates=[base,base-36,base+36,base-72,base+72],at=candidates.map(u=>wall==='n'?{x:u,y:36+inset}:{x:-24+inset,y:u}).find(p=>free(p.x,p.y,14));
    if(at)room.props.push({kind:'forestLandmark',...at,r:14,height:70,variant:v,wall,flip:wall==='w',blockers:[[0,0,14]]});
   }else add('forestLandmark',x,y,v===1?5:14,v===1?44:70,v);
  }
  if(['hollow','highCanopy'].includes(room.id))add('forestSource',365,84,12,70,10);
  for(const p of room.props){if(p.kind==='forestTotem')p.height=44;if(p.kind==='forestTree')p.footprint={w:[30,28,32,30][p.variant%4],d:[28,26,26,28][p.variant%4],x:-6,y:-6};if(p.kind==='forestLandmark'&&[0,8,13].includes(p.variant))p.flip=p.x-p.y<64;if(p.kind==='forestLandmark'&&p.variant!==1&&p.variant!==15)p.footprint=p.flip?{w:32,d:52,x:-6,y:-6}:{w:52,d:32,x:-6,y:-6};if(['forestSpring','forestWaterfall','forestSource'].includes(p.kind))p.footprint={w:44,d:28};}
  for(const dir of Object.keys(room.doors)){
   const ns=dir==='n'||dir==='s',x=ns?256:dir==='w'?-22:526,y=ns?(dir==='n'?38:338):192;
   room.props.push({kind:'forestDoorFrame',x,y,dir,r:0,height:58,blockers:ns?[[-23,0,5],[23,0,5]]:[[0,-23,5],[0,23,5]]});
  }
  // Ground-cover clusters follow the composition; they never add collision.
  for(let i=0;i<d.trees.length;i++){const [x,y]=d.trees[i],a=x+18,b=y+9;if(!root.AuroraForest.wet(room,a,b))room.props.push({kind:'forestFern',x:a,y:b,r:0,blockers:[],variant:d.ground==='moon'||d.ground==='cave'?5:4+i%3});}
  for(let i=0;i<d.landmarks.length;i++){const [v,x,y]=d.landmarks[i],a=x-18,b=y+22;if(free(a,b,0))room.props.push({kind:'forestFern',x:a,y:b,r:0,blockers:[],variant:v===7?6:v===5?5:4});}
 }
 const api={designs,apply};root.AuroraForestSetpieces=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

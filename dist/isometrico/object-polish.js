/* Materiais, inscrições e respostas de estado no grid nativo dos três capítulos. */
(function(root){
 'use strict';
 const glyphs={
  water:['......o......','.....obo.....','....obbbo....','....obbbo....','...obbbbbo...','..obbbbbhbo..','..obbbbbhbo..','.obbbbbbbhbo.','.obbbbbbbbbo.','..obbbbbbbo..','...obbbbbo...','....ooooo....','.............'],
  leaf:['.........oo..','......oooggo.','....ooggghgo.','...ogggghggo.','..ogggghgggo.','.ogggghgggo..','.oggghggggo..','.ogghggggo...','..ohgggoo....','..hoooo......','.ho..........','o............','.............'],
  root:['.....ooo.....','.....obo.....','.....obo.....','....obbbo....','....obobo....','...obbobbo...','..obb...bbo..','..obo...obo..','.obbo...obbo.','obobo...obobo','obo.o...o.obo','oo.........oo','.............']
 };
 const sigils=[{key:'root',name:'Raiz',base:'#bd8a4a',shade:'#6c5037',light:'#f2d58a'},{key:'water',name:'Água',base:'#4faec5',shade:'#276783',light:'#c7f8ee'},{key:'leaf',name:'Folha',base:'#6cae65',shade:'#385e43',light:'#cbeab0'}];
 const families={column:'stone',sarc:'stone',rubble:'stone',obelisk:'rune',box:'wood',chair:'wood',chest:'chest',pedestal:'record',urn:'ceramic',urnSmall:'ceramic',brazier:'fire',fountain:'water',glassstalk:'crystal',coral:'organic',forestTree:'tree',forestFern:'organic',forestLandmark:'atlas',forestSpring:'water',forestWaterfall:'water',forestSource:'water',forestSluice:'machine',forestDoorFrame:'stone',forestTotem:'totem',forestLantern:'fire',forestLog:'wood',forestRuin:'stone',lightEmitter:'light',lightMirror:'light',lightPrism:'light',lightFlower:'light',lightSeal:'light',trapSpout:'water'};
 const colors={stone:'#9aa99b',rune:'#a7d8d1',wood:'#c2a578',chest:'#ebcf8b',record:'#eee1b1',ceramic:'#c9ad8c',fire:'#f5ca83',water:'#9ce3df',crystal:'#c7ecc9',organic:'#b0c9a0',tree:'#8ab6a9',atlas:'#c3b68f',machine:'#b6b19a',light:'#ffe2a0'};
 const hash=(a,b=0)=>{const n=Math.sin(a*71.31+b*37.17)*43758.54;return n-Math.floor(n);};
 function dot(g,x,y,color,w=1,h=1){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);}
 function line(g,x,y,X,Y,color){const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1;for(let i=0;i<=n;i++)dot(g,x+(X-x)*i/n,y+(Y-y)*i/n,color);}
 function ring(g,x,y,r,color){for(let i=0;i<40;i++){const a=i/40*Math.PI*2;dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.42,color);}}
 function glyph(g,key,x,y,palette,bright=false){const map=glyphs[key];for(let row=0;row<map.length;row++)for(let col=0;col<map[row].length;col++){const c=map[row][col];if(c==='.')continue;dot(g,x+col,y+row,c==='o'?'#152a32':bright?'#f4ffe4':c==='h'?palette.light:c==='g'||c==='b'?palette.base:palette.shade);}}
 function pulse(p,now){const event=p.totemPulse;if(!event||now<event.at)return{age:99,success:false};return{age:now-event.at,success:event.success};}
 function totem(g,o,p,time){
  const A=root.AuroraRoomArt,w=root.auroraDungeon?.world,reduced=!!root.AuroraIso?.reduced,now=w?.time??time,s=sigils[p.symbol]||sigils[0],beat=pulse(p,now),age=reduced?99:beat.age,q=A.point(o,p.x,p.y);
  const active=!!p.lit,flash=age<.09,shake=age<.36&&!beat.success?Math.round(Math.sin(age*54)*(1-age/.36)*2):0;
  g.save();
  // pedra e cabeça do totem são pintadas uma vez (só mudam com a runa, o estado aceso e o clarão)
  A.bakedAt(g,o,'totem-base',p.x,p.y,0,48,(g,o)=>{A.box(g,o,p.x,p.y,20,18,3,0,['#899481','#52665f','#344c4d']);A.box(g,o,p.x,p.y,17,15,29,3,['#a1aa8e','#62786b','#3c5857']);
  for(const z of [6,13,22])A.line(g,o,[[p.x-7,p.y+7,z],[p.x-3,p.y+7,z-1],[p.x+6,p.y+7,z]],'#344f4b');
  A.box(g,o,p.x,p.y,19,17,3,10,['#8b9982','#586e63','#3b5653']);});
  const x=Math.round(q.x)+shake,y=Math.round(q.y)-45,bright=flash&&beat.success;
  root.AuroraLumen.baked(g,`totem|${p.symbol}|${active}|${bright}|${s.key}`,x,y+12,40,(g,x,y)=>{y-=12;
  // Worn arched stone head, integrated into the carved shaft rather than a UI panel.
  const halves=[4,7,9,10,11];
  for(let row=0;row<25;row++){
   const half=row<5?halves[row]:row>22?10:11;
   for(let col=-half;col<=half;col++){
    const edge=col===-half||row===0,shade=col>half-3?'#405e59':col<-half+3?'#98a58c':'#6e8474';
    dot(g,x+col,y+row,edge?'#bac0a1':shade);
   }
  }
  for(let n=0;n<65;n++){
   const row=3+Math.floor(hash(n,p.symbol+4)*21),col=-10+Math.floor(hash(n+71,p.symbol)*21);
   if(Math.abs(col)<=6&&row>=7&&row<=20)continue;
   if(row<5&&Math.abs(col)>halves[row]-1)continue;
   dot(g,x+col,y+row,n%4?'#5b7467':'#a4ad91');
  }
  // Recess has chipped corners and room for a full thirteen-pixel pictogram.
  for(let row=0;row<16;row++)dot(g,x-7+(row===0||row===15?1:0),y+6+row,active?'#4a6b60':'#425b58',row===0||row===15?13:15,1);
  line(g,x-7,y+7,x-7,y+19,'#2e4948');line(g,x-6,y+6,x+5,y+6,'#3c5350');line(g,x-5,y+22,x+6,y+22,'#a5ad8e');
  glyph(g,s.key,x-6,y+8,s,bright);
  for(const side of [-1,1]){line(g,x+side*10,y+9,x+side*9,y+12,'#354e4a');dot(g,x+side*10,y+17,'#b7b99b');}
  });
  // Small chips and moss stay attached to the base. The stone itself never wobbles.
  for(let n=0;n<9;n++){const dx=-12+Math.floor(hash(n,p.symbol+17)*25),dy=-2+Math.floor(hash(n+30,p.symbol)*5);dot(g,q.x+dx,q.y+dy,n%3?'#638267':'#9baf84',n%4?2:3,1);}
  dot(g,x-2,q.y-6,active?s.light:s.shade,5,2);dot(g,x-1,q.y-7,active?s.base:'#41544d',3,1);
  if(active){g.save();g.globalAlpha*=.65;ring(g,q.x,q.y,10,s.base);g.restore();}
  if(age<.75){
   const fade=1-age/.75;g.save();g.globalAlpha*=fade;const color=beat.success?s.light:'#df8a74';ring(g,q.x,q.y,9+age*24,color);
   for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=8+age*14;dot(g,x+Math.cos(a)*r,y+10+Math.sin(a)*r*.65-age*11,color,i%3?1:2);}
   if(beat.success&&s.key==='water')for(let i=0;i<4;i++)dot(g,x-7+i*5,y+18-age*(17+i*3),s.light,1,3);
   if(beat.success&&s.key==='leaf')for(const side of [-1,1]){line(g,q.x,q.y-3,q.x+side*(7+age*6),q.y-4-age*8,s.base);dot(g,q.x+side*(7+age*6),q.y-6-age*8,s.light,3,2);}
   if(beat.success&&s.key==='root')for(const side of [-1,1]){line(g,q.x,q.y,q.x+side*(8+age*13),q.y+2+age*4,s.base);line(g,q.x+side*8,q.y+2,q.x+side*13,q.y+5+age*6,s.light);}
   g.restore();
  }
  g.restore();
 }
 const samples=new WeakMap();
 function specks(sprite){if(!sprite)return[];const canvas=sprite.canvas;if(samples.has(canvas))return samples.get(canvas);const d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,points=[];
  for(let y=3;y<canvas.height-6;y++)for(let x=2;x<canvas.width-2;x++){const k=(y*canvas.width+x)*4;if(d[k+3]>220&&(x*7+y*11)%29===0&&d[k]+d[k+1]+d[k+2]>180)points.push([x,y]);}samples.set(canvas,points);return points;
 }
 function atlasDetail(g,q,p,t){
  const F=root.AuroraForestProps;if(!F)return;const s=p.kind==='forestLandmark'?F.landmark(p.variant||0,t):['forestSpring','forestSource','forestWaterfall'].includes(p.kind)?root.AuroraForestArt.springGeometry(p)?.sprite:p.kind==='forestTree'||p.kind==='forestFern'?F.sprite(p.variant||0,t):null;
  const phase=(t*.21+hash(p.x,p.y))%1;if(phase>.11)return;const points=specks(s);if(!points.length)return; // só lê o sprite quando a faísca vai aparecer
  const pt=points[Math.floor(hash(p.x+13,p.y)*points.length)],x=q.x+(pt[0]-s.anchor)*(p.flip?-1:1),y=q.y+pt[1]-s.bottom;
  g.save();g.globalAlpha*=Math.sin(phase/.11*Math.PI)*.55;dot(g,x,y,colors[families[p.kind]]||'#c3b68f');g.restore();
 }
 function state(p){return p.broken?'broken':p.opened?'open':p.used?'spent':p.lit===true?'lit':p.lit===false?'unlit':'rest';}
 function draw(g,o,p,time){
  const family=families[p.kind]||'stone';if(family==='totem')return;
  const A=root.AuroraRoomArt,M=root.AuroraRoomModel,w=root.auroraDungeon?.world,reduced=!!root.AuroraIso?.reduced,t=reduced?0:time,z=M.elevation(p.x,p.y),q=A.point(o,p.x,p.y,z),mode=p.kind==='forestSluice'&&w?.room.forest?.solved?'open':p.record&&w?.records?.includes(p.record.id)?'read':state(p);
  if(p.polishMode!==undefined&&p.polishMode!==mode)p.polishAt=w?.time??time;p.polishMode=mode;const age=(w?.time??time)-(p.polishAt??-999);
  g.save();
  if(p.broken){if(!reduced&&age<.5){g.globalAlpha*=1-age/.5;for(let i=0;i<5;i++)dot(g,q.x+(i-2)*3,q.y-2-age*(7+i), '#b2ad95');}g.restore();return;}
  if(p.kind.startsWith('forest'))atlasDetail(g,q,p,t);
  if(['column','sarc','obelisk'].includes(p.kind)){
   const height=p.kind==='sarc'?17:p.height||50,side=p.kind==='sarc'?11:p.kind==='column'?6:7;
   for(let i=0;i<3;i++){const h=6+hash(i+p.x,p.y)*Math.max(5,height-12),x=p.x-3+i*2;A.line(g,o,[[x,p.y+side,z+h],[x+1,p.y+side,z+h-3],[x+4,p.y+side,z+h-4]],i%2?'#8c9d8d':'#344b51');}
  }
  if(p.kind==='forestDoorFrame'){
   const ns=p.dir==='n'||p.dir==='s',at=(u,v,h)=>ns?[p.x+u,p.y+v,z+h]:[p.x+v,p.y+u,z+h];
   for(const side of [-1,1]){A.line(g,o,[at(side*23-3,6,14),at(side*23,6,12),at(side*23+2,6,12)],'#a3ab94');const a=A.point(o,...at(side*25,6,6));dot(g,a.x,a.y,'#537863',2,3);}
  }
  if(family==='machine'){
   for(const dx of [-21,21])for(const h of [15,37]){const a=A.point(o,p.x+dx,p.y+7,z+h);dot(g,a.x,a.y,'#cfb77e');dot(g,a.x+1,a.y+1,'#4a5144');}
   const a=A.point(o,p.x,p.y+10,z+36);dot(g,a.x-1,a.y-1,mode==='open'?'#b9dfba':'#c6a968',3,3);
  }
  if(p.kind==='rubble'){for(let i=0;i<3;i++){const a=A.point(o,p.x-4+i*3,p.y+(i%2)*3,z+3);line(g,a.x-1,a.y,a.x+1,a.y-1,i%2?'#89928a':'#455a5d');}}
  if(family==='fire'&&p.lit===false){const a=A.point(o,p.x,p.y,z+31);for(let i=-1;i<2;i++)dot(g,a.x+i*3,a.y+(i%2),'#463c35',3,2);dot(g,a.x-2,a.y,'#a6774d');}
  if((family==='organic'||family==='crystal')&&!p.kind.startsWith('forest')&&(t*.3+hash(p.x,p.y))%1<.09){dot(g,q.x+2,q.y-6,family==='crystal'?'#d3eac5':'#c0cda5');}
  if(p.kind==='box'||p.kind==='chair'){
   for(let i=0;i<3;i++)A.line(g,o,[[p.x-4+i*3,p.y+5,z+3],[p.x-3+i*3,p.y+5,z+7],[p.x-4+i*3,p.y+5,z+10]],i%2?'#b29165':'#544d3e');
   for(const x of [-4,4]){const v=A.point(o,p.x+x,p.y+5,z+9);dot(g,v.x,v.y,'#c6b07f');}
  }
  if(family==='ceramic'){dot(g,q.x-4,q.y-(p.kind==='urnSmall'?10:15),'#c1ab8f',2,1);line(g,q.x+3,q.y-7,q.x+4,q.y-4,'#50434a');}
  if(family==='chest'&&!p.opened){const v=A.point(o,p.x+12,p.y+8,z+17),phase=(t*.27+hash(p.x,p.y))%1;if(phase<.12){g.save();g.globalAlpha*=Math.sin(phase/.12*Math.PI)*.8;dot(g,v.x,v.y,'#f5dfa3',2,1);dot(g,v.x,v.y-1,'#ffedc2');g.restore();}}
  if(family==='record'){const v=A.point(o,p.x+7,p.y+5,z+26),curl=reduced?0:Math.round(Math.sin(t*1.6+p.x)*.65);dot(g,v.x,v.y-1-curl,'#f6eac5',3,1);dot(g,v.x+2,v.y-curl,'#a49b7d');}
  if(family==='water'&&p.healing){dot(g,q.x-2,q.y-5,p.used?'#68796f':'#b8e4d5',5,2);dot(g,q.x,q.y-6,p.used?'#536961':'#e1efba');}
  if(family==='rune'){const v=A.point(o,p.x,p.y+8,z+33);dot(g,v.x,v.y,'#c3e0d1');}
  const interactive=!!(p.chest&&!p.opened||p.record||p.healing&&!p.used||p.kind==='brazier'&&p.lit===false||p.kind==='forestSluice');
  if(interactive&&w&&Math.hypot(p.x-w.hero.x,p.y-w.hero.y)<44){
   const f=p.footprint||{w:18,d:16},a=f.w/2+3,b=f.d/2+3;g.save();g.globalAlpha*=.45;for(const [dx,dy]of [[-a,-b],[a,b]])A.line(g,o,[[p.x+dx-Math.sign(dx)*5,p.y+dy,z+.2],[p.x+dx,p.y+dy,z+.2],[p.x+dx,p.y+dy-Math.sign(dy)*5,z+.2]],colors[family]||'#ced2a2');g.restore();
  }
  if(!reduced&&age>=0&&age<.65){g.save();g.globalAlpha*=1-age/.65;const color=mode==='spent'?'#b8e9d7':colors[family]||'#d0dbac',h=family==='fire'?34:family==='record'?26:family==='chest'?17:12;for(let i=0;i<7;i++){const a=i*Math.PI*2/7;dot(g,q.x+Math.cos(a)*(5+age*12),q.y-h+Math.sin(a)*4-age*11,color,i%3?1:2);}g.restore();}
  g.restore();
 }
 function plate(g,o,p,t){const A=root.AuroraRoomArt,q=A.point(o,p.x,p.y);g.save();for(const side of [-1,1]){line(g,q.x+side*4,q.y+1,q.x,q.y-3,p.lit?'#dcf5bf':'#d6b5d6');}dot(g,q.x-1,q.y+2,p.lit?'#e7f7cc':'#816d8b',3,1);g.restore();}
 function platform(g,o,p,t,active){const A=root.AuroraRoomArt,z=root.AuroraGardenTraversal.height(p);for(const [sx,sy]of [[-1,-1],[1,1]]){const x=p.x+sx*(p.w/2-5),y=p.y+sy*(p.d/2-5);A.line(g,o,[[x-sx*4,y,z+.3],[x,y,z+.3],[x,y-sy*4,z+.3]],active?'#ece0af':'#91b3b4');}}
 function trap(g,o,p,state,t){const A=root.AuroraRoomArt,color=state.state==='up'?'#e5c796':state.state==='warn'?'#dda788':'#637678';g.save();g.globalAlpha*=state.state==='warn'?.8:.55;for(const [sx,sy]of [[-1,-1],[-1,1],[1,-1],[1,1]]){const x=p.x+sx*(p.w/2-3),y=p.y+sy*(p.d/2-3);A.line(g,o,[[x-sx*5,y,.2],[x,y,.2],[x,y-sy*5,.2]],color);}g.restore();}
 function hazard(g,o,p,t){const q=root.AuroraRoomArt.point(o,p.x,p.y);if(!p.alert&&!p.radius)return;g.save();g.globalAlpha*=.55;for(let i=0;i<3;i++){const drift=root.AuroraIso?.reduced?0:Math.round(Math.sin(t*2+i)*2);dot(g,q.x-9+i*9+drift,q.y-23-i%2*5,p.alert?'#e9c4a0':'#f0b3cb');}g.restore();}
 const api={glyphs,sigils,families,glyph,totem,draw,plate,platform,trap,hazard,pulse,specks};root.AuroraObjectPolish=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

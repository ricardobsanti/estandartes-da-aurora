(function(root){
'use strict';
const states=new WeakMap();
const actions={idle:{row:8,frames:1,duration:1},walk:{row:8,frames:8,duration:.64},slash:{row:12,frames:6,duration:.46,release:.21},shoot:{row:16,frames:13,duration:.58,release:.25},cast:{row:0,frames:7,duration:.58,release:.29},thrust:{row:4,frames:8,duration:.48,release:.22},death:{row:20,frames:6,duration:.65}};
function state(entity){if(!states.has(entity))states.set(entity,{direction:2,distance:0,moving:false,action:null,elapsed:0,released:false,hit:0});return states.get(entity)}
function direction(dx,dy,previous=2){if(Math.hypot(dx,dy)<.01)return previous;return Math.abs(dx)>Math.abs(dy)?dx<0?1:3:dy<0?0:2}
function advance(entity,dt){const s=state(entity);s.hit=Math.max(0,s.hit-dt);if(s.action){s.elapsed+=dt;const spec=actions[s.action];if(s.elapsed>=spec.duration){s.action=null;s.elapsed=0;s.released=false}}}
function moved(entity,dx,dy){const s=state(entity),distance=Math.hypot(dx,dy);s.moving=distance>.01;if(s.moving){s.distance+=distance;s.direction=direction(dx,dy,s.direction)}}
function begin(entity,action,dx,dy){const s=state(entity);if(s.action)return false;s.action=action;s.elapsed=0;s.released=false;s.direction=direction(dx,dy,s.direction);return true}
function pose(entity){const s=state(entity),name=s.action||(s.moving?'walk':'idle'),spec=actions[name];const col=name==='walk'?1+Math.floor(s.distance/12)%8:name==='idle'?0:Math.min(spec.frames-1,Math.floor(s.elapsed/spec.duration*spec.frames));return {action:name,row:spec.row+(name==='death'?0:s.direction),column:col,direction:s.direction,elapsed:s.elapsed}}
const assets={ready:false,error:null,sheets:[],weapons:[],boars:{},archer:[]};
function loadImage(url){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Não foi possível carregar '+url));im.src=url})}
async function load(){
 try{
  const res=await fetch('assets/lpc/manifest.json');if(!res.ok)throw Error('Manifesto de animação indisponível');const manifest=await res.json();
  const uniqueWeapons=[...new Set(manifest.weapons)],weapons=new Map();
  await Promise.all([
   Promise.all([loadImage('assets/review/archer-walk.png'),loadImage('assets/review/archer-shoot.png')]).then(sheets=>assets.archer=sheets),
   Promise.all(Array.from({length:6},(_,i)=>loadImage('assets/lpc/hero-'+i+'.png'))).then(sheets=>assets.sheets=sheets),
   Promise.all(uniqueWeapons.map(async p=>weapons.set(p,await loadImage('assets/lpc/'+p)))),
   Promise.all(['','moss-','ash-','boss-'].flatMap(skin=>['stand','walk','attack','die'].map(async action=>{assets.boars[skin+action]=await loadImage('assets/wild-boar/'+skin+action+'.png')})))
  ]);
  assets.weapons=manifest.weapons.map(p=>weapons.get(p));assets.ready=true;return assets;
 }catch(e){assets.error=e.message;throw e}
}
function draw(c,x,y,classId,entity,scale=1,evolved=false){if(!assets.ready)return;const p=entity?pose(entity):{action:'idle',row:10,column:0,direction:2},sheet=assets.sheets[classId],weapon=assets.weapons[classId];if(classId===1&&assets.archer.length){const poseName=p.action,frame=poseName==='walk'?Math.max(0,p.column-1):poseName==='shoot'?Math.min(7,Math.floor(p.column/13*8)):0,sheet=assets.archer[poseName==='shoot'?1:0],size=80*scale;c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;c.fillStyle='#13201966';c.beginPath();c.ellipse(0,0,12*scale,3*scale,0,0,Math.PI*2);c.fill();if(evolved){c.strokeStyle='#e5c579aa';c.beginPath();c.ellipse(0,0,17*scale,5*scale,0,0,Math.PI*2);c.stroke()}if(entity&&state(entity).hit>0)c.filter='brightness(1.4)';c.drawImage(sheet,frame*96,p.direction*96,96,96,-size/2,-size*88/96,size,size);c.restore();return}const size=80*scale;c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;c.fillStyle='#0a18164d';c.beginPath();c.ellipse(0,0,11*scale,3.5*scale,0,0,Math.PI*2);c.fill();if(evolved){c.strokeStyle='#f0d28c99';c.beginPath();c.ellipse(0,0,17*scale,5*scale,0,0,Math.PI*2);c.stroke()}if(entity&&state(entity).hit>0)c.filter='brightness(1.6)';const ox=-size/2,oy=-size*56/64;
// LPC frame anchor: bottom of the feet at pixel 56, center at pixel 32.
c.drawImage(sheet,p.column*64,p.row*64,64,64,ox,oy,size,size);
if(weapon){if(weapon.width===1152){if(p.action==='slash'){c.drawImage(weapon,p.column*192,p.direction*192,192,192,ox-size,oy-size,size*3,size*3)}else if(p.action==='idle'||p.action==='walk'){c.drawImage(weapon,0,p.direction*192,192,192,ox-size,oy-size,size*3,size*3)}}else{let row=p.row,col=p.column;if(p.action==='idle'||p.action==='walk'){row=(classId===1?16:classId===4?12:4)+p.direction;col=0}if(classId===1&&p.action!=='shoot'&&p.action!=='idle'&&p.action!=='walk'){row=16+p.direction;col=0}c.drawImage(weapon,col*64,row*64,64,64,ox,oy,size,size)}}c.restore()}
function drawBoar(c,e){if(!assets.ready)return;const dead=e.dead>0,skin=e.boss?'boss-':e.id%3===0?'moss-':e.id%3===2?'ash-':'',action=dead?'die':e.strikeTime>0?'attack':e.moving?'walk':'stand',dir=e.direction??2;let col,row;if(action==='stand'){col=dir;row=0}else{row=dir;col=action==='walk'?Math.floor((e.step||0)/10)%4:action==='attack'?Math.min(5,Math.floor((.54-e.strikeTime)/.54*6)):Math.min(3,Math.floor((18-e.dead)/.7*4))}const size=e.boss?110:76,sheet=assets.boars[skin+action];c.save();c.translate(Math.round(e.x),Math.round(e.y));if(dead)c.globalAlpha=Math.max(0,1-(18-e.dead)/.9);c.fillStyle='#0b191b44';c.beginPath();c.ellipse(0,0,size*.24,4,0,0,Math.PI*2);c.fill();if(e.hit>0)c.filter='brightness(1.8)';let offset=0;if(action==='attack'&&col===2&&(dir===1||dir===3))offset=dir===1?-6:6;c.drawImage(sheet,col*64,row*64,64,64,-size/2+offset,-size*52/64,size,size);c.restore()}
const api={actions,state,direction,advance,moved,begin,pose,assets,load,draw,drawBoar};root.AuroraAnimation=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

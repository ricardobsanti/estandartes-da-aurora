const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4205'},stdio:'pipe'}),out='C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8';
(async()=>{await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>reject(new Error('Servidor saiu: '+code)))});const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:1,prologue:true,mantle:true,completed:['archive','glasshouse']}));localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
 await p.goto('http://127.0.0.1:4205/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=forest');await p.waitForFunction(()=>window.auroraDungeon?.running);
 const art=await p.evaluate(()=>{
  const result=[];
  for(const type of AuroraForestCreatures.types){const d=AuroraForestCreatures.sheet(type),unique=new Set(d.walk.map(c=>c.toDataURL())).size;
   let transparent=true;for(const c of d.all){const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(const [x,y]of [[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]])if(a[(y*c.width+x)*4+3])transparent=false;}
   result.push({type,total:d.all.length,walk:d.walk.length,unique,transparent,bar:AuroraForestCreatures.barLift(type),alto:d.anchor[1]-Math.min(...d.idle.map(c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let i=3;while(i<a.length&&a[i]<=40)i+=4;return Math.floor(i/4/c.width);}))});
  }return result;
 });
 // Os dois chefes foram repintados na 0.53.0 com 22 quadros (10 parado, 12 andando); as criaturas comuns têm 16 (8 e 8).
 const chefes=['guardiaoPonte','cervalAntigo'];assert.equal(art.length,8);assert.ok(chefes.every(c=>art.some(a=>a.type===c)));
 for(const a of art){const chefe=chefes.includes(a.type);assert.equal(a.total,chefe?22:16,a.type);assert.equal(a.walk,chefe?12:8,a.type);assert.equal(a.unique,a.walk,a.type);assert.ok(a.transparent,a.type);
  assert.ok(a.alto>30&&a.alto<125,a.type+' '+a.alto);assert.ok(a.bar-a.alto>=5&&a.bar-a.alto<=22,a.type+' barra '+a.bar+' altura '+a.alto);} // a barra fica logo acima da cabeça
 const cadence=await p.evaluate(()=>{
  const A=AuroraForestCreatures,w={time:1},e={id:0,type:'loboMusgo',state:'chase',t:0,forestMoving:true,forestTravel:0};
  const a=A.select(e,w,false);w.time=50;const b=A.select(e,w,false);e.forestTravel=A.strides.loboMusgo/8+1;const c=A.select(e,w,false);e.forestMoving=false;const d=A.select(e,w,false);const r=A.select({...e,forestMoving:true},w,true);
  const wind=A.select({...e,state:'windup',t:AuroraCombat.enemyTuning(e).windup*.9},w,false);return{same:a.img===b.img,advance:a.img!==c.img,stop:d.state,reduced:r.index,wind:wind.index};
 });assert.ok(cadence.same&&cadence.advance);assert.equal(cadence.stop,'idle');assert.equal(cadence.reduced,0);assert.equal(cadence.wind,1);
 const scenery=await p.evaluate(()=>{
  const w=auroraDungeon.world,A=AuroraForestArt,all=[...w.floor.rooms.values()],c=document.createElement('canvas');c.width=900;c.height=620;const g=c.getContext('2d');A.groundShadows(g,w,{x:425,y:150},0);let pixels=0,opaque=0;const d=g.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]){pixels++;if(d[i]>35)opaque++;}
  const offsets=Array.from({length:70},(_,i)=>A.fragmentOffset(1,i*.2));
  const architectures=['n','w'].map(dir=>{g.clearRect(0,0,c.width,c.height);A.exitArch(g,{x:425,y:150},dir);return [...g.getImageData(0,0,c.width,c.height).data].filter((v,i)=>i%4===3&&v>0).length});
  return{pixels,opaque,offsets:[Math.min(...offsets),Math.max(...offsets)],pools:all.reduce((n,r)=>n+A.waterDetails(r).length,0),camp:w.room.props.some(p=>p.kind==='forestLandmark'&&p.variant===0),architectures};
 });assert.ok(scenery.pixels>1000&&scenery.opaque>500,JSON.stringify(scenery));assert.ok(scenery.offsets[0]<0&&scenery.offsets[1]>0&&scenery.offsets[1]<=4);assert.ok(scenery.pools>15);assert.ok(scenery.camp);assert.ok(scenery.architectures.every(n=>n>200));
 console.log('OK sombras projetadas, ilhas oscilantes, poças, abrigo e arcos nas duas orientações');
 console.log('OK 8 folhas/140 quadros, transparência, barras, marcha pela distância, parada e movimento reduzido');
 const enter=async id=>{await p.evaluate(id=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,[...w.floor.rooms.values()].find(r=>r.id===id),null);w.hero.invul=999;Object.assign(w.hero,AuroraForest.safePoint(w.room,240,247,7));w.roomBanner=null;},id);await p.waitForTimeout(1100)};
 for(const id of ['forestEntry','fernTrail','lanternCamp','hollow','falls','warden','elder']){await enter(id);await p.screenshot({path:out+'/forest-polish-'+id+'.png'});}
 // Os encontros mudam a cada expedição: basta uma sala em que o lobo ou o javali ande de verdade.
 let moving=[];for(const id of ['hollow','den','maze','fernTrail','lastGate']){await enter(id);moving=await p.evaluate(()=>auroraDungeon.world.enemies.filter(e=>e.forestTravel>1).map(e=>e.type));if(moving.includes('loboMusgo')||moving.includes('javaliCasca'))break;}assert.ok(moving.includes('loboMusgo')||moving.includes('javaliCasca'),moving.join());
 await p.evaluate(()=>{const w=auroraDungeon.world,e=window.alvo=w.enemies.find(e=>e.type==='loboMusgo'||e.type==='javaliCasca');AuroraCombat.damageEnemy(w,e,1,30,{x:1,y:0});});await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>alvo.hp<alvo.maxHp&&alvo.state!=='stagger'));
 await enter('elder');const phase=await p.evaluate(()=>[1,2,3].map(n=>AuroraForestCreatures.sheet('cervalAntigo',n).cast[2].toDataURL()));assert.notEqual(phase[0],phase[1]);assert.notEqual(phase[1],phase[2]);
 assert.deepEqual(errors,[]);console.log('OK movimento real de combate, reação ao impacto, três fases e capturas das salas sem erros');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
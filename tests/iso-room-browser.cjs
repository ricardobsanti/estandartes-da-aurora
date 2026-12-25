const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs');
const out=require('node:path').join(require('node:os').tmpdir(),'aurora-iso-room');fs.mkdirSync(out,{recursive:true});
async function start(p){await p.goto('http://127.0.0.1:4173/isometrico/sala.html');await p.waitForFunction(()=>!document.getElementById('play').disabled);await p.click('#play');await p.waitForTimeout(180);}
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),errors=[];
try{
 const p=await b.newPage({viewport:{width:1440,height:864}});await p.addInitScript(()=>localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]})));p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await start(p);await p.screenshot({path:out+'/01-room.png'});
 const lighting=await p.evaluate(()=>{
  const w=auroraDungeon.world,I=AuroraIsometricRoom,lights=w.studyLights,c=document.createElement('canvas');c.width=auroraDungeon.view.w;c.height=auroraDungeon.view.h;const g=c.getContext('2d');
  I.draw(g,w,auroraDungeon.view,1);const a=g.getImageData(0,0,c.width,c.height).data;
  const L0=AuroraChapter.lights;AuroraChapter.lights=x=>L0(x).map(l=>({...l,color:[0,0,0]}));I.draw(g,w,auroraDungeon.view,1);AuroraChapter.lights=L0;const b=g.getImageData(0,0,c.width,c.height).data;w.studyLights=lights;
  let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
  return{changed,filter:g.filter,smoothing:g.imageSmoothingEnabled};
 });assert.ok(lighting.changed>2000);assert.equal(lighting.filter,'none');assert.equal(lighting.smoothing,false);
 const before=await p.evaluate(()=>{const w=auroraDungeon.world;return AuroraRoomModel.project(w.hero.x,w.hero.y);});
 await p.keyboard.down('d');await p.waitForTimeout(200);await p.keyboard.up('d');
 const after=await p.evaluate(()=>{const w=auroraDungeon.world;return AuroraRoomModel.project(w.hero.x,w.hero.y);});assert.ok(after.x>before.x+8);assert.ok(Math.abs(after.y-before.y)<.01);
 await p.evaluate(()=>{const w=auroraDungeon.world,col=w.room.props.find(p=>p.kind==='column'),d=AuroraRoomModel.screenToWorld({x:1,y:0});Object.assign(w.hero,{x:col.x-d.x*26,y:col.y-d.y*26,state:'move'});});
 await p.keyboard.down('d');const minDistance=await p.evaluate(()=>new Promise(resolve=>{const w=auroraDungeon.world,col=w.room.props.find(p=>p.kind==='column'),end=performance.now()+350;let min=100;function sample(){min=Math.min(min,Math.hypot(w.hero.x-col.x,w.hero.y-col.y));if(performance.now()<end)requestAnimationFrame(sample);else resolve(min);}sample();}));await p.keyboard.up('d');assert.ok(minDistance>=17.5,String(minDistance));
 await p.evaluate(()=>{const w=auroraDungeon.world;Object.assign(w.hero,{x:146,y:137,face:'left',state:'move'});});await p.keyboard.press('f');await p.waitForFunction(()=>AuroraMenu.isOpen);assert.match(await p.locator('#pageRight').innerText(),/O arquivo sob a maré/);await p.waitForTimeout(250);await p.screenshot({path:out+'/02-record.png'});await p.keyboard.press('Escape');await p.waitForTimeout(220);
 // O restante do roteiro antigo (baú fixo, fases guards/challenge, #roomFight) descrevia a sala única da 0.27–0.30;
 // o fluxo atual de combate é coberto por tests/gameplay-browser.cjs.
 assert.deepEqual(errors,[]);const report={lighting,minDistance,direction:{before,after},record:true,errors};fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});

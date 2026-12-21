const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4204'},stdio:'pipe'}),out='C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8';
(async()=>{await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>reject(new Error('Servidor saiu: '+code)))});const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url()));
await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:1,prologue:true,mantle:true,completed:['archive','glasshouse']}));localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
await p.goto('http://127.0.0.1:4204/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=forest');await p.waitForFunction(()=>window.auroraDungeon?.running);await p.waitForTimeout(800);
const data=await p.evaluate(()=>{
 const w=auroraDungeon.world,v=auroraDungeon.view,o=AuroraIsometricRoom.origin(v,w),canvas=()=>{const c=document.createElement('canvas');c.width=v.w;c.height=v.h;return c;};
 const one=canvas(),two=canvas();AuroraForestArt.backdrop(one.getContext('2d'),v,o,2,w.room);AuroraForestArt.backdrop(two.getContext('2d'),v,o,2.8,w.room);
 const a=one.getContext('2d').getImageData(0,0,v.w,v.h).data,b=two.getContext('2d').getImageData(0,0,v.w,v.h).data;let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
 const plant=[0,2,4,5,6].map(i=>new Set([0,.2,.4,.6,.8,1,1.2,1.4].map(t=>AuroraForestProps.sprite(i,t).canvas.toDataURL())).size);
 const corner=one.getContext('2d').getImageData(1,1,1,1).data;
 const floor=AuroraForestArt.bake(w.room),ctx=floor.canvas.getContext('2d');const point=AuroraRoomArt.point(floor.origin,256,192),land=ctx.getImageData(point.x,point.y,1,1).data;
 return{changed,plant,corner:[...corner],land:[...land],bounds:{...AuroraRoomModel.B}};
});
assert.ok(data.changed>250,JSON.stringify(data));assert.ok(data.plant.every(n=>n>=3),JSON.stringify(data.plant));assert.ok(data.corner[0]+data.corner[1]+data.corner[2]<100);assert.ok(data.land[0]+data.land[1]+data.land[2]>150);assert.equal(data.bounds.x1-data.bounds.x0,560);assert.ok(!requests.some(u=>u.includes('/forest/props.png')||u.includes('/forest/creatures.png')));assert.ok(requests.some(u=>u.includes('/forest/trees-void-v2.png')));
const sill=await p.evaluate(()=>{const w=auroraDungeon.world,r=[...w.floor.rooms.values()].find(r=>r.id==='falls'),a=AuroraForestArt.outlet(r).map(p=>AuroraRoomArt.point({x:0,y:0},...p));return{dy:Math.max(...a.map(p=>p.y))-Math.min(...a.map(p=>p.y)),dx:Math.max(...a.map(p=>p.x))-Math.min(...a.map(p=>p.x))};});assert.ok(sill.dy>4&&sill.dx>10,JSON.stringify(sill));
console.log('OK vazio escuro, névoa/meteoros animados, plantas com quadros próprios, ilha ampliada e sem atlas antigos');
await p.evaluate(()=>{auroraDungeon.world.roomBanner=null;auroraDungeon.world.hero.invul=999;});await p.screenshot({path:out+'/forest-void-large-entry.png'});
await p.evaluate(()=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,[...w.floor.rooms.values()].find(r=>r.id==='falls'),null);w.roomBanner=null;w.hero.invul=999;});await p.waitForTimeout(600);await p.screenshot({path:out+'/forest-void-large-falls.png'});
// Check the camera with the hero near each border on a narrower landscape screen.
await p.setViewportSize({width:1000,height:650});
for(const [x,y]of [[-7,192],[519,192],[256,53],[256,331]]){
 await p.evaluate(([x,y])=>{const w=auroraDungeon.world;Object.assign(w.hero,{x,y,state:'move',invul:999});w.projectiles=[];},[x,y]);await p.waitForTimeout(120);
 const pos=await p.evaluate(()=>{const w=auroraDungeon.world,v=auroraDungeon.view,q=AuroraIso.screenPoint(w.hero.x,w.hero.y);return{...q,w:v.w,h:v.h};});assert.ok(pos.x>12&&pos.x<pos.w-12&&pos.y>45&&pos.y<pos.h-18,JSON.stringify(pos));
}
await p.evaluate(()=>{const w=auroraDungeon.world;Object.assign(w.hero,{x:230,y:250,invul:999});});await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>auroraDungeon.setReduced(true));await p.waitForTimeout(200);await p.screenshot({path:out+'/forest-void-narrow.png'});assert.deepEqual(errors,[]);
console.log('OK câmera nas quatro bordas, viewport estreito e movimento reduzido sem erros');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const EDGE='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',SHOTS=process.env.SHOTS||'art/iso-13';
(async()=>{
 fs.mkdirSync(SHOTS,{recursive:true});const browser=await chromium.launch({executablePath:EDGE});const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:864}});page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto('http://127.0.0.1:4173/isometrico/');await page.waitForFunction(()=>!document.getElementById('play').disabled);await page.click('#play');await page.waitForTimeout(250);
  const report=await page.evaluate(()=>{
   const D=window.AuroraDungeon,I=window.AuroraIso,w=window.auroraDungeon.world;
   const rooms=[...w.floor.rooms.values()];
   const connected=new Set([w.floor.start]),queue=[w.floor.start];while(queue.length){const r=queue.shift();for(const d of Object.keys(r.doors)){const n=D.neighbor(w.floor,r,d);if(n&&!connected.has(n)){connected.add(n);queue.push(n);}}}
   function reachable(r,a,b){
    const snap=p=>({x:Math.round(p.x/4)*4,y:Math.round(p.y/4)*4});a=snap(a);b=snap(b);
    const key=(x,y)=>x+','+y,seen=new Set([key(a.x,a.y)]),q=[a];
    for(let i=0;i<q.length;i++){
     const p=q[i];if(Math.hypot(p.x-b.x,p.y-b.y)<6)return true;
     for(const [dx,dy]of [[4,0],[-4,0],[0,4],[0,-4]]){
      const x=p.x+dx,y=p.y+dy,k=key(x,y);if(x<D.INNER.x0+6||x>D.INNER.x1-6||y<D.INNER.y0+6||y>D.INNER.y1-6||seen.has(k)||D.blockedLocal(r,x,y,6,true))continue;
      seen.add(k);q.push({x,y});
     }
    }return false;
   }
   const layout=rooms.map(r=>{
    const arrivals=Object.keys(r.doors).map(d=>({d,...D.entryPoint(D.OPPOSITE[d])}));
    const blockedSpawns=r.spawns.filter(p=>D.blockedLocal(r,p.x,p.y,window.AuroraTuning.enemies[p.type].radius+1,true));
    return {title:r.title,key:D.key(r.gx,r.gy),arrivalsFree:arrivals.every(p=>!D.blockedLocal(r,p.x,p.y,6,true)),routesFree:arrivals.every(a=>arrivals.every(b=>reachable(r,a,b))),blockedSpawns,reciprocal:Object.keys(r.doors).every(d=>D.neighbor(w.floor,r,d)?.doors[D.OPPOSITE[d]])};
   });
   const arch=rooms.flatMap(r=>r.props.map(p=>({r,p}))).find(({p})=>p.kind==='arch');
   return {rooms:rooms.length,connected:connected.size,art:window.AuroraMoonScene.count,layout,archOpeningFree:!D.blockedLocal(arch.r,arch.p.x,arch.p.y,6,true)};
  });
  assert.equal(report.rooms,5);assert.equal(report.connected,5);assert.equal(report.art,44);assert.equal(report.archOpeningFree,true);
  for(const r of report.layout){assert.equal(r.arrivalsFree,true,'blocked arrival '+r.title);assert.equal(r.routesFree,true,'disconnected exits '+r.title);assert.deepEqual(r.blockedSpawns,[],'blocked spawn '+r.title);assert.equal(r.reciprocal,true);}
  await page.screenshot({path:path.join(SHOTS,'01-entry.png')});
  // Actual keyboard navigation through the first door; no direct room switch.
  const start=await page.evaluate(()=>window.auroraDungeon.world.room.title);
  for(let i=0;i<100;i++){
   const s=await page.evaluate(()=>{const w=window.auroraDungeon.world,d=window.AuroraDungeon.DOOR.n;return {title:w.room.title,x:w.hero.x,y:w.hero.y,target:d};});
   if(s.title!==start)break;
   const dx=s.target.x-s.x,dy=(s.target.y-18)-s.y;
   const dir=await page.evaluate(({dx,dy})=>window.AuroraIso.worldToScreen({x:dx,y:dy}),{dx,dy});
   const keys=[];if(Math.abs(dir.x)>.3)keys.push(dir.x>0?'d':'a');if(Math.abs(dir.y)>.3)keys.push(dir.y>0?'s':'w');
   for(const k of keys)await page.keyboard.down(k);await page.waitForTimeout(55);for(const k of keys)await page.keyboard.up(k);
  }
  await page.waitForTimeout(450);assert.equal(await page.evaluate(()=>window.auroraDungeon.world.room.isoTheme),'cistern','physical doorway should enter the cistern');
  await page.screenshot({path:path.join(SHOTS,'02-cistern.png')});
  const frames=await page.evaluate(()=>{
   const I=window.AuroraIso,w=window.auroraDungeon.world,c=document.createElement('canvas');c.width=480;c.height=288;const g=c.getContext('2d');
   const render=t=>{g.clearRect(0,0,480,288);I.drawRoom(g,w,{w:480,h:288},t);return g.getImageData(0,0,480,288).data;};const a=render(1),b=render(2);let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;return {water:w.room.isoEnvironment.water.length,changed};
  });assert.equal(frames.water,5);assert.ok(frames.changed>100);report.animation=frames;
  // Controlled room setups inspect every composition and apply real damage through
  // the combat API. This validates room state/loot/portal flow, not a manual campaign.
  report.encounters=[];
  for(const [key,file]of [['1,0','03-gallery.png'],['1,-1','04-ossuary.png'],['2,-1','05-sanctum.png']]){
   await page.evaluate(k=>{const w=window.auroraDungeon.world;window.AuroraCombat.enterRoom(w,w.floor.rooms.get(k),null);w.hero.hp=100;w.grace=4;},key);
   assert.equal(await page.evaluate(()=>window.auroraDungeon.world.doorsOpen),false);
   const killed=await page.evaluate(()=>{const w=window.auroraDungeon.world,C=window.AuroraCombat,count=w.enemies.length;for(const e of w.enemies)C.damageEnemy(w,e,999,0,{x:1,y:0});return count;});
   await page.waitForTimeout(850);
   const state=await page.evaluate(()=>{const w=window.auroraDungeon.world;return {open:w.doorsOpen,cleared:w.room.cleared,enemies:w.enemies.length,loot:w.loot.length};});
   assert.equal(state.open,true);assert.equal(state.cleared,true);assert.equal(state.enemies,0);report.encounters.push({key,killed,...state});
   await page.screenshot({path:path.join(SHOTS,file)});
  }
  assert.equal(await page.evaluate(()=>!!window.auroraDungeon.world.portal),true);
  // Enter the final portal through the actual simulation and verify the summary.
  await page.evaluate(()=>{const w=window.auroraDungeon.world;w.hero.x=w.portal.x;w.hero.y=w.portal.y;w.hero.state='move';});
  await page.keyboard.down('d');await page.waitForTimeout(80);await page.keyboard.up('d');await page.waitForTimeout(250);assert.equal(await page.locator('#summary').isVisible(),true);
  report.finished=await page.evaluate(()=>window.auroraDungeon.world.finished);assert.equal(report.finished,true);
  await page.screenshot({path:path.join(SHOTS,'06-summary.png')});
  const mobile=await browser.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true,deviceScaleFactor:1}),phone=await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));
  await phone.goto('http://127.0.0.1:4173/isometrico/');await phone.waitForFunction(()=>!document.getElementById('play').disabled);await phone.click('#play');await phone.waitForTimeout(200);
  const b=await phone.locator('#joystick').boundingBox(),session=await mobile.newCDPSession(phone),x=b.x+b.width/2,y=b.y+b.height/2;
  const get=()=>phone.evaluate(()=>{const w=window.auroraDungeon.world;return window.AuroraIso.proj(w.hero.x,w.hero.y);}),a=await get();
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x,y}]});await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:1,x:x+32,y:y-16}]});await phone.waitForTimeout(300);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const z=await get();assert.ok(z.x-a.x>5);report.mobile={dx:z.x-a.x,dy:z.y-a.y,emulated:true};
  await phone.screenshot({path:path.join(SHOTS,'07-mobile.png')});await mobile.close();
  report.errors=errors;assert.deepEqual(errors,[]);fs.writeFileSync(path.join(SHOTS,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});



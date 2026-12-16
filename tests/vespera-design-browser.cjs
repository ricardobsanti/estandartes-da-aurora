const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out='art/moon-024/review';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),errors=[],resources=[];
 try{
  const p=await b.newPage({viewport:{width:1440,height:864}});
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());resources.push(r.url());});
  await p.goto('http://127.0.0.1:4173/isometrico/');await p.waitForFunction(()=>!document.getElementById('play').disabled);await p.click('#play');
  // These are architecture review shots: omit only the temporary arrival card.
  await p.addStyleTag({content:'#roomCard{display:none!important}'});
  const rooms=await p.evaluate(()=>[...auroraDungeon.world.floor.rooms.entries()].map(([key,r])=>({key,theme:r.isoTheme,title:r.title})));
  for(let i=0;i<rooms.length;i++){
   await p.evaluate(key=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,w.floor.rooms.get(key),null);Object.assign(w.hero,{x:256,y:220,face:'up'});w.grace=99;},rooms[i].key);
   await p.waitForTimeout(250);await p.screenshot({path:out+'/'+(i+1)+'-'+rooms[i].theme+'.png'});
  }
  const style=await p.evaluate(()=>({count:AuroraMoonScene.count,fog:AuroraIso.fog,filter:document.querySelector('#game').getContext('2d').filter,smoothing:document.querySelector('#game').getContext('2d').imageSmoothingEnabled}));
  assert.equal(style.count,44);assert.equal(style.fog,true);assert.equal(style.filter,'none');assert.equal(style.smoothing,false);
  assert.ok(!resources.some(x=>x.includes('/otherworld/')),'previous room artwork is still loading');
  const m=await b.newPage({viewport:{width:915,height:412},isMobile:true,hasTouch:true});m.on('pageerror',e=>errors.push(e.message));
  await m.goto('http://127.0.0.1:4173/isometrico/');await m.waitForFunction(()=>!document.getElementById('play').disabled);await m.click('#play');await m.addStyleTag({content:'#roomCard{display:none!important}'});await m.waitForTimeout(150);
  const pixels=await m.evaluate(()=>{const c=document.querySelector('#game'),r=c.getBoundingClientRect();return {x:r.width/c.width,y:r.height/c.height};});
  assert.ok(Math.abs(pixels.x-pixels.y)<.01,JSON.stringify(pixels));
  await m.screenshot({path:out+'/6-mobile.png'});assert.deepEqual(errors,[]);
  const report={rooms,style,pixels,errors};fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});

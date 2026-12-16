const {chromium}=require('@playwright/test');const assert=require('node:assert/strict');const fs=require('node:fs');
const out='art/moon-024/records';fs.mkdirSync(out,{recursive:true});
async function start(p){await p.goto('http://127.0.0.1:4173/isometrico/');await p.waitForFunction(()=>!document.getElementById('play').disabled);await p.click('#play');await p.addStyleTag({content:'#roomCard{display:none!important}'});}
async function approach(p){await p.evaluate(()=>{const w=auroraDungeon.world,b=w.room.props.find(p=>p.kind==='pedestal');Object.assign(w.hero,{x:b.x+24,y:b.y+18,face:'left',state:'move'});});await p.waitForTimeout(100);}
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),errors=[],resources=[];
try{
 const p=await b.newPage({viewport:{width:1440,height:864}});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{resources.push(r.url());if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await start(p);await approach(p);await p.screenshot({path:out+'/01-book.png'});
 await p.keyboard.press('f');await p.waitForFunction(()=>AuroraMenu.isOpen&&AuroraMenu.state.tab==='records');
 assert.match(await p.locator('#pageRight').innerText(),/O último vigia/);await p.waitForTimeout(350);await p.screenshot({path:out+'/02-diary.png'});
 await p.keyboard.press('Escape');await p.waitForTimeout(220);await p.keyboard.press('f');await p.waitForFunction(()=>AuroraMenu.isOpen);assert.deepEqual(await p.evaluate(()=>auroraDungeon.world.records),['watch']);
 await p.keyboard.press('Escape');await p.waitForTimeout(220);await p.evaluate(()=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,w.floor.rooms.get('0,-1'),null);});await p.keyboard.press('i');await p.waitForFunction(()=>AuroraMenu.isOpen);assert.match(await p.locator('#pageRight').innerText(),/O último vigia/);
 assert.ok(!resources.some(u=>u.includes('/otherworld/')));
 assert.ok(!resources.some(u=>/environment\/(?:table|shelf[1-4]|moss[12]|crack[12]|paper[12])\.png/.test(u)),'distinctive source decorations still requested');
 const m=await b.newPage({viewport:{width:915,height:412},isMobile:true,hasTouch:true});m.on('pageerror',e=>errors.push(e.message));await start(m);await approach(m);await m.locator('#btnRead').waitFor({state:'visible'});await m.tap('#btnRead');await m.waitForFunction(()=>AuroraMenu.isOpen&&AuroraMenu.state.tab==='records');await m.waitForTimeout(300);await m.screenshot({path:out+'/03-mobile-diary.png'});
 assert.match(await m.locator('#pageRight').innerText(),/O último vigia/);const tabs=await m.locator('#menuTabs .tab').count();assert.equal(tabs,5);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({readWithF:true,mobileRead:true,retainedInDiary:true,distinctiveSourceDecorationsRemoved:true,errors},null,2));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});

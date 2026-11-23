const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>window.auroraDebug());
 async function worldClick(x,y){const s=await state();await page.mouse.click((x-s.camera.x+s.viewport.width/2)*1440/s.viewport.width,(y-s.camera.y+s.viewport.height/2)*900/s.viewport.height)}
 async function arrive(x,y,timeout=15000){await page.waitForFunction(({x,y})=>{const h=window.auroraDebug().hero;return Math.hypot(h.x-x,h.y-y)<42},{x,y},{timeout})}
 try{
 await page.goto('http://127.0.0.1:4173');
 await page.waitForFunction(()=>window.auroraDebug().mapReady&&window.auroraDebug().atlasReady&&window.auroraDebug().mobReady&&window.auroraDebug().animationReady);
 await page.screenshot({path:'art/start-final.png'});
 await page.fill('#heroName','Vigia de Teste');await page.click('#create');
 await page.click('#track');await arrive(635,785);await page.keyboard.press('f');await page.click('#accept');
 assert.equal((await state()).hero.quest,1);
 await page.click('#track');await arrive(1450,650,18000);
 await page.screenshot({path:'art/fields.png'});
 // Real input drives movement, enemy selection, attacks and consumables.
 for(let round=0;round<15&&(await state()).hero.kills<5;round++){
   let s=await state();const e=s.enemies.filter(e=>!e.dead&&!e.boss).sort((a,b)=>Math.hypot(a.x-s.hero.x,a.y-s.hero.y)-Math.hypot(b.x-s.hero.x,b.y-s.hero.y))[0];
   await worldClick(e.x,e.y-15);
   for(let t=0;t<12;t++){await page.keyboard.press('1');await page.waitForTimeout(350);const next=await state();if(next.hero.hp<next.hero.maxHp*.5)await page.keyboard.press('3');if(next.hero.kills>s.hero.kills)break;}
 }
 assert.ok((await state()).hero.kills>=5,'five enemies defeated through game input');assert.equal((await state()).hero.quest,2);
 await page.click('#track');await arrive(635,785,18000);await page.keyboard.press('f');await page.click('#reward');
 assert.ok((await state()).hero.reward);assert.ok((await state()).hero.level>=3);
 await page.keyboard.press('b');await page.click('#equip');assert.ok((await state()).hero.equipped);await page.keyboard.press('Escape');
 await page.click('#track');await arrive(955,795,10000);await page.keyboard.press('f');await page.click('#evolve');assert.ok((await state()).hero.evolved);
 await page.screenshot({path:'art/play-final.png'});
 await page.keyboard.press('Escape');await page.click('#saveExit');await page.reload();await page.getByRole('button',{name:'Continuar',exact:true}).click();assert.ok((await state()).hero.evolved);assert.ok((await state()).hero.equipped);
 await page.keyboard.press('m');await page.waitForSelector('#largeMap');await page.keyboard.press('Escape');
 await page.setViewportSize({width:1366,height:768});await page.screenshot({path:'art/desktop-1366.png'});
 assert.deepEqual(errors,[]);console.log('PASS: creation, quest, pathfinding, combat, rewards, equipment, ascension, reload persistence, map, 1366px layout; no browser errors.');
 }catch(e){await page.screenshot({path:'art/test-failure.png'});console.error(JSON.stringify(await state(),null,2));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4220'},stdio:'pipe'});
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
await p.addInitScript(()=>{localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive','glasshouse']}));localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));window.mockPad={index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[mockPad];});
for(const chapter of ['archive','glasshouse','forest']){
 await p.goto('http://127.0.0.1:4220/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo='+chapter);await p.waitForFunction(()=>window.auroraDungeon?.running);
 const counts=await p.evaluate(()=>{const w=auroraDungeon.world;for(const r of w.floor.rooms.values())r.visited=!r.secret;w.grace=999;return{local:AuroraChapterMap.local(w.floor,w.room).length,full:AuroraChapterMap.explored(w.floor,w.room).length};});assert.ok(counts.local<=5);assert.ok(counts.full>counts.local);
 await p.keyboard.press('Escape');await p.locator('#pauseMap').click();await p.waitForSelector('#bigMap');assert.equal(await p.locator('#pausePanel').isVisible(),false);assert.equal(await p.locator('#menuTabs').isVisible(),false);assert.equal(await p.locator('#menuCommands .cmd').count(),3);assert.equal(await p.evaluate(()=>auroraDungeon.paused),true);
 await p.locator('#mapDestinationSet').click();assert.equal(await p.locator('#mapRouteSummary').getAttribute('data-route'),'arrived');await p.keyboard.press('Delete');assert.equal(await p.locator('#mapRouteSummary').getAttribute('data-route'),'none');
 const destination=await p.evaluate(()=>{const w=auroraDungeon.world;return AuroraChapterMap.passages(w,w.room).find(r=>!r.blocked).to.title;});
 await p.locator('.map-room').filter({hasText:destination}).click();await p.keyboard.press('Enter');assert.equal(await p.locator('#mapRouteSummary').getAttribute('data-route'),'ready');assert.equal(await p.locator('.map-room.map-target').count(),1);
 await p.evaluate(()=>{auroraDungeon.world.doorsOpen=false;AuroraMenu.render()});assert.equal(await p.locator('#mapRouteSummary').getAttribute('data-route'),'blocked');
 await p.evaluate(()=>{auroraDungeon.world.doorsOpen=true;AuroraMenu.render()});assert.equal(await p.locator('#mapRouteSummary').getAttribute('data-route'),'ready');
 await p.evaluate(()=>{mockPad.buttons[2]={pressed:true,value:1}});await p.waitForTimeout(220);await p.evaluate(()=>{mockPad.buttons[2]={pressed:false,value:0}});await p.waitForFunction(()=>!auroraDungeon.world.mapDestinationId);assert.equal(await p.locator('#mapRouteSummary').getAttribute('data-route'),'none');await p.locator('#mapDestinationSet').click();
 const marked=await p.evaluate(()=>auroraDungeon.world.mapDestinationId);
 const shown=await p.evaluate(()=>{const w=auroraDungeon.world,known=AuroraChapterMap.explored(w.floor,w.room);return{names:known.map(r=>r.title),hidden:[...w.floor.rooms.values()].filter(r=>!r.visited).map(r=>r.title)}});
 for(const name of shown.names)assert.ok((await p.locator('.map-room-list').innerText()).includes(name));
 for(const name of shown.hidden)assert.ok(!(await p.locator('#menuPages').innerText()).includes(name));
 assert.equal(await p.locator('.map-room').count(),counts.full);
 await p.locator('.map-room').last().click();const lastName=await p.locator('.map-room').last().innerText();assert.ok(lastName.includes((await p.locator('#mapSelection strong').innerText()).split(' · ')[1]));
 await p.keyboard.press('ArrowUp');assert.equal(await p.locator('.map-room[aria-pressed="true"]').count(),1);
 const puzzleTitle=await p.evaluate(()=>{const w=auroraDungeon.world;return [...w.floor.rooms.values()].find(r=>AuroraChapterMap.markers(r).some(m=>m.kind==='puzzle')).title});
 await p.locator('.map-room').filter({hasText:puzzleTitle}).click();assert.equal(await p.locator('#mapSelection [aria-label="Puzzle pendente"]').count(),1);assert.ok(await p.locator('.map-passages [data-passage="blocked"]').count()>0);
 const solved=await p.evaluate(()=>{const w=auroraDungeon.world,r=[...w.floor.rooms.values()].find(r=>AuroraChapterMap.markers(r).some(m=>m.kind==='puzzle')),before=w.room,hero={x:w.hero.x,y:w.hero.y,state:w.hero.state,platform:w.hero.platform};
 w.room=r;w.hero.state='move';w.hero.platform=null;
 if(r.forest?.puzzle){for(const symbol of r.forest.puzzle){const t=r.props.find(p=>p.kind==='forestTotem'&&p.symbol===symbol);Object.assign(w.hero,{x:t.x,y:t.y});AuroraForest.target(w).act();}}
 else if(r.garden?.plates?.length){for(const plate of r.garden.plates){Object.assign(w.hero,{x:plate.x,y:plate.y});w.events=[{type:'jumpLand'}];AuroraGardenTrials.update(w,0);}}
 else for(const brazier of r.props.filter(p=>p.kind==='brazier'))AuroraChapter.lightBrazier(w,brazier);
 w.room=before;Object.assign(w.hero,hero);AuroraMenu.render();return AuroraChapterMap.markers(r).find(m=>m.kind==='puzzle');});
 assert.equal(solved.done,true);assert.equal(await p.locator('#mapSelection [aria-label="Puzzle resolvido"]').count(),1);assert.ok((await p.locator('#mapSelection').innerText()).includes('Puzzle resolvido'));
 if(chapter==='forest'){
  const gate=await p.evaluate(()=>{const w=auroraDungeon.world,[from,to,circuit]=AuroraForest.gates.find(([, ,c])=>!w.floor.waterworks[c].opened),a=[...w.floor.rooms.values()].find(r=>r.id===from),b=[...w.floor.rooms.values()].find(r=>r.id===to),before=w.room;
   a.visited=b.visited=true;a.cleared=b.cleared=true;w.room=a;AuroraForest.update(w,0);
   const route=()=>AuroraChapterMap.passages(w,a).find(p=>p.to===b),states=[route().blocked];
   AuroraForest.activate(w,circuit);AuroraForest.update(w,.2);states.push(route().blocked);AuroraForest.update(w,5);states.push(route().blocked);
   w.room=before;AuroraMenu.render();return{title:a.title,states};});
  assert.deepEqual(gate.states,[true,true,false]);await p.locator('.map-room').filter({hasText:gate.title}).click();assert.ok(await p.locator('.map-passages [data-passage="open"]').count()>0);
 }
 const time=await p.evaluate(()=>auroraDungeon.world.time);await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>auroraDungeon.world.time),time);
 if(chapter==='forest')await p.screenshot({path:'C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8/mapa-pausa-0.40.8.png'});
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!AuroraMenu.state.open);assert.equal(await p.locator('#pausePanel').isVisible(),true);assert.equal(await p.evaluate(()=>document.activeElement.id),'pauseMap');
 await p.locator('#pauseMap').click();assert.equal(await p.evaluate(()=>auroraDungeon.world.mapDestinationId),marked);assert.equal(await p.locator('.map-room.map-target').count(),1);await p.waitForTimeout(220);await p.evaluate(()=>{mockPad.buttons[1]={pressed:true,value:1}});await p.waitForTimeout(250);await p.evaluate(()=>{mockPad.buttons[1]={pressed:false,value:0}});await p.waitForFunction(()=>!AuroraMenu.state.open);assert.equal(await p.evaluate(()=>auroraDungeon.paused),true);
 await p.locator('#pauseMap').click();await p.waitForTimeout(200);await p.locator('#menuClose').click();await p.waitForFunction(()=>!AuroraMenu.state.open);await p.locator('#resumeGame').click();assert.equal(await p.evaluate(()=>auroraDungeon.paused),false);
 await p.evaluate(()=>auroraDungeon.openMenu('map'));assert.equal(await p.locator('#menuTabs').isVisible(),true);await p.keyboard.press('Escape');await p.waitForFunction(()=>!AuroraMenu.state.open);
 console.log(chapter,counts,'mapa, pausa, teclado, B e mouse OK');
}
assert.deepEqual(errors,[]);
}finally{await browser.close();server.kill();}})().catch(e=>{console.error(e);server.kill();process.exitCode=1;});

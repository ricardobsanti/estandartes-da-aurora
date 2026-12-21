const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4203'},stdio:'pipe'}),out='C:/Users/ricar/.codex/visualizations/2026/11/25/01a21333-b822-7303-bd77-00aad0238bf8';
(async()=>{await new Promise(r=>server.stdout.once('data',r));const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url()));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('estandartes-som','1');localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:1,prologue:true,mantle:true,completed:['archive','glasshouse']}));localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
 await p.goto('http://127.0.0.1:4203/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=forest');await p.waitForFunction(()=>window.auroraDungeon?.running);await p.mouse.click(700,450);await p.evaluate(()=>{KalandraAudio.setEnabled(true);KalandraAudio.unlock();AuroraSound.start(auroraDungeon.world)});await p.waitForFunction(()=>KalandraAudio.engine.live);
 await p.evaluate(()=>{window.sluiceEvents=[];const old=AuroraSound.events;AuroraSound.events=list=>{sluiceEvents.push(...list.filter(e=>e.type.startsWith('forestSluice')).map(e=>e.type));return old(list)};});
 const poses=await p.evaluate(()=>{
  const result={};for(const type of AuroraForestCreatures.types){const s=AuroraForestCreatures.sheet(type),set={};
   for(const state of ['idle','walk','windup','lunge','recover'])set[state]=new Set(s[state].map(c=>c.toDataURL())).size;
   result[type]=set;
  }return result;
 });
 for(const [type,states]of Object.entries(poses))for(const [state,n]of Object.entries(states))assert.ok(n>=(state==='walk'?6:state==='lunge'?2:3),`${type} ${state}: ${n}`);
 assert.ok(!requests.some(u=>u.includes('/forest/creatures.png')));console.log('OK oito espécies: repouso, marcha, preparação, ataque e recuperação com quadros distintos; sem atlas antigo');
 await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=720;c.height=570;const g=c.getContext('2d');g.fillStyle='#20313d';g.fillRect(0,0,c.width,c.height);g.font='12px monospace';
  for(const [row,type]of AuroraForestCreatures.types.entries()){
   g.fillStyle='#e8d8ae';g.fillText(type,8,22+row*68);
   const d=AuroraForestCreatures.sheet(type);for(const [col,state]of ['idle','walk','windup','lunge','recover'].entries())g.drawImage(d[state][Math.floor(d[state].length/2)],180+col*105,2+row*68,Math.round(d.idle[0].width*.7),Math.round(d.idle[0].height*.7));
  }window.monsterSheet=c.toDataURL();
 });
 require('node:fs').writeFileSync(out+'/forest-native-cycles.png',Buffer.from((await p.evaluate(()=>monsterSheet)).split(',')[1],'base64'));
 const enter=async id=>{await p.evaluate(id=>{const w=auroraDungeon.world,r=[...w.floor.rooms.values()].find(r=>r.id===id);AuroraCombat.enterRoom(w,r,null);w.hero.invul=999;Object.assign(w.hero,AuroraForest.safePoint(w.room,230,248,7));w.roomBanner=null;},id);await p.waitForTimeout(150)};
 const solve=async id=>{await enter(id);const seq=await p.evaluate(()=>auroraDungeon.world.room.forest.puzzle);for(const n of seq){await p.evaluate(n=>{const w=auroraDungeon.world,t=w.room.props.find(p=>p.kind==='forestTotem'&&p.symbol===n);Object.assign(w.hero,{x:t.x,y:t.y+17,state:'move'});},n);await p.keyboard.press('f');await p.waitForTimeout(120);}};
 await enter('riverBend');await p.screenshot({path:out+'/forest-water-high.png'});
 await solve('seedCircle');await p.waitForTimeout(800);assert.equal(await p.evaluate(()=>auroraDungeon.world.floor.waterworks.nascente.opened),true);
 await p.screenshot({path:out+'/forest-sluice-moving.png'});
 await p.evaluate(()=>auroraDungeon.setPaused(true));const level=await p.evaluate(()=>auroraDungeon.world.room.forest.level);await p.waitForTimeout(650);assert.equal(await p.evaluate(()=>auroraDungeon.world.room.forest.level),level);await p.evaluate(()=>auroraDungeon.setPaused(false));
 await p.waitForFunction(()=>auroraDungeon.world.floor.waterworks.nascente.t===5.2);await enter('den');assert.equal(await p.evaluate(()=>auroraDungeon.world.room.exitLocks.s),false);
 await enter('riverBend');await p.screenshot({path:out+'/forest-water-low.png'});
 assert.equal(await p.evaluate(()=>auroraDungeon.world.floor.waterworks.cascata.opened),false);
 await solve('seasons');await p.waitForFunction(()=>auroraDungeon.world.floor.waterworks.cascata.t===5.2);
 await enter('falls');assert.equal(await p.evaluate(()=>auroraDungeon.world.room.exitLocks.e),false);await p.screenshot({path:out+'/forest-secret-revealed.png'});
 const sounds=await p.evaluate(()=>sluiceEvents);assert.equal(sounds.filter(e=>e==='forestSluiceStart').length,2);assert.equal(sounds.filter(e=>e==='forestSluiceStop').length,2);assert.ok(sounds.includes('forestSluiceFlow'));
 await enter('behindFalls');await enter('falls');assert.equal(await p.evaluate(()=>auroraDungeon.world.room.exitLocks.e),false);
 await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>auroraDungeon.setReduced(true));await enter('seasons');await p.waitForTimeout(100);assert.deepEqual(errors,[]);
 console.log('OK F real, duas comportas, pausa, água alta/baixa, passagens liberadas, revisita, áudio e movimento reduzido');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
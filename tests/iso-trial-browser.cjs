const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const EDGE='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const shots=process.env.SHOTS||'art/iso-12';
(async()=>{
  fs.mkdirSync(shots,{recursive:true});
  const browser=await chromium.launch({executablePath:EDGE});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:864}});
    page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    await page.goto('http://127.0.0.1:4173/isometrico/?camara=1');await page.waitForFunction(()=>!document.getElementById('play').disabled);await page.click('#play');await page.waitForTimeout(250);
    const report=await page.evaluate(()=>{
      const I=window.AuroraIso,D=window.AuroraDungeon,w=window.auroraDungeon.world;
      const vectors=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
      const alignment=vectors.map(([x,y])=>{const actual=I.worldToScreen(I.screenToWorld({x,y})),m=Math.hypot(x,y);return (actual.x*x+actual.y*y)/m;});
      const ground=I.proj(100,100),number=I.projectEffect({kind:'number',color:'enemy',x:100,y:66},{x:0,y:0});
      return {singleRoom:w.floor.rooms.size,trial:w.trial,artReady:window.AuroraIsoArt.ready,sprites:window.AuroraIsoArt.count,enemies:w.enemies.length,alignment,damageAnchor:Math.abs(number.x-ground.x)<1e-6&&Math.abs(number.y-ground.y+34)<1e-6,propsOnGround:w.room.props.every(p=>p.x>D.INNER.x0&&p.x<D.INNER.x1&&p.y>D.INNER.y0&&p.y<D.INNER.y1)};
    });
    assert.equal(report.singleRoom,1);assert.equal(report.trial,true);assert.equal(report.artReady,true);assert.equal(report.sprites,8);assert.equal(report.enemies,0);assert.equal(report.propsOnGround,true);assert.equal(report.damageAnchor,true);
    for(const dot of report.alignment)assert.ok(dot>.9999,'stick direction differs from screen movement');
    await page.screenshot({path:path.join(shots,'01-exploration.png')});
    const before=await page.evaluate(()=>({x:window.auroraDungeon.world.hero.x,y:window.auroraDungeon.world.hero.y}));
    await page.keyboard.down('d');await page.waitForTimeout(240);await page.keyboard.up('d');
    const after=await page.evaluate(()=>({x:window.auroraDungeon.world.hero.x,y:window.auroraDungeon.world.hero.y}));
    assert.ok(after.x>before.x+5&&after.y<before.y-5,'screen-right movement should move +x/-y');
    // Deliberate occlusion setup on free ground, using the real renderer and fade.
    await page.evaluate(()=>{
      const w=window.auroraDungeon.world,p=w.room.props.find(p=>p.kind==='column');w.hero.x=p.x-18;w.hero.y=p.y-18;w.hero.moving=false;
    });
    await page.waitForTimeout(450);
    report.occlusion=await page.evaluate(()=>{
      const w=window.auroraDungeon.world,p=w.room.props.find(p=>p.kind==='column');return {opacity:p.isoOpacity,free:!window.AuroraDungeon.blockedLocal(w.room,w.hero.x,w.hero.y,6,true)};
    });
    assert.equal(report.occlusion.free,true);assert.ok(report.occlusion.opacity<.5,'column should fade when it covers the hero');
    await page.screenshot({path:path.join(shots,'02-occlusion.png')});
    await page.keyboard.press('i');await page.waitForTimeout(250);assert.equal(await page.locator('#menu').isVisible(),true);await page.keyboard.press('Escape');await page.waitForTimeout(180);
    // Check collision with the north/west corner at a controlled free starting point.
    await page.evaluate(()=>{const w=window.auroraDungeon.world,D=window.AuroraDungeon;w.hero.x=D.INNER.x0+15;w.hero.y=D.INNER.y0+16;});
    await page.keyboard.down('w');await page.waitForTimeout(450);await page.keyboard.up('w');
    report.wallBlocked=await page.evaluate(()=>{const w=window.auroraDungeon.world;return !window.AuroraDungeon.blockedLocal(w.room,w.hero.x,w.hero.y,5.9,true);});
    assert.equal(report.wallBlocked,true);
    await page.click('#isoReset');await page.click('#isoEncounter');await page.waitForTimeout(350);
    assert.equal(await page.evaluate(()=>window.auroraDungeon.world.enemies.length),3);
    report.combatZoom=await page.evaluate(()=>window.AuroraIso.camera.zoom);assert.ok(report.combatZoom>1.02);
    // Controlled melee setup: player actions use the real input, damage and collision.
    await page.evaluate(()=>{
      const w=window.auroraDungeon.world,e=w.enemies.find(e=>e.type==='eco'),D=window.AuroraDungeon,I=window.AuroraIso;
      const positions=[[e.x+22,e.y],[e.x-22,e.y],[e.x,e.y+22],[e.x,e.y-22]];
      const s=positions.find(([x,y])=>!D.blockedLocal(w.room,x,y,7,true));w.hero.x=s[0];w.hero.y=s[1];w.grace=3;
      const d=I.worldToScreen({x:e.x-w.hero.x,y:e.y-w.hero.y});w.hero.face=Math.abs(d.x)>Math.abs(d.y)?d.x>0?'right':'left':d.y>0?'down':'up';window.trialEnemy=e;
    });
    for(let i=0;i<4;i++){await page.keyboard.press('j');await page.waitForTimeout(180);}
    report.enemyHp=await page.evaluate(()=>window.trialEnemy.hp);assert.ok(report.enemyHp<60,'real directional attacks should hit the enemy');
    await page.screenshot({path:path.join(shots,'03-combat.png')});
    await page.click('#isoReset');await page.waitForTimeout(700);
    report.restoredZoom=await page.evaluate(()=>window.AuroraIso.camera.zoom);assert.ok(report.restoredZoom<1.002);
    // Real CDP touch events in a landscape mobile viewport; this is emulation.
    const mobile=await browser.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true,deviceScaleFactor:1});
    const phone=await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto('http://127.0.0.1:4173/isometrico/?camara=1');await phone.waitForFunction(()=>!document.getElementById('play').disabled);await phone.click('#play');await phone.waitForTimeout(250);
    const stick=await phone.locator('#joystick').boundingBox(),session=await mobile.newCDPSession(phone),x=stick.x+stick.width/2,y=stick.y+stick.height/2;
    const point=()=>phone.evaluate(()=>{const w=window.auroraDungeon.world;return window.AuroraIso.proj(w.hero.x,w.hero.y);});
    const a=await point();
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x,y}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:1,x:x+36,y:y-18}]});await phone.waitForTimeout(350);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const b=await point(),dx=b.x-a.x,dy=b.y-a.y;
    report.mobile={dx,dy,emulated:true};assert.ok(dx>5&&dy<0);assert.ok(Math.abs(dy/dx+.5)<.08,'touch direction should match the finger');
    await phone.screenshot({path:path.join(shots,'04-mobile.png')});
    await mobile.close();
    report.errors=errors;assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(shots,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

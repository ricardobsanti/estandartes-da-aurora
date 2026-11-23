// Integration: raster art loads, every crypt theme renders, geometry remains intact,
// ambient animation changes actual pixels, and analog controls still work on touch.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const shots = process.env.SHOTS || 'art/crypt-11';

(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: EDGE });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 864 } });
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto('http://127.0.0.1:4173/masmorra/');
    await page.waitForFunction(() => !document.getElementById('play').disabled);
    await page.click('#play');
    const report = await page.evaluate(() => {
      const D = window.AuroraDungeon, C = window.AuroraCombat, R = window.AuroraRender, A = window.AuroraAtmosphere;
      const results = [];
      const found = new Map();
      for (let seed = 1; seed < 25 && found.size < 5; seed++) {
        const world = C.createWorld(seed);
        for (const room of world.floor.rooms.values()) if (!found.has(room.template)) found.set(room.template, {room,world});
      }
      const geometry = room => {
        const values=[];
        for(let y=0;y<D.H;y+=8)for(let x=0;x<D.W;x+=8)values.push(+D.blockedLocal(room,x,y,6,true));
        return values.join('');
      };
      for (const [name,{room,world}] of found) {
        const before = geometry(room);
        const c = document.createElement('canvas'); c.width=D.W;c.height=D.H;
        const g = c.getContext('2d'); g.imageSmoothingEnabled=false;
        const render = time => { g.clearRect(0,0,D.W,D.H);R.drawRoom(g,world,room,0,0,time,false);return g.getImageData(0,0,D.W,D.H).data; };
        const first = render(1), second = render(2.5);
        let changed=0,visible=0;
        for(let i=0;i<first.length;i+=4){if(first[i]+first[i+1]+first[i+2]>40)visible++;if(first[i]!==second[i]||first[i+1]!==second[i+1]||first[i+2]!==second[i+2])changed++;}
        results.push({name,geometryPreserved:before===geometry(room),changedPixels:changed,visiblePixels:visible,pools:room.atmosphere.pools.length,plants:room.surfaceDetails.plants.length,spouts:room.surfaceDetails.spouts.length});
      }
      const cutouts=[];
      for(let n=0;n<8;n++){
        const c=document.createElement('canvas');c.width=80;c.height=90;const g=c.getContext('2d');A.sprite(g,n,40,80);
        const d=g.getImageData(0,0,80,90).data;let opaque=0;for(let i=3;i<d.length;i+=4)if(d[i]>200)opaque++;
        cutouts.push({index:n,opaque,corner:d[3]});
      }
      window.cryptReviewRooms=found;
      return {ready:A.ready,surfacesReady:window.AuroraSurfaces.ready,surfacesCount:window.AuroraSurfaces.count,themes:results,cutouts};
    });
    assert.equal(report.ready,true);
    assert.equal(report.surfacesReady,true,'surface atlas must load before the play button is enabled');
    assert.equal(report.surfacesCount,8);
    assert.equal(report.themes.length,5,'all five themes must be exercised');
    for(const theme of report.themes){assert.equal(theme.geometryPreserved,true,theme.name);assert.ok(theme.changedPixels>50,`animation frozen: ${theme.name}`);assert.ok(theme.visiblePixels>60000,`blank room: ${theme.name}`);}
    for(const sprite of report.cutouts){assert.equal(sprite.corner,0);assert.ok(sprite.opaque>100,`empty sprite ${sprite.index}`);}
    for(const theme of report.themes)assert.ok(theme.plants>=4,`missing border vegetation: ${theme.name}`);
    assert.ok(report.themes.some(t=>t.spouts>0),'water-spout room must be rendered');
    for(const theme of report.themes){
      await page.evaluate(name=>{
        const {room}=window.cryptReviewRooms.get(name),w=window.auroraDungeon.world;
        room.cleared=true;window.AuroraCombat.enterRoom(w,room,null);w.enemies=[];w.hero.hp=100;w.portal=null;
        if(window.AuroraDungeon.blockedLocal(room,w.hero.x,w.hero.y,7,true)) {
          const D=window.AuroraDungeon,spots=[];
          for(let y=D.INNER.y0+20;y<D.INNER.y1-12;y+=12)for(let x=D.INNER.x0+20;x<D.INNER.x1-12;x+=12)if(!D.blockedLocal(room,x,y,7,true))spots.push({x,y,d:Math.hypot(x-w.hero.x,y-w.hero.y)});
          spots.sort((a,b)=>a.d-b.d);if(spots[0]){w.hero.x=spots[0].x;w.hero.y=spots[0].y;}
        }
      },theme.name);
      await page.waitForTimeout(180);
      await page.screenshot({path:path.join(shots,`${theme.name}.png`)});
    }
    await page.keyboard.down('d');await page.waitForTimeout(220);await page.keyboard.up('d');
    await page.keyboard.press('j');await page.waitForTimeout(120);
    await page.screenshot({path:path.join(shots,'attack.png')});
    await page.keyboard.press('Space');await page.waitForTimeout(160);
    await page.screenshot({path:path.join(shots,'roll.png')});
    // Real pointer events on the virtual stick, rather than injecting movement state.
    const mobile = await browser.newContext({ viewport:{width:932,height:430},hasTouch:true,isMobile:true,deviceScaleFactor:1 });
    const phone = await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto('http://127.0.0.1:4173/masmorra/');
    await phone.waitForFunction(()=>!document.getElementById('play').disabled);
    await phone.click('#play');await phone.waitForTimeout(200);
    const stick = await phone.locator('#joystick').boundingBox();
    assert.ok(stick,'joystick should exist on mobile');
    const session=await mobile.newCDPSession(phone);
    const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
    const before = await phone.evaluate(()=>window.auroraDungeon.world.hero.x);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+34,y,id:1}]});
    await phone.waitForTimeout(300);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const after=await phone.evaluate(()=>window.auroraDungeon.world.hero.x);
    assert.ok(after>before+5,`analog movement failed: ${before}->${after}`);
    await phone.screenshot({path:path.join(shots,'mobile-landscape.png')});
    report.mobile={before,after,emulated:true};
    report.errors=errors;
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(shots,'report.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify(report,null,2));
    await mobile.close();
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});

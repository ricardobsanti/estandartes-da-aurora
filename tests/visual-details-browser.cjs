// Visual review plus actual chest pickup and high-resolution notification checks.
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const shots=process.env.SHOTS||'art/iso-17';
(async()=>{
  fs.mkdirSync(shots,{recursive:true});
  const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:864}});await page.addInitScript(()=>{window.AURORA_SEM_CACHE=true;localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    await page.goto('http://127.0.0.1:4173/isometrico/');
    await page.waitForFunction(()=>!document.getElementById('play').disabled);await page.click('#play');
    await page.waitForTimeout(3900);
    await page.screenshot({path:path.join(shots,'01-pit.png')});
    await page.evaluate(()=>{const w=auroraDungeon.world;AuroraCombat.enterRoom(w,w.floor.rooms.get('0,-1'),null);});
    await page.waitForTimeout(3900);
    const water=await page.evaluate(()=>{
      const w=auroraDungeon.world,room=w.room,D=AuroraDungeon,water=room.isoEnvironment.water;
      const furniture=room.props.filter(p=>p.kind==='fountain'||p.chest);
      return {count:water.length,fraction:water.reduce((s,p)=>s+Math.PI*p.rx*p.ry,0)/((D.INNER.x1-D.INNER.x0)*(D.INNER.y1-D.INNER.y0)),dryFurniture:water.every(p=>furniture.every(f=>((f.x-p.x)/(p.rx*1.2+26))**2+((f.y-p.y)/(p.ry*1.2+26))**2>1))};
    });
    assert.equal(water.count,5);assert.ok(water.fraction<.04);assert.equal(water.dryFurniture,true);
    await page.screenshot({path:path.join(shots,'02-water.png')});
    await page.evaluate(()=>{
      const w=auroraDungeon.world;AuroraCombat.enterRoom(w,w.floor.start,null);
      const p=w.room.props.find(p=>p.chest);AuroraCombat.openChest(w,p);w.hero.x=p.x-60;w.hero.y=p.y;
      const original=CanvasRenderingContext2D.prototype.fillText;
      window.lootText=[];
      CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
        if(this.canvas.id==='hud'&&/moedas|Lâmina|baú|Vigília/.test(text)){
          const tr=this.getTransform(),m=this.measureText(text);
          window.lootText.push({text,font:this.font,x,y,right:x+m.width,canvas:this.canvas.id,scale:tr.a});
        }
        return original.call(this,text,x,y,...rest);
      };
    });
    await page.waitForTimeout(3900);
    const chest=await page.evaluate(()=>({open:auroraDungeon.world.room.props.find(p=>p.chest).opened,drops:auroraDungeon.world.loot.length}));
    assert.equal(chest.open,true);assert.ok(chest.drops>0);
    await page.screenshot({path:path.join(shots,'03-loot.png')});
    // Real simulation pickup drives the toasts: no synthetic UI event injection.
    const before=await page.evaluate(()=>{
      const w=auroraDungeon.world,before={gold:w.bag.gold,swords:SanctuaryBag.count(w.bag,'runeblade')};
      AuroraCombat.spawnLoot(w,w.hero.x,w.hero.y,[{id:'runeblade',qty:1},{id:'coin',qty:4}],0);
      for(const it of w.loot){if(Math.hypot(it.x-w.hero.x,it.y-w.hero.y)<2)Object.assign(it,{z:0,vz:0,vx:0,vy:0,t:2});}
      return before;
    });
    await page.waitForFunction(()=>window.lootText.some(t=>t.text==='Lâmina Rúnica'));
    await page.waitForTimeout(300);
    const pickup=await page.evaluate(()=>({gold:auroraDungeon.world.bag.gold,swords:SanctuaryBag.count(auroraDungeon.world.bag,'runeblade'),text:window.lootText.filter(t=>t.text==='Lâmina Rúnica').at(-1)}));
    assert.equal(pickup.gold,before.gold+4);assert.equal(pickup.swords,before.swords+1);
    assert.match(pickup.text.font,/Pixelify/);assert.ok(parseFloat(pickup.text.font.match(/(\d+)px/)[1])>=14);
    assert.ok(pickup.text.x>0&&pickup.text.right<1440);assert.equal(pickup.text.scale,1);
    await page.screenshot({path:path.join(shots,'04-messages.png')});
    // Text survives past the old 2.4-second lifetime and expires after 4.2 seconds.
    await page.waitForTimeout(1600);const n=await page.evaluate(()=>window.lootText.length);
    await page.waitForTimeout(100);assert.ok(await page.evaluate(n=>window.lootText.length>n,n));
    await page.waitForTimeout(1200);const ended=await page.evaluate(()=>window.lootText.length);
    await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>window.lootText.length),ended);
    await page.evaluate(()=>{const w=auroraDungeon.world,D=AuroraDungeon;AuroraCombat.enterRoom(w,w.floor.rooms.get('0,-1'),null);w.hero.x=D.DOOR.s.x;w.hero.y=D.DOOR.s.y-35;});
    await page.waitForFunction(()=>window.lootText.some(t=>t.text==='Vigília'));
    await page.waitForTimeout(3900);
    const passage=await page.evaluate(()=>window.lootText.filter(t=>t.text==='Vigília').at(-1));
    assert.match(passage.font,/Pixelify/);assert.equal(passage.canvas,'hud');assert.equal(passage.scale,1);
    await page.screenshot({path:path.join(shots,'06-passage.png')});
    const phone=await browser.newPage({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
    phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto('http://127.0.0.1:4173/isometrico/');await phone.waitForFunction(()=>!document.getElementById('play').disabled);await phone.click('#play');
    await phone.waitForTimeout(3900);
    await phone.evaluate(()=>{const w=auroraDungeon.world;AuroraCombat.spawnLoot(w,w.hero.x,w.hero.y,[{id:'runeblade',qty:1}],0);for(const it of w.loot)Object.assign(it,{z:0,vz:0,vx:0,vy:0,t:2});});
    await phone.waitForTimeout(450);await phone.screenshot({path:path.join(shots,'05-mobile.png')});
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(shots,'details-report.json'),JSON.stringify({water,chest,pickup,passage,errors},null,2));
    console.log(JSON.stringify({water,chest,pickup,passage,errors},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

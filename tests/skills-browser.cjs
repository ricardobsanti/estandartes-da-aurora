const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const shots='art/combat-022';fs.mkdirSync(shots,{recursive:true});
async function setup(page){
  await page.addInitScript(()=>localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]})));await page.goto('http://127.0.0.1:4173/isometrico/');
  await page.waitForFunction(()=>!document.getElementById('play').disabled);await page.click('#play');
  await page.waitForTimeout(3600);
  await page.evaluate(()=>{
    const w=auroraDungeon.world;Object.assign(w.hero,{x:256,y:185,face:'right'});w.grace=99;w.room.cleared=true;w.hero.energy=100;
    w.enemies=[{id:90,type:'eco',x:295,y:185,hp:200,maxHp:200,radius:9,state:'idle',t:0,hitAt:-9,chip:200,chipDelay:0,vx:0,vy:0,dir:{x:-1,y:0},dying:-1}];
  });
}
(async()=>{
  const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),errors=[];
  try{
    const p=await b.newPage({viewport:{width:1440,height:864}});p.on('pageerror',e=>errors.push(e.message));
    await setup(p);
    await p.keyboard.press('q');await p.waitForFunction(()=>auroraDungeon.world.hero.state==='skill');
    await p.screenshot({path:shots+'/01-preparation.png'});
    await p.waitForFunction(()=>auroraDungeon.world.fx.some(f=>f.kind==='skillBurst'));
    await p.waitForTimeout(90);await p.screenshot({path:shots+'/02-whirlwind.png'});
    await p.waitForFunction(()=>auroraDungeon.world.hero.state==='move');
    const first=await p.evaluate(()=>({hp:auroraDungeon.world.enemies[0].hp,cd:auroraDungeon.world.hero.cooldowns.whirlwind}));
    assert.ok(first.hp<200);
    await p.evaluate(()=>auroraDungeon.world.hero.energy=0);await p.keyboard.press('q');await p.waitForTimeout(80);assert.equal(await p.evaluate(()=>auroraDungeon.world.hero.state),'move');
    await p.evaluate(()=>{const w=auroraDungeon.world;w.enemies[0].x=316;w.enemies[0].y=185;w.enemies[0].vx=w.enemies[0].vy=0;});
    await p.evaluate(()=>auroraDungeon.world.hero.energy=100);await p.keyboard.press('r');await p.keyboard.press('q');await p.waitForFunction(()=>auroraDungeon.world.fx.some(f=>f.kind==='skillBurst'&&f.skill==='frost'));
    await p.waitForTimeout(110);await p.screenshot({path:shots+'/03-frost.png'});
    assert.ok(await p.evaluate(()=>auroraDungeon.world.enemies[0].chilled>0));
    await p.waitForFunction(()=>auroraDungeon.world.hero.state==='move');
    await p.evaluate(()=>auroraDungeon.world.hero.energy=100);await p.keyboard.press('k');
    await p.waitForFunction(()=>auroraDungeon.world.hero.state==='special');
    const mobile=await b.newPage({viewport:{width:915,height:412},isMobile:true,hasTouch:true});mobile.on('pageerror',e=>errors.push(e.message));
    await setup(mobile);
    const boxes=await mobile.evaluate(()=>[...document.querySelectorAll('#touchActions button')].map(el=>{const r=el.getBoundingClientRect();return {id:el.id,x:r.x,y:r.y,w:r.width,h:r.height};}));
    for(const a of boxes){assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=915&&a.y+a.h<=412,JSON.stringify(a));for(const c of boxes){if(a===c)continue;assert.ok(a.x+a.w<=c.x||c.x+c.w<=a.x||a.y+a.h<=c.y||c.y+c.h<=a.y,`${a.id} overlaps ${c.id}`);}}
    await mobile.evaluate(()=>auroraDungeon.world.hero.energy=100);await mobile.tap('#btnSwap');await mobile.tap('#btnTechnique');await mobile.waitForFunction(()=>auroraDungeon.world.hero.skill==='frost'&&auroraDungeon.world.hero.state==='skill');
    await mobile.waitForTimeout(380);await mobile.screenshot({path:shots+'/04-mobile.png'});
    
    assert.deepEqual(errors,[]);console.log(JSON.stringify({keyboard:['Q giro','R gelo','K Alvorada'],first,mobileButtons:boxes.length,errors},null,2));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});

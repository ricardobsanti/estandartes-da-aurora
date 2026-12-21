const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {fork}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require('@playwright/test');
const root=path.resolve(__dirname,'..');
const server=fork(path.join(root,'tools/serve.cjs'),[],{env:{...process.env,PORT:'4188'},stdio:'pipe'});

(async()=>{
  await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject)});
  const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  try{
    const errors=[];
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url())});
    await page.addInitScript(()=>{localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));
      localStorage.setItem('estandartes-kalandra:v1',JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive']}));
      window.testPad={index:0,id:'DualSense Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]});
    });
    await page.goto('http://127.0.0.1:4188/');
    assert.equal(await page.locator('.menu-version').innerText(),'v0.39.10');
    await page.locator('#start-story').click();
    await page.locator('#hub').waitFor({state:'visible'});
    await page.evaluate(()=>testPad.axes[0]=.8);
    await page.waitForFunction(()=>AuroraGamepad.active);
    await page.waitForFunction(()=>document.querySelector('#hud-xbox kbd:nth-of-type(2)').textContent==='✕');
    assert.equal(await page.locator('#hud-xbox kbd').nth(2).innerText(),'Options');
    await page.evaluate(()=>{testPad.id='Xbox Wireless Controller';});
    await page.waitForFunction(()=>document.querySelector('#hud-xbox kbd:nth-of-type(2)').textContent==='A');
    await page.evaluate(()=>{testPad.id='DualSense Wireless Controller';testPad.axes[0]=0;});
    await page.waitForFunction(()=>document.querySelector('#hud-xbox kbd:nth-of-type(2)').textContent==='✕');
    console.log('OK rótulos PlayStation e troca para Xbox no Pátio');
    await page.goto('http://127.0.0.1:4188/isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=glasshouse');
    await page.waitForFunction(()=>window.auroraDungeon?.running);
    await page.keyboard.press('i');
    await page.waitForFunction(()=>AuroraMenu.isOpen);
    await page.evaluate(()=>AuroraMenu.setTab('bag'));
    const failed=await page.evaluate(()=>{
      const b=auroraDungeon.world.bag;
      b.slots=Array.from({length:20},()=>({id:'blade',qty:1}));b.slots[0]={id:'sap',qty:2};
      AuroraMenu.state.focus=0;AuroraMenu.render();
      document.getElementById('detailRecycle').click();
      return {sap:SanctuaryBag.count(b,'sap'),ore:SanctuaryBag.count(b,'ore'),note:document.getElementById('menuNote').textContent};
    });
    assert.equal(failed.sap,2);assert.equal(failed.ore,0);assert.match(failed.note,/Mochila cheia/);
    await page.evaluate(()=>{
      const b=auroraDungeon.world.bag;b.slots[1]=null;
      document.getElementById('detailRecycle').click();
    });
    assert.equal(await page.evaluate(()=>SanctuaryBag.count(auroraDungeon.world.bag,'ore')),1);
    console.log('OK reciclagem real pelo diário preserva itens e entrega cobre ao abrir espaço');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!AuroraMenu.isOpen);
    await page.waitForTimeout(250);
    await page.evaluate(()=>{
      const w=auroraDungeon.world;w.grace=99;w.room.props=[];
      Object.assign(w.hero,{x:200,y:160,state:'move',t:0,invul:99,running:false,runReady:false,wasRunning:false});
    });
    await page.keyboard.down('d');await page.keyboard.down('Space');
    await page.waitForFunction(()=>auroraDungeon.world.hero.running&&auroraDungeon.world.hero.state==='move');
    await page.evaluate(()=>Object.assign(auroraDungeon.world.hero,{x:200,y:160,invul:99}));
    await page.keyboard.press('j');
    await page.waitForFunction(()=>auroraDungeon.world.dashBeat?.t>.10&&auroraDungeon.world.dashBeat.t<.40,{},{timeout:5000});
    await page.keyboard.up('d');await page.keyboard.up('Space');
    const dash=await page.evaluate(()=>({x:auroraDungeon.world.hero.x,slow:AuroraCombat.timeScale(auroraDungeon.world)}));
    assert.ok(dash.slow<1&&dash.slow>=.76);
    const output=process.env.AURORA_SCREENSHOTS||path.join(os.tmpdir(),'aurora-web-0372');
    fs.mkdirSync(output,{recursive:true});
    await page.screenshot({path:path.join(output,'dash.png')});
    await page.waitForFunction(()=>!auroraDungeon.world.dashBeat&&auroraDungeon.world.hero.state==='move');
    assert.equal(await page.evaluate(()=>AuroraCombat.timeScale(auroraDungeon.world)),1);
    assert.deepEqual(errors,[]);
    console.log('OK dash, câmera lenta e restauração do ritmo; captura em '+output);
  }finally{await browser.close();server.kill();}
})().catch(error=>{console.error(error);server.kill();process.exitCode=1});

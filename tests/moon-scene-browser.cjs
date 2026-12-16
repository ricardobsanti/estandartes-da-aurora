const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  try{
    for(const query of ['', '?hibrido=1', '?expedicao=1', '?camara=1']){
      const p=await b.newPage({viewport:{width:1440,height:864}}),errors=[];
      p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      await p.goto('http://127.0.0.1:4173/isometrico/'+query);await p.waitForFunction(()=>!document.getElementById('play').disabled);await p.click('#play');await p.waitForTimeout(150);
      const before=await p.evaluate(()=>({projection:AuroraMoonScene.projection,assets:AuroraMoonScene.count,x:auroraDungeon.world.hero.x,y:auroraDungeon.world.hero.y,hp:auroraDungeon.world.hero.hp,rooms:auroraDungeon.world.floor.rooms.size,hybrid:typeof AuroraHybrid}));
      assert.equal(before.projection,'fixed-three-quarter');assert.equal(before.assets,44);assert.equal(before.rooms,5);assert.equal(before.hybrid,'undefined');assert.equal(await p.locator('#hybridPanel').count(),0);
      const floor=await p.evaluate(()=>{
        const D=AuroraDungeon,M=AuroraIsoScenery.map,w=auroraDungeon.world;
        const former=[[0,0,92,192],[1,0,150,250],[0,-1,208,116],[1,-1,140,88],[2,-1,300,196],[2,-1,196,270]];
        return {pits:[...w.floor.rooms.values()].flatMap(r=>r.props).filter(p=>p.pit||p.kind==='pit').length,
          paths:former.map(([gx,gy,x,y])=>{const r=w.floor.rooms.get(D.key(gx,gy)),[mx,my]=M(x,y),end=D.sweep(r,mx-6,my,12,0,6,true);return {free:!D.blockedLocal(r,mx,my,6,true),crossed:Math.abs(end.x-(mx+6))<.01};})};
      });
      assert.equal(floor.pits,0);assert.ok(floor.paths.every(p=>p.free&&p.crossed),JSON.stringify(floor));
      if(!query){
        const mist=await p.evaluate(()=>{
          const I=AuroraIso,w=auroraDungeon.world,props=w.room.props,fx=w.fx;
          const c=document.createElement('canvas');c.width=640;c.height=352;const g=c.getContext('2d');
          w.room.props=[];w.fx=[];
          const snapshot=(on,time)=>{I.fog=on;g.clearRect(0,0,640,352);I.drawRoom(g,w,{w:640,h:352},time);return g.getImageData(0,0,640,352).data;};
          const defaultOn=I.fog,a=snapshot(true,10),b=snapshot(false,10),d=snapshot(true,11);
          const changed=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])n++;return n;};
          I.fog=defaultOn;w.room.props=props;w.fx=fx;
          return{defaultOn,visible:changed(a,b),animated:changed(a,d),filter:g.filter};
        });
        assert.equal(mist.defaultOn,true);assert.ok(mist.visible>10000,JSON.stringify(mist));assert.ok(mist.animated>1000,JSON.stringify(mist));assert.equal(mist.filter,'none');
      }
      await p.keyboard.press('v');await p.waitForTimeout(350);const after=await p.evaluate(()=>({x:auroraDungeon.world.hero.x,y:auroraDungeon.world.hero.y,hp:auroraDungeon.world.hero.hp}));
      assert.equal(after.x,before.x);assert.equal(after.y,before.y);assert.equal(after.hp,before.hp);
      await p.keyboard.down('d');await p.waitForTimeout(200);await p.keyboard.up('d');const moved=await p.evaluate(()=>({x:auroraDungeon.world.hero.x,y:auroraDungeon.world.hero.y}));assert.ok(moved.x>after.x+5);assert.equal(moved.y,after.y);
      assert.deepEqual(errors,[]);await p.close();
    }
    console.log('Moon scene with original Vespera details: fixed camera, 44 assets, four entry URLs, keyboard movement, six removed holes traversable: ok');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});

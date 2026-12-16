/* MRPI's hand-pixelled ruins. Source and original terms: assets/mrpi/.
 * Ground stamps are baked once; solid dressing uses the existing prop physics. */
(function(root){
  'use strict';
  const D=root.AuroraDungeon,{INNER,DOOR}=D,images={};
  const files={tile:'stone_tile_flat_clean_01',crack:'stone_tile_flat_cracked_01',split:'stone_tile_flat_cracked_02',moss:'small_stone_step_moss_01',moss2:'small_stone_step_moss_02',slabL:'stone_step_flat_moss_left_01',slabR:'stone_step_flat_moss_right_01',chipL:'stone_step_flat_Cracked_left_01',chipR:'stone_step_flat_Cracked_right_01',barrel:'barrel_wood_01',crate:'crate_wood_01',column:'pillar_dungeon_large_01',sprout:'plant_sprout_green_01',rubble:'rock_rumble_pile_01',gravel:'rock_rumble_pile_02',wallL:'medium_stone_wall_left_01',wallR:'medium_stone_wall_right_01',brokenL:'stone_wall_cracked_left_01',brokenR:'stone_wall_cracked_right_01',lowL:'stone_wall_left_01',lowR:'stone_wall_right_01'};
  async function load(){
    Object.assign(files,{bush:'forest/bush_medium_01',bushTall:'forest/bush_large_01',frond:'forest/bush_small_02',rock:'forest/rock_large_01',rock2:'forest/rock_large_02',stones:'forest/rock_medium_01'});
    await Promise.all(Object.entries(files).map(async([key,file])=>{
      const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(new Error('Falha ao carregar cenário: '+file));im.src=new URL('assets/mrpi/'+file+'.png',location.href).href;});
      // Harmonise the pale stone and bright plants with the crypt's cool palette.
      // Originals remain intact on disk, with full attribution and terms.
      if(['tile','crack','split','moss','moss2','slabL','slabR','chipL','chipR','sprout','bush','bushTall','frond'].includes(key)){
        const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
        const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height),a=pixels.data;
        for(let i=0;i<a.length;i+=4){a[i]=Math.round(a[i]*.61);a[i+1]=Math.round(a[i+1]*.73);a[i+2]=Math.round(a[i+2]*.77);}
        ctx.putImageData(pixels,0,0);images[key]=c;
      }else if(key==='column'){
        const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
        const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';
        // Recessed incisions and chipped edges stay on the original native pixel grid.
        for(let y=25;y<57;y+=8){g.fillStyle='#253b43';g.fillRect(11,y,6,1);g.fillRect(13,y-2,1,5);g.fillStyle='#9ca89a';g.fillRect(12,y+1,4,1);}
        for(const [x,y]of[[8,19],[18,27],[9,37],[17,48],[12,61],[22,69],[6,72]]){
          g.fillStyle='#30434a';g.fillRect(x,y,2,1);g.fillStyle='#89968d';g.fillRect(x,y+1,1,1);
        }
        for(let x=4;x<27;x+=3){g.fillStyle=x%2?'#4d6850':'#647b55';g.fillRect(x,73-x%3,2,1);}
        g.globalCompositeOperation='source-over';images[key]=c;
      }else images[key]=im;
    }));
  }
  function sprite(p){
    if(p.broken)return images.gravel;
    return images[p.ruinSprite||(p.kind==='column'?'column':p.kind==='rubble'?'rubble':'')];
  }
  const nearDoor=(room,x,y,margin=38)=>Object.keys(room.doors).some(d=>Math.hypot(x-DOOR[d].x,y-DOOR[d].y)<margin);
  const inPit=(room,x,y,pad=12)=>room.props.some(p=>p.pit&&((x-p.x)/(p.pit.rx+pad))**2+((y-p.y)/(p.pit.ry+pad))**2<1);
  function stamp(g,key,x,y,scale=1){
    const im=images[key];if(!im)return;
    const w=Math.round(im.width*scale),h=Math.round(im.height*scale);
    g.drawImage(im,Math.round(x-w/2),Math.round(y-h+2),w,h);
  }
  function bake(g,room,seed,o){
    if(!room.isoTheme)return;
    const rand=D.rng(seed+1589),P=(x,y)=>{const p=root.AuroraIso.proj(x,y);return {x:p.x+o.x,y:p.y+o.y};};
    // Islands of surviving paving, with dirt visible between irregular broken slabs.
    // A 32px-wide diamond occupies 32/(2*.7) world units in this projection.
    const cell=24,cx=(INNER.x0+INNER.x1)/2,cy=(INNER.y0+INNER.y1)/2;
    const islands=Array.from({length:6},()=>({x:INNER.x0+rand()*(INNER.x1-INNER.x0),y:INNER.y0+rand()*(INNER.y1-INNER.y0),r:35+rand()*50}));
    let tiles=0;
    g.save();g.imageSmoothingEnabled=false;
    for(let y=INNER.y0+cell/2;y<INNER.y1-cell/2;y+=cell)for(let x=INNER.x0+cell/2;x<INNER.x1-cell/2;x+=cell){
      const route=Math.abs(x-cx-Math.sin(y*.025)*24)<17||Math.abs(y-cy-Math.sin(x*.022)*22)<14;
      const island=islands.some(p=>Math.hypot(x-p.x,y-p.y)<p.r);
      if((!route&&!island)||inPit(room,x,y,18))continue;
      const q=P(x,y),n=rand(),key=n<.3?'split':n<.7?'crack':'tile';
      // The diamond's foot is eight pixels below its centre.
      stamp(g,key,q.x+(rand()<.2?1:0),q.y+6);
      tiles++;
    }
    // Small fallen masonry merges the surviving paving into the earthen floor.
    for(let i=0;i<42;i++){
      const x=INNER.x0+12+rand()*(INNER.x1-INNER.x0-24),y=INNER.y0+12+rand()*(INNER.y1-INNER.y0-24);
      if(nearDoor(room,x,y,24)||inPit(room,x,y))continue;
      const q=P(x,y);stamp(g,['slabL','slabR','chipL','chipR','moss','moss2'][Math.floor(rand()*6)],q.x,q.y,.75);
    }
    const plants=[];
    // Root beds hug the masonry, leaving the middle of combat rooms readable.
    for(const side of ['n','w','s','e']){
      const count=room.isoTheme==='cistern'?16:room.isoTheme==='ossuary'?3:8;
      for(let i=0;i<count;i++){
        let x=INNER.x0+12+rand()*(INNER.x1-INNER.x0-24),y=INNER.y0+12+rand()*(INNER.y1-INNER.y0-24);
        if(side==='n')y=INNER.y0+5+rand()*20;if(side==='w')x=INNER.x0+5+rand()*20;
        if(side==='s')y=INNER.y1-5-rand()*16;if(side==='e')x=INNER.x1-5-rand()*16;
        if(nearDoor(room,x,y)||inPit(room,x,y))continue;
        const q=P(x,y);stamp(g,'moss',q.x,q.y,1.2);plants.push({x,y,phase:rand()*6,scale:.8+rand()*.4,key:rand()<.4?(room.isoTheme==='cistern'?'bush':'frond'):'sprout'});
      }
    }
    room.isoRuins={tiles,plants};g.restore();
  }
  function actors(list,g,world,o,time){
    for(const p of world.room.isoRuins?.plants||[]){
      list.push({d:p.x+p.y,draw:()=>{
        const q=root.AuroraIso.proj(p.x,p.y),dist=Math.hypot(world.hero.x-p.x,world.hero.y-p.y);
        const lean=Math.sin(time*1.6+p.phase)*.06+(dist<22?(p.x>world.hero.x?.2:-.2)*(1-dist/22):0);
        g.save();g.translate(Math.round(o.x+q.x),Math.round(o.y+q.y));g.transform(1,0,lean,1,0,0);stamp(g,p.key,0,0,p.scale);g.restore();
      }});
    }
  }
  function rim(g,room,o){
    const rand=D.rng(731+room.gx*41+room.gy*73);
    for(const side of ['s','e']){
      const end=side==='s'?INNER.x1:INNER.y1,start=side==='s'?INNER.x0:INNER.y0;
      for(let t=start+12;t<end-8;t+=27){
        const x=side==='s'?t:INNER.x1+2,y=side==='s'?INNER.y1+2:t;
        if(nearDoor(room,x,y,40))continue;
        const q=root.AuroraIso.proj(x,y),r=rand();
        const key=r<.24?'gravel':(r<.54?'broken':r<.88?'low':'wall')+(side==='s'?'R':'L');
        stamp(g,key,o.x+q.x,o.y+q.y+3);
      }
    }
  }
  root.AuroraIsoRuins={load,sprite,bake,actors,rim,get count(){return Object.keys(images).length;}};
})(window);

/* Small authored pixel details: masonry relief, offerings and room-specific debris.
 * All artwork is native-size and cached; walkable dressing never adds invisible walls. */
(function(root){
  'use strict';
  const D=root.AuroraDungeon,{INNER,DOOR}=D,cache=new Map();
  const P=(o,x,y)=>{const q=root.AuroraIso.proj(x,y);return {x:Math.round(o.x+q.x),y:Math.round(o.y+q.y)};};
  function sprite(kind){
    if(cache.has(kind))return cache.get(kind);
    const c=document.createElement('canvas');c.width=kind==='niche'?26:22;c.height=kind==='niche'?44:20;
    const g=c.getContext('2d'),r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
    if(kind==='niche'){
      // Stepped arch, inset stone saint and a small offering shelf.
      r(3,11,20,30,'#23343a');r(6,6,14,7,'#33434a');r(9,3,8,5,'#44555a');r(11,1,4,3,'#71827c');
      r(1,13,4,27,'#718079');r(21,13,4,27,'#53656a');r(4,7,4,8,'#65756f');r(18,7,4,8,'#536569');r(8,3,10,4,'#75847b');
      r(6,13,14,26,'#152830');r(8,9,10,6,'#182c33');
      for(let y=16;y<38;y+=7){r(1,y,4,1,'#31484d');r(21,y+2,4,1,'#2d414a');}
      r(11,15,5,5,'#829087');r(10,16,1,3,'#a4aa93');r(12,20,3,2,'#3c5558');
      r(9,22,9,11,'#586f6b');r(10,22,2,9,'#85958a');r(7,25,3,3,'#586f6b');r(17,25,2,4,'#344f54');
      r(8,33,11,3,'#849184');r(6,36,15,2,'#526e68');r(0,39,26,3,'#839083');r(2,42,22,2,'#2b454a');
      r(5,39,2,2,'#bdaf7c');r(18,38,2,3,'#cab483');r(12,16,1,1,'#34474b');r(15,16,1,1,'#34474b');
      for(const [x,y]of[[2,37],[22,32],[7,40],[18,6]])r(x,y,2,1,'#506b4c');
    }else if(kind==='candles'){
      r(2,17,18,2,'#233237');
      for(const [x,top,w]of[[4,7,3],[10,3,3],[16,10,2]]){
        r(x-1,top, w+2,16-top,'#645845');r(x,top,w,17-top,'#b9a57b');r(x,top,1,15-top,'#e1cfa0');
        r(x+1,top+4,1,3,'#efe1b8');r(x,top-1,w,1,'#f4df9b');r(x+1,top-2,1,2,'#3f3029');
        r(x-2,17, w+4,1,'#c9b38b');
      }
    }else if(kind==='fungi'){
      r(2,17,18,2,'#213b3b');
      for(const [x,y,s]of[[3,10,1],[10,5,2],[17,11,1]]){
        r(x+1,y+3,2,6,'#799a83');r(x+1,y+4,1,4,'#b2c6a2');r(x-2,y+1,7+s,3,'#284e58');
        r(x-1,y-1,5+s,3,'#557d7a');r(x,y-2,3+s,2,'#93b7a0');r(x+2,y,1,1,'#c3d1ae');
      }
    }else if(kind==='books'){
      r(2,16,18,2,'#1a2d32');r(3,11,13,5,'#4d3543');r(4,12,11,2,'#b5a78c');r(6,7,13,5,'#315358');r(7,8,11,2,'#c7b998');
      r(4,10,2,6,'#8d6f4d');r(16,7,2,4,'#9b8b5e');r(9,6,6,1,'#69807a');r(10,8,4,1,'#7c795f');
    }else if(kind==='banner'){
      r(1,15,20,2,'#1e3339');
      for(let y=8;y<16;y++){r(2+(y%3),y,17-y%4,1,y%2?'#394b53':'#4b6063');}
      r(10,8,2,6,'#a68c58');r(7,10,8,2,'#a68c58');r(1,7,19,2,'#77634a');r(2,7,18,1,'#aa9672');r(19,6,2,4,'#859186');
    }else{
      r(2,17,18,2,'#1d2c32');
      for(const [x,y]of[[4,12],[10,9],[15,13]]){r(x-1,y+1,6,4,'#a49f88');r(x,y,4,4,'#d1c7a7');r(x,y+2,1,1,'#3c4440');r(x+3,y+2,1,1,'#3c4440');r(x+1,y+4,2,1,'#ddd2b1');}
      r(4,17,13,1,'#bcb497');r(5,16,1,3,'#d3c6a5');r(17,16,1,3,'#d3c6a5');
    }
    cache.set(kind,c);return c;
  }
  function onWall(g,o,side,t,z,fn){
    const q=P(o,side==='n'?t:INNER.x0,side==='n'?INNER.y0:t);
    g.save();g.translate(q.x,q.y-z);g.transform(1,side==='n'?.5:-.5,0,1,0,0);fn();g.restore();
  }
  function bake(g,room,seed,o){
    if(!room.isoTheme)return;
    const rand=D.rng(seed+1818),objects=[];
    g.save();g.imageSmoothingEnabled=false;
    // Chipped brick, pale mineral trails and roots concentrate at the wall foot.
    for(const side of ['n','w']){
      const start=side==='n'?INNER.x0:INNER.y0,end=side==='n'?INNER.x1:INNER.y1;
      for(let t=start+12;t<end-10;t+=9){
        const door=side==='n'?DOOR.n.x:DOOR.w.y;if(room.doors[side]&&Math.abs(t-door)<39)continue;
        onWall(g,o,side,t,49,()=>{
          const length=5+Math.floor(rand()*24);
          for(let y=0;y<length;y++){
            if(rand()<.35)continue;g.fillStyle=y<length*.5?'#62716b':'#405950';g.fillRect(Math.round(Math.sin(y*.32+t)*1.3),y,rand()<.2?2:1,1);
          }
          if(rand()<.3){g.fillStyle='#233c42';g.fillRect(-3,25,5,1);g.fillRect(-2,26,1,3);g.fillStyle='#77847a';g.fillRect(-3,24,4,1);}
        });
      }
      const positions=side==='n'?[.25,.74]:[.47];
      for(const f of positions){
        const t=start+(end-start)*f,door=side==='n'?DOOR.n.x:DOOR.w.y;
        if(room.doors[side]&&Math.abs(t-door)<50)continue;
        onWall(g,o,side,t,48,()=>g.drawImage(sprite('niche'),-13,0));
      }
    }
    // Irregular mortar, sand and flakes break up otherwise blank stretches of floor.
    for(let i=0;i<34;i++){
      const x=INNER.x0+15+rand()*(INNER.x1-INNER.x0-30),y=INNER.y0+15+rand()*(INNER.y1-INNER.y0-30);
      if(room.props.some(p=>p.pit&&((x-p.x)/(p.pit.rx+9))**2+((y-p.y)/(p.pit.ry+9))**2<1))continue;
      for(let j=0;j<7;j++){
        const q=P(o,x+(rand()-.5)*18,y+(rand()-.5)*13);
        g.fillStyle=['#718078','#5d6d64','#3b4c48','#9a9d81'][j%4];g.fillRect(q.x,q.y,j%3?1:2,1);
      }
    }
    const M=root.AuroraIsoScenery.map;
    const layouts={
      entry:[['candles',85,118],['books',138,90],['banner',245,104],['candles',276,227]],
      gallery:[['banner',90,129],['books',104,95],['candles',257,223],['bones',58,215]],
      cistern:[['fungi',57,197],['fungi',274,180],['fungi',205,91],['fungi',129,244],['banner',240,265]],
      ossuary:[['bones',104,150],['candles',78,159],['candles',262,207],['bones',206,258],['books',114,94]],
      sanctum:[['candles',232,108],['candles',267,218],['books',154,95],['banner',84,262],['bones',300,245]]
    };
    for(const [kind,x,y]of layouts[room.isoTheme]||[]){
      const [wx,wy]=M(x,y);
      if(Object.keys(room.doors).some(d=>Math.hypot(wx-DOOR[d].x,wy-DOOR[d].y)<32))continue;
      if(room.props.some(p=>p.pit&&((wx-p.x)/(p.pit.rx+10))**2+((wy-p.y)/(p.pit.ry+10))**2<1))continue;
      objects.push({kind,x:wx,y:wy,phase:rand()*6});
      if(kind==='candles'){
        const q=root.AuroraIso.proj(wx,wy);room.isoLights.push({x:q.x,y:q.y-6,r:25,color:'243,186,104',a:.35,flicker:1,fixture:'lantern'});
      }
    }
    room.isoDressing=objects;g.restore();
  }
  function actors(list,g,world,o,time){
    for(const p of world.room.isoDressing||[])list.push({d:p.x+p.y,draw:()=>{
      const q=P(o,p.x,p.y),im=sprite(p.kind);g.save();g.imageSmoothingEnabled=false;g.drawImage(im,q.x-11,q.y-18);
      if(p.kind==='candles')for(const [x,y]of[[5,7],[11,3],[16,10]]){
        const flicker=Math.floor(time*9+p.phase+x)%3;
        g.fillStyle=flicker?'#e9a04e':'#ffe3a0';g.fillRect(q.x-11+x,q.y-18+y-4,1,3);
        g.fillStyle='#fff1b0';g.fillRect(q.x-11+x,q.y-18+y-2,1,1);
      }
      g.restore();
    }});
  }
  root.AuroraIsoDressing={bake,actors};
})(window);

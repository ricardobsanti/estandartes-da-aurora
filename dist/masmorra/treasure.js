/* Original world-drop icons plus the native iron chest (RibS Games pixel art,
 * isometrico/assets/bau-ferro.png: 6 frames of 40x36). No sprite resampling. */
(function(root){
  'use strict';
  const cache=new Map(),INK='#151820',chestFrames=[];
  async function loadChests(url){
    const sheet=new Image();await new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>reject(new Error('Falha ao carregar arte do baú'));sheet.src=url;});
    if(sheet.width!==240||sheet.height!==36)throw new Error('Atlas nativo do baú inválido');
    for(let n=0;n<6;n++){
      const c=document.createElement('canvas');c.width=40;c.height=36;
      const g=c.getContext('2d');g.imageSmoothingEnabled=false;
      g.drawImage(sheet,n*40,0,40,36,0,0,40,36);chestFrames[n]=c;
    }
  }
  function poly(g,pts,fill,stroke=INK){
    g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.fillStyle=fill;g.fill();
    if(stroke){g.lineWidth=1;g.strokeStyle=stroke;g.lineJoin='round';g.stroke();}
  }
  function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function icon(id){
    if(cache.has(id))return cache.get(id);
    const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const def=root.SanctuaryBag?.items[id],type=def?.type;
    const gardenIcon=(['thornSpear','barkMantle','dewCharm','forestSpear','forestMantle','forestCharm'].includes(id)||def?.unique)&&root.AuroraIcons?.ITEMS[id];
    if(gardenIcon){
      gardenIcon.map.forEach((row,y)=>[...row].forEach((pixel,x)=>{
        const color=gardenIcon.pal[pixel];
        if(color)rect(g,x*2,y*2,2,2,color);
      }));
    }else if(id==='coin'){
      poly(g,[[7,7],[10,5],[15,5],[18,8],[18,15],[15,18],[9,18],[6,15],[6,9]],'#b67723');
      poly(g,[[8,7],[14,6],[16,8],[16,14],[13,16],[8,15],[7,12]],'#f6c84f','#e6a537');
      rect(g,9,8,2,5,'#fff3b2');rect(g,11,7,3,1,'#ffe7a0');rect(g,11,10,2,4,'#ca8c29');rect(g,10,11,4,2,'#d69b33');
    }else if(id==='ore'){
      poly(g,[[3,15],[5,9],[10,6],[15,7],[20,12],[19,18],[12,20],[5,19]],'#6c6562');
      poly(g,[[5,10],[10,7],[12,12],[7,15]],'#a6a4a0',null);poly(g,[[12,12],[16,8],[19,13],[16,17],[12,17]],'#bd773e',null);
      rect(g,7,11,3,2,'#e6bd7b');rect(g,13,12,3,2,'#f2b567');rect(g,10,16,3,2,'#d58e49');rect(g,5,17,3,1,'#403f46');
    }else if(id==='ember'||id==='gem'){
      const gem=id==='gem';poly(g,[[6,10],[10,3],[16,5],[19,11],[16,19],[9,21],[5,16]],gem?'#418cb1':'#7050a4');
      poly(g,[[10,4],[12,10],[7,15],[6,10]],gem?'#b7f4f4':'#d4b2f5',null);
      poly(g,[[12,10],[16,6],[18,11],[15,17]],gem?'#6fdae4':'#ac7ad4',null);
      poly(g,[[7,15],[12,10],[14,19],[9,20]],gem?'#3b9fb5':'#5c4089',null);
      rect(g,10,7,2,3,'#f4fff4');rect(g,14,12,1,3,gem?'#c3ffff':'#8ff5df');
    }else if(id==='tonic'||id==='sap'){
      const sap=id==='sap';poly(g,[[9,3],[15,3],[15,8],[19,12],[19,18],[16,21],[8,21],[5,18],[5,12],[9,8]],'#aec5bf');
      poly(g,[[7,13],[17,13],[18,18],[15,20],[9,20],[6,17]],sap?'#3e9d6a':'#b93451',null);
      rect(g,9,3,6,3,'#8d5c37');rect(g,9,3,6,1,'#d9ad65');rect(g,8,11,2,6,'#edfff1');rect(g,10,18,5,1,sap?'#8ae0a1':'#f17384');
      rect(g,11,8,3,1,'#f1e8c9');rect(g,13,15,3,3,'#efdbad');rect(g,14,16,1,1,sap?'#397c4c':'#aa3d56');
    }else if(id==='eggEmber'){
      poly(g,[[12,2],[16,5],[19,11],[19,16],[16,20],[12,21],[8,20],[5,16],[5,11],[8,5]],'#e8c48f');
      poly(g,[[6,15],[9,13],[12,16],[15,13],[18,15],[17,19],[12,21],[7,19]],'#b8693d',null);
      rect(g,9,5,3,3,'#fff3d2');rect(g,8,9,2,2,'#fff3d2');rect(g,13,9,2,2,'#ff8a3c');rect(g,15,12,2,1,'#ff8a3c');rect(g,10,17,3,2,'#ffb347');
    }else if(id==='bone'){
      poly(g,[[4,7],[6,5],[8,6],[9,9],[16,14],[18,13],[21,15],[21,18],[19,20],[16,19],[15,17],[7,12],[4,12],[2,10]],'#d8cfac');
      rect(g,5,7,2,2,'#fff3cf');poly(g,[[8,10],[16,15],[17,17],[8,12]],'#a89f88',null);rect(g,18,15,2,2,'#f9edce');
    }else if(type==='weapon'){
      const rare=id==='runeblade';poly(g,[[6,18],[15,4],[19,2],[20,7],[10,20]],rare?'#7dcbdb':id==='blade'?'#d99b64':'#becad0');
      poly(g,[[8,17],[17,5],[18,5],[9,19]],'#f2f2d5',null);poly(g,[[6,16],[13,20],[12,22],[4,18]],'#d1a254');
      poly(g,[[5,18],[8,20],[5,23],[2,21]],'#78492d');rect(g,3,21,2,2,'#e1b75f');
      if(rare){rect(g,12,11,2,2,'#46f1dc');rect(g,15,7,1,2,'#46f1dc');}
    }else if(type==='armor'){
      const cloak=id==='wardencloak',color=cloak?'#657599':id==='cryptmail'?'#8b9b9d':'#9e6e48';
      poly(g,[[8,4],[15,4],[21,9],[18,13],[16,12],[17,21],[6,21],[7,12],[5,14],[2,10]],color);
      poly(g,[[8,5],[12,9],[15,5]],'#252d36',null);rect(g,10,10,3,10,cloak?'#b0bfca':'#c7b18a');
      rect(g,7,18,10,2,'#434654');rect(g,11,18,2,2,'#e5be69');
      for(let y=11;y<17;y+=3)for(let x=7;x<17;x+=3)rect(g,x,y,1,1,cloak?'#869cbe':'#d5d8cc');
    }else if(type==='charm'){
      g.strokeStyle='#b8a46b';g.lineWidth=2;g.beginPath();g.arc(12,8,6,Math.PI,Math.PI*2);g.lineTo(18,10);g.lineTo(12,19);g.lineTo(6,10);g.stroke();
      poly(g,[[8,12],[12,10],[17,13],[16,19],[12,22],[7,18]],'#c5a150');
      poly(g,[[9,14],[12,12],[15,14],[14,18],[11,19],[9,17]],id==='moonamulet'?'#77c8d5':'#de7750');rect(g,11,13,2,2,'#f7f3cb');
    }else{
      // Rolled runic cloth: folded edge, visible weave and a wax/rune clasp.
      poly(g,[[5,5],[17,5],[20,8],[18,20],[6,20],[4,17]],'#aa9bba');
      rect(g,7,8,9,10,'#cfbfd0');rect(g,7,9,2,8,'#f1e1dd');rect(g,10,10,5,1,'#6c6484');rect(g,10,13,4,1,'#6c6484');rect(g,11,9,1,7,'#6c6484');
      rect(g,5,6,12,2,'#e9ddcb');rect(g,6,18,11,2,'#776883');
    }
    cache.set(id,c);return c;
  }
  function drawIcon(g,id,x,y,size=22){
    g.save();g.imageSmoothingEnabled=false;const s=id==='coin'?size*.75:size;
    g.drawImage(icon(id),Math.round(x-s/2),Math.round(y-s*.8),s,s);g.restore();
  }
  function chestSprite(open,progress=1){
    if(chestFrames.length!==6)throw new Error('Native chest frames are not loaded');
    return chestFrames[open?Math.min(5,1+Math.floor(Math.max(0,progress)*5)):0];
  }
  function chest(g,p,q,time=0){
    if(p.opened&&p.chestOpenDrawTime===undefined)p.chestOpenDrawTime=time;
    const s=chestSprite(!!p.opened,p.opened?(time-p.chestOpenDrawTime)/.4:0);
    g.save();g.imageSmoothingEnabled=false;g.drawImage(s,Math.round(q.x-s.width/2),Math.round(q.y-s.height));g.restore();
  }
  root.AuroraTreasure={drawIcon,chest,icon,chestSprite,loadChests,get chestReady(){return chestFrames.length===6;}};
})(window);

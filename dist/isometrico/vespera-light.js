/* Authored architectural details for the five rooms, in fixed three-quarter view. */
(function(root){
  'use strict';
  const L=root.AuroraLumen,{dot,line,glow,seal,ivy,garden,banner,urn,brazier,pool,ink,gold,light}=L;
  const D=root.AuroraDungeon,B=D.INNER;
  const themes={
    entry:['#344655','#425867','#9ea177','#6aaca9',0],
    gallery:['#403e50','#514b56','#c59369','#8f7785',0],
    cistern:['#233f48','#305454','#78ae8a','#66cfc5',1],
    ossuary:['#32354b','#45465d','#99869e','#9184bf',2],
    sanctum:['#343849','#464c60','#cda36b','#66c7c8',1]
  };
  function paving(g,room){
    const theme=room.isoTheme,[dark,mid,metal,accent]=themes[theme],rand=D.rng(191+room.gx*7+room.gy*13);
    const cx=(B.x0+B.x1)/2,cy=(B.y0+B.y1)/2;
    g.save();g.globalAlpha=.82;
    for(let y=B.y0-4;y<B.y1;y+=21){
      for(let x=B.x0-Math.floor(rand()*34);x<B.x1;){
        const w=24+Math.floor(rand()*4)*8;
        dot(g,x,y,'#1b2e38',w,21);
        dot(g,x+1,y+1,rand()<.38?mid:dark,w-1,20);
        dot(g,x+1,y+1,'#9dbcb42c',w-3,1);dot(g,x+1,y+2,'#a6dbbf17',1,16);
        for(let n=0;n<16;n++){
          const a=x+rand()*(w-6),b=y+rand()*19;
          dot(g,a,b,n%2?'#b4c6a418':'#102b3b38',1+n%5);
        }
        if(rand()<.27){
          const a=x+5+rand()*(w-17);
          line(g,a,y,a+5,y+6,'#1c303dbb');line(g,a+5,y+6,a+2,y+9,'#1c303dbb');line(g,a+2,y+9,a+6,y+15,'#1c303dbb');
          dot(g,a+6,y+5,'#899480',2);dot(g,a+3,y+9,'#8ba6a1');
        }
        x+=w;
      }
    }
    for(const i of [8,11,16]){
      const c=i===11?metal:'#182635';g.globalAlpha=i===11?.36:.54;
      for(const d of [-1,1]){
        dot(g,B.x0,d<0?B.y0+i:B.y1-i,c,B.x1-B.x0);
        dot(g,d<0?B.x0+i:B.x1-i,B.y0,c,1,B.y1-B.y0);
      }
    }
    if(theme==='cistern'){
      for(let i=0;i<80;i++){
        const x=B.x0+rand()*(B.x1-B.x0),y=B.y0+rand()*(B.y1-B.y0);
        if(Math.min(x-B.x0,B.x1-x,y-B.y0,B.y1-y)<43)glow(g,x,y,12+rand()*14,'#2f7351',.6,.6);
      }
    }else{
      g.globalAlpha=.7;
      if(theme==='sanctum'||theme==='entry'){
        for(const [w,c]of [[44,ink],[42,'#572338'],[38,metal],[37,'#6e293b'],[33,'#522638']])dot(g,cx-w,B.y0,c,w*2,Math.round(cy-B.y0-29));
        for(let j=0;j<85;j++){const u=cx-40+rand()*78,v=B.y0+rand()*(cy-B.y0-29);dot(g,u,v,'#201e3850',2+j%5);}
      }
      if(theme==='entry'||theme==='sanctum'){
        const r=theme==='sanctum'?67:48;
        for(let j=-r;j<=r;j++){
          const w=Math.round(Math.sqrt(r*r-j*j));dot(g,cx-w,cy+Math.round(j*.77),'#25374a',2*w+1);
        }
        seal(g,cx,cy,r,.77,accent,metal,theme==='sanctum'?12:8);
      }else if(theme==='ossuary'){
        for(const i of [-1,1]){
          for(const r of [37,40])L.loop(g,cx+i*14,cy,r,.72,metal);
        }
        L.loop(g,cx,cy,46,.86,accent);
      }else{
        for(const d of [-1,1])for(const z of [0,3]){
          const u=cx+d*(54+z);dot(g,u,B.y0,z?ink:metal,1,B.y1-B.y0);
          for(let v=B.y0;v<B.y1;v+=14)dot(g,u-2,v,z?ink:metal,5,2);
        }
      }
    }
    g.restore();
    const f=g.createRadialGradient(cx,cy,46,cx,cy,239);
    f.addColorStop(0,'#0d183000');f.addColorStop(.65,'#0b1d3035');f.addColorStop(1,'#071123c4');g.fillStyle=f;g.fillRect(B.x0,B.y0,B.x1-B.x0,B.y1-B.y0);
    for(const side of Object.keys(room.doors)){
      const p=D.DOOR[side];glow(g,p.x,p.y,48,accent,.32,.75);
    }
  }
  function carvings(g,theme,rand,currentDoors){
    const x=D.W/2,y=B.y0;
    if(theme==='ossuary'){
      // A burial wall with rows of recessed niches.
      for(let i=-3;i<=3;i++){
        const u=x+i*18;
        dot(g,u-8,y-34,'#647080',16,32);dot(g,u-7,y-35,'#313747',14,34);
        for(let n=0;n<2;n++){
          const v=y-4-n*15;
          dot(g,u-6,v-9,ink,12,10);dot(g,u-4,v-12,ink,8,4);
          if((i+n)%4===0)continue;
          dot(g,u-3,v-7,'#998d81',7,5);dot(g,u-2,v-8,'#c1b5a2',5,5);dot(g,u-2,v-3,'#938c84',5,3);
          for(const d of [-2,1])dot(g,u+d,v-6,'#302635',2,2);
          dot(g,u,v-3,'#302635');
        }
      }
    }
    if(theme==='cistern'){
      for(let i=-2;i<=2;i++){
        const u=x+i*20,v=y-7;
        dot(g,u-10,v-30,'#162a39',20,34);
        for(let j=-8;j<=8;j++){
          const h=24-Math.round(Math.abs(j)*1.3);
          dot(g,u+j,v-h,'#214b58',1,h);
          if(j%4!==0)dot(g,u+j,v-h+1,'#408d97',1,h-3);
        }
        glow(g,u,v-6,33,'#4cd4c9',.35);
        ivy(g,u-9,v-28,23+i*6,8+i,true);
      }
      for(let i=0;i<15;i++)garden(g,x+rand()*150-75,y+rand()*12,i,.8);
    }
    if(theme==='gallery'){
      for(const d of [-1,1]){
        for(let i=0;i<29;i++){
          const u=x+d*(44+i*5),v=y-38+Math.round(Math.sin(i*Math.PI/28)*16);
          dot(g,u-3,v-2,ink,7,5);dot(g,u-2,v-1,'#697484',5,3);
          dot(g,u-1,v,ink,3);dot(g,u-2,v-1,'#b5a586',2);
        }
      }
    }
    if(theme==='sanctum'){
      for(const d of [-1,1])for(let i=0;i<7;i++){
        const u=x+d*(22+i*4),v=y-5+Math.round(rand()*4),h=6+Math.round(rand()*10);
        dot(g,u-1,v-h,'#e4bf7b',3,h);dot(g,u+1,v-h,'#995336',1,h);dot(g,u,v-h-4,'#ffb149',1,4);dot(g,u-1,v-h-2,'#ffed99',3,2);
        glow(g,u,v-h-2,17,'#ff9737',.42);
      }
      banner(g,x,y-41,0,36,0);
    }
    // Brass thresholds continue over the masonry, aligned with the real door bands.
    for(const side of ['e','w']){
      const d=side==='e'?1:-1,door=D.DOOR[side];
      if(!currentDoors[side])continue;
      for(let j=-23;j<23;j++){
        const v=door.y+j;
        for(let n=0;n<32;n++)dot(g,door.x+d*n,v,j%9===0?'#19293c':['#4a5261','#38475c','#28384c','#172339'][n>>3]);
      }
      for(const k of [-1,1]){
        const v=door.y+24*k;
        dot(g,door.x-(d===1?2:12),v-4,ink,15,8);
        dot(g,door.x-(d===1?1:11),v-3,'#596479',13,5);
        dot(g,door.x-(d===1?1:11),v-3,'#b0a17c',13);
        dot(g,door.x+d*4,v-2,gold,2,3);
      }
    }
  }

  function walls(g,room){
    const theme=room.isoTheme,[,,metal,accent,tone]=themes[theme],rand=D.rng(34+room.gx-room.gy*9);
    for(const x of [B.x0+96,B.x1-96])banner(g,x,B.y0-36,0,33,tone);
    for(const x of [B.x0+10,B.x1-10,B.x0+156,B.x1-156]){
      const y=B.y0-18;
      dot(g,x-3,y-6,ink,7,11);dot(g,x-2,y-5,metal,5,8);dot(g,x-1,y-7,light,3,8);
      glow(g,x,y-4,33,'#ff9b45',.46);glow(g,x,y+16,48,'#ff9942',.24,.64);
    }
    for(const d of [-1,1]){
      const x=d<0?B.x0:B.x1;
      for(let i=0;i<18;i++){
        const u=x-d*(7+Math.floor(rand()*40)),v=B.y0-39+rand()*12;
        ivy(g,u,v,7+Math.floor(rand()*35),i,theme==='cistern');
      }
      for(let i=0;i<8;i++){
        const y=B.y0+rand()*(B.y1-B.y0);
        if(Math.abs(y-D.DOOR.e.y)<32)continue;
        garden(g,x-d*6,y,i+Math.round(y),theme==='cistern'?1.15:.55);
      }
      for(let i=0;i<4;i++)garden(g,x-d*(10+i*29),B.y1-1,18+i,theme==='cistern'?1.18:.62);
    }
    carvings(g,theme,rand,room.doors);
    if(theme==='gallery')for(let x=B.x0+125;x<B.x1-90;x+=47){
      if(Math.abs(x-D.DOOR.n.x)<35)continue;
      for(let i=0;i<5+(x%3);i++){const y=B.y0-40+i*5;dot(g,x-1,y,ink,4,6);dot(g,x,y+1,'#839098',2,4);dot(g,x,y+2,'#283449',1,2);}
    }
  }
  function plinth(g,x,y,h,broken){
    for(const [width,z,len,c]of [[24,0,4,ink],[22,2,4,'#4b5864'],[18,6,4,'#66727a'],[14,9,h-9,'#445264'],[19,h,4,'#647481'],[23,h+4,4,'#374855']]){
      const u=x-width/2,v=y-z-len;
      dot(g,u-1,v,ink,width+2,len+1);dot(g,u,v,c,width,len);
      dot(g,u,v,'#899399',width-1);dot(g,u+1,v+1,'#a4b4af59',2,len-1);dot(g,u+width-4,v+1,'#202539aa',4,len-1);
    }
    dot(g,x-4,y-h+2,'#283549',2,h-13);dot(g,x+1,y-h+2,'#283549',2,h-13);
    dot(g,x-10,y-h-8,'#8d9c9a',20,2);
    for(let i=0;i<4;i++){dot(g,x-8+i*4,y-h-8,i%2?'#334251':'#b0b498',2);}
    if(broken){dot(g,x+3,y-h-9,ink,4,3);dot(g,x+1,y-h-7,ink,3,3);dot(g,x+1,y-h-4,'#9c9d87',3);}
    else{
      for(let i=-3;i<=3;i++)dot(g,x+i,y-h+9+Math.abs(i)*2,ink,1,13-4*Math.abs(i));
      dot(g,x-1,y-h+14,'#68aaa6',3,3);dot(g,x,y-h+12,'#a9dfcf',1,7);
    }
    if(!broken){dot(g,x-8,y-h+4,gold,16);dot(g,x-8,y-12,'#91835e',16);ivy(g,x-9,y-h-8,19,3,true);ivy(g,x-5,y-h-7,8,2,true);}
  }
  function furniture(g,p,t){
    const x=Math.round(p.x),y=Math.round(p.y);
    if(p.broken||p.pit)return false;
    if(p.kind==='fern'){garden(g,x,y,x+y,.76);return true;}
    if(p.floor&&p.kind!=='arch')return false;
    g.fillStyle='#070e1d70';g.beginPath();g.ellipse(x+2,y-1,Math.max(6,p.r||7)+4,4,0,0,Math.PI*2);g.fill();
    if(p.kind==='column'||p.kind==='columnBroken'||p.kind==='sarc'||p.kind==='vault'){
      const length=p.kind==='column'?36:16;
      g.fillStyle='#080e204f';g.beginPath();g.moveTo(x-10,y-3);g.lineTo(x+11,y-3);g.lineTo(x+length*.5+9,y+length);g.lineTo(x+length*.5-10,y+length);g.fill();
    }
    switch(p.kind){
      case 'column':case 'columnBroken':plinth(g,x,y,p.kind==='column'?40:15,p.kind==='columnBroken');break;
      case 'brazier':case 'lantern':brazier(g,x,y,t);break;
      case 'urn':case 'urnSmall':urn(g,x,y,p.kind==='urnSmall');break;
      case 'arch':for(const d of [-1,1])plinth(g,x+20*d,y,23,true);break;
      case 'sarc':case 'vault':
        dot(g,x-20,y-23,ink,40,24);dot(g,x-18,y-11,'#424657',36,10);
        for(let i=-15;i<18;i+=6){dot(g,x+i,y-9,'#212b40',4,7);dot(g,x+i+1,y-8,'#a89474',2,4);}
        dot(g,x-20,y-22,'#717b83',40,12);dot(g,x-18,y-21,'#39435a',36,9);dot(g,x-16,y-20,'#566479',32,7);
        dot(g,x-11,y-17,gold,22);dot(g,x-1,y-20,light,3,7);dot(g,x-19,y-11,'#adb5a0',38);break;
      case 'box':
        if(p.ruinSprite!=='crate')return false;
        dot(g,x-10,y-19,ink,20,20);dot(g,x-9,y-18,'#693832',18,17);dot(g,x-9,y-18,'#d08d50',18,3);
        for(let i=-8;i<=8;i+=4)dot(g,x+i,y-15,'#995431',2,13);
        line(g,x-8,y-3,x+8,y-15,'#d69954');line(g,x-8,y-2,x+8,y-14,'#c07941');dot(g,x-9,y-3,'#a2693e',18,2);break;
      default:return false;
    }
    return true;
  }
  root.AuroraVesperLight={paving,walls,furniture};
})(window);

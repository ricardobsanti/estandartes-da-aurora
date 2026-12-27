/* Native-size isometric stones plus original Véspera furniture and architecture. */
(function(root){
  'use strict';
  const T=root.AuroraTides,L=root.AuroraLumen;
  const M=root.AuroraRoomModel,{B,CELL}=M,images={};
  const files={tile:'stone_tile_flat_clean_01',crack:'stone_tile_flat_cracked_01',split:'stone_tile_flat_cracked_02',moss:'small_stone_step_moss_01',moss2:'small_stone_step_moss_02',chip:'stone_step_flat_Cracked_left_01',chip2:'stone_step_flat_Cracked_right_01',column:'pillar_dungeon_large_01',crate:'crate_wood_01',barrel:'barrel_wood_01',rubble:'rock_rumble_pile_01',gravel:'rock_rumble_pile_02',plant:'plant_sprout_green_01'};
  const hash=(a,b,s=0)=>{let h=Math.imul(a+Math.imul(b,67)+s,374761393);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
  const P=(o,x,y,z=0)=>{const p=M.project(x,y,z);return{x:Math.round(p.x+o.x),y:Math.round(p.y+o.y)};};
  function polygon(g,o,pts,color,stroke){g.beginPath();pts.forEach(([x,y,z],i)=>{const p=P(o,x,y,z||0);g[i?'lineTo':'moveTo'](p.x,p.y);});g.closePath();g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
  function line(g,o,pts,color){g.strokeStyle=color;g.lineWidth=1;g.beginPath();pts.forEach(([x,y,z],i)=>{const p=P(o,x,y,z||0);g[i?'lineTo':'moveTo'](p.x,p.y);});g.stroke();}
  function floorPath(g,o){g.beginPath();(M.boundary||[[B.x0,B.y0],[B.x1,B.y0],[B.x1,B.y1],[B.x0,B.y1]]).forEach(([x,y],i)=>{const p=P(o,x,y);g[i?'lineTo':'moveTo'](p.x,p.y);});g.closePath();}
  // Peça estática pintada uma vez: a origem só se desloca em pixels inteiros (a projeção é
  // arredondada), então o desenho copiado é idêntico ao refeito a cada quadro.
  function bakedAt(g,o,key,x,y,z,R,paint){
    const a=M.project(x,y,z),ax=a.x+o.x,ay=a.y+o.y;
    L.baked(g,key,ax,ay,R,(q,X,Y)=>paint(q,{x:o.x+X-ax,y:o.y+Y-ay}));
  }
  function box(g,o,x,y,w,d,h,z=0,pal=['#75827c','#4d6065','#344952']){
    const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;
    polygon(g,o,[[x1,y0,z],[x1,y1,z],[x1,y1,z+h],[x1,y0,z+h]],pal[2],'#263a43');
    polygon(g,o,[[x0,y1,z],[x1,y1,z],[x1,y1,z+h],[x0,y1,z+h]],pal[1],'#263a43');
    polygon(g,o,[[x0,y0,z+h],[x1,y0,z+h],[x1,y1,z+h],[x0,y1,z+h]],pal[0],'#2c4047');
    line(g,o,[[x0,y1,z+h],[x0,y0,z+h],[x1,y0,z+h]],'#9ca58d');
  }
  async function load(){await Promise.all(Object.entries(files).map(async([key,name])=>{
    const im=new Image();await new Promise((yes,no)=>{im.onload=yes;im.onerror=()=>no(new Error('Falha na pedra: '+name));im.src='assets/mrpi/'+name+'.png';});
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const a=g.getImageData(0,0,c.width,c.height);
    for(let i=0;i<a.data.length;i+=4){a.data[i]=Math.round(a.data[i]*.83);a.data[i+1]=Math.round(a.data[i+1]*.91);a.data[i+2]=Math.round(a.data[i+2]*.96);}g.putImageData(a,0,0);images[key]=c;
  }));}
  function native(g,key,q,pivot){const im=images[key];g.drawImage(im,Math.round(q.x-im.width/2),Math.round(q.y-(pivot??im.height-3)));}
  function wall(g,o,x,y,w,d,h,side){
    box(g,o,x,y,w,d,h,0,['#687773','#3f535d','#304650']);
    const length=side==='n'?w:d,from=side==='n'?x-w/2:y-d/2;
    for(let z=3,row=0;z<h-4;z+=9,row++)for(let a=from-12+(row%2)*9;a<from+length;a+=18){
      const lo=Math.max(from+1,a+1),hi=Math.min(from+length-1,a+17);if(hi<=lo)continue;
      const color=(side==='n'?['#465c63','#53676a','#3c515a']:['#324a54','#3d565d','#354d57'])[Math.floor(hash(a,row,55)*3)];
      if(side==='n'){polygon(g,o,[[lo,y+d/2,z],[hi,y+d/2,z],[hi,y+d/2,Math.min(h-3,z+7)],[lo,y+d/2,Math.min(h-3,z+7)]],color);line(g,o,[[lo,y+d/2,z+7],[hi,y+d/2,z+7]],'#657572');}
      else{polygon(g,o,[[x+w/2,lo,z],[x+w/2,hi,z],[x+w/2,hi,Math.min(h-3,z+7)],[x+w/2,lo,Math.min(h-3,z+7)]],color);}
    }
    for(let i=0;i<5;i++){const t=from+2+hash(i,x+y,9)*(length-4),p=side==='n'?P(o,t,y+d/2,h-2):P(o,x+w/2,t,h-2);g.fillStyle=i%2?'#3e5356':'#829184';g.fillRect(p.x,p.y,2,1);}
  }
  function alcove(g,o,side,t){
    const q=(u,z)=>side==='n'?[t+u,B.y0+.5,z]:[B.x0+.5,t+u,z];
    const shape=(coords,color)=>polygon(g,o,coords.map(([u,z])=>q(u,z)),color);
    shape([[-24,12],[-24,48],[-16,62],[0,72],[16,62],[24,48],[24,12]],'#71817c');
    shape([[-18,15],[-18,46],[-11,57],[0,64],[11,57],[18,46],[18,15]],'#142d37');
    shape([[-13,17],[-13,45],[0,58],[13,45],[13,17]],'#284954');
    for(const u of [-10,0,10])line(g,o,[q(u,19),q(u,u?45:57)],'#799991');
    line(g,o,[q(-14,35),q(14,35)],'#96a792');
    for(const z of [23,42])shape([[-8,z],[-4,z+3],[0,z],[-4,z-3]],'#9dbbaf');
    if(side==='n')box(g,o,t,B.y0+3,54,12,5,10);else box(g,o,B.x0+3,t,12,54,5,10);
  }
  // Com a sala em mãos, piso e paredes vêm da arquitetura própria (hall-art); sem ela, vale a pedra antiga.
  function bake(room){const own=room&&root.AuroraHall?.plan(room);
    const c=document.createElement('canvas');c.width=700;c.height=430;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const cacheOrigin={x:325,y:106};
    // A thick foundation and chipped front courses give the platform physical depth.
    box(g,cacheOrigin,(B.x0+B.x1)/2,(B.y0+B.y1)/2,B.x1-B.x0,B.y1-B.y0,19,-19,['#35494b','#273c46','#1e303e']);
    for(const z of [-8,-16]){line(g,cacheOrigin,[[B.x0,B.y1,z],[B.x1,B.y1,z],[B.x1,B.y0,z]],'#172f3c');}
    for(let x=B.x0+12;x<B.x1;x+=23)line(g,cacheOrigin,[[x,B.y1,-1],[x,B.y1,-8],[x+9,B.y1,-8],[x+9,B.y1,-18]],'#1c3540');
    for(let y=B.y0+12;y<B.y1;y+=23)line(g,cacheOrigin,[[B.x1,y,-1],[B.x1,y,-8],[B.x1,y+9,-8],[B.x1,y+9,-18]],'#142b38');
    g.save();floorPath(g,cacheOrigin);g.clip();polygon(g,cacheOrigin,[[B.x0,B.y0],[B.x1,B.y0],[B.x1,B.y1],[B.x0,B.y1]],'#3b4b4b');
    for(let n=0;n<650;n++){const x=B.x0+hash(n,1,12)*(B.x1-B.x0),y=B.y0+hash(n,2,31)*(B.y1-B.y0),p=P(cacheOrigin,x,y);g.fillStyle=n%3?'#3e5350':'#53634f';g.fillRect(p.x,p.y,1+n%2,1);}
    if(own)root.AuroraHall.floor(g,cacheOrigin,room);else for(let y=B.y0+CELL/2;y<B.y1;y+=CELL)for(let x=B.x0+CELL/2;x<B.x1;x+=CELL){
      const edge=Math.min(x-B.x0,B.x1-x,y-B.y0,B.y1-y),n=hash(x,y,122),q=P(cacheOrigin,x,y);
      if(edge<30&&n<.23){g.drawImage(images.chip,q.x-15,q.y-6);g.drawImage(images.chip2,q.x-4,q.y-3);continue;}
      g.drawImage(images[n<.23?'split':n<.64?'crack':'tile'],q.x-16,q.y-8);
    }
    if(!own)T.stone(g,cacheOrigin);
    // Low steps beneath the archive nook: actors and furniture use the same elevation function.
    for(let k=0;k<4;k++)box(g,cacheOrigin,118,139,96-k*6,78-k*6,1,k,['#62746e','#3e545b','#304950']);
    g.save();g.beginPath();[[79,109],[157,109],[157,169],[79,169]].forEach(([x,y],i)=>{const p=P(cacheOrigin,x,y,4);g[i?'lineTo':'moveTo'](p.x,p.y);});g.closePath();g.clip();
    for(let yy=112;yy<175;yy+=24)for(let xx=82;xx<170;xx+=24){const q=P(cacheOrigin,xx,yy,4);g.drawImage(images.crack,q.x-16,q.y-8);}g.restore();
    T.rug(g,cacheOrigin);
    for(let i=0;i<40;i++){
      const side=i%4,x=side===0?B.x0+9:side===1?B.x1-9:B.x0+hash(i,31)*(B.x1-B.x0),y=side===2?B.y0+9:side===3?B.y1-9:B.y0+hash(i,21)*(B.y1-B.y0),q=P(cacheOrigin,x,y);
      native(g,i%3?'moss':'chip',q,5);
    }
    g.restore();
    if(own){root.AuroraHall.walls(g,cacheOrigin,room);return{canvas:c,origin:cacheOrigin};}
    // Irregular crowns, recessed windows and buttresses are authored in the same projection.
    for(let x=B.x0+12;x<B.x1;x+=24){const h=63+Math.floor(hash(x,7)*3)*4;wall(g,cacheOrigin,x,B.y0-4,24,8,h,'n');}
    for(let y=B.y0+12;y<B.y1;y+=24){const h=y>B.y1-50?35:61+Math.floor(hash(8,y)*3)*4;wall(g,cacheOrigin,B.x0-4,y,8,24,h,'w');}
    alcove(g,cacheOrigin,'n',232);alcove(g,cacheOrigin,'w',186);
    for(const [x,y]of [[42,74],[166,74],[328,74],[468,74],[42,214]]){
      box(g,cacheOrigin,x,y,13,13,74);box(g,cacheOrigin,x,y,18,18,5,73);box(g,cacheOrigin,x,y,17,17,5);box(g,cacheOrigin,x,y,15,15,3,12);
      polygon(g,cacheOrigin,[[x-3,y+6.6,21],[x+3,y+6.6,21],[x+3,y+6.6,64],[x-3,y+6.6,64]],'#2c444e');
      line(g,cacheOrigin,[[x-3,y+6.7,21],[x-3,y+6.7,64],[x+3,y+6.7,64]],'#7d8b7e');
      polygon(g,cacheOrigin,[[x+6.6,y-3,21],[x+6.6,y+3,21],[x+6.6,y+3,64],[x+6.6,y-3,64]],'#233d49');
      for(let n=0;n<6;n++){const q=P(cacheOrigin,x-4+n%3,y+6.8,9+n*10);g.fillStyle=n%2?'#546e5e':'#869482';g.fillRect(q.x,q.y,2,1);}
    }
    // Hanging roots, fractures and ash break up the long masonry faces.
    for(let n=0;n<9;n++){const x=B.x0+22+n*45;for(let i=0;i<5;i++){const z=65-i*5-hash(i,n)*4,p=P(cacheOrigin,x+Math.sin(i+n)*4,B.y0+1,z);g.fillStyle=i%2?'#426658':'#627d61';g.fillRect(p.x,p.y,2,5);}}
    for(const [x,y]of [[102,76],[300,76],[42,144],[42,285]]){for(let n=0;n<12;n++){const p=P(cacheOrigin,x+n%3,y,25+n*2);g.fillStyle='#203740';g.fillRect(p.x,p.y,1,2);}}
    T.masonry(g,cacheOrigin);
    return{canvas:c,origin:cacheOrigin};
  }
  function chest(g,o,p,time){
    const {x,y}=p,z=M.elevation(x,y),w=29,d=20,h=17;
    const X=w/2,Y=d/2,wall=2.6;
    const at=(a,b,c)=>[x+a,y+b,z+c];
    const plane=(points,color,edge)=>polygon(g,o,points.map(v=>at(...v)),color,edge);
    const mark=(points,color)=>line(g,o,points.map(v=>at(...v)),color);
    const face=(side,a,b,low,high,color)=>{
      const pt=side==='front'?(i,k)=>[i,Y,k]:(i,k)=>[X,i,k];
      plane([pt(a,low),pt(b,low),pt(b,high),pt(a,high)],color);
    };
    const rivet=(a,b,c,color)=>{
      const q=P(o,...at(a,b,c));
      L.dot(g,q.x,q.y,color);
    };

    box(g,o,x,y,w,d,h,z,['#a67c55','#704437','#3e3240']);
    for(const side of ['front','right']){
      const front=side==='front', span=front?X:Y;
      const wood=front?['#985e43','#84513d','#ae704c']:['#5d403e','#51383d','#684546'];
      for(let i=0;i<3;i++){
        const low=3+i*4;
        face(side,-span+.6,span-.6,low,low+3.4,wood[i]);
        face(side,-span+.7,span-.7,low+.25,low+.95,front?'#634039':'#382f3b');
        face(side,-span+2+i*2,span-4-i,low+2.7,low+3.1,front?'#ba7b51':'#7f5147');
      }
      face(side,-span,span,1,2.9,front?'#694e4b':'#483942');
      face(side,-span,span,14.8,17,front?'#b58758':'#765946');
      for(const j of [-span+1,span-3.7]){
        face(side,j,j+2.7,1.2,16.5,front?'#97816a':'#66534d');
        face(side,j,j+.7,1.5,16.6,front?'#d3ad72':'#968065');
        for(const k of [3.4,8,13.4]){
          if(front)rivet(j+1.4,Y,k,'#ecd29d');
          else rivet(X,j+1.4,k,'#a99578');
        }
      }
    }

    // Espelho e rasgo da chave no plano da frente do baú.
    const lock=(points,color,edge)=>plane(points.map(([a,k])=>[a,Y+.2,h+k]),color,edge);
    lock([[-4.1,-2.2],[4.1,-2.2],[4.1,-7.1],[2.7,-8.7],[-2.7,-8.7],[-4.1,-7.1]],'#282631');
    lock([[-3.4,-2.7],[3.3,-2.7],[3.3,-6.8],[2.2,-7.8],[-2.2,-7.8],[-3.4,-6.8]],'#b9935f');
    mark([[-3.1,Y+.2,h-6.8],[-3.1,Y+.2,h-2.9],[3,Y+.2,h-2.9]],'#dfbc80');
    lock([[0,-3.65],[1.45,-4.6],[.55,-5.58],[.9,-6.95],[-.9,-6.95],[-.55,-5.58],[-1.45,-4.6]],'#342936');
    rivet(-2.25,Y+.2,h-6.3,'#dfbf8c');
    rivet(2.25,Y+.2,h-6.3,'#8a684d');

    // Quadros de madeira ao redor de um vão recuado, com as tábuas do fundo à vista.
    if(p.opened){
      const a=X-wall,b=Y-wall;
      const rim=[[-a,-b,h],[a,-b,h],[a,b,h],[-a,b,h]];
      g.save();
      plane(rim,'#332933');
      g.clip();
      plane([[-a,-b,7],[a,-b,7],[a,b,7],[-a,b,7]],'#513432');
      for(const dy of [-4,1,5])mark([[-a,dy,7],[a,dy,7]],'#71503e');
      plane([[-a,-b,7],[a,-b,7],[a,-b,h],[-a,-b,h]],'#624238');
      plane([[-a,-b,7],[-a,b,7],[-a,b,h],[-a,-b,h]],'#3e2d35');
      mark([[-a,-b,12],[a,-b,12]],'#895e43');
      g.restore();
      mark([...rim,rim[0]],'#332831');
      mark([[-X,-Y,h],[X,-Y,h],[X,Y,h],[-X,Y,h],[-X,-Y,h]],'#d1aa6d');
      mark([[a,-b,h],[a,b,h],[-a,b,h]],'#a47750');
      for(const dx of [-9,9])box(g,o,x+dx,y-Y+.9,4,2.5,2,z+h-1,['#bd985f','#7a604e','#625347']);
    }

    if(p.opened&&p.openSince===undefined)p.openSince=time;
    const progress=p.opened?Math.max(0,Math.min(1,(time-p.openSince)/.36)):0;
    const angle=1.83*(1-(1-progress)**2.1);
    const cs=Math.cos(angle),sn=Math.sin(angle);
    // A tampa gira em torno do eixo das duas dobradiças; a face interna acompanha a mesma rotação.
    const lid=(a,t,raised=0)=>at(a,-Y+t*cs-raised*sn,h+t*sn+raised*cs);
    const outer=t=>1.8+4.5*Math.sin(t/d*Math.PI);
    const lidQuad=(a,b,l,r,depth,color,edge)=>{
      polygon(g,o,[lid(a,l,depth(l)),lid(b,l,depth(l)),lid(b,r,depth(r)),lid(a,r,depth(r))],color,edge);
    };
    const strips=[0,4,8,12,16,20], underside=angle>.69;
    if(underside){
      lidQuad(-X,X,0,d,()=>0,'#7c5441','#392b31');
      lidQuad(-X+2.2,X-2.2,2,d-2,()=>-.24,'#9b6849','#634339');
      for(const t of [6,11,15])line(g,o,[lid(-X+3,t,-.4),lid(X-3,t,-.4)],'#744b3b');
      line(g,o,[lid(-X+4,17,-.5),lid(1,17,-.5),lid(7,16.6,-.5)],'#c18b59');
      for(const dx of [-9,9]){
        lidQuad(dx-1.4,dx+1.4,0,d-2,()=>-.6,'#9c845f');
        line(g,o,[lid(dx-.5,2,-.8),lid(dx-.5,d-3,-.8)],'#c6a373');
      }
    }else{
      const wood=['#8e6649','#b0774c','#cb9159','#ad744b','#825840'];
      for(let i=0;i<strips.length-1;i++){
        lidQuad(-X,X,strips[i],strips[i+1],outer,wood[i]);
        line(g,o,[lid(-X,strips[i],outer(strips[i])),lid(X,strips[i],outer(strips[i]))],'#634638');
      }
      for(const dx of [-9,9])for(let i=0;i<strips.length-1;i++){
        lidQuad(dx-1.25,dx+1.25,strips[i],strips[i+1],t=>outer(t)+.25,'#9f825c');
        line(g,o,[lid(dx-.6,strips[i],outer(strips[i])+.45),lid(dx-.6,strips[i+1],outer(strips[i+1])+.45)],'#dfbd83');
      }
    }
    const side=X;
    polygon(g,o,[lid(side,0),...strips.map(t=>lid(side,t,outer(t))),lid(side,d)],'#715344','#493b39');
    line(g,o,[lid(-X,d),lid(X,d)],'#dbbd84');
    const clasp=(a,k)=>lid(a,d+.45,k);
    polygon(g,o,[clasp(-2.65,1.4),clasp(2.65,1.4),clasp(2.65,-1.55),clasp(1.55,-2.95),
      clasp(-1.55,-2.95),clasp(-2.65,-1.55)],'#b08c58','#594339');
    line(g,o,[clasp(-1.9,-1.15),clasp(-1.9,.8),clasp(1.85,.8)],'#dfbb7d');
  }

  function brazier(g0,o0,p,time){
    const {x,y}=p,z=M.elevation(x,y),lit=p.lit!==false;
    let rim,inside;
    bakedAt(g0,o0,`braseiro-a|${lit}`,x,y,z,64,(g,o)=>{
    const oct=[[-.55,-1],[.55,-1],[1,-.55],[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55]];
    const ring=(r,h)=>oct.map(([a,b])=>[x+a*r,y+b*r,z+h]);
    const shade=['#775746','#9c6d4b','#9b704b','#805442','#b88852','#aa7750','#775342','#6b514a'];
    function tier(r1,h1,r2,h2,top,colors){
      const lower=ring(r1,h1),upper=ring(r2,h2);
      for(const i of [2,3,4,5]){
        const j=(i+1)%8;
        polygon(g,o,[lower[i],lower[j],upper[j],upper[i]],colors[i],'#443c3d');
      }
      if(top)polygon(g,o,upper,top,'#514b43');
      return upper;
    }
    const slate=['#6b7273','#545e63','#51606a','#3f4b57','#5d6c73','#58616a','#4d5960','#536467'];
    tier(10.5,0,10.5,2.5,'#74797a',slate);
    tier(10.5,2.5,7.5,5.5,'#949587',slate);
    tier(6,5.5,5,8.5,'#9b805a',shade);
    tier(4.8,8.5,4,20.5,'#847b6d',slate);
    tier(4,20.5,6.1,23.5,'#a78e62',shade);
    tier(6.1,23.5,10.5,29,null,shade);
    tier(10.5,29,11,31.5,'#b89766',shade);
    polygon(g,o,ring(8.5,31.3),'#3f3036','#6e4e3a');
    const coal=ring(6.4,30);
    polygon(g,o,coal,'#513638');
    for(const [dx,dy,c] of [[-4,1,'#dc7e37'],[4,-1,'#ec9e48'],[1,3,'#9b5139'],[-1,-4,'#ffbd55']]){
      const q=P(o,x+dx,y+dy,z+30.7);
      L.dot(g,q.x,q.y,lit?c:['#4a4448','#5a5355','#3c3639','#6b6262'][Math.abs(dx)%4],2);
    }
    });
    {const oct=[[-.55,-1],[.55,-1],[1,-.55],[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55]],ring=(r,h)=>oct.map(([a,b])=>[x+a*r,y+b*r,z+h]);rim=ring(11,31.5);inside=ring(8.5,31.3);}
    const g=g0,o=o0;
    const flame=P(o,x,y,z+31);
    if(lit){
      // Recém-aceso: a chama cresce e estala em fagulhas.
      const age=p.litAt!==undefined?time-p.litAt:9;
      if(age<.6){g.save();g.globalAlpha=Math.min(1,age/.25);}
      L.ember(g,flame.x,flame.y,time);
      if(age<.6)g.restore();
    }else{
      // Apagado: brasas frias e um fio de fumaça.
      for(let i=0;i<5;i++){const k=(time*.35+i*.2)%1;g.globalAlpha=(1-k)*.35;L.dot(g,flame.x+Math.sin(time*1.7+i*2)*2*k,flame.y-3-k*16,'#8c8f99',1+(i%2),1);}
      g.globalAlpha=1;
    }
    bakedAt(g0,o0,'braseiro-b',x,y,z,64,(g,o)=>{
    for(const i of [2,3,4,5]){
      const j=(i+1)%8;
      polygon(g,o,[rim[i],rim[j],inside[j],inside[i]],i===4?'#d0a679':'#a87b53');
      line(g,o,[rim[i],rim[j]],i===4?'#e2bd81':'#bd9463');
      const [a,b,c]=rim[i];
      const q=P(o,a,b,c-1);
      L.dot(g,q.x,q.y,'#704e41');
    }
    // O anel do braseiro e o pé dividem os mesmos eixos das pedras do piso.
    line(g,o,[rim[7],rim[0],rim[1]],'#e6b681');
    const seal=P(o,x,y+4.2,z+15.5);
    L.dot(g,seal.x,seal.y-1,'#c19b66',1,3);
    L.dot(g,seal.x-1,seal.y,'#c19b66',3);
    });
  }

  function desk(g0,o0,p){
    const z=M.elevation(p.x,p.y),x=p.x,y=p.y;
    bakedAt(g0,o0,'mesa',x,y,z,64,(g,o)=>{
    for(const dx of [-13,13])for(const dy of [-8,8])box(g,o,x+dx,y+dy,3,3,20,z,['#a28a63','#6b5b45','#3e433a']);
    box(g,o,x,y,36,24,4,z+20,['#8f7957','#5f5542','#41473b']);
    for(const dy of [-9,-3,4,10])line(g,o,[[x-16,y+dy,z+24.1],[x+16,y+dy,z+24.1]],'#4c685f');
    // Open parchment lies on the tabletop, rather than a frontal book pasted onto it.
    polygon(g,o,[[x-10,y-7,z+25],[x-1,y-8,z+26],[x-1,y+6,z+26],[x-10,y+7,z+25]],'#d9d4b5','#596d67');
    polygon(g,o,[[x-1,y-8,z+26],[x+9,y-7,z+25],[x+9,y+7,z+25],[x-1,y+6,z+26]],'#f0e4bc','#596d67');
    for(const dy of [-3,1,4]){line(g,o,[[x-8,y+dy,z+25.2],[x-3,y+dy,z+25.8]],'#7a8a78');line(g,o,[[x+1,y+dy,z+25.8],[x+7,y+dy,z+25.2]],'#7a8a78');}
    line(g,o,[[x+5,y+6,z+25],[x+5,y+12,z+24]],'#b77c60');
    box(g,o,x+12,y-6,3,3,5,z+24,['#ebd9a2','#bfad7f','#8e8d6a']);
    });
  }
  function baseProp(g,o,p,time){
    if(root.AuroraForestArt?.prop(g,o,p,time))return;
    if(root.AuroraChapterArt?.prop(g,o,p,time))return;
    const z=M.elevation(p.x,p.y),q=P(o,p.x,p.y,z);
    if(p.broken){native(g,'gravel',q,5);return;}
    if(p.chest){chest(g,o,p,time);return;}
    if(p.kind==='column'){native(g,'column',q,69);T.trim(g,o,p,time);return;}
    if(p.kind==='box'){native(g,p.variant?'barrel':'crate',q,p.variant?13:11);return;}
    if(p.kind==='pedestal'){desk(g,o,p);T.trim(g,o,p,time);return;}
    if(p.kind==='chair'){bakedAt(g,o,'cadeira',p.x,p.y,z,40,(g,o)=>{const wood=['#8f7957','#5f5542','#41473b'];for(const dx of [-4,4])box(g,o,p.x+dx,p.y,2,4,11,z,wood);box(g,o,p.x,p.y,13,12,2,z+11,wood);box(g,o,p.x,p.y-5,13,2,13,z+12,wood);});return;}
    if(p.kind==='urn'||p.kind==='urnSmall'){L.urn(g,q.x,q.y,p.kind==='urnSmall');return;}
    if(p.kind==='rubble'){native(g,'rubble',q,10);return;}
    if(p.kind==='sarc'){
      bakedAt(g,o,'sarcofago',p.x,p.y,z,64,(g,o)=>{
      box(g,o,p.x,p.y,44,22,17,z);box(g,o,p.x,p.y,47,25,4,z+17,['#87938b','#5e7478','#415c69']);
      line(g,o,[[p.x-13,p.y-7,z+21.2],[p.x+13,p.y-7,z+21.2],[p.x+13,p.y+7,z+21.2],[p.x-13,p.y+7,z+21.2],[p.x-13,p.y-7,z+21.2]],'#455f66');
      line(g,o,[[p.x-8,p.y,z+21.5],[p.x+8,p.y,z+21.5]],'#b1b99f');line(g,o,[[p.x,p.y-5,z+21.5],[p.x,p.y+5,z+21.5]],'#b1b99f');});T.trim(g,o,p,time);return;
    }
    if(p.kind==='brazier'){brazier(g,o,p,time);return;}
    if(p.kind==='fountain')T.fountain(g,o,p,time);
  }
  function prop(g,o,p,time){baseProp(g,o,p,time);root.AuroraObjectPolish?.draw(g,o,p,time);}
  function vegetation(g,o,time,reduced,bend){
    const positions=[[57,116],[54,163],[65,229],[87,293],[153,300],[443,120],[459,220],[320,80],[210,84],[419,294],[421,136]];
    for(let i=0;i<positions.length;i++){const [x,y]=positions[i],q=P(o,x,y,M.elevation(x,y)),im=images.plant,sway=reduced?0:Math.round(Math.sin(time*1.8+i))+bend(x,y);g.drawImage(im,0,6,13,4,q.x-6,q.y-3,13,4);g.drawImage(im,0,0,13,6,q.x-6+sway,q.y-9,13,6);}
  }
  function rim(g,w,o){
    const doors=w.room.doors||{},ds=M.doorAt(w.room,'s'),de=M.doorAt(w.room,'e'),gap=(c,d)=>doors[d]&&Math.abs(c-(d==='s'?ds:de))<34;
    for(let i=0;;i++){
      const x=B.x0+24+i*28;if(x>B.x1-10)break;if(gap(x+12,'s')||gap(x,'s'))continue;
      g.save();g.globalAlpha=w.hero.y>B.y1-25?.25:.85;
      if(i%4!==1){const h=[7,3,10,6][i%4];bakedAt(g,o,'mureta-s|'+h,x,B.y1,0,40,(q,oo)=>box(q,oo,x,B.y1,24,7,h));}
      if(i%3===0)native(g,'gravel',P(o,x+9,B.y1-4),5);g.restore();
    }
    for(let i=0;B.y0+20+i*30<=B.y1-40;i++){if(gap(B.y0+20+i*30,'e'))continue;g.save();g.globalAlpha=w.hero.x>B.x1-25?.25:.85;const h=i%3===0?11:5,yy=B.y0+20+i*30;bakedAt(g,o,'mureta-e|'+h,B.x1,yy,0,40,(q,oo)=>box(q,oo,B.x1,yy,7,24,h));g.restore();}
  }
  root.AuroraRoomArt={kit:{images,box,wall,native,hash,alcove,brazier,chest},bakedAt,load,bake,prop,rim,vegetation,polygon,line,floorPath,point:P,box,get count(){return Object.keys(images).length;}};
})(window);

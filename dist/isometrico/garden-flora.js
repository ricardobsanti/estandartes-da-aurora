/* Plantas de vidro e flores de pólen. As silhuetas são rasterizadas no mesmo grid dos monstros. */
(function(root){
  'use strict';
  const {frame,panel,path,dots}=root.AuroraCreatures.pixels;
  const A=root.AuroraRoomArt,L=root.AuroraLumen;
  const P=A.point,bank=new Map(),tau=Math.PI*2;
  const green=['#263e39','#486752','#72a06e','#b4ce8c'];
  const colors={
    teal:['#2a5556','#3e877c','#7cc8b0','#c2efbf','#e6f9ce'],
    gold:['#4e4f3a','#8e8b4b','#c7bb6e','#f2db93','#fff0b5'],
    violet:['#543649','#965275','#cf82a7','#f5abcd','#fce0cd'],
  };

  function leaf(c,x,y,k,scale=1){
    const p=(a,b)=>[x+Math.round(a*k*scale),y+Math.round(b*scale)];
    panel(c,[p(0,0),p(3,-5),p(8,-7),p(12,-6),p(9,-3),p(5,-1)],green[1],green[0]);
    panel(c,[p(1,-1),p(5,-5),p(11,-6),p(8,-4),p(4,-2)],green[2]);
    path(c,[p(0,0),p(5,-3),p(10,-5)],green[3]);
  }
  function stems(c,bx,by,h,bend,width){
    const mid=[bx+Math.round(bend*.25),by-Math.round(h*.48)];
    const top=[bx+bend,by-h];
    const origin=[bx,by];
    panel(c,[[bx-width,by],[mid[0]-width,mid[1]],[top[0]-1,top[1]],
      [top[0]+1,top[1]],[mid[0]+width,mid[1]],[bx+width,by]],green[1],green[0]);
    path(c,[origin,mid,top],green[2]);
    return {mid,top};
  }
  function lantern(c,x,y,p,s){
    const v=(a,b)=>[x+Math.round(a*s),y+Math.round(b*s)];
    panel(c,[v(-7,1),v(-9,-3),v(-7,-8),v(-3,-9),v(2,-13),v(5,-9),v(8,-7),v(7,-2),v(4,3),v(0,5),v(-3,3)],p[1],p[0]);
    panel(c,[v(-7,-4),v(-4,-7),v(-2,-3),v(-3,1)],p[2]);
    panel(c,[v(-2,-6),v(2,-11),v(4,-7),v(4,-1),v(0,4),v(-1,-1)],p[2]);
    panel(c,[v(3,2),v(4,-3),v(8,-7),v(6,0)],p[0]);
    path(c,[v(-4,-6),v(-3,-5),v(-4,-3)],p[3]);
    path(c,[v(1,-7),v(2,-9),v(3,-6),v(2,-3)],p[3]);
    dots(c,[v(0,-5),v(2,-7),v(-3,-5)],p[4]);
    path(c,[v(-2,2),v(0,4),v(2,2)],green[2]);
    path(c,[v(0,5),v(1,7),v(1,8)],p[3]);
  }
  function ornament(pose,large,tint){
    const key=[pose,large,tint].join(':');
    if(bank.has(key))return bank.get(key);
    const spr=frame(62,58,c=>{
      const plants=large?[[16,27,-7],[38,32,8],[25,40,-2],[33,22,5],[43,20,4]]:
        [[20,22,-7],[35,25,6],[28,30,0],[40,17,5]];
      for(const [i,[x,h,lean]] of plants.entries()){
        const y=55-Math.abs(x-29)/7|0;
        const swing=Math.sin(pose*tau/8+i*.8), bend=lean+Math.round(swing*(i===2?4:3));
        const {mid,top}=stems(c,x,y,h,bend,i===2?2:1);
        leaf(c,mid[0],mid[1],i%2===0?-1:1,large?1:.8);
        if(i<3)leaf(c,x,49,i%2===0?1:-1,.72);
        lantern(c,...top,colors[tint],i===2?1:.75);
      }
      for(let i=0;i<9;i++){
        const x=12+i*4;
        path(c,[[x,55],[x+(i%2?3:-3),50-(i%3)*2]],green[i%3+1]);
      }
    });
    bank.set(key,spr);
    return spr;
  }
  function tall(g,o,p,t){
    const q=P(o,p.x,p.y),r=p.big?15:11, from=A.kit;
    from.box(g,o,p.x,p.y,r*2+2,r*1.63,4,0,['#566762','#324b50','#253c45']);
    from.box(g,o,p.x,p.y,r*1.87,r*1.48,7,4,['#7a8d7e','#496160','#3a5355']);
    from.box(g,o,p.x,p.y,r*1.55,r*1.18,1,11,['#293c35','#3d5443','#344b3e']);
    for(let i=0;i<5;i++){
      const u=p.x-r*.76+i*r*.37;
      A.line(g,o,[[u,p.y+r*.75,5],[u,p.y+r*.75,8]],i%2?'#667d73':'#3c5855');
    }
    const pose=t?Math.floor(t*8+p.x*.31)%8:0,tint=p.x%3===0?'violet':p.y%4===0?'gold':'teal';
    g.drawImage(ornament(pose,p.big===true,tint),q.x-31,q.y-65);
    const hue=colors[tint][2];
    L.glow(g,q.x,q.y-(p.big?40:29),p.big?18:13,hue,.16);
    for(let i=0;i<4;i++){
      const k=(t*.38+i*.26+p.x/9)%1;
      g.save();g.globalAlpha=.55*Math.sin(k*Math.PI);
      g.fillStyle=i%3?hue:colors[tint][4];
      g.fillRect(Math.round(q.x+Math.sin(p.y+i+k*3)*19),Math.round(q.y-25-22*k),i===1?2:1,1);
      g.restore();
    }
  }

  function corolla(c,x,y,open,j){
    const b=j%2===0?1:-1,flap=Math.round(6*open),p=colors.violet;
    const v=(a,d)=>[x+Math.round(a*(.78+.22*open)),y+d];
    panel(c,[v(-12,-1),v(-13,-6-flap),v(-10,-7-flap),v(-6,-5),v(-5,-10-flap),v(0,-13-flap),v(5,-10-flap),
      v(7,-5),v(11,-8-flap),v(14,-7-flap),v(12,0),v(7,4),v(0,7),v(-6,4)],p[1],p[0]);
    panel(c,[v(-12,-6-flap),v(-8,-6-flap),v(-5,-3),v(-3,3),v(-9,0)],p[2]);
    panel(c,[v(-4,-9-flap),v(0,-12-flap),v(4,-9-flap),v(3,-2),v(0,3),v(-3,-1)],p[2]);
    panel(c,[v(4,2),v(7,-5),v(13,-7-flap),v(10,-1),v(7,2)],p[2]);
    path(c,[v(-12,-6-flap),v(-9,-4-flap),v(-6,-1)],p[3]);
    path(c,[v(0,-11-flap),v(b,-7-flap),v(b,-4)],p[3]);
    path(c,[v(12,-7-flap),v(10,-4-flap),v(8,-2)],p[3]);
    panel(c,[v(-6,-1),v(-3,-4),v(3,-4),v(7,-1),v(5,3),v(0,5),v(-5,3)],'#623b55');
    panel(c,[v(-4,0),v(0,-2),v(4,-1),v(2,2),v(-1,3)],open>.4?'#ffb879':'#b57377');
    dots(c,[v(-2,0),v(1,-1),v(3,0)],open>.4?'#fff0bd':'#dcab8b');
    path(c,[v(-6,5),v(0,7),v(6,4)],green[2]);
  }
  function bedSprite(pose,stage){
    const key='pollen'+pose+':'+stage;
    if(bank.has(key))return bank.get(key);
    const c=frame(66,47,g=>{
      const open=.10+.90*stage/5;
      for(const [i,[x,y,h,k]] of [[19,43,18,-8],[46,46,16,5],[32,40,22,1]].entries()){
        const bend=k+Math.round(Math.sin(pose*tau/8+i)*3), {mid,top}=stems(g,x,y,h,bend,2);
        leaf(g,x,y-4,i%2?1:-1,.9);
        leaf(g,mid[0],mid[1],i%2?-1:1,.8);
        corolla(g,...top,open,i);
      }
    });
    bank.set(key,c);
    return c;
  }
  function bed(g,o,p){
    const {x,y}=p;
    const pos=([a,b])=>[x+a,y+b];
    const rock=[[-27,-12],[-21,-23],[-8,-26],[4,-23],[17,-25],[27,-14],[24,-5],[30,4],[21,16],[19,24],[7,26],[-4,23],[-18,26],[-25,14],[-29,3]];
    A.polygon(g,o,rock.map(pos),'#48474e','#ad8b81');
    A.polygon(g,o,rock.map(([a,b])=>[x+a*.82,y+b*.82]),'#3c2e3e','#734e63');
    for(let i=0;i<12;i++){
      const a=i*2.399,r=7+i%5*4,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      const q=P(o,x+dx,y+dy);
      g.fillStyle=i%3?'#976977':'#c4978d';g.fillRect(Math.round(q.x),Math.round(q.y),1+i%2,1);
    }
    for(const i of [-1,1]){
      A.line(g,o,[[x-17,y+6*i],[x-10,y+3*i],[x-2,y+10*i],[x+13,y+14*i]],'#7c5064');
    }
  }
  function hazard(g,o,p,t){
    const q=P(o,p.x,p.y),act=p.alert?1:p.radius?2:0,i=t?Math.floor(t*8+p.y*.4)%8:0;
    g.drawImage(bedSprite(i,Math.round((p.bloom||0)*5)),q.x-33,q.y-45);
    if(act)L.glow(g,q.x,q.y-25,19,act===2?'#ef83ab':'#ffbb8b',.25);
    root.AuroraObjectPolish?.hazard(g,o,p,t);
  }
  root.AuroraGardenFlora={tall,bed,hazard};
})(window);

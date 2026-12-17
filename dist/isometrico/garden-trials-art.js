/* Piso, estufas e sinalização dos desafios dos Jardins de Vidro. */
(function (root) {
  'use strict';
  const A = root.AuroraRoomArt, L = root.AuroraLumen;
  const P = A.point, poly = A.polygon, line = A.line;
  const rect = (g,o,x0,y0,x1,y1,c,edge) => poly(g,o,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],c,edge);
  function dots(g, x, y, fill, w=2, h=1) {
    g.fillStyle=fill; g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function floor(g,o,room) {
    if (room.id==='prism') {
      rect(g,o,55,103,450,283,'#1f3036','#65536e');
      for (let x=67; x<437; x+=30) for(let y=110;y<270;y+=30) {
        rect(g,o,x,y,x+27,y+27,(x+y)%4?'#354252':'#41405e','#62627d');
        line(g,o,[[x+2,y+3],[x+2,y+12],[x+12,y+12]],'#9b789d');
      }
    } else if (room.id==='canopy'||room.id==='briar') {
      rect(g,o,51,130,462,254,'#213c42','#638b82');
      for(let x=58;x<448;x+=22) {
        rect(g,o,x,137,x+19,247,x%4===0?'#375457':'#415d62','#547f84');
        line(g,o,[[x+4,154],[x+4,195],[x+10,201]],'#86ada9');
      }
      for(const y of [130,254]) line(g,o,[[49,y],[463,y]],'#c4b583');
    } else if (room.id==='nursery') {
      for(const [x,y] of room.garden.plants.map(({x,y})=>[x,y])) {
        rect(g,o,x-29,y-27,x+29,y+27,'#43334b','#947d69');
        for(let i=0;i<6;i++) line(g,o,[[x-25+i*9,y-22],[x-25+i*9,y+22]],'#754a62');
      }
    }
  }
  function plant(g,o,p,t) {
    const q=P(o,p.x,p.y), s=Math.sin(t*1.7+p.x);
    for(let i=0;i<3;i++) {
      const x=q.x+(i-1)*8, height=i===1?19:12;
      const y=q.y-height-Math.round(s);
      dots(g,x,q.y-height,'#335c49',3,height);
      dots(g,x-4,y+2,'#6c406a',11,5);
      dots(g,x-2,y,'#bb6d8f',7,6);
      dots(g,x-1,y,'#e4b198',4,2);
      dots(g,x-5,y+4,'#db9abe',2,1);
      dots(g,x+3,y+5,'#693c58',4,2);
    }
  }
  function plate(g,o,p,t) {
    const {x,y,lit}=p, q=P(o,x,y);
    const rim=lit?'#a9ffcc':'#e4a6ef', core=lit?'#3f8472':'#68476b';
    for(const [r,c,edge] of [[19,'#262331','#745c78'],[15,core,rim]]) {
      poly(g,o,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c,edge);
    }
    for(let i=-4;i<=4;i+=2) {
      dots(g,q.x+i,q.y+Math.abs(i)*.4-2,rim);
      dots(g,q.x+i,q.y-Math.abs(i)*.4+1,rim);
    }
    L.glow(g,q.x,q.y,lit?27:14,rim,lit?.35:.17+.05*Math.sin(t*3));
  }
  function lane(g,o,s,t) {
    const axis=s.axis, c=s.pos, warning=s.warning>0;
    const flat=(at,side,z=0)=>axis==='x'?[at,side,z]:[side,at,z];
    const low=axis==='x'?78:46, high=axis==='x'?305:465;
    const v=s.width, corners=[flat(c-v,low),flat(c+v,low),flat(c+v,high),flat(c-v,high)];
    const ink=axis==='x'?'#83f1d0':'#f4a4d7';
    g.save();
    g.globalAlpha=warning?.19:.34;
    poly(g,o,corners,ink);
    g.globalAlpha=warning?.84:1;
    if(!warning) line(g,o,[flat(c,low,3),flat(c,high,3)],'#f3ffdb');
    for(let a=low+3;a<high-8;a+=warning?19:10){
      const wiggle=warning?0:Math.round(Math.sin(a*.18+t*13)*4);
      line(g,o,[flat(c-v,a),flat(c,a+6,warning?0:7+wiggle),flat(c+v,a+1)],ink);
    }
    g.restore();
  }
  function effects(g,o,room,t) {
    const a=room.garden;
    if(!a)return;
    for(const p of a.plates)plate(g,o,p,t);
    for(const p of a.plants){
      plant(g,o,p,t);
      if (!p.alert&&!p.radius)continue;
      const q=P(o,p.x,p.y,4), r=p.radius ? .94*p.radius : 12;
      g.save();
      g.strokeStyle=p.alert?'#f1b5c4':'#ca779b';g.globalAlpha=.7;
      g.beginPath();g.ellipse(q.x,q.y,r,r*.51,0,0,Math.PI*2);g.stroke();
      if(!p.alert){
        L.glow(g,q.x,q.y-6,r*1.26,'#b86b98',.48);
        for(let i=0;i<15;i++){
          const a=i*2.4+t*.8,d=r*((i%7+1)/8);
          dots(g,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d*.52-(i*3+t*9)%13,i%3?'#da8ca3':'#ffe8cb');
        }
      }
      g.restore();
    }
    for(const s of a.waves)lane(g,o,s,t);
  }
  root.AuroraGardenTrialsArt={floor,effects};
})(window);

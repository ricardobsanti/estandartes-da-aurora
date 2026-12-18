/* Retratos e sprites da chegada a Kalandra. Os polígonos são rasterizados na grade nativa. */
(function (root) {
  'use strict';
  const shade='#192036', cheek='#db926b', skin='#f5bd93', auburn='#6f3e3b', hair='#a95642';
  const plum='#463356', violet='#705070', linen='#cea77c', seam='#f6d79c', teal='#9ae5cb';
  const stash=new Map();

  function shape(g,color,points){
    const low=Math.min(...points.map(p=>p[1])),high=Math.max(...points.map(p=>p[1]));
    g.fillStyle=color;
    for(let row=low;row<high;row++){
      const cuts=[];
      for(let i=0;i<points.length;i++){
        const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
        const y=row+.5;
        if((b<=y&&y<d)||(d<=y&&y<b))cuts.push(a+(c-a)*(y-b)/(d-b));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)g.fillRect(Math.round(cuts[i]),row,Math.round(cuts[i+1])-Math.round(cuts[i]),1);
    }
  }
  function block(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function sprite(key,paint){
    if(stash.has(key))return stash.get(key);
    const c=document.createElement('canvas');c.width=42;c.height=50;
    paint(c.getContext('2d'));
    stash.set(key,c);
    return c;
  }
  function young(g,face,stride){
    const side=face==='right',back=face==='up',a=stride,b=-stride;
    shape(g,shade,[[11,37],[28,37],[29+b,45],[31+b,47],[31+b,49],[21+b,49],[20,43],[19+a,49],[9+a,49],[9+a,47],[12+a,45]]);
    shape(g,'#475c78',[[12,36],[27,36],[28+b,44],[23+b,46],[20,41],[18+a,46],[13+a,45]]);
    shape(g,'#72869b',[[13,37],[24,38],[24+b,44],[22+b,44],[20,40],[18+a,41],[16+a,45],[14+a,45]]);
    block(g,'#cbbbba',side?13+a:11+a,46,6,1);block(g,'#eaeadc',23+b,47,7,1);
    shape(g,shade,[[14,21],[24,21],[31,25],[32,34],[28,36],[27,40],[12,39],[12,35],[7,34],[7,29],[10,24]]);
    shape(g,'#306575',[[14,23],[23,23],[29,25],[28,31],[26,32],[26,38],[14,37],[13,31],[10,31],[9,28],[12,24]]);
    shape(g,'#569299',[[11,25],[15,23],[21,23],[22,26],[20,33],[20,36],[14,35],[14,28],[10,29]]);
    block(g,'#245464',16,35,10,2);
    block(g,cheek,back?9:8,31,4,3);block(g,skin,side?28:29,30,3,4);
    if(!back&&!side){block(g,'#b5cbab',21,28,4,2);block(g,'#91aba4',21,30,2,1);}
    shape(g,shade,[[9,16],[10,8],[15,4],[21,4],[23,2],[27,6],[31,10],[33,16],[30,19],[29,24],[23,27],[16,25],[12,21],[9,21]]);
    shape(g,back?auburn:skin,[[12,14],[16,8],[24,7],[29,11],[30,17],[29,21],[25,24],[19,24],[15,21],[12,20]]);
    shape(g,hair,[[10,16],[11,9],[15,6],[23,5],[24,4],[27,7],[30,10],[31,14],[27,13],[24,11],[21,14],[18,13],[14,17],[13,21]]);
    shape(g,'#ce7953',[[13,11],[17,7],[23,6],[25,8],[21,10],[19,13],[17,11],[14,14]]);
    if(back){
      shape(g,auburn,[[12,13],[19,11],[23,13],[29,11],[29,19],[25,23],[18,23],[13,20]]);
      block(g,hair,16,14,2,6);block(g,cheek,14,20,2,2);
    }else{
      block(g,shade,side?25:17,16,2,3);if(!side)block(g,shade,25,16,2,3);
      block(g,cheek,side?26:22,21,2,1);block(g,cheek,14,19,2,2);
      block(g,'#ffdeb3',side?28:21,19,2,1);
    }
  }
  function drawIara(g,breeze,gift){
    shape(g,shade,[[15,18],[26,18],[31,24],[33,37],[37+breeze,47],[31,49],[8-breeze,49],[6-breeze,45],[11,34],[10,26]]);
    shape(g,plum,[[15,23],[26,22],[29,27],[31,39],[35+breeze,46],[29,48],[9-breeze,47],[13,36],[13,28]]);
    shape(g,violet,[[16,24],[21,24],[22,30],[19,40],[18,46],[11-breeze,45],[15,35]]);
    shape(g,'#9e6473',[[23,23],[26,24],[30,32],[28,44],[24,46],[25,35]]);
    shape(g,linen,[[16,22],[19,24],[23,24],[26,22],[29,25],[26,29],[20,31],[15,29],[13,26]]);
    shape(g,seam,[[14,25],[17,23],[21,26],[26,24],[29,25],[25,27],[20,29],[15,27]]);
    block(g,'#4c4255',20,26,3,3);block(g,teal,21,26,1,2);
    for(let i=0;i<5;i++){block(g,'#d3a17a',12+i*4,44+(i%2),2,1);block(g,'#e1ba8e',15+i*3,36+Math.abs(i-2),1,2);}
    shape(g,shade,[[10,16],[9,10],[14,4],[18,2],[24,3],[30,7],[31,13],[29,19],[25,23],[18,24],[12,21]]);
    shape(g,'#996b74',[[11,15],[11,9],[16,5],[21,3],[28,7],[30,12],[28,18],[25,21],[15,21]]);
    shape(g,'#d2cac1',[[12,10],[16,5],[22,4],[27,7],[28,11],[23,8],[18,9],[15,13],[12,19]]);
    shape(g,'#a16758',[[15,13],[19,9],[23,9],[27,13],[27,20],[22,23],[17,20]]);
    shape(g,'#d99e77',[[16,13],[20,10],[24,11],[26,14],[24,19],[21,21],[17,18]]);
    block(g,'#2b263a',17,14,2,2);block(g,'#2b263a',23,14,2,2);block(g,'#ffca95',21,16,2,1);
    block(g,'#dbc2a6',19,20,5,1);block(g,seam,27,17,2,2);block(g,'#a3ebd5',28,19,1,2);
    shape(g,'#f1e3cb',[[12,12],[14,10],[17,8],[16,12],[14,15],[14,20],[12,18]]);
    if(gift){
      shape(g,'#193442',[[8,36],[16,32],[25,32],[33,36],[32,42],[29,44],[11,43],[7,40]]);
      shape(g,'#376678',[[9,36],[17,33],[27,34],[31,38],[27,41],[11,40]]);
      block(g,seam,12,37,16,1);block(g,teal,20,35,3,3);block(g,cheek,9,39,3,3);block(g,cheek,30,38,3,3);
    } else {
      shape(g,'#57435a',[[24,32],[29,30],[34,32],[35,35],[31,38],[26,36]]);
      block(g,'#c68b69',32,32,3,3);
      block(g,'#412e37',33+breeze,24,2,17);
      block(g,'#c69b70',34+breeze,24,1,12);
      shape(g,'#66b2a2',[[34+breeze,20],[37+breeze,24],[34+breeze,28],[31+breeze,24]]);
      block(g,teal,34+breeze,22,1,5);
    }
  }
  function mentor(g,x,y,t){
    g.fillStyle='#091525a0';g.beginPath();g.ellipse(x,y,14,4,0,0,Math.PI*2);g.fill();
    const i=Math.round(Math.sin(t*2)),c=sprite('iara'+i,ctx=>drawIara(ctx,i,false));
    g.drawImage(c,x-21,y-47);
    root.AuroraLumen.glow(g,x+13+i,y-24,13,'#91ecd2',.19);
  }
  function teen(g,x,y,face,step,landing){
    const direction=face==='left'?'right':face,k=step?Math.round(2*Math.sin(step*.23)):0;
    const c=sprite(direction+k,ctx=>young(ctx,direction,k));
    const dx=face==='left'?-1:1,h=landing?36:42;
    g.save();g.translate(x,y);g.scale(dx,1);g.drawImage(c,-18,2-h,36,h);g.restore();
  }
  function threads(g,x,y,t){
    g.save();
    for(let i=0;i<12;i++){
      const phase=(t*.28+i/12)%1,a=i*2.399+2.2*phase;
      const u=Math.cos(a)*(16-7*phase),v=Math.sin(a)*10-33*phase;
      const opacity=Math.sin(phase*Math.PI);
      g.globalAlpha=opacity*.69;
      block(g,i%3?teal:seam,Math.round(x+u),Math.round(y-11+v),i%4===0?2:1);
    }
    g.restore();
  }
  function portrait(canvas,gift){
    const g=canvas.getContext('2d');
    g.clearRect(0,0,80,96);g.imageSmoothingEnabled=false;
    g.drawImage(sprite(gift?'gift':'iara0',ctx=>drawIara(ctx,0,gift)),8,8,68,81);
  }
  root.KalandraArrivalArt={teen,mentor,portrait,threads};
})(window);

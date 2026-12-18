/* Quadros de 48 px. As roupas e o cabelo são desenhados por grupos de pixels,
   com a sola ancorada no mesmo ponto das folhas de animação da Aurora de manto. */
(function (root) {
  'use strict';
  const ink='#191825', deep='#252534', gold=['#77503c','#ae7b4d','#d2a25e','#f3d38f'];
  const skin=['#693f48','#aa6756','#d8906b','#f0ac83','#ffcc9d'];
  const hair=['#3d2630','#63343a','#94463b','#bc6145','#e48657','#f0a36b'];
  const jade=['#17313c','#245269','#357a87','#58a2a0','#8bcac0'];
  const cloth=['#2c2237','#49344e','#69445c','#8e556e','#ba7686'];
  const silver=['#564152','#81707e','#a698a5','#cec4c0','#efe0cc'];
  const glow='#b5f3db';
  const frames=new Map(), size=48, heel=42;
  const stride=[0,3,5,3,0,-3,-5,-3], footLift=[0,1,2,1,0,0,0,0];
  const breath=t=>Math.round((1-Math.cos(t*3.4))*.53);

  function dot(g,c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function pixels(g,c,points){for(const [x,y] of points)dot(g,c,x,y);}
  function fill(g,color,points){
    const ys=points.map(p=>p[1]),lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys));
    g.fillStyle=color;
    for(let row=lo;row<hi;row++){
      const cuts=[],y=row+.5;
      for(let i=0;i<points.length;i++){
        const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
        if((b<=y&&y<d)||(d<=y&&y<b))cuts.push(a+(c-a)*(y-b)/(d-b));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2){
        const x=Math.round(cuts[i]),end=Math.round(cuts[i+1]);
        g.fillRect(x,row,end-x,1);
      }
    }
  }
  function line(g,c,points){
    for(let i=1;i<points.length;i++){
      const [ax,ay]=points[i-1],[bx,by]=points[i],n=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
      for(let j=0;j<=n;j++)dot(g,c,ax+(bx-ax)*j/n,ay+(by-ay)*j/n);
    }
  }
  function frame(key,paint){
    if(frames.has(key))return frames.get(key);
    const c=document.createElement('canvas');c.width=c.height=size;
    paint(c.getContext('2d'));
    frames.set(key,c);
    return c;
  }

  function teenLeg(g,x,travel,lift,side,dark,legAngle){
    const toe=x+(side?3:1)+travel,ankle=x+travel,boot=heel-lift;
    const blue=dark?['#222a43','#394663','#596681']:['#30364f','#4b5d79','#7b8c9f'];
    fill(g,ink,[[x-3,32],[x+4,32],[x+3+legAngle,36],[ankle+2,boot-3],[toe+3,boot-2],[toe+3,boot],[ankle-3,boot],[ankle-4,boot-2],[x-3+legAngle,37]]);
    fill(g,blue[0],[[x-2,33],[x+3,33],[x+2+legAngle,36],[ankle+2,boot-3],[ankle-2,boot-2],[x-2+legAngle,37]]);
    line(g,blue[1],[[x-1,34],[x+legAngle,36],[ankle,boot-4]]);
    line(g,blue[2],[[ankle-1,boot-3],[ankle+1,boot-3]]);
    fill(g,dark?'#858397':'#afabb6',[[ankle-1,boot-2],[toe,boot-3],[toe+2,boot-2],[toe+2,boot-1],[ankle-2,boot-1]]);
    line(g,dark?'#b1aeb3':'#e9e1d5',[[ankle-1,boot-1],[toe+2,boot-1]]);
    pixels(g,dark?'#ded1bf':'#fff0d6',[[ankle+1,boot-2],[toe,boot-2]]);
  }
  function teenArm(g,x,y,swing,near){
    const elbow=x+Math.round(swing*.62),hand=x+swing,b=near?3:1;
    fill(g,ink,[[x-2,y-1],[x+2,y-1],[elbow+2,y+4],[hand+2,y+7],[hand,y+8],[hand-2,y+7],[elbow-2,y+4]]);
    fill(g,skin[b],[[x-1,y+1],[x+1,y],[elbow+1,y+4],[hand+1,y+6],[hand,y+7],[hand-1,y+7],[elbow-1,y+4]]);
    line(g,skin[near?4:2],[[elbow,y+4],[hand,y+6]]);
    dot(g,skin[near?1:0],hand+1,y+6);
    fill(g,jade[near?2:1],[[x-2,y-1],[x+2,y-1],[elbow+2,y+3],[elbow-1,y+4]]);
    line(g,jade[near?3:2],[[elbow-1,y+3],[elbow+1,y+3]]);
  }

  const ribbon=['#53304f','#b66991','#eaadc2'];

  // O rabo baixo fica atrás das mangas de perfil e à frente das costas na vista traseira.
  function teenPonytail(g,back,sway){
    const x=back?22:17;
    const at=points=>points.map(([dx,y])=>[x+dx+Math.round(sway*Math.max(0,y-20)/13),y]);
    const shape=(color,points)=>fill(g,color,at(points));
    shape(ink,[[2,17],[4,20],[3,24],[2,27],[3,30],[2,33],[-1,36],[-5,39],[-9,37],[-10,34],[-9,31],[-9,27],[-7,24],[-6,21],[-3,19]]);
    shape(hair[1],[[1,19],[3,21],[2,25],[1,27],[2,30],[1,33],[-2,35],[-5,38],[-8,37],[-9,34],[-8,31],[-8,28],[-6,24],[-5,22],[-3,20]]);
    shape(hair[2],[[0,20],[1,22],[0,25],[-1,27],[0,30],[-2,33],[-5,36],[-7,35],[-7,31],[-7,28],[-6,25],[-4,22]]);
    shape(hair[3],[[-1,21],[0,23],[-2,26],[-3,28],[-3,31],[-5,33],[-7,34],[-6,30],[-6,28],[-5,25],[-4,23]]);
    line(g,hair[4],at([[-2,22],[-4,25],[-5,28],[-5,31],[-6,33]]));
    line(g,hair[0],at([[1,23],[-1,26],[-1,29],[-3,33],[-5,35]]));
    shape(ribbon[0],[[-5,21],[-5,18],[-1,17],[2,18],[2,21],[-1,22]]);
    shape(ribbon[1],[[-5,19],[-2,18],[1,18],[1,20],[-2,21],[-5,20]]);
    line(g,ribbon[2],at([[-4,19],[-2,19],[0,18]]));
    if(back){
      line(g,ribbon[0],at([[-4,21],[-7,23],[-8,26]]));
      line(g,ribbon[1],at([[-4,21],[-6,23],[-7,25]]));
    }
  }

  function teenProfile(g,blink,sway){
    // Mechas mais longas ficam atrás da orelha e acompanham a passada.
    fill(g,ink,[[12+sway,25],[14,22],[13,18],[14,14],[17,11],[16,10],[21,10],[22,8],[26,8],[28,9],[31,8],[31,10],[34,12],[34,15],[35,17],[33,19],[34,21],[32,24],[30,25],[28,27],[26,27],[24,29],[20,27],[17+sway,30],[17+sway,27],[13+sway,28],[14+sway,25]]);
    fill(g,hair[1],[[14+sway,25],[16,21],[14,17],[16,13],[20,11],[23,9],[26,9],[29,10],[31,10],[33,13],[34,16],[32,18],[31,24],[27,26],[24,28],[22,25],[18+sway,28],[18+sway,25]]);
    fill(g,hair[2],[[15,19],[16,15],[20,12],[24,10],[28,10],[31,11],[33,14],[31,15],[28,13],[24,14],[20,20],[19+sway,24],[16+sway,26],[17+sway,23],[15,24]]);
    fill(g,hair[3],[[15,18],[17,14],[21,13],[25,10],[27,10],[29,11],[25,12],[22,15],[19,16],[17,19]]);
    line(g,hair[4],[[17,15],[20,14],[22,13],[24,11],[27,11]]);
    pixels(g,hair[5],[[24,11],[25,11]]);
    line(g,hair[0],[[15,20],[17,19],[20,17],[23,16],[25,13]]);
    line(g,hair[3],[[17+sway,25],[19,22],[21,20],[23,17]]);
    fill(g,skin[1],[[22,19],[25,14],[28,13],[31,14],[32,17],[32,19],[33,20],[32,22],[31,23],[28,25],[26,26],[24,24],[22,23],[21,21]]);
    fill(g,skin[3],[[23,19],[26,15],[28,14],[30,15],[31,17],[31,19],[32,20],[31,22],[28,24],[26,24],[24,23],[23,21],[21,21],[21,20]]);
    fill(g,skin[4],[[25,19],[27,16],[30,16],[30,19],[31,20],[30,22],[28,23],[26,22]]);
    dot(g,skin[2],22,21);dot(g,skin[4],21,20);
    line(g,hair[2],[[24,19],[26,16],[27,13],[29,12],[31,13]]);
    line(g,hair[3],[[25,17],[27,14],[27,12]]);
    dot(g,hair[1],29,16,2);
    if(blink)dot(g,ink,29,19,2);
    else{
      dot(g,'#fff0da',29,18,2,2);
      dot(g,ink,30,18,1,2);
    }
    pixels(g,skin[2],[[26,21],[28,21],[29,20],[30,22]]);
    dot(g,skin[1],28,23,2);
    line(g,hair[0],[[19,22],[20,24],[22+sway,26],[21+sway,28]]);
    line(g,hair[3],[[19,22],[20,23],[21,24],[22+sway,26]]);
    line(g,ribbon[0],[[22,13],[24,12],[25,12]]);
    line(g,ribbon[2],[[22,12],[24,11]]);
  }
  function teenBack(g,sway){
    fill(g,ink,[[12+sway,26],[14,21],[13,18],[14,15],[14,13],[18,10],[17,9],[22,10],[24,8],[28,8],[30,10],[32,9],[32,11],[35,14],[35,18],[34,20],[35,25],[37+sway,28],[34+sway,28],[32+sway,27],[32+sway,30],[28,29],[25,28],[22+sway,31],[20+sway,28],[17+sway,30],[17+sway,27],[13+sway,29],[14+sway,26]]);
    fill(g,hair[1],[[14,19],[15,14],[19,11],[23,11],[25,9],[29,9],[33,12],[34,15],[34,19],[33,21],[34,25],[35+sway,27],[31+sway,26],[31+sway,29],[27,28],[25,26],[22+sway,29],[21+sway,27],[18+sway,29],[19,25],[14+sway,27],[16,23]]);
    fill(g,hair[2],[[15,18],[17,14],[21,12],[25,11],[29,10],[31,12],[33,15],[32,19],[33,23],[33+sway,26],[30+sway,25],[29,22],[27,26],[25,25],[23+sway,28],[23,24],[20,25],[17+sway,27],[18,23],[15,24],[16,21]]);
    fill(g,hair[3],[[16,18],[19,14],[23,12],[27,11],[30,12],[29,14],[25,15],[22,17],[21,21],[19,19],[17,22],[17,19]]);
    fill(g,hair[3],[[31,15],[32,16],[31,19],[32,22],[32+sway,25],[30+sway,23],[29,19]]);
    line(g,hair[4],[[18,17],[20,15],[23,14],[26,12],[28,12]]);
    line(g,hair[0],[[23,20],[22,23],[22+sway,28]]);
    line(g,hair[0],[[28,19],[27,23],[28,26]]);
    line(g,hair[3],[[25,17],[25,20],[24,23],[24+sway,25]]);
    pixels(g,hair[5],[[22,14],[26,12]]);
  }
  function teenFront(g,blink,sway){
    fill(g,ink,[[13+sway,26],[14,23],[13,21],[13,16],[15,13],[16,11],[20,10],[22,8],[24,9],[27,8],[30,9],[31,11],[33,11],[35,15],[35,20],[34,24],[36+sway,27],[33+sway,27],[31+sway,30],[28,28],[25,27],[22,27],[19+sway,30],[16+sway,29],[16+sway,26]]);
    fill(g,hair[1],[[14,19],[15,15],[18,12],[21,11],[23,9],[25,10],[27,9],[30,10],[32,12],[34,15],[34,20],[33,23],[34+sway,26],[31+sway,27],[30+sway,29],[27,26],[22,26],[19+sway,29],[17+sway,28],[18,25],[14+sway,26],[16,22]]);
    fill(g,skin[1],[[18,17],[21,14],[27,12],[30,14],[32,17],[32,21],[30,23],[28,25],[25,27],[22,26],[20,25],[18,23],[16,21],[16,19]]);
    fill(g,skin[3],[[18,17],[21,15],[27,13],[30,15],[31,18],[31,21],[29,23],[27,25],[24,26],[22,25],[20,23],[18,21]]);
    fill(g,skin[4],[[20,18],[24,15],[27,15],[29,17],[30,20],[28,23],[25,24],[23,23],[21,22]]);
    fill(g,hair[2],[[14,20],[15,16],[17,13],[21,11],[23,10],[25,10],[27,9],[29,10],[31,12],[33,14],[34,17],[33,20],[33,23],[34+sway,25],[31+sway,27],[30,25],[31,20],[31,17],[29,15],[27,14],[26,12],[24,15],[21,16],[19,19],[19,22],[17,24],[17+sway,26],[15+sway,27],[16,24]]);
    fill(g,hair[3],[[15,18],[17,14],[20,13],[23,11],[26,10],[25,12],[23,14],[20,15],[18,18],[16,20]]);
    line(g,hair[4],[[17,16],[19,15],[21,13],[24,11]]);
    pixels(g,hair[5],[[21,13],[23,12]]);
    line(g,hair[3],[[28,11],[30,13],[32,15],[32,19],[31,22],[31+sway,25]]);
    line(g,hair[0],[[16,20],[16,22],[17,23],[18+sway,26]]);
    line(g,hair[3],[[16,23],[16+sway,25],[17+sway,27]]);
    pixels(g,hair[1],[[21,17],[22,16],[26,16],[27,16]]);
    if(blink)line(g,ink,[[21,19],[22,19]]);
    else{
      dot(g,'#fff0d9',21,18,3,2);
      dot(g,ink,22,18,1,2);
    }
    if(blink)line(g,ink,[[27,19],[29,19]]);
    else{
      dot(g,'#fff0d9',27,18,3,2);
      dot(g,ink,28,18,1,2);
    }
    pixels(g,skin[2],[[20,21],[22,21],[23,22],[27,21],[29,21],[25,21]]);
    dot(g,skin[1],24,24,2);
    dot(g,skin[3],19,20);
    fill(g,ink,[[14,20],[17,21],[19,24],[19,27],[18+sway,30],[16+sway,32],[13+sway,31],[14+sway,28],[13,25]]);
    fill(g,hair[2],[[15,21],[17,22],[18,24],[18,27],[17+sway,30],[15+sway,31],[15+sway,28],[14,24]]);
    line(g,hair[3],[[15,22],[16,24],[16+sway,28],[15+sway,30]]);
    fill(g,hair[1],[[31,19],[33,20],[33,23],[34+sway,26],[34+sway,29],[32+sway,31],[30+sway,30],[31+sway,27],[30,23]]);
    line(g,hair[3],[[32,20],[32,23],[33+sway,26],[33+sway,28],[32+sway,30]]);
    line(g,ribbon[0],[[17,15],[20,13],[21,13]]);
    line(g,ribbon[2],[[17,14],[20,12]]);
    dot(g,'#fff0d4',19,13);
  }
  function paintTeen(g,face,index,idle,blink,crouch,react){
    const side=face==='right',back=face==='up';
    const travel=idle?0:stride[index],lift=idle?0:footLift[index],farLift=idle?0:footLift[(index+4)%8];
    const legSwing=side?travel:Math.round(travel*.39);
    const bob=crouch+(idle?index:Math.abs(travel)>2?1:0);
    const shoulder=side?1:0;
    const sway=idle?index:Math.round(-travel/2);
    teenLeg(g,side?26:27,-legSwing,farLift,side,true,Math.round(-legSwing/2));
    teenLeg(g,side?22:21,legSwing,lift,side,false,Math.round(legSwing/2));
    g.save();g.translate(0,bob);
    if(!back)teenPonytail(g,false,sway);
    teenArm(g,side?28:31,26,side?Math.round(travel*.6):Math.round(travel*.3),back);
    fill(g,ink,[[16,27],[19,24],[26,23],[31,25],[32,28],[30,31],[30,34],[28,36],[19,35],[17,34],[17,31]]);
    fill(g,jade[1],[[17,27],[20,25],[25,24],[30,26],[31,28],[29,31],[29,34],[27,35],[20,34],[18,32]]);
    fill(g,jade[2],[[18,27],[20,25],[25,25],[29,26],[29,29],[27,32],[23,33],[20,32]]);
    line(g,jade[3],[[20,26],[22,27],[25,26],[28,26]]);
    line(g,jade[0],[[19,32],[22,34],[28,34]]);
    line(g,jade[3],[[20,30],[21,31],[24,32]]);
    if(!back){
      line(g,jade[0],[[20,25],[23,28],[26,27],[28,25]]);
      line(g,jade[3],[[20,25],[23,27],[25,27]]);
    }else line(g,jade[3],[[26,28],[26,31],[28,32]]);
    teenArm(g,18+shoulder,26,react?3:side?Math.round(-travel*.7):Math.round(-travel*.35),!back);
    if(side)teenProfile(g,blink,sway);
    else if(back){
      teenBack(g,sway);
      teenPonytail(g,true,sway);
    }else teenFront(g,blink,sway);
    g.restore();
  }

  function braid(g,reach,lean){
    const x=16+lean;
    line(g,ink,[[18,17],[x,21],[x-2,25],[x-1+reach,30]]);
    fill(g,silver[1],[[17,16],[20,18],[x+2,23],[x+1+reach,29],[x-1+reach,31],[x-3,27],[x-1,22]]);
    line(g,silver[3],[[18,18],[x+1,21],[x-1,23],[x,26],[x-1+reach,29]]);
    pixels(g,silver[4],[[x,22],[x-2,25],[x-1+reach,27]]);
    dot(g,gold[2],x-1+reach,29,2);dot(g,jade[3],x+reach,30,1,2);
  }
  function iaraHead(g,blink,talk){
    fill(g,ink,[[13,15],[12,12],[13,8],[16,6],[17,4],[21,3],[24,5],[26,4],[29,6],[33,10],[34,15],[35,18],[32,19],[32,23],[28,26],[23,25],[19,22],[15,20]]);
    fill(g,silver[1],[[14,14],[13,11],[15,8],[18,7],[18,5],[21,4],[24,6],[27,5],[30,7],[33,11],[32,17],[29,19],[24,20],[19,21],[16,19]]);
    fill(g,silver[2],[[14,12],[16,8],[20,7],[22,5],[24,7],[28,6],[32,10],[32,13],[28,12],[24,13],[21,16],[17,17],[16,15]]);
    fill(g,silver[3],[[15,11],[18,8],[22,7],[25,7],[28,7],[31,10],[30,11],[26,9],[23,11],[20,11],[18,14],[16,15]]);
    line(g,silver[4],[[16,10],[19,8],[22,8],[25,8],[28,8]]);
    line(g,silver[0],[[14,12],[16,13],[17,16],[16,18]]);
    fill(g,skin[1],[[19,16],[22,12],[26,11],[30,12],[32,15],[32,17],[34,18],[32,20],[31,22],[28,25],[24,24],[21,22],[18,20]]);
    fill(g,skin[2],[[20,16],[24,13],[28,12],[30,13],[31,16],[31,18],[33,18],[31,20],[30,22],[27,24],[24,23],[22,21],[20,20]]);
    fill(g,skin[3],[[24,14],[27,13],[29,14],[30,16],[31,18],[30,20],[28,22],[25,22],[24,20],[22,19],[22,17]]);
    line(g,silver[4],[[20,14],[22,12],[25,10],[28,10],[30,12]]);
    line(g,silver[3],[[17,17],[19,15],[20,13]]);
    dot(g,hair[0],25,15,2);dot(g,hair[0],30,15,1);
    dot(g,ink,26,17,1,blink?1:2);dot(g,ink,31,17,1,blink?1:2);
    if(!blink)dot(g,'#ffe6c8',25,17);
    pixels(g,skin[1],[[25,19],[30,20],[28,23]]);dot(g,talk?skin[0]:skin[1],28,21,talk?2:1);
    dot(g,gold[3],20,19,2,2);dot(g,gold[1],21,21,1,2);dot(g,jade[4],21,22,1,2);
  }
  function robe(g,flutter,bob){
    fill(g,ink,[[16,31],[25,31],[32,34],[35,39],[34+flutter,40],[32,42],[23,42],[20,41],[16,42],[12,42],[12,39]]);
    fill(g,deep,[[18,33],[26,32],[29,35],[34,39],[32,40],[26,41],[23,39],[19,41],[13,41],[14,39]]);
    fill(g,'#573c3d',[[18,36],[22,37],[21,40],[19,41],[14,41],[16,39]]);
    fill(g,'#573c3d',[[25,37],[30,36],[31,39],[33,41],[25,41]]);
    line(g,gold[1],[[16,40],[19,40],[21,39]]);line(g,gold[1],[[26,40],[29,39],[31,40]]);
    fill(g,ink,[[15,23+bob],[22,21+bob],[30,23+bob],[33,27],[32,31],[34,35],[36+flutter,39],[33+flutter,40],[27,38],[22,39],[18,40],[12-flutter,38],[13,34],[15,29]]);
    fill(g,cloth[1],[[15,25],[22,22+bob],[30,24+bob],[32,27],[31,31],[33,34],[35+flutter,38],[32+flutter,39],[26,37],[22,39],[17,38],[13-flutter,37],[14,34]]);
    fill(g,cloth[2],[[16,26],[22,24],[22,29],[20,33],[19,37],[15-flutter,37],[16,33]]);
    fill(g,cloth[2],[[26,25],[30,26],[30,31],[33,35],[33+flutter,38],[29,37],[27,34]]);
    fill(g,cloth[3],[[17,26],[20,25],[20,29],[18,32],[17,36],[15-flutter,37],[17,32]]);
    line(g,cloth[0],[[20,33],[20,37],[22,38],[24,35],[25,32]]);
    line(g,cloth[3],[[29,32],[30,35],[33+flutter,38]]);
    line(g,gold[1],[[14-flutter,37],[18,39],[23,38],[26,37],[32,39],[35+flutter,38]]);
    pixels(g,gold[2],[[16-flutter,36],[18,38],[22,37],[25,36],[29,37],[32+flutter,38]]);
    pixels(g,cloth[4],[[15,35],[17,33],[19,30],[30,34],[31,35],[32+flutter,37]]);
    fill(g,jade[0],[[21,27],[26,27],[27,31],[25,37],[23,38],[21,35],[22,31]]);
    fill(g,jade[1],[[23,28],[26,28],[25,34],[23,37],[22,34]]);
    line(g,jade[3],[[24,30],[23,35],[23,36]]);
    line(g,gold[0],[[16,31],[20,32],[26,31],[30,31]]);
    line(g,gold[2],[[17,31],[20,31],[25,30],[29,30]]);
    dot(g,gold[3],25,30,2);dot(g,jade[2],26,30);
  }
  function iaraSleeve(g,front,tuck){
    const curve=front?35:14, wrist=front?curve+tuck:curve-1, y=front?31-tuck:31;
    const start=front?30:16;
    fill(g,ink,[[start-2,25],[start+2,24],[curve+2,28-Math.floor(tuck/2)],[wrist+2,y],[wrist+1,y+3],[wrist-2,y+3],[curve-2,30],[start-3,29]]);
    fill(g,cloth[2],[[start-1,25],[start+1,25],[curve+1,28-Math.floor(tuck/2)],[wrist+1,y],[wrist-1,y+2],[curve-1,29],[start-2,28]]);
    line(g,cloth[3],[[start-1,26],[curve,28-Math.floor(tuck/2)],[wrist,y]]);
    line(g,gold[2],[[wrist-1,y],[wrist+1,y]]);
    dot(g,skin[2],wrist,y+1,2);dot(g,skin[3],wrist+1,y+1);
    return [wrist,y+1];
  }
  function mantle(g,y){
    fill(g,ink,[[17,y+4],[22,y],[33,y-1],[40,y+2],[43,y+7],[40,y+10],[30,y+11],[18,y+9],[15,y+7]]);
    fill(g,jade[0],[[16,y+6],[21,y+2],[31,y],[39,y+3],[42,y+7],[39,y+9],[30,y+10],[18,y+8]]);
    fill(g,jade[1],[[18,y+5],[22,y+2],[32,y+1],[39,y+3],[39,y+5],[33,y+7],[24,y+7]]);
    line(g,jade[3],[[20,y+4],[25,y+2],[30,y+2],[34,y+3],[37,y+3]]);
    line(g,gold[0],[[17,y+7],[23,y+8],[30,y+8],[40,y+6]]);
    line(g,gold[2],[[18,y+6],[24,y+7],[32,y+7],[40,y+5]]);
    pixels(g,gold[3],[[20,y+6],[23,y+7],[28,y+7],[33,y+6],[37,y+5],[40,y+5]]);
    fill(g,gold[1],[[28,y+3],[30,y+1],[33,y+3],[30,y+5]]);
    pixels(g,gold[3],[[29,y+3],[30,y+2],[30,y+3]]);
  }
  function paintIara(g,pose,bob,flutter,blink,gesture,mouth){
    const gift=pose==='gift',lift=gift?gesture:pose==='idle'?0:gesture;
    robe(g,flutter,bob);
    iaraSleeve(g,false,0);
    fill(g,'#8a674f',[[16,24+bob],[22,21+bob],[27,22+bob],[31,24+bob],[28,28+bob],[23,29+bob],[18,28+bob]]);
    fill(g,'#bd9470',[[17,24+bob],[21,22+bob],[24,24+bob],[28,23+bob],[30,24+bob],[26,27+bob],[21,27+bob]]);
    line(g,'#e7c898',[[17,24+bob],[21,23+bob],[23,25+bob],[27,24+bob],[29,24+bob]]);
    line(g,'#a3785f',[[18,26+bob],[22,27+bob],[26,27+bob],[28,25+bob]]);
    dot(g,gold[0],24,26+bob,3,2);dot(g,gold[3],24,26+bob);dot(g,jade[4],25,26+bob);
    const [x,y]=iaraSleeve(g,true,lift);
    if(gift){
      mantle(g,28-lift);
      pixels(g,skin[3],[[18,35-lift],[19,34-lift],[39,34-lift],[40,33-lift]]);
    }else{
      const tip=y-9;
      line(g,ink,[[x+1,tip],[x+1,y+6]]);
      line(g,gold[1],[[x+1,tip+2],[x,y+4]]);
      fill(g,jade[1],[[x+1,tip-3],[x+4,tip],[x+1,tip+3],[x-1,tip]]);
      line(g,jade[3],[[x,tip],[x+1,tip-2],[x+2,tip]]);
      pixels(g,glow,[[x+1,tip-1],[x+1,tip]]);
      pixels(g,skin[3],[[x,y],[x+1,y]]);
    }
    g.save();g.translate(0,bob);
    braid(g,flutter,0);iaraHead(g,blink,mouth);
    g.restore();
  }

  function teen(g,x,y,face,time,walk,pose,reduced){
    const mirror=face==='left',direction=mirror?'right':face;
    const moving=walk!==null, blink=!reduced&&!moving&&(time+1.16)%4.1>3.92;
    const index=moving?Math.floor(walk/7.6)%8:reduced?0:breath(time);
    const crouch=pose==='land'?3:0,react=pose==='gift'&&!moving&&!reduced&&Math.sin(time*3.4)>0;
    const key=['aurora',direction,index,moving,blink,crouch,react].join('/');
    const sprite=frame(key,ctx=>paintTeen(ctx,direction,index,!moving,blink,crouch,react));
    g.save();g.translate(x,y);if(mirror)g.scale(-1,1);g.drawImage(sprite,-24,-heel);g.restore();
  }
  function iaraFrame(time,pose,reduced){
    const blink=!reduced&&(time+2.1)%4.3>4.12;
    const flutter=reduced?0:Math.round(Math.sin(time*2.9));
    const bob=reduced?0:breath(time);
    const mouth=!reduced&&pose!=='idle'&&Math.floor(time*6)%4>1;
    const gesture=pose==='gift'?3+(reduced?0:breath(time*1.24)):
      pose==='idle'?0:pose==='guide'?5+(reduced?0:breath(time)):reduced?2:Math.round((1-Math.cos(time*3.7))*1.8);
    const key=['iara',pose,bob,flutter,blink,gesture,mouth].join('/');
    return frame(key,g=>paintIara(g,pose,bob,flutter,blink,gesture,mouth));
  }
  function spellThread(g,x,y,t,scale,pose,reduced){
    const gift=pose==='gift';
    const dash=reduced?0:Math.floor(t*12);
    const count=gift?24:16;
    g.save();
    for(let i=0;i<count;i++){
      const k=(dash+i)%count/count, a=k*2*Math.PI;
      const xx=x+scale*(Math.sin(a)*(gift?13:9)+Math.cos(a*2)*2);
      const yy=y+scale*((gift?5:8)*Math.cos(a)-Math.sin(a*2)*2);
      g.globalAlpha=(.24+.64*k)*(reduced?.64:1);
      dot(g,i%5===0?'#fff1b2':jade[i%3+2],xx,yy,i%4===0?2:1);
    }
    g.restore();
  }
  function mentor(g,x,y,time,pose,flip,reduced){
    g.fillStyle='#0915259e';g.beginPath();g.ellipse(x,y,12,4,0,0,Math.PI*2);g.fill();
    g.save();g.translate(x,y);if(flip)g.scale(-1,1);
    const gift=pose==='gift', u=gift?5:12, v=gift?-11:-22;
    root.AuroraLumen.glow(g,u,v,14,gift?'#ffe0a1':glow,.19);
    g.drawImage(iaraFrame(time,pose,reduced),-24,-heel);
    if(gift||pose==='idle')spellThread(g,u,v,time,1,pose,reduced);
    g.restore();
  }
  function portrait(canvas,time,pose,reduced){
    const g=canvas.getContext('2d'), w=canvas.width,h=canvas.height, gift=pose==='gift';
    g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);
    g.fillStyle='#213042';g.fillRect(0,0,w,h);
    fill(g,'#2b4850',[[2,h],[2,23],[12,11],[22,4],[w-17,4],[w-8,22],[w-8,h]]);
    fill(g,'#37595a',[[9,h],[9,20],[19,10],[w-22,8],[w-15,19],[w-15,h]]);
    line(g,'#507773',[[7,h-10],[7,24],[10,16],[17,10],[23,8],[w-21,8],[w-13,16],[w-10,25],[w-10,h-9]]);
    for(let i=0;i<22;i++){
      const px=3+(i*27)%(w-6),py=4+(i*19)%(h-8);
      dot(g,i%4===0?'#6a8c75':'#486d66',px,py);
    }
    const src=iaraFrame(time,pose,reduced);
    g.drawImage(src,8,gift?3:1,36,gift?42:34,-2,gift?0:1,w+4,gift?h+3:h+12);
    if(gift)spellThread(g,w*.69,h*.78,time,1.2,pose,reduced);
    else{
      const k=reduced?0:Math.floor(time*6)%8;
      pixels(g,'#93bd9e',[[8+k,20-k],[w-11-k,23+k],[6,39-k]]);
    }
  }
  root.KalandraArrivalArt={teen,mentor,portrait};
})(window);

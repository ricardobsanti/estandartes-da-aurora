/* Arquivo das Marés. Everything in stone() and masonry() is baked once per room. */
(function(root){
  'use strict';
  const {baked,dot,line,glow,glint,loop,seal,ivy,garden,banner,ember,urn,brazier,pool,ink,gold,light}=root.AuroraLumen;
  const M=root.AuroraRoomModel,{B}=M;
  function at(o,x,y,z=0){const p=M.project(x,y,z);return [Math.round(o.x+p.x),Math.round(o.y+p.y)];}
  const windows=[[232,72,1],[40,186,-1],[370,72,1],[40,120,-1]];
  function glass(g,x,y,side){
    // The lead joins follow the sloping stone sill. Each pane gets its own highlights.
    for(let i=-12;i<=12;i++){
      const v=y+Math.round(i*side*.5),top=45-Math.round(Math.abs(i)*1.3);
      dot(g,x+i,v-top-3,ink,1,top+5);
      dot(g,x+i,v-top-2,'#be9662',1,top+2);
      dot(g,x+i,v-top,'#112337',1,top);
      if(Math.abs(i)>10)continue;
      for(let j=2;j<top-1;j++){
        const seam=(j+i+60)%12===0||(j-i+60)%12===0;
        const c=seam?'#25627a':j>32?'#8debe3':j>19?['#44cbd5','#43abc8','#7ddedc'][Math.floor((j+i+12)/12)%3]:j>9?'#347ba1':'#265577';
        dot(g,x+i,v-j,c);
      }
      if(Math.abs(i)===4)dot(g,x+i,v-top+2,'#172d43',1,top-3);
      if(i%6===0)dot(g,x+i,v-1,light);
    }
    for(const z of [13,28])line(g,x-11,y-z-side*5,x+11,y-z+side*5,'#142e48');
    for(let i=-4;i<=4;i++){dot(g,x+i,y-23+Math.abs(i)*2,ink,1,17-Math.abs(i)*4);if(Math.abs(i)<4)dot(g,x+i,y-21+Math.abs(i)*2,light,1,13-Math.abs(i)*4);}
    glint(g,x,y-15,'#ffffcf');glow(g,x,y-23,33,'#41cadd',.36);
  }
  function stone(g,o){
    const rand=root.AuroraDungeon.rng(5293);
    for(let y=84;y<312;y+=24)for(let x=52;x<472;x+=24){
      const [u,v]=at(o,x,y);
      const shade=rand(),tint=shade<.38?'#1d3449':shade<.7?'#324e59':'#78918a';
      g.globalAlpha=.12+rand()*.18;
      for(let j=-7;j<8;j++){const w=15-Math.abs(j)*2;dot(g,u-w,v+j,tint,w*2);}
      g.globalAlpha=.46;
      for(const d of [-1,1]){
        const n=Math.floor(rand()*9);
        line(g,u+d*n,v+8-n/2,u+15*d,v+1,'#1b3141');
        if(rand()>.3)line(g,u+d*n,v+7-n/2,u+(n+5)*d,v+4.5-n/2,'#99a58b');
      }
      for(let n=0;n<6;n++)dot(g,u-8+rand()*16,v-3+rand()*6,n%2?'#243944':'#8b9b8e',n%3+1);
      g.globalAlpha=1;
    }
    for(const [x,y,r]of [[74,130,77],[398,90,75],[55,242,61],[439,280,50]]){
      const [u,v]=at(o,x,y);const f=g.createRadialGradient(u,v,0,u,v,r);f.addColorStop(0,'#101f30ae');f.addColorStop(1,'#12283900');g.fillStyle=f;g.fillRect(u-r,v-r,2*r,2*r);
    }
    seal(g,...at(o,263,188),52,.5,'#80bfb0','#b8a379');
    for(const [x,y,rx,ry]of [[114,264,11,4],[145,288,9,3],[77,293,7,3]])pool(g,...at(o,x,y),rx,ry,x);
  }
  function rug(g,o){
    const A=root.AuroraRoomArt;
    for(const [w,d,c]of [[34,24,'#302435'],[33,23,'#91404a'],[30,20,'#deb36c'],[29,19,'#672840'],[25,16,'#86364b']]){
      A.polygon(g,o,[[118-w,139-d,4],[118+w,139-d,4],[118+w,139+d,4],[118-w,139+d,4]],c);
    }
    for(let i=0;i<18;i++)A.line(g,o,[[86+i*3.7,162,4],[86+i*3.7,165+i%3,4]],i%2?gold:'#a67548');
  }
  function masonry(g,o){
    const rand=root.AuroraDungeon.rng(449);
    for(const [x,y,s]of windows){
      glass(g,...at(o,x,y,17),s);
      const [u,v]=at(o,x,y,17);
      for(const j of [1,2,3])line(g,u-14,v-7*s+j,u+14,v+7*s+j,['','#102433','#89ada9','#445766'][j]);
    }
    for(const [x,y,s,t]of [[136,72,.5,0],[286,72,.5,1],[438,72,.5,0],[40,253,-.5,1]])banner(g,...at(o,x,y,59),s,39,t);
    // Library shelves with recessed spines, page blocks, brass shelf ends and scattered folios.
    const [cx,cy]=at(o,93,72,8);
    for(let i=-22;i<=22;i++){
      const y=cy+Math.round(i/2),x=cx+i;
      dot(g,x,y-41,'#191e2b',1,43);
      for(const z of [0,13,26,39]){
        dot(g,x,y-z-2,'#734331',1,3);dot(g,x,y-z-2,'#ce8954');
        if(z===39)continue;
        const k=Math.floor((i+22)/3),h=6+(k*7+z)%5;
        if((k+z)%8===3)continue;
        dot(g,x,y-z-3-h,['#9b4141','#2a7678','#91673e','#594465','#467e79'][(k+z)%5],1,h);
        if(i%3===0)dot(g,x,y-z-3-h,'#242733',1,h);
        else dot(g,x,y-z-h,'#cda46b');
      }
      if(Math.abs(i)>20)dot(g,x,y-41,'#98613e',1,42);
    }
    for(const [x,y,z]of [[49,75,66],[165,74,72],[202,72,62],[325,74,71],[397,72,63],[467,74,74],[40,153,60],[40,216,71],[40,282,32],[40,96,62]]){
      const [u,v]=at(o,x,y,z);
      for(let n=0;n<10;n++){const i=Math.floor(rand()*23)-11;ivy(g,u+i,v+Math.round(i*(x===40?-.5:.5)),5+Math.floor(rand()**2*34),n,true);}
    }
    for(const [x,y,size]of [[50,85,1.6],[54,149,1],[56,231,1.3],[54,285,1],[150,82,1.1],[200,81,.8],[294,83,1.5],[432,87,1.5],[448,145,1.1],[458,245,.9],[168,296,.65],[385,298,.8]])garden(g,...at(o,x,y),x+y,size);
    for(let n=0;n<22;n++){
      const x=n<15?55+n*28:470,y=n<15?313:90+(n-15)*32;
      const [u,v]=at(o,x,y,-3);
      if(n%3!==1)for(let j=0;j<4;j++)ivy(g,u+j*2,v+1,5+Math.floor(rand()*13),j,true);
    }
  }
  // A second arcade far below the playable floor, with moonlit openings in the haze.
  const distanceCache=new Map();
  function distance(g,view){
    const key=view.w+'x'+view.h;
    if(!distanceCache.has(key)){
      distanceCache.clear();
      const c=document.createElement('canvas');c.width=view.w;c.height=view.h;
      const b=c.getContext('2d'),rand=root.AuroraDungeon.rng(83);
      const cx=view.w/2,cy=view.h/2;
      b.fillStyle='#060e1e';b.fillRect(0,0,c.width,c.height);
      glow(b,cx,cy,Math.max(360,cx+30),'#1a5164',.84,.58);
      for(const side of [-1,1]){
        b.save();b.translate(Math.round(cx),Math.round(cy));b.scale(side,1);
        for(let row=0;row<2;row++){
          const spacing=row?81:56,height=row?22:-35;
          for(let i=0;i<6;i++){
            const u=146+i*spacing,v=height-i*spacing*.36;
            const face=row?'#0b1c2b':'#102737',edge=row?'#183544':'#214254';
            const w=row?14:9;
            dot(b,u-w,v-6,face,w*2,c.height);
            dot(b,u-w,v-5,edge,2,c.height);
            dot(b,u-w-3,v-7,face,w*2+6,8);dot(b,u-w-3,v-7,edge,w*2+6);
            dot(b,u-w+3,v-16,face,w*2-6,10);
            for(let j=0;j<spacing;j++){
              const k=j/spacing,y=v-j*.36,n=7+Math.floor(34*(1-Math.sqrt(1-(k*2-1)**2)));
              dot(b,u+j,y,face,1,n);dot(b,u+j,y,edge);
              if(j%6!==0)dot(b,u+j,y+n-3,edge);
            }
            if(rand()<.58){
              dot(b,u-1,v+13,'#857357',2,4);glow(b,u,v+15,11,'#d18e48',.24);
            }
            for(let j=0;j<5;j++)dot(b,u-w+j*2,v+24,face,1,Math.round(15+rand()*35));
          }
        }
        b.restore();
      }
      const fog=b.createLinearGradient(0,0,0,c.height);
      fog.addColorStop(0,'#060e1eff');fog.addColorStop(.28,'#07102391');fog.addColorStop(.55,'#0d223448');fog.addColorStop(.78,'#071421ae');fog.addColorStop(1,'#050915ff');
      b.fillStyle=fog;b.fillRect(0,0,c.width,c.height);
      distanceCache.set(key,c);
    }
    g.drawImage(distanceCache.get(key),0,0);
  }

  function backdrop(g,view,o,time){
    const x=view.w/2,y=view.h/2;
    distance(g,view);
    for(let i=0;i<5;i++)glow(g,x+(i-2)*86+Math.sin(time*.12+i)*9,y+75+Math.cos(i)*46,122,'#195064',.18,.54);
    for(let i=0;i<65;i++){
      const u=((i*167.7)%view.w),v=(i*45.67+view.h-(time*(1+i%3))%view.h)%view.h;
      g.globalAlpha=.1+.28*Math.sin(i+time*.6)**2;dot(g,u,v,i%5?'#72c9cc':light);
    }
    g.globalAlpha=1;
  }
  function beams(g,o,t){
    g.save();g.globalCompositeOperation='screen';
    for(const [x,y,s]of windows){
      const [u,v]=at(o,x,y,44),d=-s*44;
      const f=g.createLinearGradient(u,v,u+d,v+93);
      f.addColorStop(0,'#6ce4fc65');f.addColorStop(.6,'#5cb8e52e');f.addColorStop(1,'#90eaf300');
      for(const [i,w]of [[-9,5],[-1,10]]){
        g.fillStyle=f;g.beginPath();g.moveTo(u+i,v);g.lineTo(u+i+w,v);g.lineTo(u+d+i*1.6+w*1.9,v+95);g.lineTo(u+d+i*1.6,v+95);g.fill();
      }
      for(let i=0;i<9;i++){
        const k=(t*.05+i*.37+x)%1;g.globalAlpha=.53*Math.sin(k*Math.PI);
        dot(g,u+d*k+Math.sin(i*43+t*.6)*10,v+k*82,'#c8fffe');
      }
      g.globalAlpha=1;
    }
    g.restore();
  }
  function fountain(g,o,p,t){
    const [x,y]=at(o,p.x,p.y);
    const rim=(z,r,c)=>{for(let j=-r/2;j<=r/2;j++){const w=Math.min(r,Math.floor(r*1.4-Math.abs(j)*1.7));dot(g,x-w,y-z+j,c,2*w+1);}};
    // Partes de pedra são pintadas uma vez (AuroraLumen.baked); água, moedas e brilho seguem animados.
    baked(g,'fonte-base',x,y,48,(q,X,Y)=>{const g=q,x=X,y=Y,rim=(z,r,c)=>{for(let j=-r/2;j<=r/2;j++){const w=Math.min(r,Math.floor(r*1.4-Math.abs(j)*1.7));dot(g,x-w,y-z+j,c,2*w+1);}};
    // Degrau de pedra gasta e base larga da fonte dos desejos.
    for(const [z,r,c] of [[2,28,ink],[3,27,'#2c3c4b'],[4,27,'#556a72'],[7,25,ink],[9,24,'#34455b'],[12,26,ink],[14,26,'#6e858c'],[16,25,'#93aea8'],[16,21,'#10283d'],[16,19,'#1f5f76'],[16,14,'#184a60']])rim(z,r,c);
    // Entalhes verticais na bacia antiga.
    for(const i of [-20,-14,-7,0,7,14,20])dot(g,x+i,y-6-Math.round(Math.abs(i)*.18),'#192b40',1,6);
    // Musgo e desgaste agarrados na borda da bacia.
    for(const [mx,my] of [[-19,-10],[-12,-14],[15,-12],[21,-8],[-6,-5]])dot(g,x+mx,y+my,'#467360',3,2);
    });
    // Moedas antigas brilhando no fundo da água!
    for(let i=0;i<7;i++){
      const cx=x-14+(i*5)%28, cy=y-15+((i*7)%5);
      const shine=Math.sin(t*3.2+i*1.9)>.55;
      dot(g,cx,cy,shine?'#fff3b8':i%3===0?'#b8d4d8':'#d9ad4e',shine?2:1,1);
    }
    // Pedestal esculpido e segunda bacia superior.
    baked(g,'fonte-pedestal',x,y,48,(q,X,Y)=>{const rim2=(z,r,c)=>{for(let j=-r/2;j<=r/2;j++){const w=Math.min(r,Math.floor(r*1.4-Math.abs(j)*1.7));dot(q,X-w,Y-z+j,c,2*w+1);}};
    for(const [z,r,c]of [[19,6,'#334354'],[22,7,'#709091'],[26,5,'#3f5a6d'],[29,12,ink],[31,13,'#9aa795'],[32,12,'#bac4ae'],[32,9,'#184d62'],[32,7,'#2c8c9c']])rim2(z,r,c);});
    // Cinco jorros de água caindo em arco com ondulações na bacia principal.
    for(let i=-2;i<=2;i++){
      const u=x+i*6.5, top=i===0?34:31, h=top-15;
      dot(g,u,y-top,'#4eb5cc',2,h);
      dot(g,u,y-top+(t*18+i*4+16)%Math.max(4,h-2),'#d4fff6',1,3);
      loop(g,u,y-15,2+(t*3.2+i+5)%3.6,.42,'#8ee0de',.34,3.2);
    }
    // Crista / chafariz brilhante no topo.
    baked(g,'fonte-crista',x,y,48,(q,X,Y)=>{dot(q,X-2,Y-41,'#7df5f0',4,9);dot(q,X-1,Y-42,'#d6fff9',2,6);glint(q,X,Y-43,'#d0fff6');});
    glow(g,x,y-24,30,'#52e2eb',.34);
  }
  function trim(g,o,p,t){
    const [x,y]=at(o,p.x,p.y,M.elevation(p.x,p.y));
    if(p.kind==='column'){
      baked(g,'friso-coluna',x,y,64,(q,X,Y)=>{
        for(const [z,c]of [[48,ink],[49,'#b79859'],[50,'#745535'],[53,'#e7be76'],[15,'#8b7548']]){
          for(const d of [-1,1])line(q,X,Y-z,X+d*9,Y-z-4,c);
        }
        for(let i=-3;i<=3;i++)dot(q,X+i,Y-39+Math.abs(i)*2,ink,1,13-Math.abs(i)*4);
        for(let i=-2;i<=2;i++)dot(q,X+i,Y-37+Math.abs(i)*2,'#50bfb3',1,9-Math.abs(i)*4);
        dot(q,X,Y-35,'#d7ffee',1,4);
      });glow(g,x,y-33,10,'#3ed3d4',.28);
      for(let i=0;i<5;i++)ivy(g,x-11+i*2,y-62+i,7+(i*13+p.x)%21,i,true);
    }
    if(p.kind==='pedestal'){
      const [u,v]=at(o,p.x+12,p.y-6,34);
      dot(g,u,v-3,'#ffad39',2,4);dot(g,u,v-1,'#fff6ae');glow(g,u,v,14,'#ffad47',.48);
      if(Math.sin(t*2)>.72)glint(g,x-4,y-34,light);
    }
    if(p.kind==='sarc'){
      for(let i=-15;i<=15;i+=10){
        const [u,v]=at(o,p.x+i,p.y+11,15);
        dot(g,u-2,v,'#1e3546',5,10);dot(g,u-1,v-1,'#1e3546',3,11);dot(g,u,v+1,'#879990',1,6);
      }
      for(const z of [4,16])line(g,...at(o,p.x-21,p.y+11,z),...at(o,p.x+21,p.y+11,z),'#c69e62');
      const [u,v]=at(o,p.x,p.y,22);glint(g,u,v,'#acfaec');
    }
  }
  root.AuroraTides={stone,rug,masonry,backdrop,beams,fountain,trim};
})(window);

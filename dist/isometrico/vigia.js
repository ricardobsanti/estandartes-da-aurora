/* Vigia do Selo — armadura articulada, ídolo cindido e coração do selo. */
(function (root) {
  'use strict';
  const A=root.AuroraCreatures,L=root.AuroraLumen,M=root.AuroraRoomModel;
  const {frame,panel,path,dots}=A.pixels;
  const X=51,Y=87,tau=Math.PI*2;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const seals=[
    {name:'Guarda do Selo', light:'#88f2df', white:'#e4fff1', shadow:'#26736f', metal:'#bb9765',
      rock:['#182b3d','#2a4b5b','#47777a','#86ae9d'], trim:'#ffe0a0'},
    {name:'Convocação dos Ecos', light:'#daa9ff', white:'#fff1ff', shadow:'#795db5', metal:'#b388a3',
      rock:['#252440','#3f3d63','#64597f','#aa90b1'], trim:'#ffe1c1'},
    {name:'Fúria do Selo', light:'#ff8b7e', white:'#fff1c8', shadow:'#b64875', metal:'#d38059',
      rock:['#291f39','#48334c','#775062','#af7e80'], trim:'#ffbf82'},
  ];

  function diamond(c,x,y,r,h,base,glint){
    panel(c,[[x,y-h],[x+r,y],[x,y+h],[x-r,y]],base);
    path(c,[[x-r,y],[x,y-h],[x+r,y]],glint);
  }
  function plating(c,p,x,y,side,w,h){
    const points=pts=>pts.map(([a,b])=>[x+side*a,y+b]);
    const poly=(pts,color,edge)=>panel(c,points(pts),color,edge);
    poly([[0,-7],[w-5,-8],[w,-3],[w-1,h-4],[w-7,h],[3,h-2],[-2,h-8]],p.rock[1],p.rock[0]);
    poly([[1,-6],[w-6,-7],[w-1,-3],[w-4,1],[5,1]],p.rock[2]);
    poly([[w-4,1],[w-1,-3],[w-1,h-4],[w-7,h],[w-9,h-4]],p.rock[0]);
    path(c,points([[2,-6],[w-6,-7],[w-2,-4]]),p.trim);
    path(c,points([[3,3],[w-7,3],[w-5,6]]),p.metal);
    dots(c,points([[3,6],[w-10,-4],[w-8,h-6]]),p.trim);
  }
  function splinter(c,p,x,y,side,length=11){
    panel(c,[[x-3,y],[x+side*1,y-3],[x+side*5,y],[x+side*3,y+length],
      [x-side,y+length+3],[x-3,y+5]],p.rock[1],p.rock[0]);
    path(c,[[x-side,y],[x+side,y-2],[x+side*4,y]],p.trim);
    path(c,[[x+side*4,y+2],[x+side,y+length-1]],p.shadow);
    c.set(x+side*2,y+4,p.light);
  }
  function paint(c,n,pose){
    const p=seals[n-1], rest=pose==='idle'||pose==='breathe';
    const raised=pose==='cast'||pose==='rise', impact=pose==='slam'||pose==='echoSlam';
    const drift=pose==='breathe'?1:0;
    const lift=(n===1?0:n===2?3:5)+drift+(raised?2:0)-(impact?6:0);
    const y=49-lift, arms=(n===1?23:n===2?30:34)+(raised?3:0);
    const P=(pts,color,edge)=>panel(c,pts.map(([a,b])=>[X+a,y+b]),color,edge);
    const line=(pts,color)=>path(c,pts.map(([a,b])=>[X+a,y+b]),color);
    // O eixo de bronze abaixo do núcleo mantém a leitura de um guardião suspenso.
    if(n===1){
      P([[-17,13],[-8,11],[0,13],[8,11],[17,13],[14,24],[8,32],[0,35],[-8,32],[-14,23]],p.rock[0]);
      P([[-14,15],[-6,16],[0,19],[7,16],[14,15],[11,23],[5,30],[0,32],[-6,27],[-11,22]],p.rock[1]);
      line([[-13,17],[-8,23],[-3,26],[0,30],[6,25],[10,21]],p.metal);
      line([[-11,19],[-7,23],[-4,24]],p.rock[3]);
    }else{
      const gap=n===3?9:4;
      for(const side of [-1,1]){
        splinter(c,p,X+(6+gap)*side,y+18+side,side,n===3?13:18);
        splinter(c,p,X+(15+gap)*side,y+24-side,-side,n===3?6:9);
      }
      P([[-6,17],[0,20],[6,17],[5,24],[0,31],[-4,24]],p.shadow,p.rock[0]);
      line([[-3,19],[0,25],[2,21]],p.light);
    }

    // Ombreiras e manoplas se abrem conforme as vedações cedem.
    for(const side of [-1,1]){
      const oscillation=n===3&&pose==='breathe'?side*3:0;
      const shoulderY=y-5+(side===1?2:0)-(raised?5:0)+oscillation;
      if(n===1){
        plating(c,p,X+side*17,shoulderY,side,15,14);
        line([[side*16,-6],[side*23,0],[side*26,10]],p.rock[0]);
        plating(c,p,X+side*arms,y+(raised?1:impact?24:13),side,10,10);
      }else if(n===2){
        plating(c,p,X+side*21,shoulderY-3,side,17,11);
        splinter(c,p,X+side*27,shoulderY-17,side,7);
        plating(c,p,X+side*arms,y+(raised?-5:impact?26:10),side,12,10);
        splinter(c,p,X+side*37,y+(raised?4:18),side,9);
      }else{
        P([[side*18,-3],[side*23,-13],[side*36,-18],[side*33,-9],[side*41,-4],
          [side*38,4],[side*32,9],[side*29,2],[side*23,5]],p.rock[1],p.rock[0]);
        line([[side*22,-4],[side*26,-11],[side*36,-18]],p.trim);
        line([[side*32,-11],[side*30,-5],[side*32,-1],[side*37,2]],p.light);
        const handY=pose==='echoSlam'?(side===1?31:15):raised?-2:impact?30:13+oscillation;
        plating(c,p,X+side*arms,y+handY,side,12,11);
        splinter(c,p,X+side*40,shoulderY-9,side,8);
      }
    }

    // Peito, costelas em relevo e a face iluminada do elmo.
    P([[-19,-9],[-12,-16],[0,-14],[12,-16],[19,-8],[18,9],[12,17],[0,21],[-12,17],[-18,9]],
      p.rock[1],p.rock[0]);
    P([[-17,-8],[-10,-13],[0,-11],[11,-13],[17,-7],[11,-4],[0,-3],[-11,-4]],p.rock[2]);
    P([[8,-1],[16,-6],[16,8],[10,15],[4,17],[8,10]],p.rock[0]);
    for(const side of [-1,1]){
      line([[side*15,-5],[side*13,2],[side*9,6],[side*11,12],[side*7,15]],p.metal);
      line([[side*13,-10],[side*10,-7],[side*7,-6]],p.trim);
    }
    if(n>1){
      line([[-14,-3],[-12,2],[-14,5],[-10,8],[-8,13]],p.light);
      line([[11,-1],[15,1],[12,8],[13,10]],n===3?p.light:p.shadow);
    }
    const heart=raised?8:n===1?5:n===2?7:9;
    diamond(c,X,y+5,heart+4,heart+3,p.rock[0],p.metal);
    diamond(c,X,y+5,heart,heart+1,p.shadow,p.light);
    diamond(c,X-1,y+4,Math.max(2,heart-3),Math.max(3,heart-2),p.light,p.white);
    c.set(X-1,y+4,p.white);

    const crown=n===1?[[-12,-23],[-12,-31],[-8,-28],[-5,-26],[0,-34],[5,-26],[9,-28],[12,-32],[12,-22]]
      :n===2?[[-13,-22],[-17,-34],[-13,-32],[-7,-26],[-5,-31],[1,-36],[5,-29],[8,-26],[14,-34],[17,-33],[13,-22]]
      :[[-13,-21],[-19,-35],[-11,-29],[-8,-23],[-3,-35],[0,-29],[4,-38],[8,-25],[13,-28],[19,-35],[14,-21]];
    P([...crown,[7,-18],[-7,-18]],p.metal,p.rock[0]);
    line(crown.slice(0,Math.ceil(crown.length/2)),p.trim);
    line([[-11,-23],[-6,-22],[0,-24],[6,-22],[11,-23]],p.trim);
    P([[-12,-19],[-9,-23],[0,-24],[9,-23],[12,-19],[11,-12],[7,-7],[1,-4],[-6,-7],[-10,-12]],
      p.rock[2],p.rock[0]);
    P([[-10,-18],[-6,-19],[0,-17],[6,-19],[10,-18],[7,-12],[3,-10],[-3,-10],[-7,-12]],p.rock[0]);
    line([[-8,-17],[-5,-15],[-2,-15]],p.light);
    line([[2,-15],[5,-15],[8,-17]],p.light);
    dots(c,[[X-4,y-15],[X+4,y-15]],p.white);
    line([[-6,-10],[-3,-8],[-1,-9],[1,-7]],p.rock[3]);
    line([[0,-21],[0,-18],[0,-16]],p.trim);
    if(n===3){
      line([[-7,-22],[-6,-18],[-9,-13],[-6,-11]],p.light);
      line([[7,-9],[7,-6],[5,-4]],p.shadow);
    }
    if(!rest){
      for(const side of [-1,1]){
        const x=X+side*(arms+1);
        const fy=y+(pose==='echoSlam'&&side===-1?18:raised?-7:impact?34:16);
        diamond(c,x,fy,2,4,p.light,p.white);
      }
    }
  }

  let plates;
  function build(){
    if(!plates)plates=seals.map((_,idx)=>Object.fromEntries(
      ['idle','breathe','cast','slam','rise',...(idx===2?['echoSlam']:[])].map(
        pose=>[pose,frame(104,98,c=>paint(c,idx+1,pose))]
      )
    ));
    return plates;
  }
  function palette(phase){ return seals[(phase||1)-1]||seals[0]; }
  function draw(g,e,q,w,reduced){
    const st=w.bossState||{}, p=palette(st.phase), time=w.time;
    const phase=seals.indexOf(p)+1;
    const sinceWave=time-(st.waveAt??-10), sinceShift=time-(st.phaseAt??-10);
    const death=e.dying<0?0:clamp(e.dying/root.AuroraTuning.death.pale);
    const shifting=phase>1&&sinceShift<.64&&!death;
    const second=phase===3&&sinceWave>=.27&&sinceWave<.41;
    const striking=(sinceWave<.19||second)&&!death;
    const casting=!!st.cast||e.state==='telegraph';
    const aim=e.aim?M.worldToScreen({x:e.aim.x-e.x,y:e.aim.y-e.y+22}):{x:1,y:0};
    const sprites=build()[phase-1];
    const pose=death?sprites.idle:striking?(second?sprites.echoSlam:sprites.slam):shifting?sprites.rise:casting?sprites.cast:
      !reduced&&Math.floor(time*(phase+1))%2?sprites.breathe:sprites.idle;
    const bob=reduced||striking?0:Math.round(Math.sin(time*(phase===3?7:3))*(phase+1)*.65);
    const x=q.x,y=q.y+bob+Math.round(death*10);
    g.save();
    g.globalAlpha*=1-death;
    g.fillStyle='#0b1623a6';g.beginPath();g.ellipse(q.x,q.y,25,7,0,0,tau);g.fill();
    L.glow(g,x,y-31,24+phase*4,p.light,(casting?.32:.16)*(1-death));
    if(!reduced&&!death){
      if(phase===1&&casting){
        // Sulcos do selo chegam às manoplas pelo piso antes da primeira pancada.
        for(const side of [-1,1])for(let i=0;i<5;i++){
          const k=(time*2.4+i*.17)%1;
          L.dot(g,x+side*(12+k*17),y-1-k*19,i===2?p.white:p.light,i===2?2:1,1);
        }
      }else if(phase===2){
        // Fragmentos da coroa descrevem uma volta sobre o chamado dos Ecos.
        for(let i=0;i<5;i++){
          const a=time*2.5+i*tau/5,r=31+(shifting?9:0);
          const u=x+Math.cos(a)*r,v=y-57+Math.sin(a)*11;
          L.line(g,u-2,v,u+1,v-2,p.shadow);
          L.dot(g,u,v,p.light,2,2);L.dot(g,u+1,v-1,p.white);
        }
      }else if(phase===3){
        // Calor em duas correntes ascendentes, separado dos avisos no piso.
        for(const side of [-1,1])for(let i=0;i<7;i++){
          const k=(time*1.85+i*.13+side*.06)%1;
          const u=x+side*(15+k*28)+Math.sin(time*12+i)*4,v=y-7-k*(casting?62:48);
          L.dot(g,u,v,i%3?p.light:p.white,i%3?1:2,i%3?2:1);
        }
      }
    }
    A.blit(g,pose,x,y,X,Y,aim.x<0,time-e.hitAt<.085?'flash':e.chilled>0?'cold':null);
    if(!reduced&&(shifting||striking)){
      const k=shifting?clamp(sinceShift/.64):clamp(second?(sinceWave-.27)/.14:sinceWave/.19);
      g.globalAlpha*=1-k;
      for(let i=0;i<14;i++){
        const a=i*tau/14,r=13+k*(37+i%3*5);
        L.dot(g,x+Math.cos(a)*r,y+(shifting?-33:0)+Math.sin(a)*r*.42,
          i%3?p.light:p.white,i%4?2:3,1);
      }
    }
    g.restore();
  }
  root.AuroraVigia={build,draw,palette};
})(window);

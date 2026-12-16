/* Pátio da Travessia. O mundo usa a mesma projeção 2:1 do Arquivo. */
(function (root) {
  'use strict';
  const M = root.AuroraRoomModel, L = root.AuroraLumen;
  const O = { x: 264, y: 87 }, size = { x: 360, y: 252 };
  const stations = {
    forge: { x: 64, y: 125, label: 'Forja', height: 56, radius: 23 },
    rune:  { x: 146, y: 50, label: 'Encantos', height: 54, radius: 19 },
    gate:  { x: 275, y: 57, label: 'Expedições', height: 79, radius: 26 },
    nest:  { x: 292, y: 191, label: 'Incubadora', height: 48, radius: 22 },
  };
  const palette = ['#697880', '#425660', '#31434f'];
  const point = (x, y, z = 0) => {
    const p = M.project(x, y, z);
    return [Math.round(p.x + O.x), Math.round(p.y + O.y)];
  };
  const noise = (a, b) => ((Math.imul(a + 41, 73939) ^ Math.imul(b + 87, 648391)) >>> 6) % 100 / 100;
  function polygon(g, points, fill, stroke) {
    g.beginPath();
    points.forEach(([x,y,z], i) => g[i ? 'lineTo' : 'moveTo'](...point(x,y,z)));
    g.closePath();
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.stroke(); }
  }
  function box(g, x, y, w, d, h, z, colors = palette) {
    const a=x-w/2,b=x+w/2,c=y-d/2,e=y+d/2,t=z+h;
    polygon(g,[[a,e,z],[b,e,z],[b,e,t],[a,e,t]],colors[1],'#24333f');
    polygon(g,[[b,c,z],[b,e,z],[b,e,t],[b,c,t]],colors[2],'#24333f');
    polygon(g,[[a,c,t],[b,c,t],[b,e,t],[a,e,t]],colors[0],'#2e414a');
  }
  function rail(g, length, axis) {
    const at = (n,o) => axis === 'n' ? [n,o] : [o,n];
    for (let n=12;n<length;n+=24) {
      const [x,y]=at(n,5), way=axis==='n';
      box(g,x,y,way?24:7,way?7:24,9,0);
      box(g,x,y,way?24:9,way?9:24,4,9,['#7a8985','#4d5e67','#334653']);
      if (n%72===12) box(g,x,y,12,12,26,0);
    }
  }
  function bake(canvas) {
    const c=document.createElement('canvas'); c.width=canvas.width; c.height=canvas.height;
    const g=c.getContext('2d'), sky=g.createLinearGradient(0,0,0,c.height);
    sky.addColorStop(0,'#090e1c');sky.addColorStop(.6,'#14253d');sky.addColorStop(1,'#0c1726');
    g.fillStyle=sky;g.fillRect(0,0,c.width,c.height);
    for(let i=0;i<110;i++)L.dot(g,noise(i,2)*600,noise(i,4)*211,i%12?'#34526a':'#82a6aa',i%12?1:2);
    for(const [x,y,r] of [[470,48,12],[511,66,5]]){
      g.fillStyle='#98b9c0';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
      g.fillStyle='#0b1223';g.beginPath();g.arc(x-3,y-2,r-1,0,Math.PI*2);g.fill();
    }
    for (const [i,x,y,w] of [[1,39,125,78],[2,121,139,86],[3,203,126,56],[4,297,111,65],
      [5,436,128,94],[6,533,115,78],[7,590,138,48]]) {
      for (let n=0;n<w;n+=4) {
        const f=n/w,k=noise(i,n), profile=Math.sin(f*Math.PI);
        const top=Math.round(y-profile*19-(Math.round(k*3)*2));
        const s=x+n-w/2, h=Math.round(14+profile*52+k*15);
        L.dot(g,s,top,i%2?'#23394e':'#1c3248',4,h);
        L.dot(g,s,top,profile>.25?'#304c5e':'#263e52',4,3);
        if(k>.51)L.dot(g,s+2,top+7,'#172a40',2,h-10);
        if(k>.88&&profile>.7)L.dot(g,s+2,top-3,'#a18a64',1,2);
      }
      if(i%2)for(let n=0;n<4;n++){
        const a=x-15+n*12,b=y-19-(n%2)*5;
        L.dot(g,a,b,'#263f57',8,9);
        L.dot(g,a+2,b+2,'#557278',1,2);
      }
    }
    const fog=g.createLinearGradient(0,143,0,217);
    fog.addColorStop(0,'#182b4200');fog.addColorStop(.72,'#253a5275');fog.addColorStop(1,'#16273b00');
    g.fillStyle=fog;g.fillRect(0,142,600,78);
    box(g,size.x/2,size.y/2,size.x,size.y,25,-25,['#4a6066','#26394c','#1a2c42']);
    for (const depth of [-7,-15,-22]) {
      L.line(g,...point(0,252,depth),...point(360,252,depth),'#192d42');
      L.line(g,...point(360,0,depth),...point(360,252,depth),'#14253a');
      for(let x=(depth===-15?8:0);x<360;x+=19) {
        L.line(g,...point(x,252,depth),...point(x,252,depth+6),'#30465a');
      }
      for(let y=(depth===-15?10:3);y<252;y+=20) {
        L.line(g,...point(360,y,depth),...point(360,y,depth+5),'#263d52');
      }
    }
    const stone=['#455e67','#3e5663','#3b5260','#486470','#506873'];
    for(let y=0;y<size.y;y+=18)for(let x=0;x<size.x;x+=18){
      const k=noise(x,y),a=x+18,b=y+18;
      polygon(g,[[x,y,0],[a,y,0],[a,b,0],[x,b,0]],stone[Math.floor(k*stone.length)],'#354b59');
      L.line(g,...point(x+1,y+1),...point(a-1,y+1), '#65797b');
      if(k>.64) L.line(g,...point(x+6,y+4),...point(x+10,y+8),'#283f50');
      if(k<.24){const q=point(x+10,y+9);L.dot(g,q[0],q[1], '#718584',2,1);}
    }
    for(const [x,y] of [[19,26],[36,197],[38,224],[109,234],[207,228],[254,230],[330,217],[337,109],[194,22],[332,22],[131,20],[59,30]]){
      L.garden(g,...point(x,y),x+y,.82);
    }
    L.seal(g,...point(196,151),48,.5,'#8caca7','#d4ad73');
    rail(g,360,'n');rail(g,252,'w');
    for(const [x,y] of [[18,17],[158,15],[343,17],[21,229],[339,234]]){
      box(g,x,y,11,11,17,0);
      box(g,x,y,8,8,7,17,['#a17b55','#665146','#4d4547']);
      const q=point(x,y,22);
      L.glow(g,...q,23,'#ff9b36',.49);
      L.dot(g,q[0]-1,q[1]-1,'#ffde8a',3,3);
    }
    return c;
  }
  function forge(g,s,t) {
    const {x,y}=s;
    box(g,x,y,49,34,3,0);
    box(g,x-8,y-7,27,16,24,3,['#927d6b','#6a5551','#463e47']);
    box(g,x-8,y-8,22,13,19,27,['#6e6e70','#5c4e51','#423b47']);
    box(g,x-8,y-8,25,16,3,46,['#97785b','#614d4b','#453b44']);
    const q=point(x-8,y+1,14);
    L.dot(g,q[0]-7,q[1]-4,'#24202d',14,9);
    L.ember(g,q[0],q[1]+2,t);
    box(g,x+13,y+9,14,12,10,3,['#91715a','#53464a','#3f3745']);
    box(g,x+13,y+9,8,7,4,13,['#8f9b9b','#52646f','#3b4859']);
    box(g,x+13,y+9,20,9,3,17,['#a6b1a8','#617681','#374b5b']);
  }
  function rune(g,s,t) {
    const {x,y}=s;
    box(g,x,y,33,23,6,0);
    box(g,x,y,23,15,17,6);
    box(g,x,y,34,21,4,23,['#6c8e89','#52686d','#344d5a']);
    for(const [a,b,h] of [[-8,1,9],[0,1,16],[9,-2,10]]){
      polygon(g,[[x+a-3,y+b,27],[x+a+3,y+b,27],[x+a+2,y+b,27+h/2],[x+a,y+b,27+h]],'#63b8be','#427b95');
      polygon(g,[[x+a,y+b,27+h],[x+a+2,y+b,27+h/2],[x+a+3,y+b,27],[x+a+4,y+b-3,28]],'#43879f');
    }
    const q=point(x,y,34);
    L.glow(g,...q,29,'#53c6c7',.45);
    for(let i=0;i<5;i++)L.glint(g,q[0]+Math.sin(i*2.54+t)*16,q[1]-8+i*2,'#98cec7');
  }
  function nest(g,s,t) {
    const {x,y}=s;
    box(g,x,y,41,25,4,0);
    box(g,x,y,31,18,16,4,['#967d62','#615652','#42474d']);
    box(g,x,y,36,20,4,20,['#b6976c','#786351','#544e4d']);
    box(g,x,y,27,15,1,24,['#62485a','#4b3d54','#463b4e']);
    for(const dx of [-11,11]){
      box(g,x+dx,y-4,4,4,10,25,['#b59064','#74665c','#565059']);
      const q=point(x+dx,y-4,37);L.dot(g,q[0]-1,q[1]-1,'#eab87b',3,3);
    }
    const [a,b]=point(x,y,30);
    g.fillStyle='#5b9f9f53';g.beginPath();g.ellipse(a,b,10,6,0,Math.PI,2*Math.PI);g.lineTo(a+10,b+3);g.ellipse(a,b+3,10,4,0,0,Math.PI);g.closePath();g.fill();
    L.loop(g,a,b+3,10,.4,'#7baaa0');
    L.glow(g,a,b,17,'#87bda8',.36);
    L.dot(g,a+Math.sin(t*2)*6,b-3,'#b8ddba');
  }
  function gate(g,s,t) {
    const {x,y}=s;
    box(g,x,y+5,54,37,4,0);
    box(g,x,y+2,47,26,4,4);
    const band=(r,z,a)=>[x+Math.cos(a)*r,y,z+24+Math.sin(a)*r];
    for(const dx of [-25,25]){
      box(g,x+dx,y,11,12,22,8,['#8b8f82','#5c6970','#385360']);
      box(g,x+dx,y,15,12,4,27);
    }
    for(let i=0;i<16;i++){
      const a=Math.PI*i/16,b=Math.PI*(i+1)/16;
      polygon(g,[band(19,8,a),band(28,8,a),band(28,8,b),band(19,8,b)],i%2?'#728989':'#536c79','#304854');
      L.line(g,...point(...band(20,8,a)),...point(...band(20,8,b)),'#cbb288');
    }
    polygon(g,[[x-18,y+.3,8],[x+18,y+.3,8],
      ...Array.from({length:17},(_,i)=>band(18,8,Math.PI*i/16))],'#163846','#23495d');
    const [a,b]=point(x,y,24);
    L.glow(g,a,b,37,'#36afa9',.57,.85);
    for(let i=0;i<21;i++){
      const p=point(x+Math.sin(t*1.4+i*2.6)*(6+i%13),y+.5,11+((i*2.74+t*5)%36));
      L.dot(g,...p,i%5?'#4a9c9c':'#ace9d5',i%5?1:2);
    }
  }
  const renderStation={forge,rune,nest,gate};
  function create(canvas, selected) {
    const g=canvas.getContext('2d');
    const base=bake(canvas), h={x:196,y:154,walking:0,face:'up'};
    const spr=new Image(), idle=new Image();
    spr.src='santuario/assets/warden.png';idle.src='santuario/assets/idle.png';
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const keys=new Set(), vectors={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    let active=false, fall=1, time=0, last=0, target=null, near=null, frame=0, look=99;
    // Depois da queda do quadrinho: Aurora se levanta e olha ao redor antes do controle livre.
    const LOOK=[[.7,'down'],[1.35,'left'],[2,'right'],[2.7,'down']];
    function walk(x,y,dt) {
      const speed=112, inside=(a,b)=>a>=14&&a<=size.x-14&&b>=14&&b<=size.y-15&&
        Object.values(stations).every(s=>Math.hypot(a-s.x,b-s.y)>s.radius);
      const px=h.x,py=h.y,nextX=px+x*speed*dt;
      if(inside(nextX,py))h.x=nextX;
      const nextY=py+y*speed*dt;
      if(inside(h.x,nextY))h.y=nextY;
      const moved=Math.hypot(h.x-px,h.y-py);
      if(moved){h.walking+=moved;const d=M.worldToScreen({x,y});h.face=Math.abs(d.x)>Math.abs(d.y)?d.x<0?'left':'right':d.y<0?'up':'down';}
      return moved>0;
    }
    function hero(moving) {
      const [x,y]=point(h.x,h.y), image=moving?spr:idle;
      const lift=fall<.64&&!motion.matches?Math.round(90*(1-fall/.64)**2):0;
      g.fillStyle='#0c1c2ab2';g.beginPath();g.ellipse(x,y,11,4,0,0,Math.PI*2);g.fill();
      if(fall>.55&&fall<.9&&!motion.matches){
        const k=(fall-.55)/.35;
        for(let i=0;i<11;i++)L.dot(g,x+Math.cos(i*2.6)*24*k,y+Math.sin(i*2.6)*10*k-4*Math.sin(k*Math.PI),'#9ca6a1',2);
      }
      if(image.complete&&image.naturalWidth){
        const view=h.face==='up'?1:h.face==='down'?0:2;
        const f=moving?Math.floor(h.walking/8)%8:Math.floor(time*3.6)%4;
        g.save();g.translate(x,y-lift);
        if(look<.5&&!motion.matches)g.scale(1,.78+.22*look/.5);
        if(h.face==='left')g.scale(-1,1);
        g.drawImage(image,48*f,48*view,48,48,-24,-44,48,48);g.restore();
      }
      if(look>.35&&look<2.5){
        const bob=Math.round(Math.sin(time*5)*1.5);
        g.fillStyle='#f5e7ca';g.fillRect(x+7,y-58+bob,9,11);g.fillStyle='#0b1728';
        g.fillRect(x+9,y-56+bob,5,1);g.fillRect(x+13,y-55+bob,1,2);g.fillRect(x+11,y-53+bob,2,2);g.fillRect(x+11,y-50+bob,2,1);
      }
    }
    function tick(now) {
      if(!active)return;
      const dt=Math.min(.04,(now-last)/1000||0);last=now;time+=dt;fall+=dt;
      let x=0,y=0,moving=false;
      for(const key of keys){x+=vectors[key][0];y+=vectors[key][1];}
      if((x||y)&&look<.5)x=y=0;
      if(x||y){target=null;look=99;({x,y}=M.screenToWorld({x,y}));moving=walk(x,y,dt);}
      else if(target){
        x=target.x-h.x;y=target.y-h.y;const d=Math.hypot(x,y);
        if(d<4)target=null;
        else if(!(moving=walk(x/d,y/d,dt)))target=null;
      }
      const next=Object.keys(stations).find(k=>Math.hypot(h.x-stations[k].x,h.y-stations[k].y)<42)||null;
      if(next!==near){near=next;canvas.parentElement.querySelectorAll('.map-station').forEach(b=>b.classList.toggle('is-near',b.dataset.station===near));}
      if(look<99){look+=dt;const beat=LOOK.find(b=>look<b[0]);if(beat&&!target)h.face=beat[1];else if(!beat)look=99;}
      g.imageSmoothingEnabled=false;g.drawImage(base,0,0);
      if(time<3.2&&!motion.matches){const q=point(196,151);L.glow(g,q[0],q[1],70,'#9ff3ff',.55*(1-time/3.2));}
      const ordered=Object.entries(stations).map(([k,s])=>({depth:s.x+s.y,draw:()=>renderStation[k](g,s,motion.matches?0:time)}));
      ordered.push({depth:h.x+h.y,draw:()=>hero(moving)});
      ordered.sort((a,b)=>a.depth-b.depth).forEach(x=>x.draw());
      frame=requestAnimationFrame(tick);
    }
    addEventListener('keydown',e=>{
      if(!active||e.altKey||e.ctrlKey||e.metaKey)return;
      if(vectors[e.code]){e.preventDefault();keys.add(e.code);}
      if(e.code==='KeyF'&&near&&!e.repeat){e.preventDefault();selected(near);}
    });
    addEventListener('keyup',e=>keys.delete(e.code));
    addEventListener('blur',()=>keys.clear());
    canvas.addEventListener('pointerdown',e=>{
      if(look<.5)return;look=99;
      const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
      const p=M.unproject(x-O.x,y-O.y);
      if(p.x>12&&p.x<size.x-12&&p.y>12&&p.y<size.y-12)target=p;
    });
    return {
      start(arrival){
        look=99;time=0;
        if(arrival==='landed'||arrival==='standing'){h.x=196;h.y=154;h.face='down';fall=.56;look=0;}
        else fall=arrival?0:1;if(!active){active=true;last=performance.now();frame=requestAnimationFrame(tick);}},
      stop(){active=false;keys.clear();cancelAnimationFrame(frame);},
    };
  }
  root.KalandraCourtyard={create,stations,point};
})(window);

/* Ambient pixel animation for title and pause screens. No game simulation runs here. */
(function(root){
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),surfaces=new Map();
  let pending=0,last=0;
  const visible=el=>!el.closest('[hidden]')&&el.getClientRects().length>0;
  function pixel(g,x,y,c,size=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),size,size);}
  function paint(el,canvas,now){
    const w=Math.ceil(el.clientWidth/3),h=Math.ceil(el.clientHeight/3);
    const still=reduced.matches||root.AuroraIso?.reduced,key=w+'x'+h;
    if(still&&canvas.stillSize===key)return;
    canvas.stillSize=still?key:null;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const g=canvas.getContext('2d');g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
    const t=still?0:now*.001;
    const title=el.id==='main-menu',count=title?60:25;
    for(let i=0;i<count;i++){
      const x=(i*73.17+t*(i%2?1.4:-.8)+w*2)%w;
      const y=(h+i*37.11-t*(1+i%4*.6)%h)%h;
      g.globalAlpha=.12+.32*Math.sin(t*.7+i*1.3)**2;
      pixel(g,x,y,i%5?'#95e2e1':'#ffd695',i%11?1:2);
    }
    if(title){
      // Coordinates follow the cover image's CSS cover crop (63% center).
      const scale=Math.max(w/1536,h/1024),ox=(w-1536*scale)*.63,oy=(h-1024*scale)*.5;
      const cx=ox+1285*scale,cy=oy+335*scale,rx=100*scale,ry=135*scale;
      for(let arm=0;arm<3;arm++)for(let n=0;n<28;n++){
        const k=n/28,a=arm*Math.PI*2/3+t*.65-k*2.8,r=.25+k*.7;
        g.globalAlpha=(.12+.5*k)*(.75+.25*Math.sin(t*1.7));
        pixel(g,cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r,'#a6ffff',n%7?1:2);
      }
      // A few stepped mist banks drift along the lower platform.
      for(let i=0;i<8;i++){
        const x=(i*w*.17+t*1.8)%(w*1.25)-w*.15,y=h*.8+Math.sin(i)*h*.065;
        g.globalAlpha=.018;g.fillStyle='#87bacf';
        g.fillRect(Math.round(x),Math.round(y),Math.round(w*.23),4);
        g.fillRect(Math.round(x+w*.02),Math.round(y+4),Math.round(w*.2),5);
      }
    }
    g.globalAlpha=1;canvas.dataset.frames=String((Number(canvas.dataset.frames)||0)+1);
  }
  function frame(now){
    pending=0;if(document.hidden)return;
    const active=[...surfaces].filter(([el])=>visible(el));
    if(!active.length)return;
    if(reduced.matches||root.AuroraIso?.reduced||now-last>=1000/30){
      for(const [el,c]of active)paint(el,c,now);
      last=now;
    }
    if(!reduced.matches&&!root.AuroraIso?.reduced)pending=requestAnimationFrame(frame);
  }
  function start(){if(!pending)pending=requestAnimationFrame(frame);}
  function scan(){
    document.querySelectorAll('#pause,#pausePanel').forEach(el=>{
      if(surfaces.has(el))return;
      const c=document.createElement('canvas');c.className='menu-life';c.setAttribute('aria-hidden','true');
      el.prepend(c);surfaces.set(el,c);new ResizeObserver(start).observe(el);
    });start();
  }
  // Só interessa quando o painel de pausa aparece; outras mudanças de "hidden" (botões, HUD) não pedem busca.
  const wanted=n=>n.nodeType===1&&(n.id==='pause'||n.id==='pausePanel'||!!n.querySelector?.('#pause,#pausePanel'));
  new MutationObserver(list=>{if(list.some(r=>r.type==='attributes'?wanted(r.target):[...r.addedNodes].some(wanted)))scan();})
    .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',start);reduced.addEventListener('change',start);
  scan();
})(window);

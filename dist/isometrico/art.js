/* Own, authored 2:1 isometric props. Hero/enemy actions still use the shared sheets. */
(function(root){
  'use strict';
  const sprites=[];
  const mapping={column:0,columnBroken:1,sarc:2,urn:3,urnSmall:3,pedestal:4,brazier:5,chest:6,rubble:7,fountain:8,arch:9,fern:10,lantern:11,desk:12,plaque:13,vault:14,spout:15};
  const sizes=[[25,62],[27,41],[44,30],[22,24],[38,52],[24,30],[26,27],[31,18]];
  const scenerySizes=[[46,34],[54,65],[30,18],[20,35],[37,29],[27,25],[35,24],[31,43]];
  async function loadSheet(url,dimensions,offset){
    const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('Falha na arte isométrica'));image.src=url;});
    const cw=image.width/4,ch=image.height/2;
    for(let n=0;n<8;n++){
      const c=document.createElement('canvas');c.width=Math.floor(cw);c.height=Math.floor(ch);
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,n%4*cw,Math.floor(n/4)*ch,cw,ch,0,0,c.width,c.height);
      const data=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>80){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      if(x1<x0)throw new Error('Recorte isométrico vazio');
      const s=document.createElement('canvas');[s.width,s.height]=dimensions[n];const sg=s.getContext('2d');sg.imageSmoothingEnabled=false;
      sg.drawImage(c,x0,y0,x1-x0+1,y1-y0+1,0,0,s.width,s.height);sprites[n+offset]=s;
    }
  }
  function index(p){return p.broken?7:mapping[p.kind];}
  function occludes(p,q,h){
    const n=index(p),s=sprites[n];
    return !!s&&s.height>35&&p.x+p.y>h.depth&&Math.abs(q.x-h.x)<s.width*.5+3&&h.y-18>q.y-s.height&&h.y-18<q.y-3;
  }
  function shadow(g,p,q){
    const s=sprites[index(p)];if(!s)return;
    g.save();g.fillStyle='rgba(3,10,15,.35)';g.beginPath();g.ellipse(q.x+3,q.y+3,s.width*.42,Math.max(3,s.width*.14),0,0,Math.PI*2);g.fill();
    if(s.height>35){g.globalAlpha=.5;g.beginPath();g.ellipse(q.x+8,q.y+7,s.height*.28,s.width*.12,.55,0,Math.PI*2);g.fill();}g.restore();
  }
  function draw(g,p,q,time,hero){
    if(p.pit)return true; // buracos são pintados no piso (ambiente.js)
    const n=index(p),s=sprites[n];if(!s)return false;
    const covered=hero&&occludes(p,q,hero),target=covered?.27:1;
    const dt=Math.max(0,Math.min(.1,time-(p.isoLastDraw??time-.016)));
    p.isoOpacity=(p.isoOpacity??1)+(target-(p.isoOpacity??1))*(1-Math.exp(-14*dt));p.isoLastDraw=time;
    g.save();g.globalAlpha=p.isoOpacity;
    const x=Math.round(q.x-s.width/2),y=Math.round(q.y-s.height);
    if(p.kind==='chest'&&p.opened){
      g.save();g.beginPath();g.rect(x,y+11,s.width,s.height-11);g.clip();g.drawImage(s,x,y);g.restore();
      g.fillStyle='#11191e';g.beginPath();g.ellipse(q.x,q.y-14,10,4,-.3,0,Math.PI*2);g.fill();
      g.fillStyle='#574a42';g.beginPath();g.moveTo(x+2,y+9);g.lineTo(x+18,y+1);g.lineTo(x+23,y+7);g.lineTo(x+8,y+16);g.closePath();g.fill();
      g.strokeStyle='#80827c';g.lineWidth=1;g.stroke();
    }else if(p.kind==='fern'){
      g.drawImage(s,0,8,s.width,s.height-8,x,y+8,s.width,s.height-8);
      const sway=Math.round(Math.sin(time*1.5+p.x)*.8);g.drawImage(s,0,0,s.width,8,x+sway,y,s.width,8);
    }else g.drawImage(s,x,y);
    if(p.kind==='pedestal'){
      g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.25+.15*Math.sin(time*2);
      g.fillStyle='#c9f2e6';g.fillRect(Math.round(q.x),Math.round(q.y-32+Math.sin(time*2)),1,3);g.restore();
    }
    if(p.kind==='brazier'){
      const fire=root.AuroraRender.assets.fire,f=Math.floor(time*9)%8;
      g.drawImage(fire,f%4*64,Math.floor(f/4)*64,64,64,Math.round(q.x-6),Math.round(q.y-27),12,13);
    }
    if(p.kind==='lantern'){
      g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.2+.1*Math.sin(time*8+p.x);g.fillStyle='#ffe4a8';g.fillRect(Math.round(q.x-1),Math.round(q.y-24),2,3);g.restore();
    }
    if(p.kind==='fountain'||p.kind==='spout'){
      const phase=(time*1.8)%1;g.strokeStyle=`rgba(168,217,218,${.5*(1-phase)})`;g.beginPath();g.ellipse(q.x,q.y-(p.kind==='spout'?8:14),2+phase*7,1+phase*2.5,0,0,Math.PI*2);g.stroke();
      g.fillStyle='#94bfc3';g.fillRect(Math.round(q.x),Math.round(q.y-20+((time*12)%10)),1,2);
    }
    g.restore();return true;
  }
  root.AuroraIsoArt={load:url=>loadSheet(url,sizes,0),loadScenery:url=>loadSheet(url,scenerySizes,8),draw,shadow,occludes,get ready(){return sprites.length>=8;},get count(){return sprites.length;}};
})(window);

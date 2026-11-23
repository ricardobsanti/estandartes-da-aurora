(function(root){'use strict';
const leaves=[],water=[];let ready=false,zone='city';
function crop(image,x,y,w,h,predicate){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(image,x*image.width/3072,y*image.height/1792,w*image.width/3072,h*image.height/1792,0,0,w,h);const pixels=ctx.getImageData(0,0,w,h);for(let i=0;i<pixels.data.length;i+=4)if(!predicate(pixels.data[i],pixels.data[i+1],pixels.data[i+2]))pixels.data[i+3]=0;ctx.putImageData(pixels,0,0);const overlay=document.createElement('canvas');overlay.width=w;overlay.height=h;return{canvas:c,overlay,x,y,w,h}}
function prepare(image,id='city'){zone=id;leaves.length=water.length=0;const patches=id==='city'?[[80,100,260,350],[220,1110,300,300],[2650,100,350,370],[2600,1210,350,280],[1970,110,200,300],[900,50,240,220]]:[[120,100,460,400],[280,900,400,380],[750,20,400,260],[1800,40,360,300],[2450,600,400,380],[2100,1280,440,330]];for(const p of patches)leaves.push(crop(image,...p,(r,g,b)=>g>r*1.1&&g>b*1.15&&g>45));if(id==='city')water.push(crop(image,1370,840,400,220,(r,g,b)=>g>r*1.35&&b>r*1.22));ready=true}
function back(ctx,time){if(!ready)return;
for(let i=0;i<leaves.length;i++){const p=leaves[i];ctx.globalAlpha=.55;ctx.drawImage(p.canvas,Math.round(p.x+Math.sin(time*.85+i*1.9)*1.5),Math.round(p.y+Math.sin(time*.6+i)*.6));ctx.globalAlpha=1}
for(const p of water){const d=p.overlay.getContext('2d');d.globalCompositeOperation='source-over';d.clearRect(0,0,p.w,p.h);d.drawImage(p.canvas,0,0);d.globalCompositeOperation='source-atop';d.strokeStyle='#d0f5e766';d.lineWidth=2;for(let i=0;i<22;i++){const y=(i*29+time*10)%p.h,x=(i*57+Math.sin(time*.8+i)*12)%p.w;d.beginPath();d.moveTo(x,y);d.lineTo(x+12+Math.sin(time+i)*5,y);d.stroke()}ctx.drawImage(p.overlay,p.x,p.y)}
if(zone==='city'){
for(let i=0;i<18;i++){const a=(time*1.2+i/18)%1,x=1495+(i%5)*32+Math.sin(time+i)*2,y=931+a*66;ctx.globalAlpha=(1-a)*.6;ctx.fillStyle='#d1f5ed';ctx.fillRect(Math.round(x),Math.round(y),2,3)}ctx.globalAlpha=1;
for(let i=0;i<7;i++){const t=(time*.18+i/7)%1,x=1010+Math.sin(time*.8+i)*7+t*18,y=170-t*90;ctx.fillStyle='#e8dfd2';ctx.globalAlpha=(1-t)*.17;ctx.beginPath();ctx.ellipse(x,y,6+t*10,4+t*9,0,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
for(const [i,[x,y]]of [[1220,600],[1890,600],[2160,790],[2190,1120],[1200,1220],[1920,1210],[1400,1450],[1700,1450]].entries()){const g=ctx.createRadialGradient(x,y,1,x,y,30+Math.sin(time*4+i)*2);g.addColorStop(0,'#ffd88b3a');g.addColorStop(1,'#ffb44a00');ctx.fillStyle=g;ctx.fillRect(x-34,y-34,68,68)}
}
for(let i=0;i<12;i++){const phase=time*.4+i*2.7,x=900+i*77+Math.sin(phase)*24,y=(zone==='city'?1280:900)+Math.cos(phase*.7+i)*65;ctx.fillStyle=i%2?'#debdef':'#f1d494';const flap=Math.sin(time*14+i)>0?3:1;ctx.fillRect(Math.round(x)-flap,Math.round(y),flap,2);ctx.fillRect(Math.round(x)+2,Math.round(y),flap,2)}
for(let i=0;i<4;i++){const x=((time*32+i*65)%3300)-100,y=350+i*14+Math.sin(time*.5+i)*22,wing=Math.sin(time*7+i)>0?-3:2;ctx.fillStyle='#253f3a88';ctx.fillRect(Math.round(x),Math.round(y),3,2);ctx.fillRect(Math.round(x)-3,Math.round(y)+wing,3,2);ctx.fillRect(Math.round(x)+3,Math.round(y)+wing,3,2)}
}
root.AuroraEnvironment={prepare,back,after(){},get ready(){return ready}};
})(window);

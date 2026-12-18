/* Alvorada isométrica. A onda percorre o espaço do jogo; centelhas e ecos usam tempo real. */
(function(root){
  'use strict';
  const A=root.AuroraRoomArt,M=root.AuroraRoomModel,L=root.AuroraLumen;
  const {special}=root.AuroraTuning;
  const tau=Math.PI*2;
  const inks=['#fff0c3','#fac87a','#66d5c5','#afefdc','#f59764'];
  const clamp=k=>Math.max(0,Math.min(1,k));
  const ease=k=>1-(1-clamp(k))**2.5;
  function circle(g,o,x,y,z,r,spin,span,color){
    const n=Math.max(9,Math.ceil(span*7)),pts=[];
    for(let j=0;j<=n;j++){
      const a=spin+j/n*span;
      pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r,z]);
    }
    A.line(g,o,pts,color);
  }
  function rune(g,o,x,y,z,a,r,color){
    const at=(u,v)=>[x+Math.cos(a)*(r+u)-Math.sin(a)*v,y+Math.sin(a)*(r+u)+Math.cos(a)*v,z];
    A.line(g,o,[at(-4,0),at(0,4),at(4,0),at(0,-4),at(-4,0)],color);
  }
  function dot(g,x,y,c,w=1,h=1){
    g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function charge(g,o,h,reduced){
    if(h.state!=='special'||h.released)return;
    const k=clamp(h.t/special.charge),x=h.x,y=h.y,z=M.elevation(x,y)+root.AuroraGardenTraversal.height(h.platform);
    const p=A.point(o,x,y,z+22),t=reduced?0:h.t;
    g.save();g.globalAlpha=.25+k*.59;
    const ring=35-18*ease(k);
    circle(g,o,x,y,z+2,ring,t*2.7,tau*.86,inks[1]);
    circle(g,o,x,y,z+5,ring-4,t*-4,tau*.65,inks[2]);
    for(let i=0;i<8;i++)rune(g,o,x,y,z+4,i*tau/8+t,ring,inks[i%3]);
    const count=reduced?10:28;
    for(let i=0;i<count;i++){
      const a=i*2.399+t*8,l=23+(i*9%48),k0=1-(t*(1.8+i%3*.4)+i*.37)%1;
      const q=A.point(o,x+Math.cos(a)*l*k0,y+Math.sin(a)*l*k0,z+10+16*(1-k0));
      dot(g,q.x,q.y,inks[i%4],i%4===0?2:1,i%5===0?2:1);
    }
    L.glow(g,p.x,p.y,17+12*k,inks[1],.17+k*.38);
    g.restore();
  }
  function blast(g,o,f,reduced){
    const k=clamp(f.t/special.fxLife),x=f.x,y=f.y,z=f.z+M.elevation(x,y);
    const p=A.point(o,x,y,z+10);
    g.save();
    const flare=(1-clamp(k/.38))**2;
    L.glow(g,p.x,p.y,36+ease(k)*42,inks[1],flare*.76);
    L.glow(g,p.x,p.y,16+ease(k)*34,inks[2],flare*.5);
    for(const [lag,col] of [[0,0],[.07,1],[.17,2]]){
      if(k<lag)continue;
      const u=(k-lag)/(1-lag),r=7+ease(u)*(special.radius-7);
      g.globalAlpha=(1-u)**1.4*.91;
      circle(g,o,x,y,z+2,r,u*1.3,tau,inks[col]);
      circle(g,o,x,y,z+4,r-3,u*1.3,tau*.91,inks[(col+1)%5]);
      if(!reduced)for(let i=0;i<7;i++)rune(g,o,x,y,z+2,i*tau/7+u,r,inks[(i+col)%4]);
    }
    g.globalAlpha=flare*(reduced?.48:1);
    if(flare>.01){
      dot(g,p.x-2,p.y-30*flare,inks[0],4,Math.round(60*flare));
      dot(g,p.x-25*flare,p.y-1,inks[0],Math.round(50*flare),2);
    }
    const count=reduced?19:64;
    for(let i=0;i<count;i++){
      const a=i*2.399,k0=clamp(k*(1.13+i%7*.032)),speed=.57+(i*17%41)/100;
      const r=7+special.radius*ease(k0)*speed;
      const height=z+4+(9+i%9*4)*Math.sin(k0*Math.PI*.9)+7*k0;
      const q=A.point(o,x+Math.cos(a)*r,y+Math.sin(a)*r,height);
      g.globalAlpha=(1-k0)**1.38;
      const tail=Math.round((1-k0)*(3+i%6));
      for(let j=0;j<tail;j++)dot(g,q.x-Math.cos(a-j*.10)*j,q.y-Math.sin(a)*j*.6,inks[(i+1)%5]);
      dot(g,q.x,q.y,inks[i%5],i%5===0?3:2,i%3===0?2:1);
    }
    g.restore();
  }
  function echoes(g,hero,age,time){
    const pose=hero.archivePose;
    const k=clamp(age/.44);
    g.save();g.globalCompositeOperation='screen';
    for(const [side,delay] of [[-1,.09],[1,.045]]){
      const spread=6+Math.sin(Math.PI*k/2)*20;
      g.globalAlpha=(1-k)**1.3*(side<0?.24:.32);
      root.AuroraRender.drawHero(g,{...hero,echo:true,state:'special',
        t:special.charge+Math.max(.02,age-delay),x:hero.x+side*spread,y:hero.y-3,
        archivePose:{...pose,lift:pose.lift+Math.round(k*3)}},time);
    }
    g.restore();
  }
  function screen(g,view,c,reduced){
    if(!c.alvorada)return;
    const {x,y,alvorada:a}=c;
    g.save();
    if(!reduced){
      g.fillStyle='#101522';
      g.globalAlpha=a.bars*.74;
      const bh=Math.round(view.h*.055*a.bars);
      g.fillRect(0,0,view.w,bh);g.fillRect(0,view.h-bh,view.w,bh);
      const d=a.release>0 ? a.release : a.charge;
      const sweep=a.release>0 ? ease(a.release) : 1-a.charge*.49;
      g.globalAlpha=a.bars*.48;
      for(let i=0;i<34;i++){
        const angle=i*2.399+d*.25,r=view.w*(.18+sweep*.41+(i%7)*.035);
        const len=5+i%9+(1-d)*12;
        for(let n=0;n<len;n++){
          const q=r+n;
          dot(g,x+Math.cos(angle)*q,y+Math.sin(angle)*q*.64,inks[i%5],(i+n)%5===0?2:1);
        }
      }
    }
    g.restore();
  }
  root.AuroraDawnArt={charge,blast,echoes,screen};
})(window);

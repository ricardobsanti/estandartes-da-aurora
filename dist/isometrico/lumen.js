/* Shared pixel motifs for the archive and the five crypts. Coordinates are native pixels. */
(function(root){
  'use strict';
  const ink='#101626',gold='#dfaa55',light='#ffdf88',tau=Math.PI*2;
  function dot(g,x,y,c,w=1,h=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
  function line(g,x,y,u,v,c){
    const n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;
    for(let i=0;i<=n;i++)dot(g,x+(u-x)*i/n,y+(v-y)*i/n,c);
  }
  function glow(g,x,y,r,c,opacity=1,ratio=1){
    g.save();g.translate(x,y);g.scale(1,ratio);g.globalCompositeOperation='screen';g.globalAlpha*=opacity;
    const f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,c);f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(-r,-r,r*2,r*2);g.restore();
  }
  function loop(g,x,y,r,ratio,c,start=0,end=tau){
    const n=Math.ceil(r*(end-start)*1.5);
    for(let i=0;i<=n;i++){const a=start+(end-start)*i/n;dot(g,x+r*Math.cos(a),y+r*ratio*Math.sin(a),c);}
  }
  function glint(g,x,y,c){dot(g,x-1,y,c,3);dot(g,x,y-2,c,1,5);dot(g,x,y,'#fffae0');}
  function seal(g,x,y,r,ratio,accent,metal,points=8){
    // Inlaid compass rose. Interrupted arcs give the edge a worn, tessellated finish.
    g.save();g.globalAlpha=.67;
    for(const [dr,c]of [[3,ink],[2,metal],[-2,ink],[-3,accent],[-9,metal]]){
      for(let i=0;i<16;i++)loop(g,x,y,r+dr,ratio,c,i*tau/16+.022,(i+1)*tau/16-.02);
    }
    const pt=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d*ratio];
    for(let i=0;i<64;i++){const a=tau*i/64;line(g,...pt(a,r-1),...pt(a,r+(i%4?0:3)),i%4?metal:accent);}
    for(let i=0;i<points;i++){
      const a=i*tau/points,tip=pt(a,r-(i%2?14:5)),base=pt(a,5);
      for(const side of [-1,1]){
        const b=pt(a+side*Math.PI/points,Math.max(7,r*.32));
        g.beginPath();g.moveTo(...tip);g.lineTo(...b);g.lineTo(...base);g.closePath();g.fillStyle=side===1?'#1c3c4a':metal;g.fill();
        line(g,...tip,...b,ink);line(g,...base,...b,ink);
      }
    }
    loop(g,x,y,6,ratio,ink);loop(g,x,y,4,ratio,accent);g.restore();
  }
  function ivy(g,x,y,len,seed,cool=false){
    const pal=cool?['#102f38','#165052','#347e6c','#68af88']:['#162939','#22473f','#397052','#82a858'];
    let u=x;
    for(let i=0;i<len;i++){
      if((i+seed)%4===0)u+=Math.sign(Math.sin(i*.33+seed));
      dot(g,u,y+i,pal[0]);if((i+seed)%3)continue;
      const d=(i+seed)%2?1:-1,w=1+Math.floor(2.6*(.5+.5*Math.sin(i*43+seed)));
      dot(g,u+(d>0?1:-w),y+i,pal[1],w,3);dot(g,u+d*w,y+i+2,pal[1],1,2);
      dot(g,u+(d>0?1:-w),y+i,pal[2],w,2);dot(g,u+d*w,y+i,pal[3]);
    }
  }
  function garden(g,x,y,seed,size=1){
    const rand=root.AuroraDungeon.rng(5427+seed*73);
    for(let i=0;i<30*size;i++){
      const u=x+(rand()-.5)*28*size,v=y+(rand()-.5)*7,l=2+rand()*6,dx=(rand()-.5)*10;
      line(g,u,v,u+dx,v-l,'#15343b');line(g,u+1,v-1,u+dx+1,v-l,'#256153');
      dot(g,u+dx,v-l,i%3?'#4e9867':'#92b964',2);if(i%11===0){dot(g,u+dx,v-l-1,'#ffca70');dot(g,u+dx-1,v-l,'#c98059');}
    }
  }
  function banner(g,x,y,slope,h=38,tone=0){
    const colors=[['#411f3d','#712742','#a73b52','#cf5b59'],['#103143','#135060','#19727b','#309d9c'],['#281e44','#443368','#64558d','#8876ac']][tone];
    for(let u=-10;u<=10;u++){
      const v=y+Math.round(u*slope),len=h-Math.floor(Math.abs(u)*.58)-(u===7||u===-4?4:0);
      dot(g,x+u+2,v+2,'#101724aa',1,len);
      dot(g,x+u,v,colors[Math.abs(u)>8?0:Math.sin(u*.78)>0?2:1],1,len);
      if(Math.abs(u)===8)dot(g,x+u,v+1,gold,1,len-4);
      if(u===3||u===-6)dot(g,x+u,v+2,colors[3],1,len-7);
      dot(g,x+u,v+len-3,gold);
      const mid=v+Math.round(h*.4);
      if(Math.abs(u)<=6){
        const span=Math.round(7-Math.abs(u)*1.15);
        dot(g,x+u,mid-span,gold);dot(g,x+u,mid+span,gold);
        if(Math.abs(u)<=3)dot(g,x+u,mid-(3-Math.abs(u)),light,1,7-2*Math.abs(u));
      }
    }
    for(const i of [-1,0,1])line(g,x-13,y-13*slope+i,x+13,y+13*slope+i,[ink,gold,'#6e412e'][i+1]);
    for(const d of [-1,1])dot(g,x+13*d-1,y+13*d*slope-1,light,2,2);
  }
  function ember(g,x,y,t){
    const f=Math.floor(t*9+x)%8;
    glow(g,x,y-5,29,'#ff7925',.4);
    for(let n=0;n<3;n++)for(let i=0;i<12;i++){
      const l=8+Math.sin(f*1.7+n)*2+(n===1?4:0);if(i>l)continue;
      const u=x+(n-1)*3+Math.sin(i*.45+f+n)*i*.16,w=Math.ceil((1-i/l)*2.3);
      dot(g,u-w,y-i,'#f36a26',1+w*2);if(i<l*.76)dot(g,u-w+1,y-i,'#ffbc39',Math.max(1,2*w-1));
    }
    dot(g,x-2,y-3,'#fff9ba',5,4);dot(g,x,y-6,'#ffef89',2,4);
  }
  function urn(g,x,y,small){
    const h=small?12:17;
    for(let i=0;i<h;i++){
      const k=i/h,r=Math.round((small?5:7)*(.56+.45*Math.sin(k*Math.PI))),u=x-r,v=y-i;
      dot(g,u-1,v,ink,2*r+2);dot(g,u,v,'#763b3b',2*r);dot(g,u+1,v,'#b45b40',r+1);dot(g,u+2,v,'#dc8050',2);
      if(i===3||i===h-5){dot(g,u,v,'#814834',2*r);dot(g,u+1,v,'#e7ab5c',r+2);}
    }
    const r=small?4:5;dot(g,x-r-1,y-h-1,ink,2*r+2,4);dot(g,x-r,y-h,'#d58750',2*r,2);dot(g,x-r+1,y-h,'#392235',2*r-2);dot(g,x-r+1,y-h+1,'#ffc477',3);
  }
  function brazier(g,x,y,t){
    for(const [z,w,h,c]of [[0,10,3,ink],[2,9,3,'#465469'],[5,7,2,'#a78655'],[7,5,14,'#253246'],[20,7,3,'#865137'],[22,9,3,'#bb753b'],[25,11,2,ink]]){
      dot(g,x-w,y-z-h,c,w*2,h);dot(g,x-w+1,y-z-h,'#b2ac82',w*2-3);dot(g,x-w+2,y-z-h,'#ffe4a34d',2,h);
    }
    dot(g,x-1,y-18,gold,2,8);dot(g,x-2,y-15,light,4,2);
    ember(g,x,y-27,t);
    for(const i of [-9,-5,5,9]){dot(g,x+i-1,y-31,ink,2,6);dot(g,x+i,y-32,gold,1,4);}
  }
  function pool(g,x,y,rx,ry,seed){
    for(let j=-ry;j<=ry;j++){
      const r=Math.sqrt(1-(j/ry)**2)*rx,lo=Math.round(x-r*(1+.13*Math.sin(j*.74+seed))),w=Math.max(1,Math.round(2*r+Math.sin(j*2)*1.3));
      dot(g,lo-1,y+j,'#122d3c',w+2);dot(g,lo,y+j,j>0?'#285968':'#204858',w);
      if(j%3===0)dot(g,lo+1,y+j,'#548783',Math.ceil(w*.26));
      if(j===1||j===-2)dot(g,x+(j===1?-3:1),y+j,'#71b4b0',Math.ceil(rx*.48));
    }
  }
  root.AuroraLumen={dot,line,glow,glint,loop,seal,ivy,garden,banner,ember,urn,brazier,pool,ink,gold,light};
})(window);

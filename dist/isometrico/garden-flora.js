/* Plantas de vidro e flores de pólen: os quadros vêm de pecas-art.js; aqui ficam o balanço, a luz e o canteiro no piso. */
(function(root){
  'use strict';
  const A=root.AuroraRoomArt,L=root.AuroraLumen,Pc=root.AuroraPecas;
  const P=A.point;
  const luz={teal:['#7cc8b0','#e6f9ce'],gold:['#f2db93','#fff0b5'],violet:['#cf82a7','#fce0cd']};

  function tall(g,o,p,t){
    const q=P(o,p.x,p.y),big=p.big?1:0,tint=p.x%3===0?'violet':p.y%4===0?'gold':'teal',[hue,claro]=luz[tint];
    Pc.put(g,'canteiro',big,q.x,q.y);
    Pc.put(g,`flor-${tint}-${big}`,t?Pc.quadro(t,5,6,(p.x*.31)%1):0,q.x,q.y-6);
    L.glow(g,q.x,q.y-(big?40:29),big?20:15,hue,.17+.04*Math.sin(t*1.3+p.x));
    for(let i=0;i<4;i++){
      const k=(t*.38+i*.26+p.x/9)%1;
      g.save();g.globalAlpha=.55*Math.sin(k*Math.PI);
      g.fillStyle=i%3?hue:claro;
      g.fillRect(Math.round(q.x+Math.sin(p.y+i+k*3)*19),Math.round(q.y-25-22*k),i===1?2:1,1);
      g.restore();
    }
  }
  function bed(g,o,p){
    const {x,y}=p;
    const pos=([a,b])=>[x+a,y+b];
    const rock=[[-27,-12],[-21,-23],[-8,-26],[4,-23],[17,-25],[27,-14],[24,-5],[30,4],[21,16],[19,24],[7,26],[-4,23],[-18,26],[-25,14],[-29,3]];
    A.polygon(g,o,rock.map(pos),'#48474e','#ad8b81');
    A.polygon(g,o,rock.map(([a,b])=>[x+a*.82,y+b*.82]),'#3c2e3e','#734e63');
    for(let i=0;i<12;i++){
      const a=i*2.399,r=7+i%5*4,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      const q=P(o,x+dx,y+dy);
      g.fillStyle=i%3?'#976977':'#c4978d';g.fillRect(Math.round(q.x),Math.round(q.y),1+i%2,1);
    }
    for(const i of [-1,1]){
      A.line(g,o,[[x-17,y+6*i],[x-10,y+3*i],[x-2,y+10*i],[x+13,y+14*i]],'#7c5064');
    }
  }
  function hazard(g,o,p,t){
    const q=P(o,p.x,p.y),act=p.alert?1:p.radius?2:0;
    Pc.put(g,'polen',Math.round((p.bloom||0)*5)*4+(t?Pc.quadro(t,p.alert?9:4.5,4,(p.y*.13)%1):0),q.x,q.y+2);
    if(act)L.glow(g,q.x,q.y-25,19,act===2?'#ef83ab':'#ffbb8b',.25);
    root.AuroraObjectPolish?.hazard(g,o,p,t);
  }
  root.AuroraGardenFlora={tall,bed,hazard};
})(window);

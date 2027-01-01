/* O que se mexe por cima da Montanha do Silêncio: a chama que a Aurora leva, a cabeça do Boneco Esquecido no ar e o sopro do Apaga-Velas.
 * As regras estão em chapter-mountain.js; aqui só se desenha. */
(function(root){
  'use strict';
  const {P,R,F,TAU,h,dot}=root.AuroraDressing.kit,Neve=root.AuroraSnowbound,Room=root.AuroraSnowboundRoom,M=root.AuroraRoomModel,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a),INK='#0a0f1c';
  const rastro=[];
  function chama(g,w,o,t){ // vai um pouco atrás da mão, como lampião em vento
    const H=w.hero;if(!root.AuroraMountain?.levando(w)||H.state==='dead'){rastro.length=0;return;}
    const q=P(o,H.x,H.y),d=M.worldToScreen(H.aimDir||{x:1,y:0}),lado=d.x<-.1?-1:1,x=q.x+lado*13,y=q.y-25+Math.sin(t*3)*1.4,m=rastro[0]||{x:H.x,y:H.y,vx:0};
    const v=P({x:0,y:0},H.x-m.x,H.y-m.y).x;m.vx+=(clamp(v,-3,3)-m.vx)*.12;m.x=H.x;m.y=H.y;rastro[0]=m;
    glow(g,x,y-5,34,'#ff9a3c',.32+.05*Math.sin(t*9));
    const C=['#a8401c','#f08a2c','#ffc45c','#fff4c8'];for(let c=0;c<4;c++){const larg=[5,4,2.6,1.4][c],alto=[14,11,7,4][c];for(let u=0;u<alto;u++){const k=u/alto,b=larg*(1-k)**.6*(k<.2?.7+k*1.5:1),s=Math.sin(t*10+u*.5)*k*2-m.vx*k*3;for(let i=-F(b);i<=b;i++)dot(g,x+i+s,y-u,C[c]);}}
    for(let i=0;i<4;i++){const k=(t*1.2+h(i))%1;g.globalAlpha=1-k;dot(g,x+(h(i,3)-.5)*8-m.vx*k*9,y-9-k*17,C[k<.5?2:1]);}g.globalAlpha=1;
  }
  const bola=new Map(),lerpa=(a,b,k)=>a+(b-a)*k;
  function cabeca(ang){ // balde, cenoura e brasas no lugar dos olhos, em oito giros
    const k=((R(ang/(TAU/8))%8)+8)%8;let c=bola.get(k);if(c)return c;c=document.createElement('canvas');c.width=c.height=34;const g=c.getContext('2d'),a=k*TAU/8,ca=Math.cos(a),sa=Math.sin(a),B=['#58708f','#86a0ba','#b4cadc','#e4f0f8'];
    for(let y=0;y<34;y++)for(let x=0;x<34;x++){const dx=x-16.5,dy=y-16.5,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;let cor=null;const d=Math.hypot(u,v);
      if(d<8.4){const l=(-dx-dy*1.3)*.09+.55;cor=d>7.4?INK:B[clamp(F(l*4),0,3)];if(Math.hypot(u-1.5,v+1.6)<1.7||Math.hypot(u-6,v+1.6)<1.4)cor=INK;}
      if(u>5&&u<14&&Math.abs(v-1)<(14-u)*.3+.3)cor=u>11?'#a8401c':'#f07a2c';
      if(v<-4&&v>-15){const L=lerpa(8.2,5.4,(-v-4)/11),e=Math.abs(u+.5);if(e<L){const i=(u+.5)/L;cor=e>L-1.1||v<-14?INK:v>-6.4?'#1a2230':Math.abs(v+9)<.8?'#6c7888':i<-.35?'#9caab2':i<.3?'#6c7888':'#424c5c';}}
      if(cor){g.fillStyle=cor;g.fillRect(x,y,1,1);}}
    bola.set(k,c);return c;
  }
  function cabecas(g,w,o,t){for(const e of w.enemies){const k=e.cabeca;if(!k||e.dying>=0)continue;const q=P(o,k.x,k.y),z=20+Math.sin(clamp(k.s/190)*Math.PI)*9,s=k.dx-k.dy<0?-1:1;
      g.fillStyle='rgba(4,8,18,.45)';g.beginPath();g.ellipse(q.x,q.y,8,3,0,0,TAU);g.fill();
      {const b=k.volta?-1:1;for(let j=0;j<3;j++)for(let i=14;i>0;i--){const p=P(o,k.x-k.dx*b*i*3.4,k.y-k.dy*b*i*3.4),s=Math.sin(i*.7-t*20+j*2.1)*5;g.globalAlpha=(1-i/15)*.85;dot(g,p.x-1,p.y-z+s+(j-1)*3,i<5?'#ffffff':i<9?'#d4e6f2':'#8cb0cc',3,Math.max(1,3-i/5));}g.globalAlpha=1;}
      g.drawImage(cabeca((t*15*s)%TAU+TAU),R(q.x)-17,R(q.y-z)-17);}}
  function sopros(g,w,o,t){for(const e of w.enemies){if(e.type!=='apagavelas'||e.state!=='sopra'||e.dying>=0||w.battle)continue;const a=Math.atan2(e.dir.y,e.dir.x),q0=P(o,e.x,e.y),frente=clamp(e.t/.22),fim=clamp((e.t-.42)/.2);
      for(let i=0;i<9;i++){const u=t*(2+h(i)*.7)+h(i,2),c=Math.floor(u),b0=a+(h(i,c,4)-.5)*1.15;root.AuroraMec.fita(g,v=>{const r=8+v*96*frente,b=a+(b0-a)*(.35+.65*v)+Math.sin(v*8+i)*.06,q=P(o,e.x+Math.cos(b)*r,e.y+Math.sin(b)*r);return[q.x,q.y-34*(1-v)-6-h(i,5)*9*v];},u-c,{larg:i%3?3.4:5.4,pal:'eco',comp:.5,passos:26,alpha:1-fim});}
      g.globalAlpha=1;glow(g,q0.x+M.worldToScreen(e.dir).x*30,q0.y-24,44,'#7cc4f0',.26*frente*(1-fim));}}
  // Boneco no chão: a neve se junta de novo, em espiral.
  function montes(g,w,o,t){for(const e of w.enemies){if(e.type!=='boneco'||e.dying>=0||!['monte','refaz'].includes(e.state))continue;const q=P(o,e.x,e.y),k=e.state==='refaz'?1:clamp((e.t-1.4)/1.2);if(!k)continue;for(let i=0;i<5;i++)root.AuroraMec.fita(g,v=>{const a=i*1.26+v*4,r=(1-v)*36+3;return[q.x+Math.cos(a)*r,q.y-3+Math.sin(a)*r*.5-v*10];},(t*.9+i/5)%1,{larg:3.6,comp:.45,passos:24,alpha:k});}}
  function live(g,w,o,view,t){montes(g,w,o,t);cabecas(g,w,o,t);sopros(g,w,o,t);if(!w.battle)chama(g,w,o,t);
    if(w.hero.frio>0&&!w.battle){const q=P(o,w.hero.x,w.hero.y);const k=Math.min(1,w.hero.frio);root.AuroraMec.brilhos(g,q.x,q.y,t,3,26,30,{al:k});root.AuroraMec.vapor(g,q.x,q.y+3,t,1,8,.4*k);}}
  root.AuroraMountainArt={live,cabeca};
})(window);

/* A Guardiã da Geleira em cena (peak-boss.js conduz a luta): escolha do quadro, a casca de gelo por cima dela, a luz da lamparina no peito e a
 * neve que se solta do manto. O corpo vem de assets/guardia.png, pintado por tools/battle-frames/guardia.py. */
(function(root){
  'use strict';
  const Sheets=root.AuroraBossSheets,A=root.AuroraBossAtlas.guardia,M=root.AuroraRoomModel,R=Math.round,F=Math.floor,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),h=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-F(s);};
  const FASES=[{name:'Vigília',light:'#8ad4f4',white:'#eafcff'},{name:'Véu Aberto',light:'#b8a0ff',white:'#f8f0ff'},{name:'Grande Frio',light:'#ffc07c',white:'#fff0b8'}];
  const palette=ph=>FASES[(ph||1)-1]||FASES[0];
  const dot=(g,x,y,c,w=1,hh=w)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,hh);},glow=(g,x,y,r,c,a)=>root.AuroraLumen.glow(g,x,y,r,c,a);
  function pick(e,w){
    const C=A.clips,G=root.AuroraPeakBoss.G,ph=w.bossState?.phase||1,t=e.t,time=w.time,s=e.state;
    const at=(k,u)=>{const [a,n]=C[C[k+ph]?k+ph:k];return a+Math.min(n-1,F(clamp(u)*n));},loop=(k,fps,de=0)=>{const [a,n]=C[k+ph];return a+de+F(time*fps)%(n-de);};
    switch(s){
      case'planca':return at('planca',t/G.lanca.prepara);
      case'lanca':return t<G.lanca.n[ph-1]*G.lanca.entre?at('lanca',(t/G.lanca.entre)%1):at('planca',1-(t-G.lanca.n[ph-1]*G.lanca.entre)/.5);
      case'pfenda':return at('pfenda',t/G.fenda.prepara);
      case'presa':{const fim=G.fenda.presa+(ph===3?.5:0);return t>fim-.3?at('pfenda',(fim-t)/.3*.7):loop('presa',11);}
      case'pveu':return at('pveu',t/G.veu.prepara);case'veu':return loop('veu',14);case'fveu':return at('fveu',t/G.veu.fecha);
      case'pfrio':return at('pfrio',t/G.frio.prepara);case'frio':return t<.35?C.frio3[0]+F(t/.35*4):loop('frio',13,4);case'ffrio':return at('ffrio',t/G.frio.fim);
      case'afunda':return at('afunda',t/G.afunda);case'emerge':return at('emerge',t/G.emerge);case'muda':return at('muda',t/G.muda);
      case'stagger':return at('hurt',0);
    }
    return time-e.hitAt<.12?at('hurt',0):loop('idle',9);
  }
  function draw(g,e,q,w,reduced){
    if(e.dying>=0){Sheets.fall('guardia',e,w);return;}
    const L=Sheets.load('guardia');if(!L.ready||e.state==='sumida')return;
    const N=w.room.neve,ph=w.bossState?.phase||1,time=w.time,cor=palette(ph),n=pick(e,w),some=e.state==='afunda'?clamp(e.t/.6):e.state==='emerge'?1-clamp(e.t/.4):0;
    // Ela só troca de lado entre um golpe e outro: no meio dele, o corpo não vira.
    if(e.bossFlip===undefined||['idle','planca','pveu'].includes(e.state)&&e.t<.12)e.bossFlip=M.worldToScreen(e.dir||{x:1,y:0}).x>0;
    const flip=!e.bossFlip,s=flip?-1:1,x=R(q.x)+(e.state==='muda'&&e.t<.9&&!reduced?F(time*38)%2:0),y=R(q.y);
    root.AuroraTurnBattleArt?.shadow(g,x,y,R(30*(1-some)));
    glow(g,x,y-52,54+8*Math.sin(time*2),cor.light,.16*(1-some));
    if(!reduced&&!some)for(let i=0;i<10+ph*5;i++){const k=(time*(.2+.14*h(i))+h(i*7)+h(i*5))%1,u=x+(h(i*3)-.5)*84+Math.sin(time*1.4+i)*7;g.globalAlpha=Math.sin(k*Math.PI)*.85;dot(g,u,ph===3&&i%3===0?y-10-k*70:y-96+k*92,i%3?'#e8f8ff':cor.light,h(i)>.6?2:1);}
    g.globalAlpha=1;Sheets.blit(g,'guardia',n,x,y,flip);
    if(time-e.hitAt<.085){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.75;Sheets.blit(g,'guardia',n,x,y,flip);g.restore();}
    Sheets.mark(w,'guardia',n,x,y,flip,.12);
    if(!some&&e.state!=='presa'){const f=.75+.25*Math.sin(time*7);glow(g,x+s*1,y-58,20,'#ffb45c',(e.state==='frio'?.12:.3+.08*ph)*f);}
    if(e.state==='presa'){const f=.6+.4*Math.sin(time*14);glow(g,x,y-38,30,'#ffd890',.42*f);for(let i=0;i<7;i++){const k=(time*2+h(i))%1;g.globalAlpha=1-k;dot(g,x-s*30+(h(i*3)-.5)*30,y-k*22,'#f0fcff',k<.5?2:1);}g.globalAlpha=1;}
    // A casca: cresce do chão, racha-se com o calor e pinga
    if(N.casca>0&&!some){
      const k=clamp((time-Math.max(w.bossState?.phaseAt??-9,N.cascaVeio??-9)-.9)/.7),c=A.clips.casca,q0=N.calor||0;if(k<=0)return;
      const tine=N.tiniu!==undefined&&time-N.tiniu<.12;g.save();g.globalAlpha=(.74-.3*q0)*(tine?1.25:1);Sheets.blit(g,'guardia',c[0]+Math.min(c[1]-1,F(k*(1-q0*.45)*c[1])),x+(tine?F(time*60)%2:0),y+2,flip);g.restore();
      if(tine)for(let i=0;i<8;i++){const a=i*.785,r=6+(time-N.tiniu)/.12*16;dot(g,x+Math.cos(a)*r,y-46+Math.sin(a)*r,'#ffffff',2);}
      if(q0>0){glow(g,x,y-40,50,'#ff9a4a',.5*q0);for(let i=0;i<14;i++){const u=(time*(1.4+h(i))+h(i*3))%1;g.globalAlpha=q0*(1-u*.6);dot(g,x+(h(i*7)-.5)*70,y-70*h(i)+u*70*h(i),'#b8f0ff',2,3);}for(let i=0;i<8;i++){const u=(time*.9+h(i))%1;g.globalAlpha=q0*(1-u)*.6;dot(g,x+(h(i*9)-.5)*56,y-40-u*50,'#f4f0ec',3,2);}g.globalAlpha=1;}
    }
    if(N.cascaFoi!==undefined&&time-N.cascaFoi<.8){const k=(time-N.cascaFoi)/.8;for(let i=0;i<34;i++){const a=h(i)*TAU,v=34+58*h(i*3),X=x+Math.cos(a)*v*k,Y=y-44+Math.sin(a)*v*.6*k+90*k*k*h(i*5);g.globalAlpha=1-k;dot(g,X,Y,['#ffffff','#b8e8f4','#54a4d4'][i%3],k<.4?4:2,k<.4?5:3);}g.globalAlpha=1;if(k<.3)glow(g,x,y-44,80,'#ffd890',.6*(1-k/.3));}
  }
  root.AuroraGuardia={draw,pick,palette,FASES};
})(window);

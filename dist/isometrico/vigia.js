/* Vigia do Selo e Regente das Raízes em cena (0.53): o corpo vem das folhas pintadas (boss-sheets.js) e aqui ficam a
 * luz, as brasas de cada fase e o impacto dos golpes no chão, com as peças pintadas de strike-fx.js. */
(function (root) {
  'use strict';
  const L=root.AuroraLumen,Sheets=root.AuroraBossSheets,Fx=root.AuroraBattleFx,TAU=Math.PI*2,R=Math.round;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),h=Fx?Fx.hash:n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
  const seals=[
    {name:'Guarda do Selo', light:'#88f2df', white:'#e4fff1', shadow:'#26736f', tones:['#124a4c','#268a84','#56d2c0','#aefff0','#e4fff1','#ffffff']},
    {name:'Convocação dos Ecos', light:'#daa9ff', white:'#fff1ff', shadow:'#795db5', tones:['#34206a','#7048c4','#b286fc','#e8ccff','#fff1ff','#ffffff']},
    {name:'Fúria do Selo', light:'#ff8b7e', white:'#fff1c8', shadow:'#b64875', tones:['#6c1438','#cc3a58','#ff8068','#ffcc98','#fff1c8','#ffffff']},
  ];
  const palette=phase=>seals[(phase||1)-1]||seals[0];
  const dot=(g,x,y,c,w=1,hh=w)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,hh);};

  /* O mesmo teatro para os dois chefes plantados; `o` diz a altura do peito, onde os punhos batem e a peça do efeito. */
  function stage(type,g,e,q,w,reduced,T,o){
    const st=w.bossState||{},phase=st.phase||1,time=w.time,Kit=root.AuroraStrikeFx?.kit,dying=e.dying>=0;
    const wave=time-(st.waveAt??-9),shift=phase>1?time-(st.phaseAt??-9):9,cast=st.cast?clamp(st.cast.t/.85):0,x=R(q.x),y=R(q.y);
    if(root.AuroraStrikeFx&&!stage.ready){stage.ready=true;for(const el of ['earth','glass','water'])root.AuroraStrikeFx.load(el);}
    if(!dying){
      root.AuroraTurnBattleArt?.shadow(g,x,y,o.shade);
      L.glow(g,x,y-o.heart,30+phase*5+cast*20,T[2],(st.cast?.22+.2*cast:.13+.03*Math.sin(time*2.4)));
      if(!reduced&&phase>1)for(let i=0;i<5+phase*4;i++){ // o que se solta dele a cada fase, por trás do corpo
        const k=(time*(.34+.1*phase)+h(i))%1,u=x+(h(i*3)-.5)*o.wide+Math.sin(time*2+i)*5,v=o.falls?y-o.top+k*o.top:y-6-k*(o.top+8);
        if(o.falls&&phase===2&&Kit&&i%3===0)Kit.put(g,'glass','petala',((R(time*8+i*5)%16)+16)%16,u,v);else dot(g,u,v,T[k<.3?3:k<.7?2:1],i%3?1:2);
      }
    }
    if(o.kit)o={...o,...o.kit[phase-1]};
    const drawn=Sheets.draw(type,g,e,q,w,reduced);
    if(dying||reduced||!drawn)return;
    if(st.cast)for(let i=0;i<30;i++){ // a luz do salão é puxada para o peito, em espiral
      const k=(time*1.25+h(i))%1,a=h(i*3)*TAU+k*2.6,r=(1-k)*(34+40*cast);
      dot(g,x+Math.cos(a)*r,y-o.heart+Math.sin(a)*r*.62,T[k<.4?1:k<.75?2:4],k>.7?2:1);
    }
    const blow=(t,sides,n)=>{ // punhos ou raízes no chão: poeira, lascas e um clarão curto
      if(t<0||t>1||!Kit)return;
      for(const s of sides){const px=x+s*o.fist;Kit.estrela(g,px,y-3,t,T,.8);
        Kit.burst(g,o.el,px,y,t,{n:9,v:46,flat:.36,rise:12,life:.7,seed:n+s});if(o.bit)Kit.debris(g,o.el,o.bit,px,y-2,t,{n:7,v:64,up:104,seed:n*3+s,life:.9});
        Kit.sparks(g,px,y-4,t,{n:12,c:T,v:92,up:66,seed:n+s*5});}
    };
    if(!st.cast){blow(wave,[-1,1],3);if(phase===3)blow(wave-.32,[-1],7);}
    if(shift<1&&Kit){const t=shift-.18;Kit.estrela(g,x,y-o.heart,t,T,2.1);Kit.sparks(g,x,y-o.heart,t,{n:44,c:T,v:170,up:60,life:.8,seed:phase,size:2});if(o.bit)Kit.debris(g,o.el,o.bit,x,y-o.heart+16,t,{n:12,v:110,up:120,seed:phase+4,life:.8});
      if(shift<.2)for(let i=0;i<22;i++){const k=shift/.2,a=i/22*TAU;dot(g,x+Math.cos(a)*(1-k)*54,y-o.heart+Math.sin(a)*(1-k)*34,T[3],2);}}
  }
  const GUARD={heart:46,shade:30,fist:29,top:92,wide:92,el:'earth',bit:'pedra'};
  function draw(g,e,q,w,reduced){stage('vigia',g,e,q,w,reduced,palette(w.bossState?.phase).tones,GUARD);}
  root.AuroraVigia={draw,palette,stage,sprite:()=>Sheets.cell('vigia','idle1')};
})(window);

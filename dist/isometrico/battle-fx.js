/* Efeitos da batalha por turnos (0.50), em pixel art nativa: tudo é pintado em pontos inteiros, com
 * rampas de poucos tons e tempos por quadro (nenhum gradiente nem forma lisa). A lente (lens.js) dá o
 * brilho e dobra a resolução. Cada função recebe a posição já na tela e a idade do efeito em segundos. */
(function(root){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),R=Math.round,TAU=Math.PI*2;
  const h=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  const out=k=>1-(1-clamp(k))**3;
  const FIRE=['#6e2030','#b83a2c','#ee6b2c','#ffa53c','#ffdf7e','#fffbe0'],ICE=['#17304f','#3f7fb7','#7cc7e6','#c4f1fb','#f4ffff'];
  const SUN=['#7a4a2a','#d08a3a','#ffc85c','#ffe9a0','#fffdf0'],ARC=['#3a2466','#7a4ec0','#b48aff','#e2ccff','#ffffff'];
  const STEEL=['#5c7f92','#b8dbe4','#ffffff'],TONES={corte:['#c98a4a','#ffd98a','#fffdf0'],brasa:[FIRE[2],FIRE[4],FIRE[5]],gelo:[ICE[1],ICE[3],ICE[4]],luz:[SUN[1],SUN[3],SUN[4]],terra:['#7a5a34','#d8bd7a','#fbf6cf'],vento:['#3f8f7c','#9be8c0','#f2fff6']};
  const dot=(g,x,y,c,s=1,t=s)=>{g.fillStyle=c;g.fillRect(R(x),R(y),s,t);};
  // Risco que afina nas pontas: ponto a ponto, da base clara à ponta escura.
  function ray(g,x,y,a,r0,r1,w,tones,flat=1){
    const c=Math.cos(a),s=Math.sin(a)*flat,n=Math.max(1,r1-r0);
    for(let i=0;i<=n;i++){const k=i/n,ww=Math.max(1,R(w*Math.sin(Math.PI*clamp(k*.9+.08))));
      dot(g,x+c*(r0+i)-ww/2,y+s*(r0+i)-ww/2,tones[k<.45?2:k<.8?1:0],ww);}
  }
  function ring(g,x,y,rx,ry,c,gap=0,seed=0,size=1){
    const n=Math.max(8,R(rx*3.2));g.fillStyle=c;
    for(let i=0;i<n;i++){if(gap&&h(i*3.7+seed)<gap)continue;const a=i/n*TAU;g.fillRect(R(x+Math.cos(a)*rx),R(y+Math.sin(a)*ry),size,1);}
  }
  // Chama pintada linha a linha: base larga, línguas que ondulam, miolo claro.
  function flame(g,x,y,H,W,t,seed=0){
    H=R(H);if(H<2)return;
    for(let r=0;r<H;r++){
      const k=r/H,w=W*Math.pow(1-k,.62)*(.84+.16*Math.sin(r*.5-t*21+seed*5))+(k<.12?-W*.25*(1-k/.12):0);
      if(w<.5)continue;
      const cx=x+Math.sin(r*.17-t*12+seed*3)*k*W*.5,yy=R(y-r);
      dot(g,cx-w,yy,FIRE[1],R(w*2)+1,1);
      if(w>1.2)dot(g,cx-w*.74,yy,FIRE[2],R(w*1.48)+1,1);
      if(k<.78&&w>1.6)dot(g,cx-w*.5,yy,FIRE[3],R(w)+1,1);
      if(k<.5&&w>2)dot(g,cx-w*.26,yy,FIRE[4],R(w*.52)+1,1);
      if(k<.26&&w>3)dot(g,cx-w*.12,yy,FIRE[5],Math.max(1,R(w*.24)),1);
    }
    for(let i=0;i<4;i++){const k=(t*1.9+i*.27+h(seed+i))%1;dot(g,x+(h(seed*3+i)-.5)*W*2.4,y-H*.6-k*H*.8,FIRE[k<.5?4:2]);}
  }
  function crystal(g,x,y,H,W,lean){
    H=R(H);for(let r=0;r<=H;r++){
      const k=r<H*.25?.7+.3*r/(H*.25):1-(r-H*.25)/(H*.75+1),w=Math.max(0,R(W*k)),cx=R(x+lean*r),yy=R(y-r);
      dot(g,cx-w-1,yy,ICE[0],w*2+3,1);if(w){dot(g,cx-w,yy,ICE[2],w,1);dot(g,cx+1,yy,ICE[1],w,1);if(w>2)dot(g,cx-w+1,yy,ICE[3],Math.max(1,R(w*.4)),1);}
      dot(g,cx,yy,r>H*.4?ICE[4]:ICE[3]);
    }
  }
  function page(g,x,y,k,c='#efe2c4'){ // folha de papel girando: quatro quadros
    const q=((k%4)+4)%4|0;dot(g,x-2,y-(q===1?1:2),'#3a2c30',q===2?3:6,q===1?3:5);
    dot(g,x-1,y-(q===1?0:1),c,q===2?1:4,q===1?1:3);if(q!==2)dot(g,x-1,y-(q===1?0:1),'#fffbe6',4,1);if(q===0)dot(g,x,y+1,'#a08b62',2,1);
  }
  const RUNES=['1110101101010','0101110100101','1001011110010','1100011010111','0110100111001','1011100101100'];
  function rune(g,x,y,k,c){const b=RUNES[k%6];g.fillStyle=c;for(let i=0;i<13;i++)if(b[i]==='1')g.fillRect(R(x)+i%3,R(y)+(i/3|0),1,1);}

  const FX={
    // Estrela de impacto no corpo do inimigo: clarão de um quadro, pontas que abrem e fagulhas com peso.
    hit(g,q,f,t){
      const T=TONES[f.type]||TONES.corte,k=t/.42,big=(f.crit?1.5:1)*(f.heavy?1.25:1),a0=h(f.seed)*TAU;
      if(t<.05){for(let r=0;r<9*big;r++)dot(g,q.x-9*big+r,q.y-r,'#ffffff',R((9*big-r)*2),1),dot(g,q.x-9*big+r,q.y+r,'#ffffff',R((9*big-r)*2),1);}
      const n=f.crit?10:7;
      if(k<.75)for(let i=0;i<n;i++){const a=a0+i/n*TAU,l=(i%2?17:29)*big*(.7+.5*h(f.seed+i)),e=out(k*1.5);ray(g,q.x,q.y,a,3+l*e*.75*(k>.25?1:.4),3+l*e,(1-k)*(i%2?2:3.4)*big,T,.86);}
      if(k<.6)ring(g,q.x,q.y,6+30*out(k*1.4)*big,(6+30*out(k*1.4)*big)*.8,T[1],k*.8,f.seed,k<.25?2:1);
      for(let i=0;i<(f.crit?22:13);i++){const a=h(f.seed+i*2.3)*TAU,v=(50+h(f.seed+i)*95)*big,x=q.x+Math.cos(a)*v*t,y=q.y+Math.sin(a)*v*t*.8-26*t+190*t*t;
        if(k<.9)dot(g,x,y,T[k<.35?2:k<.65?1:0],i%4===0&&k<.5?2:1);}
      if(f.type==='gelo')for(let i=0;i<6;i++){const a=h(i+f.seed)*TAU,r=8+k*30;dot(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r-6*k,ICE[4],3,1);dot(g,q.x+Math.cos(a)*r+1,q.y+Math.sin(a)*r-1-6*k,ICE[3],1,3);}
    },
    // Labaredas que brotam em roda do alvo (Giro da Brasa).
    blaze(g,q,f,t){
      const n=f.boss?9:5,w=f.boss?56:20,up=out(t/.1)*(1-clamp((t-.42)/.4));
      for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,d=Math.abs(u)*.08,e=clamp((t-d)/.1)*up;
        flame(g,q.x+u*w,q.y+4-Math.sqrt(1-u*u)*-4,(f.boss?58:32)*(.55+.45*h(i*3+f.seed))*e,(f.boss?13:7)*(.75+.5*h(i+f.seed)),t+i,i+f.seed);}
      for(let i=0;i<20;i++){const k=(t*1.5+h(i+f.seed))%1;if(t<.8)dot(g,q.x+(h(i*5+f.seed)-.5)*w*2.4+Math.sin(t*8+i)*3,q.y-k*(f.boss?100:55),FIRE[k<.4?5:k<.7?3:1],i%5?1:2);}
      if(t<.5)ring(g,q.x,q.y+3,(f.boss?70:28)*out(t/.3),(f.boss?24:11)*out(t/.3),FIRE[3],t*1.4,f.seed,2);
    },
    // Gelo que corre pelo chão até o alvo e o prende num buquê de cristais (Sopro Boreal).
    ice(g,q,f,t,p){
      const from=p(f.x,f.y),dx=q.x-from.x,dy=q.y-from.y,L=Math.hypot(dx,dy),N=R(L/11);
      for(let i=2;i<N;i++){const k=i/N,born=k*.11,a=t-born,x=from.x+dx*k+(h(i+f.seed)-.5)*9,y=from.y+dy*k+(h(i*3+f.seed)-.5)*6;
        if(a<0||a>.5)continue;const s=out(a/.07)*(1-clamp((a-.3)/.16));crystal(g,x,y,(7+h(i)*10)*s,1.6+h(i*2)*1.4,(h(i*7)-.5)*.5);}
      const a=t-.11;if(a<0)return;
      const n=f.boss?11:6,w=f.boss?58:19,s=out(a/.09)*(a<.62?1:0);
      if(a<.62)for(let i=0;i<n;i++){const j=(i*7)%n,u=(j+.5)/n*2-1;crystal(g,q.x+u*w,q.y+6-Math.abs(u)*5+(i%2)*3,(f.boss?46:27)*(1.1-Math.abs(u)*.6)*(.7+.5*h(j+f.seed))*s,(f.boss?5:3.4)*(.7+.5*h(j*3)),u*.32);}
      else for(let i=0;i<34;i++){const b=a-.62,v=30+h(i)*80,an=h(i*3.3)*TAU,x=q.x+(h(i*2)-.5)*w*2+Math.cos(an)*v*b,y=q.y-h(i*5)*(f.boss?42:24)-30*b+Math.sin(an)*v*b*.6+170*b*b;if(b<.4)dot(g,x,y,ICE[2+i%3],i%4?1:2,i%3?2:1);}
      for(let i=0;i<16;i++){const k=(a*.9+h(i))%1;dot(g,q.x+(h(i*4)-.5)*w*2.6+Math.sin(a*5+i)*4,q.y-k*64,ICE[3+i%2],i%5?1:2,1);}
    },
    // Coluna de luz da Alvorada sobre cada inimigo.
    pillar(g,q,f,t){
      const k=clamp(t/.55),w=(f.boss?24:13)*(k<.2?out(k/.2):1-((k-.2)/.8)**2);
      const H=230;for(let i=-R(w);i<=w;i++){const u=Math.abs(i)/Math.max(1,w);
        for(let y=0;y<H;y+=1+(u>.6?1:0)){const s=(y*3+i*7+R(t*340))%11;if(u>.72&&s>4||u>.4&&s>7)continue;dot(g,q.x+i,q.y+3-y-Math.sqrt(1-u*u)*-3,SUN[u<.16?4:u<.42?(s>8?4:3):u<.7?2:1]);if(y>150&&u>.3)y+=2;}}
      ring(g,q.x,q.y+3,w*1.6+14*out(k),(w*1.6+14*out(k))*.36,SUN[3],k*.7,f.seed,2);
      for(let i=0;i<18;i++){const r=(t*1.7+h(i+f.seed))%1;dot(g,q.x+(h(i*3)-.5)*w*3.4,q.y-r*110,SUN[2+i%3],1,2+i%3);}
    },
    // Pancada no chão: laje trincada, pedras saltando e cortina de poeira.
    slam(g,q,f,t){
      const k=clamp(t/.8);g.globalAlpha=1-clamp((t-.5)/.3);
      for(let i=0;i<9;i++){let a=i/9*TAU+h(i+f.seed)*.5,x=q.x,y=q.y+2;const L=(16+h(i*2+f.seed)*26)*out(t/.1);for(let d=0;d<L;d++){a+=(h(i*31+d)-.5)*.5;x+=Math.cos(a);y+=Math.sin(a)*.5;dot(g,x,y,'#101826');if(d%3)dot(g,x,y+1,'#8fa9b2');}}
      for(let i=0;i<16;i++){const a=h(i+f.seed)*TAU,v=30+h(i*3)*60,x=q.x+Math.cos(a)*v*t,z=(70+h(i*7)*70)*t-250*t*t;if(z<0)continue;const s=1+i%3;dot(g,x-1,q.y+Math.sin(a)*v*t*.45-z-1,'#131e2b',s+2);dot(g,x,q.y+Math.sin(a)*v*t*.45-z,i%2?'#7a90a2':'#4f6272',s);}
      FX.dust(g,q,{...f,big:1.7},t);g.globalAlpha=1;
    },
    dust(g,q,f,t){
      const k=t/.6,b=f.big||1;if(k>=1)return;
      for(let i=0;i<16;i++){const a=i/16*TAU,r=(8+26*out(k))*b*(.8+.4*h(i+f.seed)),s=R((4+3*h(i*3))*(1-k)*b*.8);if(s<1)continue;
        const x=q.x+Math.cos(a)*r,y=q.y+2+Math.sin(a)*r*.4-6*k*b;dot(g,x-s/2,y-s/2,'#5f7682',s,s-1||1);if(s>2){dot(g,x-s/2+1,y-s/2-1,'#93aab0',s-2,1);dot(g,x-s/2,y-s/2,'#b9c8c4',R(s/2),1);}}
    },
    // Defesa no tempo: escudo de losangos que se estilhaça para os lados.
    ward(g,q,f,t){
      const k=t/.45;if(k>=1)return;const y=q.y-20,s=9+13*out(k*1.6);
      for(let r=-s;r<=s;r++){const w=s-Math.abs(r);if(k<.22)dot(g,q.x+8-w,y+r,SUN[4],R(w*2)+1,1);else{dot(g,q.x+8-w,y+r,SUN[3],k<.5?2:1,1);dot(g,q.x+8+w,y+r,SUN[2],k<.5?2:1,1);}}
      for(let i=0;i<14;i++){const a=-.9+h(i+f.seed)*1.8,v=60+h(i*3)*90;ray(g,q.x+10,y,a,v*t,v*t+7*(1-k),2*(1-k),TONES.luz);}
    },
    // Tomo caindo em brasa arcana: sombra, mira no chão, rastro e explosão de páginas.
    tome(g,q,f,t,p,tome){
      const big=f.big,fall=clamp(t/f.hit);
      if(t<f.hit){
        const z=190*(1-fall*fall),r=4+fall*(big?15:10),x=q.x-(1-fall)*-46,y=q.y-z;
        ring(g,q.x,q.y+1,r*1.5,r*.62,fall>.6?'#ffcf6a':'#b48aff',.25,R(t*20));dot(g,q.x-r*.7,q.y,'rgba(8,8,24,.5)',R(r*1.4),2);
        for(let i=0;i<20;i++){const b=i*2.6,s=Math.max(1,R((big?5:4)*(1-i/20)));dot(g,x+b*.42*(1-fall*.4)+(h(i+R(t*30))-.5)*3-s/2,y-b-s/2,i<4?ARC[4]:i<9?FIRE[4]:i<14?FIRE[3]:ARC[1],s);}
        tome(g,R(x)-(big?5:3),R(y)-(big?6:4),(f.x|0)+R(t*16),big);
      }else{
        const a=t-f.hit,k=clamp(a/(f.life-f.hit));
        if(a<.04){dot(g,q.x-9,q.y-16,'#fff',18,18);}
        for(let i=0;i<8;i++)ray(g,q.x,q.y-3,-Math.PI*(i+.5)/8,4+34*out(k)*(k>.3?.8:.2),4+(big?42:30)*out(k*1.3),(1-k)*3,[ARC[1],ARC[3],ARC[4]],.9);
        ring(g,q.x,q.y+1,(big?40:26)*out(k),(big?15:10)*out(k),FIRE[4],k*.7,f.x|0,2);
        for(let i=0;i<7;i++){const s=h(i+f.x)*TAU,v=34+h(i*3)*44;page(g,q.x+Math.cos(s)*v*a*1.5,q.y-8-70*a*(.6+h(i))+150*a*a,R(a*14)+i,i%3?'#efe2c4':'#ffd98a');}
        for(let i=0;i<12;i++){const s=h(i*2+f.x)*TAU,v=60+h(i)*60;dot(g,q.x+Math.cos(s)*v*a,q.y-4+Math.sin(s)*v*a*.5-30*a,i%2?FIRE[4]:ARC[2],k<.5?2:1);}
      }
    },
    // Trava quebrada: cacos do ícone e um risco de luz.
    shatter(g,q,f,t){const T=TONES[f.type]||TONES.corte,k=t/.6;if(k<.18)dot(g,q.x-6,q.y-6,'#ffffff',12);
      for(let i=0;i<12;i++){const a=i*.53+.4,v=26+h(i)*46,x=q.x+Math.cos(a)*v*t,y=q.y+Math.sin(a)*v*t*.8-18*t+120*t*t;dot(g,x-1,y-1,'#1a1220',4);dot(g,x,y,T[i%3],2);}
      if(k<.5)for(const a of [0,1.57,3.14,4.71])ray(g,q.x,q.y,a,2,4+20*out(k*2),(1-k*2)*3,T);},
  };
  const WELL={rx:31,ry:15}; // boca do poço da cisterna: a água não passa da mureta
  const WATER=['#1c4c5c','#3f8c98','#8fd6d6','#d8fbf4','#ffffff'];
  // Coluna d'água de quem mergulha ou emerge: coroa que abre, pingos com peso e anéis na superfície.
  FX.splash=(g,q,f,t)=>{
    const k=t/.7,b=f.big||1;if(k>=1)return;
    for(let i=0;i<3;i++){const r=f.well?Math.min(WELL.rx-1,10+44*out(k*1.2-i*.16)):(10+44*out(k*1.2-i*.16))*b;if(k>i*.12)ring(g,q.x,q.y-3,r,r*(f.well?.47:.42),WATER[i?1:3],k*.8+i*.1,i,k<.4&&!i?2:1);}
    // Línguas d'água que abrem para fora, afinam e caem: as do meio sobem mais.
    if(k<.7)for(let i=0;i<11;i++){const u=(i-5)/5+(h(i+f.seed)-.5)*.16,e=k/.7,H=(20+30*(1-Math.abs(u)))*b*Math.sin(Math.PI*clamp(e*.92+.06))*(.6+.6*h(i*3+f.seed)),x=q.x+u*(13+9*e)*b;
      for(let y=0;y<H;y++){const v=y/H,w=Math.max(1,R((1-v)*3.4*b*(1-e*.5))),xx=x+u*(v*v*17+e*9)*b,yy=q.y-3-y+(e>.5?v*(e-.5)*16:0);if(e>.45&&h(i*7+y)<(e-.45)*1.5)continue;
        dot(g,xx-w/2,yy,WATER[v>.84?4:v>.55?3:v>.2?2:1],w,1);if(w>2&&v<.5)dot(g,xx-w/2,yy,WATER[3]);}}
    for(let i=0;i<30;i++){const a=-Math.PI*(.12+.76*h(i+f.seed)),v=(60+h(i*3)*100)*b,x=q.x+Math.cos(a)*v*t,y=q.y-6+Math.sin(a)*v*t+230*t*t;if(y<q.y+6)dot(g,x,y,WATER[2+i%3],i%4?1:2,k<.4?2:1);}
  };
  // Bola d'água cuspida em arco: nasce na boca, deixa rastro de gotas e estoura no alvo.
  FX.jet=(g,q,f,t,p)=>{
    const a=p(f.x,f.y),b=p(f.tx,f.ty),sx=a.x-44,sy=a.y-66,ex=b.x,ey=b.y-16,k=clamp(t/f.hit);
    const at=u=>[sx+(ex-sx)*u,sy+(ey-sy)*u-Math.sin(u*Math.PI)*22];
    if(t<f.hit){
      ring(g,b.x,b.y+1,5+9*k,2+4*k,k>.6?'#d8fbf4':'#4fa0aa',.25,R(t*20));
      for(let i=14;i>0;i--){const u=k-i*.02;if(u<0)continue;const [x,y]=at(u);dot(g,x+(h(i+R(t*30))-.5)*4,y+(h(i*2+R(t*30))-.5)*4,WATER[i<5?3:i<10?2:1],i<6?3:i<11?2:1);}
      const [x,y]=at(k);for(let r=-5;r<=5;r++){const s=R(Math.sqrt(30-r*r)+Math.sin(t*40+r));dot(g,x-s-1,y+r,'#0f2c38',s*2+2,1);dot(g,x-s,y+r,WATER[r<-1?3:r<2?2:1],s*2,1);}dot(g,x-3,y-3,WATER[4],3,2);
    }else FX.splash(g,{x:b.x,y:b.y},{seed:f.seed,big:.62},t-f.hit);
  };
  // Clarão do lampião: fagulhas se juntam sobre o alvo e estouram em cruz de luz.
  FX.flash=(g,q,f,t)=>{
    const B=f.big?1.5:1,y=q.y-18;
    if(t<f.hit){const k=t/f.hit;for(let i=0;i<16;i++){const a=i/16*TAU+k*2,r=(1-k)*42*B+3;dot(g,q.x+Math.cos(a)*r,y+Math.sin(a)*r*.7,SUN[k<.5?2:4],k>.5?2:1);}ring(g,q.x,q.y+1,20*B*(1-k)+4,8*B*(1-k)+2,SUN[3],.3,R(t*20));return;}
    const k=(t-f.hit)/((f.life||.75)-f.hit);
    if(k<.12)for(let r=-R(13*B);r<=13*B;r++)dot(g,q.x-(13*B-Math.abs(r)),y+r,'#ffffff',R((13*B-Math.abs(r))*2)+1,1);
    for(let i=0;i<8;i++)ray(g,q.x,y,i*TAU/8+.2,4+20*k*B,(i%2?24:48)*B*out(k*2)+4,(1-k)*(i%2?3:5),[SUN[1],SUN[3],SUN[4]],.86);
    ring(g,q.x,q.y+1,44*B*out(k),17*B*out(k),SUN[3],k*.8,f.seed,k<.4?2:1);
    for(let i=0;i<20;i++){const a=h(i+f.seed)*TAU,v=(40+80*h(i*3))*B,s=t-f.hit;dot(g,q.x+Math.cos(a)*v*s,y+Math.sin(a)*v*s*.8+60*s*s,SUN[k<.5?4:2],i%4?1:2);}
  };
  // Círculo de runas no chão, embaixo do conjurador: dois anéis, estrela e letras que giram.
  function circle(g,q,r,t,grow,tones=ARC){
    const f=.4,rx=r*grow,e=t*.9;if(rx<3)return;
    ring(g,q.x,q.y,rx,rx*f,tones[2],0,0,2);ring(g,q.x,q.y,rx*.93,rx*f*.93,tones[1]);ring(g,q.x,q.y,rx*.68,rx*f*.68,tones[2],.12,R(t*6));
    const pt=i=>[q.x+Math.cos(e+i*TAU/6)*rx*.68,q.y+Math.sin(e+i*TAU/6)*rx*f*.68];
    for(let i=0;i<6;i++){const [ax,ay]=pt(i),[bx,by]=pt(i+2),n=Math.max(1,Math.hypot(bx-ax,by-ay));for(let j=0;j<n;j++)if((j+R(t*20))%7)dot(g,ax+(bx-ax)*j/n,ay+(by-ay)*j/n,tones[1]);}
    for(let i=0;i<12;i++){const a=-e*.7+i/12*TAU;rune(g,q.x+Math.cos(a)*rx*.81-1,q.y+Math.sin(a)*rx*f*.81-2,i,i%3===R(t*3)%3?tones[4]:tones[3]);}
    for(let i=0;i<16;i++){const k=(t*.55+h(i))%1,a=h(i*3.1)*TAU;g.globalAlpha=1-k;if(i%3)dot(g,q.x+Math.cos(a)*rx*.9,q.y+Math.sin(a)*rx*f*.9-k*62,tones[3],1,3);else rune(g,q.x+Math.cos(a)*rx*.85,q.y+Math.sin(a)*rx*f*.85-k*70,i,tones[3]);}
    g.globalAlpha=1;
  }
  // O que gira em volta de alguém: a metade de trás da volta fica escondida pelo corpo, a da frente passa por cima.
  // draw(g, frente) pinta só a metade pedida; quem é a Aurora, o companheiro ou o inimigo (room-scene.js guarda como desenhá-los).
  const VW=340,VH=290;let telas=null;
  function volta(g,quem,cx,cy,draw){
    telas||=[0,1].map(()=>{const c=document.createElement('canvas');c.width=VW;c.height=VH;return c.getContext('2d');});
    const [tras,corpo]=telas,x0=R(cx)-VW/2,y0=R(cy)-190,figura=root.AuroraIso?.corpos?.get(quem);
    for(const k of telas){k.setTransform(1,0,0,1,0,0);k.globalAlpha=1;k.globalCompositeOperation='source-over';k.imageSmoothingEnabled=false;k.clearRect(0,0,VW,VH);k.translate(-x0,-y0);}
    draw(tras,false);
    if(figura){corpo.save();figura(corpo);corpo.restore();tras.setTransform(1,0,0,1,0,0);tras.globalAlpha=1;tras.globalCompositeOperation='destination-out';tras.drawImage(corpo.canvas,0,0);}
    g.drawImage(tras.canvas,x0,y0);draw(g,true);
  }
  // Metade de um círculo no chão, para usar dentro de volta().
  function meia(g,cy,frente,draw){g.save();g.beginPath();g.rect(-2000,frente?R(cy):-2000,6000,frente?4000:2000+R(cy));g.clip();draw();g.restore();}
  root.AuroraBattleFx={volta,meia,FX,circle,flame,crystal,page,rune,ring,ray,dot,hash:h,FIRE,ICE,SUN,ARC,WATER,WELL,life:{hit:.42,blaze:.85,ice:1.15,pillar:.55,slam:.8,dust:.6,ward:.45}};
})(window);

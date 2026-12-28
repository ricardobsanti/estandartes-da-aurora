/* Desenho dos companheiros (0.52): quadros de pixel art pintados por tools/battle-frames/pets.py
 * (assets/companheiros.png: uma linha por companheiro, desenhado olhando para a direita) e os efeitos de
 * cada elemento, em pontos inteiros. Usado no Pátio, na exploração e na batalha por turnos. */
(function(root){
  'use strict';
  const Pets=root.AuroraPets,src=document.currentScript?.src||location.href;
  const W=66,H=55,AX=33,AY=44,CLIPS={idle:[0,6],walk:[6,6]};
  // Golpes e apoio (assets/companheiros-golpes.png): 0 a 15, o golpe; 16 a 25, o apoio. Quem escolhe o quadro é companion-moves.js.
  const G={w:88,h:75,ax:44,ay:57};
  const TAU=Math.PI*2,R=Math.round,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const h=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  const dot=(g,x,y,c,s=1,t=s)=>{g.fillStyle=c;g.fillRect(R(x),R(y),s,t);};
  let sheet=null,moves=null,movesReady=false,ready=false,waiting=null;const vultos={};
  function load(){
    if(!moves){moves=new Image();moves.onload=()=>{movesReady=true;};moves.src=new URL('assets/companheiros-golpes.png?v=0.58.0',src).href;}
    return waiting||=new Promise(done=>{sheet=new Image();sheet.onload=()=>{ready=true;done(true);};sheet.onerror=()=>done(false);
      sheet.src=new URL('assets/companheiros.png?v=0.58.0',src).href;});
  }
  // Voam ou flutuam: a sombra fica no chão, menor, e o corpo balança.
  const FLY={brisa:5,espira:3};
  function frame(p,time,still){
    const loop=(id,fps)=>CLIPS[id][0]+(still?0:Math.floor(time*fps)%CLIPS[id][1]);
    if(p.moving)return CLIPS.walk[0]+Math.floor((p.walk||0)/9)%CLIPS.walk[1];
    return loop('idle',7);
  }
  function shadow(g,x,y,rx){for(let r=0;r<2;r++){g.fillStyle=r?'rgba(4,10,22,.34)':'rgba(4,10,22,.24)';const w=rx-r*4,b=w*.36;for(let j=-R(b);j<=b;j++){const s=R(w*Math.sqrt(Math.max(0,1-(j/b)**2)));g.fillRect(R(x)-s,R(y)+j,s*2,1);}}}
  // Silhueta do companheiro numa cor só, para os vultos de quem passa depressa (feita uma vez por companheiro).
  function vulto(id){
    if(vultos[id])return vultos[id];const c=vultos[id]=document.createElement('canvas');c.width=moves.width;c.height=G.h;const q=c.getContext('2d');
    q.drawImage(moves,0,-Pets.PETS[id].row*G.h);q.globalCompositeOperation='source-in';q.fillStyle=Pets.ELEMENTS[Pets.PETS[id].element].tones[3];q.fillRect(0,0,c.width,c.height);return c;
  }
  // place: leva um ponto do chão à tela (os vultos ficam onde o corpo passou).
  function draw(g,p,x,y,time,still=false,place=null){
    if(!ready&&!p.fairy){load();return;}
    if(place&&movesReady&&!still)for(const e of p.echo||[]){if(e.frame==null)continue;const q=place(e.x,e.y),k=1-e.age/.2;
      g.save();g.imageSmoothingEnabled=false;g.globalAlpha=.42*k;g.translate(R(q.x),R(q.y-e.z));if(e.face<0)g.scale(-1,1);g.drawImage(vulto(p.id),e.frame*G.w,0,G.w,G.h,-G.ax,-G.ay,G.w,G.h);g.restore();}
    if(p.hide)return;
    const pet=Pets.PETS[p.id],T=Pets.ELEMENTS[pet.element].tones;
    x=R(x);y=R(y);
    if(p.fairy){fairy(g,p,x,y,time,still);return;}
    const born=clamp((p.born??1)/.32),lift=R((p.z||0)+(FLY[p.id]&&!still?Math.sin(time*2.6)*1.2:0));
    shadow(g,x,y,Math.max(6,(FLY[p.id]?12:14)*(born<1?born:1)-(p.z||0)*.1));
    if(born<1)for(let i=0;i<10;i++){const k=1-born,a=h(i)*TAU,r=4+20*k*h(i*3);dot(g,x+Math.cos(a)*r,y-12+Math.sin(a)*r*.7-6*k,T[3+i%3],i%3?1:2);}
    if(born<.35)return;
    const golpe=p.state==='strike'&&movesReady,n=golpe?p.frame:frame(p,time,still),row=pet.row;
    g.save();g.imageSmoothingEnabled=false;g.translate(x,y-lift);if(p.face<0)g.scale(-1,1);
    if(golpe)g.drawImage(moves,n*G.w,row*G.h,G.w,G.h,-G.ax,-G.ay,G.w,G.h);else g.drawImage(sheet,n*W,row*H,W,H,-AX,-AY,W,H);
    g.restore();
  }
  /* A fada: corpo de luz, quatro asas que batem e pó que cai. (x, y) são os pés da Aurora na tela. */
  // Asa direita em três posições (a esquerda é o espelho): w, luz; m, borda.
  const WING=[['....ww.','...wwm.','..wwwm.','..wwm..','.www...','.ww....','.......','.wm....','..w....'],
    ['.......','.......','....wwm','..wwwwm','.wwwwm.','.www...','.wm....','..wm...','.......'],
    ['.......','.......','.......','.ww....','.wwww..','..wwwwm','.wm.wwm','.wwm...','..w....']];
  function fairy(g,p,x,y,time,still){
    const C=Pets.PETS[p.id].light,fx=R(x+p.ox),fy=R(y-p.oy),wing=WING[still?0:[0,1,2,1][Math.floor(time*20)%4]];
    if(!still)for(const q of p.trail){const k=q.t/.75;if(k>.92)continue;dot(g,x+q.x+Math.sin(q.s*2.4+q.t*6)*1.6,y-q.y+k*k*13,C[k<.3?3:k<.6?1:0],q.s%3===0&&k<.5?2:1);}
    // Halo em trama de pontos: cheio perto do corpo, ralo na borda; respira devagar.
    const r=10.5+(still?0:Math.sin(time*4)*.9);
    for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const d=Math.hypot(i,j);if(d>r||d>6&&(fx+i+fy+j&1)||d>8.6&&(fy+j&1))continue;g.globalAlpha=d<=6?.34:.26;dot(g,fx+i,fy+j,C[d<=6?1:0]);}
    g.globalAlpha=.88;
    for(const side of [-1,1])wing.forEach((row,j)=>{for(let i=0;i<7;i++)if(row[i]!=='.')dot(g,fx+side*(i+2),fy-6+j,C[row[i]==='w'?2:1]);});
    g.globalAlpha=1;
    dot(g,fx-1,fy-3,C[1],3,7);dot(g,fx-3,fy-1,C[1],7,3);dot(g,fx-2,fy-2,C[1],5,5);dot(g,fx-1,fy-2,C[2],3,5);dot(g,fx-2,fy-1,C[2],5,3);dot(g,fx-1,fy-1,C[3],3);
    if(!still&&Math.sin(time*2.3+3)>.93){dot(g,fx-6,fy,C[3],13,1);dot(g,fx,fy-6,C[3],1,13);}
  }
  // Retrato de 24 px da fila de turnos e do menu.
  const FACE={emberling:[34,19],fuligem:[31,9],nivea:[33,9],espira:[29,19],brisa:[31,15],rajada:[32,8],seixo:[34,19],musgo:[29,21]};
  const faces=new Map();
  function face(id){
    let c=faces.get(id);if(c?.done)return c;
    if(!c){c=document.createElement('canvas');c.width=c.height=24;faces.set(id,c);}
    if(!ready){load();return c;}
    const g=c.getContext('2d'),T=Pets.ELEMENTS[Pets.PETS[id].element].tones,[x,y]=FACE[id];
    g.fillStyle='#141a30';g.fillRect(0,0,24,24);g.globalAlpha=.4;g.fillStyle=T[1];
    for(let j=0;j<24;j++)for(let i=j&1;i<24;i+=2)if(Math.hypot(i-12,j-11)<11)g.fillRect(i,j,1,1);
    g.globalAlpha=1;g.imageSmoothingEnabled=false;
    g.drawImage(sheet,x,Pets.PETS[id].row*H+y,24,24,0,0,24,24);
    c.done=true;return c;
  }
  // Cartão da Incubadora: o companheiro inteiro, animado, num canvas de 66×55.
  function portrait(canvas,id,time=0,state='idle'){
    if(canvas.width!==W){canvas.width=W;canvas.height=H;}
    const g=canvas.getContext('2d');g.clearRect(0,0,W,H);
    draw(g,{id,state,t:0,face:1,z:0},AX,AY,time);
  }

  /* ---------- Efeitos por elemento ---------- */
  // Projétil do golpe à distância, de a até b (pontos de tela). k: 0 a 1 no voo; depois, a de estouro.
  function shot(g,element,a,b,k,after=0,seed=0,big=1){
    const T=Pets.ELEMENTS[element].tones,arc=element==='earth'?26:element==='fire'?10:4;
    const at=q=>({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q-Math.sin(q*Math.PI)*arc});
    if(k<1){
      const q=at(k),L=Math.hypot(b.x-a.x,b.y-a.y)||1,ux=(b.x-a.x)/L,uy=(b.y-a.y)/L;
      if(element==='water'){ // jato: fio contínuo com cristas que correm
        for(let i=0;i<L*Math.min(k,.55);i++){const u=k-i/L,p=at(Math.max(0,u)),w=Math.max(1,R((3.4*big)*(1-i/(L*.6))+Math.sin(i*.6-k*30)));dot(g,p.x-w/2,p.y-w/2,T[i<4?5:i%7<3?4:i%7<5?3:2],w);}
        for(let i=0;i<8;i++){const p=at(Math.max(0,k-h(i+seed)*.4));dot(g,p.x+(h(i*3)-.5)*10,p.y+(h(i*5)-.5)*8,T[4]);}
      }else if(element==='wind'){ // lâminas de ar em meia-lua
        for(let j=0;j<3;j++){const p=at(Math.max(0,k-j*.12)),r=(9-j*2)*big;for(let i=-7;i<=7;i++){const v=i/7*1.2,c=Math.cos(v)*r-r*.5,s=Math.sin(v)*r;dot(g,p.x+ux*c-uy*s,p.y+uy*c+ux*s,T[Math.abs(i)<4?5-j:3-Math.min(j,1)],Math.abs(i)<4&&j<2?2:1);}}
      }else{
        for(let i=12;i>0;i--){const p=at(Math.max(0,k-i*.028)),s=Math.max(1,R(4*big*(1-i/13)));dot(g,p.x+(h(i+seed+R(k*40))-.5)*4-s/2,p.y+(h(i*3+seed)-.5)*3-s/2,element==='earth'?(i%4?T[1]:T[4]):T[i<4?4:i<8?3:1],s);}
        const s=R(3*big);for(let r=-s;r<=s;r++){const w=R(Math.sqrt(s*s-r*r));dot(g,q.x-w-1,q.y+r,element==='earth'?T[0]:T[2],w*2+3,1);}
        for(let r=1-s;r<s;r++){const w=R(Math.sqrt((s-1)**2-r*r)||0);dot(g,q.x-w,q.y+r,T[r<0?(element==='earth'?3:5):(element==='earth'?2:4)],w*2+1,1);}
      }
    }
    if(after>0&&after<.3){
      const e=after/.3,o=1-(1-e)**3;
      for(let i=0;i<14*big;i++){const v=h(i*2.3+seed)*TAU,r=(6+20*h(i+seed))*o*big,s=e<.4&&i%3===0?2:1;dot(g,b.x+Math.cos(v)*r,b.y+Math.sin(v)*r*.8-6*e+16*e*e,T[e<.35?5:e<.65?3:2],s);}
      if(e<.25)dot(g,b.x-5,b.y-5,'#ffffff',R(10*(1-e*2)));
    }
  }
  // Apoio: sobe em volta de alguém. rx e tall dão o tamanho da coluna.
  function aura(g,element,x,y,t,rx=16,tall=36,n=16,frente=null){
    const T=Pets.ELEMENTS[element].tones;
    for(let i=0;i<n;i++){
      const k=(t*1.1+h(i))%1,a=h(i*3.1)*TAU+t*(element==='wind'?6:1.2),r=rx*(.55+.45*h(i*7)),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.36-k*tall,c=T[k<.35?5:k<.7?4:3];
      if(frente!==null&&(Math.sin(a)>=0)!==frente)continue;
      if(element==='water'){dot(g,px,py,c,1,2);if(i%4===0)dot(g,px-1,py+1,T[3],3,1);}
      else if(element==='wind')dot(g,px,py,c,3,1);
      else if(element==='earth'){dot(g,px,py,i%3?T[4]:T[3],2,1);if(i%3===0)dot(g,px,py-1,T[5]);}
      else dot(g,px,py,c,i%4?1:2);
    }
  }
  root.AuroraCompanionArt={load,draw,face,portrait,shot,aura,shadow,fairy,FACE,W,H,AX,AY,get ready(){return ready;}};
})(window);

/* Arte da Clareira dos Carvalhos (0.56): mata cortada, de noite. Um tom só, verde de musgo quase azul; quem acende a
 * cena é a lua, na roda de cogumelos, e uma lanterna esquecida entre os tocos. As peças são pintadas por
 * tools/battle-frames/mata.py (assets/mata.png, recortes em grove-atlas.js); as paredes são as da Floresta
 * (forest-scenery.js). A ravina é escavada ponto a ponto: dá para ver a parede de dentro, o fundo e o corte na beira. */
(function(root){
  'use strict';
  const Hall=root.AuroraHall,Room=root.AuroraGroveRoom,Atlas=root.AuroraGroveAtlas,Mata=root.AuroraForestScenery,Px=root.AuroraPixels,{P,R,F,INK,TAU,h,dot}=root.AuroraDressing.kit;
  const {RAVINA,TRONCO,RODA,POLEIRO,LIM,beira,dentro}=Room,{smooth}=Px,src=document.currentScript?.src||location.href,ramp=s=>s.split(' ').map(c=>{const n=parseInt(c,16);return[n>>16,n>>8&255,n&255];});
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,css=c=>'rgb('+c.map(R).join(',')+')';
  const RELVA=ramp('142420 1e362e 2c4c3c 40654c 5c8560 86ab78'),TERRA=ramp('1c1c20 2c2a2a 443c36 60544a 7e705e'),TABUA=ramp('16131a 2a2026 443230 624a3e 84684e a88a64'),PAREDE=ramp('0c1220 151d2c 222c38 323f48 46565a 647672'),VERDE=['#1a322c','#2c4e40','#4a7454','#7ea068'];
  const sheet=new Image();let ready=false;sheet.onload=()=>{ready=true;};sheet.src=new URL('assets/mata.png?v=0.65.0',src).href;
  function put(g,name,i,x,y,a=0,b=1e4){if(!ready)return;const q=Atlas[name][i];if(!q)return;const [sx,sy,w,hh,dx,dy]=q,x1=Math.min(w,b);if(x1>a)g.drawImage(sheet,sx+a,sy,x1-a,hh,R(x)+dx+a,R(y)+dy,x1-a,hh);}

  /* ---------- Chão ---------- */
  const TRILHA=[[[40,250],[120,252],[190,262],[256,300],[300,330]],[[220,600],[226,520],[214,440],[232,372],[280,338]],[[962,332],[1020,326],[1080,330]],[[930,238],[968,190],[1000,150]]];
  function trilha(x,y){let m=99;for(const [k,l]of TRILHA.entries())for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b))+(k===3?7:0));}return m;}
  const TOCOS=Room.GROVE.props.filter(p=>['hallToco','hallTora'].includes(p[0])).map(p=>[p[1],p[2]]);
  function tone(x,y){
    const qx=F((x-y)*2/3),py=F((x+y)/3),e=((qx&1)*2+(py&1)*3)%4/4;
    if(dentro(x,y)){ // por dentro do tronco: veio ao comprido, gasto no meio pelos passos
      const v=(y-TRONCO.y)/TRONCO.half,g=Math.sin(y*.72+1.7*Math.sin(x*.012)+Math.sin(x*.05+y*.1)*.8)+.7*h(F(x/26),F(y/3),4),r=Math.min(x-TRONCO.x0,TRONCO.x1-x);
      let k=2.6-Math.abs(v)*1.5+.75*g+(Math.abs(v)<.3?.5:0);if(g>1.35)k-=1.6;if(r<16&&r<4+12*h(F(y/5),2))k-=1.3;if(h(F(x/60),F(y/9),7)>.9&&Math.abs(((x%60)+60)%60-30)<1.2)k=0;return TABUA[clamp(R(k),0,5)];}
    const a=smooth(x,y,64,5),b=smooth(x,y,24,8),n=h(F(qx/5),F(py/4),5),ix=qx-F(qx/5)*5,iy=py-F(py/4)*4,d=Math.hypot(x-RODA.x,y-RODA.y);
    let t=.8+a*1.7+(b-.5)*1.3+e*.5;
    if(d<RODA.r-10)t+=.35-.55*(smooth(x,y,34,30)>.58);                // relva baixa e pisada dentro da roda
    else if(n>.52&&(iy===1&&(ix===1||ix===3)||iy===2&&ix===2))t+=n>.8?1.7:1;else if(n<.18&&iy===3)t-=.9;
    let c=RELVA[clamp(F(t),0,5)];
    const s=trilha(x,y)+(b-.5)*13+(e-.5)*4;if(s<15){const m=h(F(x/7),F(y/7),3);c=TERRA[clamp(F(1.2+a*1.6+e*.7+(m>.86?1:0)-(s>12?1:0)),0,4)];}
    for(const [u,v]of TOCOS){const q=Math.hypot(x-u,y-v);if(q<44&&h(F(qx/2),py,9)>.55+q/90)c=TERRA[h(qx,py,2)>.6?4:3];}   // serragem em volta dos cortes
    const w=x>RAVINA.x0-60&&x<RAVINA.x1+60?Math.max(beira(0,y)-x,x-beira(1,y)):99;if(w<11+b*8)c=w<4?RELVA[4+(n>.5?1:0)]:RELVA[clamp(F(t+.6),1,4)]; // a relva engrossa na borda
    return c;
  }
  // A lua entra pela aberta das copas e deita na roda, recortada por folhas; no resto, só respingos.
  function light(x,y){
    const d=Math.hypot(x-RODA.x,y-RODA.y),w=smooth(x,y,19,40);let m=1;
    if(d<RODA.r+44){const k=1-(d/(RODA.r+44))**2;m+=k*(w>.66&&d>50?.18:.86);}
    const f=smooth(x+y*.4,y,58,20);if(f>.63)m+=.3*Math.min(1,(f-.63)*9);
    if(dentro(x,y)&&smooth(x,y,40,14)>.56)m+=.34;                       // luar pelos rombos do tronco
    return m;
  }
  function floor(g,o){
    const c=[LIM.x0,LIM.x1,LIM.y0,LIM.y1],livre=(x,y)=>!dentro(x,y)&&!(x>beira(0,y)-4&&x<beira(1,y)+4);
    for(let i=0;i<230;i++){const x=c[0]+h(i,1)*(c[1]-c[0]),y=c[2]+h(i,2)*(c[3]-c[2]);if(!livre(x,y))continue;const q=P(o,x,y);if(i%4===0){dot(g,q.x,q.y,'#3a3530',3);dot(g,q.x+1,q.y-1,'#5c5242',2);}else{dot(g,q.x-1,q.y,VERDE[0],4,1);dot(g,q.x,q.y-2,VERDE[1],1,2);dot(g,q.x+2,q.y-3,VERDE[i%3?1:2],1,3);}}
    // Lascas de carvalho perto dos cortes.
    for(const [n,[u,v]]of TOCOS.entries())for(let i=0;i<9;i++){const a=h(i,n)*TAU,r=24+h(i,n+9)*22,q=P(o,u+Math.cos(a)*r,v+Math.sin(a)*r);dot(g,q.x,q.y+1,'#141a20',4);dot(g,q.x,q.y,i%3?'#8a7050':'#b09468',3);}
  }

  /* ---------- Ravina ---------- */
  // Para cada ponto da tela, desce o raio até bater na parede oeste, no paredão da queda ou no fundo.
  function escava(g,o){
    const {fundo}=RAVINA,a=P(o,RAVINA.x0-12,LIM.y1+50),b=P(o,RAVINA.x1+50,LIM.y0),x0=a.x-4,x1=b.x+4,y0=P(o,RAVINA.x0-12,LIM.y0).y-2,y1=P(o,RAVINA.x1+10,LIM.y1).y+fundo+4;
    for(let py=y0;py<y1;py++)for(let qx=x0;qx<x1;qx++){
      const sx=qx-o.x+.5,sy=py-o.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(y<LIM.y0||Math.abs(y-TRONCO.y)<TRONCO.half)continue;
      let z=Math.max(0,(y-LIM.y1)/1.5);const X=x-1.5*z,Y=y-1.5*z;if(z>=fundo||X<beira(0,Y)||X>beira(1,Y))continue;
      let k=null;for(;z<fundo;z+=.5){const u=x-1.5*z,v=y-1.5*z;if(v<LIM.y0){k='n';break;}if(u<beira(0,v)){k='w';break;}}
      const u=x-1.5*z,v=y-1.5*z,sombra=v>TRONCO.y-TRONCO.half-16&&v<TRONCO.y+TRONCO.half-4?1:0;let c;
      if(!k){c=PAREDE[1];}
      else{ // terra em cima, pedra em camadas embaixo, e a linha molhada
        const l=k==='w'?v:u,n=smooth(l,z*3,15,k==='w'?3:9),j=F((z+3*Math.sin(l*.06)+2*n)/6),i=F((l+j*9)/(13+j%2*5)),pe=((l+j*9)/(13+j%2*5)-i),topo=(z+3*Math.sin(l*.06)+2*n)/6-j;
        let t=k==='w'?2.7:2.1;t+=(h(i,j,6)-.5)*1.6-(z/fundo)*1.5-sombra*1.1;if(pe<.07||topo>.86)t-=1.5;else if(topo<.2)t+=.8;if(z>fundo-3)t=.4;if(z>fundo-4&&z<fundo-3)t+=1.4;
        c=PAREDE[clamp(R(t+((qx&1)*2+(py&1)*3)%4*.12),0,5)];
        const cai=3+5*smooth(l,0,9,12)+(h(F(l/3),1)>.8?5:0);if(z<cai)c=RELVA[clamp(F(3.6-z*.5+h(F(l),F(z))*1.4),0,5)];else if(z<cai+6&&h(F(l/2),3)>.7)c=TERRA[2];}
      dot(g,qx,py,css(c),1,1);}
    // Beiras: tufos caindo no vão, pedras soltas e raízes finas.
    for(let i=0;i<74;i++){const lado=i%2,y=LIM.y0+6+h(i,3)*(LIM.y1-LIM.y0-10);if(Math.abs(y-TRONCO.y)<TRONCO.half+10)continue;const x=beira(lado,y),q=P(o,x+(lado?1:-1)*h(i,5)*3,y);
      if(i%7===3){dot(g,q.x-4,q.y-4,INK,9,7);dot(g,q.x-3,q.y-3,'#4a5a5c',7,4);dot(g,q.x-3,q.y-3,'#7c8f8c',5,1);continue;}
      for(let j=0;j<5;j++){const l=3+F(h(i,j)*4);dot(g,q.x-5+j*2,q.y-l,VERDE[j%3===1?3:1+j%2],1,l+(lado?1:3));}}
    for(let i=0;i<9;i++){const y=LIM.y0+30+i*58+h(i)*14;if(Math.abs(y-TRONCO.y)<TRONCO.half+16)continue;const q=P(o,beira(0,y),y);let x=q.x;for(let j=0;j<8+h(i,2)*13;j++){x+=h(i,j)>.6?1:h(i,j)<.2?-1:0;dot(g,x,q.y+j,j%4?'#4a3c36':'#6c5848',j<5?2:1);}}
  }
  // Beira de fora da ilha: relva que passa por cima da pedra, com franjas.
  function franja(g,o){
    for(const [n,ax]of[[LIM.x1-LIM.x0,0],[LIM.y1-LIM.y0,1]])for(let i=0;i<n;i+=3.5){
      const x=ax?LIM.x1:LIM.x0+i,y=ax?LIM.y0+i:LIM.y1;if(!ax&&x>beira(0,LIM.y1)-2&&x<beira(1,LIM.y1)+2)continue;if(Math.abs(ax?y-330:x-220)<26)continue;
      const q=P(o,x,y),l=3+F(h(i,ax,4)**2*13);for(let j=-2;j<l;j++)if(j<l-3||h(i,j)>.4)dot(g,q.x+(j>5&&h(i,j)>.7?1:0),q.y+j,VERDE[j<0?3:j<2?2:h(i,j>>1)>.5?1:0],j<3?3:2,1);}
  }
  function borda(g,o){escava(g,o);franja(g,o);}
  const walls=(g,o,room)=>Mata.bake(g,o,room);

  /* ---------- Peças ---------- */
  const D=Hall.DRAW,glow=(g,x,y,r,c,a)=>root.AuroraLumen?.glow(g,x,y,r,c,a);
  D.hallMuro=()=>{};
  // Fatia da parede do tronco; a peça guarda só a coluna, para a Aurora passar entre o lado de lá e o de cá.
  // Quem está lá dentro abre uma janela suave no lado de cá: a madeira clareia coluna a coluna.
  D.hallCasca=(g,q,p)=>{const perto=p.lado==='frente'&&p.perto?.length?p.perto:null;if(!perto)return put(g,p.lado,p.i,q.x,q.y);
    const dx=Atlas[p.lado][p.i]?.[4]||0;for(let c=0;c<Room.FATIA_TELA;c+=3){const d=Math.min(...perto.map(a=>Math.abs(q.x+dx+c+1-a.x)));g.globalAlpha=clamp((d-12)/30,.16,1);put(g,p.lado,p.i,q.x,q.y,c,c+3);}g.globalAlpha=1;};
  D.hallRaiz=(g,q,p)=>{const c={x:q.x+R(((p.y-TRONCO.y))*2/3),y:q.y-R((p.y-TRONCO.y)/3)};p.lado==='fundo'?put(g,'raizame',0,c.x,c.y,80):put(g,'raizame',0,c.x,c.y,0,80);};
  D.hallToco=(g,q,p,t)=>{put(g,'toco',p.v,q.x,q.y);if(p.v===3){const f=.5+.5*Math.sin(t*7+Math.sin(t*3.1)*2);glow(g,q.x,q.y-24,40,'#ffb45c',.34+.05*f);dot(g,q.x-1,q.y-24-F(f*1.9),'#fff6cc',2,3);}};
  D.hallTora=(g,q,p)=>put(g,'tora',p.v,q.x,q.y);
  D.hallAnel=(g,q,p,t)=>{put(g,'anel',p.v,q.x,q.y);const a=.5+.5*Math.sin(t*1.1-Math.atan2(p.y-RODA.y,p.x-RODA.x)*2);glow(g,q.x,q.y-5,13,'#cfeaf0',.08+.16*a*a);};
  D.hallPedra=(g,q,p)=>put(g,'pedra',p.v,q.x,q.y);
  D.hallPenas=(g,q,p)=>put(g,'penas',p.v,q.x,q.y);
  D.hallPoleiro=(g,q)=>put(g,'poleiro',0,q.x,q.y);
  D.hallCarvalho=(g,q,p,t)=>{put(g,'carvalho',0,q.x,q.y);
    // Alguém mora no oco: dois olhos que piscam e vaga-lumes na entrada.
    if((t*.31+.2)%1>.12){const l=Math.sin(t*.4)>.5?1:0;dot(g,q.x-4+l,q.y-33,'#ffd27a',2,2);dot(g,q.x+2+l,q.y-33,'#ffd27a',2,2);dot(g,q.x-4+l,q.y-33,'#fff6d0');dot(g,q.x+2+l,q.y-33,'#fff6d0');}
    glow(g,q.x-1,q.y-30,17,'#ffbe6a',.13+.04*Math.sin(t*1.7));};
  Object.assign(Hall.COVER,{hallCasca:[52,84],hallRaiz:[46,92],hallToco:[20,40],hallTora:[34,30],hallPoleiro:[24,62],hallCarvalho:[74,186],hallPedra:[16,24]});

  /* ---------- Vida ---------- */
  const seen=(q,v,m)=>q.x>-m&&q.y>-m&&q.x<v.w+m&&q.y<v.h+m;let agua=null;
  // O riacho no fundo: contorno na altura da água, contado da origem da sala.
  function riacho(z){const f=RAVINA.fundo,E=[],D=[],lim=LIM.y1;for(let y=LIM.y0;y<=lim;y+=6){const a=beira(0,y),d=Math.min(45,lim-y),b=beira(1,y+d)-d;const p=P({x:0,y:0},a,y,-f),q=P({x:0,y:0},b,y,-f);E.push([p.x,p.y]);D.push([q.x+1,q.y]);}void z;return root.AuroraAgua.superficie([...E,...D.reverse()]);}
  function floorLive(g,w,o,t,view){
    const Ag=root.AuroraAgua,z=P(o,0,0);agua||=riacho();
    // O tronco passa por cima da água: o que fica debaixo dele não aparece.
    const corta=(y0,y1)=>{g.beginPath();for(const [i,[x,y]]of[[RAVINA.x0-30,y0],[RAVINA.x1+60,y0],[RAVINA.x1+60,y1],[RAVINA.x0-30,y1]].entries()){const q=P(o,x,y);g[i?'lineTo':'moveTo'](q.x,q.y);}g.closePath();};
    for(const [a,b]of[[LIM.y0-40,TRONCO.y-TRONCO.half],[TRONCO.y+TRONCO.half,LIM.y1+90]]){g.save();corta(a,b);g.clip();Ag.pinta(g,agua,z.x,z.y,t,{pal:'bosque',nitida:true,corre:[-34,34],vis:view});
      // Pedras no leito, com a água quebrando nelas.
      for(let i=0;i<9;i++){const y=LIM.y0+44+i*57+h(i,4)*20,x=beira(0,y)+14+h(i,6)*46,q=P(o,x,y,-RAVINA.fundo);if(!seen(q,view,12)||x>beira(1,y+45)-54)continue;dot(g,q.x-5,q.y-4,INK,11,6);dot(g,q.x-4,q.y-4,'#2c3a42',9,4);dot(g,q.x-3,q.y-5,'#54686a',6,2);dot(g,q.x-2,q.y-5,'#8ea69e',3,1);for(let j=0;j<5;j++)if(h(j,F(t*8)+i)>.3)dot(g,q.x-6+j*3,q.y+2+(j%2),j%2?'#b4dcd0':'#f2fff4',2,1);}
      g.restore();}
    // Queda no fim da ravina: a água sai pelo corte da beira e se desfaz no vazio.
    const y1=LIM.y1,xa=beira(0,y1),xb=beira(1,y1)-4,a=P(o,xa,y1,-RAVINA.fundo),b=P(o,xb,y1,-RAVINA.fundo),W=b.x-a.x;if(seen(a,view,150)){const c=Ag.queda('ravina',W,96,t,{pal:'bosque',some:true,rasga:.8,pe:0});for(let i=0;i<W;i++)g.drawImage(c,i,0,1,96,a.x+i,a.y+F(i/2)-1,1,96);}
    if(w.battle)return;
    // Névoa rala sobre a água.
    for(let i=0;i<9;i++){const y=LIM.y0+30+((i*61+t*9)%(LIM.y1-LIM.y0-40));if(Math.abs(y-TRONCO.y)<TRONCO.half+22)continue;const q=P(o,488+Math.sin(t*.3+i)*14,y,-14);if(seen(q,view,40))glow(g,q.x,q.y,34,'#8ab8c4',.075);}
  }
  function live(g,w,o,view,t){
    Mata.live(g,o,w.room,t);
    // Luar na roda: feixes largos que descem da aberta das copas, com pólen dentro.
    const c=P(o,RODA.x,RODA.y);
    if(seen(c,view,300)){
      const H=230,lean=-.3;g.fillStyle='#cfe4f0';
      for(let s=-3;s<=3;s++){const al=(.042+.014*Math.sin(t*.5+s*1.9))*(1-Math.abs(s)*.1),q=P(o,RODA.x+s*30,RODA.y-s*22);
        for(let v=0;v<H;v+=2){const k=v/H,x=q.x+v*lean,y=R(q.y+8-v),ww=R(9*(1-k*.3));if(y<-2||y>view.h+2)continue;g.globalAlpha=al*(1-k*.8);g.fillRect(R(x-ww),y,ww*2,1);g.globalAlpha=al*.5*(1-k*.8);g.fillRect(R(x-ww+2),y+1,ww*2-4,1);}}
      for(let i=0;i<30;i++){const k=(h(i)+t*.02*(1+h(i,3)))%1,v=(1-k)*H*.86,x=c.x+(h(i,4)-.5)*190*(1-v/H*.3)+v*lean+Math.sin(t*.6+i)*6;g.globalAlpha=.15+.5*Math.max(0,Math.sin(t*1.3+i));dot(g,x,c.y+20-v,i%5?'#dcecf0':'#fff6d8',i%7?1:2);}
      g.globalAlpha=1;
    }
    if(w.battle)return;
    // Vaga-lumes entre os tocos, mais perto do carvalho velho.
    for(let i=0;i<26;i++){const on=Math.sin(t*(.6+h(i)*.6)+i*2.4);if(on<.1)continue;const L=i<15,x=(L?60+h(i,8)*330:600+h(i,8)*440)+Math.sin(t*.5+i)*20,y=(L?90+h(i,9)*480:90+h(i,9)*90+(i%2)*380)+Math.cos(t*.4+i*1.7)*16,q=P(o,x,y,14+26*h(i,4)+Math.sin(t+i)*5);if(!seen(q,view,10))continue;glow(g,q.x,q.y,9,'#d8f07a',.3*on);dot(g,q.x,q.y,'#f6ffc8',on>.7?2:1,1);}
  }
  root.AuroraGrove={tone,floor,light,walls,borda,dress(){},floorLive,live,put,POLEIRO};
})(window);

/* Efeitos de cada arma (0.56): cor do rastro, o que se solta da lâmina no corte e o que estoura no acerto.
 * As peças são as mesmas folhas dos golpes (assets/golpes-*.png, via strike-fx.js); aqui só se escolhe,
 * para cada arma, quais usar e quantas. combat.js e turn-battle.js avisam por w.fx:
 *  - 'armaCorte': a lâmina passou (arco, estocada ou golpe de cima);
 *  - 'arma': acertou alguém (heavy = golpe final, crit = crítico ou em cheio, volta = pétala que retorna). */
(function(root){
  'use strict';
  const Fx=root.AuroraBattleFx,M=root.AuroraRoomModel,{put,burst,sparks,debris,estrela}=root.AuroraStrikeFx.kit,{dot,hash:h}=Fx;
  const TAU=Math.PI*2,R=Math.round,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mod=(v,n)=>((v%n)+n)%n;
  const Atlas=root.AuroraStrikeAtlas,ARQ={water:'agua',earth:'terra',glass:'vidro',wine:'vinho',rose:'rosa',moon:'lua',wild:'mato'};
  // Rampa de cada arma: contorno, escuro, corpo, claro, quase branco, branco.
  const TOM={
    blade:['#2a0e0a','#7c2f16','#c8662c','#f2a260','#ffe2bc','#ffffff'],
    ironsword:['#161a24','#46505e','#8d9aa8','#c4d0d8','#eef6f8','#ffffff'],
    runeblade:['#0c1e30','#1c5870','#2ea8b8','#7ff0e4','#dcfff8','#ffffff'],
    thornSpear:['#16241a','#2c5c3c','#58a062','#a8dc84','#eef8bc','#ffffff'],
    forestSpear:['#101c3c','#1f4a86','#3e90c8','#8ad8f0','#dcfaff','#ffffff'],
    quebraCasco:['#20140e','#5a3a20','#a87440','#dcae6c','#f8e6bc','#ffffff'],
    sabreMare:['#0c1c34','#14506e','#219aa8','#62e0d0','#d0fff0','#ffffff'],
    laminaPetala:['#3a1238','#8c3468','#d8689c','#ffa8c4','#ffe4ec','#ffffff'],
    espadaVitral:['#241040','#5c2c8c','#a45cd0','#ffc870','#fff0c0','#ffffff'],
    lancaRoseira:['#30081a','#7c1830','#c43a48','#f47c68','#ffd4bc','#ffffff'],
    penaLua:['#1e1a3c','#4c4a84','#8c90c4','#d8d4e4','#fff8dc','#ffffff'],
  };
  // Peça girando no ar: el = folha, nome = tira; o quadro anda com o tempo.
  const gira=(el,nome,vel=14)=>(g,x,y,t,i)=>put(g,el,nome,mod(R(t*vel*(.7+.6*h(i)))+i*5,Atlas[ARQ[el]][nome].length),x,y);
  const faisca=id=>(g,x,y,t,i,k)=>{const c=TOM[id],m=k<.3?2:1;dot(g,x,y,c[k<.35?4:k<.7?3:2],m,m);if(k<.5)dot(g,x-m,y,c[2]);};
  const gota=id=>(g,x,y,t,i,k)=>{const c=TOM[id],m=i%3?2:3;dot(g,x-1,y,c[1],m+1,m+1);dot(g,x,y,c[3],m-1,m);dot(g,x,y,c[5]);};
  // Runas soltas: sinais de 3×5 que sobem e se apagam.
  const SINAIS=['#.####.##.#.##.','.#.###.#.#.#.#.','##.#.#####..#..','#.#.#.#.###..#.'];
  const sinal=(g,x,y,t,i,k)=>{const c=TOM.runeblade,s=SINAIS[i%4];for(const [dx,dy,cor]of[[1,1,c[0]],[0,0,k<.4?c[4]:k<.75?c[3]:c[2]]])for(let j=0;j<15;j++)if(s[j]==='#')dot(g,x-1+j%3+dx,y-2+Math.floor(j/3)+dy,cor);};
  const vitral=(g,x,y,t,i)=>gira('wine',['rubi','ambar','lilas'][i%3],15)(g,x,y,t,i);

  /* solta: o que sai da lâmina no corte (n peças, z0 subida, g peso) · bate: o estouro no alvo. */
  const ESTILO={
    blade:{luz:'#f2a260',solta:faisca('blade'),n:8,bate(g,q,v,f){sparks(g,q.x,q.y,v,{n:f.heavy?20:11,c:TOM.blade,v:100,seed:f.seed,up:46,life:.55});}},
    ironsword:{luz:'#c4d0d8',solta:faisca('ironsword'),n:5,bate(g,q,v,f){sparks(g,q.x,q.y,v,{n:f.heavy?22:10,c:TOM.ironsword,v:130,seed:f.seed,up:30,life:.42});if(f.heavy)burst(g,'earth',q.x,q.pe+2,v,{n:6,v:42,flat:.4,rise:9,life:.5,seed:f.seed});}},
    runeblade:{luz:'#7ff0e4',solta:sinal,n:5,sobe:18,peso:-20,vida:.6,bate(g,q,v,f){sparks(g,q.x,q.y,v,{n:9,c:TOM.runeblade,v:80,seed:f.seed,up:24,grav:40,life:.6});const n=f.heavy?7:4,k=v/.62;if(k<1)for(let i=0;i<n;i++){const a=i/n*TAU+f.seed,r=8+22*(1-(1-k)**3);sinal(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.55-15*k,v,i+f.seed,k);}}},
    thornSpear:{el:'rose',luz:'#a8dc84',solta:gira('rose','folha'),n:5,bate(g,q,v,f){sparks(g,q.x,q.y,v,{n:10,c:TOM.thornSpear,v:95,seed:f.seed,life:.5});solto(g,q,v,{n:f.heavy?8:4,seed:f.seed,p:gira('rose','folha'),v:62,up:70});}},
    forestSpear:{el:'water',luz:'#8ad8f0',solta:gota('forestSpear'),n:9,peso:190,bate(g,q,v,f){coroa(g,q,v,TOM.forestSpear,f.heavy?1.25:.85,f.seed);sparks(g,q.x,q.y,v,{n:f.heavy?20:11,c:TOM.forestSpear,v:90,seed:f.seed,up:74,life:.6});}},
    quebraCasco:{el:'earth',luz:'#dcae6c',solta:faisca('quebraCasco'),n:7,bate(g,q,v,f){debris(g,'earth','pedra',q.x,q.y+4,v,{n:f.heavy?8:4,v:f.heavy?84:56,up:110,seed:f.seed,life:.75,floor:q.pe-q.y});burst(g,'earth',q.x,q.pe+2,v,{n:f.heavy?6:2,v:f.heavy?58:26,flat:.42,rise:8,life:.45,seed:f.seed});if(f.heavy)trinca(g,q,v,f.seed);sparks(g,q.x,q.y,v,{n:f.heavy?16:9,c:TOM.quebraCasco,v:110,seed:f.seed,life:.45});}},
    sabreMare:{el:'water',luz:'#62e0d0',solta:gota('sabreMare'),n:11,peso:190,bate(g,q,v,f){coroa(g,q,v,TOM.sabreMare,f.heavy?1.5:.95,f.seed);if(f.heavy)burst(g,'water',q.x,q.pe,v,{n:5,v:44,flat:.4,rise:10,life:.42,seed:f.seed});solto(g,q,v,{n:f.heavy?9:4,seed:f.seed,p:gota('sabreMare'),v:58,up:78,grav:280,life:.6});sparks(g,q.x,q.y,v,{n:12,c:TOM.sabreMare,v:92,seed:f.seed,up:66,life:.6});}},
    laminaPetala:{el:'glass',luz:'#ffa8c4',solta:gira('glass','petala'),n:3,peso:26,vida:.7,bate(g,q,v,f){solto(g,q,v,{n:f.heavy?7:f.volta?1:3,seed:f.seed,p:gira('glass','petala'),v:f.heavy?92:66,up:44,grav:60,life:.95});if(f.volta)risco(g,q,v,TOM.laminaPetala,f);else sparks(g,q.x,q.y,v,{n:8,c:TOM.laminaPetala,v:80,seed:f.seed,life:.45});}},
    espadaVitral:{el:'wine',luz:'#ffc870',solta:vitral,n:5,bate(g,q,v,f){solto(g,q,v,{n:f.crit?12:f.heavy?8:4,seed:f.seed,p:vitral,v:f.crit?112:72,up:96,grav:300,life:.8});sparks(g,q.x,q.y,v,{n:f.crit?20:9,c:TOM.espadaVitral,v:110,seed:f.seed,life:.5});}},
    lancaRoseira:{el:'rose',luz:'#f47c68',solta:gira('rose','petala'),n:4,peso:34,vida:.65,bate(g,q,v,f){if(f.heavy)espinhos(g,q,v,f.seed);solto(g,q,v,{n:f.heavy?7:3,seed:f.seed,p:gira('rose','petala'),v:70,up:62,grav:110,life:.85});sparks(g,q.x,q.y,v,{n:8,c:TOM.lancaRoseira,v:100,seed:f.seed,life:.42});}},
    penaLua:{el:'moon',luz:'#fff2c4',solta:gira('moon','pluma',8),n:3,peso:14,vida:.8,bate(g,q,v,f){if(f.heavy)crescente(g,q,v,TOM.penaLua);solto(g,q,v,{n:f.heavy?6:3,seed:f.seed,p:gira('moon','pluma',8),v:46,up:34,grav:34,life:1});sparks(g,q.x,q.y,v,{n:9,c:TOM.penaLua,v:74,seed:f.seed,up:20,grav:60,life:.6});}},
  };
  // Punhado de peças que se abre em roda, sobe e cai.
  function solto(g,q,t,{n,seed,p,v,up,grav=210,life=.8}){
    for(let i=0;i<n;i++){const l=life*(.65+.35*h(i*7+seed));if(t>=l)continue;const a=(i+h(i+seed)*.7)/n*TAU,s=v*(.5+.6*h(i*3+seed)),d=s*(1-Math.exp(-3.4*t))/2.6;
      p(g,R(q.x+Math.cos(a)*d+Math.sin(t*7+i)*2),R(Math.min(q.pe+3+Math.sin(a)*8,q.y+Math.sin(a)*d*.55-up*(.5+.6*h(i*5+seed))*t+grav*t*t*.5)),t,i+seed,t/l);}
  }
  // Coroa de água pequena: pontas que sobem numa roda e tombam para fora.
  function coroa(g,q,v,c,big,seed){
    const k=v/.36;if(k<0||k>=1)return;const rx=R((7+14*(1-(1-k)**2))*big),H=15*big*Math.sin(Math.PI*Math.min(1,k*1.1+.14)),y0=q.y+6,abre=1+.22*k;
    // Parede inteira, coluna a coluna, com cinco pontas que ondulam; a de trás é mais escura que a da frente.
    for(const frente of[false,true])for(let x=-rx;x<=rx;x++){
      const c0=Math.sqrt(Math.max(0,1-(x/rx)**2)),ang=Math.atan2(frente?c0:-c0,x/rx),pico=Math.abs(Math.sin(ang*2.5+seed*.7+k*.6))**1.6,alto=R(H*(.42+.72*pico)*(frente?.72:1)),y=R(y0+(frente?1:-1)*c0*rx*.4);
      if(alto<1)continue;const px=R(q.x+x*abre),fura=k>.55&&h(x*3+seed)<(k-.55)*2;if(fura)continue;
      dot(g,px,y-alto,c[frente?2:1],2,alto);dot(g,px,y-alto-1,c[1],2,1);dot(g,px,y-alto,k<.7?c[5]:c[4],2,frente?2:1);
      if(mod(x+seed*3,6)===0)dot(g,px,y-R(alto*.8),c[3],1,Math.max(1,R(alto*.5)));if(frente)dot(g,px,y-1,c[3],2,1);
    }
  }
  // Rachadura curta no piso, sob o golpe final do Quebra-Casco.
  function trinca(g,q,v,seed){if(v>.6)return;const k=clamp(v/.09);g.save();g.globalAlpha=clamp((.6-v)/.25);
    for(let r=0;r<6;r++){const a=r/6*TAU+h(seed+r)*.7;let x=q.x,y=q.pe;for(let i=0;i<R(15*k);i++){x+=Math.cos(a)*1.7+(h(i*3+r+seed)-.5)*1.6;y+=Math.sin(a)*.8+(h(i*5+r+seed)-.5)*.9;dot(g,x,y+1,'#120c14',i<8?3:2,1);dot(g,x,y,v<.16?TOM.quebraCasco[4]:TOM.quebraCasco[1],i<6?2:1,1);}}g.restore();}
  // Espinhos baixos que rompem o piso em volta de quem apanhou.
  function espinhos(g,q,v,seed){if(v>.55)return;const c=TOM.lancaRoseira;
    for(let i=0;i<7;i++){const a=i/7*TAU+.2,d=h(i+seed)*.05,k=clamp((v-d)/.08)*clamp((.55-v)/.14),H=R((10+8*h(i*3+seed))*k);if(H<1)continue;const x=R(q.x+Math.cos(a)*19),y=R(q.pe+1+Math.sin(a)*8),cai=Math.cos(a)*.28;
      for(let j=0;j<H;j++){const w=j<H*.3?4:j<H*.55?3:j<H*.8?2:1,xx=x+R(cai*j);dot(g,xx-1,y-j,'#1c0c14',w+2,1);dot(g,xx,y-j,j>H*.62?c[3]:'#7a5234',w,1);if(w>1)dot(g,xx,y-j,j>H*.62?c[4]:'#b08050');}}}
  // Lua crescente que abre atrás do golpe final da Pena da Lua.
  function crescente(g,q,v,c){const k=v/.42;if(k>=1)return;const r=R(20*(1-(1-Math.min(1,k*2.2))**3)),fim=clamp((k-.45)/.55);for(let y=-r;y<=r;y++){const x0=-Math.sqrt(r*r-y*y),ry=(y+r*.3)/(r*.88),x1=Math.abs(ry)<1?x0*0+(-Math.sqrt(1-ry*ry)*r*.62+r*.34):-x0*.2;
      const a=R(x0+(x1-x0)*fim*.5),b=R(Math.max(x0,x1)-(x1-x0)*fim*.5);if(b<=a)continue;dot(g,q.x+a-1,q.y+y,c[1],b-a+2,1);dot(g,q.x+a,q.y+y,c[4],b-a,1);if(b-a>3)dot(g,q.x+b-2,q.y+y,c[3],2,1);}}
  // Corte fino da pétala que volta.
  function risco(g,q,v,c,f){const k=clamp(v/.2);if(k>=1)return;const s=f.seed%2?1:-1;for(let i=-13;i<=13;i++){const u=(i+13)/26;if(u>k*2.2||u<k*1.6-.6)continue;const y=R(-i*.62*s-Math.cos(i/13*1.5)*4),m=Math.abs(i)<7?2:1;dot(g,q.x+i,q.y+y+m,c[2]);dot(g,q.x+i,q.y+y,c[Math.abs(i)<9?5:4],1,m);}}

  const carrega=id=>{const el=ESTILO[id]?.el;if(el)root.AuroraStrikeFx.load(el);};
  function corte(g,f,o,E){
    const t=f.t,ang=Math.atan2(f.dir.y,f.dir.x),vida=E.vida||.45,n=E.n+(f.heavy?3:0),peso=E.peso??120,sobe=E.sobe??26,wide=f.arc*Math.PI/180;
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,nasce=u*f.active,a0=t-nasce,l=vida*(.7+.5*h(i*3+f.seed));if(a0<0||a0>=l)continue;
      const aberto=f.thrust||f.heavy,a=aberto?ang+(h(i+f.seed)-.5)*.3:ang+f.lado*(u-.48)*wide,r=f.reach*(aberto?.35+.6*u:.7+.25*h(i*5+f.seed)),z=f.heavy?32-26*u:13;
      const ta=aberto?ang+(h(i*7+f.seed)-.5)*(f.heavy?3.6:1):a+f.lado*1.2,d=34*(1-Math.exp(-3*a0))/3*2,x=f.x+Math.cos(a)*r+Math.cos(ta)*d,y=f.y+Math.sin(a)*r+Math.sin(ta)*d;
      const zz=Math.max(1,z+sobe*(.5+h(i*9+f.seed))*a0-peso*a0*a0*.5),p=M.project(x,y,M.elevation(x,y)+zz);
      E.solta(g,R(o.x+p.x),R(o.y+p.y),a0,i+f.seed,a0/l,x+y>=f.x+f.y);
    }
  }
  function draw(g,w,o,reduced){
    for(const f of w.fx){
      const E=f.kind==='arma'||f.kind==='armaCorte'?ESTILO[f.arma]:null;if(!E)continue;carrega(f.arma);
      if(f.kind==='armaCorte'){if(reduced)continue;const p=M.project(f.x,f.y,M.elevation(f.x,f.y));
        // O que sai da lâmina atrás da Aurora passa por trás dela.
        Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>corte(g,f,o,{...E,solta:(...a)=>{if(a[6]===frente)E.solta(...a);}}));continue;}
      const z=M.elevation(f.x,f.y),pe=M.project(f.x,f.y,z),q={x:R(o.x+pe.x+(f.dx||0)),y:R(o.y+pe.y-f.z),pe:R(o.y+pe.y)};
      const pinta=g=>{
      if(f.t<.24)root.AuroraLumen?.glow(g,q.x,q.y,f.heavy?34:24,E.luz,.3*(1-f.t/.24));
      estrela(g,q.x,q.y,f.t,TOM[f.arma],f.heavy||f.crit?1:.62);
      if(!reduced||f.t<.2)E.bate(g,q,f.t,f);};
      // Monstro atrás da Aurora: o estouro também passa por trás dela.
      if(f.x+f.y<w.hero.x+w.hero.y-4){const p=M.project(w.hero.x,w.hero.y,M.elevation(w.hero.x,w.hero.y));Fx.volta(g,w.hero,o.x+p.x,o.y+p.y,(g,frente)=>{if(!frente)pinta(g);});}else pinta(g);
    }
  }
  /* O rastro pintado (aurora-fx.png) usa cinco cores; cada arma troca as cinco pela própria rampa, uma vez só. */
  const RASTRO=['9a5a16','e8a030','ffd870','fff6d0','ffffff'],folhas=new Map();
  function trail(id,img){
    const c=TOM[id];if(!c||!img)return null;if(folhas.has(id))return folhas.get(id);
    const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
    const d=g.getImageData(0,0,k.width,k.height),mapa=new Map(RASTRO.map((x,i)=>[parseInt(x,16),parseInt(c[i+1].slice(1),16)]));
    for(let i=0;i<d.data.length;i+=4){if(!d.data[i+3])continue;const v=mapa.get(d.data[i]<<16|d.data[i+1]<<8|d.data[i+2]);if(v===undefined)continue;d.data[i]=v>>16;d.data[i+1]=v>>8&255;d.data[i+2]=v&255;}
    g.putImageData(d,0,0);folhas.set(id,k);return k;
  }
  root.AuroraWeaponFx={draw,trail,TOM,ESTILO,load:carrega};
})(window);

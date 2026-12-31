/* Arquitetura das salas (0.50): paredes em arcadas, com um uso para cada vão, e pisos por tema.
 * Vale para os Capítulos I e II (PLAN) e para o Salão das Correntes, a nave da biblioteca que o mar tomou.
 * Cinco trechos com piso e parede próprios — vestíbulo de mármore com o globo, galeria alagada sob a
 * ossada da baleia, corredor de ferro, arena da rosácea e mirante de convés com o farol.
 * As paredes são pintadas de frente numa folha e assentadas no plano isométrico coluna a coluna. */
(function(root){
  'use strict';
  const A=root.AuroraDressing,M=root.AuroraRoomModel,{P,B,R,F,INK,TAU,h,dot,line}=A.kit;
  const H=132;let W0=112; // altura da folha e da parede (salas de uma tela usam 92)
  const NAVE=['#182033','#28364b','#3b5066','#526c80','#6f8c9c','#97b0b6','#c6d6cc'];let STONE=NAVE;const GOLD=['#4a2c22','#8a5a30','#c08a42','#f0bf76','#fce3a6'],WOOD=['#241820','#452c2a','#6b4636','#966a49','#c69663'];
  const IRON=['#121a28','#2a3747','#506376','#8a9fac','#c9d8da'],IVORY=['#4c4356','#86786e','#bfae90','#e8dcb8','#fffbe6'],SEA=['#0d2c42','#14506a','#1f7c8e','#4fb8b8','#a8ece0'],KELP=['#16332e','#28584a','#3f8260','#6db07a','#b6dc92'];
  const GLASS=[['#8a2f5e','#e0709c','#ffc6cf'],['#96602a','#efb04a','#ffeeb0'],['#2c4c9a','#6f9bea','#d0e6ff'],['#5a3a94','#a884ea','#ecdcff'],['#2a7a72','#5fd4c4','#dcfff0']];
  const BOOK=[['#5a2230','#a64b40','#dc8060'],['#24406a','#4f74a3','#8fb8dc'],['#34522e','#6f9146','#b4cc72'],['#6e4a22','#c79b4c','#f2d68c'],['#3c2c58','#73609a','#b09cd2'],['#1e4a50','#4b8f8a','#94d0c0']];
  for(const p of BOOK)for(let i=0;i<3;i++){const n=parseInt(p[i].slice(1),16),c=[n>>16,n>>8&255,n&255],L=c[0]*.3+c[1]*.59+c[2]*.11;p[i]='#'+c.map(v=>Math.round((v*.5+L*.5)*.72).toString(16).padStart(2,'0')).join('');} // lombadas gastas
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g];};
  // Vãos: posição ao longo da parede (pixels da folha) e o que cada um guarda.
  const NORTH=[[0,100,'books'],[100,200,'blind'],[200,300,'cascade'],[300,400,'sea'],[400,500,'blind'],[500,700,'rose'],[700,800,'open']];
  const WEST=[[0,46,'banner'],[46,114,'door'],[114,200,'blind'],[200,288,'books']];

  /* ---------- Tom do Capítulo I ----------
   * Salas escuras e quase de uma cor só: a textura fica, em contraste baixo, e quem chama o olhar são as luzes,
   * os inimigos e um único vão de destaque por parede. */
  let CALM=null,LIFT=1;
  function hushWall(c,bays){
    const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data,t=CALM;
    for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],q=d[i+1],b=d[i+2],L=r*.3+q*.59+b*.11;
      if(r>236&&r>b+60)continue; // chama acesa
      const u=(i>>2)%c.width,z=bays.find(b=>u>=b[0]&&u<b[1])?.[2],own=/lancetas|tapete/.test(z)?.78:/sea|cascade|sluice|estufa|lua|vitral/.test(z)?.5:/rose/.test(z)?.38:/glass|corals|armas/.test(z)?.34:.2,v=(10+L*(L>150?.5:.56))*LIFT;
      d[i]=clamp(t[0]*v*(1-own)+r*own*.8,0,255);d[i+1]=clamp(t[1]*v*(1-own)+q*own*.8,0,255);d[i+2]=clamp(t[2]*v*(1-own)+b*own*.8,0,255);}
    g.putImageData(im,0,0);
  }

  // Salas grandes com arte própria (piso, enfeites, vida) e os vãos que elas trazem: cada uma no seu arquivo.
  const BIG={deep:'AuroraCistern',palm:'AuroraPalm',cellar:'AuroraCellar',guard:'AuroraGuard',grove:'AuroraGrove',kiln:'AuroraKiln',hamlet:'AuroraHamlet',snowbound:'AuroraSnowbound',slope:'AuroraSlope',mine:'AuroraMine',abbey:'AuroraAbbey',peak:'AuroraPeak',lab:'AuroraLabArt',campMata:'AuroraCampArt',campNeve:'AuroraCampArt',campVidro:'AuroraCampArt'},BAYS={lancetas:'AuroraGuard',tapete:'AuroraGuard',armas:'AuroraGuard',garrafas:'AuroraCellar',vitral:'AuroraCellar',sluice:'AuroraCistern',estufa:'AuroraPalm',lua:'AuroraPalm'},big=room=>BIG[room.theme]&&root[BIG[room.theme]];

  /* ---------- Paredes ---------- */
  function wallSheet(len,bays,seed){
    const [c,g]=sheet(len,H),px=(u,v,w,t,col)=>{g.fillStyle=col;g.fillRect(R(u),H-R(v)-t,w,t);};
    const zone=(u)=>bays.find(b=>u>=b[0]&&u<b[1])||bays[bays.length-1];
    // Topo irregular: trechos inteiros com cornija e trechos desabados.
    const top=u=>{const t=zone(u)[2];if(W0<100)return h(F(u/46),seed+5)>.7?W0-5-F(h(F(u/7),seed)*9):W0;if(t==='rose')return W0+12-Math.abs(u-600)*.16;if(t==='door'||t==='lua')return W0;const n=h(F(u/7),seed),big=h(F(u/46),seed+5);return big>.62?W0-8-F(n*16):W0;};
    for(let u=0;u<len;u++){const tp=R(top(u));for(let v=0;v<tp;v++){
      const row=F(v/11),off=row%2*13,iu=(u+off)%26,iv=v%11,n=h(F((u+off)/26),row,seed);
      let k=3+(n>.74?1:n<.24?-1:0);if(iv===0||iu===0)k=1;else if(iv===10||iu===1)k++;else if(h(u>>1,v>>1,seed)>.93)k--;
      if(v>tp-3&&v>=W0-3)k=6;else if(v<26&&h(u,v)<(26-v)/40)k--;if(v>70&&(u+v)%2&&v>94)k++;
      px(u,v,1,1,STONE[clamp(k,0,6)]);}
      if(tp<W0-2){px(u,tp-1,1,1,STONE[5]);if(h(u,3)>.6)px(u,tp,1,1+F(h(u,4)*3),STONE[2]);}
      // Rodapé com moldura.
      px(u,0,1,13,STONE[2]);px(u,11,1,2,STONE[5]);px(u,10,1,1,STONE[0]);px(u,5,1,1,u%26?STONE[3]:STONE[1]);if(u%26===0)px(u,0,1,10,STONE[0]);
    }
    for(const [a,b,type]of bays)bay(px,g,a,b,type,seed);
    // Pilastras entre os vãos, com anéis de latão e capitel.
    const posts=[...new Set(bays.flatMap(b=>[b[0],b[1]]))];
    const rings=W0<100?[14,72]:[14,44,76];for(const e of posts){const x=clamp(e,8,len-8);for(let du=-8;du<=8;du++){const a=Math.abs(du),k=a===8?0:du<-4?4:du<1?5:du<5?3:2;
        px(x+du,0,1,W0-4,STONE[k]);if((du===-3||du===2)){px(x+du,16,1,58,STONE[k-2]);}
        if(!CALM||W0>100)for(const v of CALM?[14]:rings){px(x+du,v,1,4,GOLD[a===8?0:du<-3?4:du<3?3:1]);px(x+du,v-1,1,1,INK);}}
      for(let i=0;i<7;i++){px(x-9-F(i/2),W0-12+i*2,19+F(i/2)*2,2,STONE[i%2?5:3]);px(x-9-F(i/2),W0-12+i*2,1,2,INK);px(x+9+F(i/2),W0-12+i*2,1,2,INK);}px(x-12,W0+2,25,2,STONE[6]);
      for(const [i,j]of[[-1,W0-6],[0,W0-8],[0,W0-4],[1,W0-6]])px(x+i*2,j,2,2,GOLD[3]);}
    // Algas e heras penduradas do alto.
    for(let n=0;n<len/(CALM?44:9);n++){let u=h(n,seed,1)*len;if(zone(u)[2]==='rose'&&h(n,7)<.7)continue;const t=top(u),l=8+h(n,seed,2)**2*58;for(let i=0;i<l;i++){if(h(n,i)>.76)u+=h(i,n)>.5?1:-1;px(u,t-i,1,1,KELP[1]);if(i%3===0){const s=i%2?1:-1;px(u+s,t-i,2,1,KELP[3]);px(u+s,t-i-1,1,1,KELP[2]);if(i%9===0)px(u+s,t-i+1,1,1,KELP[4]);}}}
    return c;
  }
  function books(px,x0,x1,v0,v1,seed,shape=()=>true,step=14){
    for(let v=v0;v<v1;v++)for(let u=x0;u<x1;u++){if(!shape(u,v))continue;const y=(v-v0)%step,r=F((v-v0)/step);
      if(y<2){px(u,v,1,1,WOOD[y?4:2]);continue;}const i=F(u/3),n=h(i,r,seed),t=8+F(h(i,r,seed+2)*4),p=BOOK[F(h(i,r,seed+4)*6)];
      px(u,v,1,1,n<.09||y-2>t?'#121626':y===4||y===t?GOLD[3]:p[u%3===0?2:u%3===1?1:0]);}
  }
  function bay(px,g,a,b,type,seed){
    if(BAYS[type]){root[BAYS[type]].bay(px,a,b,type);return;}
    const mid=(a+b)/2,half=Math.min(type==='door'?23:36,(b-a)/2-11),fv=W0<100?78:82,spring=type==='door'?34:36,arch=(u,v,r=half)=>{const d=Math.abs(u+.5-mid);return d<r&&v>=(type==='door'?0:14)&&v<spring+Math.sqrt(Math.max(0,r*r-d*d));};
    if(type==='banner'){for(let v=22;v<86;v++){const w=v<30?R((v-22)*1.2):10;for(let u=-w;u<=w;u++)px(mid+u,v,1,1,Math.abs(u)===w?INK:Math.abs(u)>w-3?GOLD[3]:(u+v)%9===0?'#8a3350':u<0?'#7a2a48':'#5c1f3c');}for(let i=0;i<5;i++)px(mid-4+i*2,58+(2-Math.abs(2-i))*4,2,3,GOLD[4]);px(mid-13,86,27,3,GOLD[2]);px(mid-13,88,27,1,GOLD[4]);return;}
    if(type==='rose'||type==='roseS'){rose(px,mid,type==='roseS');return;}
    if(type==='slit'){for(let v=18;v<66;v++)for(let u=-9;u<=9;u++){const t=60+R(Math.sqrt(Math.max(0,60-u*u*.9)))-6,a=Math.abs(u);if(v>t||a>8)continue;px(mid+u,v,1,1,a===8||v===t||v===18?INK:a===7?GOLD[u<0?3:1]:a===0||v%12===0?INK:(u+v)%6===0?STONE[6]:v>44?STONE[4]:STONE[3]);}for(let u=a+9;u<b-9;u++){px(u,fv,1,9,STONE[1]);px(u,fv,1,1,GOLD[2]);px(u,fv+8,1,1,GOLD[3]);}return;}
    // Moldura do arco em aduelas, com chave de latão.
    for(let u=R(mid-half-5);u<=mid+half+5;u++)for(let v=type==='door'?0:14;v<spring+half+6;v++){
      if(arch(u,v))continue;const d=Math.abs(u+.5-mid),in5=d<half+5&&(v<spring?true:Math.hypot(d,v-spring)<half+5);if(!in5)continue;
      const an=v<spring?F(v/8):F(Math.atan2(v-spring,u-mid)*6)+40,edge=v<spring?d>half+4:Math.hypot(d,v-spring)>half+4,inner=v<spring?d<half+1:Math.hypot(d,v-spring)<half+1;
      px(u,v,1,1,edge?INK:inner?GOLD[u<mid?4:2]:STONE[an%2?5:4]);}
    for(let i=0;i<9;i++)px(mid-4+F(i/4),spring+half-2+i,9-F(i/4)*2,1,GOLD[i===8?4:i<2?1:3]);
    // Friso de ondas.
    if(!CALM)for(let u=a+9;u<b-9;u++){px(u,fv,1,9,STONE[1]);px(u,fv,1,1,GOLD[2]);px(u,fv+8,1,1,GOLD[3]);const w=R(3+Math.sin(u*.42)*2.4);px(u,fv+1+w,1,1,STONE[5]);if(u%15<3)px(u,fv+2+w,1,1,STONE[6]);}
    // Galeria alta: arcos miúdos com livros ou vela.
    if(W0>100&&!CALM)for(let u=a+14,i=0;u+12<b-8;u+=17,i++){const n=h(i,a,seed);for(let x=0;x<12;x++){const t=8+R(Math.sqrt(Math.max(0,30-(x-5.5)**2)));px(u+x,94,1,t+1,x===0||x===11?STONE[1]:n>.62?'#3a2438':'#121828');if(n<=.62&&x>1&&x<10){const p=BOOK[F(h(x>>1,i,a)*6)];px(u+x,95,1,6+F(h(x>>1,i)*3),p[x%2?1:2]);}}
      if(n>.62){px(u+5,95,2,4,'#e0cfa0');px(u+5,99,2,2,'#ffb04a');px(u+5,101,1,1,'#fff2b8');}}
    const L=R(mid-half),Rr=R(mid+half);
    if(type==='books'){books(px,L,Rr,14,74,seed+a,arch);for(let v=14;v<66;v++){const u=mid+6+F((v-14)*.22);px(u-1,v,3,1,INK);px(u,v,1,1,WOOD[4]);px(u+10,v,3,1,INK);px(u+11,v,1,1,WOOD[3]);if(v%7===0)px(u+1,v,10,2,WOOD[3]);}}
    else for(let u=L;u<Rr;u++)for(let v=type==='door'?0:14;v<spring+half;v++)if(arch(u,v)){
      const d=Math.abs(u-mid),r=v<spring?half-d:half-Math.hypot(d,v-spring),shade=r<4;let c='#0e1424';
      if(type==='door')c=r<3?STONE[0]:v<10&&(v+F(d/3))%3===0?'#24405a':'#0c1628';
      else if(type==='statue')c=shade?'#121a2a':(u*3+v)%7===0?'#2c4258':v>50?'#22344a':'#1b2a3e';
      else if(type==='cascade')c=shade?'#0a1420':v>58?'#101c2c':'#14304a';
      else if(type==='sea'){const k=(v-14)/58+Math.sin(u*.2+v*.1)*.06+((u+v)%2)*.06;c=SEA[clamp(F(k*4.2),0,3)];}
      else if(type==='gears')c=shade?'#0e1220':(v%9===0||u%14===0)?'#2a2a38':'#1b1c2a';
      else if(type==='lamps')c=shade?'#0c0e1a':(u+v*2)%13===0?STONE[2]:STONE[1];
      else if(type==='corals'){const k=(v-14)/58;c=SEA[clamp(F(k*3+((u+v)%2)*.3),0,2)];}
      else if(type==='treasure'||type==='tomb'||type==='pipes'||type==='vaultdoor'||type==='blind')c=shade?'#0c0c16':(v%12===0||(u+F(v/12)%2*8)%16===0)?STONE[0]:STONE[1];
      else if(type==='mirror'){const k=(u-mid)*.5+(v-40);c=r<3?GOLD[u<mid?4:2]:r<5?GOLD[1]:Math.abs(k%26)<5?'#e4f2ff':Math.abs(k%26)<9?'#a4bcdc':v<30?'#3e4a74':'#5c6c9c';}
      else if(type==='glass'){const y=(v-14)/58,m=Math.abs((u-mid)%14)<1||v%19===14,p=Math.sin(u*.33+a)*7+Math.sin(u*.9)*3+24;c=r<2?STONE[6]:r<4?STONE[4]:m?STONE[5]:v<p+14?((u*3+v)%7===0?KELP[3]:v<p?KELP[1]:KELP[2]):(u+v*2)%23<3?'#f4ffe4':y>.7?'#dcf6d8':y>.45?STONE[6]:STONE[5];}
      else if(type==='open'){g.clearRect(u,H-v-1,1,1);continue;}
      px(u,v,1,1,c);}
    if(type==='statue')statue(px,mid);
    if(type==='lamps')for(const [x,y,k]of half>30?[[-21,42,1],[-7,54,0],[8,36,1],[21,50,0]]:[[-12,42,1],[4,54,0],[14,34,1]]){for(let v=y+11;v<spring+Math.sqrt(Math.max(0,half*half-x*x));v++)px(mid+x,v,1,1,IRON[v%3?2:4]);px(mid+x-5,y-1,11,12,INK);px(mid+x-4,y,9,10,k?'#ff9a4a':'#ffb45c');px(mid+x-2,y+1,5,7,'#fff2b8');px(mid+x-5,y+10,11,2,GOLD[3]);px(mid+x-4,y-2,9,2,GOLD[2]);}
    if(type==='corals'){const C=[['#8a2f5e','#e0709c','#ffc6cf'],['#96502a','#ef8a4a','#ffd8a0'],['#4a3a94','#8f84ea','#dcd8ff'],['#1f7a78','#52cfc0','#d6fff0']],put=(x,y,w,t,c)=>{for(let q=0;q<w;q++)for(let e=0;e<t;e++)if(arch(R(x)+q,R(y)+e))px(R(x)+q,R(y)+e,1,1,c);};
      // Leques e galhos: cada ramo se divide, afina e termina numa ponta clara.
      const br=(x,y,d,l,w,c,pass)=>{for(let k=0;k<l;k++){x+=Math.sin(d);y+=Math.cos(d);if(pass)put(x,y,w,1.4,k%3===0&&w>1?c[2]:c[1]);else put(x-1,y-1,w+2,3,k%2?c[0]:INK);}if(l<6){if(pass)put(x,y,w+1,2,c[2]);return;}const s=.42+h(l,x|0)*.25;br(x,y,d-s,l*.68,Math.max(1,w-1),c,pass);br(x,y,d+s,l*.68,Math.max(1,w-1),c,pass);if(w>2)br(x,y,d*.4,l*.6,w-2,c,pass);};
      [[-.62,13,3,2],[.6,15,3,1],[-.22,17,4,0],[.24,12,3,3],[.02,9,3,1]].forEach(([u,l,w,c],i)=>{for(const pass of[0,1])br(mid+u*half,14,u*.22+(h(i,seed)-.5)*.2,l,w,C[(c+seed)%4],pass);});
      for(let i=0;i<9;i++){const x=mid-half+4+i*(half*2-8)/9;put(x,14,6,3+h(i,seed)*4,STONE[2]);put(x+1,16+h(i,seed)*3,3,1,C[i%4][2]);}}
    if(type==='treasure')for(const v of[14,34,52]){for(let u=L+1;u<Rr-1;u++)if(arch(u,v+2)){px(u,v,1,3,WOOD[3]);px(u,v+2,1,1,WOOD[4]);}for(let i=0;i<6;i++){const x=L+7+i*(half*2-10)/6,n=h(i,v,seed),y=v+3;if(!arch(x-4,y+11)||!arch(x+7,y+11))continue;
      if(n<.3)for(let k=0;k<26;k++){const a=h(k,i,v)*9-4,b=h(k,v)*(5-Math.abs(a));px(x+a,y+Math.max(0,b),2,1,GOLD[k%3+2]);}else if(n<.55){px(x-4,y,9,8,INK);px(x-3,y,7,7,GOLD[2]);px(x-3,y+4,7,1,GOLD[4]);px(x-1,y+7,3,3,GOLD[3]);px(x-5,y+8,11,2,GOLD[4]);}else if(n<.8){const c=GLASS[F(n*40)%5];for(let k=0;k<9;k++){const w=k<4?k:8-k;px(x-w-1,y+k,w*2+3,1,INK);px(x-w,y+k,w*2+1,1,c[1]);px(x-w,y+k,1+(w>>1),1,c[2]);}}else{px(x-5,y,11,9,INK);px(x-4,y,9,8,'#6b4636');px(x-4,y+5,9,1,GOLD[3]);px(x-1,y+3,3,3,GOLD[4]);}}}
    if(type==='tomb'){px(L+3,14,Rr-L-6,16,INK);px(L+4,14,Rr-L-8,14,STONE[3]);px(L+4,26,Rr-L-8,2,STONE[5]);px(L+2,28,Rr-L-4,5,INK);px(L+3,29,Rr-L-6,3,STONE[5]);for(let i=-1;i<2;i++){px(mid+i*(half*.55)-4,17,9,8,STONE[1]);px(mid+i*(half*.55)-1,19,3,4,GOLD[3]);}
      for(let u=-half*.62;u<half*.62;u++){const t=R(5+3*Math.sin((u/half+.62)*2.5));px(mid+u,33,1,t,STONE[4]);px(mid+u,33+t,1,1,STONE[6]);}px(mid-half*.6,37,9,7,STONE[6]);px(mid-half*.6+2,39,2,2,INK);
      for(const s of[-1,1]){const x=mid+s*(half-7);px(x-1,33,4,9,'#e0cfa0');px(x,42,2,4,'#ffb04a');px(x,43,1,2,'#fff2b8');}px(mid-3,56,7,7,'#cfc4a8');px(mid-2,58,2,2,INK);px(mid+2,58,2,2,INK);px(mid-1,55,3,2,'#a89a80');}
    if(type==='pipes'){for(const [y,w]of[[22,7],[40,9],[58,6]])for(let u=L+2;u<Rr-2;u++)if(arch(u,y+w)){for(let k=0;k<w;k++)px(u,y+k,1,1,k===0||k===w-1?INK:(u-L)%17<3?GOLD[k>w/2?3:1]:k>w*.6?'#a8d8c8':k>w*.35?'#4f8f8c':'#295a60');}for(const x of[-18,12]){for(let v=22;v<62;v++)for(let k=0;k<6;k++)px(mid+x+k,v,1,1,k===0||k===5?INK:k<2?'#a8d8c8':k<4?'#4f8f8c':'#295a60');}for(let i=0;i<24;i++){const a=i/24*TAU;px(mid+R(Math.cos(a)*9)-1,45+R(Math.sin(a)*9)-1,3,3,INK);}for(let i=0;i<24;i++){const a=i/24*TAU;px(mid+R(Math.cos(a)*9),45+R(Math.sin(a)*9),2,2,'#d8604a');}px(mid-7,45,16,2,'#a8402f');px(mid,38,2,16,'#a8402f');px(mid-1,44,4,4,GOLD[4]);}
    if(type==='vaultdoor'){for(let x=-32;x<=32;x++)for(let y=-32;y<=32;y++){const d=Math.hypot(x,y);if(d>32||46+y<14)continue;const a=(Math.atan2(y,x)+TAU)%TAU,bolt=d>25&&d<30&&Math.abs((a/TAU*12)%1-.5)<.13,spoke=d<20&&d>5&&Math.abs(Math.sin(a*3))*d<1.8;px(mid+x,46+y,1,1,d>31||Math.abs(d-23)<.8?INK:bolt?GOLD[4]:spoke||Math.abs(d-19)<1.4||d<5?GOLD[y-x>0?4:2]:d>23?GOLD[y-x>6?2:y-x>-14?1:0]:STONE[y-x>10?5:y-x>-10?4:3]);}}
    if(type==='glass'){for(const s of[-1,1])for(let v=14;v<30;v++){const x=mid+s*(half-10);px(x+Math.sin(v*.5)*2,v,2,1,KELP[1]);if(v%4===0)px(x+Math.sin(v*.5)*2+(v%8?2:-3),v,3,2,GLASS[(a+v)%5][1]);}}
    if(type==='cascade'){for(let u=mid-15;u<=mid+15;u++){px(u,50,1,14,(u-mid+30)%6<2?IRON[1]:'#0a1420');px(u,64,1,2,IRON[3]);px(u,49,1,1,IRON[2]);}for(let u=mid-26;u<=mid+26;u++){px(u,14,1,9,STONE[u<mid?4:3]);px(u,22,1,2,STONE[6]);if((u-mid+40)%9===0)px(u,14,1,8,STONE[1]);}}
    if(type==='sea'){for(let i=0;i<7;i++){let x=L+6+i*10;const t=14+h(i,5)*32;for(let v=0;v<t;v++){const xx=x+Math.sin(v*.22+i)*2.5;if(arch(xx,14+v)){px(xx,14+v,2,1,KELP[v%4?1:2]);if(v%5===0)px(xx+(v%2?2:-2),14+v,2,1,KELP[3]);}}}
      for(let v=14;v<spring+half;v++)for(const u of[mid-13,mid+12])if(arch(u,v)){px(u,v,2,1,IRON[1]);px(u,v,1,1,IRON[3]);}for(let u=L;u<Rr;u++)for(const v of[30,50])if(arch(u,v)){px(u,v,1,2,IRON[1]);px(u,v+1,1,1,IRON[3]);}
      for(const [x,y]of[[-20,40],[4,24],[20,56]]){for(let i=0;i<9;i++){px(mid+x+i*.8,y+i,1,1,'#d8fff4');px(mid+x-i*.6,y+i*.5,1,1,'#a8ece0');}}}
    if(type==='gears')for(const [x,y,r]of[[-13,36,17],[15,48,12],[13,24,9]])gear(px,mid+x,y,r);
    if(type==='gears')for(const x of[-30,29])for(let v=16;v<56;v++)px(mid+x,v,v%6<4?3:1,1,v%6===0?INK:IRON[v%6<2?4:2]);
    if(type==='open'){for(let u=L;u<Rr;u++){px(u,14,1,3,STONE[5]);px(u,27,1,3,STONE[u%9?5:6]);px(u,26,1,1,INK);if(u%8<4){px(u,17,1,9,STONE[u%8<2?5:3]);}}for(let v=52;v<spring+half;v++)px(mid,v,1,1,IRON[v%3?2:4]);px(mid-4,42,9,10,INK);px(mid-3,43,7,8,'#ffb45c');px(mid-1,44,3,6,'#fff2c0');px(mid-5,51,11,2,GOLD[3]);}
    if(type==='door'){for(let i=0;i<3;i++)px(L+2,i*2,Rr-L-4,1,STONE[4-i]);for(const s of[-1,1]){const x=mid+s*(half-4);px(x-2,34,5,8,INK);px(x-1,35,3,6,'#ffc46a');px(x-1,38,3,2,'#fff2c0');px(x-2,42,5,2,GOLD[3]);}}
  }
  function gear(px,cx,cy,r){for(let x=-r-3;x<=r+3;x++)for(let y=-r-3;y<=r+3;y++){const d=Math.hypot(x,y),t=Math.cos(Math.atan2(y,x)*10)>0?r+2.6:r;if(d>t)continue;const cut=d>r*.4&&d<r*.74&&Math.abs(Math.sin(Math.atan2(y,x)*3))*d>1.7;px(cx+x,cy+y,1,1,d>t-1.2||d<r*.14?INK:cut?'#0d0f1a':Math.abs(d-r*.86)<.7?GOLD[0]:y-x>r*.7?GOLD[3]:y-x>-r*.5?GOLD[1]:GOLD[0]);}}
  function statue(px,m){ // o primeiro arquivista: capuz, túnica pregueada, tomo ao peito e lampião erguido
    px(m-17,14,35,4,STONE[5]);px(m-15,18,31,4,STONE[3]);px(m-15,21,31,1,STONE[6]);
    for(let v=22;v<62;v++){const w=v<46?R(13-(v-22)*.18):R(9-(v-46)*.32);for(let u=-w;u<=w;u++){const f=(u+R(v*.08)+40)%6;px(m+u,v,1,1,Math.abs(u)===w?INK:f===0?STONE[1]:u<-w*.3?STONE[f===1?6:5]:u<w*.4?STONE[4]:STONE[2]);}}
    for(let y=-8;y<=8;y++){const w=R(Math.sqrt(64-y*y)*(y>0?.85:1));for(let u=-w;u<=w;u++)px(m+u,62+y,1,1,Math.abs(u)===w?INK:Math.abs(u)<4&&y<3&&y>-7?'#101828':u<0?STONE[6]:STONE[3]);}
    px(m-2,61,1,2,'#8fe0d8');px(m+2,61,1,2,'#8fe0d8');px(m-7,38,14,11,INK);px(m-6,39,12,9,GOLD[1]);px(m-6,47,12,1,GOLD[4]);px(m-1,39,1,9,GOLD[0]);px(m+2,43,2,2,GOLD[4]);
    for(let i=0;i<12;i++){px(m+8+i,44+i,4,3,INK);px(m+8+i,45+i,3,2,STONE[i<6?4:5]);}px(m+18,46,9,11,INK);px(m+19,47,7,9,'#ffb45c');px(m+21,48,3,7,'#fff2c0');px(m+17,56,11,2,GOLD[3]);
  }
  function rose(px,m,small){ // rosácea monumental com lancetas embaixo
    const cy=small?48:70,r0=small?33:39;for(let x=-r0-7;x<=r0+7;x++)for(let y=-r0-7;y<=r0+7;y++){const d=Math.hypot(x,y);if(d>r0+7)continue;const a=(Math.atan2(y,x)+TAU)%TAU;let c;
      if(d>r0+6)c=INK;else if(d>r0+1)c=F(a/TAU*28)%2?STONE[y>0?6:4]:STONE[y>0?5:3];else if(d>r0)c=GOLD[3];
      else{const seg=a/TAU*12,near=Math.abs(seg-R(seg))*d*TAU/12,ringi=d<8?0:d<20?1:d<31-(small?4:0)?2:3,edge=[8,20,small?27:31].some(q=>Math.abs(d-q)<.8);
        const petal=ringi===3&&Math.hypot(x-Math.cos((F(seg)+.5)/12*TAU)*(r0-4),y-Math.sin((F(seg)+.5)/12*TAU)*(r0-4))<(small?2.6:3.4);
        if(edge||(near<.8&&d>8&&d<35))c=INK;else if(d<8)c=d<3?'#fffbe0':'#ffe08a';else{const p=GLASS[(F(seg)*(ringi===2?1:3)+ringi*2)%5];c=petal?'#ffe9a8':p[ringi===3?0:(x+y*-1)%7===0?2:y>x*.3?1:ringi===1?2:1];}}
      px(m+x,cy+y,1,1,c);}
    if(small)return;
    for(let i=-4;i<=4;i++){const x=m+i*20,p=GLASS[(i+9)%5];for(let u=-6;u<=6;u++){const t=Math.abs(i)<2?0:10+R(Math.sqrt(Math.max(0,40-u*u)))+(Math.abs(i)>2?26:4);for(let v=0;v<t;v++)px(x+u,15+v,1,1,Math.abs(u)===6||v===t-1||v===0?INK:Math.abs(u)===5?GOLD[u<0?3:1]:u===0||v%9===8?INK:p[(u+v)%5===0?2:v%18<9?1:0]);}}
    for(const s of[-1,1])for(let i=0;i<3;i++){const x=m+s*(66+i*9);for(let v=78;v<96;v++)px(x,v,2,1,v%6===0?INK:IRON[v%6<3?4:2]);}
  }
  // Assenta a folha no plano da parede, com a espessura do muro aparecendo no topo.
  function stand(g,c,q,s){const n=c.width,[b,k]=sheet(n,H);k.drawImage(c,0,0);k.globalCompositeOperation='source-atop';k.fillStyle=STONE[2];k.fillRect(0,0,n,H);
    const put=(src,dx,dy)=>{for(let u=0;u<n;u++){const x=q.x+(s>0?u:-u-1)+dx,y=q.y+F(u/2)-H+dy;g.drawImage(src,u,0,1,H,R(x),R(y),1,H);}};
    put(b,s*7,-4);k.fillStyle=STONE[3];k.fillRect(0,0,n,H);for(let i=6;i>0;i--)put(b,s*i,-F(i/2)-1);put(c,0,0);}
  function walls(g,o,room){
    if(big(room)?.walls)return big(room).walls(g,o,room); // a mata fecha a sala no lugar do muro
    const p=plan(room);W0=p.wall;STONE=p.stone;CALM=p.calm||null;LIFT=p.lift?1.3:1;
    try{const l=layout(room);
      const make=(n,b,seed)=>{const c=wallSheet(n,b,seed);if(CALM){hushWall(c,b);STONE=p.dim=p.dim||STONE.map(v=>{const [r,q,b]=hex(v),L=10+(r*.3+q*.59+b*.11)*.5;return'rgb('+CALM.map(t=>R(t*L)).join(',')+')';});}return c;};
      const w=make(R((B.y1-B.y0)*M.K),l.w,11+room.gy*3);stand(g,w,P(o,B.x0,B.y0),-1);STONE=p.stone;stand(g,make(R((B.x1-B.x0)*M.K),l.n,3+room.gx*5),P(o,B.x0,B.y0),1);
      const q=P(o,B.x0,B.y0);for(let v=0;v<W0+4;v++){dot(g,q.x-1,q.y-v,v%11?STONE[2]:STONE[0],1);dot(g,q.x,q.y-v,v%11?STONE[5]:STONE[1],1);}
    }finally{W0=112;STONE=NAVE;CALM=null;}
  }
  const onWall=(o,u,v,s=1)=>{const q=P(o,B.x0,B.y0);return{x:q.x+(s>0?u:-u-1),y:q.y+F(u/2)-v};};
  // Vãos de cada tema. Nas salas de uma tela, o vão do meio vira porta quando há saída naquele lado.
  const ST={steel:['#121826','#222c40','#364358','#526174','#738290','#9aa8ae','#c4ccca'],sea:['#142436','#22405a','#33607a','#4a8290','#6ba4a4','#98c8bc','#d0ead4'],dusk:['#17152a','#272444','#3a365e','#544e7c','#746c9c','#a096bc','#d6cce0'],rose:['#26182e','#432a48','#653f60','#8a5a76','#ae7c8e','#d2a6a8','#f4d8cc'],bronze:['#1c1a22','#34303a','#524a4e','#736860','#968876','#bcae92','#e6dcb8'],wine:['#241624','#42263a','#633a4c','#875662','#a87c7c','#cda89a','#f2dcc0'],violet:['#1c1634','#302654','#4a3c7a','#6a5aa0','#8e7ec2','#b8aadc','#e6dcf6'],
    leaf:['#12262a','#1e4240','#2f6257','#478570','#6aa88a','#9acaa4','#d6eec6'],moss:['#1c2620','#33443a','#4e6450','#6e8468','#92a682','#bcc8a0','#e6eccc'],aqua:['#122a34','#1f4a56','#307078','#4a9698','#74b8b0','#a8d8c8','#e0f6e0'],sky:['#14263c','#234464','#38688c','#558eac','#80b2c4','#b0d4d8','#e4f4ec']};
  const PLAN={
    hall:{wall:112,stone:NAVE,calm:[.80,1.0,1.26]},
    deep:{wall:112,calm:[.72,1.04,1.1],stone:ST.aqua,floor:()=>root.AuroraCistern.tone,
      bays:{n:[[0,96,'pipes'],[96,192,'door'],[192,320,'blind']],w:[[0,92,'blind'],[92,188,'sea'],[188,284,'blind'],[284,372,'statue'],[372,492,'sluice'],[492,574,'blind'],[574,642,'door'],[642,672,'slit']]}},
    palm:{wall:112,calm:[.80,1.07,.90],stone:ST.moss,floor:()=>root.AuroraPalm.tone,
      bays:{n:[[0,100,'estufa'],[100,200,'blind'],[200,300,'estufa'],[300,394,'door'],[394,494,'estufa'],[494,626,'lua'],[626,720,'estufa']],w:[[0,118,'estufa'],[118,186,'door'],[186,299,'estufa']]}},
    cellar:{wall:112,calm:[1.08,.86,1.04],stone:ST.wine,floor:()=>root.AuroraCellar.tone,
      bays:{n:[[0,100,'blind'],[100,196,'garrafas'],[196,292,'garrafas'],[292,390,'blind'],[390,514,'vitral'],[514,613,'blind']],w:[[0,85,'garrafas'],[85,153,'door'],[153,249,'blind'],[249,320,'garrafas'],[320,392,'blind']]}},
    grove:{wall:112,calm:[.70,.98,1.10],lift:1.2,stone:ST.moss,floor:()=>root.AuroraGrove.tone,bays:{n:[],w:[]}},
    slope:{wall:126,calm:[.66,.94,1.34],cru:1.16,stone:ST.steel,floor:room=>root.AuroraSlope.da(room),bays:{n:[],w:[]}},
    mine:{wall:126,calm:[.66,.94,1.34],cru:1.2,stone:ST.steel,floor:room=>root.AuroraMine.da(room),bays:{n:[],w:[]}},
    abbey:{wall:126,calm:[.66,.94,1.34],cru:1.2,stone:ST.steel,floor:room=>root.AuroraAbbey.da(room),bays:{n:[],w:[]}},
    lab:{wall:126,calm:[.8,.95,1.2],cru:1.25,stone:ST.steel,floor:room=>root.AuroraLabArt.da(room),bays:{n:[],w:[]}},
    peak:{wall:126,calm:[.66,.94,1.34],cru:1.2,stone:ST.steel,floor:room=>root.AuroraPeak.da(room),bays:{n:[],w:[]}},
    kiln:{wall:112,calm:[1.06,.95,.95],lift:1.16,stone:ST.bronze,floor:()=>root.AuroraKiln.tone,bays:{n:[],w:[]}},
    hamlet:{wall:126,calm:[.92,1.05,1.0],lift:1.12,stone:ST.bronze,floor:()=>root.AuroraHamlet.tone,bays:{n:[],w:[]}},
    snowbound:{wall:126,calm:[.66,.94,1.34],cru:1.16,stone:ST.steel,floor:()=>root.AuroraSnowbound.tone,bays:{n:[],w:[]}},
    campMata:{calm:[1,1,1],bays:{n:[],w:[]}},campNeve:{calm:[1,1,1],bays:{n:[],w:[]}},campNoite:{calm:[1,1,1],bays:{n:[],w:[]}},campVidro:{calm:[1,1,1],bays:{n:[],w:[]}}, // o planetinha se desenha sozinho (camp-art.js)
    guard:{wall:112,calm:[.86,.97,1.19],stone:ST.steel,floor:()=>root.AuroraGuard.tone,
      bays:{n:[[0,110,'armas'],[110,220,'lancetas'],[220,300,'blind'],[300,380,'blind'],[380,460,'blind'],[460,540,'blind'],[540,613,'blind']],w:[[0,28,'slit'],[28,142,'tapete'],[142,222,'blind'],[222,302,'blind'],[302,392,'blind']]}},
    archive:{calm:[.84,1,1.22],stone:ST.sea,n:['books','sea','blind'],w:['blind','books'],floor:()=>parquet(PAL.deck)},
    tide:{calm:[.72,1.03,1.2],stone:ST.sea,n:['cascade','sea','blind'],w:['blind','blind'],floor:()=>checker(PAL.tide,PAL.tide,36)},
    lantern:{lift:1.55,calm:[.9,.96,1.3],stone:ST.dusk,n:['lamps','statue','blind'],w:['lamps','blind'],floor:()=>hexes(PAL.slate,30,.12)},
    coral:{calm:[1.04,.92,1.18],stone:ST.rose,n:['corals','sea','blind'],w:['blind','blind'],floor:()=>scales(1)},
    vault:{calm:[1.1,.97,.98],stone:ST.bronze,n:['treasure','vaultdoor','blind'],w:['blind','blind'],floor:()=>checker(PAL.stone,PAL.stone,36)},
    mirror:{lift:1.55,calm:[.9,.96,1.3],stone:ST.dusk,n:['mirror','lamps','blind'],w:['blind','blind'],floor:()=>checker(PAL.black,PAL.navy,24,1)},
    crypt:{calm:[.95,.95,1.24],stone:ST.violet,n:['tomb','statue','blind'],w:['blind','blind'],floor:()=>cobble(PAL.stone,34)},
    sanctum:{calm:[.95,.93,1.3],stone:ST.violet,n:['blind','roseS','blind'],w:['blind','lamps'],floor:()=>radial(PAL.plum,266,196)},
    glass:{calm:[0.8,1.08,1.02],stone:ST.leaf,floor:()=>hexes(PAL.sage,26,.1)},trellis:{calm:[0.92,1.04,0.94],stone:ST.moss,floor:()=>herring(PAL.clay)},dew:{calm:[0.72,1.04,1.12],stone:ST.aqua,floor:()=>cobble(PAL.lagoon,20)},
    briar:{calm:[1.06,0.9,1.1],stone:ST.wine,floor:()=>cobble(PAL.mauve,30)},nursery:{calm:[1.08,0.92,1.06],stone:ST.rose,floor:()=>checker(PAL.blush,PAL.cream,22)},prism:{calm:[0.94,0.92,1.3],stone:ST.violet,floor:()=>tri(PAL.plum)},
    canopy:{calm:[0.78,1,1.2],stone:ST.sky,floor:()=>plank(PAL.drift)},spectrum:{calm:[0.92,0.92,1.3],stone:ST.violet,floor:()=>checker(PAL.black,PAL.plum,28,1)},heart:{calm:[1.12,0.88,1],stone:ST.wine,floor:()=>radial(PAL.wine,260,192)},
    // Salas da estufa que repetem o tema da parede ganham piso próprio.
    'reliquary':{calm:[0.92,1.04,0.94],stone:ST.moss,floor:()=>parquet(PAL.deck)},'vines':{calm:[0.8,1.08,1.02],stone:ST.leaf,floor:()=>cobble(PAL.sage,26)},'spores':{calm:[1.08,0.92,1.06],stone:ST.rose,floor:()=>hexes(PAL.mauve,28,.14)},'fount':{calm:[0.72,1.04,1.12],stone:ST.aqua,floor:()=>tiles(PAL.lagoon,16)},'antechamber':{calm:[1.12,0.88,1],stone:ST.wine,floor:()=>herring(PAL.wine)},'observatory':{calm:[0.78,1,1.2],stone:ST.sky,n:['open','open','open'],w:['glass','glass'],floor:()=>checker(PAL.black,PAL.navy,26,1)},
  };
  const GARDEN=['glass','trellis','dew','briar','nursery','prism','canopy','spectrum','heart'];
  function plan(room){
    if(!room||room.forest)return null;const p=room.id in PLAN&&room.id!==room.theme&&!room.bounds?PLAN[room.id]:PLAN[room.theme];if(!p)return null;
    p.wall=p.wall||92;p.garden=GARDEN.includes(room.theme);return p;
  }
  function layout(room){
    if(room.theme==='hall')return{n:NORTH,w:WEST};
    const p=plan(room);if(p.bays)return p.bays;const N=p.n||['glass','glass','glass'],V=p.w||['glass','glass'],d=room.doors||{};
    return{n:[[0,96,N[0]],[96,192,d.n?'door':N[1]],[192,288,N[2]]],w:d.w?[[0,46,'slit'],[46,114,'door'],[114,160,'slit']]:[[0,80,V[0]],[80,160,V[1]]]};
  }

  /* ---------- Piso: calculado ponto a ponto, no plano do chão ---------- */
  const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255];};
  const PAL={cream:['#6d7486','#8f96a0','#b2b4b0','#cfcbb8'],navy:['#1c2740','#283857','#36496b','#4a6284'],tide:['#17424e','#22606a','#348488','#5cb0a6','#a0dcc8'],basalt:['#161b28','#222a3a','#30394b','#445064'],plum:['#241a3a','#33264e','#463566','#604a84'],deck:['#2e1e24','#50342e','#74503c','#98704e','#bc9468'],gold:GOLD,ink:[INK]};
  for(const k in PAL)PAL[k]=PAL[k].map(hex);const TINT=GLASS.map(p=>hex(p[1]));
  Object.assign(PAL,Object.fromEntries(Object.entries({slate:['#1d2136','#2c3250','#40486a','#5c6688'],wine:['#2e1628','#4c2338','#6e364a','#96545c'],black:['#10121e','#1a1e30','#272d44','#3e4664'],stone:['#262540','#3c3a5a','#565276','#787296','#9c94b0'],sage:['#243c38','#3a5c4e','#5a8068','#82a684','#b4cca0'],clay:['#4a2a2c','#75443c','#9a6250','#bc8668','#dcb088'],lagoon:['#173c48','#275c66','#418488','#6aaea6','#a4d6c4'],mauve:['#2e1e38','#4a3252','#6c4c6e','#926c8c','#bc98a8'],blush:['#5a344a','#84506a','#aa7488','#cc9ca4'],drift:['#22364a','#3a5670','#587a90','#7e9eac','#aac4c4']}).map(([k,v])=>[k,v.map(hex)])));
  const nz=(a,b=0,c=0)=>h(a,b,c),grain=(x,y)=>nz(F(x/3),F(y/3),9),inkc=PAL.ink[0];
  const checker=(p,q,s,star)=>(x,y)=>{const i=F(x/s),j=F(y/s),u=x-i*s,v=y-j*s;if(u<1||v<1)return p[0];if(star&&(i+j)%2===0&&nz(i,j)>.72&&Math.abs(u-s/2)*Math.abs(v-s/2)<7&&Math.hypot(u-s/2,v-s/2)<s*.38)return PAL.gold[Math.hypot(u-s/2,v-s/2)<3?4:2];const c=(i+j)%2?q:p,w=Math.sin((x+y*1.7+nz(i,j)*90)*.23+Math.sin(y*.11)*3);return c[clamp(1+(nz(i,j,2)>.5?1:0)+(w>.93?1:w<-.96?-1:0)+(u<2.6||v<2.6?1:0),0,3)];};
  const scales=pink=>(x,y)=>{const row=F(y/12),sx=x+(row%2)*12,i=F(sx/24),u=sx-i*24-12,v=y-row*12,d=Math.hypot(u,v),up=d<12.6,id=up?[i,row]:[i+(u>0?1:0),row-1],dd=up?d:Math.hypot(Math.abs(u)-12,v+12),k=nz(...id,4),g=grain(x,y),sand=Math.sin(x*.021+1)*Math.cos(y*.027)*.5+Math.sin(x*.05+y*.04)*.25;
    if(sand>(pink?.24:.42)+g*.1){const w=Math.sin((x*.5+y)*.32+Math.sin(x*.06)*2);return hex(w>.7?'#d8c698':w<-.7?'#93825e':g>.9?'#f0e2b8':'#b8a679');}
    if(Math.abs(dd-12.4)<.8)return PAL.navy[0];const c=pink?(k>.5?PAL.slate:PAL.navy):PAL.tide;return k>.88&&dd<9?PAL.gold[dd<4?4:2]:c[clamp(F(k*3)+(dd<5?1:0)+(dd>10?-1:0)+(dd<2.4?1:0),0,c.length-1)];};
  const plates=()=>(x,y)=>{const i=F(x/33),j=F(y/42),u=x-i*33,v=y-j*42;if(u<1.4||v<1.4)return inkc;if((u<6||u>28)&&(v<6||v>37)&&Math.abs(u-(u<16?4:30))<1.4&&Math.abs(v-(v<16?4:39))<1.4)return PAL.gold[3];const rust=Math.sin(x*.05+j)*Math.sin(y*.06+i)>.62;return (rust?PAL.clay:PAL.slate)[clamp(1+((F((u+v)/5)+F((u-v+99)/5))%2)+(u<3||v<3?1:0)-(grain(x,y)>.9?1:0)-(rust?1:0),0,3)];};
  const hexes=(p,s,gold)=>(x,y)=>{const q=x/s*1.1547,e=y/s-q/2,a=R(q),c=R(e),b=R(-q-e);let i=a,j=c;const da=Math.abs(a-q),dc=Math.abs(c-e),db=Math.abs(b+q+e);if(da>dc&&da>db)i=-c-b;else if(dc>db)j=-a-b;const cx=i*s/1.1547,cy=(j+i/2)*s,u=Math.abs(x-cx),v=Math.abs(y-cy),d=Math.max(v,u*.866+v*.5)/(s/2),n=nz(i,j,2);if(d>.95)return p[0];if(n<gold)return d>.8?PAL.gold[2]:d<.42?PAL.gold[Math.abs(u-v)<1.5?4:3]:p[1];return p[clamp((n>.6?2:1)+(d>.84&&x+y<cx+cy?1:0)+(Math.abs(d-.56)<.05?-1:0)+(n>.9?1:0)-(grain(x,y)>.95?1:0),0,p.length-1)];};
  const herring=p=>(x,y)=>{const s=11,a=F(x/s),b=F(y/s),k=((a-b)%4+4)%4,hor=k<2,u=x-a*s,v=y-b*s,id=hor?[a-k,b]:[a,b-(3-k)],n=nz(...id,3),edge=hor?(v<1||(k===0&&u<1)):(u<1||(k===3&&v<1)),lite=hor?v<2.3:u<2.3;return edge?p[0]:p[clamp((n>.7?3:n>.3?2:1)+(lite?1:0)-(grain(x,y)>.93?1:0),1,p.length-1)];};
  const cobble=(p,s)=>(x,y)=>{const i=F(x/s),j=F(y/s);let a=9e9,b=9e9,id=0,dx=0,dy=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const X=(i+m+.18+nz(i+m,j+n,5)*.64)*s,Y=(j+n+.18+nz(i+m,j+n,6)*.64)*s,d=Math.hypot(x-X,y-Y);if(d<a){b=a;a=d;id=nz(i+m,j+n,7);dx=x-X;dy=y-Y;}else if(d<b)b=d;}const e=b-a;if(e<1.7)return p[0];return p[clamp((id>.66?3:id>.25?2:1)+(e<4.2?(dx+dy<0?1:-1):0)-(grain(x,y)>.94?1:0),0,p.length-1)];};
  const tiles=(p,s)=>(x,y)=>{const i=F(x/s),j=F(y/s),u=x-i*s,v=y-j*s,n=nz(i,j);if(u<1||v<1)return p[0];const w=Math.sin(i*.8+Math.sin(j*.7)*1.6);return n>.95?PAL.gold[u<3||v<3?3:2]:p[clamp((w>.55?3:w>-.3?2:1)+(n>.8?1:n<.15?-1:0)+(u<2.4||v<2.4?1:0),0,p.length-1)];};
  const tri=p=>(x,y)=>{const s=34,a=x/s+y/s*.5,b=y/s,i=F(a),j=F(b),f=a-i,g=b-j,t=f+g>1?1:0,n=nz(i,j,t),e=Math.min(f,g,Math.abs(f+g-1));if(e<.035)return n>.5?PAL.gold[1]:p[0];const c=n>.9?TINT[F(n*50)%5]:null,k=clamp(F(n*2.4)+1+(e<.09?1:0),0,3);return c?c.map((v,z)=>v*.45+p[2][z]*.55):p[k];};
  const plank=p=>(x,y)=>{const j=F(y/13),off=nz(j,5)*70,i=F((x+off)/74),u=(x+off)-i*74,v=y-j*13;if(v<1||u<1)return p[0];if((u<5||u>70)&&Math.abs(v-6.5)<1.5&&(u<3.6||u>71.4))return PAL.basalt[0];const g=Math.sin(x*.07+Math.sin(y*.9+j)*2+j*7)+nz(F(x/9),F(y/2),j)*.8;return p[clamp(2+(nz(i,j)>.6?1:nz(i,j)<.2?-1:0)+(g>1.25?1:g<-.6?-1:0)+(v<2.4?1:0),1,4)];};
  const parquet=p=>(x,y)=>{const s=36,i=F(x/s),j=F(y/s),u=x-i*s,v=y-j*s,t=(i+j)%2?u:v,k=F(t/9);if(t%9<1||u<1||v<1)return p[0];return p[clamp(1+F(nz(i,j,k)*3)+(t%9<2.2?1:0),1,4)];};
  const radial=(p,cx,cy)=>(x,y)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)+TAU)%TAU;for(const [r,w]of[[112,1.6],[84,1.4],[30,1.4]])if(Math.abs(d-r)<w)return PAL.gold[r===84?2:3];const n=d<30?8:d<84?16:32,t=a/TAU*n,s=F(t),e=(t-s),rr=F(d/28);if(Math.min(e,1-e)*d*TAU/n<.8||d%28<1)return inkc;if(d>30&&d<84&&Math.abs(e-.5)<.32*(1-Math.abs(d-57)/27))return PAL.gold[Math.abs(e-.5)<.07?3:1];return p[clamp((nz(s,rr)>.5?2:1)+(d%28<3?1:0)-(grain(x,y)>.95?1:0),0,3)];};
  const ZONES=[330,650,784,1036],ARENA=[900,292],GLOBE=[186,292];
  function nave(x,y){
    const n=(a,b=0,c=0)=>h(a,b,c),grit=n(F(x/3),F(y/3),9);let c;
    for(const z of ZONES){const d=x-z;if(d>=-9&&d<9){if(Math.abs(d)>7)return PAL.ink[0];if(Math.abs(d)>5)return PAL.gold[2];const a=(y%22+22)%22;return(d>-3&&d<3&&((a<13&&(a<2||Math.abs(d)>1||a>10))||a===17))?PAL.gold[3]:PAL.navy[1];}}
    if(x<ZONES[0]){ // mármore xadrez e a rosa dos ventos sob o globo
      const dx=x-GLOBE[0],dy=y-GLOBE[1],d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
      if(d<76){if(d>73||Math.abs(d-62)<1.2||d<22)return d<22?PAL.navy[d<20?1:0]:PAL.gold[3];if(d>62){const i=F((a+Math.PI)/TAU*48);return i%4===0?PAL.gold[3]:PAL.navy[i%2?1:2];}
        const q=Math.abs(((a/TAU*8)%1+1)%1-.5)*2,long=F((a/TAU*8+.5+16)%2),tip=long?58:42;return d<tip*(q)+4&&q>.35?(((a/TAU*16)%1+1)%1>.5?PAL.gold[3]:PAL.gold[1]):PAL.navy[(F(d/9)+F(a*3+9))%2?2:3];}
      const i=F(x/26),j=F(y/26),u=x-i*26,v=y-j*26;if(u<1||v<1)return PAL.navy[0];const p=(i+j)%2?PAL.cream:PAL.navy,vein=Math.sin((x+y*1.7+n(i,j)*90)*.23+Math.sin(y*.11)*3);
      return p[clamp(1+(n(i,j,2)>.5?1:0)+(vein>.93?1:vein<-.96?-1:0)+(u<2.6||v<2.6?1:0),0,3)];
    }
    if(x<ZONES[1]){ // escamas de mosaico, areia trazida pela maré
      const sand=Math.sin(x*.021+1)*Math.cos(y*.027)*.5+Math.sin(x*.05+y*.04)*.25;if(y>420&&sand+(y-420)/120>.42+grit*.12){const r=Math.sin((x*.5+y)*.32+Math.sin(x*.06)*2);return hex(r>.7?'#d8c698':r<-.7?'#93825e':grit>.9?'#f0e2b8':'#b8a679');}
      const row=F(y/12),sx=x+(row%2)*12,i=F(sx/24),u=sx-i*24-12,v=y-row*12,d=Math.hypot(u,v),up=d<12.6,id=up?[i,row]:[i+(u>0?1:0),row-1],dd=up?d:Math.hypot(Math.abs(u)-12,v+12),k=n(...id,4);
      if(Math.abs(dd-12.4)<.8)return PAL.navy[0];if(k>.93&&grit>.25)return PAL.basalt[1+(grit>.7?1:0)];return k>.86&&dd<9?PAL.gold[dd<4?4:2]:PAL.tide[clamp(F(k*3)+(dd<5?1:0)+(dd>10?-1:0)+(dd<2.4?1:0),0,4)];
    }
    if(x<ZONES[2]){ // chapas de basalto com rebites
      const i=F(x/33),j=F(y/42),u=x-i*33,v=y-j*42;if(u<1.4||v<1.4)return PAL.ink[0];if((u<6||u>28)&&(v<6||v>37)&&Math.abs(u-(u<16?4:30))<1.4&&Math.abs(v-(v<16?4:39))<1.4)return PAL.gold[3];
      return PAL.basalt[clamp(1+((F((u+v)/5)+F((u-v+99)/5))%2)+(u<3||v<3?1:0)-(grit>.92?1:0),0,3)];
    }
    if(x<ZONES[3]){ // arena: raios de mármore roxo e anéis de latão
      const dx=x-ARENA[0],dy=y-ARENA[1],d=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)+TAU)%TAU;
      for(const [r,w]of[[118,2.6],[108,1],[74,1.6],[34,1.6]])if(Math.abs(d-r)<w)return PAL.gold[n(F(a*40),r)>.9?1:r===118?3:2];
      if(d<34){const s=Math.abs(Math.sin(a*2.5+.3));return d<30*(.35+.65*s*s)?PAL.gold[d<10?4:a%.4>.2?3:2]:PAL.navy[1];}
      if(d<74){const w=(a/TAU*16+d*.012)%1,wave=Math.abs(d-54+Math.sin(a*16)*5);return wave<2?PAL.tide[3]:PAL.navy[(w>.5?1:2)+(grit>.94?1:0)];}
      if(d<108){const s=a/TAU*24,i=F(s),e=Math.abs(s-i-.5);if(e>.47)return PAL.ink[0];if(i%3===0&&e<.2&&Math.abs(d-91)<11*(1-e*5))return PAL.gold[Math.abs(d-91)<4?4:3];return PAL.plum[(i%2)+1+(d>104||e>.43?1:0)];}
      if(d<118)return F(a/TAU*60)%2?PAL.navy[2]:PAL.plum[1];
      const s=F((a/TAU)*36),rr=F(d/30),e=(a/TAU*36)%1;if(d%30<1.2||e<.02)return PAL.ink[0];return PAL.plum[clamp((n(s,rr)>.55?2:1)+(d%30<3?1:0)-(grit>.95?1:0),0,3)];
    }
    // Mirante: tábuas de convés.
    const j=F(y/13),off=n(j,5)*70,i=F((x+off)/74),u=(x+off)-i*74,v=y-j*13;if(v<1||u<1)return PAL.deck[0];if((u<5||u>70)&&Math.abs(v-6.5)<1.5&&(u<3.6||u>71.4))return PAL.basalt[0];
    const g=Math.sin(x*.07+Math.sin(y*.9+j)*2+j*7)+n(F(x/9),F(y/2),j)*.8;return PAL.deck[clamp(2+(n(i,j)>.6?1:n(i,j)<.2?-1:0)+(g>1.25?1:g<-.6?-1:0)+(v<2.4?1:0),1,4)];
  }
  function floor(g,o,room){
    const pl=plan(room),own=big(room),hall=room.theme==='hall',tone=hall?nave:pl.floor(room),N=layout(room).n,rs=N.find(b=>b[2]==='roseS');
    const W=g.canvas.width,HH=g.canvas.height,[c,k]=sheet(W,HH),im=k.createImageData(W,HH),d=im.data;
    for(let py=0;py<HH;py++)for(let qx=0;qx<W;qx++){
      const sx=qx-o.x+.5,sy=py-o.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(x<B.x0-2||y<B.y0-2||x>B.x1+2||y>B.y1+2)continue;
      let [r,gg,b]=tone(x,y),m=1;
      if(pl.cru){r*=pl.cru;gg*=pl.cru;b*=pl.cru;}else if(pl.calm){const t=pl.calm,L=r*.3+gg*.59+b*.11,v=(17+L*.31)*(pl.lift||1),k=.13;r=t[0]*v+r*k;gg=t[1]*v+gg*k;b=t[2]*v+b*k;}
      // Sombra ao pé das paredes, em pontilhado; luz da rosácea deitada na arena.
      const wall=Math.min(x-B.x0,y-B.y0),bay=((qx&1)*2+(py&1)*3)%4/4;if(wall<34)m-=.12+.3*clamp(F((34-wall)/34*4+bay)/4,0,1);
      const lx=x-((hall?952:266)+(y-(hall?190:130))*.42),ly=(y-(hall?176:124))*.92,ld=Math.hypot(lx,ly);
      if((hall||rs)&&ld<(hall?72:46)){const a=(Math.atan2(ly,lx)+TAU)%TAU,s=a/TAU*12,e=Math.abs(s-R(s))*ld*.52;if(e>1&&ld>9&&![24,46].some(q=>Math.abs(ld-q)<1.4)){const t=TINT[(F(s)*(ld>46?1:3)+(ld<24?1:ld<46?2:4))%5],f=pl.calm?.12:.3;r=r*(1-f)+t[0]*f*1.25;gg=gg*(1-f)+t[1]*f*1.25;b=b*(1-f)+t[2]*f*1.25;}else if(ld<=9){r+=50;gg+=42;b+=18;}}
      if(own?.light)m*=own.light(x,y);
      const p=(py*W+qx)*4;d[p]=clamp(r*m,0,255);d[p+1]=clamp(gg*m,0,255);d[p+2]=clamp(b*m,0,255);d[p+3]=255;}
    k.putImageData(im,0,0);g.drawImage(c,0,0);
    if(own)return own.floor(g,o,room);
    if(!hall)return;
    brook(g,o);
    // Fendas compridas com luz de maré, e limo nas juntas.
    for(const [x,y,n,s]of[[250,430,30,1],[360,130,26,2],[820,450,34,3],[1030,120,24,4],[120,150,18,5]]){let a=x,b=y,p=P(o,a,b);for(let i=0;i<n;i++){a+=(h(i,s)-.4)*9;b+=(h(i,s,2)-.45)*8;const q=P(o,a,b);line(g,p.x,p.y+1,q.x,q.y+1,'#4f9a98');line(g,p.x,p.y,q.x,q.y,INK,2);p=q;}}
    for(let i=0;i<60;i++){const x=B.x0+h(i,1)*(B.x1-B.x0),y=h(i,3)>.5?B.y1-h(i,2)*26:B.y0+h(i,2)*24,q=P(o,x,y);dot(g,q.x,q.y,KELP[1+i%3],3+i%4,2);dot(g,q.x+1,q.y-1,KELP[3+i%2],2);}
  }
  let riacho=null; // recorte da água do riacho, feito uma vez
  const BROOK=[[417,72],[415,130],[425,170],[455,205],[470,240]];
  function brook(g,o){ // a cascata corre até a poça, entre pedras
    const at=t=>{const i=Math.min(3,F(t*4)),f=t*4-i,a=BROOK[i],b=BROOK[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];};
    for(const [w,c]of[[21,INK],[19,STONE[4]],[15,INK],[13,SEA[1]],[9,SEA[2]]])for(let i=0;i<=120;i++){const [x,y]=at(i/120),ww=w+Math.sin(i*.4)*1.4;for(let k=-ww;k<=ww;k++){const q=P(o,x+k,y);dot(g,q.x,q.y,c,2);}}
    for(let i=0;i<=60;i++){const [x,y]=at(i/60);for(const s of[-17,17]){const q=P(o,x+s,y);dot(g,q.x-3,q.y-2,INK,7,5);dot(g,q.x-2,q.y-2,STONE[3+i%3],5,3);dot(g,q.x-2,q.y-2,STONE[6],3);}}
  }
  function dress(g,o,room,flames){
    if(big(room))return big(room).dress(g,o,room,flames);
    const K=A.kit,put=(x,y,f)=>f(P(o,x,y));
    for(const [x,y,s]of[[92,140,3],[352,470,2],[566,104,7],[1076,440,8]])put(x,y,q=>K.candles(g,q,flames,s,5+s%3));
    for(const [x,y,s,n]of[[250,476,1,5],[64,430,7,4]])put(x,y,q=>K.pile(g,q,s,n));
    for(const [x,y,s]of[[120,440,1]])K.papers(g,o,x,y,s,5);
    for(const [x,y]of[[470,450]])K.shells(g,o,x,y,x,7);
    put(612,482,q=>K.anchor(g,q));
  }

  /* ---------- Peças com profundidade ---------- */
  const made=new Map(),keep=(key,w,hh,fn)=>{let c=made.get(key);if(!c){const r=sheet(w,hh);fn(r[1]);c=r[0];made.set(key,c);}return c;};
  function pillar(g,q,p,t){
    const s=keep('pillar'+(p.x%3),50,140,g=>{const x=25,y=128,d=(a,b,w,hh,c)=>dot(g,x+a,y-b-hh,c,w,hh);
      for(let i=0;i<9;i++){const w=18-Math.abs(i-4.5)*0;d(-18+i,-4+0,0,0,INK);}
      for(let i=0;i<=8;i++){const w=2*(9+i);dot(g,x-w/2-1,y-10+i,INK,w+2);dot(g,x-w/2,y-10+i,i<4?STONE[5]:STONE[4],w/2);dot(g,x,y-10+i,STONE[3],w/2);}for(let i=0;i<6;i++){const w=34-i*5;dot(g,x-w/2,y-1+i,i>3?INK:STONE[1],w);}
      for(let v=10;v<106;v++)for(let u=-9;u<=9;u++){const a=Math.abs(u),fl=(u+9)%4===0;dot(g,x+u,y-v,a===9?INK:fl?STONE[u<0?3:1]:u<-4?STONE[6]:u<1?STONE[5]:u<5?STONE[4]:STONE[2]);}
      for(const v of[12,40,78,102])for(let u=-10;u<=10;u++){const b=R(Math.sqrt(100-u*u)*.22);dot(g,x+u,y-v+b,INK,1,6);dot(g,x+u,y-v+b+1,GOLD[u<-6?3:u<-2?4:u<4?3:1],1,3);}
      for(let i=0;i<11;i++){const w=10+i;dot(g,x-w-1,y-106-i,INK,w*2+3);dot(g,x-w,y-106-i,i>8?GOLD[3]:STONE[i<2?4:5],w);dot(g,x,y-106-i,i>8?GOLD[1]:STONE[i<2?2:3],w);}
      for(let i=0;i<5;i++){const w=40-i*8;dot(g,x-w/2,y-118-i,i===4?STONE[6]:STONE[5],w);}
      // Corrente em espiral no fuste.
      for(let v=46;v<78;v+=1){const u=Math.sin((v-46)/32*Math.PI-Math.PI/2)*9;const k=v%5;dot(g,x+u-2,y-v,INK,5,2);dot(g,x+u-1,y-v,k<2?IRON[4]:IRON[2],3);}
      for(let n=0;n<4;n++){let u=-8+n*5;const l=14+h(n,p.x)*34;for(let i=0;i<l;i++){if(h(i,n)>.75)u+=h(i,n,3)>.5?1:-1;dot(g,x+u,y-104+i,KELP[1]);if(i%3===0){dot(g,x+u+(i%2?1:-2),y-104+i,KELP[3],2);}}}});
    g.drawImage(s,R(q.x)-25,R(q.y)-128);
  }
  function globe(g,q,p,t){
    const n=32,i=F(t*4)%n,s=keep('globe'+i,72,92,g=>{const cx=36,cy=38,r=25;
      for(let y=0;y<9;y++){const w=15+y;dot(g,cx-w-1,80+y,INK,w*2+3);dot(g,cx-w,80+y,WOOD[y<2?4:3],w);dot(g,cx,80+y,WOOD[2],w);}dot(g,cx-4,66,INK,9,15);dot(g,cx-3,66,GOLD[3],3,14);dot(g,cx,66,GOLD[1],4,14);
      for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++){const d=Math.hypot(x,y);if(d>r)continue;if(d>r-1){dot(g,cx+x,cy+y,INK);continue;}const z=Math.sqrt(r*r-d*d)/r,la=Math.asin((y*.94+x*.34)/r),lo=Math.atan2((x*.94-y*.34)/r,z)+i/n*TAU,land=Math.sin(lo*2+1)*Math.cos(la*2.4)+Math.sin(lo*3-la*3)*.55+Math.cos(la*5+lo)*.35,lit=z*.7-x/r*.4-y/r*.5,grid=Math.abs(((lo/TAU*12)%1+1)%1-.5)>.47||Math.abs(((la/Math.PI*6)%1+1)%1-.5)>.46;
        const k=clamp(F(lit*2.6),0,2);dot(g,cx+x,cy+y,land>.42?(['#4a5a34','#86924e','#d0c47c'])[k]:grid?SEA[2+Math.min(1,k)]:SEA[[0,1,2][k]]);}
      dot(g,cx-12,cy-15,'#e8fff4',4,2);dot(g,cx-14,cy-12,'#a8ece0',2,3);
      for(let a=0;a<220;a++){const v=a/220*TAU,x=Math.cos(v)*30,y=Math.sin(v)*30;dot(g,cx+x-1,cy+y-1,INK,3,3);}for(let a=0;a<220;a++){const v=a/220*TAU;dot(g,cx+Math.cos(v)*30,cy+Math.sin(v)*30,GOLD[Math.cos(v)+Math.sin(v)<-.2?4:Math.cos(v)<.4?3:2],2);if(a%18===0)dot(g,cx+Math.cos(v)*30,cy+Math.sin(v)*30,INK,1,2);}
      for(let a=0;a<120;a++){const v=a/120*Math.PI;dot(g,cx+Math.cos(v)*34,cy+Math.sin(v)*9+2,INK,2,3);dot(g,cx+Math.cos(v)*34,cy+Math.sin(v)*9+2,GOLD[Math.cos(v)<0?4:2],2);}});
    g.drawImage(s,R(q.x)-36,R(q.y)-86);
  }
  function shelf(g,q,p){ // estante solta: frente ao longo de x, lado curto à direita
    const w=p.w||46,tall=p.tall||50,s=keep('shelf'+p.x+w,w+22,tall+w/2+24,g=>{const x0=1,y0=tall+6,d=(a,b,c)=>dot(g,a,b,c);
      for(let u=0;u<w;u++)for(let v=0;v<tall;v++){const y=(v-3)%15,r=F((v-3)/15),fr=u<2||u>w-3||v<3||v>tall-4,i=F(u/3),n=h(i,r,p.x),t=8+F(h(i,r,p.y)*5),bk=BOOK[F(h(i,r,p.x+4)*6)];
        d(x0+u,y0+F(u/2)-v,u===0||v===0||v===tall-1?INK:fr?WOOD[u<2?4:3]:y<2?WOOD[y?4:1]:n<.13||y-2>t?'#120f1c':y===4||y===t?GOLD[3]:bk[u%3===0?2:u%3===1?1:0]);}
      for(let u=0;u<16;u++)for(let v=0;v<tall;v++)d(x0+w+u,y0+F(w/2)-F(u/2)-v,u===15||v===0||v===tall-1?INK:u<2||u>12||v%23<3?WOOD[2]:(v+u*3)%11===0?WOOD[0]:WOOD[1]);
      for(let u=0;u<w;u++)for(let k=0;k<16;k++){d(x0+u+k,y0+F(u/2)-F(k/2)-tall,WOOD[(k===0||u<1)?4:3]);}
      for(let i=0;i<3;i++){const a=x0+12+i*11,b=y0+F((8+i*11)/2)-tall-4;for(let j=0;j<2+i%2;j++){const c=BOOK[(i*2+j+p.x)%6];dot(g,a-1,b-j*4-1,INK,13,5);dot(g,a,b-j*4,c[1],11,3);dot(g,a,b-j*4,c[2],11);dot(g,a+9,b-j*4+1,IVORY[3],2,2);}}
      for(let u=3;u<w-3;u+=4){const y=y0+F(u/2)-F(tall*.55)+R(Math.sin(u/w*Math.PI)*5);dot(g,x0+u-1,y-1,INK,5,4);dot(g,x0+u,y,u%8?IRON[4]:IRON[2],3,2);}});
    g.drawImage(s,R(q.x-w/2-8),R(q.y-tall-6-w/4+4));
  }
  function desk(g,q,p,t){
    const s=keep('desk'+(p.x%2),62,60,g=>{for(const [x,y]of[[8,36],[28,46],[50,35]]){dot(g,x-1,y,INK,5,12);dot(g,x,y,WOOD[2],3,11);}
      for(let u=0;u<28;u++)for(let k=0;k<24;k++){dot(g,4+u+k,34+F(u/2)-F(k/2),(u+k*2)%13===0?WOOD[2]:k===0||u===0?WOOD[4]:WOOD[3]);}
      for(let u=0;u<28;u++)dot(g,4+u,35+F(u/2),WOOD[1],1,5);for(let k=0;k<24;k++)dot(g,32+k,48-F(k/2),WOOD[0],1,5);
      A.kit.openBook(g,{x:28,y:35});for(const [x,y,c]of[[14,32,1],[14,28,3]]){dot(g,x-6,y-1,INK,13,5);dot(g,x-5,y,BOOK[c][1],11,3);dot(g,x-5,y,BOOK[c][2],11);}
      dot(g,43,14,INK,4,18);dot(g,44,14,GOLD[3],2,17);dot(g,40,30,INK,10,3);for(let i=0;i<8;i++){const w=4+i;dot(g,45-w-1,8+i,INK,w*2+2);dot(g,45-w,8+i,i>5?'#d8ffe0':i<2?'#2f8a62':'#46b07c',w*2);}});
    g.drawImage(s,R(q.x)-30,R(q.y)-46);root.AuroraLumen?.glow(g,q.x+15,q.y-28,20,'#ffe9a0',.24+.03*Math.sin(t*3+p.x));
  }
  function lighthouse(g,q,p,t){ // lente de farol: gaiola de latão e cristais que giram
    const i=F(t*7)%12,s=keep('farol'+i,64,104,g=>{const x=32;for(let y=0;y<22;y++){const w=22-F(y/5)*2;dot(g,x-w-1,98-y,INK,w*2+3);dot(g,x-w,98-y,y%7===6?GOLD[3]:STONE[5],w);dot(g,x,98-y,y%7===6?GOLD[1]:STONE[3],w);}
      for(let y=0;y<44;y++){const w=R(17*Math.sqrt(Math.max(.1,1-((y-22)/25)**2)));for(let u=-w;u<=w;u++){const a=Math.asin(u/(w+.5)),f=((a/TAU*12+i/12)%1+1)%1,band=y%6===0;dot(g,x+u,74-y,Math.abs(u)===w?INK:band?'#6fc4c8':f<.16?'#3f8a98':f<.5?'#fff6c8':f<.7?'#ffe08a':'#bff4e8');}}
      for(const u of[-19,18]){dot(g,x+u-1,28,INK,4,50);dot(g,x+u,28,GOLD[u<0?4:2],2,49);}for(const y of[28,52,76]){dot(g,x-20,y-1,INK,41,4);dot(g,x-19,y,GOLD[3],39,2);}
      for(let k=0;k<16;k++){const w=R(20-k*1.15);dot(g,x-w-1,27-k,INK,w*2+3);dot(g,x-w,27-k,k%5===0?GOLD[3]:'#7a3048',w);dot(g,x,27-k,k%5===0?GOLD[1]:'#54203a',w);}dot(g,x-2,4,INK,5,8);dot(g,x-1,3,GOLD[4],3,7);});
    g.drawImage(s,R(q.x)-32,R(q.y)-94);root.AuroraLumen?.glow(g,q.x,q.y-42,40,'#ffeeb0',.36+.06*Math.sin(t*2));
  }
  function boat(g,q){const s=keep('boat',96,64,g=>{const top=u=>16+Math.abs(u-46)**2/150-(u-46)*.0;for(let u=0;u<92;u++){const y=F(u*.36),a=1-((u-46)/47)**2,d=R(6+18*Math.sqrt(Math.max(0,a))),w=R(11*Math.sqrt(Math.max(0,a)));
        for(let v=0;v<d;v++)dot(g,2+u,y+20-R((u-46)**2/260)+v,v===0||v===d-1?INK:v<3?GOLD[2]:v%6===0?WOOD[0]:v>d-5?WOOD[1]:WOOD[u%31===0?1:v%6===1?4:3]);
        for(let v=0;v<w;v++)dot(g,2+u,y+20-R((u-46)**2/260)-v,v===w-1?WOOD[4]:(u+v)%8===0?WOOD[0]:'#3a2628');}
      for(const u of[26,52]){dot(g,u,F(u*.36)+10,INK,6,12);dot(g,u+1,F(u*.36)+11,WOOD[4],4,10);}for(let i=0;i<34;i++)dot(g,56+h(i)*22,30+h(i,2)*14,i%3?'#8d8362':'#c4b88c',2);dot(g,20,16,BOOK[1][1],10,5);dot(g,20,16,BOOK[1][2],10);});g.drawImage(s,R(q.x)-48,R(q.y)-44);}
  // Ossada: cada costela é um arco de lado a lado da poça; a metade da frente e a de trás têm profundidades próprias.
  const bone=(g,x,y,r,k)=>{dot(g,x-r-1,y-r,INK,r*2+3,r*2+1);dot(g,x-r,y-r-1,INK,r*2+1,r*2+3);},flesh=(g,x,y,r)=>{dot(g,x-r,y-r,IVORY[2],r*2+1,r*2+1);dot(g,x-r,y-r,IVORY[4],r+1,r);dot(g,x+r,y-r+1,IVORY[1],1,r*2);};
  function rib(g,o,p,front){
    const y0=p.y0,y1=p.y1,top=p.top,key='rib'+p.x+front,m=P(o,p.x,(y0+y1)/2),s=keep(key,160,200,g=>{const pts=[];for(let i=0;i<=70;i++){const a=(front?i/70*.5:.5+i/70*.5)*Math.PI,yy=(y0+y1)/2+Math.cos(a)*(y1-y0)/2,z=Math.sin(a)**.72*top;const dx=(p.x-yy)*M.K-(p.x-(y0+y1)/2)*M.K,dy=(p.x+yy)*M.K/2-(p.x+(y0+y1)/2)*M.K/2-z;pts.push([80+dx,150+dy,a]);}
      const w=a=>R(2+1.6*Math.sin(a));for(const [x,y,a]of pts)bone(g,R(x),R(y),w(a));for(const [x,y,a]of pts)flesh(g,R(x),R(y),w(a));for(let i=5;i<70;i+=17){const [x,y]=pts[i];dot(g,R(x),R(y),IVORY[0],1,3);}
      if(front)for(let i=0;i<5;i++){const [x,y]=pts[F(i*7)+30];for(let k=0;k<6+h(i,p.x)*16;k++)dot(g,R(x)+Math.sin(k*.6)*1.4,R(y)+k,KELP[k%3?2:3],2);}});
    g.drawImage(s,R(m.x)-80,R(m.y)-150);
  }
  function spine(g,o,p){for(let x=p.x;x<=p.x2;x+=9){const k=(x-p.x)/(p.x2-p.x),q=P(o,x,p.y,p.z+Math.sin(k*Math.PI)*8-k*k*14),r=4-R(k*2);bone(g,R(q.x),R(q.y),r);flesh(g,R(q.x),R(q.y),r);dot(g,R(q.x)-1,R(q.y)-r-4,INK,4,5);dot(g,R(q.x),R(q.y)-r-3,IVORY[3],2,4);}}
  function skull(g,q){const s=keep('skull',92,66,g=>{for(let u=0;u<78;u++){const k=u/78,t=R(6+26*Math.sin(Math.min(1,k*1.25)*Math.PI/2)*(k>.8?1-(k-.8)*2.2:1)),y=16+F(u*.36);for(let v=0;v<t;v++)dot(g,6+u,y+26-v,v===0||v===t-1||u===0||u===77?INK:v>t-5?IVORY[4]:v>t*.45?IVORY[3]:v>4?IVORY[2]:IVORY[1]);if(u%8===3&&u<54){dot(g,6+u-1,y+26,INK,5,6);dot(g,6+u,y+26,IVORY[4],3,5);}}
      dot(g,58,34,INK,12,10);dot(g,60,32,INK,8,14);dot(g,61,36,'#2a7a86',5,5);dot(g,62,37,'#a8ece0',2,2);for(let i=0;i<18;i++)dot(g,30+i,34+F(i*.36)-R(Math.sin(i/18*3.1)*3),IVORY[0],1,2);for(let i=0;i<20;i++)dot(g,14+h(i)*50,20+h(i,2)*20,KELP[2+i%2],3);});g.drawImage(s,R(q.x)-50,R(q.y)-50);}
  function chain(g,o,p,t){ // corrente gigante: do anel no chão até a argola no alto da parede
    const a=P(o,p.x,p.y,4),b=P(o,p.tx,B.y0+4,p.tz),n=F(Math.hypot(b.x-a.x,b.y-a.y)/9),sway=Math.sin(t*.8+p.x)*1.5;
    for(let i=0;i<14;i++){const v=i/14*TAU;dot(g,a.x+Math.cos(v)*13-2,a.y+4+Math.sin(v)*6-2,INK,6,6);}for(let i=0;i<14;i++){const v=i/14*TAU;dot(g,a.x+Math.cos(v)*13-1,a.y+4+Math.sin(v)*6-1,GOLD[Math.sin(v)>0?3:1],4,3);}
    for(let i=0;i<=n;i++){const k=i/n,x=a.x+(b.x-a.x)*k+Math.sin(k*Math.PI)*sway,y=a.y+(b.y-a.y)*k+Math.sin(k*Math.PI)*(p.sag||16);link2(g,R(x),R(y),i%2);}
  }
  function link2(g,x,y,v){if(v){dot(g,x-2,y-6,INK,5,12);dot(g,x-1,y-5,IRON[4],1,10);dot(g,x,y-5,IRON[2],2,10);}else{dot(g,x-5,y-5,INK,11,10);dot(g,x-4,y-6,INK,9,12);dot(g,x-4,y-5,IRON[3],9,10);dot(g,x-4,y-5,IRON[4],7,2);dot(g,x+3,y-3,IRON[1],2,7);dot(g,x-1,y-2,INK,3,4);}}
  const DRAW={hallPillar:pillar,hallGlobe:globe,hallShelf:shelf,hallDesk:desk,hallLight:lighthouse,hallBoat:boat,hallSkull:skull};
  function prop(g,o,p,t){const f=DRAW[p.kind];if(f)f(g,P(o,p.x,p.y,root.AuroraRoomModel?.elevation(p.x,p.y)||0),p,t);else if(p.kind==='hallChain')chain(g,o,p,t);else if(p.kind==='hallRib')rib(g,o,p,p.front);else if(p.kind==='hallSpine')spine(g,o,p);}

  /* ---------- Vida: água, peixes, feixes, lustres, farol, correntes em primeiro plano ---------- */
  function floorLive(g,w,o,t,view){
    if(big(w.room))return big(w.room).floorLive(g,w,o,t,view);
    const Ag=root.AuroraAgua,z=P(o,0,0);if(!riacho){const L=[],D=[];for(let i=0;i<=60;i++){const j=Math.min(3,F(i/15)),f=i/15-j,a=BROOK[j],b=BROOK[j+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,w=12+Math.sin(i*.8)*1.4;for(const [l,s]of[[L,-1],[D,1]]){const q=P(o,x+s*w,y);l.push([q.x-z.x,q.y-z.y]);}}riacho=Ag.superficie([...L,...D.reverse()]);}
    Ag.pinta(g,riacho,z.x,z.y,t,{corre:[-22,30],anda:Ag.pisa(w,o,z,(x,y)=>y<244&&Math.abs(x-417-Math.max(0,y-150)*.55)<16)});
    // O facho do farol varre o convés.
    const L=w.room.props.find(p=>p.kind==='hallLight');if(L){const a=t*.55;g.save();A.kit.clipFloor(g,o);for(const s of[0,Math.PI])for(let d=24;d<250;d+=5){const c=Math.cos(a+s),n=Math.sin(a+s),wd=4+d*.16;g.fillStyle='#ffe9a8';g.globalAlpha=.17*(1-d/250);for(let k=-wd;k<=wd;k+=4){const q=P(o,L.x+c*d-n*k,L.y+n*d+c*k);if(((R(q.x)>>1)+(R(q.y)>>1))%2)g.fillRect(R(q.x)-2,R(q.y)-1,5,2);}}g.restore();g.globalAlpha=1;}
  }
  // Água, peixes e luz dos vãos, em qualquer sala com arquitetura própria.
  // A água passa pelas barras da comporta, enche a calha de pedra e transborda por um bico até o chão.
  function cascade(g,o,m,s,t,calha=true){
    const Ag=root.AuroraAgua,cai=(chave,x0,w,v0,v1,op)=>{const c=Ag.queda(chave+m+s,w,v0-v1,t,op);for(let x=0;x<w;x++){const b=onWall(o,m+x0+x,v0,s);g.drawImage(c,x,0,1,v0-v1,R(b.x),R(b.y),1,v0-v1);}};
    cai('comporta',-14,28,calha?51:40,calha?24:3,{beira:false,rasga:.3,pe:6,grade:7});
    const q=onWall(o,m,calha?24:3,s);if(calha)cai('bico',-5,10,22,1,{beira:false,rasga:.5,pe:5});
    Ag.espirro(g,q.x,q.y,15,t+m,{alto:6,n:9,aneis:0});const p=onWall(o,m,0,s);Ag.espirro(g,p.x,p.y,calha?7:15,t+m+3,{alto:5,n:8,aneis:1});
    root.AuroraLumen.glow(g,q.x,q.y-4,34,'#6fd8d0',.12);}
  function sea(g,o,m,s,t,half=36){const glow=root.AuroraLumen.glow,q=onWall(o,m,42,s);glow(g,q.x,q.y,half+8,'#5fd8d8',.2+.04*Math.sin(t));for(let i=0;i<5;i++){const e=i%2?1:-1,u=m+e*(((t*(7+i*2)+i*31)%76)-38),v=26+i*8+Math.sin(t*1.4+i*2)*2,d=Math.abs(u-m);if(d>half-3||v>36+Math.sqrt(Math.max(0,(half-2)**2-d*d)))continue;const b=onWall(o,u,v,s),c=['#ffb45c','#f4e0a0','#ff8a7a'][i%3],f=e*s;dot(g,b.x-3,b.y-1,c,6,3);dot(g,b.x-2,b.y-2,c,4,5);dot(g,b.x-f*5,b.y-2+F(t*6+i)%2,c,2,4);dot(g,b.x+f*2,b.y-1,INK);}
    for(let i=0;i<7;i++){const k=(t*.25+h(i))%1,b=onWall(o,m-half+8+h(i,3)*(half*2-16),16+k*44,s);dot(g,b.x,b.y,'#d8fff4',i%3?1:2,i%3?1:2);}}
  function bays(g,w,o,t){
    const l=layout(w.room),glow=root.AuroraLumen.glow,p=plan(w.room),dark=w.room.dark;
    for(const [list,s]of[[l.n,1],[l.w,-1]])for(const [a,b,type]of list){const m=(a+b)/2,half=Math.min(36,(b-a)/2-11),q=onWall(o,m,44,s);
      if(type==='cascade'||type==='sluice')cascade(g,o,m,s,t,type==='cascade');else if(type==='sea')sea(g,o,m,s,t,half);
      else if(type==='lamps')for(const [x,y]of half>30?[[-21,47],[-7,59],[8,41],[21,55]]:[[-12,47],[4,59],[14,39]]){const c=onWall(o,m+x,y,s);glow(g,c.x,c.y,17,'#ffb45c',.34+.06*Math.sin(t*6+x));}
      else if(type==='tomb')for(const e of[-1,1]){const c=onWall(o,m+e*(half-7),44,s);glow(g,c.x,c.y,15,'#ffb45c',.3+.06*Math.sin(t*7+e+a));}
      else if(type==='statue'){const c=onWall(o,m+22,51,s);glow(g,c.x,c.y,22,'#ffb45c',.34+.05*Math.sin(t*6));}
      else if(type==='roseS'){glow(g,q.x,q.y,48,'#e0c0ff',.24);}
      else if(type==='mirror'||type==='treasure'||type==='vaultdoor'){for(let i=0;i<3;i++){const k=(t*.5+h(i,a))%1,c=onWall(o,m+(h(i,F(t*.5+h(i,a)),a)-.5)*half*1.4,20+h(i,F(t*.5+h(i,a)),3)*40,s),z=R(Math.sin(k*3.14)*3);g.globalAlpha=Math.sin(k*3.14);dot(g,c.x-z,c.y,'#fffbe0',z*2+1);dot(g,c.x,c.y-z,'#fffbe0',1,z*2+1);g.globalAlpha=1;}}
      else if(type==='slit')glow(g,q.x,q.y,18,'#7fb4ee',.12);
      else if(type==='estufa')glow(g,q.x,q.y+4,40,'#8fd8c0',.13+.02*Math.sin(t*.8+a));
      else if(type==='lua'){const c=onWall(o,m+9,64,s);glow(g,c.x,c.y,62,'#dff4dc',.3+.03*Math.sin(t*.6));}
      else if(type==='glass'){glow(g,q.x,q.y+4,40,p.stone[6],.16+.03*Math.sin(t*.8+a));const c=onWall(o,m,14,s);for(let i=0;i<34;i++){const k=i/34;g.globalAlpha=.075*(1-k);g.fillStyle=p.stone[6];const x=c.x+s*(k*34)-22,y=c.y+k*66;for(let z=(i%2)*2;z<44+k*16;z+=4)g.fillRect(R(x+z),R(y+z*.5*s),3,2);}g.globalAlpha=1;}
    }
  }
  function live(g,w,o,view,t){
    if(w.room.theme!=='hall'){bays(g,w,o,t);big(w.room)?.live(g,w,o,view,t);return;}
    const seen=(q,m)=>q.x>-m&&q.y>-m&&q.x<view.w+m&&q.y<view.h+m,glow=root.AuroraLumen?.glow||(()=>{});
    let q=onWall(o,250,50);if(seen(q,80))cascade(g,o,250,1,t);
    q=onWall(o,350,42);if(seen(q,70))sea(g,o,350,1,t);
    // Feixes coloridos da rosácea até a arena.
    q=onWall(o,600,70);if(seen(q,160)){glow(g,q.x,q.y,58,'#ffd8b0',.2);const e=P(o,952,190);for(let i=0;i<5;i++){const a=.05+.035*Math.sin(t*.7+i*1.4),x0=q.x-28+i*14,y0=q.y-18+i*7,x1=e.x-62+i*31,y1=e.y-10+i*9;g.fillStyle=GLASS[(i*2)%5][2];g.globalAlpha=a;for(let k=0;k<1;k+=.012){const x=x0+(x1-x0)*k,y=y0+(y1-y0)*k,wd=7+k*13;if(F(k/.012)%2)g.fillRect(R(x-wd),R(y),R(wd*2),2);else for(let z=-wd;z<wd;z+=4)g.fillRect(R(x+z),R(y),2,2);}}
      g.globalAlpha=1;for(let i=0;i<22;i++){const k=(h(i)+t*.03*(1+h(i,2)))%1,x=q.x+(e.x-q.x)*k+(h(i,4)-.5)*(30+k*70),y=q.y+(e.y-q.y)*k+Math.sin(t+i)*4;g.globalAlpha=.4+.4*Math.sin(t*2+i);dot(g,x,y,GLASS[i%5][2],i%5?1:2);}g.globalAlpha=1;}
    for(const u of[122,600,750]){const b=onWall(o,u===122?172:u,u===122?51:u===750?47:70);if(u!==600&&seen(b,30))glow(g,b.x,b.y,20,'#ffb45c',.32+.05*Math.sin(t*7+u));}
    if(w.battle)return;
    // Lustres de roda, pendurados sobre os trechos de passagem.
    for(const [x,y,s]of[[250,200,0],[720,150,2]]){const a=Math.sin(t*.9+s)*3,b=P(o,x,y,112);if(!seen(b,140))continue;const c={x:b.x+a,y:b.y},near=Math.hypot(w.hero.x-x-90,w.hero.y-y-90)<40;g.globalAlpha=near?.45:1;for(let i=0;i<26;i++)dot(g,b.x+a*(1-i/26)-1,c.y-20-i*5,i%2?IRON[1]:IRON[2],i%2?1:3,5);
      for(const m of[-1,1])line(g,c.x,c.y-20,c.x+m*24,c.y,IRON[2]);for(let i=0;i<90;i++){const v=i/90*TAU;dot(g,c.x+Math.cos(v)*27-1,c.y+Math.sin(v)*10-1,INK,4,6);}for(let i=0;i<90;i++){const v=i/90*TAU;dot(g,c.x+Math.cos(v)*27,c.y+Math.sin(v)*10,Math.sin(v)>0?GOLD[Math.cos(v)<0?3:2]:WOOD[1],2,3);}
      for(let i=0;i<8;i++){const v=i/8*TAU+.2,cx=c.x+Math.cos(v)*27,cy=c.y+Math.sin(v)*10,f=h(F(t*9+i*3),i);dot(g,cx-1,cy-6,'#efe0b8',3,6);dot(g,cx-1,cy-10,'#ff8a34',3,4);dot(g,cx,cy-11-(f>.5?1:0),'#fff2b8',1,4);}glow(g,c.x,c.y-6,46,'#ffb45c',.2+.03*Math.sin(t*6+s));g.globalAlpha=1;}
  }
  const COVER={hallPillar:[14,112],hallGlobe:[32,80],hallShelf:[38,60],hallLight:[24,92],hallSkull:[40,40],hallBoat:[40,30]};
  const covers=(p,q,a)=>{const s=a.screen,z=COVER[p.kind];return!!z&&p.x+p.y>a.x+a.y&&Math.abs(q.x-s.x)<z[0]&&s.y-14<q.y&&s.y-14>q.y-z[1];};
  root.AuroraHall={plan,big,walls,floor,dress,prop,floorLive,live,covers,WALL:W0,tones:{cobble,plank},DRAW,COVER,kit:{PAL,GOLD,IRON,KELP,keep,clamp:(v,a,b)=>v<a?a:v>b?b:v}};
})(window);

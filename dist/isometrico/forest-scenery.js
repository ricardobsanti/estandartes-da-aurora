/* Cenário da Floresta dos Ecos (0.50): no lugar do muro, a própria mata fecha cada sala.
 * Cada parede é uma folha pintada de frente — céu de névoa, troncos, vãos temáticos e copas — e assentada
 * no plano isométrico coluna a coluna. O chão é calculado ponto a ponto, com trilhas, relva e flores. */
(function(root){
 'use strict';
 const Layout=root.AuroraForestLayout||require('./forest-layout.js'),B=Layout.bounds,F=Math.floor,R=Math.round,TAU=Math.PI*2,H=112;
 const {h,clamp,hex,ramp,dither,INK,GOLD,STONE,buffer,WATER,rect,line,ball,tuft,canopy,trunk,hang,smooth}=root.AuroraPixels||require('./pixel-kit.js');
 // Folhagem (escuro→luz), casca, névoa de fundo, chão, trilha e flores de cada clima.
 const CLIMA={
  noite:{leaf:'0b171d 132a2f 1e4040 326060 5a8a7a a6ccac',bark:'14151e 292a36 46464f 6a6a66 9a9a88',mist:'0f1d2c 182f42 265066 4a8296',soil:'12222a 1a3336 274a46 3e6858 648a6c',path:'262a34 3e434a 5c6260 868a78',bloom:'c8e4ec f8fdff 94b8d8'},
  moss:{leaf:'10261f 1a4030 2a6240 458a4c 74b45c b8dc82',bark:'1c1a1e 38302c 5a4a3a 82694c ac8e64',mist:'122a30 1d4646 2f6a5c 549474',soil:'16302a 204436 2f5c40 46784a 689a58',path:'3a3a34 5c5a4a 807a60 a69c78',bloom:'f2dc7a f6f2d0 e89a6a'},
  spring:{leaf:'142a3c 1f4a58 2f7276 4ea090 86ceaa d2f4d0',bark:'2a3040 555e6c 8a94a0 bcc4c4 eef0e4',mist:'142c44 1f4c68 367c90 6cb4b4',soil:'14303a 1d4a4c 2b685e 459076 78bc94',path:'34464e 56707a 82a09e b2ccc0',bloom:'f6b8d0 fff0f4 9ad8f4'},
  ruins:{leaf:'1c2618 33421f 556228 828a38 b4b452 e6e08c',bark:'241c1e 44342e 6a5240 947656 c0a078',mist:'1e2a34 34484c 586e62 8c9a78',soil:'1f2a24 334030 4c5a3c 6c784c 949c64',path:'343c40 545f5c 7c877a a8b09a',bloom:'f4c46a fff2c0 d8785a'},
  river:{leaf:'0f2830 17444a 23686a 3c9284 6cbe9a b2e6bc',bark:'1c1c2a 363446 565066 7e7488 aca0ac',mist:'0f2a3c 184a60 2c7488 58a8ac',soil:'12302e 1b483e 2a6650 458864 74b082',path:'34424a 556a70 80988e b0c4ac',bloom:'c4a4f0 f0e4ff f6d484'},
  bridge:{leaf:'0e2226 183c3a 285c4c 447e58 74a66a b4d08e',bark:'1e1622 3c2a34 60444a 8a6660 b69280',mist:'14263a 203f54 386a70 62988a',soil:'182a2c 25403a 375a48 547c56 80a26c',path:'3e3036 604a48 8c6e5c b89a78',bloom:'f0a4b4 fbe6d0 8ce0c8'},
  camp:{leaf:'1a2220 303c28 505a30 7c7c3a b0a24e e6d084',bark:'20181a 422c26 6e4a34 9a6e48 cca068',mist:'2a2434 4c3844 7c5850 b48860',soil:'262622 3a3a2c 565238 7a6e48 a4945e',path:'443026 6a4a34 967048 c49c68',bloom:'ffc86e fff0b8 f0885a'},
  canopy:{leaf:'0e3020 185034 2a7a40 58a848 98d058 dcf492',bark:'1e2022 3a3a34 5e5a46 888060 b8ae84',mist:'103848 1c6470 3c9c94 88d4b4',soil:'14341f 1f5030 32733c 559c48 8cc45c',path:'3c3426 5e4f36 8a744c b8a06c',bloom:'fff27a ffffff ff9cb8'},
  falls:{leaf:'102838 184860 28747e 48a298 82ccb0 d0f2d4',bark:'20242e 3c4450 5e6a74 8a9898 bcc8ba',mist:'12304c 1c5478 3a8cac 88ccd8',soil:'16303c 224a52 34685f 528a76 84b494',path:'304450 506874 7c96a0 b0c8c8',bloom:'b0f0f4 ffffff c8b0f8'},
  autumn:{leaf:'34141e 662428 a23e2c d66a34 f2a04c fcdc88',bark:'1e1620 3a2830 5e4240 88644e b48e68',mist:'2c1c34 54304a 8c4c50 cc8660',soil:'2a2028 443030 684636 926440 c08e52',path:'3a2c34 5c464a 866a60 b4967c',bloom:'ffd06a fff0c4 ff7e52'},
  cave:{leaf:'161a34 28305c 44508c 6a7cc0 9cb4ea dcecff',bark:'14162a 262a48 3e446a 5e688e 8a98b4',mist:'0c1024 161c40 283468 4c58a0',soil:'161a30 242a48 363e62 505c84 7886a8',path:'20243c 363c5a 545c7e 7c88a4',bloom:'7af0e4 e2b0ff fff0ff'},
  // Mata queimada: a folhagem virou fumaça, o tronco virou carvão; só a brasa guarda cor.
  cinza:{leaf:'131014 1f1a1e 2f2729 443838 5e4c48 80685c',bark:'0f0d12 1d1a20 302b30 4a4242 6c605a',mist:'2a1c20 47302e 6e4a40 9a6c54',soil:'1a171b 2a2528 40383a 5a4e4c 7a6c64',path:'221c20 3a3032 564846 78685e',bloom:'ff9a4c ffd88a d2461c'},
  // Brejo: água parada, folha encharcada e névoa que não vai embora.
  brejo:{leaf:'0a1618 13262a 1e3c38 30563f 4c7050 84986a',bark:'14141a 26262a 403e3c 5e5a4e 88826a',mist:'0e2024 183438 28504e 4c7a6c',soil:'101c1e 1a2c2c 283f3a 3c5548 5c7258',path:'20282a 363e3c 525a50 7a7e68',bloom:'d8dca8 f4f4d0 a8c890'}
 };
 const EXTRA={
  moon:{leaf:'1a1640 322a6c 5648a0 8470d0 baa6f0 f0e6ff',bark:'20203a 40405e 6a6c8c 9a9eb8 d4d8e4',mist:'141a44 242e70 4a58a4 92a4dc',soil:'181c40 262e5a 3a4678 586a9c 8a9cc4',bloom:'fff4c0 ffffff c0f0ff'},
  thorn:{leaf:'240e24 48183a 7a284e b04460 e07c78 fcc8a4',mist:'201432 3e2050 6c3464 a85c7c',soil:'221a2c 382740 563a50 7a5462 a47e7c',bloom:'ff8ca4 ffe0d8 ffc46a'},
  amber:{leaf:'2c200e 563c14 8c641c c4942c ecc454 fff0a0',mist:'2a2018 50381e 8a602a cc9a48',soil:'2a221a 443422 665030 8e7240 bc9c58',bloom:'fff0a0 ffc050 f08850'},
  crown:{leaf:'20304a 385878 6088a0 98b8bc d4dcc4 fffbe0',bark:'343848 646a78 98a0a4 ccd0c4 fbf8e4',mist:'1c3458 345c88 6c9cb8 bcdcdc',bloom:'fff0a8 ffffff b8ecf4'},
  blood:{leaf:'221a1a 44281e 703c22 a65a2c d88c42 f8cc7c',mist:'26222e 443840 70544c a88a64',bloom:'ff9460 fff0c0 e8c060'},
  rose:{leaf:'2e1a3a 5c2c56 964a78 cc7898 f0acb8 ffe6e0',mist:'1c2c4c 344c74 6c7ca0 b4acc0',bloom:'ffb8d0 fff0f4 ffe08a'}
 };
 // Salas grandes da mata (room.mata) trazem os próprios limites e a lista dos vãos; as de uma tela usam os do capítulo.
 const lim=room=>room.bounds||B,climaDe=room=>(room.forest||room.mata).biome;
 /* n: quatro vãos fora do centro; w: dois. O vão do meio (c) só existe onde não há saída. */
 const ROOMS={
  forestEntry:{n:['lanterns','house','gate','eyes'],w:['fall','stag'],c:['gate','mush']},
  fernTrail:{n:['mush','eyes','fall','trunks'],w:['trunks','lanterns'],c:['stag','eyes']},
  spring:{tint:'rose',n:['bloom','fall','bloom','gate'],w:['bloom','mush'],c:['gate','bloom']},
  grove:{n:['house','stag','lanterns','mush'],w:['house','eyes'],c:['house','trunks']},
  seedCircle:{n:['arch','stag','gate','arch'],w:['arch','fall'],c:['gate','stag'],ground:'mosaic'},
  oldRuins:{n:['arch','arch','stag','arch'],w:['arch','gate'],c:['arch','arch'],ground:'slabs'},
  riverBend:{n:['bloom','fall','trunks','lanterns'],w:['fall','eyes'],c:['fall','bloom']},
  rootBridge:{n:['roots','eyes','roots','fall'],w:['roots','mush'],c:['roots','roots']},
  ferry:{n:['lanterns','bloom','house','eyes'],w:['house','lanterns'],c:['fall','lanterns'],ground:'boards'},
  warden:{tint:'blood',n:['arch','stag','stag','arch'],w:['roots','arch'],c:['gate','stag'],ground:'slabs'},
  highCanopy:{n:['house','sky','sky','house'],w:['sky','lanterns'],c:['sky','house'],ground:'boards'},
  falls:{n:['fall','fall','gate','fall'],w:['fall','fall'],c:['fall','fall'],ground:'wet'},
  hollow:{n:['house','eyes','hives','mush'],w:['roots','house'],c:['house','eyes']},
  den:{tint:'thorn',n:['thorns','eyes','thorns','roots'],w:['thorns','eyes'],c:['eyes','thorns']},
  seasons:{seasons:true,n:['bloom','trunks','hives','gate'],w:['mush','stag'],c:['gate','trunks'],ground:'mosaic'},
  lastGate:{tint:'amber',n:['arch','gate','gate','stag'],w:['arch','stag'],c:['gate','gate'],ground:'slabs'},
  elder:{tint:'crown',n:['fall','stag','stag','fall'],w:['fall','gate'],c:['gate','fall'],ground:'mosaic'},
  behindFalls:{n:['crystal','fall','mush','crystal'],w:['crystal','mush'],c:['crystal','fall'],ground:'rock'},
  moonPool:{tint:'moon',n:['bloom','gate','fall','bloom'],w:['gate','bloom'],c:['gate','bloom'],ground:'mosaic'},
  rootVault:{tint:'amber',n:['roots','hives','hives','roots'],w:['roots','hives'],c:['hives','roots'],ground:'slabs'}
 };
 const bank=new Map(),plans=new Map();
 function colors(room){
  const biome=climaDe(room),cfg=room.mata?{}:ROOMS[room.id]||{},key=biome+'|'+(cfg.tint||'');if(bank.has(key))return bank.get(key);
  const raw={...(CLIMA[biome]||CLIMA.moss),...(EXTRA[cfg.tint]||{})},out={};for(const k in raw)out[k]=ramp(raw[k]);bank.set(key,out);return out;
 }
 // As estações dividem as paredes do santuário: inverno, primavera, verão e outono.
 const SEASON=[CLIMA.cave,{...CLIMA.spring,...EXTRA.rose},CLIMA.canopy,CLIMA.autumn].map(c=>Object.fromEntries(Object.entries(c).map(([k,v])=>[k,ramp(v)])));
 function plan(room){
  const B=lim(room),id=room.id+(room.mata?'+':'')+'|'+['n','w'].map(d=>room.doors[d]?d:'').join('');if(plans.has(id))return plans.get(id);
  const seed=[...room.id].reduce((n,c)=>n+c.charCodeAt(0),0),cfg=ROOMS[room.id]||{n:['trunks','eyes','mush','lanterns'],w:['trunks','eyes'],c:['trunks','trunks']},bays=[],lights=[];
  const add=(side,len,list,mid)=>{const n=list.length+1,w=len/n;let k=0;for(let i=0;i<n;i++){const center=i===mid,door=center&&room.doors[side];bays.push({side,a:R(i*w),b:R((i+1)*w),m:R((i+.5)*w),kind:door?'door':center?cfg.c[side==='n'?0:1]:list[k++],i});}};
  if(room.mata)for(const side of['n','w'])room.mata.bays[side].forEach(([a,b,kind],i)=>bays.push({side,a,b,m:R((a+b)/2),kind,i}));
  else{add('n',R((B.x1-B.x0)*2/3),cfg.n,2);add('w',R((B.y1-B.y0)*2/3),cfg.w,1);}
  for(const b of bays){const light={lanterns:[['#ffbe6a',50,34]],house:[['#ffc070',36,34]],mush:[['#6ef0d8',26,34]],crystal:[['#a894ff',30,38]],hives:[['#ffc24e',44,34]],gate:[['#bfe4ff',48,40]],sky:[['#d8ffd0',52,42]],arch:[['#c8dcb8',44,30]],fall:[['#8fe4f0',30,34]],lua:[['#e4f0f4',62,60]],fumo:[['#ff9a5c',52,64]],vila:[['#c8e0b8',58,56]],bloom:[['#ffc4e0',50,24]]}[b.kind];
   for(const [color,v,r]of light||[]){const u=b.m*1.5;lights.push({x:b.side==='n'?B.x0+u:B.x0+2,y:b.side==='n'?B.y0+2:B.y0+u,z:v,side:b.side,r,color});}}
  const out={seed,bays,lights,cfg};plans.set(id,out);return out;
 }
 // Fundo de cada parede: névoa que clareia no meio, com fileiras de troncos ao longe.
 function depth(s,a,b,p,seed){
  for(let u=a;u<b;u++)for(let v=0;v<96;v++){const k=(1-Math.abs(v-42)/60)*3.4+Math.sin(u*.06+seed)*.5;s.px(u,v,p.mist[clamp(F(k+dither(u,v)),0,3)]);}
  for(let row=0;row<2;row++)for(let i=0;i<(b-a)/(row?13:8);i++){const u=a+h(i,row,seed)*(b-a),w=row?3+h(i,3,seed)*4:2+h(i,3,seed)*2;for(let v=0;v<96;v++)for(let x=0;x<w;x++)if(u+x>=a&&u+x<b)s.px(u+x+Math.sin(v*.06+i)*1.5,v,p.mist[row?(x<1?1:0):(x<1?2:1)]);
   if(row)line(s,u+w/2,44+h(i,4)*20,u+w/2+(i%2?9:-9),58+h(i,5)*20,p.mist[0],1);}
 }
 const arch=(a,b,v0,spring)=>{const m=(a+b)/2,w=(b-a)/2;return(u,v)=>v>=v0&&u>=a&&u<b&&(v<spring||Math.hypot((u-m)/w,(v-spring)/(w*.92))<1);};
 function masonry(s,a,b,top,seed,p){for(let u=a;u<b;u++)for(let v=0;v<top(u);v++){const row=F(v/8),x=(u+row%2*9)%18,n=h(F((u+row%2*9)/18),row,seed);let k=2+(n>.66?1:n<.2?-1:0);if(v%8===0||x===0)k=0;else if(v%8===7||x===1)k++;if(h(u>>1,v>>1,seed)>.9)k--;s.px(u,v,STONE[clamp(k,0,5)]);if(v>top(u)-3)s.px(u,v,p.leaf[clamp(2+F(h(u,v)*3),0,5)]);if(h(u>>2,v>>2,seed+4)>.83)s.px(u,v,p.leaf[2+(v+u&1)]);}}
 const BAYS={
  trunks(s,b,p,n){trunk(s,b.m-17,13,p,n,{knot:46});trunk(s,b.m+18,17,p,n+4);line(s,b.m-12,58,b.m+12,70,p.bark[1],3);line(s,b.m-12,60,b.m+12,72,p.bark[3]);for(let i=0;i<4;i++)hang(s,b.m-9+i*5,67+i,12+h(i,n)*18,p.leaf);},
  eyes(s,b,p,n){trunk(s,b.a+9,15,p,n);trunk(s,b.b-9,14,p,n+7);for(let u=b.a+16;u<b.b-16;u++)for(let v=0;v<62;v++)if(Math.hypot((u-b.m)/20,(v-22)/38)<1)s.px(u,v,h(u>>1,v>>1,n)>.94?p.mist[0]:INK);for(let u=b.a+14;u<b.b-13;u+=4)tuft(s,u,2+F(h(u,n)*8),5,p.leaf,1+F(h(u,2)*3),n);},
  // Casa entalhada no tronco: porta redonda, janelas acesas, chaminé e varandinha.
  house(s,b,p,n){const m=b.m;trunk(s,m,43,p,n,{flare:.42,bend:.3});
   for(let u=-9;u<=9;u++)for(let v=0;v<27;v++){const q=v<16?Math.abs(u)/9:Math.hypot(u/9,(v-16)/10.5);if(q>1)continue;s.px(m-5+u,v+3,q>.84?p.bark[4]:q>.7?INK:u%4===0?hex('#3a1f22'):u<0?hex('#8e4a36'):hex('#6c3430'));}rect(s,m,14,2,2,GOLD[4]);rect(s,m-15,1,20,3,STONE[3]);rect(s,m-15,3,20,1,STONE[5]);
   for(const [x,y,r]of[[11,43,6],[-9,57,5],[13,20,3]])for(let i=-r-1;i<=r+1;i++)for(let j=-r-1;j<=r+1;j++){const q=Math.hypot(i,j);if(q>r+1.3)continue;s.px(m+x+i,y+j,q>r+.2?p.bark[0]:q>r-.9?p.bark[4]:!i||!j?p.bark[0]:GOLD[j>0||h(i,j)>.6?4:3]);}
   for(let u=2;u<24;u++){s.px(m+u,35,p.bark[4]);s.px(m+u,34,p.bark[2]);s.px(m+u,33,INK);if(u%4===2)rect(s,m+u,36,1,5,p.bark[3]);if(u>2)s.px(m+u,41,p.bark[4]);}
   for(let i=0;i<5;i++){const u=m-22+i*2;ball(s,u-2,24+i*9,3,[p.bloom[2],p.bloom[0],p.bloom[1]],2);}},
  lanterns(s,b,p,n){trunk(s,b.a+8,13,p,n);trunk(s,b.b-8,15,p,n+3);for(const [y,dip]of[[78,13],[63,10]])for(let u=b.a+10;u<b.b-10;u++){const t=(u-b.a-10)/(b.b-b.a-20);s.px(u,y-Math.sin(t*Math.PI)*dip,GOLD[1]);}for(let u=b.a+4;u<b.b-3;u+=4)tuft(s,u,3+F(h(u,n)*7),5,p.leaf,1+F(h(u,6)*3),n);},
  fall(s,b,p,n){for(let u=b.a+3;u<b.b-3;u++)for(let v=0;v<86;v++){const i=F((u+Math.sin(v*.2)*3)/11),j=F((v+h(i,n)*9)/13),x=(u+300)%11,y=(v+h(i,n)*9)%13;let k=1+F(h(i,j,n)*3);if(y<1.3||x<1)k=0;else if(y>10)k+=1;s.px(u,v,STONE[clamp(k,0,5)]);if(y>10.4&&h(u>>1,j,n)>.4)s.px(u,v,p.leaf[3+(u&1)]);}
   for(let u=-11;u<=11;u++)for(let v=8;v<80;v++)s.px(b.m+u,v,Math.abs(u)>9?STONE[0]:WATER[1+(Math.abs(u)<6)+(h(b.m+u,v>>3,n)>.75?1:0)]);
   for(let u=-20;u<=20;u++)for(let v=0;v<9-Math.abs(u)*.16;v++)s.px(b.m+u,v,v>7-Math.abs(u)*.16?STONE[4]:Math.abs(u)>16?STONE[2]:WATER[v>4?3:2]);
   for(const [u,v]of[[-16,33],[15,48],[-15,60],[17,24]]){tuft(s,b.m+u,v,5,p.leaf,3,n);s.px(b.m+u,v+2,p.bloom[0]);s.px(b.m+u+2,v+1,p.bloom[1]);}},
  arch(s,b,p,n){const f=arch(b.m-20,b.m+20,8,48),out=arch(b.m-26,b.m+26,0,48);masonry(s,b.a,b.b,u=>76-h(F(u/7),n)*15-(Math.abs(u-b.m)>28?12:0),n,p);
   for(let u=b.a;u<b.b;u++)for(let v=0;v<90;v++){if(f(u,v)){const k=1+(v-8)/26;s.px(u,v,p.mist[clamp(F(k+dither(u,v)),1,3)]);}else if(out(u,v))s.px(u,v,f(u,v-2)||f(u+2,v)||f(u-2,v)?STONE[0]:(F(v/6)+F(u/9))%2?STONE[4]:STONE[3]);}
   for(let x=0;x<3;x++)for(let v=8;v<62;v++)if(f(b.m-10+x*10,v))s.px(b.m-10+x*10,v,STONE[1]);for(let i=0;i<=20;i++){const a=i/20*TAU;s.px(b.m+Math.cos(a)*8,50+Math.sin(a)*8,STONE[3]);}
   for(let i=0;i<8;i++)hang(s,b.m-24+i*7,68-Math.abs(i-3.5)*2,8+h(i,n)*22,p.leaf,i%3===0&&p.bloom[0]);},
  // Portão da lua: anel de pedra com o céu aceso dentro.
  gate(s,b,p,n){const m=b.m,y=41;for(let u=b.a;u<b.b;u+=4)tuft(s,u,6+F(h(u,n)*18),6,p.leaf,F(h(u,2)*2),n);for(let u=-31;u<=31;u++)for(let v=-31;v<=31;v++){const q=Math.hypot(u,v);if(q>30.5)continue;const a=(Math.atan2(v,u)+TAU)/TAU*16;if(q>21){const e=a%1;s.px(m+u,y+v,q>29.6||q<22||e<.09?STONE[0]:Math.abs(q-25.5)<2&&Math.abs(e-.5)<.16?p.bloom[0]:STONE[clamp(R(2.4+(v-u)/22),1,5)]);continue;}
     const mo=Math.hypot(u-4,v-5);s.px(m+u,y+v,mo<8.5?(h((u+40)>>1,(v+40)>>1,n)>.82?hex('#d8d8c0'):hex('#fffbe4')):mo<12&&dither(u+40,v+40)<.5?p.mist[3]:h(u,v,n)>.985?hex('#ffffff'):v<-9+Math.sin(u*.4)*3?p.leaf[1]:p.mist[clamp(F(1.4+v/14+dither(u+40,v+40)),0,3)]);}
   rect(s,m-22,0,44,5,STONE[2]);rect(s,m-22,4,44,1,STONE[5]);rect(s,m-17,5,34,5,STONE[3]);rect(s,m-17,9,34,1,STONE[5]);for(let i=0;i<5;i++)hang(s,m-26+i*13,64+Math.sin(i/4*Math.PI)*8,8+h(i,n)*14,p.leaf,p.bloom[1]);},
  // O cervo de pedra que a mata tomou.
  stag(s,b,p,n){const m=b.m;masonry(s,b.a+4,b.b-4,u=>58-h(F(u/6),n)*12,n,p);const f=arch(m-22,m+22,10,46);for(let u=b.a;u<b.b;u++)for(let v=0;v<80;v++)if(f(u,v))s.px(u,v,v<12?STONE[4]:p.mist[clamp(F(v/40+dither(u,v)),0,2)]);
   for(let v=0;v<30;v++){const w=5+v*.1+(v<8?(8-v)*.9:0);for(let u=-w;u<=w;u++)s.px(m+u,v+12,Math.abs(u)>w-1?STONE[0]:STONE[clamp(R(3-u*.35+(h(m+u>>1,v>>1)>.85?-1:0)),1,5)]);}
   for(let v=0;v<20;v++){const w=v<6?3.4+v*.3:v<13?6:6-(v-13)*.5;for(let u=-w;u<=w;u++)s.px(m+u,v+36,Math.abs(u)>w-1?STONE[0]:STONE[clamp(R(3.4-u*.3),1,5)]);}
   for(const d of[-1,1]){line(s,m+d*6,50,m+d*13,54,STONE[4],2);rect(s,m+d*3-(d<0),46,2,2,p.bloom[0]);let q=[m+d*4,55];for(const e of[[9,66],[17,73],[18,84]]){line(s,...q,m+d*e[0],e[1],STONE[0],3);line(s,...q,m+d*e[0],e[1],STONE[5],2);q=[m+d*e[0],e[1]];}line(s,m+d*9,66,m+d*6,78,STONE[4],2);line(s,m+d*17,73,m+d*25,79,STONE[4],2);line(s,m+d*12,69,m+d*22,66,STONE[3],2);}
   for(let i=0;i<9;i++)tuft(s,m-20+i*5,8+F(h(i,n)*5),4,p.leaf,2+i%3,n);tuft(s,m-7,38,4,p.leaf,3,n);tuft(s,m+6,28,3,p.leaf,3,n);},
  mush(s,b,p,n){trunk(s,b.a+8,14,p,n);const M=ramp('143c4c 1f7080 34b0ac 86f0d4 e8fff0'),V=ramp('3a1a4c 6a2f7c a850a8 e48cd0 ffd8f0');for(const [x,y,r,q]of[[8,50,18,M],[-12,30,13,V],[23,22,10,V],[-1,15,8,M]]){
    for(let v=0;v<y;v++)for(let u=-3;u<=3;u++)s.px(b.m+x+u+Math.sin(v*.1+x)*2,v,Math.abs(u)>2?INK:p.bark[u<0?4:3]);for(let u=-r;u<=r;u++)for(let v=-3;v<=r*.72;v++){const e=Math.hypot(u/r,v<0?v/3.5:v/(r*.72));if(e>1)continue;const spot=v>1&&h((b.m+x+u)>>2,(y+v)>>2,n)>.8;s.px(b.m+x+u,y+v,e>.92?q[0]:v<0?(u%3?q[3]:q[1]):spot?q[4]:q[clamp(R(1.6+v/r*2-u/r),1,3)]);}}
   for(let i=0;i<5;i++)tuft(s,b.a+4+i*17,3,5,p.leaf,2,n);},
  roots(s,b,p,n){for(let u=b.a;u<b.b;u++)for(let v=0;v<70;v++)s.px(u,v,h(u>>1,v>>1,n)>.9?p.mist[1]:p.mist[0]);for(let i=0;i<11;i++){let u=b.a+4+i*7,dir=i%2?1:-1;for(let v=84;v>=0;v--){const w=3+(i%3)+(v<14?(14-v)*.22:0),x=u+Math.sin(v*.07+i*1.7+n)*9*dir;for(let k=0;k<w;k++)s.px(x+k,v,k===0||k>w-1.2?INK:p.bark[clamp(R(4-k/w*3+(h(R(x)+k,v>>2,i)>.8?-1:0)),1,4)]);if(h(v,i,n)>.93)s.px(x+1,v,p.leaf[4]);}}for(const [x,y]of[[-19,30],[4,47],[20,24]]){ball(s,b.m+x,y,5,GOLD.slice(1),7);rect(s,b.m+x-1,y+7,3,2,p.bark[0]);}},
  // Varais de flores longas.
  bloom(s,b,p,n){trunk(s,b.a+13,17,p,n,{knot:34});line(s,b.a+14,64,b.b-4,78,INK,6);line(s,b.a+14,66,b.b-4,80,p.bark[3],3);const q=[p.leaf[2],p.leaf[3],p.leaf[4],p.bloom[0],p.bloom[1]];for(let i=0;i<9;i++){const u=b.a+20+i*6.2,l=20+h(i,n)*30;for(let v=0;v<l;v++){const w=2.7*(1-v/l)+.6;for(let x=-w;x<=w;x++)s.px(u+x,76-v,h(R(u+x),v,n)>.86?q[4]:q[clamp(F(3.8-x-v/l*1.6+h(R(u+x)>>1,v>>1,i)*1.4),0,4)]);}}for(let i=0;i<6;i++){tuft(s,b.a+18+i*10,3+F(h(i,n)*4),5,p.leaf,2,n);s.px(b.a+18+i*10,8,p.bloom[1]);}},
  crystal(s,b,p,n){for(let u=b.a;u<b.b;u++)for(let v=0;v<78;v++){const q=Math.hypot((u-b.m)/31,(v-28)/37);s.px(u,v,q<.86?p.mist[clamp(F((1-q)*3+dither(u,v)),0,3)]:p.bark[clamp(R(q<1?4:1+h(u>>2,v>>2,n)*2),0,4)]);}
   const C=[ramp('241c60 4c3cac 8468ec c4acff ffffff'),ramp('10405c 1c7ca4 44c4dc a4f4f4 ffffff'),ramp('54204c 98408c dc78c4 ffc0ec ffffff')];for(const [x,t,w,l,k]of[[-19,38,5,-.32,1],[17,46,6,.26,2],[-7,32,5,-.12,2],[4,58,8,.05,0],[25,26,4,.5,1],[-27,22,4,-.55,0]])for(let v=0;v<t;v++){const z=v>t-w*1.5?(t-v)/1.5:w;for(let u=-z;u<=z;u++)s.px(b.m+x+u+v*l*.55,v+2,Math.abs(u)>z-.9?C[k][0]:C[k][u<-z*.25?3:u<z*.2?4-(v/t<.6):1+(v/t>.5)]);}},
  hives(s,b,p,n){trunk(s,b.a+10,16,p,n);trunk(s,b.b-8,12,p,n+5);line(s,b.a+10,74,b.b-8,80,INK,5);line(s,b.a+10,76,b.b-8,82,p.bark[3],2);for(const [x,y,r]of[[-9,50,12],[13,58,9]])for(let u=-r;u<=r;u++)for(let v=-r*1.5;v<=r*1.3;v++){const q=Math.hypot(u/r,v/(r*1.4));if(q>1)continue;const cx=(u+60+(F((v+60)/5)%2)*3)%6,cy=(v+60)%5;s.px(b.m+x+u,y+v,q>.93?GOLD[0]:cx<1||cy<1?GOLD[1]:GOLD[clamp(R(3-u/r+(h(F((b.m+u)/6),F(v/5),n)>.7?1:0)),2,4)]);}
   for(const [x,v0,l]of[[-9,33,14],[-4,34,7],[13,46,9]])for(let i=0;i<l;i++)rect(s,b.m+x,v0-i,i===l-1?2:1,1,GOLD[3]);for(let i=0;i<6;i++)tuft(s,b.a+20+i*9,3+F(h(i,n)*5),5,p.leaf,2,n);},
  thorns(s,b,p,n){for(let u=b.a;u<b.b;u++)for(let v=0;v<66;v++)if(h(u>>1,v>>1,n)>.35)s.px(u,v,p.mist[0]);for(let i=0;i<8;i++){const dir=i%2?1:-1;for(let k=0;k<100;k++){const u=b.a+(i*11+k*.5*dir+70)%(b.b-b.a),v=(k*.75+Math.sin(k*.12+i)*8);for(let q=0;q<5;q++)s.px(u,v+q,q===0||q===4?INK:p.bark[q===3?3:q]);if(k%11===3){s.px(u,v+5,p.bark[4]);s.px(u+dir,v+6,p.bark[4]);s.px(u,v-1,p.bark[4]);}if(k%31===9)for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){const e=Math.hypot(x,y);if(e<3.5)s.px(u+x,v+5+y,e<1?p.bloom[2]:e>2.7?p.leaf[2]:p.leaf[4]);}}}},
  // Paredão da ravina: a água vem de cima, entre pedras, e continua a cair abaixo do chão (grove-art.js desenha o resto).
  salto(s,b,p,n){for(let u=b.a;u<b.b;u++){const top=80-h(F(u/6),n)*9-Math.max(0,Math.abs(u-b.m)-24)*.5;for(let v=0;v<top;v++){const i=F((u+Math.sin(v*.2)*3)/12),j=F((v+h(i,n)*9)/14),x=((u+Math.sin(v*.2)*3)%12+12)%12,y=(v+h(i,n)*9)%14;let k=1+F(h(i,j,n)*2.6);if(y<1.3||x<1)k=0;else if(y>11)k+=1;s.px(u,v,STONE[clamp(k,0,5)]);if(y>11&&h(u>>1,j,n)>.35)s.px(u,v,p.leaf[2+(u&1)]);if(v>top-4)s.px(u,v,p.leaf[clamp(1+F(h(u,v)*3),0,5)]);}}
   for(let u=-17;u<=17;u++)for(let v=0;v<80;v++)s.px(b.m+u,v,Math.abs(u)>14?STONE[0]:WATER[Math.abs(u)<9?1:0]);
   trunk(s,b.a+7,14,p,n);trunk(s,b.b-8,13,p,n+4);for(let i=0;i<9;i++)hang(s,b.m-24+i*6,74-Math.abs(i-4)*2,8+h(i,n)*18,p.leaf);},
  // Aberta na mata: a lua cheia, baixa, com os troncos de longe na frente dela.
  lua(s,b,p,n){const mx=b.m+6,my=56,L=ramp('9cb8c4 c4d8d8 e6f0e6 fbfdf0');
   for(let u=b.a;u<b.b;u++)for(let v=0;v<96;v++){const d=Math.hypot(u-mx,v-my);let c=d<62?p.mist[clamp(F(3.3-(d-26)/14+dither(u,v)),1,3)]:null;
     if(d<27){const cr=[[-9,8,6],[7,-6,5],[4,11,3.4],[-5,-10,4],[12,5,2.6]].some(([a,q,r])=>Math.hypot(u-mx-a,v-my-q)<r);c=L[d>25.6?0:cr?1:u-mx-(v-my)>20?1:2+((u-mx-(v-my))<6?1:0)];}
     if(c)s.px(u,v,c);}
   for(let u=b.a;u<b.b;u++){const t=16+7*Math.sin(u*.06+n)+4*Math.sin(u*.17);for(let v=0;v<t;v++)s.px(u,v,p.mist[v>t-2?1:0]);}
   for(const [x,w]of[[-33,4],[-14,3],[17,5],[40,3]]){const u0=mx+x;for(let v=0;v<92;v++)for(let q=0;q<w;q++)s.px(u0+q+Math.sin(v*.06+x)*2,v,p.leaf[0]);for(let i=0;i<4;i++){const v=34+i*13,d=i%2?1:-1;line(s,u0+w/2,v,u0+w/2+d*(9+h(i,x)*9),v+9+h(i,w)*6,p.leaf[0],i<2?2:1);}}
   trunk(s,b.a+10,18,p,n);trunk(s,b.b-10,17,p,n+3);for(let u=b.a+18;u<b.b-17;u+=5)tuft(s,u,2+F(h(u,n)*5),5,p.leaf,1+F(h(u,4)*2),n);},
  // Mata queimada: troncos de carvão quebrados no alto, com a brasa correndo nas rachaduras.
  queimada(s,b,p,n){const E=ramp('4a1016 8c2018 d2461c f68a2c'),w=b.b-b.a,lista=[[b.a+w*.22,13,62+h(n,1)*20],[b.a+w*.72,17,74+h(n,2)*18]];
   for(const [m,q,top]of[[b.a+w*.48,6,52],[b.a+w*.94,7,58]])for(let v=0;v<top;v++)for(let u=0;u<q;u++)s.px(m+u-q/2+Math.sin(v*.05+n)*2,v,u<1?p.mist[1]:p.mist[0]);
   for(const [m,q,top]of lista){trunk(s,m,q,p,n+R(m),{top:R(top),flare:.8});
    for(let u=-F(q/2);u<=q/2;u++){const t=4+h(R(m+u),n)*13;for(let v=0;v<t;v++)s.px(m+u+Math.sin(top*.045+n+R(m))*q*.16,top+v,u<0?p.bark[2]:p.bark[1]);}
    for(let i=0;i<3;i++){const d=i%2?1:-1,v=top*(.5+.17*i);line(s,m+d*q*.3,v,m+d*(q*.6+9),v+9+h(i,n)*8,p.bark[1],2);line(s,m+d*(q*.6+9),v+9+h(i,n)*8,m+d*(q*.6+11),v+20+h(i,n)*8,p.bark[1]);}
    let u=m-2;for(let v=2;v<top*.6;v++){u+=h(v,R(m))>.6?1:h(v,R(m))<.35?-1:0;u=clamp(u,m-q*.36,m+q*.36);if(h(v>>2,R(m),3)>v/top*1.25)s.px(u,v,E[clamp(F(3.6-v/top*4+h(v,n)),0,3)]);if(v%9===4)for(let j=0;j<4;j++)s.px(u+j*(h(v,n)>.5?1:-1),v+F(j/2),E[1]);}}
   for(let u=b.a;u<b.b;u+=4)tuft(s,u,1+F(h(u,n)*4),4,p.leaf,1+F(h(u,6)*2),n);},
  // Até onde a vista alcança: tocos em pé contra a claridade suja do fogo que ficou longe.
  cinzas(s,b,p,n){for(let u=b.a;u<b.b;u++)for(let v=0;v<94;v++)s.px(u,v,p.mist[clamp(F(3.1-Math.abs(v-24)/17+Math.sin(u*.07+n)*.4+dither(u,v)),0,3)]);
   for(let r=0;r<2;r++)for(let i=0;i<(b.b-b.a)/(r?15:8);i++){const u=b.a+h(i,r,n)*(b.b-b.a),w=r?4:2,t=(r?52:34)+h(i,3,n)*24;for(let v=0;v<t;v++)for(let x=0;x<w*(1-v/t*.5);x++)if(u+x<b.b)s.px(u+x+Math.sin(v*.07+i)*1.4,v,r?p.leaf[0]:p.mist[1]);if(r)for(const d of[-1,1])line(s,u+w/2,t*(d<0?.55:.7),u+w/2+d*8,t*(d<0?.55:.7)+12,p.leaf[0]);}
   for(let u=b.a;u<b.b;u++){const t=9+5*Math.sin(u*.08+n)+3*h(F(u/3),n);for(let v=0;v<t;v++)s.px(u,v,v>t-2?p.leaf[2]:p.leaf[v<4?0:1]);}},
  // O sol vermelho, baixo, atrás da fumaça.
  fumo(s,b,p,n){const mx=b.m+4,my=52,L=ramp('7a2c20 b8482a dc7440 f0a062');
   for(let u=b.a;u<b.b;u++)for(let v=0;v<96;v++){const d=Math.hypot(u-mx,v-my);let c=p.mist[clamp(F(3.4-(d-24)/16+dither(u,v)),0,3)];
     if(d<25)c=L[clamp(F(3.2-(my-v+26)/52*2.6-(d>23?1:0)+dither(u,v)*.6),0,3)];
     const faixa=Math.sin(v*.34+Math.sin(u*.05+n)*1.6+u*.012);if(faixa>.62&&d<60)c=p.mist[clamp(F(2.2-(d/60)*2),0,2)];s.px(u,v,c);}
   for(let u=b.a;u<b.b;u++){const t=17+7*Math.sin(u*.05+n)+4*Math.sin(u*.17);for(let v=0;v<t;v++)s.px(u,v,v>t-2?p.leaf[1]:p.leaf[0]);}
   for(const [x,w,t]of[[-46,4,70],[-31,3,54],[-9,5,82],[13,3,60],[33,5,76],[48,3,50]]){const u0=mx+x;for(let v=0;v<t;v++)for(let q=0;q<w*(1-v/t*.45);q++)s.px(u0+q+Math.sin(v*.05+x)*2,v,p.leaf[0]);for(let i=0;i<4;i++){const v=t*(.42+i*.14),d=i%2?1:-1;line(s,u0+w/2,v,u0+w/2+d*(7+h(i,x)*8),v+8+h(i,w)*7,p.leaf[0],i<2?2:1);}}
   trunk(s,b.a+8,15,p,n,{top:84});trunk(s,b.b-8,14,p,n+3,{top:78});},
  // Cortina de salgueiros: os galhos descem até a água e escondem o que há atrás.
  salgueiros(s,b,p,n){const w=b.b-b.a;trunk(s,b.a+w*.3,15,p,n,{knot:30});trunk(s,b.a+w*.82,11,p,n+4);
   for(let i=0;i<w/2.1;i++){const u=b.a+1+i*2.1,k=h(i,n),l=26+40*k+12*Math.sin(i*.5+n),c=i%3;for(let v=0;v<l;v++){const x=u+Math.sin(v*.07+i)*1.6;s.px(x,88-v,p.leaf[clamp((c?1:2)+(v%5<2?1:0)-(v/l>.8?1:0),0,4)]);if(v%4===i%4)s.px(x+(v%8<4?1:-1),88-v,p.leaf[clamp(c+1,0,4)]);}}
   for(let u=b.a;u<b.b;u+=4)tuft(s,u,2+F(h(u,n)*5),5,p.leaf,1+F(h(u,2)*2),n);},
  // Taboal: juncos altos contra a névoa da lagoa.
  juncos(s,b,p,n){for(let u=b.a;u<b.b;u++)for(let v=0;v<92;v++)s.px(u,v,v<13+2*Math.sin(u*.1+n)?(v%4===F(h(F(u/6),v)*4)?p.mist[2]:p.mist[1]):p.mist[clamp(F(3.4-Math.abs(v-26)/15+Math.sin(u*.05+n)*.4+dither(u,v)),0,3)]);
   for(let r=0;r<2;r++)for(let i=0;i<(b.b-b.a)/(r?3.6:3);i++){const u=b.a+h(i,r,n)*(b.b-b.a),t=(r?30:24)+h(i,3,n)*(r?40:30),d=(h(i,5,n)-.5)*(r?14:6),c=r?p.leaf[1+i%3]:p.mist[1];for(let v=0;v<t;v++){const x=u+d*(v/t)**2;if(x>=b.a&&x<b.b)s.px(x,v,c);}
     if(r&&i%3===0)for(let v=t-9;v<t-1;v++)for(let q=-1;q<2;q++){const x=u+d*(v/t)**2+q;if(x>=b.a&&x<b.b)s.px(x,v,p.bark[q<0?3:q?1:2]);}}
   for(let u=b.a;u<b.b;u+=4)tuft(s,u,1+F(h(u,n)*3),5,p.leaf,1+F(h(u,6)*2),n);},
  // A outra ponta da lagoa: telhados e uma cruz que ainda aparecem, com o luar gasto da névoa por trás.
  vila(s,b,p,n){const mx=b.m-10,my=60,L=ramp('6e9a86 9cc0a0 cce0b8');
   for(let u=b.a;u<b.b;u++)for(let v=0;v<96;v++){const d=Math.hypot((u-mx)*.9,v-my);let c=p.mist[clamp(F(3.5-(d-14)/19+dither(u,v)),0,3)];if(d<13)c=L[clamp(F(2.8-d/13*1.6+dither(u,v)*.7),0,2)];
     if(v<24){const r=Math.abs(u-mx)<13-v*.2+3*Math.sin(v*1.7)&&v%3;c=r?p.mist[3]:p.mist[clamp(F(1.2+v/24+(h(F(u/7),v)>.8?1:0)),0,2)];}
     const f=Math.sin(v*.3+Math.sin(u*.05+n)*1.7+u*.01);if(f>.68&&v>28&&d>15&&d<62)c=p.mist[1];s.px(u,v,c);}
   for(const [x,w,t]of[[-42,26,15],[30,32,19],[4,17,11]]){for(let u=-w/2;u<=w/2;u++){const a=t*(1-Math.abs(u)/(w/2)*.85);for(let v=0;v<a;v++)s.px(b.m+x+u,22+v,v>a-1.6?p.mist[2]:p.leaf[0]);for(let v=1;v<a*.7;v+=2)s.px(b.m+x+u+(v%4?1:0),22-v,p.mist[0]);}}
   {const x=b.m+27;rect(s,x-1,38,2,15,p.leaf[0]);rect(s,x-4,47,8,2,p.leaf[0]);}rect(s,b.m-44,27,2,3,hex('#e8a848'));
   for(let u=b.a;u<b.b;u+=4)if(h(u,n)>.35)tuft(s,u,1+F(h(u,n)*4),4,p.leaf,F(h(u,6)*2),n);trunk(s,b.a+7,13,p,n,{top:86});trunk(s,b.b-7,12,p,n+3,{top:86});},
  // Clareira nas copas: céu aberto, pontes de corda e outras casas ao longe.
  sky(s,b,p,n){for(let u=b.a;u<b.b;u++)for(let v=0;v<92;v++)s.px(u,v,v<18+Math.sin(u*.21)*5+h(u,n)*2?p.leaf[1]:v<28+Math.sin(u*.13+2)*7?p.leaf[2]:p.mist[clamp(F(1.6+(v-30)/34+dither(u,v)),1,3)]);
   for(const [x,y,w]of[[-14,74,15],[12,64,19],[2,82,10]])for(let u=-w/2;u<w/2;u++)for(let v=0;v<4*Math.cos(u/w*2.6);v++)s.px(b.m+x+u,y+v,v>1?hex('#f4fff0'):hex('#bfe8dc'));
   trunk(s,b.m+15,8,p,n,{top:70,flare:.4});for(let i=-9;i<10;i++)for(let v=0;v<11-Math.abs(i);v++)s.px(b.m+15+i,48+v,v===0?INK:v%3?hex('#b4623e'):hex('#7c3c34'));rect(s,b.m+9,38,13,10,p.bark[3]);rect(s,b.m+13,40,4,5,GOLD[4]);rect(s,b.m+8,37,15,1,p.bark[4]);
   for(let u=b.a;u<b.m+9;u++){const t=(u-b.a)/(b.m+9-b.a),v=37-Math.sin(t*Math.PI)*7;rect(s,u,v,1,2,u%3?p.bark[3]:p.bark[1]);s.px(u,v+7,p.bark[4]);if(u%5===0)rect(s,u,v+1,1,6,p.bark[2]);}
   rect(s,b.a,0,b.b-b.a,4,p.bark[2]);rect(s,b.a,3,b.b-b.a,1,p.bark[4]);for(let u=b.a+2;u<b.b;u+=9)rect(s,u,4,2,13,p.bark[3]);rect(s,b.a,16,b.b-b.a,2,p.bark[4]);rect(s,b.a,15,b.b-b.a,1,INK);}
 };
 const ABERTO={sky:1,lua:1,fumo:1,cinzas:1,juncos:1,vila:1};
 function sheet(room,side){
  const {bays,seed,cfg}=plan(room),list=bays.filter(b=>b.side===side),len=list[list.length-1].b,s=buffer(len),base=colors(room);
  const pal=b=>cfg.seasons?SEASON[side==='n'?Math.min(3,b.i-(b.i>1?1:0)):(b.i?3:0)]:base;
  for(const b of list)depth(s,b.a,b.b,pal(b),seed+b.i);
  for(const b of list)BAYS[b.kind]?.(s,b,pal(b),seed%97+b.i*13+(side==='n'?0:50));
  const cave=climaDe(room)==='cave';
  // Copas contínuas por cima, com franjas; a caverna fecha em estalactites.
  for(const b of list){const p=pal(b);if(cave){for(let u=b.a;u<b.b;u++){const t=68+Math.sin(u*.05+seed)*5-h(F(u/7),seed)*11*(1-Math.abs(u%7-3)/3.5);for(let v=R(t);v<92+Math.sin(u*.09)*5;v++)s.px(u,v,v<t+1.5?INK:p.bark[clamp(R(1+h(u>>2,v>>2,seed)*2+(v>88?1:0)),0,4)]);}}
   else canopy(s,b.a,b.b,ABERTO[b.kind]?90:83,ABERTO[b.kind]?4:9,p.leaf,seed+b.i,b.kind==='door'?3:0);}
  for(let i=0;i<len/9;i++){const u=h(i,seed,8)*len,b=list.find(b=>u<b.b)||list[0];if(!ABERTO[b.kind]&&!cave)hang(s,u,78,6+h(i,seed,9)**2*34,pal(b).leaf,h(i,3)>.6&&pal(b).bloom[i%3]);}
  // Moitas, samambaias, pedras e flores ao pé da parede.
  for(let u=0;u<len;u+=5){const b=list.find(b=>u<b.b)||list[0],p=pal(b),n=h(u,seed);if(b.kind==='door'||b.kind==='salto'||b.kind==='fall'&&Math.abs(u-b.m)<20||b.kind==='house'&&u>b.m-18&&u<b.m+8)continue;if(n<.45)tuft(s,u,2,3+F(n*6),p.leaf,2+F(h(u,2)*2),seed);if(n>.86)ball(s,u,1,5,cave?p.bark:STONE,4);if(n>.3&&n<.6)for(const [x,y]of[[0,6],[3,4]]){const c=p.bloom[F(h(u,x)*3)];s.px(u+x-1,y,c);s.px(u+x+1,y,c);s.px(u+x,y+1,c);s.px(u+x,y-1,c);s.px(u+x,y,p.bloom[1]);}}
  // Vão da saída: aberto até a altura do arco, com raízes nas bordas.
  for(const b of list)if(b.kind==='door'){const p=pal(b);trunk(s,b.m-29,13,p,seed+2,{flare:.5});trunk(s,b.m+29,14,p,seed+5,{flare:.5});canopy(s,b.a+2,b.b-2,84,6,p.leaf,seed+31,0);const cut=arch(b.m-20,b.m+20,0,46);for(let u=b.a;u<b.b;u++)for(let v=0;v<H;v++)if(cut(u,v))s.wipe(u,v);for(let i=0;i<7;i++)hang(s,b.m-18+i*6,64-Math.abs(i-3)*3,5+h(i,seed)*8,p.leaf,i%2&&p.bloom[0]);}
  // Contorno: só onde a mata encontra o vazio.
  const w=s.w;for(let u=0;u<w;u++)for(let v=1;v<H;v++)if(!s.get(u,v)&&s.get(u,v-1)&&v>50)s.px(u,v,base.leaf[0]),v++;
  return hushSheet(s.done(),room);
 }
 function stand(g,c,q,dir,back){
  // Espessura: a mesma silhueta escurecida, quatro passos atrás.
  const n=c.width,k=document.createElement('canvas');k.width=n;k.height=H;const x=k.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=back||INK;x.fillRect(0,0,n,H);
  for(const [im,off]of back?[[k,4],[k,2]]:[[c,0]])for(let u=0;u<n;u++)g.drawImage(im,u,0,1,H,dir>0?R(q.x)+u-off:R(q.x)-u-1+off,R(q.y)+F(u/2)-H+1-F(off/2),1,H);
 }
 const css=c=>'rgb('+c.map(R).join(',')+')';
 function bake(g,o,room){const B=lim(room);
  const q=root.AuroraRoomArt.point(o,B.x0,B.y0,0),p=colors(room);const w=sheet(room,'w'),n=sheet(room,'n'),ink=css(p.leaf[0]);stand(g,w,q,-1,ink);stand(g,n,q,1,ink);stand(g,w,q,-1);stand(g,n,q,1);
 }
 // Tom único por sala: a cor da terra da região, puxada para a noite.
 function hushOf(p){const s=p.soil[2],L=s[0]*.3+s[1]*.59+s[2]*.11||1,k=[s[0]/L,s[1]/L,s[2]/L];return[.55*.86+k[0]*.42,.55*1.0+k[1]*.4,.55*1.3+k[2]*.4];}
 // A mata do fundo recua: quase tudo no tom da sala; só o que tem luz própria guarda a cor.
 function hushSheet(c,room){
  const t=hushOf(colors(room)),g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const L=d[i]*.3+d[i+1]*.59+d[i+2]*.11,lit=clamp((L-150)/70,0,1),own=.3+.5*lit,v=(9+L*.5)*(1-lit*.55);for(let j=0;j<3;j++)d[i+j]=clamp(t[j]*v+d[i+j]*own,0,255);}
  g.putImageData(im,0,0);return c;
 }
 /* ---------- Chão ---------- */
 const ANTI={slabs:1,mosaic:1,wet:1,boards:1,camp:1,rock:1,hedge:1};
 function floor(g,o,room){
  const p=colors(room),{seed,cfg}=plan(room),T=root.AuroraHall?.tones,W=g.canvas.width,HH=g.canvas.height,c=document.createElement('canvas');c.width=W;c.height=HH;const k=c.getContext('2d'),im=k.createImageData(W,HH),d=im.data,mode=ANTI[cfg.ground]?cfg.ground:'';
  const HUSH=hushOf(p),gold=GOLD,stonePath=T?.cobble(p.path,19),slab=T?.cobble(p.path,37),wet=T?.cobble([p.path[0],p.path[1],p.path[2],p.path[2]],25),boards=T?.plank([p.path[0],...p.path.slice(1),p.path[3]].concat([p.path[3]])),doors=Object.keys(room.doors);
  const path=(x,y)=>{let m=99;for(const dir of doors){const ns=dir==='n'||dir==='s',end=dir==='n'?B.y0:dir==='s'?B.y1:dir==='w'?B.x0:B.x1,c0=ns?192:256,a=ns?y:x,t=(a-c0)/(end-c0);if(t<-.05||t>1.02)continue;const bend=Math.sin(clamp(t,0,1)*Math.PI)*11;m=Math.min(m,Math.abs((ns?x-256:y-192)-bend));}return Math.min(m,Math.max(0,Math.hypot(x-256,(y-192)*1.25)-26));};
  for(let py=0;py<HH;py++)for(let qx=0;qx<W;qx++){
   const sx=qx-o.x+.5,sy=py-o.y+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75;if(x<B.x0-1||y<B.y0-1||x>B.x1+1||y>B.y1+1)continue;
   const e=dither(qx,py),a=smooth(x,y,58,seed),b=smooth(x,y,23,seed+3),edge=Math.min(x-B.x0,y-B.y0),rim=Math.min(B.x1-x,B.y1-y);
   // Relva: manchas largas, tufos na malha da tela e canteiros de flores.
   const cx=F(qx/5),cy=F(py/4),n=h(cx,cy,seed),ix=qx-cx*5,iy=py-cy*4;let t=1.05+a*1.5+(b-.5)*1.3+e*.55;if(n>.55&&(iy===1&&(ix===1||ix===3)||iy===2&&ix===2))t+=n>.8?1.7:1;else if(n<.2&&iy===3)t-=.9;
   let col=p.soil[clamp(F(t),0,4)];
   const bed=smooth(x,y,44,seed+8);if(bed>.7){const fx=F(qx/7),fy=F((py+fx%2*3)/6),m=h(fx,fy,seed+5);if(m>.78){const u=qx-fx*7-3-F(m*9)%2,v=(py+fx%2*3)-fy*6-2;if(!u&&!v)col=p.bloom[1];else if(Math.abs(u)+Math.abs(v)===1)col=p.bloom[bed>.72?0:2];else if(v===2&&!u)col=p.soil[4];}}
   if(room.forest.biome==='autumn'||cfg.tint==='blood'||cfg.tint==='amber'){const fy=F(py/3),jog=F(h(fy,seed)*4),fx=F((qx+jog)/4),m=h(fx,fy,seed+6);if(m>.56+b*.5){const u=qx+jog-fx*4,v=py-fy*3;if(u<3&&v<2&&(u||v))col=p.leaf[2+F(m*17)%4];}}
   const dist=path(x,y),r=Math.hypot(x-256,(y-192)*1.15),wob=(b-.5)*16+(e-.5)*5;let hard=null;
   if(stonePath){
    if(mode==='slabs'&&smooth(x,y,70,seed+9)+e*.08>.36)hard=slab(x,y);
    if(mode==='wet'&&smooth(x,y,60,seed+9)+e*.08>.4)hard=wet(x,y);
    if(mode==='rock'){hard=slab(x,y);const vein=Math.abs(smooth(x,y,40,seed+12)-.5);if(vein<.012)hard=p.bloom[0];else if(vein<.03)hard=p.leaf[2];}
    if(mode==='boards'&&Math.max(Math.abs(x-256)*.62,Math.abs(y-192))+wob*.3<106)hard=boards(x,y);
    if(mode==='camp'){const z=r+wob*.4;if(z<104)hard=z>100?p.path[0]:p.path[clamp(F(1.2+a*1.4+e*.6),1,3)];const u=(x-256)/1.4,v=y-192;if(Math.abs(u)<44&&Math.abs(v)<44){const l=Math.max(Math.abs(u),Math.abs(v)),z=(F(u/6)+F(v/6)+80)%2;hard=l>42?INK:l>39?gold[3]:l>35?p.leaf[1]:Math.abs(Math.abs(u)+Math.abs(v)-34)<2?gold[4]:Math.abs(u)+Math.abs(v)<13?gold[2]:z?hex('#7c3440'):hex('#662a3a');if(l>=43&&(qx&1))hard=gold[4];}}
    if(mode==='hedge'){const s=62,u=((x%s)+s)%s,v=((y%s)+s)%s;if(edge>30&&rim>14&&r>46&&(u<7&&h(F(x/s),F(y/s),seed)>.35||v<7&&h(F(x/s),F(y/s),seed+1)>.5)&&dist>30)hard=p.leaf[clamp(F(1+h(qx>>1,py>>1)*3+(Math.min(u,v)<2?1:0)),0,4)];}
    if(mode==='mosaic'&&r<104){const an=(Math.atan2((y-192)*1.15,x-256)+TAU)/TAU,rr=r/104,seg=n=>an*n%1;
     if(Math.abs(r-101)<2||Math.abs(r-76)<1.5||Math.abs(r-36)<1.5)hard=gold[r>90?3:2];else if(r>77){const u=seg(20);hard=u<.05?INK:p.path[clamp(F(1+h(F(an*20),seed)*2+(Math.abs(u-.5)<.1&&Math.abs(r-88)<6?2:0)),0,3)];}
     else if(r>37){const u=Math.abs(seg(8)-.5)*2,leaf=u<(1-Math.abs(r-56)/19)*.75,ci=F(an*8);hard=leaf?(u<.07?gold[4]:(cfg.seasons?SEASON[F(ci/2)%4]:p).leaf[2+(u<.3)+(ci&1)]):p.path[seg(16)<.04?0:1];}else{const u=Math.abs(seg(6)-.5)*2;hard=r<9?gold[4]:u<(1-r/36)*.9?p.bloom[0]:p.path[0];}
     if(h(qx>>2,py>>1,seed)>.93&&smooth(x,y,30,seed)>.5)hard=p.soil[3];}
   }
   if(!hard&&stonePath&&dist+wob*.55<17)hard=dist+wob*.55>15.4?p.path[0]:stonePath(x,y);
   if(hard&&mode!=='camp'&&smooth(x,y,17,seed+15)>.83&&e>.2)hard=null;
   if(hard)col=hard;
   {const L=col[0]*.3+col[1]*.59+col[2]*.11,v=13+L*.44;col=[HUSH[0]*v+col[0]*.2,HUSH[1]*v+col[1]*.2,HUSH[2]*v+col[2]*.2];}
   // Sombra da mata ao pé das paredes; borda clara na beira da ilha.
   let m=1;if(edge<44)m-=.1+.36*clamp(F((44-edge)/44*4+e)/4,0,1);const spot=smooth(x+y*.4,y,72,seed+20);if(spot>.6)m+=.12*F((spot-.6)*8+e+.5);
   const i=(py*W+qx)*4;d[i]=clamp(col[0]*m,0,255);d[i+1]=clamp(col[1]*m,0,255);d[i+2]=clamp(col[2]*m+(m<1?3:0),0,255);d[i+3]=255;
  }
  k.putImageData(im,0,0);g.drawImage(c,0,0);
 }
 /* ---------- Encosta ---------- */
 // Terra com raízes em cima, pedra musgosa embaixo e a base desmanchada no vazio. Mesma pedra das trilhas da sala.
 function cliff(g,o,room){
  const p=colors(room),{seed}=plan(room),t=hushOf(p),stone=root.AuroraHall?.tones?.cobble([p.path[0],p.path[0],p.path[1],p.path[2]],13),P=(x,y)=>root.AuroraRoomArt.point(o,x,y,0),a=P(B.x0,B.y1),b=P(B.x1,B.y1),c=P(B.x1,B.y0),x0=R(a.x),xm=R(b.x),x1=R(c.x),
   im=g.getImageData(x0,0,x1-x0,g.canvas.height),d=im.data,W=im.width,HH=im.height;
  const set=(px,py,q,m)=>{if(px<0||px>=W||py<0||py>=HH)return;const L=q[0]*.3+q[1]*.59+q[2]*.11,v=(11+L*.4)*m,i=(py*W+px)*4;for(let j=0;j<3;j++)d[i+j]=clamp(t[j]*v+q[j]*.2*m,0,255);d[i+3]=255;};
  const topo=px=>px<xm-x0?a.y+(b.y-a.y)*px/(xm-x0):b.y+(c.y-b.y)*(px-(xm-x0))/(x1-xm);
  const fundo=px=>{const u=px/W;return 50+smooth(px,7,38,seed+31)*24+smooth(px,3,9,seed+32)*9+(1-Math.abs(u*2-1))*20;};
  for(let px=0;px<W;px++){
   const y=R(topo(px)),D=R(fundo(px)),dir=px>=xm-x0,lado=dir?.8:1,terra=9+smooth(px,1,13,seed+33)*9,beira=2+F(h(px>>1,seed)*3);
   for(let z=0;z<D;z++){
    const e=dither(px,y+z),k=z/D;let q,m=lado*(1-.62*Math.max(0,k-.25)/.75);
    if(z<beira)q=p.leaf[z?2:3];
    else if(z<terra){const n=h(px>>1,z>>1,seed);q=p.bark[clamp(F(1.1+smooth(px,z*2,11,seed+34)*1.2+e*.5),0,3)];if(n>.95)q=p.path[2];if(z>terra-2)m*=.6;}
    else{q=stone?stone((dir?-1:1)*px*1.5+400,(z+(dir?-1:1)*px*.5)*2.2+400):p.path[1];const musgo=smooth(px,z*1.6,19,seed+35)-k*.35;if(musgo>.52+e*.12)q=p.leaf[musgo>.66?2:1];if(z<terra+4)m*=.72;}
    if(D-z<9&&h(px>>1,(y+z)>>1,seed+4)<(9-(D-z))*.075)continue;
    if(D-z<3)m*=.6;set(px,y+z,q,m);
   }
  }
  // Raízes que descem da terra e ficam penduradas no vazio.
  for(let i=0;i<22;i++){let px=6+F(h(i,seed,1)*(W-12));const y=topo(px),n=14+F(h(i,seed,2)**2*66),w=h(i,seed,3)>.6?2:1;for(let z=4;z<n;z++){if(h(z,i,seed)>.72)px+=h(i,z>>3)>.5?1:-1;for(let j=0;j<(z<n*.5?w:1);j++)set(px+j,R(y+z),p.bark[j?2:3],.95-z/n*.35);if(z>10&&h(z,i,9)>.93){set(px+1,R(y+z),p.leaf[2],.9);set(px+2,R(y+z)+1,p.leaf[3],.8);}}}
  // A quina recebe um fio de luz para as duas faces não se confundirem.
  for(let z=3;z<fundo(xm-x0)-10;z++)if(h(z>>1,seed)>.3)set(xm-x0,R(b.y+z),p.path[2],.75*(1-z/90));
  g.putImageData(im,x0,0);
 }
 /* ---------- Vida nas paredes ---------- */
 function live(g,o,room,t){
  const B=lim(room),{bays,seed}=plan(room),p=colors(room),L=root.AuroraLumen,q=root.AuroraRoomArt.point(o,B.x0,B.y0,0),qx=R(q.x),qy=R(q.y);
  for(const b of bays){const s=b.side==='n'?1:-1,put=(u,v,w,hh,c)=>{u=R(u);for(let i=0;i<w;i++){g.fillStyle=c;g.fillRect(s>0?qx+u+i:qx-u-i-1,qy+F((u+i)/2)-R(v)-hh+1,1,hh);}},glow=(u,v,r,c,a)=>L.glow(g,s>0?qx+u:qx-u-1,qy+u/2-v,r,c,a);
   if(b.kind==='fall'){const c=root.AuroraAgua.queda('mata'+room.id+b.side+b.m,22,72,t,{pal:'bosque',beira:false,rasga:.75,pe:8});for(let i=0;i<22;i++){const u=R(b.m-11+i);g.drawImage(c,i,0,1,72,s>0?qx+u:qx-u-1,qy+F(u/2)-79,1,72);}const pe=R(b.m);root.AuroraAgua.espirro(g,s>0?qx+pe:qx-pe-1,qy+F(pe/2)-7,12,t+b.m,{pal:'bosque',alto:6,n:8,aneis:0});for(let i=0;i<9;i++){const k=(t*.8+i*.23)%1;put(b.m-11+((i*7)%23),8+k*11,k<.5?2:1,1,k<.6?'#f2fffa':'#9adfe2');}glow(b.m,14,26,'#a8f0f4',.13+.02*Math.sin(t*3));}
   if(b.kind==='salto'){const W=36,V=77,c=root.AuroraAgua.queda('salto'+room.id,W,V+30,t,{pal:'bosque',beira:false,rasga:.7,pe:9});
    // O lençol não é uma tábua: nasce arredondado na pedra e as beiradas se desfiam enquanto caem.
    const passo=F(t*15);for(let i=0;i<W;i++){const u=R(b.m-W/2+i),x=s>0?qx+u:qx-u-1,y=qy+F(u/2)-V,m=Math.min(i,W-1-i),nasce=m<7?R((7-m)**2*.16):0;if(m>8){g.drawImage(c,i,0,1,V+30,x,y,1,V+30);continue;}
     for(let v=nasce;v<V+30;v+=5){const fio=h(F((v-passo*5)/15)+(i<W/2?0:50),7)*4.5,abre=v/(V+30)*3;if(m+abre<1.5+fio)continue;g.drawImage(c,i,v,1,5,x,y+v,1,5);}}
    const pe=R(b.m),y=qy+F(pe/2)+29;for(const [w,n]of[[20,16],[30,10]])root.AuroraAgua.espirro(g,s>0?qx+pe:qx-pe-1,y,w,t+n,{pal:'bosque',alto:10,n,aneis:n>12?2:0});glow(b.m,-20,34,'#a8e4f0',.16+.02*Math.sin(t*3));}
   if(b.kind==='lua'){const u=b.m+6;glow(u,56,70,'#dcecf4',.2+.02*Math.sin(t*.6));glow(u,56,34,'#f4fbf4',.26);for(let i=0;i<3;i++){const k=(t*.02+i*.37)%1,x=b.a+8+k*(b.b-b.a-20),v=40+i*13;for(let j=0;j<26;j++)if((j*7+i)%5<3)put(x+j-13,v+(j%7<3?1:0),1,1,'rgba(200,220,232,.28)');}}
   if(b.kind==='fumo'){glow(b.m+4,52,62,'#ff8a48',.2+.02*Math.sin(t*.5));for(let i=0;i<4;i++){const k=(t*.016+i*.27)%1,x=b.a+4+k*(b.b-b.a-30),v=34+i*11;for(let j=0;j<30;j++)if((j*5+i)%7<4)put(x+j-10,v+(j%9<4?1:0),1,1,'rgba(92,58,50,.42)');}}
   if(b.kind==='vila'){glow(b.m-10,60,50,'#c8e4c0',.17+.02*Math.sin(t*.5));glow(b.m-43,28,9,'#ffb85c',.3+.08*Math.sin(t*5));for(let i=0;i<7;i++){const k=Math.sin(t*1.3+i*1.9);if(k>.2)put(b.m-19+i*3+k*2,3+i*2.6,3,1,'#cce0b8');}
    for(let i=0;i<3;i++){const k=(t*.013+i*.34)%1,x=b.a+4+k*(b.b-b.a-34),v=30+i*13;for(let j=0;j<32;j++)if((j*5+i)%7<4)put(x+j-10,v+(j%9<4?1:0),1,1,'rgba(140,176,156,.3)');}}
   if(b.kind==='juncos')for(let i=0;i<3;i++){const on=Math.sin(t*(.7+i*.2)+i*2.1+seed);if(on>.2){const u=b.a+14+((i*31+seed)%Math.max(8,b.b-b.a-28)),v=20+i*13+Math.sin(t*.6+i)*4;glow(u,v,8,'#cfe87a',.28*on);put(u,v,1,1,'#f0ffc0');}}
   if(b.kind==='queimada'){const w=b.b-b.a;for(const [m,q]of[[.22,7],[.72,3]])glow(b.a+w*m,12+q,20,'#ff6a2c',.12+.07*Math.sin(t*1.4+m*20+seed));for(let i=0;i<3;i++){const k=(t*.17+i*.37+h(i,seed))%1;put(b.a+w*(.2+.5*h(i,3))+Math.sin(k*6+i)*4,10+k*62,1,1,k<.5?'#ffb050':'#b8401c');}}
   if(b.kind==='lanterns')for(let i=0;i<5;i++){const row=i%2,f=(i+1)/6,u=b.a+10+(b.b-b.a-20)*f,v=(row?63:78)-Math.sin(f*Math.PI)*(row?10:13)-9,sw=R(Math.sin(t*1.5+i*1.9+seed)*1.4),c=[['#ffd982','#f08c3c'],['#ffe6a8','#e86c50'],['#fff0b8','#eab04a']][i%3];put(u,v+7,1,3,'#8a5a30');put(u-3+sw,v,7,7,c[1]);put(u-2+sw,v+1,4,5,c[0]);put(u-3+sw,v+6,7,1,'#4a2c22');put(u-3+sw,v-1,7,1,'#4a2c22');put(u+sw,v-4,1,3,'#f0bf76');glow(u+sw,v+3,17,'#ffb45c',.2+.04*Math.sin(t*4+i));}
   if(b.kind==='eyes')for(let i=0;i<3;i++){const n=Math.sin(t*.7+i*2.3+seed),open=n>-.55&&(t*.9+i*1.7+seed)%4>.16;if(!open)continue;const u=b.m-13+i*10,v=[25,41,15][i],c=['#ffd76a','#8ff2d2','#ff9e7a'][(i+seed)%3];put(u,v,2,2,c);put(u+5,v,2,2,c);put(u,v+1,1,1,'#ffffff');put(u+5,v+1,1,1,'#ffffff');}
   if(b.kind==='house'){const f=.5+.5*Math.sin(t*5+seed)*Math.sin(t*2.3);glow(b.m+11,43,20,'#ffc06a',.2+.05*f);glow(b.m-9,57,16,'#ffc06a',.16+.04*f);for(let i=0;i<5;i++){const k=(t*.22+i*.2)%1;put(b.m+17+Math.sin(k*5+i)*3,86+k*22,k<.5?3:2,2,'rgba(205,220,214,'+(.5*(1-k)).toFixed(2)+')');}}
   if(b.kind==='mush'){glow(b.m+8,50,30,'#5cf0d0',.17+.05*Math.sin(t*1.7));glow(b.m-12,30,20,'#e88cd8',.13+.04*Math.sin(t*1.7+2));for(let i=0;i<7;i++){const k=(t*.16+i*.143)%1;put(b.m-20+((i*17)%44)+Math.sin(t+i)*3,20+k*50,1,1,i%2?'#a8ffe4':'#ffc8f0');}}
   if(b.kind==='crystal'){glow(b.m+4,38,38,'#9c84ff',.2+.06*Math.sin(t*1.3));for(let i=0;i<4;i++){const k=(t*.6+i*.7)%2.8;if(k<.36){const u=b.m-18+i*13,v=24+i*8;put(u,v,1,1,'#ffffff');put(u-2,v,5,1,'#ffffff');put(u,v-2,1,5,'#ffffff');}}}
   if(b.kind==='hives'){glow(b.m-9,50,26,'#ffc24e',.18);for(let i=0;i<5;i++){const a=t*(1.4+i*.2)+i*2;put(b.m+Math.cos(a)*(14+i*3),52+Math.sin(a*1.7)*11,2,1,i%2?'#ffe08a':'#3a2820');put(b.m+Math.cos(a)*(14+i*3),53+Math.sin(a*1.7)*11,1,1,'#fff');}}
   if(b.kind==='gate'){glow(b.m+4,46,34,'#dceeff',.17+.03*Math.sin(t));for(let i=0;i<5;i++){const a=t*.4+i*TAU/5;put(b.m+Math.cos(a)*25,41+Math.sin(a)*25,2,2,'#fff6cc');}}
   if(b.kind==='stag'){glow(b.m,47,14,css(p.bloom[0]),.22+.1*Math.sin(t*1.2));}
   if(b.kind==='roots')for(const [x,y]of[[-19,30],[4,47],[20,24]])glow(b.m+x,y,15,'#ffb850',.2+.07*Math.sin(t*1.6+x));
   if(b.kind==='bloom')for(let i=0;i<6;i++){const k=(t*.13+i*.167)%1;put(b.a+18+i*9+Math.sin(t*1.3+i*2)*4,60*(1-k),2,1,css(p.bloom[i%2]));}
   if(b.kind==='sky')for(let i=0;i<3;i++){const k=(t*.03+i*.33)%1,u=b.a+6+k*(b.b-b.a-14),v=72+Math.sin(t+i)*4,w=Math.sin(t*9+i)>0;put(u,v,1,1,'#2c4848');put(u-2,v+(w?1:-1),2,1,'#2c4848');put(u+1,v+(w?1:-1),2,1,'#2c4848');}
  }
 }
 const api={plan,bake,floor,cliff,live,colors,hushOf,kinds:Object.keys(BAYS),ROOMS};root.AuroraForestScenery=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

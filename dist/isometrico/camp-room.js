/* Acampamento (0.59): um planetinha solto no céu, com o chão curvo e só o que importa em cima: a fogueira, o caldeirão, a forja
 * e um lampião. Não tem paredes nem inimigos. Chega-se a ele por pontes de tábuas que saem do escuro.
 *  - VIDRO: desvio ao sul da Fonte das Raízes (Capítulo II), com uma flor debaixo de uma redoma.
 *  - MATA: o Acampamento das Lanternas (Capítulo III), a leste da Copa Alta, com uma arvorezinha e um baú.
 *  - NEVE: na saída das minas (Capítulo IV), com um boneco de neve.
 *  - NOITE: depois da Tecelã (Capítulo V), com uma janela sem casa e uma vela acesa no peitoril.
 * Ele também é o ponto de retorno (masmorra/refugio.js): por isso fica sempre depois da metade do caminho até o chefe.
 * As regras da forja e da cozinha (props com "station") estão em masmorra/acampamento.js, e o desenho, em camp-art.js. */
(function(root){
  'use strict';
  const FOGO=[255,166,84],VELA=[255,190,104],BRASA=[255,128,62],LUAR=[150,176,206];
  const C={x:200,y:200},RAIO=150,ALTO=30,PONTE=22,LIM={x0:26,y0:26,x1:352,y1:352};
  // Altura da curva: o meio do planeta é mais alto que a beira. Nas pontes o chão é plano.
  const altura=(x,y)=>{const d=((x-C.x)**2+(y-C.y)**2)/RAIO**2;return d>=1?0:ALTO*(1-d);};
  // Contorno de onde se pisa: o círculo e um corredor por ponte.
  function contorno(doors){
    const pts=[],n=96,abre=Math.asin(PONTE/RAIO);
    for(let i=0;i<n;i++){const a=-Math.PI/2+Math.PI*2*i/n,p=[C.x+Math.cos(a)*RAIO,C.y+Math.sin(a)*RAIO],perto=q=>Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)))<abre;
      if(doors.n&&perto(-Math.PI/2)){if(i===0)pts.push([C.x+PONTE,LIM.y0-20]);continue;}
      if(doors.w&&perto(Math.PI)){if(pts.oeste)continue;pts.oeste=true;pts.push([C.x-RAIO+2,C.y+PONTE],[LIM.x0-20,C.y+PONTE],[LIM.x0-20,C.y-PONTE],[C.x-RAIO+2,C.y-PONTE]);continue;}
      if(doors.n&&!pts.norte){pts.norte=true;pts.push([C.x+PONTE,C.y-RAIO+2]);}
      pts.push(p);}
    if(doors.n)pts.push([C.x-PONTE,C.y-RAIO+2],[C.x-PONTE,LIM.y0-20]);
    delete pts.oeste;delete pts.norte;return pts;
  }
  const peca=(kind,x,y,w,d,height,e={})=>[kind,x,y,{v:0,r:0,footprint:{w,d},height,...e}];
  const roda=(kind,x,y,r,height,e={})=>[kind,x,y,{v:0,r,height,...e}];
  const base={bounds:LIM,wallTop:62,doorAt:{n:C.x,w:C.y},roam:true,fixed:true,calm:true,spawns:[],subtitle:'Alguém deixou o fogo aceso'};
  // Nada fica na frente de nada: a forja à direita com a bigorna livre, a cozinha à esquerda e a tora virada para o fogo.
  const pecas=(cx,cy,lx,ly,sx,sy)=>[
    roda('hallFogueira',204,214,23,14,{healing:true}),peca('hallToraFogo',128,238,64,16,14),
    roda('hallCaldeirao',cx,cy,21,70,{station:'kitchen',reach:54}),roda('hallCesto',sx,sy,8,16),
    peca('hallForja',282,140,72,50,64,{station:'forge',reach:66}),roda('hallBigorna',262,200,13,30,{station:'forge',reach:46}),
    roda('hallLampiao',lx,ly,5,56),
  ];
  const luzes=(cx,cy,lx,ly)=>[{x:204,y:214,z:18,radius:150,color:FOGO},{x:cx+6,y:cy-4,z:10,radius:62,color:BRASA},{x:270,y:150,z:30,radius:84,color:BRASA},{x:lx-12,y:ly-2,z:40,radius:62,color:VELA},{x:190,y:180,z:40,radius:150,color:LUAR,soft:true}];
  const mata={...base,gx:7,gy:-1,title:'Acampamento das Lanternas',doors:[],ambient:'#8f93a4',theme:'campMata',ilha:'mata',
    props:[...pecas(212,328,86,252,262,322),roda('hallArvorinha',112,114,9,60),['chest',318,264,{lootTable:'forestChest'}]],lights:[...luzes(212,328,86,252),{x:136,y:124,z:40,radius:62,color:VELA}]};
  const vidro={...base,gx:4,gy:2,title:'Planeta dos Viajantes',doors:['n'],ambient:'#8f95a6',theme:'campVidro',ilha:'vidro',
    props:[...pecas(108,268,222,334,262,322),roda('hallRedoma',110,122,10,26),['chest',318,264,{lootTable:'campChest'}]],lights:[...luzes(108,268,222,334),{x:122,y:134,z:24,radius:70,color:[255,206,170]}]};
  // No alto das minas (Capítulo IV): neve fofa e um bonequinho com uma luva vermelha só.
  const neve={...base,gx:2,gy:-7,title:'Planeta da Luva Vermelha',doors:[],ambient:'#8a96b4',theme:'campNeve',ilha:'neve',
    props:[...pecas(212,328,86,252,262,322),roda('hallBonequinho',112,112,10,34),['chest',318,264,{lootTable:'campChest'}]],lights:[...luzes(212,328,86,252),{x:122,y:122,z:20,radius:66,color:[170,196,230]}]};
  // No fundo do Labirinto (Capítulo V): uma janela em pé no meio do nada, com a vela que alguém ainda acende.
  const noite={...base,gx:8,gy:0,title:'Planeta da Vela na Janela',subtitle:'Alguém ainda espera alguém',doors:['w','n'],ambient:'#8a8cb0',theme:'campNoite',ilha:'noite',
    props:[...pecas(212,328,86,262,262,322),roda('hallJanelinha',108,108,11,58),['chest',318,264,{lootTable:'campChest'}]],lights:[...luzes(212,328,86,262),{x:118,y:118,z:30,radius:88,color:[255,214,140]}]};
  const api={C,RAIO,ALTO,PONTE,LIM,altura,contorno,mata,vidro,neve,noite};
  root.AuroraCampRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

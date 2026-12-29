(function(root){
 'use strict';
 const row=(start,end,text,speaker='')=>({start,end,text,speaker});
 const TRACKS={
  prologue:[[],
   [row(1.4,6.5,'Aurora dormia. Amanhã tinha prova.')],
   [row(2.1,6.3,'Q-que luz é essa?!','Aurora')],
   [row(.9,3.9,'AAAAAH!','Aurora')],
   [row(1,3.3,'Kalandra.')],
   [row(1.4,3.1,'Ai…','Aurora'),row(3.2,6.5,'Onde… eu tô?','Aurora')]
  ],
  // *_video: mesmas falas no tempo dos filmes em anime (um item por plano do filme), dubladas em japonês.
  prologue_video:[
   [],
   [row(0.5,4.8,'Aurora dormia. Amanhã tinha prova.')],
   [],
   [],
   [],
   [],
   [row(0.4,3.1,'Q-que luz é essa?!','Aurora')],
   [row(0.3,3.6,'AAAAAH!','Aurora')],
   [row(3,5.5,'Kalandra.')],
   [row(0.8,2.2,'Ai…','Aurora')],
   [row(0.85,3.5,'Onde… eu tô?','Aurora')],
   []
  ],
  archive_video:[
   [row(0.7,4.3,'O Vigia do Selo enfim descansou.')],
   [],
   [],
   [],
   [row(0.4,5.8,'Os sinos do Arquivo voltaram a tocar. A maré recuou.')],
   [row(0,0.7,'Os sinos do Arquivo voltaram a tocar. A maré recuou.')],
   [row(0.85,3.6,'Esse… é o meu quarto?','Aurora')],
   [],
   [row(0.55,4.6,'Por um instante, a Terra pareceu perto demais.')],
   [row(0.4,4.85,'Cada selo guarda uma lembrança da sua travessia, Aurora.','Iara')],
   [row(0.25,3.05,'Mas alguém está apagando os outros…','Iara'),row(3.15,5.45,'…um por um.','Iara')],
   []
  ],
  glasshouse_video:[
   [row(0.7,5,'As raízes soltaram o Regente. As sementes voltaram a brilhar.')],
   [row(0,0.9,'As raízes soltaram o Regente. As sementes voltaram a brilhar.')],
   [],
   [row(1.3,4.95,'No vidro, a Terra apareceu outra vez.')],
   [row(0.7,4.45,'É a minha cidade… a minha escola!','Aurora')],
   [],
   [row(0.5,5.35,'Lembrar só prolonga a dor, pequena estrangeira.','Orven')],
   [],
   [row(0.2,3.58,'Aquele era Orven, o Regente Vazio.','Iara'),row(3.65,8.52,'Ele apaga lembranças para que ninguém sinta falta de nada.','Iara')],
   [row(0.3,5.05,'Se já sabe o seu nome… precisamos erguer os Estandartes.','Iara')],
   []
  ],
  forest_video:[
   [],
   [row(0.55,5.95,'O velho guardião não caiu. Ajoelhou-se.')],
   [],
   [row(0.3,5.55,'Pode descansar. Eu guardo a chuva por você.','Aurora')],
   [],
   [],
   [row(3.9,7.5,'E a floresta se lembrou da chuva.')],
   [row(1.2,4.8,'Lá em casa chovia assim…','Aurora')],
   [],
   [row(0.4,4.4,'Minha mãe me esperava no portão.','Aurora')],
   [row(0.8,3.98,'Por que não consigo ver o rosto dela?','Aurora')],
   [row(2,6.35,'Eu avisei que doeria. Então comecei por ela.','Orven')],
   [row(0.4,4.02,'O que ele tira, ele guarda.','Iara'),row(4.1,7.55,'E o que está guardado pode ser buscado.','Iara')],
   [],
   []
  ],
  // reserva ilustrada da Floresta (movimento reduzido ou filme indisponível)
  forest:[
   [row(.8,3.6,'O velho guardião não caiu. Ajoelhou-se.'),row(3.8,7.6,'Pode descansar. Eu guardo a chuva por você.','Aurora')],
   [row(.8,3.6,'E a floresta se lembrou da chuva.'),row(3.8,6.8,'Lá em casa chovia assim…','Aurora')],
   [row(.8,3.6,'Minha mãe me esperava no portão.','Aurora'),row(3.8,6.8,'Por que não consigo ver o rosto dela?','Aurora')],
   [row(.8,5.2,'Eu avisei que doeria. Então comecei por ela.','Orven')],
   [row(.7,3.9,'O que ele tira, ele guarda.','Iara'),row(4,7.6,'E o que está guardado pode ser buscado.','Iara')],[]
  ],
  archive:[
   [row(1,6.5,'O Vigia do Selo enfim descansou.')],
   [row(1,6.3,'Os sinos do Arquivo voltaram a tocar. A maré recuou.')],
   [row(1.5,6.8,'Esse… é o meu quarto?','Aurora')],
   [row(2.1,5.5,'Por um instante, a Terra pareceu perto demais.')],
   [row(.7,4.5,'Cada selo guarda uma lembrança da sua travessia, Aurora.','Iara'),row(4.5,8.9,'Mas alguém está apagando os outros… um por um.','Iara')],[]
  ],
  glasshouse:[
   [row(1,6.5,'As raízes soltaram o Regente. As sementes voltaram a brilhar.')],
   [row(.4,2.5,'No vidro, a Terra apareceu outra vez.'),row(2.5,6.5,'É a minha cidade… a minha escola!','Aurora')],
   [row(1.6,6.9,'Lembrar só prolonga a dor, pequena estrangeira.','Orven')],[],
   [row(.7,3.4,'Aquele era Orven, o Regente Vazio.','Iara'),row(3.4,7.2,'Ele apaga lembranças para que ninguém sinta falta de nada.','Iara'),row(7.2,10.9,'Se já sabe o seu nome… precisamos erguer os Estandartes.','Iara')],[]
  ]
 };
 function current(chapter,shot,time){return TRACKS[chapter]?.[shot]?.find(c=>time>=c.start&&time<c.end)||null;}
 function pulse(t,start,decay=2){const age=t-start;return age<0?0:Math.sin(age*11)*Math.exp(-age*decay);}
 const api={TRACKS,current,pulse};root.AuroraChapterTracks=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

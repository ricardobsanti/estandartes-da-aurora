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
  // mesmas falas, no tempo do filme animado (planos de 3 / 6 / 4,5 / 3,5 / 3,4 / 5,6 s)
  prologue_video:[[],
   [row(.8,3.6,'Aurora dormia. Amanhã tinha prova.')],
   [row(1.6,4.4,'Q-que luz é essa?!','Aurora')],
   [row(1.2,3.4,'AAAAAH!','Aurora')],
   [row(1,3.3,'Kalandra.')],
   [row(.6,2,'Ai…','Aurora'),row(2.1,5.5,'Onde… eu tô?','Aurora')]
  ],
  archive:[
   [row(1,6.5,'O Vigia do Selo enfim descansou.')],
   [row(1,6.3,'Os sinos do Arquivo voltaram a tocar. A maré recuou.')],
   [row(1.5,6.8,'Esse... é o meu quarto?','Aurora')],
   [row(2.1,5.5,'Por um instante, a Terra pareceu perto demais.')],
   [row(.7,4.5,'Cada selo guarda uma lembrança da sua travessia, Aurora.','Iara'),row(4.5,8.9,'Mas alguém está apagando os outros... um por um.','Iara')],[]
  ],
  glasshouse:[
   [row(1,6.5,'As raízes soltaram o Regente. As sementes voltaram a brilhar.')],
   [row(.4,2.5,'No vidro, a Terra apareceu outra vez.'),row(2.5,6.5,'É a minha cidade... a minha escola!','Aurora')],
   [row(1.6,6.9,'Lembrar só prolonga a dor, pequena estrangeira.','Orven')],[],
   [row(.7,3.4,'Aquele era Orven, o Regente Vazio.','Iara'),row(3.4,7.2,'Ele apaga lembranças para que ninguém sinta falta de nada.','Iara'),row(7.2,10.9,'Se já sabe o seu nome... precisamos erguer os Estandartes.','Iara')],[]
  ]
 };
 function current(chapter,shot,time){return TRACKS[chapter]?.[shot]?.find(c=>time>=c.start&&time<c.end)||null;}
 function pulse(t,start,decay=2){const age=t-start;return age<0?0:Math.sin(age*11)*Math.exp(-age*decay);}
 const api={TRACKS,current,pulse};root.AuroraChapterTracks=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

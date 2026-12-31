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
  // Os oito companheiros, depois do Capítulo I (filme.js)
  companheiros_video:[
   [row(1.5,6.7,'Naquela noite, o ovo trazido do Arquivo começou a brilhar.')],
   [row(.8,3.9,'Iara… ele está se mexendo!','Aurora')],[],
   [row(.7,5.2,'Não é um só. São oito vidas.','Iara')],
   [row(.45,5.6,'Fagulha e Fuligem. O Fogo devora o Vento.','Iara')],
   [row(.45,6.2,'Brisa e Rajada. O Vento desgasta a Terra.','Iara')],
   [row(.45,6.1,'Seixo e Musgo. A Terra bebe a Água.','Iara')],
   [row(.45,6.3,'Nívea e Espira. E a Água apaga o Fogo.','Iara')],
   [row(.6,5.3,'A sua arma toma a força de quem vai com você.','Iara'),row(5.5,9.7,'E isso pode mudar o rumo de uma batalha.','Iara')],
   [row(.6,5.4,'Quando o laço se enche, os dois viram um golpe só.','Iara')],
   [row(.7,5.1,'Mas só um pode ir em cada expedição.','Iara')],
   [row(.8,3.9,'E se eu escolher errado?','Aurora')],
   [row(.7,6,'Volte. Aqui, você sempre pode escolher de novo.','Iara')],[],
   [row(1.4,6.6,'Desde aquela noite, o Pátio nunca mais ficou em silêncio.')]
  ],
  // Abertura do Labirinto sem Luz (filme.js)
  labirinto_video:[
   [row(1.1,6.9,'E, naquela noite, a escuridão chegou até o Pátio.')],
   [row(.65,5.9,'Orven levou a noite para o Labirinto.','Iara')],
   [row(.7,6.2,'Lá, uma luz sozinha não sobrevive.','Iara')],
   [row(.65,7,'A Fagulha vem comigo. Só um pode ir… é a regra.','Aurora')],[],
   [row(.8,4.7,'Vocês… vêm todos?','Aurora')],
   [row(.7,3.9,'Eu disse que só um poderia ir.','Iara'),row(4,8.6,'Mas, desta vez, foram eles que escolheram.','Iara')],
   [row(1,5.5,'Então… vamos todos juntos.','Aurora')],[],
   [row(2.1,5.2,'Fiquem perto de mim.','Aurora')],
   [row(3.45,7.9,'Quem ousa trazer luz até aqui?','Orven')],[]
  ],
  // Montanha do Silêncio, no meio do capítulo (filme.js)
  final_video:[
   [],[row(2.95,7.1,'Ela esperou por você.','Aurora')],[row(1.85,6.1,'Clara… O nome dela é Clara.','Orven')],[],
   [],[row(0.95,4.0,'E, uma a uma, as luzes do mundo se lembraram de brilhar.')],[row(0,3.7,'E, uma a uma, as luzes do mundo se lembraram de brilhar.')],[],
   [],[row(3.95,6.3,'Você demorou.','Clara')],[row(0.95,6.2,'Eu me perdi. Mas a vela ficou acesa.','Orven')],[],
   [],[row(0.85,7.6,'Você me deixou descansar. Agora, eu guardo por gosto.','Vigia')],[row(0.95,5.9,'Onde você pisou, nasceu um jardim.','Regente')],[row(0.85,7.4,'Quando chover na sua casa, seremos nós.','Cerval')],
   [row(0.95,6.3,'Eu queria um mundo sem saudade. Perdoe-me.','Orven')],[row(0.95,6.2,'A saudade é o que fica quando a gente ama alguém.','Aurora')],[row(0.95,8.6,'Eu ensinei o caminho. Mas foi você que me mostrou aonde ele ia.','Iara')],[],
   [],[],[],[row(2.55,5.9,'Eu também não quero ir.','Aurora')],
   [],[row(1.45,7.2,'Eu prometo… que nunca vou esquecer vocês.','Aurora')],[],[],
   [],[],[row(0.9,5.76,'Caramba! Hoje é o dia da prova final! Preciso correr!','Aurora')],[],
   [row(1.05,3.6,'Aurora, o café!','Mãe')],[]
  ],
  queda_video:[
   [],[],[row(.65,3.3,'Por favor… não quebre.','Aurora')],[],[],[],[],
   [row(1.25,4.7,'Uma vela… aqui embaixo?','Aurora')]
  ],
  guardado_video:[
   [],[],
   [row(.8,4.5,'Foi você que deixou a luz acesa?','Aurora')],
   [row(.6,6.6,'Toda noite eu acendo. Já não lembro por quê.','Orven')],
   [row(.9,4.2,'A primeira, tirei por piedade.','Orven'),row(4.25,7.5,'Alguém morria de saudade… e sorriu.','Orven')],
   [row(1.1,4.35,'Depois, entreguei a lembrança da minha filha.','Orven'),row(4.4,8.2,'A dor se foi. O nome dela também.','Orven')],
   [row(.7,5.8,'Se ninguém se lembrar, ninguém mais vai sofrer assim.','Orven')],
   [row(.4,5.8,'Só restou isto. E não sei de quem é.','Orven')],
   [row(1.2,4.7,'Isso também é saudade.','Aurora')],
   [row(5.45,10.1,'Suba. Antes que eu esqueça que a deixei ir.','Orven')],
   [],
   [row(2.5,7.2,'No fundo da escuridão, a vela continuou acesa.')]
  ],
  mountain_video:[
   [],
   [row(1,5.2,'Ele prometeu voltar.','Guardiã')],
   [row(.9,6.2,'Ele ainda acende a vela. Só esqueceu o caminho.','Aurora')],
   [row(.8,3.2,'Então posso descansar.','Guardiã'),row(3.25,6,'Isto é seu.','Guardiã')],
   [],
   [row(3.6,7.2,'Bem-vinda de volta, Aurora.','Mãe')],
   [row(1.6,6.4,'Eu me lembro… mãe.','Aurora')],
   [],
   [row(1,5.4,'Por que… isto dói?','Orven')],
   [row(.9,4.8,'Não. Nunca mais.','Orven')],
   [row(1.2,8.2,'Naquela noite, uma a uma, as luzes do mundo começaram a se apagar.')],
   [row(.7,5.6,'Ele se lembrou. E teve medo.','Iara')],
   [row(.8,4.8,'Então eu levo a luz até ele.','Aurora')],
   []
  ],
  // reserva ilustrada da Montanha
  mountain:[
   [row(.8,3.4,'Ele prometeu voltar.','Guardiã'),row(3.6,7.6,'Ele ainda acende a vela. Só esqueceu o caminho.','Aurora'),row(7.8,10.4,'Então posso descansar.','Guardiã'),row(10.6,13,'Isto é seu.','Guardiã')],
   [row(.8,3.8,'Bem-vinda de volta, Aurora.','Mãe'),row(4.2,7.6,'Eu me lembro… mãe.','Aurora')],
   [row(.8,3.8,'Por que… isto dói?','Orven'),row(4.2,7.6,'Não. Nunca mais.','Orven')],
   [row(.8,7,'Naquela noite, uma a uma, as luzes do mundo começaram a se apagar.')],
   [row(.7,3.9,'Ele se lembrou. E teve medo.','Iara'),row(4.1,7.6,'Então eu levo a luz até ele.','Aurora')],[]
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

/* As minas da Montanha do Silêncio (Capítulo IV): dados e geometria. As regras estão em mine-rules.js e o desenho em mine-art.js.
 *
 *   Galeria dos Trilhos ── Câmara dos Ecos ── Lago do Gelo Negro ── Salão dos Reflexos
 *
 *   Lago do Gelo Negro ── o gelo cede no meio e a Aurora cai ──> O Fundo ── Sala do que Foi Guardado ── volta ao lago
 *
 * O Fundo fica longe das outras salas no mapa: só se chega lá caindo. Enigmas:
 *  - trilhos: vagonetes que só andam sobre trilhos, uma por parada; a chama só cruza a água dentro de uma delas (rail-rules.js);
 *  - ecos: a pedra do meio canta uma frase e os cristais precisam devolvê-la como a montanha devolve: do fim para o começo;
 *  - negro: na ida o gelo estala e se parte; na volta restam placas, que afundam depois de pisadas. A grade só sobe para quem passou por todas;
 *  - reflexos: do lado de lá da água a imagem da Aurora anda espelhada e tem as próprias pedras; as duas precisam chegar juntas aos selos;
 *  - fundo: a laje segura a grade enquanto houver peso. A Aurora pesa pouco; um Calado virado em pedra pela luz pesa bastante. */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LEMBRA=[112,96,190],GELO=[70,126,196];
  const pedra=(x,y,v)=>['hallEstalagmite',x,y,{v,r:[15,10,7][v],height:[62,40,22][v]}],cristal=(x,y,v)=>['hallCristal',x,y,{v,r:[14,10,7][v],height:[56,36,20][v]}];
  const lembranca=(x,y,v)=>['hallLembranca',x,y,{v,r:0,footprint:{w:44,d:36},height:[70,52,40][v]}],braseiro=(fogo,x,y,lit)=>['hallBraseiro',x,y,{fogo,lit,r:8,height:30}];
  const escora=(x,y)=>['hallEscora',x,y,{r:6,height:64}],luz=(x,y,r,c=LEMBRA,z=20)=>({x,y,z,radius:r,color:c,soft:true}),solto=(k,x,y,e={})=>[k,x,y,{r:0,blockers:[],height:0,...e}];
  const comum={roam:true,fixed:true,wallTop:126,theme:'mine',doors:[]};
  // Placas do lago: '#' é gelo que ainda boia. Só há dois caminhos que passam por todas (tests/mountain.test.cjs confere).
  const PLACAS={x:104,y:150,c:44,w:8,h:6,mapa:['.#######','.###.###','...#####','....####','.....##.','....###.']};
  const LAJE={x:474,y:214,r:21};
  // Trilhos: paradas, desvios e quanto cada caminho anda. A menor solução tem nove empurrões (tests/mines.test.cjs confere).
  const VIA={
    paradas:{W:[92,290],A:[92,186],C:[264,290],B:[446,392],D:[436,290],E:[610,290],X:[610,186]},
    ramos:[{de:'W',para:'C',chave:0,pos:0},{de:'A',para:'C',chave:0,pos:1,por:[[150,186],[196,290]]},{de:'C',para:'D',chave:1,pos:0},{de:'C',para:'B',chave:1,pos:1,por:[[338,290],[392,392]]},{de:'D',para:'E',chave:2,pos:0},{de:'D',para:'X',chave:2,pos:1,por:[[506,290],[552,186]]}],
    chaves:[[196,336],[338,246],[506,336]],pesos:['A','B'],agua:352};
  const SINOS=[[116,206],[170,330],[300,372],[430,330],[484,206]],FRASES=[[2,0,3],[4,1,3,0],[1,4,2,0,3,1]];
  // Reflexos: dois campos de 6×7 casas, um de cada lado do espelho (x = 310). '#' é pedra; '*', uma vela que desfaz a imagem.
  const ESP={x:64,y:116,c:38,w:6,h:7,eixo:310,ela:['......','#....#','......','......','......','....#.','..#.##'],outra:['###.*.','......','.#....','##*...','.....*','......','......'],pares:[[0,21],[3,30],[16,41]]};
  const casaE=(k,outra)=>[(outra?2*ESP.eixo-ESP.x-ESP.c*ESP.w:ESP.x)+ESP.c*(k%ESP.w+.5),ESP.y+ESP.c*(Math.floor(k/ESP.w)+.5)];
  const casasE=(m,c)=>m.join('').split('').flatMap((v,k)=>v===c?[k]:[]);
  const carro=(id,em,chama)=>['hallCarro',...VIA.paradas[em],{carro:id,em,leva:chama?'chama':'pedra',r:0,footprint:{w:38,d:28},height:28}];
  const ROOMS={
    trilhos:{...comum,gx:-1,gy:-3,title:'Galeria dos Trilhos',subtitle:'Cada carga no seu lugar',ambient:'#5c6890',
      bounds:{x0:40,y0:72,x1:680,y1:480},doorAt:{s:180,e:420},
      neve:{lugar:'trilhos',via:VIA,trilhas:[[[180,480],[190,420],[350,430],[560,420],[680,420]]]},
      props:[braseiro('oeste',92,396,true),braseiro('porta',606,352,false),['hallCortina',668,420,{tranca:'e',fogo:'porta',jorra:true,r:0,footprint:{w:16,d:60},height:50}],
        carro('luz','W',true),carro('um','E'),carro('dois','X'),...VIA.pesos.map(q=>solto('hallPeso',...VIA.paradas[q],{floor:true,em:q})),...VIA.chaves.map(([x,y],n)=>['hallAlavanca',x,y,{chave:n,r:7,height:24}]),
        ['pedestal',250,120,{record:'rails'}],['chest',500,120,{lootTable:'mountainChest'}],lembranca(300,440,2),
        pedra(66,120,1),pedra(170,110,0),pedra(400,112,1),pedra(650,120,0),pedra(66,460,1),pedra(440,462,2),pedra(560,460,1),pedra(650,480,2),cristal(330,100,1),cristal(560,108,2),cristal(66,250,2),escora(150,452),escora(250,196),escora(470,196),escora(600,452)],
      lights:[{x:158,y:452,z:52,radius:120,color:FOGO},{x:258,y:196,z:52,radius:130,color:FOGO},{x:478,y:196,z:52,radius:130,color:FOGO},{x:608,y:452,z:52,radius:110,color:FOGO},luz(300,440,90),luz(330,100,90,GELO)],
      spawns:[['apagavelas',500,430,{wake:150,group:'leste'}],['sincelo',300,220,{wake:150,group:'meio'}],['sincelo',560,240,{wake:140,group:'leste'}],['boneco',420,160,{wake:130,group:'norte'}]]},
    ecos:{...comum,gx:0,gy:-3,title:'Câmara dos Ecos',subtitle:'Ela responde do jeito dela',ambient:'#665f98',
      bounds:{x0:40,y0:72,x1:560,y1:460},doorAt:{w:270,n:300},
      neve:{lugar:'ecos',centro:[300,236],sinos:SINOS,frases:FRASES,trilhas:[[[40,270],[200,250]],[[300,140],[300,72]]]},
      props:[['hallGrade',300,84,{tranca:'n',r:0,footprint:{w:60,d:14},height:50}],['hallOuvido',300,236,{r:13,height:40}],...SINOS.map(([x,y],n)=>['hallSino',x,y,{n,r:11,height:48}]),
        ['pedestal',500,410,{record:'echoes'}],lembranca(90,420,1),pedra(76,104,0),pedra(180,110,1),pedra(420,108,1),pedra(530,120,0),pedra(66,340,2),pedra(530,300,1),pedra(230,440,2),pedra(380,440,1),cristal(130,110,1),cristal(536,360,2),cristal(70,190,2)],
      lights:[luz(300,236,170),luz(90,420,90),luz(130,110,90,GELO)],spawns:[]},
    negro:{...comum,gx:0,gy:-4,title:'Lago do Gelo Negro',subtitle:'Embaixo dele, alguém apaga e acende',calm:true,ambient:'#6e7ea6',
      bounds:{x0:40,y0:72,x1:560,y1:520},doorAt:{s:300,n:434},
      neve:{lugar:'negro',placas:PLACAS,trilhas:[[[300,520],[300,420]],[[434,72],[434,150]]]},
      props:[['hallGrade',434,84,{tranca:'n',r:0,footprint:{w:60,d:14},height:50}],['pedestal',150,462,{record:'black'}],lembranca(504,470,1),
        pedra(76,104,0),pedra(120,112,2),pedra(330,98,1),pedra(530,112,0),pedra(68,300,1),pedra(530,250,1),pedra(536,372,2),pedra(66,420,2),pedra(80,492,0),pedra(420,486,1),
        cristal(250,96,0),cristal(200,108,2),cristal(536,180,1),cristal(62,210,1),cristal(230,480,2),escora(240,502),escora(360,502)],
      lights:[luz(300,290,210,GELO,6),luz(504,470,100),luz(250,96,110,GELO),{x:368,y:502,z:52,radius:110,color:FOGO}],spawns:[]},
    reflexos:{...comum,gx:0,gy:-5,title:'Salão dos Reflexos',subtitle:'Do lado de lá, ela também procura',ambient:'#5a6c98',
      bounds:{x0:40,y0:72,x1:580,y1:480},doorAt:{s:310,e:432},
      neve:{lugar:'reflexos',espelho:ESP,trilhas:[[[310,480],[310,432],[580,432]],[[300,432],[60,430]]]},
      props:[['hallCortina',568,432,{tranca:'e',r:0,footprint:{w:16,d:60},height:50}],solto('hallReflexo',-400,-400),
        ...casasE(ESP.ela,'#').map((k,i)=>['hallEstalagmite',...casaE(k),{v:i%3===1?1:0,r:0,footprint:{w:36,d:36},height:50}]),...casasE(ESP.outra,'#').map((k,i)=>solto('hallCristal',...casaE(k,true),{v:i%2})),...casasE(ESP.outra,'*').map(k=>solto('hallVela',...casaE(k,true))),
        ['pedestal',84,456,{record:'mirror'}],lembranca(480,92,2),pedra(130,92,1),pedra(300,94,1),pedra(400,92,2),pedra(560,300,2),pedra(180,466,2),pedra(430,470,1),cristal(230,92,2),escora(250,466),escora(376,466)],
      lights:[luz(180,250,170,GELO),luz(440,250,190,LEMBRA,6),{x:258,y:466,z:52,radius:110,color:FOGO},{x:384,y:466,z:52,radius:110,color:FOGO},...casasE(ESP.outra,'*').map(k=>({x:casaE(k,true)[0],y:casaE(k,true)[1],z:14,radius:64,color:FOGO}))],spawns:[]},
    fundo:{...comum,gx:6,gy:-9,title:'O Fundo',subtitle:'Alguém deixou uma vela acesa',dark:true,breu:true,ambient:'#262c48',
      bounds:{x0:40,y0:72,x1:620,y1:460},doorAt:{n:520},
      neve:{lugar:'fundo',laje:LAJE,queda:[112,382],trilhas:[[[112,382],[240,330],[380,250],[520,72]]]},
      props:[braseiro('luz',190,322,true),braseiro('meio',338,190,false),braseiro('laje',442,254,false),solto('hallLaje',LAJE.x,LAJE.y,{floor:true}),['hallGrade',520,84,{tranca:'n',r:0,footprint:{w:60,d:14},height:50}],
        ['pedestal',92,300,{record:'bottom'}],['chest',566,410,{lootTable:'mountainChest'}],lembranca(90,190,2),lembranca(330,420,0),
        solto('hallNeveCaida',112,382,{floor:true}),['hallTreno',160,420,{r:0,footprint:{w:52,d:24},height:20}],
        pedra(76,104,0),pedra(180,120,1),pedra(260,104,0),pedra(420,100,1),pedra(590,130,0),pedra(590,300,1),pedra(240,236,1),pedra(400,340,0),pedra(500,330,2),pedra(66,440,1),pedra(230,440,2),pedra(480,440,1),pedra(300,300,2),
        cristal(140,96,1),cristal(596,220,0),cristal(420,430,2),cristal(70,250,2)],
      lights:[luz(90,190,96),luz(330,420,104),luz(596,220,86,GELO)],
      spawns:[['calado',430,150,{wake:230,group:'fundo'}],['calado',330,360,{wake:150,group:'meio'}],['calado',560,190,{wake:230,group:'fundo'}],['sincelo',530,380,{wake:150,group:'bau'}]]},
    guardado:{...comum,gx:6,gy:-10,title:'Sala do que Foi Guardado',subtitle:'Nada aqui foi jogado fora',dark:true,breu:true,ambient:'#2a2c4c',
      bounds:{x0:40,y0:72,x1:600,y1:480},doorAt:{s:320},
      neve:{lugar:'guardado',centro:[320,250],trilhas:[[[320,480],[320,250]]],
        ondas:[[['calado',180,170],['calado',470,180],['sincelo',320,190]],[['calado',140,260],['calado',500,260],['sincelo',240,150],['sincelo',410,150]]]},
      props:[braseiro('porta',256,420,true),braseiro('norte',320,122,false),lembranca(110,130,0),lembranca(210,104,1),lembranca(440,104,2),lembranca(540,140,0),lembranca(560,270,1),lembranca(84,280,2),lembranca(86,410,1),lembranca(556,400,0),
        pedra(150,108,2),pedra(376,98,2),pedra(494,108,1),pedra(66,200,1),pedra(576,204,2),pedra(66,350,1),pedra(420,450,1),pedra(180,460,2),cristal(270,100,1),cristal(576,340,1),cristal(120,462,1),cristal(500,460,0)],
      lights:[luz(110,130,104),luz(210,104,92),luz(440,104,92),luz(540,140,104),luz(560,270,92),luz(84,280,92),luz(86,410,92),luz(556,400,104)],spawns:[]},
  };
  ROOMS.ninho=(root.AuroraNestRoom||require('./nest-room.js')).SALA;
  const Poco=root.AuroraShaftRooms||require('./shaft-room.js');Object.assign(ROOMS,Poco.SALAS,{campo:(root.AuroraCampRoom||require('./camp-room.js')).neve});
  const LIGA=[['trilhos','ecos'],['ecos','negro'],['negro','reflexos'],['reflexos','ninho'],['ninho','poco'],['poco','veio'],['veio','campo'],['fundo','guardado']];
  const rec=(id,title,place,text)=>({id:'mountain-'+id,title,place,text});
  const records={
    nest:(root.AuroraNestRoom||require('./nest-room.js')).record,
    ...Poco.records,
    rails:rec('rails','Giz num vagonete tombado','Galeria dos Trilhos','Três viagens de pedra para uma de luz. O capataz diz que é o contrário que se paga. Aqui embaixo, ninguém concorda com o capataz.'),
    echoes:rec('echoes','Partitura riscada na rocha','Câmara dos Ecos','Cantei para ela a canção de ninar inteira. Voltou primeiro a última palavra. Fiquei ouvindo até chegar ao começo, e no começo era a voz da minha mãe.'),
    mirror:rec('mirror','Atrás de um retrato sem rosto','Salão dos Reflexos','Quando a menina se foi, ele ainda vinha pentear o cabelo diante desta água. Dizia que era ela quem o penteava.'),
    black:rec('black','Gravado no batente','Lago do Gelo Negro','Não corra. Não por causa do gelo: por causa deles. Eles acordam achando que alguém veio buscá-los.'),
    bottom:rec('bottom','Riscos na parede, em letras de adulto','O Fundo','Trouxe outra vela. Se alguém cair, que não caia no escuro. Não sei mais por que isso importa tanto para mim.'),
  };
  for(const [a,b]of LIGA){const p=ROOMS[a],q=ROOMS[b],d=q.gx>p.gx?'e':q.gx<p.gx?'w':q.gy>p.gy?'s':'n';p.doors=[...p.doors,d];q.doors=[...q.doors,{e:'w',w:'e',n:'s',s:'n'}[d]];}
  ROOMS.trilhos.doors.push('s');ROOMS.campo.doors.push('n');

  /* ---------- Geometria ---------- */
  const naPlaca=(x,y)=>{const i=Math.floor((x-PLACAS.x)/PLACAS.c),j=Math.floor((y-PLACAS.y)/PLACAS.c);return i>=0&&j>=0&&i<PLACAS.w&&j<PLACAS.h?j*PLACAS.w+i:-1;};
  const noLago=(N,x,y)=>!!N.placas&&naPlaca(x,y)>=0,centro=k=>[PLACAS.x+PLACAS.c*(k%PLACAS.w+.5),PLACAS.y+PLACAS.c*(Math.floor(k/PLACAS.w)+.5)];
  const existe=k=>PLACAS.mapa[Math.floor(k/PLACAS.w)][k%PLACAS.w]==='#';
  // Depois da queda, só as placas que ainda boiam dão pé.
  const firme=(room,x,y)=>{const G=room.neve.gelo;if(!G)return true;const k=naPlaca(x,y);return k<0||!!G[k]&&G[k].t<.62;};
  const lado=(x,y)=>x>=2*ESP.eixo-ESP.x-ESP.c*ESP.w-6&&x<=2*ESP.eixo-ESP.x+6&&y>=ESP.y-6&&y<=ESP.y+ESP.c*ESP.h+6;
  const vazio=(room,x,y,r)=>{if(room.neve.espelho)return lado(x,y);if(!room.neve.gelo)return false;const m=Math.min(3,r*.5);return![[m,m],[m,-m],[-m,m],[-m,-m]].every(([a,b])=>firme(room,x+a,y+b));};
  const gelo=(room,x,y)=>noLago(room.neve,x,y)&&!room.neve.gelo;
  const surface=(x,y,room)=>noLago(room.neve,x,y)?'ice':'stone';
  const api={ROOMS,LIGA,records,PLACAS,LAJE,VIA,ESP,casaE,SINOS,FRASES,naPlaca,centro,existe,noLago,vazio,gelo,surface};
  root.AuroraMineRooms=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

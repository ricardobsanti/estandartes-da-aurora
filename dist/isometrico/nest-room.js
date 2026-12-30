/* Ninho da Aranha-Cristal (Capítulo IV): a sala grande das minas. Um abismo corta a sala; a laje que serviria de ponte está suspensa
 * por oito fios de vidro, esticados entre dezesseis estacas. Cada fio passa por cima de uns e por baixo de outros: só o que não tem
 * nenhum por cima se deixa cortar. Do outro lado dorme a Aranha-Cristal, luta por turnos (turn-battle.js).
 * Aqui ficam os dados e a geometria; as regras estão em nest-rules.js e o desenho em nest-art.js. */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LEMBRA=[112,96,190],GELO=[70,126,196];
  // Estacas numa roda e fios [estaca, estaca], do que está por cima ao que está embaixo: a ordem de corte é uma só (tests/nest.test.cjs confere).
  const RODA={x:300,y:336,r:196,n:16},ESTACAS=Array.from({length:RODA.n},(_,i)=>{const a=(i+.5)/RODA.n*Math.PI*2;return[Math.round(RODA.x+Math.cos(a)*RODA.r),Math.round(RODA.y+Math.sin(a)*RODA.r)];});
  const FIOS=[[8,0],[12,6],[1,7],[4,14],[3,10],[15,9],[2,11],[13,5]],ALTO=50;
  const ABISMO=[566,72,650,600],PONTE=[566,300,650,372],NINHO={x:852,y:336,r:134};
  const cruza=(i,j)=>{const [a,b]=FIOS[i].map(n=>ESTACAS[n]),[c,d]=FIOS[j].map(n=>ESTACAS[n]),D=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(!D)return null;
    const u=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/D,v=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/D;return u>0&&u<1&&v>0&&v<1?[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]:null;};
  const tampado=(vivos,i)=>vivos.some(j=>j<i&&cruza(i,j)); // há um fio inteiro passando por cima dele?
  const pedra=(x,y,v)=>['hallEstalagmite',x,y,{v,r:[15,10,7][v],height:[62,40,22][v]}],cristal=(x,y,v)=>['hallCristal',x,y,{v,r:[14,10,7][v],height:[56,36,20][v]}];
  const lembranca=(x,y,v)=>['hallLembranca',x,y,{v,r:0,footprint:{w:44,d:36},height:[70,52,40][v]}],escora=(x,y)=>['hallEscora',x,y,{r:6,height:64}];
  const vazio=([x0,y0,x1,y1],e={})=>['hallAbismo',(x0+x1)/2,(y0+y1)/2,{r:0,blockers:null,footprint:{w:x1-x0,d:y1-y0},height:0,low:true,...e}];
  const luz=(x,y,r,c=LEMBRA,z=20)=>({x,y,z,radius:r,color:c,soft:true});
  const SALA={gx:1,gy:-5,title:'Ninho da Aranha-Cristal',subtitle:'Ela guarda o que cai dos bolsos',roam:true,fixed:true,wallTop:126,theme:'mine',doors:[],ambient:'#5c5c92',
    bounds:{x0:40,y0:72,x1:1040,y1:600},doorAt:{w:336,n:900},
    neve:{lugar:'ninho',ninho:true,trilhas:[[[40,336],[300,336],[608,336],[852,336]],[[852,336],[900,72]]]},
    props:[...ESTACAS.map(([x,y],n)=>['hallAgulhaOsso',x,y,{n,r:5,height:46}]),
      vazio([ABISMO[0],ABISMO[1],ABISMO[2],PONTE[1]]),vazio(PONTE,{vao:true}),vazio([ABISMO[0],PONTE[3],ABISMO[2],ABISMO[3]]),
      ['pedestal',530,560,{record:'nest'}],['chest',1000,556,{lootTable:'mountainChest'}],lembranca(76,110,1),lembranca(1004,140,0),lembranca(714,556,2),
      pedra(180,100,1),pedra(420,100,0),pedra(528,110,2),pedra(66,220,2),pedra(66,480,1),pedra(86,574,0),pedra(300,574,2),pedra(700,110,0),pedra(780,100,2),pedra(1016,250,1),pedra(1016,440,0),pedra(860,580,1),pedra(690,520,2),
      cristal(300,96,1),cristal(690,206,1),cristal(980,96,2),cristal(1014,350,2),cristal(780,574,0),cristal(200,572,1),escora(528,250),escora(528,424),escora(694,236)],
    miniboss:{focus:[NINHO.x,NINHO.y],trigger:116,hero:[-104,14],pet:[-58,46],boss:[88,4],camera:[-22,0],gate:'n',warn:'A Aranha-Cristal guarda a passagem',
      adds:[{type:'fiandeira',slot:[-8,-38],from:[720,160],first:2},{type:'fiandeira',slot:[22,52],from:[740,530],first:3}]},
    lights:[luz(NINHO.x,NINHO.y,230,LEMBRA,8),luz(RODA.x,RODA.y,230,GELO,10),luz(608,336,130,[110,140,200],6),luz(76,110,96),luz(1004,140,104),luz(714,556,92),luz(690,206,90,GELO),luz(780,574,100,GELO),...[[536,250],[536,424],[702,236]].map(([x,y])=>({x,y,z:52,radius:112,color:FOGO}))],
    spawns:[['fiandeira',430,250,{wake:170,group:'teia'}],['fiandeira',410,440,{wake:170,group:'teia'}],['sincelo',300,336,{wake:120,group:'teia'}],['aranha',866,328]]};
  const record={id:'mountain-nest',title:'Bilhete preso num fio',place:'Ninho da Aranha-Cristal',text:'Ela não come gente. Come o que a gente esquece no bolso: dedal, tesoura, carretel. Depois ensina tudo a andar. Levou o meu lampião ainda aceso, e eu juro que ela agradeceu.'};
  const dentro=([x0,y0,x1,y1],x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  const api={SALA,RODA,ESTACAS,FIOS,ALTO,ABISMO,PONTE,NINHO,cruza,tampado,record,dentro};
  root.AuroraNestRoom=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

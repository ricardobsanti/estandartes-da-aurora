/* As duas últimas salas das minas (Capítulo IV): dados e geometria. Regras em shaft-rules.js, desenho em shaft-art.js.
 *  - Poço do Elevador: a plataforma sobe enquanto houver fogo num dos quatro braseiros dela. Tetos de gelo fecham o poço; cada um tem um furo,
 *    e o choque apaga o fogo e fere quem estiver fora do furo. A sombra do teto cai na plataforma antes dele;
 *  - Veio Adormecido: a montanha dorme e, de tempos em tempos, escuta. Quem se mexe nessa hora a acorda; quem fica quieto junto de um nó o acende. */
(function(root){
  'use strict';
  const FOGO=[150,92,44],LEMBRA=[112,96,190],GELO=[70,126,196],TAU=Math.PI*2;
  const pedra=(x,y,v)=>['hallEstalagmite',x,y,{v,r:[15,10,7][v],height:[62,40,22][v]}],cristal=(x,y,v)=>['hallCristal',x,y,{v,r:[14,10,7][v],height:[56,36,20][v]}];
  const lembranca=(x,y,v,e={})=>['hallLembranca',x,y,{v,r:0,footprint:{w:44,d:36},height:[70,52,40][v],...e}],braseiro=(fogo,x,y,lit,e={})=>['hallBraseiro',x,y,{fogo,lit,r:8,height:30,...e}];
  const luz=(x,y,r,c=LEMBRA,z=20)=>({x,y,z,radius:r,color:c,soft:true}),comum={roam:true,fixed:true,wallTop:126,theme:'mine',doors:[]};

  /* ---------- Poço ---------- */
  const DISCO={x:300,y:316,r:196},LONGE=108,ANG={l:0,s:Math.PI/2,o:Math.PI,n:-Math.PI/2};
  const FOGOS=Object.fromEntries(Object.entries(ANG).map(([k,a])=>[k,[Math.round(DISCO.x+Math.cos(a)*LONGE),Math.round(DISCO.y+Math.sin(a)*LONGE)]]));
  // Cada teto: furos [ângulo no choque, voltas que ele ainda dá antes disso, distância do centro, raio]. O 'pulo' troca de lugar no fim da descida.
  const TETOS=[
    [{a:ANG.n}],
    [{a:ANG.o},{a:Math.PI/4,d:118,r:34}],
    [{a:ANG.s,voltas:1.25}],
    [{a:ANG.l,voltas:-1},{a:-Math.PI*.75,voltas:1,d:118,r:34}],
    [{a:ANG.o,antes:ANG.n,pulo:.34}]];
  const TOPO=TETOS.length+1,NIVEL=180,FURO=40;
  // Onde estão os furos do teto k (a contar de 1) quando faltam `falta` níveis para ele.
  function furos(k,falta){return TETOS[k-1].map(f=>{const d=f.d??LONGE,q=Math.max(0,Math.min(1,falta));let a=f.a+(f.voltas||0)*TAU*q;
    if(f.pulo){let u=q>f.pulo?1:q/f.pulo;u=u*u*(3-2*u);let v=f.antes-f.a;v-=Math.round(v/TAU)*TAU;a=f.a+v*u;}
    return[DISCO.x+Math.cos(a)*d,DISCO.y+Math.sin(a)*d,f.r??FURO];});}
  const sob=(k,falta,x,y)=>furos(k,falta).some(([a,b,r])=>Math.hypot(x-a,y-b)<r-3);
  const BAIXO=[176,506,424,640],ALTO=[176,0,424,126],naLaje=([x0,y0,x1,y1],x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  const noDisco=(x,y,m=0)=>Math.hypot(x-DISCO.x,y-DISCO.y)<DISCO.r-m;
  const ondas=[['apagavelas'],['calado'],['apagavelas','sincelo'],['calado','apagavelas'],['apagavelas','apagavelas'],[]];
  const poco={...comum,gx:1,gy:-6,title:'Poço do Elevador',subtitle:'Ele só sobe para quem traz luz',ambient:'#525a84',
    bounds:{x0:40,y0:72,x1:560,y1:560},doorAt:{s:300,n:300},
    neve:{lugar:'poco',poco:true,trilhas:[]},
    props:[['hallMargem',-400,-400,{r:0,blockers:[],height:0,movel:'baixo'}],['hallMargem',-400,-420,{tranca:'n',r:0,blockers:[],height:0}],
      ['hallCabo',DISCO.x,DISCO.y,{r:15,height:70}],...Object.entries(FOGOS).map(([k,[x,y]])=>braseiro(k,x,y,false,{lift:true})),
      braseiro('casa',392,534,true,{anda:'baixo'}),['pedestal',206,534,{record:'shaft',anda:'baixo'}],['chest',392,98,{lootTable:'mountainChest',anda:'alto'}],lembranca(212,96,1,{anda:'alto'})],
    lights:[luz(300,316,250,GELO,8),{x:392,y:534,z:30,radius:90,color:FOGO,soft:true}],spawns:[]};

  /* ---------- Veio ---------- */
  const NOS=[[214,214],[452,404],[640,232]],VEIO=[[140,520],[128,400],[214,214],[330,250],[388,350],[452,404],[560,380],[590,290],[640,232],[700,250],[760,300]];
  const RAMOS=[[[214,214],[110,120]],[[330,250],[360,120]],[[388,350],[300,460]],[[590,290],[690,380]],[[560,380],[600,480]]];
  const veio={...comum,gx:1,gy:-7,title:'Veio Adormecido',subtitle:'Dorme leve',calm:true,ambient:'#545c8c',
    bounds:{x0:40,y0:72,x1:760,y1:520},doorAt:{s:140,e:300},
    neve:{lugar:'veio',veio:VEIO,ramos:RAMOS,nos:NOS,ninhos:[[96,300],[330,112],[540,470],[724,150]],trilhas:[]},
    props:[['hallCortina',748,300,{tranca:'e',r:0,footprint:{w:16,d:60},height:50}],...NOS.map(([x,y],n)=>['hallNo',x,y,{n,r:12,height:50}]),
      ['pedestal',716,452,{record:'vein'}],['chest',84,112,{lootTable:'mountainChest'}],
      lembranca(80,300,0),lembranca(330,92,1),lembranca(540,500,2),lembranca(740,150,1),
      pedra(190,100,1),pedra(250,130,2),pedra(480,100,0),pedra(560,110,2),pedra(66,196,2),pedra(66,430,1),pedra(220,480,0),pedra(290,330,1),pedra(330,370,2),pedra(520,300,0),pedra(500,240,2),pedra(420,480,1),pedra(640,470,1),pedra(728,216,2),pedra(220,340,2),
      cristal(420,150,1),cristal(250,440,2),cristal(700,96,2),cristal(66,490,2),cristal(736,390,1)],
    lights:[...NOS.map(([x,y])=>luz(x,y,120,GELO)),luz(80,300,90),luz(330,92,90),luz(540,500,84),luz(740,150,90)],spawns:[]};
  const rec=(id,title,place,text)=>({id:'mountain-'+id,title,place,text});
  const records={shaft:rec('shaft','Aviso do capataz, corrigido à mão','Poço do Elevador','Onde se lia “Proibido subir sem lampião”, alguém riscou e escreveu: “Ele tem medo do escuro. Eu também. Subimos juntos.”'),
    vein:rec('vein','Caderno de um medidor de rocha','Veio Adormecido','Medi três vezes. O intervalo muda, mas é uma respiração. Parei de bater na pedra. Agora trabalho quando ela sonha e espero quando ela escuta.')};
  const api={SALAS:{poco,veio},records,DISCO,LONGE,FOGOS,TETOS,TOPO,NIVEL,FURO,furos,sob,BAIXO,ALTO,naLaje,noDisco,ondas,NOS,VEIO,RAMOS};
  root.AuroraShaftRooms=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

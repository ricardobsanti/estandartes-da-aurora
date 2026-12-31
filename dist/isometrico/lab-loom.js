/* Casa dos Teares (Capítulo V): a sala da Tecelã do Esquecimento. A luta e os fios ficam em turn-battle.js (b.fios); aqui, só o lugar. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js');
  const FOCO=[410,340],TEARES=[[176,170,0],[420,128,1],[700,196,2]];
  const novelo=(x,y,v)=>['hallLabNovelos',x,y,{v,r:13,height:22}],manequim=(x,y,v)=>['hallLabManequim',x,y,{v,r:9,height:58}],carretel=(x,y,v)=>['hallLabCarreteis',x,y,{v,r:15,height:34}],lanterna=(x,y)=>['hallLabLanterna',x,y,{r:6,height:56}];
  S.SALAS.tear={roam:true,fixed:true,wallTop:126,theme:'lab',gx:7,gy:0,doors:['w','e'],title:'Casa dos Teares',subtitle:'Cada fio daqui já foi o nome de alguém',
    ambient:'#8288a8',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:640},doorAt:{w:352,e:352},lab:{lugar:'tear'},
    props:[...TEARES.map(([x,y,v])=>['hallLabTear',x,y,{v,r:0,footprint:{w:84,d:30},height:92}]),carretel(82,470,0),carretel(120,512,1),carretel(722,560,1),carretel(560,108,0),
      manequim(300,110,0),manequim(90,256,1),manequim(640,596,2),manequim(236,596,0),novelo(152,592,0),novelo(690,498,1),novelo(556,604,2),novelo(296,212,1),
      lanterna(250,300),lanterna(330,540),lanterna(604,300),lanterna(560,500),['pedestal',84,150,{record:'lab-tear'}],['chest',752,300]],
    miniboss:{focus:FOCO,trigger:118,hero:[-104,20],pet:[-58,52],boss:[88,0],camera:[-14,0],gate:'e',warn:'A Tecelã guarda a passagem',
      adds:[{type:'fiandeira',slot:[34,-46],from:[480,150],first:2},{type:'fiandeira',slot:[48,52],from:[560,520],first:3}]},
    lights:[],spawns:[['tecela',476,274]]};
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-tear':{id:'lab-tear',title:'Nota de serviço',place:'Casa dos Teares',
    text:'Desmanchar um nome. Um só, de cinco letras. (O papel foi cortado bem ali, com tesoura.) O freguês pediu para não doer. Avisei que nome puxa nome: tirando esse, o resto da malha corre inteira. Ele disse que era isso mesmo que queria.'}});
  L.REGRAS.tear={luzes(w,out){out.push({x:FOCO[0],y:FOCO[1],z:4,radius:170,color:[126,132,186],soft:true});for(const [x,y]of TEARES)out.push({x,y:y+16,z:40,radius:84,color:[150,136,196],soft:true});}};
  S.SALAS.campo=(root.AuroraCampRoom||require('./camp-room.js')).noite; // o planetinha vem logo depois dela: dois terços do caminho
  const api={FOCO,TEARES};root.AuroraLabLoom=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

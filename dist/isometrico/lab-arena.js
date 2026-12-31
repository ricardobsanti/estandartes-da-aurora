/* Arenas do Labirinto sem Luz: dados e regras das salas de chefe.
 *  - Largo dos Lampiões (Acendedor sem Chama): quatro lampiões em volta do campo. Cada golpe dele apaga um; os golpes da Aurora
 *    só acham corpo onde há luz. turn-battle.js guarda o estado durante a luta (b.postes). */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),{COR,clamp}=L.kit;
  const luz=(x,y,r,c,z=20)=>({x,y,z,radius:r,color:c,soft:true}),grade=(x,y)=>['hallGradeLab',x,y,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}];
  const FOCO=[410,340],POSTES=[[265,300],[332,220],[386,538],[600,312]];
  const poste=(x,y,v)=>['hallLabPosteMorto',x,y,{v,r:7,height:70}],toco=(x,y,v)=>['hallLabTocos',x,y,{v,r:0,blockers:[],height:0}];
  const largo={roam:true,fixed:true,wallTop:126,theme:'lab',gx:3,gy:0,doors:['w','e'],title:'Largo dos Lampiões',subtitle:'Alguém ainda vem conferir se está tudo apagado',
    ambient:'#8a7a72',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:640},doorAt:{w:352,e:352},lab:{lugar:'largo'},
    props:[...POSTES.map(([x,y],i)=>['hallLabPoste',x,y,{i,r:8,height:86}]),
      poste(132,150,0),poste(700,170,1),poste(188,590,1),poste(716,560,0),
      ['hallLabCarrinho',620,520,{r:26,height:44}],['hallLabBanco',160,452,{r:0,footprint:{w:24,d:66},height:26}],['hallLabBanco',612,112,{v:1,r:0,footprint:{w:66,d:24},height:26}],
      ['hallLabEscada',438,104,{r:0,footprint:{w:34,d:16},height:84}],['hallLabCaixas',90,96,{r:18,height:40}],['hallLabCaixas',760,612,{v:1,r:18,height:40}],['hallLabCaixas',296,96,{v:1,r:18,height:40}],
      toco(232,424,0),toco(486,466,1),toco(560,208,2),toco(330,392,1),toco(664,402,0),toco(200,232,2),toco(486,590,0),
      ['pedestal',84,250,{record:'lab-largo'}],['chest',752,246]],
    miniboss:{focus:FOCO,trigger:118,hero:[-104,20],pet:[-58,52],boss:[88,0],camera:[-14,0],gate:'e',warn:'O Acendedor guarda a passagem',postes:POSTES,
      adds:[{type:'mariposaoca',slot:[30,-42],from:[470,150],first:2},{type:'mariposaoca',slot:[44,50],from:[560,500],first:3}]},
    lights:[],spawns:[['acendedor',476,274]]};
  const REGISTROS={
    'lab-largo':{id:'lab-largo',title:'Ordem de serviço',place:'Largo dos Lampiões',
      text:'Rua da Ponte, número quatro: não apagar a da janela. A menina só dorme se a vela estiver acesa; é o sinal de que o pai já vem. (Embaixo, com outra tinta: apagar todas. Assinado, O.)'}};
  Object.assign(S.SALAS,{largo});
  S.REGISTROS=Object.assign(S.REGISTROS||{},REGISTROS);

  // Lampiões: durante a luta quem manda é a batalha; antes dela estão acesos e, depois, ficam acesos de vez.
  const postes=w=>w.battle?.postes||POSTES.map(([x,y])=>({x,y,on:true,at:-9}));
  L.REGRAS.largo={
    luzes(w,out){
      const c=w.battle?.fx.find(f=>f.id==='acende_passo'),X=c?.T,baixa=c?1-.8*clamp((c.t-X.apaga)/.25)*(1-clamp((c.t-X.surge)/.25)):1; // no Passo no Escuro, até os lampiões se encolhem
      for(const p of postes(w)){const k=clamp((w.time-p.at)/.5),f=(p.on?.35+.65*k:1-k)*baixa;if(f>.02)out.push({x:p.x,y:p.y,z:66,radius:158*f,color:COR.fire,fire:true});}
    },
  };
  const api={POSTES,FOCO,postes,REGISTROS};
  root.AuroraLabArena=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

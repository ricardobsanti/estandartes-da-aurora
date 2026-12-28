/* Galeria das Vinhas (0.54): a segunda sala grande do Capítulo II, a adega que os jardineiros largaram no meio da colheita.
 *
 *   parreiral (entrada oeste) → prensa e lagar → pátio do tampo → escada (saída sul); a adega dos tonéis fica a sudoeste
 *
 * Um rastro de brilho corre da porta até o pátio: é do Caracol-Vitral, mini-chefe da luta por turnos (turn-battle.js),
 * que comeu o vitral da parede e hoje o carrega na casca. Só ele abre a saída.
 * Aqui ficam só os dados; o desenho está em cellar-art.js. */
(function(root){
  'use strict';
  const AMBER=[255,184,104],ROSE=[226,104,116],LILAC=[164,118,206],MOON=[186,160,204],LAMP=[255,196,120];
  // Lagar (x0, y0, x1, y1), pátio de madeira, centro da luz do vitral e o caminho do rastro.
  const VAT=[736,122,900,196],LID={x:700,y:430,r:152},WINDOW={x:716,y:414,r:112};
  const TRAIL=[[44,250],[110,256],[196,244],[286,252],[372,240],[452,262],[506,318],[548,372],[610,392],[668,372],[720,384],[772,380]];
  const BEDS=[[100,122,466,206],[100,296,466,380]]; // canteiros de terra das parreiras
  const vine=(x,y,v=0,sway=0)=>['hallVine',x,y,{v,sway,r:0,footprint:{w:112,d:12},low:true,height:40}];
  const tun=(x,y,v)=>['hallTun',x,y,{v,r:0,footprint:v?{w:74,d:80}:{w:80,d:74},height:78}];
  const cask=(x,y,v=0)=>['hallCask',x,y,{v,r:11,height:38}];
  const demi=(x,y,v=0)=>['hallDemi',x,y,{v,r:10,height:54}];
  const husk=(x,y,v=0)=>['hallHusk',x,y,{v,r:9,height:20}];
  const leaf=(x,y,v)=>['hallVineLeaf',x,y,{v,r:0,blockers:[],height:0}];
  const CELLAR={
    gx:5,gy:0,title:'Galeria das Vinhas',subtitle:'Siga o brilho no chão',doors:['w','s'],
    bounds:{x0:40,y0:72,x1:960,y1:660},wallTop:126,doorAt:{w:250,s:896},roam:true,fixed:true,
    ambient:'#94808c',theme:'cellar',
    props:[
      // parreiral: quatro fileiras, com falhas onde ele passou comendo
      vine(164,142,0,0),vine(284,142,1,3),vine(224,186,1,5),vine(404,186,0,2),
      vine(164,316,1,1),vine(404,316,0,6),vine(284,360,0,4),vine(164,362,1,7),
      ['hallBasket',372,150,{r:10,height:24}],['hallBasket',288,310,{r:10,height:24}],['brazier',70,176],['brazier',486,112],
      // prensa, lagar e a mesa de prova
      ['hallPress',640,190,{r:0,footprint:{w:78,d:78},height:120}],['hallPond',(VAT[0]+VAT[2])/2,(VAT[1]+VAT[3])/2,{r:0,blockers:null,footprint:{w:VAT[2]-VAT[0],d:VAT[3]-VAT[1]},low:true,height:0}],
      ['hallTasting',560,108,{r:0,footprint:{w:112,d:44},height:44}],demi(700,104,0),demi(928,112,1),['pedestal',560,262,{record:'cellar'}],['hallBasket',716,234,{r:10,height:24}],
      // adega: tonéis contra a parede, barris soltos e o baú atrás da pilha
      tun(84,452,1),tun(84,546,1),['hallCaskPile',246,486,{r:0,footprint:{w:76,d:44},height:66}],cask(330,452,0),cask(352,474,1),
      ['chest',172,606,{lootTable:'cellarChest'}],demi(140,632,2),demi(262,560,0),cask(296,632,1),demi(76,626,0),['brazier',408,604],['hallBasket',400,452,{r:10,height:24}],
      // pátio: as cascas vazias dos menores e as luzes que sobraram
      husk(548,528,0),husk(884,322,1),husk(560,630,1),husk(934,452,0),demi(930,250,2),['brazier',524,420],['brazier',846,262],['urn',938,520],['urnSmall',928,540],
      leaf(112,226,0),leaf(330,226,1),leaf(214,408,2),leaf(476,398,3),leaf(600,300,0),leaf(860,610,2),leaf(470,610,1),
    ],
    miniboss:{focus:[LID.x,LID.y],trigger:132,hero:[-132,40],pet:[-80,68],boss:[84,8],camera:[-18,4],gate:'s',warn:'O Caracol-Vitral guarda a escada',
      adds:[{type:'caramujo',slot:[-6,-36],from:[884,322],first:2},{type:'caramujo',slot:[50,58],from:[934,452],first:3}]},
    lights:[{x:WINDOW.x,y:WINDOW.y,z:6,radius:220,color:MOON},{x:700,y:104,z:26,radius:96,color:AMBER},{x:928,y:112,z:26,radius:96,color:ROSE},{x:930,y:250,z:26,radius:86,color:LILAC},
      {x:140,y:632,z:26,radius:92,color:LILAC},{x:262,y:560,z:26,radius:92,color:AMBER},{x:76,y:626,z:26,radius:86,color:AMBER},{x:590,y:112,z:40,radius:104,color:LAMP},{x:818,y:160,z:8,radius:120,color:ROSE},
      {x:284,y:250,z:10,radius:150,color:[132,96,132]},{x:120,y:500,z:40,radius:120,color:[150,96,70]}],
    spawns:[
      ['espinheiro',278,266,{wake:140,group:'parreiral'}],['caramujo',186,246,{wake:140,group:'parreiral'}],['caramujo',352,226,{wake:140,group:'parreiral'}],
      ['caracol',760,400],
      ['esporeira',316,592,{wake:140,group:'adega'}],['espinheiro',220,552,{wake:140,group:'adega'}],['mariposa',298,538,{wake:140,group:'adega'}],
    ],
  };
  const record={id:'glass-cellar',title:'Quem comeu a janela',place:'Galeria das Vinhas',
    text:'Primeiro sumiram as folhas das parreiras, depois os cachos. Achei que era praga pequena. Hoje cedo faltava o vitral inteiro da parede, e o rastro no chão brilhava em três cores.',
    tip:'Fechado na casca, o Caracol-Vitral sente só metade dos golpes. Quebre as travas para virá-lo antes que ele se abra em cacos.'};
  const api={CELLAR,VAT,LID,WINDOW,TRAIL,BEDS,record};
  root.AuroraCellarRoom=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

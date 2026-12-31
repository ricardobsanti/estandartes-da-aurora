/* Labirinto sem Luz (Capítulo V, em teste): dados e geometria das três primeiras salas. As regras estão em lab-rules.js e o desenho em lab-art.js.
 *  - Estufa Cega: ilhas no escuro, ligadas por raízes. A água as faz crescer, o fogo as queima, a terra as vira pedra;
 *  - Moinho Afogado: dois canais e um rio só. A pedra escolhe por onde ele corre e o gelo guarda o caminho;
 *  - Quatro Estátuas: cada uma apaga a seguinte. Só um dos quatro canais entre elas pode ser tapado, e a cada jornada é outro. */
(function(root){
  'use strict';
  const luz=(x,y,r,c,z=20)=>({x,y,z,radius:r,color:c,soft:true}),comum={roam:true,fixed:true,wallTop:126,theme:'lab',doors:['w','e']};
  const dentro=([x0,y0,x1,y1],x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  const perto=(L,x,y)=>{let m=1e9;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1)));m=Math.min(m,Math.hypot(x-a-u*(c-a),y-b-u*(d-b)));}return m;};

  /* ---------- Estufa Cega ---------- */
  const ILHAS=[[40,360,250,600],[330,330,510,490],[110,72,330,224],[620,170,800,430]];
  // mae: a seiva vem da raiz anterior; se ela não estiver viva, a semente não brota.
  const RAIZES=[
    {id:'a',mae:null,L:[[238,474],[262,488],[288,452],[318,438],[344,424]]},
    {id:'b',mae:'a',L:[[392,344],[398,312],[366,288],[372,250],[330,226],[306,210]]},
    {id:'c',mae:'a',L:[[496,408],[526,428],[552,392],[584,384],[606,348],[634,336]]}];
  const ESPOROS={x:216,y:146,r:84};
  const estufa={...comum,gx:0,gy:0,title:'Estufa Cega',subtitle:'O que cresce aqui nunca viu o dia',ambient:'#8f90a6',dark:true,breu:true,
    bounds:{x0:40,y0:72,x1:800,y1:600},doorAt:{w:500,e:300},doors:['e'],partida:[96,500],lab:{lugar:'estufa'},
    props:[['hallGradeLab',790,300,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],
      ['hallLabPira',420,392,{n:0,r:9,height:34}],['hallLabPira',196,128,{n:1,r:9,height:34}],['hallLabPira',716,386,{n:2,r:9,height:34}],
      ['hallLabVaso',86,398,{v:0,r:12,height:40}],['hallLabVaso',70,566,{v:1,r:9,height:28}],['hallLabVaso',196,574,{v:2,r:11,height:46}],['hallLabVaso',482,350,{v:1,r:9,height:28}],['hallLabVaso',352,470,{v:0,r:12,height:40}],
      ['hallLabVaso',300,96,{v:2,r:11,height:46}],['hallLabVaso',136,200,{v:1,r:9,height:28}],['hallLabVaso',650,196,{v:0,r:12,height:40}],['hallLabVaso',774,196,{v:2,r:11,height:46}],['hallLabVaso',644,408,{v:1,r:9,height:28}]],
    lights:[],spawns:[['breu',470,460],['breu',270,110],['breu',720,250],['breu',690,330]]};

  /* ---------- Moinho Afogado ---------- */
  const CANAL=[[250,72,310,560],[500,72,560,560]],TRAVESSA=[310,118,500,170],FONTE=[280,84],PEDRA=[280,214],GELO_Y=[[290,420],[214,500]],RODA=[280,494],VELAS=[668,430];
  const moinho={...comum,gx:1,gy:0,title:'Moinho Afogado',subtitle:'O rio ainda procura a roda',ambient:'#6e8096',
    bounds:{x0:40,y0:72,x1:780,y1:560},doorAt:{w:400,e:250},lab:{lugar:'moinho'},
    props:[['hallGradeLab',770,250,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],['hallLabVelas',VELAS[0],VELAS[1],{r:30,height:120}],['hallLabNascente',FONTE[0],FONTE[1],{r:0,blockers:[],height:60}],
      ['hallLabComporta',PEDRA[0],PEDRA[1],{r:0,blockers:[],height:34}],['hallLabRoda',RODA[0],RODA[1],{r:0,blockers:[],height:70}],
      ['hallLabLanterna',214,330,{r:6,height:56}],['hallLabLanterna',90,120,{r:6,height:56}],['hallLabLanterna',452,330,{r:6,height:56}],['hallLabLanterna',600,120,{r:6,height:56}],['hallLabLanterna',600,516,{r:6,height:56}],
      ['hallLabSacos',84,520,{v:0,r:14,height:24}],['hallLabSacos',132,112,{v:1,r:12,height:22}],['hallLabMo',378,474,{r:18,height:18}],['hallLabMo',726,130,{r:18,height:18}],['hallLabSacos',740,512,{v:0,r:14,height:24}],['hallLabSacos',352,220,{v:1,r:12,height:22}]],
    lights:[luz(280,330,150,[58,132,150],4),luz(530,330,150,[58,132,150],4)],
    spawns:[['breu',420,420],['breu',690,220],['breu',620,330]]};

  /* ---------- Quatro Estátuas ---------- */
  // Em roda, cada uma vence a seguinte: água, fogo, vento, terra e de novo a água.
  const RODA4=['water','fire','wind','earth'],CENTRO=[340,336],ARCO=166,ang=i=>-Math.PI*.75+i*Math.PI/2,noArco=(i,k=0)=>[Math.round(CENTRO[0]+Math.cos(ang(i+k))*ARCO),Math.round(CENTRO[1]+Math.sin(ang(i+k))*ARCO)];
  const ESTATUAS=RODA4.map((el,i)=>({el,i,x:noArco(i)[0],y:noArco(i)[1]}));
  const estatuas={...comum,gx:2,gy:0,title:'As Quatro Estátuas',subtitle:'Nenhuma suporta o brilho da outra',ambient:'#6c6a92',
    bounds:{x0:40,y0:72,x1:640,y1:600},doorAt:{w:336,e:336},lab:{lugar:'estatuas'},
    props:[['hallGradeLab',630,336,{tranca:'e',r:0,footprint:{w:14,d:62},height:60}],...ESTATUAS.map(s=>['hallLabEstatua',s.x,s.y,{el:s.el,i:s.i,r:20,height:84}]),
      ['hallLabColuna',84,116,{v:0,r:12,height:92}],['hallLabColuna',596,116,{v:1,r:12,height:60}],['hallLabColuna',84,556,{v:1,r:12,height:60}],['hallLabColuna',604,476,{v:0,r:12,height:92}],['hallLabColuna',340,98,{v:0,r:12,height:92}],['hallLabColuna',340,576,{v:1,r:12,height:60}]],
    lights:[luz(340,336,210,[96,88,150],6)],spawns:[]};

  const api={SALAS:{estufa,moinho,estatuas},ILHAS,RAIZES,ESPOROS,CANAL,TRAVESSA,FONTE,PEDRA,GELO_Y,RODA,VELAS,RODA4,CENTRO,ARCO,ESTATUAS,ang,noArco,dentro,perto,LARGO:17};
  root.AuroraLabRooms=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

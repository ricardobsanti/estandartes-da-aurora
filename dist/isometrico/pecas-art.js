/* Peças das salas pequenas (Capítulos I e II), pintadas por tools/battle-frames/pecas.py no mesmo desenho das
 * salas grandes: flores, cogumelos, vasos, redomas, coral, pedras, braseiro, fogo e borboletas.
 * A folha entra na carga da masmorra, antes de as salas serem pintadas; aqui só se escolhe o quadro. */
(function(root){
  'use strict';
  const src=document.currentScript?.src||location.href,Atlas=root.AuroraPecasAtlas,R=Math.round,F=Math.floor;
  const sheet=new Image(),pronta=new Promise(ok=>{sheet.onload=ok;sheet.onerror=ok;});sheet.src=new URL('assets/pecas.png?v=0.59.0',src).href;
  function put(g,name,i,x,y){if(!sheet.naturalWidth)return;const l=Atlas[name],[sx,sy,w,h,dx,dy]=l[(i%l.length+l.length)%l.length];g.drawImage(sheet,sx,sy,w,h,R(x)+dx,R(y)+dy,w,h);}
  const quadro=(t,fps,n,fase=0)=>F(t*fps+fase*n)%n;
  // Chama grande (braseiros) e pequena (velas); fase tira as vizinhas do compasso.
  function fogo(g,x,y,t,fase=0){
    root.AuroraLumen.glow(g,x,y-6,29,'#ff7925',.34+.05*Math.sin(t*7+fase*9)+.03*Math.sin(t*13+fase*5));put(g,'fogo',quadro(t,14,14,fase),x,y);
    for(let i=0;i<3;i++){const k=(t*.55+i*.37+fase)%1,s=Math.sin(k*9+i*2+fase*7);g.globalAlpha=1-k;g.fillStyle=k<.4?'#ffe08a':'#f07a30';g.fillRect(R(x+s*(2+k*5)),R(y-20-k*26),1,1);g.globalAlpha=1;}
  }
  const vela=(g,x,y,t,fase=0)=>put(g,'vela',quadro(t,12,10,fase),x,y);
  root.AuroraPecas={put,fogo,vela,quadro,pronta};
})(window);

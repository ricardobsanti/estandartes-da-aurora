/* Câmera das salas grandes (0.48): acompanha a Aurora com suavidade e um leve avanço na direção do
 * passo, e para nas bordas da sala para a tela nunca mostrar só o vazio. Salas do tamanho de uma
 * tela continuam com o enquadramento fixo de sempre (room-scene.js); só salas com room.bounds usam
 * esta câmera. Tudo aqui é cálculo puro, testado no node (tests/room-camera.test.cjs). */
(function(root){
  'use strict';
  const K=2/3;
  const WALL=84;     // paredes do fundo, contrafortes e heras acima do piso
  const BELOW=44;    // alicerce e começo da quilha abaixo da borda da frente
  const PAD=28;      // folga de vazio que ainda aparece nas laterais
  const FOCUS_Y=16;  // os pés da Aurora um pouco abaixo do centro: o corpo fica no meio da tela
  const LEAD_X=24,LEAD_Y=14,LEAD_GAIN=.3,LEAD_RATE=2.4,FOLLOW=6.5;

  // Retângulo que a sala ocupa na tela, relativo à origem da projeção.
  function extent(b,wall=WALL){
    return{left:(b.x0-b.y1)*K-PAD,right:(b.x1-b.y0)*K+PAD,top:(b.x0+b.y0)*K/2-wall,bottom:(b.x1+b.y1)*K/2+BELOW};
  }
  // Origens permitidas num eixo; se a sala for menor que a tela nesse eixo, ela fica centrada.
  const axis=(value,lo,hi)=>lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,value));
  function clamp(o,view,ext){
    return{x:axis(o.x,view.w-ext.right,-ext.left),y:axis(o.y,view.h-ext.bottom,-ext.top)};
  }
  const screenOf=h=>({x:(h.x-h.y)*K,y:(h.x+h.y)*K/2-(h.z||0)});
  const aim=(view,s,lead)=>({x:view.w/2-s.x-lead.x,y:view.h/2+FOCUS_Y-s.y-lead.y});
  const out=cam=>({x:Math.round(cam.x),y:Math.round(cam.y)});

  function create(){return{room:null,x:0,y:0,at:null,lead:{x:0,y:0},prev:null};}
  // Encaixa direto na Aurora: ao entrar na sala, no primeiro quadro ou depois de um salto no tempo.
  function snap(cam,room,view,hero,time){
    const ext=extent(room.bounds,room.wallTop),s=screenOf(hero);
    Object.assign(cam,{room,at:time??null,lead:{x:0,y:0},prev:s},clamp(aim(view,s,{x:0,y:0}),view,ext));
    return out(cam);
  }
  // folga: quanto a origem pode passar da borda. Na luta a imagem é ampliada, e a sobra das laterais já fica fora da tela.
  function follow(cam,room,view,hero,time,reduced=false,folga=0){
    if(cam.room!==room||cam.at==null)return snap(cam,room,view,hero,time);
    if(time==null)return out(cam);
    const dt=time-cam.at;
    if(!(dt>=0&&dt<.5))return snap(cam,room,view,hero,time);
    const ext=extent(room.bounds,room.wallTop),s=screenOf(hero);ext.left-=folga;ext.right+=folga;
    cam.at=time;
    if(dt>0){
      const vx=(s.x-cam.prev.x)/dt,vy=(s.y-cam.prev.y)/dt;cam.prev=s;
      const want=reduced?{x:0,y:0}:{x:Math.max(-LEAD_X,Math.min(LEAD_X,vx*LEAD_GAIN)),y:Math.max(-LEAD_Y,Math.min(LEAD_Y,vy*LEAD_GAIN))};
      const kl=1-Math.exp(-LEAD_RATE*dt);
      cam.lead.x+=(want.x-cam.lead.x)*kl;cam.lead.y+=(want.y-cam.lead.y)*kl;
      const target=clamp(aim(view,s,cam.lead),view,ext),k=1-Math.exp(-FOLLOW*dt);
      cam.x+=(target.x-cam.x)*k;cam.y+=(target.y-cam.y)*k;
    }
    // A janela pode mudar de tamanho: a tela continua dentro da sala.
    Object.assign(cam,clamp(cam,view,ext));
    return out(cam);
  }
  const api={extent,clamp,create,snap,follow,screenOf,FOCUS_Y};
  root.AuroraRoomCamera=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

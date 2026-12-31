/* O companheiro fora das batalhas (0.52): uma fada de luz que voa junto da Aurora. Só acompanha: não ataca,
 * não é atacada e não muda nada no jogo. A forma dele aparece apenas na batalha por turnos (turn-battle.js),
 * quando a fada pousa no lugar dele e se transforma. Lógica do voo, sem desenho (companion-art.js).
 * O voo é medido em pontos de tela em volta da Aurora (ox, oy: distância dos pés dela; oy para cima). */
(function(root){
  'use strict';
  const Pets=root.AuroraPets||require('../kalandra/pets.js');
  const SIDE={left:[15,31],right:[-15,31],up:[14,29],down:[-14,33]}; // sempre atrás do ombro, sem cobrir o rosto
  const K=2/3,REACH=58;
  function create(id,x,y){
    return{id,element:Pets.PETS[id].element,x,y,face:1,state:'idle',t:0,walk:0,moving:false,z:0,born:1,
      fairy:true,time:0,ox:-14,oy:33,vx:0,vy:0,hx:x,hy:y,still:0,trail:[]};
  }
  function attach(w,id){w.pet=Pets.has(id)?create(id,w.hero.x,w.hero.y):null;w.hero.elemento=w.pet?.element||null;return w.pet;}
  /* Quatro companheiros na mesma expedição (Labirinto sem Luz): um por elemento. Só um voa ao lado da Aurora; os outros esperam
   * na luz dela. A troca é imediata, vale no meio da luta e leva o elemento da arma junto. */
  const ORDEM=['fire','water','wind','earth'];
  function equipe(w,ids){w.equipe={};for(const e of ORDEM)w.equipe[e]=(ids||[]).find(id=>Pets.has(id)&&Pets.PETS[id].element===e)||Pets.ofElement(e)[0].id;attach(w,w.equipe.fire);return w.equipe;}
  function troca(w,element){
    const id=w.equipe?.[element],a=w.pet;if(!id||w.hero.state==='dead'||a?.id===id)return false;if(root.AuroraLab?.refem?.(w)===element){w.events.push({type:'petPreso',element});return false;}if(w.battle)return (root.AuroraTurnBattle||require('./turn-battle.js')).trocaPet(w,id);
    const p=attach(w,id);if(a)Object.assign(p,{ox:a.ox,oy:a.oy,vx:a.vx,vy:a.vy,hx:a.hx,hy:a.hy,room:a.room,time:a.time,face:a.face});
    p.trocou=w.time;w.fx.push({kind:'petTroca',de:a?.element,el:element,t:0});w.events.push({type:'petTroca',element});return true;
  }
  // Mola amortecida até o ombro da Aurora: quando ela corre, a fada fica para trás e alcança em curva;
  // parada, ela passeia num oito e, de vez em quando, dá uma volta inteira em torno da Aurora.
  function fly(p,h,dt,running=false){
    p.time+=dt;
    const dx=h.x-p.hx,dy=h.y-p.hy,jump=Math.hypot(dx,dy);p.hx=h.x;p.hy=h.y;
    const sx=(dx-dy)*K,sy=(dx+dy)*K/2;
    if(jump>60){p.trail.length=0;}else{p.ox-=sx;p.oy+=sy;for(const q of p.trail){q.x-=sx;q.y+=sy;}} // ela anda; a fada fica no ar onde estava
    p.still=jump>.05?0:p.still+dt;
    const t=p.time,[bx,by]=SIDE[h.face]||SIDE.down,loop=p.still>2.4?(p.still-2.4)%7:9;
    let tx=bx+Math.sin(t*1.7)*5,ty=by+Math.sin(t*3.1)*3.5;
    if(loop<2.2){const a=(bx<0?Math.PI:0)+loop/2.2*Math.PI*2;tx=Math.cos(a)*20;ty=28+Math.sin(a)*9+Math.sin(t*4)*2;}
    const k=running?46:34,c=8.5,n=Math.max(1,Math.ceil(dt/.02)),s=dt/n;
    for(let i=0;i<n;i++){p.vx+=((tx-p.ox)*k-p.vx*c)*s;p.vy+=((ty-p.oy)*k-p.vy*c)*s;p.ox+=p.vx*s;p.oy+=p.vy*s;}
    const d=Math.hypot(p.ox,p.oy-28);if(d>REACH){p.ox*=REACH/d;p.oy=28+(p.oy-28)*REACH/d;}
    p.behind=loop<2.2&&loop>.05&&Math.sin((loop/2.2)*Math.PI*2+(bx<0?Math.PI:0))>.1;
    // Pó de luz: solta um grão por vez, que cai e se apaga.
    p.drop=(p.drop||0)-dt;const speed=Math.hypot(p.vx+sx/Math.max(dt,.001),p.vy);
    if(p.drop<=0){p.drop=speed>60?.035:.11;p.trail.push({x:p.ox,y:p.oy,t:0,s:(p.seed=(p.seed||0)+1)});}
    for(const q of p.trail)q.t+=dt;while(p.trail.length&&p.trail[0].t>.75)p.trail.shift();
    p.x=h.x;p.y=h.y;
  }
  function update(w,dt){
    const p=w.pet;if(!p||w.battle)return;
    p.fairy=true;p.state='idle';p.moving=false;p.z=0;
    if(p.room!==w.room){p.room=w.room;p.hx=w.hero.x;p.hy=w.hero.y;p.trail.length=0;}
    fly(p,w.hero,dt,!!w.hero.running);
  }
  const api={ORDEM,equipe,troca,create,attach,update,fly,SIDE,REACH};
  root.AuroraCompanion=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

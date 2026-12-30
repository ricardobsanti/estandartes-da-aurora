/* Monstros comuns (0.53): as folhas pintadas por tools/battle-frames/monstros.py, a escolha do quadro pelo estado do
 * combate, os efeitos miúdos por cima e a queda, que fica um instante no chão. Nada aqui muda a luta. */
(function(root){
  'use strict';
  const M=root.AuroraRoomModel,Sheets=root.AuroraBossSheets,ATLAS=Sheets.ATLAS,R=Math.round,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const TYPES=['cascudo','mariposa','ninho','larva','espinheiro','caramujo','esporeira','eco','sentinela','escudeiro','ourico','fagulha','cincerro','boneco','apagavelas','lebre','calado','sincelo','fiandeira','novico','badalo','coruja','flamula','estrela','nevoa'],has=t=>TYPES.includes(t);
  const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);};
  const load=()=>Promise.all(TYPES.map(t=>Sheets.load(t).done));
  const dot=(g,x,y,c,w=1,h=w)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h);};
  const glow=(g,x,y,r,c,a)=>root.AuroraLumen.glow(g,x,y,r,c,a);
  // Distância percorrida: as patas acompanham o chão em vez do relógio.
  const paths=new WeakMap();
  function path(e,time){
    let p=paths.get(e);if(!p)paths.set(e,p={x:e.x,y:e.y,run:hash(e.id||0)*40,at:-9,flip:undefined});
    const d=Math.hypot(e.x-p.x,e.y-p.y);p.x=e.x;p.y=e.y;if(d>.02&&d<30){p.run+=d;p.at=time;}
    p.moving=time-p.at<.09;return p;
  }
  // Volta completa do passo, em unidades do salão.
  const STRIDE={cascudo:30,espinheiro:36,caramujo:24,escudeiro:34,esporeira:28,larva:13,ourico:26,fagulha:34,cincerro:26,boneco:30,apagavelas:34,lebre:46,calado:40,sincelo:30,fiandeira:26,novico:44,badalo:30,coruja:40,flamula:62,estrela:26,nevoa:58};
  function pick(type,e,time,reduced,p={run:0,moving:false}){
    const C=ATLAS[type].clips,cfg=root.AuroraCombat?.enemyTuning(e)||{},s=e.state,id=e.id||0,t=e.t||0;
    const at=(k,u)=>C[k][0]+Math.min(C[k][1]-1,Math.floor(clamp(u)*C[k][1]));
    const loop=(k,fps)=>C[k][0]+(reduced?0:Math.floor(time*fps+id*3)%C[k][1]);
    const walk=k=>C[k][0]+(reduced?0:Math.floor(p.run/STRIDE[type]*C[k][1])%C[k][1]);
    const ease=k=>at(k,t/((cfg[k]||.4)*.9));
    if(s==='cena'&&C[e.clip?.[0]])return at(...e.clip); // golpe encenado da batalha por turnos (escort-moves.js)
    if(type==='cascudo'){
      if(s==='tuck')return ease('tuck');
      if(s==='roll')return C.roll[0]+(reduced?0:((Math.floor((e.spin||0)/5)%C.roll[1])+C.roll[1])%C.roll[1]);
      if(s==='windup')return ease('raise');
      if(s==='snap')return at('snap',t/((cfg.snap||.2)*.9));
      if(s==='recover')return ease('recover');
      if(s==='dizzy')return loop('dizzy',7);
      if(s==='stagger')return t<0?loop('broken',5):loop('dizzy',7);
      return p.moving?walk('walk'):loop('idle',6);
    }
    if(type==='mariposa'){
      if(s==='telegraph')return ease('tele');
      if(s==='dive')return loop('dive',16);
      return C.flap[0]+(reduced?1:Math.floor((e.flap??time*16)*C.flap[1]/TAU)%C.flap[1]);
    }
    if(type==='ninho')return s==='pulse'?(reduced?at('pulse',1):ease('pulse')):loop('idle',6);
    if(type==='larva')return s==='windup'?ease('rear'):s==='lunge'?ease('lunge'):p.moving?walk('crawl'):loop('crawl',4);
    if(type==='sentinela'||type==='esporeira'){
      if(s==='telegraph'||s==='cast')return at('telegraph',t/((cfg.telegraph||.5)*.92));
      if(s==='recover')return ease('recover');
      return type==='esporeira'&&p.moving?walk('walk'):loop('idle',7);
    }
    if(type==='boneco'){
      if(s==='desfaz')return at('desfaz',t/.45);if(s==='monte')return t>(cfg.monte||2.6)-.7?loop('monte',12):C.monte[0];if(s==='refaz')return at('refaz',t/.75);
      if(s==='tira')return at('tira',t/((cfg.arremesso?.tira||.6)*.95));if(s==='sem')return loop('sem',8);if(s==='volta')return at('volta',t/.4);
    }
    if(type==='lebre'){
      if(s==='toca'||s==='tonta')return loop(s,s==='toca'?14:8);if(s==='salta'||s==='mergulha'||s==='treme')return at(s,t/((cfg[s]||.5)*(s==='salta'?1:.95)));
    }
    if(type==='calado'){if(s==='pedra')return C.pedra[0]+(e.pose||0);if(s==='desperta')return at('desperta',t<0?0:t/.42);}
    if(type==='novico'){if(s==='ergue')return at('ergue',t/(cfg.ergue||.8));if(s==='desaba')return at('desaba',t/(cfg.desaba||.5));if(s==='sumido')return C.surge[0];if(s==='surge')return at('surge',t/(cfg.volta||.6));}
    if(type==='badalo'){if(['agacha','salta','levanta'].includes(s))return at(s,t/(cfg[s]||.4));if(s==='tomba')return t<.42?C.tomba[0]+Math.min(7,Math.max(0,Math.floor(t/.42*8))):C.tomba[0]+8+Math.floor(t*9)%8;return C[s==='stagger'?'stagger':'idle'][0]+Math.floor(time*8+e.id)%C[s==='stagger'?'stagger':'idle'][1];}
    if(type==='coruja'){if(['mira','rasante','pousa','levanta'].includes(s))return at(s,t/(cfg[s]||.5));if(s==='chao'||s==='stagger')return loop(s,9);return e.battle||e.clara===undefined?loop('idle',7):loop('voa',15);}
    if(type==='flamula'){if(s==='arma'||s==='bote')return at(s,t/(s==='arma'?(cfg.windup||.6)*.95:cfg.lunge||.46));if(s==='pano')return at('pano',t/(cfg.recover||1.1));if(s==='stagger')return loop('stagger',14);return loop(p.moving?'walk':'idle',13);} // pano no vento: nunca para de ondular
    if(type==='estrela'){if(s==='sobe')return at('sobe',t/(cfg.sobe||.42));if(s==='paira'||s==='cai')return loop('cai',22);if(s==='cravada')return e.arremesso?loop('cai',26):t<.3?at('cravada',t/.9):C.cravada[0]+4+Math.floor(t*(7+t*7))%8;if(s==='apagada')return at('apagada',t<0?0:t/(cfg.apaga||1.5));}
    if(type==='nevoa'){if(s==='parte')return at('parte',t/((cfg.junta||.5)*.98));if(e.partiu!==undefined&&time-e.partiu<.3&&!e.battle)return at('parte',1-(time-e.partiu)/.3);}
    if(type==='fiandeira'){if(s==='joga')return at('joga',t/((cfg.laco?.joga||.55)*1.1));if(s==='puxa')return loop('puxa',11);}
    if(type==='sincelo'){if(['pende','preso'].includes(s))return loop(s,s==='pende'?6:13);if(['treme','cai','sobe'].includes(s))return at(s,t/((cfg[s]||.5)*.98));return C.pende[0];}
    if(type==='apagavelas'){
      if(s==='come')return at('abre',t/.8);if(s==='abre')return ease('abre');if(s==='sopra')return C.sopra[0]+(reduced?3:Math.min(C.sopra[1]-1,Math.floor(t/(cfg.sopra||.6)*C.sopra[1])));
      if(e.chama&&(s==='idle'||s==='chase'))return p.moving?walk('walkF'):loop('idleF',8);
    }
    if(s==='erguer')return C.dying[0]+C.dying[1]-1-Math.min(C.dying[1]-1,Math.floor(clamp(t)*C.dying[1])); // volta a ficar de pé (Juramento)
    if(s==='windup')return ease('windup');
    if(s==='lunge')return ease('lunge');
    if(s==='recover')return ease('recover');
    if(s==='stagger'||s==='dizzy')return loop('stagger',8);
    return type==='eco'?loop('float',p.moving?11:7):p.moving?walk('walk'):loop('idle',7);
  }
  function facing(type,e,p){
    if(type==='sentinela'||type==='ninho')return false;
    if(type==='mariposa')return e.state==='dive'&&M.worldToScreen(e.dir||{x:1,y:0}).x<0;
    const v=type==='cascudo'?e.face||e.dir:type==='esporeira'&&e.aim?{x:e.aim.x-e.x,y:e.aim.y-e.y}:e.dir;
    if(v){const x=M.worldToScreen(v).x;if(Math.abs(x)>.12||p.flip===undefined)p.flip=x<0;}
    return !!p.flip;
  }
  const SHADE={cascudo:17,mariposa:8,ninho:20,larva:9,espinheiro:19,caramujo:17,esporeira:14,eco:11,sentinela:18,escudeiro:16,ourico:15,fagulha:13,cincerro:14,boneco:14,apagavelas:13,lebre:13,calado:13,sincelo:12,fiandeira:15,novico:13,badalo:14,coruja:13,flamula:15,estrela:12,nevoa:16};
  function shadow(g,x,y,r){if(r<1)return;g.fillStyle='rgba(4,10,22,.5)';g.beginPath();g.ellipse(R(x),R(y),r,r*.34,0,0,TAU);g.fill();}

  function draw(g,e,q,w,reduced){
    const type=e.type;if(e.boss||!has(type))return false;
    const time=w.time,L=Sheets.load(type),p=path(e,time);
    if(e.dying>=0){fall(e,w,p);return true;}
    if(!L.ready||e.hide)return true;
    const cfg=root.AuroraCombat.enemyTuning(e),flip=facing(type,e,p),n=pick(type,e,time,reduced,p),since=time-e.hitAt,d=M.worldToScreen(e.dir||{x:1,y:0});
    let x=q.x,y=q.y,air=0;
    if((e.battle||type==='lebre'||type==='sincelo'||type==='badalo'||type==='coruja'||type==='flamula'||type==='estrela')&&e.lift)y-=e.lift;
    if(type==='novico'&&e.state==='sumido'&&!e.battle){const k=clamp(e.t/(cfg.some||.5));for(let i=0;i<22;i++){const u=clamp(k*1.3-hash(i)*.3);g.globalAlpha=1-u;dot(g,q.x+(hash(i+2)-.5)*40,q.y-hash(i+5)*9-u*(14+20*hash(i+9)),i%4?'#6a6488':'#8ad4f4',u<.5?2:1);}g.globalAlpha=1;return true;}
    if(type==='sincelo'&&e.lift>2&&!e.battle)fio(g,x,y,q,e,cfg,time);
    if(type==='mariposa'){const dive=e.state==='dive';air=(e.fly??20)-20-(dive||reduced||e.state==='cena'?0:Math.sin(time*4.8+e.id)*2);y-=air;}
    if(type==='eco'&&!reduced)air=['windup','recover'].includes(e.state)?0:2+Math.sin(time*5+e.id*2)*2,y-=air;
    if(type==='cascudo'&&e.state==='tuck'&&!reduced)x+=Math.sin(time*60)*clamp(e.t/cfg.tuck)*1.5;
    // O golpe empurra o desenho um ou dois pontos para longe da Aurora, e ele volta.
    if(since<.14&&!reduced&&type!=='ninho'&&type!=='sentinela'){const h=M.worldToScreen({x:e.x-w.hero.x,y:e.y-w.hero.y}),m=Math.hypot(h.x,h.y)||1,k=3*(1-since/.14);x+=h.x/m*k;y+=h.y/m*k*.5;}
    shadow(g,q.x,q.y,(SHADE[type]-(type==='eco'?air*.6:0))*(type==='lebre'&&e.state==='toca'?0:(e.battle||type==='lebre'||type==='sincelo'||type==='badalo'||type==='coruja'||type==='flamula'||type==='estrela')&&e.lift?Math.max(type==='sincelo'?.55:.4,1-e.lift/180):1));
    if(!reduced)behind(g,type,e,q,x,y,d,time);
    const kind=since<.085?'white':e.chilled>0?'cold':'sheet';
    if(type==='coruja'&&!e.battle){ // fora da luz ela é só sombra; dois mostradores acesos avisam o bote
      const alvo=e.clara===false?(e.state==='rasante'?.4:0):1;e.vista=(e.vista??alvo)+(alvo-(e.vista??alvo))*.22;
      if(e.state==='mira'){const k=clamp(e.t/(cfg.mira||.7)),X=x+(flip?-1:1)*4,Y=y-30;for(const u of[-4,4]){glow(g,X+u,Y,9+5*k,'#ffc45c',.5*k+.2);dot(g,X+u-1,Y-1,'#f0a83c',3,3);dot(g,X+u,Y-1,'#fff0c0',1,2);}}
      if(e.vista<.04)return true;if(e.vista<.96){g.globalAlpha=e.vista;Sheets.blit(g,type,n,x,y,flip,kind);g.globalAlpha=1;return true;}
    }
    Sheets.blit(g,type,n,x,y,flip,kind);
    if(!w.room?.dark)Sheets.mark(w,type,n,R(x),R(y),flip,.2);
    front(g,type,e,q,x,y,flip,time,reduced,cfg);
    if(e.burn>0&&!reduced)for(let i=0;i<5;i++){const k=(time*1.8+i*.2)%1,h=ATLAS[type].h*.35;dot(g,x+(hash(i+3)-.5)*22,y-8-h*hash(i)-k*12,['#fff0a0','#ffb347','#e8602c'][Math.floor(k*3)],k<.5?2:1);}
    return true;
  }
  // O Sincelo pende do teto por um fio; antes de cair, a sombra dele no chão se fecha e o pó desce.
  function fio(g,x,y,q,e,cfg,time){for(let v=0;v<120;v+=3)dot(g,x+Math.sin(v*.05+time*2)*.8,y-50-v,v%9?'#506294':'#9cd8ea',1,3);
    if(e.state==='treme'){const k=clamp(e.t/cfg.treme);for(let i=0;i<12;i++){const u=(time*2.2+hash(i))%1;g.globalAlpha=(1-u)*k;dot(g,q.x+(hash(i*3)-.5)*22,y-6+u*(q.y-y),'#cfe6ee',u<.4?2:1);}g.globalAlpha=k*.9;const r=20-8*k;for(let i=0;i<22;i++){const a=i/22*TAU;dot(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.42,'#9cd8ea',2,1);}g.globalAlpha=1;}}
  function behind(g,type,e,q,x,y,d,time){
    if(type==='cascudo'&&e.state==='roll'){const f=M.worldToScreen(e.face||e.dir||{x:0,y:1});
      for(let i=0;i<9;i++){const k=(time*5+i/9)%1;dot(g,q.x-f.x*(9+k*26)+(hash(i)-.5)*13,q.y-1-k*(5+8*hash(i*3)),i%3?'#8ba6a6':'#ffd28a',k<.45?2:1);}}
    const trail={mariposa:['dive','#c9b6e0','#7a5cae',-23],eco:['lunge','#b78ae0','#5b3a8c',-20],espinheiro:['lunge','#93bf66','#5c9354',-9],caramujo:['lunge','#f09a80','#8a3a54',-9],escudeiro:['lunge','#ffa890','#b83044',-24],ourico:['lunge','#c8b45c','#8a5a30',-9],fagulha:['lunge','#ffc45c','#d2461c',-16],cincerro:['lunge','#b8c890','#4e7a5c',-14],boneco:['lunge','#e4f0f8','#86a0ba',-14],apagavelas:['lunge','#8fb4dc','#3a4a78',-22],larva:['lunge','#f6a8a4','#a83c66',-6]}[type];
    if(trail&&e.state===trail[0]){g.save();for(let i=0;i<16;i++){const k=((time*3.4+hash(i))%1),s=(hash(i*5)-.5)*18;g.globalAlpha=(1-k)*.8;dot(g,x-d.x*(8+k*38)-d.y*s*.6,y+trail[3]-d.y*(8+k*38)*.6+s*.6,trail[1+(i&1)],k<.35?2:1);}g.restore();}
  }
  function front(g,type,e,q,x,y,flip,time,reduced,cfg){
    const s=flip?-1:1;
    if(type==='cascudo'){
      if(e.state==='tuck')glow(g,x,y-13,22,'#ff9a4a',.34*clamp(e.t/cfg.tuck));
      if(['dizzy','stagger'].includes(e.state)&&!reduced)for(let i=0;i<3;i++){const a=time*5+i*TAU/3,sx=x+s*17+Math.cos(a)*9,sy=y-31+Math.sin(a)*3;dot(g,sx-1,sy,'#ffe08a',3,1);dot(g,sx,sy-1,'#fff6d0',1,3);}
    }
    if(type==='mariposa'){
      if(e.state==='telegraph')glow(g,x,y-23,20,'#ff8a4a',.42*clamp(e.t/cfg.telegraph));
      if(!reduced&&e.state!=='dive'){g.save();for(let i=0;i<5;i++){const k=(time*.8+e.id*.7+i*.2)%1;g.globalAlpha=(1-k)*.7;dot(g,x+Math.sin(time*2+i*2.1)*18,y-22+k*24,i%2?'#ffe6a8':'#c9a6f0');}g.restore();}
    }
    if(type==='ninho'){
      const k=e.state==='pulse'?clamp(e.t/cfg.pulse):0;glow(g,x,y-21,22+k*13,'#ff7ac0',.13+k*.3);
      if(!reduced){g.save();for(let i=0;i<7;i++){const u=(time*(.45+k*.6)+i/7+e.id)%1;g.globalAlpha=(1-u)*(.5+k*.4);dot(g,x+Math.sin(time*1.6+i*1.9)*(9+u*8),y-28-u*22,i%2?'#ffaad8':'#ffe1f2',u<.4?2:1);}g.restore();}
    }
    if(type==='esporeira'&&['telegraph','cast'].includes(e.state)){
      const k=clamp(e.t/(cfg.telegraph||.5));glow(g,x,y-20,20,'#f4b066',.34*k);
      if(!reduced)for(let i=0;i<9;i++){const a=i/9*TAU+time*2,r=(1-((time*1.4+hash(i))%1))*30;dot(g,x+Math.cos(a)*r,y-18+Math.sin(a)*r*.6,i%2?'#ffe08a':'#e07a5c');}
    }
    if(type==='sentinela'&&e.state==='telegraph'){
      const k=clamp(e.t/(cfg.telegraph||.35));glow(g,x,y-27,24,'#ffcf72',.4*k);
      if(!reduced)for(let i=0;i<9;i++){const a=i/9*TAU+time*4,r=28-k*16;dot(g,x+Math.cos(a)*r,y-27+Math.sin(a)*r*.75,i%2?'#97eee0':'#fff1ba',k>.6?2:1);}
    }
    if((type==='sentinela'||type==='esporeira')&&e.state==='recover'&&e.t<.2&&!reduced){
      const k=e.t/.2,a0=e.aim?M.worldToScreen({x:e.aim.x-e.x,y:e.aim.y-e.y}):{x:1,y:0},a=Math.atan2(a0.y,a0.x),cy=type==='sentinela'?-27:-19;
      g.save();g.globalAlpha=1-k*.7;for(let i=0;i<12;i++){const b=a+(hash(i)-.5)*1.5,r=8+k*(16+16*hash(i*3));dot(g,x+Math.cos(b)*r,y+cy+Math.sin(b)*r*.8,['#ffffff','#fff1ba',type==='sentinela'?'#74e6d6':'#f0a8ac'][i%3],k<.5?2:1);}g.restore();
    }
    if(type==='fagulha'){glow(g,x,y-46,26,'#ff8a3c',e.dying>=0?0:.24+.06*Math.sin(time*9+e.id));if(!reduced)for(let i=0;i<4;i++){const k=(time*(1+.4*hash(i))+hash(i+e.id))%1;dot(g,x-7+hash(i*3)*16+Math.sin(k*7+i)*3,y-54-k*24,k<.5?'#ffc45c':'#d2461c',k<.35?2:1);}}
    if(type==='apagavelas'&&e.chama){const f=.5+.5*Math.sin(time*8+e.id);glow(g,x,y-52,30,'#ff9a3c',.26+.07*f);}
    if(type==='fiandeira'){if(e.linha&&!e.battle)root.AuroraNestArt?.lacoDe(g,x,y,s,e,q,time);if(e.state==='joga')glow(g,x+s*20,y-34,20,'#b49cf4',.4*clamp(e.t/.5));}
    if(type==='novico'){if(!['desaba','sumido'].includes(e.state))glow(g,x+s*5,y-57,15,'#8ad4f4',.24+.06*Math.sin(time*3+e.id));if(e.state==='ergue'){const k=clamp(e.t/(cfg.ergue||.8)),X=x+s*23,Y=y-66;glow(g,X,Y,14+16*k,'#8ad4f4',.5*k);for(let i=0;i<12;i++){const a=i/12*TAU+time*5,r=30*(1-((time*1.8+hash(i))%1));g.globalAlpha=k;dot(g,X+Math.cos(a)*r,Y+Math.sin(a)*r*.8,i%2?'#eafcff':'#8ad4f4',r<12?2:1);}g.globalAlpha=1;}}
    if(type==='badalo'){if(e.tiniu!==undefined&&time-e.tiniu<.3){const k=(time-e.tiniu)/.3;for(let i=0;i<10;i++){const a=i/10*TAU+e.id,r=8+k*20;dot(g,x+Math.cos(a)*r,y-20+Math.sin(a)*r*.8,k<.5?'#fff6d0':'#cc9c58',k<.5?2:1);}}if(e.state==='tomba')glow(g,x+s*10,y-8,18,'#8ad4f4',.32+.08*Math.sin(time*8));}
    if(type==='flamula'&&e.state==='arma')glow(g,x+s*14,y-20,22,'#ff9a6c',.4*clamp(e.t/(cfg.windup||.6)));
    if(type==='estrela'&&e.state!=='apagada'){const k=e.state==='cravada'?.5+.5*Math.sin(time*(8+e.t*14)):0;glow(g,x,y-18,24+8*k,'#ffb45c',.22+.3*k);if(!reduced&&['chase','idle'].includes(e.state))for(let i=0;i<4;i++){const u=(time*.9+hash(i+e.id))%1;g.globalAlpha=1-u;dot(g,x+(hash(i*3)-.5)*26,y-30-u*16,i%2?'#ffd070':'#f8903c',u<.4?2:1);}g.globalAlpha=1;}
    if(type==='nevoa'&&!reduced){for(let i=0;i<8;i++){const u=(time*(.35+.2*hash(i))+hash(i+e.id))%1;g.globalAlpha=Math.sin(u*Math.PI)*.5;dot(g,x+(hash(i*3)-.5)*62-s*u*16,y-2-u*7,i%2?'#bcdcec':'#84acd0',4,1);}g.globalAlpha=1;if(e.state==='windup')glow(g,x+s*24,y-30,18,'#8ae0ff',.45*clamp(e.t/(cfg.windup||.6)));}
    if(type==='eco'&&e.state==='windup')glow(g,x+s*2,y-30,18,'#c890ff',.36*clamp(e.t/cfg.windup));
  }
  // Os dois corpos falsos da Névoa de Três: o mesmo desenho, sem sombra e sem barra. O salão os põe na ordem de profundidade.
  function falsos(e,w){
    if(e.type!=='nevoa'||w.battle||!(e.dying<0))return[];const P=root.AuroraPeakRules,c=P?.copias(w,e)||[];
    return c.map(z=>({x:z.x,y:z.y,draw(g,q){if(!Sheets.load('nevoa').ready)return;const p=path(e,w.time),n=pick('nevoa',e,w.time,false,p),flip=M.worldToScreen(z.dir).x<0;Sheets.blit(g,'nevoa',n,q.x,q.y,flip,w.time-e.hitAt<.085?'white':'sheet');if(!w.room?.dark)Sheets.mark(w,'nevoa',n,R(q.x),R(q.y),flip,.2);front(g,'nevoa',{...e,id:e.id+9},q,q.x,q.y,flip,w.time,false,root.AuroraCombat.enemyTuning(e));}}));
  }
  // Os olhos das mariposas acendem mesmo fora da luz.
  function eyes(g,e,q,time,reduced){
    const dive=e.state==='dive',flip=facing('mariposa',e,{}),s=flip?-1:1,x=R(q.x+(dive?3*s:0)),y=R(q.y-((e.fly??20)-20-(dive||reduced?0:Math.sin(time*4.8+e.id)*2)))-26;
    const c=dive||e.state==='telegraph'?'#ff9d5f':'#ffcf72';glow(g,x,y,11,c,.36);
    for(const dx of [-4,1]){dot(g,x+dx,y,c,3,3);dot(g,x+dx,y,'#fff1b4',2,1);}
  }

  /* ---------- A queda: tomba, repousa e se desfaz em fagulhas da própria cor ---------- */
  const DOWN=.4,REST=.62,GONE=1.15;
  const EMBER={cascudo:['#86c8b4','#4f9c98','#ec8a48','#cdeed2'],mariposa:['#b99ad4','#8a6ab8','#ffc050','#f0e6d2'],ninho:['#ec9ca4','#c86288','#ffd8cc','#96386e'],larva:['#f6a8a4','#dc6c86','#ffdccc','#a83c66'],
    espinheiro:['#93bf66','#5c9354','#c4955a','#d4e892'],caramujo:['#ea7268','#b23a52','#ffcc6c','#c490d8'],escudeiro:['#a0b0b8','#6d7f94','#b83044','#d8e0da'],ourico:['#c8894a','#8a5a30','#d8c070','#6f7a3a'],fagulha:['#ffc45c','#f0782a','#4a4242','#8c2018'],cincerro:['#8aa070','#4e7a5c','#c8a860','#2c4438'],boneco:['#e4f0f8','#a8c0d4','#58708f','#d2541c'],apagavelas:['#4a5484','#2c3258','#ffb45c','#8fd0f0'],calado:['#6676a4','#435080','#9ce0f0','#eaf4f6'],novico:['#6a6488','#4c466a','#8ad4f4','#c89a52'],badalo:['#cc9c58','#9a6e42','#f0d08c','#468472'],coruja:['#ccb898','#7c6860','#f0a83c','#b83a48'],flamula:['#d8684c','#6ca4d4','#e8c05c','#6cc09c'],estrela:['#ffd070','#f8903c','#948ca4','#fff8d8'],nevoa:['#84acd0','#bcdcec','#f0fcff','#5478ac'],fiandeira:['#b49cf4','#7c5cd0','#e4dcff','#5a3a8c'],sincelo:['#9cd8ea','#58a4cc','#e8fbff','#2e70a4'],lebre:['#f0faff','#8eaec6','#5c789c','#9ce0f0'],esporeira:['#f0a8ac','#cf6f94','#ffc050','#93bf66'],eco:['#a474c4','#74469c','#4ce0c0','#f6ecc8'],sentinela:['#9db4ac','#6b8890','#74e6d6','#f8dc9c']};
  function fall(e,w,p){
    const list=w.fallen||(w.fallen=[]);if(list.some(c=>c.id===e.id&&c.room===w.room&&w.time-c.at<GONE))return;
    list.push({type:e.type,id:e.id,x:e.x,y:e.y,air:e.type==='mariposa'?(e.fly??20)-20:0,flip:!!p.flip,at:w.time,room:w.room});
  }
  function fallen(w){if(!w.fallen?.length)return[];return w.fallen=w.fallen.filter(c=>c.room===w.room&&w.time-c.at<GONE&&w.time>=c.at);}
  function drawFallen(g,q,w,c,reduced){
    if(!Sheets.load(c.type).ready)return;
    const a=ATLAS[c.type],[from,count]=a.clips.dying,t=w.time-c.at,n=from+Math.min(count-1,Math.floor(t/DOWN*count)),gone=clamp((t-REST)/(GONE-REST)),y=q.y-c.air*(1-clamp(t/DOWN));
    shadow(g,q.x,q.y,SHADE[c.type]*(1-gone));
    if(!gone){Sheets.blit(g,c.type,n,q.x+(!reduced&&t<.14?(Math.floor(t*40)%2?1:-1):0),y,c.flip,t<.06?'white':'sheet');return;}
    const top=q.y-a.h*.62,line=u=>top+a.h*.8*u,cut=line(gone);
    g.save();g.beginPath();g.rect(q.x-a.w,cut,a.w*2,a.h);g.clip();Sheets.blit(g,c.type,n,q.x,y,c.flip);g.restore();
    if(reduced)return;
    g.save();for(let i=0;i<30;i++){const b=hash(i+c.id)*.8,v=gone-b;if(v<0||v>.34)continue;const k=v/.34;g.globalAlpha=1-k;dot(g,q.x+(hash(i*3)-.5)*a.w*.7+Math.sin(i+v*18)*3,line(b)-k*22,EMBER[c.type][i%4],i%4?1:2);}g.restore();
  }

  const POSE={mariposa:'flap',larva:'crawl',eco:'float'},pose=t=>POSE[t]||'idle';
  const portrait=(g,type,size)=>has(type)&&Sheets.portrait(g,type,size,pose(type));
  // Recorte de 24 px para a fila de turnos: canto do rosto medido a partir dos pés.
  const HEAD={cascudo:[8,-34],mariposa:[-12,-44],espinheiro:[14,-34],caramujo:[6,-34],escudeiro:[-9,-57],ourico:[7,-25],fagulha:[-12,-46],cincerro:[-11,-33],boneco:[-12,-60],apagavelas:[-12,-66],lebre:[4,-38],calado:[-9,-68],sincelo:[-12,-48],fiandeira:[-11,-67],novico:[-10,-70],badalo:[-13,-39],coruja:[-10,-50],flamula:[8,-30],estrela:[-12,-32],nevoa:[8,-46],esporeira:[-12,-37],eco:[-12,-42],sentinela:[-12,-39],ninho:[-12,-42],larva:[6,-20]};
  function face(g,type){const im=Sheets.cell(type,pose(type));if(!im)return false;const [x,y]=HEAD[type];g.save();g.translate(24,0);g.scale(-1,1);g.drawImage(im,im.anchor[0]+x,im.anchor[1]+y,24,24,0,0,24,24);g.restore();return true;}
  root.AuroraMonsterArt={falsos,TYPES,has,load,draw,eyes,fallen,drawFallen,portrait,face,pick};
})(window);

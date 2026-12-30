// Cume da montanha (Capítulo IV): corda, constelação, rastro, estátuas e a Guardiã; Flâmula, Estrela Caída e Névoa de Três.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const Mo=require('../dist/isometrico/chapter-mountain.js'),S=require('../dist/isometrico/peak-room.js'),Rg=require('../dist/isometrico/peak-rules.js'),Bo=require('../dist/isometrico/peak-boss.js');
const DT=1/60,abre=(lugar,vazia=true)=>{const w=C.createWorld(7);w.prototype='montanha';w.lugar=lugar;M.prepare(w);if(vazia)w.enemies=[];w.events=[];w.fx=[];w.grace=0;Mo.enter(w);return w;};
const passa=(w,s,f)=>{for(let i=0;i<Math.round(s/DT);i++){w.hero.hp=w.hero.maxHp;f?.(i);w.time+=DT;Mo.update(w,DT);}},viu=(w,t)=>w.events.some(e=>e.type===t),conta=(w,t)=>w.events.filter(e=>e.type===t).length;
const luta=(w,s,f)=>{const E=w.events.slice();for(let i=0;i<Math.round(s/DT);i++){w.hero.hp=w.hero.maxHp;w.hitstop=0;f?.(i);C.step(w,{move:{x:0,y:0}},DT);E.push(...w.events);w.events=[];Mo.update(w,DT);E.push(...w.events);w.events=[];}w.events=E;};
const usa=w=>{const a=Mo.target(w);assert.ok(a,'nada para usar em '+w.hero.x+','+w.hero.y);a.act();};
const bate=(w,p)=>{const h=w.hero;Object.assign(h,{x:p.x,y:p.y+26,state:'attack',t:.1,attackStep:{windup:.05,active:.1,reach:26},attackDir:{x:0,y:-1}});passa(w,DT);Object.assign(h,{state:'move',t:0,attackStep:null});passa(w,DT);};
const da=(w,k,n)=>w.room.props.find(p=>p.kind===k&&(n===undefined||p.n===n)),porta=d=>({x:D.DOOR[d].x+({e:-18,w:18}[d]||0),y:D.DOOR[d].y+({s:-18,n:18}[d]||0)});
// Anda de verdade, na velocidade dela, por um caminho livre.
const anda=(w,x,y,f)=>{const h=w.hero;let L=D.findPath(w.room,h,{x,y},6),n=0;while(Math.hypot(h.x-x,h.y-y)>2&&n++<1500){while(L.length>1&&Math.hypot(L[0].x-h.x,L[0].y-h.y)<4)L.shift();const q=D.clear(w.room,h.x,h.y,x-h.x,y-h.y,6,true)?{x,y}:L[0]||{x,y},dx=q.x-h.x,dy=q.y-h.y,m=Math.hypot(dx,dy)||1,v=Math.min(m,105*DT),p=D.sweep(w.room,h.x,h.y,dx/m*v,dy/m*v,6,true);h.x=p.x;h.y=p.y;h.aimDir={x:dx/m,y:dy/m};h.moving=true;passa(w,DT);f?.();}h.moving=false;return Math.hypot(h.x-x,h.y-y)<=2;};

test('cume: ninguém nasce preso, em porta nenhuma, e nenhum monstro nasce em cima de nada',()=>{
 for(const id in S.SALAS){const w=abre(id,false),room=w.room;assert.equal(room.id,id);assert.ok(!D.blockedLocal(room,w.hero.x,w.hero.y,6,true),id+': nasce presa');
  const largo={...room,exitLocks:null,props:room.props.map(p=>p.tranca?{...p,broken:true}:p)};
  for(const d of Object.keys(room.doors)){const p=porta(d);let livres=0;for(let i=0;i<16;i++)if(!D.blockedLocal(largo,p.x+Math.cos(i*Math.PI/8)*20,p.y+Math.sin(i*Math.PI/8)*20,6,true))livres++;assert.ok(livres>=8,id+': porta apertada '+d+' '+livres);}
  for(const s of room.spawns)assert.ok(!D.blockedLocal(room,s.x,s.y,9,false),`${id}: ${s.type} preso em ${s.x},${s.y}`);
  const de=porta(Object.keys(room.doors).find(d=>!room.exitLocks?.[d]));for(const p of room.props.filter(p=>['chest','pedestal','hallBraseiro','hallEstrela','hallRolo','hallArgola'].includes(p.kind)))assert.ok(id==='rastro'||[...Array(16)].map((_,i)=>({x:p.x+Math.cos(i*.3927)*((p.r||12)+16),y:p.y+Math.sin(i*.3927)*((p.r||12)+16)})).some(q=>!D.blockedLocal(room,q.x,q.y,6,false)&&D.findPath(room,de,q,6).length),id+': '+p.kind+' '+p.x);}
});
test('crista: só uma ordem de estacas cabe na corda, e andando ela se cumpre',()=>{
 const O=S.ordens();assert.ok(O[0][0]<S.CORDA.L);assert.ok(O[1][0]>S.CORDA.L+20,'a segunda ordem quase cabe');
 // procura andando em grade: do rolo até a argola com todas as estacas abraçadas
 const G=16,livre=(x,y)=>x>52&&x<628&&y>84&&y<488&&S.dist(S.FENDA,x,y)>20&&!S.CORDA.estacas.some(q=>S.reta(q,[x,y])<11),ch=(x,y,p)=>x+','+y+'|'+p.map(q=>q[0]+(q[1]>0?'+':'-')).join('');
 const x0=S.CORDA.rolo[0]+16,y0=S.CORDA.rolo[1];let F=[{x:x0,y:y0,p:[],de:null}],fim=null;const V=new Set([ch(x0,y0,[])]);
 while(F.length&&!fim){const N=[];for(const e of F){for(const [dx,dy]of[[G,0],[-G,0],[0,G],[0,-G]]){const x=e.x+dx,y=e.y+dy;if(!livre(x,y))continue;const p=S.enrola(e.p.map(q=>[...q]),[e.x,e.y],[x,y]);if(S.gasta(p,[x,y])>S.CORDA.L-2)continue;const c=ch(x,y,p);if(V.has(c))continue;V.add(c);const f={x,y,p,de:e};if(S.reta([x,y],S.CORDA.argola)<28&&Rg.abraca(p)){fim=f;break;}N.push(f);}if(fim)break;}F=N;}
 assert.ok(fim);assert.equal(fim.p.map(q=>q[0]).join(''),O[0][1].join(''));const P=[];for(let e=fim;e;e=e.de)P.unshift([e.x,e.y]);
 const w=abre('crista'),h=w.hero,N=w.room.neve;[h.x,h.y]=P[0];usa(w);assert.ok(N.fio);for(const [x,y]of P)for(let k=0;k<3;k++){h.x+=(x-h.x)/(3-k);h.y+=(y-h.y)/(3-k);passa(w,DT);}
 assert.ok(N.fio,'a corda soltou no caminho');usa(w);assert.ok(N.preso);passa(w,2);assert.ok(da(w,'hallLajeGelo').broken);assert.ok(!w.room.exitLocks.e);
});
test('crista: a corda segura quem passa do comprimento, e frouxa ela não prende nada',()=>{
 const w=abre('crista'),h=w.hero,N=w.room.neve;Object.assign(h,{x:S.CORDA.rolo[0]+20,y:S.CORDA.rolo[1]});usa(w);assert.ok(anda(w,574,210));assert.ok(N.fio);usa(w);assert.ok(!N.preso&&viu(w,'cordaFrouxa'));
 const v=abre('crista'),f=v.hero;Object.assign(f,{x:130,y:440});usa(v);const L=S.CORDA.L;S.CORDA.L=200;for(let i=0;i<240;i++){f.x+=1.5;passa(v,DT);}S.CORDA.L=L;assert.ok(v.room.neve.fio,'soltou à toa');assert.ok(f.x<S.CORDA.rolo[0]+203);assert.ok(viu(v,'cordaAcaba'));assert.ok(!D.blockedLocal(v.room,f.x,f.y,6,true));
});
test('mirante: o espelho mostra as pedras ao contrário e as três figuras abrem a saída',()=>{
 const [a]=S.CEU.espelho;for(let n=0;n<7;n++)assert.ok((S.CEU.pedras[n][0]-a)*(S.reflexo(n)[0]-a)<=0);
 const w=abre('mirante'),N=w.room.neve;for(const Q of S.CEU.figuras){let ult=-1;for(const [p,q]of Q){if(ult!==p){if(ult>=0)bate(w,da(w,'hallEstrela',ult));bate(w,da(w,'hallEstrela',p));}bate(w,da(w,'hallEstrela',q));ult=q;}passa(w,1.7);}
 assert.equal(N.figura,3);assert.ok(!viu(w,'ceuErra'));passa(w,2);assert.ok(!w.room.exitLocks.n);
 const v=abre('mirante');bate(v,da(v,'hallEstrela',0));bate(v,da(v,'hallEstrela',1));assert.ok(viu(v,'ceuErra'));passa(v,1.3);assert.equal(v.enemies[0]?.type,'estrela');assert.equal(v.room.neve.figura,0);
});
test('rastro: um corpo só não abre nada; com os dois rastros a Aurora atravessa',()=>{
 const w=abre('rastro'),h=w.hero,N=w.room.neve,R=S.RASTRO,pe=i=>R.lajes[i],cr=i=>({x:R.cristais[i][0],y:R.cristais[i][1]});
 h.x=250;h.y=540;bate(w,cr(0));assert.equal(N.grava?.n,0);assert.ok(anda(w,...pe(0)));passa(w,R.grava+.2);assert.ok(N.rastros[0]);
 // segundo rastro: espera a comporta que o primeiro abre, passa e pára na laje do oeste
 assert.ok(anda(w,540,496));const espera=()=>{const T0=N.rastros[0].passos.length*R.passo,u=(w.time-N.rastros[0].at)%(T0+R.espera);return u<2.2||u>3.2;};for(let i=0;i<2400&&espera();i++)passa(w,DT);
 bate(w,cr(1));assert.equal(N.grava?.n,1);assert.ok(anda(w,310,432));for(let i=0;i<600&&!da(w,'hallComporta',0).broken;i++)passa(w,DT);assert.ok(anda(w,...pe(1)),'não chegou à laje');while(N.grava)passa(w,DT);assert.ok(N.rastros[1]);
 assert.ok(!N.trava);assert.ok(h.y<400&&h.y>240);assert.ok(anda(w,...pe(2)));for(let i=0;i<60*30&&!N.trava;i++)passa(w,DT);assert.ok(N.trava,'as duas lajes nunca desceram juntas');passa(w,1);assert.ok(anda(w,70,150));
});
test('rostos: a estátua só anda sem ser vista, e levada pelo caminho certo ocupa o nicho',()=>{
 const w=abre('rostos'),h=w.hero,N=w.room.neve,p=da(w,'hallSemRosto',0);Object.assign(h,{x:200,y:380,aimDir:{x:-1,y:.5}});const x0=p.x;passa(w,2);assert.equal(p.x,x0,'andou sendo vista');h.aimDir={x:1,y:-.5};passa(w,.5);assert.ok(Math.hypot(p.x-x0,p.y-440)>20);
 h.aimDir={x:-1,y:.5};const q=[p.x,p.y];passa(w,1);assert.deepEqual([p.x,p.y],q);h.aimDir={x:1,y:-.5};for(let i=0;i<300&&p.estado!=='volta';i++)passa(w,DT);assert.equal(p.estado,'volta');assert.ok(viu(w,'rostoToca'));
 // resolve: põe-se do outro lado de cada nicho, de costas para a estátua
 const v=abre('rostos'),V=v.room.neve,H=v.hero;for(const [n,i]of[[2,0],[3,1],[1,2]]){const e=da(v,'hallSemRosto',n);if(e.estado==='nicho')continue;const [nx,ny]=S.ROSTOS.nichos[i];let ok=false;for(let t=0;t<2400&&!ok;t++){const a=Math.atan2(ny-e.y,nx-e.x),m=Math.hypot(nx-e.x,ny-e.y);Object.assign(H,{x:nx+Math.cos(a)*46,y:ny+Math.sin(a)*46,aimDir:{x:Math.cos(a),y:Math.sin(a)}});if(m>120)Object.assign(H,{x:e.x+Math.cos(a)*70,y:e.y+Math.sin(a)*70});passa(v,DT);ok=e.estado==='nicho';}assert.ok(ok,'estátua '+n);}
 assert.ok(V.completa);passa(v,2);assert.ok(!v.room.exitLocks.n);
});
const criatura=(tipo,x=330,y=300)=>{const w=abre('mirante'),e=C.spawnEnemy({type:tipo,x,y},901);w.enemies=[e];e.awake=true;e.state='chase';e.t=.3;Object.assign(w.hero,{x:x+110,y,state:'move',invul:0});return[w,e];};
test('Flâmula: atravessa, amarra os passos e cai como pano; no chão, sofre mais',()=>{
 const [w,e]=criatura('flamula');const V=new Set();luta(w,9,()=>V.add(e.state));for(const s of['arma','bote','pano','chase'])assert.ok(V.has(s),s);assert.ok(viu(w,'flamulaAmarra'));e.state='pano';e.t=0;const a=e.hp;C.damageEnemy(w,e,20,0,{x:1,y:0},{ambient:true});assert.equal(a-e.hp,27);
});
test('Estrela Caída: no céu nada a fere; cravada, um golpe a arremessa e ela estoura longe',()=>{
 const [w,e]=criatura('estrela'),V=new Set();let alto=false;luta(w,7,()=>{V.add(e.state);if(e.state==='paira'&&!alto){alto=true;assert.equal(C.damageEnemy(w,e,20,0,{x:1,y:0},{ambient:true}),false);}});for(const s of['sobe','paira','cai','cravada','apagada'])assert.ok(V.has(s),s);assert.ok(viu(w,'estrelaEstoura'));
 e.state='cravada';e.t=0;e.arremesso=null;Object.assign(w.hero,{x:e.x-20,y:e.y});const x=e.x;w.events=[];C.damageEnemy(w,e,20,0,{x:1,y:0},{ambient:true});luta(w,1);assert.ok(viu(w,'estrelaVoa')&&viu(w,'estrelaEstoura'));assert.ok(e.x-x>40);
});
test('Névoa de Três: ferida, vira três em volta da Aurora; achada, volta a ser uma',()=>{
 const [w,e]=criatura('nevoa');e.folga=0;C.damageEnemy(w,e,10,0,{x:1,y:0},{});assert.equal(e.state,'parte');assert.equal(C.damageEnemy(w,e,10,0,{x:1,y:0},{}),false);luta(w,.7);assert.ok(e.tres>0);const L=Rg.copias(w,e);assert.equal(L.length,2);for(const q of L)assert.ok(Math.abs(Math.hypot(q.x-w.hero.x,q.y-w.hero.y)-Math.hypot(e.x-w.hero.x,e.y-w.hero.y))<1e-6);
 C.damageEnemy(w,e,10,0,{x:1,y:0},{});assert.equal(e.tres,0);assert.equal(Rg.copias(w,e).length,0);
});
const chefe=()=>{const w=abre('geleira',false),e=Bo.vivo(w);w.bossState={phase:1,cast:null,next:3,summoned:0};return[w,e];};
test('Guardiã: as três fases usam todos os golpes e a Aurora nunca fica presa',()=>{
 const [w,e]=chefe(),V=new Set(),h=w.hero;let a=0;assert.ok(e.boss&&w.room.boss);
 for(const ph of[1,2,3]){if(ph>1)e.hp=Math.floor(e.maxHp*(3-ph+1)/3)-1;luta(w,ph===1?22:34,i=>{V.add(e.state);a+=.02;h.invul=0;if(h.state==='move'){const p=D.sweep(w.room,h.x,h.y,Math.cos(a)*1.4,Math.sin(a)*1.4,6,false);h.x=p.x;h.y=p.y;}assert.ok(!D.blockedLocal(w.room,h.x,h.y,5,false),'presa '+e.state);});assert.equal(w.bossState.phase,ph);}
 for(const s of['planca','lanca','pfenda','presa','pveu','veu','pfrio','frio','afunda','sumida','emerge','muda'])assert.ok(V.has(s),s);assert.ok(conta(w,'lancaCrava')>8);
});
test('Guardiã: a casca só cede à chama; o véu não alcança quem se abriga; o Grande Frio poupa quem tem fogo',()=>{
 const [w,e]=chefe(),N=w.room.neve,h=w.hero;w.bossState.phase=2;N.casca=1;e.state='idle';e.t=-99;let a=e.hp;C.damageEnemy(w,e,100,0,{x:1,y:0},{ambient:true});assert.ok(a-e.hp<=30);
 const f=da(w,'hallBraseiro');h.chama={room:w.room,casa:f};f.lit=false;Object.assign(h,{x:e.x+34,y:e.y+10});passa(w,1.1);assert.equal(N.casca,0);assert.ok(f.lit&&!h.chama);
 e.state='veu';e.t=0;N.vento={t:0,f:0};w.room.props.push(D.piece('hallLanca',e.x,e.y+80,{r:8,height:54,ate:1e9}));Object.assign(h,{x:e.x,y:e.y+104});passa(w,2.5);assert.ok(N.abrigo&&N.gelado===0);Object.assign(h,{x:e.x+90,y:e.y+40});passa(w,.5);assert.ok(!N.abrigo&&N.gelado>0);
 N.vento=null;w.bossState.phase=3;Object.assign(h,{x:f.x+30,y:f.y,frio:0});assert.ok(Bo.aquecido(w));Object.assign(h,{x:350,y:400});assert.ok(!Bo.aquecido(w));
 for(let i=0;i<6;i++){e.state='pfrio';e.t=1;w.enemies=[e];luta(w,.05);assert.ok(w.room.props.some(p=>p.kind==='hallBraseiro'&&p.lit),'apagou tudo');}
});

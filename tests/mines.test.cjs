// Minas da Montanha do Silêncio (Capítulo IV): a queda no gelo negro, a masmorra do fundo e a volta.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const Mo=require('../dist/isometrico/chapter-mountain.js'),S=require('../dist/isometrico/mine-rooms.js'),Rg=require('../dist/isometrico/mine-rules.js');
const DT=1/60,abre=(lugar,vazia=true)=>{const w=C.createWorld(7);w.prototype='montanha';w.lugar=lugar;M.prepare(w);if(vazia)w.enemies=[];w.events=[];w.fx=[];return w;};
const passa=(w,s)=>{for(let i=0;i<Math.round(s/DT);i++){w.time+=DT;Mo.update(w,DT);}};
const luta=(w,s,f)=>{for(let i=0;i<Math.round(s/DT);i++){w.hero.hp=w.hero.maxHp;f?.();C.step(w,{move:{x:0,y:0}},DT);}};
const porta=(room,d)=>({x:D.DOOR[d].x+({e:-18,w:18}[d]||0),y:D.DOOR[d].y+({s:-18,n:18}[d]||0)});

test('minas: ninguém nasce preso e tudo o que se usa pode ser alcançado',()=>{
 for(const id in S.ROOMS){if(S.ROOMS[id].ilha)continue;const w=abre(id),room=w.room;assert.equal(room.id,id);assert.ok(!D.blockedLocal(room,w.hero.x,w.hero.y,6,true),id+': nasce presa');
  const largo={...room,exitLocks:null,props:room.props.map(p=>p.tranca?{...p,broken:true}:p)};
  const andar=y=>{if(room.neve?.poco)Object.assign(room.neve,{alt:y,feito:y>0});}; // o elevador encosta numa laje de cada vez
  for(const d of Object.keys(room.doors)){andar(d==='n'?6:0);const p=porta(room,d);let livres=0;for(let i=0;i<16;i++)if(!D.blockedLocal(largo,p.x+Math.cos(i*Math.PI/8)*20,p.y+Math.sin(i*Math.PI/8)*20,6,true))livres++;assert.ok(livres>=8,id+': porta apertada '+d);}
  for(const s of [...room.spawns,...(room.neve.ondas||[]).flat().map(([type,x,y])=>({type,x,y}))])assert.ok(!D.blockedLocal(room,s.x,s.y,9,false),`${id}: ${s.type} preso em ${s.x},${s.y}`);
  if(room.neve.poco){andar(0);continue;} // o resto do poço está em shaft.test.cjs
  if(room.neve.ninho)room.props.find(p=>p.vao).broken=true; // com a laje no lugar
  const de=room.neve.queda?{x:room.neve.queda[0],y:room.neve.queda[1]}:{x:w.hero.x,y:w.hero.y};assert.ok(!D.blockedLocal(room,de.x,de.y,6,true),id+': chegada presa');
  for(const p of room.props.filter(p=>['hallBraseiro','chest','pedestal','hallLaje'].includes(p.kind))){
   const perto=[...Array(16)].map((_,i)=>({x:p.x+Math.cos(i*Math.PI/8)*(p.r+20),y:p.y+Math.sin(i*Math.PI/8)*(p.r+20)})).filter(q=>!D.blockedLocal(room,q.x,q.y,6,false));assert.ok(perto.some(q=>D.findPath(room,de,q,6).length),`${id}: ${p.kind} fora do alcance`);}
 }
 assert.ok(!D.blockedLocal(abre('negro').room,Rg.MARGEM.x,Rg.MARGEM.y,6,true));
});
test('gelo negro: andar trinca o gelo, ele cede e leva ao fundo; antes disso não há como atravessar',()=>{
 const w=abre('negro'),h=w.hero;Object.assign(h,{x:300,y:440});let y=440;for(let i=0;i<60*8&&!w.viagem;i++){if(w.room.neve.racha===undefined){y-=1.4;h.y=y;}w.time+=DT;Mo.update(w,DT);}
 assert.equal(w.viagem?.sala,'fundo');assert.equal(w.viagem.filme,'queda');assert.ok(h.y>S.PLACAS.y,'cede antes da outra margem');assert.ok(w.events.filter(e=>e.type==='geloEstala').length>=2);
});
test('volta ao lago: há poucos caminhos, a placa pisada afunda e só quem passa por todas ergue a grade',()=>{
 const {w:W,h:H}=S.PLACAS,cel=[];for(let k=0;k<W*H;k++)if(S.existe(k))cel.push(k);
 const viz=k=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[k%W+a,Math.floor(k/W)+b]).filter(([i,j])=>i>=0&&j>=0&&i<W&&j<H).map(([i,j])=>j*W+i).filter(S.existe);
 const sol=[],V=new Set(),go=(k,p)=>{V.add(k);p.push(k);if(p.length===cel.length){if(k<W)sol.push([...p]);}else for(const q of viz(k))if(!V.has(q))go(q,p);V.delete(k);p.pop();};
 for(const k of cel)if(k>=W*(H-1))go(k,[]);assert.ok(sol.length>=1&&sol.length<=3,'caminhos: '+sol.length);
 const w=abre('negro'),h=w.hero,N=()=>w.room.neve,vai=(x,y)=>{Object.assign(h,{x,y,state:'move'});passa(w,.15);};
 Rg.parte(w.room);h.x=300;h.y=452;passa(w,.2);
 const P=sol[0].map(S.centro);vai(...P[0]);vai(...P[1]);assert.ok(N().gelo[sol[0][0]].afunda);passa(w,1);assert.ok(D.blockedLocal(w.room,...P[0],6,true),'a placa afundou');assert.ok(!D.blockedLocal(w.room,...P[1],6,true));
 vai(...P[0]);assert.ok(Math.hypot(h.x-Rg.MARGEM.x,h.y-Rg.MARGEM.y)<20,'na água, volta à margem');assert.ok(N().gelo.filter(Boolean).every(q=>!q.afunda),'o gelo se refaz');
 h.hp=h.maxHp;passa(w,.3);for(const p of P)vai(...p);assert.ok(N().todas);assert.ok(w.room.exitLocks.n);vai(434,130);passa(w,2);assert.ok(N().resolvido);const g=w.room.props.find(p=>p.kind==='hallGrade');assert.ok(g.broken);
});
test('Calado: persegue no escuro, a luz o vira em pedra invulnerável e um Sincelo o racha',()=>{
 const w=abre('fundo'),h=w.hero;w.grace=0;Object.assign(h,{x:420,y:200});const e=C.spawnEnemy({type:'calado',x:330,y:300},900);w.enemies=[e];luta(w,1.2,()=>{h.x=420;h.y=200;});
 assert.ok(Math.hypot(e.x-330,e.y-300)>20,'anda no escuro');assert.ok(C.damageEnemy(w,e,10,0,{x:1,y:0})!==false);
 h.chama={room:w.room,casa:w.room.props.find(p=>p.fogo==='luz')};Object.assign(e,{x:380,y:200,state:'chase'});luta(w,.1);assert.equal(e.state,'pedra');const hp=e.hp,x=e.x;C.damageEnemy(w,e,40,0,{x:1,y:0});assert.equal(e.hp,hp);luta(w,1);assert.equal(e.x,x);
 h.chama=null;luta(w,1);assert.notEqual(e.state,'pedra');
 e.state='pedra';h.chama={room:w.room,casa:w.room.props.find(p=>p.fogo==='luz')};const s=C.spawnEnemy({type:'sincelo',x:e.x+4,y:e.y},901);Object.assign(s,{state:'cai',t:.18,awake:true});w.enemies.push(s);h.invul=9;luta(w,.1);assert.equal(s.state,'preso');assert.ok(e.hp<hp,'o Sincelo racha a pedra');
});
test('Sincelo: no teto nada o fere; crava, fica à mercê e sobe de novo',()=>{
 const w=abre('fundo'),h=w.hero;w.grace=0;const e=C.spawnEnemy({type:'sincelo',x:430,y:200},900);w.enemies=[e];const viu=new Set();
 for(let i=0;i<60*7;i++){h.hp=h.maxHp;Object.assign(h,{x:400,y:200,state:'move'});C.step(w,{move:{x:0,y:0}},DT);if(e.state==='pende'&&!viu.has('pende'))assert.equal(C.damageEnemy(w,e,20,0,{x:1,y:0}),false);if(e.state==='preso'&&!viu.has('preso')){const a=e.hp;C.damageEnemy(w,e,10,0,{x:1,y:0});assert.ok(e.hp<a);}viu.add(e.state);}
 for(const s of ['pende','treme','cai','preso','sobe'])assert.ok(viu.has(s),'faltou '+s);
});
test('O Fundo: a Aurora não pesa o bastante; um Calado de pedra sobre a laje abre a grade',()=>{
 const w=abre('fundo'),h=w.hero,L=S.LAJE,g=()=>w.room.props.find(p=>p.kind==='hallGrade');Object.assign(h,{x:L.x,y:L.y});passa(w,3);assert.ok(!g().broken);assert.ok(g().h[0]>.3&&g().h[0]<.6,'ela só a move um pouco');
 Object.assign(h,{x:200,y:400});const e=C.spawnEnemy({type:'calado',x:L.x,y:L.y},900);w.enemies=[e];e.state='chase';passa(w,2);assert.ok(!g().broken,'andando ele também é leve');
 e.state='pedra';passa(w,2);assert.ok(g().broken);assert.ok(!w.room.exitLocks.n);
 w.enemies=[];const b=abre('fundo');passa(b,5);assert.ok(b.enemies.some(e=>e.type==='calado'),'sempre há um Calado enquanto a grade está fechada');
 const f=b.room.props.find(p=>p.fogo==='laje');assert.ok(Math.hypot(f.x-L.x,f.y-L.y)+L.r<Rg.dados.calado.luz,'o fogo da laje alcança a laje inteira');
});
test('Sala do que Foi Guardado: duas ondas e, ao vencer, a volta ao lago partido',()=>{
 const w=abre('guardado'),h=w.hero;Object.assign(h,{x:320,y:300});passa(w,1);assert.equal(w.enemies.length,3);w.enemies=[];passa(w,2);assert.equal(w.enemies.length,4);w.enemies=[];passa(w,2);
 assert.equal(w.viagem?.sala,'negro');assert.equal(w.viagem.filme,'guardado');const v=w.viagem,r=[...w.floor.rooms.values()].find(r=>r.id==='negro');C.enterRoom(w,r,null);v.chega(w);Object.assign(h,v.onde);assert.ok(r.neve.quebrou);assert.ok(!D.blockedLocal(r,h.x,h.y,6,true));
});
test('Galeria dos Trilhos: a menor solução tem nove empurrões, a água apaga a chama levada na mão e a pedra fecha os canos',()=>{
 const V=S.VIA,Rl=require('../dist/isometrico/rail-rules.js'),viz={};for(const r of V.ramos){(viz[r.de]??=[]).push(r.para);(viz[r.para]??=[]).push(r.de);}
 const w=abre('trilhos'),em=Object.fromEntries(Rl.carros(w.room).map(c=>[c.carro,c.em])),k0=em.luz+[em.um,em.dois].sort().join(''),dist={[k0]:0},pai={},fila=[k0];let fim=null;
 while(fila.length&&!fim){const s=fila.shift(),[f,a,b]=s;if(f==='E'&&a==='A'&&b==='B'){fim=s;break;}const occ=[f,a,b];[f,a,b].forEach((x,i)=>{for(const y of viz[x])if(!occ.includes(y)){const n=[f,a,b];n[i]=y;const k=n[0]+[n[1],n[2]].sort().join('');if(!(k in dist)){dist[k]=dist[s]+1;pai[k]={s,x,y};fila.push(k);}}});}
 assert.equal(dist[fim],9);const passos=[];for(let k=fim;pai[k];k=pai[k].s)passos.unshift(pai[k]);
 w.room.props.find(p=>p.fogo==='porta').lit=true;
 for(const {x,y}of passos){const c=Rl.carros(w.room).find(c=>c.em===x),r=V.ramos.find(r=>r.de===x&&r.para===y||r.de===y&&r.para===x);w.room.neve.chaves[r.chave]=r.pos;Object.assign(w.hero,{x:350,y:440});assert.ok(Rl.empurra(w,c,r.de===x?1:-1));passa(w,3);assert.equal(c.em,y);assert.ok(!c.vai);}
 passa(w,4);assert.ok(w.room.neve.canos.every(v=>v===0));assert.ok(w.room.props.find(p=>p.kind==='hallCortina').broken);assert.ok(!w.room.exitLocks.e);
 const b=abre('trilhos'),p=b.room.props.find(p=>p.fogo==='oeste');p.lit=false;b.hero.chama={room:b.room,casa:p};Object.assign(b.hero,{x:V.agua,y:430});passa(b,.1);assert.equal(b.hero.chama,null);assert.ok(p.lit);
 const c=Rl.carros(b.room),um=c.find(q=>q.em==='E');b.room.neve.chaves[2]=1;Rl.empurra(b,um,-1);assert.equal(b.room.neve.chaves[2],0,'quem vem do ramal muda a agulha');passa(b,3);const x=c.find(q=>q.em==='X');Rl.empurra(b,x,-1);passa(b,4);assert.equal(x.em,'X','bate no que está parado e volta');
});
test('Câmara dos Ecos: a resposta é de trás para a frente e o erro derruba Sincelos',()=>{
 const Rl=require('../dist/isometrico/rail-rules.js'),w=abre('ecos');Object.assign(w.hero,{x:300,y:300});const N=w.room.neve;
 Rl.toca(w,N.frases[0][0]);passa(w,1);assert.ok(w.enemies.some(e=>e.type==='sincelo'));assert.equal(N.frase,0);w.enemies=[];
 N.frases.forEach((f,i)=>{for(const n of [...f].reverse())assert.ok(Rl.toca(w,n));assert.equal(N.frase,i+1);passa(w,6);});assert.ok(w.room.props.find(p=>p.kind==='hallGrade').broken);assert.ok(!w.room.exitLocks.n);
});
test('Salão dos Reflexos: os três pares de selos podem ser alcançados juntos, e a vela desfaz a imagem',()=>{
 const E=S.ESP,W=E.w,H=E.h,L=E.ela.join(''),Q=E.outra.join(''),n=W*H,d=new Map(),f=[];
 for(let i=0;i<n;i++){const x=i%W,y=Math.floor(i/W),b=y*W+W-1-x;if((x===0||x===W-1||y===0||y===H-1)&&L[i]==='.'&&Q[b]==='.'){d.set(i*n+b,0);f.push(i*n+b);}}
 for(let i=0;i<f.length;i++){const a=Math.floor(f[i]/n),b=f[i]%n;for(const [x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const ax=a%W+x,ay=Math.floor(a/W)+y,bx=b%W-x,by=Math.floor(b/W)+y;if(ax<0||ay<0||ax>=W||ay>=H)continue;let p=ay*W+ax;if(L[p]==='#')p=a;let q=by*W+bx;if(bx<0||by<0||bx>=W||by>=H||Q[q]==='#')q=b;if(Q[q]==='*')continue;const k=p*n+q;if(!d.has(k)){d.set(k,d.get(f[i])+1);f.push(k);}}}
 assert.deepEqual(E.pares.map(([a,b])=>d.get(a*n+b)),[9,14,19]);
 const w=abre('reflexos'),h=w.hero,N=w.room.neve;Object.assign(h,{x:178,y:370});passa(w,.1);assert.ok(N.imagem);assert.ok(Math.abs(N.imagem.x-442)<1);h.x+=10;h.y-=8;passa(w,.05);assert.ok(Math.abs(N.imagem.x-432)<1&&Math.abs(N.imagem.y-362)<1,'espelhada');
 const [vx,vy]=S.casaE(16+12,true);Object.assign(N.imagem,{x:vx+20,y:vy,px:h.x,py:h.y});assert.ok(D.blockedLocal(w.room,440,250,6,true),'a Aurora não entra na água');
 Object.assign(h,{x:310,y:432});passa(w,.1);assert.equal(N.imagem,null);
 for(let i=0;i<3;i++){const A=S.casaE(E.pares[i][0]),B=S.casaE(E.pares[i][1],true);Object.assign(h,{x:A[0],y:A[1]});N.veto=false;N.imagem={x:B[0],y:B[1],desde:0,px:A[0],py:A[1]};passa(w,.5);assert.equal(N.par,i+1);N.imagem=null;Object.assign(h,{x:310,y:432});passa(w,.05);}
 passa(w,3);assert.ok(w.room.props.find(p=>p.kind==='hallCortina').broken);
});

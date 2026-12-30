// Mosteiro do Silêncio (Capítulo IV): sombras, sinos irmãos, os dois tempos e a procissão; Noviço Oco e Badalo.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const Mo=require('../dist/isometrico/chapter-mountain.js'),S=require('../dist/isometrico/abbey-room.js'),Rg=require('../dist/isometrico/abbey-rules.js');
const DT=1/60,abre=(lugar,vazia=true)=>{const w=C.createWorld(7);w.prototype='montanha';w.lugar=lugar;M.prepare(w);if(vazia)w.enemies=[];w.events=[];w.fx=[];Mo.enter(w);return w;};
const passa=(w,s,f)=>{for(let i=0;i<Math.round(s/DT);i++){w.hero.hp=w.hero.maxHp;f?.(i);w.time+=DT;Mo.update(w,DT);}},viu=(w,t)=>w.events.some(e=>e.type===t);
const luta=(w,s,f)=>{const E=[];for(let i=0;i<Math.round(s/DT);i++){w.hero.hp=w.hero.maxHp;f?.(i);C.step(w,{move:{x:0,y:0}},DT);E.push(...w.events);}w.events=E;};
const usa=w=>{const a=Mo.target(w);assert.ok(a,'nada para usar em '+w.hero.x+','+w.hero.y);a.act();};
// Um golpe dado de perto, na direção da peça.
const bate=(w,p,dx=0,dy=26)=>{const h=w.hero;Object.assign(h,{x:p.x+dx,y:p.y+dy,state:'attack',t:.1,attackStep:{windup:.05,active:.1,reach:26},attackDir:{x:-Math.sign(dx),y:-Math.sign(dy)}});passa(w,DT);Object.assign(h,{state:'move',t:0,attackStep:null});passa(w,DT);};
const da=(w,k,n)=>w.room.props.filter(p=>p.kind===k&&(n===undefined||p.n===n))[0],fogo=(w,id)=>w.room.props.find(p=>p.fogo===id);
const porta=d=>({x:D.DOOR[d].x+({e:-18,w:18}[d]||0),y:D.DOOR[d].y+({s:-18,n:18}[d]||0)});

test('mosteiro: ninguém nasce preso, em porta nenhuma, e nenhum monstro nasce em cima de nada',()=>{
 for(const id in S.SALAS){const w=abre(id),room=w.room;assert.equal(room.id,id);assert.ok(!D.blockedLocal(room,w.hero.x,w.hero.y,6,true),id+': nasce presa');
  const largo={...room,exitLocks:null,props:room.props.map(p=>p.tranca?{...p,broken:true}:p)};
  for(const d of Object.keys(room.doors)){const p=porta(d);let livres=0;for(let i=0;i<16;i++)if(!D.blockedLocal(largo,p.x+Math.cos(i*Math.PI/8)*20,p.y+Math.sin(i*Math.PI/8)*20,6,true))livres++;assert.ok(livres>=8,id+': porta apertada '+d+' '+livres);}
  for(const s of [...room.spawns,...(room.neve.ninhos||[]).map(([x,y])=>({type:'ninho',x,y}))])assert.ok(!D.blockedLocal(room,s.x,s.y,9,false),`${id}: ${s.type} preso em ${s.x},${s.y}`);}
});
test('penitentes: só uma combinação de braseiro e estátuas cobre os três olhos ao mesmo tempo',()=>{
 const {olhos,encaixes,fogos}=S.SOMBRA,sol=[];for(let b=0;b<fogos.length;b++)for(let m=0;m<8;m++)if(olhos.every(o=>encaixes.some((e,i)=>S.coberto(fogos[b],e[m>>i&1],o))))sol.push([b,m]);assert.deepEqual(sol,[[1,3]]);
});
test('penitentes: a chama certa e as estátuas certas adormecem os olhos e abrem o gelo do leste',()=>{
 const w=abre('penitentes'),N=w.room.neve,g=da(w,'hallCortina');
 for(const n of[0,1]){const p=da(w,'hallPenitente',n),de=[p.x,p.y];bate(w,p);passa(w,.8);assert.deepEqual([p.x,p.y],S.SOMBRA.encaixes[n][1]);assert.notDeepEqual(de,[p.x,p.y]);assert.ok(!D.blockedLocal(w.room,w.hero.x,w.hero.y,6,false));}
 passa(w,2);assert.ok(!N.dormem);const a=fogo(w,'p3'),b=fogo(w,'p1');Object.assign(w.hero,{x:a.x-24,y:a.y});usa(w);
 Object.assign(w.hero,{x:b.x,y:b.y+22});passa(w,1.6);assert.ok(!N.dormem,'a chama na mão treme demais');usa(w);passa(w,2);assert.ok(N.dormem);passa(w,3);assert.ok(g.broken);assert.ok(!w.room.exitLocks.e);
 for(const p of w.room.props.filter(p=>['hallBraseiro','hallPenitente','chest','pedestal'].includes(p.kind)))assert.ok([...Array(16)].map((_,i)=>({x:p.x+Math.cos(i*.3927)*((p.r||12)+16),y:p.y+Math.sin(i*.3927)*((p.r||12)+16)})).some(q=>!D.blockedLocal(w.room,q.x,q.y,6,false)&&D.findPath(w.room,{x:320,y:490},q,6).length),p.kind);
});
test('sinos irmãos: há tempo de ir de um ao outro, e só soando juntos eles abrem a grade',()=>{
 for(const Q of S.TOQUES)for(let i=1;i<Q.length;i++){const a=S.SINOS[Q[i-1][0]],b=S.SINOS[Q[i][0]],vai=Q[i-1][1]-Q[i][1],anda=(Math.hypot(a[0]-b[0],a[1]-b[1])-62)/105;assert.ok(vai>anda,`de ${Q[i-1][0]} a ${Q[i][0]}: ${vai} < ${anda}`);assert.ok(vai<anda+1.1);}
 const w=abre('irmaos'),N=w.room.neve;S.TOQUES.forEach((Q,k)=>{let t=0;for(let i=0;i<Q.length;i++){bate(w,da(w,'hallSinoIrmao',Q[i][0]));if(Q[i+1])passa(w,Q[i][1]-Q[i+1][1]);}passa(w,1.6);assert.equal(N.toque,k+1);});
 passa(w,2);assert.ok(da(w,'hallGrade').broken);assert.ok(!viu(w,'sinosErram'));
 const v=abre('irmaos');bate(v,da(v,'hallSinoIrmao',1));passa(v,2);assert.ok(viu(v,'sinosErram'));assert.equal(v.enemies[0].type,'badalo');assert.equal(v.room.neve.toque,0);
});
// Procura em largura sobre tudo o que se pode fazer no refeitório: tocar sinos, levar a chama, puxar a alavanca.
test('refeitório: de qualquer estado alcançável há como sair, e a saída pede os dois tempos',()=>{
 const LUGAR={0:[96,466],1:[350,270],2:[110,328],3:[520,158],alavanca:[78,258],lar:[576,240],saida:[392,146]};
 const monta=e=>{const w=abre('ontem'),N=w.room.neve;if(e.porta)Object.assign(da(w,'hallPortinha'),{abre:1,broken:true});fogo(w,'saida').lit=e.saida;fogo(w,'lar').lit=!e.saida&&!e.mao;
  for(let i=e.tempo===N.tempo?2:1;i--;){Rg.troca(w);w.enemies=[];}fogo(w,'saida').lit=e.saida;fogo(w,'lar').lit=!e.saida&&!e.mao;return w;};
 const chave=e=>JSON.stringify(e),sai=e=>{const w=monta(e);return !w.room.exitLocks.w&&D.findPath(w.room,{x:e.pos[0],y:e.pos[1]},{x:70,y:136},6).length>0;};
 const passos=e=>{const w=monta(e),vai=k=>{const q=LUGAR[k];return D.findPath(w.room,{x:e.pos[0],y:e.pos[1]},{x:q[0],y:q[1]},6).length>0||e.pos===q;},O=[];
  for(const n of[0,1,2,3])if(vai(n))O.push({...e,pos:LUGAR[n],tempo:e.tempo==='agora'?'antes':'agora',mao:false});
  if(e.tempo==='antes'){if(!e.porta&&vai('alavanca'))O.push({...e,pos:LUGAR.alavanca,porta:true});if(!e.mao&&!e.saida&&vai('lar'))O.push({...e,pos:LUGAR.lar,mao:true});}
  if(e.mao&&vai('saida'))O.push({...e,pos:LUGAR.saida,mao:false,saida:true});return O;};
 const ini={pos:[320,460],tempo:'agora',porta:false,mao:false,saida:false},V=new Map([[chave(ini),{e:ini,d:0,de:[]}]]),F=[ini];let menor=null;
 while(F.length){const e=F.shift(),v=V.get(chave(e));if(sai(e)){menor??=v.d;v.fim=true;continue;}for(const p of passos(e)){const k=chave(p);if(!V.has(k)){V.set(k,{e:p,d:v.d+1,de:[]});F.push(p);}V.get(k).de.push(chave(e));}}
 assert.equal(menor,9,'passos até a saída');
 const bom=new Set([...V].filter(([,v])=>v.fim).map(([k])=>k)),Q=[...bom];while(Q.length)for(const k of V.get(Q.pop()).de)if(!bom.has(k)){bom.add(k);Q.push(k);}
 assert.equal(bom.size,V.size,'há estado sem saída');
});
test('refeitório: a troca de tempo nunca prende a Aurora nem a passa para outra parte da sala',()=>{
 for(const antes of[false,true])for(let x=56;x<630;x+=22)for(let y=88;y<480;y+=22){const w=abre('ontem');if(antes){Rg.troca(w);w.enemies=[];}if(D.blockedLocal(w.room,x,y,6,false))continue;Object.assign(w.hero,{x,y});const z=S.zona(x,y);Rg.troca(w);assert.ok(!D.blockedLocal(w.room,w.hero.x,w.hero.y,6,false),x+','+y+' '+antes);assert.equal(S.zona(w.hero.x,w.hero.y),z);}
});
test('procissão: parado no frio volta-se à ilha; no lugar vago atravessa-se até a saída',()=>{
 const w=abre('procissao'),N=w.room.neve,h=w.hero;assert.ok(!D.blockedLocal(w.room,h.x,h.y,6,true));Object.assign(h,{x:520,y:420});passa(w,1.2);assert.ok(viu(w,'procissaoLeva'));assert.ok(Rg.abrigo(N,h.x,h.y)===0);
 // Uma Aurora paciente: espera na ilha até um caminho de vagas a levar à próxima, andando sempre à velocidade dela.
 h.x=S.ILHAS[0][0];h.y=S.ILHAS[0][1];let alvo=null;const vagas=j=>S.VOLTAS[j].vagas.map(i=>S.lugar(S.VOLTAS[j],i,N.rel[j])),V=T=>T*105/60;
 const ordem=[['v',0],['v',1],['i',1],['v',1],['v',2],['i',2]];let p=0;const n0=w.events.filter(e=>e.type==='procissaoLeva').length;
 for(let t=0;t<60*240&&!N.chegou;t++){const [k,j]=ordem[p],Q=k==='i'?[S.ILHAS[j]]:vagas(j),q=Q.map(([a,b])=>[a,b,Math.hypot(a-h.x,b-h.y)]).sort((a,b)=>a[2]-b[2])[0],perto=q[2]<(k==='i'?S.ILHAS[j][2]-4:8),ultimo=p&&ordem[p-1];
  let ir=q;if(!perto){const lim=k==='i'?S.ILHAS[j][2]+66:86;if(q[2]>lim){ir=!ultimo?null:ultimo[0]==='i'?null:vagas(ultimo[1]).map(([a,b])=>[a,b,Math.hypot(a-h.x,b-h.y)]).sort((a,b)=>a[2]-b[2])[0];}}
  else p++;
  if(ir&&ir[2]>.01){const v=Math.min(105/60,ir[2]);h.x+=(ir[0]-h.x)/ir[2]*v;h.y+=(ir[1]-h.y)/ir[2]*v;}h.hp=h.maxHp;w.time+=DT;Mo.update(w,DT);}
 assert.ok(N.chegou,'não chegou: etapa '+p);assert.equal(w.events.filter(e=>e.type==='procissaoLeva').length,n0);
});
test('Noviço Oco: o anel cala as técnicas; pular por cima dele salva; ferido três vezes, reaparece atrás',()=>{
 const w=abre('penitentes'),h=w.hero;w.grace=0;Object.assign(h,{x:320,y:300});const e=C.spawnEnemy({type:'novico',x:320,y:210},900);e.toca=0;e.state='chase';w.enemies=[e];luta(w,3,()=>{h.x=320;h.y=300;e.state==='chase'&&(e.t=Math.max(e.t,.3));});
 assert.ok(viu(w,'vozRouba'));assert.ok(h.mudo>0);const s=h.state;h.state='move';h.energy=99;w.events=[];h.invul=9;C.step(w,{move:{x:0,y:0},skill:'technique'},DT);assert.ok(viu(w,'semVoz'));assert.notEqual(h.state,'skill');
 const v=abre('penitentes');v.grace=0;const f=C.spawnEnemy({type:'novico',x:320,y:260},901);f.state='chase';v.enemies=[f];Object.assign(v.hero,{x:320,y:300,attackDir:{x:0,y:-1}});for(let i=0;i<3;i++)C.damageEnemy(v,f,10,0,{x:0,y:-1});luta(v,1.4);assert.ok(viu(v,'novicoCai'));assert.ok(viu(v,'novicoSurge'));assert.ok(f.y>v.hero.y,'às costas dela');
});
test('Badalo: o bronze não sente a espada; tombado, sente',()=>{
 const w=abre('penitentes'),h=w.hero;w.grace=0;const e=C.spawnEnemy({type:'badalo',x:320,y:240},900);e.state='chase';w.enemies=[e];Object.assign(h,{x:320,y:300});C.damageEnemy(w,e,50,0,{x:0,y:1});assert.ok(e.maxHp-e.hp<12);const hp=e.hp;
 for(let i=0;i<240&&e.state!=='tomba';i++){h.hp=h.maxHp;h.x=320;h.y=300;C.step(w,{move:{x:0,y:0}},DT);}assert.equal(e.state,'tomba');C.damageEnemy(w,e,50,0,{x:0,y:1});assert.ok(hp-e.hp>=60);
});
test('cada peça das salas grandes tem um dono só: nenhum arquivo de arte redesenha a de outro',()=>{
 const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'../dist/isometrico'),dono={},dobro=[];
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){const t=fs.readFileSync(path.join(dir,f),'utf8'),L=t.split('\n').filter(l=>/\b(?:D|DRAW)\[\w+\]\s*=(?!=)/.test(l)).join('\n'); // também as listas ['hallX','peça'] de D[k]=
  for(const k of new Set([...t.matchAll(/\b(?:D|DRAW)\.(hall\w+)\s*=(?!=)/g),...L.matchAll(/'(hall\w+)'/g)].map(m=>m[1]))){if(dono[k])dobro.push(`${k}: ${dono[k]} e ${f}`);dono[k]=f;}}
 assert.ok(Object.keys(dono).length>40);assert.deepEqual(dobro,[]);
});
// Procura em largura: cela da Aurora, lugar da lamparina (mão, suporte ou chão de uma cela) e alavanca. A coruja pode derrubar a lamparina a qualquer passo.
test('livraria: onze passos até a saída, e nenhum estado sem volta, nem com a lamparina derrubada',()=>{
 const MEIOS=[[135,370],[340,400],[540,400],[120,190],[330,180],[540,150]],w=abre('horas'),N=w.room.neve,P=w.room.props,porta=da(w,'hallPortinha'),alav=da(w,'hallAlavanca'),memo=new Map();
 const liga=(c,l,g)=>{const id=[c,l,g].join();if(memo.has(id))return memo.get(id);porta.broken=!!g;const O=new Set();
  if(l==='m'){ // carregando, a luz acompanha: cada vão se confere com ela bem ali
   for(const [a,b,x,y]of [[0,1,240,400],[1,2,440,400],[3,4,240,225],[0,3,120,280],[1,4,320,280],[2,5,540,280],[4,5,440,176]])if(c===a||c===b){Object.assign(N.lamp,{mao:true,s:-1});const v=x===240||x===440,de=v?[x+(c===a?-22:22),y]:[x,y+(c===a?22:-22)];Object.assign(w.hero,{x:de[0],y:de[1]});Mo.update(w,DT);const p=D.sweep(w.room,de[0],de[1],v?(c===a?44:-44):0,v?0:(c===a?-44:44),6,false);if(S.cela(p.x,p.y)===(c===a?b:a))O.add(c===a?b:a);}
  }else{const q=typeof l==='number'?S.SUPORTES[l]:MEIOS[+l[1]];Object.assign(N.lamp,{mao:false,s:-1,x:q[0],y:q[1]});Object.assign(w.hero,{x:MEIOS[c][0],y:MEIOS[c][1]});Mo.update(w,DT);for(let b=0;b<6;b++)if(b!==c&&D.findPath(w.room,{x:MEIOS[c][0],y:MEIOS[c][1]},{x:MEIOS[b][0],y:MEIOS[b][1]},6).length)O.add(b);}
  memo.set(id,O);return O;};
 const corre=queda=>{const ini=[1,0,0],V=new Map([[ini.join(),{d:0,de:[]}]]),F=[ini];let menor=null;
  while(F.length){const [c,l,g]=F.shift(),v=V.get([c,l,g].join()),O=[];if(c===5){menor??=v.d;v.fim=1;continue;}
   for(const b of liga(c,l,g))O.push([b,l,g]);const onde=l==='m'?c:typeof l==='number'?S.cela(...S.SUPORTES[l]):+l[1];
   if(l==='m'){S.SUPORTES.forEach((q,i)=>S.cela(...q)===c&&O.push([c,i,g]));if(c===S.cela(alav.x,alav.y)&&!g)O.push([c,l,1]);if(queda)O.push([c,'c'+c,g]);}else if(onde===c)O.push([c,'m',g]);
   for(const p of O){const k=p.join();if(!V.has(k)){V.set(k,{d:v.d+1,de:[]});F.push(p);}V.get(k).de.push([c,l,g].join());}}
  const bom=new Set([...V].filter(([,v])=>v.fim).map(([k])=>k)),Q=[...bom];while(Q.length)for(const k of V.get(Q.pop()).de)if(!bom.has(k)){bom.add(k);Q.push(k);}return{menor,ruim:[...V.keys()].filter(k=>!bom.has(k))};};
 const a=corre(false),b=corre(true);assert.equal(a.menor,11);assert.deepEqual(a.ruim,[]);assert.deepEqual(b.ruim,[]);
});
test('livraria: a luz que se move nunca prende a Aurora; sair e voltar devolve a lamparina',()=>{
 const w=abre('horas'),N=w.room.neve,h=w.hero;for(let x=52;x<632;x+=14)for(let y=84;y<474;y+=14){Object.assign(N.lamp,{mao:false,s:-1,x:285,y:245});Mo.update(w,DT);if(D.blockedLocal(w.room,x,y,6,false))continue;Object.assign(h,{x,y});N.lamp.mao=true;Mo.update(w,DT);assert.ok(!D.blockedLocal(w.room,h.x,h.y,6,false),x+','+y);Object.assign(N.lamp,{mao:false,x:590,y:430});Mo.update(w,DT);assert.ok(!D.blockedLocal(w.room,h.x,h.y,6,false),'sem luz '+x+','+y);}
 N.lamp.mao=true;h.x=340;h.y=460;Mo.enter(w);assert.equal(N.lamp.s,0);assert.ok(!N.lamp.mao);
});
test('Coruja-Muda: no escuro a espada não a encontra; o bote derruba a lamparina; pousada, ela sente',()=>{
 const w=abre('horas'),h=w.hero,N=w.room.neve;w.grace=0;Object.assign(h,{x:340,y:400});N.lamp.mao=true;const e=C.spawnEnemy({type:'coruja',x:420,y:330},900);w.enemies=[e];Mo.update(w,DT);
 assert.ok(!Rg.clara(w,{...e,x:430,y:320}));const hp=e.hp;N.lamp.mao=false;N.lamp.x=130;C.damageEnemy(w,e,40,0,{x:0,y:1});assert.equal(e.hp,hp);N.lamp.mao=true;
 let caiu=false;for(let i=0;i<60*12&&!caiu;i++){h.hp=h.maxHp;h.x=340;h.y=400;h.state='move';h.invul=0;C.step(w,{move:{x:0,y:0}},DT);Mo.update(w,DT);caiu=!N.lamp.mao;}assert.ok(caiu,'não derrubou');assert.ok(Math.hypot(N.lamp.x-340,N.lamp.y-400)<20);
 for(let i=0;i<120&&e.state!=='chao';i++){C.step(w,{move:{x:0,y:0}},DT);}assert.equal(e.state,'chao');assert.ok(!D.blockedLocal(w.room,e.x,e.y,7,false));const v=e.hp;C.damageEnemy(w,e,40,0,{x:0,y:1});assert.ok(e.hp<v);
});

/* ---------- Campanário do Grande Silêncio ---------- */
const quieta=w=>Object.assign(w.hero,{state:'move',running:false,moving:false,t:0,attackStep:null,invul:0,lift:0}),barulho=(w,x,y)=>{Object.assign(w.hero,{x,y,state:'attack',t:.1,attackStep:null});passa(w,DT);quieta(w);};
test('campanário: andar não faz barulho; correr, atacar e rolar chamam um sino onde o som esteve',()=>{
 const w=abre('campanario'),N=w.room.neve,h=w.hero;passa(w,2);Object.assign(h,{x:300,y:240,state:'move',moving:true,running:false});passa(w,2);assert.equal(N.queda,null);
 h.running=true;N.sino=9;N.dobrou=undefined;passa(w,.6);assert.ok(N.queda);quieta(w);Object.assign(h,{x:220,y:240});passa(w,1.2);assert.ok(viu(w,'sinoDespenca'));assert.equal(w.enemies.filter(e=>e.type==='badalo').length,1,'o sino que cai no chão acorda');
 w.enemies=[];N.espera=0;N.sino=9;barulho(w,300,240);const vida=()=>{w.hero.hp=80;w.hero.maxHp=100;};vida();for(let i=0;i<70;i++){w.time+=DT;Mo.update(w,DT);}assert.ok(w.hero.hp<80,'quem fica debaixo se fere');
 w.enemies=[];N.queda=null;N.espera=0;N.sino=DT;passa(w,DT*2);assert.ok(viu(w,'dobreMor'));barulho(w,300,240);assert.equal(N.queda,null,'o sino-mor cobre os outros sons');
});
test('campanário: um selo se parte onde ela está, os outros dois só pelas trompas; o portão pede os três ao mesmo tempo',()=>{
 const w=abre('campanario'),N=w.room.neve,h=w.hero,[A]=S.SELOS,[T1,T2]=S.TROMPAS.map(t=>t.p),toca=(x,y)=>{N.queda=null;N.espera=0;N.sino=9;N.dobrou=undefined;barulho(w,x,y);Object.assign(h,{x:70,y:300});passa(w,1.1);};
 toca(A[0]+18,A[1]);assert.ok(N.selos[0].t>0);toca(T1[0],T1[1]+26);assert.ok(N.selos[1].t>0);const antes=N.boca;N.boca=1;toca(T2[0],T2[1]+26);assert.ok(!(N.selos[2].t>0),'com a boca virada para si, o sino cai nela mesma');
 N.boca=2;assert.ok(!N.passou);toca(T2[0],T2[1]+26);assert.ok(N.passou);passa(w,2);assert.ok(da(w,'hallPortao').broken);assert.ok(D.findPath(w.room,{x:300,y:300},{x:640,y:314},6).length);
 const v=abre('campanario');v.room.neve.selos[0].t=.5;passa(v,.7);assert.ok(viu(v,'seloVolta'));
});
test('campanário: há tempo de sobra para os três selos andando, e só andando, mesmo esperando a trompa virar',()=>{
 const [A]=S.SELOS,[T1,T2]=S.TROMPAS.map(t=>t.p),anda=(a,b)=>Math.max(0,Math.hypot(a[0]-b[0],a[1]-b[1])-S.QUEDA.ouve)/105,Q=S.QUEDA,total=Q.cai+Q.pausa+anda(A,T1)+Q.cai+Q.pausa+anda(T1,T2)+Q.dobre+Q.abafa+Q.cai;assert.ok(total<Q.volta,total.toFixed(1)+' < '+Q.volta);
});

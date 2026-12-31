// Labirinto sem Luz (Capítulo V, em teste): troca dos quatro companheiros, reações dos elementos e os três enigmas.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),D=require('../dist/masmorra/dungeon.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const L=require('../dist/isometrico/lab-rules.js'),S=require('../dist/isometrico/lab-room.js'),Cia=require('../dist/isometrico/companion.js'),Pets=require('../dist/kalandra/pets.js');
const DT=1/60,none={move:{x:0,y:0}};
const abre=(lugar,seed=0)=>{const w=C.createWorld(7);w.prototype='labirinto';w.lugar=lugar;w.expeditionSeed=seed;M.prepare(w);Cia.equipe(w,[]);w.enemies=[];w.events=[];w.fx=[];L.enter(w);return w;};
const passa=(w,s)=>{for(let i=0;i<s*60;i++){w.hero.hp=w.hero.maxHp;w.time+=DT;L.update(w,DT);}},viu=(w,t)=>w.events.some(e=>e.type===t);
const vai=(w,x,y)=>Object.assign(w.hero,{x,y,state:'move',t:0});
const el=(w,e)=>{Cia.troca(w,e);assert.equal(w.pet.element,e);};
const usa=(w,e)=>{el(w,e);const t=L.target(w);assert.ok(t,'nada ao alcance em '+w.hero.x+','+w.hero.y);return t.act();};
const anda=(w,x,y)=>D.findPath(w.room,{x:w.hero.x,y:w.hero.y},{x,y},6).length>0;

test('troca: um companheiro por elemento, na hora, e a arma muda de elemento junto',()=>{
  const w=abre('estufa');for(const e of Cia.ORDEM){Cia.troca(w,e);assert.equal(w.hero.elemento,e);assert.equal(C.elementOf(w),e);}
  assert.equal(Cia.troca(w,'earth'),false);Cia.equipe(w,['fuligem','rajada']);assert.equal(w.equipe.fire,'fuligem');assert.equal(w.equipe.wind,'rajada');
  const s=C.createWorld(7);s.prototype='salao';M.prepare(s);Cia.attach(s,'nivea');assert.equal(Cia.troca(s,'fire'),false,'fora do Labirinto viaja um só');
});
test('a Aurora chega solta por todas as portas e nenhum Breu nasce no vazio',()=>{
  for(const id of Object.keys(S.SALAS)){const w=abre(id);assert.ok(!w.room.lab||L.chao(w.room,w.hero.x,w.hero.y),id);
    for(const [dx,dy]of[[3,0],[0,3],[0,-3]])assert.ok(!D.blockedLocal(w.room,w.hero.x+6+dx,w.hero.y+dy,6,true),id);
    for(const s of w.room.spawns)assert.ok(!D.blockedLocal(w.room,s.x,s.y,8,false),id+' '+s.x);}
});
test('estufa: água, terra, vento e fogo, nesta ordem de pensamento, abrem a passagem',()=>{
  const w=abre('estufa'),N=w.room.lab;const r=id=>N.raizes.find(q=>q.id===id);
  vai(w,232,474);assert.ok(!anda(w,360,420));usa(w,'water');passa(w,1.2);assert.ok(anda(w,360,420),'a raiz virou caminho');
  vai(w,396,356);usa(w,'water');passa(w,1.2);vai(w,496,420);usa(w,'water');passa(w,1.2);assert.ok(anda(w,700,300));
  el(w,'earth');for(const [x,y,id]of[[496,420,'c'],[396,356,'b'],[348,428,'a']]){vai(w,x,y);usa(w,'earth');assert.equal(r(id).estado,'pedra',id);}
  vai(w,420,412);usa(w,'fire');passa(w,2);assert.ok(['a','b','c'].every(i=>r(i).estado==='pedra'),'pedra não queima');
  vai(w,196,150);usa(w,'wind');passa(w,1);el(w,'fire');w.room.props.find(p=>p.n===1);usa(w,'fire');vai(w,716,406);usa(w,'fire');passa(w,2);
  assert.ok(w.room.props.find(p=>p.tranca).broken);assert.ok(!w.room.exitLocks.e);
});
test('estufa: a chama queima a raiz viva, a pedra corta a seiva e o fogo nos esporos explode',()=>{
  let w=abre('estufa'),N=w.room.lab;vai(w,232,474);usa(w,'water');passa(w,1.2);el(w,'fire');passa(w,2);assert.equal(N.raizes[0].estado,'semente');
  usa(w,'water');passa(w,1.2);usa(w,'earth');vai(w,396,356);usa(w,'water');assert.equal(N.raizes[1].estado,'semente','sem seiva não brota');assert.ok(viu(w,'raizSeca'));
  vai(w,216,170);w.hero.invul=0;const hp=w.hero.hp;el(w,'fire');for(let i=0;i<60;i++){w.time+=DT;L.update(w,DT);}assert.ok(viu(w,'esporosExplodem'));assert.ok(w.hero.hp<hp);
});
test('estufa: quando o caminho queima debaixo dela, a Aurora volta à entrada',()=>{
  const w=abre('estufa'),e={x:w.hero.x,y:w.hero.y};vai(w,232,474);usa(w,'water');passa(w,1.2);vai(w,288,452);el(w,'fire');passa(w,1.6);assert.deepEqual([w.hero.x,w.hero.y],[e.x,e.y]);assert.ok(viu(w,'labCai'));
});

// Moinho: caminho escrito à mão e busca por todos os estados, para provar que ninguém fica preso.
test('moinho: degelar, congelar, represar, congelar, soltar o rio e girar as velas',()=>{
  const w=abre('moinho'),N=w.room.lab;vai(w,238,110);usa(w,'fire');passa(w,2);
  vai(w,240,330);usa(w,"water");passa(w,.1);assert.ok(anda(w,400,330));vai(w,324,214);usa(w,'earth');passa(w,2);assert.equal(L.correndo(N),1);
  vai(w,490,330);usa(w,'water');vai(w,324,214);usa(w,'earth');passa(w,20);assert.ok(N.gelo[1],'sem corrente por baixo, o gelo fica');
  passa(w,2);if(N.gelo[0]){vai(w,324,330);usa(w,'fire');}passa(w,3);assert.ok(N.anda,'a roda gira');
  vai(w,490,330);assert.ok(anda(w,640,330));vai(w,640,390);for(let i=0;i<4;i++){usa(w,'wind');passa(w,4);}
  assert.ok(w.room.props.find(p=>p.tranca).broken);
});
test('moinho: o gelo sobre água corrente derrete; vento sem a roda não levanta a grade',()=>{
  const w=abre('moinho'),N=w.room.lab;vai(w,238,110);usa(w,'fire');passa(w,2);vai(w,240,330);usa(w,'water');vai(w,280,330);passa(w,10);assert.equal(N.gelo[0],null);assert.ok(w.hero.x<250||w.hero.x>310);
  vai(w,238,214);usa(w,'earth');passa(w,2);vai(w,640,390);for(let i=0;i<3;i++){usa(w,'wind');passa(w,4);}assert.ok(!w.room.props.find(p=>p.tranca).broken);
});
test('moinho: de qualquer situação alcançável ainda se chega ao fim',()=>{
  // lado: 0 oeste, 1 meio, 2 leste. Os tempos viram escolhas: gelo com corrente pode derreter a qualquer momento.
  const chave=s=>s.join(),inicio=[0,0,0,0,0];const prox=([l,f,p,a,b])=>{const c=!f?-1:p?1:0,o=[];
    if(l===0&&!f)o.push([l,1,p,a,b]);if(l<2)o.push([l,f,1-p,a,b]);
    if(l<2){if(c===0&&!a)o.push([l,f,p,1,b]);if(a)o.push([l,f,p,0,b],[1-l,f,p,a,b]);}
    if(l>0){if(c===1&&!b)o.push([l,f,p,a,1]);if(b)o.push([l,f,p,a,0],[3-l,f,p,a,b]);}
    if(a&&c===0)o.push([l,f,p,0,b]);if(b&&c===1)o.push([l,f,p,a,0]);return o;};
  const fim=([l,f,p,a])=>l===2&&f&&!p&&!a,todos=new Map([[chave(inicio),inicio]]),fila=[inicio];while(fila.length)for(const n of prox(fila.pop()))if(!todos.has(chave(n))){todos.set(chave(n),n);fila.push(n);}
  const bons=new Set([...todos].filter(([,s])=>fim(s)).map(([k])=>k));assert.ok(bons.size);for(let mudou=true;mudou;){mudou=false;for(const [k,s]of todos)if(!bons.has(k)&&prox(s).some(n=>bons.has(chave(n)))){bons.add(k);mudou=true;}}
  const ruins=[...todos.keys()].filter(k=>!bons.has(k));assert.deepEqual(ruins,[],'situações sem saída');
});

test('estátuas: em qualquer sorteio há solução, e nenhuma sem usar a tampa',()=>{
  const V=Pets.VENCE;
  for(let vao=0;vao<4;vao++){
    const w=abre('estatuas',vao),N=w.room.lab;assert.equal(N.vao,vao);const a=vao,seq=[(a+1)%4,(a+2)%4,(a+3)%4];
    const acende=i=>{const s=S.ESTATUAS[i];vai(w,s.x+(s.x<340?34:-34),s.y+4);usa(w,s.el);passa(w,1.4);};
    for(const i of seq)acende(i);const [x,y]=S.noArco(vao,.5);vai(w,x+(340-x)*.08,y+(336-y)*.08);const dono=S.RODA4[a],guarda=Object.keys(V).find(k=>V[k]===dono);usa(w,guarda);assert.equal(N.tampa,guarda);
    acende(a);assert.ok(N.feito,'vão '+vao);passa(w,2);assert.ok(w.room.props.find(p=>p.tranca).broken);
    const q=abre('estatuas',vao),M2=q.room.lab;for(const i of[...seq,a]){const s=S.ESTATUAS[i];vai(q,s.x+(s.x<340?34:-34),s.y+4);usa(q,s.el);passa(q,1.4);}assert.ok(!M2.feito);assert.ok(q.enemies.length,'errar chama os Breus');
  }
});
test('Breu: no escuro o golpe atravessa; na luz ele tem corpo',()=>{
  const w=abre('estufa');vai(w,420,440);const e=L.brota(w,[450,450]);el(w,'water');for(let i=0;i<90;i++){e.state='idle';C.AI.breu.update(w,e,L.dados.breu,DT);}
  const hp=e.hp;assert.equal(C.damageEnemy(w,e,30,0,{x:1,y:0},{}),false);assert.equal(e.hp,hp);
  el(w,'fire');for(let i=0;i<60;i++)C.AI.breu.update(w,e,L.dados.breu,DT);C.damageEnemy(w,e,30,0,{x:1,y:0},{});assert.ok(e.hp<hp);
});
test('reações: cada par de elementos faz o seu efeito',()=>{
  const luta=()=>{const w=abre('estatuas');vai(w,340,336);const e=L.brota(w,[370,336]),o=L.brota(w,[400,350]);for(const q of[e,o])q.corpo=1;return{w,e,o};},bate=(w,e,k)=>C.damageEnemy(w,e,8,0,{x:1,y:0},{elemento:k});
  let {w,e,o}=luta();bate(w,e,'water');bate(w,e,'wind');assert.equal(e.preso.tipo,'gelo');const hp=e.hp;bate(w,e,'earth');assert.ok(hp-e.hp>40);assert.equal(e.preso,null);
  ({w,e,o}=luta());let h=o.hp;bate(w,e,'fire');bate(w,e,'wind');assert.ok(o.hp<h);assert.equal(o.marcaEl.el,'fire');
  ({w,e,o}=luta());bate(w,e,'earth');bate(w,e,'water');assert.equal(e.preso.tipo,'raiz');assert.ok(L.preso(w,e,DT));
  ({w,e,o}=luta());h=o.hp;bate(w,e,'fire');bate(w,e,'water');assert.ok(o.hp<h);assert.equal(o.state,'stagger');
});
test('recomeçar a sala devolve tudo ao lugar',()=>{
  const w=abre('moinho'),N=w.room.lab;vai(w,238,110);usa(w,'fire');passa(w,2);vai(w,238,214);usa(w,'earth');assert.ok(L.recomeca(w));assert.equal(N.fonte,false);assert.equal(N.pedra,false);assert.equal(w.enemies.length,3);assert.ok(w.room.exitLocks.e);
});

// Ponte dos Sussurros: a busca percorre todos os estados do enigma; depois a mesma solução é jogada nas regras de verdade.
const B=require('../dist/isometrico/lab-bridge.js');
function buscaPonte(sinos){
  const chave=s=>s.h+s.r.join('')+s.d.join('')+'p'+s.p.join(''),fim=s=>s.h===4&&sinos.every(([c,l])=>s.p.includes(c)&&s.r[c]===l),ini={h:-1,r:[...B.CASA],d:B.CASA.map(r=>r===2?-1:1),p:[],n:0};
  const vistos=new Map([[chave(ini),0]]),todos=[ini],vem=[[]];let melhor=null;
  const passa=(s,a)=>a===-1?s.r[0]===B.MARGEM:a===3?s.r[3]===B.MARGEM:s.r[a]===s.r[a+1]&&B.ABERTO[a].includes(s.r[a]);
  for(let i=0;i<todos.length;i++){const s=todos[i];if(fim(s)&&!melhor)melhor=s;if(s.h===4)continue;const o=[];
    for(const c of[s.h-1,s.h,s.h+1]){if(c<0||c>3)continue;if(s.p.includes(c)){o.push(['earth'+c,{...s,p:s.p.filter(q=>q!==c)}]);continue;}
      const r=[...s.r],d=[...s.d];if(r[c]+d[c]<0||r[c]+d[c]>2)d[c]*=-1;r[c]+=d[c];if(r[c]!==1)d[c]=r[c]===2?-1:1;o.push(['wind'+c,{...s,r,d}]);o.push(['earth'+c,{...s,p:[...s.p,c].slice(-2)}]);}
    if(passa(s,s.h))o.push(['>',{...s,h:s.h+1}]);if(s.h>-1&&passa(s,s.h-1))o.push(['<',{...s,h:s.h-1}]);
    const r=s.r.map((v,c)=>s.p.includes(c)?v:B.CASA[c]);o.push(['rajada',{...s,r,d:r.map((v,c)=>s.p.includes(c)?s.d[c]:v===2?-1:1)}]);
    for(const [a,n]of o){const k=chave(n);let j=vistos.get(k);if(j===undefined){j=todos.length;vistos.set(k,j);todos.push({...n,de:s,a,n:s.n+1});vem.push([]);}vem[j].push(i);}}
  const bom=new Set(todos.map((s,i)=>fim(s)?i:-1).filter(i=>i>=0)),fila=[...bom];while(fila.length)for(const q of vem[fila.pop()])if(!bom.has(q)){bom.add(q);fila.push(q);}
  const passos=[];for(let s=melhor;s?.de;s=s.de)passos.unshift(s.a);return{passos,presos:todos.filter((s,i)=>s.h<4&&!bom.has(i)).length};
}
test('ponte: todo sorteio tem saída, é longo e nenhum estado deixa a Aurora presa',()=>{
  for(const sinos of B.SINOS){const r=buscaPonte(sinos);assert.ok(r.passos.length>=20,r.passos.length+'');assert.equal(r.presos,0);}
});
test('ponte: a solução da busca abre a grade nas regras de verdade, nos quatro sorteios',()=>{
  for(let seed=0;seed<4;seed++){const w=abre('ponte',seed),N=w.room.lab;let c=-1;
    const põe=()=>vai(w,c<0?176:c>3?640:B.meio(c),c<0||c>3?336:N.pedacos[c].y);N.rajada=99;põe();
    for(const a of buscaPonte(N.sinos).passos){
      if(a==='rajada'){N.rajada=.01;passa(w,1.4);N.rajada=99;continue;}
      if(a==='>'||a==='<'){const de=c,x=w.hero.x;c+=a==='>'?1:-1;const y=c<0||c>3?336:N.pedacos[c].y;assert.ok(anda(w,c<0?176:c>3?640:B.meio(c),y),'passa de '+de+' para '+c+' seed '+seed);põe();continue;}
      const q=+a.slice(-1);el(w,a.slice(0,-1));w.hero.aimDir=q===c?{x:0,y:0}:(()=>{const dx=B.meio(q)-w.hero.x,dy=N.pedacos[q].y-w.hero.y,m=Math.hypot(dx,dy);return{x:dx/m,y:dy/m};})();
      const t=L.target(w);assert.ok(t,a+' sem alvo em '+[w.hero.x,w.hero.y,c]);assert.equal(t.at.x,B.meio(q),a+' mira certa');assert.ok(t.act(),a);passa(w,1.2);if(c>=0&&c<4)assert.equal(B.sobre(N,w.hero.x,w.hero.y),c,'vai junto');}
    assert.equal(N.presos,2);passa(w,5);assert.ok(w.room.props.find(p=>p.tranca).broken,'abre '+seed);}
});
test('ponte: só há peso para dois, a rajada leva o que está solto e quem cai volta à margem',()=>{
  const w=abre('ponte'),N=w.room.lab;for(const c of[0,1,2])assert.ok(B.toca(w,c,'earth'));assert.deepEqual(N.pesos,[1,2]);assert.equal(N.pedacos[0].peso,false);assert.equal(B.toca(w,1,'wind'),false,'pesado não anda');
  B.toca(w,0,'wind');passa(w,1.1);assert.equal(N.pedacos[0].l,1);N.rajada=.01;passa(w,1.4);assert.equal(N.pedacos[0].l,B.CASA[0]);assert.ok(viu(w,'ponteRajada'));
  const e={...w.lab};vai(w,250,336);passa(w,.1);assert.deepEqual([w.hero.x,w.hero.y],[e.x,e.y]);assert.ok(viu(w,'labCai'));
});
test('ponte: levada pelo pedaço, a Aurora nunca encosta num pilar nem fica sem poder andar',()=>{
  const w=abre('ponte'),N=w.room.lab;N.rajada=1e9;for(const c of[0,1,2,3])for(const lado of[4,50,96])for(const dy of[-40,0,40]){vai(w,B.x0(c)+lado,N.pedacos[c].y+dy);B.toca(w,c,'wind');passa(w,1.1);assert.equal(D.blockedLocal(w.room,w.hero.x,w.hero.y,8,true),false,c+' '+lado+' '+dy);assert.equal(B.sobre(N,w.hero.x,w.hero.y),c);}
});

// Forja Adormecida
const Fj=require('../dist/isometrico/lab-forge.js');
function forjaPeca(w,i){ // faz uma peça pelas regras de verdade: veda se for preciso, acende, sopra o ferro e esfria no ponto
  const N=w.room.lab,m=N.moldes[i];vai(w,m.x,m.y+40);if(m.rachado&&!m.selado)usa(w,'earth');usa(w,'fire');
  for(let q=0;q<60*30&&m.t<Fj.PONTO[0]+.04;q++){if(m.metal==='ferro'&&m.t>.59&&m.vento<=0)usa(w,'wind');passa(w,DT);}assert.ok(m.fogo,'ainda no molde');usa(w,'water');assert.equal(N.pecas[i].estado,'molde',m.metal);
}
test('forja: nos 108 sorteios há uma ordem, um molde rachado e as pontas combinam em corrente',()=>{
  const vistos=new Set();for(let s=0;s<108;s++){const N=abre('forja',s).room.lab;assert.equal(N.moldes.filter(m=>m.rachado).length,1);assert.deepEqual(N.moldes.map(m=>m.metal).sort(),['cobre','ferro','prata']);
    const f=N.ordem.map(k=>Fj.forma(N,k));assert.equal(f[0].encaixe,f[1].ponta);assert.equal(f[1].encaixe,f[2].ponta);assert.equal(f[2].encaixe,null);vistos.add(N.ordem.join()+N.moldes.findIndex(m=>m.rachado));}assert.ok(vistos.size>=12,'variedade '+vistos.size);
});
test('forja: derreter, esfriar no ponto, atravessar a escória e encaixar na ordem do formato abre a passagem',()=>{
  for(const s of[0,5,17,40]){const w=abre('forja',s),N=w.room.lab;
    for(const k of N.ordem){forjaPeca(w,k);const t=L.target(w);assert.equal(t.text,'Pegar');t.act();assert.equal(Fj.naMao(N).k,k);
      vai(w,490,336);N.crosta=null;passa(w,DT);if(N.liquida){assert.ok(!anda(w,620,336),'a escória corta a sala');usa(w,'water');passa(w,DT);assert.ok(anda(w,620,336),'a crosta segura');}
      vai(w,TRAVA_X(),296);const e=L.target(w);assert.equal(e.text,'Encaixar');e.act();}
    assert.equal(N.postas,3);passa(w,2);assert.ok(w.room.props.find(p=>p.tranca).broken);}
});
const TRAVA_X=()=>Fj.TRAVA[0];
test('forja: cedo racha, tarde escorre, sem vedar vaza e o ferro sem vento não chega ao ponto',()=>{
  const w=abre('forja',0),N=w.room.lab,m=N.moldes.find(m=>m.metal==='cobre'),r=N.moldes.find(m=>m.rachado),f=N.moldes.find(m=>m.metal==='ferro');
  if(m.rachado)m.selado=true;Fj.toca(w,m,'fire');passa(w,3);Fj.toca(w,m,'water');assert.ok(viu(w,'forjaRacha'));assert.equal(N.pecas[m.i].estado,'nada');
  Fj.toca(w,m,'fire');passa(w,9);assert.ok(viu(w,'forjaEscorre'));assert.equal(m.fogo,false);
  r.selado=false;r.metal='prata';Fj.toca(w,r,'fire');passa(w,6);assert.equal(r.fogo,false);assert.ok(r.vazou!==undefined);
  f.selado=true;f.metal='ferro';if(!f.fogo)Fj.toca(w,f,'fire');passa(w,25);assert.ok(f.fogo&&f.t<Fj.PONTO[0]);
});
test('forja: a peça errada volta e chama um Breu; o golpe derruba o que ela leva; a escória engole',()=>{
  const w=abre('forja',0),N=w.room.lab,p=N.pecas[N.ordem[1]];p.estado='mao';Fj.encaixa(w,p);assert.equal(p.estado,'chao');assert.equal(N.postas,0);assert.ok(w.enemies.some(e=>e.type==='breu'));w.enemies=[];
  assert.equal(D.blockedLocal(w.room,p.x,p.y,8,false),false,'cai onde se alcança');p.estado='mao';vai(w,300,250);L.update(w,DT);w.hero.hp-=5;L.update(w,DT);assert.equal(p.estado,'chao');
  p.estado='mao';N.vida=w.hero.hp;N.liquida=true;N.calor=1;vai(w,540,336);L.update(w,DT);assert.equal(p.estado,'nada');assert.ok(w.hero.x<120,'volta à porta');
});
test('forja: o Carregador rouba a peça sozinha; a terra o para e a toca engole o que ele leva',()=>{
  const w=abre('forja',0),N=w.room.lab,p=N.pecas[2],e=C.spawnEnemy({type:'carregador',x:Fj.TOCA[0],y:Fj.TOCA[1]},77),ai=C.AI.carregador;w.enemies=[e];p.estado='molde';p.em=w.time;vai(w,700,500);
  const vive=(s,ate)=>{for(let i=0;i<s*60&&!ate();i++){w.time+=DT;e.t+=DT;ai.update(w,e,T.enemies.carregador,DT);L.update(w,DT);assert.equal(D.blockedLocal(w.room,e.x,e.y,4,false),false,'não atravessa nada');}return ate();};
  assert.ok(vive(20,()=>e.state==='foge'),e.state);assert.equal(p.estado,'levada');assert.ok(Fj.para(w,e));assert.equal(p.estado,'chao');assert.equal(e.state,'caido');
  p.em=w.time;assert.ok(vive(60,()=>p.estado==='nada'),'some na toca '+p.estado+' '+e.state);
});
const T=require('../dist/masmorra/tuning.js');

// Galeria dos Retratos
const G=require('../dist/isometrico/lab-gallery.js'),pinta=(w,i,e)=>{const p=G.LUGAR[i];vai(w,p.px+(p.lado==='w'?14:0),p.py+(p.lado==='n'?14:0));return usa(w,e);};
test('galeria: nos 24 sorteios os dois elementos de cada quadro, em ordem, devolvem os rostos e abrem a passagem',()=>{
  const vistos=new Set();for(let s=0;s<24;s++){const w=abre('galeria',s),N=w.room.lab;vistos.add(N.quadros.map(q=>q.id).join());assert.equal(new Set(N.quadros.map(q=>q.id)).size,4);
    for(const p of G.LUGAR)assert.equal(D.blockedLocal(w.room,p.px,p.py,10,false),false,'dá para chegar ao quadro');
    N.quadros.forEach((q,i)=>{w.enemies=[];for(const e of G.QUADROS[q.id])assert.ok(pinta(w,i,e));assert.equal(q.etapa,2);if(i<3)assert.ok(w.enemies.some(e=>e.type==='semrosto'),'o rosto que volta acorda outro');});
    assert.ok(N.feito);passa(w,2);assert.ok(w.room.props.find(p=>p.tranca).broken);}
  assert.equal(vistos.size,24);
});
test('galeria: a tinta seca, o elemento errado solta quem mora na moldura e ela só volta a aceitar tinta depois',()=>{
  const w=abre('galeria',3),N=w.room.lab,q=N.quadros[1],[a,b]=G.QUADROS[q.id];pinta(w,1,a);assert.equal(q.etapa,1);passa(w,G.TEMPO.seca+.1);assert.equal(q.etapa,0);assert.ok(viu(w,'retratoSeca'));
  pinta(w,1,a);const errado=Cia.ORDEM.find(e=>e!==b);assert.ok(pinta(w,1,errado));assert.equal(q.etapa,0);const e=w.enemies.at(-1);assert.equal(e.moldura,1);assert.equal(G.toca(w,1,a),false,'vazia');
  for(let i=0;i<9;i++)G.sai(w,i%4,'fire');assert.ok(G.vivos(w).length<=G.MAX);w.enemies=[];assert.ok(G.toca(w,1,a));
});
test('galeria: o Sem-Rosto muda ao apanhar, bebe o elemento repetido e veste o rosto que ninguém guarda',()=>{
  const w=abre('galeria',0),N=w.room.lab,ai=C.AI.semrosto,e=G.sai(w,0,'fire');e.state='chase';el(w,'water');w.time=20;assert.ok(ai.hit(w,e,40)>40,'água vence fogo');assert.notEqual(e.el,'fire');assert.notEqual(e.el,'water');
  w.time+=.3;assert.ok(ai.hit(w,e,40)>0,'a sequência continua');w.time+=2;e.hp=50;assert.equal(ai.hit(w,e,40),null);assert.equal(e.forca,1);assert.ok(e.hp>50);el(w,'wind');assert.ok(ai.hit(w,e,40)>0);
  N.quadros[2].etapa=2;vai(w,740,560);e.state='chase';for(let i=0;i<60*25&&N.quadros[2].etapa;i++){w.time+=DT;e.t+=DT;ai.update(w,e,T.enemies.semrosto,DT);L.update(w,DT);assert.equal(D.blockedLocal(w.room,e.x,e.y,4,false),false);}
  assert.equal(N.quadros[2].etapa,0);assert.ok(viu(w,'retratoRouba'));
});

// Relógio Parado: quem joga anda de verdade entre as engrenagens; o relógio não espera.
const R7=require('../dist/isometrico/lab-clock.js'),junto=i=>{const b=R7.RODAS[i],d=Math.hypot(R7.CENTRO[0]-b.x,R7.CENTRO[1]-b.y);return[b.x+(R7.CENTRO[0]-b.x)/d*56,b.y+(R7.CENTRO[1]-b.y)/d*56];};
const caminha=(w,i)=>{const [x,y]=junto(i),c=D.findPath(w.room,{x:w.hero.x,y:w.hero.y},{x,y},6);assert.ok(c.length,'sem caminho até a roda '+i);let m=0,a=w.hero;for(const p of c){m+=Math.hypot(p.x-a.x,p.y-a.y);a=p;}w.hero.lift=9;passa(w,m/150);w.hero.lift=0;vai(w,x,y);};
test('relógio: nos 48 primeiros sorteios, fogo, vento, gelo e pedra param os quatro ponteiros na vela acesa',()=>{
  const horas=new Set(),sobra=[];for(let s=0;s<48;s++){const w=abre('relogio',s),N=w.room.lab;horas.add(N.hora);assert.equal(w.room.props.filter(p=>p.kind==='hallLabVelaHora'&&p.acesa).length,1);
    N.rodas.forEach((r,i)=>{assert.ok(R7.longe(r.turno,N.hora/12)>R7.TEMPO.folga*2,'nenhum ponteiro começa certo');for(let j=0;j<i;j++)assert.ok(R7.longe(r.turno,N.rodas[j].turno)>.02,'ponteiros separados');});
    for(const i of[0,2,3,1]){caminha(w,i);assert.ok(usa(w,'fire'));assert.ok(usa(w,'wind'));}
    let primeira=null;for(const i of[1,3,2,0]){caminha(w,i);const r=N.rodas[i];if(r.estado==='solta')usa(w,'wind');const falta=()=>R7.volta1((N.hora/12-r.turno)*Math.sign(R7.vel(N,i)||1));
      for(let k=0;k<60*20&&!(r.vento<=0&&falta()<.09&&falta()>.03);k++){if(r.estado==='solta')usa(w,'wind');passa(w,DT);}usa(w,'water');for(let k=0;k<60*6&&R7.longe(r.turno,N.hora/12)>.02;k++)passa(w,DT);
      usa(w,'earth');assert.ok(R7.certa(N,i),s+' roda '+i+' parou em '+r.turno+' e a vela é '+N.hora/12);if(primeira===null)primeira=w.time;}
    assert.ok(N.feito,'sorteio '+s);sobra.push(R7.TEMPO.pedra-(w.time-primeira));passa(w,8);assert.equal(N.badaladas,12);assert.ok(w.room.props.find(p=>p.tranca).broken);}
  assert.equal(horas.size,12);assert.ok(Math.min(...sobra)>3,'a pedra dura o bastante: '+Math.min(...sobra).toFixed(1));if(process.env.VER)console.log('sobra',sobra.map(v=>v.toFixed(0)).join(' '));
});
test('relógio: pedra em roda rápida vira pó, a trava passa a força adiante e a pedra não dura para sempre',()=>{
  const w=abre('relogio',5),N=w.room.lab;vai(w,...junto(0));assert.equal(usa(w,'wind'),false,'ferrugem não aceita corda');usa(w,'fire');usa(w,'wind');passa(w,R7.TEMPO.vento+.2);
  assert.equal(usa(w,'earth'),true);assert.equal(N.rodas[0].estado,'gira');assert.ok(viu(w,'engMoi'));
  vai(w,...junto(1));usa(w,'fire');usa(w,'wind');passa(w,R7.TEMPO.vento+.2);usa(w,'water');const antes=Math.abs(R7.vel(N,0));usa(w,'earth');assert.equal(N.rodas[1].estado,'pedra');assert.ok(Math.abs(R7.vel(N,0))>antes);
  passa(w,R7.TEMPO.pedra+.2);assert.notEqual(N.rodas[1].estado,'pedra');assert.ok(viu(w,'engEsfarela'));
  usa(w,'wind');usa(w,'water');usa(w,'earth');usa(w,'fire');assert.notEqual(N.rodas[1].estado,'pedra','o fogo racha a pedra posta no lugar errado');
});
test('relógio: o ponteiro que corre bate, o gelado não, e quem pula passa por cima',()=>{
  const w=abre('relogio',2),N=w.room.lab,r=N.rodas[2],[x,y]=R7.lugarDe(.25,100),passaPonteiro=(gelo,lift)=>{Object.assign(r,{estado:'gira',corda:40,vento:0,gelo,turno:R7.volta1(.25-.03*r.lado)});w.events=[];vai(w,x,y);w.hero.invul=0;for(let i=0;i<60;i++){Object.assign(w.hero,{x,y,lift,hp:100});w.time+=DT;L.update(w,DT);}return viu(w,'ponteiroBate');};
  assert.equal(passaPonteiro(0,0),true);assert.equal(passaPonteiro(0,9),false);assert.equal(passaPonteiro(9,0),false);
});
test('cuco: na casinha ninguém o alcança, o vento o derruba no ar e no chão ele fica à mercê',()=>{
  const w=abre('relogio',1),ai=C.AI.cuco;w.enemies=w.room.spawns.map((s,i)=>C.spawnEnemy({...s},30+i));const e=w.enemies[0],anda1=s=>{for(let i=0;i<s*60;i++){w.time+=DT;e.t+=DT;ai.update(w,e,T.enemies.cuco,DT);}};
  assert.deepEqual(w.enemies.map(e=>e.casa),[0,1,2]);el(w,'fire');assert.equal(ai.hit(w,e,40),null);vai(w,420,300);e.t=e.prazo;anda1(DT*2);assert.equal(e.state,'abre');anda1(.75);assert.equal(e.state,'voa');assert.ok(ai.hit(w,e,40)<20);
  el(w,'wind');assert.equal(ai.hit(w,e,40),40);assert.equal(e.state,'pousa');el(w,'earth');assert.ok(ai.hit(w,e,40)>40);anda1(T.enemies.cuco.chao+.6);assert.equal(e.state,'pousa','a terra entope a corda');e.hp=50;anda1(.9);assert.ok(viu(w,'cucoVolta'));anda1(4);assert.ok(['dentro','abre','voa'].includes(e.state));assert.equal(e.hp,50,'queimado, não se conserta');e.state='volta';e.t=0;anda1(3);assert.ok(e.hp>50,'sem fogo, a casinha o conserta');
});

// Quarto sem Fundo: o jogador simulado anda pelo chão que existe naquele instante e nunca tem o companheiro que falta.
const Q8=require('../dist/isometrico/lab-bedroom.js');
const rota8=(w,x,y,v=105)=>{const c=D.findPath(w.room,{x:w.hero.x,y:w.hero.y},{x,y},6);if(!c.length)return false;for(const p of c){while(Math.hypot(p.x-w.hero.x,p.y-w.hero.y)>1){const m=Math.hypot(p.x-w.hero.x,p.y-w.hero.y),k=Math.min(m,v*DT);w.hero.x+=(p.x-w.hero.x)/m*k;w.hero.y+=(p.y-w.hero.y)/m*k;w.hero.hp=100;w.time+=DT;L.update(w,DT);if(viu(w,'labCai'))return false;}}return true;};
const PONTA=[[0,1],[0,2],[2,3],[1,3]],beira=(i,de)=>{const l=Q8.TRAVESSIAS[i].L;return PONTA[i][0]===de?l[0]:l.at(-1);};
test('quarto: nos 24 sorteios a sala se resolve sem o companheiro que o escuro levou, e ele volta no fim',()=>{
  const faltou=new Set(),sobra=[];for(let s=0;s<24;s++){const w=abre('quarto',s),N=w.room.lab;assert.equal(w.room.lab.preso,false);passa(w,1);assert.ok(viu(w,'escuroPega'));faltou.add(N.refem+N.nos.map(n=>n.el));
    assert.notEqual(w.pet.element,N.refem);const antes=w.pet.id;assert.equal(Cia.troca(w,N.refem),false,'preso, não atende');assert.equal(w.pet.id,antes);assert.equal(N.nos.some(n=>Pets.VENCE[N.refem]===n.el),false,'nenhum nó pede quem falta');
    const passaPor=(i,de)=>{const [a,b]=beira(i,de);assert.ok(rota8(w,a+(de===0?-8:0),b),'até a beira '+i);const c=N.trav[i],op=Object.entries(Q8.TRAVESSIAS[i].por).filter(([e])=>e!==N.refem).sort((p,q)=>(Q8.TIPOS[q[1]].dura||99)-(Q8.TIPOS[p[1]].dura||99));if(!c.tipo||c.t&&c.t<8){usa(w,op[0][0]);passa(w,.6);}if(c.tipo==='raiz'&&w.pet.element==='fire')Cia.troca(w,ELS8.find(e=>e!=='fire'&&e!==N.refem));const [x,y]=beira(i,PONTA[i][de===PONTA[i][0]?1:0]);assert.ok(rota8(w,x,y),'atravessa '+i+' '+c.tipo+' '+N.refem);};
    const no=i=>{const n=N.nos[i];assert.ok(rota8(w,n.x+20,n.y+20));el(w,ELS8.find(e=>Pets.VENCE[e]===n.el));const t=L.alvos(w).find(a=>a.id==='canalNo'+i);assert.ok(t);assert.ok(t.act(w.pet.element));};
    passaPor(1,0);no(1);const inicio=w.time;passaPor(2,2);no(2);passaPor(3,3);no(0);sobra.push(Q8.TEMPO.junto-(w.time-inicio));
    assert.ok(N.feito,'sorteio '+s);assert.equal(w.pet.element,N.refem,'ele volta para junto dela');passa(w,2);assert.ok(w.room.props.find(p=>p.tranca).broken);assert.ok(Cia.troca(w,ELS8.find(e=>e!==N.refem)));}
  assert.equal(faltou.size,24);if(process.env.VER)console.log('sobra 8',sobra.map(v=>v.toFixed(1)).join(' '));
});
const ELS8=['fire','water','wind','earth'];
test('quarto: nó que demora se refaz, elemento errado aperta todos, e fora dali o companheiro continua preso',()=>{
  const w=abre('quarto',7),N=w.room.lab;passa(w,1);const de=n=>ELS8.find(e=>Pets.VENCE[e]===n.el);assert.ok(Q8.corta(w,0,de(N.nos[0])));passa(w,Q8.TEMPO.junto+.1);assert.ok(N.nos[0].preso);assert.ok(viu(w,'noRefaz'));
  Q8.corta(w,0,de(N.nos[0]));Q8.corta(w,1,de(N.nos[0]));assert.ok(N.nos.every(n=>n.preso));assert.ok(viu(w,'noAperta'));
  const outra=[...w.floor.rooms.values()].find(r=>r.id==='relogio');w.room=outra;assert.equal(Cia.troca(w,N.refem),false);assert.ok([...w.floor.rooms.values()].find(r=>r.id==='quarto').exitLocks.e);assert.equal(outra.doors.e,true);
});
test('quarto: a passagem que acaba não prende ninguém, e o fogo queima a raiz por onde se anda',()=>{
  for(const [i,tipo]of[[0,'wind'],[2,'water'],[3,'wind']]){const w=abre('quarto',i===3||i===0?1:0),N=w.room.lab;N.preso=true;Q8.passa(w,i,tipo);passa(w,.7);const m=Q8.TRAVESSIAS[i].L[2];vai(w,...m);passa(w,20);assert.equal(N.trav[i].tipo,null);assert.ok(Q8.ilha(w.hero.x,w.hero.y)>=0);}
  const w=abre('quarto',2);w.room.lab.preso=true;Q8.passa(w,0,'water');passa(w,.8);vai(w,...Q8.TRAVESSIAS[0].L[2]);el(w,'fire');passa(w,2);assert.equal(w.room.lab.trav[0].tipo,null);
});
test('bicho de debaixo: segue a Aurora de móvel em móvel, só a mão se fere e o fogo o põe para fora',()=>{
  const w=abre('quarto',0),ai=C.AI.debaixo;passa(w,1);const e=C.spawnEnemy({type:'debaixo',x:384,y:112},70);w.enemies=[e];const roda=s=>{for(let i=0;i<Math.round(s*60);i++){w.time+=DT;e.t+=DT;ai.update(w,e,T.enemies.debaixo,DT);}};
  vai(w,150,320);roda(1.3);assert.equal(e.toca,0);el(w,'water');assert.equal(ai.hit(w,e,50),null);w.hero.invul=0;for(let i=0;i<300&&e.state!=='puxa';i++)roda(DT);assert.equal(e.state,'puxa');const x=w.hero.x;roda(.3);assert.ok(w.hero.x<x,'puxada para perto');assert.ok(Q8.ilha(w.hero.x,w.hero.y)>=0);
  for(let i=0;i<200&&e.state!=='recolhe';i++)roda(DT);assert.equal(ai.hit(w,e,50),50);const f=abre('quarto',1),g=C.spawnEnemy({type:'debaixo',x:92,y:270},71);el(f,'fire');assert.equal(ai.hit(f,g,50),25);assert.equal(g.state,'expulso');assert.equal(ai.hit(f,g,50),65);
});

// Escadaria das Velas: em todos os sorteios, preparar o lance sem a chama e subir com ela.
const E9=require('../dist/isometrico/lab-stairs.js');
function sobe9(w,i){
  const N=w.room.lab,q=E9.TRECHO[i],P=N.lances[i],de=t=>P.find(p=>p.tipo===t),vai9=(x,y)=>{w.events=[];return rota8(w,x,y);},age9=(p,e,x,y)=>{assert.ok(vai9(x,y),'lance '+i+' '+p.tipo+' '+[x,y].map(Math.round));el(w,e);const a=L.alvos(w).find(a=>a.id==='canal'+p.tipo+i);assert.ok(a,'fora de alcance: '+p.tipo+i);return a.act(e);},
    perto=(p,s=-1)=>q.em(p.m+s*(p.meia+20)),[ax,ay]=E9.PATAMAR[i],[bx,by]=E9.PATAMAR[i+1],espera=(f,s=20)=>{for(let k=0;k<s*60&&!f();k++)passa(w,DT);assert.ok(f());};
  const v=de('vao'),g=de('bica'),s=de('sopro'),b=de('balsa');
  if(v&&v.estado!=='pedra'){age9(v,'water',...q.em(v.de-14));passa(w,1);age9(v,'earth',...q.em(v.de-14));}
  if(g)age9(g,'water',...perto(g));
  if(b&&s){age9(b,'wind',...q.em(-14));el(w,'earth');assert.ok(vai9(...q.em(-8)));espera(()=>b.vai==='corda'&&b.t>E9.TEMPO.corda-.1);while(b.vai!=='anda')passa(w,DT);
    vai(w,...q.em(E9.balsaU(b)));/* pisa na balsa ao soltar */espera(()=>!b.vai);age9(b,'wind',...q.em(b.ate+10));age9(s,'earth',...perto(s,1));assert.ok(vai9(...q.em(E9.balsaU(b))));espera(()=>!b.vai);}
  else if(s)age9(s,'earth',...perto(s));
  if(b)age9(b,'wind',...q.em(b.de-10));
  assert.ok(vai9(ax+18,ay));el(w,'earth');const t=L.target(w);assert.equal(t?.text,'Pegar a chama');t.act();assert.ok(N.leva);
  if(b){assert.ok(vai9(...q.em(-8)));assert.ok(b.vai==='corda','deu tempo de voltar antes da balsa');vai(w,...q.em(E9.balsaU(b)));espera(()=>!b.vai);}
  assert.ok(vai9(bx-q.ux*18,by-q.uy*18),'sobe o lance '+i);assert.ok(N.leva,'a chama chega viva ao lance '+i+' '+P.map(p=>p.tipo));L.target(w).act();assert.ok(N.velas[i+1]);
}
test('escadaria: nos 36 sorteios, os nove lances se vencem com uma chama só e a passagem se abre',()=>{
  const vistos=new Set(),tempo=[];for(let s=0;s<36;s++)vistos.add(E9.lances(s).join('|'));for(const s of[0,7,14,21,28,35]){const w=abre('escadaria',s),N=w.room.lab;for(let i=0;i<9;i++){w.enemies=[];sobe9(w,i);}
    assert.ok(N.feito);passa(w,2);assert.ok(w.room.props.find(p=>p.tranca).broken);tempo.push(w.time);}
  assert.equal(vistos.size,36);if(process.env.VER)console.log('escadaria, só andando certo:',tempo.map(t=>t.toFixed(0)).join(' '));
});
test('escadaria: água, vento, dano e bica apagam a chama; Fagulha não acende vela nova e a acesa continua acesa',()=>{
  const w=abre('escadaria',0),N=w.room.lab,pega=()=>{vai(w,138,690);el(w,'earth');L.target(w).act();assert.ok(N.leva);};passa(w,.1);
  pega();el(w,'water');passa(w,.05);assert.equal(N.leva,false);assert.ok(viu(w,'chamaMorre'));pega();el(w,'wind');passa(w,.05);assert.equal(N.leva,false);
  pega();passa(w,.05);w.hero.hp-=5;w.time+=DT;L.update(w,DT);assert.equal(N.leva,false);vai(w,340,672);usa(w,'fire');assert.equal(N.velas[1],false);assert.ok(viu(w,'velaRecusa'));
  pega();E9.acende(w,1);assert.ok(N.velas[1]&&N.velas[0]);passa(w,3);assert.ok(N.velas[1]);
});
test('escadaria: a treva corre atrás da chama, hesita diante do fogo e leva a luz de quem para',()=>{
  const corre=e=>{const w=abre('escadaria',0),N=w.room.lab,i=3;N.velas[3]=true;N.ultima=3;for(const p of N.lances[i])if(p.tipo==='sopro')p.muro=99;vai(w,...E9.TRECHO[i].em(-30));passa(w,.02);N.leva=true;el(w,e);vai(w,...E9.TRECHO[i].em(20));let t=0;while(N.leva&&t<9){passa(w,DT);t+=DT;}assert.ok(viu(w,'trevaPega'));return t;};
  const seco=corre('earth'),quente=corre('fire');assert.ok(quente>seco+.3,seco+' '+quente);
});

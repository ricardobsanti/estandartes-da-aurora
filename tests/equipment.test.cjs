// Equipamentos encontrados no caminho (0.56): prêmios dos mini-chefes, peças das salas grandes e o dom de cada arma.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),Items=require('../dist/masmorra/items.js'),Bag=require('../dist/santuario/bag.js'),T=require('../dist/masmorra/tuning.js');
require('../dist/isometrico/long-hall.js');
const TB=require('../dist/isometrico/turn-battle.js'),DT=1/60,none={};
const PREMIOS={ermitao:['salao','quebraCasco'],moreia:['cisterna','sabreMare'],ceifeira:['orquidario','laminaPetala'],caracol:['adega','espadaVitral'],cavaleiro:['guarda','lancaRoseira'],urutau:['clareira','penaLua'],fornalha:['carvoaria','linguaBrasa'],sineiro:['aldeia','vozSino'],carneiro:['vila','chifreGeada'],aranha:['ninho','agulhaVidro'],monge:['campanario','bordaoMudo'],acendedor:['largo','varaVigilia'],tecela:['tear','tesouraNomes']};
const NOVOS=Object.entries(Items.NEW_ITEMS).filter(([,d])=>d.unique).map(([id])=>id);
// Aurora diante de um boneco que não reage; o acaso do crítico fica desligado.
function treino(arma,combo=0,longe=26){
 const w=C.createWorld(5);w.prototype='salao';M.prepare(w);w.grace=0;w.room.props=[];w.bag.equipment.weapon=arma;w.bag.equipment.charm=w.bag.equipment.armor=null;
 const vida=Math.random;Math.random=()=>.999;
 const mk=(x,y,i)=>Object.assign(C.spawnEnemy({type:'eco',x,y},i),{hp:9999,maxHp:9999,state:'stagger',t:-999});
 const h=w.hero;Object.assign(h,{x:560,y:330,state:'move',energy:0,hp:50});const e=mk(560+longe,330,0),o=mk(560+longe+4,330+50,1);w.enemies=[e,o];
 const bate=(n=60)=>{const move={x:0,y:0};for(let i=0;i<n;i++){C.step(w,{move,attack:i===0||combo>h.combo,faceMove:{x:1,y:0}},DT);for(const q of w.enemies)Object.assign(q,{state:'stagger',t:-999,vx:0,vy:0});if(h.combo<combo||h.state!=='attack')Object.assign(h,{x:560,y:330});}Math.random=vida;};
 return{w,h,e,o,bate};
}
test('cada peça nova tem nome, texto, ícone e efeito próprios; toda arma tem ritmo e dom',()=>{
 global.window=global;require('../dist/masmorra/icons.js');const nomes=new Set();
 assert.equal(NOVOS.length,20);
 for(const id of NOVOS){const d=Bag.items[id];assert.equal(d.name,Items.NEW_ITEMS[id].name);assert.ok(d.description.endsWith('.'));assert.ok(!nomes.has(d.name));nomes.add(d.name);
  const icon=globalThis.AuroraIcons.ITEMS[id];assert.equal(icon.map.length,12);assert.ok(icon.map.every(r=>r.length===12&&[...r].every(c=>c==='.'||icon.pal[c])),id+' tem ícone inteiro');
  if(d.type==='weapon'){assert.ok(d.gift.endsWith('.'));const p=T.weapons[id];assert.ok(p.wave||p.energy||p.echo||p.crit||p.tip||p.heal||p.burn||p.toll||p.crosta||p.fio||p.guarda||p.pavio||p.arremata,id+' tem dom');}}
 const fx=fs.readFileSync(path.join(__dirname,'../dist/isometrico/weapon-fx.js'),'utf8'),som=fs.readFileSync(path.join(__dirname,'../dist/masmorra/som.js'),'utf8');
 for(const [id,d]of Object.entries(Bag.items))if(d.type==='weapon'&&id!=='starter'){assert.ok(T.weapons[id],id+' tem ritmo');assert.match(fx,new RegExp('\\n    '+id+':\\{(el|luz)'));assert.match(som,new RegExp('\\n    '+id+': \\{ corta'));}
});
test('todo item da bolsa tem miniatura inteira',()=>{
 global.window=global;require('../dist/masmorra/icons.js');require('../dist/masmorra/forja-art.js');
 for(const id of Object.keys(Bag.items)){const icon=globalThis.AuroraIcons.ITEMS[id];assert.ok(icon,id+' está sem miniatura');assert.ok(icon.map.length>=10&&icon.map.every(r=>r.length===icon.map[0].length&&[...r].every(c=>c==='.'||icon.pal[c])),id);assert.ok(icon.map.join('').replace(/\./g,'').length>20,id+' tem desenho');}
});
test('Voz do Sino: só o golpe final ressoa, duas vezes, cada uma mais fraca',()=>{
 const P=T.weapons.vozSino.toll,t=treino('vozSino',2),toques=[];t.bate(60);assert.ok(P[0]>P[1]);
 for(let i=0;i<120;i++){t.w.events=[];const antes=t.e.hp;C.step(t.w,{move:{x:0,y:0}},DT);Object.assign(t.e,{state:'stagger',t:-999});for(const ev of t.w.events)if(ev.type==='tollReturn')toques.push([ev.n,antes-t.e.hp]);}
 const base=treino('vozSino',0);base.bate(60);assert.equal(base.w.echoes?.length||0,0,'o primeiro golpe não ressoa');
 assert.deepEqual(toques.map(q=>q[0]),[1,2]);assert.ok(toques[0][1]>toques[1][1]&&toques[1][1]>0);
});
test('Chifre de Geada: o golpe final põe uma casca de gelo, que corta o próximo golpe e se parte',()=>{
 const P=T.weapons.chifreGeada.crosta,t=treino('chifreGeada',2),h=t.h;t.bate(60);for(let i=0;i<30&&!h.crosta;i++)C.step(t.w,{move:{x:0,y:0}},DT);assert.ok(h.crosta,'a casca se formou');
 const um=treino('chifreGeada',0);um.bate(60);assert.ok(!um.h.crosta,'só no golpe final');
 const dano=()=>{Object.assign(h,{hp:90,maxHp:100,invul:0,state:'move',t:0});assert.equal(C.hurtHero(t.w,40,h.x-20,h.y,null),true);return 90-h.hp;};
 const com=dano();assert.equal(h.crosta,null);assert.ok(t.w.events.some(e=>e.type==='crostaParte'));const sem=dano();assert.equal(com,Math.round(sem*P.mult));
 h.crosta={mult:.6,t:.05,at:0};for(let i=0;i<10;i++)C.step(t.w,{move:{x:0,y:0}},DT);assert.equal(h.crosta,null,'derrete com o tempo');
});
test('Agulha de Vidro: só o golpe final costura o alvo ao vizinho, que sente menos; sozinho, nada acontece',()=>{
 const t=treino('agulhaVidro',2);t.bate(150);assert.ok(t.w.events.some(e=>e.type==='fioLiga')||t.o.hp<9999);const v=9999-t.o.hp,a=9999-t.e.hp;assert.ok(v>0&&v<a/2,v+' de '+a);
 const um=treino('agulhaVidro',0);um.bate(90);assert.equal(um.o.hp,9999);
 const so=treino('agulhaVidro',2);so.w.enemies=[so.e];so.bate(150);assert.ok(!so.w.echoes?.length);
});
test('Bordão do Silêncio: guarda dois golpes finais e solta tudo no terceiro, em volta da Aurora',()=>{
 const t=treino('bordaoMudo',2),h=t.h,E=[];t.o.x=h.x-50;t.o.y=h.y;const golpe=()=>{Object.assign(h,{state:'move',t:0,combo:0,comboTimer:0});const v0=t.o.hp;let n=h.guarda||0;for(let i=0;i<240;i++){C.step(t.w,{move:{x:0,y:0},attack:i%6===0,faceMove:{x:1,y:0}},DT);E.push(...t.w.events);for(const q of t.w.enemies)Object.assign(q,{state:'stagger',t:-999,vx:0,vy:0});Object.assign(t.o,{x:h.x-50,y:h.y});if((h.guarda||0)!==n)break;if(h.state!=='attack')Object.assign(h,{x:560,y:330});}return v0-t.o.hp;};
 assert.equal(golpe(),0);assert.equal(h.guarda,1);assert.equal(golpe(),0);assert.equal(h.guarda,2);assert.ok(golpe()>0,'o som alcança quem está atrás');assert.equal(h.guarda,0);assert.equal(E.filter(e=>e.type==='somSolta').length,1);
});
test('Vara do Acendedor: cada acerto acende um pavio; o terceiro estoura e alcança quem está perto',()=>{
 const t=treino('varaVigilia'),P=T.weapons.varaVigilia.pavio,E=[];Object.assign(t.o,{x:t.e.x+4,y:t.e.y+30});
 const um=()=>{Object.assign(t.h,{x:560,y:330,state:'move',t:0,combo:0,comboTimer:0});const v=[t.e.hp,t.o.hp];for(let i=0;i<40;i++){C.step(t.w,{move:{x:0,y:0},attack:i===0,faceMove:{x:1,y:0}},DT);E.push(...t.w.events);for(const q of t.w.enemies)Object.assign(q,{state:'stagger',t:-999,vx:0,vy:0});}return[v[0]-t.e.hp,v[1]-t.o.hp];};
 const a=um();assert.equal(t.e.pavio,1);um();assert.equal(t.e.pavio,2);const c=um();assert.equal(t.e.pavio,0);
 assert.ok(c[0]>a[0]*1.4,'o terceiro pesa mais: '+c+' e '+a);assert.equal(E.filter(e=>e.type==='pavioEstoura').length,1);assert.equal(P.n,3);
});
test('Tesoura da Tecelã: o corte só pesa mais em quem já está por um fio',()=>{
 const P=T.weapons.tesouraNomes.arremata,um=vida=>{const t=treino('tesouraNomes');t.e.hp=vida;t.e.maxHp=9999;t.bate(40);return[vida-t.e.hp,t.w.fx.some(f=>f.kind==='arremate')];};
 const cheio=um(9999)[0],fraco=um(Math.floor(9999*P.abaixo)-1)[0];assert.ok(cheio>0);assert.ok(Math.abs(fraco/cheio-P.mult)<.05,fraco+' e '+cheio);
});
test('cada mini-chefe deixa a sua arma; quem já a tem recebe uma gema',()=>{
 for(const [boss,[page,arma]]of Object.entries(PREMIOS)){assert.equal(TB.FOES[boss].prize,arma);
  for(const tem of [false,true]){const w=C.createWorld(7);w.prototype=page==='largo'||page==='tear'?'labirinto':page;w.lugar=page;M.prepare(w);const e=w.enemies.find(e=>e.type===boss);Object.assign(w.hero,{x:e.x-90,y:e.y+60,state:'move',maxHp:9999,hp:9999});if(tem)w.bag.equipment.weapon=arma;w.events=[];assert.ok(TB.check(w));
   for(let i=0;i<9000&&w.battle;i++){const b=w.battle;for(const f of b.foes)if(f.e.hp>1)f.e.hp=1;let inp=none;if(b.phase==='command'){if(b.menu.level==='root'){b.menu.index=0;b.menu.pet=0;inp={confirm:true};}else inp={confirm:true};}TB.step(w,inp,DT);}
   assert.equal(w.battle,null,boss+': vitória');const ids=w.loot.map(l=>l.id);assert.equal(ids.includes(arma),!tem,boss);if(tem)assert.ok(ids.includes('gem'));
   const l=w.loot.find(l=>l.id===arma);if(l)assert.ok(Number.isFinite(l.x+l.y));}}
});
test('salas grandes guardam uma peça única no baú, sem repetir a que a Aurora já tem',()=>{
 for(const [page,table,id]of [['cisterna','cisternChest','conchaSonora'],['adega','cellarChest','capaParreira'],['clareira','groveChest','colarAvela'],['carvoaria','kilnChest','mantoFuligem'],['aldeia','hamletChest','guizoBarqueiro']]){
  const w=C.createWorld(7);w.prototype=page;M.prepare(w);const chest=w.room.props.find(p=>p.chest);assert.equal(chest.lootTable,table);
  C.openChest(w,chest);assert.ok(w.loot.some(l=>l.id===id));w.loot=[];assert.ok(Bag.add(w.bag,id));C.openChest(w,chest);assert.ok(!w.loot.some(l=>l.id===id));assert.ok(w.loot.some(l=>l.id==='gem'));}
 const bag={slots:[null],equipment:{weapon:'starter'}};assert.deepEqual(Items.fresh(bag,[{id:'penaLua',qty:1},{id:'coin',qty:3}]),[{id:'penaLua',qty:1},{id:'coin',qty:3}]);
});
test('dons na exploração: onda, pétala, ponta, energia e cura, cada um só na sua arma',()=>{
 const perdeu=e=>9999-e.hp;
 const final=arma=>{const t=treino(arma,2);t.bate(150);return t;};
 {const a=final('quebraCasco'),b=final('ironsword');assert.ok(perdeu(a.o)>0&&perdeu(a.o)<perdeu(a.e)/2,'a onda fere menos quem está ao lado');assert.equal(perdeu(b.o),0,'sem o dom, só o alvo sente');}
 {const t=treino('laminaPetala');t.bate(60);const um=Math.round(C.heroStats(t.w).attack*T.combo[0].mult);assert.equal(perdeu(t.e),um+Math.max(1,Math.round(um*T.weapons.laminaPetala.echo)));assert.equal(t.w.echoes.length,0);}
 {const perto=treino('lancaRoseira',0,20),longe=treino('lancaRoseira',0,42);perto.bate();longe.bate();assert.ok(perdeu(longe.e)>perdeu(perto.e)*1.15,'a ponta fere mais');}
 {const mare=treino('sabreMare'),base=treino('starter');mare.bate();base.bate();assert.ok(mare.h.energy>=base.h.energy+T.weapons.sabreMare.energy);}
 {const lua=final('penaLua'),base=final('runeblade');assert.equal(lua.h.hp,50+T.weapons.penaLua.heal);assert.equal(base.h.hp,50);}
});
test('Língua de Brasa: o golpe final deixa chamas que ferem aos poucos e depois se apagam',()=>{
 const t=treino('linguaBrasa',2),P=T.weapons.linguaBrasa.burn;t.bate(60);const base=treino('runeblade',2);base.bate(60);assert.ok(!(base.e.burn>0));
 t.w.bag.equipment.weapon='starter';for(let i=0;i<30&&!(t.e.burn>0);i++)C.step(t.w,{move:{x:0,y:0}},DT);assert.ok(t.e.burn>0,'pegou fogo');assert.equal(t.e.burnPower,P.power);assert.ok(!(t.o.burn>0),'só o alvo');
 const antes=t.e.hp;for(let i=0;i<60*(P.time+1);i++){C.step(t.w,{move:{x:0,y:0}},DT);Object.assign(t.e,{state:'stagger',t:-999});}
 const perda=antes-t.e.hp;assert.ok(perda>=P.power*3&&perda<=P.power*Math.ceil(P.time/.5),'perda '+perda);assert.ok(!(t.e.burn>0));
});
test('dons nos turnos: a onda alcança os outros, a pétala corta de novo e a lança quebra uma trava a mais',()=>{
 function ataca(arma,prep){const w=C.createWorld(7);w.prototype='salao';M.prepare(w);w.bag.equipment.weapon=arma;const e=w.enemies.find(e=>e.type==='ermitao');Object.assign(w.hero,{x:e.x-90,y:e.y+90,state:'move',maxHp:1000,hp:500});w.events=[];TB.check(w);const b=w.battle;for(let i=0;i<900&&b.phase!=='command';i++)TB.step(w,none,DT);
  for(const f of b.foes)f.wait=99;prep?.(b);const antes=b.foes.map(f=>f.e.hp);b.menu.index=0;b.lastTarget=b.boss;TB.step(w,{confirm:true},DT);TB.step(w,{confirm:true},DT);assert.equal(b.act?.kind,'attack');const a=b.act;for(let i=0;i<600&&b.act===a;i++)TB.step(w,none,DT);return{w,b,perda:b.foes.map((f,i)=>antes[i]-f.e.hp)};}
 const ferro=ataca('ironsword'),casco=ataca('quebraCasco'),petala=ataca('laminaPetala'),lua=ataca('penaLua'),mare=ataca('sabreMare');
 assert.deepEqual(ferro.perda.slice(1),[0,0]);assert.ok(casco.perda.slice(1).every(n=>n>0));
 const atk=C.heroStats(petala.w).attack,cortes=[.72,.84].map(p=>Math.round(atk*p));assert.equal(petala.perda[0],cortes[0]+cortes[1]+Math.round(atk*.72*.2)+Math.round(atk*.84*.2));
 assert.equal(lua.w.hero.hp,540);assert.equal(ferro.w.hero.hp,500);assert.ok(mare.w.hero.energy>ferro.w.hero.energy);
 const travas=arma=>{const r=ataca(arma,b=>{b.boss.cast={move:'tomos',turns:5,total:5,locks:Array.from({length:6},()=>({type:'corte',broken:false}))};});return r.b.boss.cast.locks.filter(l=>l.broken).length;};
 assert.equal(travas('ironsword'),2);assert.equal(travas('lancaRoseira'),3);
});

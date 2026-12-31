// Acampamento (0.59): a planetinha dos capítulos II e III, com a cozinha, a forja de campo e os frascos de energia.
const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js'),Ch=require('../dist/isometrico/chapter.js'),T=require('../dist/masmorra/tuning.js'),Bag=require('../dist/santuario/bag.js');
const Camp=require('../dist/masmorra/acampamento.js'),Room=require('../dist/isometrico/camp-room.js'),Items=require('../dist/masmorra/items.js');
require('../dist/isometrico/long-hall.js');
const TB=require('../dist/isometrico/turn-battle.js'),{create}=require('../dist/kalandra/campaign.js'),KEY='estandartes-kalandra:v1',DT=1/60,none={};
const CAMPOS=[['glasshouse','camp'],['forest','lanternCamp'],['mountain','campo'],['lab','campo']];
const world=(id,seed=7)=>{const w=C.createWorld(seed);M.prepare(w,id);return w;};
const sala=(w,id)=>[...w.floor.rooms.values()].find(r=>r.id===id);
const com=(w,itens)=>{w.bag.slots=w.bag.slots.map(()=>null);for(const [id,n]of Object.entries(itens))assert.ok(Bag.add(w.bag,id,n),id);return w;};

test('os capítulos II e III têm um acampamento; o primeiro, não',()=>{
 assert.ok([...world('archive').floor.rooms.values()].every(r=>!r.ilha&&!r.props.some(p=>p.station)));
 for(const [id,nome]of CAMPOS){const w=world(id),ilhas=[...w.floor.rooms.values()].filter(r=>r.ilha);assert.deepEqual(ilhas.map(r=>r.id),[nome]);
  const r=ilhas[0];assert.equal(r.spawns.length,0,'sem monstros');assert.ok(!r.miniboss);
  assert.deepEqual([...new Set(r.props.map(p=>p.station).filter(Boolean))].sort(),['forge','kitchen']);assert.equal(r.props.filter(p=>p.healing).length,1);assert.equal(r.props.filter(p=>p.chest).length,1);}
});
test('a planetinha: de qualquer ponte a Aurora nasce livre e chega a tudo, sem pisar fora da beira',()=>{
 for(const [id,nome]of CAMPOS){const w=world(id),r=sala(w,nome);assert.ok(Object.keys(r.doors).length>=1);
  for(const porta of Object.keys(r.doors)){C.enterRoom(w,r,D.OPPOSITE[porta]);M.setRoom?.(r);const h=w.hero,livre=(x,y)=>!D.blockedLocal(r,x,y,T.hero.radius,false);
   assert.ok(livre(h.x,h.y),nome+' '+porta+': nasce livre');const q=[{x:h.x,y:h.y}],vistos=new Set([h.x+':'+h.y]);
   for(let i=0;i<q.length;i++)for(const [a,b]of[[6,0],[-6,0],[0,6],[0,-6]]){const x=q[i].x+a,y=q[i].y+b,k=x+':'+y;if(vistos.has(k)||x<Room.LIM.x0||y<Room.LIM.y0||x>Room.LIM.x1||y>Room.LIM.y1||!livre(x,y))continue;vistos.add(k);q.push({x,y});}
   assert.ok(q.length>400,'há chão para andar: '+q.length);
   for(const p of q)assert.ok(Math.hypot(p.x-Room.C.x,p.y-Room.C.y)<Room.RAIO||Math.abs(p.x-Room.C.x)<Room.PONTE||Math.abs(p.y-Room.C.y)<Room.PONTE,'fora do planeta '+JSON.stringify(p));
   for(const p of r.props.filter(p=>p.station||p.healing||p.chest)){const perto=Math.min(...q.map(a=>Math.hypot(a.x-p.x,a.y-p.y)));assert.ok(perto<(p.reach||38),porta+' → '+p.kind+': '+perto);}}}
});
test('o chão é curvo: alto no meio, plano na beira e nas pontes',()=>{
 assert.equal(Room.altura(Room.C.x,Room.C.y),Room.ALTO);assert.equal(Room.altura(Room.C.x,Room.LIM.y0),0);let antes=Infinity;for(let d=0;d<=Room.RAIO;d+=10){const z=Room.altura(Room.C.x+d,Room.C.y);assert.ok(z<=antes);antes=z;}
});
test('cozinha: gasta os ingredientes certos, recusa quando falta e não tem limite de frascos',()=>{
 for(const {id,need}of Camp.RECIPES){const w=com(world('glasshouse'),need);assert.ok(Bag.items[id]&&Object.keys(need).every(k=>Bag.items[k]),id);
  assert.equal(Camp.cook(w,id),true);assert.equal(Bag.count(w.bag,id),1);for(const k of Object.keys(need))assert.equal(Bag.count(w.bag,k),0,k);
  const antes=JSON.stringify(w.bag);assert.equal(Camp.cook(w,id),false);assert.equal(JSON.stringify(w.bag),antes,'recusa sem gastar nada');assert.match(Camp.recipe(w,id).reason,/^Falta /);}
 const w=com(world('glasshouse'),{sap:20,ember:10});let n=0;while(Camp.cook(w,'energyPotion'))n++;assert.ok(n>3);assert.equal(Bag.count(w.bag,'energyPotion'),n);
 assert.equal(Camp.cook(w,'ironsword'),false);
});
test('cozinha com a bolsa cheia não perde ingredientes',()=>{
 const w=com(world('forest'),{sap:9,ember:9}),n=w.bag.slots.length;for(let i=0;i<n;i++)w.bag.slots[i]||={id:'ironsword',qty:1};
 const antes=JSON.stringify(w.bag);assert.equal(Camp.cook(w,'energyPotion'),false);assert.equal(JSON.stringify(w.bag),antes);
});
test('os ingredientes aparecem no caminho dos capítulos II e III',()=>{
 for(const id of ['sap','ember'])for(const cap of ['glasshouse','forest']){const w=world(cap),tipos=new Set([...w.floor.rooms.values()].flatMap(r=>r.spawns.map(s=>s.type))),baus=new Set([...w.floor.rooms.values()].flatMap(r=>r.props.filter(p=>p.chest).map(p=>p.lootTable)));
  assert.ok([...tipos,...baus].some(t=>Items.TABLES[t]?.some(q=>q[0]===id)),cap+': '+id);}
});
test('forja de campo: cobra moedas e cobre, melhora o que está equipado e para no nível máximo',()=>{
 const w=com(world('forest'),{ore:40});w.bag.gold=200;w.bag.equipment.weapon='ironsword';w.gear={};const ataque=C.heroStats(w).attack;
 for(let n=0;n<Camp.MAX_RANK;n++){const p=Camp.piece(w,'weapon'),ouro=w.bag.gold,cobre=Bag.count(w.bag,'ore');assert.equal(Camp.forge(w,'weapon'),true);assert.equal(w.bag.gold,ouro-p.cost.coin);assert.equal(Bag.count(w.bag,'ore'),cobre-p.cost.ore);assert.equal(w.gear.ironsword.rank,n+1);}
 assert.ok(C.heroStats(w).attack>=ataque+Camp.MAX_RANK*Camp.GAIN.attack);const ouro=w.bag.gold;assert.equal(Camp.forge(w,'weapon'),false);assert.equal(w.bag.gold,ouro);
 w.gear={};w.bag.gold=0;assert.equal(Camp.forge(w,'weapon'),false);assert.equal(Camp.piece(w,'weapon').reason,'Faltam moedas');assert.equal(Camp.forge(w,'charm'),false);
 w.bag.gold=99;w.bag.equipment.armor='mantle' in Bag.items?'mantle':Object.keys(Bag.items).find(k=>Bag.items[k].type==='armor');const vida=w.hero.maxHp;assert.ok(Camp.forge(w,'armor'));assert.equal(w.hero.maxHp,vida+10);
 w.bag.gold=200;Bag.add(w.bag,'ore',20);assert.ok(Camp.forge(w,'armor'));assert.ok(Camp.forge(w,'armor'));assert.equal(w.hero.maxHp,vida+40,'traje no nível máximo');assert.equal(Camp.forge(w,'armor'),false);
 assert.deepEqual(Camp.GAIN.vitality,require('../dist/kalandra/campaign.js').FORGE.armor.vitality,'Pátio e acampamento dão a mesma vida');
});
test('forja de campo fica gravada mesmo que a Aurora caia, e as moedas do Pátio não voltam em dobro',()=>{
 const dados=new Map(),api=create({getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,String(v)),removeItem:k=>dados.delete(k)},Bag);api.finishPrologue();api.acceptMantle();
 const bruto=JSON.parse(dados.get(KEY)),bolsa=C.createWorld(1).bag;bolsa.slots=bolsa.slots.map(()=>null);Bag.add(bolsa,'ore',5);bolsa.gold=30;bolsa.equipment.weapon='ironsword';Object.assign(bruto,{completed:['archive'],petsMet:true,bag:bolsa});dados.set(KEY,JSON.stringify(bruto));
 const w=world('glasshouse');assert.equal(api.enterChapter(w),true);assert.equal(Bag.count(w.bag,'ore'),0,'os materiais ficam no baú do Pátio');Bag.add(w.bag,'ore',5);globalThis.AuroraCampaign=api;
 try{const custo=Camp.piece(w,'weapon').cost;assert.ok(Camp.forge(w,'weapon'));const s=api.read();assert.equal(s.gear.ironsword.rank,1);assert.equal(s.bag.gold,30-custo.coin);assert.equal(s.supplies.ore,5);assert.equal(Bag.count(w.bag,'ore'),5-custo.ore);
  assert.ok(Camp.forge(w,'weapon')||Camp.piece(w,'weapon').reason);Bag.add(w.bag,'sap',2);w.ultimaSala='dew';assert.equal(api.fall(w),true,'a expedição continua valendo');assert.ok(api.read().gear.ironsword.rank>=1);
 }finally{delete globalThis.AuroraCampaign;}
});
test('frascos na exploração: a tecla bebe, devolve energia, e nada se gasta com a barra cheia',()=>{
 const w=com(world('glasshouse'),{energyPotion:2});C.enterRoom(w,sala(w,'camp'),'s');const h=w.hero;h.state='move';h.energy=10;
 C.step(w,{move:{x:0,y:0},brew:true},DT);assert.equal(h.state,'potion');for(let i=0;i<120&&h.state==='potion';i++)C.step(w,{move:{x:0,y:0}},DT);
 assert.ok(h.energy>=10+T.hero.brews.energyPotion);assert.equal(Bag.count(w.bag,'energyPotion'),1);assert.equal(h.state,'move');
 h.energy=T.special.max;w.events=[];C.step(w,{move:{x:0,y:0},brew:true},DT);assert.equal(Bag.count(w.bag,'energyPotion'),1);assert.ok(w.events.some(e=>e.type==='denied'));
 com(w,{energyPotion:1,dawnEssence:1});h.energy=60;assert.equal(Camp.brewFor(w),'energyPotion');h.energy=0;assert.equal(Camp.brewFor(w),'dawnEssence');
});
test('frascos na batalha por turnos: estão em Itens, devolvem energia e gastam o turno',()=>{
 const w=C.createWorld(7);w.prototype='aldeia';M.prepare(w);com(w,{energyPotion:2});const e=w.enemies.find(e=>e.type==='sineiro');Object.assign(w.hero,{x:e.x-90,y:e.y+60,state:'move',maxHp:9999,hp:9999,energy:10});w.events=[];assert.ok(TB.check(w));
 const b=w.battle,espera=()=>{for(let i=0;i<1500&&b.phase!=='command';i++)TB.step(w,none,DT);assert.equal(b.phase,'command');};espera();w.hero.energy=10;for(const f of b.foes)f.wait=99;
 const lista=TB.commands(w),raiz=lista.root.findIndex(c=>c.id==='items'),frasco=lista.items.findIndex(i=>i.id==='energyPotion');assert.equal(lista.items[frasco].qty,2);assert.ok(lista.items[frasco].ok);
 b.menu.index=raiz;TB.step(w,{confirm:true},DT);assert.equal(b.menu.level,'items');b.menu.sub=frasco;TB.step(w,{confirm:true},DT);assert.equal(b.phase,'act');espera();
 assert.ok(w.hero.energy>=10+T.hero.brews.energyPotion);assert.equal(Bag.count(w.bag,'energyPotion'),1);
});
test('fogueira: descansar cura uma vez só',()=>{
 for(const [id,nome]of CAMPOS){const w=world(id),r=sala(w,nome);C.enterRoom(w,r,D.OPPOSITE[Object.keys(r.doors)[0]]);const p=r.props.find(p=>p.healing),h=w.hero;Object.assign(h,{x:p.x,y:p.y+32,state:'move',hp:20});Ch.interact(w);assert.ok(h.hp>20,nome);const vida=h.hp;h.hp=20;Ch.interact(w);assert.equal(h.hp,20,'não cura de novo');assert.ok(vida<=h.maxHp);}
});

// Ponto de retorno: cair depois do acampamento não recomeça o capítulo.
const R=require('../dist/masmorra/refugio.js');require('../dist/masmorra/sombra.js');
const memoria=(state={})=>{const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};s.setItem(KEY,JSON.stringify({version:1,prologue:true,mantle:true,completed:['archive','glasshouse'],...state}));return create(s,Bag);};
const cai=w=>{w.hero.invul=0;w.hero.hp=1;C.hurtHero(w,9999,w.hero.x+5,w.hero.y,{type:'eco'});assert.equal(w.hero.hp<=0,true);};
test('refúgio: só existe depois de passar pelo acampamento, e o primeiro capítulo não tem',()=>{
 const w=world('archive');for(const r of w.floor.rooms.values())C.enterRoom(w,r,null);assert.equal(R.tem(w),false);assert.equal(R.volta(w),null);
 for(const [id,nome]of CAMPOS){const v=world(id);C.enterRoom(v,[...v.floor.rooms.values()][1],null);assert.equal(R.tem(v),false);C.enterRoom(v,sala(v,nome),null);assert.equal(R.tem(v),false,'guarda ao sair');C.enterRoom(v,v.floor.start,null);assert.equal(R.tem(v),true);}
});
test('refúgio: a Aurora acorda ao lado do fogo, descansada e livre, com a expedição como estava ao sair de lá',()=>{
 for(const [id,nome]of CAMPOS){let w=world(id);const salas=()=>[...w.floor.rooms.values()],comuns=salas().filter(r=>!r.boss&&!r.ilha&&r.spawns.length);const [a,b]=comuns;
  C.enterRoom(w,a,null);a.cleared=true;C.enterRoom(w,sala(w,nome),null);com(w,{energyPotion:2,ore:3});w.bag.gold=11;w.hero.hp=15;C.enterRoom(w,b,null);
  b.cleared=true;b.props=[];w.bag.gold=99;Bag.remove(w.bag,'energyPotion',2);w.kills.eco=50;cai(w);const antes=w;
  for(let vez=0;vez<3;vez++){w=R.volta(w);assert.notEqual(w,antes);assert.equal(w.room.id,nome);assert.equal(w.room,salas().find(r=>r.id===nome),'as salas são as da expedição guardada');
   assert.equal(w.hero.hp,w.hero.maxHp);assert.equal(w.hero.state,'move');assert.equal(D.blockedLocal(w.room,w.hero.x,w.hero.y,T.hero.radius,false),false,'nasce livre');
   assert.equal(sala(w,a.id).cleared,true);assert.equal(sala(w,b.id).cleared,false);assert.ok(sala(w,b.id).props.length>0);assert.equal(w.bag.gold,11);assert.equal(Bag.count(w.bag,'energyPotion'),2);assert.ok(!(w.kills.eco>=50));
   const h=w.hero,x=h.x,y=h.y;for(let i=0;i<40;i++)C.step(w,{move:{x:0,y:1}},DT);assert.ok(Math.hypot(h.x-x,h.y-y)>10,'anda');
   C.enterRoom(w,sala(w,b.id),null);assert.ok(w.enemies.length>0,'os monstros voltaram');for(let i=0;i<60;i++)C.step(w,{move:{x:0,y:0}},DT);sala(w,b.id).cleared=true;w.bag.gold=500;cai(w);}}
});
test('refúgio: a cópia é independente, com ciclos, mapas e funções no lugar',()=>{
 const f=()=>1,a={n:[1,,{f}],m:new Map([['x',{y:1}]]),s:new Set([1])};a.eu=a;a.n[2].pai=a;const b=R.clone(a);assert.equal(b.eu,b);assert.equal(b.n[2].pai,b);assert.equal(b.n[2].f,f);assert.equal(b.n.length,3);b.m.get('x').y=2;b.s.add(2);assert.equal(a.m.get('x').y,1);assert.equal(a.s.size,1);
});
test('refúgio na campanha: o que veio depois do acampamento fica com a sombra, e o capítulo ainda pode ser concluído',()=>{
 const api=memoria(),w=world('forest');assert.equal(api.enterChapter(w),true);globalThis.AuroraCampaign=api;
 try{C.enterRoom(w,sala(w,'lanternCamp'),null);const ouro=w.bag.gold=w.bag.gold+20;Bag.add(w.bag,'gem',1);const gemas=Bag.count(w.bag,'gem');
  const X=require('../dist/masmorra/desafio.js'),lugar=[...w.floor.rooms.values()].find(X.comum);C.enterRoom(w,lugar,Object.keys(lugar.doors)[0]);w.bag.gold+=7;Bag.add(w.bag,'gem',2);cai(w);
  assert.equal(api.fall(w),true);assert.equal(api.read().shadow.gold,27,'sem voltar ao acampamento, a sombra guarda tudo');
  const v=R.volta(w),s=api.read();assert.equal(v.bag.gold,ouro);assert.equal(Bag.count(v.bag,'gem'),gemas);assert.equal(s.shadow.gold,7);assert.deepEqual(s.shadow.items,[{id:'gem',qty:2}]);assert.equal(s.shadow.room,lugar.id);
  assert.equal(v.campaignRun.revision,s.revision);assert.ok(!v.campaignRun.fallen);
  C.enterRoom(v,sala(v,lugar.id),Object.keys(lugar.doors)[0]);assert.ok(v.enemies.some(e=>e.type==='sombra'),'a sombra espera onde ela caiu');
  // Cair de novo sem juntar nada mantém a sombra que já existia.
  cai(v);api.fall(v);const u=R.volta(v);assert.equal(u.campaignRun.revision,api.read().revision);
  Object.assign(u.progression,{phase:'mastered'});u.room.cleared=true;assert.equal(api.returnFromChapter(u),true,'o progresso é aceito');assert.ok(api.read().completed.includes('forest'));
 }finally{delete globalThis.AuroraCampaign;}
});

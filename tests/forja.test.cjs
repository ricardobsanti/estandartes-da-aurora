// Forja (0.64): receitas, custo, desmanche, dons aprendidos, têmpera, e os elementos que a arma toma do companheiro.
const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),Bag=require('../dist/santuario/bag.js'),T=require('../dist/masmorra/tuning.js'),F=require('../dist/masmorra/forja.js'),Pets=require('../dist/kalandra/pets.js'),Items=require('../dist/masmorra/items.js');
const Comp=require('../dist/isometrico/companion.js'),{create}=require('../dist/kalandra/campaign.js'),KEY='estandartes-kalandra:v1',DT=1/120;
const campanha=(extra={})=>{const m=new Map(),bag=C.createBag();bag.gold=500;m.set(KEY,JSON.stringify({version:1,revision:3,prologue:true,mantle:true,completed:['archive'],petsMet:true,bag,supplies:Object.fromEntries(F.MATERIAIS.map(k=>[k,30])),...extra}));
 return create({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)},Bag);};
const todas=function*(tipo){for(const forma of Object.keys(F.FORMAS[tipo]))for(const metal of Object.keys(F.METAIS))for(const miolo of Object.keys(F.MIOLOS[tipo]))for(const dom of tipo==='weapon'?[null,...Object.keys(F.DONS)]:[null])yield{tipo,forma,metal,miolo,dom};};

test('a variedade é grande de verdade, e toda peça é completa e diferente das outras',()=>{
 const ids=new Set();
 for(const tipo of ['weapon','armor','charm'])for(const r of todas(tipo)){const d=F.monta(r),id=F.idDe(r,0);ids.add(id);
  assert.ok(d.name&&d.description,id);assert.equal(d.type,tipo);assert.ok(tipo!=='weapon'||d.attack>0&&d.arma);assert.ok(tipo!=='armor'||d.defense>0);
  const c=F.custo(r);assert.ok(c.gold>0&&Object.entries(c.need).every(([k,n])=>Bag.items[k]&&n>0),id);}
 assert.ok(ids.size*4>15000,'peças: '+ids.size*4);
});
test('desmanchar o que se forjou nunca rende mais do que custou',()=>{
 for(const tipo of ['weapon','armor','charm'])for(const r of todas(tipo)){const id=F.idDe(r,0);F.define(id);const {need}=F.custo(r);
  for(const q of Bag.yieldOf(id))assert.ok(q.qty<=(need[q.id]||0),`${id}: ${q.id} ${q.qty} de ${need[q.id]||0}`);}
});
test('forjar cobra o preço certo, põe a peça na mochila e ela sobrevive ao save; sem material, nada muda',()=>{
 const c=campanha(),r={tipo:'weapon',forma:'martelo',metal:'prata',miolo:'osso',dom:null},p=F.custo(r),antes=c.read();
 const id=c.craft(r,3);assert.ok(id);const s=c.read();assert.equal(s.bag.gold,antes.bag.gold-p.gold);for(const [k,n]of Object.entries(p.need))assert.equal(s.supplies[k],30-n);
 const i=s.bag.slots.findIndex(x=>x?.id===id);assert.ok(i>=0);assert.ok(c.wear(i));assert.equal(c.read().bag.equipment.weapon,id);
 const pobre=campanha({supplies:{}}),j=JSON.stringify(pobre.read());assert.equal(pobre.craftCheck(pobre.read(),r).ok,false);assert.ok(!pobre.craft(r,3));assert.equal(JSON.stringify(pobre.read()),j);
});
test('um dom só entra na forja depois de desmanchar a arma dele',()=>{
 const dom=Object.keys(F.DONS)[0],bag=C.createBag();bag.gold=500;bag.slots=bag.slots.map(()=>null);Bag.add(bag,dom,1);const c=campanha({bag}),r={tipo:'weapon',forma:'sabre',metal:'cobre',miolo:'nada',dom};
 assert.ok(!c.craft(r,0));const out=c.dismantle(0);assert.equal(out.dom,dom);assert.deepEqual(c.read().dons,[dom]);const id=c.craft(r,0);assert.ok(id);
 const a=T.weapons[dom],b=T.weapons[id],marca=['wave','energy','echo','crit','tip','heal','burn','toll','crosta','fio','guarda'].filter(k=>a[k]);assert.ok(marca.length&&marca.some(k=>b[k]),'a arma nova tem o efeito do dom');
});
test('têmpera: cada martelada certa melhora a peça, e errar não estraga nada',()=>{
 const r={tipo:'weapon',forma:'sabre',metal:'ferro',miolo:'nada',dom:null},n=[0,1,2,3].map(q=>F.monta({...r,tempera:q}).attack);assert.ok(n[0]>0&&n.every((v,i)=>!i||v>=n[i-1])&&n[3]>n[0]);
 F.GOLPES.forEach((g,i)=>{let bom=0;for(let t=0;t<4;t+=.01)bom+=F.acerta(i,t);assert.ok(bom>5&&bom<200,'martelada '+i+': '+bom);});
});
test('a roda dos elementos fecha: cada um vence um e perde para outro',()=>{
 for(const e of Object.keys(Pets.ELEMENTS)){assert.equal(Pets.VENCE[Pets.perde(e)],e);assert.notEqual(Pets.VENCE[e],e);}
 assert.equal(new Set(Object.values(Pets.VENCE)).size,4);
 for(const id of Object.keys({...T.enemies,...T.bosses}))assert.ok(Pets.ELEMENTS[Pets.foeElement(id)],id+' tem elemento');
});
test('a arma toma o elemento do companheiro: forte contra uns, fraca contra outros, igual sem ele',()=>{
 const bate=(pet,tipo)=>{const v=Math.random;Math.random=()=>.999;try{const w=C.createWorld(7);w.room.props=[];w.room.cleared=true;w.doorsOpen=true;w.grace=0;Object.assign(w.hero,{x:200,y:160,face:'right',attackDir:{x:1,y:0}});Comp.attach(w,pet);
  const e={id:1,type:tipo,x:222,y:168,hp:300,maxHp:300,radius:9,state:'stagger',t:-99,hitAt:-9,chip:300,chipDelay:0,vx:0,vy:0,dir:{x:1,y:0},dying:-1};w.enemies=[e];C.step(w,{move:{x:0,y:0},attack:true},DT);for(let i=0;i<40;i++)C.step(w,{move:{x:0,y:0}},DT);return 300-e.hp;}finally{Math.random=v;}};
 const nada=bate(null,'eco'),fogo=bate('emberling','eco'),terra=bate('seixo','eco'),agua=bate('nivea','eco');
 assert.ok(nada>0);assert.ok(fogo>nada,'Fogo vence Vento');assert.ok(terra<nada,'Vento vence Terra');assert.equal(agua,nada,'Água e Vento se ignoram');
});

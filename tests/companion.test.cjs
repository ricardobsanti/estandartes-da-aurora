// Companheiros (0.52): fada que só acompanha na exploração, turno próprio na batalha, apoios, Laço e golpe conjunto.
const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js');
require('../dist/isometrico/long-hall.js');
const TB=require('../dist/isometrico/turn-battle.js'),Pets=require('../dist/kalandra/pets.js'),Companion=require('../dist/isometrico/companion.js');
const DT=1/60,none={},IDS=Object.keys(Pets.PETS);
function battle(id,room='salao'){
  const w=C.createWorld(7);w.prototype=room;M.prepare(w);Companion.attach(w,id);
  const boss=w.enemies.find(e=>TB.isBoss(e.type));Object.assign(w.hero,{x:boss.x-60,y:boss.y+60,state:'move'});
  if(room==='cisterna')Object.assign(w.hero,{x:300,y:560});
  Companion.update(w,DT);w.events=[];assert.ok(TB.check(w));w.hero.maxHp=w.hero.hp=9999;return w;
}
function until(w,ok,max=2400,input=none){for(let i=0;i<max&&w.battle&&!ok(w.battle);i++)TB.step(w,typeof input==='function'?input(w):input,DT);assert.ok(w.battle&&ok(w.battle),'chegou ao ponto esperado');return w.battle;}
const turn=who=>b=>b.phase==='command'&&b.who===who;
function pick(w,id){const c=TB.commands(w),list=w.battle.who==='pet'?c.pet:c.root,i=list.findIndex(x=>x.id===id);assert.ok(i>=0,id);TB.choose(w,'root',i);TB.step(w,none,DT);
  if(w.battle.phase==='command'&&w.battle.menu.level==='target'){TB.choose(w,'target',TB.targets(w.battle).indexOf(w.battle.boss));TB.step(w,none,DT);}}

test('oito companheiros, dois por elemento, com golpe, apoio e golpe conjunto',()=>{
  assert.equal(IDS.length,8);
  for(const el of Object.keys(Pets.ELEMENTS)){assert.equal(Pets.ofElement(el).length,2,el);assert.ok(Pets.JOINTS[el].name);}
  assert.equal(new Set(IDS.map(id=>Pets.PETS[id].row)).size,8);assert.equal(new Set(IDS.map(id=>Pets.PETS[id].aid.id)).size,8);
});
test('na exploração a fada só acompanha: perto da Aurora, sem ferir ninguém nem mudar o mundo',()=>{
  // O mesmo passeio, com o mesmo sorteio, com e sem companheiro: tudo tem de terminar igual.
  const random=Math.random,walk=id=>{
    let s=11;Math.random=()=>(s=s*16807%2147483647)/2147483647;
    const w=C.createWorld(7);w.prototype='salao';M.prepare(w);Companion.attach(w,id);
    for(let i=0;i<900;i++){C.step(w,{move:i%300<200?{x:1,y:0}:{x:0,y:0}},DT);Companion.update(w,DT);
      if(id){assert.ok(w.pet.fairy);assert.ok(Math.hypot(w.pet.ox,w.pet.oy-28)<=Companion.REACH+.01);}}
    return w;};
  let a,b;try{a=walk('nivea');b=walk(null);}finally{Math.random=random;}
  assert.equal(b.pet,null);
  assert.deepEqual([a.hero.x,a.hero.y,a.hero.hp],[b.hero.x,b.hero.y,b.hero.hp]);
  assert.deepEqual(a.enemies.map(e=>[e.x,e.y,e.hp]),b.enemies.map(e=>[e.x,e.y,e.hp]));
});
test('batalha: a fada pousa e vira o companheiro, que joga logo depois da Aurora',()=>{
  const w=battle('rajada');assert.ok(w.pet.fairy);
  let b=until(w,turn('hero'));assert.equal(w.pet.fairy,false);
  assert.deepEqual(TB.forecast(b,4).map(a=>a.who?a.who.type:a.ally?'pet':'aurora').slice(0,3),['aurora','pet','aurora']);
  const waits=b.foes.map(f=>f.wait);pick(w,'attack');until(w,turn('pet'));
  assert.deepEqual(b.foes.map(f=>f.wait),waits,'a espera só desconta no fim da rodada');
  assert.equal(TB.forecast(b,3)[0].ally,true);
  pick(w,'petWait');until(w,turn('hero'));assert.equal(b.turn,1);
  assert.ok(b.foes[0].wait<waits[0]);
});
test('os golpes ferem o alvo, os de todos acertam todos e a fila prevista é a que acontece',()=>{
  for(const id of IDS){
    const w=battle(id),b=until(w,turn('hero'));b.who='pet';for(const f of b.foes)f.wait=9;
    const hp=b.foes.map(f=>f.e.hp);pick(w,'petStrike');until(w,turn('hero'));
    const hurt=b.foes.map((f,i)=>f.e.hp<hp[i]);assert.ok(hurt[0],id);
    assert.equal(hurt.slice(1).every(Boolean),Pets.PETS[id].strike.reach==='all',id);
    assert.ok(b.bond>=TB.BOND.strike,id+' enche o Laço');
  }
});
test('apoios: cada um faz o que diz e descansa três turnos dele',()=>{
  const ran=id=>{const w=battle(id),b=until(w,turn('hero'));w.hero.maxHp=100;w.hero.hp=40;w.hero.energy=0;for(const f of b.foes)f.wait=9;b.who='pet';pick(w,'petAid');until(w,x=>turn('hero')(x));return{w,b,h:w.hero};};
  let r=ran('emberling');assert.equal(r.h.hp,68);
  r=ran('musgo');assert.equal(r.h.hp,54);assert.equal(r.h.energy,25);
  r=ran('rajada');assert.equal(r.b.lumes,2);
  r=ran('nivea');assert.equal(r.b.shield,24);
  r=ran('fuligem');assert.deepEqual([r.b.guard.mult,r.b.guard.uses],[.5,1]);
  r=ran('seixo');assert.deepEqual([r.b.guard.mult,r.b.guard.uses],[.65,2]);
  r=ran('espira');assert.equal(r.h.hp,64,'12% agora e 12% no turno seguinte');
  r=ran('brisa');assert.equal(r.b.bonus,true);const waits=r.b.foes.map(f=>f.wait);assert.deepEqual(waits,[9,9,9],'a rodada ainda não acabou');
  pick(r.w,'attack');until(r.w,b=>b.foes[0].wait===8);until(r.w,turn('hero'));assert.equal(r.b.bonus,false);
  // Descanso: indisponível por três turnos do companheiro.
  let n=0;const {w,b}=ran('nivea');for(;;){for(const f of b.foes)f.wait=9;pick(w,'attack');until(w,turn('pet'));if(TB.commands(w).pet[1].ok)break;n++;pick(w,'petWait');until(w,turn('hero'));}
  assert.equal(n,Pets.AID_REST,'turnos de descanso');
});
test('proteções diminuem o dano: véu corta pela metade e o escudo absorve',()=>{
  const taken=(id)=>{const w=battle(id||'nivea'),b=until(w,turn('hero'));for(const f of b.foes)f.wait=9;b.boss.step=1;b.boss.wait=1;b.who='pet';const hp=w.hero.hp;pick(w,id?'petAid':'petWait');until(w,turn('hero'));return{lost:hp-w.hero.hp,b};};
  const plain=taken(null).lost;assert.ok(plain>5);
  const veil=taken('fuligem');assert.equal(veil.lost,Math.round(plain*.5));assert.equal(veil.b.guard,null,'gasta num ataque');
  const shield=taken('nivea');assert.equal(shield.lost,Math.max(0,plain-24));assert.equal(shield.b.shield,Math.max(0,24-plain));
});
test('golpe conjunto: só com o Laço cheio, gasta a vez dos dois e muda com o elemento',()=>{
  for(const id of ['fuligem','espira','brisa','seixo'])for(const room of ['salao','cisterna','orquidario']){
    const w=battle(id,room),b=until(w,turn('hero')),el=Pets.PETS[id].element;for(const f of b.foes)f.wait=9;
    assert.equal(TB.commands(w).root.at(-1).ok,false);
    b.bond=100;const hp=b.foes.map(f=>f.e.hp);pick(w,'joint');assert.equal(b.act.element,el);assert.equal(b.bond,0);
    // Ninguém passa por cima da mureta do poço.
    until(w,x=>{if(room==='cisterna')for(const p of [w.hero,w.pet])assert.ok(Math.hypot(p.x-b.boss.home.x,p.y-b.boss.home.y)>=44,id);return x.phase==='command';});
    assert.equal(b.who,'hero','a rodada acabou');assert.equal(b.turn,1);
    const hurt=b.foes.map((f,i)=>f.e.hp<hp[i]);assert.ok(hurt[0]);assert.equal(hurt.slice(1).every(Boolean),!Pets.JOINTS[el].one,id);
    if(el==='water')assert.equal(b.boss.wait,b.boss.def.speed,'a onda atrasa até o limite da espera, menos a rodada');
    if(el==='earth')assert.equal(b.guard.kind,'quake');
  }
});
test('travas: a do elemento quebra com o golpe dele; terra quebra qualquer uma',()=>{
  for(const [id,type] of [['espira','gelo'],['emberling','brasa'],['rajada','corte'],['musgo','luz']]){
    const w=battle(id),b=until(w,turn('hero'));for(const f of b.foes)f.wait=9;b.who='pet';
    b.boss.cast={move:'tomos',turns:3,total:3,locks:[{type,broken:false},{type:'outra',broken:false}]};
    pick(w,'petStrike');until(w,turn('hero'));assert.equal(b.boss.cast.locks[0].broken,true,id);
  }
});
test('vitória com o companheiro: a luta termina e ele volta a ser fada',()=>{
  const w=battle('nivea'),sharp=w=>{const a=w.battle?.act;if(!a)return none;const s=a.strikes.find(s=>!s.done&&!s.timed&&!s.early);return s&&Math.abs(a.t+DT-s.at)<DT*.6?{press:true}:none;};
  let rounds=0;
  for(let i=0;i<60000&&w.battle;i++){const b=w.battle;if(b.phase==='command'){const c=TB.commands(w);if(b.who==='hero'){rounds++;pick(w,c.root.at(-1).ok?'joint':'attack');}else pick(w,'petStrike');}else TB.step(w,sharp(w),DT);}
  assert.equal(w.battle,null);assert.ok(w.pet.fairy);assert.ok(rounds>=6&&rounds<=22,'rodadas: '+rounds);
});
test('encenação: quadros existem, a cena anda com o relógio da ação, a câmera sabe para onde olhar e tudo volta ao lugar',()=>{
  const Moves=require('../dist/isometrico/companion-moves.js');
  for(const id of IDS)for(const [who,cmd] of [['pet','petStrike'],['pet','petAid'],['hero','joint']]){
    const w=battle(id),b=until(w,turn('hero')),el=Pets.PETS[id].element,tag=id+' '+cmd;for(const f of b.foes)f.wait=9;b.who=who;b.bond=100;
    pick(w,cmd);const act=b.act;assert.ok(act,tag);let cams=0,echoes=0,scene=0;const seen=[]; // os eventos são de cada quadro
    for(let i=0;i<900&&b.act===act;i++){
      TB.step(w,none,DT);seen.push(...w.events);const p=w.pet,h=w.hero;
      assert.ok(h.t>=0&&[p.x,p.y,h.x,h.y].every(Number.isFinite),tag);
      if(p.state==='strike')assert.ok(Number.isInteger(p.frame)&&p.frame>=0&&p.frame<26,tag+' quadro '+p.frame);
      const c=act.cam(act.t);if(c){cams++;assert.ok([c.x,c.y,c.z].every(Number.isFinite)&&c.zoom>.9&&c.zoom<1.6,tag);}
      const f=b.fx.find(f=>f.kind==='scene');if(f&&b.act===act){scene++;assert.equal(f.t,act.t,tag);}
      echoes+=(p.echo?.length||0)+(h.echo?.length||0);
    }
    assert.ok(cams>30&&scene>30,tag);
    if(cmd==='joint'){assert.ok(echoes>0||el==='water',tag);assert.ok(act.cine(1)&&!act.cine(act.end),tag);assert.ok(seen.some(e=>e.type==='strikeBurst'&&e.joint&&e.element===el),tag);}
    if(cmd==='petStrike')assert.equal(seen.filter(e=>e.type==='strikeBurst').length,Moves.TIMES[id].hit.length,tag);
    until(w,b=>b.phase==='command');
    assert.ok(!w.hero.hop&&!w.hero.hide&&!w.pet.hide&&!w.pet.z,tag+' de volta ao chão');
    assert.ok(Math.hypot(w.hero.x-b.home.x,w.hero.y-b.home.y)<1&&Math.hypot(w.pet.x-b.ally.home.x,w.pet.y-b.ally.home.y)<1,tag+' de volta ao lugar');
  }
});
test('golpe conjunto: todo companheiro tem o seu filme, com o arquivo no lugar e as duas falas da Aurora',()=>{
  const fs=require('node:fs'),path=require('node:path'),{FILMS,has}=require('../dist/isometrico/joint-film.js');
  assert.deepEqual(Object.keys(FILMS).sort(),[...IDS].sort());
  for(const id of IDS){
    const f=FILMS[id],P=Pets.PETS[id],file=path.join(__dirname,'../dist/isometrico',f.src.split('?')[0]);
    assert.ok(has(id)&&fs.statSync(file).size>500000,id);assert.ok(f.end>3&&f.end<4,id);
    assert.deepEqual(f.lines.map(l=>l[2]),[`Vamos, ${P.pet}!`,`${Pets.JOINTS[P.element].name}!`],id);
    assert.ok(f.lines.every(l=>l[0]<l[1]&&l[1]<f.end),id);
  }
});
test('golpe forte dos mini-chefes: cada um tem o seu filme, com o arquivo no lugar, e o golpe avisado existe',()=>{
  const fs=require('node:fs'),path=require('node:path'),{CHEFES}=require('../dist/isometrico/joint-film.js'),Turn=require('../dist/isometrico/turn-battle.js');
  assert.deepEqual(Object.keys(CHEFES).sort(),Object.keys(Turn.FOES).filter(id=>Turn.isBoss(id)).sort());
  for(const [id,f] of Object.entries(CHEFES)){
    assert.ok(fs.statSync(path.join(__dirname,'../dist/isometrico',f.src.split('?')[0])).size>500000,id);assert.ok(f.end>3&&f.end<4,id);
    for(const m of f.moves)assert.ok(Turn.MOVES[m]?.cast>=2,`${id}: ${m}`);
    const F=Turn.FOES[id];assert.ok(f.moves.some(m=>(F.final?F.fury:F.pattern).includes(m)),`${id}: aparece na luta`); // o do Orven é o da segunda parte
  }
});

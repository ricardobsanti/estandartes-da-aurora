// Salas grandes (0.48): câmera que acompanha a Aurora, limites por sala e o andar de teste do salão.
const {test}=require('node:test');const assert=require('node:assert/strict');
const D=require('../dist/masmorra/dungeon.js'),C=require('../dist/masmorra/combat.js'),M=require('../dist/isometrico/room-model.js');
const Cam=require('../dist/isometrico/room-camera.js'),Ch=require('../dist/isometrico/chapter.js'),Hall=require('../dist/isometrico/long-hall.js');
const view={w:512,h:288};
const big=Hall.HALL.bounds,room={bounds:big},small={bounds:M.BASE};
const covers=(o,b)=>{const e=Cam.extent(b);return o.x+e.left<=.5&&o.x+e.right>=view.w-.5&&o.y+e.top<=.5&&o.y+e.bottom>=view.h-.5;}; // origem em pixels inteiros: meio pixel de folga
function hall(){const w=C.createWorld(7);w.prototype='salao';M.prepare(w);return w;}
const idle=()=>({move:{x:0,y:0}});

test('câmera: sala grande centraliza a Aurora e nunca deixa a tela sair da sala',()=>{
 const cam=Cam.create(),mid={x:640,y:288};
 const o=Cam.snap(cam,room,view,mid,0),s=Cam.screenOf(mid);
 assert.equal(o.x+Math.round(s.x),view.w/2);assert.equal(o.y+Math.round(s.y),view.h/2+Cam.FOCUS_Y);
 for(const corner of [{x:52,y:84},{x:1228,y:84},{x:52,y:492},{x:1228,y:492}])assert.ok(covers(Cam.snap(Cam.create(),room,view,corner,0),big),JSON.stringify(corner));
 assert.ok(Number.isInteger(o.x)&&Number.isInteger(o.y));
});
test('câmera: sala menor que a tela fica centrada, onde quer que a Aurora esteja',()=>{
 const wide={w:900,h:600},a=Cam.snap(Cam.create(),small,wide,{x:60,y:90},0),b=Cam.snap(Cam.create(),small,wide,{x:460,y:300},0);
 assert.deepEqual(a,b);const e=Cam.extent(M.BASE);
 assert.ok(Math.abs(a.x+(e.left+e.right)/2-wide.w/2)<=.5&&Math.abs(a.y+(e.top+e.bottom)/2-wide.h/2)<=.5);
});
test('câmera: segue com suavidade, alcança a Aurora parada e encaixa ao trocar de sala',()=>{
 const cam=Cam.create(),h={x:300,y:240};Cam.snap(cam,room,view,h,0);
 h.x=420;const first=Cam.follow(cam,room,view,h,1/60),goal=Cam.snap(Cam.create(),room,view,h,0);
 const before=Cam.snap(Cam.create(),room,view,{x:300,y:240},0);
 assert.ok(Math.abs(first.x-before.x)<Math.abs(goal.x-before.x),'não pula de uma vez');
 let o;for(let n=2;n<240;n++)o=Cam.follow(cam,room,view,h,n/60);
 assert.ok(Math.abs(o.x-goal.x)<=1&&Math.abs(o.y-goal.y)<=1,'chega ao alvo');
 const other={bounds:{x0:40,y0:72,x1:900,y1:500}},jump=Cam.follow(cam,other,view,{x:800,y:400},4.1);
 assert.deepEqual(jump,Cam.snap(Cam.create(),other,view,{x:800,y:400},0));
 assert.deepEqual(Cam.follow(cam,other,view,{x:100,y:100},99),Cam.snap(Cam.create(),other,view,{x:100,y:100},0),'salto no tempo encaixa');
});
test('câmera: o avanço na direção do passo é limitado e some com o movimento reduzido',()=>{
 const run=reduced=>{const cam=Cam.create(),h={x:200,y:280};Cam.snap(cam,room,view,h,0);for(let n=1;n<=180;n++){h.x+=105/60;Cam.follow(cam,room,view,h,n/60,reduced);}return cam.lead;};
 const lead=run(false);assert.ok(lead.x>8&&lead.x<=24.001&&Math.abs(lead.y)<=14.001,JSON.stringify(lead));
 assert.deepEqual(run(true),{x:0,y:0});
});
test('limites por sala: ativar a sala grande move paredes e portas; sem limites volta ao capítulo',()=>{
 M.setRoom(null);assert.deepEqual({...D.INNER},M.BASE);assert.equal(D.DOOR.n.x,256);assert.equal(D.DOOR.w.y,192);
 const r={bounds:big,doorAt:{w:192,s:700}};M.setRoom(r);
 assert.deepEqual({...D.INNER},big);assert.deepEqual({...M.B},big);
 assert.equal(D.DOOR.w.y,192);assert.equal(D.DOOR.s.x,700);assert.equal(D.DOOR.e.x,big.x1);assert.equal(D.DOOR.e.y,(big.y0+big.y1)/2);
 assert.equal(M.withRoom(null,()=>D.INNER.x1),472);assert.equal(D.INNER.x1,big.x1,'withRoom devolve a sala anterior');
 M.setRoom(null);assert.equal(D.INNER.x1,472);
 const f=M.frame();assert.deepEqual(f,{w:700,h:430,tall:0,o:{x:325,y:106}});
});
test('salão: começa na porta oeste, portas abertas, tudo dentro da sala e sem bloquear a entrada',()=>{
 const w=hall(),h=Hall.HALL;
 assert.equal(w.room.id,'hall');assert.equal(w.floor.rooms.size,2);assert.equal(w.doorsOpen,true);
 assert.deepEqual({...D.INNER},h.bounds);assert.ok(w.hero.x<70&&Math.abs(w.hero.y-192)<1,JSON.stringify(w.hero));
 assert.equal(D.blockedLocal(w.room,w.hero.x,w.hero.y,6,true),false);
 const inside=(x,y,m=0)=>x>=h.bounds.x0+m&&x<=h.bounds.x1-m&&y>=h.bounds.y0+m&&y<=h.bounds.y1-m;
 for(const p of w.room.props)assert.ok(inside(p.x,p.y,8),p.kind+' '+p.x+','+p.y);
 for(const s of w.room.spawns)assert.ok(inside(s.x,s.y,12)&&(s.type==='ermitao'||s.wake>0&&s.group),s.type);
 for(const l of w.room.lights)assert.ok(inside(l.x,l.y));
 for(const t of w.room.traps)assert.ok(t.y-t.d/2>=h.bounds.y0&&t.y+t.d/2<=h.bounds.y1,'lanças cabem na sala');
 // As lanças cobrem a largura: não há corredor seguro em volta delas.
 const r=C.TUNING?.hero?.radius||8;for(const t of w.room.traps)assert.ok(t.y-t.d/2<=h.bounds.y0+r&&t.y+t.d/2>=h.bounds.y1-r);
});
test('salão: inimigos esperam a Aurora chegar perto e o grupo desperta junto',()=>{
 const w=hall();w.grace=0;const start=w.enemies.map(e=>({x:e.x,y:e.y}));
 for(let n=0;n<120;n++){C.step(w,idle(),1/60);w.hero.hp=w.hero.maxHp;}
 assert.ok(w.enemies.every(e=>!e.awake),'ninguém acorda de longe');
 w.enemies.forEach((e,i)=>assert.ok(Math.hypot(e.x-start[i].x,e.y-start[i].y)<1,e.type+' parado'));
 const arena=w.enemies.filter(e=>e.group==='mirante'),first=arena[0];
 Object.assign(w.hero,{x:first.x-first.wake+20,y:first.y});
 for(let n=0;n<3;n++){C.step(w,idle(),1/60);w.hero.hp=w.hero.maxHp;}
 assert.ok(arena.every(e=>e.awake),'o mirante acorda inteiro');
 assert.ok(w.enemies.filter(e=>e.group!=='mirante').every(e=>!e.awake),'os outros grupos seguem esperando');
});
test('salão: voltar ao Arquivo restaura os limites e a porta leste do Arquivo',()=>{
 const w=hall(),archive=w.floor.rooms.get(D.key(0,0));
 C.enterRoom(w,archive,'w');
 assert.equal(w.room.id,'archive');assert.deepEqual({...D.INNER},M.BASE);
 assert.ok(Math.abs(w.hero.x-(472-18))<1&&Math.abs(w.hero.y-192)<1,JSON.stringify(w.hero));
 C.enterRoom(w,w.floor.rooms.get(D.key(1,0)),'e');assert.deepEqual({...D.INNER},Hall.HALL.bounds);
});
test('salas de uma tela não mudam: sem limites próprios e com portas que trancam',()=>{
 const w=C.createWorld(7);M.prepare(w);
 for(const r of w.floor.rooms.values())assert.equal(!!r.bounds,!!r.miniboss,r.id);
 const combat=[...w.floor.rooms.values()].find(r=>!r.cleared&&r.spawns.length&&!r.bounds);
 C.enterRoom(w,combat,'e');assert.equal(w.doorsOpen,false);assert.ok(w.enemies.every(e=>e.wake===undefined));
 assert.deepEqual({...D.INNER},M.BASE);
});

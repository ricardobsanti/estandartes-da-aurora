const {test} = require('node:test');
const assert = require('node:assert/strict');
const {create,axes} = require('../dist/gamepad.js');

const xbox = () => ({
  index:2, mapping:'standard', connected:true, axes:[0,0,0,0],
  buttons:Array.from({length:17},() => ({pressed:false,value:0})),
});

test('analógico filtra deriva radial e mantém diagonais na velocidade máxima', () => {
  assert.deepEqual(axes(.1,.1),{x:0,y:0});
  assert.deepEqual(axes(undefined,NaN),{x:0,y:0});
  assert.ok(axes(.6,0).x > .4 && axes(.6,0).x < .6);
  const {x,y}=axes(1,1);
  assert.ok(Math.abs(Math.hypot(x,y)-1)<1e-8);
});

test('botão held não repete ações e a primeira leitura protege a troca de página', () => {
  const pad=xbox(), controller=create(() => [null,{...pad,mapping:''},pad]);
  pad.buttons[0].pressed=true;
  assert.equal(controller.read(0).tap.a,false);
  assert.equal(controller.read(20).held.a,true);
  pad.buttons[0].pressed=false;
  controller.read(40);
  pad.buttons[0].pressed=true;
  assert.equal(controller.read(60).tap.a,true);
  assert.equal(controller.read(80).tap.a,false);
  pad.buttons[7].value=.8;
  assert.equal(controller.read(100).tap.rt,true);
  assert.equal(controller.active,true);
});

test('direcional navega com repetição e desconexão limpa os botões', () => {
  const pad=xbox(), controller=create(() => [pad]);
  controller.read(0);
  pad.buttons[13].pressed=true;
  assert.equal(controller.read(10).nav,'down');
  assert.equal(controller.read(349).nav,null);
  assert.equal(controller.read(350).nav,'down');
  assert.equal(controller.read(410).nav,null);
  assert.equal(controller.read(475).nav,'down');
  pad.connected=false;
  const lost=controller.read(480);
  assert.equal(lost.connected,false);
  assert.deepEqual(lost.move,{x:0,y:0});
  assert.deepEqual(lost.held,{});
  assert.equal(controller.active,false);
});

test('API ausente ou bloqueada não impede jogar com teclado e toque', () => {
  const controller=create(() => { throw Error('bloqueado'); });
  assert.equal(controller.read(0).connected,false);
});

test('controle Xbox no segundo índice assume ao apertar B, mesmo com o primeiro conectado',()=>{
  const idle=xbox(),player={...xbox(),id:'Xbox Wireless Controller',mapping:'',index:3};
  const controller=create(()=>[null,idle,player]);
  controller.read(0);
  player.buttons[1].pressed=true;
  assert.equal(controller.read(16).tap.b,true);
  player.buttons[1].pressed=false;
  player.buttons[6].value=.8;
  assert.equal(controller.read(32).tap.lt,true);
  assert.equal(controller.status,'connected');
});

test('troca do controle no mesmo índice rearma B e evita repetir ação antiga',()=>{
  const pad={...xbox(),id:'Xbox Wireless Controller'};
  const controller=create(()=>[pad]);
  controller.read(0);
  pad.buttons[1].pressed=true;
  assert.equal(controller.read(16).tap.b,true);
  controller.forget(pad.index);
  assert.equal(controller.read(32).tap.b,false);
  pad.buttons[1].pressed=false;
  controller.read(48);
  pad.buttons[1].pressed=true;
  assert.equal(controller.read(64).tap.b,true);
});

test('layout desconhecido tem status próprio e não dispara comandos',()=>{
  const pad={...xbox(),id:'USB Gamepad',mapping:''};
  const controller=create(()=>[pad]);
  assert.equal(controller.read(0).connected,false);
  assert.equal(controller.status,'unsupported');
});

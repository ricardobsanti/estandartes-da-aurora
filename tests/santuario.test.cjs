const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../dist/santuario/model.js');
test('analog dead zone, magnitude and diagonal normalization',()=>{assert.deepEqual(M.vector(.05,.05,.12),{x:0,y:0});assert.equal(Math.hypot(...Object.values(M.vector(1,1))),1);const v=M.vector(.5,0,.12);assert.ok(v.x>0&&v.x<1);assert.equal(v.y,0)});
test('spawn and enemies stand on free ground',()=>{assert.ok(!M.blocked(M.spawn.x,M.spawn.y));for(const p of M.enemies)assert.ok(!M.blocked(p.x,p.y))});
test('large and diagonal sweeps cannot pass through walls or pillars',()=>{let p=M.sweep(592,500,0,1500);assert.ok(p.hit);assert.ok(!M.blocked(p.x,p.y));assert.ok(p.y<800);p={x:592,y:480};for(let i=0;i<120;i++){p=M.sweep(p.x,p.y,4,-4);assert.ok(!M.blocked(p.x,p.y))}});
test('gate center is open while its stone legs block the feet',()=>{assert.ok(!M.blocked(592,256));assert.ok(M.blocked(559,256));assert.ok(M.blocked(625,256))});
test('attacks do not cross pillars',()=>{const p=M.props.find(p=>p.asset===7);assert.equal(M.line({x:p.x-25,y:p.y},{x:p.x+25,y:p.y}),false);assert.equal(M.line({x:580,y:480},{x:640,y:480}),true)});

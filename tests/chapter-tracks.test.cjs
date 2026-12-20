const {test}=require('node:test');const assert=require('node:assert/strict');
const {TRACKS,current,pulse}=require('../dist/kalandra/chapter-tracks.js');
test('legendas dos dois capítulos cabem no plano, não se sobrepõem e preservam as falas',()=>{
 for(const [chapter,shots] of Object.entries(TRACKS)){
  const durations=chapter==='archive'?[6.6,6.4,7,5.6,9,6.2]:[6.6,6.6,7,5.6,11,6.8];
  assert.equal(shots.length,6);
  for(let i=0;i<shots.length;i++)for(let j=0;j<shots[i].length;j++){
   const c=shots[i][j];assert.ok(c.start<c.end&&c.end<=durations[i]);assert.ok(c.text.length<100);if(j)assert.ok(c.start>=shots[i][j-1].end);
   assert.equal(current(chapter,i,c.start)?.text,c.text);assert.notEqual(current(chapter,i,c.end),c);
  }
 }
 assert.match(TRACKS.archive[4].map(x=>x.text).join(' '),/um por um/);
 assert.match(TRACKS.glasshouse[4].map(x=>x.text).join(' '),/erguer os Estandartes/);
});
test('efeito começa no mesmo instante do som e decai sem ficar ativo antes dele',()=>{
 assert.equal(pulse(.2,.3),0);assert.equal(pulse(.3,.3),0);assert.notEqual(pulse(.4,.3),0);assert.ok(Math.abs(pulse(8,.3))<.00001);
});

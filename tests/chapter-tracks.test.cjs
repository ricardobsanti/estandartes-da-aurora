const {test}=require('node:test');const assert=require('node:assert/strict');
const {TRACKS,current,pulse}=require('../dist/kalandra/chapter-tracks.js');
// Duração de cada plano dos filmes, medida nos próprios módulos que os tocam.
const fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'../dist/kalandra',f),'utf8');
const spans=(start,end)=>start.map((at,i)=>+((start[i+1]??end)-at).toFixed(2));
const FILMS={};for(const m of read('chapter-cine.js').matchAll(/^\s+(\w+):\{src:'([^'?]+)[^']*',start:(\[[^\]]+\]),end:([\d.]+),focus:(\[[^\]]+\]),still:(\[[^\]]+\]),title:(\[[^\]]+\])/gm))FILMS[m[1]]={src:m[2],start:JSON.parse(m[3]),end:+m[4],focus:JSON.parse(m[5]),still:JSON.parse(m[6]),title:JSON.parse(m[7])};
{const s=read('intro.js');FILMS.prologue={src:s.match(/assets\/(prologo-animado\.mp4)/)[1],start:JSON.parse(s.match(/VSTART = (\[[^\]]+\])/)[1]),end:+s.match(/VEND = ([\d.]+)/)[1],focus:JSON.parse(s.match(/VFOCUS = (\[[^\]]+\])/)[1])};}
// Filmes no meio do capítulo (Montanha): sem quadro final com título.
const MEIO={};for(const m of read('filme.js').matchAll(/^\s+(\w+):\{src:'([^'?]+)[^']*',start:(\[[^\]]+\]),end:([\d.]+)\}/gm))MEIO[m[1]]={src:m[2],start:JSON.parse(m[3]),end:+m[4]};
test('os filmes da Montanha existem e cada plano tem a sua lista de falas',()=>{
 assert.deepEqual(Object.keys(MEIO),['companheiros','queda','labirinto','guardado','final']);
 for(const [id,f] of Object.entries(MEIO)){assert.ok(fs.statSync(path.join(__dirname,'../dist/kalandra/assets',f.src)).size>5e6,id);assert.ok(spans(f.start,f.end).every(d=>d>1),id);assert.equal(TRACKS[id+'_video'].length,f.start.length);}
});
test('os cinco filmes existem, com planos em ordem, enquadramento e título dentro do último plano',()=>{
 assert.deepEqual(Object.keys(FILMS).sort(),['archive','forest','glasshouse','mountain','prologue']);
 for(const [id,f] of Object.entries(FILMS)){
  assert.ok(fs.statSync(path.join(__dirname,'../dist/kalandra/assets',f.src)).size>5e6,id);
  assert.ok(spans(f.start,f.end).every(d=>d>1),id);assert.equal(f.focus.length,f.start.length);assert.ok(f.focus.every(v=>v>=0&&v<=1));
  assert.equal(TRACKS[id+'_video'].length,f.start.length);
  if(f.still){assert.equal(f.still.length,f.start.length);assert.ok(f.still.every((v,i)=>v<6&&(!i||v>=f.still[i-1])));assert.ok(f.title[1]<=f.end-f.start.at(-1));}
 }
});
test('legendas dos capítulos cabem no plano, não se sobrepõem e preservam as falas',()=>{
 for(const [chapter,shots] of Object.entries(TRACKS)){
  const film=chapter.endsWith('_video')&&(FILMS[chapter.slice(0,-6)]||MEIO[chapter.slice(0,-6)]);
  const durations=film?spans(film.start,film.end):{archive:[6.6,6.4,7,5.6,9,6.2],glasshouse:[6.6,6.6,7,5.6,11,6.8],forest:[8,7.2,7.2,6.4,8,6.8],mountain:[13.4,8,8,7.4,8,6.8],prologue:[3,6.6,6.4,6.6,3.4,6.6]}[chapter];
  assert.equal(shots.length,durations.length);
  for(let i=0;i<shots.length;i++)for(let j=0;j<shots[i].length;j++){
   const c=shots[i][j];assert.ok(c.start<c.end&&c.end<=durations[i]);assert.ok(c.text.length<100);if(j)assert.ok(c.start>=shots[i][j-1].end);
   assert.equal(current(chapter,i,c.start)?.text,c.text);assert.notEqual(current(chapter,i,c.end),c);
  }
 }
 assert.match(TRACKS.archive[4].map(x=>x.text).join(' '),/um por um/);
 for(const id of ['prologue','archive','glasshouse','forest','mountain']){const say=t=>[...new Set(t.flat().map(x=>x.text.replace(/^…/,'')))].join(' ').replace(/… um por um/g,' um por um');if(id!=='archive')assert.equal(say(TRACKS[id+'_video']),say(TRACKS[id]),id);}
 assert.match(TRACKS.archive_video.flat().map(x=>x.text).join(' '),/um por um/);
 assert.match(TRACKS.glasshouse[4].map(x=>x.text).join(' '),/erguer os Estandartes/);
});
test('prólogo preserva o espanto e a chegada à Kalandra em frases inteiras',()=>{
 assert.match(current('prologue',2,2.2).text,/luz/);assert.equal(current('prologue',3,.9).speaker,'Aurora');assert.equal(current('prologue',5,3.3).text,'Onde… eu tô?');
});

test('efeito começa no mesmo instante do som e decai sem ficar ativo antes dele',()=>{
 assert.equal(pulse(.2,.3),0);assert.equal(pulse(.3,.3),0);assert.notEqual(pulse(.4,.3),0);assert.ok(Math.abs(pulse(8,.3))<.00001);
});

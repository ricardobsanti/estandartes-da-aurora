const {test}=require('node:test');
const assert=require('node:assert/strict');
const {play}=require('../dist/kalandra/studio-sound.js');
function audio(){
 const events=[],gainEvents=[],mix={connect(bus){events.push(['connect',bus])},disconnect(){events.push(['disconnect'])},gain:{value:.72,cancelScheduledValues(t){gainEvents.push(['cancel',t])},setValueAtTime(v,t){gainEvents.push(['set',v,t])},linearRampToValueAtTime(v,t){gainEvents.push(['fade',v,t])}}};
 return {events,gainEvents,engine:{live:true,ctx:{currentTime:10},buses:{sfx:'sfx'},gainNode:()=>mix,tone(dest,o){events.push(['tone',o]);return{stop:t=>events.push(['stop',t])}},bell(dest,midi,at,v,pan,len){events.push(['bell',{midi,at,v,pan,len}])},burst(dest,o){events.push(['noise',o])}}};
}
test('vinheta não agenda som com motor bloqueado ou silenciado',()=>{
 assert.equal(play({engine:{live:false}}).started,false);assert.doesNotThrow(()=>play(null).stop());
});
test('pular interrompe a vinheta inteira, inclusive notas futuras, sem desconectar o barramento global',async()=>{
 const a=audio(),sting=play(a);assert.equal(sting.started,true);assert.deepEqual(a.events[0],['connect','sfx']);
 assert.ok(a.events.some(([kind,o])=>kind==='noise'&&o.at>14));
 sting.stop();const count=a.gainEvents.length;sting.stop();assert.equal(a.gainEvents.length,count);
 assert.deepEqual(a.gainEvents.at(-1),['fade',0,10.045]);
 await new Promise(r=>setTimeout(r,90));assert.equal(a.events.filter(e=>e[0]==='disconnect').length,1);
});
test('movimento reduzido recebe assinatura curta sem o impacto tardio da animação completa',()=>{
 const a=audio();const sting=play(a,{reduced:true});
 assert.ok(a.events.filter(e=>['tone','bell','noise'].includes(e[0])).every(e=>e[1].at<=10.6));sting.stop();
});

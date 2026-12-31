// Resolve as três salas do Labirinto com as teclas de verdade (1 a 4 e F) e troca de companheiro pelo analógico direito.
const {chromium}=require('@playwright/test'),{fork}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const server=fork(path.resolve(__dirname,'../tools/serve.cjs'),[],{env:{...process.env,PORT:'4208'},stdio:'pipe'}),TECLA={fire:'Digit1',water:'Digit2',wind:'Digit3',earth:'Digit4'},VENCE={fire:'water',wind:'fire',earth:'wind',water:'earth'};
(async()=>{await new Promise(r=>server.stdout.once('data',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{
 // três salas por vez: com as nove juntas o relógio de cada uma atrasa e o teste erra o compasso
 const vagas=[Promise.resolve(),Promise.resolve(),Promise.resolve()];let vez=0;
 const errors=[],joga=(sala,fn)=>{if(process.env.SALAS&&!process.env.SALAS.split(',').includes(sala))return;const i=vez++%3;return vagas[i]=vagas[i].then(()=>resolve(sala,fn));},resolve=async(sala,fn)=>{const p=await browser.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>errors.push(sala+': '+e.message));
  await p.addInitScript(()=>{window.testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]});localStorage.setItem('estandartes-som','0');localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]}));});
  await p.goto('http://127.0.0.1:4208/isometrico/sala.html?prototipo=labirinto&sala='+sala);await p.locator('#play:enabled').click();await p.waitForFunction(()=>window.auroraDungeon?.running,null,{timeout:30000});
  await p.evaluate(()=>{const w=auroraDungeon.world;w.enemies=[];window.viu=[];});
  const usa=async(el,x,y,espera=200)=>{await p.evaluate(([x,y])=>Object.assign(auroraDungeon.world.hero,{x,y,state:'move',t:0,hp:100}),[x,y]);await p.keyboard.press(TECLA[el]);await p.waitForFunction(el=>auroraDungeon.world.pet.element===el,el,{timeout:3000});await p.waitForTimeout(140);await p.keyboard.press('KeyF');await p.waitForTimeout(espera);};
  const abriu=()=>p.waitForFunction(()=>auroraDungeon.world.room.props.find(p=>p.tranca).broken&&!auroraDungeon.world.room.sealed,null,{timeout:9000}).catch(async()=>{throw new Error(sala+' não abriu: '+await p.evaluate(()=>JSON.stringify(auroraDungeon.world.room.lab)));});
  await fn(p,usa,abriu);console.log('ok',sala);await p.close();};
 const ponte=async p=>{ // sinos do sorteio: põe cada pedaço na parada pelo vento, com a tecla, e pesa os dois
  const e=await p.evaluate(()=>{const w=auroraDungeon.world,N=w.room.lab;N.rajada=999;return N.sinos;});
  for(const [c,l]of e){for(let i=0;i<5;i++){const at=await p.evaluate(([c])=>{const w=auroraDungeon.world,q=w.room.lab.pedacos[c];Object.assign(w.hero,{x:AuroraLabBridge.meio(c),y:q.y,state:'move',t:0,hp:100,aimDir:{x:0,y:0}});return q.l;},[c]);if(at===l)break;await p.keyboard.press('Digit3');await p.waitForTimeout(120);await p.keyboard.press('KeyF');await p.waitForTimeout(1300);}
   await p.keyboard.press('Digit4');await p.waitForTimeout(120);await p.keyboard.press('KeyF');await p.waitForTimeout(250);}
  assert.equal(await p.evaluate(()=>auroraDungeon.world.room.lab.presos),2);await p.evaluate(()=>Object.assign(auroraDungeon.world.hero,{x:640,y:336}));};
 await Promise.all([
  joga('forja',async(p,usa,abriu)=>{const F=()=>p.keyboard.press('KeyF').then(()=>p.waitForTimeout(250)),ordem=await p.evaluate(()=>auroraDungeon.world.room.lab.ordem);
   for(const k of ordem){const m=await p.evaluate(k=>{const m=auroraDungeon.world.room.lab.moldes[k];return{x:m.x,y:m.y+40,metal:m.metal,rachado:m.rachado};},k);if(m.rachado)await usa('earth',m.x,m.y);await usa('fire',m.x,m.y);
    if(m.metal==='ferro'){await p.waitForFunction(k=>auroraDungeon.world.room.lab.moldes[k].t>.59,k,{timeout:15000});await usa('wind',m.x,m.y);}
    await p.keyboard.press('Digit2');await p.waitForFunction(k=>auroraDungeon.world.room.lab.moldes[k].t>.79,k,{timeout:15000});await F();assert.equal(await p.evaluate(k=>auroraDungeon.world.room.lab.pecas[k].estado,k),'molde');
    await F();assert.equal(await p.evaluate(k=>auroraDungeon.world.room.lab.pecas[k].estado,k),'mao');await p.evaluate(()=>Object.assign(auroraDungeon.world.hero,{x:676,y:296}));await p.waitForTimeout(80);await F();}
   assert.equal(await p.evaluate(()=>auroraDungeon.world.room.lab.postas),3);await abriu();}),
  joga('galeria',async(p,usa,abriu)=>{const Q=await p.evaluate(()=>auroraDungeon.world.room.lab.quadros.map((q,i)=>({...AuroraLabGallery.LUGAR[i],els:AuroraLabGallery.QUADROS[q.id]})));
   for(const [i,q]of Q.entries())for(const [n,el]of q.els.entries()){await p.evaluate(()=>{auroraDungeon.world.enemies=[];});await usa(el,q.px+(q.lado==='w'?16:0),q.py+(q.lado==='n'?16:0));assert.equal(await p.evaluate(i=>auroraDungeon.world.room.lab.quadros[i].etapa,i),n+1);}await abriu();}),
  joga('relogio',async(p,usa,abriu)=>{const B=await p.evaluate(()=>AuroraLabClock.RODAS.map(b=>{const [cx,cy]=AuroraLabClock.CENTRO,d=Math.hypot(cx-b.x,cy-b.y);return[b.x+(cx-b.x)/d*58,b.y+(cy-b.y)/d*58];})),F=async k=>{await p.keyboard.press(k);await p.waitForTimeout(90);await p.keyboard.press('KeyF');await p.waitForTimeout(60);};
   for(const i of[1,3,2,0]){await usa('fire',...B[i]);await F('Digit3');await p.waitForFunction(i=>{const w=auroraDungeon.world,N=w.room.lab,r=N.rodas[i],C=AuroraLabClock,f=C.volta1((N.hora/12-r.turno)*r.lado);w.hero.hp=100;return r.vento<=0&&f<.12&&f>.06;},i,{timeout:30000});await F('Digit2');await p.keyboard.press('Digit4');
    await p.waitForFunction(i=>{const N=auroraDungeon.world.room.lab;return AuroraLabClock.longe(N.rodas[i].turno,N.hora/12)<.02;},i,{timeout:9000});await p.keyboard.press('KeyF');await p.waitForTimeout(120);assert(await p.evaluate(i=>AuroraLabClock.certa(auroraDungeon.world.room.lab,i)||auroraDungeon.world.room.lab.feito,i),'roda '+i);}
   await abriu();if(process.env.FOTOS){await p.waitForTimeout(3000);await p.screenshot({path:path.join(process.env.FOTOS,'relogio-anda.png')});}}),
  joga('quarto',async(p,usa,abriu)=>{await p.waitForFunction(()=>auroraDungeon.world.room.lab.preso,null,{timeout:4000});const {refem,nos}=await p.evaluate(()=>{const N=auroraDungeon.world.room.lab;return{refem:N.refem,nos:N.nos.map(n=>[n.x,n.y,n.el])};});
   await p.keyboard.press(TECLA[refem]);await p.waitForTimeout(200);assert.notEqual(await p.evaluate(()=>auroraDungeon.world.pet.element),refem,'quem está preso não atende');
   for(const [x,y,el]of nos)await usa(Object.keys(VENCE).find(e=>VENCE[el]===e),x,y+26,120);
   assert.equal(await p.evaluate(()=>auroraDungeon.world.pet.element),refem);await abriu();}),
  joga('escadaria',async(p,usa,abriu)=>{const poe=(x,y)=>p.evaluate(([x,y])=>Object.assign(auroraDungeon.world.hero,{x,y,state:'move',t:0,hp:100}),[x,y]),F=async()=>{await p.keyboard.press('KeyF');await p.waitForTimeout(120);},
    L=await p.evaluate(()=>{const E=AuroraLabStairs,N=auroraDungeon.world.room.lab;return N.lances.map((l,i)=>({a:E.PATAMAR[i],b:E.PATAMAR[i+1],P:l.map(q=>{const t=E.TRECHO[i],n=l.filter(k=>k.tipo!=='treva').length;return{tipo:q.tipo,at:q.tipo==='vao'?t.em(q.de-14):q.tipo==='balsa'?t.em(q.de-10):q.tipo==='treva'?null:t.em(q.m+(q.tipo==='sopro'&&l.some(k=>k.tipo==='balsa')?1:-1)*(q.meia+26),n>1?q.tipo==='sopro'?-14:14:0)};})}));});
   for(const [i,l]of L.entries()){for(const q of l.P){await p.evaluate(()=>{auroraDungeon.world.enemies=[];});
      if(q.tipo==='vao'){await usa('water',...q.at,1100);await usa('earth',...q.at);assert.equal(await p.evaluate(i=>auroraDungeon.world.room.lab.lances[i].find(q=>q.tipo==='vao').estado,i),'pedra');}
      if(q.tipo==='bica'){await usa('water',...q.at);assert(await p.evaluate(i=>auroraDungeon.world.room.lab.lances[i].find(q=>q.tipo==='bica').gelo>0,i));}
      if(q.tipo==='sopro'){await usa('earth',...q.at);assert(await p.evaluate(i=>auroraDungeon.world.room.lab.lances[i].find(q=>q.tipo==='sopro').muro>0,i));}
      if(q.tipo==='balsa'){await usa('wind',...q.at);assert(await p.evaluate(i=>!!auroraDungeon.world.room.lab.lances[i].find(q=>q.tipo==='balsa').vai,i));}}
    await p.keyboard.press('Digit4');await poe(l.a[0]+14,l.a[1]+6);await p.waitForTimeout(120);await F();assert(await p.evaluate(()=>auroraDungeon.world.room.lab.leva),'pega a chama '+i);
    await poe(l.b[0]+14,l.b[1]+6);await p.waitForTimeout(120);await F();assert(await p.evaluate(i=>auroraDungeon.world.room.lab.velas[i+1],i),'acende a vela '+(i+1));}
   await abriu();}),
  joga('ponte',async(p,usa,abriu)=>{await ponte(p);await abriu();}),
  joga('estufa',async(p,usa,abriu)=>{for(const [x,y]of[[232,474],[396,356],[496,420]])await usa('water',x,y,1300);for(const [x,y]of[[496,420],[396,356],[348,428]])await usa('earth',x,y);await usa('fire',420,412);await usa('wind',196,150,1000);await usa('fire',196,150);await usa('fire',716,406);await abriu();
   for(const [axes,el]of[[[0,0,1,0],'wind'],[[0,0,0,0],'wind'],[[0,0,0,1],'earth'],[[0,0,0,0],'earth'],[[0,0,-1,0],'water'],[[0,0,0,0],'water'],[[0,0,0,-1],'fire']]){await p.evaluate(a=>{window.testPad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,timestamp:performance.now(),axes:a,buttons:Array.from({length:17},()=>({pressed:false,value:0}))};},axes);await p.waitForTimeout(200);if(axes.some(Boolean)||el!=='wind')assert.equal(await p.evaluate(()=>auroraDungeon.world.pet.element),el,'analógico '+axes);}
   if(process.env.FOTOS)await p.screenshot({path:path.join(process.env.FOTOS,'controle.png')});}),
  joga('moinho',async(p,usa,abriu)=>{await usa('fire',238,110,2200);await usa('water',240,330);await usa('earth',324,214,2400);await usa('water',490,330);await usa('earth',324,214,2600);await p.evaluate(()=>{const n=auroraDungeon.world.room.lab;if(n.gelo[0])n.gelo[0].t=.05;});await p.waitForTimeout(900);for(let i=0;i<3;i++)await usa('wind',640,390,2600);if(process.env.FOTOS)await p.screenshot({path:path.join(process.env.FOTOS,'velas-girando.png')});await usa('wind',640,390);await abriu();}),
  joga('estatuas',async(p,usa,abriu)=>{const {vao,R,E,V}=await p.evaluate(()=>{const S=AuroraLabRooms,n=auroraDungeon.world.room.lab;return{vao:n.vao,R:S.RODA4,E:S.ESTATUAS.map(s=>[s.x,s.y]),V:S.noArco(n.vao,.5)};}),C=[340,336],junto=([x,y],k)=>[x+(C[0]-x)*k,y+(C[1]-y)*k];
   for(const d of[1,2,3]){const i=(vao+d)%4;await usa(R[i],...junto(E[i],.26),1500);}await usa(VENCE[R[vao]],...junto(V,.16),500);await usa(R[vao],...junto(E[vao],.26),1500);await abriu();})]);
 assert.deepEqual(errors,[]);console.log('OK os enigmas se resolvem pelas teclas');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());

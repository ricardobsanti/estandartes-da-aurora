(function(root){
  'use strict';
  // Filme do golpe conjunto: uma faixa diagonal com a Aurora e o companheiro rasga a tela toda vez que o golpe
  // é usado. A batalha continua viva em volta, espera a faixa se quebrar e só então o golpe cai.
  // O vídeo traz a cor em cima e a transparência embaixo; o WebGL junta as duas.
  // Desde a 0.63 o golpe forte de cada mini-chefe também tem o seu, que entra pelo lado dele.
  // Se o navegador não conseguir tocar o vídeo, a luta segue com a cena desenhada.
  const film=(id,name,strike)=>({src:`assets/golpes/${id}.mp4?v=0.65.1`,end:3.42,lines:[[.20,1.32,`Vamos, ${name}!`],[1.38,2.70,`${strike}!`]]});
  const FILMS={
    emberling:film('emberling','Fagulha','Ciclone de Brasa'),fuligem:film('fuligem','Fuligem','Ciclone de Brasa'),
    nivea:film('nivea','Nívea','Maré Glacial'),espira:film('espira','Espira','Maré Glacial'),
    brisa:film('brisa','Brisa','Dança do Vendaval'),rajada:film('rajada','Rajada','Dança do Vendaval'),
    seixo:film('seixo','Seixo','Abalo da Montanha'),musgo:film('musgo','Musgo','Abalo da Montanha')};
  // Golpe forte dos mini-chefes: chave = o bicho, move = o golpe que abre a faixa. Sem fala: quem ruge é ele.
  const CHEFES={};
  for(const [k,move] of Object.entries({ermitao:'tomos',moreia:'clarao',ceifeira:'florada',caracol:'vitral',cavaleiro:'roseiral',urutau:'noite',fornalha:'anel',sineiro:'dobre',carneiro:'avalanche',aranha:'teia',monge:'dobreMudo silencio',acendedor:'ultimaLuz',tecela:'mortalha',orven:'ninguem'}))
    CHEFES[k]={src:`assets/golpes/chefe-${k}.mp4?v=0.65.1`,end:3.42,moves:move.split(' ')};
  const reel=k=>FILMS[k]||CHEFES[k],bossFilm=(k,move)=>!!CHEFES[k]?.moves.includes(move)&&has(k);
  const STALL=2.5;
  const base=typeof document==='undefined'?'':new URL('.',document.currentScript?.src||location.href).href;
  let sub=null,canvas=null,gl=null,video=null,reels={},id=null,act=null,still=0,last=-1,seen=0,after=0,bad=false,prog=null;
  const has=k=>!!reel(k)&&!bad&&!reels[k]?.falhou;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
  function setup(){
    gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl){bad=true;return;}
    prog=gl.createProgram();
    gl.attachShader(prog,shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D v;void main(){float a=smoothstep(.04,.96,texture2D(v,vec2(u.x,.501+u.y*.498)).r);vec3 c=texture2D(v,vec2(u.x,.001+u.y*.498)).rgb;gl_FragColor=vec4(c*a,a);}'));
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){bad=true;return;}
    gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const at=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  }
  function mount(){
    if(canvas)return;
    canvas=document.createElement('canvas');canvas.id='jointFilm';canvas.width=1536;canvas.height=864;canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
    canvas.addEventListener('webglcontextlost',()=>{bad=true;});
    sub=document.createElement('p');sub.id='jointLine';sub.hidden=true;sub.setAttribute('aria-live','polite');
    (document.getElementById('turnBattle')?.parentNode||document.body).append(canvas,sub);setup();
  }
  // Deixa os filmes desta luta prontos assim que ela começa (o do companheiro e o do mini-chefe) e solta os da luta anterior.
  function ready(keys){
    for(const k of Object.keys(reels))if(!keys.includes(k)&&!(act&&k===id)){const v=reels[k];v.pause();v.removeAttribute('src');v.load();delete reels[k];}
    for(const k of keys){
      if(!reel(k)||reels[k]||bad)continue;mount();if(bad)return;
      const v=reels[k]=document.createElement('video');v.preload='auto';v.playsInline=true;v.setAttribute('playsinline','');
      v.addEventListener('error',()=>{if(reels[k]===v)v.falhou=true;});v.src=base+reel(k).src;v.load();
    }
  }
  function draw(){
    if(video.readyState<2)return false;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return true;
  }
  function sound(){const A=root.KalandraAudio;video.muted=A?.enabled===false;video.volume=Math.min(1,Math.max(0,A?.volume?.sfx??.9));}
  function play(){video.play()?.catch(e=>{if(e?.name==='AbortError')return;if(video.muted){bad=true;return;}video.muted=true;video.play()?.catch(()=>{bad=true;});});}
  // A fala da Aurora, com a letra das legendas dos filmes.
  function line(t){const l=reel(id).lines?.find(l=>t>=l[0]&&t<l[1])?.[2]||'';if(sub.textContent!==l)sub.textContent=l;sub.hidden=!l;}
  function close(){if(!act)return;root.KalandraAudio?.duck?.(0);canvas.hidden=sub.hidden=true;video.pause();act=null;}
  function update(w,paused){
    const b=w?.battle;
    if(!b){close();return;}
    ready([b.ally?.def.id,b.boss?.type].filter(Boolean));
    const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-seen));seen=now;
    const a=b.act?.film?b.act:null;
    if(a&&a!==act&&!a.film.done){
      const k=a.film.id||b.ally?.def.id;if(!has(k)||!reels[k]){a.film.done=true;return;}
      if(video&&video!==reels[k])video.pause();id=k;video=reels[k];act=a;root.KalandraAudio?.duck?.(3);after=0;still=0;last=-1;sound();try{video.currentTime=0;}catch{}if(!paused)play();
    }
    if(!act)return;
    if(paused){if(!video.paused)video.pause();return;}
    const falhou=bad||video.falhou;if(video.paused&&!video.ended&&!falhou)play();
    const t=video.currentTime;
    if(!act.film.done){
      if(!video.seeking&&draw()){canvas.hidden=false;line(t);}
      still=t===last?still+dt:0;last=t;
      if(falhou||video.ended||t>=reel(id).end||still>STALL){act.film.done=true;canvas.hidden=sub.hidden=true;}
    }else if((after+=dt)>3||video.ended||falhou)close(); // a faixa já se foi; o som termina a própria cauda
  }
  const api={has,bossFilm,update,FILMS,CHEFES};
  root.AuroraJointFilm=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

/* Filmes fora do fim de capítulo: a queda no gelo e a conversa no fundo (Montanha do Silêncio) e a chegada dos oito companheiros (Pátio).
 * O vídeo é o relógio e as legendas estão em chapter-tracks.js (id + '_video', um item por plano).
 * Um toque avança um plano; segurar pula o filme. Com "movimento reduzido", cada plano fica parado no próprio quadro. */
(function(root){
  'use strict';
  const BASE=new URL('assets/',document.currentScript.src).href,reduced=matchMedia('(prefers-reduced-motion: reduce)'),SOUND=()=>root.KalandraAudio;
  const FILMES={
    companheiros:{src:'companheiros.mp4?v=0.65.1',start:[0, 7.6, 12.0, 19.2, 24.8, 31.4, 38.0, 44.6, 51.2, 61.2, 69.8, 75.4, 79.6, 86.0, 92.2],end:109.2},
    queda:{src:'montanha-queda.mp4?v=0.65.1',start:[0, 4.8, 8.0, 12.4, 13.9, 17.1, 20.9, 25.9],end:31.1},
    labirinto:{src:'labirinto-abertura.mp4?v=0.65.1',start:[0, 7.4, 13.8, 20.4, 27.8, 39.4, 44.6, 53.6, 59.6, 67.2, 73.8, 82.4],end:101},
    guardado:{src:'montanha-guardado.mp4?v=0.65.1',start:[0, 5.4, 12.0, 16.8, 23.8, 32.2, 41.6, 47.8, 53.8, 58.8, 69.0, 74.4],end:84.9},
    final:{src:'labirinto-final.mp4?v=0.65.1',start:[0, 6.8, 14.2, 21.6, 26.2, 33.8, 37.8, 41.6, 45.4, 49.8, 56.2, 63.4, 69.8, 75.4, 83.4, 89.8, 97.6, 104.8, 111.4, 120.6, 126.2, 134.2, 139.8, 144.4, 150.8, 157.0, 165.6, 171.2, 177.6, 184.2, 186.8, 192.6, 196.6, 205.2],end:227.2},
  };
  // Título que aparece sobre o último plano: [de, até] em segundos do filme (uma lista, quando há mais de um).
  const TITULO={labirinto:{de:90,ate:97.80000000000001,chapa:'CAPÍTULO V',texto:'Labirinto sem Luz'},companheiros:{de:99.6,ate:106.8,texto:'Os oito companheiros'},
    final:[{de:211.2,ate:216.5,texto:'Isto tudo realmente foi apenas um sonho?'},{de:221.6,ate:225.6,texto:'Fim'}]};
  const titulos=()=>[].concat(TITULO[id]||[]);
  let el=null,video=null,id='',feito=null,running=false,raf=0,last=0,hold=0,holding=false,pressAt=0,clock=0,plano=-1,parado=false,padA=true,trava=0,visto=-1,ready={};
  const F=()=>FILMES[id];
  function novo(nome){const v=document.createElement('video');v.preload='auto';v.playsInline=true;v.setAttribute('playsinline','');v.disablePictureInPicture=true;v.src=BASE+FILMES[nome].src;return v;}
  function prefetch(nome){if(FILMES[nome]&&!ready[nome]&&!running){ready[nome]=novo(nome);ready[nome].load();}}
  function mostra(i){plano=i;if(parado){const a=F().start[i],b=F().start[i+1]??F().end;video.currentTime=a+(b-a)*.6;}}
  function avanca(){const n=plano+1;if(n>=F().start.length)return fim();if(parado)clock=F().start[n];else video.currentTime=F().start[n]+.001;mostra(n);}
  function quadro(agora){
    if(!running)return;const dt=Math.min(.05,(agora-last)/1000||0);last=agora;
    let a=false,b=false;for(const p of navigator.getGamepads?.()||[])if(p){a=a||!!p.buttons[0]?.pressed;b=b||!!p.buttons[1]?.pressed;}
    if(a&&!padA)avanca();padA=a;if(!running)return;
    hold=holding||b?hold+dt:Math.max(0,hold-dt*3);if(hold>.9)return fim();
    const anel=el.querySelector('.cine-skip');anel.style.setProperty('--hold',Math.min(1,hold/.9).toFixed(3));anel.classList.toggle('is-holding',hold>.05);
    if(parado)clock+=dt;else{const c=video.currentTime;trava=c===visto&&!video.ended?trava+dt:0;visto=c;clock=c;if(trava>12)return fim(false);}
    if(clock>=F().end-.04||video.ended)return fim();
    let i=0;while(i<F().start.length-1&&clock>=F().start[i+1])i++;
    if(i!==plano)mostra(i);
    const fala=root.AuroraChapterTracks?.current(id+'_video',i,clock-F().start[i]),caixa=el.querySelector('.cine-subtitle'),texto=fala?(fala.speaker?fala.speaker+': ':'')+fala.text:'';
    if(caixa.textContent!==texto){caixa.textContent=texto;caixa.hidden=!texto;}
    titulos().forEach((T,k)=>el.querySelectorAll('.cine-title')[k].classList.toggle('is-on',clock>=T.de&&clock<T.ate));
    raf=requestAnimationFrame(quadro);
  }
  const PULA=['Space','Enter','Escape','NumpadEnter'];
  function tecla(e){if(/^F([1-9]|1[0-2])$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(PULA.includes(e.code)){holding=true;pressAt=performance.now();}else if(e.code==='ArrowRight')avanca();}
  function solta(e){e.preventDefault();e.stopImmediatePropagation();if(PULA.includes(e.code)&&holding){holding=false;if(performance.now()-pressAt<300)avanca();}}
  function fim(viu=true){ // o jogo já volta por baixo, e o filme se desfaz por cima dele
    if(!running)return;running=false;cancelAnimationFrame(raf);removeEventListener('keydown',tecla,true);removeEventListener('keyup',solta,true);
    const saindo=el,v=video,f=feito;feito=null;try{v.pause();}catch{}
    saindo.classList.add('is-leaving');setTimeout(()=>{saindo.remove();v.removeAttribute('src');v.load();},350);f?.(viu);
  }
  function play(nome,{onDone}={}){
    if(running||!FILMES[nome]||!document.createElement('video').canPlayType?.('video/mp4'))return false;
    id=nome;feito=onDone;running=true;parado=reduced.matches;clock=hold=trava=0;holding=false;padA=true;plano=visto=-1;
    video=ready[nome]||novo(nome);delete ready[nome];
    el=document.createElement('section');el.className='chapter-cine filme';el.setAttribute('aria-label','Cena da história');
    el.innerHTML='<p class="cine-subtitle" aria-live="polite" hidden></p><div class="cine-skip"><span class="cine-ring"></span><span class="cine-hint">Segure para pular</span></div>';
    for(const T of titulos()){const t=document.createElement('div');t.className='cine-title';t.dataset.chapter=id;t.innerHTML=(T.chapa?'<small></small><i></i>':'')+'<strong></strong>';t.querySelector('strong').textContent=T.texto;if(T.chapa)t.querySelector('small').textContent=T.chapa;el.append(t);}
    el.prepend(video);document.body.append(el);
    addEventListener('keydown',tecla,true);addEventListener('keyup',solta,true);
    el.addEventListener('pointerdown',()=>{holding=true;pressAt=performance.now();});
    el.addEventListener('pointerup',()=>{if(holding){holding=false;if(performance.now()-pressAt<300)avanca();}});
    el.addEventListener('pointercancel',()=>{holding=false;});
    video.addEventListener('error',()=>fim(false));root.AuroraSound?.stop?.();
    video.muted=SOUND()?.enabled===false;
    if(!parado)video.play()?.catch(()=>{if(!running)return;video.muted=true;video.play()?.catch(()=>fim(false));});
    last=performance.now();raf=requestAnimationFrame(quadro);return true;
  }
  root.AuroraFilme={play,prefetch,FILMES,get running(){return running;}};
})(window);

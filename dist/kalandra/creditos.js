/* Créditos do jogo: sobem uma vez sobre o Pátio curado, depois do filme final, e podem ser revistos em "Rever cenas".
 * Segurar pula. Com "movimento reduzido", cada bloco aparece parado no lugar do anterior. */
(function(root){
  'use strict';
  const BLOCOS=[
    ['','Aurora','titulo'],
    ['Um jogo de','RibS Games'],
    ['História, direção e desenho do jogo','RibS Games'],
    ['Pintura, animação e montagem dos filmes','RibS Games','','com ferramentas de IA executadas no próprio estúdio'],
    ['Pixel art, salas e criaturas','RibS Games'],
    ['Pedras, pilares e vegetação','MRPI / MrPi19'],
    ['Javali','Benjamin K. Smith\nDaniel Eddeland\nLanea Zimmerman'],
    ['Músicas do Pátio e das batalhas','The Cynic Project'],
    ['Música do título','Joth'],
    ['Efeitos de som','Artistas do OpenGameArt'],
    ['Letra','Pixelify Sans'],
    ['Os oito companheiros','Fagulha · Fuligem\nNívea · Espira\nBrisa · Rajada\nSeixo · Musgo'],
    ['Os guardiões','O Vigia do Selo\nO Regente das Raízes\nO Cerval das Cachoeiras\nA Guardiã da Geleira'],
    ['A quem acendeu a vela e esperou','Clara e Orven'],
    ['E a você','que atravessou o escuro\naté o fim','titulo'],
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),PULA=['Space','Enter','Escape','NumpadEnter'];
  let el=null,rolo=null,feito=null,running=false,raf=0,last=0,t=0,hold=0,holding=false;
  function quadro(agora){
    if(!running)return;const dt=Math.min(.05,(agora-last)/1000||0);last=agora;t+=dt;
    let b=false;for(const p of navigator.getGamepads?.()||[])if(p)b=b||!!p.buttons[0]?.pressed||!!p.buttons[1]?.pressed;
    hold=holding||b?hold+dt:Math.max(0,hold-dt*3);if(hold>.9)return fim();
    const anel=el.querySelector('.cine-skip');anel.style.setProperty('--hold',Math.min(1,hold/.9).toFixed(3));anel.classList.toggle('is-holding',hold>.05);
    if(reduced.matches){
      const i=Math.floor((t-1)/3.4);if(i>=BLOCOS.length)return fim();
      [...rolo.children].forEach((c,n)=>c.classList.toggle('is-on',n===i));
    }else{
      // O último bloco para no meio da tela, fica um instante e se apaga com o resto.
      const H=el.clientHeight,fimY=rolo.lastElementChild.offsetTop+rolo.lastElementChild.offsetHeight/2-H/2,v=Math.max(34,H*.062),y=Math.min(fimY,(t-1.2)*v-H*.98);
      rolo.style.transform=`translate3d(0,${(-y).toFixed(2)}px,0)`;
      if(y>=fimY&&(parada+=dt)>4.6)return fim();
    }
    raf=requestAnimationFrame(quadro);
  }
  let parada=0;
  function tecla(e){if(/^F([1-9]|1[0-2])$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&PULA.includes(e.code))holding=true;}
  function solta(e){e.preventDefault();e.stopImmediatePropagation();holding=false;}
  function fim(){
    if(!running)return;running=false;cancelAnimationFrame(raf);removeEventListener('keydown',tecla,true);removeEventListener('keyup',solta,true);
    document.body.classList.remove('em-creditos');const s=el,f=feito;feito=null;s.classList.add('is-leaving');setTimeout(()=>s.remove(),1300);f?.();
  }
  function play({onDone}={}){
    if(running)return false;
    running=true;feito=onDone;t=hold=parada=0;holding=false;
    el=document.createElement('section');el.className='creditos'+(reduced.matches?' parado':'')+(document.getElementById('hub')?.hidden?' no-titulo':'');el.setAttribute('aria-label','Créditos');
    rolo=document.createElement('div');rolo.className='creditos-rolo';
    for(const [papel,nome,tipo,nota] of BLOCOS){
      const b=document.createElement('div');if(tipo)b.className=tipo;
      for(const [tag,texto] of [['small',papel],['strong',nome],['em',nota]])if(texto){const n=document.createElement(tag);n.textContent=texto;b.append(n);}
      rolo.append(b);
    }
    el.append(rolo);el.insertAdjacentHTML('beforeend','<div class="cine-skip"><span class="cine-ring"></span><span class="cine-hint">Segure para pular</span></div>');
    document.body.append(el);document.body.classList.add('em-creditos');
    addEventListener('keydown',tecla,true);addEventListener('keyup',solta,true);
    el.addEventListener('pointerdown',()=>{holding=true;});for(const n of ['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>{holding=false;});
    last=performance.now();raf=requestAnimationFrame(quadro);return true;
  }
  root.AuroraCreditos={play,BLOCOS,get running(){return running;}};
})(window);

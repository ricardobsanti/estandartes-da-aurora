/* Chapter replays are independent of campaign progress and never grant rewards. */
(function(root){
  'use strict';
  function create({audio,onOpen,onClose,onReplayEnd}={}){
    const el=document.createElement('section');el.className='memories';el.hidden=true;
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','memories-title');
    el.innerHTML=`<div class="memories-book sv-page"><header><h1 id="memories-title">Rever cenas</h1></header><div class="memories-cards"><button type="button" data-memory="archive"><i class="memory-art memory-archive"></i><small>CAPÍTULO I</small><strong>Arquivo das Marés</strong><span>Rever cena ◇</span></button><button type="button" data-memory="companheiros"><i class="memory-art memory-companheiros"></i><small>NO PÁTIO</small><strong>Os oito companheiros</strong><span>Rever cena ◇</span></button><button type="button" data-memory="glasshouse"><i class="memory-art memory-glasshouse"></i><small>CAPÍTULO II</small><strong>Jardins de Vidro</strong><span>Rever cena ◇</span></button><button type="button" data-memory="forest"><i class="memory-art memory-forest"></i><small>CAPÍTULO III</small><strong>Floresta dos Ecos</strong><span>Rever cena ◇</span></button><button type="button" data-memory="mountain"><i class="memory-art memory-mountain"></i><small>CAPÍTULO IV</small><strong>Montanha do Silêncio</strong><span>Rever cena ◇</span></button></div><footer><button type="button" class="memories-back">Voltar</button></footer><i class="notebook-ribbon" aria-hidden="true"></i></div>`;
    document.body.append(el);let active=false,playing=false,opener=null,last=null;
    const cards=[...el.querySelectorAll('[data-memory]')],back=el.querySelector('.memories-back');
    function open(){if(active)return;active=true;opener=document.activeElement;el.hidden=false;onOpen?.();cards[0].focus();}
    function close(){if(!active||playing)return;active=false;el.hidden=true;onClose?.();opener?.focus({preventScroll:true});}
    function replay(button){
      if(playing)return;audio?.unlock();audio?.sfx('click');last=button;playing=true;el.hidden=true;
      const ok=(root.AuroraFilme?.FILMES[button.dataset.memory]?root.AuroraFilme:root.AuroraChapterCine).play(button.dataset.memory,{onDone(){playing=false;el.hidden=false;onReplayEnd?.();last.focus({preventScroll:true});}});
      if(!ok){playing=false;el.hidden=false;last.focus();}
    }
    cards.forEach(b=>b.onclick=()=>replay(b));back.onclick=close;
    addEventListener('keydown',e=>{
      if(!active||playing)return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
      else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(e.key)){
        e.preventDefault();e.stopImmediatePropagation();const items=[...cards,back],at=items.indexOf(document.activeElement),delta=e.shiftKey||['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
        items[(at+delta+items.length)%items.length].focus();
      }
    },true);
    return {open,close,get active(){return active;},get playing(){return playing;},pad(frame){if(playing)return;if(frame.tap.b||frame.tap.menu)close();else root.AuroraGamepad.navigate(el,frame);}};
  }
  root.AuroraMemories={create};
})(window);

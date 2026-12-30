/* Jogos salvos: um caderno com três espaços, aberto pelo menu principal. Escolher um jogo continua dele;
 * escolher um espaço vazio começa outro. Excluir pede confirmação, e o cursor cai em "Manter". */
(function(root){
  'use strict';
  const MAX=3,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const px=name=>`<i class="px i-${name}" aria-hidden="true"></i>`;
  const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
  function create({campaign:C,audio,onPlay,onNew,onClose}={}){
    const el=document.createElement('div');el.className='options-veil saves-veil';el.id='savesSheet';el.hidden=true;
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','savesTitle');
    el.innerHTML=`<section class="options-card saves-card"><h2 id="savesTitle"></h2><p class="saves-lead" role="status"></p><div class="saves-list"></div>
      <nav class="options-foot"><button type="button" class="opt-back" data-sclose>Voltar</button></nav></section>`;
    document.body.append(el);
    const list=el.querySelector('.saves-list'),head=el.querySelector('h2'),lead=el.querySelector('.saves-lead'),back=el.querySelector('[data-sclose]');
    let active=false,mode='load',asking=0,opener=null,erro='';
    const chapters=Object.entries(C.CHAPTERS);
    // Onde a jornada está: o próximo capítulo, ou tudo concluído.
    function where(state){
      const i=chapters.findIndex(([id])=>!state.completed.includes(id));
      return i<0?'Todos os capítulos concluídos':`Capítulo ${ROMAN[i]} · ${chapters[i][1].title}`;
    }
    const when=t=>t?new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(',',' às'):'';
    function row({slot,state,damaged,empty}){
      if(asking===slot)return `<div class="save-row asking" data-slot="${slot}" role="group" aria-label="Excluir o Jogo ${slot}">
        <span class="save-num" aria-hidden="true">${slot}</span><p><strong>Excluir o Jogo ${slot}?</strong><span>O progresso dele some para sempre.</span></p>
        <button type="button" data-keep>Manter</button><button type="button" class="save-kill" data-kill="${slot}">Excluir</button></div>`;
      if(empty)return `<div class="save-row vazio" data-slot="${slot}"><button type="button" class="save-open" data-open="${slot}" aria-label="Espaço ${slot} vazio: começar um novo jogo">
        <span class="save-num" aria-hidden="true">${slot}</span><span class="save-text"><strong>Novo jogo</strong><span>Espaço vazio</span></span></button></div>`;
      const title=damaged?'Jogo ilegível':where(state),done=state?.completed.length||0;
      const facts=damaged?'<span>Não foi possível ler este jogo.</span>':`<span class="save-facts">${chapters.map(([id],i)=>`<i class="save-seal${state.completed.includes(id)?' on':''}" aria-hidden="true">${ROMAN[i]}</i>`).join('')}
        <span class="sr-only">${done} de ${chapters.length} capítulos concluídos.</span><span>${px('coin')}<b>${state.bag?.gold||0}</b><span class="sr-only"> moedas</span></span><span>${px('pet')}<b>${state.pets.length}</b><span class="sr-only"> companheiros</span></span>${state.savedAt?`<time>${esc(when(state.savedAt))}</time>`:''}</span>`;
      return `<div class="save-row${damaged?' ruim':''}" data-slot="${slot}"><button type="button" class="save-open" data-open="${slot}"${damaged||mode==='new'?' disabled':''} aria-label="Jogo ${slot}: ${esc(title)}">
        <span class="save-num" aria-hidden="true">${slot}</span><span class="save-text"><strong>${esc(title)}</strong>${facts}</span></button>
        <button type="button" class="save-del" data-del="${slot}" aria-label="Excluir o Jogo ${slot}">Excluir</button></div>`;
    }
    function paint(focus){
      const all=C.slots(),free=all.some(s=>s.empty);
      head.textContent=mode==='new'?'Novo jogo':'Jogos salvos';
      lead.textContent=erro||(mode==='new'?(free?'Escolha um espaço vazio.':'Os três espaços estão ocupados. Exclua um jogo para começar outro.'):'Escolha um jogo para continuar.');
      list.innerHTML=all.map(row).join('');
      (focus&&el.querySelector(focus)||el.querySelector('.save-open:not(:disabled)')||el.querySelector('.save-del')||back).focus({preventScroll:true});
    }
    function open(next='load',from=document.activeElement){
      if(active)return;active=true;mode=next;asking=0;erro='';opener=from;el.hidden=false;document.body.classList.add('options-open');audio?.sfx('click');
      const all=C.slots(),empty=all.find(s=>s.empty);
      paint(mode==='new'?(empty?`[data-open="${empty.slot}"]`:'.save-del'):`[data-open="${C.slot}"]:not(:disabled)`);
    }
    function shut(){active=false;el.hidden=true;document.body.classList.remove('options-open');}
    function close(){if(!active)return;if(asking)return keep();shut();audio?.sfx('click');onClose?.(opener);}
    function keep(){const n=asking;asking=0;audio?.sfx('click');paint(`[data-del="${n}"]`);}
    el.addEventListener('click',e=>{
      if(e.target===el||e.target.closest('[data-sclose]'))return close();
      const b=e.target.closest('button');if(!b)return;
      if('keep' in b.dataset)return keep();
      if(b.dataset.del){asking=+b.dataset.del;erro='';audio?.sfx('click');return paint('[data-keep]');}
      if(b.dataset.kill){const n=+b.dataset.kill,ok=C.remove(n);asking=0;erro=ok?`Jogo ${n} excluído.`:'O navegador não deixou excluir este jogo.';audio?.sfx('tab');return paint(`[data-open="${n}"]`);}
      const s=C.slots().find(s=>s.slot===+b.dataset.open);if(!s||s.damaged||mode==='new'&&!s.empty)return; // "Novo jogo" só começa em espaço vazio
      C.select(s.slot);shut();audio?.sfx('click');if(s.empty)onNew?.(s.slot);else onPlay?.(s.slot);
    });
    let over=null;
    el.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&b!==over){over=b;audio?.sfx('hover');}});
    // Cima e baixo trocam de espaço; direita e esquerda vão do jogo ao "Excluir" dele.
    function move(dir){
      const now=document.activeElement,lines=[...list.children,back.parentElement],btns=line=>[...line.querySelectorAll('button:not(:disabled)')];
      const at=lines.findIndex(l=>l.contains(now)),line=lines[Math.max(0,at)],side=Math.max(0,btns(line).indexOf(now));
      let to;
      if(at<0)to=btns(line)[0];
      else if(dir==='left'||dir==='right')to=btns(line)[side+(dir==='right'?1:-1)];
      else for(let i=1;i<=lines.length&&!to;i++){const l=btns(lines[(at+(dir==='down'?i:-i)+lines.length*i)%lines.length]);to=now.classList.contains('save-del')&&l.find(b=>b.classList.contains('save-del'))||l[0];}
      if(to&&to!==now){to.focus({preventScroll:true});audio?.sfx('tab');}
    }
    const KEYS={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
    addEventListener('keydown',e=>{
      if(!active||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
      else if(KEYS[e.code]||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();
        if(KEYS[e.code])return move(KEYS[e.code]);
        const all=[...el.querySelectorAll('button:not(:disabled)')];all[(all.indexOf(document.activeElement)+(e.shiftKey?-1:1)+all.length)%all.length].focus({preventScroll:true});}
      else if(e.key==='Delete'&&!e.repeat){const n=document.activeElement?.closest('.save-row')?.querySelector('.save-del');if(n){e.preventDefault();n.click();}}
      else if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault(); // tecla segurada não confirma duas vezes
    },true);
    return{open,close,get active(){return active;},pad(f){if(f.tap.b||f.tap.menu)close();else if(f.nav)move(f.nav);else if(f.tap.a){const b=document.activeElement;if(el.contains(b))b.click();else back.focus();}}};
  }
  root.AuroraSaves={create,MAX};
})(window);

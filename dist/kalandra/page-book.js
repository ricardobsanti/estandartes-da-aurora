/* Livro de páginas (0.45): duas páginas sobre a arte do diário, marcadores laterais e virada de página.
 * A virada é em dois tempos, quadro a quadro (steps): a página que sai dobra até a lombada e a que entra
 * desdobra do outro lado, com o papel recortado da própria arte do livro. Sem 3D liso nem degradês. */
(function (root) {
  'use strict';
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  function create(host, opts) {
    const n = opts.count;
    let index = Math.max(0, Math.min(n - 1, opts.start || 0)), busy = false;
    host.innerHTML = `<div class="pb" role="group" aria-roledescription="livro" aria-label="${opts.label || 'Livro'}">
      <div class="pb-book">
        <nav class="pb-tabs" aria-label="Páginas">${Array.from({ length: n }, (_, i) =>
          `<button type="button" class="pb-tab" data-pb-tab="${i}" style="--i:${i}" aria-label="${opts.tabLabel?.(i) || 'Página ' + (i + 1)}">${ROMAN[i] || i + 1}</button>`).join('')}</nav>
        <button type="button" class="pb-turn pb-prev" aria-label="Página anterior"><span aria-hidden="true">◂</span><kbd>Q</kbd></button>
        <button type="button" class="pb-turn pb-next" aria-label="Próxima página"><kbd>E</kbd><span aria-hidden="true">▸</span></button>
      </div>
    </div>`;
    const book = host.querySelector('.pb-book');
    const page = (side, i, html) => {
      const el = document.createElement('section');
      el.className = 'pb-page pb-' + side;
      el.innerHTML = html ?? opts.render(i, side);
      return el;
    };
    let left = page('left', index), right = page('right', index);
    book.prepend(left, right);
    opts.mount?.(left, index, 'left'); opts.mount?.(right, index, 'right');

    function sync() {
      host.querySelectorAll('.pb-tab').forEach((b, i) => { b.classList.toggle('is-on', i === index); b.setAttribute('aria-current', i === index ? 'page' : 'false'); });
      host.querySelector('.pb-prev').disabled = index === 0;
      host.querySelector('.pb-next').disabled = index === n - 1;
    }
    // Espera o fim da animação; sem animação (movimento reduzido), segue na hora.
    const after = (el, fn) => {
      let done = false;
      const end = () => { if (done) return; done = true; fn(); };
      el.addEventListener('animationend', end, { once: true });
      // Reserva: a duração real da animação (o evento pode não vir se a aba perder o foco).
      const ms = reduced() ? 0 : (parseFloat(getComputedStyle(el).animationDuration) || 0) * 1000;
      setTimeout(end, ms + 120);
    };
    /* Vira para a frente (dir 1) ou para trás (-1), trocando o conteúdo pelas páginas novas. */
    function flip(dir, nextLeft, nextRight, done) {
      busy = true;
      opts.sound?.(dir);
      const oldLeft = left, oldRight = right;
      if (reduced()) {
        oldLeft.replaceWith(nextLeft); oldRight.replaceWith(nextRight);
        left = nextLeft; right = nextRight; busy = false; done?.(); return;
      }
      // A página que sai fica por cima; a nova do mesmo lado já espera por baixo.
      const goingOut = dir > 0 ? oldRight : oldLeft, under = dir > 0 ? nextRight : nextLeft;
      const comingIn = dir > 0 ? nextLeft : nextRight, covered = dir > 0 ? oldLeft : oldRight;
      book.insertBefore(under, goingOut);
      goingOut.classList.add('pb-fold', dir > 0 ? 'to-left' : 'to-right');
      after(goingOut, () => {
        goingOut.remove();
        comingIn.classList.add('pb-unfold', dir > 0 ? 'from-right' : 'from-left');
        covered.after(comingIn);
        after(comingIn, () => {
          covered.remove();
          comingIn.classList.remove('pb-unfold', 'from-right', 'from-left');
          left = nextLeft; right = nextRight; busy = false; done?.();
        });
      });
    }
    function go(target) {
      if (busy || target === index || target < 0 || target >= n) return false;
      const dir = target > index ? 1 : -1;
      index = target;
      const nl = page('left', target), nr = page('right', target);
      opts.mount?.(nl, target, 'left'); opts.mount?.(nr, target, 'right');
      flip(dir, nl, nr, () => opts.onChange?.(index));
      sync();
      return true;
    }
    /* Página final ao confirmar: vira mais uma folha para o conteúdo de partida e então chama done. */
    function leaf(leftHtml, rightHtml, done) {
      if (busy) return false;
      const nl = page('left', index, leftHtml), nr = page('right', index, rightHtml);
      opts.mount?.(nl, index, 'left-leaf'); opts.mount?.(nr, index, 'right-leaf');
      flip(1, nl, nr, done);
      host.querySelector('.pb').classList.add('is-leaving');
      return true;
    }
    host.querySelector('.pb-prev').addEventListener('click', () => go(index - 1));
    host.querySelector('.pb-next').addEventListener('click', () => go(index + 1));
    host.querySelectorAll('.pb-tab').forEach(b => b.addEventListener('click', () => go(+b.dataset.pbTab)));
    // Arrastar o dedo ou o mouse pela página também vira.
    let downX = null;
    book.addEventListener('pointerdown', e => { if (!e.target.closest('button')) downX = e.clientX; });
    book.addEventListener('pointerup', e => {
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });
    book.addEventListener('pointercancel', () => { downX = null; });
    sync();
    return {
      get index() { return index; }, get busy() { return busy; },
      turn: dir => go(index + dir), go, leaf,
      page: side => side === 'left' ? left : right,
    };
  }

  root.AuroraPageBook = { create };
})(window);

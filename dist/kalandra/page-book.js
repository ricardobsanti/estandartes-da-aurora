/* Livro de páginas (0.45): duas páginas sobre a arte do diário, marcadores laterais e virada de página.
 * Virada completa (0.47.1): a folha levanta pela borda, gira em torno da lombada com uma leve curvatura,
 * mostra no verso a página nova e pousa do outro lado. O sombreado da folha e a sombra que ela projeta
 * são pontilhados no tamanho do pixel da arte do livro (sem degradê liso). Pular várias páginas folheia
 * uma a uma, mais rápido. */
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
    function flip(dir, nextLeft, nextRight, done, fast) {
      busy = true;
      opts.sound?.(dir);
      const oldLeft = left, oldRight = right;
      if (reduced()) {
        oldLeft.replaceWith(nextLeft); oldRight.replaceWith(nextRight);
        left = nextLeft; right = nextRight; busy = false; done?.(); return;
      }
      // Frente da folha = página que sai; verso = página nova do outro lado; por baixo, a nova do mesmo lado.
      const front = dir > 0 ? oldRight : oldLeft, back = dir > 0 ? nextLeft : nextRight;
      const under = dir > 0 ? nextRight : nextLeft, covered = dir > 0 ? oldLeft : oldRight;
      const box = book.getBoundingClientRect(), sx = box.width / book.offsetWidth || 1;
      const rect = el => { const r = el.getBoundingClientRect(); return { l: (r.left - box.left) / sx, r: (r.right - box.left) / sx, w: r.width / sx }; };
      const L = rect(oldLeft), R = rect(oldRight), spine = (L.r + R.l) / 2, land = dir > 0 ? L : R, W = book.offsetWidth;
      book.style.perspective = Math.round(W * 1.7) + 'px';
      book.style.setProperty('--px', (W / 768).toFixed(3) + 'px');
      book.insertBefore(under, front);
      const leaf = document.createElement('div');
      leaf.className = 'pb-leaf ' + (dir > 0 ? 'is-fwd' : 'is-back') + (fast ? ' is-fast' : '');
      leaf.style.transformOrigin = spine.toFixed(1) + 'px 50%';
      leaf.style.setProperty('--lift', Math.round(W * .018) + 'px');
      book.insertBefore(leaf, book.querySelector('.pb-tabs'));
      // O verso nasce espelhado em torno da lombada: depois de 180°, cai exatamente no lugar da página nova.
      back.style.left = (2 * spine - land.r).toFixed(1) + 'px'; back.style.width = land.w.toFixed(1) + 'px';
      front.classList.add('pb-face', 'pb-front'); back.classList.add('pb-face', 'pb-verso');
      for (const face of [front, back]) { const shade = document.createElement('i'); shade.className = 'pb-shade'; shade.setAttribute('aria-hidden', 'true'); face.append(shade); }
      leaf.append(front, back);
      // Sombra que a folha projeta: primeiro sobre a página que aparece, depois sobre a que será coberta.
      const cast = (side, phase) => {
        const el = document.createElement('i');
        el.className = `pb-cast on-${side} ${phase}` + (fast ? ' is-fast' : ''); el.setAttribute('aria-hidden', 'true');
        el.style.setProperty('--spine', spine.toFixed(1) + 'px');
        book.insertBefore(el, leaf);
        return el;
      };
      const casts = [cast(dir > 0 ? 'right' : 'left', 'lifting'), cast(dir > 0 ? 'left' : 'right', 'landing')];
      after(leaf, () => {
        casts.forEach(el => el.remove());
        front.remove(); covered.remove();
        back.classList.remove('pb-face', 'pb-verso'); back.style.left = back.style.width = '';
        back.querySelector(':scope > .pb-shade')?.remove();
        if (dir > 0) book.insertBefore(back, under); else under.after(back);
        leaf.remove();
        left = nextLeft; right = nextRight; busy = false; done?.();
      });
    }
    // Pular várias páginas folheia uma a uma, mais rápido, até o destino.
    function go(target, chained) {
      if ((busy && !chained) || target === index || target < 0 || target >= n) return false;
      const dir = target > index ? 1 : -1, step = index + dir, more = step !== target;
      index = step;
      const nl = page('left', step), nr = page('right', step);
      opts.mount?.(nl, step, 'left'); opts.mount?.(nr, step, 'right');
      flip(dir, nl, nr, () => { if (more) go(target, true); else opts.onChange?.(index); }, more || chained);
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

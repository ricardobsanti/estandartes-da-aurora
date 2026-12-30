/*
 * Menus do capítulo: tela de título e atalhos da pausa para as Opções.
 * Tudo em texto sobre a cena, com marcadores ▸ ◂ (sem janelas nem caixas).
 */
(function (root) {
  'use strict';
  const $ = id => document.getElementById(id);
  const fromKalandra = new URLSearchParams(location.search).get('jornada') === 'kalandra';
  const forest = new URLSearchParams(location.search).get('capitulo') === 'forest';
  const mountain = new URLSearchParams(location.search).get('capitulo') === 'mountain';
  const gardens = !forest && !mountain && root.AuroraIso.title === root.AuroraGardens.title;
  const S = () => root.AuroraSound;

  /* Controles e Som moram nas Opções (../options.js); aqui ficam só atalhos para o caderno único. */
  const O = () => root.AuroraOptions;
  function openSheet(id, from) { O()?.open(id, from); }
  function closeSheet() { O()?.close(); }

  /* Tela de título: substitui o texto de instruções por um menu de jogo. */
  function buildTitle() {
    const intro = $('intro');
    if (!intro) return;
    const play = $('play');
    intro.classList.add('title-screen');
    const section = document.createElement('section');
    section.className = 'title-col';
    section.innerHTML = `
      <h1>${mountain ? 'Montanha do<br>Silêncio' : forest ? 'Floresta dos<br>Ecos' : gardens ? 'Jardins de<br>Vidro' : 'Arquivo das<br>Marés'}</h1>
      <p class="chapter-tag"><b>${mountain ? 'Capítulo IV' : forest ? 'Capítulo III' : gardens ? 'Capítulo II' : 'Capítulo I'}</b></p>
      <nav class="game-menu"></nav>`;
    const nav = section.querySelector('nav');
    play.className = 'primary';
    nav.append(play);
    const item = (label, fn, href) => {
      const el = document.createElement(href ? 'a' : 'button');
      el.textContent = label;
      if (href) el.href = href; else el.addEventListener('click', fn);
      nav.append(el);
      return el;
    };
    item('Opções', e => openSheet('som', e.currentTarget));
    item(fromKalandra ? 'Voltar a Kalandra' : 'Ir para Kalandra', null, '../#patio');
    intro.replaceChildren(section);
    play.addEventListener('click', () => S()?.ui('click'));
  }

  /* Sons de foco em qualquer item de menu. */
  document.addEventListener('pointerover', e => { const b = e.target.closest?.('.game-menu :is(button,a), .sheet-tabs button'); if (b && b !== hoverLast) { hoverLast = b; S()?.ui('hover'); } });
  document.addEventListener('focusin', e => { if (e.target.closest?.('.game-menu, .sheet-tabs')) S()?.ui('hover'); });
  let hoverLast = null;
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-sheet]');
    if (b && b.tagName === 'BUTTON') openSheet(b.dataset.sheet, b);
  });
  // Setas navegam pelos itens do menu visível.
  document.addEventListener('keydown', e => {
    if (!['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) return;
    const scope = !$('pausePanel')?.hidden ? $('pausePanel') : !$('intro')?.hidden ? $('intro') : null;
    if (!scope) return;
    const items = [...scope.querySelectorAll('.game-menu :is(button,a):not([disabled]), .sheet-tabs button, input')];
    if (!items.length) return;
    e.preventDefault(); e.stopPropagation();
    const i = items.indexOf(document.activeElement), d = ['ArrowUp', 'KeyW'].includes(e.code) ? -1 : 1;
    items[(i + d + items.length) % items.length].focus();
  }, true);

  if(!root.AuroraIso.portalArrival)buildTitle();
  root.AuroraGameMenu = { openSheet, closeSheet, controllerStatus: () => O()?.status(), get sheetOpen() { return !!O()?.isOpen; }, get CONTROLS() { return O()?.CONTROLS; } };
})(window);

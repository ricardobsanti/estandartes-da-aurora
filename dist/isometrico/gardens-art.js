/* Regente das Raízes, chefe dos Jardins de Vidro. */
(function (root) {
  'use strict';
  const { encounter } = root.AuroraGardens;
  const palette = (phase = 1) => encounter.phases[phase - 1] || encounter.phases[0];
  // Regente das Raízes: corpo pintado (boss-sheets.js) e o teatro que ele divide com o Vigia (vigia.js).
  const TONES = [['#0e4a40','#1f8c6c','#5ad8a0','#c0ffd2','#eafff0','#ffffff'],['#581a54','#b03c90','#f07cc0','#ffd0ea','#fff0fa','#ffffff'],['#701c10','#d05018','#ff9a34','#ffe08a','#fff6d8','#ffffff']];
  const ROOTS = { heart: 40, shade: 40, fist: 26, top: 104, wide: 108, falls: true, kit: [{ el: 'earth', bit: 'pedra' }, { el: 'glass', bit: 'petala' }, { el: 'earth', bit: 'pedra' }] };
  function enemy(g, e, q, w, reduced) {
    if (e.type === 'regente') { root.AuroraVigia.stage('regente', g, e, q, w, reduced, TONES[(w.bossState?.phase || 1) - 1], ROOTS); return true; }
    return false;
  }

  root.AuroraGardensArt = { enemy, palette };
})(window);

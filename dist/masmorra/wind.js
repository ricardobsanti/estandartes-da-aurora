/*
 * Vento da masmorra: brisa contínua + rajadas que atravessam a sala da esquerda para a direita.
 * at(t, x) devolve a força (aprox. −1..1) num ponto; gust(t, x) só a parte da rajada (0..1).
 * Também desenha objetos em fatias horizontais deslocadas (balanço sem girar o pixel art).
 */
(function (root) {
  'use strict';

  const PERIOD = 7.5; // segundos entre rajadas
  const SPEED = 260; // velocidade da frente da rajada (px/s)

  function gust(t, x) {
    const cycle = Math.floor(t / PERIOD);
    const local = t - cycle * PERIOD;
    const front = -120 + local * SPEED; // posição da frente da rajada
    const strength = 0.65 + 0.35 * Math.sin(cycle * 12.9898); // rajadas de intensidade variada
    const d = x - front;
    return d < 0 && d > -260 ? strength * Math.sin(((-d) / 260) * Math.PI) : 0;
  }

  function at(t, x) {
    const breeze = Math.sin(t * 1.3 + x * 0.013) * 0.34 + Math.sin(t * 2.7 + x * 0.031) * 0.14;
    return breeze + gust(t, x) * 0.9;
  }

  // Desenha a imagem (ou recorte) em fatias de 1 px, deslocando mais quanto mais longe da âncora.
  // anchor: 'top' (pendurados: balançam embaixo) ou 'bottom' (plantas e chamas: balançam em cima).
  function drawSway(g, img, sx, sy, w, h, dx, dy, amount, anchor = 'top', exp = 1.4) {
    for (let row = 0; row < h; row++) {
      const k = anchor === 'top' ? row / h : 1 - row / h;
      const off = Math.round(amount * Math.pow(k, exp));
      g.drawImage(img, sx, sy + row, w, 1, Math.round(dx) + off, Math.round(dy) + row, w, 1);
    }
  }

  root.AuroraWind = { at, gust, drawSway, PERIOD };
})(window);

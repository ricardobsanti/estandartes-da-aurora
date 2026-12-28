/*
 * A voz da Iara (0.57). Na primeira masmorra de cada jogo, a Aurora ouve a Iara uma única vez: dali em
 * diante ela não pode ajudar em nada. Depois disso o jogo não dá mais dica nenhuma.
 * O mundo fica parado enquanto o caderno está aberto; teclado, controle e toque avançam as falas.
 */
(function (root) {
  'use strict';
  const LINES = [
    'Aurora… consegue me ouvir? A passagem se fechou atrás de você. Só a minha voz ainda atravessa, e por pouco tempo.',
    'Infelizmente, não posso ajudar você em nada nesta aventura. Não sei o que há nessas salas, nem como se abre cada porta. Ninguém voltou para contar.',
    'O que houver para descobrir, quem vai descobrir é você. Olhe com calma. Erre. Tente outra vez.',
    'Estarei no Pátio quando você voltar. Agora a minha voz…',
  ];
  const api = { LINES };
  if (root.document) api.mount = function (parent, { onBlock, onEnd } = {}) {
    const layer = document.createElement('div');
    layer.className = 'voz-layer'; layer.hidden = true;
    layer.innerHTML = `<section class="mentor-dialog voz-dialog" role="dialog" aria-modal="true" aria-labelledby="voz-nome" aria-describedby="voz-fala">
      <div class="mentor-portrait" aria-hidden="true"><canvas width="68" height="70"></canvas></div>
      <div class="mentor-copy"><header class="mentor-label"><h2 id="voz-nome">Iara</h2><p>Uma voz distante</p></header>
        <p id="voz-fala" class="mentor-line" aria-live="polite"></p>
        <div class="mentor-actions"><button type="button" class="mentor-next"><span></span><kbd>Enter</kbd><i class="mentor-next-arrow" aria-hidden="true"></i></button></div>
      </div></section>`;
    parent.append(layer);
    const fala = layer.querySelector('.mentor-line'), next = layer.querySelector('button'), canvas = layer.querySelector('canvas'), veu = document.createElement('canvas');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)'), held = new Set(), blocked = new Set();
    let open = false, release = false, line = 0, time = 0, spoken = 0, until = 0, before = null;
    // O retrato chega falhado, como a voz: some em faixas e volta, linha a linha.
    function face() {
      root.KalandraArrivalArt?.portrait(canvas, time, 'talk', reduced.matches, { talk: Math.max(1.6, Math.min(6.5, LINES[line].length * .045)) });
      const W = canvas.width, H = canvas.height, g = canvas.getContext('2d'), end = line === LINES.length - 1 ? Math.min(.75, time * .22) : 0;
      if (!W || !g) return;
      if (veu.width !== W || veu.height !== H) { veu.width = W; veu.height = H; const v = veu.getContext('2d'); v.fillStyle = 'rgba(64,104,170,.34)'; v.fillRect(0, 0, W, H); }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(veu, 0, 0); g.fillStyle = '#16203a';
      const px = Math.max(1, Math.round(H / 84));
      for (let y = 0; y < H; y += px) {
        const n = Math.sin(y * 12.9898 + Math.floor(reduced.matches ? 0 : time * 7) * 78.233) * 43758.5453, r = n - Math.floor(n);
        if (r < .07 + end) g.fillRect(0, y, W, px);
      }
      g.restore();
    }
    function show() {
      fala.textContent = LINES[line]; time = 0; spoken = 0;
      next.firstElementChild.textContent = line < LINES.length - 1 ? 'Continuar' : 'Seguir sozinha';
      face();
    }
    function advance() {
      if (!open) return;
      if (++line < LINES.length) { show(); return; }
      open = false; release = true; until = performance.now() + 700; layer.hidden = true;
      document.body.classList.remove('voz-open');
      onBlock?.(false); onEnd?.();
      if (before?.isConnected) before.focus?.({ preventScroll: true });
    }
    next.onclick = advance;
    layer.addEventListener('pointerdown', e => e.stopPropagation());
    function start() {
      if (open) return false;
      open = true; line = 0; before = document.activeElement;
      for (const code of held) blocked.add(code);
      layer.hidden = false; document.body.classList.add('voz-open');
      show(); onBlock?.(true); next.focus({ preventScroll: true });
      return true;
    }
    function tick(dt) {
      if (!open) return;
      time += Math.min(.05, dt || 0);
      if (time - spoken > 1 / 24) { spoken = time; face(); }
      const pad = root.AuroraGamepad?.active, key = next.querySelector('kbd'), text = pad ? root.AuroraGamepad.label('a') : 'Enter';
      if (key.textContent !== text) key.textContent = text;
    }
    function pad(frame) {
      if (open) { if (frame.tap?.a || frame.tap?.b || frame.tap?.menu) advance(); return true; }
      if (!release) return false;
      // Só espera soltar o botão que fechou a fala; um analógico gasto, que nunca centra, não pode prender o jogo.
      if (!Object.values(frame.held || {}).some(Boolean) || performance.now() > until) release = false;
      return release;
    }
    root.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      held.add(e.code);
      if (!open && !blocked.has(e.code)) return;
      if (open) blocked.add(e.code);
      e.preventDefault(); e.stopImmediatePropagation();
      if (open && !e.repeat && ['Enter', 'NumpadEnter', 'Space', 'Escape', 'KeyF'].includes(e.code)) advance();
    }, true);
    root.addEventListener('keyup', e => { held.delete(e.code); blocked.delete(e.code); }, true);
    root.addEventListener('blur', () => { held.clear(); blocked.clear(); });
    return { start, tick, pad, get blocking() { return open; } };
  };
  root.AuroraVoz = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

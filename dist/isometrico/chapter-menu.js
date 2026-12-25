/*
 * Menus do capítulo: tela de título, pausa e as folhas "Controles" e "Som".
 * Tudo em texto sobre a cena, com marcadores ▸ ◂ (sem janelas nem caixas).
 */
(function (root) {
  'use strict';
  const $ = id => document.getElementById(id);
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in root;
  const fromKalandra = new URLSearchParams(location.search).get('jornada') === 'kalandra';
  const forest = new URLSearchParams(location.search).get('capitulo') === 'forest';
  const gardens = !forest && root.AuroraIso.title === root.AuroraGardens.title;
  const S = () => root.AuroraSound;
  const K = () => root.KalandraAudio;

  const key = k => `<kbd class="key${k.length > 2 ? ' wide' : ''}">${k}</kbd>`;
  const pad = k => `<kbd class="pad pad-${k.toLowerCase()}">${k}</kbd>`;
  const tap = k => `<kbd class="tap">${k}</kbd>`;
  const CONTROLS = {
    teclado: [
      ['Mover', [['W', 'A', 'S', 'D'], ['↑', '←', '↓', '→']], 'Aurora anda na direção da tela.'],
      ['Atacar', [['J'], ['Clique']], 'Três golpes seguidos: corte, estocada e golpe pesado.'],
      ['Pular', [['V']], 'Salte sobre perigos rasteiros e aterrisse nas placas dos prismas.'],
      ['Rolar', [['Espaço'], ['Shift']], 'Atravessa ataques e ondas. Segure após rolar para correr.'],
      ['Defender', [['L'], ['Botão direito']], 'Segure para reduzir o dano. No instante exato, apara e devolve tiros.'],
      ['Alvorada', [['K']], 'Golpe especial quando a barra dourada estiver cheia.'],
      ['Técnica', [['Q']], 'Lança a técnica ativa. Gasta cartas de energia: Sopro 1, Giro 2.'],
      ['Trocar técnica', [['R']], 'Alterna entre as técnicas aprendidas.'],
      ['Tônico', [['E']], 'Bebe um tônico e recupera vida.'],
      ['Interagir', [['F']], 'Ler livros, acender braseiros, beber da fonte e recolher o pergaminho.'],
      ['Diário', [['I'], ['Tab']], 'Mochila, bestiário, mapa e registros.'],
      ['Pausa', [['Esc']], 'Pausa o jogo e abre este menu.'],
    ],
    controle: [
      ['Menus', [['Direcional'], ['Analógico esquerdo']], 'A confirma, B volta. No diário, LB e RB mudam de aba.'],
      ['Mover', [['Analógico esquerdo']], 'Aurora anda na direção da tela.'],
      ['Atacar', [['X']], 'Três golpes seguidos: corte, estocada e golpe pesado.'],
      ['Rolar', [['A']], 'Atravessa ataques e ondas. Segure após rolar para correr.'],
      ['Pular', [['B']], 'Salte sobre ondas de seiva e aterrisse nas placas dos prismas.'],
      ['Defender', [['LB']], 'Segure para reduzir o dano. No instante exato, apara.'],
      ['Alvorada', [['RB']], 'Golpe especial com a barra cheia.'],
      ['Técnica', [['RT']], 'Lança a técnica ativa. Gasta cartas de energia: Sopro 1, Giro 2.'],
      ['Trocar técnica', [['Y']], 'Alterna entre as técnicas aprendidas.'],
      ['Tônico', [['LT']], 'Recupera vida.'],
      ['Interagir', [['A'], ['LS']], 'A ativa o aviso de interação. LS também interage.'],
      ['Diário', [['View']], 'Mochila, bestiário, mapa e registros.'],
      ['Pausa', [['Menu ☰']], 'Pausa ou retoma o jogo.'],
    ],
    toque: [
      ['Mover', [['Joystick']], 'Arraste no canto esquerdo da tela.'],
      ['Atacar', [['Espada']], 'Toque em sequência para o combo de três golpes.'],
      ['Pular', [['Pular']], 'Toque na seta para saltar.'],
      ['Rolar', [['Rolar']], 'Atravessa ataques. Segure após rolar para correr.'],
      ['Defender', [['Escudo']], 'Segure. No instante exato, apara.'],
      ['Alvorada', [['Estrela']], 'Acende quando a barra estiver cheia.'],
      ['Técnica', [['Técnica']], 'Lança a técnica ativa; as cartas acima do botão mostram o custo.'],
      ['Trocar técnica', [['Trocar']], 'Alterna entre as técnicas aprendidas.'],
      ['Tônico', [['Frasco']], 'Recupera vida.'],
      ['Interagir', [['Botão de ação']], 'Surge perto de livros, braseiros e da fonte.'],
      ['Diário', [['Diário']], 'Mochila, bestiário, mapa e registros.'],
    ],
  };
  const glyph = { teclado: key, controle: pad, toque: tap };

  function controlsHtml(kind) {
    return CONTROLS[kind].map(([name, combos, text]) => `<li><span class="act-name">${name}</span><span class="keys">${combos.map(c => c.map(glyph[kind]).join('')).join('<i>ou</i>')}</span><span class="act-text">${text}</span></li>`).join('');
  }

  function buildSheet() {
    const el = document.createElement('div');
    el.id = 'gameSheet'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `
      <section class="sheet" data-sheet="controls">
        <small>MENU</small><h2>Controles</h2><div class="flourish"></div>
        <nav class="sheet-tabs">${Object.keys(CONTROLS).map(k => `<button data-tab="${k}">${{ teclado: 'Teclado e mouse', controle: 'Controle (Xbox / PS)', toque: 'Toque' }[k]}</button>`).join('')}</nav>
        <p id="controllerStatus" role="status" hidden></p>
        <ul class="control-list"></ul>
        <nav class="game-menu compact"><button data-toggle-tutorial>Dicas de comandos</button><button data-replay-tutorial>Rever dicas de comandos</button><button data-close class="primary">Voltar</button></nav>
      </section>
      <section class="sheet" data-sheet="sound">
        <small>MENU</small><h2>Som</h2><div class="flourish"></div>
        <label class="slider"><span>Música</span><input type="range" min="0" max="100" data-volume="music"></label>
        <label class="slider"><span>Efeitos e ambiente</span><input type="range" min="0" max="100" data-volume="sfx"></label>
        <nav class="game-menu compact"><button data-toggle-sound></button><button data-close class="primary">Voltar</button></nav>
      </section>`;
    $('stage').append(el);
    const list = el.querySelector('.control-list');
    const show = kind => {
      list.innerHTML=controlsHtml(kind);
      el.querySelector('#controllerStatus').hidden=kind!=='controle';
      controllerStatus(el);
      const coach=el.querySelector('[data-toggle-tutorial]');if(coach)coach.textContent='Dicas de comandos: '+(root.AuroraTutorial?.session.read().enabled?'ligadas':'desligadas');
      el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === kind));
    };
    el.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { S()?.ui('click'); show(b.dataset.tab); }));
    show(root.AuroraGamepad?.active ? 'controle' : touch ? 'toque' : 'teclado');
    for (const input of el.querySelectorAll('[data-volume]')) {
      const kind = input.dataset.volume;
      const paint = () => input.style.setProperty('--v', input.value + '%');
      input.value = Math.round((K()?.volume?.[kind] ?? .8) * 100); paint();
      input.addEventListener('input', () => { K()?.setVolume(kind, input.value / 100); paint(); });
      input.addEventListener('change', () => S()?.ui('click'));
    }
    const toggle = el.querySelector('[data-toggle-sound]');
    const label = () => { toggle.textContent = K()?.enabled === false ? 'Som: desligado' : 'Som: ligado'; };
    label();
    toggle.addEventListener('click', () => { K()?.setEnabled(!K()?.enabled); label(); S()?.ui('click'); });
    el.querySelector('[data-toggle-tutorial]')?.addEventListener('click',()=>{const t=root.AuroraTutorial?.session;if(t?.read().enabled)t.disable();else t?.reset();S()?.ui('click');closeSheet();});
    el.querySelector('[data-replay-tutorial]')?.addEventListener('click',()=>{root.AuroraTutorial?.session.reset();S()?.ui('click');closeSheet();});
    el.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeSheet));
    el.addEventListener('click', e => { if (e.target === el) closeSheet(); });
    return el;
  }
  let sheet = null, opener = null;
  function openSheet(id, from) {
    sheet = sheet || buildSheet();
    opener = from || document.activeElement;
    sheet.hidden = false;
    const coach=sheet.querySelector('[data-toggle-tutorial]');if(coach)coach.textContent='Dicas de comandos: '+(root.AuroraTutorial?.session.read().enabled?'ligadas':'desligadas');
    sheet.querySelectorAll('.sheet').forEach(s => { s.hidden = s.dataset.sheet !== id; });
    document.body.classList.add('sheet-open');
    S()?.ui('open');
    setTimeout(() => sheet.querySelector(`.sheet[data-sheet="${id}"] [data-close]`)?.focus({ preventScroll: true }), 30);
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove('sheet-open');
    S()?.ui('close');
    opener?.focus?.({ preventScroll: true });
  }

  /* Tela de título: substitui o texto de instruções por um menu de jogo. */
  function buildTitle() {
    const intro = $('intro');
    if (!intro) return;
    const play = $('play');
    intro.classList.add('title-screen');
    const section = document.createElement('section');
    section.className = 'title-col';
    section.innerHTML = `
      <small class="kicker">ESTANDARTES DA AURORA</small>
      <h1>${forest ? 'Floresta dos<br>Ecos' : gardens ? 'Jardins de<br>Vidro' : 'Arquivo das<br>Marés'}</h1>
      <p class="chapter-tag"><b>${forest ? 'Capítulo III' : gardens ? 'Capítulo II' : 'Capítulo I'}</b><span>${forest ?
        'A mata esqueceu a chuva. Siga as lanternas até as cachoeiras.' : gardens ?
        'As raízes da estufa escondem um rastro da Terra.' : 'Sete salas sob a maré. No fundo, o Vigia do Selo.'}</span></p>
      <nav class="game-menu"></nav>
      <p class="credit">Pedras: MRPI · Música: cynicmusic · Sons: CC0 · <a href="../credits.html">Créditos</a></p>`;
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
    item('Controles', e => openSheet('controls', e.currentTarget));
    item('Som', e => openSheet('sound', e.currentTarget));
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
    const scope = (sheet && !sheet.hidden) ? sheet.querySelector('.sheet:not([hidden])') : !$('pausePanel')?.hidden ? $('pausePanel') : !$('intro')?.hidden ? $('intro') : null;
    if (!scope) return;
    const items = [...scope.querySelectorAll('.game-menu :is(button,a):not([disabled]), .sheet-tabs button, input')];
    if (!items.length) return;
    e.preventDefault(); e.stopPropagation();
    const i = items.indexOf(document.activeElement), d = ['ArrowUp', 'KeyW'].includes(e.code) ? -1 : 1;
    items[(i + d + items.length) % items.length].focus();
  }, true);

  function controllerStatus(container=sheet) {
    if(!container||container.hidden)return;
    const node=container.querySelector('#controllerStatus');
    if(!node||node.hidden)return;
    const state=root.AuroraGamepad?.status;
    const kind=root.AuroraGamepad?.kind;
    const label=state==='connected'?(kind==='ps'?'Controle PlayStation (PS4/PS5) detectado.':'Controle Xbox detectado.'):
      state==='unsupported'?'O navegador detectou um controle com outro mapeamento.':
      'Controle ainda não detectado. Com o jogo em foco, pressione um botão do controle.';
    if(node.textContent!==label)node.textContent=label;
  }

  if(!root.AuroraIso.portalArrival)buildTitle();
  root.AuroraGameMenu = { openSheet, closeSheet, controllerStatus, get sheetOpen() { return !!sheet && !sheet.hidden; }, CONTROLS };
})(window);

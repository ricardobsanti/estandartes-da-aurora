/*
 * Laço principal da masmorra: palco em paisagem, entrada (teclado, toque, controle),
 * transição entre salas, diário e telas de início/fim.
 */
(function () {
  'use strict';
  const TUNING = window.AuroraTuning;
  const D = window.AuroraDungeon;
  const C = window.AuroraCombat;
  const R = window.AuroraRender;
  const Menu = window.AuroraMenu;
  const Icons = window.AuroraIcons;
  const Bag = window.SanctuaryBag;
  const Iso = window.AuroraIso || null; // protótipo isométrico (dist/isometrico)
  const $ = (id) => document.getElementById(id);

  const stage = $('stage');
  // A única fala da Iara dentro das masmorras (voz.js): na primeira entrada de cada jogo.
  const voz = window.AuroraVoz?.mount(stage,{onBlock:on=>{resetInput();window.AuroraSound?.pause(on||paused);},onEnd:()=>window.AuroraCampaign?.hearVoice(world)});
  let vozFeita = false;
  const canvas = $('game');
  const g = canvas.getContext('2d');
  // Camada do HUD em alta resolução (desenho cartoon liso, acima do pixel art).
  const hudCanvas = document.createElement('canvas');
  hudCanvas.id = 'hud';
  canvas.after(hudCanvas);
  const hg = hudCanvas.getContext('2d');
  const hudView = { w: 960, h: 540, dpr: 1, logical: null };
  const view = { w: 480, h: TUNING.view.height };
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  document.body.classList.toggle('touch', touch);
  let world = null, preview = null;
  let running = false;
  let last = 0;
  let time = 0;
  let transition = null;
  let shake = 0, shakeMax = 0.01, shakeMag = 0;
  // O deslocamento do tremor dura 1/60 s: a 165 Hz ele vibraria 2,75 vezes mais rápido que a 60 Hz.
  const shakeOffset = { x: 0, y: 0, at: -1 };
  function kickShake(duration, mag = 2) {
    if (duration > shake) { shake = duration; shakeMax = Math.max(duration, 0.01); }
    shakeMag = Math.max(shakeMag, mag);
  }
  // Movimento reduzido do sistema ou "Tremor de tela: Reduzido" nas Opções.
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let reduced = prefersReduced || !!window.AuroraOptions?.shakeReduced;
  if(Iso)Iso.reduced=reduced;
  window.AuroraOptions?.onChange((id, v) => { if (id === 'shake') { reduced = prefersReduced || v === 'reduced'; if(Iso)Iso.reduced=reduced; } });
  let menuPotion = false, menuBrew = false;
  let paused = false, deathTimer = null;
  // Pós-processamento: desfoque radial, clarão, coice de câmera e borda vermelha.
  const post = { blur: 0, flash: 0, hurt: 0, chroma: 0, title: 0, punch: { x: 0, y: 0 } };
  const postCanvas = document.createElement('canvas');
  const pg = postCanvas.getContext('2d');
  const toasts = [];

  // ---------- Palco em paisagem ----------

  // No celular em retrato o palco inteiro gira 90°, então o jogo sempre roda deitado.
  function isRotated() {
    return touch && innerHeight > innerWidth;
  }

  function stageSize() {
    return isRotated() ? { w: innerHeight, h: innerWidth } : { w: innerWidth, h: innerHeight };
  }

  // Converte coordenadas de tela para o sistema do palco (desfaz a rotação).
  function toStage(clientX, clientY) {
    return isRotated() ? { x: clientY, y: innerWidth - clientX } : { x: clientX, y: clientY };
  }

  function resize() {
    document.body.classList.toggle('rotated', isRotated());
    const s = stageSize();
    const aspect = s.w / s.h;
    view.h = TUNING.view.height;
    view.w = Math.round(Math.max(TUNING.view.minWidth, Math.min(TUNING.view.maxWidth, view.h * aspect)));
    if (view.w / view.h > aspect) view.h = Math.round(view.w / aspect);
    canvas.width = view.w;
    canvas.height = view.h;
    hudView.dpr = Math.min(2, devicePixelRatio || 1); hudView.w = s.w; hudView.h = s.h; hudView.logical = view;
    hudCanvas.width = Math.round(s.w * hudView.dpr); hudCanvas.height = Math.round(s.h * hudView.dpr);
    g.imageSmoothingEnabled = false;
    // Unidade do diário: livro com 86% da altura (ou da largura, se a tela for estreita).
    const bookH = Math.min(s.h * 0.84, (s.w * 0.84) / 1.5);
    stage.style.setProperty('--u', bookH / 100 + 'px');
    if (Menu.isOpen) Menu.render();
  }
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 120));
  resize();

  // ---------- Ícones dos botões ----------

  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = Icons.ui(el.dataset.icon); });
  Menu.build();

  function pressFx(el) {
    el.classList.remove('pressed');
    void el.offsetWidth;
    el.classList.add('pressed');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('pressed'), 140);
  }

  // ---------- Entrada ----------

  const keys = new Set();
  const pressed = new Set();
  const stick = { x: 0, y: 0, id: null };
  const KEYMAP = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    KeyJ: 'attack', KeyK: 'special', KeyQ: 'technique', KeyR: 'swapSkill', KeyF: 'interact', KeyV: 'jump', Space: 'roll', ShiftLeft: 'roll', KeyE: 'potion', KeyC: 'brew', KeyL: 'block',
    Digit1: 'pet:fire', Digit2: 'pet:water', Digit3: 'pet:wind', Digit4: 'pet:earth', Numpad1: 'pet:fire', Numpad2: 'pet:water', Numpad3: 'pet:wind', Numpad4: 'pet:earth', // Labirinto sem Luz: troca de companheiro
    Enter: 'confirm', NumpadEnter: 'confirm', Backspace: 'back', KeyX: 'back',
  };
  addEventListener('keydown', (e) => {
    if(voz?.blocking)return;
    if (e.code === 'Escape' && window.AuroraGameMenu?.sheetOpen) { e.preventDefault(); window.AuroraGameMenu.closeSheet(); return; }
    if (paused && Menu.isOpen) { e.preventDefault(); Menu.key(e.code); return; }
    if (e.code === 'Escape' && running && (paused || !Menu.state.open)) { e.preventDefault(); if (!e.repeat) setPaused(!paused); return; }
    if (paused || !running) return;
    if (running && Menu.isOpen) {
      if (Menu.key(e.code)) e.preventDefault();
      keys.clear();
      return;
    }
    if (running && ['KeyI', 'KeyB', 'Tab'].includes(e.code)) {
      if (Iso?.battle?.(world)) { e.preventDefault(); return; } // na batalha o diário fica fechado
      e.preventDefault();
      openMenu();
      return;
    }
    const k = KEYMAP[e.code];
    if (!k) return;
    e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) keys.delete(k); });
  addEventListener('blur', () => setPaused(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
  // Botões que valem enquanto seguros (defender e correr), vindos de mouse, toque e controle.
  const held = { mouseBlock: false, touchBlock: false, touchRoll: false, padBlock: false, padRoll: false };
  const pausePanel = document.createElement('div');
  pausePanel.id = 'pausePanel'; pausePanel.className = 'veil'; pausePanel.hidden = true;
  pausePanel.setAttribute('role', 'dialog'); pausePanel.setAttribute('aria-modal', 'true'); pausePanel.setAttribute('aria-labelledby', 'pauseTitle');
  pausePanel.innerHTML = '<section class="pause-col"><h1 id="pauseTitle">Pausa</h1><nav class="game-menu"><button id="resumeGame" class="primary">Continuar</button><button id="pauseMap">Mapa</button><button data-sheet="options">Opções</button><button id="pauseSala" hidden>Recomeçar a sala</button><button id="pauseRestart">Recomeçar capítulo</button><a id="pauseQuit" href="../#patio">Voltar a Kalandra</a></nav></section>';
  stage.append(pausePanel);
  function utilityIcon(name) {
    const paths = {
      pause:'M4 3h3v10H4zm5 0h3v10H9z',
      fullscreen:'M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3',
      jump:'M2 13h12M8 11V3M4 7l4-4 4 4',
    };
    const mode = name === 'pause' ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"';
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+paths[name]+'" '+mode+'/></svg>';
  }
  const pauseButton = document.createElement('button'); pauseButton.id='btnPause'; pauseButton.className='act tiny'; pauseButton.innerHTML=utilityIcon('pause'); pauseButton.title='Pausar (Esc)'; pauseButton.setAttribute('aria-label','Pausar jogo'); $('topActions').append(pauseButton);
  function resetInput() {
    keys.clear(); pressed.clear(); stick.x = stick.y = 0; stick.id = null;
    knob.style.transform = ''; joy.classList.remove('active');
    for (const flag of Object.keys(held)) held[flag] = false;
    if(world) { world.hero.attackBuffer=world.hero.rollBuffer=0; world.hero.skillBuffer=null; world.hero.skillBufferTime=0; world.hero.runReady=false; }
  }
  function setPaused(value) {
    resetInput();
    const was = paused;
    paused = !!value && running && world?.hero.state !== 'dead';
    pausePanel.hidden = !paused; document.body.classList.toggle('game-paused', paused);
    $('pauseSala').hidden = !world?.room?.lab;
    if (was !== paused) { window.AuroraSound?.pause(paused); window.AuroraSound?.ui(paused ? 'open' : 'close'); }
    if (!paused) window.AuroraGameMenu?.closeSheet();
    if (paused) $('resumeGame').focus();
    else canvas.focus({preventScroll:true});
  }
  canvas.tabIndex = -1;
  pauseButton.onclick = () => setPaused(true);
  $('fullscreen').innerHTML=utilityIcon('fullscreen');
  const jumpButton=document.createElement('button');
  jumpButton.id='btnJump'; jumpButton.className='act small jump'; jumpButton.hidden=true;
  jumpButton.setAttribute('aria-label','Pular');
  jumpButton.innerHTML=utilityIcon('jump')+'<small>Pular</small>';
  $('touchActions').append(jumpButton);
  jumpButton.addEventListener('pointerdown',e=>{e.preventDefault();if(running&&!paused&&!Menu.state.open)pressed.add('jump');});
  $('resumeGame').onclick = () => setPaused(false);
  $('pauseSala').onclick = () => { if (!paused) return; setPaused(false); foraDoPasso(() => window.AuroraLab.recomeca(world)); };
  // O que acontece fora do passo do combate deixa os eventos para o próximo quadro.
  function foraDoPasso(fn) { const antes = world.events.length; fn(); (world.pending || (world.pending = [])).push(...world.events.splice(antes)); }
  $('pauseMap').onclick = () => {
    if (!paused || Menu.state.open) return;
    resetInput(); pausePanel.hidden=true;
    Menu.open(world,'map',{mapOnly:true,onClose:()=>{
      pausePanel.hidden=!paused;
      if(paused)$('pauseMap').focus();
    }});
  };
  // Recomeçar e sair perdem o progresso do capítulo: o primeiro toque só pede confirmação.
  function confirmStep(el, ask, act) {
    const label = el.textContent;
    let armed = false, timer = 0;
    const disarm = () => { armed = false; clearTimeout(timer); el.textContent = label; el.classList.remove('confirming'); };
    el.addEventListener('click', e => {
      if (armed) { disarm(); act(e); return; }
      e.preventDefault(); armed = true; el.textContent = ask; el.classList.add('confirming');
      timer = setTimeout(disarm, 4000);
    });
    el.addEventListener('blur', () => { if (armed) setTimeout(() => { if (document.activeElement !== el) disarm(); }, 0); });
    new MutationObserver(() => { if (pausePanel.hidden && armed) disarm(); }).observe(pausePanel, { attributes: true, attributeFilter: ['hidden'] });
  }
  confirmStep($('pauseRestart'), 'Recomeçar? Aperte de novo', () => start());
  confirmStep($('pauseQuit'), 'Sair do capítulo? Aperte de novo', () => {});
  canvas.addEventListener('mousedown', (e) => {
    if (!running || paused || Menu.state.open) return;
    if (e.button === 0) pressed.add('attack');
    if (e.button === 2) held.mouseBlock = true;
  });
  addEventListener('mouseup', (e) => { if (e.button === 2) held.mouseBlock = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Joystick analógico (em coordenadas do palco, funciona com a tela girada).
  const joy = $('joystick'), knob = $('knob');
  function joyMove(e) {
    const p = toStage(e.clientX, e.clientY);
    const cx = joy.offsetLeft + joy.offsetWidth / 2, cy = joy.offsetTop + joy.offsetHeight / 2;
    const max = joy.offsetWidth / 2 - 10;
    let dx = p.x - cx, dy = p.y - cy;
    const m = Math.hypot(dx, dy);
    if (m > max) { dx = (dx / m) * max; dy = (dy / m) * max; }
    stick.x = dx / max; stick.y = dy / max;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  joy.addEventListener('pointerdown', (e) => { if(!running || paused || Menu.state.open || stick.id !== null) return; stick.id = e.pointerId; joy.setPointerCapture(e.pointerId); joy.classList.add('active'); joyMove(e); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) joyMove(e); });
  const joyEnd = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; joy.classList.remove('active'); };
  joy.addEventListener('pointerup', joyEnd);
  joy.addEventListener('pointercancel', joyEnd);
  joy.addEventListener('lostpointercapture', joyEnd);
  // Escudo (segurar) e rolar (segurar para correr) no celular.
  for (const [id, flag] of [['btnBlock', 'touchBlock'], ['btnRoll', 'touchRoll']]) {
    const el = $(id);
    if (!el) continue;
    el.addEventListener('pointerdown', () => { held[flag] = true; });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, () => { held[flag] = false; });
  }
  for (const [id, action] of [['btnAttack', 'attack'], ['btnRoll', 'roll'], ['btnPotion', 'potion'], ['btnSpecial', 'special']]) {
    $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); pressFx($(id)); if (running && !Menu.isOpen) pressed.add(action); });
  }
  $('btnBag').addEventListener('pointerdown', (e) => { e.preventDefault(); pressFx($('btnBag')); if (running) (Menu.isOpen ? Menu.close() : openMenu()); });
  const readButton=document.createElement('button');
  readButton.id='btnRead';readButton.className='read-record';readButton.hidden=true;
  readButton.innerHTML='<kbd></kbd><span></span>';
  stage.append(readButton);
  readButton.addEventListener('click',()=>{if(running&&!paused&&!Menu.state.open)pressed.add('interact');});
  const fighting=w=>!!w?.enemies?.some(e=>e.dying<0);
  function interaction(w) {
    if(!w||!running||paused||transition||Menu.state.open)return null;
    const scroll=Iso?.scrollTarget?.(w);
    if(scroll)return {text:'Recolher pergaminho',at:scroll};
    const record=window.AuroraRoomRecords?.available(w);
    if(record)return {text:'Ler registro',at:record};
    const feature=Iso?.interactionTarget?.(w);
    return feature?{text:feature.text,at:w.hero}:null;
  }
  // Técnicas (0.38): um botão lança a técnica selecionada e outro, menor, alterna entre as aprendidas.
  const SKILL_PATHS={frost:'M7 1h2v4l3-3 2 2-3 3h4v2h-4l3 3-2 2-3-3v4H7v-4l-3 3-2-2 3-3H1V7h4L2 4l2-2 3 3z',whirlwind:'M3 2h9v2H3v7h8V7H7v2H5V5h8v8H1V4h2z'};
  const techniqueButton=document.createElement('button');
  techniqueButton.id='btnTechnique';techniqueButton.className='act small skill';techniqueButton.setAttribute('aria-label','Técnica');
  techniqueButton.innerHTML='<span class="coolmask"></span><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="" fill="currentColor"/></svg><span class="cost"></span><small>Técnica</small>';
  const swapButton=document.createElement('button');
  swapButton.id='btnSwap';swapButton.className='act small swap';swapButton.setAttribute('aria-label','Trocar técnica');
  swapButton.innerHTML='<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 3h8V1l4 3-4 3V5H3zM13 11H5v2l-4-3 4-3v2h8z" fill="currentColor"/></svg><small>Trocar</small>';
  $('touchActions').append(techniqueButton,swapButton);
  techniqueButton.addEventListener('pointerdown',e=>{e.preventDefault();pressFx(techniqueButton);if(running&&!Menu.isOpen)pressed.add('technique');});
  swapButton.addEventListener('pointerdown',e=>{e.preventDefault();pressFx(swapButton);if(running&&!Menu.isOpen)pressed.add('swapSkill');});

  const Gamepad = window.AuroraGamepad;
  const padActions = { a:'roll', x:'attack', rb:'special', rt:'technique', y:'swapSkill', ls:'interact', rs:'brew' };
  let padFrame, padMira = false;
  function pollPad(now) {
    padFrame = Gamepad.read(now);
    const { held: buttons, tap, nav } = padFrame;
    document.documentElement.classList.toggle('using-gamepad', Gamepad.active);
    window.AuroraGameMenu?.controllerStatus();
    if(voz?.pad(padFrame)){held.padBlock=false;held.padRoll=false;padFrame={...padFrame,stick:{x:0,y:0},move:{x:0,y:0},held:{},tap:{}};return;}
    if (document.hidden) { held.padBlock = false; held.padRoll = false; return; }
    if (window.AuroraOptions?.isOpen) {
      held.padBlock = false; held.padRoll = false;
      window.AuroraOptions.pad(padFrame);
      return;
    }
    if (paused) {
      held.padBlock = false; held.padRoll = false;
      if (Menu.state.open) { if(tap.b||tap.menu||tap.view)Menu.key('Escape'); else if(nav)Menu.key(Gamepad.arrows[nav]); else if(tap.a)Menu.key('Enter'); else if(tap.x)Menu.key('Delete'); return; }
      if (tap.b || tap.menu) setPaused(false);
      else { window.AuroraCheats?.segura(buttons.x); Gamepad.navigate(pausePanel, padFrame); }
      return;
    }
    if (!running) {
      held.padBlock = false; held.padRoll = false;
      const arrival=$('portalArrival');
      Gamepad.navigate(arrival&&!arrival.hidden?arrival:$('summary').hidden?$('intro'):$('summary'),padFrame);
      return;
    }
    if (Menu.state.open) {
      held.padBlock = false; held.padRoll = false;
      if (tap.y && Menu.state.tab === 'bag') Menu.key('KeyF');
      else if (tap.b || tap.y || tap.view || tap.menu) Menu.key('Escape');
      else if (tap.lb || tap.rb) Menu.key(tap.lb ? 'KeyQ' : 'KeyE');
      else if (nav) Menu.key(Gamepad.arrows[nav]);
      else if (tap.a || tap.x) Menu.key(tap.a ? 'Enter' : 'KeyR');
      return;
    }
    if (tap.menu) return setPaused(true);
    // Batalha por turnos: A ou X escolhe (e acerta o tempo), B volta, RB ou LB reforça com lumes.
    if (Iso?.battle?.(world)) {
      held.padBlock = false; held.padRoll = false;
      if (tap.a || tap.x) pressed.add('confirm');
      if (tap.b) pressed.add('back');
      if (tap.rb || tap.lb) pressed.add('boost');
      if (nav) pressed.add(nav);
      return;
    }
    if (tap.view) return openMenu();
    // Analógico direito: uma direção para cada companheiro (vale ao empurrar, e só de novo depois de soltar).
    const mira = padFrame.mira || { x: 0, y: 0 }, forte = Math.hypot(mira.x, mira.y) > .6;
    if (forte && !padMira && world.equipe) pressed.add('pet:' + (Math.abs(mira.x) > Math.abs(mira.y) ? (mira.x > 0 ? 'wind' : 'water') : (mira.y > 0 ? 'earth' : 'fire')));
    padMira = forte || padMira && Math.hypot(mira.x, mira.y) > .3;
    held.padBlock = buttons.lb || (!world.floor.chapter && buttons.lt);
    held.padRoll = buttons.a;
    if (transition) return;
    if (tap.b) pressed.add(world.floor.chapter ? 'jump' : 'potion');
    if (tap.lt && world.floor.chapter) pressed.add('potion');
    // Em combate o A sempre rola; para interagir com inimigos vivos, use LS (o aviso mostra o botão certo).
    if(tap.a && !fighting(world) && interaction(world)){
      pressed.add('interact');
      held.padRoll=false;
    }
    for (const [button,action] of Object.entries(padActions)){
      if(tap[button] && !(button==='a' && pressed.has('interact')))pressed.add(action);
    }
  }

  function readInput() {
    let x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    let y = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    if (stick.id !== null) { x = stick.x; y = stick.y; }
    const pad = padFrame?.move || { x: 0, y: 0 };
    if (pad.x || pad.y) { x = pad.x; y = pad.y; }
    // O diário pausa o mundo; uma poção escolhida nele começa após fechar o livro.
    if (Menu.isOpen) {
      const input = { move: { x: 0, y: 0 }, attack: false, roll: false, potion: menuPotion, brew: menuBrew };
      menuPotion = menuBrew = false;
      pressed.clear();
      return input;
    }
    const input = {
      move: { x, y }, attack: pressed.has('attack'), roll: pressed.has('roll'), potion: pressed.has('potion') || menuPotion, brew: pressed.has('brew') || menuBrew, special: pressed.has('special'),
      skill: pressed.has('technique') ? 'technique' : null, swapSkill: pressed.has('swapSkill'),
      pet: [...pressed].find((k) => k.startsWith('pet:'))?.slice(4) || null,
      interact: pressed.has('interact'), jump: pressed.has('jump'),
      block: keys.has('block') || held.mouseBlock || held.touchBlock || held.padBlock,
      rollHeld: keys.has('roll') || held.touchRoll || held.padRoll,
    };
    if (Iso) {
      // Controle relativo à tela: o movimento é girado para o mundo; a vista do sprite segue a tela.
      const m = Math.min(1, Math.hypot(x, y));
      const w = m > 0 ? Iso.screenToWorld({ x, y }) : { x: 0, y: 0 };
      input.move = { x: w.x * m, y: w.y * m };
      input.faceMove = { x, y };
    }
    menuPotion = menuBrew = false;
    pressed.clear();
    return input;
  }

  // Entrada da batalha por turnos: navegar, escolher (o mesmo botão acerta o tempo), voltar e reforçar.
  function battleInput() {
    const nav = ['up', 'down', 'left', 'right'].find(k => pressed.has(k)) || null;
    const confirm = ['confirm', 'attack', 'interact', 'roll'].some(k => pressed.has(k));
    const input = { nav, confirm, press: confirm, back: pressed.has('back'), pet: ['fire', 'water', 'wind', 'earth'].find(e => pressed.has('pet:' + e)) || null, boost: ['boost', 'block', 'swapSkill'].some(k => pressed.has(k)) };
    pressed.clear(); menuPotion = menuBrew = false;
    return input;
  }

  // ---------- Diário ----------

  function openMenu(tab) {
    if (!running || world.hero.state === 'dead') return;
    resetInput();
    Menu.open(world, tab);
  }
  Menu.onUse = (id) => { if (id === 'tonic') menuPotion = true; else menuBrew = true; Menu.close(); };
  Menu.onRestart = () => start();

  // ---------- Avisos ----------

  function toast(message, icon, rarity) {
    toasts.push({ message, icon, rarity, t: 0 });
    if (toasts.length > 4) toasts.shift();
  }

  // Moedas coletadas em sequência viram um único aviso que vai somando.
  function coinToast(qty) {
    const last = toasts.find((t) => t.icon === 'coin' && t.t < 1.2);
    if (last) { last.qty += qty; last.message = `+${last.qty} moedas`; last.t = Math.min(last.t, 0.2); return; }
    toasts.push({ message: `+${qty} moedas`, icon: 'coin', qty, t: 0 });
    if (toasts.length > 4) toasts.shift();
  }

  function handleEvents(events) {
    for (const ev of events) {
      if (ev.type === 'bossChallenge') toast('O selo se abriu.');
      else if (ev.type === 'bossScroll') toast(world.floor.encounter?.scroll || 'Pergaminho do Selo');
      else if (ev.type === 'station') { resetInput(); Menu.open(world, 'station', { station: ev.id }); }
      else if (ev.type === 'gardenSecret') toast('Passagem secreta descoberta');
      else if (ev.type === 'gardenRescue') toast('A corrente devolveu Aurora à margem.');
      else if (ev.type === 'eggFound') toast('Um ovo adormecido');
      else if (ev.type === 'pickup') toast(ev.name, ev.id, ev.rarity);
      else if (ev.type === 'coin') coinToast(ev.qty);
      else if (ev.type === 'chestOpened') kickShake(0.12, 1.8);
      else if (ev.type === 'denied') { if (ev.battle) window.AuroraSound?.ui('deny'); else toast(ev.reason); }
      else if (ev.type === 'battleCursor') window.AuroraSound?.ui('hover');
      else if (ev.type === 'battleConfirm' || ev.type === 'battleBoost') window.AuroraSound?.ui('click');
      else if (ev.type === 'battleBack') window.AuroraSound?.ui('close');
      else if (ev.type === 'battleStart') { resetInput(); kickShake(0.18, 2.4); }
      else if (ev.type === 'skillSwap') toast('Técnica ativa: ' + TUNING.skills[ev.skill].name);
      else if (ev.type === 'roomCleared') {
        if (!['challenge','reward'].includes(world.progression?.phase)) {
          if (world.room.type === 'exit') toast('O altar despertou.');
        }
      }
      else if (ev.type === 'heroHurt') { kickShake(0.22, 3.8); post.hurt = 0.45; post.blur = Math.max(post.blur, 0.45); }
      else if (ev.type === 'enemyHit' && ev.ambient) { /* armadilha ou projétil devolvido: sem coice nem tremor */ }
      else if (ev.type === 'enemyHit') {
        // Coice de câmera na direção do golpe (mais forte no golpe pesado).
        const k = ev.heavy ? 4.5 : 2.2;
        post.punch.x = Math.max(-4.5,Math.min(4.5,post.punch.x+ev.dir.x*k));
        post.punch.y = Math.max(-4.5,Math.min(4.5,post.punch.y+ev.dir.y*k));
        if (ev.heavy) { kickShake(0.16, 2.8); post.flash = Math.max(post.flash, .28); post.blur = Math.max(post.blur,.12); }
        else kickShake(0.08, 1.2);
      }
      else if (ev.type === 'enemyDied') { if (!ev.ambient) kickShake(0.14, 2.2); }
      else if (ev.type === 'guardBreak') { kickShake(0.2, 3.2); post.flash = Math.max(post.flash, 0.3); post.blur = Math.max(post.blur, 0.3); }
      else if (ev.type === 'wallSlam') kickShake(0.14, 2.4);
      else if (ev.type === 'postureBreak') { kickShake(ev.boss ? .34 : .18, ev.boss ? 4.2 : 2.6); post.flash = Math.max(post.flash, reduced ? .15 : .34); }
      else if (ev.type === 'fuseBurst') { kickShake(.26, 3.6); post.flash = Math.max(post.flash, reduced ? .12 : .3); }
      else if (ev.type === 'ambush') kickShake(.4, 1.6);
      else if (ev.type === 'interrupt') { kickShake(0.16, 2.6); post.flash = Math.max(post.flash, 0.42); }
      else if (ev.type === 'heavy') kickShake(0.18, 2.8);
      else if (ev.type === 'strikeBurst') { if (ev.joint) { kickShake(0.5, 5); post.flash = Math.max(post.flash, reduced ? .2 : .55); post.chroma = Math.max(post.chroma, .7); post.blur = Math.max(post.blur, .35); } else kickShake(ev.big ? .22 : .12, ev.big ? 3 : 1.8); }
      else if (ev.type === 'rumble') kickShake(0.45, 2.2);
      else if (ev.type === 'skillRelease') kickShake(ev.skill === 'whirlwind' ? 0.14 : 0.08, ev.skill === 'whirlwind' ? 2.4 : 1.5);
      else if (ev.type === 'parry') { post.flash = Math.max(post.flash, 0.48); kickShake(0.15, 2.6); }
      else if (ev.type === 'perfectDodge') { post.flash = Math.max(post.flash, 0.32); post.chroma = Math.max(post.chroma, 0.45); kickShake(0.11, 1.9); }
      else if (ev.type === 'block') kickShake(0.07, 1.2);
      else if (ev.type === 'specialRelease') { post.flash = Iso?.isSaga ? (reduced?.28:.68) : 0.9; post.blur = 0.9; post.chroma = 1; post.title = 1; kickShake(0.36, 4.8); }
      else if (ev.type === 'potBroken') kickShake(0.06, 1.0);
      else if (ev.type === 'heroDied') {
        window.AuroraCampaign?.fall(world); // o que ela juntou fica com a sombra
        Menu.close(); kickShake(0.3, 4.4); post.flash = Math.max(post.flash, 0.5); post.blur = Math.max(post.blur, 0.5); post.hurt = 0.6;
        const deadWorld=world, F=TUNING.hero.fall; clearTimeout(deathTimer);
        deathTimer=setTimeout(() => { if(world===deadWorld && world.hero.state==='dead')finish(false); }, (F.summary + F.hitstop + 1.5) * 1000);
      }
      else if (ev.type === 'floorComplete') { Menu.close(); finish(true); }
    }
  }

  // ---------- Laço ----------

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if(window.AuroraChapterCine?.running||window.AuroraFilme?.running){resetInput();return;}
    if (!paused && !Menu.state.open && !voz?.blocking) time += dt;
    try {
      pollPad(now);
      if (running) update(dt);
      if(!voz?.blocking){render();updateButtons();}
      Menu.tick();
      voz?.tick(dt);
      if(vozNaHora())voz.start();
    } catch (err) {
      console.error(err);
    }
  }

  // A Iara fala uma vez só, assim que a Aurora pisa na primeira masmorra e a sala termina de se apresentar.
  function vozNaHora() {
    if (vozFeita || !voz || voz.blocking || !running || paused || document.hidden || transition || Menu.state.open || world?.hero.state !== 'move') return false;
    if (!world.campaignRun || world.floor.id !== 'archive') return false;
    if (world.time < .35 || world.roomBanner) return false;
    vozFeita = true;
    return !window.AuroraCampaign.read().voice;
  }

  // Queda ou subida entre salas que não são vizinhas: passa o filme, se houver, e só então troca de sala.
  function viaja(v) {
    const to = [...world.floor.rooms.values()].find(r => r.id === v.sala), from = world.room;
    const vai = () => { transition = { from, to, dir: null, porta: v.porta || null, onde: v.onde, chega: v.chega, t: filme ? .45 : 0 }; };
    const filme = !!window.AuroraFilme?.play(v.filme, { onDone: vai });
    if (!filme) vai();
  }

  function update(dt) {
    if (paused || document.hidden || voz?.blocking) return;
    if (Menu.state.open) { pressed.clear(); return; }
    shake = Math.max(0, shake - dt);
    if (shake <= 0) shakeMag = 0;
    post.blur = Math.max(0, post.blur - dt * 4);
    post.flash = Math.max(0, post.flash - dt * 14);
    post.hurt = Math.max(0, post.hurt - dt);
    post.chroma = Math.max(0, post.chroma - dt * 4);
    post.title = Math.max(0, post.title - dt * 0.9);
    const decay = Math.exp(-18 * dt);
    post.punch.x *= decay; post.punch.y *= decay;
    for (const t of toasts) t.t += dt;
    while (toasts.length && toasts[0].t > 2.8) toasts.shift();
    if (transition && Iso) {
      // Isométrico: escurece, troca de sala no meio e clareia.
      transition.t += dt / TUNING.roomTransition;
      if (!transition.entered) {
        if (transition.dir) {
          const [sx, sy] = D.STEP[transition.dir];
          world.hero.x += sx * 30 * dt; world.hero.y += sy * 30 * dt; world.hero.walk += 30 * dt; world.hero.moving = true;
        }
        if (transition.t >= 0.5) {
          C.enterRoom(world, transition.to, transition.dir || transition.porta);
          transition.chega?.(world);
          if (transition.onde) { Object.assign(world.hero, transition.onde, { state: 'move', t: 0, lift: 0 }); C.freeHero(world); }
          transition.entered = true;
        }
      }
      if (transition.t >= 1) transition = null;
      return;
    }
    if (transition) {
      transition.t += dt / TUNING.roomTransition;
      const h = world.hero;
      const [sx, sy] = D.STEP[transition.dir];
      h.x += sx * 30 * dt; h.y += sy * 30 * dt;
      h.walk += 30 * dt; h.moving = true;
      if (transition.t >= 1) {
        C.enterRoom(world, transition.to, transition.dir);
        transition = null;
      }
      return;
    }
    if (world.finished) return;
    if (window.AuroraCheats) foraDoPasso(() => window.AuroraCheats.tick(world, dt));
    if (Iso?.battle?.(world)) {
      const mando = battleInput();
      if (mando.pet && world.equipe) foraDoPasso(() => window.AuroraCompanion.troca(world, mando.pet));
      Iso.battleStep(world, mando, dt);
      handleEvents(world.events);
      window.AuroraSound?.events(world.events);
      window.AuroraSound?.frame(world, dt);
      if (running && world.hero.state === 'dead' && world.hero.t >= TUNING.hero.fall.summary) finish(false);
      return;
    }
    let input=readInput();
    if(Menu.state.open)return;
    if (input.pet && world.equipe) foraDoPasso(() => window.AuroraCompanion.troca(world, input.pet));
    if (input.interact && Iso?.collect?.(world)) {
      openMenu('techniques');
      return;
    }
    if(input.interact && window.AuroraRoomRecords?.available(world)){
      const result=AuroraRoomRecords.read(world);
      if(result.entry){openMenu('records');return;}
    }
    if(input.interact && !Iso?.interact?.(world) && window.AuroraRoomRecords){
      const reason=AuroraRoomRecords.read(world).reason;
      if(reason)toast(reason);
    }
    const exit = C.step(world, input, dt);
    Iso?.afterStep?.(world, dt);
    handleEvents(world.events);
    window.AuroraSound?.events(world.events);
    window.AuroraSound?.frame(world, dt);
    if (running && world.hero.state === 'dead' && world.hero.t >= TUNING.hero.fall.summary) { finish(false); return; }
    if (world.viagem) { viaja(world.viagem); world.viagem = null; return; }
    if (exit) {
      const next = D.neighbor(world.floor, world.room, exit);
      if (next) transition = { from: world.room, to: next, dir: exit, t: 0 };
    }
  }

  let lastCombo = -1, lastTonics = -1;
  // Escritas no DOM só quando o valor muda: evita invalidar estilo a cada quadro (165 Hz no PC).
  const setHidden=(el,v)=>{if(el.hidden!==v)el.hidden=v;};
  const setStyle=(el,k,v)=>{if(el.style[k]!==v)el.style[k]=v;};
  function updateButtons() {
    const prompt=world?.battle?null:interaction(world);
    setHidden(readButton,!prompt);
    if(prompt){
      const [key,label]=readButton.children;
      const hint=touch?'':Gamepad.active?Gamepad.label(fighting(world)?'ls':'a'):'F';
      setHidden(key,!hint);
      if(key.textContent!==hint)key.textContent=hint;
      if(label.textContent!==prompt.text)label.textContent=prompt.text;
      const p=Iso?.screenPoint?.(prompt.at.x,prompt.at.y);
      readButton.classList.toggle('world-prompt',!!p);
      if(p){
        setStyle(readButton,'left',(Math.round(Math.max(.13,Math.min(.87,p.x/view.w))*1e4)/100)+'%');
        setStyle(readButton,'top',(Math.round(Math.max(.09,Math.min(.82,(p.y+14)/view.h))*1e4)/100)+'%');
      }
    }
    setHidden(jumpButton,!world?.floor.chapter);
    setHidden(pauseButton,!running);
    if (!world || !touch) return;
    const h = world.hero;
    const combo = h.state === 'attack' ? h.combo : -1;
    {
      const id=C.selectedSkill(h),known=C.knownSkills(h).length;
      setHidden(techniqueButton,!id);setHidden(swapButton,known<2);
      if(id){
        const sk=TUNING.skills[id],card=TUNING.technique.card,cost=Math.round(sk.cost/card),have=Math.min(cost,Math.floor(h.energy/card+1e-6));
        techniqueButton.classList.toggle('frost',id==='frost');
        if(techniqueButton.dataset.skill!==id){techniqueButton.dataset.skill=id;techniqueButton.querySelector('path').setAttribute('d',SKILL_PATHS[id]);techniqueButton.querySelector('small').textContent=id==='frost'?'Sopro':'Giro';}
        const short=!C.canAfford(h,id);
        techniqueButton.classList.toggle('cooling',short);
        techniqueButton.style.setProperty('--cool',short?(1-h.energy/sk.cost)*100+'%':'0%');
        const pips=Array.from({length:cost},(_,i)=>'<i class="'+(i<have?'on':'')+'"></i>').join('');
        const costEl=techniqueButton.querySelector('.cost');if(costEl.innerHTML!==pips)costEl.innerHTML=pips;
        techniqueButton.setAttribute('aria-label',sk.name+' — custa '+cost+(cost>1?' cartas':' carta')+' de energia'+(short?', energia insuficiente':''));
      }
    }
    if (combo !== lastCombo) {
      document.querySelectorAll('#btnAttack .pips i').forEach((p, i) => p.classList.toggle('on', i <= combo));
      lastCombo = combo;
    }
    const ready = h.energy >= TUNING.special.max;
    $('btnSpecial').classList.toggle('ready', ready);
    $('btnSpecial').style.setProperty('--fill', (h.energy / TUNING.special.max) * 100 + '%');
    const tonics = Bag.count(world.bag, 'tonic');
    if (tonics !== lastTonics) {
      $('potionBadge').textContent = tonics;
      $('btnPotion').classList.toggle('empty', tonics === 0);
      lastTonics = tonics;
    }
  }

  function render() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#07060c';
    g.fillRect(0, 0, view.w, view.h);
    if (!world) {
      if(preview){
        g.save();
        try {
          g.translate(Math.round(view.w*(Iso.isTrial ? .155 : .22)),0);
          Iso.drawRoom(g,preview,view,time);
        } finally {
          g.restore();
        }
      }
      return;
    }
    const ox = Math.round((view.w - D.W) / 2), oy = Math.round((view.h - D.H) / 2);
    let sx = 0, sy = 0;
    if (shake > 0 && !reduced) {
      const k = (shake / shakeMax);
      const amp = shakeMag * k * k;
      if (!(time - shakeOffset.at < 1 / 60) || time < shakeOffset.at) {
        shakeOffset.x = Math.random() * 2 - 1; shakeOffset.y = Math.random() * 2 - 1; shakeOffset.at = time;
      }
      sx = Math.round(shakeOffset.x * amp);
      sy = Math.round(shakeOffset.y * amp);
    }
    if (Iso) {
      const camera=isoCamera();Iso.lastCamera=camera;
      const lens=window.AuroraLens,close=!!world.battle&&camera.zoom!==1&&lens?.ready&&!lens.off;let lensCamera=null;
      Iso.closeUp=close;
      g.save();
      try {
        const px = reduced ? 0 : Math.round(post.punch.x * 0.55);
        const py = reduced ? 0 : Math.round(post.punch.y * 0.45);
        // Na batalha a câmera se aproxima pela lente (contornos redesenhados); sem ela, amplia a própria tela.
        if(close){lensCamera={x:camera.x+sx+px,y:camera.y+sy+py,zoom:camera.zoom,angle:camera.angle||0};}
        else if (sx || sy || px || py) g.translate(sx + px, sy + py);
        if(camera.zoom!==1&&!close){
          g.translate(camera.x,camera.y);
          if(camera.angle)g.rotate(camera.angle);
          g.scale(camera.zoom,camera.zoom);
          g.translate(-camera.x,-camera.y);
        }
        Iso.drawRoom(g,world,view,time);
      } finally {
        g.restore();
      }
      if(lens){
        const lit=lens.apply(canvas,{look:lens.lookOf(world),time:reduced?0:time,camera:lensCamera,near:close,origin:Iso.lastOrigin,veil:world.battle?world.battle.zoom:0});
        if(lit)g.drawImage(lit,0,0);
        if(close&&Iso.battleText){
          const c=lensCamera;g.save();g.translate(c.x,c.y);if(c.angle)g.rotate(c.angle);g.scale(c.zoom,c.zoom);g.translate(-camera.x,-camera.y);
          Iso.battleText(g);g.restore();
        }
      }
      if(camera.tint>0){
        drawVignette('tint',camera.x,camera.y,camera.tint);
      }
      if(world.hero.state==='dead'&&Iso.screenPoint){const q=Iso.screenPoint(world.hero.x,world.hero.y,14);fallOverlay(q.x,q.y);}
      if(Iso.isSaga)window.AuroraDawnArt.screen(g,view,camera,reduced);
      window.AuroraTurnBattleArt?.screen(g,view,world,reduced);
      if (transition) {
        g.fillStyle = `rgba(7,6,12,${transition.t < 0.5 ? transition.t * 2 : (1 - transition.t) * 2})`;
        g.fillRect(0, 0, view.w, view.h);
      }
    } else if (transition) {
      const e = 1 - Math.pow(1 - Math.min(1, transition.t), 3);
      const [dx, dy] = D.STEP[transition.dir];
      const fx = -dx * D.W * e, fy = -dy * D.H * e;
      R.drawRoom(g, world, transition.from, ox + fx, oy + fy, time, true);
      R.drawRoom(g, world, transition.to, ox + fx + dx * D.W, oy + fy + dy * D.H, time, false);
    } else {
      const px = reduced ? 0 : Math.round(post.punch.x), py = reduced ? 0 : Math.round(post.punch.y);
      const cam = cinematic();
      const hx = ox + world.hero.x, hy = oy + world.hero.y - 14;
      if (cam.zoom !== 1) g.setTransform(cam.zoom, 0, 0, cam.zoom, hx * (1 - cam.zoom), hy * (1 - cam.zoom));
      if (cam.desat > 0) g.filter = `saturate(${1 - 0.8 * cam.desat}) brightness(${1 - 0.12 * cam.desat})`;
      R.drawRoom(g, world, world.room, ox + sx + px, oy + sy + py, time, true);
      g.filter = 'none';
      g.setTransform(1, 0, 0, 1, 0, 0);
      cinematicOverlay(cam, hx, hy);
      if (world.hero.state === 'dead') fallOverlay(hx, hy);
    }
    postFx();
    hg.setTransform(1, 0, 0, 1, 0, 0); hg.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    hg.setTransform(hudView.dpr, 0, 0, hudView.dpr, 0, 0);
    // Na batalha a ficha da Aurora e o nome do mini-chefe vêm do painel da luta (turn-battle-ui.js).
    if (!world.battle && world.room.velaAt === undefined) {
      R.drawHud(hg, world, hudView, { touch });
      if(Iso&&window.AuroraIsoScenery)window.AuroraHud?.places?.(hg,window.AuroraIsoScenery.labels,hudView);
      Iso?.drawHud?.(hg, world, hudView);
    } else window.AuroraLabArt?.hud(hg, world, hudView);
    window.AuroraTurnBattleUI?.update(world, { camera: Iso?.lastCamera, view, pad: Gamepad.active });
    window.AuroraHud?.notifications?.(hg,toasts,hudView,{touch});
  }

  function isoCamera() {
    const h=world.hero, beat=world.finishBeat, half={x:view.w/2,y:view.h/2};
    // Batalha por turnos: a câmera se aproxima da arena (com movimento reduzido, sem a transição).
    const battle=world.battle&&!transition&&window.AuroraTurnBattleArt?world.battle:null;
    const near=battle?1+(window.AuroraTurnBattleArt.zoomFor(view)-1)*(reduced?(battle.zoom>0?1:0):battle.zoom*battle.zoom*(3-2*battle.zoom)):1;
    if(battle&&(reduced||h.state!=='special'))return {...window.AuroraTurnBattleArt.director(world,view,near,reduced),tint:0};
    if(reduced||transition||(!beat && !world.dashBeat && !world.skillBeat && h.state!=='special')||!Iso.screenPoint)return {...half,zoom:1,tint:0};
    const prev=Iso.lastOrigin;
    if (Iso.isSaga && h.state==='special') {
      const S=TUNING.special;
      const charge=Math.max(0,Math.min(1,h.t/S.charge)), release=h.released?Math.min(1,(h.t-S.charge)/S.recover+.01):0;
      const build=1-(1-charge)**2,echo=release?1-release:0;
      const strength=h.released?echo**1.1:build;
      const q=prev?Iso.screenPoint(h.x,h.y,19+(h.platform?.z||0)):half;
      const align=.64*strength;
      return {x:q.x*align+half.x*(1-align),y:q.y*align+half.y*(1-align),
        angle:h.released?-.024*echo*Math.sin(release*Math.PI*2):.018*build,
        zoom:Math.max(near,h.released?1+echo**2*.13+echo*Math.cos(release*13)*-.065:1+.24*build),
        tint:.48*strength,alvorada:{bars:strength,release,charge}};
    }
    if (world.dashBeat && !beat && h.state !== 'special') {
      const amount=C.dashEnvelope(world);
      const point=prev?Iso.screenPoint(h.x,h.y,12):half;
      return {x:point.x*.55+half.x*.45,y:point.y*.55+half.y*.45,
        zoom:1+TUNING.dash.zoom*amount,tint:amount*.055};
    }
    if(world.skillBeat && !beat && h.state!=='special') {
      const amount=C.skillEnvelope(world), s=TUNING.skills[world.skillBeat.skill];
      const point=prev?Iso.screenPoint(h.x,h.y,12):half, align=.22*amount;
      return {x:half.x+(point.x-half.x)*align,y:half.y+(point.y-half.y)*align,
        zoom:1+s.zoom*amount,tint:amount*.035};
    }
    const target=beat||h;
    const point=prev?Iso.screenPoint(target.x,target.y,12):half;
    const p=beat?beat.t/TUNING.finishing.duration:
      Math.min(1,h.t/(TUNING.special.charge+TUNING.special.recover));
    const amount=Math.sin(Math.PI*Math.max(0,Math.min(1,p)))**.75;
    return {x:point.x*.62+half.x*.38,y:point.y*.62+half.y*.38,zoom:1+amount*.12,tint:amount*.25};
  }

  // Estado da câmera durante o golpe especial: zoom de aproximação, esmaecimento e faixas de cinema.
  function cinematic() {
    const h = world.hero, S = TUNING.special;
    const cam = { zoom: 1, desat: 0, bars: 0, spot: 0, lines: 0 };
    if (h.state !== 'special') return cam;
    const ease = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
    if (h.t < S.charge) {
      const k = h.t / S.charge;
      cam.zoom = 1 + 0.45 * ease(k);
      cam.desat = ease(k * 1.5);
      cam.bars = ease(k * 2.5);
      cam.spot = 0.75 * ease(k * 1.4);
      cam.lines = ease(k * 2);
    } else {
      const r = h.t - S.charge;
      cam.zoom = r < 0.09 ? 1.45 - (0.53 * r) / 0.09 : 0.92 + 0.08 * ease((r - 0.09) / (S.recover - 0.09));
      cam.bars = 1 - ease(r / S.recover);
      cam.spot = Math.max(0, 0.4 - r * 2);
    }
    if (reduced) { cam.zoom = 1 + (cam.zoom - 1) * 0.3; cam.lines = 0; }
    return cam;
  }

  /* Vinhetas em faixas pontilhadas (0.41.4): máscara 2x a tela, feita uma vez e só deslocada;
   * a intensidade vem do globalAlpha. stops vão de r0 (0) a r1 (1); além de r1 fica o último alfa. */
  const VIG = new Map(), VBAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const VIG_DEFS = {
    tint: () => [[11,28,34], view.h * .19, view.h * .75, [[0,0],[1,1]]],
    spot: () => [[4,2,10], 18, view.w * .55, [[0,0],[.35,.55],[1,1]]],
    hurt: () => [[150,10,20], view.h * .28, view.w * .55, [[0,0],[1,1]]],
  };
  function vignette(id) {
    const W = view.w, H = view.h, key = id + '|' + W + '|' + H;
    let c = VIG.get(key);
    if (!c) {
      const [rgb, r0, r1, stops] = VIG_DEFS[id]();
      c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
      const cx2 = c.getContext('2d'), im = cx2.createImageData(W * 2, H * 2), px = im.data, levels = 6;
      for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) {
        const t = Math.max(0, Math.min(1, (Math.hypot(x - W, y - H) - r0) / (r1 - r0)));
        let a = stops[stops.length - 1][1];
        for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [t0, a0] = stops[i - 1], [t1, a1] = stops[i]; a = a0 + (a1 - a0) * (t - t0) / ((t1 - t0) || 1); break; }
        const q = a * levels, b = Math.floor(q), f = Math.min(1, Math.max(0, (q - b - .5) * 2.6 + .5));
        const lv = Math.min(levels, b + (f > (VBAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0));
        if (!lv) continue; const k = (y * W * 2 + x) * 4;
        px[k] = rgb[0]; px[k + 1] = rgb[1]; px[k + 2] = rgb[2]; px[k + 3] = Math.round(lv / levels * 255);
      }
      cx2.putImageData(im, 0, 0); VIG.set(key, c);
    }
    return c;
  }
  // Prepara as máscaras fora do combate para o primeiro dano ou dash não engasgar.
  const warmVignettes = () => { for (const id of Object.keys(VIG_DEFS)) (window.requestIdleCallback || setTimeout)(() => vignette(id)); };
  setTimeout(warmVignettes, 1200);
  function drawVignette(id, cx, cy, alpha) {
    const W = view.w, H = view.h, c = vignette(id);
    g.save(); g.globalAlpha = Math.min(1, alpha); g.drawImage(c, Math.round(cx) - W, Math.round(cy) - H); g.restore();
  }

  function fallOverlay(x, y) {
    const t = world.hero.t, k = Math.max(0, Math.min(1, (t - .12) / 1.25));
    drawVignette('spot', x, y, .88 * k * k * (3 - 2 * k));
  }

  function cinematicOverlay(cam, hx, hy) {
    // Foco de luz: o resto da tela escurece em volta do herói.
    if (cam.spot > 0.01) {
      drawVignette('spot', hx, hy, cam.spot);
    }
    // Linhas de velocidade convergindo para o herói.
    if (cam.lines > 0.01) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const a = i * 0.2417 + Math.floor(time * 24) * 0.37;
        const r0 = view.w * (0.32 + ((i * 53) % 20) / 100), r1 = r0 + 30 + ((i * 31) % 50);
        g.strokeStyle = `rgba(255,236,200,${0.25 * cam.lines})`;
        g.lineWidth = 1;
        g.beginPath(); g.moveTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0 * 0.7); g.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1 * 0.7); g.stroke();
      }
      g.restore();
    }
    // Faixas de cinema.
    if (cam.bars > 0.01) {
      const bh = Math.round(view.h * 0.09 * cam.bars);
      g.fillStyle = '#000'; g.fillRect(0, 0, view.w, bh); g.fillRect(0, view.h - bh, view.w, bh);
    }
  }

  function postFx() {
    // Desfoque radial (zoom) a partir do centro da tela.
    if (post.blur > 0.02 && !reduced && !Iso?.crispEffects) {
      if (postCanvas.width !== view.w || postCanvas.height !== view.h) { postCanvas.width = view.w; postCanvas.height = view.h; }
      pg.clearRect(0, 0, view.w, view.h);
      pg.drawImage(canvas, 0, 0);
      for (let i = 1; i <= 3; i++) {
        const s = i * 3.5 * post.blur;
        g.globalAlpha = 0.2 * post.blur;
        g.drawImage(postCanvas, -s, -s * (view.h / view.w), view.w + 2 * s, view.h + 2 * s * (view.h / view.w));
      }
      g.globalAlpha = 1;
    }
    // Separação de cores (aberração cromática) no instante da liberação.
    if (post.chroma > 0.02 && !reduced && !Iso?.crispEffects) {
      if (postCanvas.width !== view.w || postCanvas.height !== view.h) { postCanvas.width = view.w; postCanvas.height = view.h; }
      const o = Math.round(3 * post.chroma);
      for (const [color, dx] of [['#ff3030', -o], ['#30c8ff', o]]) {
        pg.globalCompositeOperation = 'source-over';
        pg.clearRect(0, 0, view.w, view.h);
        pg.drawImage(canvas, 0, 0);
        pg.globalCompositeOperation = 'multiply';
        pg.fillStyle = color; pg.fillRect(0, 0, view.w, view.h);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.22 * post.chroma;
        g.drawImage(postCanvas, dx, 0);
        g.restore();
      }
      pg.globalCompositeOperation = 'source-over';
    }
    // Clarão do impacto pesado.
    if (post.flash > 0) { g.fillStyle = `rgba(255,244,220,${0.28 * post.flash})`; g.fillRect(0, 0, view.w, view.h); }
    // Título do golpe especial.
    if (post.title > 0.01) {
      const k = 1 - post.title;
      const a = k < 0.15 ? k / 0.15 : post.title < 0.3 ? post.title / 0.3 : 1;
      g.globalAlpha = a;
      R.text(g, 'ALVORADA', view.w / 2 + (1 - Math.min(1, k * 6)) * 30, view.h * 0.3, '#ffe9b8', 16);
      g.globalAlpha = a * 0.8;
      g.fillStyle = '#ffd28a';
      const w = 90 * Math.min(1, k * 5);
      g.fillRect(Math.round(view.w / 2 - w), Math.round(view.h * 0.3 + 11), Math.round(w * 2), 1);
      g.globalAlpha = 1;
    }
    // Borda vermelha: ao levar dano e pulsando com a vida baixa.
    const h = world.hero;
    const low = h.hp > 0 && h.hp / h.maxHp < 0.3 ? 0.34 + 0.16 * Math.sin(time * 6) : 0;
    const a = Math.max(post.hurt * 0.9, low);
    if (a > 0.01) {
      drawVignette('hurt', view.w / 2, view.h / 2, a);
    }
  }

  // ---------- Telas ----------

  function start() { comeca(null); }
  // Do acampamento: a mesma expedição, como estava quando ela saiu de lá (refugio.js).
  function acorda() { const w = window.AuroraRefugio?.volta(world); if (w) comeca(w); else start(); }
  function comeca(guardado) {
    clearTimeout(deathTimer); deathTimer=null; resetInput(); Menu.close(); menuPotion=menuBrew=false;
    paused=false; pausePanel.hidden=true; document.body.classList.remove('game-paused');
    toasts.length=0; shake=0; shakeMag=0; Object.assign(post,{blur:0,flash:0,hurt:0,chroma:0,title:0,punch:{x:0,y:0}});
    preview = null;vozFeita=!!guardado;
    world = guardado || C.createWorld(Math.floor(Math.random() * 1e6));
    if (guardado) { Iso.cache.clear(); post.blur = .9; post.flash = .35; }
    else if (Iso) { world.dirToWorld = Iso.screenToWorld; Iso.cache.clear(); if(Iso.prepareWorld)Iso.prepareWorld(world); }
    window.auroraDungeon.world = world;
    R.roomCache.clear();
    if (window.AuroraCripta) window.AuroraCripta.cache.clear();
    transition = null;
    lastTonics = -1;
    $('intro').hidden=true;
    if($('portalArrival'))$('portalArrival').hidden=true;
    $('summary').hidden = true;
    running = true;
    window.AuroraSound?.start(world);
    if(!(Iso&&Iso.isAdventure))toast(Iso&&Iso.title?Iso.title:'Entrada do Bastião Submerso'); // a expedição usa o cartão da sala
  }

  function finish(won) {
    if (!running) return;
    running = false;
    const items = world.bag.slots.filter((s) => s && s.id !== 'tonic');
    const trial = Iso && Iso.isTrial;
    $('summaryTitle').textContent = won ? (trial ? 'Capítulo concluído' : 'Andar concluído') : 'Aurora caiu';
    const refugio = !won && !!window.AuroraRefugio?.tem(world), volta = $('campAgain');
    if (volta) { volta.hidden = !refugio; volta.classList.toggle('primary', refugio); $('again').classList.toggle('primary', !refugio); }
    $('summaryText').textContent = won ? '' : refugio ? 'A fogueira do acampamento ainda está acesa.' : 'A mochila ficou para trás.';
    $('summaryText').hidden = won;
    window.AuroraSound?.setMood(null);
    const list = $('summaryItems');
    list.replaceChildren();
    const shown = won ? items : [];
    for (const s of shown) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="mini">${Icons.item(s.id)}</span>${Bag.items[s.id].name} ×${s.qty}`;
      list.append(li);
    }
    $('summaryKills').textContent = `Inimigos ${Object.values(world.kills).reduce((a, n) => a + n, 0)}`;
    if (won && world.coinsRun) { const li = document.createElement('li'); li.innerHTML = `<span class="mini">🪙</span>${world.coinsRun} moedas`; list.prepend(li); }
    list.hidden = !list.children.length;
    const visited = [...world.floor.rooms.values()].filter((r) => r.visited).length;
    $('summaryRooms').textContent = `Salas ${visited}/${world.floor.rooms.size}`;
    $('summary').hidden = false;
    (refugio && volta ? volta : $('again')).focus();
  }

  $('play').addEventListener('click', start);
  $('again').addEventListener('click', start);
  $('campAgain')?.addEventListener('click', acorda);
  $('fullscreen').addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {});
    } catch { /* navegador sem suporte */ }
    setTimeout(resize, 200);
  });
  // No celular, o primeiro toque em "Entrar" também tenta tela cheia + paisagem travada.
  $('play').addEventListener('click', () => { if (touch) $('fullscreen').click(); });

  // Ponto de inspeção para testes automatizados.
  window.auroraDungeon = { world: null, start, openMenu, menu: Menu, get running() { return running; }, get paused() { return paused; }, setPaused, view, setReduced(v) { reduced = v; if(Iso)Iso.reduced=v; } };

  if(Iso?.returnToHub){
    location.replace('../#patio');
    return;
  }
  document.fonts && document.fonts.load('8px Pixelify').catch(() => {});
  Promise.all([R.load('../santuario/assets/'), window.AuroraCripta ? window.AuroraCripta.load(new URL('../masmorra/assets/cripta/', location.href).href) : null,
    window.AuroraAtmosphere ? window.AuroraAtmosphere.load(new URL('../masmorra/assets/aurora/crypt-atlas.png?v=0.9.0', location.href).href) : null,
    window.AuroraSurfaces ? window.AuroraSurfaces.load(new URL('../masmorra/assets/aurora/crypt-surfaces-pixel.png?v=0.10.0', location.href).href) : null,
    Iso&&Iso.load?Iso.load():null])
    .then(() => {
      if (Iso?.autoStart) start();
      else if (window.AuroraLumen && Iso?.prepareWorld) {
        preview=C.createWorld(261);preview.preview=true;Iso.prepareWorld(preview);
      }
      $('play').disabled = false;
      $('play').textContent = Iso&&Iso.playLabel?Iso.playLabel:'Entrar na masmorra';
      requestAnimationFrame((t) => { last = t; frame(t); });
    })
    .catch((err) => {
      if(Iso?.portalArrival){
        $('portalStatus').textContent='Não foi possível abrir a expedição.';
        $('portalRetry').hidden=false;
        $('portalBack').hidden=false;
      }else $('play').textContent=err.message;
    });
})();

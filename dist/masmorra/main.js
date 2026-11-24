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
  let world = null;
  let running = false;
  let last = 0;
  let time = 0;
  let transition = null;
  let shake = 0;
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(Iso)Iso.reduced=reduced;
  let menuPotion = false;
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
    KeyJ: 'attack', KeyK: 'special', KeyQ: 'special', Space: 'roll', ShiftLeft: 'roll', KeyE: 'potion', KeyL: 'block',
  };
  addEventListener('keydown', (e) => {
    if (running && Menu.isOpen) {
      if (Menu.key(e.code)) e.preventDefault();
      keys.clear();
      return;
    }
    if (running && ['KeyI', 'KeyB', 'Tab'].includes(e.code)) {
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
  addEventListener('blur', () => { keys.clear(); stick.x = stick.y = 0; });
  // Botões que valem enquanto seguros (defender e correr), vindos de mouse, toque e controle.
  const held = { mouseBlock: false, touchBlock: false, touchRoll: false, padBlock: false, padRoll: false };
  canvas.addEventListener('mousedown', (e) => {
    if (!running || Menu.isOpen) return;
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
  joy.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; joy.setPointerCapture(e.pointerId); joy.classList.add('active'); joyMove(e); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) joyMove(e); });
  const joyEnd = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; joy.classList.remove('active'); };
  joy.addEventListener('pointerup', joyEnd);
  joy.addEventListener('pointercancel', joyEnd);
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

  // Controle: A rola, X ataca, B usa tônico, Select/Y abre o diário.
  const padPrev = {};
  function readPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && [...pads].find(Boolean);
    if (!pad) return { x: 0, y: 0 };
    held.padBlock = !!(pad.buttons[4] && pad.buttons[4].pressed) || !!(pad.buttons[6] && pad.buttons[6].pressed);
    held.padRoll = !!(pad.buttons[0] && pad.buttons[0].pressed);
    for (const [i, action] of [[0, 'roll'], [2, 'attack'], [1, 'potion'], [3, 'menu'], [8, 'menu'], [5, 'special'], [7, 'special']]) {
      const down = pad.buttons[i] && pad.buttons[i].pressed;
      if (down && !padPrev[i]) {
        if (action === 'menu') (Menu.isOpen ? Menu.close() : openMenu());
        else pressed.add(action);
      }
      padPrev[i] = down;
    }
    const x = Math.abs(pad.axes[0]) > 0.18 ? pad.axes[0] : 0, y = Math.abs(pad.axes[1]) > 0.18 ? pad.axes[1] : 0;
    return { x, y };
  }

  function readInput() {
    let x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    let y = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    if (stick.id !== null) { x = stick.x; y = stick.y; }
    const pad = readPad();
    if (pad.x || pad.y) { x = pad.x; y = pad.y; }
    // Com o diário aberto o mundo segue, mas o herói fica parado (só bebe tônico pelo diário).
    if (Menu.isOpen) {
      const input = { move: { x: 0, y: 0 }, attack: false, roll: false, potion: menuPotion };
      menuPotion = false;
      pressed.clear();
      return input;
    }
    const input = {
      move: { x, y }, attack: pressed.has('attack'), roll: pressed.has('roll'), potion: pressed.has('potion'), special: pressed.has('special'),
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
    pressed.clear();
    return input;
  }

  // ---------- Diário ----------

  function openMenu(tab) {
    if (!running || world.hero.state === 'dead') return;
    keys.clear();
    Menu.open(world, tab);
  }
  Menu.onUse = (id) => { if (id === 'tonic') menuPotion = true; };
  Menu.onRestart = () => start();
  Menu.onOption = (o) => { reduced = o.reduced; };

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
      if (ev.type === 'pickup') toast(ev.name, ev.id, ev.rarity);
      else if (ev.type === 'coin') coinToast(ev.qty);
      else if (ev.type === 'chestAppeared') toast('Um baú surgiu!  Golpeie para abrir');
      else if (ev.type === 'chestOpened') shake = Math.max(shake, 0.1);
      else if (ev.type === 'denied') toast(ev.reason);
      else if (ev.type === 'roomCleared') toast(world.room.type === 'exit' ? 'O altar despertou. Atravesse a luz.' : 'Sala liberada');
      else if (ev.type === 'heroHurt') { shake = Math.max(shake, 0.18); post.hurt = 0.45; post.blur = Math.max(post.blur, 0.45); }
      else if (ev.type === 'enemyHit') {
        // Coice de câmera na direção do golpe (mais forte no golpe pesado).
        const k = ev.heavy ? 4 : 2;
        post.punch.x += ev.dir.x * k; post.punch.y += ev.dir.y * k;
        if (ev.heavy) { post.flash = 1; post.blur = 1; }
      }
      else if (ev.type === 'heavy') shake = Math.max(shake, 0.16);
      else if (ev.type === 'parry') { post.flash = Math.max(post.flash, 0.35); shake = Math.max(shake, 0.12); }
      else if (ev.type === 'block') shake = Math.max(shake, 0.06);
      else if (ev.type === 'specialReady') toast('Alvorada pronta!  ' + (touch ? 'Toque na estrela' : 'Aperte K'));
      else if (ev.type === 'specialRelease') { post.flash = 0.9; post.blur = 0.9; post.chroma = 1; post.title = 1; shake = Math.max(shake, 0.3); }
      else if (ev.type === 'potBroken') shake = Math.max(shake, 0.05);
      else if (ev.type === 'heroDied') { Menu.close(); setTimeout(() => finish(false), 1100); }
      else if (ev.type === 'floorComplete') { Menu.close(); finish(true); }
    }
  }

  // ---------- Laço ----------

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    time += dt;
    try {
      if (running) update(dt);
      render();
      updateButtons();
      Menu.tick();
    } catch (err) {
      console.error(err);
    }
  }

  function update(dt) {
    shake = Math.max(0, shake - dt);
    post.blur = Math.max(0, post.blur - dt * 4);
    post.flash = Math.max(0, post.flash - dt * 14);
    post.hurt = Math.max(0, post.hurt - dt);
    post.chroma = Math.max(0, post.chroma - dt * 4);
    post.title = Math.max(0, post.title - dt * 0.9);
    const decay = Math.exp(-18 * dt);
    post.punch.x *= decay; post.punch.y *= decay;
    for (const t of toasts) t.t += dt;
    while (toasts.length && toasts[0].t > 2.4) toasts.shift();
    if (transition && Iso) {
      // Isométrico: escurece, troca de sala no meio e clareia.
      transition.t += dt / TUNING.roomTransition;
      if (!transition.entered) {
        const [sx, sy] = D.STEP[transition.dir];
        world.hero.x += sx * 30 * dt; world.hero.y += sy * 30 * dt; world.hero.walk += 30 * dt; world.hero.moving = true;
        if (transition.t >= 0.5) { C.enterRoom(world, transition.to, transition.dir); transition.entered = true; }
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
    const exit = C.step(world, readInput(), dt);
    handleEvents(world.events);
    if (exit) {
      const next = D.neighbor(world.floor, world.room, exit);
      if (next) transition = { from: world.room, to: next, dir: exit, t: 0 };
    }
  }

  let lastCombo = -1, lastTonics = -1;
  function updateButtons() {
    if (!world || !touch) return;
    const h = world.hero;
    const combo = h.state === 'attack' ? h.combo : -1;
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
    if (!world) return;
    const ox = Math.round((view.w - D.W) / 2), oy = Math.round((view.h - D.H) / 2);
    let sx = 0, sy = 0;
    if (shake > 0 && !reduced) { sx = Math.round((Math.random() - 0.5) * 3); sy = Math.round((Math.random() - 0.5) * 3); }
    if (Iso) {
      Iso.drawRoom(g, world, view, time);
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
    }
    postFx();
    hg.setTransform(1, 0, 0, 1, 0, 0); hg.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    hg.setTransform(hudView.dpr, 0, 0, hudView.dpr, 0, 0);
    R.drawHud(hg, world, hudView, { touch });
    // Avisos: no celular, no alto e ao centro (longe dos botões); no PC, à direita embaixo.
    let ty = touch ? (Iso ? 42 : 16) : view.h - 64;
    const stepY = touch ? 19 : -19;
    for (const t of toasts.slice().reverse()) {
      const a = t.t < 0.15 ? t.t / 0.15 : t.t > 2.1 ? Math.max(0, (2.4 - t.t) / 0.3) : 1;
      g.globalAlpha = a;
      const w = 12 + t.message.length * 5 + (t.icon ? 14 : 0);
      const x = touch ? Math.round((view.w - w) / 2) : view.w - w - 10 + Math.round((1 - Math.min(1, t.t / 0.15)) * 20);
      g.fillStyle = 'rgba(10,7,16,.85)'; g.fillRect(x, ty - 8, w, 16);
      g.fillStyle = '#d9a24e'; g.fillRect(x, ty - 8, 2, 16);
      if (t.icon) R.drawLootIcon(g, t.icon, x + 10, ty + 3);
      const rc = { Incomum: '#7ff0a8', Raro: '#7fc8ff' }[t.rarity] || (t.icon === 'coin' ? '#ffe08a' : '#f1e6cc');
      R.text(g, t.message, x + (t.icon ? 20 : 8), ty, rc, 8, 'left');
      ty += stepY;
    }
    g.globalAlpha = 1;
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

  function cinematicOverlay(cam, hx, hy) {
    // Foco de luz: o resto da tela escurece em volta do herói.
    if (cam.spot > 0.01) {
      const v = g.createRadialGradient(hx, hy, 18, hx, hy, view.w * 0.55);
      v.addColorStop(0, 'rgba(4,2,10,0)'); v.addColorStop(0.35, `rgba(4,2,10,${cam.spot * 0.55})`); v.addColorStop(1, `rgba(4,2,10,${cam.spot})`);
      g.fillStyle = v; g.fillRect(0, 0, view.w, view.h);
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
    if (post.blur > 0.02 && !reduced) {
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
    if (post.chroma > 0.02 && !reduced) {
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
      const v = g.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.28, view.w / 2, view.h / 2, view.w * 0.55);
      v.addColorStop(0, 'rgba(150,10,20,0)'); v.addColorStop(1, `rgba(150,10,20,${a})`);
      g.fillStyle = v; g.fillRect(0, 0, view.w, view.h);
    }
  }

  // ---------- Telas ----------

  function start() {
    world = C.createWorld(Math.floor(Math.random() * 1e6));
    if (Iso) { world.dirToWorld = Iso.screenToWorld; Iso.cache.clear(); if(Iso.prepareWorld)Iso.prepareWorld(world); }
    window.auroraDungeon.world = world;
    R.roomCache.clear();
    if (window.AuroraCripta) window.AuroraCripta.cache.clear();
    transition = null;
    lastTonics = -1;
    $('intro').hidden = true;
    $('summary').hidden = true;
    running = true;
    if(!(Iso&&Iso.isAdventure))toast(Iso&&Iso.title?Iso.title:'Entrada do Bastião Submerso'); // a expedição usa o cartão da sala
  }

  function finish(won) {
    if (!running) return;
    running = false;
    const items = world.bag.slots.filter((s) => s && s.id !== 'tonic');
    $('summaryTitle').textContent = won ? 'Andar concluído' : 'Você caiu na masmorra';
    $('summaryText').textContent = won
      ? 'O altar devolveu você à superfície com tudo o que carregava.'
      : 'Os ecos tomaram o que estava na mochila. Volte mais preparado.';
    if(Iso&&Iso.isTrial){$('summaryTitle').textContent='O vigia caiu';$('summaryText').textContent='Recomece a câmara para tentar de novo.';}
    const list = $('summaryItems');
    list.replaceChildren();
    const shown = won ? items : [];
    if (!shown.length) list.append(Object.assign(document.createElement('li'), { textContent: won ? 'Nenhum material coletado' : 'Mochila perdida' }));
    for (const s of shown) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="mini">${Icons.item(s.id)}</span>${Bag.items[s.id].name} ×${s.qty}`;
      list.append(li);
    }
    $('summaryKills').textContent = Object.entries(world.kills).map(([k, n]) => `${k === 'eco' ? 'Ecos' : 'Sentinelas'} ×${n}`).join(' · ') || 'Nenhum inimigo derrotado';
    if (won && world.coinsRun) { const li = document.createElement('li'); li.innerHTML = `<span class="mini">🪙</span>${world.coinsRun} moedas`; list.prepend(li); }
    const visited = [...world.floor.rooms.values()].filter((r) => r.visited).length;
    $('summaryRooms').textContent = `Salas exploradas: ${visited}/${world.floor.rooms.size}`;
    $('summary').hidden = false;
    $('again').focus();
  }

  $('play').addEventListener('click', start);
  $('again').addEventListener('click', start);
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
  window.auroraDungeon = { world: null, start, openMenu, menu: Menu, get running() { return running; }, view, setReduced(v) { reduced = v; if(Iso)Iso.reduced=v; } };

  document.fonts && document.fonts.load('8px Pixelify').catch(() => {});
  Promise.all([R.load('../santuario/assets/'), window.AuroraCripta ? window.AuroraCripta.load(new URL('../masmorra/assets/cripta/', location.href).href) : null,
    window.AuroraAtmosphere ? window.AuroraAtmosphere.load(new URL('../masmorra/assets/aurora/crypt-atlas.png?v=0.9.0', location.href).href) : null,
    window.AuroraSurfaces ? window.AuroraSurfaces.load(new URL('../masmorra/assets/aurora/crypt-surfaces-pixel.png?v=0.10.0', location.href).href) : null,
    Iso&&Iso.load?Iso.load():null])
    .then(() => {
      $('play').disabled = false;
      $('play').textContent = Iso&&Iso.playLabel?Iso.playLabel:'Entrar na masmorra';
      requestAnimationFrame((t) => { last = t; frame(t); });
    })
    .catch((err) => { $('play').textContent = err.message; });
})();

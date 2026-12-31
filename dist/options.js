/*
 * Opções do jogo: um único caderno (Som, Controles e Jogo) aberto pelo menu principal, pelas pausas
 * e pelo título do capítulo. A página "Opções" do diário usa os mesmos ajustes (rowsHtml/step).
 * Cada ajuste é uma linha "◂ valor ▸": setas, D-pad, clique nas setas ou na barra.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const K = () => root.KalandraAudio, G = () => root.AuroraGamepad;
  const PREF_KEY = 'estandartes-opcoes:v1';
  const prefs = (() => { try { return { shake: 'normal', ...JSON.parse(root.localStorage?.getItem(PREF_KEY) || '{}') }; } catch { return { shake: 'normal' }; } })();
  const save = () => { try { root.localStorage?.setItem(PREF_KEY, JSON.stringify(prefs)); } catch { /* sem armazenamento */ } };
  const fullscreenOk = !!doc.documentElement.requestFullscreen;
  const listeners = new Set();

  const OPTS = {
    music:  { tab: 'som', label: 'Música', level: true, has: () => !!K(), get: () => Math.round((K()?.volume?.music ?? .8) * 10), set: v => K()?.setVolume('music', v / 10) },
    sfx:    { tab: 'som', label: 'Efeitos e ambiente', level: true, has: () => !!K(), get: () => Math.round((K()?.volume?.sfx ?? .9) * 10), set: v => K()?.setVolume('sfx', v / 10) },
    sound:  { tab: 'som', label: 'Som', values: [true, false], text: v => v ? 'Ligado' : 'Desligado', has: () => !!K(), get: () => K()?.enabled !== false,
      set: v => { K()?.setEnabled(v); if (v) K()?.unlock?.(); } },
    fullscreen: { tab: 'jogo', label: 'Tela cheia', values: [false, true], text: v => v ? 'Ligada' : 'Desligada', has: () => fullscreenOk, get: () => !!doc.fullscreenElement,
      set: v => { const p = v ? doc.documentElement.requestFullscreen({ navigationUI: 'hide' }) : doc.exitFullscreen?.(); p?.catch?.(() => refresh()); } },
    shake:  { tab: 'jogo', label: 'Tremor de tela', values: ['normal', 'reduced'], text: v => v === 'reduced' ? 'Reduzido' : 'Normal', has: () => true,
      get: () => prefs.shake === 'reduced' ? 'reduced' : 'normal', set: v => { prefs.shake = v; save(); } },
  };
  const TABS = [['som', 'Som'], ['controles', 'Controles'], ['jogo', 'Jogo'], ['cenas', 'Cenas']];
  /* "Cenas" (rever prólogo e capítulos) só existe quando quem abre passa a lista: o menu principal. */
  let scenes = [];
  /* Outro caderno com a mesma folha: { title, tabs, onClose } no lugar de "Opções" (cheats.js). */
  let extra = null;
  const tabs = () => extra ? extra.tabs : TABS.filter(([id]) => id !== 'cenas' || scenes.length);

  /* Comandos por tipo de entrada: só ação e botão. */
  const CONTROLS = {
    teclado: [
      ['Mover', [['W', 'A', 'S', 'D']]], ['Atacar', [['J'], ['Clique']]], ['Pular', [['V']]], ['Rolar', [['Espaço'], ['Shift']]],
      ['Defender', [['L'], ['Clique dir.']]], ['Alvorada', [['K']]], ['Técnica', [['Q']]], ['Trocar técnica', [['R']]],
      ['Tônico', [['E']]], ['Poção de energia', [['C']]], ['Interagir', [['F']]], ['Diário', [['I'], ['Tab']]], ['Pausa', [['Esc']]],
    ],
    controle: [
      ['Mover', [['Analógico esquerdo']]], ['Atacar', [['X']]], ['Rolar', [['A']]], ['Pular', [['B']]],
      ['Defender', [['LB']]], ['Alvorada', [['RB']]], ['Técnica', [['RT']]], ['Trocar técnica', [['Y']]],
      ['Tônico', [['LT']]], ['Poção de energia', [['RS']]], ['Interagir', [['A'], ['LS']]], ['Diário', [['View']]], ['Pausa', [['Menu ☰']]],
    ],
    toque: [
      ['Mover', [['Joystick']]], ['Atacar', [['Espada']]], ['Pular', [['Pular']]], ['Rolar', [['Rolar']]],
      ['Defender', [['Escudo']]], ['Alvorada', [['Estrela']]], ['Técnica', [['Técnica']]], ['Trocar técnica', [['Trocar']]],
      ['Tônico', [['Frasco']]], ['Interagir', [['Botão de ação']]], ['Diário', [['Diário']]],
    ],
  };
  const INPUTS = [['teclado', 'Teclado e mouse'], ['controle', 'Controle'], ['toque', 'Toque']];
  const touchDevice = () => root.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in root;
  const padLabel = b => G()?.label ? G().label(b) : b;
  const PAD_NAME = { X: 'x', A: 'a', B: 'b', Y: 'y', LB: 'lb', RB: 'rb', LT: 'lt', RT: 'rt', LS: 'ls', View: 'view', 'Menu ☰': 'menu' };
  const glyph = {
    teclado: k => `<kbd class="key${k.length > 2 ? ' wide' : ''}">${k}</kbd>`,
    controle: k => { const id = PAD_NAME[k]; return `<kbd class="pad pad-${(id || 'stick')}">${id ? padLabel(id) : k}</kbd>`; },
    toque: k => `<kbd class="tap">${k}</kbd>`,
  };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function value(id) { return OPTS[id].get(); }
  function text(id) { const o = OPTS[id], v = o.get(); return o.level ? `${v * 10}%` : o.text(v); }
  function emit(id) { const v = value(id); for (const fn of listeners) { try { fn(id, v); } catch (e) { console.error(e); } } }
  /* Ajusta um passo: níveis param nas pontas; listas dão a volta. */
  function step(id, dir = 1) {
    const o = OPTS[id];
    if (!o || !o.has()) return false;
    if (o.step) { if (!o.step(dir)) return false; }
    else if (o.level) {
      const v = Math.max(0, Math.min(10, o.get() + dir));
      if (v === o.get()) return false;
      o.set(v);
    } else {
      if (!o.values) return false; // linha que só executa
      const i = o.values.indexOf(o.get());
      o.set(o.values[(i + dir + o.values.length) % o.values.length]);
    }
    emit(id);
    return true;
  }
  function setLevel(id, v) { const o = OPTS[id]; if (!o?.level || v === o.get()) return; o.set(v); emit(id); }

  function rowHtml(id, cls = 'opt-row') {
    const o = OPTS[id];
    if (!o.has()) return '';
    const v = o.get();
    const val = o.level
      ? `<span class="opt-bar" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i data-level="${i + 1}" class="${i < v ? 'on' : ''}"></i>`).join('')}</span><b>${v * 10}%</b>`
      : `<b>${esc(o.text(v))}</b>`;
    return `<button type="button" class="${cls}" data-opt="${id}" aria-label="${esc(o.label)}: ${esc(text(id))}"><span class="opt-name">${esc(o.label)}</span>` +
      (o.values || o.level || o.step ? `<span class="opt-val"><i class="opt-arrow" data-dir="-1" aria-hidden="true">◂</i>${val}<i class="opt-arrow" data-dir="1" aria-hidden="true">▸</i></span></button>`
        : `<span class="opt-val">${val}<i class="opt-arrow" aria-hidden="true">▸</i></span></button>`);
  }
  function rowsHtml(ids, cls) { return ids.map(id => rowHtml(id, cls)).join(''); }
  /* Clique: seta ajusta; barra escolhe o nível; no resto da linha, avança. */
  function bindRow(row, after) {
    row.addEventListener('click', e => {
      const id = row.dataset.opt, arrow = e.target.closest('[data-dir]'), seg = e.target.closest('[data-level]');
      if (seg) setLevel(id, +seg.dataset.level === OPTS[id].get() ? +seg.dataset.level - 1 : +seg.dataset.level);
      else if (OPTS[id].run && !arrow) { sound('click'); OPTS[id].run(); after?.(id); return; }
      else step(id, arrow ? +arrow.dataset.dir : 1);
      sound('click');
      after?.(id);
    });
  }
  function bindRows(container, after) { container.querySelectorAll('[data-opt]').forEach(row => bindRow(row, after)); }
  function controlsHtml(kind) {
    return `<ul class="opt-controls">${CONTROLS[kind].map(([name, combos]) =>
      `<li><span class="act-name">${name}</span><span class="keys">${combos.map(c => c.map(glyph[kind]).join('')).join('<i>/</i>')}</span></li>`).join('')}</ul>`;
  }
  /* Lista curta para o diário: ação e primeira combinação, já com os rótulos do controle ativo. */
  function bindings(kind = G()?.active ? 'controle' : 'teclado') {
    return CONTROLS[kind].map(([name, combos]) => [name, kind === 'controle' ? combos[0].map(k => PAD_NAME[k] ? padLabel(PAD_NAME[k]) : k).join(' ') : combos[0].join('')]);
  }

  /* ---------- Som de interface: usa o motor da página (capítulo ou Pátio) ---------- */
  function sound(kind) {
    if (root.AuroraSound?.ui) root.AuroraSound.ui(kind === 'tab' ? 'click' : kind);
    else K()?.sfx?.(kind === 'hover' ? 'hover' : kind);
  }

  /* ---------- Caderno de Opções ---------- */
  let el = null, tab = 'som', input = null, opener = null;
  const closeFns = new Set();
  function build() {
    el = doc.createElement('div');
    el.id = 'optionsSheet'; el.className = 'options-veil'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'optionsTitle');
    el.innerHTML = `<section class="options-card">
        <h2 id="optionsTitle"></h2>
        <nav class="options-tabs" role="tablist" aria-label="Seções"></nav>
        <div class="options-body"></div>
        <nav class="options-foot"><button type="button" class="opt-back" data-oclose>Voltar</button></nav>
      </section>`;
    (doc.getElementById('stage') || doc.body).append(el);
    el.querySelector('.options-tabs').addEventListener('click', e => { const b = e.target.closest('[data-otab]'); if (b && tab !== b.dataset.otab) { sound('tab'); show(b.dataset.otab); } });
    el.querySelector('[data-oclose]').addEventListener('click', () => close());
    el.addEventListener('click', e => { if (e.target === el) close(); });
    el.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && b !== hoverLast) { hoverLast = b; sound('hover'); } });
  }
  let hoverLast = null;
  function head() {
    el.querySelector('#optionsTitle').textContent = extra?.title || 'Opções';
    el.querySelector('.options-tabs').innerHTML = `<kbd class="opt-hint" data-hint="prev">Q</kbd>${(extra?.tabs || TABS).map(([id, name]) =>
      `<button type="button" role="tab" data-otab="${id}">${name}</button>`).join('')}<kbd class="opt-hint" data-hint="next">E</kbd>`;
    const cenas = el.querySelector('[data-otab="cenas"]');
    if (cenas) cenas.hidden = !scenes.length;
  }
  function show(next, keepFocus = false) {
    tab = next;
    el.querySelectorAll('[data-otab]').forEach(b => { const on = b.dataset.otab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const body = el.querySelector('.options-body'), focusId = keepFocus && doc.activeElement?.closest?.('[data-opt]')?.dataset.opt;
    if (tab === 'cenas') {
      body.innerHTML = `<div class="options-rows">${scenes.map(s => `<button type="button" class="opt-row opt-scene" id="${esc(s.id)}"><span class="opt-name">${esc(s.label)}</span><i class="opt-arrow" aria-hidden="true">▸</i></button>`).join('')}</div>`;
      scenes.forEach((s, i) => { body.querySelectorAll('.opt-scene')[i].onclick = () => { close(); s.run(); }; });
    } else if (tab === 'controles') {
      input = input || (G()?.active ? 'controle' : touchDevice() ? 'toque' : 'teclado');
      body.innerHTML = `<nav class="options-inputs">${INPUTS.map(([id, name]) => `<button type="button" data-input="${id}" class="${id === input ? 'on' : ''}">${name}</button>`).join('')}</nav>
        <p class="options-status" role="status" ${input === 'controle' ? '' : 'hidden'}></p>${controlsHtml(input)}`;
      body.querySelectorAll('[data-input]').forEach(b => b.addEventListener('click', () => { input = b.dataset.input; sound('tab'); show('controles'); body.querySelector(`[data-input="${input}"]`)?.focus({ preventScroll: true }); }));
      status();
    } else {
      body.innerHTML = `<div class="options-rows">${rowsHtml(Object.keys(OPTS).filter(id => OPTS[id].tab === tab))}</div>`;
      bindRows(body, id => repaint(id));
      if (focusId) body.querySelector(`[data-opt="${focusId}"]`)?.focus({ preventScroll: true });
    }
    hints();
  }
  /* Atualiza só a linha alterada, para o foco não pular. */
  function repaint(id) {
    if (!el || el.hidden) return;
    const row = el.querySelector(`[data-opt="${id}"]`);
    if (!row) return;
    const focused = doc.activeElement === row, tmp = doc.createElement('div');
    tmp.innerHTML = rowHtml(id);
    const fresh = tmp.firstElementChild;
    row.replaceWith(fresh);
    bindRow(fresh, repaint);
    if (focused) fresh.focus({ preventScroll: true });
  }
  function refresh() { if (el && !el.hidden && tab !== 'controles' && tab !== 'cenas') show(tab, true); }
  function hints() {
    if (!el) return;
    const pad = !!G()?.active;
    el.querySelector('[data-hint="prev"]').textContent = pad ? padLabel('lb') : 'Q';
    el.querySelector('[data-hint="next"]').textContent = pad ? padLabel('rb') : 'E';
  }
  function status() {
    const node = el?.querySelector('.options-status');
    if (!node || node.hidden) return;
    const state = G()?.status, kind = G()?.kind;
    const label = state === 'connected' ? (kind === 'ps' ? 'Controle PlayStation detectado.' : 'Controle Xbox detectado.') :
      state === 'unsupported' ? 'Controle com outro mapeamento detectado.' : 'Pressione um botão do controle para detectá-lo.';
    if (node.textContent !== label) node.textContent = label;
  }
  function open(which = 'som', from, list = [], folha = null) {
    if (!el) build();
    scenes = list; extra = folha;
    head();
    opener = from || doc.activeElement;
    const map = { sound: 'som', controls: 'controles', options: tab };
    el.hidden = false;
    doc.body.classList.add('options-open');
    show(tabs().some(([id]) => id === (map[which] || which)) ? (map[which] || which) : tabs()[0][0]);
    sound('open');
    setTimeout(() => (el.querySelector('.options-body [data-opt], .options-body button') || el.querySelector('[data-oclose]'))?.focus({ preventScroll: true }), 30);
  }
  function close() {
    if (!el || el.hidden) return;
    el.hidden = true;
    doc.body.classList.remove('options-open');
    sound('close');
    if (opener?.isConnected) opener.focus?.({ preventScroll: true });
    const fim = extra?.onClose;
    extra = null;
    for (const fn of closeFns) fn();
    fim?.();
  }
  function focusables() {
    return [...el.querySelectorAll('[data-otab], .options-body button, [data-oclose]')].filter(b => b.getClientRects().length);
  }
  function move(dy) {
    const list = focusables(), at = list.indexOf(doc.activeElement);
    // Para cima/baixo pula as abas que ficam na mesma linha.
    let i = at;
    do { i = (i + dy + list.length) % list.length; } while (at >= 0 && i !== at && sameLine(list[i], list[at]));
    list[i]?.focus({ preventScroll: true });
    sound('hover');
  }
  const sameLine = (a, b) => a && b && a.parentElement === b.parentElement && a.parentElement.matches('.options-tabs, .options-inputs');
  function side(dir) {
    const cur = doc.activeElement;
    if (cur?.dataset?.opt) { if (step(cur.dataset.opt, dir)) sound('click'); repaint(cur.dataset.opt); return; }
    const group = cur?.parentElement?.matches?.('.options-tabs, .options-inputs') ? [...cur.parentElement.querySelectorAll('button')] : null;
    if (group) { const i = group.indexOf(cur); group[(i + dir + group.length) % group.length].click(); group[(i + dir + group.length) % group.length].focus({ preventScroll: true }); }
  }
  function cycleTab(dir) {
    const all = tabs(), i = all.findIndex(([id]) => id === tab), next = all[(i + dir + all.length) % all.length][0];
    sound('tab'); show(next);
    el.querySelector(`[data-otab="${next}"]`)?.focus({ preventScroll: true });
  }
  /* Teclado: com as Opções abertas, nenhuma tecla chega ao jogo. */
  function onKey(e) {
    if (!el || el.hidden) return;
    const c = e.code;
    if (c === 'Tab') {
      const list = focusables(), at = list.indexOf(doc.activeElement);
      e.preventDefault(); list[(at + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus({ preventScroll: true });
    } else if (c === 'Escape' || c === 'Backspace') { e.preventDefault(); if (!e.repeat) close(); }
    else if (c === 'ArrowUp' || c === 'KeyW') { e.preventDefault(); move(-1); }
    else if (c === 'ArrowDown' || c === 'KeyS') { e.preventDefault(); move(1); }
    else if (c === 'ArrowLeft' || c === 'KeyA') { e.preventDefault(); side(-1); }
    else if (c === 'ArrowRight' || c === 'KeyD') { e.preventDefault(); side(1); }
    else if (c === 'KeyQ' || c === 'KeyE') { e.preventDefault(); if (!e.repeat) cycleTab(c === 'KeyQ' ? -1 : 1); }
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') { if (!doc.activeElement?.closest?.('#optionsSheet')) { e.preventDefault(); focusables()[0]?.focus(); } }
    else e.preventDefault();
    e.stopImmediatePropagation();
  }
  root.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', e => { if (el && !el.hidden && e.code !== 'Tab') e.stopImmediatePropagation(); }, true);
  doc.addEventListener('fullscreenchange', () => { refresh(); emit('fullscreen'); });

  /* Controle: B/Menu fecham, LB/RB trocam a seção, D-pad navega e ajusta. Devolve true se consumiu. */
  function pad(frame) {
    if (!el || el.hidden) return false;
    const { tap = {}, nav } = frame;
    hints(); status();
    if (tap.b || tap.menu) close();
    else if (tap.lb || tap.rb) cycleTab(tap.lb ? -1 : 1);
    else if (nav === 'up' || nav === 'down') move(nav === 'up' ? -1 : 1);
    else if (nav === 'left' || nav === 'right') side(nav === 'left' ? -1 : 1);
    else if (tap.a) { const cur = doc.activeElement?.closest?.('#optionsSheet button'); (cur || focusables()[0])?.click(); }
    return true;
  }

  root.AuroraOptions = {
    open, close, pad, step, setLevel, value, text, rowsHtml, bindRows, controlsHtml, bindings, status, CONTROLS, OPTS,
    get isOpen() { return !!el && !el.hidden; },
    get shakeReduced() { return prefs.shake === 'reduced'; },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    onClose(fn) { closeFns.add(fn); return () => closeFns.delete(fn); },
  };
})(window);
